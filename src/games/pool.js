  // ---------------------------------------------------------------- Pool
  // The table's own terms: x across, z along, metres from its middle. Ball 0 is the cue ball. 1-7 solids, 8 black, 9-15 stripes.
  // The cloth is that of a 9-foot table. The balls are bigger than real ones, and the pockets with them, so that their numbers can be read on a phone.
  const T = { x: 5.4, z: -2.55, y: LEVEL.club + 0.82, hw: 0.65, hl: 1.3, r: 0.05 }
  model('files/pool-table.glb', [T.x, LEVEL.club, T.z])
  const racked = plot.model('files/rack.glb', { at: spot([T.x, T.y, T.z]), turn: [0, quarter, 0] })
  const RACK = [[0, -0.78]], gap = T.r * 2 * 1.01
  ;[1, 9, 12, 7, 8, 15, 14, 3, 10, 6, 11, 2, 13, 4, 5].forEach((ball, i) => {
    const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), k = i - row * (row + 1) / 2
    RACK[ball] = [(k - row / 2) * gap, 0.5 + row * gap * 0.866]
  })
  const COLOURS = [WHITE, '#ffc91f', '#2d6bff', '#e53935', '#7b3cff', '#ff7a1a', '#1fa84a', '#8b1a2a', '#15151a', '#ffc91f', '#2d6bff', '#e53935', '#7b3cff', '#ff7a1a', '#1fa84a', '#8b1a2a']
  const POCKETS = [-1, 1].flatMap(k => [[k * T.hw, -T.hl], [k * (T.hw + 0.03), 0], [k * T.hw, T.hl]])
  const poolLabel = label([T.x, LEVEL.club + 3.22, T.z + T.hl + 0.58], { size: 0.13 })
  // from: how far the press began from the cue ball, -1 for no press. far: how far it is now. charge: since when E is held. turn: the arrow that is held.
  const pg = { mode: 'off', balls: [], was: [], group: 0, shots: 0, first: 0, note: '', angle: 0, from: -1, far: 0, charge: 0, turn: 0, rolling: false, left: 0, until: 0 }
  const groupOf = i => (i >= 1 && i <= 7 ? 1 : i >= 9 ? 2 : 0)
  const gName = g => (g === 1 ? 'SOLIDS' : g === 2 ? 'STRIPES' : 'OPEN TABLE')
  /** Whether this group was cleared, so that the 8 is next. */
  const cleared = (g, gone) => !!g && gone.every((is, i) => is || groupOf(i) !== g)
  const legalBall = i => (!pg.group ? i !== 8 : cleared(pg.group, pg.balls.map(b => b.in)) ? i === 8 : groupOf(i) === pg.group)
  const rack = () => {
    pg.balls = RACK.map(([x, z]) => ({ x, z, vx: 0, vz: 0, in: false }))
    Object.assign(pg, { mode: 'solo', shots: 0, group: 0, rolling: false, angle: 0, note: '', from: -1, charge: 0, turn: 0 })
  }
  const stopPool = () => { pg.mode = 'off'; pg.rolling = false }
  const poolShow = () => poolLabel(best('pool.best') ? `8-ball best: ${best('pool.best')} shots` : '8-ball: your first pot is your group, then the 8')

  // How the balls run. Cloth slows a ball a little at any speed and more at a high one, a cushion gives back three quarters, and a full
  // break leaves at 8 metres a second. STEP is always the same, so that a shot is the same at 60, 144 and 240 pictures a second.
  const STEP = 1 / 480, SOFTEST = 0.08
  const roll = () => {
    let moving = false
    for (const [i, b] of pg.balls.entries()) {
      const v = Math.hypot(b.vx, b.vz)
      if (b.in || !v) continue
      const slow = Math.max(0, v - (0.2 + 0.14 * v) * STEP) / v
      b.vx *= slow; b.vz *= slow; b.x += b.vx * STEP; b.z += b.vz * STEP
      moving = true
      const ax = Math.abs(b.x), az = Math.abs(b.z)
      if (ax > T.hw - 0.01 || az > T.hl - 0.01 || Math.hypot(T.hw - ax, T.hl - az) < 0.105) {
        b.in = true; b.vx = b.vz = 0
        sound('drop', [T.x + b.x, T.y, T.z + b.z], i ? 0.5 : 0.3)
        continue
      }
      // No cushion at the mouth of a pocket.
      if (ax > T.hw - T.r && az > 0.075 && az < T.hl - 0.12) { b.x = Math.sign(b.x) * (T.hw - T.r); b.vx *= -0.76; b.vz *= 0.96 }
      if (az > T.hl - T.r && ax < T.hw - 0.12) { b.z = Math.sign(b.z) * (T.hl - T.r); b.vz *= -0.76; b.vx *= 0.96 }
    }
    for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) {
      const a = pg.balls[i], b = pg.balls[j], dx = b.x - a.x, dz = b.z - a.z, apart = Math.hypot(dx, dz)
      if (a.in || b.in || apart >= T.r * 2 || !apart) continue
      const nx = dx / apart, nz = dz / apart, closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, over = (T.r * 2 - apart) / 2
      a.x -= nx * over; a.z -= nz * over; b.x += nx * over; b.z += nz * over
      if (closing <= 0) continue
      const bump = closing * 0.97
      a.vx -= nx * bump; a.vz -= nz * bump; b.vx += nx * bump; b.vz += nz * bump
      if (!i && !pg.first) { pg.first = j; sound('hit', [T.x + b.x, T.y, T.z + b.z], Math.min(0.7, 0.15 + closing * 0.1)) }
    }
    return moving
  }
  /** power 0 to 1. The square of it leaves room for soft shots. */
  const strike = power => {
    const c = pg.balls[0], v = 0.3 + 7.7 * power * power
    c.vx = Math.sin(pg.angle) * v; c.vz = Math.cos(pg.angle) * v
    Object.assign(pg, { rolling: true, was: pg.balls.map(b => b.in), first: 0, left: 0, note: '', from: -1, charge: 0 })
    sound('tick', [T.x + c.x, T.y, T.z + c.z], 0.3 + power * 0.4)
  }
  /** Back on its spot, or beside it when another ball is there. */
  const respot = i => {
    const b = pg.balls[i], free = x => pg.balls.every(o => o === b || o.in || Math.hypot(o.x - x, o.z - RACK[i][1]) > T.r * 2)
    const x = [0, 0.11, -0.11, 0.22, -0.22, 0.33, -0.33, 0.44, -0.44].find(free) ?? 0
    Object.assign(b, { in: false, vx: 0, vz: 0, x, z: RACK[i][1] })
  }
  const endRack = (won, note) => {
    if (won) {
      const record = best('pool.best')
      if (!record || pg.shots < record) { plot.keep('pool.best', pg.shots); note = `${note} NEW HOUSE RECORD.`; poolShow() }
    }
    sound(won ? 'level-up' : 'gong', [T.x, T.y, T.z], 0.5)
    Object.assign(pg, { mode: 'shown', until: plot.time + 15, note })
  }
  /** The balls lie still: what this shot was worth. */
  const settle = () => {
    pg.rolling = false
    pg.shots++
    const fresh = i => pg.balls[i].in && !pg.was[i], onBreak = pg.shots === 1, g = pg.group, cueIn = fresh(0), eightIn = fresh(8), last = cleared(g, pg.was)
    const foul = cueIn || !pg.first || (!!g && (last ? pg.first !== 8 : groupOf(pg.first) !== g))
    if (cueIn) respot(0)
    if (eightIn && !onBreak) return endRack(last && !foul, last && !foul ? `YOU WIN IN ${pg.shots} SHOTS.` : last ? 'FOUL ON THE 8: YOU LOSE.' : 'THE 8 WENT DOWN TOO SOON.')
    if (eightIn) { respot(8); pg.note = 'THE 8 IS BACK ON ITS SPOT' }
    if (foul) { pg.note = cueIn ? 'FOUL: THE WHITE BALL WENT IN' : pg.first ? 'FOUL: HIT YOUR OWN BALLS FIRST' : 'FOUL: YOU HIT NOTHING'; return }
    const solid = [1, 2, 3, 4, 5, 6, 7].some(fresh), stripe = [9, 10, 11, 12, 13, 14, 15].some(fresh)
    if (!g && solid !== stripe) { pg.group = solid ? 1 : 2; pg.note = solid ? 'YOU ARE SOLIDS: 1 TO 7, THEN THE 8' : 'YOU ARE STRIPES: 9 TO 15, THEN THE 8' }
  }
  const playPool = dt => {
    if (!pg.rolling) { pg.angle += pg.turn * dt * 0.5; return }
    pg.left = Math.min(pg.left + dt, 0.1)
    while (pg.left >= STEP) { pg.left -= STEP; if (!roll()) return settle() }
  }
  /** How hard the shot would be if it were let go now, 0 to 1. The press pulls the cue back; holding E swings the power up and down. */
  const poolPull = () => {
    if (pg.charge) { const u = (plot.time - pg.charge) * 0.7 % 2; return u < 1 ? u : 2 - u }
    return pg.from < 0 ? 0 : Math.max(0, Math.min(1, (pg.far - pg.from) / 0.45))
  }
  /** The mouse or the finger holds the end of the cue: it points from there through the cue ball. A tap or a short drag shoots nothing. */
  const poolInput = (e, W, H) => {
    if (e.key === 'left' || e.key === 'right') { pg.turn = !e.down ? 0 : e.key === 'left' ? 1 : -1; return }
    const press = e.key === 'fire', cue = pg.balls[0]
    if (pg.mode === 'shown') { if (e.down && (press || e.key === 'use') && plot.time > pg.until - 14) rack(); return }
    if (pg.rolling) return
    if (e.at && (press || e.key === 'move')) {
      const [x, z] = poolMap(W, H).toXZ(e.at)
      pg.far = Math.hypot(x - cue.x, z - cue.z)
      if (pg.far > 0.02) pg.angle = Math.atan2(cue.x - x, cue.z - z)
      if (press && e.down) pg.from = pg.far
    }
    if (e.key === 'use' && e.down) pg.charge = plot.time
    if (e.down || (!press && e.key !== 'use')) return
    const power = poolPull()
    pg.from = -1; pg.charge = 0
    if (power > SOFTEST) strike(power)
  }
  const poolStand = post(WALL_X, LEVEL.club, -2.05, WHITE)
  poolStand.set({ visible: OPEN.pool })
  if (OPEN.pool) {
    poolStand.use('play 8-ball', () => { rack(); openScreen('pool', 'POOL') }, { reach: 1.6 })
    words('8-BALL  free play', [8.35, LEVEL.club + 1.05, -1.2], { size: 0.09, turn: -90 })
  }
