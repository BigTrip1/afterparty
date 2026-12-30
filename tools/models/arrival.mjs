// The way in: two reflecting pools with gold coins beside the carpet, four palms lit from below, and the four obelisks the lasers stand on.
import { WHITE, GOLD } from './tower.mjs'

const STONE = '#ffc9a6', STONE2 = '#b98468', BRONZE = '#9c7440'
/** The pools: inner and outer edge from the middle of the carpet, and from and to along it. plot.js puts a fountain in the middle of each. */
export const POOLS = { x0: 1.85, x1: 3, z0: 5.3, z1: 10.9, rim: 0.16 }
/** Where the lasers start: [x, the ground they stand on, z, height]. Two at the street, two on the first ledge at the back. */
export const OBELISKS = [[-11.35, 0, 11.35, 2.9], [11.35, 0, 11.35, 2.9], [-10.82, 7.62, -11.55, 1.7], [10.82, 7.62, -11.55, 1.7]]

/** Four sides narrowing from half-width a at y0 to b at y1. */
function taper(m, mat, x, z, y0, y1, a, b, col) {
  const at = (y, r) => [[x - r, y, z - r], [x + r, y, z - r], [x + r, y, z + r], [x - r, y, z + r]]
  m.loft(mat, b ? [at(y0, a), at(y1, b)] : [at(y0, a), at(y1, 0.004)], col, { flat: true, caps: false })
}
export function obelisk(m, [x, y, z, high]) {
  const k = high / 2.9
  taper(m, 'stucco', x, z, y, y + 0.28 * k, 0.32 * k, 0.32 * k, STONE2)
  m.box('exteriorMetal', [x - 0.34 * k, y + 0.28 * k, z - 0.34 * k], [x + 0.34 * k, y + 0.34 * k, z + 0.34 * k], GOLD)
  taper(m, 'stucco', x, z, y + 0.34 * k, y + high - 0.42 * k, 0.25 * k, 0.15 * k, STONE)
  m.box('glowGold', [x - 0.155 * k, y + high - 0.42 * k, z - 0.155 * k], [x + 0.155 * k, y + high - 0.38 * k, z + 0.155 * k], WHITE, { skip: 'ud' })
  taper(m, 'exteriorMetal', x, z, y + high - 0.38 * k, y + high, 0.155 * k, 0, GOLD)
}

/** A slender palm in a gold ring, lit from below: the undersides of its leaves are warm, their tops green. */
function palm(m, x, z, high, lean, turn) {
  m.group({ at: [x, 0, z], ry: turn }, () => {
    const rings = Array.from({ length: 6 }, (_, k) => {
      const t = k / 5, r = 0.15 - 0.065 * t + (k === 0 ? 0.06 : 0)
      return Array.from({ length: 6 }, (_, i) => [lean * t * t + Math.cos(i * Math.PI / 3) * r, high * t, Math.sin(i * Math.PI / 3) * r])
    })
    m.loft('paint', rings, '#8a6a4a', { colours: r => ['#d79a5a', '#b98450', '#9a7148', '#86643f', '#7a5c3a'][r], caps: false })
    m.cyl('exteriorMetal', [0, 0.1, 0], 0.3, 0.12, GOLD, { seg: 8 })
    m.cyl('glowWarm', [0, 0.22, 0], 0.27, 0.01, WHITE, { seg: 8, caps: 'top' })
    const top = [lean, high, 0]
    for (let k = 0; k < 9; k++) {
      const a = k * 2 * Math.PI / 9, long = k % 2 ? 1.75 : 1.45, rise = k % 2 ? 0.5 : 1.05, droop = 1.5, dir = [Math.cos(a), Math.sin(a)]
      const at = t => {
        const w = 0.3 * Math.sin(Math.PI * (0.1 + 0.88 * t)) + 0.01, px = top[0] + dir[0] * long * t, pz = dir[1] * long * t, y = high + rise * t - droop * t * t
        return { s: [px, y, pz], a: [px - dir[1] * w, y - 0.5 * w, pz + dir[0] * w], b: [px + dir[1] * w, y - 0.5 * w, pz - dir[0] * w] }
      }
      for (let i = 0; i < 4; i++) {
        const p = at(i / 4), q = at((i + 1) / 4), col = i < 2 ? '#5aa84e' : k % 2 ? '#2f9e4a' : '#27873f'
        m.face('leaf', [p.s, q.s, q.a, p.a], col)
        m.face('leaf', [p.s, p.b, q.b, q.s], col)
      }
    }
  })
}

export function arrival(m, solid = () => {}) {
  const P = POOLS
  for (const s of [-1, 1]) {
    const x0 = Math.min(s * P.x0, s * P.x1), x1 = Math.max(s * P.x0, s * P.x1), t = 0.12
    // A dark basin with a stone rim, a lit gold line inside it, coins on the floor and still water over them.
    m.box('exteriorGloss', [x0, 0.035, P.z0], [x1, 0.05, P.z1], '#06343c', { skip: 'dlrbf' })
    for (const [a, b] of [[[x0, 0.03, P.z0], [x0 + t, P.rim, P.z1]], [[x1 - t, 0.03, P.z0], [x1, P.rim, P.z1]], [[x0 + t, 0.03, P.z0], [x1 - t, P.rim, P.z0 + t]], [[x0 + t, 0.03, P.z1 - t], [x1 - t, P.rim, P.z1]]]) m.box('stucco', a, b, STONE, { skip: 'd' })
    for (const x of [x0 + t, x1 - t]) m.box('glowGold', [x - 0.008, 0.075, P.z0 + t], [x + 0.008, 0.1, P.z1 - t], WHITE, { skip: 'ud' })
    for (let i = 0; i < 34; i++) {
      // Scattered, but the same every time it is built.
      const u = (i * 0.6180339) % 1, v = (i * 0.7548777 + 0.31) % 1, x = x0 + t + 0.1 + u * (x1 - x0 - 2 * t - 0.2), z = P.z0 + t + 0.1 + v * (P.z1 - P.z0 - 2 * t - 0.2), r = 0.055 + 0.02 * ((i * 7) % 3) / 2
      m.face(i % 4 ? 'exteriorMetal' : 'glowGold', Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * Math.PI / 3) * r, 0.058 + (i % 3) * 0.004, z + Math.sin(k * Math.PI / 3) * r]), GOLD, { normals: Array.from({ length: 6 }, () => [0, 1, 0]) })
    }
    m.box('water', [x0 + t, 0.112, P.z0 + t], [x1 - t, 0.118, P.z1 - t], '#3fb7bd', { skip: 'dlrbf' })
    const mid = (x0 + x1) / 2, zm = (P.z0 + P.z1) / 2
    m.cyl('exteriorMetal', [mid, 0.05, zm], 0.13, 0.13, GOLD, { seg: 8, r2: 0.07 })
    palm(m, mid, P.z1 - 0.5, 4.3, 0.35, s > 0 ? 20 : 160)
    palm(m, mid, P.z0 + 0.5, 3.5, 0.3, s > 0 ? -25 : 205)
  }
  for (const o of OBELISKS) {
    obelisk(m, o)
    const [x, y, z, high] = o
    if (y === 0) solid(x - 0.3, 0, z - 0.3, x + 0.3, high, z + 0.3)
  }
}
export { BRONZE }
