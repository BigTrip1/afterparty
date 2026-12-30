  // ---------------------------------------------------------------- Darts
  // The board on the screen has the rings of a real one. Places on it are in its own millimetres from the middle: x to the right, y up.
  const BOARD = { y: LEVEL.club + 1.75, z: 1, order: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] }
  model('files/dartboard.glb', [8.685, BOARD.y, BOARD.z], { turn: -90 })
  /** What a dart at x, y scores. The inner bull is a double for a checkout. */
  const hit = (x, y) => {
    const r = Math.hypot(x, y)
    if (r > 170) return { pts: 0, name: 'MISS', n: 0 }
    if (r <= 6.35) return { pts: 50, name: 'BULL', n: 25, dbl: true }
    if (r <= 15.9) return { pts: 25, name: '25', n: 25 }
    const n = BOARD.order[Math.floor((Math.atan2(x, y) / TAU + 1) % 1 * 20 + 0.5) % 20]
    if (r >= 162) return { pts: n * 2, name: `D${n}`, n, dbl: true }
    if (r >= 99 && r <= 107) return { pts: n * 3, name: `T${n}`, n }
    return { pts: n, name: `${n}`, n }
  }
  // East club wall (inner face x=8.7): the posts to play darts and pool at.
  const WALL_X = 8.52
  const best = key => Number(plot.kept(key)) || 0
  const GAMES = [
    { name: '501', key: 'darts.501', left: 501, how: ['GET TO 0', 'LAST DART A DOUBLE'] },
    { name: '301', key: 'darts.301', left: 301, how: ['GET TO 0', 'LAST DART A DOUBLE'] },
    { name: 'first to bullseye', key: 'darts.bull', how: ['HIT THE RED MIDDLE'] },
    { name: 'around the world', key: 'darts.world', how: ['HIT 1 TO 20', 'THEN THE BULL'] },
  ]
  // left: points to go. target: the next number round the world. hold: since when the player has been aiming. next: when the turn is cleared.
  const dg = { mode: 'off', game: GAMES[0], left: 0, start: 0, target: 1, n: 0, hits: [], bust: false, end: '', hold: 0, fly: null, next: 0, until: 0 }
  const dartPtr = { x: 0, y: 0 }
  const dartSound = (name, volume) => sound(name, [8.6, BOARD.y, BOARD.z], volume)
  const beginVisit = () => Object.assign(dg, { hits: [], start: dg.left, bust: false, next: 0, hold: 0, fly: null })
  const beginSolo = game => {
    Object.assign(dg, { mode: 'solo', game, left: game.left || 0, target: 1, n: 0, end: '' })
    beginVisit()
    if (GAME !== 'darts') openScreen('darts', 'DARTS')
  }
  const stopDarts = () => { dg.mode = 'off'; beginVisit() }
  const dartShow = () => dartStand.set({ visible: OPEN.darts })
  const dartStand = post(WALL_X, LEVEL.club, -0.2, WHITE)
  dartStand.use('play darts', () => plot.choose('Play darts', GAMES.map(g => g.name), i => { if (i >= 0) beginSolo(GAMES[i]) }), { reach: 1.6 })
  /** Where a dart let go now would land. The hand sways: most in a quick jab, least from half a second to two seconds of holding, and then
   *  the arm tires. It is the same for a mouse, a finger and E, and the dart lands where the cross is: there is no luck in it. */
  const dartAt = () => {
    const t = plot.time, held = dg.hold ? t - dg.hold : 0, sway = 3.5 + 11 * Math.max(0, 1 - held / 0.5) + 5 * Math.max(0, Math.min(2, held - 2))
    return [dartPtr.x + sway * Math.sin(t * 2.3), dartPtr.y + sway * Math.cos(t * 3.1)]
  }
  const landed = (x, y) => {
    const h = hit(x, y), now = dg.left - h.pts, want = dg.target > 20 ? 25 : dg.target
    dg.hits.push({ ...h, x, y })
    dg.n++
    dartSound(h.pts ? 'hit' : 'drop', 0.6)
    let won = h.pts === 50
    if (dg.game.left) {
      won = now === 0 && !!h.dbl
      dg.bust = !won && now < 2
      dg.left = dg.bust ? dg.start : now
    } else if (dg.game.key === 'darts.world') {
      if (h.n === want) dg.target++
      won = dg.target > 21
    }
    if (won) {
      const record = best(dg.game.key), better = !record || dg.n < record
      if (better) plot.keep(dg.game.key, dg.n)
      dg.end = better ? 'NEW HOUSE RECORD' : `HOUSE RECORD ${record}`
      dartSound('level-up', 0.6)
      dg.mode = 'shown'; dg.until = plot.time + 15
    } else if (dg.bust || dg.hits.length > 2) dg.next = plot.time + 1.2
  }
  const dartInput = (e, W, H) => {
    if (e.at) [dartPtr.x, dartPtr.y] = dartMap(W, H).toBoard(e.at)
    const step = { left: [-4, 0], right: [4, 0], up: [0, 4], down: [0, -4] }[e.key]
    if (step && e.down) { dartPtr.x += step[0]; dartPtr.y += step[1] }
    if (e.key !== 'fire' && e.key !== 'use') return
    if (e.down) {
      if (dg.mode === 'solo' && !dg.fly && !dg.next) dg.hold = plot.time
      if (dg.mode === 'shown' && plot.time > dg.until - 14) beginSolo(dg.game)
    } else if (dg.hold) {
      const [x, y] = dartAt()
      dg.hold = 0
      if (Math.hypot(x, y) > 225) return // let go beside the board: the dart stays in the hand
      dg.fly = { x, y, from: plot.time }
      dartSound('step', 0.4)
    }
  }
