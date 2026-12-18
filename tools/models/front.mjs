// The ground in front of the tower: the driveway round its palm island, the pavement, and the outdoor bar on its terrace.
import { OUT, LOOP } from './layout.mjs'
import { WHITE, PINK, TEAL, GOLD } from './tower.mjs'

/** The outdoor bar's counter, along z. */
export const BAR = { x0: 10.1, x1: 10.7, z0: 4.9, z1: 9.9, high: 1.1 }

export function front(m, solid) {
  // Pavement along the tower, a pink marble path to the door, the asphalt, and a crossing in front of the door.
  m.box('tile', [-11.95, 0, OUT.z1], [11.95, 0.04, 4.4], '#f1dcc4', { skip: 'd' })
  m.box('marble', [-2, 0, OUT.z1], [2, 0.05, 4.4], '#ffc4dc', { skip: 'd' })
  for (const s of [-1, 1]) m.box('glowPink', [s * 1.92 - 0.03, 0.05, OUT.z1], [s * 1.92 + 0.03, 0.09, 4.35], PINK, { skip: 'd' })
  for (const s of [-1, 1]) m.box('glowGold', [s * 2.18 - 0.04, 0.04, OUT.z1], [s * 2.18 + 0.04, 0.42, 4.38], GOLD, { skip: 'd' })
  for (let k = 0; k < 6; k++) m.box('glowTeal', [-1.7 + k * 0.68, 0.05, 4.15], [-1.5 + k * 0.68, 0.12, 4.32], TEAL, { skip: 'd' })
  for (let k = 0; k < 5; k++) m.box('glowPink', [-1.6 + k * 0.8, 0.04, 3.05], [-1.4 + k * 0.8, 0.16, 3.22], PINK, { skip: 'd' })
  m.box('asphalt', [-11.95, 0, 4.4], [5.95, 0.035, 11.95], '#55565e', { skip: 'd' })
  for (let k = 0; k < 5; k++) m.box('paint', [-1.8 + k * 0.8, 0.035, 4.6], [-1.4 + k * 0.8, 0.042, 6.9], '#f4f4f4', { skip: 'd' })
  for (let k = 0; k < 9; k++) m.box('glowPink', [-11.4 + k * 2.1, 0, 11.7], [-11.25 + k * 2.1, 0.45, 11.85], PINK)

  // The island the cars drive round: a white kerb, grass, little teal lights. Its palms are put on it by plot.js.
  const x0 = LOOP.xa, x1 = LOOP.xb, z = LOOP.z, wide = 0.9, mid = (x0 + x1) / 2
  solid(x0 - wide, 0, z - wide, x1 + wide, 0.2, z + wide, true)
  m.box('concrete', [x0, 0, z - wide], [x1, 0.2, z + wide], WHITE, { skip: 'd' })
  m.box('paint', [x0, 0.2, z - wide + 0.15], [x1, 0.23, z + wide - 0.15], '#3f9a4f', { skip: 'd' })
  for (const [x, arc] of [[x0, [90, 270]], [x1, [-90, 90]]]) {
    m.cyl('concrete', [x, 0, z], wide, 0.2, WHITE, { seg: 16, arc })
    m.cyl('paint', [x, 0.2, z], wide - 0.15, 0.03, '#3f9a4f', { seg: 16, arc })
  }
  for (const s of [-1, 1]) for (const k of [-2, 2]) m.box('glowTeal', [mid + k - 0.1, 0.05, z + s * (wide + 0.01) - 0.02], [mid + k + 0.1, 0.15, z + s * (wide + 0.01) + 0.02], TEAL)

  // The fountain in the middle of it: a marble basin of lit water, a pink ring of light, and three tiers of jets.
  solid(mid - 1.1, 0, z - 1.1, mid + 1.1, 0.55, z + 1.1, true)
  m.cyl('marble', [mid, 0, z], 1.3, 0.55, WHITE, { seg: 24 })
  m.cyl('glowPink', [mid, 0.2, z], 1.32, 0.06, PINK, { seg: 24, caps: 'none' })
  m.cyl('glowTeal', [mid, 0.12, z], 1.18, 0.05, TEAL, { seg: 24, caps: 'none' })
  m.cyl('glowTeal', [mid, 0.55, z], 1.12, 0.02, TEAL, { seg: 24, caps: 'top' })
  m.cyl('marble', [mid, 0.55, z], 0.28, 0.75, WHITE, { seg: 12, r2: 0.16 })
  m.cyl('marble', [mid, 1.3, z], 0.62, 0.1, WHITE, { seg: 16, r2: 0.7 })
  m.cyl('glowTeal', [mid, 1.4, z], 0.6, 0.02, TEAL, { seg: 16, caps: 'top' })
  m.cyl('marble', [mid, 1.4, z], 0.12, 0.6, WHITE, { seg: 10, r2: 0.08 })
  m.cyl('water', [mid, 2, z], 0.07, 1.1, '#bff6ff', { seg: 8, r2: 0.02 })
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a)
    m.group({ at: [mid + c * 0.55, 1.42, z + s * 0.55], ry: -k * 45, rz: -38 }, () => m.cyl('water', [0, 0, 0], 0.035, 0.75, '#bff6ff', { seg: 6, r2: 0.01 }))
    m.group({ at: [mid + c * 0.95, 0.57, z + s * 0.95], ry: -k * 45, rz: 24 }, () => m.cyl('water', [0, 0, 0], 0.03, 0.8, '#bff6ff', { seg: 6, r2: 0.01 }))
  }

  // A planter with a hedge between the driveway and the bar's terrace, and the terrace's teak deck.
  solid(5.98, 0, 4.83, 6.32, 0.85, 11.87)
  m.box('concrete', [5.95, 0, 4.8], [6.35, 0.5, 11.9], WHITE, { skip: 'd' })
  m.box('paint', [5.99, 0.5, 4.84], [6.31, 0.9, 11.86], '#2f8a45')
  m.box('wood', [6.35, 0, 4.4], [11.95, 0.05, 11.95], '#c79562', { skip: 'd' })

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
      m.cyl(bottles[(k + row * 2) % bottles.length], [11.42, 1.04 + row * 0.42, z0], 0.045, tall, WHITE, { seg: 6 })
    }
  }
  for (let k = 0; k < 5; k++) {
    const sz = b.z0 + 0.6 + k * 0.95
    m.cyl('chrome', [9.55, 0, sz], 0.18, 0.03, '#e8eef2', { seg: 10 })
    m.cyl('chrome', [9.55, 0.03, sz], 0.03, 0.7, '#e8eef2', { seg: 6, caps: 'none' })
    m.cyl('fabric', [9.55, 0.73, sz], 0.2, 0.08, k % 2 ? PINK : TEAL, { seg: 12 })
  }

  // A thatch roof on bamboo posts, with a string of lights along the edge the guests see.
  const ridge = 10.6, eave0 = 9.0, eave1 = 11.95, z0 = 4.3, z1 = 10.5, low = 2.75, top = 3.55, straw = '#e2bd72'
  for (const [px, pz] of [[9.2, 4.5], [9.2, 10.3], [11.8, 4.5], [11.8, 10.3]]) m.cyl('wood', [px, 0, pz], 0.07, low + 0.1, '#d1a85c', { seg: 8, caps: 'none' })
  for (const [ex, sign] of [[eave0, 1], [eave1, -1]]) {
    const outer = [[ex, low, z0], [ex, low, z1], [ridge, top, z1], [ridge, top, z0]]
    const up = [sign * -(top - low), Math.abs(ridge - ex), 0]
    m.face('thatch', outer, straw, { normals: outer.map(() => up) })
    m.face('thatch', outer.map(p => [p[0], p[1] - 0.06, p[2]]), '#b8944f', { normals: outer.map(() => [-up[0], -up[1], 0]) })
  }
  for (const zz of [z0, z1]) m.face('thatch', [[eave0, low, zz], [eave1, low, zz], [ridge, top, zz]], straw, { normals: [0, 1, 2].map(() => [0, 0, zz === z0 ? -1 : 1]) })
  m.box('wood', [ridge - 0.05, top - 0.02, z0 - 0.1], [ridge + 0.05, top + 0.08, z1 + 0.1], '#d1a85c')
  for (let k = 0; k < 10; k++) m.ball('glowWarm', [eave0 - 0.02, low - 0.12, z0 + 0.3 + k * 0.62], 0.06, WHITE, { seg: 6, rings: 4 })
  m.box('paint', [eave0 - 0.03, low - 0.05, z0], [eave0 - 0.01, low - 0.03, z1], '#2a2c36')

  // Two torches where the terrace meets the pavement.
  for (const tx of [7, 9.4]) {
    m.cyl('wood', [tx, 0, 4.7], 0.04, 1.5, '#5a3d2b', { seg: 6, caps: 'none' })
    m.cyl('paint', [tx, 1.5, 4.7], 0.06, 0.16, '#2a2c36', { seg: 8, r2: 0.1 })
    m.cyl('glowOrange', [tx, 1.66, 4.7], 0.08, 0.3, WHITE, { seg: 8, r2: 0 })
  }
}
