// The tower's shell: outer walls, floors, the glass front, balconies, the entrance canopy and the roof's edge.
// The sides and the back have no rooms behind them to see into, so their glass is drawn: bands of lit rooms between slab edges of neon.
import { OUT, IN, LEVEL, APARTMENTS, HIGH, TOP, THICK, HOUSE, LIFT, POOL, BALCONY, BACK_DOOR as GATE, SKIN as g } from './layout.mjs'

export const CREAM = '#fff0dc', WHITE = '#ffffff', PINK = '#f79ac0', TEAL = '#4fd2c6', DARK = '#23252e', GOLD = '#e6bd5e'
const GLASS = '#8fe6e0', BASE = '#4a4350'
const BODY = '#f7f2ea', CHAR = '#15161f', SMOKE = '#2a7480', STEEL = '#e8eef2', INK = '#060508'

/** A number from 0 to 1 that is always the same for the same a, b, c: which rooms have their lights on. */
const chance = (a, b, c = 0) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
/** The slab edges that run round the building, lowest first, and the neon each carries: cyan and pink by turns. */
const EDGES = [LEVEL.club, ...APARTMENTS, LEVEL.pool]
const NEON = i => (i % 2 ? 'glowPink' : 'glowTeal')

export function tower(m, solid) {
  /** A wall you bump into, and its skin a little fatter around it. */
  const wall = (x0, y0, z0, x1, y1, z1, col = CREAM, mat = 'stucco') => {
    solid(x0, y0, z0, x1, y1, z1)
    m.box(mat, [x0 - g, y0, z0 - g], [x1 + g, y1, z1 + g], col)
  }

  // Outer walls, the whole height, and the two pylons that frame the balconies.
  // Back wall leaves a lobby door so you can walk out behind reception.
  wall(OUT.x0, 0, OUT.z0, GATE.x0, TOP, IN.z0)
  wall(GATE.x1, 0, OUT.z0, OUT.x1, TOP, IN.z0)
  wall(GATE.x0, GATE.y1, OUT.z0, GATE.x1, TOP, IN.z0)
  wall(OUT.x0, 0, IN.z0, IN.x0, TOP, OUT.z1)
  wall(IN.x1, 0, IN.z0, OUT.x1, TOP, OUT.z1)
  const front = BALCONY.z1 + g
  for (const [x0, x1] of [[OUT.x0, BALCONY.x0], [BALCONY.x1, OUT.x1]]) {
    const mid = (x0 + x1) / 2
    wall(x0, 0, OUT.z1, x1, TOP + 1.4, BALCONY.z1, PINK, 'satin')
    m.box('satin', [x0 + 0.05, TOP + 1.4, OUT.z1 + 0.12], [x1 - 0.05, TOP + 2, BALCONY.z1 - 0.1], PINK)
    m.box('satin', [x0 + 0.15, TOP + 2, OUT.z1 + 0.3], [x1 - 0.15, TOP + 2.6, BALCONY.z1 - 0.3], WHITE)
    m.box('glowPink', [mid - 0.1, TOP + 2.6, 2.75], [mid + 0.1, TOP + 3.1, 2.95], WHITE, { skip: 'd' })
    // A steel channel up the front with one bold line of pink light in it.
    m.box('exteriorMetal', [mid - 0.17, 0.5, front], [mid + 0.17, TOP + 1.3, front + 0.02], STEEL, { skip: 'b' })
    m.box('glowPink', [mid - 0.11, 0.4, front + 0.02], [mid + 0.11, TOP + 1.2, front + 0.08], WHITE, { skip: 'b' })
    m.box('glowTeal', [mid - 0.04, 0.5, front + 0.08], [mid + 0.04, TOP + 1.1, front + 0.11], WHITE, { skip: 'b' })
  }

  // Floors. The solid is see-through and the floor you see lies just under its top, so feet stand on what is drawn.
  // It is thicker than the slab that is drawn: see THICK.
  const slab = (y, z1) => {
    solid(OUT.x0, y - THICK, OUT.z0, OUT.x1, y, z1, true)
    m.box('paint', [IN.x0 - 0.02, y - 0.4, IN.z0 - 0.02], [IN.x1 + 0.02, y - 0.02, OUT.z1 + 0.02], WHITE, { skip: 'lrb' })
  }
  slab(LEVEL.club, OUT.z1)
  for (const y of APARTMENTS) slab(y, BALCONY.z1)
  slab(LEVEL.pool, OUT.z1)

  /** One sheet of glass in the front. From inside it is clear. warm: from outside it glows with the light of the room behind it. */
  const pane = (x0, y0, x1, y1, warm = false) => {
    const sheet = (mat, z, way, col) => m.face(mat, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, { normals: [0, 1, 2, 3].map(() => [0, 0, way]) })
    sheet('exteriorGlassClear', 2.04, -1, GLASS)
    sheet(warm ? 'exteriorGlassWarm' : 'exteriorGlassClear', 2.06, 1, warm ? WHITE : GLASS)
  }

  // The lobby's black marble floor, and its glass front in a gold frame, with the way in between x -2 and 2.
  const lobby = HIGH.lobby
  m.box('marble', [IN.x0, 0, IN.z0], [IN.x1, 0.03, OUT.z1], '#3a3238', { skip: 'dlrb' })
  m.box('marble', [GATE.x0, 0, OUT.z0 - 0.02], [GATE.x1, 0.03, IN.z0 + 0.05], '#3a3238', { skip: 'd' })
  solid(IN.x0, 0, IN.z1, -2, lobby, OUT.z1, true)
  solid(2, 0, IN.z1, IN.x1, lobby, OUT.z1, true)
  solid(-2, 3.2, IN.z1, 2, lobby, OUT.z1, true)
  pane(IN.x0, 0.12, -2, 3.14); pane(2, 0.12, IN.x1, 3.14); pane(IN.x0, 3.26, IN.x1, lobby - 0.12, true)
  for (const x of [-6.5, -4.25, 4.25, 6.5]) m.box('exteriorMetal', [x - 0.05, 0, 1.97], [x + 0.05, lobby, 2.13], GOLD)
  for (const x of [-2.07, 2.07]) m.box('exteriorMetal', [x - 0.07, 0, 1.96], [x + 0.07, lobby, 2.14], GOLD)
  m.box('exteriorMetal', [IN.x0, 0, 1.97], [-2, 0.12, 2.13], GOLD)
  m.box('exteriorMetal', [2, 0, 1.97], [IN.x1, 0.12, 2.13], GOLD)
  m.box('exteriorMetal', [IN.x0, 3.14, 1.95], [IN.x1, 3.26, 2.15], GOLD)
  m.box('exteriorMetal', [IN.x0, lobby - 0.12, 1.97], [IN.x1, lobby, 2.13], GOLD)

  // The windowless club level: a band of dark gloss across the front, with the backing and the frame for the name.
  solid(IN.x0, LEVEL.club, IN.z1, IN.x1, LEVEL.club + HIGH.club, OUT.z1)
  const face = OUT.z1 + g
  m.box('stucco', [IN.x0 - g, lobby, IN.z1 - g], [IN.x1 + g, LEVEL.a, face], WHITE, { skip: 'lr', mats: { f: 'exteriorGloss' }, face: { f: CHAR } })
  m.box('satin', [IN.x0, lobby, face], [IN.x1, LEVEL.club, face + 0.1], WHITE, { skip: 'b' })
  m.box('glowTeal', [IN.x0, LEVEL.club - 0.24, face + 0.1], [IN.x1, LEVEL.club - 0.16, face + 0.13], WHITE, { skip: 'b' })
  m.box('glowPink', [IN.x0, LEVEL.a - 0.36, face], [IN.x1, LEVEL.a - 0.28, face + 0.04], WHITE, { skip: 'b' })
  m.box('glowPink', [IN.x0, 0.08, face], [IN.x1, 0.22, face + 0.08], WHITE, { skip: 'b' })
  m.box('glowTeal', [IN.x0, 0.02, face + 0.02], [IN.x1, 0.08, face + 0.1], WHITE, { skip: 'b' })
  // Marquee: one black board the wordmark fills, one gold frame, a pink hairline. No extra bulbs.
  m.box('satin', [-5.72, 7.70, face], [5.72, 11.50, face + 0.1], '#050508', { skip: 'b' })
  m.box('glowGold', [-5.90, 11.50, face], [5.90, 11.70, face + 0.18], WHITE, { skip: 'b' })
  m.box('glowGold', [-5.90, 7.50, face], [5.90, 7.70, face + 0.18], WHITE, { skip: 'b' })
  for (const x of [-5.90, 5.74]) m.box('glowGold', [x, 7.70, face], [x + 0.16, 11.50, face + 0.18], WHITE, { skip: 'b' })
  m.box('glowPink', [-6.00, 11.70, face], [6.00, 11.78, face + 0.14], WHITE, { skip: 'b' })
  m.box('glowPink', [-6.00, 7.42, face], [6.00, 7.50, face + 0.14], WHITE, { skip: 'b' })
  for (const x of [-6.00, 5.90]) m.box('glowPink', [x, 7.50, face], [x + 0.10, 11.70, face + 0.14], WHITE, { skip: 'b' })
  for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) m.cyl('glowGold', [x, 3.06, 2.16], 0.04, 0.09, WHITE, { seg: 6 })
  m.box('glowGold', [-2.12, 3.12, 2.12], [2.12, 3.24, 2.28], WHITE, { skip: 'b' })
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = s * (7.05 + k * 0.5)
    m.box('glowPurple', [x - 0.06, LEVEL.club + 0.5 + k * 0.45, face], [x + 0.06, LEVEL.a - 0.9 - k * 0.45, face + 0.05], WHITE, { skip: 'b' })
  }

  // The apartments' glass fronts, with a door on to each balcony.
  const [door0, door1] = BALCONY.door
  solid(IN.x0, LEVEL.a, IN.z1, door0, LEVEL.pool - 0.4, OUT.z1, true)
  solid(door1, LEVEL.a, IN.z1, IN.x1, LEVEL.pool - 0.4, OUT.z1, true)
  APARTMENTS.forEach((y, i) => {
    const top = y + HIGH.apartment, neon = NEON(i + 1)
    solid(door0, y + 2.4, IN.z1, door1, top, OUT.z1, true)
    const posts = [IN.x0, door0, door1, -3, 0, 3, 6, IN.x1]
    posts.slice(1).forEach((x, b) => pane(posts[b], b === 1 ? y + 2.44 : y + 0.06, x, top - 0.06, b !== 1 && chance(i, b, 30) < 0.75))
    for (const x of posts.slice(1, -1)) m.box('satin', [x - 0.035, y, 1.98], [x + 0.035, top, 2.12], DARK)
    m.box('satin', [door0, y + 2.36, 1.98], [door1, y + 2.44, 2.12], DARK)
    m.box('satin', [IN.x0, y, 1.98], [door0, y + 0.06, 2.12], DARK)
    m.box('satin', [door1, y, 1.98], [IN.x1, y + 0.06, 2.12], DARK)
    m.box('satin', [IN.x0, top - 0.06, 1.98], [IN.x1, top, 2.12], DARK)
    // The balcony: a tiled floor, a white slab edge with a line of neon, a front of smoked glass under a steel rail, and lights under it.
    m.box('paint', [BALCONY.x0, y - 0.25, OUT.z1], [BALCONY.x1, y - 0.01, BALCONY.z1], WHITE, { skip: 'b', mats: { u: 'tile' }, face: { u: '#f3e2cf' } })
    solid(BALCONY.x0, y, BALCONY.z1 - 0.1, BALCONY.x1, y + 1, BALCONY.z1)
    m.box('exteriorGloss', [BALCONY.x0, y - 0.01, BALCONY.z1 - 0.1 - g], [BALCONY.x1, y + 1, front], SMOKE, { skip: 'du' })
    m.box('exteriorMetal', [BALCONY.x0, y + 1, BALCONY.z1 - 0.15], [BALCONY.x1, y + 1.05, front + 0.02], STEEL)
    m.box('satin', [BALCONY.x0, y - 0.32, BALCONY.z1 - 0.14], [BALCONY.x1, y - 0.02, front + 0.05], WHITE)
    m.box(neon, [BALCONY.x0, y - 0.21, front + 0.05], [BALCONY.x1, y - 0.12, front + 0.09], WHITE, { skip: 'b' })
    for (let x = -7; x < 7.1; x += 2.8) m.box('glowWarm', [x - 0.16, y - 0.27, 2.7], [x + 0.16, y - 0.25, 3.02], WHITE, { skip: 'u' })
  })

  // The roof: the deck around the pool, the pool's glass front, and a low wall round the rest.
  solid(OUT.x0, LEVEL.pool, OUT.z0, OUT.x1, LEVEL.deck, POOL.z0, true)
  solid(POOL.x1, LEVEL.pool, POOL.z0, OUT.x1, LEVEL.deck, OUT.z1, true)
  solid(OUT.x0, LEVEL.pool, POOL.z0, POOL.x0, LEVEL.deck, OUT.z1, true)
  solid(POOL.x1, LEVEL.deck, IN.z1, IN.x1, TOP, OUT.z1)
  solid(IN.x0, LEVEL.deck, IN.z1, POOL.x0, TOP, OUT.z1)
  m.box('stucco', [POOL.x1, LEVEL.pool - 0.02, IN.z1 - g], [IN.x1 + g, TOP, face], WHITE, { mats: { f: 'satin' }, face: { f: BODY } })
  m.box('stucco', [IN.x0 - g, LEVEL.pool - 0.02, IN.z1 - g], [POOL.x0, TOP, face], WHITE, { mats: { f: 'satin' }, face: { f: BODY } })
  solid(POOL.x0, LEVEL.pool, IN.z1, POOL.x1, TOP, OUT.z1, true)
  m.box('glass', [POOL.x0, LEVEL.pool - 0.02, 1.97], [POOL.x1, TOP, 2.13], '#7fe8e0')
  for (const x of [POOL.x0, POOL.x1]) m.box('chrome', [x - 0.06, LEVEL.pool - 0.02, 1.93], [x + 0.06, TOP + 0.05, 2.17], STEEL)
  m.box('chrome', [POOL.x0, TOP, 1.95], [POOL.x1, TOP + 0.05, 2.15], STEEL)
  // The roof's slab edge across the front, and the crown's two lines on the low walls beside the pool.
  m.box('satin', [IN.x0, LEVEL.pool - 0.4, face], [IN.x1, LEVEL.pool, face + 0.1], WHITE, { skip: 'b' })
  m.box(NEON(4), [IN.x0, LEVEL.pool - 0.24, face + 0.1], [IN.x1, LEVEL.pool - 0.16, face + 0.13], WHITE, { skip: 'b' })
  for (const [x0, x1] of [[IN.x0, POOL.x0 - 0.06], [POOL.x1 + 0.06, IN.x1]]) {
    m.box('satin', [x0, TOP - 0.45, face], [x1, TOP, face + 0.12], WHITE, { skip: 'b' })
    m.box('glowPink', [x0, TOP - 0.15, face + 0.12], [x1, TOP - 0.05, face + 0.15], WHITE, { skip: 'b' })
    m.box('glowTeal', [x0, TOP - 0.55, face], [x1, TOP - 0.49, face + 0.04], WHITE, { skip: 'b' })
  }
  // A pink line of light round the top.
  m.box('glowPink', [OUT.x0 - g, TOP, OUT.z0 - g], [IN.x0 + g, TOP + 0.05, OUT.z1], PINK)
  m.box('glowPink', [IN.x1 - g, TOP, LIFT.z1], [OUT.x1 + g, TOP + 0.05, OUT.z1], PINK)
  m.box('glowPink', [IN.x0 + g, TOP, OUT.z0 - g], [LIFT.x0 - 0.3, TOP + 0.05, IN.z0 + g], PINK)
  m.box('glowPink', [POOL.x1 + 0.06, TOP, IN.z1 - g], [IN.x1 - g, TOP + 0.05, OUT.z1 + g], PINK)
  m.box('glowPink', [IN.x0 + g, TOP, IN.z1 - g], [POOL.x0 - 0.06, TOP + 0.05, OUT.z1 + g], PINK)

  // The elevator's side wall runs the whole height, and on the roof it becomes a little house. Its roof is solid as deep as a floor is.
  const side = LIFT.x0 - 0.3
  solid(side, HIGH.lobby, LIFT.z0, LIFT.x0, HOUSE, LIFT.z1)
  solid(side, TOP, OUT.z0, OUT.x1, HOUSE, IN.z0)
  solid(IN.x1, TOP, IN.z0, OUT.x1, HOUSE, LIFT.z1)
  solid(side, HOUSE + 0.3 - THICK, OUT.z0, OUT.x1, HOUSE + 0.3, LIFT.z1, true)
  m.box('stucco', [side - g, LEVEL.deck, LIFT.z0], [LIFT.x0 + g, HOUSE, LIFT.z1 + g], WHITE)
  m.box('stucco', [side - g, TOP, OUT.z0 - g], [OUT.x1 + g, HOUSE, IN.z0 + g], WHITE)
  m.box('stucco', [IN.x1 - g, TOP, IN.z0], [OUT.x1 + g, HOUSE, LIFT.z1 + g], WHITE)
  m.box('stucco', [LIFT.x0 + g, LEVEL.deck + LIFT.high - 0.6, LIFT.z1 - 0.15], [IN.x1 - g, HOUSE, LIFT.z1 + g], WHITE)
  m.box('satin', [side - 0.15, HOUSE, OUT.z0 - 0.06], [OUT.x1 + 0.06, HOUSE + 0.3, LIFT.z1 + 0.15], WHITE)
  m.box('glowTeal', [side - 0.15, HOUSE + 0.08, LIFT.z1 + 0.15], [OUT.x1 + 0.06, HOUSE + 0.2, LIFT.z1 + 0.18], TEAL)
  m.box('glowTeal', [side - 0.18, HOUSE + 0.08, OUT.z0 - 0.06], [side - 0.15, HOUSE + 0.2, LIFT.z1 + 0.15], TEAL)
  m.box('glowPink', [OUT.x1 + 0.06, HOUSE + 0.08, OUT.z0 - 0.06], [OUT.x1 + 0.09, HOUSE + 0.2, LIFT.z1 + 0.15], WHITE)
  m.box('glowPink', [side - 0.15, HOUSE + 0.08, OUT.z0 - 0.09], [OUT.x1 + 0.06, HOUSE + 0.2, OUT.z0 - 0.06], WHITE)

  // ------------------------------------------------------------ The sides and the back
  // Each is dressed the same way, in its own terms: a to b along the wall, y up, and d out from the wall's skin.
  // The back wall is 0.2 m from the plot's edge, so everything on it is thin: step is one layer, clad the piers, edge the slab edges.
  const FACES = {
    left: { along: 'z', at: OUT.x0 - g, out: -1, step: 0.02, clad: 0.15, edge: 0.35 },
    right: { along: 'z', at: OUT.x1 + g, out: 1, step: 0.02, clad: 0.15, edge: 0.35 },
    back: { along: 'x', at: OUT.z0 - g, out: -1, step: 0.01, clad: 0.07, edge: 0.12 },
  }
  /** A box on a face. skip: i the side against the wall, o the outer, s the two ends, d and u. */
  const put = (F, mat, a0, a1, y0, y1, d0, d1, col = WHITE, skip = 'i') => {
    const p0 = F.at + F.out * d0, p1 = F.at + F.out * d1, lo = Math.min(p0, p1), hi = Math.max(p0, p1)
    const z = F.along === 'z', inner = z ? 'lr' : 'bf', names = { i: inner[F.out > 0 ? 0 : 1], o: inner[F.out > 0 ? 1 : 0], s: z ? 'bf' : 'lr' }
    const letters = [...skip].map(c => names[c] ?? c).join('')
    if (z) m.box(mat, [lo, y0, a0], [hi, y1, a1], col, { skip: letters })
    else m.box(mat, [a0, y0, lo], [a1, y1, hi], col, { skip: letters })
  }
  // How a lit room looks from outside, top to bottom: bright under the ceiling, deeper towards the floor.
  const GOLD3 = ['exteriorRoomGold', 'exteriorRoomAmber', 'exteriorRoomDeep'], BRIGHT3 = ['exteriorRoomGold', 'exteriorRoomGold', 'exteriorRoomAmber']
  const DIM3 = ['exteriorRoomAmber', 'exteriorRoomDeep', 'exteriorRoomDeep'], ROSE3 = ['exteriorRoomRose', 'exteriorRoomRose', 'exteriorRoomDeep']
  const AQUA3 = ['exteriorRoomAqua', 'exteriorRoomAqua', 'exteriorGlassDark']
  const ROOMS = [GOLD3, GOLD3, BRIGHT3, DIM3, GOLD3, ROSE3, DIM3, BRIGHT3, GOLD3, AQUA3]
  /** A lit window in three strips. */
  const lit = (F, room, a0, a1, y0, y1, low = 1.05, high = 0.8) => {
    const t = F.step
    put(F, room[2], a0, a1, y0, y0 + low, 0, t, WHITE, 'isdu')
    put(F, room[1], a0, a1, y0 + low, y1 - high, 0, t, WHITE, 'isdu')
    put(F, room[0], a0, a1, y1 - high, y1, 0, t, WHITE, 'isdu')
  }
  /** A band of floor-to-ceiling glass from a0 to a1: rooms of one to three bays, most with their lights on. */
  const glazing = (F, a0, a1, y0, y1, bays, seed) => {
    const wide = (a1 - a0) / bays, t = F.step
    let room = null, left = 0
    for (let b = 0; b < bays; b++) {
      const from = a0 + b * wide, to = from + wide
      if (!left) {
        left = 1 + Math.floor(chance(seed, b, 1) * 3)
        room = chance(seed, b, 2) < 0.18 ? null : ROOMS[Math.floor(chance(seed, b, 3) * ROOMS.length)]
      }
      left--
      if (!room) {
        put(F, 'exteriorGlassDark', from, to, y0, y1, 0, t, WHITE, 'isdu')
        if (chance(seed, b, 4) < 0.45) put(F, 'screen', from + wide * 0.3, from + wide * 0.75, y0 + 0.9, y0 + 1.4, 0, t * 2, WHITE, 'isdu')
        continue
      }
      lit(F, room, from, to, y0, y1)
      // A curtain drawn part of the way, a sofa or a table against the light, a lamp.
      const r = chance(seed, b, 5)
      if (r < 0.36) { const w = wide * (0.28 + 0.3 * chance(seed, b, 6)); put(F, 'exteriorRoomDeep', r < 0.18 ? from : to - w, r < 0.18 ? from + w : to, y0, y1, 0, t * 2, WHITE, 'isdu') }
      if (chance(seed, b, 7) < 0.55) put(F, 'satin', from + wide * 0.12, to - wide * (0.12 + 0.3 * chance(seed, b, 8)), y0, y0 + 0.5 + 0.4 * chance(seed, b, 9), 0, t * 3, INK, 'isdu')
      if (chance(seed, b, 10) < 0.4) {
        const x = from + wide * (0.3 + 0.4 * chance(seed, b, 11))
        put(F, 'satin', x - 0.025, x + 0.025, y0, y0 + 1.5, 0, t * 3, INK, 'isdu')
        put(F, 'glowWarm', x - 0.17, x + 0.17, y0 + 1.5, y0 + 1.78, 0, t * 3.5, WHITE, 'isdu')
      }
    }
    for (let b = 0; b <= bays; b++) put(F, 'satin', a0 + b * wide - 0.045, a0 + b * wide + 0.045, y0, y1, 0, t * 6, DARK, 'idu')
    put(F, 'satin', a0, a1, y0 + 1.02, y0 + 1.09, 0, t * 5.5, DARK, 'is')
  }

  /** Split a span around a hole. */
  const spans = (from, to, hole) => {
    if (!hole || to <= hole.a0 || from >= hole.a1) return [[from, to]]
    const out = []
    if (from < hole.a0) out.push([from, Math.min(to, hole.a0)])
    if (to > hole.a1) out.push([Math.max(from, hole.a1), to])
    return out
  }
  /** One whole face from a0 to a1, with glass from g0 to g1. core: the elevator's end is a pink pier, to the top of its house. hole: skip lobby glass in that bay. */
  const dress = (F, a0, a1, g0, g1, bays, seed, core, wrap = 0, hole = null) => {
    const { clad, edge, step: t } = F
    for (const [u, v] of spans(a0, a1, hole)) put(F, 'marble', u, v, 0, 1, 0, clad * 0.7, BASE, 'id')
    // The piers at the two ends.
    for (const [p0, p1, pink] of [[a0, g0, core === 'low'], [g1, a1, core === 'high']]) {
      put(F, 'satin', p0, p1, 1, pink ? HOUSE : TOP, 0, clad, pink ? PINK : BODY, 'id')
      if (pink) for (const u of [0.3, 0.7]) { const a = p0 + (p1 - p0) * u; put(F, 'glowTeal', a - 0.06, a + 0.06, 1.4, HOUSE - 0.4, clad, clad + 0.03, WHITE, 'i') }
    }
    // The lobby: tall glass in gold frames, the hall's warm light behind it.
    const wide = (g1 - g0) / bays
    if (hole) {
      for (const [u, v] of spans(g0, g1, hole)) lit(F, GOLD3, u, v, 1, hole.y1, hole.y1 - 1.15, 0.2)
      lit(F, GOLD3, g0, g1, hole.y1, HIGH.lobby, 2.3, 1.5)
    } else {
      lit(F, GOLD3, g0, g1, 1, HIGH.lobby, 2.3, 1.5)
    }
    for (let b = 0; b <= bays; b++) {
      const mx = g0 + b * wide
      if (hole && mx > hole.a0 + 0.02 && mx < hole.a1 - 0.02) continue
      put(F, 'exteriorMetal', mx - 0.05, mx + 0.05, 1, HIGH.lobby, 0, t * 6, GOLD, 'idu')
    }
    put(F, 'exteriorMetal', g0, g1, 3.24, 3.36, 0, t * 5.5, GOLD, 'is')
    // The club has no windows: a band of dark gloss with slits of purple light.
    put(F, 'exteriorGloss', g0, g1, LEVEL.club, LEVEL.a - 0.4, 0, clad, CHAR, 'id')
    for (let b = 0; b <= bays; b++) {
      const a = g0 + (g1 - g0) * b / bays
      put(F, 'glowPurple', a - 0.05, a + 0.05, LEVEL.club + 0.55, LEVEL.a - 0.95, clad, clad + 0.03, WHITE, 'i')
    }
    // The apartments.
    APARTMENTS.forEach((y, i) => glazing(F, g0, g1, y, y + HIGH.apartment, bays, seed + i * 7))
    // The slab edges, each with its line of neon, and the white wall of the roof under the crown.
    EDGES.forEach((y, i) => {
      put(F, 'satin', a0 - wrap, a1 + wrap, y - 0.4, y, 0, edge, WHITE, 'i')
      put(F, NEON(i), a0 - wrap, a1 + wrap, y - 0.25, y - 0.15, edge, edge + 0.03, WHITE, 'i')
    })
    put(F, 'satin', g0, g1, LEVEL.pool, TOP - 0.45, 0, clad, BODY, 'idus')
    put(F, 'satin', a0 - wrap, a1 + wrap, TOP - 0.45, TOP, 0, edge, WHITE, 'i')
    put(F, 'glowPink', a0 - wrap, a1 + wrap, TOP - 0.16, TOP - 0.05, edge, edge + 0.03, WHITE, 'i')
    put(F, 'glowTeal', a0, a1, TOP - 0.56, TOP - 0.5, clad, clad + 0.03, WHITE, 'i')
  }
  const z0 = OUT.z0 - g, z1 = OUT.z1 - g
  dress(FACES.left, z0, z1, -11, 1.4, 8, 11)
  dress(FACES.right, z0, z1, -8.55, 1.4, 6, 23, 'low')
  dress(FACES.back, OUT.x0 - g - 0.15, OUT.x1 + g + 0.15, -8.2, 5.25, 8, 37, 'high', 0.23, { a0: GATE.x0, a1: GATE.x1, y1: GATE.y1 })
  // Gold portal and a lit EXIT bar on the back door, so the way out reads from the alley.
  {
    const zOut = OUT.z0 - 0.04, zIn = IN.z0
    m.box('exteriorGloss', [GATE.x0 - 0.16, 0, zOut], [GATE.x0, GATE.y1 + 0.18, zIn], CHAR)
    m.box('exteriorGloss', [GATE.x1, 0, zOut], [GATE.x1 + 0.16, GATE.y1 + 0.18, zIn], CHAR)
    m.box('exteriorGloss', [GATE.x0 - 0.16, GATE.y1, zOut], [GATE.x1 + 0.16, GATE.y1 + 0.18, zIn], CHAR)
    m.box('glowGold', [GATE.x0 - 0.06, 0.08, zOut - 0.02], [GATE.x0 + 0.03, GATE.y1, zOut + 0.03], WHITE)
    m.box('glowGold', [GATE.x1 - 0.03, 0.08, zOut - 0.02], [GATE.x1 + 0.06, GATE.y1, zOut + 0.03], WHITE)
    m.box('glowPink', [GATE.x0 - 0.1, GATE.y1 + 0.02, zOut - 0.02], [GATE.x1 + 0.1, GATE.y1 + 0.1, zOut + 0.03], WHITE)
    m.box('paint', [GATE.x0 + 0.12, GATE.y1 + 0.14, zOut - 0.05], [GATE.x1 - 0.12, GATE.y1 + 0.5, zOut + 0.02], CHAR)
    m.box('glowGold', [GATE.x0 + 0.16, GATE.y1 + 0.18, zOut - 0.06], [GATE.x1 - 0.16, GATE.y1 + 0.46, zOut - 0.02], WHITE)
    m.box('satin', [GATE.x0 - 0.35, GATE.y1 + 0.48, zOut - 0.55], [GATE.x1 + 0.35, GATE.y1 + 0.56, zOut + 0.12], CHAR)
  }
  // The pylons' outer sides, and a line of pink light up each of the four corners.
  for (const F of [FACES.left, FACES.right]) {
    put(F, 'satin', z1, front, 0, TOP + 1.4, 0, 0.2, PINK, 'i')
    put(F, 'glowPink', 2.78, 2.92, 1.2, TOP + 1.2, 0.2, 0.23, WHITE, 'i')
    put(F, 'glowPink', z0 - 0.12, z0, 1, TOP - 0.45, 0.1, 0.22, WHITE, 'i')
  }

  // The entrance: a dark portal with a pink outline and gold light in its sides, under a canopy with a lit underside on two gold columns.
  for (const s of [-1, 1]) {
    m.box('exteriorGloss', [s * 2.28 - 0.14, 0, 2.14], [s * 2.28 + 0.14, 3.62, 2.48], CHAR)
    m.box('glowPink', [s * 2.28 - 0.05, 0.08, 2.48], [s * 2.28 + 0.05, 3.5, 2.56], WHITE, { skip: 'b' })
    m.box('glowGold', [s * 2 - 0.03, 0.15, 2.2], [s * 2 + 0.03, 3.15, 2.44], WHITE)
    m.box('glowTeal', [s * 2.28 - 0.02, 0.2, 2.56], [s * 2.28 + 0.02, 3.4, 2.6], WHITE, { skip: 'b' })
  }
  m.box('exteriorGloss', [-2.14, 3.26, 2.14], [2.14, 3.62, 2.48], CHAR)
  m.box('glowPink', [-2.315, 3.4, 2.48], [2.315, 3.47, 2.52], WHITE, { skip: 'b' })
  m.box('exteriorGloss', [-4.1, 4, face], [4.1, 4.34, 4.55], CHAR)
  m.box('exteriorRoomGold', [-3.75, 3.97, 2.5], [3.75, 4, 4.3], WHITE, { skip: 'u' })
  for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) m.box('glowWarm', [x - 0.2, 3.95, 3.2], [x + 0.2, 3.97, 3.6], WHITE, { skip: 'u' })
  m.box('glowPink', [-4.13, 4.12, 4.55], [4.13, 4.22, 4.58], WHITE, { skip: 'b' })
  m.box('exteriorMetal', [-4.1, 4.34, face], [4.1, 4.38, 4.55], GOLD, { skip: 'd' })
  for (const s of [-1, 1]) {
    m.box('glowPink', [s * 4.115 - 0.015, 4.12, face + 0.1], [s * 4.115 + 0.015, 4.22, 4.58], WHITE)
    m.cyl('exteriorMetal', [s * 3.6, 0, 4.15], 0.16, 4, GOLD, { seg: 14, caps: 'none' })
    m.cyl('marble', [s * 3.6, 0, 4.15], 0.27, 0.25, WHITE, { seg: 14 })
    m.cyl('glowGold', [s * 3.6, 0.25, 4.15], 0.19, 0.06, WHITE, { seg: 14, caps: 'none' })
    m.cyl('exteriorMetal', [s * 3.6, 3.8, 4.15], 0.17, 0.2, GOLD, { seg: 14, r2: 0.26, caps: 'none' })
    solid(s * 3.6 - 0.12, 0, 4.03, s * 3.6 + 0.12, 4, 4.27)
  }

  // The frame for the name on the roof, against the back wall.
  const sign = TOP + 1.4
  for (const x of [-8.1, 4.6]) m.box('paint', [x - 0.08, TOP, -11.45], [x + 0.08, sign + 3.2, -11.3], DARK)
  m.box('paint', [-8.3, sign, -11.5], [4.8, sign + 3.1, -11.4], '#17181f')
  m.box('glowPink', [-8.3, sign + 3.1, -11.5], [4.8, sign + 3.18, -11.36], PINK)
  m.box('glowPink', [-8.3, sign - 0.08, -11.5], [4.8, sign, -11.36], PINK)
  for (const x of [-8.34, 4.8]) m.box('glowPink', [x, sign - 0.08, -11.5], [x + 0.04, sign + 3.18, -11.36], PINK)
}
