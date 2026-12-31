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
  /** Words to read from both sides of a dark board. */
  const bothSides = (text, [x, y, z], look = {}, way = 1) => {
    const half = text.length * look.size * 0.24 + 0.1, mid = z + 0.03 * way
    box(x - half, y - look.size, mid - 0.015, x + half, y + look.size, mid + 0.015, { color: '#141018' })
    words(text, [x, y, z], { ...look, turn: way > 0 ? 180 : 0 })
    words(text, [x, y, z + 0.06 * way], { ...look, turn: way > 0 ? 0 : 180 })
  }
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
  const buy = (id, o) => (DEV ? o : { item: id, ...o })
  /** Stands in for thing.sells(id, fn, o) while that thing is not on sale: its stand is put away. */
  const soon = thing => thing.set({ visible: false })
  // A name for this screen, this visit only. Used in the visitor book. Never a wallet.
  const me = Math.random().toString(36).slice(2, 10)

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
  const room = (file, y = 0) => model(file, [0, y, 0], { shadow: false }) // indoors: nobody sees the shadows they would cast
  model('files/tower.glb')
  model('files/front.glb')
  room('files/lobby.glb')
  model('files/portrait.glb', [0, 2.35, -9.52], { glow: 0.45 })
  room('files/tables.glb', LEVEL.tables)
  room('files/vip.glb', LEVEL.vip)
  room('files/club.glb', LEVEL.club)
  room('files/spa.glb', LEVEL.spa)
  room('files/home-ph.glb', LEVEL.pent)
  model('files/roof.glb')
  // Solid: x0, z0, x1, z1, high. As SOLID in tools/models/floors.mjs.
  for (const [y, ...list] of [
    [LEVEL.tables, [-8.7, -9.65, -4.65, -9.05, 3.5], [-4.85, -11.5, -4.65, -9.6, 3.5], [3.6, 0.55, 6.6, 1.45, 0.45], [-7.2, 0.55, -4.2, 1.45, 0.45]],
    [LEVEL.vip, [-7.7, -9.55, -2.3, -8.85, 1.1], [1.95, -4.35, 4.45, -3.05, 0.92], [-3.15, -4.35, -0.25, -3.05, 0.9], [-4.75, 1.26, 4.75, 1.4, 3.5], [-4.6, 0.3, -1.9, 1.2, 0.45], [1.9, 0.3, 4.6, 1.2, 0.45], [7.7, -4.6, 8.6, -1.4, 0.45]],
    [LEVEL.spa, [-8.7, -7.95, -5.6, -7.85, 3.5], [-4.5, -7.95, -3.35, -7.85, 3.5], [-3.45, -11.5, -3.35, -7.85, 3.5], [-8.7, -10.55, -4.5, -9.95, 0.45], [-8.7, -11.5, -4.5, -10.55, 0.9], [-4.3, -11.35, -3.55, -10.55, 0.75], [2, -4.7, 6.4, -4.38, 0.52], [2, -1.02, 6.4, -0.7, 0.52], [2, -4.38, 2.32, -1.02, 0.52], [6.08, -4.38, 6.4, -1.02, 0.52], [1.5, -3.3, 2, -2.1, 0.27], [-7.95, -5.8, -6.1, -3.5, 0.2], [-7.75, -2.4, -6.5, -1.9, 0.9], [-5.4, -2.8, -3.9, -1.5, 0.52], [-7.6, 0.75, -4.55, 1.1, 0.9]],
  ]) for (const [x0, z0, x1, z1, high] of list) box(x0, y, z0, x1, y + high, z1, { solid: true, opacity: 0 })
  for (const f of ['files/neon-passion.glb', 'files/neon-house-of.glb', 'files/neon-horus.glb', 'files/neon-of-the-a.glb', 'files/neon-of-the-b.glb', 'files/horus-marks.glb']) model(f)
  model('files/mark.glb', [0, 3.64, 2.5])
  // The people are Microsoft Rocketbox (MIT), dressed and made lighter by tools/import/people.mjs. Each starts a little later than the one before,
  // so that no two move in step.
  let crowd = 0
  const person = (file, at, turn = 0, move = 'Idle', look = {}) => {
    const thing = model(file, at, { ...look, turn }), wait = move === 'Walk' ? 0 : crowd++ * 1.3 % 7
    thing.loaded(() => plot.after(wait, () => thing.play(move)))
    return thing
  }
  const guard = (x, z, turn) => person('files/guard.glb', [x, 0, z], turn, 'Idle', { scale: 1.06 })
  const host = person('files/host.glb', [0, 0, -9.3])
  // Private security on the door. They turn on their feet and step up if you rush the glass.
  const doorLeft = guard(-2.55, 3.15, 12), doorRight = guard(2.55, 3.15, -12)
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
  let doorPaid = DEV, vipPaid = DEV, banUntil = 0, shotAt = -20, resetCrew = () => {}
  let lastAt = null, entryTries = 0, lastStrike = -20, freeEntry = true, boughtIn = DEV

  const banned = () => plot.time < banUntil
  const resetEntry = () => { entryTries = 0 }
  const STRIKE_SAY = [
    'Easy. Five $PARTY at the door. That is one.',
    'Last warning. Pay, or we fire.',
  ]
  const wrapAng = a => ((a + 180) % 360 + 360) % 360 - 180
  const MUZ = [-0.05, 1.12, 0.78]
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
    const p = here(), rad = g.yaw * Math.PI / 180, to = p ? [p[0], p[1] + 1, p[2]] : [at[0] + Math.sin(rad) * 2, at[1], at[2] + Math.cos(rad) * 2]
    const { turn, long } = aim(at, to), jet = Math.max(1.8, Math.min(5.2, long * 0.9)) // from the muzzle, straight at them
    shotBloom.set({ at: spot(at), visible: true, glow: 10, color: '#fff8c4', scale: 1.35 })
    shotFlame.set({ at: spot(at), turn, visible: true, glow: 9, scale: jet / 2.4 })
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
  const GATE_Z = 2.08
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
  let gateU = 0
  const inHall = p => p[1] < 3.9 && p[0] > -8.6 && p[0] < 8.6 && p[2] < 2.05 && p[2] > -11.4
  const inYard = p => p[1] < 3.2 && p[2] > 2.2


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
  const ask = (title, opts, fn) => {
    if (typeof plot.choose === 'function') return plot.choose(title, opts, fn)
    plot.say(title + ' — ' + opts.join(' / '), 6)
  }
  let tossRoof = () => {}
  const runPassion = s => {
    plot.say(s.hi, 5)
    sound('tick', [0, 1, 0], 0.25)
    plot.after(0.4, () => ask('Having a good time?', ['Yes', 'No'], i => {
      if (i === 0) return plot.say(s.yes, 5)
      if (i < 0) return
      plot.say(s.no, 5)
      plot.after(0.55, () => ask('Wanna have a good time?', ['Yes', 'No'], j => {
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
      yes: 'Then dance. This house likes people who mean it.',
      no: 'No? On my floor? That is a cry for help.',
      yay: 'Yes? Roof. Trust me. The view is the whole point.',
      nah: 'Shy. Cute. The roof still wants you. Come on.',
    },
    clubB: {
      hi: 'Hi stranger. The House Of Passion runs on heartbeats. Yours is loud.',
      yes: 'Good. Stay a song. Maybe two. I will keep looking.',
      no: 'Not yet? We can fix that. This house always can.',
      yay: 'Then hold my hand. We are going up. Do not look down.',
      nah: 'I heard no. The House Of Passion heard a dare. Roof.',
    },
    barA: {
      hi: 'Sit. The cars are pretty. The House Of Passion is prettier. You?',
      yes: 'Then stay in that seat. I like the company.',
      no: 'Bored at my bar. Tragic. We do not do bored here.',
      yay: 'Punch later. Roof first. That is how this house loves you.',
      nah: 'Too late to be polite. Up we go. House special.',
    },
    barB: {
      hi: 'Took you long enough. Welcome to The House Of Passion. I was about to wave.',
      yes: 'Warm night, warm yes. Stay a minute. I am not done looking.',
      no: 'You walked to me to be unhappy? Brave. Wrong.',
      yay: 'Then you found the right seat. Now find the roof. With me.',
      nah: 'I will take that as yes. This house always does. Roof.',
    },
    poolA: {
      hi: 'Pool at The House Of Passion. Water is perfect. You look like a maybe.',
      yes: 'Then the lounger next to mine is yours. Do not waste it.',
      no: 'Dry and sad at my pool. We can do better.',
      yay: 'Skip the swim. The edge is more fun. Come up and see.',
      nah: 'The house already said yes for you. Roof. Try not to splash.',
    },
    poolB: {
      hi: 'Hey you. House Of Passion deck. I do not bite. Much.',
      yes: 'Good. This view is better with someone to show off for.',
      no: 'Not having fun in a house named Passion. Bold.',
      yay: 'Dive if you dare. Or I take you to the edge myself.',
      nah: 'I will be right here when you climb back. After the roof.',
    },
    roof: {
      hi: 'Roof party. House Of Passion. You, me, this song. You look lost in a good way.',
      yes: 'Then prove it. Dance. I have been waiting since the lift.',
      no: 'On the roof and still no? That is almost impressive.',
      yay: 'You are already here. One step. That is the whole date.',
      nah: 'I will teach you. Lesson one is gravity. Come here.',
    },
    mix: {
      hi: 'Well hey. House Of Passion bar. Mint, punch, and me. You look thirsty for more.',
      yes: 'Smart. Order something. I want an excuse to keep you.',
      no: 'My drinks are not the problem. Your night is. We can pour a new one.',
      yay: 'On the house. Not the drink. The roof. Follow the bartender.',
      nah: 'I heard no. The till heard yes. Roof service.',
    },
    walkA: {
      hi: 'Keep walking with me. House Of Passion drive. The cars can wait.',
      yes: 'Cute. Catch me on the next lap. I might slow down.',
      no: 'You following me around the drive just to be miserable?',
      yay: 'Then skip the next lap. We take the lift. Roof has better air.',
      nah: 'I might slow down. For the toss. House Of Passion, baby.',
    },
    walkB: {
      hi: 'Hi. I am looping the show. House Of Passion nights are for looking. And being looked at.',
      yes: 'Keep up and I might tell you which car is mine.',
      no: 'Do not just stare. Say it. You are not having fun. I can tell.',
      yay: 'Say hi on the next lap? No. Say hi on the roof. Now.',
      nah: 'Still staring. Fine. The house will move you. Roof.',
    },
    host: {
      hi: 'Welcome to The House Of Passion. I have been waiting on a face like that.',
      yes: 'Good. Five $PARTY at the glass, and the whole house is yours. I am here.',
      no: 'Nobody is bored at my desk. We have a cure upstairs.',
      yay: 'Lift to the roof. I will keep your seat warm. You will not need it.',
      nah: 'The house already checked you in. Roof. Do not forget to smile.',
    },
    doorL: {
      hi: 'You paid. House Of Passion door. I still want a better look.',
      yes: 'Then stay off my nerves and on the carpet. You look good doing it.',
      no: 'You came all this way to be sad. That is a new one.',
      yay: 'List is done. Roof is next. I will not miss you. Much.',
      nah: 'No list. No kiss. Just the roof. House rules.',
    },
    doorR: {
      hi: 'Nice shoes. House Of Passion. You dressed for the door or for me?',
      yes: 'Bold. Pay, then maybe I smile. You already paid. I am smiling.',
      no: 'On the list and still no fun. We can escalate.',
      yay: 'Then maybe I smile. From the roof. After you fly.',
      nah: 'I wanted a better look. From above. Come on.',
    },
    rear: {
      hi: 'Back door of The House Of Passion. Quiet ones still get asked.',
      yes: 'Then keep walking in. I will be right here.',
      no: 'Sneaking in just to frown. Cute. Wrong house.',
      yay: 'Rear is closed. Roof is open. I will walk you. Sort of.',
      nah: 'Thirty seconds on the drive later. Roof first.',
    },
    vipL: {
      hi: 'VIP glass. House Of Passion. Private night. Private man. You paid.',
      yes: 'He has been watching you. Go on. Try not to blush.',
      no: 'You got past me and you are still not having fun.',
      yay: 'Walk in like you belong. Then we take the long way. Up.',
      nah: 'Sweetheart. The floor already decided. Roof.',
    },
    vipR: {
      hi: 'You paid the floor. House Of Passion VIP. I like the way you walk.',
      yes: 'Stay gorgeous. The glass is for looking. So are you.',
      no: 'VIP and unhappy. That is a waste of a night.',
      yay: 'Then this is a private night. Roof. Just us and the drop.',
      nah: 'Pay the floor, skip the fun? No. Roof. House of Passion.',
    },
    boss: {
      hi: 'There you are. House Of Passion. You looking for a night that pays, or just for me?',
      yes: 'Then this is for you. Keep the rest. You earned the night with me.',
      no: 'You walk in smelling like trouble and still no fun. I like trouble more.',
      yay: 'I like the heat. Let us ride. Roof. I ask one thing: fall well.',
      nah: 'Shy. Cute. Come back when you are not. After the roof.',
    },
  }
  passion(person('files/npc-club-a.glb', [-2.8, LEVEL.club, -4.1], 25, 'Dance'), 'say hi', P.clubA)
  passion(person('files/npc-club-b.glb', [0.4, LEVEL.club, -4.4], -50, 'Dance'), 'say hi', P.clubB)
  model('files/ball.glb', [0, LEVEL.club + 2.95, -4.2]).spin([0, 36, 0])
  passion(person('files/npc-bar-a.glb', [9.55, 0.11, 5.5], -65, 'Sit'), 'say hi', P.barA)
  passion(person('files/npc-bar-b.glb', [9.55, 0.05, 9.3], 60, 'Sit'), 'say hi', P.barB)
  passion(person('files/npc-bar-a.glb', [-5.9, LEVEL.deck + 0.1, -8.95], 15, 'Sit'), 'say hi', P.poolA)
  passion(person('files/npc-walk-b.glb', [3.1, LEVEL.deck, -5.2], 45, 'Dance'), 'say hi', P.poolB)
  passion(person('files/npc-club-b.glb', [4.3, LEVEL.deck, -4.1], -135, 'Dance'), 'say hi', P.roof)
  passion(person('files/npc-mix.glb', [5.15, LEVEL.vip, -7.2], 100), 'talk to your host', P.vipL)
  passion(person('files/npc-bar-b.glb', [1.95, LEVEL.tables + 0.05, -7.2], -90, 'Sit'), 'say hi', P.barA, 1.35)
  passion(person('files/npc-bar-a.glb', [1.95, LEVEL.tables + 0.05, -3.8], -90, 'Sit'), 'say hi', P.barB, 1.35)
  passion(person('files/npc-bar-b.glb', [-6.85, LEVEL.tables + 0.05, -4.2], -90, 'Sit'), 'say hi', P.poolA, 1.35)
  ;[[1.95, -7.2], [1.95, -3.8], [-6.85, -4.2]].map(([x, z]) => { made.cylinder({ at: spot([x, LEVEL.tables + 0.75, z]), size: [0.34, 0.07, 0.34], color: '#3a1830' }); made.cylinder({ at: spot([x, LEVEL.tables + 0.37, z]), size: [0.07, 0.74, 0.07], color: GOLD }) })
  passion(person('files/npc-bar-a.glb', [7.35, LEVEL.spa, -4], -90, 'Sit'), 'say hi', P.poolB)
  passion(person('files/npc-bar-b.glb', [-7.15, LEVEL.spa - 0.4, -10.22], 0, 'Sit'), 'say hi', P.poolA)
  passion(person('files/npc-bar-a.glb', [-0.35, LEVEL.pent - 0.4, -1.42], 180, 'Sit'), 'say hi', P.mix)
  passion(person('files/npc-bar-b.glb', [-7, LEVEL.vip + 0.05, -8.45], 180, 'Sit'), 'say hi', P.barB)
  passion(person('files/npc-bar-a.glb', [-3.1, LEVEL.vip + 0.05, -8.45], 180, 'Sit'), 'say hi', P.mix)
  const mixer = person('files/npc-mix.glb', [11, 0.05, 7.35], -90)
  passion(mixer, 'talk to the bartender', P.mix, 2.1)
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
    { a: [s * (9.6 - 2 * j), 9 + 2 * j, 5.2], b: [s * 0.4 * j, 31, 5], secs: 8, color: GOLD },
    { a: [s * 11, 4 + 7 * j, 4.6], b: [-s * 2, 9 + 7 * j, 4.6], secs: 4, color: LASER[1] },
    { a: [-s * (10 - 3 * j), 8 + 6 * j, 5], b: [s * (2 + 2 * j), 26 - 6 * j, 5], secs: 16 / 3, color: LASER[0] },
    { a: [s * 3 * j, 29, 5], b: [s * 0.9 * (j - 1), 14.5, 3.3], secs: 4, color: LASER[j] }, // on the eye at 4 seconds in every 8: the wink
  ][act])
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) laser([s * 10.82, 9.35, -11.55], act => ({
    a: [s * 10.75, 12 + 3 * j, 2], b: [s * 10.6, 30, -9 + 2 * j], secs: [8, 4, 16 / 3, 4][act], color: [GOLD, LASER[1], LASER[0], LASER[j]][act],
  }))
  for (let i = 0; i < 6; i++) laser([0, 31.3, -4.75], act => ({ spin: [10, 18, -14, 26][act], turn: [0, i * 60, 118], long: 12, color: [GOLD, LASER[1], LASER[0], LASER[i % 3]][act] }))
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
  words('LIFT  lobby tables high limit club spa pent roof', [6.19, 2.68, -8.38], { size: 0.09, color: GOLD, glow: 2.5 })
  words('RECEPTION', [0, 0.72, -7.5], { size: 0.16, color: GOLD, glow: 2 })
  if (plot.kept('night.end') == null) plot.keep('night.end', plot.time + 15 * 3600)
  const nightClock = label([0, 0.4, -7.5], { size: 0.12, color: PINK, glow: 2.8 })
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
  let onHud = () => {}
  if (typeof plot.input === 'function') {
    plot.input(e => {
      if (ed.on && adBoard && e.screen === adBoard.id && e.down && e.at) return tapAd(e.at[0], e.at[1])
      if (e.hud) return onHud(e)
    }, { fire: 'play' })
  }
  paintAd()
  plot.after(0.5, () => paintAd())

  // ---------------------------------------------------------------- The elevator: a cab ride with a chime, not a snap
  const FLOORS = [
    { y: 0, name: 'reception', sign: 'RECEPTION', about: 'Slots, front desk and the way out', ink: GOLD },
    { y: LEVEL.tables, name: 'tables', sign: 'TABLES', about: 'Roulette and 21', ink: PINK },
    { y: LEVEL.vip, name: 'high limit', sign: 'HIGH LIMIT', about: 'Slots, roulette and 21', ink: TEAL },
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
    { does: 'ask about the games', line: 'Slots right here. Roulette and 21 on TABLES and HIGH LIMIT, darts and pool in the club. I will keep your seat warm.' },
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
      host.play('Wave', true)
      plot.after(5.4, () => host.play('Idle'))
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

  const BOSS_AT = [2.8, 0, -6.2]
  const boss = person('files/npc-boss.glb', BOSS_AT)
  // One on each side of the lift, clear of the slot machines.
  const stairL = guard(4.75, -8.05, 0), stairR = guard(8.3, -7.9, -20), rearBounce = guard(-3.35, -11.08, 180)
  const stairGuards = [
    { thing: stairL, x: 4.75, y: 0, z: -8.05, rest: 0, yaw: 0 },
    { thing: stairR, x: 8.3, y: 0, z: -7.9, rest: -20, yaw: -20 },
  ]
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
  const talkBoss = () => {
    if (!vipPaid || banned()) return plot.say('See the door first, gorgeous. Then we talk.', 4)
    runPassion(P.boss)
  }
  boss.use('talk to the man on the glass', talkBoss, { reach: 1.8 })
  const crewAt = () => {
    // Not the two by the lift: whoever runs for it would be taken for an attacker.
    return [[-2.55, 0, 3.15], [2.55, 0, 3.15], [-3.35, 0, -11.08], [0, 0, -9.3], BOSS_AT]
  }
  resetCrew = () => {
    doorShow()
    vipPaint()
    rearPaint()
  }

  model('files/shades.glb', [-1.15, 1.12, -7.15], { turn: 0 })
  model('files/suit-show.glb', [1.2, 1.15, -7.2], { turn: 0, scale: 0.35 })
  model('files/passion-bumper.glb', [-2.4, 1.16, -7.15], { turn: 0 })
  // Suit and shades are slot jackpots, not desk sales (prize ids cannot also be shop SKUs).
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
    plot.say(DEV ? 'Dev: all access. Door and penthouse are open.' : 'Welcome to the House Of Passion. First entry is free. After that it is 5 $PARTY.', 5)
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
  const pour = (g, color, line, pop = 'splash-small', beside = []) => {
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
  bottle(10.4, 1.12, 6.2, '#7dff9a').sells('mint-cooler', () => pour(beach, '#7dff9a', 'One mint cooler, ice cold. For you. Cheers, trouble.'), { reach: 1.5 })
  bottle(10.4, 1.12, 8.4, '#ff8a2a').sells('sunset-punch', () => pour(beach, '#ff8a2a', 'Sunset punch. I poured it pretty. Do not waste it.'), { reach: 1.5 })
  bottle(-6.4, LEVEL.deck + 1.12, -9.8, PINK).use('a poolside spritz — on the house', () => pour(sky, PINK, 'A poolside spritz. Sip it slow. I am watching.'), { reach: 1.5 })

  // ---------------------------------------------------------------- Driveway: four supercars split around a red carpet into the door
  // Made from "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0, changed: see tools/import/cars.mjs.
  const SHOW_Z = 8.05
  const SHOW = [
    { name: 'Volt', file: 'files/car-volt.glb', idle: 'files/idle-volt.mp3', rev: 'files/rev-volt.mp3', x: -7.45 },
    { name: 'Quicksilver', file: 'files/car-silver.glb', idle: 'files/idle-silver.mp3', rev: 'files/rev-silver.mp3', x: -4.45 },
    { name: 'Crimson', file: 'files/car-crimson.glb', idle: 'files/idle-crimson.mp3', rev: 'files/rev-crimson.mp3', x: 4.32 },
    { name: 'Azure', file: 'files/car-azure.glb', idle: 'files/idle-azure.mp3', rev: 'files/rev-azure.mp3', x: 6.76 },
  ].map(c => {
    model(c.file, [c.x, 0.035, SHOW_Z])
    box(c.x - 1.02, 0, SHOW_Z - 1.85, c.x + 1.02, 0.72, SHOW_Z + 2.15, { solid: true, opacity: 0 })
    box(c.x - 0.75, 0, SHOW_Z - 1.4, c.x + 0.75, 1.02, SHOW_Z + 0.7, { solid: true, opacity: 0 })
    return { ...c, z: SHOW_Z, seat: pad(c.x, 0, SHOW_Z, 1.5, 1.3, 4.3) }
  })
  model('files/stage.glb', [0, 0, SHOW_Z], { shadow: false }) // the light under them and round their bays
  // Started from beside it: the cars have roofs, and nobody's head would fit under one.
  let sitting = -1, lastRev = -20, idleAt = 0
  const hopOut = () => {
    if (sitting < 0) return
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
  // Two guests out for a walk, moved by the game: she goes up and down the carpet, he goes round the Volt. Clear of the ropes, the pools and the cars.
  const stroll = (file, says, seconds, way) => {
    const thing = person(file, [way[0][0], 0, way[0][1]], 0, 'Walk')
    thing.path(way.map(([x, z]) => spot([x, 0, z])), seconds, { face: true })
    passion(thing, 'say hi', says)
  }
  stroll('files/npc-walk-a.glb', P.walkA, 12.5, [[-0.8, 5.9], [-0.8, 8.5], [-0.8, 10.8], [0, 11.5], [0.8, 10.8], [0.8, 8.5], [0.8, 5.9], [0, 5.2]])
  stroll('files/npc-walk-b.glb', P.walkB, 15, [[-9.6, 9.6], [-9.6, 6.6], [-9.1, 5.4], [-6.6, 5.3], [-6, 6.2], [-6, 8.1], [-6, 10], [-6.6, 10.9], [-9.1, 10.9]])
  const walkGuests = () => {
    const t = plot.time
    if (sitting < 0) return
    const c = SHOW[sitting], p = here()
    if (!p || Math.hypot(p[0] - c.x, p[2] - c.z) > 5) return hopOut() // walked away: the engine goes off
    if (t > idleAt) {
      idleAt = t + 0.95
      sound(c.idle, [c.x, 1, c.z], 0.32)
    }
  }

  // ---------------------------------------------------------------- The roof: the pool and the spring board
  let wet = false, dived = -100, swimCombo = 1, swimUntil = 0, lastShore = 0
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
    plot.say('The car show and the beach bar, five floors down.', 5)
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
  const playing = label([0, LEVEL.club + 3.2, 1.7], { size: 0.17, turn: 180 })
  const track = () => ((Number(plot.kept('dj')) || 0) % TRACKS.length + TRACKS.length) % TRACKS.length
  // Five bars of light behind the booth and four beams over the floor, all run from the shared clock so everyone sees one show.
  const bars = Array.from({ length: 5 }, (_, i) => box(-1.6 + i * 0.8, LEVEL.club + 0.35, 1.72, -1.2 + i * 0.8, LEVEL.club + 3.05, 1.76, { color: WHITE, glow: 1, solid: false }))
  const BEAM = 3.4
  const beams = Array.from({ length: 4 }, () => made.cone({ size: [1.1, BEAM, 1.1], color: WHITE, glow: 1.5, opacity: 0.16 }))
  let dropped = -100, dropWait = 0
  let musicOn = true
  const drop = () => {
    dropped = plot.time
    if (!musicOn) return
    sound('blast', [0, LEVEL.club + 1.5, 0.5], 0.85)
    for (let i = 1; i <= 10; i++) plot.after(i * 0.5, () => { if (musicOn) sound(i % 2 ? 'hit' : 'step', [0, LEVEL.club + 1.5, 0.5], 0.55) })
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
      b.set({ at: spot([x + BEAM * Math.sin(lean), LEVEL.club + 3.5 - BEAM * Math.cos(lean), -3.2]), turn: [0, quarter, lean * 180 / Math.PI], color: i % 2 ? GOLD : WHITE, glow: (0.45 + beat * (hot ? 4.2 : 1.1)) * (musicOn ? 1 : 0.2), opacity: (hot ? 0.38 : 0.12) * (musicOn ? 1 : 0.2) })
    })
    stageLamp.set({
      color: hot ? (Math.floor(t * 2) % 2 ? PINK : GOLD) : '#4a5160',
      at: spot([hot ? Math.sin(t * 2.4) * 1.1 : 0, LEVEL.club + 3.3, hot ? -2.6 + Math.cos(t * 1.9) * 0.7 : -2.6]),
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

  // ---------------------------------------------------------------- Dance floor: free. Coins for hitting the beat, more for a run.
  const onDance = p => !!p && floor === CLUB && Math.abs(p[0] + 1) < 3.2 && p[2] > -5.7 && p[2] < -0.7
  bothSides('DANCE FLOOR: press when the ring closes', [-1, LEVEL.club + 0.3, -5.85], { size: 0.15, color: PINK })
  const musicPost = post(-4.6, LEVEL.club, -1.2, TEAL, 0.7)
  const bindMusic = () => musicPost.use(musicOn ? 'club music off' : 'club music on', () => { musicOn = !musicOn; bindMusic() }, { reach: 1.4 })
  bindMusic()
  // Our own loop (tools/make-music.mjs), two beats to a second like the lights, for who is in the club. The sound card has its own clock:
  // so it sets off on a beat, and again every four rounds, in the silence at its seam. Its first beat is 23 ms in.
  let music = null, musicNext = 0
  const loopMusic = volume => plot.loop('files/club-loop.mp3', { at: spot([0, LEVEL.club + 1.6, 0.5]), volume, reach: 18 })
  loopMusic(0).stop() // fetches it, for later
  each(0.2, () => {
    const t = plot.time, wanted = () => musicOn && floor === CLUB && !!here()
    if (!wanted()) { music?.stop(); music = null; musicNext = 0 }
    else if (t > musicNext - 0.3) {
      const at = music ? musicNext : Math.ceil((t + 0.1) * 2) / 2
      musicNext = at + (music ? 96 : 24) // the first may have started late, still loading
      plot.after(at - 0.08 - t, () => { music?.stop(); music = wanted() ? loopMusic(0.3) : null })
    }
  })
  // The floor lights up on every beat, and a ring closes round the player's feet: press when it is as small as the disc.
  const DANCES = ['Groove', 'Kick Step', 'Running Man', 'Disco'], flat = { color: WHITE, glow: 3, shadow: false, visible: false }
  const floorLight = pad(-0.9, LEVEL.club + 0.03, -3.2, 6.2, 0.01, 4.8, { color: PINK, glow: 2.4, shadow: false })
  const feet = made.cylinder({ ...flat, size: [0.9, 0.012, 0.9], opacity: 0.5 })
  const ringLook = { ...flat, size: [1, 1, 0.05], turn: [90, 0, 0] }, closing = thrifty(plot.ring(ringLook), ringLook)
  let danceRun = 1, lastBeat = 0, danceInk = WHITE, streakShown = null
  const danceStep = (p, t) => {
    const beat = Math.floor(t * 2), part = t * 2 - beat, visible = onDance(p), scale = 2.6 - 1.6 * part, [x, , z] = spot(p), color = t * 2 > lastBeat + 0.5 ? WHITE : danceInk
    if (t * 2 > lastBeat + 4.5) danceRun = 1
    floorLight.set({ opacity: floor === CLUB ? 0.03 + 0.3 * (1 - part) ** 2 : 0, color: beat % 2 ? PINK : TEAL })
    feet.set({ visible, color, at: [x, LEVEL.club + 0.05, z] })
    closing.set({ visible, color, scale, at: [x, LEVEL.club + 0.07, z - scale / 2] })
    const streak = visible && danceRun > 1 ? `x${danceRun}` : null
    if (streak !== streakShown) plot.stat('Dance streak', streakShown = streak)
  }
  // One press counts for each beat, so pressing faster wins nothing.
  pad(-1, LEVEL.club, -3.2, 6, 0.2, 4.8).use('dance to the beat', () => {
    const p = here(), beat = Math.round(plot.time * 2), off = plot.time * 2 - beat, hit = off > -0.2 && off < 0.28
    if (!onDance(p) || beat === lastBeat) return
    lastBeat = beat
    danceRun = hit ? Math.min(8, danceRun + 1) : 1
    danceInk = hit ? GOLD : '#ff3b30'
    plot.act(DANCES[Math.max(0, (danceRun >> 1) - 1)])
    if (hit) return award(2 * danceRun, `dancing, x${danceRun}`, p)
    sound('tick', p, 0.3)
    plot.say(off < 0 ? 'Too early. Wait until the ring closes.' : 'Too late. Press as it closes.', 2)
  }, { reach: 1.2 })
  // ---------------------------------------------------------------- Roof volleyball and swim tricks (free; coins from the till)
  // The ball must clear the net and comes down on the disc. Alone you play the duck, which swims slower as the rally gets longer; who hits the
  // ball back from the other side takes its place. volley: a your points, b theirs, combo your hits in this rally, hit who hit last: 1 you, 2 they.
  const NET = -2.5, NET_TOP = LEVEL.pool + 2.05, WATER = LEVEL.pool + 0.95, LIFT = 3.6, FALL = 3.2
  box(NET - 0.01, NET_TOP - 0.75, -1.25, NET + 0.01, NET_TOP, 1.8, { picture: 'files/net.png', holes: true, glow: 0.4, shadow: false })
  const duck = made.model('props:rubber-duck', { fit: 1.2 }), volleyPad = made.cylinder({ size: [0.8, 0.02, 0.8], color: GOLD, glow: 2, opacity: 0.6, shadow: false })
  const scoreSides = [180, 0].map((turn, i) => label([NET, LEVEL.deck + 1.55, -0.5 + 0.06 * i], { size: 0.14, color: GOLD, turn }))
  let mySide = -1, launched = 0, pressed = -9, rivalUntil = -9, playedAt = -99, mark = [0, 0], from = mark, duckAt = [0, 0.3]
  const markBall = (x, z) => { mark = [x, z]; volleyPad.set({ at: spot([x, WATER + 0.02, z]) }) }
  /** Seconds in the air from this height. */
  const airTime = y => (LIFT + Math.sqrt(LIFT * LIFT + 2 * FALL * (y - WATER))) / FALL
  const launch = (hit, x, z) => {
    const y = Math.max(volley.y, WATER + 0.2), secs = airTime(y)
    launched = plot.time
    from = [volley.x, y, volley.z]
    Object.assign(volley, { y, vx: (x - volley.x) / secs, vz: (z - volley.z) / secs, air: true, last: launched, hit })
    markBall(x, z)
    sound('hit', [volley.x, y, volley.z], 0.5)
  }
  /** The ball floats on your side, for you to hit it off. */
  const newBall = () => {
    Object.assign(volley, { x: NET + mySide * 2.3, z: 0.3, air: false, combo: 0 })
    markBall(volley.x, volley.z)
    scoreSides.forEach(side => side(`YOU ${volley.a} – ${volley.b} ${plot.time < rivalUntil ? 'THEM' : 'DUCK'}`))
  }
  newBall()
  const point = mine => {
    const over = ++volley[mine ? 'a' : 'b'] > 4
    if (mine) award(clamp(2 * volley.combo, 2, 12) + (over ? 10 : 0), over ? 'a volleyball game' : 'a volleyball point', [volley.x, WATER, volley.z])
    plot.say(`${mine ? 'Your point' : volley.hit === 1 ? 'Into the net' : 'It fell on your side'}: ${volley.a} – ${volley.b}. ${over ? `You ${mine ? 'win' : 'lose'} the game.` : ''}`, 3)
    if (over) volley.a = volley.b = 0
    newBall()
  }
  volleyPad.use('hit the volleyball', () => { pressed = plot.time }, { reach: 2.2 })
  /** A press just too early still hits. You aim with your feet: the ball goes from you through where it is. */
  const playBall = (p, t) => {
    if (t - pressed > 0.4 || (volley.air && volley.hit === 1) || Math.hypot(volley.x - p[0], volley.y - p[1] - 1.1, volley.z - p[2]) > 2) return
    pressed = -9
    playedAt = t
    volley.combo++
    launch(1, NET - mySide * clamp(2.4 + (p[0] - volley.x) * mySide, 1.1, 4), clamp(volley.z + (volley.z - p[2]) * 1.4, -1, 1.6))
    plot.send({ k: 'volley', x: volley.x, y: volley.y, z: volley.z, vx: volley.vx, vz: volley.vz })
  }
  const trick = (why, at) => {
    if (plot.time < swimUntil) return
    swimCombo = swimUntil && plot.time < swimUntil + 8 ? Math.min(6, swimCombo + 1) : 1
    swimUntil = plot.time + 2.5
    award(Math.min(16, 3 * swimCombo), `${why}, x${swimCombo}`, at)
  }
  // One screen for the lift and every game. Each fills it, and with a back colour the game does not draw its world behind it: faster on a phone.
  const makeHud = () => (typeof plot.hud === 'function'
    ? plot.hud({ pixels: plot.me && plot.me.tall ? [720, 1280] : [1280, 720], back: '#0b0a10' })
    : null)
  let hud = makeHud()
  let hudTall = !!(plot.me && plot.me.tall)
  let GAME = ''
  let hudSince = -9, hudUp = false
  const setView = how => { if (typeof plot.view === 'function') plot.view(how) }
  const holdMe = on => { if (typeof plot.hold === 'function') plot.hold(!!on) }
  const shutHud = () => { if (hud && hud.on && typeof hud.close === 'function') hud.close() }
  /** Opens the screen for a game, after an E. What the player should know is on the screen itself: of two messages in one second only the first is shown. */
  const openScreen = (game, title) => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    taps = []; pointer = null
    GAME = game
    hud.open()
    holdMe(true)
  }

  // ---------------------------------------------------------------- Slot machines
  // The game host rolls every paid spin (plot.draw, odds in plot.json). Spins are then drawn from the machine's own reels until one pays
  // exactly that, and that one is shown. Nothing here decides what anybody wins.
  const makeSlots = (plot, sound) => {
    const TURN = Math.PI * 2, CREAM = '#fff6e8', INK = '#14060f', SAND = '#ffe2a6'
    // The rounds: what a go costs, and every prize with its chance in percent, as in plot.json. tools/slots/verify.mjs compares the two.
    // Line pays: what a line that pays n at a bet of 5 pays here, at most 100. Bet 20 uses the bet-10 scale so 70 and 90 can be shown.
    const TABLES = {
      25: { draw: 'slots-25', odds: [[100, 1.8, 'Top prize'], [50, 7, 'Huge win'], [40, 9, 'Big win'], [30, 11, 'Great win'], [25, 28.6, 'Bet back'], [20, 9, 'Good win'], [10, 6, 'Small win'], [0, 27.6, 'No win']] },
      50: { draw: 'slots-50', odds: [[100, 14, 'Top prize'], [90, 5, 'Big win'], [80, 6, 'Great win'], [70, 7, 'Good win'], [60, 8, 'Small win'], [50, 21, 'Bet back'], [0, 39, 'No win']] },
      100: { draw: 'slots-100', odds: [[100, 39, 'Top prize'], [90, 30, 'Big win'], [80, 21, 'Great win'], [70, 6, 'Good win'], [0, 4, 'No win']] },
    }
    const BETS = [5, 10, 20], ROUNDS = [5, 10, 20]
    const worth = (bet, n, times = 1) => Math.min(100, n * (bet === 20 ? 10 : bet) / 2 * times)
    /** The prizes of a round, the lowest first. */
    const ladder = cost => TABLES[cost].odds.map(o => o[0]).filter(Boolean).reverse()
    const LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1]]
    const LINE_INK = ['#ff3d7f', '#18b8a6', '#f29a1f', '#7a4df0', '#2f8cff', '#e0402a', '#1f9d4d', '#c43bd0', '#d9a400', '#0aa3c2']
    const GOLD = ['#fff3c4', '#e9b949', '#9a6a1c', '#f3d27a', '#7a4d10'], STEEL = ['#ffffff', '#b9c0cb', '#5d6573', '#dfe3ea', '#3c424d']
    const PAYS = [[10, 20, 50], [8, 20, 50], [6, 10, 20], [4, 8, 20], [4, 6, 10], [2, 6, 10], [2, 4, 8]]
    // art: the sheet and its first row. pays: coins for 3, 4 and 5 at a bet of 2, for the last symbols. mix: how often each is on a reel.
    // show: when the game tells what one spin won. sounds: turning, a stop, a win, something special, a great win. rain: what flies about
    // after a win. fills: a symbol can fill a reel. hot: a symbol with a light behind it.
    // look.shoulder: the left side of the cabinet, from the deck up.
    const MACHINES = {
      flamingo: {
        name: 'Flamingo Fizz', feature: 'respin', across: 5, lines: 10, bothWays: true, art: ['files/slots-a.webp', 0], wild: 'f', wildReels: [1, 2, 3], pays: PAYS, fills: true,
        symbols: [['f', 'Flamingo'], ['c', 'Pink fizz'], ['b', 'Champagne'], ['p', 'Pineapple'], ['s', 'Shades'], ['o', 'Pearl'], ['l', 'Lime'], ['t', 'Starfish']],
        mix: 'cc bb ppp ssss oooo lllll ttttt', gap: 0.16, speed: 26, show: 4.5, sounds: ['reel', 'reel-stop', 'bell', 'spring', 'gong'], tags: ['WILD', '10 LINES', 'BOTH WAYS'], rain: ['cbs'],
        look: { room: '#3a0f3f', body: ['#ff6fae', '#a3195c'], neon: '#ff5fb0', second: '#38e0cf', reel: ['#fffdf8', '#ffe6ee'], sign: 'Pacifico', round: 0.42, deck: ['#4a1a38', '#250b1d', '#0c0309'], key: '#6d2a52', button: ['#ff9db2', '#f0204e', '#a00b30'], shoulder: [[0, 40]] },
        rules: ['Three or more alike on a line pay, from the left or from the right.', 'A flamingo on reels 2, 3 or 4 is wild, fills its reel and stays for a respin, up to twice.'],
      },
      citrus: {
        name: 'Citrus Strip', feature: 'plain', across: 3, lines: 5, art: ['files/slots-a.webp', 2], wild: '23', pays: [[50], [10], [8], [6], [4], [2]],
        symbols: [['2', '2x'], ['3', '3x'], ['x', 'Lucky seven'], ['w', 'Watermelon'], ['c', 'Cherries'], ['o', 'Orange'], ['l', 'Lemon'], ['p', 'Pear']],
        mix: '2 3 x ww ccc ooo llll ppppp', gap: 0.24, speed: 20, kick: 0.24, big: 0.98, show: 2.6, sounds: ['reel', 'hit', 'bell', 'spring', 'coins'], tags: ['2x AND 3x WILD', '5 LINES'], rain: ['wcolp'],
        look: { room: '#0f5a4a', body: ['#ffd77a', '#a8480c'], neon: '#ffb02e', second: '#7be04a', reel: ['#fffef6', '#ffefc4'], sign: 'Righteous', round: 0.5, metal: STEEL, deck: ['#1f7a5f', '#0d4032', '#041a14'], key: '#d9541e', button: ['#e3ffb8', '#4fb52a', '#1c6b14'], shoulder: [[-20, 535], [84, 500], [84, 110], [92, 66], [112, 44]] },
        wide: { reels: [336, 134, 608, 369], lever: [1092, 424, 210] }, tall: { reels: [30, 226, 548, 468], lever: [650, 620, 240] },
        rules: ['Three alike on a line pay. 2x and 3x stand in for any fruit.', '2x doubles what its line pays and 3x triples it, up to 100 coins.'],
      },
      vault: {
        name: 'Vault 13', feature: 'hold', across: 5, lines: 0, art: ['files/slots-b.webp', 0], wild: '', lock: 'g', hot: ['g', '#3a2405', '#c98a1c'], pays: [],
        symbols: [['g', 'Coin'], ['b', 'Box'], ['w', 'Wheel'], ['p', 'Padlock'], ['k', 'Key'], ['d', 'Dial'], ['c', 'Camera'], ['s', 'Bars']],
        mix: 'ggg bbbb www ppp kk ddd cc s', gap: 0.16, speed: 30, show: 6, sounds: ['reel', 'step', 'coins', 'crack', 'blast'], rain: ['g', true],
        look: { room: '#2b313a', body: ['#99a2ae', '#3d444f'], neon: '#ff4a2e', second: '#ffb52e', reel: ['#39404b', '#1c2027'], sign: 'Black Ops One', round: 0.12, metal: STEEL, deck: ['#3a414c', '#1a1e25', '#07090c'], key: '#4d5663', button: ['#fff0b8', '#e5a51d', '#8a5608'], shoulder: [[-44, 535], [-44, 60], [-14, 14]] },
        wide: { side: [22, 140, 176, 400] },
        rules: ['Three coins or more lock and give three respins. Every new coin locks too, and gives three again.', 'The coins that are locked at the end say what you win. Enough for GRAND opens the vault at once.'],
      },
      desert: {
        name: 'Desert Crown', feature: 'free', across: 5, lines: 10, art: ['files/slots-b.webp', 2], wild: '', pays: PAYS, fills: true,
        symbols: [['c', 'Crown'], ['s', 'Scarab'], ['k', 'Black cat'], ['f', 'Falcon'], ['r', 'Ruby'], ['u', 'Jar'], ['l', 'Lotus'], ['p', 'Palm']],
        mix: 'cccc ssss kkk fff rrr uuu lll ppp', gap: 0.12, speed: 22, show: 6, sounds: ['reel', 'tick', 'chips', 'spring-low', 'gong'], tags: ['3 FREE SPINS', '10 LINES', 'FROM THE LEFT'], rain: ['crls', true],
        look: { room: '#1a1450', body: ['#19a79b', '#0a3f52'], neon: '#2ff0dc', second: '#ffc24a', reel: ['#fff6dc', '#ecca8c'], sign: 'Righteous', round: 0.2, deck: ['#1d2f6b', '#0e1538', '#05060f'], key: '#137a78', button: ['#fff3c4', '#e0962a', '#8a4a0c'], shoulder: [[-20, 535], [-20, 330], [16, 330], [16, 200], [52, 200], [52, 110], [92, 110], [92, 40]] },
        rules: ['Three or more alike on a line pay, from the left. Three crowns give 3 free spins.', 'One symbol then fills every reel it lands on.'],
      },
      bandit: {
        name: 'Wet Bandit', feature: 'grab', across: 5, lines: 10, art: ['files/slots-c.webp', 0], wild: 'b', wildReels: [1, 2, 3, 4], hot: ['b', '#3a0508', '#d0142c'], pays: PAYS,
        symbols: [['b', 'Bandit'], ['d', 'Diamond'], ['s', 'Loot'], ['w', 'Watch'], ['t', 'Torch'], ['u', 'Duck'], ['m', 'Umbrella'], ['g', 'Boots']],
        mix: 'dddd ssss www ttt uuuu mmm ggg', gap: 0.14, speed: 28, show: 4.5, sounds: ['reel', 'tick', 'coins', 'splash', 'gong'], tags: ['HE STEALS', '10 LINES', 'FROM THE LEFT'], rain: ['dsw'],
        look: { room: '#3a060c', body: ['#a01424', '#16040a'], neon: '#ff2a3c', second: '#ff7a5c', reel: ['#34101a', '#0c0306'], sign: 'Righteous', round: 0.3, metal: STEEL, deck: ['#3a0a12', '#170408', '#060102'], key: '#5a0f1a', button: ['#ffb0b8', '#d8102a', '#5a0410'], shoulder: [[-70, 535], [10, 260], [-40, 230], [30, 40]] },
        rules: ['Three or more alike on a line pay, from the left. The bandit is wild.', 'When he shows up he grabs one symbol. Every one of it on the reels turns into a bandit too.'],
      },
    }
    /** Numbers from a seed. */
    const dice = seed => () => {
      seed = (seed + 0x6d2b79f5) | 0
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    /** The symbols shuffled, no two alike next to each other. */
    const reelOf = (letters, roll) => {
      for (;;) {
        const pile = [...letters]
        for (let i = pile.length - 1; i > 0; i--) { const k = Math.floor(roll() * (i + 1)); [pile[i], pile[k]] = [pile[k], pile[i]] }
        if (pile.every((s, i) => s !== pile[(i + 1) % pile.length])) return pile
      }
    }
    Object.values(MACHINES).forEach((m, n) => {
      const roll = dice(977 * (n + 1)), letters = m.mix.replaceAll(' ', ''), { pays } = m
      m.reels = Array.from({ length: m.across }, (_, k) => reelOf(letters + (m.wildReels?.includes(k) ? m.wild : ''), roll))
      // Reels with one coin each, for what comes after coins have locked.
      if (m.lock) m.lean = m.reels.map(() => reelOf(letters.replaceAll(m.lock, '') + m.lock, roll))
      m.lines = LINES.slice(0, m.lines).map(rows => rows.slice(0, m.across))
      m.pays = Object.fromEntries(m.symbols.map(([letter], i) => [letter, pays[i + pays.length - m.symbols.length]]))
      m.cell = Object.fromEntries(m.symbols.map(([letter], i) => [letter, [i % 4, m.art[1] + Math.floor(i / 4)]]))
    })

    // ------------------------------ What a spin pays
    /** Every line that pays on this grid. */
    const lineWins = (m, grid, bet) => {
      const wins = [], wild = q => m.wild.includes(q)
      m.lines.forEach((rows, line) => {
        const on = rows.map((r, k) => grid[k][r])
        for (const back of m.bothWays ? [false, true] : [false]) {
          // Nothing but wilds counts as the best symbol.
          const row = back ? [...on].reverse() : on, lead = row.find(q => !wild(q)) ?? m.symbols[m.wild.length][0]
          let n = 0
          while (n < m.across && (row[n] === lead || wild(row[n]))) n++
          const pay = m.pays[lead]?.[n - 3]
          if (!pay || (back && n === m.across)) continue
          const times = row.slice(0, n).reduce((a, q) => a * (Number(q) || 1), 1)
          wins.push({ line, pay: worth(bet, pay, times), cells: Array.from({ length: n }, (_, i) => { const k = back ? m.across - 1 - i : i; return [k, rows[k]] }) })
        }
      })
      return wins
    }
    /** One turn of the reels. grows: a symbol that fills each reel it lands on. still: reels that it fills already. */
    const turn = (m, roll, bet, grows, still = [], reels = m.reels) => {
      const stops = reels.map((reel, k) => (still.includes(k) ? -1 : Math.floor(roll() * reel.length)))
      const grid = reels.map((reel, k) => [0, 1, 2].map(r => (stops[k] < 0 ? grows : reel[(stops[k] + r) % reel.length])))
      const fresh = stops.flatMap((at, k) => (at >= 0 && grid[k].includes(grows) ? [k] : []))
      const full = grid.map((col, k) => (fresh.includes(k) ? [grows, grows, grows] : col))
      return { reels, stops, grid, full, grows, fresh, wins: lineWins(m, full, bet) }
    }
    /** Where a symbol is: [reel, row]. */
    const where = (grid, letter) => grid.flatMap((col, k) => col.flatMap((q, r) => (q === letter ? [[k, r]] : [])))
    // Each feature plays a whole spin and gives its steps.
    const FEATURES = {
      plain: (m, roll, bet) => [turn(m, roll, bet)],
      respin: (m, roll, bet) => {
        const steps = [], held = []
        for (let go = 0; go < 3; go++) {
          const step = turn(m, roll, bet, m.wild, held)
          steps.push({ ...step, says: go ? 'Respin' : '' })
          if (!step.fresh.length) break
          held.push(...step.fresh)
        }
        return steps
      },
      free: (m, roll, bet) => {
        const first = turn(m, roll, bet), cells = where(first.grid, 'c')
        if (cells.length < 3) return [first]
        const [big, name] = m.symbols[1 + Math.floor(roll() * 7)]
        first.wins.push({ cells, pay: 0 })
        return [{ ...first, big, rest: 1.3 }, ...[1, 2, 3].map(i => ({ ...turn(m, roll, bet, big), gap: 0.07, rest: 0.45, says: `Free spin ${i} of 3. ${name} fills its reels` }))]
      },
      grab: (m, roll, bet) => {
        const step = turn(m, roll, bet), { grid } = step, [from] = where(grid, m.wild), others = grid.flat().filter(q => q !== m.wild)
        if (!from) return [step]
        const loot = others[Math.floor(roll() * others.length)], full = grid.map(col => col.map(q => (q === loot ? m.wild : q)))
        // fresh: something to show, but no reel is filled.
        return [{ ...step, full, from, loot: where(grid, loot), fresh: [-1], wins: lineWins(m, full, bet), tells: `He grabs: ${m.symbols.find(q => q[0] === loot)[1]}` }]
      },
      hold: (m, roll, bet, cost) => {
        const prizes = ladder(cost), steps = []
        let held = [], left = 1
        while (left) {
          const more = steps.length && { first: 0.3, gap: 0.02, rest: 0.3, says: `Respins left: ${left}` }, step = turn(m, roll, bet, '', [], more ? m.lean : m.reels)
          const grid = step.grid.map((col, k) => col.map((q, r) => (held.includes(k * 3 + r) ? m.lock : q))), cells = where(grid, m.lock), n = cells.length, fresh = n > held.length
          left = n < 3 || n > prizes.length + 1 ? 0 : fresh ? 3 : left - 1
          const pay = !left && n > 2 ? prizes[Math.min(n - 3, prizes.length - 1)] : 0
          steps.push({ ...step, grid, held, ...more, wins: pay || (fresh && n > 2) ? [{ cells, pay }] : [] })
          held = cells.map(([k, r]) => k * 3 + r)
        }
        return steps
      },
    }
    const play = (m, seed, bet, cost) => FEATURES[m.feature](m, dice(seed), bet, cost).map(q => ({ first: 0.4, gap: m.gap, rest: 0.7, ...q, pay: q.wins.reduce((a, w) => a + w.pay, 0) }))
    const paid = steps => steps.reduce((a, q) => a + q.pay, 0)
    const LAND = 0.34, SETTLE = 0.16, GROW = 0.4
    /** The seconds these steps take. */
    const lasts = steps => steps.reduce((a, q) => a + q.first + SETTLE + q.gap * (q.stops.filter(k => k >= 0).length - 1) + (q.fresh.length ? GROW : 0) + (q.wins.length ? q.rest : 0.05), 0)
    /** Puts spins away to find a go in: none that takes too long, and no free spins that come to nothing. */
    const stockUp = tries => {
      for (let i = 0; i < tries && s.pool.length < 4000; i++) {
        const seed = Math.floor(Math.random() * 4294967296) | 0, steps = play(s.m, seed, s.bet, s.bet * s.spins), pay = paid(steps)
        if (lasts(steps) < 7.5 && (pay || !steps[0].big)) s.pool.push({ seed, pay })
      }
    }
    /** Takes spins at random: winning ones until they pay exactly what was rolled, then others, each at any place in the round. */
    const findGo = () => {
      const { n } = offer()
      let go = [], rest = s.coins
      for (let i = 0; i < 20000; i++) {
        const q = s.pool[Math.floor(Math.random() * s.pool.length)]
        if (go.includes(q) || (rest ? !q.pay || q.pay > rest : q.pay)) continue
        go.splice(Math.floor(Math.random() * (go.length + 1)), 0, q); rest -= q.pay
        if (go.length < n) { if (rest && !s.pool.some(p => p.pay && p.pay <= rest)) { go = []; rest = s.coins } continue }
        if (!rest) { s.pool = s.pool.filter(q => !go.includes(q)); return go.flatMap((q, spin) => play(s.m, q.seed, s.bet, s.bet * s.spins).map(step => ({ ...step, spin }))) }
        go = []; rest = s.coins
      }
    }

    // ------------------------------ The machine somebody sits at
    const s = { m: null, clock: 0, i: 0, rate: 1, quick: false, pressed: -9 }
    let pointer = null, taps = [], layers = null
    const sheets = {}, fonts = {}
    for (const f of new Set(Object.values(MACHINES).map(m => m.look.sign))) plot.font?.(f, family => { if (family) { fonts[f] = family; layers = null } })
    const loadArt = m => {
      const [file] = m.art
      if (!(file in sheets)) { sheets[file] = null; plot.picture?.(file, img => { sheets[file] = img; layers = null }) }
    }
    const ding = (name, volume = 0.5) => sound(name, s.at, volume)
    const sit = (id, at, bet = BETS[0]) => {
      const m = MACHINES[id], roll = dice(id.length * 71 + 5)
      loadArt(m); layers = null; pointer = null
      const stops = m.reels.map(reel => Math.floor(roll() * reel.length))
      Object.assign(s, { m, at, wide: { ...WIDE, ...m.wide }, tall: { ...TALL, ...m.tall }, bet, spins: 5, pool: [], mode: 'idle', last: plot.time, steps: [], coins: 0, meter: 0, spent: 0, won: 0, result: null, demo: false, info: false, hurry: false, grab: null, pulled: -9, free: false })
      s.view = m.reels.map((reel, k) => [0, 1, 2].map(r => reel[(stops[k] + r) % reel.length]))
      s.cols = stops.map(pos => ({ pos, mode: 'still' }))
      s.line = s.free ? offer().says : `${offer().many} for ${offer().cost} coins. Or press − for free play`
    }
    /** What a go is now: n spins, for cost coins in all, on this table. show: seconds until the game tells the win. */
    const offer = () => { const n = s.spins, cost = s.bet * n, many = `${n} spins`; return { n, cost, many, t: TABLES[cost], show: 6, says: s.free ? 'Free play: no coins, nothing to win. + plays for coins' : `${many} for ${cost} coins in all. One prize is rolled for all ${n}.` } }
    const change = (bet, spins = s.spins) => {
      if (s.mode !== 'idle' || !BETS.includes(bet)) return
      if (!TABLES[bet * spins]) spins = 5
      Object.assign(s, { bet, spins, pool: [], steps: [], result: null, meter: 0, demo: false }); s.line = offer().says
      ding('tick', 0.4)
    }
    /** Below the lowest bet is free play: the same odds, nothing paid or won, and no question. */
    const nextBet = by => {
      if (s.mode !== 'idle') return
      if (s.free ? by > 0 : by < 0 && s.bet === BETS[0]) { s.free = !s.free; change(s.bet) } else if (!s.free) change(BETS[BETS.indexOf(s.bet) + by])
    }
    /** Spins in steps of 5, only as far as a table exists. 5 is the floor. */
    const nextSpins = by => {
      if (s.mode !== 'idle') return
      const ways = ROUNDS.filter(k => TABLES[s.bet * k]), n = ways[ways.indexOf(s.spins) + by]
      if (n) change(s.bet, n)
    }
    /** The till must hold the top prize. */
    const shut = () => !s.free && plot.till < 100
    const WHY = { no: 'No bet placed.', short: 'Not enough coins.', till: 'The house is refilling. Nothing was paid.', enough: 'You have won all you may this hour.', soon: 'One moment, then spin again.', where: 'Stand on the plot to play.' }
    const spin = () => {
      if (!s.m || s.info) return
      s.pressed = s.clock
      if (s.mode === 'play') { s.held = true; if (s.stage === 'wait') startStep(s.i + 1); else s.hurry = true; return }
      if (s.mode !== 'idle' || shut()) return
      const { t, says, show } = offer(), asked = s.asked = {}
      if (typeof plot.draw !== 'function') { s.line = 'Reload the page to play.'; return }
      // The owner gets spins to look at: nothing is paid or won.
      const demo = () => { let u = Math.random() * 100; begin((t.odds.find(o => (u -= o[1]) < 0) ?? t.odds.at(-1))[0], true) }
      if (s.free || s.owner) return demo()
      s.mode = 'ask'; s.result = null; s.line = says
      plot.draw(t.draw, r => {
        if (s.mode !== 'ask' || s.asked !== asked) return
        if (r.ok) return begin(r.coins, false)
        if (r.why === 'yours') { s.owner = true; return demo() }
        s.mode = 'idle'; s.line = WHY[r.why] ?? 'No spin this time.'
      }, { show })
    }
    /** The game tells the prize of a round after 6 seconds, whatever is still to come. */
    const told = () => s.mode === 'play' && offer().n > 1 && plot.time > s.due + 0.4
    const allIn = () => told() && s.meter >= s.coins
    const nextRound = () => { finish(); spin() }
    const noCoins = () => (s.free ? 'FREE PLAY' : 'DEMO')
    const begin = (coins, demo) => {
      Object.assign(s, { mode: 'find', steps: [], result: null, held: false, coins, demo, meter: 0, line: demo ? noCoins() : 'Good luck', pulled: s.clock, due: plot.time + offer().show - 0.4 })
      if (!demo) s.spent += offer().cost
      s.cols = s.cols.map(c => ({ ...c, mode: 'run', from: s.clock, stop: Infinity }))
      ding('lever', 0.6); ding(s.m.sounds[0], 0.45)
    }
    const startStep = i => {
      const step = s.steps[i]
      let n = 0
      if (step.spin !== s.steps[i - 1]?.spin) s.hurry = false
      // A spin alone has to end before the game tells the win.
      Object.assign(s, { i, mode: 'play', stage: 'reels', since: s.clock, rate: offer().n > 1 ? 1.4 : Math.max(1, lasts(s.steps.slice(i)) / Math.max(0.2, s.due - plot.time)) })
      s.line = [offer().n > 1 && `Spin ${step.spin + 1} of ${offer().n}`, step.says].filter(Boolean).join('. ') || s.line
      s.cols = s.cols.map((c, k) => {
        if (step.stops[k] < 0) return { pos: 0, mode: 'still' }
        return { pos: c.pos, reel: step.reels[k], mode: 'run', from: i ? s.clock : c.from, stop: s.clock + step.first + step.gap * n++, target: step.stops[k] }
      })
      if (i) ding(s.m.sounds[0], 0.35)
    }
    const finish = () => {
      if (!s.result) award()
      s.mode = 'idle'
      s.line = `${s.demo ? `${noCoins()}  ` : ''}${s.result.name}${s.coins ? `: ${s.coins} coins${s.result.big || s.free ? '' : ', what you paid'}` : ''}`
    }
    const award = () => {
      const { t, cost } = offer(), name = t.odds.find(o => o[0] === s.coins)[2]
      if (!s.demo) s.won += s.coins
      Object.assign(s, { meter: s.coins, result: { coins: s.coins, name, at: s.clock, big: s.coins > cost } })
      if (s.coins === 100 || s.coins >= cost * 10) { ding(s.m.sounds[4], 0.7); ding('level-up', 0.6) } else if (s.coins > cost) ding('coins', 0.6)
    }
    const tick = () => {
      const real = Math.min(0.1, Math.max(0, plot.time - s.last))
      s.last = plot.time
      const dt = real * (s.mode === 'play' ? s.rate * (s.hurry ? 3 : s.quick ? 1.7 : 1) : 1)
      s.clock += dt
      const m = s.m
      if (s.mode === 'idle' || s.mode === 'ask') stockUp(60)
      if (s.mode === 'find') {
        stockUp(1500)
        const steps = findGo()
        if (steps) { s.steps = steps; startStep(0) } else s.pool.splice(0, 500)
      }
      s.cols.forEach((c, k) => {
        const size = (c.reel ?? m.reels[k]).length
        if (c.mode === 'run') {
          c.pos -= m.speed * Math.min(1, (s.clock - c.from) / 0.18) * dt
          if (s.clock >= c.stop - LAND) { c.mode = 'land'; c.from = c.stop - LAND }
        }
        if (c.mode === 'land') {
          const x = (s.clock - c.from) / LAND, y = (s.clock - c.from - LAND) / SETTLE
          c.pos = x < 1 ? c.target + 4.4 * (1 - x) ** 2 : c.target - (m.kick ?? 0.11) * Math.sin(Math.PI * Math.min(1, y))
          if (x >= 1 && !c.told) { c.told = true; if (s.steps[s.i].gap > 0.05 || k === m.across - 1) ding(m.sounds[1], 0.5) }
          if (y >= 1) { c.pos = c.target; c.mode = 'still'; s.view[k] = s.steps[s.i].grid[k] }
        }
        c.pos = ((c.pos % size) + size) % size
      })
      if (s.mode !== 'play') return
      const step = s.steps[s.i], been = s.clock - s.since
      const to = stage => { s.stage = stage; s.since = s.clock; if (stage === 'wins') scored(step) }
      if (s.stage === 'reels' && s.cols.every(c => c.mode === 'still')) {
        if (step.fresh.length) { to('grow'); ding(m.sounds[3], 0.4); s.line = step.tells ?? s.line } else to('wins')
      } else if (s.stage === 'grow' && been > GROW) {
        s.view = step.full; to('wins')
      } else if (s.stage === 'wins' && been > (step.wins.length ? step.rest : 0.05)) {
        const next = s.steps[s.i + 1]
        if (!next) finish(); else if (next.spin === step.spin || s.hurry || s.held) startStep(s.i + 1); else s.stage = 'wait'
      }
      if (s.stage === 'wait' && allIn() && !s.result) award()
    }
    const scored = step => { s.meter += step.pay; if (step.wins.length) ding(s.m.sounds[step.pay ? 2 : 3], 0.4) }

    // ------------------------------ Drawing. Everything is laid out in 1280 x 720, or 720 x 1280 on an upright phone.
    const WIDE = { W: 1280, H: 720, sign: [330, 14, 620, 104], reels: [232, 134, 816, 369], deck: 551, lever: [1156, 404, 170], spin: [640, 634, 104, 58], less: [70, 592, 68, 88], bet: [142, 592, 84, 88], more: [230, 592, 68, 88], fewer: [306, 592, 60, 88], five: [370, 592, 88, 88], extra: [462, 592, 60, 88], win: [758, 592, 104, 88], visit: [868, 592, 104, 88], info: [980, 592, 78, 88], quick: [1064, 592, 82, 88], cost: [334, 573, 17, 376], line: [640, 534], side: [40, 170, 150, 320] }
    const TALL = { W: 720, H: 1280, sign: [60, 26, 600, 150], reels: [30, 226, 660, 468], deck: 880, tall: true, spin: [360, 1136, 150, 84], less: [30, 920, 100, 96], bet: [138, 920, 164, 96], more: [310, 920, 100, 96], fewer: [440, 920, 68, 96], five: [512, 920, 106, 96], extra: [622, 920, 68, 96], win: [30, 1036, 164, 88], visit: [526, 1036, 164, 88], info: [30, 1140, 130, 88], quick: [560, 1140, 130, 88], cost: [360, 901, 24, 660], line: [360, 734], side: [60, 766, 600, 96] }
    const rounded = (c, x, y, w, h, r) => {
      c.beginPath(); c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath()
    }
    const fade = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([at, colour]) => g.addColorStop(at, colour)); return g }
    /** The metal of this machine. */
    const gold = (c, y0, y1) => fade(c, 0, y0, 0, y1, ...(s.m.look.metal ?? GOLD).map((colour, i) => [[0, 0.3, 0.55, 0.75, 1][i], colour]))
    const plate = (c, [x, y, w, h], r, fill, edge = 3) => {
      rounded(c, x, y, w, h, r); c.fillStyle = fill; c.fill()
      if (edge) { c.lineWidth = edge; c.strokeStyle = gold(c, y, y + h); c.stroke() }
    }
    const text = (c, what, x, y, size, colour, { font = fonts.Righteous, align = 'center', most } = {}) => {
      c.font = `${size}px ${font}, Arial, sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'
      c.fillText(what, x, y, most)
    }
    const symbol = (c, m, letter, x, y, size, soft) => {
      const art = sheets[m.art[0]], [col, row] = m.cell[letter], cell = art && art.width / 4 // a phone gets a smaller sheet
      if (art) {
        // Smeared, at speed.
        if (soft) c.globalAlpha = 0.34
        for (const d of soft ? [-2, -1, 0, 1, 2] : [0]) c.drawImage(art, col * cell, row * cell, cell, cell, x - size / 2, y - size / 2 + d * size * 0.09, size, size)
        if (soft) c.globalAlpha = 1
      } else text(c, m.symbols.find(q => q[0] === letter)[1], x, y, size * 0.2, m.look.neon)
    }
    /** A neon tube along whatever path was just made. */
    const tube = (c, colour, w) => {
      c.save(); c.lineJoin = 'round'; c.shadowColor = colour; c.shadowBlur = w * 5
      c.strokeStyle = colour; c.lineWidth = w; c.stroke(); c.stroke()
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = w * 0.35; c.stroke(); c.restore()
    }
    /** The left side of a shape, from the bottom up, and the same mirrored. */
    const slab = (c, W, left, fill) => {
      c.beginPath(); for (const [x, y] of [...left, ...left.map(([x, y]) => [W - x, y]).reverse()]) c.lineTo(x, y)
      c.closePath(); c.fillStyle = fill; c.fill()
    }
    /** All that stands still: the room, the cabinet, its sign and its deck. Painted once. */
    const paintCabinet = (c, L, m) => {
      const { look } = m, [x, y, w, h] = L.reels, [sx, sy, sw, sh] = L.sign, { tall } = L
      c.fillStyle = fade(c, 0, 0, 0, L.H, [0, look.room], [1, look.deck[2]]); c.fillRect(0, 0, L.W, L.H)
      const roll = dice(41)
      for (let i = 0; i < 46; i++) {
        const bx = roll() * L.W, by = roll() * L.H * 0.8, r = 8 + roll() * 34
        const g = c.createRadialGradient(bx, by, 0, bx, by, r)
        g.addColorStop(0, i % 3 ? look.neon : look.second); g.addColorStop(1, 'rgba(0,0,0,0)')
        c.globalAlpha = 0.1 + roll() * 0.18; c.fillStyle = g; c.fillRect(bx - r, by - r, r * 2, r * 2)
      }
      c.globalAlpha = 1
      // The body, wider at the deck as it comes towards you.
      const inX = tall ? 8 : 196, out = tall ? 0 : 60
      slab(c, L.W, [[out, L.H], ...look.shoulder.map(([dx, dy]) => [inX + dx * (tall ? 0.3 : 1), sy + dy])], fade(c, inX, 0, L.W - inX, 0, ...[1, 0, 1, 0, 1].map((n, i) => [[0, 0.12, 0.5, 0.88, 1][i], look.body[n]])))
      c.lineWidth = 5; c.strokeStyle = gold(c, sy, L.H); c.stroke()
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x - (tall ? 14 : 28), sy + 50, w + (tall ? 28 : 56), L.deck - sy - 60)
      for (const side of [-1, 1]) {
        const tx = x + w / 2 + side * (w / 2 + (tall ? 18 : 24))
        c.beginPath(); c.moveTo(tx, y + 4); c.lineTo(tx, y + h - 4); c.lineCap = 'round'; tube(c, side < 0 ? look.neon : look.second, tall ? 5 : 7)
      }
      // The sign.
      plate(c, L.sign, sh * look.round, gold(c, sy, sy + sh), 0)
      plate(c, [sx + 7, sy + 7, sw - 14, sh - 14], sh * (look.round - 0.06), fade(c, 0, sy, 0, sy + sh, [0, look.deck[1]], [1, look.deck[2]]), 0)
      const size = sh * 0.56, cx = L.W / 2, cy = sy + sh * 0.52, font = fonts[look.sign], most = sw - 136 - sh * 0.76
      c.save(); c.shadowColor = look.neon; c.shadowBlur = 26
      text(c, m.name, cx, cy, size, look.neon, { font, most }); text(c, m.name, cx, cy, size, look.neon, { font, most })
      c.shadowBlur = 0; text(c, m.name, cx, cy - 1, size, '#fff0f8', { font, most }); c.restore()
      symbol(c, m, m.symbols[0][0], sx + 58, cy, sh * 0.76); symbol(c, m, m.symbols[1][0], sx + sw - 58, cy, sh * 0.76)
      // The frame round the reels.
      plate(c, [x - 14, y - 14, w + 28, h + 28], 20, gold(c, y - 14, y + h + 14), 0); plate(c, [x - 5, y - 5, w + 10, h + 10], 12, INK, 0)
      // The deck you lean on.
      const d = L.deck, side = tall ? 8 : 176
      slab(c, L.W, [[tall ? 0 : 40, L.H], [side, d]], fade(c, 0, d, 0, L.H, [0, look.deck[0]], [0.12, look.deck[1]], [1, look.deck[2]]))
      c.fillStyle = gold(c, d - 3, d + 3); c.fillRect(side, d - 3, L.W - side * 2, 6)
      for (const b of [L.bet, L.win, L.visit]) plate(c, b, 12, '#050104')
      const [px, py, pw, ph] = L.side, mid = px + pw / 2
      if (m.lock) return // its prizes are there, drawn as they light up
      if (tall) return text(c, ['TOP PRIZE 100 COINS', ...m.tags.slice(1)].join('   ·   '), mid, py + ph / 2, 25, SAND, { most: pw })
      plate(c, L.side, 16, 'rgba(12,3,9,0.82)')
      text(c, 'TOP PRIZE', mid, py + 34, 20, SAND); text(c, '100', mid, py + 84, 62, '#ffffff'); text(c, 'COINS', mid, py + 126, 20, SAND)
      symbol(c, m, m.symbols[0][0], mid, py + 192, 84)
      m.tags.forEach((tag, i) => text(c, tag, mid, py + 245 + i * 27, 19 - i * 2, i ? SAND : look.neon, { most: pw - 16 }))
    }
    /** What lies over the reels: glass. */
    const paintGlass = (c, L) => {
      const [x, y, w, h] = L.reels, { across, look: { deck: [, , dark], metal = GOLD } } = s.m
      c.fillStyle = fade(c, 0, y, 0, y + h, ...['b8', '33', '00', '00', '33', 'b8'].map((clear, i) => [[0, 0.13, 0.3, 0.7, 0.87, 1][i], dark + clear])); c.fillRect(x, y, w, h)
      for (let k = 0; k <= across; k++) {
        const lx = x + k * w / across
        c.fillStyle = fade(c, lx - 9, 0, lx + 9, 0, [0, `${dark}00`], [0.4, `${dark}bf`], [0.5, metal[1]], [0.6, `${dark}bf`], [1, `${dark}00`]); c.fillRect(Math.max(x, lx - 9), y, 18, h)
      }
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.beginPath(); c.moveTo(x + w * 0.05, y); c.lineTo(x + w * 0.3, y); c.lineTo(x + w * 0.08, y + h); c.lineTo(x - w * 0.17, y + h); c.closePath()
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, 'rgba(255,255,255,0.2)'], [1, 'rgba(255,255,255,0.02)']); c.fill(); c.restore()
    }
    const layer = (L, k, paint) => {
      const canvas = new OffscreenCanvas(Math.round(L.W * k), Math.round(L.H * k)), c = canvas.getContext('2d')
      c.scale(k, k); paint(c)
      return canvas
    }
    const middle = (L, k, r) => { const [x, y, w, h] = L.reels; return [x + (k + 0.5) * w / s.m.across, y + (r + 0.5) * h / 3] }
    /** A symbol that fills its reel, from where it landed. */
    const drawGrown = (c, L, m, k, letter, grown) => {
      const [x, y, w, h] = L.reels, cw = w / m.across, [mx, my] = middle(L, k, Math.max(0, s.view[k].indexOf(letter)))
      const h0 = h / 3, now = h0 + (h - h0) * grown, cy = my + (y + h / 2 - my) * grown
      c.fillStyle = fade(c, 0, cy - now / 2, 0, cy + now / 2, [0, m.look.neon], [0.5, '#fff0f7'], [1, m.look.second]); c.fillRect(x + k * cw, cy - now / 2, cw, now)
      symbol(c, m, letter, mx, cy - now * 0.04, Math.min(cw * 1.02, h0 * 1.02) * (1 + grown * 0.22 + Math.sin(s.clock * 5) * 0.02 * grown))
      if (letter === m.wild) for (const [dx, dy, ink] of [[-3, 0, INK], [3, 0, INK], [0, 4, INK], [0, -3, INK], [0, 0, '#fff3c4']]) text(c, 'WILD', mx + dx, cy + now * 0.5 - 24 + dy, 30 + grown * 6, ink)
    }
    const drawReels = (c, L, m) => {
      const [x, y, w, h] = L.reels, cw = w / m.across, ch = h / 3, size = Math.min(cw, ch) * (m.big ?? 0.86)
      const step = s.steps[s.i], playing = s.mode === 'play', grow = playing && s.stage === 'grow' ? Math.min(1, (s.clock - s.since) / GROW) : 0
      const [bright, dark, light] = m.hot ?? []
      const put = (letter, k, r) => {
        const [mx, my] = middle(L, k, r), hot = letter === bright
        if (hot) { c.fillStyle = fade(c, 0, my - ch / 2, 0, my + ch / 2, [0, dark], [0.5, light], [1, dark]); c.fillRect(mx - cw / 2, my - ch / 2, cw, ch) }
        symbol(c, m, letter, mx, my, size * (hot ? 1.06 + 0.04 * Math.sin(s.clock * 6 + k) : 1))
      }
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, m.look.reel[1]], [0.5, m.look.reel[0]], [1, m.look.reel[1]]); c.fillRect(x, y, w, h)
      s.cols.forEach((col, k) => {
        if (col.mode === 'still') {
          const [lead] = s.view[k], whole = m.fills && s.view[k].every(q => q === lead), fresh = playing && s.stage === 'grow' && step.fresh.includes(k)
          if (whole || fresh) drawGrown(c, L, m, k, whole ? lead : step.grows, whole ? 1 : 1 - (1 - grow) ** 3); else s.view[k].forEach((letter, r) => put(letter, k, r))
          return
        }
        const reel = col.reel ?? m.reels[k], first = Math.floor(col.pos), part = col.pos - first, soft = col.mode === 'run' && s.clock - col.from > 0.12
        for (let r = 0; r <= 3; r++) symbol(c, m, reel[(first + r) % reel.length], x + (k + 0.5) * cw, y + (r + 0.5 - part) * ch, size, soft)
        for (const i of step?.held ?? []) if (Math.floor(i / 3) === k) put(m.lock, k, i % 3)
      })
      // The thief runs to everything he takes.
      if (grow && step.loot) for (const [k, r] of step.loot) { const [k0, r0] = step.from, u = Math.min(1, grow * 1.3); put(m.wild, k0 + (k - k0) * u, r0 + (r - r0) * u) }
      c.restore()
    }
    /** What every number of locked coins pays. */
    const drawLadder = (c, L, m) => {
      const [x, y, w, h] = L.side, prizes = ladder(s.bet * s.spins), many = prizes.length, step = s.steps[s.i]
      const locked = step ? s.cols.flatMap((col, k) => [0, 1, 2].filter(r => (col.mode === 'still' ? s.view[k][r] === m.lock : step.held.includes(k * 3 + r)))).length : 0
      prizes.forEach((coins, i) => {
        const past = Math.min(locked, many + 2) - 3 - i, name = ['GRAND', 'MAJOR', 'MINI'][many - 1 - i] ?? 'COINS'
        const b = L.tall ? [x + i * w / many, y, w / many - 5, h] : [x, y + h - (i + 1) * h / many, w, h / many - 5], [bx, by, bw, bh] = b, ink = past ? CREAM : INK
        // The next one up blinks while there are respins.
        plate(c, b, 8, !past ? m.look.second : past === -1 && s.mode === 'play' && Math.sin(s.clock * 12) > 0 ? '#a3301c' : m.look.deck[past > 0 ? 0 : 1], 2)
        text(c, `${i + 3} ${name}`, bx + bw / 2, by + bh * 0.26, bh * 0.28, ink, { most: bw - 10 }); text(c, String(coins), bx + bw / 2, by + bh * 0.68, bh * 0.5, ink, { most: bw - 10 })
      })
    }
    /** The lines that paid: all together first, then one after the other. */
    const drawWins = (c, L) => {
      // At rest the last grid is on the reels, so only a win on that one can be shown.
      const live = s.mode === 'play' && (s.stage === 'wins' || s.stage === 'wait'), step = live ? s.steps[s.i] : s.mode === 'idle' && s.result?.coins ? s.steps.at(-1) : null
      if (!step?.wins.length) return
      const { across, lines, look } = s.m, [x, y, w, h] = L.reels, cw = w / across, ch = h / 3, since = live ? 0 : s.clock - s.result.at
      const shown = since < 1.4 ? step.wins : [step.wins[Math.floor((since - 1.4) / 1.1) % step.wins.length]]
      const lit = new Set(shown.flatMap(q => q.cells.map(([k, r]) => k * 3 + r)))
      c.fillStyle = `${look.deck[2]}80`
      for (let k = 0; k < across; k++) for (let r = 0; r < 3; r++) if (!lit.has(k * 3 + r)) c.fillRect(x + k * cw, y + r * ch, cw, ch)
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = c.lineJoin = 'round'
      const beat = 0.6 + 0.4 * Math.sin(s.clock * 9)
      for (const q of shown) {
        const ink = LINE_INK[q.line] ?? look.second
        c.beginPath(); lines[q.line]?.forEach((r, k) => { const [px, py] = middle(L, k, r); if (k) c.lineTo(px, py); else { c.moveTo(x, py); c.lineTo(px, py) } if (k === across - 1) c.lineTo(x + w, py) })
        c.globalAlpha = 0.35; c.strokeStyle = ink; c.lineWidth = 16; c.stroke()
        c.globalAlpha = 1; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.stroke()
        for (const [k, r] of q.cells) { rounded(c, x + k * cw + 8, y + r * ch + 6, cw - 16, ch - 12, 12); c.globalAlpha = beat; c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); c.globalAlpha = 1 }
      }
      c.restore()
      if (live && step.big) {
        plate(c, [x + w / 2 - 190, y + 14, 380, h - 28], 24, look.deck[1], 5); symbol(c, s.m, step.big, x + w / 2, y + h * 0.44, h * 0.72 * Math.min(1, (s.clock - s.since) / 0.3))
        text(c, '3 FREE SPINS', x + w / 2, y + h - 50, 40, look.second)
      } else if (shown.length === 1 && shown[0].pay) {
        const q = shown[0], [px, py] = middle(L, q.cells.at(-1)[0], q.cells.at(-1)[1])
        plate(c, [px - 34, py + ch * 0.2, 68, 36], 18, INK, 0); text(c, `+${q.pay}`, px, py + ch * 0.2 + 19, 26, '#ffe08a')
      }
    }
    const drawBulbs = (c, L) => {
      const [x, y, w, h] = L.sign, n = 26, party = s.result?.big && s.clock - s.result.at < 3, r = h * 0.42
      const run = Math.floor(s.clock * (party ? 12 : s.mode === 'play' || s.mode === 'find' ? 7 : 2.5))
      for (let i = 0; i < n; i++) {
        const bx = x + r + (i % (n / 2)) * (w - r * 2) / (n / 2 - 1), by = i < n / 2 ? y + 3.5 : y + h - 3.5, on = (i + run) % 3 === 0 || (party && run % 2)
        if (on) { c.fillStyle = 'rgba(255,214,120,0.35)'; c.beginPath(); c.arc(bx, by, 11, 0, TURN); c.fill() }
        c.fillStyle = on ? '#fffbe6' : '#8a5a1c'; c.beginPath(); c.arc(bx, by, 4.6, 0, TURN); c.fill()
      }
    }
    /** The arm on the right. It comes down towards you, so the ball grows. */
    const drawLever = (c, L) => {
      const [x, y, long] = L.lever, since = s.clock - s.pulled
      s.pull = s.grab ? Math.min(1, Math.max(0, (pointer[1] - s.grab[1]) / 190)) : since < 0.16 ? since / 0.16 : Math.exp((0.16 - since) * 5) * Math.cos((since - 0.16) * 13)
      const a = s.pull * 2.2, bx = x + 22 + Math.sin(a) * 16, by = y - Math.cos(a) * long, r = 27 * (1 + Math.sin(Math.min(a, 1.9)) * 0.42)
      plate(c, [x - 34, y - 46, 62, 92], 16, gold(c, y - 46, y + 46), 0)
      c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by)
      c.strokeStyle = '#4b4b55'; c.lineWidth = 19; c.stroke(); c.strokeStyle = '#d9dbe4'; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke()
      c.fillStyle = '#5a3a10'; c.beginPath(); c.arc(x, y, 17, 0, TURN); c.fill()
      const g = c.createRadialGradient(bx - r * 0.35, by - r * 0.4, 2, bx, by, r)
      g.addColorStop(0, '#ffd9e2'); g.addColorStop(0.35, '#ff2b57'); g.addColorStop(1, '#7a0620')
      c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TURN); c.fill()
      taps.push({ box: [x - 60, y - long - 60, 170, long + 110], lever: true, fn: spin })
    }
    const over = ([x, y, w, h]) => pointer && pointer[0] >= x && pointer[0] <= x + w && pointer[1] >= y && pointer[1] <= y + h
    const drawDeck = (c, L, m) => {
      const { look } = m, { n, cost, many, says } = offer(), round = s.mode === 'play' && n > 1, left = round && n - 1 - s.steps[s.i].spin, net = s.won - s.spent, busy = s.mode !== 'idle'
      const box = ([x, y, w, h], head, value, colour) => { text(c, head, x + w / 2, y + 22, 17, '#c99bb4', { most: w - 12 }); text(c, value, x + w / 2, y + h * 0.65, 40, colour, { most: w - 20 }) }
      const count = s.result?.big ? Math.round(s.meter * Math.min(1, (s.clock - s.result.at) / 0.9)) : s.meter
      box(L.bet, n > 1 ? `BET, ${n} TIMES` : 'BET', s.free ? 'FREE' : String(s.bet), '#ffd76a'); box(L.win, s.demo ? s.free ? 'FREE WIN' : 'DEMO WIN' : 'WIN', String(count), count ? '#7dffb0' : '#5d7a68')
      box(L.visit, 'THIS VISIT', net > 0 ? `+${net}` : net < 0 ? `\u2212${-net}` : '0', net > 0 ? '#7dffb0' : net < 0 ? '#ff9aa8' : '#d8c6d0')
      const key = (b, label, fn, on, off) => {
        const [x, y, w, h] = b
        c.globalAlpha = off ? 0.35 : 1
        plate(c, [x, y + 5, w, h], 14, '#050104', 0)
        plate(c, b, 14, fade(c, 0, y, 0, y + h, ...(on ? [[0, '#5ff0df'], [1, '#0f8f84']] : [[0, over(b) ? look.body[1] : look.key], [1, look.deck[1]]])))
        text(c, label, x + w / 2, y + h / 2, label.length > 1 ? 23 : 52, on ? INK : CREAM, { most: w - 12 }); c.globalAlpha = 1; taps.push({ box: b, fn })
      }
      key(L.less, '\u2212', () => nextBet(-1), false, busy || s.free); key(L.more, '+', () => nextBet(1), false, busy || !s.free && s.bet === BETS.at(-1))
      const ways = ROUNDS.filter(k => TABLES[s.bet * k]), top = ways.at(-1), group = [L.fewer[0], L.five[1], L.extra[0] + L.extra[2] - L.fewer[0], L.five[3]]
      if (round) { plate(c, group, 12, '#050104'); box(group, 'SPINS LEFT', String(left), '#ffffff') } else { key(L.fewer, '\u2212', () => nextSpins(-1), false, busy || n === 5); key(L.five, many.toUpperCase(), () => {}, true, busy); key(L.extra, '+', () => nextSpins(1), false, busy || n === top) }
      const [ox, oy, high, wide] = L.cost
      if (allIn()) key([L.less[0], L.less[1], L.fewer[0] - L.less[0] - 8, L.less[3]], 'NEXT ROUND', nextRound, true)
      if (told() && s.coins) for (const [part, ink] of [[1, '#050104'], [s.meter / s.coins, '#1fae62']]) { c.fillStyle = ink; c.fillRect(ox - wide / 2, oy - high / 2, wide * part, high) }
      text(c, told() && s.coins ? `${s.meter} OF ${s.coins}` : s.owner && !s.free ? 'DEMO, no coins: an owner cannot win from his own till' : says, ox, oy, high, '#ffd76a', { most: wide })
      key(L.info, 'INFO', () => { if (!busy) s.info = true }); key(L.quick, 'QUICK', () => { s.quick = !s.quick }, s.quick)
      // The big button: lit while it waits for you, down while it is pressed.
      const [x, y, rx, ry] = L.spin, rests = (busy && !round) || (!busy && shut()), down = s.clock - s.pressed < 0.14 || rests ? 7 : 0, glow = rests ? 0 : 0.5 + 0.5 * Math.sin(s.clock * 4)
      const oval = (ox, oy, a, b) => { c.beginPath(); c.ellipse(ox, oy, a, b, 0, 0, TURN) }
      oval(x, y + 12, rx + 10, ry + 8); c.fillStyle = gold(c, y - ry, y + ry + 20); c.fill()
      oval(x, y + 11, rx, ry); c.fillStyle = look.deck[2]; c.fill()
      if (glow) { oval(x, y, rx + 16, ry + 14); c.globalAlpha = 0.16 * glow; c.fillStyle = look.button[0]; c.fill(); c.globalAlpha = 1 }
      const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.5 + down, 6, x, y + down, rx)
      look.button.forEach((colour, i) => g.addColorStop(i / 2, colour))
      oval(x, y + down, rx, ry); c.fillStyle = g; c.fill()
      if (rests) { c.fillStyle = 'rgba(12,2,8,0.45)'; c.fill() }
      oval(x, y + down - ry * 0.45, rx * 0.66, ry * 0.3); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fill()
      text(c, s.mode === 'play' && !round ? 'FASTER' : rests && busy ? '...' : 'SPIN', x, y + down - ry * 0.12, ry * 0.68, '#ffffff', { most: rx * 1.5 })
      if (!s.free) text(c, round ? `${left} LEFT` : `${cost} COINS`, x, y + down + ry * 0.52, ry * 0.32, '#ffffff')
      taps.push({ box: [x - rx, y - ry, rx * 2, ry * 2 + 14], fn: spin })
      const [lx, ly] = L.line
      text(c, !told() ? s.line : s.meter < s.coins ? `ROUND PRIZE ${s.coins}. SPIN TO COLLECT IT` : `${s.coins ? `ROUND PRIZE ${s.coins} IS IN` : 'NO PRIZE THIS ROUND'}. THE SPINS LEFT WIN NOTHING`, lx, ly, L.tall ? 30 : 21, s.result?.big ? '#ffe08a' : CREAM, { most: L.reels[2] })
    }
    const drawShut = (c, L) => {
      const [x, y, w, h] = L.reels, mid = x + w / 2, r = Math.min(w, h * 1.6) * 0.42
      c.fillStyle = 'rgba(6,1,5,0.72)'; c.fillRect(x, y, w, h)
      plate(c, [mid - r, y + h * 0.24, r * 2, h * 0.52], 20, s.m.look.deck[1], 5)
      text(c, 'CLOSED', mid, y + h * 0.42, 64, s.m.look.neon); text(c, 'THE HOUSE IS REFILLING', mid, y + h * 0.61, 27, CREAM, { most: r * 1.8 })
    }
    /** A win that is more than the bet: coins fall, and it is counted up. */
    const drawParty = (c, L) => {
      const since = s.result?.big ? s.clock - s.result.at : 9
      if (since > 2.6) return
      const [x, y, w, h] = L.reels, many = Math.min(60, 14 + s.result.coins), { rain: [what, burst] } = s.m
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      for (let i = 0; i < many; i++) {
        const fall = since * (0.5 + (i % 7) * 0.09) - (i * 0.137 % 0.8)
        if (fall < 0 || fall > 1.1) continue
        const far = fall * w * 0.62, way = i * 2.4
        symbol(c, s.m, what[i % what.length], x + (burst ? w / 2 + Math.cos(way) * far : (i * 0.6180339 % 1) * w), y + (burst ? h / 2 + Math.sin(way) * far : fall * (h + 40) - 20), 45 + i % 6 * 5)
      }
      c.restore()
      const pop = Math.min(1, since / 0.22), size = (1 + 0.25 * Math.sin(pop * Math.PI)) * pop, cx = x + w / 2, cy = y + h / 2
      c.save(); c.globalAlpha = since > 2.2 ? (2.6 - since) / 0.4 : 1; c.translate(cx, cy); c.scale(size, size)
      plate(c, [-210, -82, 420, 164], 34, 'rgba(16,3,11,0.9)', 6)
      text(c, s.result.name.toUpperCase(), 0, -42, 36, s.m.look.neon); text(c, `${Math.round(s.result.coins * Math.min(1, since / 0.9))}`, 0, 24, 88, gold(c, -20, 66))
      c.restore()
    }
    /** What every symbol pays, the lines, and the true odds. */
    const drawInfo = (c, L, m) => {
      const { tall } = L, { n: spins, cost, many, t } = offer(), back = t.odds.reduce((a, [n, p]) => a + n * p, 0) / cost
      c.fillStyle = 'rgba(8,1,6,0.94)'; c.fillRect(0, 0, L.W, L.H)
      text(c, m.name, L.W / 2, 46, 44, m.look.neon, { font: fonts[m.look.sign] })
      const list = m.lock ? ladder(s.bet * s.spins).map((n, i) => [m.lock, `${i + 3} locked`, n]) : m.symbols.filter(q => m.pays[q[0]]).map(q => [...q, ...m.pays[q[0]].map(n => worth(s.bet, n))]), x0 = tall ? 40 : 50, y0 = tall ? 130 : 128, step = m.lock ? 52 : tall ? 74 : 60
      text(c, `COINS FOR ${m.lock ? '3 OR MORE' : m.across > 3 ? '3, 4 AND 5' : '3 ALIKE'}, AT ${s.bet} A SPIN`, x0, y0 - 38, 20, SAND, { align: 'left' })
      list.forEach(([letter, name, ...pays], i) => {
        const y = y0 + 12 + i * step
        symbol(c, m, letter, x0 + 30, y, m.lock ? 46 : 60); text(c, name, x0 + 76, y, 23, CREAM, { align: 'left' })
        pays.forEach((n, k) => text(c, String(n), x0 + 236 + k * 54, y, 26, '#ffd76a'))
      })
      // The lines, each on a little grid.
      const gx = tall ? 40 : 480, gy = tall ? 700 : y0
      if (m.lock) symbol(c, m, m.lock, gx + 170, gy + 50, 200); else text(c, m.tags[1], gx, gy - 38, 20, SAND, { align: 'left' })
      m.lines.forEach((rows, i) => {
        const across = tall ? 5 : 3, bx = gx + (i % across) * (tall ? 128 : 112), by = gy - 12 + Math.floor(i / across) * 66
        c.fillStyle = '#2c1024'; for (let k = 0; k < m.across; k++) for (let r = 0; r < 3; r++) c.fillRect(bx + k * 18, by + r * 17, 16, 15)
        c.fillStyle = LINE_INK[i]; rows.forEach((r, k) => c.fillRect(bx + k * 18, by + r * 17, 16, 15))
      })
      const ox = tall ? 440 : 880, right = tall ? 680 : 1230
      text(c, `CHANCES, ${many.toUpperCase()} FOR ${cost} COINS`, ox, y0 - 38, 20, SAND, { align: 'left', most: right - ox })
      t.odds.forEach(([n, p, name], i) => {
        const y = y0 + i * (tall ? 46 : 40)
        text(c, n ? `${name}, ${n}` : name, ox, y, 21, CREAM, { align: 'left' }); text(c, `${p}%`, right, y, 21, '#ffd76a', { align: 'right' })
      })
      const notes = [...m.rules, `Over a very long time this machine pays back ${back.toFixed(0)}% of what is bet. The house keeps the rest.`, `The game first rolls one prize${spins > 1 ? ` for all ${spins} spins together` : ''}. The reels then show exactly that.`]
      const ry = tall ? 890 : 566
      notes.forEach((line, i) => text(c, line, x0, ry + i * (tall ? 42 : 31), 20, '#e8cfdc', { align: 'left', most: L.W - (tall ? 80 : 340) }))
      const b = tall ? [230, 1130, 260, 84] : [1020, 610, 210, 74]
      plate(c, b, 18, over(b) ? '#ff4f7a' : '#c8143f', 4)
      text(c, 'BACK', b[0] + b[2] / 2, b[1] + b[3] / 2, 32, '#ffffff'); taps = [{ box: [0, 0, L.W, L.H], fn: () => { s.info = false } }]
    }
    const draw = (c, W, H) => {
      const m = s.m; if (!m) return
      const L = H > W ? s.tall : s.wide, k = Math.min(W / L.W, H / L.H)
      tick(); taps = []
      if (layers?.L !== L || layers.k !== k) layers = { L, k, back: layer(L, k, q => paintCabinet(q, L, m)), glass: layer(L, k, q => paintGlass(q, L)) }
      c.save(); c.fillStyle = m.look.deck[2]; c.fillRect(0, 0, W, H)
      c.translate((W - L.W * k) / 2, (H - L.H * k) / 2); c.scale(k, k); s.fit = { L, k, W, H }
      c.drawImage(layers.back, 0, 0, L.W, L.H)
      if (s.info) { drawInfo(c, L, m); c.restore(); return }
      drawReels(c, L, m)
      c.drawImage(layers.glass, 0, 0, L.W, L.H)
      drawWins(c, L)
      drawBulbs(c, L); if (L.lever) drawLever(c, L)
      if (m.lock) drawLadder(c, L, m)
      drawDeck(c, L, m); drawParty(c, L)
      if (s.mode === 'idle' && shut() && !(s.clock - s.result?.at < 3)) drawShut(c, L) // what was won last is shown first
      c.restore()
    }
    const press = e => {
      if (!s.m || !s.fit) return
      const { L, k, W, H } = s.fit
      if (e.at) pointer = [(e.at[0] - (W - L.W * k) / 2) / k, (e.at[1] - (H - L.H * k) / 2) / k]
      if (!e.down && e.key !== 'move') s.held = false
      if (e.down && (e.key === 'use' || e.key === 'jump')) { if (s.info) s.info = false; else spin(); return }
      if (e.down && (e.key === 'left' || e.key === 'right')) return allIn() ? nextRound() : nextBet(e.key === 'left' ? -1 : 1)
      if (e.key !== 'fire') return
      // The arm is pulled down, or only tapped.
      if (!e.down) { const pull = s.pull, held = s.grab; s.grab = null; if (!held) return; s.pulled = s.clock - 0.16; if (pull > 0.45 || pull < 0.05) spin(); s.held = false; return }
      const hit = e.at && [...taps].reverse().find(q => over(q.box))
      if (hit?.lever && (s.mode === 'idle' || s.stage === 'wait')) { s.grab = pointer; ding('tick', 0.5) } else hit?.fn()
    }
    /** They stood up. A spin that still turned is paid already: say what it was. */
    const leave = () => {
      if ((s.mode === 'play' || s.mode === 'find') && !s.demo) plot.say(`Your last ${offer().many} ${s.coins ? `paid ${s.coins} coins` : 'did not win'}.`, 4)
      s.mode = 'idle'; s.m = null; s.grab = null
    }
    return { sit, draw, press, leave, MACHINES, TABLES, ladder, play, paid, state: s }
  }
  // ---------------------------------------------------------------- End of the slot machines
  // ---------------------------------------------------------------- Where the slot machines stand
  const slots = makeSlots(plot, sound)
  /** The view goes over the shoulder to the glass, and then the machine fills the screen. */
  const sitSlot = (id, bet, [x, y, z], [gx, gy, gz], fov = 50) => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    if (GAME) return
    GAME = 'slots'
    plot.place(spot([x, y + 0.1, z]))
    holdMe(true)
    setView({ at: spot([x + (x - gx) * 0.16, y + 2.02, z + (z - gz) * 0.16]), look: spot([gx, gy, gz]), fov, lock: true })
    slots.sit(id, [gx, gy, gz], bet)
    plot.after(0.85, () => openScreen('slots'))
  }
  /** A stool at a cabinet, side -1 on the left and 1 on the right, and the name over it. */
  const stool = (id, side, y, z, bet) => {
    const { name, look } = slots.MACHINES[id], at = [5.85 * side, y, z], glass = [7.1 * side, y + 1.16, z]
    pad(...at, 0.7, 1.2, 0.7).use(`play ${name}`, () => sitSlot(id, bet, at, glass), { reach: 1.3 })
    words(name, [7.1 * side, y + 2.24, z], { size: 0.17, color: look.neon, glow: 2.4, turn: -90 * side, font: look.sign })
  }
  // The ten cabinets of the lobby are one model, with an unseen block behind each row.
  model('files/slots-lobby.glb')
  for (const s of [-1, 1]) box(s < 0 ? -7.5 : 6.75, 0, -6.65, s < 0 ? -6.75 : 7.5, 1.4, 0.05, { solid: true, opacity: 0 })
  ;['flamingo', 'vault', 'desert', 'citrus', 'bandit', 'citrus', 'bandit', 'flamingo', 'vault', 'desert'].forEach((id, i) => stool(id, i < 5 ? -1 : 1, 0, -0.4 - i % 5 * 1.45))
  // The high limit room: the same machines, from 20 coins.
  model('files/slots-vip.glb', [0, LEVEL.vip, 0])
  box(-7.5, LEVEL.vip, -8.85, -6.75, LEVEL.vip + 1.4, 1.9, { solid: true, opacity: 0 })
  box(-9.1, LEVEL.vip, -8.85, -6.75, LEVEL.vip + 1.4, -8.55, { solid: true, opacity: 0 })
  box(-9.1, LEVEL.vip, 1.6, -6.75, LEVEL.vip + 1.4, 1.9, { solid: true, opacity: 0 })
  ;['desert', 'vault', 'bandit', 'flamingo'].forEach((id, i) => stool(id, -1, LEVEL.vip, -1.2 - i * 1.7, 20))
  // The big screen in the club, from the sofa.
  words('WET BANDIT', [-1.4, LEVEL.club + 1.95, -11.25], { size: 0.46, color: '#ff2a3c', glow: 3 })
  pad(-1.4, LEVEL.club, -6.6, 3.8, 1.6, 2.6).use('play Wet Bandit', () => sitSlot('bandit', 5, [-1.4, LEVEL.club, -5.9], [-1.4, LEVEL.club + 1.9, -11.05], 40), { reach: 2.1 })
  // ---------------------------------------------------------------- Darts
  // The board has the rings of a real one. Places on it are in millimetres from its middle, x to the right, y up.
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
  // The east wall of the club: the posts for darts and pool.
  const WALL_X = 8.52
  const best = key => Number(plot.kept(key)) || 0
  const GAMES = [
    { name: '501', key: 'darts.501', left: 501, how: ['GET TO 0', 'LAST DART A DOUBLE'] },
    { name: '301', key: 'darts.301', left: 301, how: ['GET TO 0', 'LAST DART A DOUBLE'] },
    { name: 'first to bullseye', key: 'darts.bull', how: ['HIT THE RED MIDDLE'] },
    { name: 'around the world', key: 'darts.world', how: ['HIT 1 TO 20', 'THEN THE BULL'] },
  ]
  // left: points to go. target: the next number round the world. hold: since when the player aims. next: when the turn is cleared.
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
  /** Where a dart let go now lands: where the cross is, without luck, the same for mouse, finger and E. The hand sways most in a quick jab,
   *  least from half a second to two seconds, and then the arm tires. */
  const dartAt = () => {
    const t = plot.time, held = dg.hold ? t - dg.hold : 0, sway = 5.4 + 11 * Math.max(0, 1 - held / 0.5) + 5 * clamp(held - 2, 0, 2)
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
    } else if (dg.game.key === 'darts.world') won = (dg.target += h.n === want) > 21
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
  // ---------------------------------------------------------------- Pool
  // x across and z along the table, in metres from its middle. Ball 0 is the cue ball, 1-7 solids, 8 black, 9-15 stripes.
  // The cloth of a 9-foot table. Balls and pockets are bigger than real ones: their numbers can be read on a phone.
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
  // from: how far from the cue ball the press began, or -1. far: how far it is now. charge: since when E is held. turn: the arrow held.
  const pg = { mode: 'off', balls: [], was: [], group: 0, shots: 0, first: 0, note: '', angle: 0, from: -1, far: 0, charge: 0, turn: 0, rolling: false, left: 0, until: 0 }
  const groupOf = i => (i >= 1 && i <= 7 ? 1 : i >= 9 ? 2 : 0)
  const ballAt = b => [T.x + b.x, T.y, T.z + b.z]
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

  // Cloth slows a ball a little, and more at speed. A cushion gives back three quarters. A full break leaves at 8 metres a second.
  // STEP never changes, so a shot is the same at 60, 144 and 240 pictures a second.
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
        sound('drop', ballAt(b), i ? 0.5 : 0.3)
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
      if (!i && !pg.first) { pg.first = j; sound('hit', ballAt(b), Math.min(0.7, 0.15 + closing * 0.1)) }
    }
    return moving
  }
  const strike = power => {
    const c = pg.balls[0], v = 0.3 + 7.7 * power * power
    c.vx = Math.sin(pg.angle) * v; c.vz = Math.cos(pg.angle) * v
    Object.assign(pg, { rolling: true, was: pg.balls.map(b => b.in), first: 0, left: 0, note: '', from: -1, charge: 0 })
    sound('tick', ballAt(c), 0.3 + power * 0.4)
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
    const [solid, stripe] = [1, 2].map(k => pg.balls.some((b, i) => groupOf(i) === k && fresh(i)))
    if (!g && solid !== stripe) { pg.group = solid ? 1 : 2; pg.note = solid ? 'YOU ARE SOLIDS: 1 TO 7, THEN THE 8' : 'YOU ARE STRIPES: 9 TO 15, THEN THE 8' }
  }
  const playPool = dt => {
    if (!pg.rolling) { pg.angle += pg.turn * dt * 0.5; return }
    pg.left = Math.min(pg.left + dt, 0.1)
    while (pg.left >= STEP) { pg.left -= STEP; if (!roll()) return settle() }
  }
  /** How hard a shot let go now would be, 0 to 1. The press pulls the cue back; holding E swings the power up and down. */
  const poolPull = () => {
    if (pg.charge) { const u = (plot.time - pg.charge) * 0.7 % 2; return u < 1 ? u : 2 - u }
    return pg.from < 0 ? 0 : clamp((pg.far - pg.from) / 0.45)
  }
  /** The mouse or finger holds the end of the cue, which points through the cue ball. A tap or a short drag shoots nothing. */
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
  if (OPEN.pool) {
    post(WALL_X, LEVEL.club, -2.05, WHITE).use('play 8-ball', () => { rack(); openScreen('pool', 'POOL') }, { reach: 1.6 })
    words('8-BALL  free play', [8.35, LEVEL.club + 1.05, -1.2], { size: 0.09, turn: -90 })
  }
  const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
  const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
  const R = { x: -5.2, z: -4.2, y: LEVEL.tables + 0.82 }
  const rouTable = model('files/roulette-table.glb', [R.x, LEVEL.tables, R.z])
  const rouWheel = model('files/roulette-wheel.glb', [R.x, R.y, R.z + 0.78])
  const rouBall = made.ball({ size: [0.045, 0.045, 0.045], color: WHITE, glow: 2.2, visible: false })
  const rouStand = model('files/stand-gold.glb', [-7.55, LEVEL.tables, -2.8])
  const rouLabel = label([R.x, LEVEL.tables + 2.12, R.z], { size: 0.12, turn: 90 })
  const FELT = '#0b4a30', FELT2 = '#0f5c3c', INK = '#0a0a10', RED = '#c8202f', BLACK = '#17171f', GREEN = '#128a4a'
  const CHIPS = [[5, '#c8202f'], [25, '#128a4a'], [100, '#24242e'], [500, '#6b35b8']]
  const purse = { chips: 1000, pick: 25 }
  let lettering = 'Arial, sans-serif'
  if (typeof plot.font === 'function') plot.font('Righteous', family => { if (family) lettering = `${family}, Arial, sans-serif` })
  let taps = [], pointer = null
  const over = b => !!pointer && inBox(b, pointer[0], pointer[1])
  const round = (c, b, r) => {
    const q = Math.min(r, b.w / 2, b.h / 2)
    c.beginPath(); c.moveTo(b.x + q, b.y)
    c.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, q); c.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, q)
    c.arcTo(b.x, b.y + b.h, b.x, b.y, q); c.arcTo(b.x, b.y, b.x + b.w, b.y, q); c.closePath()
  }
  const panel = (c, b, r, color) => { round(c, b, r); c.fillStyle = color; c.fill() }
  const hoop = (c, x, y, r, color, w) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke() }
  const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v))
  const inkOf = n => (!n ? GREEN : REDS.has(n) ? RED : BLACK), hueOf = n => (!n ? 'green' : REDS.has(n) ? 'red' : 'black')
  const write = (c, text, x, y, size, color = WHITE, align = 'center', most = 0) => {
    c.font = `${Math.round(size)}px ${lettering}`
    c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'
    if (most) c.fillText(text, x, y, most); else c.fillText(text, x, y)
  }
  const plate = (c, b, text, fill, fn, { on = true, main = false, size = 0.42 } = {}) => {
    c.globalAlpha = on ? 1 : 0.35
    panel(c, b, 12, on && over(b) ? WHITE : GOLD)
    panel(c, { x: b.x + 3, y: b.y + 3, w: b.w - 6, h: b.h - 6 }, 10, fill)
    write(c, text, b.x + b.w / 2, b.y + b.h / 2 + 1, b.h * size, WHITE, 'center', b.w - 16)
    c.globalAlpha = 1
    if (on) taps.push({ b, fn, main })
  }
  const chipColour = v => CHIPS.reduce((best, [n, col]) => (v >= n ? col : best), CHIPS[0][1])
  const drawChip = (c, x, y, r, v, colour = chipColour(v)) => {
    disc(c, x + r * 0.08, y + r * 0.14, r, 'rgba(0,0,0,0.4)')
    disc(c, x, y, r, colour)
    c.setLineDash([r * 0.37, r * 0.55]); hoop(c, x, y, r * 0.88, '#f6f1e2', r * 0.2); c.setLineDash([])
    hoop(c, x, y, r * 0.66, 'rgba(255,255,255,0.55)', Math.max(1, r * 0.05))
    write(c, String(v), x, y + r * 0.05, r * (v > 999 ? 0.5 : v > 99 ? 0.62 : 0.76))
  }
  /** The row of chips to bet with. */
  const chipRow = (c, x, y, r, gap) => CHIPS.forEach(([v, col], i) => {
    const cx = x + i * gap, b = { x: cx - r * 1.1, y: y - r * 1.1, w: r * 2.2, h: r * 2.2 }
    if (purse.pick === v) disc(c, cx, y, r * 1.16, GOLD)
    drawChip(c, cx, y, over(b) ? r * 1.04 : r, v, col)
    taps.push({ b, fn: () => { purse.pick = v; sound('tick', [R.x, R.y, R.z], 0.3); if (GAME === 'cards') cardBet(v) } })
  })
  const tableTop = (c, W, H, title, tall) => {
    c.fillStyle = INK; c.fillRect(0, 0, W, H)
    const g = c.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, Math.max(W, H) * 0.7)
    g.addColorStop(0, FELT2); g.addColorStop(1, '#06281b')
    panel(c, { x: 8, y: 8, w: W - 16, h: H - 16 }, 22, g)
    c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke()
    write(c, title, 30, 40, tall ? 32 : 36, GOLD, 'left')
    write(c, 'FREE PLAY: practice chips, not coins', tall ? 30 : W / 2, tall ? 72 : 40, tall ? 17 : 18, '#bfe6d0', tall ? 'left' : 'center')
    write(c, `PRACTICE CHIPS  ${purse.chips}`, W - 30, 40, tall ? 22 : 24, WHITE, 'right')
  }
  /** Nobody runs dry at a table that is free. */
  const topUp = () => { if (purse.chips >= CHIPS[0][0]) return false; purse.chips = 1000; return true }

  const SPOTS = Array.from({ length: 37 }, (_, n) => ({ id: `n${n}`, name: String(n), pay: 35, fill: inkOf(n), win: h => h === n })).concat([
    ...[1, 2, 3].map(k => ({ id: `c${k}`, name: '2 TO 1', long: `Column ${k}`, pay: 2, fill: FELT, win: n => n > 0 && (n - 1) % 3 === k - 1 })),
    ...[1, 2, 3].map(k => ({ id: `d${k}`, name: ['1ST 12', '2ND 12', '3RD 12'][k - 1], pay: 2, fill: FELT, win: n => n > 0 && Math.ceil(n / 12) === k })),
    ...[['low', '1-18', n => n > 0 && n < 19], ['even', 'EVEN', n => n > 0 && n % 2 === 0], ['red', 'RED', n => REDS.has(n), RED], ['black', 'BLACK', n => n > 0 && !REDS.has(n), BLACK],
      ['odd', 'ODD', n => n % 2 === 1], ['high', '19-36', n => n > 18]].map(([id, name, win, fill = FELT]) => ({ id, name, pay: 1, fill, win })),
  ])
  const SPOT = Object.fromEntries(SPOTS.map(s => [s.id, s]))
  const SPIN_SECS = 5.4
  const rg = { mode: 'bet', bets: {}, log: [], before: {}, n: -1, from: 0, until: 0, staked: 0, back: 0, last: [], streak: 0, line: '' }
  let rouPlan = null
  const rouLay = (W, H) => {
    if (rouPlan && rouPlan.W === W && rouPlan.H === H) return rouPlan
    const tall = H > W, box = {}, x = tall ? 24 : W * 0.385, y = tall ? H * 0.4 : 78, w = W - x - (tall ? 24 : 32), by = H - (tall ? 96 : 92), bw = (w - 36) / 4
    const step = tall ? H * 0.031 : w / 14, lane = tall ? w * 0.22 : H * 0.115, side = tall ? w * 0.17 : lane * 0.72, laneAt = k => (tall ? side * 2 + k * lane : (2 - k) * lane)
    const put = (id, from, long, at, thick) => { box[id] = tall ? { x: x + at, y: y + from * step, w: thick, h: long * step } : { x: x + from * step, y: y + at, w: long * step, h: thick } }
    put('n0', 0, 1, tall ? side * 2 : 0, lane * 3)
    for (let n = 1; n <= 36; n++) put(`n${n}`, Math.ceil(n / 3), 1, laneAt((n - 1) % 3), lane)
    for (let k = 0; k < 3; k++) { put(`c${k + 1}`, 13, 1, laneAt(k), lane); put(`d${k + 1}`, 1 + k * 4, 4, tall ? side : lane * 3, side) }
    SPOTS.slice(-6).forEach((s, i) => put(s.id, 1 + i * 2, 2, tall ? 0 : lane * 3 + side, side))
    rouPlan = { W, H, tall, box, keys: [0, 1, 2, 3].map(i => ({ x: x + i * (bw + 12), y: by, w: bw, h: 62 })), ...(tall
      ? { wheel: { x: W / 2, y: H * 0.215, r: Math.min(W * 0.27, H * 0.13) }, last: { x: W / 2, y: H * 0.383, r: 15 }, line: { x: W / 2, y: y + step * 14 + 22 }, chips: [W * 0.2, by - 42, 28, W * 0.2] }
      : { wheel: { x: W * 0.195, y: H * 0.45, r: Math.min(W * 0.155, H * 0.3) }, last: { x: W * 0.195, y: H * 0.86, r: 17 }, line: { x: x + w / 2, y: y + lane * 4.44 + 34 }, chips: [x + w / 2 - 150, H - 142, 35, 100] }) }
    return rouPlan
  }
  const staked = () => Object.values(rg.bets).reduce((a, b) => a + b, 0)
  const rouAt = [R.x, R.y, R.z]
  const freshBets = () => { if (rg.mode === 'shown') { rg.mode = 'bet'; rg.line = '' } }
  const placeBet = (id, v = purse.pick) => {
    freshBets()
    if (!staked() && topUp()) rg.line = 'Fresh chips, on the house.'
    const n = Math.min(v, purse.chips)
    if (!n) return void (rg.line = 'All your chips are down. Spin!')
    purse.chips -= n
    rg.bets[id] = (rg.bets[id] || 0) + n
    rg.log.push([id, n])
    rg.line = `${SPOT[id].long || SPOT[id].name}: ${rg.bets[id]} down. Pays ${SPOT[id].pay} to 1.`
    sound('chips', rouAt, 0.4)
  }
  const undoBet = () => {
    const [id, n] = rg.log.pop()
    purse.chips += n
    if (!(rg.bets[id] -= n)) delete rg.bets[id]
    rg.line = ''
    sound('tick', rouAt, 0.3)
  }
  const clearBets = () => { purse.chips += staked(); rg.bets = {}; rg.log = []; rg.line = '' }
  const repeatBets = () => {
    freshBets()
    const all = Object.entries(rg.before), need = all.reduce((a, [, v]) => a + v, 0)
    if (need > purse.chips) return void (rg.line = 'Not enough chips for the same again.')
    for (const [id, v] of all) placeBet(id, v)
    rg.line = 'Same again.'
  }
  const spinRoulette = () => {
    if (!staked()) return void (rg.line = 'Put a chip on the table first.')
    Object.assign(rg, { mode: 'spin', n: Math.floor(Math.random() * 37), from: plot.time, staked: staked(), back: 0, line: 'No more bets.' })
    sound('reel', rouAt, 0.5)
  }
  const settleRoulette = () => {
    const n = rg.n, back = Object.entries(rg.bets).reduce((a, [id, v]) => a + (SPOT[id].win(n) ? v * (SPOT[id].pay + 1) : 0), 0), net = back - rg.staked
    purse.chips += back
    rg.last = [n, ...rg.last].slice(0, 10)
    Object.assign(rg, { mode: 'shown', until: plot.time + 6, back, before: rg.bets, bets: {}, log: [], streak: net > 0 ? rg.streak + 1 : 0 })
    const name = `${n} ${hueOf(n).toUpperCase()}`
    rg.line = net > 0 ? `${name}. You win ${net}${rg.streak > 1 ? `, ${rg.streak} in a row` : ''}.` : back ? `${name}. ${back} back.` : `${name}. Not this time.`
    if (rg.streak > best('roulette.best')) plot.keep('roulette.best', rg.streak)
    sound(net > 0 ? 'level-up' : 'tick', rouAt, 0.45)
    turnWheel(n, 1)
    rouShow()
  }
  /** The wheel on the table and its ball on their way to a number, u from 0 to 1. */
  const turnWheel = (n, u) => {
    const left = (1 - u) ** 2, wheel = -TAU * 2 * left, a = WHEEL.indexOf(n) * TAU / 37 + wheel + TAU * 7 * left, far = 0.34 - 0.12 * Math.max(0, (u - 0.7) / 0.3)
    rouWheel.set({ turn: [0, quarter + wheel * 360 / TAU, 0] })
    rouBall.set({ visible: true, at: spot([R.x + Math.sin(a) * far, R.y + 0.13, R.z + 0.78 + Math.cos(a) * far]) })
  }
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
    rouLabel(best('roulette.best') ? `Roulette best: ${best('roulette.best')} wins in a row` : 'ROULETTE  free play')
  }
  const drawWheel = (c, w) => {
    const step = TAU / 37, turn = plot.time * 0.5 % TAU, { x, y, r } = w
    disc(c, x, y, r * 1.12, '#3a1d12')
    hoop(c, x, y, r * 1.12, GOLD, r * 0.035)
    WHEEL.forEach((n, i) => {
      const a = turn + i * step - Math.PI / 2, hot = rg.mode === 'shown' && n === rg.n
      c.fillStyle = hot ? GOLD : inkOf(n)
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a - step / 2, a + step / 2); c.closePath(); c.fill()
      c.save(); c.translate(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88); c.rotate(a + Math.PI / 2)
      write(c, String(n), 0, 0, r * 0.105, hot ? INK : WHITE)
      c.restore()
    })
    hoop(c, x, y, r * 0.78, 'rgba(255,214,130,0.8)', 2)
    disc(c, x, y, r * 0.56, '#5a3018')
    hoop(c, x, y, r * 0.56, GOLD, r * 0.02)
    for (let i = 0; i < 4; i++) {
      const a = turn + i * TAU / 4
      line(c, x, y, x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34, GOLD, r * 0.05)
    }
    disc(c, x, y, r * 0.12, GOLD)
    if (rg.mode === 'bet' || rg.n < 0) return
    const u = rg.mode === 'spin' ? clamp((plot.time - rg.from) / SPIN_SECS) : 1
    const drop = clamp((u - 0.62) / 0.3), hop = drop > 0 && drop < 1 ? Math.abs(Math.sin(drop * Math.PI * 2.5)) * 0.07 * (1 - drop) : 0
    const a = turn + WHEEL.indexOf(rg.n) * step - Math.PI / 2 + TAU * 8 * (1 - u) ** 2.2, br = r * (1.05 - 0.37 * drop * drop + hop), bx = x + Math.cos(a) * br, by = y + Math.sin(a) * br
    disc(c, bx + 2, by + 3, r * 0.045, 'rgba(0,0,0,0.4)')
    disc(c, bx, by, r * 0.045, WHITE)
  }
  const drawRoulette = (c, W, H) => {
    if (rg.mode === 'spin' && plot.time - rg.from >= SPIN_SECS) settleRoulette()
    if (rg.mode === 'shown' && plot.time > rg.until) freshBets()
    const L = rouLay(W, H), spinning = rg.mode === 'spin', shown = rg.mode === 'shown', bets = shown ? rg.before : rg.bets
    tableTop(c, W, H, 'ROULETTE', L.tall)
    drawWheel(c, L.wheel)
    const lit = !spinning && SPOTS.find(s => over(L.box[s.id]))
    for (const s of SPOTS) {
      const b = L.box[s.id], won = shown && s.win(rg.n), num = s.id[0] === 'n', inner = [b.x + 1, b.y + 1, b.w - 2, b.h - 2]
      c.fillStyle = s.fill; c.fillRect(...inner)
      if (won || (lit && (lit === s || (num && lit.win(Number(s.name)))))) { c.fillStyle = won ? 'rgba(255,194,74,0.5)' : 'rgba(255,255,255,0.22)'; c.fillRect(...inner) }
      c.strokeStyle = won ? GOLD : 'rgba(255,236,190,0.6)'; c.lineWidth = won ? 4 : 1.5; c.strokeRect(...inner)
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
      disc(c, x, Q.y, Q.r, inkOf(n))
      hoop(c, x, Q.y, Q.r, i ? 'rgba(255,255,255,0.35)' : GOLD, i ? 1.5 : 3)
      write(c, String(n), x, Q.y + 1, Q.r * 0.95)
    }
    const win = shown && rg.back > rg.staked
    write(c, rg.line || (lit ? `${lit.long || lit.name} pays ${lit.pay} to 1` : `Pick a chip, then tap the table.${staked() ? `  ${staked()} down.` : ''}`), L.line.x, L.line.y, win ? 28 : 22, win ? GOLD : WHITE, 'center', L.tall ? W - 60 : W * 0.56)
    chipRow(c, ...L.chips)
    const down = staked() > 0
    ;[['UNDO', undoBet, down], ['CLEAR', clearBets, down], ['SAME AGAIN', repeatBets, !down && Object.keys(rg.before).length > 0]].forEach(([text, fn, on], i) => plate(c, L.keys[i], text, '#1a2a24', fn, { on: !spinning && on, size: 0.34 }))
    plate(c, L.keys[3], spinning ? '...' : 'SPIN', '#a3172a', spinRoulette, { on: !spinning, main: true, size: 0.46 })
  }
  const openTable = game => {
    topUp()
    openScreen(game, game === 'cards' ? '21' : 'ROULETTE')
  }
  const leaveTable = game => {
    if (game === 'roulette') { if (rg.mode === 'spin') settleRoulette(); clearBets(); freshBets() }
    if (game === 'cards') { if (cards.mode === 'bet') purse.chips += cards.bet; else if (cards.mode !== 'shown') endHand(true); newHand() }
  }
  if (OPEN.roulette) for (const thing of [rouTable, rouStand]) thing.use('play roulette', () => openTable('roulette'), { reach: 1.8 })
  else soon(rouStand)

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
  const cardsTo = (mode, wait) => Object.assign(cards, { mode, next: plot.time + wait })
  const newHand = () => Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' })
  const cardBet = v => {
    if (cards.mode === 'shown') newHand()
    if (cards.mode !== 'bet') return
    if (!cards.bet) topUp()
    const n = Math.min(v, purse.chips)
    purse.chips -= n
    cards.bet += n
    sound('chips', CARD_AT, 0.4)
  }
  const dealCards = () => {
    if (cards.mode === 'shown') cardBet(cards.before)
    if (cards.mode !== 'bet') return
    if (!cards.bet) cardBet(purse.pick)
    cards.before = cards.bet
    cards.deck = []
    cardsTo('deal', 1.25)
    takeCard(cards.you); takeCard(cards.house, 0.28); takeCard(cards.you, 0.56); takeCard(cards.house, 0.84)
  }
  const hitCards = () => {
    takeCard(cards.you)
    if (sum(cards.you).n >= 21) cardsTo('house', 0.7)
  }
  const standCards = () => cardsTo('house', 0.5)
  const canDouble = () => cards.mode === 'you' && cards.you.length === 2 && purse.chips >= cards.bet
  const doubleCards = () => {
    purse.chips -= cards.bet
    cards.bet *= 2
    takeCard(cards.you)
    cardsTo('house', 0.8)
  }
  const endHand = (quiet = false) => {
    if (quiet) while (sum(cards.you).n <= 21 && !natural(cards.you) && sum(cards.house).n < 17) cards.house.push({ ...cards.deck.pop(), t: 0 })
    const bet = cards.bet, you = sum(cards.you).n, house = sum(cards.house).n, a = natural(cards.you), b = natural(cards.house)
    const won = you <= 21 && !b && (a || house > 21 || you > house), even = !won && you <= 21 && (a === b) && you === house
    const back = won ? bet + (a ? Math.floor(bet * 1.5) : bet) : even ? bet : 0
    purse.chips += back
    cards.wins = won ? cards.wins + 1 : even ? cards.wins : 0
    cards.result = won ? 'win' : even ? 'even' : 'lose'
    cards.line = you > 21 ? `${you}. Over 21, the house takes it.` : won ? `${a ? 'BLACKJACK!' : house > 21 ? 'House goes over.' : `${you} beats ${house}.`} You win ${back - bet}.` : even ? 'Level. Your chips come back.' : b ? 'House has blackjack.' : `House has ${house}. Not this time.`
    cards.mode = 'shown'
    if (!quiet) sound(won ? 'level-up' : 'tick', CARD_AT, 0.45)
  }
  const stepCards = () => {
    if (plot.time < cards.next) return
    if (cards.mode === 'deal') {
      if (natural(cards.you) || natural(cards.house)) cardsTo('house', 0.5)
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
    panel(c, { x: px + 3, y: py + 5, w, h }, w * 0.09, 'rgba(0,0,0,0.35)')
    panel(c, b, w * 0.09, hidden ? '#7a1424' : '#fbf8f0')
    if (hidden) {
      c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(px + w * 0.08, py + w * 0.08, w * 0.84, h - w * 0.16)
      return write(c, 'HOP', px + w / 2, py + h / 2, w * 0.3, GOLD)
    }
    const col = k.s === 1 || k.s === 2 ? '#c8202f' : '#15151c'
    write(c, RANK[k.r], px + w * 0.2, py + w * 0.2, w * 0.28, col)
    write(c, SUIT[k.s], px + w * 0.2, py + w * 0.45, w * 0.24, col)
    write(c, SUIT[k.s], px + w * 0.58, py + h * 0.64, w * 0.58, col)
  }
  const drawCards = (c, W, H) => {
    stepCards()
    const { mode, result } = cards, tall = H > W, k = tall ? W / 720 : Math.min(W / 1280, H / 720), cw = (tall ? 132 : 112) * k, ch = cw * 1.42, mid = W / 2
    tableTop(c, W, H, '21', tall)
    const hy = tall ? H * 0.13 : H * 0.125, yy = tall ? H * 0.46 : H * 0.5, open = mode === 'house' || mode === 'shown', from = [W - cw - 40, 80]
    const row = (hand, y, hide) => {
      const gap = Math.min(cw * 1.08, (W - 80 - cw) / Math.max(1, hand.length - 1)), x0 = mid - (cw + gap * (hand.length - 1)) / 2
      hand.forEach((q, i) => drawCard(c, q, x0 + i * gap, y, cw, ch, hide && i === 1, from))
    }
    const count = hand => { const s = sum(hand.filter(q => plot.time >= q.t + 0.2)); return s.n ? `${s.soft && s.n < 21 ? 'soft ' : ''}${s.n}` : '' }
    if (!cards.you.length) {
      write(c, 'Closest to 21 beats the house.', mid, hy + ch * 0.42, 34 * k, GOLD)
      write(c, 'Blackjack pays 3 to 2. The house stands on 17.', mid, hy + ch * 0.78, 21 * k, '#bfe6d0')
    } else {
      row(cards.house, hy, !open)
      row(cards.you, yy, false)
      write(c, `HOUSE  ${count(open ? cards.house : cards.house.slice(0, 1))}`, mid, hy + ch + 24 * k, 23 * k, '#bfe6d0')
      write(c, `YOU  ${count(cards.you)}`, mid, yy + ch + 24 * k, 26 * k, WHITE)
    }
    const ly = tall ? H * 0.395 : H * 0.447
    if (mode === 'shown') write(c, cards.line + (cards.wins > 1 && result === 'win' ? `  ${cards.wins} in a row.` : ''), mid, ly, 31 * k, result === 'win' ? GOLD : result === 'even' ? WHITE : '#ff9a94', 'center', W - 60)
    else if (mode === 'you') write(c, 'Your move', mid, ly, 24 * k, WHITE)
    if (cards.bet) {
      const bx = tall ? W * 0.12 : W * 0.13, by = yy + ch * 0.45
      drawChip(c, bx, by, 38 * k, cards.bet)
      write(c, 'YOUR BET', bx, by + 60 * k, 17 * k, '#bfe6d0')
    }
    const bh = 64 * k, by = H - bh - 26, keys = n => { const gap = 14, w = Math.min(230 * k, (W - 60 - gap * (n - 1)) / n), x = mid - (w * n + gap * (n - 1)) / 2; return i => ({ x: x + i * (w + gap), y: by, w, h: bh }) }
    if (mode === 'bet' || mode === 'shown') {
      const r = (tall ? 40 : 32) * k, at = keys(2)
      if (mode === 'bet') {
        chipRow(c, mid - r * 4.2, by - r - 22 * k, r, r * 2.8)
        plate(c, at(0), 'TAKE BACK', '#1a2a24', () => { purse.chips += cards.bet; cards.bet = 0 }, { on: cards.bet > 0, size: 0.32 })
        plate(c, at(1), 'DEAL', '#a3172a', dealCards, { main: true })
      } else {
        plate(c, at(0), 'CHANGE BET', '#1a2a24', newHand, { size: 0.32 })
        plate(c, at(1), 'DEAL AGAIN', '#a3172a', dealCards, { main: true, size: 0.34 })
      }
    } else {
      const at = keys(3), on = mode === 'you'
      plate(c, at(0), 'HIT', '#128a4a', hitCards, { on, main: true })
      plate(c, at(1), 'STAND', '#a3172a', standCards, { on })
      plate(c, at(2), 'DOUBLE', '#6b35b8', doubleCards, { on: canDouble() })
    }
  }
  words('FREE PLAY', [R.x, LEVEL.tables + 2.35, R.z], { size: 0.1, color: PINK, glow: 2, turn: 90 })
  model('files/card-tables.glb', [0, LEVEL.tables, 0])
  box(2.45, LEVEL.tables, -4.4, 4.55, LEVEL.tables + 0.95, -3.2, { solid: true, opacity: 0 })
  box(2.45, LEVEL.tables, -7.8, 4.55, LEVEL.tables + 0.8, -6.6, { solid: true, opacity: 0 })
  pad(3.5, LEVEL.tables, -7.2, 1.8, 1.2, 1.4).use('play 21, free', () => openTable('cards'), { reach: 2.2 })
  ;[[3.2, -4.55, 'play 21, free', 'cards'], [-1.7, -4.55, 'play roulette', 'roulette']].forEach(([x, z, t, g]) => pad(x, LEVEL.vip, z, 2.4, 1.1, 1.1).use(t, () => openTable(g), { reach: 1.8 }))

  const STAND = { '#ff2d2d': 'files/stand-red.glb', '#222': 'files/stand-black.glb', [GOLD]: 'files/stand-gold.glb' }
  const sellAt = (x, z, turn, color, text, sku, won) => {
    model(STAND[color], [x, LEVEL.tables, z]).sells(sku, prize => won(String(prize || '')), { reach: 1.3 })
    words(`${text}  50 $PARTY`, [x, LEVEL.tables + 1.2, z], { size: 0.08, color: color === '#222' ? WHITE : color, glow: 2.4, turn })
  }
  const paidColour = (name, color, z, sku, is) => sellAt(-3.9, z, 90, color, name, sku, prize => {
    const won = prize.endsWith('-win'), fits = WHEEL.filter(n => is(n) === won), n = fits[Math.floor(plot.time * 10) % fits.length]
    if (won) pay(100, 'roulette')
    paidSpin = { n, from: plot.time, line: `The wheel stops on ${n} ${hueOf(n)}. ${won ? `${name} wins.` : `Not ${name.toLowerCase()} this time.`}` }
    sound('reel', rouAt, 0.6)
  })
  paidColour('RED', '#ff2d2d', -4.45, 'rou-red-50', n => REDS.has(n))
  paidColour('BLACK', '#222', -3.4, 'rou-black-50', n => n > 0 && !REDS.has(n))
  words('A hit pays 100 coins', [-3.9, LEVEL.tables + 1.42, -3.4], { size: 0.1, color: GOLD, glow: 2, turn: 90 })

  const HANDS = {
    bj: [100, [1, 13], [10, 9], 'Blackjack.'],
    win: [50, [7, 4, 10], [12, 9], '21 beats 19.'],
    push: [10, [10, 9], [13, 9], 'A push, 19 each.'],
    bust: [0, [10, 6, 9], [11, 7], '25: bust.'],
  }
  const cardScreen = plot.screen({ at: spot([3.5, LEVEL.tables + 1, -3.6]), turn: [-90, -40, -90], size: [1.6, 0.8], pixels: [512, 256] })
  const showHand = (hand, many = 9) => {
    const c = cardScreen.ctx
    if (!c) return
    c.fillStyle = FELT; c.fillRect(0, 0, 512, 256)
    if (hand) hand.slice(1, 3).forEach((ranks, side) => {
      const x = 128 + side * 256
      write(c, side ? 'HOUSE' : 'YOU', x, 30, 30, GOLD)
      ranks.forEach((r, i) => { if (i * 2 + side < many) drawCard(c, { r, s: (r + i + side) % 4, t: -9 }, x + (i - ranks.length / 2) * 78 + 4, 72, 72, 104, false, [0, 0]) })
    })
    else ['21 LUCKY DRAW', 'Blackjack: 100 coins', 'A winning 21: 50 coins', 'A push: 10 coins'].forEach((text, i) => write(c, text, 256, 56 + i * 48, i ? 30 : 46, i ? WHITE : GOLD))
    if (hand && many > 5) write(c, hand[3], 256, 218, 34)
    cardScreen.show()
  }
  let dealt = 0, dealtAt = -99
  sellAt(3.5, -2.6, 0, GOLD, '21 DRAW', 'lucky-21-50', prize => {
    const hand = HANDS[prize.split('-').pop()], mine = ++dealt
    if (!hand) return
    dealtAt = plot.time
    if (hand[0]) pay(hand[0], '21 lucky draw')
    for (let i = 1; i < 7; i++) plot.after(i * 0.4, () => { if (mine === dealt) { showHand(hand, i); sound('step', [3.5, LEVEL.tables + 1, -4.3], 0.5) } })
    plot.after(2.6, () => plot.say(hand[3], 4))
  })
  each(4, () => { if (plot.time > dealtAt + 15) showHand() })
  // See files/spa.glb.
  // ---------------------------------------------------------------- Where things are on the screen, for drawing and for pressing
  const dartMap = (W, H) => {
    const cx = W / 2, cy = H / 2, s = Math.min(W, H) * 0.47 / 225.5
    return { s, toPx: (x, y) => [cx + x * s, cy - y * s], toBoard: ([px, py]) => [(px - cx) / s, (cy - py) / s] }
  }
  /** The table lies along a wide screen and stands up on a tall one. hx, hy: half the cloth in pixels. */
  const poolMap = (W, H) => {
    const tall = H > W, edge = 0.12, top = H * (tall ? 0.085 : 0.1), low = H * (tall ? 0.05 : 0.065), long = (T.hl + edge) * 2, wide = (T.hw + edge) * 2
    const s = Math.min((W - (tall ? 90 : 120)) / (tall ? wide : long), (H - top - low) / (tall ? long : wide))
    const cx = W / 2 - (tall ? 22 : 0), cy = top + (H - top - low) / 2
    return {
      s, tall, cx, cy, top, low, rail: edge * s, hx: (tall ? T.hw : T.hl) * s, hy: (tall ? T.hl : T.hw) * s,
      toPx: (x, z) => (tall ? [cx - x * s, cy - z * s] : [cx + z * s, cy - x * s]),
      toXZ: ([px, py]) => (tall ? [(cx - px) / s, (cy - py) / s] : [(cy - py) / s, (px - cx) / s]),
    }
  }
  /** Where the cue ball is when it meets something (gx, gz), and which ball that is, 0 for the cushion. */
  const aimHit = angle => {
    const c = pg.balls[0], dx = Math.sin(angle), dz = Math.cos(angle), wall = (at, way, half) => (way ? (Math.sign(way) * (half - T.r) - at) / way : 9)
    let far = Math.min(wall(c.x, dx, T.hw), wall(c.z, dz, T.hl)), ball = 0
    pg.balls.forEach((b, i) => {
      if (!i || b.in) return
      const ox = b.x - c.x, oz = b.z - c.z, along = ox * dx + oz * dz, off = ox * dz - oz * dx
      if (along <= 0 || Math.abs(off) >= T.r * 2) return
      const near = along - Math.sqrt(T.r * T.r * 4 - off * off)
      if (near < far) { far = near; ball = i }
    })
    return { dx, dz, ball, gx: c.x + dx * far, gz: c.z + dz * far }
  }
  const inBox = (b, x, y) => b && x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h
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
  const paintHud = () => {
    if (!hud || !hud.on || !hud.ctx || !GAME) return
    const c = hud.ctx, W = hud.width, H = hud.height
    c.clearRect(0, 0, W, H)
    if (GAME === 'pool') drawPoolHud(c, W, H)
    else if (GAME === 'slots') slots.draw(c, W, H)
    else if (GAME === 'darts') drawDartHud(c, W, H)
    else if (GAME === 'lift') { taps = []; drawLift(c, W, H) }
    else if (GAME === 'roulette' || GAME === 'cards') { taps = []; if (GAME === 'cards') drawCards(c, W, H); else drawRoulette(c, W, H) }
    hud.show()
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
    if (GAME === 'pool' || GAME === 'darts') return e.finger ? undefined : (GAME === 'pool' ? poolInput : dartInput)(e, W, H)
    if (GAME === 'slots' && !e.finger) slots.press(e)
  }
  const bindHud = () => {
    if (!hud || typeof hud.opened !== 'function') return
    hud.opened(on => {
      if (on) { hudUp = true; hudSince = plot.time; return }
      const was = GAME
      // For 5 seconds after a player closes a screen the game opens no other: say so, or E seems broken.
      if (was && !hudUp) plot.say('One moment, then press E again.', 2)
      hudUp = false
      GAME = ''
      holdMe(false)
      setView(null)
      if (was === 'darts') stopDarts()
      if (was === 'pool') stopPool()
      if (was === 'roulette' || was === 'cards') leaveTable(was)
      if (was === 'slots') slots.leave()
    })
  }
  bindHud()
  // ---------------------------------------------------------------- What other screens say, and what happens every frame
  const ears = {
    engine: m => { const c = SHOW[m.i]; if (c) { sound(c.idle, [c.x, 1, c.z], 0.7) } },
    rev: m => { const c = SHOW[m.i]; if (c) { sound(c.rev, [c.x, 1, c.z], 0.95) } },
    drop: () => drop(),
    salute: () => salute(),
    ad: () => paintAd(),
    volley: m => {
      const x = Number(m.x), z = Number(m.z), vx = Number(m.vx), vz = Number(m.vz)
      if ([x, z, vx, vz].every(Number.isFinite)) Object.assign(volley, { x, z, vx, vz, y: Number(m.y) || LEVEL.pool + 1.4, air: true, last: plot.time })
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
    if (dg.mode === 'shown' && plot.time > dg.until) { if (GAME === 'darts') shutHud(); else stopDarts() }
    if (pg.mode === 'shown' && plot.time > pg.until) { if (GAME === 'pool') shutHud(); else stopPool() }

    showing('')
    screen.set({ color: '#10080c', glow: 0.3 })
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
        const i = u >= 1 ? liftRide.i : 0
        const land = FLOORS[i]
        sound('bell', [CAB.x, land.y + 1, CAB.z], 0.55)
        sound('gong', [CAB.x, land.y + 1, CAB.z], 0.28)
        plot.place(spot([CAB.x, land.y + 0.12, -10.45]))
        plot.say(u >= 1 ? `Doors opening. This is ${land.name}.` : 'Lift reset. Reception.', 3)
        liftRide = null
        atFloor(i)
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
        atFloor(0)
        plot.say('Lift reset. Reception.', 3)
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
    danceStep(p, t)
    if (!volley.air && p[1] > LEVEL.pool - 1) mySide = p[0] < NET ? -1 : 1
    playBall(p, t)
    const home = () => (volley.x < NET) === (mySide < 0), alone = t > rivalUntil, vigour = 1.05 - volley.combo * 0.08
    if (volley.air) {
      if (volley.last !== launched) { // hit on somebody else's screen
        const secs = airTime(volley.y)
        launched = volley.last
        from = [volley.x, volley.y, volley.z]
        volley.hit = volley.vx * mySide > 0 ? 2 : 1
        if (volley.hit > 1) rivalUntil = t + 20
        markBall(volley.x + volley.vx * secs, volley.z + volley.vz * secs)
      }
      const was = volley.x < NET, secs = t - volley.last
      Object.assign(volley, { x: from[0] + volley.vx * secs, y: from[1] + (LIFT - FALL * secs / 2) * secs, z: from[2] + volley.vz * secs })
      if (volley.hit === 1 && was !== volley.x < NET && volley.y < NET_TOP + 0.12) {
        from = [NET + (was ? -0.1 : 0.1) + volley.vx * 0.15 * secs, from[1], volley.z]
        volley.vx *= -0.15
        volley.vz = 0
      }
      if (volley.y < WATER) {
        sound('splash-small', [volley.x, WATER, volley.z], 0.4)
        if (alone && volley.hit === 1 && !home() && Math.hypot(volley.x - duckAt[0], volley.z - duckAt[1]) < vigour) launch(2, NET + mySide * (2.3 + 1.1 * Math.sin(t * 7)), 0.3 + 1.2 * Math.sin(t * 11))
        else if (t - playedAt < 20) point(!home())
        else newBall()
      }
    } else {
      volley.y = WATER + 0.04 * Math.sin(t * 3)
      if (!home()) newBall()
    }
    const [tx, tz] = volley.air && volley.hit === 1 ? mark : [NET - mySide * 2.4, 0.3], dx = tx - duckAt[0], dz = tz - duckAt[1]
    const step = Math.min(1, dt * vigour / (Math.hypot(dx, dz) || 1))
    duckAt = Math.abs(dx) > 4 ? [tx, tz] : [duckAt[0] + dx * step, duckAt[1] + dz * step]
    if (volley.air || ballBeat(t)) {
      vball.set({ at: spot([volley.x, volley.y, volley.z]) })
      duck.set({ at: spot([duckAt[0], WATER - 0.12, duckAt[1]]), turn: [0, quarter + 90 * mySide, 0], visible: alone })
    }
    // The spring board throws the player up; this carries them out over the water, beside the net.
    const up = t - dived
    if (up < 0.7 && p[2] < -0.6) plot.push(spot([-3, 9 - 26 * up, 4]))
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
    paidWheel(t)
    if (floor === CLUB) {
      lightShow()
      playPool(dt)
    }
  })
}
