  // ---------------------------------------------------------------- Roulette and 21, each on a full screen of its own. Free play.
  // They use practice chips, which last for this visit: they are not coins, cannot be bought and win nothing, and both screens say so.
  const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
  const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
  const R = { x: -5.2, z: -4.2, y: LEVEL.tables + 0.82, hw: 0.58, hl: 1.25 }
  const rouTable = model('files/roulette-table.glb', [R.x, LEVEL.tables, R.z])
  const rouWheel = model('files/roulette-wheel.glb', [R.x, R.y, R.z + 0.78])
  const rouBall = made.ball({ size: [0.045, 0.045, 0.045], color: WHITE, glow: 2.2, visible: false })
  const rouStand = post(-7.55, LEVEL.tables, -2.8, GOLD)
  const rouLabel = label([R.x, LEVEL.tables + 2.12, R.z], { size: 0.12, turn: 90 })
  const FELT = '#0b4a30', FELT2 = '#0f5c3c', INK = '#0a0a10', RED = '#c8202f', BLACK = '#17171f', GREEN = '#128a4a'
  const START_CHIPS = 1000, CHIPS = [[5, '#c8202f'], [25, '#128a4a'], [100, '#24242e'], [500, '#6b35b8']]
  const purse = { chips: START_CHIPS, pick: 25 }
  let lettering = 'Arial, sans-serif'
  if (typeof plot.font === 'function') plot.font('Righteous', family => { if (family) lettering = `${family}, Arial, sans-serif` })
  // What can be pressed on the screen now: drawing it lists it. main: what E does.
  let taps = [], pointer = null
  const over = b => !!pointer && inBox(b, pointer[0], pointer[1])
  const round = (c, b, r) => {
    const q = Math.min(r, b.w / 2, b.h / 2)
    c.beginPath(); c.moveTo(b.x + q, b.y)
    c.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, q); c.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, q)
    c.arcTo(b.x, b.y + b.h, b.x, b.y, q); c.arcTo(b.x, b.y, b.x + b.w, b.y, q); c.closePath()
  }
  const write = (c, text, x, y, size, color = WHITE, align = 'center', most = 0) => {
    c.font = `${Math.round(size)}px ${lettering}`
    c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'
    if (most) c.fillText(text, x, y, most); else c.fillText(text, x, y)
  }
  const plate = (c, b, text, fill, fn, { on = true, main = false, size = 0.42 } = {}) => {
    c.globalAlpha = on ? 1 : 0.35
    round(c, b, 12); c.fillStyle = on && over(b) ? '#ffffff' : GOLD; c.fill()
    round(c, { x: b.x + 3, y: b.y + 3, w: b.w - 6, h: b.h - 6 }, 10); c.fillStyle = fill; c.fill()
    write(c, text, b.x + b.w / 2, b.y + b.h / 2 + 1, b.h * size, WHITE, 'center', b.w - 16)
    c.globalAlpha = 1
    if (on) taps.push({ b, fn, main })
  }
  const chipColour = v => CHIPS.reduce((best, [n, col]) => (v >= n ? col : best), CHIPS[0][1])
  const drawChip = (c, x, y, r, v, colour = chipColour(v)) => {
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.arc(x + r * 0.08, y + r * 0.14, r, 0, TAU); c.fill()
    c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    c.strokeStyle = '#f6f1e2'; c.lineWidth = r * 0.2
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x, y, r * 0.88, i * TAU / 6, i * TAU / 6 + 0.42); c.stroke() }
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = Math.max(1, r * 0.05)
    c.beginPath(); c.arc(x, y, r * 0.66, 0, TAU); c.stroke()
    write(c, String(v), x, y + r * 0.05, r * (v > 999 ? 0.5 : v > 99 ? 0.62 : 0.76))
  }
  /** The row of chips to bet with. */
  const chipRow = (c, x, y, r, gap) => CHIPS.forEach(([v, col], i) => {
    const cx = x + i * gap, b = { x: cx - r * 1.1, y: y - r * 1.1, w: r * 2.2, h: r * 2.2 }
    if (purse.pick === v) { c.fillStyle = GOLD; c.beginPath(); c.arc(cx, y, r * 1.16, 0, TAU); c.fill() }
    drawChip(c, cx, y, over(b) ? r * 1.04 : r, v, col)
    taps.push({ b, fn: () => { purse.pick = v; sound('tick', [R.x, R.y, R.z], 0.3); if (GAME === 'cards') cardBet(v) } })
  })
  const tableTop = (c, W, H, title, tall) => {
    c.fillStyle = INK; c.fillRect(0, 0, W, H)
    const g = c.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, Math.max(W, H) * 0.7)
    g.addColorStop(0, FELT2); g.addColorStop(1, '#06281b')
    round(c, { x: 8, y: 8, w: W - 16, h: H - 16 }, 22); c.fillStyle = g; c.fill()
    c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke()
    write(c, title, 30, 40, tall ? 32 : 36, GOLD, 'left')
    write(c, 'FREE PLAY: practice chips, not coins', tall ? 30 : W / 2, tall ? 72 : 40, tall ? 17 : 18, '#bfe6d0', tall ? 'left' : 'center')
    write(c, `PRACTICE CHIPS  ${purse.chips}`, W - 30, 40, tall ? 22 : 24, WHITE, 'right')
  }
  /** Nobody runs dry at a table that is free. */
  const topUp = () => { if (purse.chips >= CHIPS[0][0]) return false; purse.chips = START_CHIPS; return true }

  // Every place to bet: what it pays to one, and the numbers it wins on.
  const SPOTS = Array.from({ length: 37 }, (_, n) => ({ id: `n${n}`, name: String(n), pay: 35, fill: !n ? GREEN : REDS.has(n) ? RED : BLACK, win: h => h === n })).concat([
    ...[1, 2, 3].map(k => ({ id: `c${k}`, name: '2 TO 1', long: `Column ${k}`, pay: 2, fill: FELT, win: n => n > 0 && (n - 1) % 3 === k - 1 })),
    ...[1, 2, 3].map(k => ({ id: `d${k}`, name: ['1ST 12', '2ND 12', '3RD 12'][k - 1], pay: 2, fill: FELT, win: n => n > 0 && Math.ceil(n / 12) === k })),
    { id: 'low', name: '1-18', pay: 1, fill: FELT, win: n => n >= 1 && n <= 18 },
    { id: 'even', name: 'EVEN', pay: 1, fill: FELT, win: n => n > 0 && n % 2 === 0 },
    { id: 'red', name: 'RED', pay: 1, fill: RED, win: n => REDS.has(n) },
    { id: 'black', name: 'BLACK', pay: 1, fill: BLACK, win: n => n > 0 && !REDS.has(n) },
    { id: 'odd', name: 'ODD', pay: 1, fill: FELT, win: n => n > 0 && n % 2 === 1 },
    { id: 'high', name: '19-36', pay: 1, fill: FELT, win: n => n >= 19 && n <= 36 },
  ])
  const SPOT = Object.fromEntries(SPOTS.map(s => [s.id, s])), EVENS = ['low', 'even', 'red', 'black', 'odd', 'high']
  const SPIN_SECS = 5.4
  const rg = { mode: 'bet', bets: {}, log: [], before: {}, n: -1, from: 0, until: 0, staked: 0, back: 0, last: [], streak: 0, line: '' }
  let rouPlan = null
  const rouLay = (W, H) => {
    if (rouPlan && rouPlan.W === W && rouPlan.H === H) return rouPlan
    const tall = H > W, box = {}
    if (tall) {
      const x = 24, y = H * 0.4, w = W - 48, rh = H * 0.031, eW = w * 0.17, nW = (w - eW * 2) / 3, nx = x + eW * 2
      box.n0 = { x: nx, y, w: nW * 3, h: rh }
      for (let n = 1; n <= 36; n++) box[`n${n}`] = { x: nx + ((n - 1) % 3) * nW, y: y + rh * (1 + Math.floor((n - 1) / 3)), w: nW, h: rh }
      for (let k = 0; k < 3; k++) {
        box[`c${k + 1}`] = { x: nx + k * nW, y: y + rh * 13, w: nW, h: rh }
        box[`d${k + 1}`] = { x: x + eW, y: y + rh * (1 + k * 4), w: eW, h: rh * 4 }
      }
      EVENS.forEach((id, i) => { box[id] = { x, y: y + rh * (1 + i * 2), w: eW, h: rh * 2 } })
      const by = H - 96, bw = (w - 36) / 4
      rouPlan = { W, H, tall, box, wheel: { x: W / 2, y: H * 0.215, r: Math.min(W * 0.27, H * 0.13) }, last: { x: W / 2, y: H * 0.383, r: 15 }, line: { x: W / 2, y: y + rh * 14 + 22 },
        chips: { x: W * 0.2, y: by - 42, r: 28, gap: W * 0.2 }, keys: [0, 1, 2, 3].map(i => ({ x: x + i * (bw + 12), y: by, w: bw, h: 64 })) }
    } else {
      const x = W * 0.385, w = W - 32 - x, y = 78, cw = w / 14, rh = H * 0.115
      box.n0 = { x, y, w: cw, h: rh * 3 }
      for (let n = 1; n <= 36; n++) box[`n${n}`] = { x: x + cw * (1 + Math.floor((n - 1) / 3)), y: y + rh * (2 - (n - 1) % 3), w: cw, h: rh }
      for (let k = 0; k < 3; k++) {
        box[`c${k + 1}`] = { x: x + cw * 13, y: y + rh * (2 - k), w: cw, h: rh }
        box[`d${k + 1}`] = { x: x + cw * (1 + k * 4), y: y + rh * 3, w: cw * 4, h: rh * 0.72 }
      }
      EVENS.forEach((id, i) => { box[id] = { x: x + cw * (1 + i * 2), y: y + rh * 3.72, w: cw * 2, h: rh * 0.72 } })
      const by = H - 92, bw = (w - 36) / 4
      rouPlan = { W, H, tall, box, wheel: { x: W * 0.195, y: H * 0.45, r: Math.min(W * 0.155, H * 0.3) }, last: { x: W * 0.195, y: H * 0.86, r: 17 }, line: { x: x + w / 2, y: y + rh * 4.44 + 34 },
        chips: { x: x + w * 0.5 - 150, y: H - 142, r: 35, gap: 100 }, keys: [0, 1, 2, 3].map(i => ({ x: x + i * (bw + 12), y: by, w: bw, h: 62 })) }
    }
    return rouPlan
  }
  const staked = () => Object.values(rg.bets).reduce((a, b) => a + b, 0)
  const rouAt = [R.x, R.y, R.z]
  const freshBets = () => { if (rg.mode === 'shown') { rg.mode = 'bet'; rg.line = '' } }
  const placeBet = (id, v = purse.pick) => {
    if (rg.mode === 'spin') return
    freshBets()
    if (!staked() && topUp()) rg.line = 'Fresh chips, on the house.'
    const n = Math.min(v, purse.chips)
    if (n <= 0) { rg.line = 'All your chips are down. Spin!'; return }
    purse.chips -= n
    rg.bets[id] = (rg.bets[id] || 0) + n
    rg.log.push([id, n])
    rg.line = `${SPOT[id].long || SPOT[id].name}: ${rg.bets[id]} down. Pays ${SPOT[id].pay} to 1.`
    sound('chips', rouAt, 0.4)
  }
  const undoBet = () => {
    const b = rg.log.pop()
    if (!b) return
    purse.chips += b[1]
    rg.bets[b[0]] -= b[1]
    if (!rg.bets[b[0]]) delete rg.bets[b[0]]
    rg.line = ''
    sound('tick', rouAt, 0.3)
  }
  const clearBets = () => { purse.chips += staked(); rg.bets = {}; rg.log = []; rg.line = '' }
  const repeatBets = () => {
    freshBets()
    const all = Object.entries(rg.before), need = all.reduce((a, [, v]) => a + v, 0)
    if (need > purse.chips) { rg.line = 'Not enough chips for the same again.'; return }
    for (const [id, v] of all) placeBet(id, v)
    rg.line = 'Same again.'
  }
  const spinRoulette = () => {
    if (rg.mode === 'spin') return
    if (!staked()) { rg.line = 'Put a chip on the table first.'; return }
    Object.assign(rg, { mode: 'spin', n: Math.floor(Math.random() * 37), from: plot.time, staked: staked(), back: 0, line: 'No more bets.' })
    sound('reel', rouAt, 0.5)
  }
  const settleRoulette = () => {
    const n = rg.n, back = Object.entries(rg.bets).reduce((a, [id, v]) => a + (SPOT[id].win(n) ? v * (SPOT[id].pay + 1) : 0), 0), net = back - rg.staked
    purse.chips += back
    rg.last = [n, ...rg.last].slice(0, 10)
    Object.assign(rg, { mode: 'shown', until: plot.time + 6, back, before: rg.bets, bets: {}, log: [], streak: net > 0 ? rg.streak + 1 : 0 })
    const name = `${n} ${!n ? 'GREEN' : REDS.has(n) ? 'RED' : 'BLACK'}`
    rg.line = net > 0 ? `${name}. You win ${net}${rg.streak > 1 ? `, ${rg.streak} in a row` : ''}.` : back ? `${name}. ${back} back.` : `${name}. Not this time.`
    if (rg.streak > best('roulette.best')) plot.keep('roulette.best', rg.streak)
    sound(net > 0 ? 'level-up' : 'tick', rouAt, 0.45)
    turnWheel(n, 1)
    rouShow()
  }
  /** The wheel on the table and its ball, on their way to a number: u is 0 when they set off and 1 when they lie still. */
  const turnWheel = (n, u) => {
    const left = (1 - u) ** 2, wheel = -TAU * 2 * left, a = WHEEL.indexOf(n) * TAU / 37 + wheel + TAU * 7 * left, far = 0.34 - 0.12 * Math.max(0, (u - 0.7) / 0.3)
    rouWheel.set({ turn: [0, quarter + wheel * 360 / TAU, 0] })
    rouBall.set({ visible: true, at: spot([R.x + Math.sin(a) * far, R.y + 0.13, R.z + 0.78 + Math.cos(a) * far]) })
  }
  // A go that was paid for at a post: the wheel shows it, and then says it.
  let paidSpin = null
  const paidWheel = t => {
    if (!paidSpin) return
    const { n, from, line } = paidSpin, u = Math.min(1, (t - from) / 4)
    turnWheel(n, u)
    if (u < 1) return
    paidSpin = null
    plot.say(line, 5)
    sound('reel-stop', rouAt, 0.6)
  }
  const rouShow = () => {
    if (!OPEN.roulette) return rouLabel('Roulette: opening soon')
    rouLabel(best('roulette.best') ? `Roulette best: ${best('roulette.best')} wins in a row` : 'ROULETTE  free play')
  }
  const drawWheel = (c, w) => {
    const step = TAU / 37, turn = plot.time * 0.5 % TAU, { x, y, r } = w
    c.fillStyle = '#3a1d12'; c.beginPath(); c.arc(x, y, r * 1.12, 0, TAU); c.fill()
    c.strokeStyle = GOLD; c.lineWidth = r * 0.035; c.stroke()
    WHEEL.forEach((n, i) => {
      const a = turn + i * step - Math.PI / 2, hot = rg.mode === 'shown' && n === rg.n
      c.fillStyle = hot ? GOLD : !n ? GREEN : REDS.has(n) ? RED : BLACK
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a - step / 2, a + step / 2); c.closePath(); c.fill()
      c.save(); c.translate(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88); c.rotate(a + Math.PI / 2)
      write(c, String(n), 0, 0, r * 0.105, hot ? INK : WHITE)
      c.restore()
    })
    c.strokeStyle = 'rgba(255,214,130,0.8)'; c.lineWidth = 2
    c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.stroke()
    c.fillStyle = '#5a3018'; c.beginPath(); c.arc(x, y, r * 0.56, 0, TAU); c.fill()
    c.strokeStyle = GOLD; c.lineWidth = r * 0.02; c.stroke()
    for (let i = 0; i < 4; i++) {
      const a = turn + i * TAU / 4
      c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34); c.stroke()
    }
    c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, r * 0.12, 0, TAU); c.fill()
    if (rg.mode === 'bet' || rg.n < 0) return
    // The ball runs against the wheel, slows, drops off the rim, hops, and stays in its number.
    const u = rg.mode === 'spin' ? Math.max(0, Math.min(1, (plot.time - rg.from) / SPIN_SECS)) : 1
    const drop = Math.max(0, Math.min(1, (u - 0.62) / 0.3)), hop = drop > 0 && drop < 1 ? Math.abs(Math.sin(drop * Math.PI * 2.5)) * 0.07 * (1 - drop) : 0
    const a = turn + WHEEL.indexOf(rg.n) * step - Math.PI / 2 + TAU * 8 * (1 - u) ** 2.2, br = r * (1.05 - 0.37 * drop * drop + hop)
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.arc(x + Math.cos(a) * br + 2, y + Math.sin(a) * br + 3, r * 0.045, 0, TAU); c.fill()
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + Math.cos(a) * br, y + Math.sin(a) * br, r * 0.045, 0, TAU); c.fill()
  }
  const drawRoulette = (c, W, H) => {
    if (rg.mode === 'spin' && plot.time - rg.from >= SPIN_SECS) settleRoulette()
    if (rg.mode === 'shown' && plot.time > rg.until) freshBets()
    const L = rouLay(W, H), spinning = rg.mode === 'spin', shown = rg.mode === 'shown', bets = shown ? rg.before : rg.bets
    tableTop(c, W, H, 'ROULETTE', L.tall)
    drawWheel(c, L.wheel)
    const lit = !spinning && SPOTS.find(s => over(L.box[s.id]))
    for (const s of SPOTS) {
      const b = L.box[s.id], won = shown && s.win(rg.n), num = s.id[0] === 'n'
      c.fillStyle = s.fill; c.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2)
      // Pointing at red, a dozen or a column shows the numbers it covers.
      if (won || (lit && (lit === s || (num && lit.win(Number(s.name)))))) { c.fillStyle = won ? 'rgba(255,194,74,0.5)' : 'rgba(255,255,255,0.22)'; c.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2) }
      c.strokeStyle = won ? GOLD : 'rgba(255,236,190,0.6)'; c.lineWidth = won ? 4 : 1.5; c.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2)
      write(c, s.name, b.x + b.w / 2, b.y + b.h / 2, num ? Math.min(b.h * 0.6, 30) : Math.min(b.h * 0.42, 22), WHITE, 'center', b.w - 8)
      if (!spinning) taps.push({ b, fn: () => placeBet(s.id) })
    }
    for (const [id, v] of Object.entries(bets)) {
      const b = L.box[id]
      if (shown && !SPOT[id].win(rg.n)) c.globalAlpha = 0.35
      drawChip(c, b.x + b.w / 2, b.y + b.h / 2, Math.min(b.w, b.h, 56) * 0.42, v)
      c.globalAlpha = 1
    }
    const Q = L.last, many = Math.min(10, rg.last.length)
    if (!many) write(c, 'Your last numbers show here', Q.x, Q.y, 17, '#bfe6d0')
    for (let i = 0; i < many; i++) {
      const n = rg.last[i], x = Q.x + (i - (many - 1) / 2) * Q.r * 2.3
      c.fillStyle = !n ? GREEN : REDS.has(n) ? RED : BLACK; c.beginPath(); c.arc(x, Q.y, Q.r, 0, TAU); c.fill()
      c.strokeStyle = i ? 'rgba(255,255,255,0.35)' : GOLD; c.lineWidth = i ? 1.5 : 3; c.stroke()
      write(c, String(n), x, Q.y + 1, Q.r * 0.95)
    }
    const win = shown && rg.back > rg.staked
    write(c, rg.line || (lit ? `${lit.long || lit.name} pays ${lit.pay} to 1` : `Pick a chip, then tap the table.${staked() ? `  ${staked()} down.` : ''}`), L.line.x, L.line.y, win ? 28 : 22, win ? GOLD : WHITE, 'center', L.tall ? W - 60 : W * 0.56)
    chipRow(c, L.chips.x, L.chips.y, L.chips.r, L.chips.gap)
    const [k0, k1, k2, k3] = L.keys, down = staked() > 0
    plate(c, k0, 'UNDO', '#1a2a24', undoBet, { on: !spinning && down, size: 0.34 })
    plate(c, k1, 'CLEAR', '#1a2a24', clearBets, { on: !spinning && down, size: 0.34 })
    plate(c, k2, 'SAME AGAIN', '#1a2a24', repeatBets, { on: !spinning && !down && Object.keys(rg.before).length > 0, size: 0.34 })
    plate(c, k3, spinning ? '...' : 'SPIN', '#a3172a', spinRoulette, { on: !spinning, main: true, size: 0.46 })
  }
  const openTable = game => {
    topUp()
    openScreen(game, game === 'cards' ? '21' : 'ROULETTE')
  }
  /** The screen was closed. What is still down comes back, and a spin or a hand that was running is finished. */
  const leaveTable = game => {
    if (game === 'roulette') { if (rg.mode === 'spin') settleRoulette(); clearBets(); freshBets() }
    if (game === 'cards') { if (cards.mode === 'bet') purse.chips += cards.bet; else if (cards.mode !== 'shown') endHand(true); Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' }) }
  }
  for (const thing of [rouTable, rouStand]) if (OPEN.roulette) thing.use('play roulette', () => openTable('roulette'), { reach: thing === rouTable ? 2 : 1.6 })
  if (!OPEN.roulette) soon(rouStand)

