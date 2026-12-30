  // ---------------------------------------------------------------- The laser show: 24 beams, four acts of 16 seconds, the same on every screen
  // A beam stands on its lamp and leans, so the game can swing it from there by itself (glide, spin). One message a beam for each act.
  // Every fourth act ends as the eye winks: 64 seconds is eight winks. Slow fades between acts, and nothing flashes.
  const DEG = 180 / Math.PI, ACT = 16, LASER = ['#ff2d8f', '#12e0d0', GOLD]
  /** The turn that leans an upright beam at `from` towards `to`, and how long it has to be. */
  const aim = (from, to) => {
    const a = spot(from), b = spot(to), d = b.map((v, i) => v - a[i]), long = Math.hypot(...d)
    return { turn: [0, Math.atan2(d[2], -d[0]) * DEG, Math.acos(d[1] / long) * DEG], long }
  }
  /** The same lean said the way that is nearest to another, so that a swing takes the short way round. */
  const nearest = (turn, other) => {
    let best = turn
    for (const flip of [0, 1]) for (const k of [-2, -1, 0, 1, 2]) {
      const y = turn[1] + flip * 180 + k * 360
      if (Math.abs(y - other[1]) < Math.abs(best[1] - other[1])) best = [0, y, flip ? -turn[2] : turn[2]]
    }
    return best
  }
  const lasers = []
  const laser = (from, rig) => lasers.push({ from, rig, thing: plot.cylinder({ at: spot(from), size: [0.1, 1, 0.1], color: GOLD, glow: 3, opacity: 0, shadow: false }), shown: 0 })
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) laser([s * 11.35, 2.95, 11.35], act => [
    { a: [s * (9.6 - 2 * j), 9 + 2 * j, 3.6], b: [s * 0.4 * j, 31, -4.2], secs: 8, color: GOLD },
    { a: [s * 11, 4 + 7 * j, 3.9], b: [-s * 2, 9 + 7 * j, 3.6], secs: 4, color: LASER[1] },
    { a: [-s * (10 - 3 * j), 8 + 6 * j, 3.8], b: [s * (2 + 2 * j), 26 - 6 * j, 3.4], secs: 16 / 3, color: LASER[0] },
    { a: [s * 3 * j, 29, -2], b: [s * 0.9 * (j - 1), 14.5, 3.3], secs: 4, color: LASER[j] }, // on the eye at 4 seconds in every 8: the wink
  ][act])
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) laser([s * 10.82, 9.35, -11.55], act => ({
    a: [s * 10.75, 12 + 3 * j, 2], b: [s * 10.6, 30, -9 + 2 * j], secs: [8, 4, 16 / 3, 4][act], color: [GOLD, LASER[1], LASER[0], LASER[j]][act],
  }))
  for (let i = 0; i < 6; i++) laser([0, 31.3, -4.75], act => ({ spin: [10, 18, -14, 26][act], turn: [0, i * 60, 122], long: 12, color: [GOLD, LASER[1], LASER[0], LASER[i % 3]][act] }))
  for (let i = 0; i < 6; i++) laser([-1.5 + 0.6 * i, 3.75, 4.7], act => {
    const k = i - 2.5
    return [
      { a: [k * 2.2, 4.8, 11.8], b: [k * 3.4, 6.5, 11.8], secs: 8, color: GOLD },
      { a: [k * 1.4 - 4, 5.2, 11.8], b: [k * 1.4 + 4, 5.2, 11.8], secs: 4, color: LASER[1] },
      { a: [-k * 3, 5, 11.8], b: [k * 3, 7, 11.8], secs: 16 / 3, color: LASER[0] },
      { a: [k * 3.6, 5, 11.8], b: [k * 2.4, 13, 9.5], secs: 4, color: LASER[i % 3] },
    ][act]
  })
  const arrange = act => {
    for (const l of lasers) {
      const o = l.rig(act)
      l.color = o.color
      if (o.spin) {
        l.thing.set({ turn: o.turn, scale: [1, o.long, 1], color: o.color, glow: 3 })
        l.thing.spin?.([0, o.spin, 0])
        continue
      }
      const a = aim(l.from, o.a), b = aim(l.from, o.b)
      l.thing.set({ turn: a.turn, scale: [1, a.long, 1], color: o.color, glow: 3 })
      l.thing.glide?.({ turn: nearest(b.turn, a.turn), scale: [1, b.long, 1] }, o.secs, { loop: true })
    }
  }
  const LEVELS = [0.2, 0.34, 0.34, 0.46], laserBeat = beat(10)
  let laserAct = -1, saluteUntil = -9, saluting = false, cheered = false
  /** A big win: every beam turns gold for a few seconds. */
  const salute = () => { if (plot.time > saluteUntil) saluteUntil = plot.time + 6 }
  const laserShow = () => {
    const t = plot.time
    if (!laserBeat(t)) return
    const c = t % (ACT * 4), act = Math.floor(c / ACT), u = c % ACT, left = saluteUntil - t
    if (act !== laserAct) { laserAct = act; saluting = false; arrange(act) }
    if (left > 0 !== saluting) { saluting = left > 0; for (const l of lasers) l.thing.set({ color: saluting ? GOLD : l.color, glow: 3 }) }
    const fade = Math.max(0, Math.min(1, u / 2, (ACT - u) / 1.6)), level = fade * (saluting ? 0.6 : LEVELS[act])
    for (const l of lasers) if (Math.abs(l.shown - level) > 0.015 || (level === 0 && l.shown)) { l.shown = level; l.thing.set({ opacity: level }) }
    if (act !== 3) cheered = false
    else if (!cheered && u > 13.3) {
      cheered = true
      if (typeof plot.burst === 'function') for (const x of [-5, 5]) plot.burst('confetti', { at: spot([x, 9, 5.5]), color: GOLD, to: '#fff0c0', count: 45 })
    }
  }
  laserShow()

  words('BEACH BAR', [10, 2.25, 7.4], { size: 0.28, color: TEAL, glow: 2.2, turn: -90 })
  words('LIFT  lobby tables vip club spa pent roof', [6.19, 2.68, -8.38], { size: 0.09, color: GOLD, glow: 2.5 })
  words('RECEPTION', [0, 1.22, -7.58], { size: 0.16, color: GOLD, glow: 2 })
  if (plot.kept('night.end') == null) plot.keep('night.end', plot.time + 15 * 3600)
  const nightClock = label([0, 1.52, -7.52], { size: 0.12, color: PINK, glow: 2.8 })
  let clockShown = false
  const nightLeft = () => Math.max(0, Number(plot.kept('night.end')) - plot.time)
  const nightText = () => {
    const left = nightLeft()
    if (left <= 0) return 'THE NIGHT IS ON'
    const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = Math.floor(left % 60)
    return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
  }
  words('EXIT', [-3.35, 2.78, -11.32], { size: 0.22, color: GOLD, glow: 2.6 })
  // Six lamps is the most a plot may have: the hall, the door, three in the club and one over the pool.
  const lamp = (x, y, z, color, reach, strength) => plot.lamp({ at: spot([x, y, z]), color, reach, strength })
  lamp(0, 3.55, -3, '#ffd7a0', 15, 1.8)
  lamp(0, 3.4, 3.4, PINK, 9, 1.2)
  lamp(-5.5, LEVEL.club + 2.9, -7.5, WHITE, 10, 1.2)
  lamp(5.4, LEVEL.club + 2.3, -2.55, '#9b5cff', 7, 1.05)
  const stageLamp = lamp(0, LEVEL.club + 2.9, -2.6, WHITE, 13, 2)
  lamp(-2.5, LEVEL.deck + 1.35, -0.4, TEAL, 14, 1.6)

