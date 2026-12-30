#!/usr/bin/env node
// Checks the slots: the odds come to 100% and pay back what they should, the machines show the same odds as the host rolls, and every
// machine can show every prize of every round (5, 10 or 20 spins at 5, 10 or 20 a spin), without a wait. node tools/slots/verify.mjs [plot.json]
import { drawsIn } from '../../afterparty.mjs'
import { draws as read, makeSlots } from './source.mjs'

const draws = read(process.argv[2])
let bad = 0
const fail = text => { bad++; console.log('  WRONG:', text) }

const kit = drawsIn({ draws })
if (kit.problem) fail(kit.problem)
console.log('Odds')
for (const [id, d] of Object.entries(draws)) {
  const all = Object.values(d.prizes), back = all.reduce((a, p) => a + (p.coins ?? 0) * p.chance / 100, 0) / d.coins * 100
  const hit = all.reduce((a, p) => a + (p.coins ? p.chance : 0), 0), up = all.reduce((a, p) => a + (p.coins > d.coins ? p.chance : 0), 0)
  console.log(`  ${id.padEnd(10)} ${String(d.coins).padStart(2)} coins   pays back ${back.toFixed(2)}%   pays ${hit.toFixed(2)}% of goes, more than the bet ${up.toFixed(2)}%   ${d.name}`)
  if (back < 86 || back > 88) fail(`${id} pays back ${back.toFixed(2)}%, not 86 to 88%`)
}

const slots = makeSlots({ time: 0 }, () => {}), { TABLES } = slots
for (const [cost, t] of Object.entries(TABLES)) {
  const d = draws[t.draw]
  if (!d) { fail(`cost ${cost}: no draw called ${t.draw}`); continue }
  const host = Object.values(d.prizes).map(p => [p.coins ?? 0, p.chance, p.name])
  if (d.coins !== Number(cost) || JSON.stringify(host) !== JSON.stringify(t.odds)) fail(`cost ${cost} is not the same as ${t.draw} in the draws`)
}

// The rules of a machine as its info page says them, worked out here a second time, apart from the engine.
// Line pays are scaled from a bet of 5. Bet 20 uses the bet-10 scale so 70 and 90 can be shown.
const at = (bet, n) => n * (bet === 20 ? 10 : bet) / 2
const PAYS = [[10, 20, 50], [8, 20, 50], [6, 10, 20], [4, 8, 20], [4, 6, 10], [2, 6, 10], [2, 4, 8]]
const TEN = ['11111', '00000', '22222', '01210', '21012', '00122', '22100', '10001', '12221', '10121']
/** Three or more alike from the left, on ten lines. letters: the symbols, the best first, which is also what nothing but wilds counts as. */
const lines = (g, letters, wild, bet) => TEN.reduce((sum, rows) => {
  const on = [...rows].map((r, k) => g[k][r]), lead = on.find(q => q !== wild) ?? letters[0], other = on.findIndex(q => q !== lead && q !== wild)
  const pay = PAYS[letters.indexOf(lead)]?.[(other < 0 ? 5 : other) - 3]
  return sum + (pay ? Math.min(100, at(bet, pay)) : 0)
}, 0)
const RULES = {
  citrus(steps, bet) {
    const fruit = { x: 50, w: 10, c: 8, o: 6, l: 4, p: 2 }, g = steps[0].grid
    return [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]].reduce((sum, rows) => {
      const on = rows.map((r, k) => g[k][r]), real = [...new Set(on.filter(q => q !== '2' && q !== '3'))]
      if (real.length > 1) return sum
      return sum + Math.min(100, at(bet, fruit[real[0] ?? 'x']) * 2 ** on.filter(q => q === '2').length * 3 ** on.filter(q => q === '3').length)
    }, 0)
  },
  vault(steps, cost) {
    const prizes = TABLES[cost].odds.map(o => o[0]).filter(Boolean).sort((a, b) => a - b), full = prizes.length + 2
    let locked = [], left = 0
    for (const [i, step] of steps.entries()) {
      const now = step.grid.flatMap((col, k) => col.flatMap((q, r) => (q === 'g' ? [k * 3 + r] : [])))
      if (!locked.every(c => now.includes(c))) return `a locked coin went away in turn ${i}`
      if (i && !left) return 'it went on after it was over'
      left = now.length < 3 || now.length >= full ? 0 : now.length > locked.length ? 3 : left - 1
      locked = now
    }
    if (left) return `it stopped with ${left} respins left`
    return locked.length < 3 ? 0 : prizes[Math.min(locked.length, full) - 3]
  },
  desert(steps, bet) {
    let big = null, left = 1, sum = 0
    for (const { grid } of steps) {
      if (!left) return 'it went on after it was over'
      left--
      sum += lines(big ? grid.map(col => (col.includes(big) ? [big, big, big] : col)) : grid, 'skfrulp', '', bet)
      if (big || grid.flat().filter(q => q === 'c').length < 3) continue
      big = steps.find(q => q.big)?.big; if (!big) return 'three crowns and nothing happened'
      left = 3
    }
    return left ? `${left} spins are missing` : sum
  },
  bandit([step], bet) {
    const was = step.grid.flat(), now = step.full.flat(), taken = [...new Set(was.filter((q, i) => now[i] !== q))]
    if (!was.includes('b')) return taken.length ? 'he was not there and took something' : lines(step.grid, 'dswtumg', 'b', bet)
    if (taken.length !== 1 || !now.every((q, i) => q === (was[i] === taken[0] ? 'b' : was[i]))) return 'he did not take exactly one symbol'
    return lines(step.full, 'dswtumg', 'b', bet)
  },
}

const TRIES = 100_000, WAYS = [[5, 5], [5, 10], [5, 20], [10, 5], [10, 10], [20, 5]]
for (const [id, m] of Object.entries(slots.MACHINES)) for (const [bet, n] of WAYS) {
  const cost = bet * n, t = TABLES[cost], pays = [], turns = {}, start = performance.now()
  for (let i = 0; i < TRIES; i++) { const go = slots.play(m, (i * 2654435761) | 0, bet, cost); pays.push(slots.paid(go)); turns[go.length] = (turns[go.length] ?? 0) + 1 }
  const us = (performance.now() - start) * 1000 / TRIES
  if (RULES[id]) for (let i = 0; i < 20_000; i++) { const go = slots.play(m, (i * 2654435761) | 0, bet, cost), said = RULES[id](go, id === 'vault' ? cost : bet); if (said !== slots.paid(go)) { fail(`${m.name} at ${bet} for ${cost}, seed ${i}: pays ${slots.paid(go)}, by the rules ${said}`); break } }
  console.log(`\n${m.name}, ${n} spins of ${bet}: ${us.toFixed(1)} microseconds a try${RULES[id] ? ', 20,000 worked out again by the rules' : ''}. Turns of the reels ${JSON.stringify(turns)}`)
  // As the machine does it: 4,000 spins are put away, and a go is put together from them, 20,000 looks a frame.
  const pool = pays.slice(0, 4000), looks = []
  for (const [coins] of t.odds) {
    let i = 0, most = 0
    for (let go = 0; go < 200; go++) { let rest = coins, have = 0, k = 0; for (; k < 100_000; k++) { const p = pool[Math.floor(Math.random() * 4000)]; if (rest ? !p || p > rest : p) continue; rest -= p; if (++have < n) { if (rest && !pool.some(x => x && x <= rest)) { rest = coins; have = 0 } continue } if (!rest) break; rest = coins; have = 0 } if (k >= 100_000) fail(`${m.name} cannot put together ${coins} in ${n} spins at ${bet}`); i += k; most = Math.max(most, k) }
    looks.push([coins, Math.round(i / 200), most])
  }
  console.log(`  ${String(n).padStart(2)} spins on ${t.draw.padEnd(8)}  looks for a round, on average and at most: ${looks.map(([c, i, most]) => `${c}: ${i}/${most}`).join('  ')}`)
  if (Math.max(...looks.map(q => q[2])) > 100_000) fail(`${m.name} takes too long to put together a round of ${n} at ${bet}`)
}
console.log(bad ? `\n${bad} thing${bad > 1 ? 's' : ''} wrong` : '\nAll good')
process.exit(bad ? 1 : 0)
