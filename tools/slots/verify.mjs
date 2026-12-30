#!/usr/bin/env node
// Checks the slots: the odds come to 100% and pay back what they should, the machines show the same odds as the host rolls, and every
// machine can show every prize without a wait. node tools/slots/verify.mjs [plot.json]
import { readFileSync } from 'node:fs'
import { drawsIn } from '../../afterparty.mjs'

const from = f => readFileSync(new URL(f, import.meta.url), 'utf8')
const draws = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')).draws : JSON.parse(from('./draws.json'))
let bad = 0
const fail = text => { bad++; console.log('  WRONG:', text) }

const kit = drawsIn({ draws })
if (kit.problem) fail(kit.problem)
console.log('Odds')
for (const [id, d] of Object.entries(draws)) {
  const all = Object.values(d.prizes), back = all.reduce((a, p) => a + (p.coins ?? 0) * p.chance / 100, 0) / d.coins * 100
  const hit = all.reduce((a, p) => a + (p.coins ? p.chance : 0), 0)
  console.log(`  ${id.padEnd(14)} ${String(d.coins).padStart(2)} coins   pays back ${back.toFixed(2)}%   wins ${hit.toFixed(2)}% of goes`)
  if (back < 86 || back > 88) fail(`${id} pays back ${back.toFixed(2)}%, not 86 to 88%`)
}

const makeSlots = new Function(`${from('./slots.js')}\nreturn makeSlots`)()
const slots = makeSlots({ time: 0 }, () => {})
for (const [id, t] of Object.entries(slots.TABLES)) {
  const d = draws[t.draw]
  if (!d) { fail(`table ${id}: no draw called ${t.draw}`); continue }
  const host = Object.values(d.prizes).map(p => [p.coins ?? 0, p.chance, p.name])
  if (d.coins !== t.bet || JSON.stringify(host) !== JSON.stringify(t.odds)) fail(`table ${id} is not the same as ${t.draw} in the draws`)
}

const TRIES = 300_000
for (const [id, m] of Object.entries(slots.MACHINES)) {
  const t = slots.TABLES[m.table], seen = new Map(), steps = {}, start = performance.now()
  for (let i = 0; i < TRIES; i++) {
    const go = slots.play(m, (i * 2654435761) | 0), n = slots.paid(go)
    seen.set(n, (seen.get(n) ?? 0) + 1); steps[go.length] = (steps[go.length] ?? 0) + 1
  }
  const us = (performance.now() - start) * 1000 / TRIES
  console.log(`\n${m.name}: ${us.toFixed(1)} microseconds a try, goes by number of spins ${JSON.stringify(steps)}`)
  for (const [coins, chance, name] of t.odds) {
    const every = TRIES / (seen.get(coins) ?? 0), ms = every * us / 1000
    console.log(`  ${String(coins).padStart(3)} coins  ${name.padEnd(10)} rolled ${String(chance).padStart(5)}%   found once in ${Number.isFinite(every) ? every.toFixed(0) : 'never'} tries, ${ms.toFixed(1)} ms`)
    if (!(ms < 250)) fail(`${m.name} takes too long to show ${coins} coins`)
  }
}
console.log(bad ? `\n${bad} thing${bad > 1 ? 's' : ''} wrong` : '\nAll good')
process.exit(bad ? 1 : 0)
