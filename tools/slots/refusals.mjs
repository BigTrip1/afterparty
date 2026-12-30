#!/usr/bin/env node
// Plays every machine without a game: every reason there may be no go, every bet and round, how long they take, a demo for the owner, and
// standing up in the middle. node tools/slots/refusals.mjs [machine]
import assert from 'node:assert/strict'
import { makeSlots } from './source.mjs'
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nothing), apply: () => nothing, set: () => true })
globalThis.OffscreenCanvas = class { getContext() { return nothing } }
const { TABLES, MACHINES } = makeSlots({ time: 0 }, () => {}), BETS = Object.keys(TABLES).map(Number)
const ways = BETS.flatMap(bet => (TABLES[bet * 5] ? [[bet, 1], [bet, 5]] : [[bet, 1]]))

for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(MACHINES)) {
  const game = (answer, fps = 60) => {
    const said = [], asked = [], plot = { time: 0, say: t => said.push(t), draw: (name, done, o) => { asked.push([name, o.show]); answer?.(done) } }
    const slots = makeSlots(plot, () => {}), s = slots.state
    const frame = () => { plot.time += 1 / fps; slots.draw(nothing, 1280, 720) }
    const run = seconds => { for (let i = 0; i < seconds * fps; i++) frame() }
    /** Runs until the reels are still, and says after how many seconds that was. */
    const rest = () => { const from = plot.time; while (s.mode !== 'idle') { frame(); assert.ok(plot.time - from < 20, 'it never stops') } return plot.time - from }
    const key = k => { slots.press({ key: k, down: true }); slots.press({ key: k, down: false }) }
    slots.sit(id, [0, 0, 0]); run(0.5)
    return { plot, slots, s, run, rest, said, asked, key, five: () => { frame(); slots.press({ key: 'fire', down: true, at: [476, 636] }) }, spin: () => slots.press({ key: 'use', down: true }) }
  }
  const to = (g, bet, n) => { while (g.s.bet !== bet) g.key('right'); if (n > 1) g.five() }
  console.log(`\n${MACHINES[id].name}`)
  for (const why of ['no', 'short', 'till', 'enough', 'soon', 'where', 'draw']) for (const [bet, n] of ways) {
    const g = game(done => done({ ok: false, prize: '', coins: 0, why })); to(g, bet, n); g.spin(); g.run(0.2)
    assert.equal(g.s.mode, 'idle'); assert.equal(g.s.spent, 0); assert.equal(g.s.bet, bet)
    if (bet === 2 && n === 1 && id === 'flamingo') console.log(`${why.padEnd(7)} ${g.s.line}`)
  }
  for (const [bet, n] of ways) {
    const cost = bet * n, t = TABLES[cost], turns = {}
    let goes = 0, longest = 0, show = 0
    for (const fps of [60, 30, 20]) for (const [coins, , name] of t.odds) {
      const g = game(done => done({ ok: true, prize: 'x', coins, why: '' }), fps); to(g, bet, n)
      for (let i = 0; i < 8; i++) {
        g.spin(); longest = Math.max(longest, g.rest()); goes++
        assert.equal(g.s.meter, coins); assert.equal(g.s.steps.reduce((a, q) => a + q.pay, 0), coins); assert.equal(new Set(g.s.steps.map(q => q.spin)).size, n)
        assert.equal(g.s.result.name, name); assert.equal(g.s.result.big, coins > cost)
        assert.deepEqual(g.s.view, g.s.steps.at(-1).fresh.length ? g.s.steps.at(-1).full : g.s.steps.at(-1).grid)
        turns[g.s.steps.length] = (turns[g.s.steps.length] ?? 0) + 1; g.run(i % 3 ? 0.4 : 0)
      }
      assert.equal(g.s.spent, cost * 8); assert.equal(g.s.won, coins * 8)
      assert.ok(g.asked.every(([d]) => d === t.draw)); show = g.asked[0][1]
    }
    console.log(`paid    ${n} x ${String(bet).padStart(2)} on ${t.draw.padEnd(8)} ${goes} goes, exactly what was rolled. Longest ${longest.toFixed(2)} s, the game tells it at ${show} s. Goes by turns of the reels ${JSON.stringify(turns)}`)
    assert.ok(longest < show, 'the game tells the win before the reels stop')
  }
  { // The bet: from the lowest to the highest and no further, not while a go is asked or played, and kept after it.
    let answer; const g = game(done => { answer = done })
    g.key('left'); assert.equal(g.s.free, true); g.key('right'); assert.equal(g.s.free, false); assert.equal(g.s.bet, 2); for (const b of [10, 20, 50, 50]) { g.key('right'); assert.equal(g.s.bet, b) }
    g.key('left'); g.key('left'); g.spin(); g.key('right'); assert.equal(g.s.bet, 10); answer({ ok: true, prize: 'p20', coins: 20, why: '' })
    g.run(0.3); g.key('right'); assert.equal(g.s.bet, 10); g.rest(); assert.equal(g.s.bet, 10); assert.equal(g.s.spent, 10); g.key('right'); assert.equal(g.s.bet, 20)
    g.five(); g.spin(); assert.deepEqual(g.asked.at(-1), ['slots-20', MACHINES[id].show]); console.log('bet     stays what it was while a go is asked or played; 5 spins are not offered at 20 or 50')
  }
  for (const [bet, n] of ways) { const g = game(done => done({ ok: false, prize: '', coins: 0, why: 'yours' })); to(g, bet, n); for (let i = 0; i < 3; i++) { g.spin(); g.rest(); assert.equal(g.asked.length, 1); assert.equal(g.s.spent, 0); assert.equal(g.s.won, 0); assert.match(g.s.line, /^DEMO/) } if (bet === 2 && n === 1) console.log(`yours   ${g.s.line}`) }
  for (const n of [1, 5]) for (const coins of [0, 20]) {
    const g = game(done => done({ ok: true, prize: 'x', coins, why: '' })); to(g, 2, n); g.spin(); g.run(n > 1 ? 2.5 : 0.4)
    g.slots.leave(); assert.deepEqual(g.said, [`Your last ${n > 1 ? '5 spins' : 'spin'} ${coins ? 'paid 20 coins' : 'did not win'}.`])
  }
  { // Under the top prize the machine is closed: nobody is asked for coins. It opens by itself.
    const g = game(done => done({ ok: true, prize: 'x', coins: 0, why: '' }))
    g.plot.till = 99; g.spin(); g.run(0.5); assert.equal(g.asked.length, 0); assert.equal(g.s.mode, 'idle')
    g.plot.till = 100; g.run(0.1); g.spin(); assert.equal(g.asked.length, 1); g.plot.till = 40; g.rest(); g.spin(); assert.equal(g.asked.length, 1)
    console.log('till    under 100 coins it is closed and asks nobody, at 100 it is open')
  }
  console.log('Esc     halfway in one spin and in a round of 5: the whole prize is told')
  { // An answer that comes after they stood up, and even after they sat down again and asked at another bet, changes nothing.
    const late = [], g = game(done => { late.push(done) }); g.spin(); g.slots.leave(); late[0]({ ok: true, prize: 'p20', coins: 20, why: '' }); g.run(0.2); assert.equal(g.s.mode, 'idle')
    g.slots.sit(id, [0, 0, 0]); g.key('right'); g.spin(); late[0]({ ok: true, prize: 'p2', coins: 2, why: '' }); assert.equal(g.s.mode, 'ask'); late[1]({ ok: true, prize: 'p10', coins: 10, why: '' }); g.rest(); assert.equal(g.s.meter, 10); console.log('late    an answer to an earlier go is left alone')
  }
  for (const size of [1024, 512, 256]) { // A phone gets a smaller sheet: the symbols are still cut from the right places.
    const row = MACHINES[id].art[1], cuts = new Set(), art = { width: size, height: size }, c = new Proxy({}, { get: (_, k) => (k === 'drawImage' ? (img, ...a) => { if (img === art && a.length === 8) cuts.add(a.slice(0, 4).map(n => n / size).join(' ')) } : nothing), set: () => true })
    const slots = makeSlots({ time: 0, say() {}, picture: (f, fn) => fn(art) }, () => {}); slots.sit(id, [0, 0, 0]); slots.state.info = true; slots.draw(c, 720, 1280); slots.state.info = false
    slots.state.view = MACHINES[id].symbols.map(([letter]) => [letter, letter, letter]).slice(0, MACHINES[id].across); slots.draw(c, 720, 1280); slots.state.view = MACHINES[id].symbols.map(([letter]) => [letter, letter, letter]).slice(-MACHINES[id].across); slots.draw(c, 720, 1280)
    const all = [0, 1].flatMap(r => [0, 1, 2, 3].map(k => `${k / 4} ${(row + r) / 4} 0.25 0.25`)).sort(); for (const q of cuts) assert.ok(all.includes(q), `a symbol cut from ${q}`)
    if (MACHINES[id].across > 3) assert.deepEqual([...cuts].sort(), all)
  }
  console.log('sheet   symbols are cut right from sheets of 1024, 512 and 256 pixels')
}
console.log('\nAll good')
