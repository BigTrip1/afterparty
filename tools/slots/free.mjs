#!/usr/bin/env node
// Free play on every machine: the game is never asked, nothing is paid or won, and going back to coins asks again. node tools/slots/free.mjs
import assert from 'node:assert/strict'
import { makeSlots } from './source.mjs'
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nothing), apply: () => nothing, set: () => true })
globalThis.OffscreenCanvas = class { getContext() { return nothing } }
for (const id of Object.keys(makeSlots({ time: 0 }, () => {}).MACHINES)) {
  const asked = [], said = [], plot = { time: 0, till: 5000, say: t => said.push(t), draw: (name, done) => { asked.push(name); done({ ok: true, prize: 'x', coins: 0, why: '' }) } }
  const slots = makeSlots(plot, () => {}), s = slots.state
  const frame = () => { plot.time += 1 / 60; slots.draw(nothing, 1280, 720) }, run = t => { for (let i = 0; i < t * 60; i++) frame() }
  const rest = () => { const from = plot.time; while (s.mode !== 'idle') { frame(); assert.ok(plot.time - from < 120); if (s.mode === 'play' && s.stage === 'wait') key('use') } return plot.time - from }
  const key = k => { slots.press({ key: k, down: true }); slots.press({ key: k, down: false }) }
  slots.sit(id, [0, 0, 0]); run(0.5); key('left'); assert.equal(s.free, true); key('left'); assert.equal(s.free, true)
  let won = 0, slow = 0
  for (let i = 0; i < 150; i++) { key('use'); assert.equal(s.mode, 'find'); slow = Math.max(slow, rest()); won += s.coins; assert.match(s.line, /^FREE PLAY/) }
  assert.equal(asked.length, 0); assert.equal(s.spent, 0); assert.equal(s.won, 0)
  key('use'); run(0.3); slots.leave(); assert.equal(said.length, 0)
  slots.sit(id, [0, 0, 0]); plot.till = 10; run(0.3); key('use'); assert.equal(s.mode, 'find', 'free play goes on when the till is low'); rest()
  key('right'); assert.equal(s.free, false); assert.equal(s.bet, 5); key('use'); assert.equal(s.mode, 'idle', 'closed for coins'); assert.equal(asked.length, 0)
  plot.till = 5000; key('use'); assert.deepEqual(asked, ['slots-25'], 'back to a round of 5, one question'); rest(); assert.equal(asked.length, 1); assert.equal(s.spent, 25)
  console.log(`${id.padEnd(9)} 150 free rounds, no question asked, none paid or won (shown ${won}), the longest ${slow.toFixed(1)} s`)
}
console.log('All good')
