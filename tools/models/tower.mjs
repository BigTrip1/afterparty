// The tower's shell: outer walls, floors, the glass front, balconies, the entrance canopy and the roof's edge.
import { OUT, IN, LEVEL, APARTMENTS, HIGH, TOP, THICK, HOUSE, LIFT, POOL, BALCONY, SKIN as g } from './layout.mjs'

export const CREAM = '#fff0dc', WHITE = '#ffffff', PINK = '#f79ac0', TEAL = '#4fd2c6', DARK = '#23252e', GOLD = '#e6bd5e'
const GLASS = '#8fe6e0', WINDOW = '#3aa6ad', BASE = '#4a4350'

export function tower(m, solid) {
  /** A wall you bump into, and its stucco a little fatter around it. */
  const wall = (x0, y0, z0, x1, y1, z1, col = CREAM) => {
    solid(x0, y0, z0, x1, y1, z1)
    m.box('stucco', [x0 - g, y0, z0 - g], [x1 + g, y1, z1 + g], col)
  }

  // Outer walls, the whole height, and the two pylons that frame the balconies.
  wall(OUT.x0, 0, OUT.z0, OUT.x1, TOP, IN.z0)
  wall(OUT.x0, 0, IN.z0, IN.x0, TOP, OUT.z1)
  wall(IN.x1, 0, IN.z0, OUT.x1, TOP, OUT.z1)
  for (const [x0, x1] of [[OUT.x0, BALCONY.x0], [BALCONY.x1, OUT.x1]]) {
    const mid = (x0 + x1) / 2
    wall(x0, 0, OUT.z1, x1, TOP + 1.4, BALCONY.z1, PINK)
    m.box('stucco', [x0 + 0.05, TOP + 1.4, OUT.z1 + 0.12], [x1 - 0.05, TOP + 2, BALCONY.z1 - 0.1], PINK)
    m.box('stucco', [x0 + 0.15, TOP + 2, OUT.z1 + 0.3], [x1 - 0.15, TOP + 2.6, BALCONY.z1 - 0.3], WHITE)
    m.box('glowPink', [mid - 0.16, 0.6, BALCONY.z1 + g], [mid - 0.1, TOP + 1.2, BALCONY.z1 + g + 0.03], PINK)
    m.box('glowWhite', [mid - 0.03, 0.6, BALCONY.z1 + g], [mid + 0.03, TOP + 1.2, BALCONY.z1 + g + 0.03], WHITE)
    m.box('glowTeal', [mid + 0.1, 0.6, BALCONY.z1 + g], [mid + 0.16, TOP + 1.2, BALCONY.z1 + g + 0.03], TEAL)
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

  // The lobby's black marble floor, and its glass front with the way in between x -2 and 2.
  const lobby = HIGH.lobby
  m.box('marble', [IN.x0, 0, IN.z0], [IN.x1, 0.03, OUT.z1], '#3a3238', { skip: 'dlrb' })
  solid(IN.x0, 0, IN.z1, -2, lobby, OUT.z1, true)
  solid(2, 0, IN.z1, IN.x1, lobby, OUT.z1, true)
  solid(-2, 3.2, IN.z1, 2, lobby, OUT.z1, true)
  m.box('glass', [IN.x0, 0.12, 2.02], [-2, lobby, 2.08], GLASS)
  m.box('glass', [2, 0.12, 2.02], [IN.x1, lobby, 2.08], GLASS)
  m.box('glass', [-2, 3.26, 2.02], [2, lobby, 2.08], GLASS)
  for (const x of [-6.5, -4.25, -2.05, 2.05, 4.25, 6.5]) m.box('chrome', [x - 0.05, 0, 1.97], [x + 0.05, lobby, 2.13], GOLD)
  m.box('chrome', [IN.x0, 0, 1.97], [-2, 0.12, 2.13], GOLD)
  m.box('chrome', [2, 0, 1.97], [IN.x1, 0.12, 2.13], GOLD)
  m.box('chrome', [-2.1, 3.14, 1.95], [2.1, 3.26, 2.15], GOLD)

  // The windowless club level: a white band across the front, where the name goes.
  solid(IN.x0, LEVEL.club, IN.z1, IN.x1, LEVEL.club + HIGH.club, OUT.z1)
  m.box('stucco', [IN.x0 - g, lobby, IN.z1 - g], [IN.x1 + g, LEVEL.a, OUT.z1 + g], WHITE, { skip: 'lr' })
  m.box('glowTeal', [IN.x0, LEVEL.club - 0.2, OUT.z1 + g], [IN.x1, LEVEL.club - 0.12, OUT.z1 + g + 0.04], TEAL)
  m.box('glowPink', [IN.x0, LEVEL.a - 0.28, OUT.z1 + g], [IN.x1, LEVEL.a - 0.2, OUT.z1 + g + 0.04], PINK)
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = s * (6.5 + k * 0.5)
    m.box('stucco', [x - 0.11, LEVEL.club + 0.2 + k * 0.25, OUT.z1 + g], [x + 0.11, LEVEL.a - 0.6 - k * 0.25, OUT.z1 + g + 0.1], TEAL)
  }

  // The apartments' glass fronts, with a door on to each balcony.
  const [door0, door1] = BALCONY.door
  solid(IN.x0, LEVEL.a, IN.z1, door0, LEVEL.pool - 0.4, OUT.z1, true)
  solid(door1, LEVEL.a, IN.z1, IN.x1, LEVEL.pool - 0.4, OUT.z1, true)
  for (const y of APARTMENTS) {
    const top = y + HIGH.apartment
    solid(door0, y + 2.4, IN.z1, door1, top, OUT.z1, true)
    m.box('glass', [IN.x0, y + 0.06, 2.02], [door0, top, 2.08], GLASS)
    m.box('glass', [door1, y + 0.06, 2.02], [IN.x1, top, 2.08], GLASS)
    m.box('glass', [door0, y + 2.44, 2.02], [door1, top, 2.08], GLASS)
    for (const x of [door0, door1, -3, 0, 3, 6]) m.box('satin', [x - 0.035, y, 1.98], [x + 0.035, top, 2.12], DARK)
    m.box('satin', [door0, y + 2.36, 1.98], [door1, y + 2.44, 2.12], DARK)
    m.box('satin', [IN.x0, y, 1.98], [door0, y + 0.06, 2.12], DARK)
    m.box('satin', [door1, y, 1.98], [IN.x1, y + 0.06, 2.12], DARK)
    m.box('satin', [IN.x0, top - 0.06, 1.98], [IN.x1, top, 2.12], DARK)
    // The balcony: a tiled floor, a low teal front with a pink light along its top and a teal one beneath.
    m.box('paint', [BALCONY.x0, y - 0.25, OUT.z1], [BALCONY.x1, y - 0.01, BALCONY.z1], WHITE, { skip: 'b', mats: { u: 'tile' }, face: { u: '#f3e2cf' } })
    solid(BALCONY.x0, y, BALCONY.z1 - 0.1, BALCONY.x1, y + 1, BALCONY.z1)
    m.box('stucco', [BALCONY.x0, y - 0.25, BALCONY.z1 - 0.1 - g], [BALCONY.x1, y + 1, BALCONY.z1 + g], TEAL)
    m.box('glowPink', [BALCONY.x0, y + 1, BALCONY.z1 - 0.11], [BALCONY.x1, y + 1.045, BALCONY.z1 + 0.01], PINK)
    m.box('glowTeal', [BALCONY.x0, y - 0.3, BALCONY.z1 - 0.12], [BALCONY.x1, y - 0.25, BALCONY.z1], TEAL)
  }

  // The roof: the deck around the pool, the pool's glass front, and a low wall round the rest.
  solid(OUT.x0, LEVEL.pool, OUT.z0, OUT.x1, LEVEL.deck, POOL.z0, true)
  solid(POOL.x1, LEVEL.pool, POOL.z0, OUT.x1, LEVEL.deck, OUT.z1, true)
  solid(OUT.x0, LEVEL.pool, POOL.z0, POOL.x0, LEVEL.deck, OUT.z1, true)
  solid(POOL.x1, LEVEL.deck, IN.z1, IN.x1, TOP, OUT.z1)
  solid(IN.x0, LEVEL.deck, IN.z1, POOL.x0, TOP, OUT.z1)
  m.box('stucco', [POOL.x1, LEVEL.pool - 0.02, IN.z1 - g], [IN.x1 + g, TOP, OUT.z1 + g], WHITE)
  m.box('stucco', [IN.x0 - g, LEVEL.pool - 0.02, IN.z1 - g], [POOL.x0, TOP, OUT.z1 + g], WHITE)
  solid(POOL.x0, LEVEL.pool, IN.z1, POOL.x1, TOP, OUT.z1, true)
  m.box('glass', [POOL.x0, LEVEL.pool - 0.02, 1.97], [POOL.x1, TOP, 2.13], '#7fe8e0')
  for (const x of [POOL.x0, POOL.x1]) m.box('chrome', [x - 0.06, LEVEL.pool - 0.02, 1.93], [x + 0.06, TOP + 0.05, 2.17], '#e8eef2')
  m.box('chrome', [POOL.x0, TOP, 1.95], [POOL.x1, TOP + 0.05, 2.15], '#e8eef2')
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
  m.box('stucco', [side - 0.15, HOUSE, OUT.z0 - 0.06], [OUT.x1 + 0.06, HOUSE + 0.3, LIFT.z1 + 0.15], PINK)
  m.box('glowTeal', [side - 0.15, HOUSE + 0.08, LIFT.z1 + 0.15], [OUT.x1 + 0.06, HOUSE + 0.2, LIFT.z1 + 0.18], TEAL)

  // Mirror windows and coloured bands on the sides and the back, which have no glass to see through.
  const sides = [
    (a, b, y0, y1, out, mat, col) => m.box(mat, [OUT.x0 - g - out, y0, a], [OUT.x0 - g + 0.01, y1, b], col),
    (a, b, y0, y1, out, mat, col) => m.box(mat, [OUT.x1 + g - 0.01, y0, a], [OUT.x1 + g + out, y1, b], col),
  ]
  const back = (a, b, y0, y1, out, mat, col) => m.box(mat, [a, y0, OUT.z0 - g - out], [b, y1, OUT.z0 - g + 0.01], col)
  for (const put of sides) {
    put(OUT.z0 - g, OUT.z1 + g, 0, 0.9, 0.04, 'marble', BASE)
    put(IN.z0, OUT.z1, LEVEL.club, LEVEL.club + HIGH.club, 0.03, 'stucco', PINK)
    for (const y of APARTMENTS) {
      put(OUT.z0 - g, OUT.z1, y - 0.4, y, 0.03, 'stucco', TEAL)
      for (const z of [-10.6, -7.4, -4.2, -1]) {
        put(z, z + 2.4, y + 0.8, y + 2.9, 0.045, 'mirror', WINDOW)
        put(z - 0.06, z + 2.46, y + 0.72, y + 0.8, 0.08, 'paint', WHITE)
      }
    }
  }
  back(OUT.x0, OUT.x1, 0, 0.9, 0.04, 'marble', BASE)
  back(OUT.x0, OUT.x1, LEVEL.club, LEVEL.club + HIGH.club, 0.03, 'stucco', PINK)
  for (const y of APARTMENTS) {
    back(OUT.x0, OUT.x1, y - 0.4, y, 0.03, 'stucco', TEAL)
    for (const x of [-8, -4.8, -1.6, 1.6]) {
      back(x, x + 2.4, y + 0.8, y + 2.9, 0.045, 'mirror', WINDOW)
      back(x - 0.06, x + 2.46, y + 0.72, y + 0.8, 0.08, 'paint', WHITE)
    }
  }

  // The entrance canopy on two gold columns, and a frame of pink light round the door.
  m.box('paint', [-4, 4, OUT.z1 + g], [4, 4.3, 4.5], WHITE)
  m.box('glowPink', [-4.03, 4.1, 4.5], [4.03, 4.2, 4.53], PINK)
  for (const s of [-1, 1]) {
    m.box('glowPink', [s * 4.015 - 0.015, 4.1, OUT.z1 + 0.1], [s * 4.015 + 0.015, 4.2, 4.53], PINK)
    m.cyl('chrome', [s * 3.6, 0, 4.15], 0.16, 4, GOLD, { seg: 14, caps: 'none' })
    m.cyl('marble', [s * 3.6, 0, 4.15], 0.26, 0.25, WHITE, { seg: 14 })
    solid(s * 3.6 - 0.12, 0, 4.03, s * 3.6 + 0.12, 4, 4.27)
    m.box('glowPink', [s * 2.2 - 0.04, 0.1, OUT.z1 + g], [s * 2.2 + 0.04, 3.4, OUT.z1 + g + 0.05], PINK)
  }
  m.box('glowPink', [-2.24, 3.4, OUT.z1 + g], [2.24, 3.48, OUT.z1 + g + 0.05], PINK)
  for (const x of [-2.6, 0, 2.6]) m.box('glowWarm', [x - 0.25, 3.97, 3.1], [x + 0.25, 4, 3.6], '#ffd7a0', { skip: 'u' })

  // The frame for the name on the roof, against the back wall.
  const sign = TOP + 1.4
  for (const x of [-8.1, 4.6]) m.box('paint', [x - 0.08, TOP, -11.45], [x + 0.08, sign + 3.2, -11.3], DARK)
  m.box('paint', [-8.3, sign, -11.5], [4.8, sign + 3.1, -11.4], '#17181f')
  m.box('glowPink', [-8.3, sign + 3.1, -11.5], [4.8, sign + 3.18, -11.36], PINK)
  m.box('glowPink', [-8.3, sign - 0.08, -11.5], [4.8, sign, -11.36], PINK)
  for (const x of [-8.34, 4.8]) m.box('glowPink', [x, sign - 0.08, -11.5], [x + 0.04, sign + 3.18, -11.36], PINK)
}
