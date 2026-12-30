// The three dressed-up floors, each one model: the tables floor, the VIP floor and the spa. Also the mirror ball and the brass stands.
// Floor at y = 0; plot.js puts each at its level. SOLID says what people bump into: src/property/building.js has the same rows.
import { IN, LIFT, BUTTONS, HIGH } from './layout.mjs'
import { Brush } from '../lib/lux.mjs'

const WHITE = '#ffffff', H = HIGH.hall, TOP = H - 0.1
const L = IN.x0 + 0.05, R = IN.x1 - 0.05, B = IN.z0 + 0.05, F = IN.z1 - 0.05, LIFT_X = LIFT.x0 - 0.33

/** The shell every floor has: skirting, panels on the walls, a cornice with a line of light, a ceiling of lit coffers, and the lift's room. */
function shell(m, b, { walls, back = walls, ceiling = 'coffer', floor, line = 'glowGold', carpet = 'wine' }) {
  floor()
  const row = (way, at, from, to, list) => {
    const n = Math.max(1, Math.round(Math.abs(to - from) / 1.72)), step = (to - from) / n
    for (let i = 0; i < n; i++) if (list[i % list.length]) b.hang(list[i % list.length], way, at, from + step * i + Math.sign(step) * 0.04, from + step * (i + 1) - Math.sign(step) * 0.04, 0.28, 3.16)
    b.hang('black', way, at, from, to, 0, 0.28, [0.1, 0.3, 0.4, 0.9]); b.hang('lacquer', way, at - (way === 'r' ? -0.004 : 0.004), from, to, 0.2, 3.24, [0.1, 0.4, 0.4, 0.9])
    b.hang('gold', way, at, from, to, 3.2, 3.32, [0.1, 0.05, 0.4, 0.9]); b.hang('black', way, at, from, to, 3.32, TOP, [0.1, 0.1, 0.4, 0.5])
  }
  row('l', L, F, B, walls); row('r', R, LIFT.z1, F, walls); row('b', B, L, LIFT_X, back)
  // The side of the lift that faces the room.
  row('r', LIFT.x0 - 0.36, B, LIFT.z1, [null]); b.hang('gold', 'b', LIFT.z1 + 0.035, LIFT_X - 0.03, LIFT.x0 + 0.05, 0, TOP, [0.1, 0.05, 0.4, 0.9])
  for (const [a, c] of [[[L, 3.36, B], [L + 0.05, 3.4, F]], [[R - 0.05, 3.36, LIFT.z1], [R, 3.4, F]], [[L, 3.36, B], [LIFT_X, 3.4, B + 0.05]]]) m.box(line, a, c, WHITE, { skip: 'u' })
  const X = [L, -5.76, -2.88, 0, 2.88, 5.7, R], Z = [B, -8.75, -6.1, -3.45, -0.8, F]
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if (i < 5 || j) b.flat(ceiling, X[i], Z[j], X[i + 1], Z[j + 1], TOP, false)
  // The lift's room.
  const x0 = LIFT.x0 + 0.02, x1 = LIFT.x1 - 0.02, z0 = LIFT.z0 + 0.04, z1 = LIFT.z1
  b.hang('deco', 'b', z0, x0, x1, 0, H - 0.05, [0.06, 0.03, 0.94, 0.97]); b.hang('lacquer', 'l', x0, z0, z1, 0, H - 0.05, [0.1, 0.1, 0.4, 0.9]); b.hang('lacquer', 'r', x1, z0, z1, 0, H - 0.05, [0.1, 0.1, 0.4, 0.9])
  b.flat('black', x0, z0, x1, z1, H - 0.05, false, [0.1, 0.1, 0.4, 0.3]); b.flat(carpet, x0 + 0.2, z0 + 0.2, x1 - 0.2, z1 - 0.1, 0.035, true, [0.1, 0.2, 0.4, 0.4])
  m.box('homesGlowSoft', [x0 + 0.6, H - 0.08, z0 + 0.6], [x1 - 0.6, H - 0.06, z1 - 0.6], WHITE, { skip: 'u' })
  b.box('black', [6.18, 0.72, z0], [8.18, 1.88, z0 + 0.03], 'db')
  BUTTONS.forEach(([, mat], i) => { const x = 6.42 + i % 4 * 0.42, y = i > 3 ? 0.92 : 1.38; m.box(mat, [x - 0.15, y, z0 + 0.03], [x + 0.15, y + 0.22, z0 + 0.05], WHITE, { skip: 'bud' }) })
}
/** A lamp on a rod over a table: a gold drum with light under it, and the light it throws. */
function pendant(m, b, x, z, y, r, foot, down = 0.95) {
  b.box('gold', [x - 0.015, y + 0.2, z - 0.015], [x + 0.015, TOP, z + 0.015], 'ud'); b.drum('gold', [x, y, z], r, 0.2, { seg: 10, r2: r * 0.8 })
  m.cyl('glowWarm', [x, y - 0.015, z], r * 0.88, 0.012, WHITE, { seg: 10, caps: 'bottom' })
  b.shaft(x, z, r * 0.9, down, y, foot).pool(x, z, foot * 1.9)
}
/** A sofa between two corners, its back along one side: 'f' +z, 'b' -z, 'l' -x, 'r' +x. */
function sofa(b, x0, z0, x1, z1, back, col, tuft) {
  const t = 0.2, W = { f: [x0, z1 - t, x1, z1], b: [x0, z0, x1, z0 + t], l: [x0, z0, x0 + t, z1], r: [x1 - t, z0, x1, z1] }[back], across = back === 'f' || back === 'b'
  b.box('gold', [x0 + 0.04, 0.03, z0 + 0.04], [x1 - 0.04, 0.1, z1 - 0.04], 'ud'); b.box(col, [x0, 0.1, z0], [x1, 0.44, z1]); b.box(col, [W[0], 0.44, W[1]], [W[2], 0.98, W[3]])
  for (const e of [0, 1]) across ? b.box(col, [e ? x1 - 0.18 : x0, 0.44, z0], [e ? x1 : x0 + 0.18, 0.66, z1]) : b.box(col, [x0, 0.44, e ? z1 - 0.18 : z0], [x1, 0.66, e ? z1 : z0 + 0.18])
  // Buttoned velvet on the inside of the back.
  const n = Math.max(1, Math.round((across ? x1 - x0 : z1 - z0) / 1.3)), a0 = across ? x0 + 0.18 : z0 + 0.18, a1 = across ? x1 - 0.18 : z1 - 0.18, way = { f: 'f', b: 'b', l: 'l', r: 'r' }[back], at = { f: W[1] - 0.006, b: W[3] + 0.006, l: W[2] + 0.006, r: W[0] - 0.006 }[back]
  for (let i = 0; i < n; i++) b.hang(tuft, way, at, a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n, 0.46, 0.96, [0.08, 0.1, 0.92, 0.4])
}
const lowTable = (b, x, z, r = 0.42) => { b.drum('gold', [x, 0.03, z], r * 0.6, 0.03, { cap: false }); b.drum('gold', [x, 0.03, z], 0.05, 0.38, { seg: 5, cap: false }); b.drum('gold', [x, 0.4, z], r, 0.04, { seg: 10, top: 'black' }) }
/** Champagne in a bucket, with two glasses. */
const champagne = (b, x, y, z) => { b.drum('steel', [x, y, z], 0.08, 0.17, { seg: 7, r2: 0.105, top: 'white' }); b.drum('emerald', [x + 0.02, y + 0.12, z], 0.035, 0.2, { seg: 5, r2: 0.012 }); for (const d of [-0.2, 0.22]) b.drum('amber', [x + d, y, z + 0.08], 0.012, 0.18, { seg: 5, r2: 0.032 }) }
/** Brass posts with a velvet rope that hangs between them. */
function ropes(b, posts, col = 'oxblood') {
  posts.forEach(([x, z], i) => {
    b.drum('brass', [x, 0.03, z], 0.15, 0.04, { seg: 7 }); b.drum('gold', [x, 0.07, z], 0.026, 0.86, { seg: 5, cap: false }); b.drum('gold', [x, 0.93, z], 0.05, 0.07, { seg: 6 })
    if (!i) return
    const [p, q] = posts[i - 1], N = 4, at = k => { const u = k / N; return [p + (x - p) * u, 0.88 - 0.24 * 4 * u * (1 - u), q + (z - q) * u] }, d = Math.hypot(x - p, z - q), nx = (z - q) / d, nz = -(x - p) / d
    for (let k = 0; k < N; k++) { const a = at(k), c = at(k + 1), s = 0.028; b.quad(col, [[a[0], a[1] - s, a[2]], [c[0], c[1] - s, c[2]], [c[0], c[1] + s, c[2]], [a[0], a[1] + s, a[2]]], [nx, 0, nz], [0.1, 0.05, 0.4, 0.5], 'leafy') }
  })
}
const barStool = (b, x, z, seat) => { b.drum('gold', [x, 0.03, z], 0.18, 0.03, { seg: 7 }); b.drum('gold', [x, 0.06, z], 0.028, 0.64, { seg: 4, cap: false }); b.drum(seat, [x, 0.7, z], 0.19, 0.1, { seg: 8 }) }
/** A palm in a brass pot: leaves of two triangles that bend over. */
function plant(m, b, x, z, high = 1.7, n = 9) {
  b.drum('pot', [x, 0.03, z], 0.17, 0.42, { seg: 7, r2: 0.24, top: 'night' })
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, out = 0.3 + 0.12 * (i % 3), up = high * (0.62 + 0.38 * ((i * 5) % 7) / 6), dx = Math.cos(a), dz = Math.sin(a), wx = -dz * 0.055, wz = dx * 0.055, mid = [x + dx * out * 0.7, up, z + dz * out * 0.7], tip = [x + dx * out * 2.1, up - 0.42, z + dz * out * 2.1], root = [x + dx * 0.05, 0.45, z + dz * 0.05]
    b.quad('leaf', [[root[0] - wx * 0.3, root[1], root[2] - wz * 0.3], [root[0] + wx * 0.3, root[1], root[2] + wz * 0.3], [mid[0] + wx, mid[1], mid[2] + wz], [mid[0] - wx, mid[1], mid[2] - wz]], [dx, 0.2, dz], [0.1, 0.1, 0.4, 0.9], 'leafy'); b.quad('leaf', [[mid[0] - wx, mid[1], mid[2] - wz], [mid[0] + wx, mid[1], mid[2] + wz], [tip[0] + wx * 0.1, tip[1], tip[2] + wz * 0.1], [tip[0] - wx * 0.1, tip[1], tip[2] - wz * 0.1]], [dx * 0.4, 1, dz * 0.4], [0.1, 0.02, 0.4, 0.4], 'leafy')
  }
}
const marble = m => m.box('stoneFloor', [IN.x0, 0, IN.z0], [IN.x1, 0.03, IN.z1], '#ffe9c8', { skip: 'dlrbf' })
const rug = (b, x0, z0, nx, nz, s) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.flat('rug', x0 + i * s, z0 + j * s, x0 + (i + 1) * s, z0 + (j + 1) * s, 0.04); const x1 = x0 + nx * s, z1 = z0 + nz * s; for (const [a, c, d, e] of [[x0 - 0.05, z0 - 0.05, x1 + 0.05, z0], [x0 - 0.05, z1, x1 + 0.05, z1 + 0.05], [x0 - 0.05, z0, x0, z1], [x1, z0, x1 + 0.05, z1]]) b.flat('gold', a, c, d, e, 0.045, true, [0.1, 0.05, 0.4, 0.1]) }
/** A sign, on both sides of a thin board. */
const board = (b, text, x0, x1, y0, y1, z) => { b.hang(text, 'b', z + 0.02, x0, x1, y0, y1); b.hang(text, 'f', z - 0.02, x0, x1, y0, y1) }

// ---------------------------------------------------------------- VIP
/** A card table: flat towards +z, where the dealer stands, round towards -z, where people play. r: how wide. */
function cardTable(b, x, z, r) {
  const N = 12, at = (i, k, y) => { const a = Math.PI * i / N; return [x - Math.cos(a) * r * k, y, z - Math.sin(a) * r * k * 0.98] }
  b.box('black', [x - 0.55, 0.03, z - 0.75], [x + 0.55, 0.78, z - 0.12], 'ud'); b.box('gold', [x - 0.6, 0.03, z - 0.8], [x + 0.6, 0.1, z - 0.07])
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (i + 0.5) / N, n = [-Math.cos(a), 0, -Math.sin(a)]
    // From the outside in: a gold band, the padded rail, the felt.
    b.quad('gold', [at(i + 1, 1, 0.76), at(i, 1, 0.76), at(i, 1, 0.84), at(i + 1, 1, 0.84)], n, [0.1, 0.05, 0.4, 0.9])
    b.quad('oxblood', [at(i + 1, 1, 0.84), at(i, 1, 0.84), at(i, 0.97, 0.92), at(i + 1, 0.97, 0.92)], n, [0.1, 0.1, 0.4, 0.8]); b.quad('oxblood', [at(i + 1, 0.97, 0.92), at(i, 0.97, 0.92), at(i, 0.88, 0.9), at(i + 1, 0.88, 0.9)], [0, 1, 0], [0.1, 0.02, 0.4, 0.3])
    // On the picture the dealer is at the top, in the middle, and the curve runs round the foot. Seen from a player's side it is upright.
    const uv = k => { const t = Math.PI * k / N; return b.uv([128, 208, 208, 128], 0.5 + Math.cos(t) * 0.49, Math.sin(t) * 0.98) }
    b.m.face(b.mat(), [[x, 0.9, z], at(i + 1, 0.88, 0.9), at(i, 0.88, 0.9)], WHITE, { normals: [0, 1, 2].map(() => [0, 1, 0]), uvs: [b.uv([128, 208, 208, 128], 0.5, 0), uv(N - i - 1), uv(N - i)] })
    if (i % 2 === 0) for (const w of [1, -1]) b.quad('gold', [at(i + 0.9, 0.8, 0.2), at(i + 0.9, 0.8, 0.24), at(i + 2, 0.8, 0.24), at(i + 2, 0.8, 0.2)], n.map(v => v * w), [0.1, 0.05, 0.4, 0.4])
  }
  b.box('gold', [x - r, 0.76, z], [x + r, 0.93, z + 0.06], 'd')
  // The dealer's chip tray and shoe.
  b.box('black', [x - 0.4, 0.9, z - 0.2], [x + 0.4, 0.93, z - 0.03]); ['red', 'white', 'emerald', 'gold', 'black', 'red'].forEach((c, i) => b.box(c, [x - 0.36 + i * 0.125, 0.93, z - 0.18], [x - 0.26 + i * 0.125, 0.96, z - 0.05])); b.box('lacquer', [x + 0.62, 0.9, z - 0.32], [x + 0.82, 1.02, z - 0.06])
}
/** A roulette table, long along x: the wheel on the left as a player at -z sees it (+x), the dealer at +z. */
function rouletteTable(b, x, z, half = 1.45, deep = 0.65) {
  for (const s of [-1, 1]) b.box('black', [x + s * 0.95 - 0.22, 0.03, z - 0.4], [x + s * 0.95 + 0.22, 0.76, z + 0.4], 'ud')
  for (const s of [-1, 1]) b.box('gold', [x + s * 0.95 - 0.28, 0.03, z - 0.46], [x + s * 0.95 + 0.28, 0.1, z + 0.46]); b.box('gold', [x - half, 0.74, z - deep], [x + half, 0.82, z + deep]); b.box('oxblood', [x - half + 0.02, 0.82, z - deep + 0.02], [x + half - 0.02, 0.9, z + deep - 0.02])
  // The player looks towards +z, so their left is +x and the top of the picture lies at +z.
  b.quad('wheel', [[x + half - 0.12, 0.906, z - deep + 0.12], [x - half + 0.12, 0.906, z - deep + 0.12], [x - half + 0.12, 0.906, z + deep - 0.12], [x + half - 0.12, 0.906, z + deep - 0.12]], [0, 1, 0])
  const wx = x + half - 0.12 - (half * 2 - 0.24) * 42 / 256
  b.drum('wood', [wx, 0.9, z], 0.42, 0.09, { seg: 14, r2: 0.44, top: 'gold' }); b.drum('black', [wx, 0.99, z], 0.38, 0.012, { seg: 14 })
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, c = (i + 0.86) / 18 * Math.PI * 2, p = (t, r) => [wx + Math.cos(t) * r, 1.008, z + Math.sin(t) * r]; b.quad(i ? i % 2 ? 'red' : 'lacquer' : 'emerald', [p(a, 0.35), p(c, 0.35), p(c, 0.23), p(a, 0.23)], [0, 1, 0], [0.1, 0.05, 0.4, 0.3]) }
  b.drum('gold', [wx, 1, z], 0.16, 0.07, { seg: 8, r2: 0.05 })
}
export const VIP_TABLES = { cards: [3.2, -3.1], wheel: [-1.7, -3.7] }
export function vip(m) {
  const b = new Brush(m)
  shell(m, b, { walls: ['tuft', 'deco'], back: ['deco', null, null, null, 'tuft', 'deco', 'tuft', 'deco'], floor: () => marble(m) })
  rug(b, -4.35, -6.35, 6, 3, 1.62)
  // The way in from the lift, between ropes.
  b.flat('oxblood', 6.05, -8.5, 8.15, -5.6, 0.045, true, [0.1, 0.1, 0.4, 0.3]); for (const x of [6.0, 8.15]) b.flat('gold', x, -8.5, x + 0.05, -5.6, 0.05, true, [0.1, 0.05, 0.4, 0.1])
  ropes(b, [[5.75, -7.9], [5.75, -6.4]]); ropes(b, [[8.4, -7.9], [8.4, -6.4]])
  // The private bar in the far corner: lit bottles, a counter of black and gold, stools.
  const x0 = -7.6, x1 = -2.4, zb = -9.5, zf = -8.95
  b.hang('bottles', 'b', B + 0.03, x0, x1, 0.95, 3.16); b.box('lacquer', [x0, 0.03, B], [x1, 0.9, B + 0.36], 'db'); b.box('gold', [x0 - 0.03, 0.9, B], [x1 + 0.03, 0.95, B + 0.4], 'db')
  b.box('black', [x0, 0.03, zb], [x1, 1.04, zf], 'd'); for (let i = 0; i < 4; i++) b.hang('tuft', 'b', zf + 0.01, x0 + 0.04 + i * 1.3, x0 + 1.26 + i * 1.3, 0.16, 0.92, [0.04, 0.02, 0.96, 0.42])
  b.box('gold', [x0 - 0.08, 1.04, zb - 0.08], [x1 + 0.08, 1.1, zf + 0.12]); b.flat('black', x0 - 0.05, zb - 0.05, x1 + 0.05, zf + 0.09, 1.104, true, [0.1, 0.02, 0.4, 0.1])
  m.box('glowWarm', [x0, 0.97, zf + 0.02], [x1, 1.01, zf + 0.04], WHITE, { skip: 'bud' }); m.box('glowRed', [x0, 0.05, zf + 0.01], [x1, 0.08, zf + 0.03], WHITE, { skip: 'bd' })
  b.hang('HOUSE BAR', 'b', B + 0.12, -6.1, -3.9, 2.98, 3.47); for (let i = 0; i < 4; i++) barStool(b, -7 + i * 1.3, -8.45, 'oxblood')
  champagne(b, -3.4, 1.1, -9.2); champagne(b, -6.2, 1.1, -9.25); b.pool(-5, -8.4, 2.4)
  // The slot machines: a light from above for each, and a lit gold frame behind them all.
  for (let i = 0; i < 4; i++) { const z = -1.2 - i * 1.7; b.box('gold', [-7.3, 3.2, z - 0.14], [-6.9, 3.34, z + 0.14], 'u'); m.box('glowWarm', [-7.25, 3.18, z - 0.1], [-6.95, 3.2, z + 0.1], WHITE, { skip: 'ulrbf' }); b.shaft(-7.1, z, 0.12, 0.05, 3.18, 0.72); b.pool(-5.9, z, 1) }
  // The two tables, each under its lamp, with ropes that keep the dealers' side free.
  const [cx, cz] = VIP_TABLES.cards, [wx, wz] = VIP_TABLES.wheel
  cardTable(b, cx, cz, 1.25); rouletteTable(b, wx, wz)
  pendant(m, b, cx, cz - 0.6, 2.62, 0.5, 1.3); pendant(m, b, wx - 0.6, wz, 2.62, 0.4, 0.95); pendant(m, b, wx + 0.75, wz, 2.62, 0.4, 0.95)
  ropes(b, [[-3.5, -2], [-1.7, -1.9], [0.1, -2]]); ropes(b, [[1.8, -1.75], [3.2, -1.65], [4.6, -1.75]])
  // A wall of light before the glass, for the lounge: the crown over the sofas. The windows stay open on both sides, between curtains.
  const zw = 1.28
  b.box('black', [-4.75, 0.03, zw], [4.75, TOP, zw + 0.08], 'ud'); b.hang('art', 'f', zw - 0.01, -2, 2, 0.94, 3.25); b.hang('HIGH ROLLERS', 'f', zw - 0.03, -1.5, 1.5, 0.36, 0.94)
  for (const s of [-1, 1]) { b.hang('tuft', 'f', zw - 0.01, s * 2.05, s * 3.38, 0.28, 3.25); b.hang('deco', 'f', zw - 0.01, s * 3.42, s * 4.73, 0.28, 3.25); m.box('glowGold', [s * 4.77 - 0.03, 0.03, zw], [s * 4.77 + 0.03, TOP, zw + 0.06], WHITE, { skip: 'udb' }) }
  for (const [a, n, s] of [[4.9, 4, 1], [-4.9, 4, -1], [8.6, 3, -1], [-8.6, 3, 1]]) for (let i = 0; i < n; i++) { const p = a + s * i * 0.16, q = p + s * 0.16, d = i % 2 ? 0.08 : 0, e = 0.08 - d; const w = p < q ? [[q, F - e], [p, F - d]] : [[p, F - d], [q, F - e]]; b.quad('oxblood', [[w[0][0], 0.03, w[0][1]], [w[1][0], 0.03, w[1][1]], [w[1][0], TOP, w[1][1]], [w[0][0], TOP, w[0][1]]], [0, 0, -1], [i % 2 ? 0.6 : 0.1, 0.02, i % 2 ? 0.9 : 0.4, 0.96]) }
  // The lounge.
  sofa(b, -4.6, 0.3, -1.9, 1.2, 'f', 'oxblood', 'tuft'); sofa(b, 1.9, 0.3, 4.6, 1.2, 'f', 'oxblood', 'tuft'); sofa(b, 7.7, -4.6, 8.58, -1.4, 'r', 'oxblood', 'tuft')
  for (const [x, z] of [[-3.2, -0.45], [3.2, -0.45], [6.95, -3]]) { lowTable(b, x, z); champagne(b, x, 0.44, z) }
  for (const [x, z] of [[-8.2, 1.35], [8.15, 1.3], [-1.6, -10.9], [4.6, -10.9]]) plant(m, b, x, z)
}

// ---------------------------------------------------------------- Tables
export function tables(m) {
  const b = new Brush(m)
  shell(m, b, { walls: ['green', 'deco'], back: ['deco', 'green'], floor: () => marble(m), carpet: 'emerald' })
  rug(b, -2.35, -8.2, 2, 5, 1.62); b.flat('oxblood', 5.75, -8.5, 7.4, -6.2, 0.045, true, [0.1, 0.1, 0.4, 0.3])
  // A lamp over each table. The names of the games hang below them.
  pendant(m, b, -5.2, -4.95, 2.72, 0.42, 0.9); pendant(m, b, -5.2, -3.45, 2.72, 0.42, 0.9); pendant(m, b, 3.5, -3.8, 2.72, 0.5, 1.2); pendant(m, b, 3.5, -7.2, 2.72, 0.5, 1.2)
  for (const [x, z, r] of [[-5.2, -4.2, 1.3], [3.5, -3.8, 1.25], [3.5, -7.2, 1.25]]) b.pool(x, z, r, 1.02)
  // The cashier's corner: a cage of brass bars on a counter, chips and strong boxes behind.
  const x1 = -4.7, z = -9.35, bars = (a, c, at, way) => { for (let i = 0; i <= Math.round((c - a) / 0.17); i++) { const p = a + i * 0.17; for (const w of way === 'z' ? ['b', 'f'] : ['l', 'r']) b.hang('gold', w, at, p - 0.012, p + 0.012, 1.12, 2.5, [0.1, 0.05, 0.4, 0.7]) } }
  b.box('lacquer', [L, 0.03, z - 0.28], [x1, 1.04, z + 0.28]); b.box('gold', [L, 1.04, z - 0.34], [x1 + 0.06, 1.1, z + 0.36]); b.box('lacquer', [x1 - 0.14, 0.03, B], [x1, 1.1, z - 0.28], 'db')
  for (let i = 0; i < 3; i++) b.hang('green', 'b', z + 0.29, L + 0.05 + i * 1.32, L + 1.3 + i * 1.32, 0.16, 0.95, [0.04, 0.02, 0.96, 0.42]); m.box('glowGold', [L, 0.98, z + 0.29], [x1, 1.01, z + 0.31], WHITE, { skip: 'bud' })
  bars(L + 0.1, -7.5, z, 'z'); bars(-5.85, x1, z, 'z'); bars(B + 0.1, z - 0.1, x1 - 0.06, 'x'); b.box('gold', [L, 2.5, z - 0.05], [x1, 2.58, z + 0.05]); b.box('gold', [x1 - 0.1, 2.5, B], [x1, 2.58, z], 'b')
  b.box('black', [L, 2.58, z - 0.05], [x1, 3.2, z + 0.05], 'ud'); b.hang('CASHIER', 'b', z + 0.06, -7.6, -5.75, 2.6, 3.17); for (const x of [-8.4, -4.95]) b.hang('gold', 'b', z + 0.06, x - 0.1, x + 0.1, 2.72, 3.05, [0.1, 0.05, 0.4, 0.9])
  for (let i = 0; i < 5; i++) b.hang('safe', 'b', B + 0.02, L + 0.15 + i * 0.75, L + 0.88 + i * 0.75, 0.9, 2.9); m.box('glowWarm', [L + 0.1, 3.0, B + 0.02], [x1 - 0.2, 3.06, B + 0.08], WHITE, { skip: 'b' })
  ;['red', 'emerald', 'gold', 'white', 'black', 'red', 'gold'].forEach((c, i) => b.drum(c, [-8.3 + i * 0.13 + (i > 3 ? 2.6 : 0), 1.1, z + 0.12], 0.055, 0.08 + 0.05 * (i * 5 % 4), { seg: 6 }))
  b.pool(-6.65, z + 1, 1.8)
  // Somewhere to sit by the window, and the name of the floor for whoever steps out of the lift.
  sofa(b, 3.6, 0.55, 6.6, 1.45, 'f', 'emerald', 'green'); lowTable(b, 5.1, -0.25); champagne(b, 5.1, 0.44, -0.25); sofa(b, -7.2, 0.55, -4.2, 1.45, 'f', 'emerald', 'green'); lowTable(b, -5.7, -0.25)
  b.box('gold', [-0.5, 3, 1.28], [-0.48, TOP, 1.3], 'ud'); b.box('gold', [0.48, 3, 1.28], [0.5, TOP, 1.3], 'ud'); board(b, 'TABLES', -1.2, 1.2, 2.36, 3, 1.29)
  for (const [x, q] of [[-8.2, 1.35], [8.15, 1.3], [8.2, -6.6], [4.7, -11], [-4.1, -11]]) plant(m, b, x, q)
}

// ---------------------------------------------------------------- The spa
export function spa(m) {
  const b = new Brush(m)
  shell(m, b, { walls: ['teal'], ceiling: 'coffer', line: 'glowTeal', carpet: 'teal', floor: () => m.box('spaFloor', [IN.x0, 0, IN.z0], [IN.x1, 0.03, IN.z1], '#cbb59a', { skip: 'dlrbf' }) })
  // The sauna: cedar all round, two benches one above the other, hot stones, and glass in front to look through.
  const x1 = -3.4, z1 = -7.9, door = [-5.6, -4.5], hi = 3.1
  for (let i = 0; i < 3; i++) { b.hang('slat', 'b', B + 0.03, L + i * 1.75, L + (i + 1) * 1.75, 0.03, hi); b.flat('slat', L + i * 1.75, B, L + (i + 1) * 1.75, z1, hi, false, [0, 0.3, 1, 0.9]); b.flat('slat', L + i * 1.75, B, L + (i + 1) * 1.75, z1, 0.045, true, [0, 0.1, 1, 0.8]) }
  for (let i = 0; i < 2; i++) b.hang('slat', 'l', L + 0.03, B + i * 1.78, B + (i + 1) * 1.78, 0.03, hi)
  b.box('cedar', [L, hi, z1 - 0.06], [x1, TOP, z1 + 0.04], 'ud'); b.box('cedar', [x1 - 0.06, hi, B], [x1 + 0.04, TOP, z1], 'udb'); b.hang('SAUNA', 'b', z1 + 0.05, -5.75, -4.35, hi - 0.12, hi + 0.38)
  for (const [x, z] of [[L + 0.05, z1], [door[0], z1], [door[1], z1], [x1, z1], [x1, -9.7]]) b.box('cedar', [x - 0.05, 0.03, z - 0.05], [x + 0.05, hi, z + 0.05], 'ud')
  for (const [a, c] of [[[L, 0.03, z1 - 0.01], [door[0], hi, z1 + 0.01]], [[door[1], 0.03, z1 - 0.01], [x1, hi, z1 + 0.01]], [[x1 - 0.01, 0.03, B], [x1 + 0.01, hi, z1]]]) m.box('glass', a, c, '#ffc890', { skip: 'ud' })
  b.box('cedar', [L, 0.03, -10.55], [-4.5, 0.44, -9.95]); b.box('cedar', [L, 0.03, -11.4], [-4.5, 0.9, -10.55]); for (const [y, za, zc] of [[0.45, -10.5, -9.98], [0.91, -11.38, -10.6]]) for (let i = 0; i < 3; i++) b.flat('slat', L + i * 1.38, za, L + (i + 1) * 1.38, zc, y, true, [0, 0.1, 1, 0.42])
  m.box('glowOrange', [L, 0.9 - 0.06, -10.54], [-4.5, 0.9 - 0.03, -10.53], WHITE, { skip: 'bud' }); m.box('glowWarm', [L + 0.05, 1.75, B + 0.04], [-4.4, 1.79, B + 0.08], WHITE, { skip: 'b' })
  b.box('black', [-4.25, 0.03, -11.3], [-3.6, 0.72, -10.6]); for (let i = 0; i < 7; i++) m.ball(i % 3 ? 'glowOrange' : 'glowRed', [-4.1 + i % 3 * 0.17, 0.76 + (i > 5 ? 0.09 : 0), -11.15 + Math.floor(i / 3) * 0.18], 0.1, WHITE, { seg: 5, rings: 3 })
  b.drum('wood', [-6.2, 0.9, -11], 0.14, 0.22, { seg: 7, top: 'water' }); b.pool(-6, -9.2, 2, 0.06); b.pool(-3.9, -10.9, 1.1, 0.06); b.pool(-5, z1 + 0.7, 1.7)
  // The plunge pool: a stone rim to climb over, water that is lit from below, steps and a rail.
  const P = [2, -4.7, 6.4, -0.7], t = 0.32, y = 0.52
  for (const [a, c, d, e] of [[P[0], P[1], P[2], P[1] + t], [P[0], P[3] - t, P[2], P[3]], [P[0], P[1] + t, P[0] + t, P[3] - t], [P[2] - t, P[1] + t, P[2], P[3] - t]]) b.box('stone', [a, 0.03, c], [d, y, e])
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) b.flat('water', P[0] + t + i * 1.88, P[1] + t + j * 1.68, P[0] + t + (i + 1) * 1.88, P[1] + t + (j + 1) * 1.68, 0.4)
  for (const [a, c] of [[[P[0] + t, 0.44, P[1] + t], [P[2] - t, 0.47, P[1] + t + 0.02]], [[P[0] + t, 0.44, P[3] - t - 0.02], [P[2] - t, 0.47, P[3] - t]]]) m.box('glowTeal', a, c, WHITE, { skip: 'ud' }); m.box('glowTeal', [P[0] - 0.02, 0.05, P[1]], [P[0], 0.09, P[3]], WHITE, { skip: 'rd' })
  b.box('stone', [1.5, 0.03, -3.3], [2, 0.27, -2.1]); for (const z of [-3.35, -2.05]) { b.box('steel', [1.75, 0.03, z - 0.02], [1.79, 1.15, z + 0.02], 'ud'); b.box('steel', [1.75, 1.1, z - 0.02], [2.5, 1.14, z + 0.02]); b.box('steel', [2.46, 0.4, z - 0.02], [2.5, 1.1, z + 0.02], 'ud') }
  b.hang('PLUNGE POOL', 'r', R - 0.02, -4.4, -1.4, 2.4, 3.0)
  // Loungers beside it, with towels.
  for (const z of [-4, -1.5]) { b.box('cedar', [6.75, 0.22, z - 0.34], [8.2, 0.3, z + 0.34]); b.box('cream', [6.8, 0.3, z - 0.3], [7.75, 0.36, z + 0.3]); b.quad('cream', [[7.75, 0.34, z + 0.3], [7.75, 0.34, z - 0.3], [8.3, 0.86, z - 0.3], [8.3, 0.86, z + 0.3]], [-0.7, 0.7, 0], [0.1, 0.1, 0.4, 0.5]); b.box('teal', [6.85, 0.36, z - 0.16], [7.1, 0.46, z + 0.16]); for (const x of [6.8, 8.1]) b.box('steel', [x, 0.03, z - 0.3], [x + 0.05, 0.22, z + 0.3], 'ud') }
  // The gym: a dark mat, mirrors, two treadmills, a bicycle, a bench with its bar, and dumbbells by the window.
  b.flat('rubber', L, -6.4, -2.9, 1.5, 0.045, true, [0.1, 0.1, 0.4, 0.5]); m.box('glowTeal', [-2.9, 0.03, -6.4], [-2.86, 0.06, 1.5], WHITE, { skip: 'd' })
  for (let i = 0; i < 3; i++) { b.hang('mirror', 'l', L + 0.02, -6.1 + i * 2.1, -4.08 + i * 2.1, 0.4, 2.7, [0.1, 0.05, 0.4, 0.95]); m.box('glowWhite', [L + 0.02, 2.72, -6.1 + i * 2.1], [L + 0.05, 2.76, -4.08 + i * 2.1], WHITE, { skip: 'l' }) }
  for (const z of [-5.4, -3.9]) {
    b.box('steel', [-7.9, 0.05, z - 0.4], [-6.1, 0.2, z + 0.4]); b.flat('black', -7.6, z - 0.3, -6.12, z + 0.3, 0.206, true, [0.1, 0.4, 0.4, 0.9])
    for (const s of [-1, 1]) { b.box('steel', [-7.85, 0.2, z + s * 0.36 - 0.03], [-7.77, 1.25, z + s * 0.36 + 0.03], 'ud'); b.box('black', [-7.8, 0.95, z + s * 0.36 - 0.03], [-7, 1.01, z + s * 0.36 + 0.03]) }
    b.box('black', [-7.95, 1.15, z - 0.38], [-7.8, 1.5, z + 0.38]); m.box('glowTeal', [-7.8, 1.2, z - 0.3], [-7.79, 1.45, z + 0.3], WHITE, { skip: 'lud' })
  }
  b.box('steel', [-7.75, 0.05, -2.2], [-6.5, 0.12, -2.1]); for (const x of [-7.7, -6.55]) b.box('steel', [x - 0.04, 0.05, -2.45], [x + 0.04, 0.12, -1.85]); m.cyl('satin', [-7.55, 0.4, -2.19], 0.32, 0.08, '#2a2c33', { axis: 'z', seg: 10 }); b.box('red', [-7.2, 0.12, -2.19], [-7.08, 0.9, -2.11], 'ud'); b.box('red', [-7.5, 0.42, -2.18], [-6.8, 0.5, -2.12]); b.box('black', [-6.95, 0.9, -2.27], [-6.65, 0.97, -2.03]); b.box('red', [-6.84, 0.45, -2.18], [-6.76, 0.9, -2.12], 'ud'); b.box('black', [-7.25, 1.1, -2.4], [-7.15, 1.16, -1.9]); b.box('red', [-7.22, 0.9, -2.18], [-7.12, 1.12, -2.12], 'ud')
  b.box('oxblood', [-5.4, 0.42, -2.35], [-3.9, 0.52, -1.95]); for (const x of [-5.2, -4.1]) b.box('steel', [x - 0.04, 0.05, -2.4], [x + 0.04, 0.42, -1.9], 'ud'); for (const z of [-2.75, -1.55]) b.box('steel', [-5.34, 0.05, z - 0.04], [-5.26, 1.12, z + 0.04], 'ud'); m.cyl('chrome', [-5.3, 1.14, -3.1], 0.018, 1.9, '#d8dde2', { axis: 'z', seg: 5, caps: 'none' })
  for (const z of [-3.02, -1.4]) for (const [r, d, c] of [[0.22, 0, '#17181c'], [0.17, 0.08, '#a01224']]) m.cyl('satin', [-5.3, 1.14, z + (z < -2 ? d : -d)], r, 0.07, c, { axis: 'z', seg: 9 })
  for (const h of [0.35, 0.72]) { b.box('steel', [-7.6, h, 0.75], [-4.6, h + 0.05, 1.1]); for (let i = 0; i < 7; i++) { const x = -7.35 + i * 0.42; for (const d of [-0.09, 0.09]) b.box(h > 0.5 ? 'teal' : 'black', [x - 0.07, h + 0.05, 0.925 + d - 0.05], [x + 0.07, h + 0.19, 0.925 + d + 0.05]) } } for (const x of [-7.6, -4.65]) b.box('steel', [x, 0.05, 0.8], [x + 0.05, 0.77, 1.05], 'ud')
  // The name of the floor, and green in the corners.
  for (const x of [-1.1, 1.08]) b.box('gold', [x, 3, 1.28], [x + 0.02, TOP, 1.3], 'ud'); board(b, 'GYM + SAUNA', -1.7, 1.7, 2.44, 3, 1.29)
  for (const [x, z] of [[-2.6, -11], [4.7, -11], [8.15, 1.3], [1.4, -0.4], [-2.4, 1.2], [8.2, -6.4]]) plant(m, b, x, z, 1.9)
}

/** What people bump into: [floor, x0, z0, x1, z1, high]. Nothing ends between 1.4 and 2.9 m up: the camera would climb on it. */
export const SOLID = {
  tables: [[-8.7, -9.65, -4.65, -9.05, 3.5], [-4.85, -11.5, -4.65, -9.6, 3.5], [3.6, 0.55, 6.6, 1.45, 0.45], [-7.2, 0.55, -4.2, 1.45, 0.45]],
  vip: [[-7.7, -9.55, -2.3, -8.85, 1.1], [1.95, -4.35, 4.45, -3.05, 0.92], [-3.15, -4.35, -0.25, -3.05, 0.9], [-4.75, 1.26, 4.75, 1.4, 3.5], [-4.6, 0.3, -1.9, 1.2, 0.45], [1.9, 0.3, 4.6, 1.2, 0.45], [7.7, -4.6, 8.6, -1.4, 0.45]],
  spa: [[-8.7, -7.95, -5.6, -7.85, 3.5], [-4.5, -7.95, -3.35, -7.85, 3.5], [-3.45, -11.5, -3.35, -7.85, 3.5], [-8.7, -10.55, -4.5, -9.95, 0.45], [-8.7, -11.5, -4.5, -10.55, 0.9], [-4.3, -11.35, -3.55, -10.55, 0.75],
    [2, -4.7, 6.4, -4.38, 0.52], [2, -1.02, 6.4, -0.7, 0.52], [2, -4.38, 2.32, -1.02, 0.52], [6.08, -4.38, 6.4, -1.02, 0.52], [1.5, -3.3, 2, -2.1, 0.27],
    [-7.95, -5.8, -6.1, -3.5, 0.2], [-7.75, -2.4, -6.5, -1.9, 0.9], [-5.4, -2.8, -3.9, -1.5, 0.52], [-7.6, 0.75, -4.55, 1.1, 0.9]],
}

/** The mirror ball: small flat mirrors, some of which catch the light. About its own middle, as it turns. */
export function ball(m) {
  const rows = 9, r = 0.42
  for (let j = 0; j < rows; j++) {
    const a = -Math.PI / 2 + Math.PI * j / rows, c = a + Math.PI / rows, n = Math.max(6, Math.round(16 * Math.cos((a + c) / 2)))
    for (let i = 0; i < n; i++) {
      const p = i / n * Math.PI * 2, q = (i + 1) / n * Math.PI * 2, at = (lat, lon) => [Math.cos(lat) * Math.cos(lon) * r, Math.sin(lat) * r, Math.cos(lat) * Math.sin(lon) * r], mid = at((a + c) / 2, (p + q) / 2).map(v => v / r)
      const pts = [at(a, p), at(a, q), at(c, q), at(c, p)].filter((v, k, l) => l.findIndex(w => Math.hypot(...w.map((x, z) => x - v[z])) < 1e-6) === k), k = (i * 7 + j * 5) % 11
      m.face(k === 0 ? 'glowWhite' : k === 5 ? 'glowPink' : k === 8 ? 'glowTeal' : 'mirrorTile', pts, k % 3 ? '#cfd6de' : '#8f9aa8', { normals: pts.map(() => mid) })
    }
  }
}
/** A brass stand to press E at, instead of a glowing stick: 1.06 m high, its lit button in one colour. */
export const stand = glow => m => {
  const b = 'exteriorMetal', G = '#d8a548', D = '#17131a'
  m.cyl(b, [0, 0, 0], 0.19, 0.04, G, { seg: 9, caps: 'top' }); m.cyl(b, [0, 0.04, 0], 0.036, 0.84, G, { seg: 5, caps: 'none' })
  m.cyl('gloss', [0, 0.86, 0], 0.07, 0.07, D, { seg: 9, r2: 0.16, caps: 'none' }); m.cyl(b, [0, 0.93, 0], 0.16, 0.045, G, { seg: 9, capMat: 'gloss', capCol: D, caps: 'top' }); m.cyl(glow, [0, 0.975, 0], 0.095, 0.05, WHITE, { seg: 7, r2: 0.075, caps: 'top' })
}
