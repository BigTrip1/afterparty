#!/usr/bin/env node
// Plays every machine without a game: every reason there may be no go, every bet and round, one question for each round, what is said when
// the game tells the prize, a demo for the owner, a low till, and standing up at any spin. node tools/slots/refusals.mjs [machine]
import assert from 'node:assert/strict'
import { makeSlots } from './source.mjs'
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nothing), apply: () => nothing, set: () => true })
globalThis.OffscreenCanvas = class { getContext() { return nothing } }
const { TABLES, MACHINES } = makeSlots({ time: 0 }, () => {}), BETS = [5, 10, 20]
const ways = BETS.flatMap(bet => [5, 10, 20].filter(n => TABLES[bet * n]).map(n => [bet, n]))
assert.deepEqual(ways, [[5, 5], [5, 10], [5, 20], [10, 5], [10, 10], [20, 5]])

for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(MACHINES)) {
  const game = (answer, fps = 60) => {
    const said = [], asked = [], words = [], plot = { time: 0, till: 5000, say: t => said.push(t), draw: (name, done, o) => { asked.push([name, o.show]); answer?.(done) } }
    const slots = makeSlots(plot, () => {}), s = slots.state
    const c = new Proxy({}, { get: (_, k) => (k === 'fillText' ? t => words.push(t) : nothing), set: () => true })
    const frame = () => { plot.time += 1 / fps; words.length = 0; slots.draw(c, 1280, 720) }
    const run = seconds => { for (let i = 0; i < seconds * fps; i++) frame() }
    const key = k => { slots.press({ key: k, down: true }); slots.press({ key: k, down: false }) }
    const spin = () => key('use'), waits = () => s.mode === 'play' && s.stage === 'wait'
    const until = done => { const from = plot.time; while (!done()) { frame(); assert.ok(plot.time - from < 20, 'it never stops') } return plot.time - from }
    /** Plays a go to its end, with a press as soon as the machine waits for one. Says how long it took, and how many presses. */
    const rest = () => { const from = plot.time; let presses = 0; while (s.mode !== 'idle') { until(() => s.mode === 'idle' || waits()); if (waits()) { spin(); presses++; assert.equal(s.stage, 'reels', 'a press starts the next spin at once') } } return [plot.time - from, presses] }
    slots.sit(id, [0, 0, 0]); run(0.5)
    const tap = at => { frame(); slots.press({ key: 'fire', down: true, at }); slots.press({ key: 'fire', down: false, at }) }
    const spins = n => { for (let i = 0; i < 4 && s.spins !== n; i++) tap(s.spins < n ? [492, 636] : [336, 636]) }
    return { plot, slots, s, frame, run, rest, until, waits, said, asked, words, key, tap, spins, spin }
  }
  const to = (g, bet, n) => { while (g.s.bet !== bet) g.key('right'); g.spins(n) }
  console.log(`\n${MACHINES[id].name}`)
  { const g = game(); g.frame(); assert.equal(g.s.bet, 5); assert.equal(g.s.spins, 5); assert.ok(g.words.includes('25 COINS') && g.words.includes('5 SPINS') && g.words.some(w => /^5 spins for 25 coins in all. One prize is rolled for all 5/.test(w))); console.log('start   ', g.s.line) }
  for (const why of ['no', 'short', 'till', 'enough', 'soon', 'where', 'draw']) for (const [bet, n] of ways) {
    const g = game(done => done({ ok: false, prize: '', coins: 0, why })); to(g, bet, n); g.spin(); g.run(0.2)
    assert.equal(g.s.mode, 'idle'); assert.equal(g.s.spent, 0); assert.equal(g.s.bet, bet)
    if (bet === 5 && n === 5 && id === 'flamingo') console.log(`${why.padEnd(7)} ${g.s.line}`)
  }
  for (const [bet, n] of ways) {
    const cost = bet * n, t = TABLES[cost], at = []
    let goes = 0, longest = 0, show = 0, won = 0
    for (const fps of [60, 30, 20]) for (const [coins, , name] of t.odds) {
      const g = game(done => done({ ok: true, prize: 'x', coins, why: '' }), fps), GOES = n > 5 ? 3 : 8; to(g, bet, n)
      for (let i = 0; i < GOES; i++) {
        const before = g.asked.length; g.spin(); const [time, presses] = g.rest(); longest = Math.max(longest, time); goes++
        assert.equal(g.asked.length, before + 1, 'one question for a round'); assert.equal(presses, n - 1)
        assert.equal(g.s.meter, coins); assert.equal(g.s.steps.reduce((a, q) => a + q.pay, 0), coins); assert.deepEqual([...new Set(g.s.steps.map(q => q.spin))], Array.from({ length: n }, (_, k) => k))
        assert.equal(g.s.result.name, name); assert.equal(g.s.result.big, coins > cost)
        assert.deepEqual(g.s.view, g.s.steps.at(-1).fresh.length ? g.s.steps.at(-1).full : g.s.steps.at(-1).grid)
        if (n > 1) for (const q of g.s.steps) if (q.pay) { at.push((q.spin + 0.5) / n); won++ }
        g.run(i % 3 ? 0.4 : 0)
      }
      assert.equal(g.s.spent, cost * GOES); assert.equal(g.s.won, coins * GOES); assert.ok(g.asked.every(([d]) => d === t.draw)); show = g.asked[0][1]
    }
    const middle = at.reduce((a, x) => a + x, 0) / at.length
    console.log(`paid    ${String(n).padStart(2)} x ${String(bet).padStart(2)} on ${t.draw.padEnd(8)} ${String(goes).padStart(3)} goes, exactly what was rolled, one question each. ${n > 1 ? `Longest ${longest.toFixed(1)} s. Wins lie at ${(middle * 100).toFixed(0)}% of the round on average` : `Longest ${longest.toFixed(2)} s, the game tells it at ${show} s`}`)
    assert.equal(show, 6); assert.ok(Math.abs(middle - 0.5) < 0.08, 'the wins are not spread over the round')
  }
  { // When the game tells the prize of a round, the machine says it too, and never that a win can still come when it cannot.
    for (const coins of [0, 40, 100]) {
      const g = game(done => done({ ok: true, prize: 'x', coins, why: '' })); g.spin(); g.until(g.waits); const early = g.words.join('|'); assert.ok(!/ROUND PRIZE|NO PRIZE|NEXT ROUND/.test(early), 'told too early'); g.run(6)
      while (g.s.mode !== 'idle') {
        g.frame(); const now = g.words.join('|'), all = g.s.meter >= coins
        if (g.s.mode !== 'play') break
        assert.equal(now.includes('SPIN TO COLLECT IT'), !all); assert.equal(now.includes('THE SPINS LEFT WIN NOTHING'), all); assert.equal(now.includes('NEXT ROUND'), all); assert.equal(now.includes('NO PRIZE THIS ROUND'), !coins); assert.equal(now.includes(`${g.s.meter} OF ${coins}`), coins > 0)
        if (g.waits()) g.spin()
      }
      assert.equal(g.s.won, coins)
    }
    // One press ends a round that has nothing more, and asks for the next: with the key, and with the arrow.
    for (const way of [g => g.tap([180, 636]), g => g.key('right')]) for (const coins of [0, 20]) {
      const g = game(done => done({ ok: true, prize: 'x', coins, why: '' })); g.spin(); g.until(g.waits); g.run(6); while (g.s.meter < coins) { if (g.waits()) g.spin(); g.frame() } g.until(() => g.waits() || g.s.mode === 'idle'); if (g.s.mode === 'idle') continue
      g.frame(); way(g); assert.equal(g.asked.length, 2); assert.equal(g.s.mode, 'find'); assert.equal(g.s.won, coins); assert.equal(g.s.spent, 50); g.rest(); assert.equal(g.s.won, coins * 2)
    }
    console.log('told    after 6 seconds: ROUND PRIZE, or NO PRIZE THIS ROUND. NEXT ROUND ends it with one press')
  }
  { // Held down, or pressed again and again, it spins on without a wait. QUICK is faster still.
    const time = (how, quick) => { const g = game(done => done({ ok: true, prize: 'x', coins: 0, why: '' })); g.spins(10); g.s.quick = quick; g.spin(); g.until(g.waits); const from = g.plot.time, first = g.s.steps[g.s.i].spin; g.slots.press({ key: 'use', down: true }); let waited = 0; for (let i = 0; g.s.steps[g.s.i].spin < 8; i++) { g.frame(); if (g.waits()) waited++; if (how === 'often' && i % 8 === 0) g.spin(); assert.ok(i < 9000) } assert.equal(waited, 0); assert.equal(g.asked.length, 1); return ((g.plot.time - from) / (8 - first)).toFixed(2) }
    console.log(`pace    seconds for a spin: held ${time('held', false)}, pressed often ${time('often', false)}, QUICK held ${time('held', true)}, QUICK often ${time('often', true)}`)
    // Letting go stops it: the machine waits, for as long as it takes, and takes no coins.
    const g = game(done => done({ ok: true, prize: 'x', coins: 0, why: '' })); g.spin(); g.until(g.waits); const i = g.s.i; g.run(30); assert.equal(g.s.i, i); assert.equal(g.asked.length, 1)
  }
  { // The bet and the round: not while a go is asked or played, and kept after it.
    let answer; const g = game(done => { answer = done })
    g.key('left'); assert.equal(g.s.free, true); g.key('right'); assert.equal(g.s.free, false); assert.equal(g.s.bet, 5)
    g.tap([336, 636]); assert.equal(g.s.spins, 5)
    for (const n of [10, 20]) { g.tap([492, 636]); assert.equal(g.s.spins, n) }
    g.tap([492, 636]); assert.equal(g.s.spins, 20); g.tap([336, 636]); assert.equal(g.s.spins, 10); g.tap([336, 636]); assert.equal(g.s.spins, 5)
    g.tap([492, 636]); g.tap([492, 636]); assert.equal(g.s.spins, 20); g.key('right'); assert.equal(g.s.bet, 10); assert.equal(g.s.spins, 5)
    g.tap([492, 636]); assert.equal(g.s.spins, 10); g.tap([492, 636]); assert.equal(g.s.spins, 10); g.key('right'); assert.equal(g.s.bet, 20); assert.equal(g.s.spins, 5)
    g.tap([492, 636]); assert.equal(g.s.spins, 5); g.frame(); assert.ok(g.words.includes('5 SPINS') && g.words.includes('100 COINS'))
    g.key('left'); g.key('left'); assert.equal(g.s.bet, 5); g.spin(); g.key('right'); g.tap([492, 636]); assert.equal(g.s.bet, 5); assert.equal(g.s.spins, 5); answer({ ok: true, prize: 'p20', coins: 20, why: '' })
    g.run(0.3); g.key('right'); assert.equal(g.s.bet, 5); g.rest(); assert.equal(g.s.bet, 5); assert.equal(g.s.spent, 25); g.key('right'); assert.equal(g.s.bet, 10)
    g.spin(); assert.deepEqual(g.asked.at(-1), ['slots-50', 6]); console.log('bet     stays what it was while a go is asked or played; raising the bet drops spins that no longer fit')
  }
  for (const [bet, n] of ways) { const g = game(done => done({ ok: false, prize: '', coins: 0, why: 'yours' })); to(g, bet, n); for (let i = 0; i < 2; i++) { g.spin(); g.rest(); assert.equal(g.asked.length, 1); assert.equal(g.s.spent, 0); assert.equal(g.s.won, 0); assert.match(g.s.line, /^DEMO/) } if (bet === 5 && n === 10) console.log(`yours   a round of 10, one question for all his rounds. ${g.s.line}`) }
  { // Standing up at any spin, while it turns and while it waits: the whole prize is told.
    let times = 0
    for (const n of [5, 10, 20]) for (const coins of [0, 100]) for (let at = 0; at < n; at++) for (const waiting of [false, true]) {
      const g = game(done => done({ ok: true, prize: 'x', coins, why: '' })); to(g, 5, n); g.spin(); g.run(0.1); while (g.s.steps[g.s.i].spin < at) { if (g.waits()) g.spin(); g.frame() }
      if (waiting) { g.until(() => g.waits() || g.s.mode === 'idle'); if (g.s.mode === 'idle') continue }
      g.slots.leave(); times++; assert.deepEqual(g.said, [`Your last ${n} spins ${coins ? `paid ${coins} coins` : 'did not win'}.`])
    }
    console.log(`Esc     at every spin of every round, ${times} times: the whole prize is told`)
  }
  { // Under the top prize the machine is closed and asks nobody. A round that is paid goes on, and the next one waits for the till.
    const g = game(done => done({ ok: true, prize: 'x', coins: 100, why: '' }))
    g.plot.till = 99; g.spin(); g.run(0.5); assert.equal(g.asked.length, 0); assert.equal(g.s.mode, 'idle'); assert.ok(g.words.includes('CLOSED'))
    g.plot.till = 100; g.run(0.1); g.spin(); assert.equal(g.asked.length, 1); g.plot.till = 0; g.until(g.waits); g.frame(); assert.ok(!g.words.includes('CLOSED')); assert.equal(g.rest()[1], 4); assert.equal(g.s.won, 100); g.run(4); assert.ok(g.words.includes('CLOSED')); g.spin(); assert.equal(g.asked.length, 1)
    console.log('till    under 100 coins it is closed and asks nobody; a round that is paid goes on to its end')
  }
  { // An answer that comes after they stood up, and even after they sat down again and asked at another bet, changes nothing.
    const late = [], g = game(done => { late.push(done) }); g.spin(); g.slots.leave(); late[0]({ ok: true, prize: 'p20', coins: 20, why: '' }); g.run(0.2); assert.equal(g.s.mode, 'idle')
    g.slots.sit(id, [0, 0, 0]); g.key('right'); g.spin(); late[0]({ ok: true, prize: 'p20', coins: 20, why: '' }); assert.equal(g.s.mode, 'ask'); late[1]({ ok: true, prize: 'p50', coins: 50, why: '' }); g.rest(); assert.equal(g.s.meter, 50); console.log('late    an answer to an earlier go is left alone')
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
