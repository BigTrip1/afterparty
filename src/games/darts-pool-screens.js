  // ---------------------------------------------------------------- Darts and pool on the screen, no letter under 11 points on a phone
  const small = (W, H) => Math.min(W, H) * 0.032
  const disc = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill() }
  const line = (c, x0, y0, x1, y1, color, w) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
  const lamplight = (c, x, y, r, from, to) => { const g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, from); g.addColorStop(1, to); return g }

  /** The board about x, y, s pixels to a millimetre. lit: the number to go for. */
  const drawBoard = (c, x, y, s, lit) => {
    disc(c, x, y, 225.5 * s, '#0b0b0e')
    BOARD.order.forEach((n, i) => {
      const mid = i * TAU / 20 - TAU / 4, ring = i % 2 ? '#17904f' : '#d3202e', bed = i % 2 ? '#f1e2bd' : '#1b1b20'
      for (const [r, color] of [[170, ring], [162, bed], [107, ring], [99, bed]]) {
        c.fillStyle = color
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * s, mid - TAU / 40, mid + TAU / 40); c.closePath(); c.fill()
      }
      write(c, String(n), x + Math.cos(mid) * 197 * s, y + Math.sin(mid) * 197 * s, (n === lit ? 38 : 31) * s, n === lit ? GOLD : WHITE)
    })
    disc(c, x, y, 15.9 * s, '#17904f')
    disc(c, x, y, 6.35 * s, '#d3202e')
    for (let i = 0; i < 20; i++) { const a = (i + 0.5) * TAU / 20, k = Math.cos(a) * s, m = Math.sin(a) * s; line(c, x + k * 15.9, y + m * 15.9, x + k * 170, y + m * 170, '#c9ccd2', s) }
    for (const r of [6.35, 15.9, 99, 107, 162, 170]) hoop(c, x, y, r * s, '#c9ccd2', s)
    disc(c, x, y, 225.5 * s, lamplight(c, x, y - 90 * s, 330 * s, 'rgba(255,240,205,0.1)', 'rgba(0,0,0,0.34)'))
  }
  /** A dart seen from behind, its point at x, y. */
  const drawDart = (c, x, y, s) => {
    const tx = x + 7 * s, ty = y + 17 * s
    line(c, x + 3 * s, y + 3 * s, tx + 6 * s, ty + 6 * s, 'rgba(0,0,0,0.4)', 4 * s)
    line(c, x, y, tx, ty, '#dfe3ea', 3 * s)
    for (const [a, color] of [[0.5, PINK], [0.5 + TAU / 4, '#b8246f']]) line(c, tx - Math.cos(a) * 10 * s, ty - Math.sin(a) * 10 * s, tx + Math.cos(a) * 10 * s, ty + Math.sin(a) * 10 * s, color, 3.4 * s)
  }
  const drawCross = (c, x, y, r) => {
    for (const [color, w] of [['rgba(0,0,0,0.75)', r * 0.34], [WHITE, r * 0.15]]) {
      for (const [k, m] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(c, x + k * r * 0.35, y + m * r * 0.35, x + k * r, y + m * r, color, w)
    }
  }
  const drawDartHud = (c, W, H) => {
    if (dg.next && plot.time > dg.next) beginVisit()
    const fly = dg.fly, u = fly ? (plot.time - fly.from) / 0.28 : 0
    if (u >= 1) { dg.fly = null; landed(fly.x, fly.y) }
    const { s, toPx } = dartMap(W, H), tall = H > W, z = small(W, H), touch = plot.me.touch, { game, left, hits } = dg, count = !!game.left, over = dg.mode === 'shown', most = W * (tall ? 0.9 : 0.22)
    const out = count ? (left === 50 ? 25 : left <= 40 && left % 2 === 0 ? left / 2 : 0) : game.key === 'darts.world' && dg.target < 21 ? dg.target : 25, bed = out === 25 ? 'BULL' : out
    c.fillStyle = lamplight(c, W / 2, H * 0.42, Math.max(W, H) * 0.62, '#5a3328', '#120a10'); c.fillRect(0, 0, W, H)
    disc(c, W / 2 + 5 * s, H / 2 + 9 * s, 227 * s, 'rgba(0,0,0,0.45)')
    drawBoard(c, W / 2, H / 2, s, over ? 0 : out)
    for (const d of hits) drawDart(c, ...toPx(d.x, d.y), s)
    if (dg.fly) { const [x, y] = toPx(fly.x, fly.y), k = 1 - u; drawDart(c, x + (W * 0.55 - x) * k * k, y + (H - y) * k * k - H * 0.12 * u * k, s * (1 + 4 * k)) }
    // What there is to go, and the three darts of this turn.
    const ax = tall ? W / 2 : W * 0.115, ay = H * (tall ? 0.035 : 0.2), bx = tall ? W / 2 : W * 0.885, by = H * (tall ? 0.8 : 0.24)
    write(c, game.name.toUpperCase(), ax, ay, z * 1.15, GOLD)
    write(c, String(over ? 'WON' : count ? left : bed), ax, ay + z * 3, z * 3.6)
    write(c, over ? `IN ${dg.n} DARTS` : count ? out ? `FINISH: ${out === 25 ? '' : 'D'}${bed}` : 'TO GO' : 'HIT THIS', ax, ay + z * 5.6, z, '#ffe2b0')
    write(c, over ? dg.end : best(game.key) ? `BEST: ${best(game.key)} DARTS` : `DARTS: ${dg.n}`, ax, ay + z * 7, z, over ? GOLD : '#cdb9ae', 'center', most)
    for (let i = 0; i < 3; i++) {
      const x = tall ? bx + (i - 1) * W * 0.2 : bx, y = tall ? by : by + i * z * 2.4, h = hits[i]
      write(c, h ? h.name : '\u2013', x, y, z * 1.8, h ? WHITE : 'rgba(255,255,255,0.35)')
    }
    write(c, dg.bust ? `BUST: BACK TO ${dg.start}` : `THIS TURN: ${hits.reduce((a, h) => a + h.pts, 0)}`, bx, by + z * (tall ? 2.3 : 7.4), z * 1.15, dg.bust ? '#ff8078' : GOLD, 'center', most)
    const tips = over ? [touch ? 'TAP TO PLAY AGAIN' : 'CLICK TO PLAY AGAIN'] : [touch ? 'HOLD TO AIM' : 'HOLD THE MOUSE TO AIM', 'LET GO TO THROW']
    if (tall) { write(c, tips.join(', '), bx, H - z * 3, z * 1.1); if (!over) write(c, game.how.join(', '), bx, H - z * 1.3, z, '#cdb9ae', 'center', W * 0.94) }
    else [[tips, bx, WHITE], [game.how, ax, '#cdb9ae']].forEach(([lines, x, ink]) => lines.forEach((text, i) => write(c, text, x, H * 0.74 + i * z * 1.5, z, ink, 'center', W * 0.21)))
    if (over || dg.next || dg.fly) return
    const [x, y] = dartAt(), [px, py] = toPx(x, y)
    drawCross(c, px, py, 15 * s)
    if (!touch || !dg.hold) return
    // A finger hides what it aims at: a glass above it shows that, twice as big.
    const r = W * 0.16, gx = clamp(px, r + 6, W - r - 6), gy = py - r * 1.75
    c.save(); c.beginPath(); c.arc(gx, gy, r, 0, TAU); c.clip()
    c.fillStyle = '#120a10'; c.fillRect(gx - r, gy - r, r * 2, r * 2)
    drawBoard(c, gx - x * s * 2, gy + y * s * 2, s * 2, out)
    drawCross(c, gx, gy, 20 * s)
    c.restore()
    hoop(c, gx, gy, r, GOLD, 5)
  }

  const drawPoolBall = (c, i, x, y, r) => {
    disc(c, x + r * 0.18, y + r * 0.24, r, 'rgba(0,0,0,0.35)')
    disc(c, x, y, r, i > 8 ? '#fbf7ec' : COLOURS[i])
    if (i > 8) { // a stripe is a white ball with a band of its colour
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip()
      c.fillStyle = COLOURS[i]; c.fillRect(x - r, y - r * 0.62, r * 2, r * 1.24)
      c.restore()
    }
    if (i) { disc(c, x, y, r * 0.64, '#fbf7ec'); write(c, String(i), x, y + r * 0.04, r * (i > 9 ? 1.06 : 1.15), '#15151a') }
    disc(c, x - r * 0.36, y - r * 0.4, r * 0.2, 'rgba(255,255,255,0.65)')
  }
  const drawPoolHud = (c, W, H) => {
    const m = poolMap(W, H), { s, rail, hx, hy, cx, cy, toPx } = m, z = small(W, H), touch = plot.me.touch
    const slab = (grow, color, r = 0) => panel(c, { x: cx - hx - grow, y: cy - hy - grow, w: (hx + grow) * 2, h: (hy + grow) * 2 }, r, color)
    c.fillStyle = '#0b0a10'; c.fillRect(0, 0, W, H)
    slab(rail, '#5f3519', rail * 0.6)
    slab(rail * 0.34, '#0d4527', 4)
    slab(0, lamplight(c, cx, cy, Math.max(hx, hy) * 1.15, '#249a58', '#136237'))
    for (const k of [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]) for (const side of [-1, 1]) {
      disc(c, ...toPx(side * (T.hw + 0.082), k * T.hl), s * 0.009, '#efe0b8')
      if (Math.abs(k) < 0.7) disc(c, ...toPx(k * T.hw, side * (T.hl + 0.082)), s * 0.009, '#efe0b8')
    }
    for (const [x, zz] of POCKETS) { disc(c, ...toPx(x, zz), s * 0.092, '#2a1810'); disc(c, ...toPx(x, zz), s * 0.08, '#040306') }
    const cue = pg.balls[0], pull = poolPull(), aiming = pg.mode === 'solo' && !pg.rolling
    if (aiming) {
      const h = aimHit(pg.angle), [x, y] = toPx(cue.x, cue.z), [gx, gy] = toPx(h.gx, h.gz), fine = !h.ball || legalBall(h.ball), ink = fine ? 'rgba(255,255,255,0.9)' : '#ff6a5e'
      c.setLineDash([8, 7]); line(c, x, y, gx, gy, ink, 2.5); c.setLineDash([])
      hoop(c, gx, gy, T.r * s, ink, 2.5)
      // Which way the ball that is hit goes.
      if (h.ball) { const b = pg.balls[h.ball], k = 0.2 / (T.r * 2); line(c, ...toPx(b.x, b.z), ...toPx(b.x + (b.x - h.gx) * k, b.z + (b.z - h.gz) * k), ink, 2.5) }
    }
    pg.balls.forEach((b, i) => { if (!b.in) drawPoolBall(c, i, ...toPx(b.x, b.z), T.r * s) })
    if (aiming) {
      const dx = Math.sin(pg.angle), dz = Math.cos(pg.angle), at = far => toPx(cue.x - dx * far, cue.z - dz * far), tip = T.r + 0.02 + pull * 0.3
      c.lineCap = 'round'
      line(c, ...at(tip), ...at(tip + 1.2), '#d9b36c', s * 0.022)
      line(c, ...at(tip + 0.7), ...at(tip + 1.2), '#4a2413', s * 0.026)
      line(c, ...at(tip), ...at(tip + 0.015), '#4d8fd6', s * 0.022)
      c.lineCap = 'butt'
    }
    const br = z * 0.9, down = pg.balls.map((b, i) => i).filter(i => i && pg.balls[i].in)
    write(c, `${gName(pg.group)}  \u00b7  SHOTS ${pg.shots}${best('pool.best') ? `  \u00b7  BEST ${best('pool.best')}` : ''}`, W / 2, z * 1.1, z * 1.15, GOLD)
    down.forEach((i, k) => drawPoolBall(c, i, m.tall ? W / 2 + (k - (down.length - 1) / 2) * br * 2.1 : br * 1.4, m.tall ? z * 2.85 : cy - hy + k * Math.min(br * 2.1, hy / 7), br))
    // The power, green to red.
    const x = m.tall ? W - 34 : W - 44, h = hy * 2, y = cy - hy
    c.fillStyle = '#241c2b'; c.fillRect(x, y, 20, h)
    c.fillStyle = pull > 0.78 ? '#ff3b30' : pull > 0.42 ? GOLD : '#7cff6b'; c.fillRect(x, y + h * (1 - pull), 20, h * pull)
    const tip = pg.mode === 'shown' ? `${pg.note}  ${touch ? 'TAP' : 'CLICK'} TO PLAY AGAIN` : pg.rolling ? '' : pull > SOFTEST ? 'LET GO TO SHOOT' : pg.from >= 0 ? 'PULL AWAY FROM THE BALL' : pg.note || (touch ? 'HOLD BEHIND THE WHITE BALL, PULL BACK, LET GO' : 'AIM FROM BEHIND THE WHITE BALL. HOLD, PULL BACK, LET GO')
    write(c, tip, W / 2, H - m.low * 0.45, z, WHITE, 'center', W * 0.96)
  }
