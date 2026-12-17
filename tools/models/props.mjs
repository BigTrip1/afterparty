// Things that stand on their own: the palm, the receptionist, the pool table, the dartboard and the two cars.
// Each is made about its own middle, on the ground, facing +z.
import { add, mul } from '../lib/mesh.mjs'
import { TABLE, BOARD } from './layout.mjs'

const WHITE = '#ffffff', BLACK = '#111114', GOLD = '#e6bd5e', SILVER = '#dfe3e8'

/** A palm about 6.5 m tall. Its trunk leans a little towards +x. */
export function palm(m) {
  const high = 6.2, lean = 0.9, rings = []
  for (let k = 0; k <= 9; k++) {
    const t = k / 9, y = high * t, r = 0.24 - 0.11 * t + (k === 0 ? 0.08 : 0), cx = lean * t * t
    rings.push(Array.from({ length: 8 }, (_, i) => [cx + Math.cos(i * Math.PI / 4) * r, y, Math.sin(i * Math.PI / 4) * r]))
  }
  m.loft('paint', rings, '#8a6a4a', { colours: r => (r % 2 ? '#7a5c40' : '#96754f') })
  const top = [lean, high, 0]
  m.ball('paint', add(top, [0, 0.05, 0]), 0.24, '#5f7a3a', { seg: 8, rings: 5 })
  for (const [dx, dz] of [[0.2, 0.1], [-0.15, 0.18], [0, -0.22]]) m.ball('paint', add(top, [dx, -0.2, dz]), 0.13, '#5a3a22', { seg: 6, rings: 4 })
  const frond = (angle, long, rise, droop, col) => {
    const dir = [Math.cos(angle), 0, Math.sin(angle)], side = [-Math.sin(angle), 0, Math.cos(angle)], parts = 6
    const at = t => {
      const spine = add(add(top, mul(dir, long * t)), [0, rise * t - droop * t * t, 0]), w = 0.55 * Math.sin(Math.PI * (0.12 + 0.88 * t)) + 0.02
      return { spine, a: add(add(spine, mul(side, w)), [0, -0.5 * w, 0]), b: add(add(spine, mul(side, -w)), [0, -0.5 * w, 0]) }
    }
    for (let k = 0; k < parts; k++) {
      const p = at(k / parts), q = at((k + 1) / parts)
      m.face('leaf', [p.spine, q.spine, q.a, p.a], col)
      m.face('leaf', [p.spine, p.b, q.b, q.spine], col)
    }
  }
  for (let k = 0; k < 9; k++) frond(k * 2 * Math.PI / 9, 3, 1.1, 3, k % 2 ? '#2f9e4a' : '#27873f')
  for (let k = 0; k < 6; k++) frond(k * 2 * Math.PI / 6 + 0.4, 2.3, 2.2, 2.2, k % 2 ? '#3cb55a' : '#34a550')
}

/** A ring of points round an oval, level at y. */
const oval = (y, rx, rz, cx = 0, cz = 0, n = 10) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * 2 * Math.PI / n) * rx, y, cz + Math.sin(i * 2 * Math.PI / n) * rz])

/** The receptionist: a red evening dress, gold at the neck and ears, long fair hair. About 1.75 m in her heels. */
export function host(m) {
  const skin = '#e8b796', dress = '#c4122a', hair = '#f0d28a'
  for (const s of [-1, 1]) {
    m.box('gloss', [s * 0.09 - 0.045, 0, -0.07], [s * 0.09 + 0.045, 0.07, 0.15], BLACK)
    m.loft('satin', [oval(0.07, 0.04, 0.04, s * 0.09), oval(0.45, 0.055, 0.055, s * 0.09), oval(0.7, 0.075, 0.075, s * 0.09)], skin)
    m.loft('satin', [oval(1.4, 0.045, 0.045, s * 0.215), oval(1.14, 0.04, 0.04, s * 0.25), oval(0.9, 0.03, 0.03, s * 0.24, 0.06)], skin)
    m.ball('satin', [s * 0.24, 0.86, 0.07], 0.042, skin, { seg: 8, rings: 5 })
    m.ball('chrome', [s * 0.105, 1.63, 0.01], 0.018, GOLD, { seg: 6, rings: 4 })
    m.box('paint', [s * 0.04 - 0.014, 1.675, 0.108], [s * 0.04 + 0.014, 1.688, 0.116], '#2a1c14')
  }
  m.loft('satin', [oval(0.6, 0.2, 0.15), oval(0.9, 0.2, 0.14), oval(1.08, 0.135, 0.105), oval(1.27, 0.175, 0.13), oval(1.4, 0.175, 0.105), oval(1.44, 0.19, 0.09)], dress)
  m.loft('satin', [oval(1.44, 0.17, 0.08), oval(1.5, 0.055, 0.05), oval(1.57, 0.047, 0.047)], skin)
  m.cyl('chrome', [0, 1.462, 0.005], 0.085, 0.014, GOLD, { seg: 12, caps: 'none' })
  m.ball('satin', [0, 1.66, 0.01], [0.098, 0.122, 0.108], skin, { seg: 12, rings: 8 })
  m.ball('satin', [0, 1.695, -0.03], [0.116, 0.125, 0.122], hair, { seg: 12, rings: 8, from: -25 })
  m.loft('satin', [oval(1.68, 0.11, 0.05, 0, -0.085), oval(1.45, 0.125, 0.05, 0, -0.1), oval(1.2, 0.11, 0.035, 0, -0.105)], hair)
  m.box('satin', [-0.022, 1.612, 0.106], [0.022, 1.624, 0.116], '#c4122a')
}

/** The pool table: teal cloth, dark rails, six pockets, a white light under it. Its long side runs along z. */
export function poolTable(m) {
  const { hw, hl, top } = TABLE, c = 0.05, W = hw + 0.2, L = hl + 0.2, wood = '#2a1d18', cloth = '#0f9c92', dark = '#0c7d75'
  m.box('fabric', [-hw, top - 0.04, -hl], [hw, top, hl], cloth, { skip: 'd', tile: 0.3 })
  for (const s of [-1, 1]) {
    m.box('fabric', [s < 0 ? -hw - c : hw, top - 0.02, -hl - c], [s < 0 ? -hw : hw + c, top + 0.055, hl + c], dark, { tile: 0.3 })
    m.box('fabric', [-hw, top - 0.02, s < 0 ? -hl - c : hl], [hw, top + 0.055, s < 0 ? -hl : hl + c], dark, { tile: 0.3 })
    m.box('wood', [s < 0 ? -W : hw + c, top - 0.16, -L], [s < 0 ? -hw - c : W, top + 0.065, L], wood)
    m.box('wood', [-hw - c, top - 0.16, s < 0 ? -L : hl + c], [hw + c, top + 0.065, s < 0 ? -hl - c : L], wood)
    for (const z of [-0.87, -0.43, 0.43, 0.87]) m.box('satin', [s * (hw + 0.125) - 0.015, top + 0.065, z - 0.015], [s * (hw + 0.125) + 0.015, top + 0.068, z + 0.015], WHITE, { skip: 'd' })
    m.box('glowWhite', [s * (W - 0.1) - 0.01, top - 0.42, -L + 0.2], [s * (W - 0.1) + 0.01, top - 0.38, L - 0.2], WHITE)
    for (const z of [-L + 0.25, L - 0.25]) m.box('paint', [s * (W - 0.25) - 0.11, 0, z - 0.11], [s * (W - 0.25) + 0.11, top - 0.36, z + 0.11], BLACK)
  }
  for (const x of [-hw, hw]) for (const z of [-hl, 0, hl]) m.cyl('paint', [x, top + 0.001, z], 0.095, 0.066, '#050506', { seg: 14 })
  m.box('wood', [-W + 0.06, top - 0.38, -L + 0.06], [W - 0.06, top - 0.16, L - 0.06], BLACK)
}

/** The dartboard, about its middle and facing +z: 1.2 m across so it can be read from the throwing line, in a black case with a ring of white light. */
export function dartboard(m) {
  const s = BOARD.reach / 0.98, edge = 0.78
  m.box('paint', [-edge, -edge, 0], [edge, edge, 0.06], '#0a0a0c')
  m.face('board', [[-s, -s, 0.065], [s, -s, 0.065], [s, s, 0.065], [-s, s, 0.065]], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  for (const [x0, y0, x1, y1] of [[-edge, edge - 0.05, edge, edge], [-edge, -edge, edge, -edge + 0.05], [-edge, -edge, -edge + 0.05, edge], [edge - 0.05, -edge, edge, edge]]) m.box('glowWhite', [x0, y0, 0.06], [x1, y1, 0.085], WHITE)
}

/** A car's body: a skin over sections along its length. Each station is [z, half width, bottom, top]. */
function hull(m, mat, stations, col, c = 0.1) {
  const ring = ([z, w, y0, y1]) => [[-w + c, y0, z], [w - c, y0, z], [w, y0 + c, z], [w, y1 - c, z], [w - c, y1, z], [-w + c, y1, z], [-w, y1 - c, z], [-w, y0 + c, z]]
  m.loft(mat, stations.map(ring), col)
}
function wheels(m, track, r, front, rear, hub) {
  for (const s of [-1, 1]) for (const z of [front, rear]) {
    m.cyl('paint', [s * track - 0.14, r, z], r, 0.28, '#0b0b0d', { axis: 'x', seg: 16 })
    m.cyl('chrome', [s * (track + 0.14) - (s > 0 ? 0 : 0.012), r, z], r * 0.62, 0.012, hub, { axis: 'x', seg: 10 })
  }
}

/** The supercar: low, white and open-topped, with pink seats and a teal light beneath. No badge: it is nobody's make. */
export function supercar(m) {
  const paint = '#f6f6f8'
  hull(m, 'carpaint', [[-2.2, 0.78, 0.4, 0.8], [-2, 0.93, 0.24, 0.92], [-1, 0.96, 0.2, 0.98], [0.2, 0.96, 0.2, 0.86], [1.1, 0.95, 0.2, 0.68], [1.9, 0.9, 0.22, 0.52], [2.2, 0.78, 0.3, 0.44]], paint)
  wheels(m, 0.86, 0.36, 1.35, -1.4, SILVER)
  m.box('paint', [-0.74, 0.86, -0.72], [0.74, 0.975, 0.2], '#0b0b0d')
  for (const s of [-1, 1]) {
    m.box('fabric', [s * 0.38 - 0.24, 0.9, -0.72], [s * 0.38 + 0.24, 1.3, -0.52], '#ff4fa8')
    m.box('fabric', [s * 0.38 - 0.24, 0.9, -0.52], [s * 0.38 + 0.24, 1.0, -0.05], '#ff4fa8')
    m.box('glowWhite', [s * 0.62 - 0.2, 0.4, 2.14], [s * 0.62 + 0.2, 0.46, 2.215], WHITE)
    m.box('paint', [s * 0.97 - 0.01, 0.4, -1.1], [s * 0.97 + 0.01, 0.7, -0.5], '#0b0b0d')
    m.box('carpaint', [s * 0.7 - 0.03, 0.95, -2.05], [s * 0.7 + 0.03, 1.14, -1.95], paint)
    m.box('glowTeal', [s * 0.9 - 0.04, 0.12, -1], [s * 0.9 + 0.04, 0.15, 1], WHITE)
  }
  m.face('glass', [[-0.8, 0.86, 0.3], [0.8, 0.86, 0.3], [0.7, 1.22, -0.1], [-0.7, 1.22, -0.1]], '#9fe6e6')
  m.box('chrome', [-0.72, 1.2, -0.13], [0.72, 1.24, -0.09], SILVER)
  m.cyl('paint', [-0.38, 1.02, 0.02], 0.15, 0.03, '#0b0b0d', { axis: 'z', seg: 12 })
  m.box('carpaint', [-0.9, 1.14, -2.18], [0.9, 1.18, -1.86], paint)
  m.box('glowRed', [-0.72, 0.62, -2.225], [0.72, 0.68, -2.19], WHITE)
  m.box('glowPink', [-0.05, 0.99, -1], [0.05, 0.995, -0.75], WHITE, { skip: 'd' })
}

/** The SUV: tall, black and gold, with dark glass all round. */
export function suv(m) {
  const paint = '#141418'
  hull(m, 'carpaint', [[-2.35, 0.9, 0.5, 1.02], [-2.2, 0.98, 0.34, 1.1], [1.9, 0.98, 0.34, 1.04], [2.25, 0.95, 0.38, 0.92], [2.35, 0.88, 0.48, 0.82]], paint)
  hull(m, 'mirror', [[-2.15, 0.84, 1, 1.6], [-1.8, 0.88, 1, 1.74], [0.4, 0.88, 1, 1.74], [1.2, 0.84, 1, 1.1]], '#20303a', 0.08)
  m.box('carpaint', [-0.82, 1.74, -1.8], [0.82, 1.77, 0.4], paint)
  wheels(m, 0.88, 0.43, 1.45, -1.5, GOLD)
  for (const s of [-1, 1]) {
    m.box('chrome', [s * 0.7 - 0.02, 1.77, -1.6], [s * 0.7 + 0.02, 1.83, 0.2], GOLD)
    m.box('glowWhite', [s * 0.66 - 0.22, 0.72, 2.3], [s * 0.66 + 0.22, 0.8, 2.365], WHITE)
    m.box('glowRed', [s * 0.72 - 0.14, 0.75, -2.37], [s * 0.72 + 0.14, 0.98, -2.34], WHITE)
    m.box('chrome', [s * 0.99 - 0.01, 0.42, -1], [s * 0.99 + 0.01, 0.48, 1], GOLD)
    m.box('glowGold', [s * 0.92 - 0.04, 0.2, -1.1], [s * 0.92 + 0.04, 0.23, 1.1], WHITE)
  }
  m.box('chrome', [-0.55, 0.5, 2.34], [0.55, 0.7, 2.37], GOLD)
  for (let i = 0; i < 5; i++) m.box('paint', [-0.5, 0.52 + i * 0.036, 2.37], [0.5, 0.54 + i * 0.036, 2.375], '#0b0b0d')
}
