// The House Of Passion: a Miami highrise. It runs in the browser of everyone who comes near: see AFTERPARTY.md.
// The models in files/ and the SOLIDS list below are made by tools/build-models.mjs, from the same measurements.
// What costs $PARTY is listed, with its price, in the "shop" of plot.json. Coming in, the elevator, the roof, the screen and the DJ are free.
/** @param {import('./plot').Plot} plot */
export default function (plot) {
  // Which way the front faces: 0 is +z (the side the preview starts on), 1 is +x, 2 is -z, 3 is -x.
  // Everything below is written for 0, and this one number turns the whole building.
  const FACING = 3
  const quarter = FACING * 90, TAU = Math.PI * 2
  /** A spot in the building's own terms, as a spot on the plot; and back again. */
  const spot = ([x, y, z]) => (FACING === 0 ? [x, y, z] : FACING === 1 ? [z, y, -x] : FACING === 2 ? [-x, y, -z] : [-z, y, x])
  const home = ([x, y, z]) => (FACING === 0 ? [x, y, z] : FACING === 1 ? [-z, y, x] : FACING === 2 ? [-x, y, -z] : [z, y, -x])
  const span = ([w, h, d]) => (FACING % 2 ? [d, h, w] : [w, h, d])
  /** A thing that is told only what is new: the place, turn, colour or glow it has already is not sent again, however often it is asked for.
   *  Closer than SLACK is the same. painted: false for models and the ad board, whose own paint the game never tints or lights, so that is not sent. */
  const SLACK = { at: 0.002, turn: 0.15, scale: 0.003, glow: 0.03, opacity: 0.01 }
  const same = (k, a, b) => {
    if (a === b) return true
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < (SLACK[k] || 1e-6)
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((n, i) => Math.abs(n - b[i]) < (SLACK[k] || 1e-6))
  }
  const thrifty = (thing, look = {}, painted = true) => {
    const had = { visible: true, opacity: 1, scale: 1, ...look }, raw = thing.set
    let dull = look.color === undefined || look.glow === undefined
    thing.set = o => {
      const out = {}
      let any = false
      for (const k in o) {
        if (o[k] === undefined || (!painted && (k === 'glow' || k === 'color' || k === 'opacity' || k === 'fit'))) continue
        if (!same(k, had[k], o[k])) { had[k] = out[k] = o[k]; any = true }
      }
      if (painted && o.glow !== undefined && (dull || out.color !== undefined)) { had.glow = out.glow = o.glow; any = true } // a glow is in the colour the thing had when it was sent
      if (out.color !== undefined) dull = out.glow === undefined
      else if (out.glow !== undefined) dull = false
      if (any) raw(out)
      return thing
    }
    return thing
  }
  const made = {
    box: o => thrifty(plot.box(o), o), ball: o => thrifty(plot.ball(o), o), cylinder: o => thrifty(plot.cylinder(o), o), cone: o => thrifty(plot.cone(o), o),
    model: (file, o) => thrifty(plot.model(file, o), o, false), words: (text, o) => thrifty(plot.words(text, o), o, false), screen: o => thrifty(plot.screen(o), o, false),
  }
  /** True so many times a second, for what need not move in every picture. */
  const beat = hz => { let next = 0; return t => { if (t < next && next - t < 1) return false; next = t + 1 / hz - 0.004; return true } }
  /** A box from its lowest corner to its highest. */
  const box = (x0, y0, z0, x1, y1, z1, look = {}) => made.box({ at: spot([(x0 + x1) / 2, y0, (z0 + z1) / 2]), size: span([x1 - x0, y1 - y0, z1 - z0]), ...look })
  /** A box about a spot on the floor: unseen unless it is given a look, for the things E works on. */
  const pad = (x, y, z, w, h, d, look = {}) => box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, { opacity: 0, solid: false, ...look })
  /** A lit post to press E at. */
  const post = (x, y, z, color, high = 1) => pad(x, y, z, 0.2, high, 0.2, { opacity: 1, color, glow: 1.3 })
  const model = (file, at = [0, 0, 0], look = {}) => made.model(file, { ...look, at: spot(at), turn: [0, (look.turn ?? 0) + quarter, 0] })
  const words = (text, at, look = {}) => made.words(text, { ...look, at: spot(at), turn: [0, (look.turn ?? 0) + quarter, 0] })
  /** Words to read from both sides: the board between them is part of the house, or of the club. */
  const bothSides = (text, [x, y, z], look = {}, way = 1) => { words(text, [x, y, z], { ...look, turn: way > 0 ? 180 : 0 }); words(text, [x, y, z + 0.06 * way], { ...look, turn: way > 0 ? 0 : 180 }) }
  /** Words that can change: give it the new text. */
  const label = (at, look) => {
    let thing = null, shown = ''
    return text => { if (text === shown) return; shown = text; if (thing) thing.remove(); thing = text ? words(text, at, look) : null }
  }
  /** Where the player is, in the building's terms, or null when they are not near. */
  const here = () => (plot.me.at ? home(plot.me.at) : null)
  const sound = (name, at, volume = 0.5) => plot.sound(name, { at: spot(at), volume })
  /** Like plot.every, but counted in the frames' own time: it keeps going whatever the shared clock does. Run from plot.frame, below. */
  const rounds = []
  const each = (seconds, fn) => { rounds.push({ seconds, fn, left: seconds }) }
  const PINK = '#ff4fa8', TEAL = '#19e6d8', GOLD = '#ffc24a', WHITE = '#ffffff'
  // What is open. Anything still being tested is left shut: its stand is put away, it is not in the shop in plot.json, and nothing is
  // charged for it. tools/shop.mjs sets this line and the shop together. darts, pool and roulette are the solo games.
  const OPEN = { darts: true, pool: true, roulette: true }
  // Preview is always plot 1. Live is plot 13, so this is dead once pushed. Do not turn it on for the live id.
  const DEV = plot.id === 1
  const paid = (n, o) => (DEV ? o : { price: n, ...o })
  const buy = (id, o) => (DEV ? o : { item: id, ...o })
  /** Stands in for thing.sells(id, fn, o) while that thing is not on sale: its stand is put away. */
  const soon = thing => thing.set({ visible: false })
  // A name for this screen, this visit only. Used in the visitor book. Never a wallet.
  const me = Math.random().toString(36).slice(2, 10)
  let visits = 0

  // SOLIDS:BEGIN (written by tools/build-models.mjs: x0, y0, z0, x1, y1, z1, then 1 for one that is see-through)
  const SOLIDS = [
    [-9.1, 0, -11.93, -8.7, 24.3, 2.2],
    [-11.45, 0, -11.93, -9.1, 7.6, 3.9],
    [-10.2, 7.6, -11.93, -9.1, 14.8, 3],
    [8.7, 0, -11.93, 9.1, 24.3, 2.2],
    [9.1, 0, -11.93, 11.45, 7.6, 3.9],
    [9.1, 7.6, -11.93, 10.2, 14.8, 3],
    [-8.7, 0, -11.93, -4.25, 2.55, -11.5],
    [-2.45, 0, -11.93, 8.7, 2.55, -11.5],
    [-8.7, 2.55, -11.93, 8.7, 24.3, -11.5],
    [-8.7, 0, 1.9, -2, 4, 2.2, 1],
    [2, 0, 1.9, 8.7, 4, 2.2, 1],
    [-2, 3.2, 1.9, 2, 4, 2.2, 1],
    [-8.7, 4, 1.9, 8.7, 24.3, 2.2, 1],
    [-8.7, 2.85, -11.5, 8.7, 4, 1.9, 1],
    [-8.7, 6.45, -11.5, 8.7, 7.6, 1.9, 1],
    [-8.7, 10.05, -11.5, 8.7, 11.2, 1.9, 1],
    [-8.7, 13.65, -11.5, 8.7, 14.8, 1.9, 1],
    [-8.7, 17.25, -11.5, 8.7, 18.4, 1.9, 1],
    [-8.7, 20.85, -11.5, 8.7, 22, 1.9, 1],
    [-8.7, 22, -11.5, 8.7, 23.2, -3, 1],
    [2.5, 22, -3, 8.7, 23.2, 1.9, 1],
    [-8.7, 22, -3, -7.5, 23.2, 1.9, 1],
    [5.3, 4, -11.5, 5.6, 26.5, -8.6],
    [5.3, 24.4, -11.8, 9, 26.5, -11.5],
    [8.7, 24.4, -11.5, 9, 26.5, -8.6],
    [5.3, 25.65, -11.8, 9, 26.8, -8.6, 1],
    [-3.72, 0, 4.03, -3.48, 4, 4.27],
    [3.48, 0, 4.03, 3.72, 4, 4.27],
    [-5.17, 0, 3.26, -4.33, 1, 4.1],
    [4.33, 0, 3.26, 5.17, 1, 4.1],
    [8.02, 0, 4.83, 8.36, 0.85, 11.87],
    [10.13, 0, 4.93, 10.67, 1.1, 9.87],
    [11.58, 0, 4.93, 11.87, 2.3, 9.87],
    [-11.65, 0, 11.05, -11.05, 2.9, 11.65],
    [11.05, 0, 11.05, 11.65, 2.9, 11.65],
    [-4.36, 0, 3.96, -2.98, 2.16, 4.84],
    [-2.6, 0, -8.5, 2.6, 1.08, -7.7],
    [-8.5, 0, -2.3, -7.6, 0.45, 0.9],
    [7.6, 0, -2.3, 8.5, 0.45, 0.9],
    [-5, 11.2, -0.6, 5, 11.5, 1.9],
    [-1.7, 11.5, 0.1, 1.7, 12.5, 0.85],
    [-4.95, 11.5, 0.8, -3.85, 14.15, 1.7],
    [3.85, 11.5, 0.8, 4.95, 14.15, 1.7],
    [-3.6, 11.2, -8.6, 0.8, 11.65, -7.7],
    [-5.2, 11.2, -10.6, -4.3, 11.65, -8.9],
    [4.55, 11.2, -4.05, 6.25, 12.08, -1.05],
    [-8.7, 18.4, -6.3, -3.3, 22, -6],
    [-2.1, 18.4, -6.3, 5.6, 22, -6],
    [-1.5, 18.4, -11.5, -1.2, 22, -8.2],
    [-1.5, 18.4, -7, -1.2, 22, -6.3],
    [5.3, 18.4, -8.6, 5.6, 22, -6.3],
    [5.6, 18.4, -8.6, 6.2, 22, -8.52, 1],
    [7.4, 18.4, -8.6, 8.7, 22, -8.52, 1],
    [8.05, 18.4, -7.4, 8.64, 19.32, -1.6],
    [7.95, 18.4, -8.35, 8.64, 20.5, -7.45],
    [5, 18.4, -6.4, 6, 19.32, -3.6],
    [-2.4, 18.4, -1.9, 1.8, 18.85, -0.9],
    [1.8, 18.4, -3.6, 2.8, 18.85, -0.9],
    [-1.7, 18.4, -5.97, 1.3, 18.85, -5.55],
    [4, 19.1, -1.1, 6.2, 19.16, 0],
    [-7.3, 18.4, -11.4, -4.9, 18.7, -9],
    [-8.64, 18.4, -8.6, -8, 20.8, -6.5],
    [-0.8, 18.4, -11.44, 2.4, 19.25, -10.9],
    [3.25, 18.4, -11.5, 3.31, 20.6, -10, 1],
    [1.3, 18.4, -7.7, 3.1, 19, -6.75],
    [1.7, 22, -2.2, 2.47, 22.34, -1.4],
    [1.7, 22, -3, 2.47, 22.67, -2.2],
    [-2.9, 23.2, -5, -2.3, 23.48, -1.4],
    [-6.95, 23.2, -5.6, -6.25, 23.5, -3.6],
    [-5.55, 23.2, -5.6, -4.85, 23.5, -3.6],
    [-0.95, 23.2, -5.6, -0.25, 23.5, -3.6],
    [0.45, 23.2, -5.6, 1.15, 23.5, -3.6],
    [4.2, 23.2, -1.95, 6.2, 23.5, -1.25],
    [4.2, 23.2, -0.15, 6.2, 23.5, 0.55],
    [-8.2, 23.2, -10.1, -4.6, 24.25, -9.5],
    [-8.3, 23.2, -11.5, -4.5, 24.3, -11.1],
  ]
  // SOLIDS:END
  // Camera sits about 1.5 m above the feet and perches on any solid whose top is between +1.5 and +2.8 m.
  // Lobby desks are lower, so reception walks smoothly. Taller furniture and short glass in the other rooms
  // were in that band: shrink the short ones, raise the tall ones to the ceiling so the camera ignores them.
  const STANDS = [0, 4, 7.6, 11.2, 14.8, 18.4, 22, 23.2]
  const standY = y => STANDS.reduce((best, f) => (y + 0.05 >= f && f >= best ? f : best), 0)
  const roomHigh = feet => (feet >= 22 ? 3.2 : feet >= 4 ? 3.55 : 3.95)
  for (const [x0, y0, z0, x1, y1, z1] of SOLIDS) {
    let top = y1
    const feet = standY(y0), above = y1 - feet
    // Leave the lobby (and its stairs) as built: reception already walks. Other floors: furniture
    // whose top sits in the camera perch band is shrunk or raised to the ceiling.
    if (feet > 0 && Math.abs(y0 - feet) < 0.4 && above > 1.48 && above < 2.85) top = (y1 - y0 >= 2 ? feet + roomHigh(feet) : feet + 1.12)
    box(x0, y0, z0, x1, top, z1, { solid: true, opacity: 0 })
  }

  // ---------------------------------------------------------------- The building
  // Where feet stand on each floor: the same numbers as tools/models/layout.mjs. The pool's floor is a metre under the deck.
  const LEVEL = { tables: 4, vip: 7.6, club: 11.2, spa: 14.8, pent: 18.4, ph: 18.4, pool: 22, deck: 23.2 }
  model('files/tower.glb')
  model('files/front.glb')
  model('files/lobby.glb')
  model('files/portrait.glb', [0, 2.35, -9.52], { glow: 0.45 })
  model('files/tables.glb', [0, LEVEL.tables, 0])
  model('files/vip.glb', [0, LEVEL.vip, 0])
  model('files/club.glb', [0, LEVEL.club, 0])
  model('files/spa.glb', [0, LEVEL.spa, 0])
  model('files/home-ph.glb', [0, LEVEL.pent, 0])
  model('files/roof.glb')
  for (const f of ['files/neon-passion.glb', 'files/neon-house-of.glb', 'files/neon-horus.glb', 'files/neon-of-the-a.glb', 'files/neon-of-the-b.glb', 'files/horus-marks.glb']) model(f)
  model('files/mark.glb', [0, 3.64, 2.5])
  const host = model('files/host.glb', [0, 0, -9.3])
  host.loaded((_, anims) => { if (anims.includes('Wave')) host.play('Wave'); else if (anims.includes('Idle')) host.play('Idle') })
  // Private security on the door. They turn on their feet and step up if you rush the glass.
  const doorLeft = model('files/guard.glb', [-2.55, 0, 3.15], { turn: 12, scale: 1.06 })
  const doorRight = model('files/guard.glb', [2.55, 0, 3.15], { turn: -12, scale: 1.06 })
  const booth = model('files/ticket.glb', [-3.68, 0, 4.42])
  plot.model('props:carpet-ramp', { at: spot([0, 0, 3.55]), turn: [0, quarter, 0], fit: 2.6, solid: true })
  if (typeof plot.effect === 'function') {
    plot.effect('sparkle', { at: spot([0, 2.15, 3.35]), color: GOLD, to: WHITE, rate: 16, size: 0.07, area: 1.5, up: 0.32, life: 1.4 })
    plot.effect('sparkle', { at: spot([0, 1.05, 5.05]), color: WHITE, to: GOLD, rate: 10, size: 0.05, area: 2.2, up: 0.12, life: 1.8 })
    plot.effect('magic', { at: spot([0, 4.05, 2.45]), color: GOLD, rate: 5, size: 0.1, area: 2.6, up: 0.5, life: 2.2 })
  }
  // The way in: pools, palms and obelisks (tools/models/arrival.mjs), with a low fountain in each pool.
  model('files/arrival.glb')
  if (typeof plot.effect === 'function') for (const x of [-2.425, 2.425]) plot.effect('splash', { at: spot([x, 0.25, 8.1]), color: '#bff6ff', to: WHITE, rate: 16, size: 0.06, area: 0.12, up: 2.4, life: 0.8 })
  const doorGuards = [
    { thing: doorLeft, x: -2.55, z: 3.15, rest: 12, yaw: 12, step: 0 },
    { thing: doorRight, x: 2.55, z: 3.15, rest: -12, yaw: -12, step: 0 },
  ]
  let doorPaid = DEV, vipPaid = DEV, banUntil = 0, shotAt = -20, vipGlass = null, nowGame = '', resetCrew = () => {}
  let lastAt = null, entryTries = 0, lastStrike = -20, freeEntry = true, boughtIn = DEV
  const tellPlay = g => { nowGame = String(g || ''); plot.send({ k: 'play', g: nowGame, who: me.slice(0, 6) }) }
  const banned = () => plot.time < banUntil
  const resetEntry = () => { entryTries = 0 }
  const STRIKE_SAY = [
    'Easy. Five $PARTY at the door. That is one.',
    'Last warning. Pay, or we fire.',
  ]
  const wrapAng = a => ((a + 180) % 360 + 360) % 360 - 180
  const MOCK = [
    'House rules. Five $PARTY at the glass, then you are on the list.',
    'Private night. We check everyone. Nothing personal.',
    'Stay on the carpet. The door opens when you pay.',
  ]
  const mockLine = () => MOCK[Math.abs(Math.floor(plot.time * 3)) % MOCK.length]
  const MUZ = [0.08, 1.21, 1.16]
  const muzzleAt = g => {
    const rad = g.yaw * Math.PI / 180, reach = (g.step || 0) + MUZ[2]
    return [
      g.x + Math.sin(rad) * reach + Math.cos(rad) * MUZ[0],
      MUZ[1] * 1.06,
      g.z + Math.cos(rad) * reach - Math.sin(rad) * MUZ[0],
    ]
  }
  const shotBloom = made.ball({ size: [0.22, 0.22, 0.22], color: '#fff4a8', glow: 9, visible: false, solid: false })
  const shotFlame = made.cone({ size: [0.28, 2.4, 0.28], color: '#ff7a18', glow: 8, visible: false, solid: false })
  let shotGen = 0
  const fireGun = g => {
    const n = ++shotGen
    const at = muzzleAt(g)
    const p = here()
    const dx = p ? p[0] - at[0] : Math.sin(g.yaw * Math.PI / 180)
    const dz = p ? p[2] - at[2] : Math.cos(g.yaw * Math.PI / 180)
    const yaw = Math.atan2(dx, dz) * 180 / Math.PI
    const rad = yaw * Math.PI / 180
    const jet = Math.max(1.8, Math.min(5.2, Math.hypot(dx, dz) * 0.9 || 2.2))
    const mid = [at[0] + Math.sin(rad) * jet * 0.48, at[1], at[2] + Math.cos(rad) * jet * 0.48]
    shotBloom.set({ at: spot(at), visible: true, glow: 10, color: '#fff8c4', scale: 1.35 })
    shotFlame.set({ at: spot(mid), turn: [90, yaw + quarter, 0], visible: true, glow: 9, scale: jet / 2.4 })
    g.thing.set({ glow: 6.5 })
    sound('blast', at, 0.95)
    sound('crack', at, 0.75)
    plot.after(0.08, () => {
      if (n !== shotGen) return
      shotBloom.set({ glow: 5, color: '#ff6a22', scale: 1.9 })
      shotFlame.set({ glow: 4.2, scale: jet / 1.8 })
    })
    plot.after(0.22, () => {
      if (n !== shotGen) return
      shotBloom.set({ visible: false })
      shotFlame.set({ visible: false })
      g.thing.set({ glow: 1.4 })
    })
  }
  const KICK_LINE = 'Next bullet is to the head, brokie. Come back with the cash. This place is for passionates only.'
  const kickOut = why => {
    banUntil = plot.time + 30
    doorPaid = false
    vipPaid = false
    boughtIn = false
    gateWant = 0
    shotAt = plot.time
    resetEntry()
    const p = here()
    const first = p && Math.hypot(p[0] - doorGuards[0].x, p[2] - doorGuards[0].z) <= Math.hypot(p[0] - doorGuards[1].x, p[2] - doorGuards[1].z) ? 0 : 1
    fireGun(doorGuards[first])
    plot.after(0.12, () => fireGun(doorGuards[1 - first]))
    plot.say(KICK_LINE, 7)
    plot.push(spot([0, 14, 24]))
    plot.after(0.35, () => plot.place(spot([0, 0.12, 8.8])))
    resetCrew()
  }
  const warnEntry = shotLine => {
    if (DEV) return false
    if (banned()) { kickOut('Still banned. Thirty seconds on the drive.'); return true }
    if (plot.time < lastStrike + 1.6) return true
    lastStrike = plot.time
    entryTries++
    if (entryTries >= 3) {
      kickOut(shotLine)
      return true
    }
    plot.say(STRIKE_SAY[entryTries - 1], 5)
    sound('tick', [0, 1.4, 3.2], 0.7)
    doorLeft.set({ glow: 4 }); doorRight.set({ glow: 4 })
    plot.after(0.22, () => { doorLeft.set({ glow: 1.8 }); doorRight.set({ glow: 1.8 }) })
    plot.push(spot([0, 6, 12]))
    plot.after(0.28, () => plot.place(spot([0, 0.12, 6.8])))
    return true
  }
  const letInside = why => {
    doorPaid = true
    vipPaid = true // the door pass is for the whole house
    gateWant = 1
    resetEntry()
    plot.say(why, 5)
    sound('lever', [0, 1.6, 2.1], 0.55)
    doorShow()
    vipPaint()
    rearPaint()
  }
  const payDoor = () => {
    if (banned()) return plot.say('Cool off. Thirty seconds. Then you pay again.', 4)
    boughtIn = true
    freeEntry = false
    sound('coins', [0, 1.2, 3.2], 0.55)
    letInside('Paid. Ticket punched. Doors opening. Stay on the carpet.')
  }
  const giveFreeEntry = () => {
    if (banned() || !freeEntry) return false
    freeEntry = false
    letInside("First one's on the house. Next time through is 5 $PARTY.")
    return true
  }
  const doorChat = () => {
    if (banned()) return plot.say('Not yet. Thirty seconds on the drive.', 3)
    if (doorPaid) plot.say(mockLine() + ' You are on the list. Go in.', 4)
    else if (freeEntry) plot.say("First pass is on the house. After that it's 5 $PARTY.", 5)
    else plot.say(mockLine() + (entryTries ? ` ${3 - entryTries} left.` : ''), 5)
  }
  const takeDoor = () => {
    if (banned()) return plot.say('Cool off. Thirty seconds. Then you pay again.', 4)
    if (DEV) { payDoor(); return }
    if (giveFreeEntry()) return
    plot.say('E on the booth for 5 $PARTY entry.', 4)
  }
  const doorShow = () => {
    if (doorPaid && !banned()) {
      doorLeft.use('speak to security', () => runPassion(P.doorL), { reach: 1.8 })
      doorRight.use('speak to security', () => runPassion(P.doorR), { reach: 1.8 })
      booth.use('you are on the list', () => plot.say('On the list. Stay on the carpet.', 4), { reach: 2.05 })
    } else if (freeEntry || DEV) {
      const does = DEV ? 'come in (dev)' : 'come in — first is free'
      doorLeft.use(does, takeDoor, { reach: 1.8 })
      doorRight.use(does, takeDoor, { reach: 1.8 })
      booth.use(DEV ? 'take a ticket (dev)' : 'take a ticket — first is free', takeDoor, { reach: 2.05 })
    } else {
      doorLeft.sells('door-pass', payDoor, { reach: 1.8 })
      doorRight.sells('door-pass', payDoor, { reach: 1.8 })
      booth.sells('door-pass', payDoor, { reach: 2.05 })
    }
  }
  doorShow()
  if (typeof plot.leave === 'function') plot.leave(() => resetEntry())
  const GATE_Z = 2.08, GATE_H = 3.18, GATE_W = 1.96, GATE_D = 0.05
  const gateAt = (x, open) => spot([x + (x < 0 ? -1 : 1) * 1.92 * open, 0.02, GATE_Z])
  const leafL = made.model('files/door-l.glb', { at: gateAt(-1.02, 0), turn: [0, quarter, 0], solid: true })
  const leafR = made.model('files/door-r.glb', { at: gateAt(1.02, 0), turn: [0, quarter, 0], solid: true })
  // A line of light on the floor, as wide as the doors are open.
  const sill = made.box({ at: spot([0, 0.056, 2.62]), size: span([3.9, 0.012, 0.06]), color: GOLD, glow: 2.4, scale: span([0.02, 1, 1]) })
  const slideDoors = open => {
    for (const [leaf, x] of [[leafL, -1.02], [leafR, 1.02]]) { if (leaf.glide) leaf.glide({ at: gateAt(x, open) }, 1.5); else leaf.set({ at: gateAt(x, open) }) }
    const scale = span([open ? 1 : 0.02, 1, 1])
    if (sill.glide) sill.glide({ scale }, 1.5); else sill.set({ scale })
  }
  let gateOpen = 0
  let gateU = 0, gateWant = 0
  const inDoor = p => p[1] < 2.4 && p[0] > -2.2 && p[0] < 2.2 && p[2] > 1.5 && p[2] < 3.55
  const inHall = p => p[1] < 3.9 && p[0] > -8.6 && p[0] < 8.6 && p[2] < 2.05 && p[2] > -11.4
  const inYard = p => p[1] < 3.2 && p[2] > 2.2
  const inRear = p => p[1] < 2.6 && p[0] > -4.4 && p[0] < -2.3 && p[2] < -10.9
  const onStairs = p => p[1] > 0.45 && p[1] < 3.7 && Math.abs(p[0]) > 6.7 && p[2] < -2.9 && p[2] > -9.2
  let far = false // nobody on the plot, and nobody watching from near it
  const steerGuards = (p, dt) => {
    const unpaid = !doorPaid || banned(), shift = far ? 0 : Math.floor(plot.time / 3) % 2 ? 0.2 : -0.2
    const k = Math.min(1, dt * 5.2)
    for (const g of doorGuards) {
      let want = g.rest, glow = unpaid ? 1.1 : 0.25, wantStep = 0
      if (p && p[1] < 2.8 && p[2] > 1.4 && p[2] < 9.5) {
        want = Math.atan2(p[0] - g.x, p[2] - g.z) * 180 / Math.PI
        const dist = Math.hypot(p[0] - g.x, p[2] - g.z)
        glow = unpaid ? (dist < 3.2 ? 2.4 : 1.4) : 0.4
        if (unpaid && dist < 3.4 && dist > 0.5) wantStep = Math.min(0.58, (3.4 - dist) * 0.22)
      } else if (!p) glow = unpaid ? 0.9 : 0.2
      g.yaw += wrapAng(want - g.yaw) * k
      g.step += (wantStep - g.step) * Math.min(1, dt * 3.4)
      const rad = g.yaw * Math.PI / 180
      g.thing.set({
        at: spot([g.x + Math.sin(rad) * g.step, 0, g.z + Math.cos(rad) * g.step]),
        turn: [0, g.yaw + quarter + shift, 0],
        glow,
      })
    }
  }
  // Slim crowd so the show cars and the bartender stay under the triangle cap.
  const person = (file, at, turn, clip) => {
    const thing = model(file, at, { turn })
    thing.loaded((_, anims) => { if (anims.includes(clip)) thing.play(clip) })
    return thing
  }
  const ask = (title, opts, fn) => {
    if (typeof plot.choose === 'function') return plot.choose(title, opts, fn)
    plot.say(title + ' — ' + opts.join(' / '), 6)
  }
  let tossRoof = () => {}
  const runPassion = s => {
    plot.say(s.hi, 5)
    sound('tick', [0, 1, 0], 0.25)
    plot.after(0.4, () => ask(s.q, ['Yes', 'No'], i => {
      if (i === 0) return plot.say(s.yes, 5)
      if (i < 0) return
      plot.say(s.no, 5)
      plot.after(0.55, () => ask(s.q2, ['Yes', 'No'], j => {
        if (j < 0) return
        tossRoof(j === 0 ? s.yay : s.nah)
      }))
    }))
  }
  const passion = (who, does, s, reach = 2.05) => {
    who.use(does, () => runPassion(s), { reach })
  }
  const P = {
    clubA: {
      hi: 'House Of Passion, this floor. I saved you a spot. You look a little stiff.',
      q: 'Having a good time?',
      yes: 'Then dance. This house likes people who mean it.',
      no: 'No? On my floor? That is a cry for help.',
      q2: 'Wanna have a good time?',
      yay: 'Yes? Roof. Trust me. The view is the whole point.',
      nah: 'Shy. Cute. The roof still wants you. Come on.',
    },
    clubB: {
      hi: 'Hi stranger. The House Of Passion runs on heartbeats. Yours is loud.',
      q: 'Having a good time?',
      yes: 'Good. Stay a song. Maybe two. I will keep looking.',
      no: 'Not yet? We can fix that. This house always can.',
      q2: 'Wanna have a good time?',
      yay: 'Then hold my hand. We are going up. Do not look down.',
      nah: 'I heard no. The House Of Passion heard a dare. Roof.',
    },
    barA: {
      hi: 'Sit. The cars are pretty. The House Of Passion is prettier. You?',
      q: 'Having a good time?',
      yes: 'Then stay in that seat. I like the company.',
      no: 'Bored at my bar. Tragic. We do not do bored here.',
      q2: 'Wanna have a good time?',
      yay: 'Punch later. Roof first. That is how this house loves you.',
      nah: 'Too late to be polite. Up we go. House special.',
    },
    barB: {
      hi: 'Took you long enough. Welcome to The House Of Passion. I was about to wave.',
      q: 'Having a good time?',
      yes: 'Warm night, warm yes. Stay a minute. I am not done looking.',
      no: 'You walked to me to be unhappy? Brave. Wrong.',
      q2: 'Wanna have a good time?',
      yay: 'Then you found the right seat. Now find the roof. With me.',
      nah: 'I will take that as yes. This house always does. Roof.',
    },
    poolA: {
      hi: 'Pool at The House Of Passion. Water is perfect. You look like a maybe.',
      q: 'Having a good time?',
      yes: 'Then the lounger next to mine is yours. Do not waste it.',
      no: 'Dry and sad at my pool. We can do better.',
      q2: 'Wanna have a good time?',
      yay: 'Skip the swim. The edge is more fun. Come up and see.',
      nah: 'The house already said yes for you. Roof. Try not to splash.',
    },
    poolB: {
      hi: 'Hey you. House Of Passion deck. I do not bite. Much.',
      q: 'Having a good time?',
      yes: 'Good. This view is better with someone to show off for.',
      no: 'Not having fun in a house named Passion. Bold.',
      q2: 'Wanna have a good time?',
      yay: 'Dive if you dare. Or I take you to the edge myself.',
      nah: 'I will be right here when you climb back. After the roof.',
    },
    roof: {
      hi: 'Roof party. House Of Passion. You, me, this song. You look lost in a good way.',
      q: 'Having a good time?',
      yes: 'Then prove it. Dance. I have been waiting since the lift.',
      no: 'On the roof and still no? That is almost impressive.',
      q2: 'Wanna have a good time?',
      yay: 'You are already here. One step. That is the whole date.',
      nah: 'I will teach you. Lesson one is gravity. Come here.',
    },
    mix: {
      hi: 'Well hey. House Of Passion bar. Mint, punch, and me. You look thirsty for more.',
      q: 'Having a good time?',
      yes: 'Smart. Order something. I want an excuse to keep you.',
      no: 'My drinks are not the problem. Your night is. We can pour a new one.',
      q2: 'Wanna have a good time?',
      yay: 'On the house. Not the drink. The roof. Follow the bartender.',
      nah: 'I heard no. The till heard yes. Roof service.',
    },
    walkA: {
      hi: 'Keep walking with me. House Of Passion drive. The cars can wait.',
      q: 'Having a good time?',
      yes: 'Cute. Catch me on the next lap. I might slow down.',
      no: 'You following me around the drive just to be miserable?',
      q2: 'Wanna have a good time?',
      yay: 'Then skip the next lap. We take the lift. Roof has better air.',
      nah: 'I might slow down. For the toss. House Of Passion, baby.',
    },
    walkB: {
      hi: 'Hi. I am looping the show. House Of Passion nights are for looking. And being looked at.',
      q: 'Having a good time?',
      yes: 'Keep up and I might tell you which car is mine.',
      no: 'Do not just stare. Say it. You are not having fun. I can tell.',
      q2: 'Wanna have a good time?',
      yay: 'Say hi on the next lap? No. Say hi on the roof. Now.',
      nah: 'Still staring. Fine. The house will move you. Roof.',
    },
    host: {
      hi: 'Welcome to The House Of Passion. I have been waiting on a face like that.',
      q: 'Having a good time?',
      yes: 'Good. Five $PARTY at the glass, and the whole house is yours. I am here.',
      no: 'Nobody is bored at my desk. We have a cure upstairs.',
      q2: 'Wanna have a good time?',
      yay: 'Lift to the roof. I will keep your seat warm. You will not need it.',
      nah: 'The house already checked you in. Roof. Do not forget to smile.',
    },
    doorL: {
      hi: 'You paid. House Of Passion door. I still want a better look.',
      q: 'Having a good time?',
      yes: 'Then stay off my nerves and on the carpet. You look good doing it.',
      no: 'You came all this way to be sad. That is a new one.',
      q2: 'Wanna have a good time?',
      yay: 'List is done. Roof is next. I will not miss you. Much.',
      nah: 'No list. No kiss. Just the roof. House rules.',
    },
    doorR: {
      hi: 'Nice shoes. House Of Passion. You dressed for the door or for me?',
      q: 'Having a good time?',
      yes: 'Bold. Pay, then maybe I smile. You already paid. I am smiling.',
      no: 'On the list and still no fun. We can escalate.',
      q2: 'Wanna have a good time?',
      yay: 'Then maybe I smile. From the roof. After you fly.',
      nah: 'I wanted a better look. From above. Come on.',
    },
    rear: {
      hi: 'Back door of The House Of Passion. Quiet ones still get asked.',
      q: 'Having a good time?',
      yes: 'Then keep walking in. I will be right here.',
      no: 'Sneaking in just to frown. Cute. Wrong house.',
      q2: 'Wanna have a good time?',
      yay: 'Rear is closed. Roof is open. I will walk you. Sort of.',
      nah: 'Thirty seconds on the drive later. Roof first.',
    },
    vipL: {
      hi: 'VIP glass. House Of Passion. Private night. Private man. You paid.',
      q: 'Having a good time?',
      yes: 'He has been watching you. Go on. Try not to blush.',
      no: 'You got past me and you are still not having fun.',
      q2: 'Wanna have a good time?',
      yay: 'Walk in like you belong. Then we take the long way. Up.',
      nah: 'Sweetheart. The floor already decided. Roof.',
    },
    vipR: {
      hi: 'You paid the floor. House Of Passion VIP. I like the way you walk.',
      q: 'Having a good time?',
      yes: 'Stay gorgeous. The glass is for looking. So are you.',
      no: 'VIP and unhappy. That is a waste of a night.',
      q2: 'Wanna have a good time?',
      yay: 'Then this is a private night. Roof. Just us and the drop.',
      nah: 'Pay the floor, skip the fun? No. Roof. House of Passion.',
    },
    boss: {
      hi: 'There you are. House Of Passion. You looking for a night that pays, or just for me?',
      q: 'Having a good time?',
      yes: 'Then this is for you. Keep the rest. You earned the night with me.',
      no: 'You walk in smelling like trouble and still no fun. I like trouble more.',
      q2: 'Wanna have a good time?',
      yay: 'I like the heat. Let us ride. Roof. I ask one thing: fall well.',
      nah: 'Shy. Cute. Come back when you are not. After the roof.',
    },
  }
  passion(person('files/npc-club-a.glb', [-2.8, LEVEL.club, -4.1], 25), 'say hi', P.clubA)
  passion(person('files/npc-club-b.glb', [-1.15, LEVEL.club, -2.05], -35), 'say hi', P.clubB)
  const ball = plot.model('props:mirror-ball', { at: spot([0, LEVEL.club + 2.55, -4.2]), fit: 0.85 })
  if (ball && typeof ball.spin === 'function') ball.spin([0, 36, 0])
  plot.model('props:disco-light', { at: spot([-3.4, LEVEL.club + 2.45, -2.2]), fit: 0.7 })
  plot.model('props:disco-light', { at: spot([3.4, LEVEL.club + 2.45, -2.2]), fit: 0.7 })
  passion(person('files/npc-bar-a.glb', [9.55, 0, 6.45], 90), 'say hi', P.barA)
  passion(person('files/npc-bar-b.glb', [9.55, 0, 8.35], 90), 'say hi', P.barB)
  passion(person('files/npc-pool-a.glb', [-5.15, LEVEL.deck, -4.55], 180), 'say hi', P.poolA)
  passion(person('files/npc-pool-b.glb', [0.85, LEVEL.deck, -4.55], 200), 'say hi', P.poolB)
  passion(person('files/npc-roof.glb', [-3.35, LEVEL.deck, 0.35], 30), 'say hi', P.roof)
  const mixer = person('files/npc-mix.glb', [9.48, 0, 7.35], 90)
  passion(mixer, 'talk to the bartender', P.mix, 1.6)
  const adW = 512, adH = 128
  const adBoard = made.screen({
    at: spot([0.6, LEVEL.deck + 0.9, -9.3]),
    turn: [0, quarter, 0],
    size: [8, 1.82],
    pixels: [adW, adH],
    glow: 2.8,
    color: '#120e08',
  })
  // HOME OF THE HORUS: an eye of our own that winks when a cucumber pokes it. Everyone sees the same, from plot.time.
  model('files/horus-eye.glb')
  const brow = model('files/horus-brow.glb'), cucumber = model('files/cucumber.glb')
  const lids = ['files/horus-lid-0.glb', 'files/horus-lid-1.glb', 'files/horus-lid-2.glb'].map(f => model(f, [0, 0, 0], { visible: false }))
  const CUKE_WAY = [0.758, 0.259, 0.598], WINK_EVERY = 8
  const ease = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k) }
  const signBeat = beat(30)
  let lidShown = -1, winked = false
  const signShow = () => {
    const t = plot.time
    if (!signBeat(t)) return
    const c = t % WINK_EVERY
    // Slides in from 3 s to 4.2 s, is held while the eye is shut, and slides out again from 5.4 s.
    const inside = ease((c - 3) / 1.2) * (1 - ease((c - 5.4) / 1.2)), out = 1.9 - 3.1 * inside
    cucumber.set({ at: spot(CUKE_WAY.map(v => v * out)) })
    const shut = ease((c - 4.05) / 0.28) * (1 - ease((c - 5.25) / 0.35))
    const lid = shut < 0.12 ? -1 : shut < 0.45 ? 0 : shut < 0.85 ? 1 : 2
    if (lid !== lidShown) { lidShown = lid; lids.forEach((l, i) => l.set({ visible: i === lid })) }
    brow.set({ at: spot([0, -0.32 * shut, 0]) })
    if (c < 1) winked = false
    if (c > 5.4 && !winked) {
      winked = true
      if (typeof plot.burst === 'function') plot.burst('sparkle', { at: spot([0, 14.6, 3.4]), color: GOLD, count: 24 })
    }
  }
  signShow()
  // Miami neon on the frame: four bands from the street up, each in two colours that take turns. Two steps a second,
  // so no tube goes on and off more than once a second. The same on every screen.
  const miami = [
    ['files/miami-0-0.glb', 'files/miami-0-1.glb'],
    ['files/miami-1-0.glb', 'files/miami-1-1.glb'],
    ['files/miami-2-0.glb', 'files/miami-2-1.glb'],
    ['files/miami-3-0.glb', 'files/miami-3-1.glb'],
  ].map(pair => pair.map(f => model(f)))
  let miamiStep = -1
  const miamiShow = () => {
    const step = Math.floor(plot.time * 2) % 48
    if (step === miamiStep) return
    miamiStep = step
    miami.forEach((pair, band) => pair.forEach((tubes, half) => {
      const on = step < 16 ? (step + band) % 2 === half // the colours swap
        : step < 28 ? band <= (step - 16) % 6 // light climbs from the street to the tip
        : step < 36 ? true
        : (band * 2 + half - step % 4 + 8) % 4 < 2 // a chase round the bands
      tubes.set({ visible: on })
    }))
  }
  miamiShow()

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

  // Zip: west front of the tower, beside the pool, down to the plaza left of the door. Lands on the roof deck, not in the pylon.
  const ZA = [-8.15, LEVEL.deck + 2.28, 2.62], ZB = [-8.15, 2.32, 5.12]
  const LAND_ROOF = [-8.15, LEVEL.deck + 0.16, 1.12], LAND_DRIVE = [-8.15, 0.14, 5.12]
  const zdx = ZB[0] - ZA[0], zdy = ZB[1] - ZA[1], zdz = ZB[2] - ZA[2]
  const zlen = Math.hypot(zdx, zdy, zdz)
  const zyaw = Math.atan2(zdx, zdz) * 180 / Math.PI
  const zpitch = Math.atan2(-zdy, Math.hypot(zdx, zdz)) * 180 / Math.PI
  const zipCable = (yOff, color, glow, thick) => made.box({
    at: spot([(ZA[0] + ZB[0]) / 2, (ZA[1] + ZB[1]) / 2 + yOff, (ZA[2] + ZB[2]) / 2]),
    size: span([thick, thick, zlen]),
    turn: [zpitch, zyaw + quarter, 0],
    color, glow, solid: false,
  })
  zipCable(0, GOLD, 2.8, 0.075)
  zipCable(-0.045, PINK, 3.4, 0.038)
  box(-8.5, LEVEL.deck, 0.78, -7.8, LEVEL.deck + 0.12, 1.62, { color: GOLD, glow: 2.1, solid: true })
  let zipRide = null
  const zipHang = along => {
    const x = ZA[0] + zdx * along, y = ZA[1] + zdy * along - 1.12, z = ZA[2] + zdz * along
    let px = x, py = y, pz = z
    if (along < 0.16) {
      const t = 1 - along / 0.16
      px += (LAND_ROOF[0] - px) * t
      py += (LAND_ROOF[1] - py) * t
      pz += (LAND_ROOF[2] - pz) * t
    }
    if (along > 0.88) {
      const t = (along - 0.88) / 0.12
      px += (LAND_DRIVE[0] - px) * t
      py += (LAND_DRIVE[1] - py) * t
      pz += (LAND_DRIVE[2] - pz) * t
    }
    return [px, py, pz]
  }
  const rideZip = down => {
    if (zipRide || liftRide) return
    zipRide = { t0: plot.time, dur: down ? 4.8 : 5.6, down }
    plot.say(down ? 'Hang on. Roof to the door.' : 'Hang on. Zip to the roof.', 3)
    sound('spring', down ? ZA : ZB, 0.55)
    if (typeof plot.hold === 'function') plot.hold(true)
  }
  pad(-8.15, LEVEL.deck, 1.12, 0.9, 1.4, 1.0).use('zip to the drive', () => rideZip(true), { reach: 1.7 })
  pad(-8.15, 0, 5.12, 0.9, 1.4, 1.0).use('zip to the roof', () => rideZip(false), { reach: 1.9 })

  // Roof billboard: sit and type or paint. 1000 coins to post. Everyone sees plot.keep('ad').
  const AD_INK = ['#141018', GOLD, PINK, TEAL, WHITE, '#ff2d2d', '#2d6bff', '#2ecc55']
  const GW = 40, GH = 10
  const KEYS = [
    ...'QWERTYUIOP'.split('').map((c, i) => ({ c, x: 4 + i * 40, y: 76, w: 38, h: 14 })),
    ...'ASDFGHJKL'.split('').map((c, i) => ({ c, x: 24 + i * 40, y: 92, w: 38, h: 14 })),
    ...'ZXCVBNM'.split('').map((c, i) => ({ c, x: 44 + i * 40, y: 108, w: 38, h: 14 })),
    { c: ' ', x: 324, y: 108, w: 56, h: 14, name: 'spc' },
    { c: '<', x: 384, y: 108, w: 28, h: 14, name: 'del' },
    { c: 'P', x: 416, y: 76, w: 92, h: 46, name: 'POST' },
  ]
  const ed = { on: false, mode: 'text', msg: '', grid: '0'.repeat(GW * GH), ink: 2 }
  const neonLine = (c, text, y, col, size) => {
    c.save()
    c.font = `italic 900 ${size}px Arial Black, Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.shadowColor = col
    c.shadowBlur = 18
    c.fillStyle = col
    c.fillText(text, adW / 2, y)
    c.shadowBlur = 0
    c.fillStyle = '#fff8ee'
    c.globalAlpha = 0.55
    c.fillText(text, adW / 2, y)
    c.restore()
  }
  const paintBoard = (c, ad) => {
    c.fillStyle = '#120e08'
    c.fillRect(0, 0, adW, adH)
    c.strokeStyle = GOLD
    c.lineWidth = 3
    c.strokeRect(2, 2, adW - 4, adH - 4)
    if (ad && ad.t === 'x' && ad.m) {
      const lines = String(ad.m).toUpperCase().slice(0, 48).split(/\s+/).reduce((a, w) => {
        const last = a[a.length - 1]
        if (last && (last + ' ' + w).length <= 18) a[a.length - 1] = last + ' ' + w
        else a.push(w)
        return a
      }, [])
      const top = lines.length === 1 ? 64 : 44
      lines.slice(0, 2).forEach((line, i) => neonLine(c, line, top + i * 44, i ? PINK : GOLD, i ? 38 : 28))
      return
    }
    if (ad && ad.t === 'd' && typeof ad.g === 'string') {
      const cw = adW / GW, ch = adH / GH
      for (let i = 0; i < ad.g.length && i < GW * GH; i++) {
        const n = parseInt(ad.g[i], 16)
        if (!n) continue
        c.fillStyle = AD_INK[n % AD_INK.length]
        c.fillRect((i % GW) * cw, Math.floor(i / GW) * ch, cw + 0.5, ch + 0.5)
      }
      return
    }
    neonLine(c, 'WELCOME TO THE', 40, GOLD, 22)
    neonLine(c, 'MILE HIGH CLUB', 86, PINK, 36)
  }
  const hitKey = (x, y) => KEYS.find(k => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)
  const paintAd = () => {
    if (!adBoard || !adBoard.ctx) return
    const c = adBoard.ctx
    const live = plot.kept('ad')
    if (!ed.on) {
      paintBoard(c, live)
      adBoard.show()
      return
    }
    paintBoard(c, ed.mode === 'text' ? { t: 'x', m: ed.msg || 'TYPE YOUR AD' } : { t: 'd', g: ed.grid })
    c.fillStyle = 'rgba(0,0,0,0.55)'
    c.fillRect(0, 72, adW, 56)
    KEYS.forEach(k => {
      c.fillStyle = k.name === 'POST' ? GOLD : '#2a2430'
      c.fillRect(k.x, k.y, k.w, k.h)
      c.fillStyle = k.name === 'POST' ? '#111' : WHITE
      c.font = 'bold 11px Arial, sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(k.name || k.c, k.x + k.w / 2, k.y + k.h / 2)
    })
    c.fillStyle = ed.mode === 'text' ? PINK : '#2a2430'
    c.fillRect(8, 3, 44, 12)
    c.fillStyle = ed.mode === 'draw' ? TEAL : '#2a2430'
    c.fillRect(56, 3, 44, 12)
    c.fillStyle = WHITE
    c.font = 'bold 10px Arial, sans-serif'
    c.textAlign = 'center'
    c.fillText('TEXT', 30, 10)
    c.fillText('DRAW', 78, 10)
    c.textAlign = 'left'
    c.fillText(DEV ? 'DEV  post free' : '1000 coins to POST', 110, 10)
    if (ed.mode === 'draw') {
      AD_INK.forEach((col, i) => {
        if (!i) return
        c.fillStyle = col
        c.fillRect(300 + i * 22, 4, 20, 12)
        if (ed.ink === i) { c.strokeStyle = WHITE; c.strokeRect(300 + i * 22, 4, 20, 12) }
      })
    }
    adBoard.show()
  }
  const postAd = () => {
    const go = () => {
      plot.keep('ad', ed.mode === 'draw' ? { t: 'd', g: ed.grid } : { t: 'x', m: ed.msg.slice(0, 48) })
      plot.send({ k: 'ad' })
      ed.on = false
      if (adBoard.close) adBoard.close()
      paintAd()
      plot.say('Your ad is on the roof.', 4)
      sound('gong', [-1.75, LEVEL.deck + 2, -11], 0.45)
    }
    if (DEV || typeof plot.charge !== 'function') return go()
    plot.charge(1000, 'roof ad', ok => { if (ok) go(); else plot.say('Ad not posted. Need 1000 coins.', 3) })
  }
  const tapAd = (x, y) => {
    if (y < 18 && x < 100) {
      ed.mode = x < 52 ? 'text' : 'draw'
      paintAd()
      return
    }
    if (ed.mode === 'draw' && y < 18 && x >= 300) {
      const ink = Math.floor((x - 300) / 22)
      if (ink >= 1 && ink <= 7) { ed.ink = ink; paintAd() }
      return
    }
    if (y < 72 && ed.mode === 'draw') {
      const i = Math.floor(x / (adW / GW)) + Math.floor(y / (adH / GH)) * GW
      if (i >= 0 && i < GW * GH) {
        const g = ed.grid.split('')
        g[i] = String(ed.ink)
        ed.grid = g.join('')
        paintAd()
      }
      return
    }
    const k = hitKey(x, y)
    if (!k) return
    if (k.name === 'POST') return postAd()
    if (k.c === '<') ed.msg = ed.msg.slice(0, -1)
    else if (k.c === ' ' || /[A-Z]/.test(k.c)) {
      ed.mode = 'text'
      if (ed.msg.length < 48) ed.msg += k.c
    }
    paintAd()
  }
  adBoard.use('advertise on the board', () => {
    ed.on = true
    ed.mode = 'text'
    ed.msg = ''
    plot.say('Type on the keys, or tap DRAW and stamp colours. POST is 1000 coins.', 6)
    paintAd()
  }, { reach: 8 })
  adBoard.opened(on => { ed.on = on; if (!on) paintAd() })
  let onPlayKey = () => {}, onRouKey = () => {}, onHud = () => {}
  if (typeof plot.input === 'function') {
    plot.input(e => {
      if (ed.on && adBoard && e.screen === adBoard.id && e.down && e.at) return tapAd(e.at[0], e.at[1])
      if (e.hud) return onHud(e)
      onRouKey(e)
      onPlayKey(e)
    }, { fire: 'play' })
  }
  paintAd()
  plot.after(0.5, () => paintAd())

  // ---------------------------------------------------------------- The elevator: a cab ride with a chime, not a snap
  const FLOORS = [
    { y: 0, name: 'reception', sign: 'RECEPTION', about: 'Slots, front desk and the way out', ink: GOLD },
    { y: LEVEL.tables, name: 'tables', sign: 'TABLES', about: 'Roulette and 21', ink: PINK },
    { y: LEVEL.vip, name: 'high limit', sign: 'HIGH LIMIT', about: 'The high limit slots', ink: TEAL },
    { y: LEVEL.club, name: 'the club', sign: 'THE CLUB', about: 'Dance floor, darts and pool', ink: WHITE },
    { y: LEVEL.spa, name: 'gym and sauna', sign: 'GYM + SAUNA', about: 'Take it easy', ink: '#b48aff' },
    { y: LEVEL.pent, name: 'the penthouse', sign: 'PENTHOUSE', about: 'The suite for the night', ink: GOLD },
    { y: LEVEL.deck, name: 'the roof pool', sign: 'ROOF POOL', about: 'Pool, bar, zip line and cannon', ink: '#6aa8ff' },
  ]
  const CLUB = FLOORS.findIndex(f => f.y === LEVEL.club)
  const floorAt = y => {
    let i = 0
    for (let k = 0; k < FLOORS.length; k++) if (y + 0.4 >= FLOORS[k].y) i = k
    return i
  }
  const CAB = { x: 7.15, z: -9.85 }
  const inCab = p => !!p && p[0] > 5.85 && p[0] < 8.55 && p[2] > -11.4 && p[2] < -8.52
  let liftRide = null, liftTick = 0
  const cabinLight = made.cylinder({ at: spot([CAB.x, 2.35, CAB.z]), size: [0.42, 0.1, 0.42], color: PINK, glow: 3.6 })
  const cabin = made.model('files/cabin.glb', { at: spot([CAB.x, 0, CAB.z]), turn: [0, quarter, 0] })
  const setCabin = y => {
    cabin.set({ at: spot([CAB.x, y, CAB.z]) })
    cabinLight.set({ at: spot([CAB.x, y + 2.22, CAB.z]) })
  }
  setCabin(0)
  if (typeof plot.zone === 'function') {
    FLOORS.forEach(f => {
      plot.zone({ at: spot([0, f.y, -4.4]), size: [16.8, 3.2, 13.2] }, { enter: () => plot.say(f.name, 2) })
    })
  }
  const goLift = (i, escort = false) => {
    if (liftRide || zipRide) return
    const p = here()
    if (!escort && !inCab(p)) return plot.say('Step inside the lift, then press a floor.', 3)
    const hereY = p ? p[1] : 0
    const from = FLOORS[floor === -1 ? floorAt(hereY) : floor] || FLOORS[1]
    const to = FLOORS[i]
    plot.place(spot([CAB.x, from.y + 0.12, -10.45]))
    if (from === to) {
      plot.say(`This is ${to.name}.`, 2)
      sound('bell', [CAB.x, to.y + 1, CAB.z], 0.45)
      return
    }
    const dy = Math.abs(to.y - from.y)
    liftRide = { from: from.y, to: to.y, t0: plot.time, dur: Math.max(2.2, Math.min(5.6, dy * 0.38)), i }
    sound('lever', [CAB.x, from.y + 1, CAB.z], 0.5)
    sound('files/lift.mp3', [CAB.x, from.y + 1.2, CAB.z], 0.4)
    plot.say(`Doors closing. Lift to ${to.name}.`, 2)
  }
  // One panel on the back wall. E opens the floors on the whole screen: a plot may open its screen only after an E.
  const liftPanel = pad(CAB.x, 1, -11.12, 2, 0.8, 0.06, { opacity: 1, color: '#141018' })
  const liftSigns = [['PICK A FLOOR', 1.46, 0.2, WHITE], [plot.me.touch ? 'TAP THE BUTTON' : 'PRESS E', 1.14, 0.17, GOLD]].map(([text, up, size, color]) => ({ up, thing: words(text, [CAB.x, up, -11.05], { size, color, glow: 1.6 }) }))
  const cabPad = pad(CAB.x, 0.15, CAB.z, 2.5, 2.05, 2.4)
  let floor = -1, cabMenu = false, cabPick = 0
  const DIR = FLOORS.map(f => f.sign)
  const rideTo = i => { shutHud(); if (i !== floor) goLift(i) }
  const openLift = () => {
    if (liftRide) return
    if (!hud) return plot.choose('Pick a floor', DIR, i => { if (i >= 0) rideTo(i) })
    taps = []; pointer = null
    cabPick = (floor + 1) % FLOORS.length
    GAME = 'lift'
    hud.open()
    holdMe(true)
  }
  /** The floors as they are stacked, the roof on top. The mouse, a finger, or the arrows and E. */
  const drawLift = (c, W, H) => {
    const tall = H > W, top = H * (tall ? 0.13 : 0.15), wide = Math.min(W - 40, 860), high = (H - top - 20) / FLOORS.length, x = (W - wide) / 2
    c.fillStyle = 'rgba(12,8,18,0.93)'; c.fillRect(0, 0, W, H)
    write(c, 'PICK A FLOOR', W / 2, top * 0.52, top * 0.5, GOLD)
    FLOORS.forEach((f, i) => {
      const b = { x, y: top + (FLOORS.length - 1 - i) * high, w: wide, h: high - 10 }, mid = b.y + b.h / 2, on = i === floor
      if (over(b)) cabPick = i
      const lit = i === cabPick && !on, size = Math.min(b.h * 0.42, wide * 0.065)
      round(c, b, 16); c.fillStyle = lit ? f.ink : on ? '#2c2536' : '#1d1728'; c.fill()
      c.strokeStyle = f.ink; c.lineWidth = 3; c.stroke()
      write(c, i ? String(i) : 'G', x + b.h * 0.55, mid, size * 1.2, lit ? '#141018' : f.ink)
      write(c, f.sign, x + b.h * 1.1, mid - b.h * 0.15, size, lit ? '#141018' : WHITE, 'left')
      write(c, f.about, x + b.h * 1.1, mid + b.h * 0.25, size * 0.6, lit ? '#141018' : '#cfc6dd', 'left')
      if (on) write(c, 'YOU ARE HERE', x + wide - 20, mid, size * 0.62, f.ink, 'right')
      taps.push({ b, fn: () => rideTo(i), main: i === cabPick })
    })
  }
  const setCabMenu = (open, y) => {
    if (open === cabMenu) return
    cabMenu = open
    if (open) cabPad.use('pick a floor', openLift, { reach: 2.6 })
    else cabPad.use('step inside to pick a floor', () => {}, { reach: 0.05 })
  }
  /** The panel goes along with the cabin. */
  const placePanel = y => {
    cabPad.set({ at: spot([CAB.x, y + 0.15, CAB.z]) })
    liftPanel.set({ at: spot([CAB.x, y + 1, -11.12]) })
    for (const s of liftSigns) s.thing.set({ at: spot([CAB.x, y + s.up, -11.05]) })
  }
  let floorSign = null, floorText = ''
  const floorShown = (text, y) => {
    if (text !== floorText) {
      floorText = text
      if (floorSign) floorSign.remove()
      floorSign = words(text, [8.28, y + 1.8, CAB.z], { size: 0.2, color: GOLD, glow: 2.4, turn: -90 })
    } else if (floorSign) floorSign.set({ at: spot([8.28, y + 1.8, CAB.z]) })
  }
  const doorL = made.box({ size: span([1.42, 2.25, 0.06]), color: GOLD, glow: 1.8, solid: false })
  const doorR = made.box({ size: span([1.42, 2.25, 0.06]), color: GOLD, glow: 1.8, solid: false })
  const setDoors = (y, shut) => {
    const gap = shut ? 0 : 1.38
    doorL.set({ at: spot([CAB.x - 0.74 - gap, y + 0.05, -8.58]) })
    doorR.set({ at: spot([CAB.x + 0.74 + gap, y + 0.05, -8.58]) })
  }
  setDoors(0, false)
  const atFloor = n => {
    if (n === floor) return
    floor = n
    const y = FLOORS[n].y
    floorShown(DIR[n], y)
    setDoors(y, false)
    setCabin(y)
    placePanel(y)
  }

  // ---------------------------------------------------------------- Reception: she welcomes you, then walks you through the house
  const DESK = [
    { does: 'talk to reception', line: 'Welcome. I have been waiting on a face like that. You are on the list, so the whole house is open. VIP too.' },
    { does: 'ask about the basement', line: 'Come downstairs and play with my Wet Bandit. Slots, darts, pool, roulette. I will keep your seat warm.' },
    { does: 'ask about a room', line: 'A room upstairs. Pink is a night with us. Gold is a key, so you can keep coming back to me.' },
    { does: 'ask about the roof', line: 'Roof pool is on. Save me a lap when you are done showing off.' },
    { does: 'take the lift to the club', line: 'Club is floor 3. Go make a little trouble. I will be right here when you come back up.', go: 3 },
    { does: 'take the lift to the roof', line: 'Top floor. The party is waiting. Watch the edge. Come tell me how the water felt.', go: 6 },
    { does: 'just look around', line: 'The house is yours. Living rooms, gold lift, me at this desk. E if you get lonely.' },
  ]
  let deskStep = 0
  const deskPad = pad(0, 0, -8.55, 1.6, 1.5, 1.1)
  const deskShow = () => {
    const step = DESK[deskStep % DESK.length]
    const talk = () => {
      const s = DESK[deskStep % DESK.length]
      if (typeof host.play === 'function') host.play('Wave')
      if (s.go !== undefined) {
        goLift(s.go, true)
        plot.say(s.line, 4)
      } else {
        plot.say(s.line, 6)
        sound('bell', [0, 1.2, -8], 0.35)
      }
      deskStep++
      deskShow()
    }
    deskPad.use(step.does, talk, { reach: 1.55 })
  }
  deskShow()
  passion(host, 'talk to reception', P.host, 1.7)

  // VIP gallery is gone (4 m lobby sits under the tables slab). Boss sits in reception.
  const BOSS_AT = [2.8, 0, -6.2], BOSS_PH = [5.15, LEVEL.ph, -5.05]
  const boss = person('files/npc-boss.glb', BOSS_AT, 0)
  boss.set({ glow: 0.85 })
  const stairL = model('files/guard.glb', [-6.2, 0, -1.2], { turn: 90, scale: 1.06 })
  const stairR = model('files/guard.glb', [6.2, 0, -1.2], { turn: -90, scale: 1.06 })
  const rearBounce = model('files/guard-rear.glb', [-3.35, 0, -11.08], { turn: 180, scale: 1.06 })
  const stairGuards = [
    { thing: stairL, x: -6.2, y: 0, z: -1.2, rest: 90, yaw: 90 },
    { thing: stairR, x: 6.2, y: 0, z: -1.2, rest: -90, yaw: -90 },
  ]
  let bossRide = false
  const seatBoss = where => {
    const at = where === 'ph' ? BOSS_PH : BOSS_AT
    boss.set({ at: spot(at), turn: [0, (where === 'ph' ? -90 : 0) + quarter, 0], glow: 0.85 })
  }
  const vipPaint = () => {
    if (vipPaid && !banned()) {
      stairL.use('speak to the floor', () => runPassion(P.vipL), { reach: 1.7 })
      stairR.use('speak to the floor', () => runPassion(P.vipR), { reach: 1.7 })
    } else {
      stairL.use('go to tables — take the lift', () => plot.say('Tables are on floor 1. Take the gold lift.', 4), { reach: 1.7 })
      stairR.use('go to tables — take the lift', () => plot.say('Tables are on floor 1. Take the gold lift.', 4), { reach: 1.7 })
    }
  }
  vipPaint()
  const rearPaint = () => {
    if (doorPaid && !banned()) rearBounce.use('speak to security', () => runPassion(P.rear), { reach: 1.7 })
    else rearBounce.use(DEV ? 'come in (dev)' : (freeEntry ? 'come in — first is free' : 'come in: the ticket booth is at the front'), takeDoor, { reach: 1.7 })
  }
  rearPaint()
  const toastNight = () => {
    plot.place(spot([4.7, LEVEL.ph + 0.12, -5.1]))
    seatBoss('ph')
    sound('gong', [5.5, LEVEL.ph + 1, -5], 0.45)
    plot.say('A toast. Just us on the stone. Then I ask one thing.', 5)
    plot.after(2.2, () => {
      ask('You got nerve?', ['No', 'Yes'], i => {
        if (i === 0) {
          plot.say('Nerve and your word is all you get in this house. Cute, but get out.', 6)
          plot.after(1.4, () => kickOut('The floor sent you back. Thirty seconds.'))
        } else if (i > 0) {
          plot.pay(100, 'house chips')
          plot.say('Then this is for you. Keep the rest. You earned the night with me.', 6)
          sound('chips', [5.5, LEVEL.ph + 1, -5], 0.7)
          sound('level-up', [5.5, LEVEL.ph + 1, -5])
        }
      })
    })
  }
  const rideUp = () => {
    bossRide = true
    plot.say('You want to play it loud? Meet me upstairs. I like the way you said that.', 5)
    sound('bell', [0, 4, -6.4], 0.4)
    goLift(4, true)
  }
  const talkBoss = () => {
    if (!vipPaid || banned()) return plot.say('See the door first, gorgeous. Then we talk.', 4)
    runPassion(P.boss)
  }
  boss.use('talk to the man on the glass', talkBoss, { reach: 1.8 })
  const crewAt = () => {
    const b = bossRide && liftRide ? [CAB.x, liftRide.from, CAB.z] : (bossRide ? BOSS_PH : BOSS_AT)
    return [[-2.55, 0, 3.15], [2.55, 0, 3.15], [-6.2, 0, -1.2], [6.2, 0, -1.2], [-3.35, 0, -11.08], [0, 0, -9.3], b]
  }
  resetCrew = () => {
    bossRide = false
    seatBoss('vip')
    doorShow()
    vipPaint()
    rearPaint()
  }

  model('files/shades.glb', [-1.15, 1.12, -7.15], { turn: 0 })
  model('files/suit-show.glb', [1.2, 1.15, -7.2], { turn: 0, scale: 0.35 })
  model('files/passion-bumper.glb', [-2.4, 1.16, -7.15], { turn: 0 })
  // Suit and shades are slot jackpots, not desk sales (prize ids cannot also be shop SKUs).
  // house-crate dropped: shop SKUs are the casino.
  const gear = (id, does, x, y, z, color, line) => {
    post(x, y, z, color).use(does, () => { plot.say(line, 4); sound('coins', [x, y + 1, z], 0.4) }, buy(id, { reach: 1.3 }))
  }
  gear('neon-vape', 'buy a neon vape', -3.55, 0, -7.15, PINK, 'Yours. Hold it from your bag, anywhere.')
  gear('rocket-soda', 'buy rocket soda', 3.45, 0, -7.15, TEAL, 'Yours. Drink it from your bag for a burst of speed.')
  gear('roof-spring', 'buy a roof spring', -4.35, LEVEL.deck + 0.28, -1.58, GOLD, 'Yours. Wear it from your bag to bounce higher.')
  gear('valet-jet', 'buy a valet jetpack', 7.35, 0, 5.45, WHITE, 'Yours. Wear it from your bag to fly.')
  gear('passion-bumper', 'buy a passion bumper', -2.4, 0, -7.15, GOLD, 'Yours. Wear it from your bag: people bounce off you anywhere in the world.')
  const SPAWN = [0, 0.12, 13.2]
  if (plot.me.inside) plot.place(spot(SPAWN))
  plot.enter(() => {
    plot.place(spot(SPAWN))
    locks()
    plot.pay(100, 'house chips')
    if (DEV) {
      doorPaid = true
      vipPaid = true
      boughtIn = true
      freeEntry = false
      for (const h of homes) h.stay = true
      locks()
      doorShow()
      vipPaint()
      rearPaint()
    } else {
      freeEntry = true
      boughtIn = false
      doorPaid = false
      resetEntry()
      doorShow()
      rearPaint()
    }
    const n = (Number(plot.kept('gate.n')) || 0) + 1
    plot.keep('gate.n', n)
    plot.keep('gate.last', me.slice(0, 6).toUpperCase())
    visits++
    if (visits >= (Number(plot.kept('gate.best')) || 0)) {
      plot.keep('gate.best', visits)
      plot.keep('gate.star', me.slice(0, 6).toUpperCase())
    }
    plot.send({ k: 'here', who: me.slice(0, 6), n })
    plot.say(DEV ? 'Dev: all access. Door and penthouse are open.' : 'House chips on me. First entry is free. After that it is 5 $PARTY.', 5)
  })

  // ---------------------------------------------------------------- Penthouse: 300 $PARTY for the night.
  const homes = [
    { y: LEVEL.pent, name: 'the penthouse', wall: '#e6bd5e', ink: '#111114' },
  ].map(h => ({
    ...h, stay: false,
    night: post(8.3, h.y, -9.05, PINK),
    bed: box(-3.28, h.y, -6.18, -2.12, h.y + 3.45, -5.92, { solid: true, color: h.wall, glow: 0.5 }),
    bath: box(-1.54, h.y, -8.18, -1.16, h.y + 3.45, -7.02, { solid: true, color: h.ink, glow: 0.35 }),
  }))
  const openHome = h => h.stay
  const locks = () => {
    for (const h of homes) {
      const shut = !openHome(h)
      h.bed.set({ solid: shut, visible: shut, opacity: shut ? 1 : 0 })
      h.bath.set({ solid: shut, visible: shut, opacity: shut ? 1 : 0 })
    }
  }
  const checkIn = h => { h.stay = true; locks(); plot.say(`Checked in: ${h.name} is yours tonight. Make it count.`, 5); sound('level-up', [6.8, h.y + 1, -9]) }
  homes[0].night.sells('stay-ph', () => checkIn(homes[0]), { reach: 1.3 })
  for (const h of homes) {
    words('PENTHOUSE', [6.8, h.y + 2.5, -8.75], { size: 0.2, color: GOLD, turn: 180 })
    words('300 $PARTY for the night', [-2.7, h.y + 2.42, -6.05], { size: 0.1, color: GOLD })
    h.bed.use('the penthouse', () => plot.say(openHome(h) ? 'Your suite. Lock the door. Make it a night.' : 'Private. 300 $PARTY for the night.', 4), { reach: 1.4 })
    h.bath.use('the private bath', () => plot.say(openHome(h) ? 'Your bath. Take your time.' : 'Private. Rent the night first.', 3), { reach: 1.3 })
  }
  if (DEV) for (const h of homes) h.stay = true
  locks()

  // ---------------------------------------------------------------- Drinks at the three bars
  // A drink is poured where its buyer can see it, and goes down as they stand there.
  const glasses = []
  const glassAt = (x, y, z) => {
    const g = {
      at: [x, y, z], until: 0, from: 0, beside: [],
      glass: made.cylinder({ at: spot([x, y, z]), size: [0.13, 0.22, 0.13], color: WHITE, opacity: 0.3, visible: false }),
      drink: made.cylinder({ at: spot([x, y + 0.01, z]), size: [0.1, 0.19, 0.1], color: WHITE, glow: 1.2, visible: false }),
    }
    glasses.push(g)
    return g
  }
  const serve = (g, color, line, pop = 'splash-small', beside = []) => {
    g.beside.forEach(t => t.set({ visible: false }))
    g.beside = beside
    beside.forEach(t => t.set({ visible: true }))
    g.from = plot.time; g.until = plot.time + 8
    g.glass.set({ visible: true })
    g.drink.set({ visible: true, color, glow: 1.2, scale: [1, 1, 1] })
    sound(pop, g.at, 0.6)
    plot.after(1, () => sound('chips', g.at, 0.4))
    plot.say(line, 4)
  }
  const bottle = (x, y, z, color) => pad(x, y, z, 0.14, 0.34, 0.14, { opacity: 1, color, glow: 1.4 })
  const beach = glassAt(10.25, 1.12, 7.3), sky = glassAt(-5.6, LEVEL.deck + 1.12, -9.75)
  bottle(10.4, 1.12, 6.2, '#7dff9a').sells('mint-cooler', () => serve(beach, '#7dff9a', 'One mint cooler, ice cold. For you. Cheers, trouble.'), { reach: 1.5 })
  bottle(10.4, 1.12, 8.4, '#ff8a2a').sells('sunset-punch', () => serve(beach, '#ff8a2a', 'Sunset punch. I poured it pretty. Do not waste it.'), { reach: 1.5 })
  bottle(-6.4, LEVEL.deck + 1.12, -9.8, PINK).use('a poolside spritz — on the house', () => serve(sky, PINK, 'A poolside spritz. Sip it slow. I am watching.'), { reach: 1.5 })

  // ---------------------------------------------------------------- Driveway: four supercars split around a red carpet into the door
  // Made from "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0, changed: see tools/import/cars.mjs.
  const SHOW_Z = 8.05
  const SHOW = [
    { name: 'Volt', file: 'files/car-volt.glb', idle: 'files/idle-volt.mp3', rev: 'files/rev-volt.mp3', x: -7.45 },
    { name: 'Quicksilver', file: 'files/car-silver.glb', idle: 'files/idle-silver.mp3', rev: 'files/rev-silver.mp3', x: -4.45 },
    { name: 'Crimson', file: 'files/car-crimson.glb', idle: 'files/idle-crimson.mp3', rev: 'files/rev-crimson.mp3', x: 4.32 },
    { name: 'Azure', file: 'files/car-azure.glb', idle: 'files/idle-azure.mp3', rev: 'files/rev-azure.mp3', x: 6.76 },
  ].map(c => {
    model(c.file, [c.x, 0, SHOW_Z])
    box(c.x - 1.02, 0, SHOW_Z - 1.85, c.x + 1.02, 0.72, SHOW_Z + 2.15, { solid: true, opacity: 0 })
    box(c.x - 0.75, 0, SHOW_Z - 1.4, c.x + 0.75, 1.02, SHOW_Z + 0.7, { solid: true, opacity: 0 })
    return { ...c, z: SHOW_Z, seat: pad(c.x, 0, SHOW_Z, 2.3, 1.3, 4.3) }
  })
  // Started from beside it: the cars have roofs, and nobody's head would fit under one.
  let sitting = -1, lastRev = -20, idleAt = 0
  const hopOut = () => {
    if (sitting < 0) return
    plot.send({ k: 'kill', i: sitting })
    sitting = -1
    bindCars()
  }
  const bindCars = () => {
    SHOW.forEach((c, i) => {
      c.seat.use(sitting === i ? `rev the ${c.name}` : `start the ${c.name}`, () => {
        if (sitting !== i) {
          hopOut()
          sitting = i
          lastRev = plot.time
          idleAt = plot.time + 0.95
          sound(c.idle, [c.x, 1, c.z], 0.75)
          plot.send({ k: 'engine', i })
          plot.say(`The ${c.name} is running. E to rev it.`, 3)
          bindCars()
          return
        }
        if (plot.time - lastRev < 0.55) return
        lastRev = plot.time
        sound(c.rev, [c.x, 1, c.z], 0.95)
        plot.send({ k: 'rev', i })
        plot.say(`${c.name} revs.`, 1.4)
      }, { reach: 1.9 })
    })
  }
  bindCars()
  box(-1.45, 0, 2.12, 1.45, 0.04, 13.35, { color: '#c4122f', glow: 0.55, solid: false })
  const GUESTS = [
    { file: 'files/npc-walk-a.glb', phase: 0 },
    { file: 'files/npc-walk-b.glb', phase: 0.5 },
  ].map(g => {
    const thing = model(g.file, [-11.4, 0, 4.5])
    return { ...g, thing }
  })
  passion(GUESTS[0].thing, 'say hi', P.walkA)
  passion(GUESTS[1].thing, 'say hi', P.walkB)
  // A clear loop around the bays, not through them: behind the tails, around the bar hedge, in front of the noses.
  const walkCorners = [[-10.8, 4.75], [9.05, 4.75], [9.05, 11.2], [-10.8, 11.2]]
  const walkLens = walkCorners.map((a, i) => {
    const b = walkCorners[(i + 1) % 4]
    return Math.hypot(b[0] - a[0], b[1] - a[1])
  })
  const walkTotal = walkLens.reduce((s, v) => s + v, 0)
  const walkBeat = beat(30)
  const walkGuests = () => {
    const t = plot.time
    if (walkBeat(t)) for (const g of GUESTS) {
      let s = ((t * 0.55 + g.phase * walkTotal) % walkTotal + walkTotal) % walkTotal, i = 0
      while (i < 4 && s > walkLens[i]) { s -= walkLens[i]; i++ }
      const a = walkCorners[i], b = walkCorners[(i + 1) % 4], u = s / (walkLens[i] || 1)
      const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI
      g.thing.set({ at: spot([x, 0, z]), turn: [0, yaw + quarter, 0] })
    }
    if (sitting < 0) return
    const c = SHOW[sitting], p = here()
    if (!p || Math.hypot(p[0] - c.x, p[2] - c.z) > 5) return hopOut() // walked away: the engine goes off
    if (t > idleAt) {
      idleAt = t + 0.95
      sound(c.idle, [c.x, 1, c.z], 0.32)
    }
  }

  // ---------------------------------------------------------------- The roof: the pool and the spring board
  let wet = false, dived = -100, swimCombo = 1, swimUntil = 0, lastShore = 0, crossed = false
  const inPool = p => !!p && p[0] > -7.5 && p[0] < 2.5 && p[2] > -3 && p[2] < 1.9 && p[1] > LEVEL.deck - 1.5 && p[1] < LEVEL.deck - 0.1
  const spring = () => { dived = plot.time; plot.push(spot([0, 9, 3.2])); sound('spring', [-2.6, LEVEL.deck + 0.5, -1.7]); plot.say('Spring!', 1) }
  post(-2.6, LEVEL.deck + 0.28, -1.58, PINK, 0.55).use('spring off the board, into the pool', spring, { reach: 1.8 })
  bothSides('SPRING  E at the pink post', [-2.6, LEVEL.deck + 0.55, -4.9], { size: 0.13, color: PINK })
  words('ROOF BAR', [-6.4, LEVEL.deck + 2.7, -8.5], { size: 0.22, color: TEAL })
  bothSides('VOLLEY: E to hit. Coins for a point, more for a run.', [-2.5, LEVEL.deck + 2.15, 1.7], { size: 0.12, color: GOLD })
  box(-0.85, LEVEL.deck + 0.33, -5.15, -0.35, LEVEL.deck + 0.365, -4.05, { color: WHITE, glow: 0.25 })
  box(4.7, LEVEL.deck + 0.33, 0.05, 5.7, LEVEL.deck + 0.365, 0.45, { color: PINK, glow: 0.25 })
  post(-6.75, LEVEL.ph, 1.5, TEAL, 1.15).use('look out over the driveway', () => {
    plot.place(spot([-6.75, LEVEL.ph + 0.12, 1]))
    plot.say('The car show and the beach bar, twelve floors down.', 5)
    sound('tick', [-6.75, LEVEL.ph + 1, 1.5], 0.35)
  }, { reach: 1.4 })
  bothSides('TELESCOPE', [-6.75, LEVEL.ph + 1.25, 1.5], { size: 0.1, color: TEAL })
  // Roof cannon on the front-right deck, aimed over the edge: E to climb in, E to fire. A chute opens on the way down.
  const CANNON = { x: 7.35, y: LEVEL.deck, z: 0.95 }
  model('files/cannon.glb', [CANNON.x, CANNON.y, CANNON.z])
  // Same drop as the game's rocket (features/rocket): sink 6, coast 4, open after 0.8 s. plot.push sets velocity, at most 25.
  const ROCKET = { sink: 6, coast: 4, open: 0.8, sinkEase: 4, xzEase: 2.6, gravity: 26 }
  const chute = made.cone({ size: [4.4, 2.2, 4.4], color: '#fff4e4', glow: 1.4, visible: false, turn: [180, quarter, 0] })
  let inCannon = false, flight = { on: false, t: 0, peak: 0, fallAt: 0, opened: false, sink: 0, vx: 0, vz: 0, prev: null }
  const fireCannon = (line) => {
    inCannon = false
    const p = here()
    flight = { on: true, t: plot.time, peak: p ? p[1] : LEVEL.deck, fallAt: 0, opened: false, sink: 0, vx: 0, vz: 8, prev: p ? [p[0], p[1], p[2]] : null }
    plot.push(spot([0, 18, 8]))
    sound('blast', [CANNON.x, CANNON.y + 1, CANNON.z], 0.9)
    sound('thrust', [CANNON.x, CANNON.y + 1, CANNON.z], 0.7)
    plot.say(line || 'Fired. Chute opens on the way down, same drop as the rocket.', 4)
  }
  tossRoof = line => {
    plot.say(line, 5)
    sound('gong', [CANNON.x, LEVEL.deck + 1, CANNON.z], 0.5)
    plot.place(spot([0.15, LEVEL.deck + 0.14, 1.55]))
    plot.after(0.85, () => {
      plot.place(spot([CANNON.x, CANNON.y + 0.72, CANNON.z]))
      plot.after(0.28, () => fireCannon('The House Of Passion. Off you go. Chute opens. You land here.'))
    })
  }
  pad(CANNON.x, CANNON.y, CANNON.z, 1.6, 1.4, 1.6).use('climb into the cannon, or fire', () => {
    const p = here()
    if (!p || p[1] < LEVEL.deck - 0.4) return
    if (inCannon) { fireCannon(); return }
    inCannon = true
    plot.place(spot([CANNON.x, CANNON.y + 0.62, CANNON.z + 0.1]))
    plot.say('You chose this: E fires you off the roof. A chute opens as you fall. You land on this plot.', 7)
    sound('lever', [CANNON.x, CANNON.y + 1, CANNON.z], 0.45)
  }, { reach: 1.8 })
  bothSides('CANNON  E in, E fire  (you chose)', [CANNON.x, CANNON.y + 1.7, CANNON.z], { size: 0.13, color: GOLD })
  // A net across the pool and a ball for free volleyball.
  for (const z of [-2.9, -0.5, 1.8]) box(-2.7, LEVEL.pool, z - 0.04, -2.3, LEVEL.deck + 1.4, z + 0.04, { color: GOLD, glow: 1.2 })
  const vball = made.model('files/vball.glb', { at: spot([-4.8, LEVEL.pool + 1.15, -0.5]) })
  const volley = { x: -4.8, y: LEVEL.pool + 1.15, z: -0.5, vx: 0, vz: 0, air: false, a: 0, b: 0, last: 0, combo: 1 }

  // ---------------------------------------------------------------- The club: the screen and the DJ
  const CHANNELS = [['Channel 1: sunset over the bay', '#ff5a3c', '#ffb347'], ['Channel 2: the reef, live', '#0a7fd6', '#19e6d8'], ['Channel 3: neon nights', '#ff2d95', '#9b5cff'], ['Channel 4: gold hour', '#ffc24a', '#fff6d0'], ['Channel 5: static', '#8a8f98', '#e8ecf2']]
  const screen = box(-3.5, LEVEL.club + 0.96, -11.36, 0.7, LEVEL.club + 3.24, -11.34, { color: '#08060c', glow: 0.4, solid: false })
  const showing = label([-1.4, LEVEL.club + 1.08, -11.28], { size: 0.13 })
  const channel = () => ((Number(plot.kept('tv')) || 0) % CHANNELS.length + CHANNELS.length) % CHANNELS.length
  let zapped = 0
  pad(-4.75, LEVEL.club, -9.75, 0.9, 0.45, 1.6).use('change the channel', () => {
    if (GAME === 'slots' || plot.time < zapped) return
    zapped = plot.time + 1
    plot.keep('tv', (channel() + 1) % CHANNELS.length)
    sound('lever', [-4.75, LEVEL.club + 1, -9.7], 0.4)
  }, { reach: 1.4 })
  const TRACKS = ['Midnight Causeway', 'Pink Flamingo Drive', 'Low Tide, High Bass', 'Palm Shadow', 'Chrome Sunrise']
  const playing = label([0, LEVEL.club + 4.24, 1.7], { size: 0.17, turn: 180 })
  const track = () => ((Number(plot.kept('dj')) || 0) % TRACKS.length + TRACKS.length) % TRACKS.length
  // Five bars of light behind the booth and four beams over the floor, all run from the shared clock so everyone sees one show.
  const bars = Array.from({ length: 5 }, (_, i) => box(-1.6 + i * 0.8, LEVEL.club + 0.35, 1.72, -1.2 + i * 0.8, LEVEL.club + 4.15, 1.76, { color: WHITE, glow: 1, solid: false }))
  const BEAM = 4.2
  const beams = Array.from({ length: 4 }, () => made.cone({ size: [1.1, BEAM, 1.1], color: WHITE, glow: 1.5, opacity: 0.16 }))
  let dropped = -100, dropWait = 0
  let musicOn = true
  const drop = () => {
    dropped = plot.time
    if (!musicOn) return
    sound('blast', [0, LEVEL.club + 1.5, 0.5], 0.85)
    for (let i = 1; i <= 10; i++) plot.after(i * 0.35, () => { if (musicOn) sound(i % 2 ? 'hit' : 'step', [0, LEVEL.club + 1.5, 0.5], 0.55) })
  }
  pad(0, LEVEL.club + 0.3, 1.3, 2.4, 1, 0.7).use('drop the next track', () => {
    if (plot.time < dropWait) return plot.say('Let this one play a moment.', 2)
    dropWait = plot.time + 6
    plot.keep('dj', (track() + 1) % TRACKS.length)
    plot.send({ k: 'drop' })
    drop()
  }, { reach: 1 })
  const beamBeat = beat(30), barBeat = beat(15)
  const lightShow = () => {
    const t = plot.time, beat = 1 - ((t * 2) % 1), hot = musicOn && t - dropped < 8
    if (!beamBeat(t)) return
    if (barBeat(t) || hot) bars.forEach((b, i) => b.set({ glow: 0.08 + 2.2 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 3 + (hot ? beat * 2.4 : 0), color: hot && i % 2 ? GOLD : WHITE }))
    beams.forEach((b, i) => {
      const lean = 0.55 * Math.sin(t * (hot ? 3.2 : 0.75) + i * 1.05), x = -3.3 + i * 2.2
      b.set({ at: spot([x + BEAM * Math.sin(lean), LEVEL.club + 4.5 - BEAM * Math.cos(lean), -3.2]), turn: [0, quarter, lean * 180 / Math.PI], color: i % 2 ? GOLD : WHITE, glow: (0.45 + beat * (hot ? 4.2 : 1.1)) * (musicOn ? 1 : 0.2), opacity: (hot ? 0.38 : 0.12) * (musicOn ? 1 : 0.2) })
    })
    stageLamp.set({
      color: hot ? (Math.floor(t * 2) % 2 ? PINK : GOLD) : '#4a5160',
      at: spot([hot ? Math.sin(t * 2.4) * 1.1 : 0, LEVEL.club + 3.8, hot ? -2.6 + Math.cos(t * 1.9) * 0.7 : -2.6]),
    })
  }
  lightShow()

  // ---------------------------------------------------------------- Coins won and owed
  // A prize can be refused: the till may be short, or the player may have had all the game lets one person win in an hour.
  // What is refused is remembered for this visit, and can be asked for again at the cashier's post.
  let owed = 0
  const cashier = post(8.3, LEVEL.club, -3.65, '#7dff9a', 1.2)
  const pay = (coins, why) => plot.pay(coins, why, ok => {
    if (ok) return
    owed += coins
    cashier.set({ visible: true })
    plot.say(`The house could not pay your ${coins} coins just now. Ask again at the green post.`, 6)
  })
  cashier.set({ visible: false })
  cashier.use('collect the coins you are owed', () => { const n = Math.min(owed, 100); if (!n) return; owed -= n; cashier.set({ visible: owed > 0 }); pay(n, 'coins you were owed') }, { reach: 1 })
  const tillShown = label([8.15, LEVEL.club + 0.42, -3.35], { size: 0.1, color: GOLD, turn: -90 })
  const burst = at => { sound('coins', at, 0.55) }
  // Coins from the till for dance, swim, volleyball and slots. If the till is short, pay() parks them at the cashier. Keep paying.
  const award = (coins, why, at) => { pay(coins, why); burst(at) }

  // ---------------------------------------------------------------- Dance floor: free. Coins for hitting the beat, a multiplier for a run.
  const onDance = p => !!p && p[1] > LEVEL.club - 0.2 && p[1] < LEVEL.club + 2 && p[0] > -4.2 && p[0] < 4.2 && p[2] > -2.4 && p[2] < 1.15
  let danceCombo = 1, danceWait = 0
  bothSides('DANCE FLOOR: E on the beat. Coins.', [0, LEVEL.club + 0.12, -2.55], { size: 0.13, color: PINK })
  const musicPost = post(-3.55, LEVEL.club, -2.35, TEAL, 0.7)
  const bindMusic = () => musicPost.use(musicOn ? 'club music off' : 'club music on', () => {
    musicOn = !musicOn
    bindMusic()
    plot.say(musicOn ? 'Club music on.' : 'Club music off. The floor is quiet.', 3)
    if (musicOn) sound('blast', [0, LEVEL.club + 1.4, -0.6], 0.45)
  }, { reach: 1.4 })
  bindMusic()
  pad(0, LEVEL.club, -0.6, 8, 0.2, 3.4).use('dance to the beat', () => {
    const p = here()
    if (!onDance(p) || plot.time < danceWait) return
    danceWait = plot.time + 0.5
    const beat = (plot.time * 2) % 1
    const hit = beat < 0.22 || beat > 0.82
    if (!hit) { danceCombo = 1; plot.say('Off the beat. Combo lost.', 2); if (musicOn) sound('tick', p, 0.3); return }
    danceCombo = Math.min(8, danceCombo + 1)
    const n = Math.min(16, 2 * danceCombo)
    award(n, `dancing, x${danceCombo}`, p)
    plot.say(danceCombo > 4 ? `On fire: x${danceCombo}. ${n} coins.` : `On beat. x${danceCombo}, ${n} coins.`, 2)
    if (musicOn) sound(danceCombo > 4 ? 'level-up' : 'hit', [0, LEVEL.club + 1.2, 0], 0.45)
  }, { reach: 1.2 })

  // ---------------------------------------------------------------- Roof volleyball and swim tricks (free; coins from the till)
  const scoreSides = [180, 0].map((turn, i) => label([-2.5, LEVEL.deck + 1.55, -0.5 + 0.06 * i], { size: 0.14, color: GOLD, turn }))
  const volleyLabel = text => scoreSides.forEach(side => side(text))
  const showVolley = () => volleyLabel(`Volley ${volley.a} – ${volley.b}   x${volley.combo}`)
  showVolley()
  const volleyReset = () => { Object.assign(volley, { x: -4.8, y: LEVEL.pool + 1.15, z: -0.5, vx: 0, vz: 0, air: false }) }
  volleyReset()
  pad(-2.5, LEVEL.pool + 0.9, -0.5, 9.6, 1.2, 4.6).use('hit the volleyball', () => {
    const p = here()
    if (!p || !(inPool(p) || (p[1] > LEVEL.deck - 0.2 && p[1] < LEVEL.deck + 1.6 && p[0] > -7.6 && p[0] < 2.6 && p[2] > -3.1 && p[2] < 2))) return
    const dx = volley.x - p[0], dz = volley.z - p[2]
    if (Math.hypot(dx, dz, volley.y - (p[1] + 0.8)) > 2.2) return plot.say('Get closer to the ball.', 2)
    const left = p[0] < -2.5
    volley.hit = left ? 'a' : 'b'
    volley.vx = (left ? 4.6 : -4.6) + dx * -0.4
    volley.vz = (volley.z > p[2] ? 1.4 : -1.4)
    volley.y = Math.max(volley.y, p[1] + 1.1)
    volley.air = true
    volley.last = plot.time
    plot.send({ k: 'volley', x: volley.x, z: volley.z, vx: volley.vx, vz: volley.vz })
    sound('hit', [volley.x, volley.y, volley.z], 0.5)
  }, { reach: 2.4 })
  const trick = (why, at) => {
    if (plot.time < swimUntil) return
    swimCombo = swimUntil && plot.time < swimUntil + 8 ? Math.min(6, swimCombo + 1) : 1
    swimUntil = plot.time + 2.5
    const n = Math.min(16, 3 * swimCombo)
    award(n, why, at)
    plot.say(`${why}. Combo x${swimCombo}: ${n} coins.`, 3)
  }

  // One HUD for pool, slots, and darts. back: null — fill opaque for pool/slots, draw only glass for darts.
  const makeHud = () => (typeof plot.hud === 'function'
    ? plot.hud({ pixels: plot.me && plot.me.tall ? [720, 1280] : [1280, 720], back: null })
    : null)
  let hud = makeHud()
  let hudTall = !!(plot.me && plot.me.tall)
  let GAME = ''
  let slotBrand = 'bandit'
  const poolDrag = { from: null, to: null, down: false, x: 0, y: 0, on: false }
  const dartPtr = { x: 0, y: 80 }
  const slotUi = { turbo: false }
  let hudSince = -9, hudUp = false
  const setView = how => { if (typeof plot.view === 'function') plot.view(how) }
  const holdMe = on => { if (typeof plot.hold === 'function') plot.hold(!!on) }
  const shutHud = () => { if (hud && hud.on && typeof hud.close === 'function') hud.close() }

  // The Wet Bandit on the club screen. Three rows, payline on the middle. plot.pay caps a prize at 100.
  const SLOT_SPIN = 1.05, SLOT_STEP = 0.16, SLOT_COOL = 0.12, SLOT_HOLD = 1.45
  const SLOT_SEAT = [-1.4, LEVEL.club + 0.12, -5.9]
  const SLOT_SYMS = [
    { file: 'files/reel-cherry.glb', three: 15, name: 'CHERRIES' },
    { file: 'files/reel-lemon.glb', three: 10, name: 'LEMONS' },
    { file: 'files/reel-gem.glb', three: 50, name: 'GEMS' },
    { file: 'files/reel-bell.glb', three: 25, name: 'BELLS' },
    { file: 'files/reel-seven.glb', three: 100, name: '7S' },
  ]
  const slot = { i: -1, from: -9, until: 0, idx: [4, 2, 3], stopped: [true, true, true], pay: 0, won: 0, line: '', hold: false, tease: false, bang: -9, triple: false, told: false, note: null, prize: '' }
  const slotReelX = k => -1.4 + (k - 1) * 1.16
  const SLOT_Y = LEVEL.club + 2.1, SLOT_Z = -11.08, SLOT_FIT = 0.7, SLOT_SLIDE = 0.68
  const slotTiles = [0, 1, 2].map(k => SLOT_SYMS.map(s => model(s.file, [slotReelX(k), SLOT_Y, SLOT_Z], { fit: SLOT_FIT, glow: 2 })))
  const slotShown = label([-1.4, LEVEL.club + 1.18, -10.92], { size: 0.13, color: '#ff3040', glow: 3.2 })
  let slotSheet = null, slotPayArt = null
  if (typeof plot.picture === 'function') {
    plot.picture('files/wet-bandit.png', img => { slotSheet = img })
    plot.picture('files/slot-pay.png', img => { slotPayArt = img })
  }
  const SLOT_SHEET = { sign: [0, 0, 512, 128], seven: [0, 128, 128, 128], gem: [128, 128, 128, 128], bell: [256, 128, 128, 128], cherry: [384, 128, 128, 128], lemon: [0, 256, 128, 128] }
  const SLOT_PAY3 = [15, 10, 50, 25, 100]
  const sofaPad = pad(-1.4, LEVEL.club, -6.6, 3.8, 1.6, 2.6)
  const sitSlots = () => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    tellPlay('SLOTS')
    GAME = 'slots'
    slotBrand = 'bandit'
    hud.open()
    holdMe(true)
    setView({ at: spot([-1.4, LEVEL.club + 1.62, -5.35]), look: spot([-1.4, LEVEL.club + 1.38, -11.05]), fov: 40, lock: true })
    slotShown('')
    bindSlot()
    slot.bang = -9
    slot.triple = false
    slot.told = false
    slot.note = null
    slot.line = '1 COIN A GO  ·  SPIN or E  ·  TOP PRIZE 100'
  }
  const slotSpinT = () => slotUi.turbo ? 0.45 : SLOT_SPIN
  const slotStepT = () => slotUi.turbo ? 0.08 : SLOT_STEP
  const slotHoldT = () => slotUi.turbo ? 0.35 : SLOT_HOLD
  const slotWait = hold => slotSpinT() + slotStepT() * 2 + SLOT_COOL + (hold ? slotHoldT() : 0)
  const SLOT_ROLL = [['jackpot', 0.1], ['three-gems', 0.15], ['three-bells', 0.2], ['three-cherries', 0.4], ['three-lemons', 0.5], ['pair', 11], ['nothing', 87.65]]
  const SLOT_COINS = { jackpot: 100, 'three-gems': 50, 'three-bells': 25, 'three-cherries': 15, 'three-lemons': 10, pair: 5, nothing: 0 }
  const SLOT_FORCE = ['nothing', 'pair', 'three-cherries']
  let slotForceI = 0
  const rollSlot = () => {
    if (slotForceI < SLOT_FORCE.length) return SLOT_FORCE[slotForceI++]
    let u = Math.random() * 100
    for (const [id, p] of SLOT_ROLL) { u -= p; if (u <= 0) return id }
    return 'nothing'
  }
  const showSlot = (prize, coins) => {
    if (prize === 'jackpot') return { idx: [4, 4, 4], pay: coins, line: 'THREE 7S' }
    if (prize === 'three-gems') return { idx: [2, 2, 2], pay: coins, line: 'THREE GEMS' }
    if (prize === 'three-bells') return { idx: [3, 3, 3], pay: coins, line: 'THREE BELLS' }
    if (prize === 'three-cherries') return { idx: [0, 0, 0], pay: coins, line: 'THREE CHERRIES' }
    if (prize === 'three-lemons') return { idx: [1, 1, 1], pay: coins, line: 'THREE LEMONS' }
    if (prize === 'pair') {
      const a = Math.floor(Math.random() * 5), b = (a + 1 + Math.floor(Math.random() * 4)) % 5
      const k = Math.random() < 0.65 ? 2 : Math.floor(Math.random() * 2)
      const idx = [a, a, a]; idx[k] = b
      return { idx, pay: coins, line: 'ANY PAIR' }
    }
    let idx
    do { idx = [0, 1, 2].map(() => Math.floor(Math.random() * 5)) } while (idx[0] === idx[1] || idx[1] === idx[2] || idx[0] === idx[2])
    return { idx, pay: 0, line: 'NOTHING' }
  }
  const landSlot = () => {
    if (slot.told || slot.i < 0) return
    slot.told = true
    slot.bang = plot.time
    const at = [-1.4, LEVEL.club + 1.1, -9.4]
    const pair = !slot.triple && (slot.idx[0] === slot.idx[1] || slot.idx[1] === slot.idx[2] || slot.idx[0] === slot.idx[2] || slot.prize === 'pair' || slot.pay)
    if (slot.triple) {
      const n = slot.won || SLOT_PAY3[slot.idx[0]] || 0
      burst(at)
      sound('gong', at, 0.8)
      if (n >= 50) { salute(); plot.send({ k: 'salute' }) }
      if (slot.idx[0] === 4) sound('level-up', at, 0.9)
      const kind = slot.idx[0] === 4 ? 'jackpot' : 'win'
      slot.line = n ? `${kind === 'jackpot' ? 'JACKPOT' : 'YOU WIN'}  +${n}` : 'YOU WIN'
      slot.note = { kind, text: slot.line, t: plot.time }
    } else if (pair) {
      const n = slot.won || 5
      burst(at)
      sound('coins', at, 0.65)
      slot.line = n ? `YOU WIN  +${n}` : 'YOU WIN'
      slot.note = { kind: 'pair', text: slot.line, t: plot.time }
    } else {
      sound('tick', at, 0.55)
      slot.line = 'YOU LOSE'
      slot.note = { kind: 'lose', text: 'YOU LOSE', t: plot.time }
    }
    slotShown(slot.line)
    bindSlot()
  }
  const doSpin = (prize, coins) => {
    if (slot.i >= 0 && plot.time - slot.from < slotWait(slot.hold)) return
    const row = showSlot(prize, coins)
    const hold = row.idx[0] === row.idx[1]
    const triple = row.idx[0] === row.idx[1] && row.idx[1] === row.idx[2]
    const wait = slotWait(hold)
    Object.assign(slot, { i: 0, from: plot.time, until: plot.time + wait, idx: row.idx, stopped: [false, false, false], pay: row.pay, won: coins || 0, line: 'SPINNING', hold, tease: false, bang: -9, triple, told: false, note: null, prize })
    slotShown('')
    sound('lever', [-1.4, LEVEL.club + 1.5, -10.4], 0.55)
    sound('reel', [-1.4, LEVEL.club + 1.2, -11], 0.4)
    bindSlot()
  }
  const spinSlot = () => {
    if (slot.i >= 0 && plot.time - slot.from < slotWait(slot.hold)) return
    if (GAME !== 'slots') return
    if (DEV) {
      const prize = rollSlot()
      return doSpin(prize, SLOT_COINS[prize] || 0)
    }
    if (typeof plot.draw !== 'function') {
      slot.line = 'RELOAD THE PAGE TO SPIN'
      slot.note = { kind: 'lose', text: slot.line, t: plot.time }
      return plot.say(slot.line, 4)
    }
    slot.line = 'THE HOUSE IS ROLLING'
    plot.draw('slots', r => {
      if (r.ok) {
        if (hud && !hud.on) hud.open()
        return doSpin(r.prize, r.coins)
      }
      const why = r.why === 'short' ? 'NEED 1 COIN'
        : r.why === 'no' ? 'NO BET'
        : r.why === 'till' ? 'TILL NEEDS 100'
        : r.why === 'enough' ? 'HOUR CAP. LATER.'
        : r.why === 'yours' ? 'OWN TILL — PREVIEW SHOULD ROLL'
        : 'NO SPIN'
      slot.line = why
      slot.note = { kind: 'lose', text: why, t: plot.time }
      plot.say(why, 4)
    }, { show: 0 })
  }
  const bindSlot = () => {
    sofaPad.use(GAME === 'slots' ? 'spin' : 'play The Wet Bandit', GAME === 'slots' ? spinSlot : sitSlots, { reach: GAME === 'slots' ? 2.8 : 2.1 })
  }
  bindSlot()
  slotShown('')

  // Reception: 10 sit-down cabinets. Choose bet, then E pays $PARTY, then HUD. Engine odds sit in front of the HUD, not on top of it.
  const SLOT_BETS = [10, 20, 50, 100, 200, 300, 400, 500]
  const SLOT_SKUS = {
    miami: ['miami-10', 'miami-20', 'miami-50', 'miami-100', 'miami-200', 'miami-300', 'miami-400', 'miami-500'],
    nile: ['nile-10', 'nile-20', 'nile-50', 'nile-100', 'nile-200', 'nile-300', 'nile-400', 'nile-500'],
  }
  const prizeToSpin = prize => {
    const id = String(prize || '')
    if (id === 'valet-jet' || id === 'white-suit' || id.endsWith('-p100')) return 'jackpot'
    if (id === 'shades' || id === 'gold-cheer' || id.endsWith('-p50')) return 'three-gems'
    if (id.endsWith('-p10')) return 'three-cherries'
    return 'nothing'
  }
  const paySlotPrize = (prize, at) => {
    const id = String(prize || '')
    if (id.endsWith('-p100')) plot.pay(100, 'slot win')
    else if (id.endsWith('-p50')) plot.pay(50, 'slot win')
    else if (id.endsWith('-p10')) plot.pay(10, 'slot win')
    if (id === 'valet-jet' || id === 'white-suit' || id === 'shades' || id === 'gold-cheer') {
      plot.say('Jackpot keep is yours. Wear it from your bag.', 5)
      if (typeof plot.burst === 'function') plot.burst('confetti', { at: spot(at), count: 40 })
    }
    if (id && !id.endsWith('-miss')) sound('gong', at, 0.7)
    else sound('tick', at, 0.45)
  }
  const openPaidSlot = (kind, prize, at) => {
    if (!hud) return
    GAME = 'slots'
    slotBrand = kind
    tellPlay('SLOTS')
    hud.open()
    holdMe(true)
    setView({ at: spot([at[0], at[1] + 0.55, at[2] + (at[0] < 0 ? 1.4 : -1.4)]), look: spot([at[0], at[1] + 0.35, at[2]]), fov: 42, lock: true })
    doSpin(prizeToSpin(prize), String(prize || '').endsWith('-p100') ? 100 : String(prize || '').endsWith('-p50') ? 50 : String(prize || '').endsWith('-p10') ? 10 : 0)
  }
  const bindBank = (stool, kind, at, bets = SLOT_BETS) => {
    const title = kind === 'miami' ? 'Miami Passion' : 'Nile House'
    const pick = () => {
      if (typeof plot.choose !== 'function') return plot.say('Reload to play.', 3)
      plot.choose(bets.map(n => `${title}  ${n} $PARTY`), i => {
        if (i < 0) return
        const sku = SLOT_SKUS[kind][SLOT_BETS.indexOf(bets[i])]
        stool.sells(sku, prize => {
          paySlotPrize(prize, at)
          openPaidSlot(kind, prize, at)
          bindBank(stool, kind, at, bets)
        }, { reach: 1.7 })
        plot.say('E again to pay. One wallet confirm, then the reels.', 5)
      })
    }
    stool.use(`play ${title}`, pick, { reach: 1.6 })
  }
  for (let i = 0; i < 5; i++) {
    const z = -0.4 - i * 1.45
    const miami = pad(-5.85, 0, z, 0.7, 1.2, 0.7)
    bindBank(miami, 'miami', [-7.15, 1, z])
    const nile = pad(5.85, 0, z, 0.7, 1.2, 0.7)
    bindBank(nile, 'nile', [7.15, 1, z])
  }
  // All ten cabinets and their stools are one model (tools/models/machines.mjs), with one unseen block behind each row.
  model('files/slots-lobby.glb')
  for (const s of [-1, 1]) box(s < 0 ? -7.5 : 6.75, 0, -6.65, s < 0 ? -6.75 : 7.5, 1.4, 0.05, { solid: true, opacity: 0 })
  words('MIAMI PASSION', [-7.1, 2.15, -3.2], { size: 0.12, color: PINK, glow: 2.4, turn: 90 })
  words('NILE HOUSE', [7.1, 2.15, -3.2], { size: 0.12, color: GOLD, glow: 2.4, turn: -90 })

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

  // ---------------------------------------------------------------- Roulette and 21, each on a full screen of its own. Free play.
  // They use practice chips, which last for this visit: they are not coins, cannot be bought and win nothing, and both screens say so.
  const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
  const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
  const R = { x: -5.2, z: -4.2, y: LEVEL.tables + 0.82, hw: 0.58, hl: 1.25 }
  const rouTable = made.model('files/roulette-table.glb', { at: spot([R.x, LEVEL.tables, R.z]), turn: [0, quarter, 0] })
  const rouWheel = made.model('files/roulette-wheel.glb', { at: spot([R.x, R.y, R.z + 0.78]), turn: [0, quarter, 0] })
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
    if (topUp()) rg.line = 'Fresh chips, on the house.'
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
    // The wheel on the table shows the same number.
    const a = WHEEL.indexOf(n) * TAU / WHEEL.length
    rouBall.set({ visible: true, at: spot([R.x + Math.sin(a) * 0.2, R.y + 0.1, R.z + 0.78 + Math.cos(a) * 0.2]) })
    rouShow()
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
    if (!hud) return plot.say('Reload the page to play.', 4)
    taps = []; pointer = null
    topUp()
    GAME = game
    hud.open()
    holdMe(true)
    tellPlay(game === 'cards' ? '21' : 'ROULETTE')
  }
  /** The screen was closed. What is still down comes back, and a spin or a hand that was running is finished. */
  const leaveTable = game => {
    if (game === 'roulette') { if (rg.mode === 'spin') settleRoulette(); clearBets(); freshBets() }
    if (game === 'cards') { if (cards.mode === 'bet') purse.chips += cards.bet; else if (cards.mode !== 'shown') endHand(true); Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' }) }
  }
  for (const thing of [rouTable, rouStand]) if (OPEN.roulette) thing.use('play roulette', () => openTable('roulette'), { reach: thing === rouTable ? 2 : 1.6 })
  if (!OPEN.roulette) soon(rouStand)

  // 21 against the house: it stands on 17, and two cards that make 21 pay 3 to 2.
  const CARD_AT = [3.5, LEVEL.tables + 1, -7.2], RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUIT = ['\u2660\uFE0E', '\u2665\uFE0E', '\u2666\uFE0E', '\u2663\uFE0E']
  const cards = { mode: 'bet', bet: 0, before: 25, you: [], house: [], deck: [], next: 0, line: '', result: '', wins: 0 }
  const sum = hand => {
    let n = hand.reduce((a, k) => a + Math.min(10, k.r), 0)
    const soft = hand.some(k => k.r === 1) && n <= 11
    if (soft) n += 10
    return { n, soft }
  }
  const natural = hand => hand.length === 2 && sum(hand).n === 21
  const takeCard = (to, wait = 0) => {
    if (cards.deck.length < 1) {
      cards.deck = Array.from({ length: 52 }, (_, i) => ({ r: i % 13 + 1, s: Math.floor(i / 13) }))
      for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards.deck[i], cards.deck[j]] = [cards.deck[j], cards.deck[i]] }
    }
    to.push({ ...cards.deck.pop(), t: plot.time + wait })
    if (wait) plot.after(wait, () => sound('step', CARD_AT, 0.35)); else sound('step', CARD_AT, 0.35)
  }
  const cardBet = v => {
    if (cards.mode === 'shown') Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' })
    if (cards.mode !== 'bet') return
    topUp()
    const n = Math.min(v, purse.chips)
    purse.chips -= n
    cards.bet += n
    sound('chips', CARD_AT, 0.4)
  }
  const dealCards = () => {
    if (cards.mode === 'shown') { cardBet(cards.before) }
    if (cards.mode !== 'bet') return
    if (!cards.bet) cardBet(purse.pick)
    cards.before = cards.bet
    Object.assign(cards, { mode: 'deal', deck: [], you: [], house: [], line: '', next: plot.time + 1.25 })
    takeCard(cards.you); takeCard(cards.house, 0.28); takeCard(cards.you, 0.56); takeCard(cards.house, 0.84)
  }
  const hitCards = () => {
    if (cards.mode !== 'you') return
    takeCard(cards.you)
    if (sum(cards.you).n >= 21) Object.assign(cards, { mode: 'house', next: plot.time + 0.7 })
  }
  const standCards = () => { if (cards.mode === 'you') Object.assign(cards, { mode: 'house', next: plot.time + 0.5 }) }
  const canDouble = () => cards.mode === 'you' && cards.you.length === 2 && purse.chips >= cards.bet
  const doubleCards = () => {
    if (!canDouble()) return
    purse.chips -= cards.bet
    cards.bet *= 2
    takeCard(cards.you)
    Object.assign(cards, { mode: 'house', next: plot.time + 0.8 })
  }
  const endHand = (quiet = false) => {
    if (quiet) while (sum(cards.you).n <= 21 && !natural(cards.you) && sum(cards.house).n < 17) cards.house.push({ ...cards.deck.pop(), t: 0 })
    const you = sum(cards.you).n, house = sum(cards.house).n, a = natural(cards.you), b = natural(cards.house)
    const won = you <= 21 && !b && (a || house > 21 || you > house), even = !won && you <= 21 && (a === b) && you === house
    const back = won ? cards.bet + (a ? Math.floor(cards.bet * 1.5) : cards.bet) : even ? cards.bet : 0
    purse.chips += back
    cards.wins = won ? cards.wins + 1 : even ? cards.wins : 0
    cards.result = won ? 'win' : even ? 'even' : 'lose'
    cards.line = you > 21 ? `${you}. Over 21, the house takes it.` : won ? (a ? `BLACKJACK! You win ${back - cards.bet}.` : house > 21 ? `House goes over. You win ${back - cards.bet}.` : `${you} beats ${house}. You win ${back - cards.bet}.`) : even ? 'Level. Your chips come back.' : b ? 'House has blackjack.' : `House has ${house}. Not this time.`
    cards.mode = 'shown'
    if (!quiet) sound(won ? 'level-up' : 'tick', CARD_AT, 0.45)
  }
  const stepCards = () => {
    if (plot.time < cards.next) return
    if (cards.mode === 'deal') {
      if (natural(cards.you) || natural(cards.house)) Object.assign(cards, { mode: 'house', next: plot.time + 0.5 })
      else cards.mode = 'you'
    } else if (cards.mode === 'house') {
      if (sum(cards.you).n > 21 || natural(cards.you) || sum(cards.house).n >= 17) return endHand()
      takeCard(cards.house)
      cards.next = plot.time + 0.75
    }
  }
  const drawCard = (c, k, x, y, w, h, hidden, from) => {
    const u = ease((plot.time - k.t) / 0.28)
    if (plot.time < k.t) return
    const px = from[0] + (x - from[0]) * u, py = from[1] + (y - from[1]) * u, b = { x: px, y: py, w, h }
    round(c, { x: px + 3, y: py + 5, w, h }, w * 0.09); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill()
    round(c, b, w * 0.09); c.fillStyle = hidden ? '#7a1424' : '#fbf8f0'; c.fill()
    if (hidden) {
      round(c, { x: px + w * 0.08, y: py + w * 0.08, w: w * 0.84, h: h - w * 0.16 }, w * 0.06); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke()
      return write(c, 'HOP', px + w / 2, py + h / 2, w * 0.3, GOLD)
    }
    const col = k.s === 1 || k.s === 2 ? '#c8202f' : '#15151c'
    write(c, RANK[k.r], px + w * 0.2, py + w * 0.2, w * 0.28, col)
    write(c, SUIT[k.s], px + w * 0.2, py + w * 0.45, w * 0.24, col)
    write(c, SUIT[k.s], px + w * 0.58, py + h * 0.64, w * 0.58, col)
  }
  const drawCards = (c, W, H) => {
    stepCards()
    const tall = H > W, k = tall ? W / 720 : Math.min(W / 1280, H / 720), cw = (tall ? 132 : 112) * k, ch = cw * 1.42, mid = W / 2
    tableTop(c, W, H, '21', tall)
    const hy = tall ? H * 0.13 : H * 0.125, yy = tall ? H * 0.46 : H * 0.5, open = cards.mode === 'house' || cards.mode === 'shown', from = [W - cw - 40, 80]
    const row = (hand, y, hide) => {
      const gap = Math.min(cw * 1.08, (W - 80 - cw) / Math.max(1, hand.length - 1)), x0 = mid - (cw + gap * (hand.length - 1)) / 2
      hand.forEach((q, i) => drawCard(c, q, x0 + i * gap, y, cw, ch, hide && i === 1, from))
    }
    const landed = hand => hand.filter(q => plot.time >= q.t + 0.2)
    const count = hand => { const v = landed(hand); if (!v.length) return ''; const s = sum(v); return `${s.soft && s.n < 21 ? 'soft ' : ''}${s.n}` }
    if (!cards.you.length) {
      write(c, 'Closest to 21 beats the house.', mid, hy + ch * 0.42, 34 * k, GOLD)
      write(c, 'Blackjack pays 3 to 2. The house stands on 17.', mid, hy + ch * 0.78, 21 * k, '#bfe6d0')
    } else {
      row(cards.house, hy, !open)
      row(cards.you, yy, false)
      write(c, `HOUSE  ${open ? count(cards.house) : count(cards.house.slice(0, 1))}`, mid, hy + ch + 24 * k, 23 * k, '#bfe6d0')
      write(c, `YOU  ${count(cards.you)}`, mid, yy + ch + 24 * k, 26 * k, WHITE)
    }
    const ly = tall ? H * 0.395 : H * 0.447
    if (cards.mode === 'shown') write(c, cards.line + (cards.wins > 1 && cards.result === 'win' ? `  ${cards.wins} in a row.` : ''), mid, ly, 31 * k, cards.result === 'win' ? GOLD : cards.result === 'even' ? WHITE : '#ff9a94', 'center', W - 60)
    else if (cards.mode === 'you') write(c, 'Your move', mid, ly, 24 * k, WHITE)
    if (cards.bet) {
      const bx = tall ? W * 0.12 : W * 0.13, by = yy + ch * 0.45
      drawChip(c, bx, by, 38 * k, cards.bet)
      write(c, 'YOUR BET', bx, by + 60 * k, 17 * k, '#bfe6d0')
    }
    const bh = 64 * k, by = H - bh - 26, keys = n => { const gap = 14, w = Math.min(230 * k, (W - 60 - gap * (n - 1)) / n), x = mid - (w * n + gap * (n - 1)) / 2; return i => ({ x: x + i * (w + gap), y: by, w, h: bh }) }
    if (cards.mode === 'bet' || cards.mode === 'shown') {
      const r = (tall ? 40 : 32) * k, cy = by - r - 22 * k
      if (cards.mode === 'bet') chipRow(c, mid - r * 4.2, cy, r, r * 2.8)
      const at = keys(2)
      if (cards.mode === 'bet') {
        plate(c, at(0), 'TAKE BACK', '#1a2a24', () => { purse.chips += cards.bet; cards.bet = 0 }, { on: cards.bet > 0, size: 0.32 })
        plate(c, at(1), 'DEAL', '#a3172a', dealCards, { main: true })
      } else {
        plate(c, at(0), 'CHANGE BET', '#1a2a24', () => Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' }), { size: 0.32 })
        plate(c, at(1), 'DEAL AGAIN', '#a3172a', dealCards, { main: true, size: 0.34 })
      }
    } else {
      const at = keys(3), on = cards.mode === 'you'
      plate(c, at(0), 'HIT', '#128a4a', hitCards, { on, main: true })
      plate(c, at(1), 'STAND', '#a3172a', standCards, { on })
      plate(c, at(2), 'DOUBLE', '#6b35b8', doubleCards, { on: canDouble() })
    }
  }
  words('TABLES', [0, LEVEL.tables + 2.4, 1.4], { size: 0.22, color: GOLD, glow: 2.4 })
  words('FREE PLAY table.  $PARTY colour bets at the posts', [R.x, LEVEL.tables + 2.35, R.z], { size: 0.1, color: PINK, glow: 2, turn: 90 })
  model('files/card-tables.glb', [0, LEVEL.tables, 0])
  for (const z of [-3.8, -7.2]) box(2.45, LEVEL.tables, z - 0.6, 4.55, LEVEL.tables + 0.95, z + 0.6, { solid: true, opacity: 0 })
  words('21 LUCKY DRAW', [3.5, LEVEL.tables + 1.55, -5.5], { size: 0.13, color: GOLD, glow: 2.2 })
  const bind21 = (thing, sku) => thing.sells(sku, prize => {
    const id = String(prize || '')
    const coins = id.endsWith('-bj') ? 100 : id.endsWith('-win') ? 50 : id.endsWith('-push') ? 10 : 0
    if (coins) plot.pay(coins, '21 lucky draw')
    plot.say(id.endsWith('-bj') ? 'Blackjack. 100 coins from the till.' : id.endsWith('-win') ? 'You hold. 50 coins.' : id.endsWith('-push') ? 'Push. 10 coins.' : 'Bust.', 4)
    sound(coins ? 'gong' : 'tick', [3.5, LEVEL.tables + 1, -5.5], 0.55)
  }, { reach: 1.5 })
  bind21(post(2.4, LEVEL.tables, -2.6, GOLD), 'lucky-21-50')
  bind21(post(4.6, LEVEL.tables, -2.6, PINK), 'lucky-21-200')
  pad(3.5, LEVEL.tables, -7.2, 1.8, 1.2, 1.4).use('play 21, free', () => openTable('cards'), { reach: 1.6 })
  const bindRouPay = (x, z, sku, color) => {
    post(x, LEVEL.tables, z, color).sells(sku, prize => {
      if (String(prize || '').endsWith('-win')) { plot.pay(100, 'roulette'); plot.say('Hit. 100 coins from the till.', 4); sound('gong', [x, LEVEL.tables + 1, z], 0.7) }
      else { plot.say('Not this colour.', 3); sound('tick', [x, LEVEL.tables + 1, z], 0.4) }
    }, { reach: 1.45 })
  }
  bindRouPay(-7.5, -6.6, 'rou-red-50', '#ff2d2d')
  bindRouPay(-7.5, -7.2, 'rou-black-50', '#222')
  bindRouPay(-7.5, -7.8, 'rou-green-50', '#0b8a3a')
  bindRouPay(-8.2, -6.6, 'rou-red-200', '#ff2d2d')
  bindRouPay(-8.2, -7.2, 'rou-black-200', '#222')
  bindRouPay(-8.2, -7.8, 'rou-green-200', '#0b8a3a')
  words('HIGH LIMIT', [0, LEVEL.vip + 2.35, 1.4], { size: 0.2, color: PINK, glow: 2.4 })
  const HIGH_BETS = [200, 300, 400, 500]
  for (let i = 0; i < 4; i++) {
    const z = -1.2 - i * 1.7
    const vipPad = pad(-5.2, LEVEL.vip, z, 0.7, 1.2, 0.7)
    bindBank(vipPad, i < 2 ? 'miami' : 'nile', [-6.4, LEVEL.vip + 1, z], HIGH_BETS)
  }
  model('files/slots-vip.glb', [0, LEVEL.vip, 0])
  box(-6.75, LEVEL.vip, -6.75, -6, LEVEL.vip + 1.4, -0.75, { solid: true, opacity: 0 })
  words('GYM + SAUNA', [0, LEVEL.spa + 2.35, 1.4], { size: 0.2, color: TEAL, glow: 2.4 })
  plot.model('props:outdoor-shower', { at: spot([-5.2, LEVEL.spa, -2.4]), turn: [0, 90 + quarter, 0], fit: 1.8, solid: true })
  plot.model('props:sun-lounger', { at: spot([-5.2, LEVEL.spa, -5.2]), turn: [0, 90 + quarter, 0], fit: 1.8, solid: true })
  made.cylinder({ at: spot([4.8, LEVEL.spa, -3.2]), size: [1.1, 0.42, 1.1], color: '#b06a8c', rough: 0.9, solid: true })
  plot.model('props:park-bench', { at: spot([4.8, LEVEL.spa, -5.4]), turn: [0, -90 + quarter, 0], fit: 1.6, solid: true })
  box(-2.4, LEVEL.spa, -8.4, 2.4, LEVEL.spa + 2.4, -6.6, { color: '#cfe8e6', opacity: 0.35, glow: 1.1, solid: true })
  words('SAUNA', [0, LEVEL.spa + 1.55, -7.4], { size: 0.16, color: GOLD, glow: 2 })
  const dartMap = (W, H) => {
    const cx = W * 0.5, cy = H * 0.5, sc = Math.min(W, H) * 0.38 / 600
    return { cx, cy, sc, toPx: (x, y) => [cx + x * sc, cy - y * sc], toBoard: (px, py) => [(px - cx) / sc, (cy - py) / sc] }
  }
  const poolMap = (W, H) => {
    const top = Math.max(64, H * 0.12), bot = Math.max(36, H * 0.08), side = Math.max(88, W * 0.08)
    const boxW = W - side * 2, boxH = H - top - bot
    const feltW = T.hl * 2, feltH = T.hw * 2
    const scale = Math.min(boxW / feltW, boxH / feltH)
    const cx = W / 2, cy = top + boxH / 2
    return {
      scale, cx, cy, fw: feltW * scale, fh: feltH * scale,
      rail: Math.max(18, scale * 0.12), br: T.r * scale, top, W, H,
      toPx: (x, z) => [cx + z * scale, cy - x * scale],
      toXZ: (px, py) => [(cy - py) / scale, (px - cx) / scale],
    }
  }
  const aimHit = ang => {
    const c = pg.balls[0], dx = Math.sin(ang), dz = Math.cos(ang)
    let reach = T.hl * 2.4, aimI = 0
    pg.balls.forEach((b, i) => {
      if (!i || b.in) return
      const ox = b.x - c.x, oz = b.z - c.z, proj = ox * dx + oz * dz
      if (proj < 0.08) return
      const perp = Math.hypot(ox - dx * proj, oz - dz * proj)
      if (perp < T.r * 2 && proj < reach) { reach = Math.max(0.16, proj - T.r * 2); aimI = i }
    })
    return { dx, dz, reach, aimI, gx: c.x + dx * (reach + T.r), gz: c.z + dz * (reach + T.r) }
  }
  const poolCueAim = (px, py) => {
    if (!hud) return null
    const cue = pg.balls[0]
    if (!cue || cue.in) return null
    const p = poolMap(hud.width, hud.height).toXZ(px, py)
    const dx = cue.x - p[0], dz = cue.z - p[1], len = Math.hypot(dx, dz)
    if (len < 0.001) return { angle: pg.angle, power: 0, len: 0 }
    return { angle: Math.atan2(dx, dz), power: Math.min(1, len / 0.62), len }
  }
  const slotLay = (W, H) => {
    const tall = H > W, pad = Math.max(12, Math.min(W, H) * 0.02)
    const btnH = Math.max(42, H * 0.06)
    const turboH = Math.max(34, H * 0.048)
    const signH = tall ? H * 0.13 : H * 0.22
    const payW = tall ? 0 : Math.min(W * 0.3, 360)
    const leftW = W - pad * 2 - (payW ? payW + pad : 0)
    const leftX = pad
    const spinW = Math.min(leftW * 0.62, 320), turboW = Math.min(leftW * 0.34, 170)
    const btnY = H - pad - btnH - 10 - turboH
    const screenH = Math.max(32, H * 0.05)
    const reelY = pad + signH + 10
    const payH = tall ? Math.min(H * 0.2, 210) : btnY - pad - 8
    const reelH = (tall ? btnY - payH - screenH : btnY - screenH) - reelY - 18
    const reelGap = 8
    const reelW = (leftW - 20 - reelGap * 2) / 3
    return {
      pad, W, H, tall, signH,
      sign: { x: leftX, y: pad, w: leftW, h: signH },
      reels: [0, 1, 2].map(k => ({ x: leftX + 10 + k * (reelW + reelGap), y: reelY, w: reelW, h: reelH })),
      screen: { x: leftX + 10, y: reelY + reelH + 8, w: leftW - 20, h: screenH },
      pay: { x: tall ? pad : leftX + leftW + pad, y: tall ? btnY - payH - 8 : pad, w: tall ? W - pad * 2 : payW, h: tall ? payH : payH },
      spin: { x: leftX + (leftW - spinW) / 2, y: btnY, w: spinW, h: btnH },
      turbo: { x: leftX + (leftW - turboW) / 2, y: btnY + btnH + 8, w: turboW, h: turboH },
    }
  }
  const inBox = (b, x, y) => b && x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h
  const blitSheet = (c, key, x, y, w, h) => {
    const src = SLOT_SHEET[key]
    if (!slotSheet || !src) return false
    c.drawImage(slotSheet, src[0], src[1], src[2], src[3], x, y, w, h)
    return true
  }
  const drawSym = (c, kind, x, y, s) => {
    if (blitSheet(c, kind, x - s, y - s, s * 2, s * 2)) return
    c.save()
    c.translate(x, y)
    if (kind === 'cherry') {
      c.fillStyle = '#e03040'
      c.beginPath(); c.arc(-s * 0.18, s * 0.12, s * 0.28, 0, TAU); c.fill()
      c.beginPath(); c.arc(s * 0.18, s * 0.12, s * 0.28, 0, TAU); c.fill()
      c.strokeStyle = '#2ecc55'
      c.lineWidth = Math.max(2, s * 0.06)
      c.beginPath(); c.moveTo(0, -s * 0.32); c.lineTo(-s * 0.16, s * 0.02); c.moveTo(0, -s * 0.32); c.lineTo(s * 0.16, s * 0.02); c.stroke()
    } else if (kind === 'lemon') {
      c.fillStyle = '#f2d22e'
      c.save(); c.rotate(0.2); c.scale(1.45, 0.9)
      c.beginPath(); c.arc(0, 0, s * 0.3, 0, TAU); c.fill()
      c.restore()
    } else if (kind === 'gem') {
      c.fillStyle = '#5ad0ff'
      c.beginPath(); c.moveTo(0, -s * 0.42); c.lineTo(s * 0.38, 0); c.lineTo(0, s * 0.42); c.lineTo(-s * 0.38, 0); c.closePath(); c.fill()
    } else if (kind === 'bell') {
      c.fillStyle = '#ffc24a'
      c.beginPath(); c.arc(0, -s * 0.08, s * 0.28, Math.PI, 0); c.lineTo(s * 0.36, s * 0.28); c.lineTo(-s * 0.36, s * 0.28); c.closePath(); c.fill()
      c.fillStyle = '#c9a227'
      c.fillRect(-s * 0.1, s * 0.28, s * 0.2, s * 0.12)
    } else {
      c.fillStyle = '#ff3040'
      c.font = `bold ${Math.round(s * 1.15)}px Arial, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('7', 0, 4)
    }
    c.restore()
  }
  const drawDartHud = (c, W, H) => {
    const m = dartMap(W, H)
    const [px, py] = m.toPx(dartPtr.x, dartPtr.y)
    const aim = hit(dartPtr.x, dartPtr.y)
    c.strokeStyle = 'rgba(255,255,255,0.9)'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(px - 22, py); c.lineTo(px - 7, py); c.moveTo(px + 7, py); c.lineTo(px + 22, py)
    c.moveTo(px, py - 22); c.lineTo(px, py - 7); c.moveTo(px, py + 7); c.lineTo(px, py + 22)
    c.stroke()
    c.beginPath(); c.arc(px, py, 6, 0, TAU); c.stroke()
    c.fillStyle = 'rgba(0,0,0,0.5)'
    c.fillRect(0, 0, W, 70)
    c.fillRect(0, H - 58, W, 58)
    c.fillStyle = GOLD
    c.font = `bold ${Math.max(16, Math.round(W * 0.026))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(dartHead(), W / 2, 26)
    c.fillStyle = WHITE
    c.font = `bold ${Math.max(13, Math.round(W * 0.018))}px Arial, sans-serif`
    const last = dg.last
    const line = dg.bust && last ? `BUST  ${shortHit(last)}` : last ? `HIT  ${shortHit(last)}  ${last.pts}` : (aim ? aim.name : 'AIM')
    c.fillText(line, W / 2, 52)
    const slots = [0, 1, 2].map(i => shortHit(dg.visitHits[i]))
    c.fillText(`VISIT  ${slots.join('   ')}   ·   MOVE TO AIM, CLICK TO THROW`, W / 2, H - 28)
    dg.log.forEach(([x, y], i) => {
      const [dx, dy] = m.toPx(x, y)
      c.fillStyle = i === dg.log.length - 1 ? WHITE : 'rgba(255,255,255,0.55)'
      c.beginPath(); c.arc(dx, dy, i === dg.log.length - 1 ? 7 : 5, 0, TAU); c.fill()
    })
  }
  const drawPoolBall = (c, i, x, y, r) => {
    c.fillStyle = 'rgba(0,0,0,0.35)'
    c.beginPath(); c.arc(x + r * 0.18, y + r * 0.22, r, 0, TAU); c.fill()
    c.fillStyle = COLOURS[i]
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    if (!i) {
      c.fillStyle = 'rgba(255,255,255,0.55)'
      c.beginPath(); c.arc(x - r * 0.28, y - r * 0.28, r * 0.28, 0, TAU); c.fill()
      return
    }
    const stripe = i >= 9
    if (stripe) {
      c.save()
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip()
      c.fillStyle = WHITE
      c.fillRect(x - r, y - r * 0.38, r * 2, r * 0.76)
      c.restore()
    }
    c.fillStyle = WHITE
    c.beginPath(); c.arc(x, y, r * 0.42, 0, TAU); c.fill()
    c.fillStyle = i === 8 ? '#111' : '#1a1220'
    c.font = `bold ${Math.max(8, Math.round(r * 0.78))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(String(i), x, y + 0.5)
  }
  const drawPoolHud = (c, W, H) => {
    c.fillStyle = '#0b0a10'
    c.fillRect(0, 0, W, H)
    const m = poolMap(W, H), rail = m.rail, br = Math.max(7, m.br)
    const x0 = m.cx - m.fw / 2, y0 = m.cy - m.fh / 2
    c.fillStyle = '#5a3218'
    c.beginPath()
    if (c.roundRect) c.roundRect(x0 - rail, y0 - rail, m.fw + rail * 2, m.fh + rail * 2, rail * 0.55)
    else c.rect(x0 - rail, y0 - rail, m.fw + rail * 2, m.fh + rail * 2)
    c.fill()
    c.fillStyle = '#3a1e0c'
    c.fillRect(x0 - rail * 0.28, y0 - rail * 0.28, m.fw + rail * 0.56, m.fh + rail * 0.56)
    c.fillStyle = '#1c7a45'
    c.fillRect(x0, y0, m.fw, m.fh)
    c.fillStyle = '#176b3c'
    c.fillRect(x0, y0, m.fw, 3)
    c.fillRect(x0, y0 + m.fh - 3, m.fw, 3)
    const diamond = (x, y) => {
      c.fillStyle = '#e8d9b0'
      c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y); c.lineTo(x, y + 5); c.lineTo(x - 4, y); c.closePath(); c.fill()
    }
    for (let i = 1; i <= 3; i++) {
      diamond(x0 + m.fw * i / 4, y0 - rail * 0.55)
      diamond(x0 + m.fw * i / 4, y0 + m.fh + rail * 0.55)
    }
    diamond(x0 - rail * 0.55, y0 + m.fh / 2)
    diamond(x0 + m.fw + rail * 0.55, y0 + m.fh / 2)
    const pr = Math.max(11, br * 1.55)
    POCKETS.forEach(([px, pz]) => {
      const [x, y] = m.toPx(px, pz)
      c.fillStyle = '#2a1810'
      c.beginPath(); c.arc(x, y, pr + 3, 0, TAU); c.fill()
      c.fillStyle = '#050308'
      c.beginPath(); c.arc(x, y, pr, 0, TAU); c.fill()
    })
    const cueB = pg.balls[0]
    let pwr = 0
    if (myShot() && cueB && !cueB.in) {
      const aim = poolDrag.on ? poolCueAim(poolDrag.x, poolDrag.y) : null
      if (aim) { pg.angle = aim.angle; if (poolDrag.down) pwr = aim.power }
      const hit = aimHit(pg.angle)
      const [cx, cy] = m.toPx(cueB.x, cueB.z)
      const [gx, gy] = m.toPx(hit.gx, hit.gz)
      const legal = hit.aimI && legalBall(me, hit.aimI)
      c.save()
      c.strokeStyle = pwr > 0.78 ? '#ff3b3b' : (legal || !hit.aimI ? 'rgba(255,255,255,0.92)' : '#ff5a5a')
      c.lineWidth = 2
      c.setLineDash([7, 7])
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(gx, gy); c.stroke()
      c.setLineDash([])
      c.restore()
      c.fillStyle = 'rgba(255,255,255,0.28)'
      c.beginPath(); c.arc(gx, gy, br + 2, 0, TAU); c.fill()
      c.strokeStyle = 'rgba(255,255,255,0.7)'
      c.lineWidth = 1.5
      c.stroke()
      const back = 1.15 + pwr * 1.15
      const [sx, sy] = m.toPx(cueB.x - hit.dx * back, cueB.z - hit.dz * back)
      const [tx, ty] = m.toPx(cueB.x - hit.dx * 0.12, cueB.z - hit.dz * 0.12)
      c.strokeStyle = '#c4a574'
      c.lineWidth = Math.max(5, br * 0.42)
      c.lineCap = 'round'
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke()
      c.strokeStyle = '#5c3a22'
      c.lineWidth = Math.max(3, br * 0.22)
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke()
    }
    pg.balls.forEach((b, i) => {
      if (b.in) return
      const [x, y] = m.toPx(b.x, b.z)
      drawPoolBall(c, i, x, y, br)
    })
    const trayY = 36
    let tx = 24
    ;[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].forEach(i => {
      if (!pg.balls[i]?.in) return
      drawPoolBall(c, i, tx, trayY, 11)
      tx += 26
    })
    const barX = W - 46, barY = m.top, barH = H - m.top - 48, barW = 18
    c.fillStyle = '#1a1420'
    c.fillRect(barX, barY, barW, barH)
    c.strokeStyle = '#5a4a40'
    c.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1)
    if (pwr > 0) {
      const fill = barH * pwr
      c.fillStyle = pwr > 0.78 ? '#ff2d2d' : pwr > 0.42 ? GOLD : '#7CFF6B'
      c.fillRect(barX + 2, barY + barH - fill, barW - 4, fill)
    }
    c.fillStyle = GOLD
    c.font = `bold ${Math.max(15, Math.round(W * 0.022))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(`8-BALL  ·  ${gName(pg.group)}  ·  ${pg.shots} SHOTS`, W / 2, 18)
    c.fillStyle = WHITE
    c.font = `bold ${Math.max(12, Math.round(W * 0.015))}px Arial, sans-serif`
    c.fillText(pg.rolling ? 'ROLLING' : (poolDrag.down ? 'POWER  ·  LET GO TO SHOOT' : 'MOVE TO AIM  ·  PULL BACK TO SHOOT'), W / 2, H - 18)
  }
  const drawSlotHud = (c, W, H) => {
    c.fillStyle = '#050508'
    c.fillRect(0, 0, W, H)
    c.strokeStyle = GOLD
    c.lineWidth = 6
    c.strokeRect(3, 3, W - 6, H - 6)
    c.lineWidth = 2
    c.strokeStyle = '#ff2030'
    c.strokeRect(10, 10, W - 20, H - 20)
    const L = slotLay(W, H)
    const pulse = 0.55 + 0.45 * Math.sin(plot.time * 6)
    c.fillStyle = '#08060c'
    c.fillRect(L.sign.x, L.sign.y, L.sign.w, L.sign.h)
    c.strokeStyle = GOLD
    c.lineWidth = 3
    c.strokeRect(L.sign.x + 1, L.sign.y + 1, L.sign.w - 2, L.sign.h - 2)
    const brand = slotBrand === 'miami' ? ['MIAMI', 'PASSION', PINK, TEAL]
      : slotBrand === 'nile' ? ['NILE', 'HOUSE', GOLD, '#c9a227']
      : ['THE WET', 'BANDIT', '#ff2030', '#ff2030']
    const usedBanditArt = slotBrand === 'bandit' && blitSheet(c, 'sign', L.sign.x + 8, L.sign.y + 6, L.sign.w - 16, L.sign.h - 12)
    if (!usedBanditArt) {
      c.fillStyle = `rgba(255,32,48,${0.75 + pulse * 0.25})`
      c.font = `bold ${Math.max(22, Math.round(L.sign.h * 0.42))}px Arial, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = brand[2]
      c.shadowBlur = 18
      c.fillStyle = brand[2]
      c.fillText(brand[0], L.sign.x + L.sign.w / 2, L.sign.y + L.sign.h * 0.34)
      c.fillStyle = brand[3]
      c.fillText(brand[1], L.sign.x + L.sign.w / 2, L.sign.y + L.sign.h * 0.7)
      c.shadowBlur = 0
    }
    for (let i = 0; i < 9; i++) {
      const lx = L.sign.x + 14 + i * ((L.sign.w - 28) / 8)
      c.fillStyle = i % 2 === (Math.floor(plot.time * 4) % 2) ? GOLD : '#5a3a10'
      c.beginPath(); c.arc(lx, L.sign.y + 6, 4, 0, TAU); c.fill()
    }
    const spinT = plot.time - slot.from
    const wait = slotWait(slot.hold)
    if (slot.i >= 0 && spinT >= wait) landSlot()
    const spinningNow = slot.i >= 0 && spinT >= 0 && spinT < wait
    const spin = slotSpinT(), step = slotStepT(), holdT = slotHoldT()
    const kinds = ['cherry', 'lemon', 'gem', 'bell', 'seven']
    const note = slot.note
    const noteT = note ? plot.time - note.t : -1
    const noting = !!(note && noteT >= 0 && noteT < 2.8 && !spinningNow)
    const kind = noting ? note.kind : ''
    const jackpot = kind === 'jackpot'
    const winning = kind === 'win' || kind === 'jackpot' || kind === 'pair'
    const losing = kind === 'lose'
    const winT = noting ? noteT : -1
    const winAmt = slot.won || (slot.triple ? SLOT_PAY3[slot.idx[0]] || 0 : (kind === 'pair' ? 5 : 0))
    L.reels.forEach((r, k) => {
      c.fillStyle = winning ? (jackpot ? `rgba(255,32,48,${0.55 + pulse * 0.45})` : `rgba(230,189,94,${0.7 + pulse * 0.3})`) : '#e6bd5e'
      c.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12)
      c.fillStyle = '#f6f3ea'
      c.fillRect(r.x, r.y, r.w, r.h)
      const extra = k === 2 && slot.hold ? holdT : 0
      const stopAt = spin + step * k + extra
      const spinning = spinningNow && spinT < stopAt
      const tease = slot.hold && k === 2 && spinning && spinT > spin + step
      let center = slot.idx[k] || 0, f = 0
      if (spinning) {
        const t0 = spin + step
        const u = tease ? t0 * 18 + (spinT - t0) * 7 + k * 2.4 : spinT * (slotUi.turbo ? 28 : 18) + k * 2.4
        center = ((Math.floor(u) % 5) + 5) % 5
        f = u - Math.floor(u)
      }
      c.save()
      c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip()
      const cell = r.h * 0.42
      const pop = winning ? 1 + 0.08 * Math.sin(plot.time * 10 + k) : 1
      const sz = Math.min(r.w, cell) * 0.42 * pop
      for (let d = -1; d <= 1; d++) {
        const si = ((center + d) % 5 + 5) % 5
        const yy = r.y + r.h / 2 + (d - (spinning ? f : 0)) * cell
        drawSym(c, kinds[si], r.x + r.w / 2, yy, sz)
      }
      c.restore()
      c.fillStyle = 'rgba(5,5,8,0.55)'
      c.fillRect(r.x, r.y, r.w, r.h * 0.14)
      c.fillRect(r.x, r.y + r.h * 0.86, r.w, r.h * 0.14)
      c.strokeStyle = winning ? GOLD : (tease ? `rgba(255,32,48,${pulse})` : GOLD)
      c.lineWidth = winning ? 5 : 3
      c.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2)
      c.fillStyle = winning ? GOLD : '#ff2030'
      c.fillRect(r.x, r.y + r.h / 2 - (winning ? 5 : 2), r.w, winning ? 10 : 4)
    })
    if (noting) {
      const mid = L.reels[1]
      const cx = mid.x + mid.w / 2, cy = mid.y + mid.h / 2
      if (winning) {
        for (let i = 0; i < 36; i++) {
          const fall = (winT * (0.55 + (i % 7) * 0.07) + i * 0.13) % 1.15
          const x = L.reels[0].x + ((i * 47) % Math.max(20, L.reels[2].x + L.reels[2].w - L.reels[0].x))
          const y = L.reels[0].y + fall * (L.reels[0].h + 40) - 20
          const s = 5 + (i % 4)
          c.fillStyle = i % 3 ? GOLD : '#fff6c2'
          c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill()
          c.strokeStyle = '#a07820'
          c.lineWidth = 1
          c.stroke()
        }
      }
      const fade = winT < 0.12 ? winT / 0.12 : (winT > 2.3 ? Math.max(0, (2.8 - winT) / 0.5) : 1)
      const bw = Math.min(L.reels[2].x + L.reels[2].w - L.reels[0].x + 24, W * 0.62)
      const bh = Math.max(78, Math.round(mid.h * 0.38))
      c.save()
      c.globalAlpha = fade
      c.fillStyle = losing ? 'rgba(40, 6, 10, 0.92)' : 'rgba(8, 6, 12, 0.9)'
      c.fillRect(cx - bw / 2, cy - bh / 2, bw, bh)
      c.strokeStyle = losing ? '#ff3040' : (jackpot ? '#ff2030' : GOLD)
      c.lineWidth = 5
      c.strokeRect(cx - bw / 2 + 2, cy - bh / 2 + 2, bw - 4, bh - 4)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = losing ? '#ff2030' : (jackpot ? '#ff2030' : GOLD)
      c.shadowBlur = 22
      c.fillStyle = losing ? '#ff6b6b' : (jackpot ? '#ff3040' : GOLD)
      c.font = `bold ${Math.max(32, Math.round(bh * 0.34))}px Arial, sans-serif`
      const head = losing ? 'YOU LOSE' : (jackpot ? 'JACKPOT' : 'YOU WIN')
      c.fillText(head, cx, winning && winAmt ? cy - bh * 0.16 : cy)
      if (winning && winAmt) {
        c.fillStyle = WHITE
        c.font = `bold ${Math.max(36, Math.round(bh * 0.38))}px Arial, sans-serif`
        c.fillText(`+${winAmt}`, cx, cy + bh * 0.22)
      }
      c.restore()
    }
    c.fillStyle = '#0a1018'
    c.fillRect(L.screen.x, L.screen.y, L.screen.w, L.screen.h)
    c.strokeStyle = winning ? GOLD : (losing ? '#ff3040' : TEAL)
    c.lineWidth = 2
    c.strokeRect(L.screen.x + 1, L.screen.y + 1, L.screen.w - 2, L.screen.h - 2)
    c.fillStyle = winning ? GOLD : (losing || (slot.line === 'YOU LOSE') ? '#ff6b6b' : TEAL)
    c.font = `bold ${Math.max(13, Math.round(L.screen.h * 0.48))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const result = slot.line || '1 COIN  ·  then SPIN'
    c.fillText(result, L.screen.x + L.screen.w / 2, L.screen.y + L.screen.h / 2)
    const P = L.pay
    c.fillStyle = '#050508'
    c.fillRect(P.x, P.y, P.w, P.h)
    if (slotPayArt) c.drawImage(slotPayArt, P.x, P.y, P.w, P.h)
    else {
      c.strokeStyle = GOLD
      c.lineWidth = 3
      c.strokeRect(P.x + 1, P.y + 1, P.w - 2, P.h - 2)
    }
    if (winning && slot.triple) {
      const payRow = [3, 4, 1, 2, 0][slot.idx[0]]
      const y0 = P.y + P.h * 0.2 + payRow * (P.h * 0.8 / 6)
      c.fillStyle = `rgba(255, 194, 74, ${0.12 + 0.16 * pulse})`
      c.fillRect(P.x + 8, y0, P.w - 16, P.h * 0.8 / 6)
      c.strokeStyle = GOLD
      c.lineWidth = 2
      c.strokeRect(P.x + 8, y0, P.w - 16, P.h * 0.8 / 6)
    }
    const btn = (b, label, on, fill) => {
      c.fillStyle = on ? fill : '#1a1420'
      c.fillRect(b.x, b.y, b.w, b.h)
      c.strokeStyle = GOLD
      c.lineWidth = 3
      c.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2)
      c.fillStyle = WHITE
      c.font = `bold ${Math.round(b.h * 0.42)}px Arial, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(label, b.x + b.w / 2, b.y + b.h / 2)
    }
    btn(L.spin, spinningNow ? '...' : 'SPIN', !spinningNow, '#1e5a28')
    btn(L.turbo, slotUi.turbo ? 'TURBO ON' : 'TURBO', slotUi.turbo, '#5a1a22')
  }
  const paintHud = () => {
    if (!hud || !hud.on || !hud.ctx || !GAME) return
    bindHudPointer()
    const c = hud.ctx, W = hud.width, H = hud.height
    c.clearRect(0, 0, W, H)
    if (GAME === 'pool') drawPoolHud(c, W, H)
    else if (GAME === 'slots') drawSlotHud(c, W, H)
    else if (GAME === 'darts') drawDartHud(c, W, H)
    else if (GAME === 'lift') { taps = []; drawLift(c, W, H) }
    else if (GAME === 'roulette' || GAME === 'cards') { taps = []; if (GAME === 'cards') drawCards(c, W, H); else drawRoulette(c, W, H) }
    hud.show()
  }
  const firePool = (px, py) => {
    if (!myShot() || pg.rolling || !hud) return
    const a = poolCueAim(px, py)
    if (!a || a.power < 0.08) return
    pg.angle = a.angle
    strike(Math.round(pg.angle * 1000), Math.round(a.power * 1000), me)
  }
  onHud = e => {
    if (!hud || !hud.on || !GAME) return
    const W = hud.width, H = hud.height
    const at = e.at
    if (e.key === 'use' && plot.time - hudSince < 0.4) return // the E that opened it
    if (GAME === 'roulette' || GAME === 'cards' || GAME === 'lift') {
      if (at) pointer = at
      if (GAME === 'lift' && e.down && (e.key === 'up' || e.key === 'down')) { pointer = null; cabPick = (cabPick + (e.key === 'up' ? 1 : FLOORS.length - 1)) % FLOORS.length }
      if (!e.down || (e.key !== 'use' && e.key !== 'fire')) return
      const t = e.key === 'use' || !at ? taps.find(k => k.main) : [...taps].reverse().find(k => inBox(k.b, at[0], at[1]))
      if (t) t.fn()
      return
    }
    if (GAME === 'pool') {
      if (e.down && e.key === 'left') pg.angle += 0.07
      if (e.down && e.key === 'right') pg.angle -= 0.07
      if (at && (e.key === 'move' || e.key === 'fire')) {
        poolDrag.x = at[0]; poolDrag.y = at[1]; poolDrag.on = true
        if (myShot()) {
          const a = poolCueAim(at[0], at[1])
          if (a) pg.angle = a.angle
        }
      }
      if (e.key === 'fire' && at) {
        if (e.down) { poolDrag.down = true; poolDrag.from = at; poolDrag.to = at }
        else {
          firePool(at[0], at[1])
          poolDrag.down = false
          poolDrag.from = poolDrag.to = null
        }
      }
      if (e.down && (e.key === 'use' || e.key === 'play')) {
        if (at && poolDrag.on) firePool(at[0], at[1])
        else if (poolDrag.on) firePool(poolDrag.x, poolDrag.y)
        else strike(Math.round(pg.angle * 1000), 550, me)
      }
      return
    }
    if (GAME === 'darts') {
      if (at) {
        const [x, y] = dartMap(W, H).toBoard(at[0], at[1])
        dartPtr.x = x
        dartPtr.y = y
      }
      if (e.down && (e.key === 'fire' || e.key === 'use')) tapDarts()
      return
    }
    if (GAME === 'slots') {
      if (e.down && (e.key === 'fire' || e.key === 'use' || e.key === 'play')) {
        if (e.key === 'use') return spinSlot()
        if (at && inBox(slotLay(W, H).turbo, at[0], at[1])) slotUi.turbo = !slotUi.turbo
        else spinSlot()
      }
    }
  }
  const bindHudPointer = () => {
    const canvas = hud && (hud.canvas || (hud.ctx && hud.ctx.canvas))
    if (!canvas || canvas._apPtr || typeof canvas.getBoundingClientRect !== 'function') return
    canvas._apPtr = true
    const hudAt = e => {
      const r = canvas.getBoundingClientRect()
      if (r.width < 2 || r.height < 2) return null
      return [(e.clientX - r.left) / r.width * hud.width, (e.clientY - r.top) / r.height * hud.height]
    }
    canvas.addEventListener('pointerdown', e => {
      if (!hud.on || !GAME) return
      const p = hudAt(e)
      if (p) onHud({ key: 'fire', down: true, at: p, hud: true })
    })
    canvas.addEventListener('pointermove', e => {
      if (!hud.on || !GAME) return
      const p = hudAt(e)
      if (p) onHud({ key: 'move', down: !!e.buttons, at: p, hud: true })
    })
    canvas.addEventListener('pointerup', e => {
      if (!hud.on || !GAME) return
      const p = hudAt(e)
      if (p) onHud({ key: 'fire', down: false, at: p, hud: true })
    })
  }
  const bindHud = () => {
    if (!hud || typeof hud.opened !== 'function') return
    hud.opened(on => {
      if (on) { hudUp = true; hudSince = plot.time; return bindHudPointer() }
      const was = GAME
      // For 5 seconds after a player closes a screen the game opens no other: say so, or E seems broken.
      if (was && !hudUp) plot.say('One moment, then press E again.', 2)
      hudUp = false
      GAME = ''
      poolDrag.from = poolDrag.to = null
      poolDrag.down = false
      poolDrag.on = false
      holdMe(false)
      setView(null)
      if (was === 'darts') stopDarts()
      if (was === 'pool') stopPool()
      if (was === 'roulette' || was === 'cards') leaveTable(was)
      if (was === 'slots') { slot.i = -1; slotShown(''); bindSlot() }
    })
  }
  bindHud()
  // ---------------------------------------------------------------- What other screens say, and what happens every frame
  const ears = {
    engine: m => { const c = SHOW[m.i]; if (c) { sound(c.idle, [c.x, 1, c.z], 0.7) } },
    rev: m => { const c = SHOW[m.i]; if (c) { sound(c.rev, [c.x, 1, c.z], 0.95) } },
    drop: () => drop(),
    salute: () => salute(),
    play: m => { if (m.g) nowGame = String(m.g) },
    here: () => {},
    ad: () => paintAd(),
    volley: m => {
      const x = Number(m.x), z = Number(m.z), vx = Number(m.vx), vz = Number(m.vz)
      if ([x, z, vx, vz].every(Number.isFinite)) Object.assign(volley, { x, z, vx, vz, y: LEVEL.pool + 1.4, air: true, last: plot.time })
    },
  }
  plot.heard(m => { if (m && typeof m === 'object' && Object.hasOwn(ears, m.k)) ears[m.k](m) })
  plot.changed(key => { if (String(key).startsWith('darts.')) dartShow(); else if (key === 'pool.best') poolShow(); else if (key === 'roulette.best') rouShow(); else if (key === 'ad') paintAd() })
  each(0.5, () => {
    if (hud && !hud.on && plot.me && !!plot.me.tall !== hudTall) {
      hudTall = !!plot.me.tall
      hud = makeHud()
      bindHud()
    }
    if (dg.mode === 'pick' && plot.time > dg.until) beginSolo(GAMES[0])
    if (dg.mode === 'shown' && plot.time > dg.until) { if (GAME === 'darts') shutHud(); else stopDarts() }
    if (pg.mode === 'shown' && plot.time > pg.until) { if (GAME === 'pool') shutHud(); else stopPool() }

    showing('')
    screen.set({ color: GAME === 'slots' ? '#08060c' : '#10080c', glow: GAME === 'slots' ? 0.45 : 0.3 })
    playing(`Now playing: ${TRACKS[track()]}`)
    tillShown(`Till ${Math.floor(Number(plot.till) || 0)} coins`)
    if (!clockShown || !far) { clockShown = true; nightClock(nightText()) }
  })
  dartShow(); poolShow(); rouShow()
  const ballBeat = beat(15), guardBeat = beat(30)
  let guardWait = 0, tock = 0
  plot.frame(dt => {
    const p = here(), t = plot.time
    for (const r of rounds) { r.left -= dt; if (r.left <= 0) { r.left = r.seconds; r.fn() } }
    walkGuests()
    far = !p && dt >= 0.12
    guardWait += dt
    if (!far && Math.floor(t / 3) !== tock) { tock = Math.floor(t / 3); if (pg.mode === 'off') racked.set({ at: spot([T.x, T.y + (tock % 2 ? 0.0006 : 0), T.z]) }) }
    if (guardBeat(t)) {
      const turned = Math.min(0.1, guardWait), k = Math.min(1, turned * 4.6)
      guardWait = 0
      steerGuards(p, turned)
      const near = p && p[1] > 2.8 && p[1] < 5.2
      for (const g of stairGuards) {
        const want = near ? Math.atan2(p[0] - g.x, p[2] - g.z) * 180 / Math.PI : g.rest
        g.yaw += wrapAng(want - g.yaw) * k
        g.thing.set({ turn: [0, g.yaw + quarter, 0], glow: near ? (vipPaid ? 0.45 : 2.1) : 0.3 })
      }
    }
    if (zipRide) {
      if (typeof plot.hold === 'function') plot.hold(true)
      const u = Math.min(1, (t - zipRide.t0) / zipRide.dur)
      const ease = u * u * (0.28 + 0.72 * u)
      const along = zipRide.down ? ease : 1 - ease
      const land = zipRide.down ? LAND_DRIVE : LAND_ROOF
      plot.place(spot(u >= 1 ? land : zipHang(along)))
      if (u >= 1) {
        zipRide = null
        plot.place(spot(land))
        if (typeof plot.hold === 'function') plot.hold(false)
        plot.say(land[1] > 10 ? 'The roof. Pool is yours.' : 'The door. Watch the cars.', 3)
        sound('hit', land, 0.4)
      }
    }
    if (liftRide) {
      const u = Math.min(1, Math.max(0, (t - liftRide.t0) / liftRide.dur))
      const ease = u * u * (3 - 2 * u)
      const yMove = liftRide.from + (liftRide.to - liftRide.from) * ease
      // Floor slabs cross the shaft, so the player only moves at the end: doors shut, wait, arrive, ding.
      const y = u < 0.86 ? liftRide.from : liftRide.to
      plot.place(spot([CAB.x, y + 0.12, -10.45]))
      if (bossRide) boss.set({ at: spot([CAB.x, yMove, CAB.z]), turn: [0, 90 + quarter, 0] })
      setCabin(yMove)
      cabinLight.set({ glow: 0.6 + 2.4 * Math.abs(Math.sin(t * 8)) })
      setCabMenu(false, y)
      placePanel(y)
      floorShown(DIR[liftRide.i], y)
      setDoors(y, u < 0.88)
      if (t > liftTick + 0.7) {
        liftTick = t
        sound('tick', [CAB.x, y + 1.2, CAB.z], 0.16)
      }
      if (u >= 1 || t > liftRide.t0 + liftRide.dur + 2.4) {
        const i = u >= 1 ? liftRide.i : 1
        const land = FLOORS[i]
        sound('bell', [CAB.x, land.y + 1, CAB.z], 0.55)
        sound('gong', [CAB.x, land.y + 1, CAB.z], 0.28)
        plot.place(spot([CAB.x, land.y + 0.12, -10.45]))
        if (bossRide && u >= 1 && i === 4) {
          liftRide = null
          atFloor(i)
          toastNight()
        } else {
          if (bossRide) { bossRide = false; seatBoss('vip') }
          plot.say(u >= 1 ? `Doors opening. This is ${land.name}.` : 'Lift reset. Lobby.', 3)
          liftRide = null
          atFloor(i)
        }
      }
    }
    for (const g of glasses) {
      if (!g.until) continue
      const u = (t - g.from) / (g.until - g.from)
      if (u >= 1 || u < 0) { g.until = 0; g.glass.set({ visible: false }); g.drink.set({ visible: false }); g.beside.forEach(b => b.set({ visible: false })) }
      else if (u > 0.3) g.drink.set({ scale: [1, Math.max(0.04, 1 - (u - 0.3) / 0.7), 1] })
    }
    signShow()
    miamiShow()
    laserShow()
    {
      const want = doorPaid && !banned() ? 1 : 0
      const next = gateU + (want - gateU) * Math.min(1, dt * 2.6)
      if (want > 0.5 && gateU < 0.05 && next >= 0.05) sound('lever', [0, 1.55, 2.1], 0.45)
      if (want < 0.5 && gateU > 0.85 && next <= 0.85) sound('hit', [0, 1.4, 2.1], 0.5)
      gateU = next
      if (want !== gateOpen) { gateOpen = want; slideDoors(want) }
    }
    if (!p) {
      if (cabMenu) setCabMenu(false, FLOORS[Math.max(0, floor)].y)
      if (flight.on) { flight.on = false; chute.set({ visible: false }) }
      if (!far && ballBeat(t)) vball.set({ at: spot([volley.x, volley.air ? volley.y : LEVEL.pool + 0.95 + 0.04 * Math.sin(t * 3), volley.z]) }) // for who only watches
      return
    }
    const unpaid = !doorPaid || banned()
    const pushingGate = p[1] < 3.05 && Math.abs(p[0]) < 2.08 && p[2] > 1.9 && p[2] < 2.52 && gateU < 0.72
    if (!DEV && !banned() && doorPaid && !boughtIn && !freeEntry && inYard(p) && p[2] > 4.2) {
      doorPaid = false
      gateWant = 0
      doorShow()
      rearPaint()
      plot.say('That was your free pass. 5 $PARTY to come back in.', 4)
    }
    if (!zipRide && unpaid && t > shotAt + 1.5 && (pushingGate || (inHall(p) && p[2] < 1.4 && p[2] > -10.55))) {
      if (!giveFreeEntry()) warnEntry('Three chances. You did not pay. They fired.')
    }
    if (p && lastAt && t > shotAt + 1.2) {
      const step = Math.max(0.016, t - lastAt.t)
      const vx = (p[0] - lastAt.x) / step, vz = (p[2] - lastAt.z) / step
      const spd = Math.hypot(vx, vz)
      if (spd > 5.8) {
        for (const [nx, ny, nz] of crewAt()) {
          if (Math.abs(p[1] - ny) > 1.5) continue
          const dx = nx - p[0], dz = nz - p[2], dist = Math.hypot(dx, dz)
          if (dist < 0.9 && dist > 0.05 && (vx * dx + vz * dz) / dist > 3.8) {
            kickOut('The floor rushed you. All guns. Thirty seconds on the drive.')
            break
          }
        }
      }
    }
    if (p) lastAt = { x: p[0], z: p[2], t }
    else lastAt = null
    if (!liftRide) {
      atFloor(floorAt(p[1]))
      if (inCab(p) && FLOORS.every(f => Math.abs(p[1] - f.y) > 2.2)) {
        plot.place(spot([CAB.x, 0.12, -10.45]))
        atFloor(1)
        plot.say('Lift reset. Lobby.', 3)
      }
      const y = FLOORS[Math.max(0, floor)].y
      setCabMenu(inCab(p), y, p)
    }
    if (flight.on) {
      const step = Math.min(0.25, Math.max(0.016, dt))
      if (p[1] > flight.peak) flight.peak = p[1]
      if (flight.prev) {
        const inv = 1 / step
        flight.vx = (p[0] - flight.prev[0]) * inv
        flight.vz = (p[2] - flight.prev[2]) * inv
        const vy = (p[1] - flight.prev[1]) * inv
        if (!flight.fallAt && vy < -0.5 && p[1] < flight.peak - 0.8) {
          flight.fallAt = t
          flight.sink = Math.max(0, -vy)
        }
      }
      flight.prev = [p[0], p[1], p[2]]
      const falling = flight.fallAt && t >= flight.fallAt + ROCKET.open
      if (falling && !flight.opened) {
        flight.opened = true
        sound('spring-low', [p[0], p[1] + 2, p[2]], 0.5)
        plot.say('Chute open.', 2)
      }
      if (falling && p[1] > 0.45) {
        const kSink = 1 - Math.exp(-step * ROCKET.sinkEase)
        const kXz = 1 - Math.exp(-step * ROCKET.xzEase)
        flight.sink += (ROCKET.sink - flight.sink) * kSink
        const hz = Math.hypot(flight.vx, flight.vz)
        const coast = ROCKET.coast / Math.max(1, hz)
        flight.vx += (flight.vx * coast - flight.vx) * kXz
        flight.vz += (flight.vz * coast - flight.vz) * kXz
        if (Math.abs(p[0]) > 10) flight.vx += -Math.sign(p[0]) * 6 * step
        if (Math.abs(p[2]) > 10) flight.vz += -Math.sign(p[2]) * 6 * step
        plot.push(spot([flight.vx, -flight.sink + ROCKET.gravity * step, flight.vz]))
        chute.set({
          visible: true,
          at: spot([p[0], p[1] + 3.2, p[2]]),
          turn: [180 + 5 * Math.sin(t * 1.3), quarter, 3 * Math.sin(t * 1.7)],
          glow: 1.6,
        })
      } else chute.set({ visible: false })
      if (p[1] < 0.4) {
        flight.on = false
        chute.set({ visible: false })
        plot.say('Chute down.', 2)
      }
    } else chute.set({ visible: false })
    {
      const live = slot.i
      const spinT = t - slot.from
      slotTiles.forEach((col, k) => {
        const extra = k === 2 && slot.hold ? slotHoldT() : 0
        const stopAt = slotSpinT() + slotStepT() * k + extra
        const spinning = live >= 0 && spinT >= 0 && spinT < stopAt
        const tease = slot.hold && k === 2 && spinning && spinT > slotSpinT() + slotStepT()
        if (tease && !slot.tease) {
          slot.tease = true
          sound('reel', [-1.4, LEVEL.club + 1.2, -11], 0.55)
        }
        if (live >= 0 && !slot.stopped[k] && spinT >= stopAt) {
          slot.stopped[k] = true
          sound('reel-stop', [-1.4, LEVEL.club + 1.2, -11], 0.45)
        }
        let center = slot.idx[k], f = 0
        if (spinning) {
          const t0 = slotSpinT() + slotStepT()
          const u = tease ? t0 * 18 + (spinT - t0) * 7 + k * 2.4 : spinT * (slotUi.turbo ? 28 : 18) + k * 2.4
          center = ((Math.floor(u) % 5) + 5) % 5
          f = u - Math.floor(u)
        }
        col.forEach((tile, si) => {
          let d = ((si - center) % 5 + 5) % 5
          if (d > 2) d -= 5
          const y = SLOT_Y - (d + f) * SLOT_SLIDE
          const vis = Math.abs(y - SLOT_Y) < SLOT_SLIDE * 1.55
          tile.set({
            at: spot([slotReelX(k), vis ? y : -20, SLOT_Z]),
            fit: SLOT_FIT,
            glow: tease ? 4.2 + 2 * Math.sin(spinT * 22) : spinning ? 2.8 : (d === 0 ? 2.4 : 1.6),
            visible: vis,
          })
        })
      })
      if (live >= 0 && !slot.told && spinT >= slotWait(slot.hold)) landSlot()
    }
    if (volley.air || ballBeat(t)) vball.set({ at: spot([volley.x, volley.y, volley.z]) })
    if (volley.air) {
      volley.x += volley.vx * dt
      volley.z += volley.vz * dt
      volley.y += (2.4 - (t - volley.last) * 7) * dt
      if (volley.x < -7.4 || volley.x > 2.4) { volley.vx *= -0.4; volley.x = Math.max(-7.35, Math.min(2.35, volley.x)) }
      if (volley.z < -2.95 || volley.z > 1.85) { volley.vz *= -0.4; volley.z = Math.max(-2.9, Math.min(1.8, volley.z)) }
      if (volley.y <= LEVEL.pool + 0.95) {
        volley.air = false
        volley.y = LEVEL.pool + 0.95
        const land = volley.x < -2.5 ? 'a' : 'b'
        if (t - volley.last < 8 && volley.hit && land !== volley.hit && volley.x > -7.5 && volley.x < 2.5) {
          volley[volley.hit] += 1
          volley.combo = Math.min(6, volley.combo + 1)
          const n = Math.min(12, 2 * volley.combo)
          award(n, 'a volleyball point', [volley.x, volley.y, volley.z])
          plot.say(`Point ${volley.hit === 'a' ? 'west' : 'east'}. Combo x${volley.combo}: ${n} coins.`, 3)
          if (volley.a >= 5 || volley.b >= 5) {
            plot.keep('volley.best', Math.max(best('volley.best'), volley.a + volley.b))
            award(10, 'a volleyball game', [volley.x, volley.y, volley.z])
            plot.say(`Game: ${volley.a} – ${volley.b}. 10 coins for the game.`, 5)
            volley.a = volley.b = 0
            volley.combo = 1
          }
          showVolley()
        }
        volley.vx = volley.vz = 0
      }
    } else {
      volley.y = LEVEL.pool + 0.95 + 0.04 * Math.sin(t * 3)
    }
    const swim = inPool(p)
    if (swim !== wet) {
      wet = swim
      sound(swim ? 'splash' : 'splash-small', p, 0.6)
      if (swim && t - dived < 2.5) trick('a dive off the board', p)
      if (!swim) lastShore = p[0]
    }
    if (swim) {
      if ((lastShore < -5 && p[0] > 0.5) || (lastShore > 0.5 && p[0] < -5)) {
        lastShore = p[0]
        trick('a lap of the pool', p)
      }
    }
    if (GAME) paintHud()
    if (floor === CLUB) {
      lightShow()
      dartAim(dt)
      if (GAME !== 'darts' && (myThrow() || dartFly) && !liftRide) {
        const [x, y] = dartFly ? [dartFly.x, dartFly.y] : dartPoint()
        const s = dartFly ? 0.55 : 1.25
        cross.set({ at: onBoard(x, y, 0.07), scale: s, glow: 5.5, color: WHITE, visible: true })
      } else cross.set({ visible: false })
      if (dartFly) {
        const u = Math.min(1, (t - dartFly.t0) / 0.4)
        const from = spot([DART_SEAT[0] + 0.3, LEVEL.club + 1.38, DART_SEAT[2]]), to = onBoard(dartFly.x, dartFly.y, 0.04)
        const lift = 0.34 * Math.sin(Math.PI * u)
        dartThings[dartFly.i].set({
          visible: true,
          turn: dartTurn(dartFly.i),
          at: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + lift, from[2] + (to[2] - from[2]) * u],
        })
        if (u >= 1) {
          dartThings[dartFly.i].set({ at: to, turn: dartTurn(dartFly.i) })
          dartFly = null
          sound('hit', [BOARD.x, BOARD.y, BOARD.z], 0.6)
        }
      }
      playPool(dt)
    }
  })
}
