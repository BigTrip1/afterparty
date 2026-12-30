  // ---------------------------------------------------------------- Pool
  // The table's own terms: x across, z along, metres from its middle. Ball 0 is the cue ball. 1–7 solids, 8 black, 9–15 stripes.
  const T = { x: 5.4, z: -2.55, y: LEVEL.club + 0.82, hw: 0.65, hl: 1.3, r: 0.05 }
  plot.model('files/pool-table.glb', { at: spot([T.x, LEVEL.club, T.z]), turn: [0, quarter, 0] })
  const gap = T.r * 2 * 1.04
  const TRI = []
  for (let row = 0; row < 5; row++) {
    const n = row + 1, z = 0.5 + row * gap * 0.866, x0 = -(n - 1) * gap / 2
    for (let i = 0; i < n; i++) TRI.push([x0 + i * gap, z])
  }
  const ORDER = [1, 9, 12, 7, 8, 15, 14, 3, 10, 6, 11, 2, 13, 4, 5]
  const RACK = [[0, -0.78], ...Array.from({ length: 15 }, (_, i) => {
    const slot = ORDER.indexOf(i + 1)
    return TRI[slot]
  })]
  const COLOURS = [WHITE, '#ffd54a', '#2d6bff', '#e53935', '#7b3cff', '#ff8c2a', '#2ecc55', '#8b1a2a', '#15151a', '#ffe082', '#7aa8ff', '#ff8a80', '#b388ff', '#ffb74d', '#81c784', '#c48b8b']
  const POCKETS = [[-T.hw, -T.hl], [T.hw, -T.hl], [-T.hw, 0], [T.hw, 0], [-T.hw, T.hl], [T.hw, T.hl]]
  const ballThings = COLOURS.map(color => made.ball({ size: [T.r * 2, T.r * 2, T.r * 2], color, glow: color === WHITE ? 0.35 : 0.12, visible: false }))
  const racked = plot.model('files/rack.glb', { at: spot([T.x, T.y, T.z]), turn: [0, quarter, 0] })
  const cue = made.box({ size: [0.028, 0.028, 1.35], color: '#5c3a22', glow: 0.45, visible: false })
  const ghost = made.ball({ size: [0.12, 0.12, 0.12], color: WHITE, glow: 3.6, opacity: 0.55, visible: false })
  const aimLine = made.box({ size: [0.018, 0.018, 1], color: WHITE, glow: 4.2, opacity: 0.95, visible: false })
  const powerRail = made.box({ size: [0.09, 1.35, 0.09], color: '#141018', glow: 0.8, visible: false })
  const powerFill = made.box({ size: [0.12, 0.1, 0.12], color: WHITE, glow: 3.6, visible: false })
  // North of the table, the side you pay from. Place once on the floor — not every frame.
  const POOL_SEAT = [T.x, LEVEL.club + 0.12, T.z + T.hl + 0.85]
  const poolEye = () => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    GAME = 'pool'
    hud.open()
    holdMe(true)
    setView({ at: spot([T.x, T.y + 3.5, T.z]), look: spot([T.x, T.y, T.z]), fov: 28, lock: true })
  }
  const poolLabel = label([T.x, LEVEL.club + 3.22, T.z + T.hl + 0.58], { size: 0.13 })
  const poolRecord = label([T.x, LEVEL.club + 3.4, T.z + T.hl + 0.58], { size: 0.1, color: GOLD })
  const shootPad = pad(T.x, LEVEL.club, T.z, 3.8, 2.2, 5.0)
  const poolStand = post(WALL_X, LEVEL.club, -2.05, WHITE)
  const pg = { mode: 'off', balls: [], group: 0, pots: [0, 0], shots: 0, down: 0, step: 'aim', angle: 0, from: 0, due: 0, rolling: false, shooter: '', queued: 0, until: 0, was: [], firstHit: 0 }
  const groupOf = i => (i >= 1 && i <= 7 ? 1 : i >= 9 ? 2 : 0)
  const gName = g => (g === 1 ? 'SOLIDS' : g === 2 ? 'STRIPES' : 'OPEN TABLE')
  const onTheEight = who => {
    const g = shooterGroup(who)
    return !!(g && [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].every(i => groupOf(i) !== g || pg.balls[i].in))
  }
  const legalBall = (who, i) => {
    if (!i) return false
    const g = shooterGroup(who)
    if (!g) return true
    if (onTheEight(who)) return i === 8
    return groupOf(i) === g
  }
  const drawBalls = () => {
    const resting = pg.mode === 'off'
    racked.set({ visible: resting })
    if (resting) return ballThings.forEach(b => b.set({ visible: false }))
    let stack = 0
    pg.balls.forEach((b, i) => {
      ballThings[i].set({ scale: 1 })
      if (!i) return ballThings[0].set({ at: spot([T.x + b.x, T.y, T.z + b.z]), visible: !b.in })
      if (b.in) {
        ballThings[i].set({ visible: true, at: spot([T.x - T.hw + 0.1 + stack * 0.11, T.y + 0.02, T.z + T.hl + 0.14]) })
        stack++
      } else ballThings[i].set({ at: spot([T.x + b.x, T.y, T.z + b.z]), visible: true })
    })
  }
  const rack = () => {
    pg.balls = RACK.map(([x, z]) => ({ x, z, vx: 0, vz: 0, in: false }))
    Object.assign(pg, { shots: 0, down: 0, pots: [0, 0], group: 0, rolling: false, step: 'aim', angle: 0, was: [], firstHit: 0 })
    drawBalls()
  }
  const myShot = () => !pg.rolling && pg.mode === 'solo'
  const power = () => { const u = ((plot.time - pg.from) * 0.9) % 2; return Math.max(0.08, u < 1 ? u : 2 - u) }
  const hudBalls = () => {
    const sol = [1, 2, 3, 4, 5, 6, 7].filter(i => !pg.balls[i]?.in).length
    const str = [9, 10, 11, 12, 13, 14, 15].filter(i => !pg.balls[i]?.in).length
    return `S${sol} ${str}T`
  }
  const stopPool = () => {
    pg.mode = 'off'
    pg.queued = 0
    rack()
    poolShow()
    poolFree()
  }
  const leavePool = () => {
    if (pg.mode === 'off' && GAME !== 'pool') return
    if (GAME === 'pool') return shutHud()
    stopPool()
  }
  const poolShow = () => {
    shootPad.set({ visible: false })
    cue.set({ visible: false })
    ghost.set({ visible: false })
    aimLine.set({ visible: false })
    powerRail.set({ visible: false })
    powerFill.set({ visible: false })
    const canLeave = pg.mode === 'solo' || pg.mode === 'shown'
    poolStand.set({ visible: (OPEN.pool && !poolTaken()) || canLeave })
    if (canLeave) poolStand.use('leave 8-ball', () => { leavePool(); plot.say('Left the table.', 2) }, { reach: 0.8 })
    else if (OPEN.pool && !poolTaken()) poolStand.use('play 8-ball', soloPool, { reach: 1.6 })
    poolRecord(best('pool.best') ? `8-ball best: ${best('pool.best')} shots` : '8-ball best: —')
    if (!OPEN.pool) return poolLabel('Pool: opening soon')
    if (pg.mode === 'solo' || pg.mode === 'shown') poolLabel(`${hudBalls()} · ${gName(pg.group)} · ${pg.shots}`)
    else poolLabel(best('pool.best') ? `House 8-ball: ${best('pool.best')} shots` : '8-ball: first pot is your group, then the 8')
  }
  const nextShot = () => { pg.step = 'aim'; pg.due = plot.time + 45; poolShow() }
  /** One step of the balls rolling. Returns whether any still moves. */
  const roll = h => {
    let moving = false
    pg.balls.forEach((b, i) => {
      if (b.in) return
      const v = Math.hypot(b.vx, b.vz)
      if (v < 0.03) { b.vx = b.vz = 0; return }
      const k = Math.max(0, v - 1.1 * h) / v
      b.vx *= k; b.vz *= k; b.x += b.vx * h; b.z += b.vz * h
      moving = true
      if (POCKETS.some(([px, pz]) => Math.hypot(b.x - px, b.z - pz) < 0.105) || Math.abs(b.x) > T.hw + 0.03 || Math.abs(b.z) > T.hl + 0.03) {
        b.in = true; b.vx = b.vz = 0
        sound('drop', [T.x + b.x, T.y, T.z + b.z], i ? 0.5 : 0.3)
        return
      }
      const mouthX = Math.abs(b.z) > T.hl - 0.12 || Math.abs(b.z) < 0.1, mouthZ = Math.abs(b.x) > T.hw - 0.12
      if (Math.abs(b.x) > T.hw - T.r && !mouthX) { b.x = Math.sign(b.x) * (T.hw - T.r); b.vx *= -0.8 }
      if (Math.abs(b.z) > T.hl - T.r && !mouthZ) { b.z = Math.sign(b.z) * (T.hl - T.r); b.vz *= -0.8 }
    })
    const nBalls = pg.balls.length
    for (let i = 0; i < nBalls; i++) for (let j = i + 1; j < nBalls; j++) {
      const a = pg.balls[i], b = pg.balls[j]
      if (a.in || b.in) continue
      const dx = b.x - a.x, dz = b.z - a.z, apart = Math.hypot(dx, dz)
      if (apart >= T.r * 2 || apart === 0) continue
      const nx = dx / apart, nz = dz / apart, closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, overlap = (T.r * 2 - apart) / 2
      a.x -= nx * overlap; a.z -= nz * overlap; b.x += nx * overlap; b.z += nz * overlap
      if (closing > 0) {
        const bump = closing * 0.975
        a.vx -= nx * bump; a.vz -= nz * bump; b.vx += nx * bump; b.vz += nz * bump
        if (!pg.firstHit) {
          if (i === 0) pg.firstHit = j
          else if (j === 0) pg.firstHit = i
        }
      }
    }
    return moving
  }
  const strike = (angle, strength, who) => {
    const speed = 1.2 + 4.3 * strength / 1000, c = pg.balls[0]
    c.vx = Math.sin(angle / 1000) * speed; c.vz = Math.cos(angle / 1000) * speed
    Object.assign(pg, { rolling: true, shooter: who, step: 'roll', was: pg.balls.map(b => b.in), firstHit: 0 })
    sound('hit', [T.x + c.x, T.y, T.z + c.z], 0.5)
    poolShow()
  }
  function press() {
    if (!myShot()) return
    if (pg.step === 'aim') { pg.step = 'power'; pg.from = plot.time; plot.say('Aim locked. E again when the bar is the power you want.', 3); return poolShow() }
    const angle = Math.round(pg.angle * 1000), strength = Math.round(power() * 1000)
    strike(angle, strength, me)
  }
  const roomAt = (x, z, skip) => pg.balls.every((b, i) => i === skip || b.in || Math.hypot(b.x - x, b.z - z) > T.r * 2 + 0.005)
  const respot = (i, z0) => {
    const b = pg.balls[i], spots = i ? [[RACK[i][0], RACK[i][1]], [0, 0.5], [0, 0], [0.12, 0], [-0.12, 0]] : [[0, z0 ?? -0.78], [0.12, -0.78], [-0.12, -0.78], [0.24, -0.78], [-0.24, -0.78], [0.36, -0.78], [-0.36, -0.78]]
    const at = spots.find(([x, z]) => roomAt(x, z, i)) || spots[0]
    b.in = false; b.vx = b.vz = 0; b.x = at[0]; b.z = at[1]
  }
  const shooterGroup = () => pg.group
  const assignGroup = (who, g) => { pg.group = g }
  const endSoloRack = (ok, msg) => {
    if (ok) {
      const record = best('pool.best')
      if (!record || pg.shots < record) { plot.keep('pool.best', pg.shots); plot.say(`${msg} ${pg.shots} shots: a new house record!`, 5); sound('level-up', [T.x, T.y, T.z]) }
      else plot.say(`${msg} ${pg.shots} shots. The house record is ${record}.`, 5)
    } else plot.say(msg, 5)
    pg.mode = 'shown'; pg.until = plot.time + 5
    return poolShow()
  }
  /** The table after a shot, as its shooter saw it settle: every screen takes this as what happened. */
  const settled = (res, who) => {
    pg.rolling = false
    pg.balls.forEach((b, i) => {
      b.vx = b.vz = 0; b.in = res.b[i * 2] === 9999
      if (!b.in) { b.x = res.b[i * 2] / 1000; b.z = res.b[i * 2 + 1] / 1000 }
    })
    const was = pg.was.length === pg.balls.length ? pg.was : pg.balls.map(() => false)
    const fresh = i => !was[i] && pg.balls[i].in
    const cueIn = fresh(0), eightIn = fresh(8)
    const solids = [1, 2, 3, 4, 5, 6, 7].filter(fresh), stripes = [9, 10, 11, 12, 13, 14, 15].filter(fresh)
    pg.down = pg.balls.filter((b, i) => i && b.in).length
    pg.shots++
    if (cueIn) respot(0)
    if (eightIn && pg.shots === 1) respot(8)
    drawBalls()
    const g = shooterGroup(who)
    const first = Number.isInteger(res.h) ? res.h : (pg.firstHit || 0)
    const onBreak = pg.shots === 1
    const wasOnEight = g && [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].every(i => groupOf(i) !== g || was[i])
    const firstOk = !first ? false : !g ? true : wasOnEight ? first === 8 : groupOf(first) === g
    const foul = !onBreak && ((!first && !cueIn) || (g && first && !firstOk))
    const clearBefore = wasOnEight
    if (eightIn && pg.shots === 1) {
      plot.say('The 8 went down on the break. It is back on the spot.', 4)
      return nextShot()
    }
    if (eightIn) {
      if (clearBefore && !cueIn && !foul) return endSoloRack(true, '8-ball. You win.')
      return endSoloRack(false, cueIn ? 'Cue ball in on the 8. You lose.' : 'The 8 went down too soon. You lose.')
    }
    if (cueIn) plot.say('Cue ball in. It is back behind the line.', 3)
    else if (foul) plot.say(first ? 'Foul. Hit your own ball first.' : 'Foul. You hit nothing.', 3)
    if (!pg.group && !cueIn && !foul) {
      if (solids.length && !stripes.length) { assignGroup(who, 1); plot.say('You are SOLIDS. Clear 1 to 7, then the 8.', 4) }
      else if (stripes.length && !solids.length) { assignGroup(who, 2); plot.say('You are STRIPES. Clear 9 to 15, then the 8.', 4) }
    }
    if (pg.shots >= 40) return endSoloRack(false, `That was 40 shots. ${pg.down} down.`)
    return nextShot()
  }
  const poolTaken = () => pg.mode !== 'off'
  const soloPool = () => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    if (poolTaken()) { pg.queued++; return plot.say('Your game of pool starts as soon as the table is free.', 4) }
    pg.mode = 'solo'
    tellPlay('POOL')
    rack()
    poolEye()
    plot.say('Move around the cue to aim, pull back for power, let go to shoot. First pot is your group, then the 8.', 6)
    nextShot()
  }
  onPlayKey = () => {}
  const poolFree = () => { if (!poolTaken() && pg.queued > 0) { pg.queued--; soloPool() } }
  poolStand.use('play 8-ball', soloPool, { reach: 1.6 })
  if (OPEN.pool) words('8-BALL  free play', [8.35, LEVEL.club + 1.05, -1.2], { size: 0.09, turn: -90 })
  rack()
  const playPool = dt => {
    if (pg.rolling) {
      let left = Math.min(dt, 0.1), moving = true
      while (left > 0 && moving) { moving = roll(1 / 120); left -= 1 / 120 }
      drawBalls()
      if (moving) return
      pg.rolling = false
      if (pg.shooter !== me) return
      const res = { n: pg.shots, h: pg.firstHit || 0, b: pg.balls.flatMap(b => (b.in ? [9999, 0] : [Math.round(b.x * 1000), Math.round(b.z * 1000)])) }
      settled(res, me)
    } else if (myShot()) {
      const c = pg.balls[0]
      const p = here()
      if (GAME === 'pool') {
        ghost.set({ visible: false }); aimLine.set({ visible: false }); powerFill.set({ visible: false }); powerRail.set({ visible: false }); cue.set({ visible: false })
        return
      }
      const dx = Math.sin(pg.angle), dz = Math.cos(pg.angle)
      let reach = 2.4, aimI = 0
      pg.balls.forEach((b, i) => {
        if (!i || b.in) return
        const ox = b.x - c.x, oz = b.z - c.z, proj = ox * dx + oz * dz
        if (proj < 0.08) return
        const perp = Math.hypot(ox - dx * proj, oz - dz * proj)
        if (perp < T.r * 2 && proj < reach) { reach = Math.max(0.16, proj - T.r * 2); aimI = i }
      })
      const gx = c.x + dx * (reach + T.r), gz = c.z + dz * (reach + T.r)
      const pwr = pg.step === 'power' ? power() : 0.08
      const legal = aimI && legalBall(me, aimI)
      const ghostCol = !aimI ? WHITE : legal ? GOLD : '#ff2d2d'
      const yaw = pg.angle * 180 / Math.PI + quarter
      ghost.set({ at: spot([T.x + gx, T.y + 0.014, T.z + gz]), color: ghostCol, glow: legal ? 4.4 : 3.2, scale: 1, visible: true })
      const mid = reach / 2
      aimLine.set({ at: spot([T.x + c.x + dx * mid, T.y + 0.016, T.z + c.z + dz * mid]), turn: [0, yaw, 0], scale: [1, 1, Math.max(0.18, reach)], glow: pg.step === 'aim' ? 4.4 : 2.6, color: pg.step === 'aim' ? ghostCol : GOLD })
      const railX = T.x - T.hw - 0.22, railZ = T.z + 0.2
      powerRail.set({ at: spot([railX, T.y + 0.08, railZ]), visible: true })
      powerFill.set({
        at: spot([railX, T.y + 0.08 - 0.58 + 1.16 * pwr, railZ]),
        color: pwr > 0.78 ? '#ff2d2d' : pwr > 0.42 ? GOLD : '#7CFF6B',
        glow: pwr > 0.78 ? 4.4 : 3.4,
        visible: true,
      })
      const pull = pg.step === 'power' ? 0.08 + 0.38 * pwr : 0
      const hx = p ? p[0] : T.x + c.x - dx * 1.5
      const hz = p ? p[2] : T.z + c.z - dz * 1.5
      const hy = LEVEL.club + 1.02
      const grip = 0.4
      const horiz = Math.hypot(T.x + c.x - hx, T.z + c.z - hz) || 1
      const long = Math.min(1.7, Math.max(1.05, horiz - grip - pull - 0.06))
      const along = grip + pull + long / 2
      cue.set({
        at: spot([hx + dx * along, hy, hz + dz * along]),
        turn: [0, yaw, 0],
        scale: [2.2, 2.2, long / 1.35],
        color: '#6a4228',
        glow: 0.7,
        visible: true,
      })
    } else {
      ghost.set({ visible: false }); aimLine.set({ visible: false }); powerFill.set({ visible: false }); powerRail.set({ visible: false }); cue.set({ visible: false })
    }
  }

