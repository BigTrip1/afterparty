#!/usr/bin/env node
// Plays the machine without a game: every reason there may be no go, a demo for the owner, and standing up in the middle of a spin.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const makeSlots = new Function(`${readFileSync(new URL('./slots.js', import.meta.url), 'utf8')}\nreturn makeSlots`)()
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nothing), apply: () => nothing, set: () => true })
const game = answer => {
  const said = [], plot = { time: 0, say: t => said.push(t), draw: (name, done, o) => { plot.asked = [name, o]; answer?.(done) } }
  const slots = makeSlots(plot, () => {}), s = slots.state
  const run = seconds => { for (let i = 0; i < seconds * 60; i++) { plot.time += 1 / 60; slots.draw(nothing, 1280, 720) } }
  slots.sit('flamingo', [0, 0, 0]); run(0.5)
  return { plot, slots, s, run, said, spin: () => slots.press({ key: 'use', down: true }) }
}
for (const why of ['no', 'short', 'till', 'enough', 'soon', 'where', 'draw']) {
  const g = game(done => done({ ok: false, prize: '', coins: 0, why })); g.spin(); g.run(0.2)
  assert.equal(g.s.mode, 'idle'); assert.equal(g.s.spent, 0); console.log(`${why.padEnd(7)} ${g.s.line}`)
}
for (const coins of [0, 2, 4, 6, 8, 10, 20, 50, 100]) {
  const g = game(done => done({ ok: true, prize: 'x', coins, why: '' }))
  for (let i = 0; i < 12; i++) {
    g.spin(); g.run(9)
    assert.equal(g.s.mode, 'idle'); assert.equal(g.s.meter, coins); assert.equal(g.s.steps.reduce((a, q) => a + q.pay, 0), coins)
  }
  assert.equal(g.s.spent, 24); assert.equal(g.s.won, coins * 12)
}
console.log('paid    12 spins of each prize: the reels showed exactly what was rolled')
{ const g = game(done => done({ ok: false, prize: '', coins: 0, why: 'yours' })); g.spin(); g.run(9); assert.equal(g.s.spent, 0); assert.equal(g.s.won, 0); assert.match(g.s.line, /^DEMO/); console.log(`yours   ${g.s.line}`) }
{ const g = game(done => done({ ok: true, prize: 'p20', coins: 20, why: '' })); g.spin(); g.run(0.4); g.slots.leave(); assert.deepEqual(g.said, ['Your last spin paid 20 coins.']); console.log(`Esc     ${g.said[0]}`) }
{ let late; const g = game(done => { late = done }); g.spin(); g.slots.leave(); late({ ok: true, prize: 'p20', coins: 20, why: '' }); g.run(0.2); console.log(`Esc while paying: mode ${g.s.mode}, said ${JSON.stringify(g.said)}`) }
