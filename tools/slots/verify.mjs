#!/usr/bin/env node
// Checks the slots: the odds come to 100% and pay back what they should, the machines show the same odds as the host rolls, and every
// machine can show every prize at every bet, in one spin and in a round of 5, without a wait. node tools/slots/verify.mjs [plot.json]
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
for (const [bet, t] of Object.entries(TABLES)) {
  const d = draws[t.draw]
  if (!d) { fail(`bet ${bet}: no draw called ${t.draw}`); continue }
  const host = Object.values(d.prizes).map(p => [p.coins ?? 0, p.chance, p.name])
  if (d.coins !== Number(bet) || JSON.stringify(host) !== JSON.stringify(t.odds)) fail(`bet ${bet} is not the same as ${t.draw} in the draws`)
}

// The rules of a machine as its info page says them, worked out here a second time, apart from the engine.
const at = (bet, n) => (bet === 50 ? 40 + n * 5 : n * bet / 2)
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
  vault(steps, bet, spins) {
    const prizes = TABLES[bet * spins].odds.map(o => o[0]).filter(Boolean).sort((a, b) => a - b), full = prizes.length + 2
    let locked = [], left = 0
    for (const [i, step] of steps.entries()) {
      const now = step.grid.flatMap((col, k) => col.flatMap((q, r) => (q === 'g' ? [k * 3 + r] : [])))
      if (!locked.every(c => now.includes(c))) return `a locked coin went away in turn ${i}`
      if (i && !left && spins === 1) return 'it went on after it was over'
      left = now.length < 3 || now.length >= full ? 0 : now.length > locked.length ? 3 : left - 1
      locked = now
    }
    if (spins > 1 ? steps.length !== spins : left) return `it stopped with ${left} respins left`
    return locked.length < 3 ? 0 : prizes[Math.min(locked.length, full) - 3]
  },
  desert(steps, bet, spins) {
    let big = null, left = spins, sum = 0
    for (const { grid } of steps) {
      if (!left) return 'it went on after it was over'
      left--
      sum += lines(big ? grid.map(col => (col.includes(big) ? [big, big, big] : col)) : grid, 'skfrulp', '', bet)
      if (big || grid.flat().filter(q => q === 'c').length < 3 || (spins > 1 && !left)) continue
      big = steps.find(q => q.big)?.big; if (!big) return 'three crowns and nothing happened'
      if (spins === 1) left = 3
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

const TRIES = 100_000
for (const [id, m] of Object.entries(slots.MACHINES)) for (const bet of Object.keys(TABLES).map(Number)) {
  const pays = [], turns = {}, start = performance.now()
  for (let i = 0; i < TRIES; i++) { const go = slots.play(m, (i * 2654435761) | 0, bet); pays.push(slots.paid(go)); turns[go.length] = (turns[go.length] ?? 0) + 1 }
  const us = (performance.now() - start) * 1000 / TRIES
  if (RULES[id]) for (const n of id !== 'citrus' && TABLES[bet * 5] ? [1, 5] : [1]) for (let i = 0; i < 20_000; i++) { const go = slots.play(m, (i * 2654435761) | 0, bet, n), said = RULES[id](go, bet, n); if (said !== slots.paid(go)) { fail(`${m.name}, ${n} x ${bet}, seed ${i}: pays ${slots.paid(go)}, by the rules ${said}`); break } }
  console.log(`\n${m.name}, ${bet} a spin: ${us.toFixed(1)} microseconds a try${RULES[id] ? ', 20,000 worked out again by the rules' : ''}. Turns of the reels ${JSON.stringify(turns)}`)
  for (const n of TABLES[bet * 5] ? [1, 5] : [1]) {
    const seen = new Map(), t = TABLES[bet * n]
    for (let i = 0; i < TRIES; i++) { let sum = 0; if (n > 1 && m.whole) sum = slots.paid(slots.play(m, i, bet, n)); else for (let k = 0; k < n; k++) sum += n === 1 ? pays[i] : slots.paid(slots.play(m, Math.floor(Math.random() * 4294967296) | 0, bet, n)); seen.set(sum, (seen.get(sum) ?? 0) + 1) }
    const every = t.odds.map(([coins]) => TRIES / (seen.get(coins) ?? 0))
    console.log(`  ${n} spin${n > 1 ? 's' : ' '} on ${t.draw.padEnd(8)}  one in: ${t.odds.map(([coins], i) => `${coins}: ${every[i].toFixed(0)}`).join('  ')}`)
    // One spin is found in 4,000 that are put away; a round is put together from them, 20,000 times a frame. Some rounds are one piece.
    if (!(Math.max(...every) < (n > 1 && !m.whole ? 40_000 : 2_000))) fail(`${m.name} takes too long to show every prize of ${t.draw} in ${n}`)
  }
}
console.log(bad ? `\n${bad} thing${bad > 1 ? 's' : ''} wrong` : '\nAll good')
process.exit(bad ? 1 : 0)
