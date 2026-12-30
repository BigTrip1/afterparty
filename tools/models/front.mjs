// The ground in front of the tower: the driveway, the pavement, and the outdoor bar on its terrace.
import { OUT } from './layout.mjs'
import { WHITE, PINK, TEAL, GOLD } from './tower.mjs'
import { arrival } from './arrival.mjs'

/** The outdoor bar's counter, along z. */
export const BAR = { x0: 10.1, x1: 10.7, z0: 4.9, z1: 9.9, high: 1.1 }

export function front(m, solid) {
  // Pavement along the tower, a pink marble path to the door, the asphalt, and a crossing in front of the door.
  m.box('marble', [-11.95, 0, OUT.z1], [11.95, 0.04, 4.4], '#e8dcc4', { skip: 'd' })
  m.box('marbleGold', [-2.05, 0, OUT.z1], [2.05, 0.055, 4.4], GOLD, { skip: 'd' })
  for (const s of [-1, 1]) m.box('glowGold', [s * 1.92 - 0.035, 0.05, OUT.z1], [s * 1.92 + 0.035, 0.1, 4.35], GOLD, { skip: 'd' })
  for (const s of [-1, 1]) m.box('glowGold', [s * 2.18 - 0.045, 0.04, OUT.z1], [s * 2.18 + 0.045, 0.46, 4.38], GOLD, { skip: 'd' })
  for (let k = 0; k < 6; k++) m.box('glowGold', [-1.7 + k * 0.68, 0.05, 4.15], [-1.5 + k * 0.68, 0.14, 4.32], GOLD, { skip: 'd' })
  for (let k = 0; k < 5; k++) m.box('glowGold', [-1.6 + k * 0.8, 0.04, 3.05], [-1.4 + k * 0.8, 0.18, 3.22], GOLD)
  m.box('glass', [-1.55, 0.04, 2.35], [1.55, 0.09, 2.55], TEAL, { skip: 'd' })
  // The forecourt: polished dark stone, a thin gold line between the parking bays, and slim bronze lights along the street.
  m.box('homesMarbleDark', [-11.95, 0, 4.4], [7.95, 0.035, 11.95], '#8d8f9c', { skip: 'dlrb' })
  for (const x of [-8.95, -5.95, 5.54]) m.group({ at: [x, 0.036, 8.15] }, () => m.box('glowGold', [-0.025, 0, -2.5], [0.025, 0.004, 2.5], WHITE, { skip: 'dlrbf' }))
  for (const x of [-9.4, -5.4, 3.4, 6.4]) {
    m.cyl('exteriorMetal', [x, 0, 11.82], 0.05, 0.62, '#9c7440', { seg: 6, caps: 'none' })
    m.cyl('glowWarm', [x, 0.62, 11.82], 0.055, 0.09, WHITE, { seg: 6, caps: 'none' })
    m.cyl('exteriorMetal', [x, 0.71, 11.82], 0.075, 0.03, GOLD, { seg: 6 })
  }
  // Two small gold pyramids at the door.
  for (const s of [-1, 1]) {
    m.box('exteriorMetal', [s * 4.75 - 0.42, 0.04, 3.26], [s * 4.75 + 0.42, 0.14, 4.1], '#9c7440', { skip: 'd' })
    m.group({ at: [s * 4.75, 0.14, 3.68], ry: 45 }, () => m.cyl('exteriorMetal', [0, 0, 0], 0.5, 0.95, GOLD, { seg: 4, r2: 0, caps: 'none', flat: true }))
    solid(s * 4.75 - 0.42, 0, 3.26, s * 4.75 + 0.42, 1, 4.1)
  }

  // Gold posts and a rail along the street, with a gap on the red carpet.
  const leftRail = [[-11.5, 11.82], [-7.4, 11.82], [-3.5, 11.82], [-1.65, 11.82]]
  const rightRail = [[1.65, 11.82], [5.2, 11.82], [7.45, 11.82]]
  const posts = [...leftRail, ...rightRail, [-11.5, 4.55], [7.45, 4.55]]
  for (const [x, z] of posts) {
    m.cyl('exteriorMetal', [x, 0, z], 0.035, 0.92, GOLD, { seg: 6, caps: 'none' })
    m.cyl('exteriorMetal', [x, 0.92, z], 0.05, 0.04, GOLD, { seg: 6, caps: 'top' })
  }
  const rail = (a, b) => m.box('paint', [Math.min(a[0], b[0]), 0.86, a[1] - 0.012], [Math.max(a[0], b[0]), 0.9, a[1] + 0.012], GOLD)
  for (let i = 0; i < leftRail.length - 1; i++) rail(leftRail[i], leftRail[i + 1])
  for (let i = 0; i < rightRail.length - 1; i++) rail(rightRail[i], rightRail[i + 1])

  // Planter moved toward the bar so the drive has a walk lane around the cars.
  solid(8.02, 0, 4.83, 8.36, 0.85, 11.87)
  m.box('concrete', [7.99, 0, 4.8], [8.39, 0.5, 11.9], WHITE, { skip: 'd' })
  m.box('paint', [8.03, 0.5, 4.84], [8.35, 0.9, 11.86], '#2f8a45')
  m.box('wood', [8.38, 0, 4.4], [11.95, 0.05, 11.95], '#c79562', { skip: 'd' })

  // The bar: a teal counter with a white marble top, shelves of bottles behind, stools in front.
  const b = BAR
  solid(b.x0 + 0.03, 0, b.z0 + 0.03, b.x1 - 0.03, b.high, b.z1 - 0.03)
  m.box('stucco', [b.x0, 0, b.z0], [b.x1, b.high - 0.06, b.z1], TEAL)
  m.box('marble', [b.x0 - 0.15, b.high - 0.06, b.z0 - 0.1], [b.x1 + 0.1, b.high + 0.02, b.z1 + 0.1], WHITE)
  m.box('glowPink', [b.x0 - 0.03, b.high - 0.16, b.z0], [b.x0, b.high - 0.1, b.z1], PINK)
  m.box('chrome', [b.x0 - 0.12, 0.25, b.z0 + 0.2], [b.x0 - 0.07, 0.3, b.z1 - 0.2], '#e8eef2')
  solid(11.58, 0, b.z0 + 0.03, 11.87, 2.3, b.z1 - 0.03)
  m.box('wood', [11.55, 0, b.z0], [11.9, 2.3, b.z1], '#5a3d2b')
  const bottles = ['glowPink', 'glowTeal', 'glowOrange', 'glowPurple', 'glowWarm', 'glowBlue']
  for (let row = 0; row < 3; row++) {
    m.box('wood', [11.3, 1.0 + row * 0.42, b.z0 + 0.1], [11.56, 1.04 + row * 0.42, b.z1 - 0.1], '#7a563c')
    for (let k = 0; k < 14; k++) {
      const z0 = b.z0 + 0.35 + k * 0.33, tall = 0.2 + ((k * 7 + row * 3) % 4) * 0.03
      m.cyl(bottles[(k + row * 2) % bottles.length], [11.42, 1.04 + row * 0.42, z0], 0.045, tall, WHITE, { seg: 5, caps: 'top' })
    }
  }
  for (let k = 0; k < 5; k++) {
    const sz = b.z0 + 0.6 + k * 0.95
    m.cyl('chrome', [9.55, 0, sz], 0.18, 0.03, '#e8eef2', { seg: 10 })
    m.cyl('chrome', [9.55, 0.03, sz], 0.03, 0.7, '#e8eef2', { seg: 6, caps: 'none' })
    m.cyl('fabric', [9.55, 0.73, sz], 0.2, 0.08, k % 2 ? PINK : TEAL, { seg: 12 })
  }

  // A thatch roof on bamboo posts, pulled in so it sits over the smaller terrace.
  const ridge = 10.7, eave0 = 9.2, eave1 = 11.95, z0 = 4.5, z1 = 10.3, low = 2.75, top = 3.55, straw = '#e2bd72'
  for (const [px, pz] of [[9.4, 4.7], [9.4, 10.1], [11.8, 4.7], [11.8, 10.1]]) m.cyl('wood', [px, 0, pz], 0.07, low + 0.1, '#d1a85c', { seg: 8, caps: 'none' })
  for (const [ex, sign] of [[eave0, 1], [eave1, -1]]) {
    const outer = [[ex, low, z0], [ex, low, z1], [ridge, top, z1], [ridge, top, z0]]
    const up = [sign * -(top - low), Math.abs(ridge - ex), 0]
    m.face('thatch', outer, straw, { normals: outer.map(() => up) })
    m.face('thatch', outer.map(p => [p[0], p[1] - 0.06, p[2]]), '#b8944f', { normals: outer.map(() => [-up[0], -up[1], 0]) })
  }
  for (const zz of [z0, z1]) m.face('thatch', [[eave0, low, zz], [eave1, low, zz], [ridge, top, zz]], straw, { normals: [0, 1, 2].map(() => [0, 0, zz === z0 ? -1 : 1]) })
  m.box('wood', [ridge - 0.05, top - 0.02, z0 - 0.1], [ridge + 0.05, top + 0.08, z1 + 0.1], '#d1a85c')
  for (let k = 0; k < 10; k++) m.ball('glowWarm', [eave0 - 0.02, low - 0.12, z0 + 0.3 + k * 0.62], 0.06, WHITE, { seg: 5, rings: 3 })
  m.box('paint', [eave0 - 0.03, low - 0.05, z0], [eave0 - 0.01, low - 0.03, z1], '#2a2c36')

  // Two torches where the terrace meets the pavement.
  for (const tx of [8.7, 10.5]) {
    m.cyl('wood', [tx, 0, 4.7], 0.04, 1.5, '#5a3d2b', { seg: 6, caps: 'none' })
    m.cyl('paint', [tx, 1.5, 4.7], 0.06, 0.16, '#2a2c36', { seg: 8, r2: 0.1 })
    m.cyl('glowOrange', [tx, 1.66, 4.7], 0.08, 0.3, WHITE, { seg: 8, r2: 0 })
  }

  // Gold stanchions and red velvet rope along both sides of the welcome carpet.
  const ROPE = '#8a1024', POSTS = [2.55, 4.05, 5.55, 7.05, 8.55, 10.05, 11.55, 12.95]
  const ring = (x, y, z, n = 6) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n
    return [x + Math.cos(a) * 0.018, y, z + Math.sin(a) * 0.018]
  })
  for (const x of [-1.62, 1.62]) {
    for (const z of POSTS) {
      m.cyl('exteriorMetal', [x, 0, z], 0.034, 0.96, GOLD, { seg: 6, caps: 'none' })
      m.ball('glowGold', [x, 1, z], 0.05, WHITE, { seg: 5, rings: 3 })
      m.cyl('exteriorMetal', [x, 0, z], 0.13, 0.04, GOLD, { seg: 8, caps: 'top' })
    }
    for (let i = 0; i + 1 < POSTS.length; i++) {
      const z0 = POSTS[i], z1 = POSTS[i + 1], zm = (z0 + z1) / 2
      m.loft('fabric', [ring(x, 0.93, z0), ring(x, 0.78, zm), ring(x, 0.93, z1)], ROPE)
    }
  }

  arrival({ box() {}, cyl() {}, loft() {}, face() {}, group() {} }, solid)

  // Ticket booth body, left of the carpet, in front of the door.
  solid(-4.36, 0, 3.96, -2.98, 2.16, 4.84)
}
