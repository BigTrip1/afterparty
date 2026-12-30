  // ---------------------------------------------------------------- Darts
  // The board is 1.2 m across. Positions on it are in millimetres of that, from its middle: x to the right, y up.
  const BOARD = { x: 8.62, y: LEVEL.club + 1.75, z: 1.0, order: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] }
  const dartboard = made.model('files/dartboard.glb', { at: spot([8.685, BOARD.y, BOARD.z]), turn: [0, -90 + quarter, 0] })
  /** What a dart at x, y scores: the rings of a real board, scaled up. Inner bull is a double for a checkout. */
  const hit = (x, y) => {
    const r = Math.hypot(x, y) * 0.375
    if (r > 170) return { pts: 0, name: 'Off the board', n: 0, dbl: false }
    if (r <= 6.35) return { pts: 50, name: 'Bullseye', n: 25, dbl: true }
    if (r <= 15.9) return { pts: 25, name: 'Outer bull', n: 25, dbl: false }
    const n = BOARD.order[Math.floor((Math.atan2(x, y) / TAU + 1) % 1 * 20 + 0.5) % 20]
    if (r >= 162) return { pts: n * 2, name: `Double ${n}`, n, dbl: true }
    if (r >= 99 && r <= 107) return { pts: n * 3, name: `Treble ${n}`, n, dbl: false }
    return { pts: n, name: `${n}`, n, dbl: false }
  }
  const onBoard = (x, y, out) => spot([BOARD.x - out, BOARD.y + y / 1000, BOARD.z + x / 1000])
  const DART_SEAT = [BOARD.x - 2.48, LEVEL.club + 0.23, BOARD.z]
  const DART_CAM = 2.5
  const dartFov = () => (plot.me && plot.me.tall ? 72 : 42)
  // East club wall (inner face x=8.7). Kit has no plot.menu, so pegs on this wall are the game pick.
  const WALL_X = 8.52
  const dartEye = () => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    GAME = 'darts'
    hud.open()
    holdMe(true)
    setView({ at: spot([BOARD.x - DART_CAM, BOARD.y, BOARD.z]), look: spot([BOARD.x, BOARD.y, BOARD.z]), fov: dartFov(), lock: true })
    dartboard.set({ at: spot([8.685, BOARD.y, BOARD.z]), scale: 1, glow: 1.05 })
  }
  const cross = made.ball({ size: [0.07, 0.07, 0.07], color: WHITE, glow: 6, visible: false })
  let dartFly = null
  const dartTurn = i => [0, 90 + quarter, 18 + i * 35]
  const dartThings = Array.from({ length: 3 }, (_, i) => made.model('files/dart.glb', { at: spot([0, -20, 0]), turn: dartTurn(i), visible: false }))
  const throwPad = pad(BOARD.x - 1.15, LEVEL.club, BOARD.z, 1.6, 2.2, 1.5)
  const dartStand = post(WALL_X, LEVEL.club, -0.2, WHITE)
  const GAMES = [
    { id: '501', name: '501', mark: '501' },
    { id: '301', name: '301', mark: '301' },
    { id: 'bull', name: 'first to bullseye', mark: 'BULL' },
    { id: 'world', name: 'around the world', mark: 'WORLD' },
  ]
  const dg = { mode: 'off', game: '501', log: [], left: 0, visit: 0, visitStart: 0, target: 1, n: 0, done: false, due: 0, queued: 0, until: 0, aim: 'spin', ang: 0, rad: 210, dirR: 1, last: null, visitHits: [], bust: false }
  const myThrow = () => !dg.done && dg.visit < 3 && dg.mode === 'solo'
  const dartWobble = () => {
    if (dg.aim !== 'depth') return [0, 0]
    const s = plot.time, amp = 7
    return [Math.sin(s * 2.1) * amp + Math.sin(s * 4.7) * amp * 0.4, Math.cos(s * 1.7) * amp + Math.sin(s * 3.9) * amp * 0.35]
  }
  const dartPoint = () => {
    const [wx, wy] = dartWobble()
    return [dg.rad * Math.sin(dg.ang) + wx, dg.rad * Math.cos(dg.ang) + wy]
  }
  const dartHot = h => h.dbl || h.pts === 50 || h.pts === 25 || (h.name && h.name.startsWith('Treble'))
  let dartAimName = ''
  const dartAim = dt => {
    if (GAME === 'darts' || !myThrow() || dartFly) return
    const h = hit(...dartPoint())
    const slow = dartHot(h)
    if (dg.aim !== 'depth') dg.ang += dt * (slow ? 0.12 : 0.26)
    else {
      dg.rad += dt * (slow ? 28 : 48) * dg.dirR
      if (dg.rad > 455) { dg.rad = 455; dg.dirR = -1 }
      if (dg.rad < 18) { dg.rad = 18; dg.dirR = 1 }
    }
    const name = h.name
    if (name !== dartAimName) { dartAimName = name; dartShow() }
  }
  const tapDarts = () => {
    if (!myThrow() || dartFly) return
    const wob = 8
    landed(Math.round(dartPtr.x + (Math.random() - 0.5) * wob), Math.round(dartPtr.y + (Math.random() - 0.5) * wob))
  }
  const best = key => Number(plot.kept(key)) || 0
  const nextWorld = () => (dg.target > 20 ? 'bull' : String(dg.target))
  const stopDarts = () => {
    dg.mode = 'off'
    dg.log = []
    dg.done = false
    dg.queued = 0
    dg.last = null
    dg.visitHits = []
    dg.bust = false
    clearDarts()
    if (dartboard) dartboard.set({ at: spot([8.685, BOARD.y, BOARD.z]), scale: 1, glow: 0 })
    dartShow()
    dartsFree()
  }
  const leaveDarts = () => {
    if (dg.mode === 'off' && GAME !== 'darts') return
    if (GAME === 'darts') return shutHud()
    stopDarts()
  }
  const dartShow = () => {
    const mine = myThrow()
    throwPad.set({ visible: false, at: spot([0, -20, 0]) })
    cross.set({ visible: false })
    const wallMenu = OPEN.darts && (dg.mode === 'off' || dg.mode === 'pick')
    dartStand.set({ visible: wallMenu || dg.mode === 'solo' || dg.mode === 'shown' })
    if (dg.mode === 'solo' || dg.mode === 'shown') dartStand.use('leave darts', () => { leaveDarts(); plot.say('Left the board.', 2) }, { reach: 0.8 })
    else if (OPEN.darts && !dartsTaken()) dartStand.use('play darts', soloDarts, { reach: 1.6 })
  }
  const shortHit = h => {
    if (!h) return '—'
    if (h.pts === 50) return 'BULL'
    if (h.pts === 25) return '25'
    if (h.dbl) return `D${h.n}`
    if (h.name && h.name.startsWith('Treble')) return `T${h.n}`
    if (h.pts) return String(h.n)
    return '0'
  }
  const recordKey = game => (game === '301' ? 'darts.301' : game === 'bull' ? 'darts.bull' : game === 'world' ? 'darts.world' : 'darts.501')
  const recBit = (game, tag) => {
    const n = best(recordKey(game))
    return n ? `${tag} ${n}` : `${tag} —`
  }
  const recordLine = game => {
    const n = best(recordKey(game))
    if (!n) return game === 'bull' ? 'BULL BEST  —' : game === 'world' ? 'WORLD BEST  —' : `${game} BEST  —`
    return game === 'bull' || game === 'world' ? `${game === 'bull' ? 'BULL' : 'WORLD'} BEST  ${n}` : `${game} BEST  ${n} DARTS`
  }
  const hitLine = (word, h) => h ? `${word}  ${shortHit(h)}  ${h.pts}` : word
  const dartHead = () => {
    const over = dg.mode === 'shown' || dg.done
    if (dg.game === 'bull') return over ? `BULL  ${dg.n} DARTS` : 'BULL  ·  INNER'
    if (dg.game === 'world') return over ? `WORLD  ${dg.n} DARTS` : `WORLD  ·  ${nextWorld().toUpperCase()}`
    if (over && dg.left === 0) return `GAME SHOT  ${dg.n}`
    return `${dg.game}  ·  ${dg.left}`
  }
  const clearDarts = () => { dartFly = null; dartThings.forEach(t => t.set({ visible: false })) }
  const beginVisit = () => {
    dg.visit = 0
    dg.visitStart = dg.left
    dg.aim = 'spin'
    dg.rad = 270
    dg.ang = 0
    dg.dirR = 1
    dg.visitHits = []
    clearDarts()
    dg.due = plot.time + 45
  }
  const dartWin = (who, msg) => {
    dg.done = true
    const key = dg.game === '301' ? 'darts.301' : dg.game === 'bull' ? 'darts.bull' : dg.game === 'world' ? 'darts.world' : 'darts.501'
    const record = best(key)
    if (!record || dg.n < record) {
      plot.keep(key, dg.n)
      if (dg.game === '501') plot.keep('darts.best', dg.n)
      plot.say(`${msg} ${dg.n} darts: a new house record!`, 6)
      sound('level-up', [BOARD.x, BOARD.y, BOARD.z])
    } else plot.say(`${msg} ${dg.n} darts. The house record is ${record}.`, 6)
    dg.mode = 'shown'; dg.until = plot.time + 6
    dartShow()
  }
  const endVisit = () => {
    if (dg.done) return
    beginVisit()
    dartShow()
  }
  const landed = (x, y) => {
    if (dg.done || dg.visit >= 3) return
    const who = me, h = hit(x, y)
    dg.log.push([x, y])
    dg.last = h
    dg.bust = false
    dg.visitHits.push(h)
    dg.n++
    dg.visit++
    dg.due = plot.time + 45
    dartFly = { i: (dg.visit - 1) % 3, x, y, t0: plot.time }
    dartThings[dartFly.i].set({ visible: true, turn: dartTurn(dartFly.i), at: spot([DART_SEAT[0] + 0.3, LEVEL.club + 1.38, DART_SEAT[2]]) })
    sound('tick', [DART_SEAT[0], LEVEL.club + 1.4, DART_SEAT[2]], 0.45)
    const countdown = dg.game === '501' || dg.game === '301'
    if (countdown) {
      const now = dg.left - h.pts
      if (now < 0 || now === 1 || (now === 0 && !h.dbl)) {
        dg.left = dg.visitStart
        dg.bust = true
        plot.say(`Bust! ${h.name}. Back to ${dg.visitStart}.`, 3)
        return endVisit()
      }
      dg.left = now
      plot.say(now === 0 ? `${h.name}: game shot!` : `${h.name}: ${h.pts}. ${now} left.`, 2)
      if (now === 0) return dartWin(who, `Game shot in ${dg.game}.`)
    } else if (dg.game === 'bull') {
      plot.say(h.pts === 50 ? 'Bullseye!' : `${h.name}. Inner bull to win.`, 2)
      if (h.pts === 50) return dartWin(who, 'Inner bullseye.')
    } else {
      const want = dg.target, got = want <= 20 ? h.n === want : h.n === 25
      if (got) {
        dg.target++
        plot.say(dg.target > 21 ? `Hit ${want === 21 ? 'bull' : want}. Around the world!` : `Hit ${want}. Next: ${nextWorld()}.`, 2)
        if (dg.target > 21) return dartWin(who, 'Around the world.')
      } else plot.say(`${h.name}. Still on ${nextWorld()}.`, 2)
    }
    if (dg.visit >= 3) endVisit()
    else dartShow()
  }
  /** Whether the board is in use, as this screen sees it: a solo game here, a match on, or this player about to start one. */
  const dartsTaken = () => dg.mode !== 'off'
  const beginSolo = game => {
    if (dg.mode === 'solo') return
    Object.assign(dg, { mode: 'solo', game: game.id, log: [], n: 0, done: false, target: 1, left: game.id === '301' ? 301 : game.id === '501' ? 501 : 0, last: null, visitHits: [], bust: false })
    tellPlay('DARTS')
    beginVisit()
    dartEye()
    const line = game.id === '501' || game.id === '301'
      ? `${game.name}: three darts a turn. Finish on a double. Bust if you go past or leave 1.`
      : game.id === 'bull'
        ? 'First to the inner bullseye. Three darts a turn. Outer bull does not win.'
        : 'Around the world: 1 through 20, then bull. Three darts a turn. Single, double or treble all count.'
    plot.say(`Move to aim. Click or E to throw. ${line}`, 7)
    dartShow()
  }
  const soloDarts = () => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    if (dartsTaken()) { dg.queued++; return plot.say('Your game of darts starts as soon as the board is free.', 4) }
    const opts = GAMES.map(g => g.name)
    if (typeof plot.choose === 'function') {
      plot.choose('Play darts', opts, i => { if (i >= 0) beginSolo(GAMES[i]) })
      return
    }
    beginSolo(GAMES[0])
  }
  const dartsFree = () => { if (!dartsTaken() && dg.queued > 0) { dg.queued--; soloDarts() } }
  throwPad.use('throw a dart', tapDarts, { reach: 1.15 })
  dartStand.use('play darts', soloDarts, { reach: 1.6 })

