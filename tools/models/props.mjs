// Things that stand on their own: the palm, the receptionist, the pool table, the dartboard and the two cars.
// Each is made about its own middle, on the ground, facing +z.
import { add, sub, mul, dot, cross, len, norm } from '../lib/mesh.mjs'
import { TABLE, BOARD } from './layout.mjs'

const WHITE = '#ffffff', BLACK = '#111114', GOLD = '#e6bd5e', SILVER = '#dfe3e8', PINK = '#ff4fa8'

/** A palm about 6.5 m tall. Its trunk leans a little towards +x. */
export function palm(m) {
  const high = 6.2, lean = 0.9, rings = []
  for (let k = 0; k <= 9; k++) {
    const t = k / 9, y = high * t, r = 0.24 - 0.11 * t + (k === 0 ? 0.08 : 0) + (k % 2 ? 0.02 : 0), cx = lean * t * t
    rings.push(Array.from({ length: 8 }, (_, i) => [cx + Math.cos(i * Math.PI / 4) * r, y, Math.sin(i * Math.PI / 4) * r]))
  }
  m.loft('paint', rings, '#8a6a4a', { colours: r => (r % 2 ? '#7a5c40' : '#96754f') })
  const top = [lean, high, 0]
  m.ball('paint', add(top, [0, 0.05, 0]), 0.24, '#5f7a3a', { seg: 8, rings: 5 })
  for (const [dx, dz] of [[0.2, 0.1], [-0.15, 0.18], [0, -0.22]]) m.ball('paint', add(top, [dx, -0.2, dz]), 0.13, '#5a3a22', { seg: 6, rings: 4 })
  const frond = (angle, long, rise, droop, col, parts = 6) => {
    const dir = [Math.cos(angle), 0, Math.sin(angle)], side = [-Math.sin(angle), 0, Math.cos(angle)]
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

/** The receptionist: a floor-length crimson gown, gold jewellery, a fair updo. About 1.75 m in her heels. Fully clothed. */
export function host(m) {
  const skin = '#e8b796', dress = '#9b1028', shine = '#d4183a', hair = '#f0d28a', lip = '#a01830'
  for (const s of [-1, 1]) {
    m.box('gloss', [s * 0.09 - 0.04, 0, -0.06], [s * 0.09 + 0.04, 0.055, 0.15], BLACK)
    m.box('chrome', [s * 0.09 - 0.038, 0.055, 0.08], [s * 0.09 + 0.038, 0.07, 0.15], GOLD)
    m.loft('satin', [oval(0.07, 0.038, 0.038, s * 0.09), oval(0.42, 0.05, 0.05, s * 0.09), oval(0.72, 0.072, 0.07, s * 0.09)], skin)
    m.loft('satin', [oval(1.4, 0.042, 0.042, s * 0.215), oval(1.16, 0.04, 0.04, s * 0.25), oval(0.92, 0.03, 0.03, s * 0.24, 0.05)], skin)
    m.ball('satin', [s * 0.24, 0.88, 0.06], 0.038, skin, { seg: 8, rings: 5 })
    m.ball('chrome', [s * 0.1, 1.628, 0.03], 0.016, GOLD, { seg: 6, rings: 4 })
    m.box('paint', [s * 0.038 - 0.013, 1.672, 0.1], [s * 0.038 + 0.013, 1.686, 0.112], '#2a1c14')
    m.box('satin', [s * 0.055 - 0.012, 1.668, 0.102], [s * 0.055 + 0.012, 1.675, 0.11], '#3a281c')
    m.box('paint', [s * 0.034 - 0.012, 1.65, 0.11], [s * 0.034 + 0.012, 1.658, 0.118], '#f7f7f4')
    m.box('paint', [s * 0.034 - 0.005, 1.651, 0.116], [s * 0.034 + 0.005, 1.656, 0.122], '#1a1210')
  }
  m.loft('satin', [
    oval(0.07, 0.22, 0.148), oval(0.45, 0.24, 0.15), oval(0.85, 0.2, 0.14),
    oval(1.08, 0.13, 0.1), oval(1.22, 0.16, 0.12), oval(1.38, 0.17, 0.108),
    oval(1.46, 0.175, 0.088),
  ], dress, { colours: r => (r === 4 || r === 5 ? shine : dress) })
  m.loft('satin', [oval(1.46, 0.16, 0.078), oval(1.5, 0.055, 0.048), oval(1.57, 0.046, 0.046)], skin)
  m.cyl('chrome', [0, 1.455, 0.02], 0.08, 0.012, GOLD, { seg: 12, caps: 'none' })
  m.ball('chrome', [0, 1.45, 0.095], 0.012, GOLD, { seg: 6, rings: 4 })
  m.ball('satin', [0, 1.658, 0.012], [0.095, 0.118, 0.105], skin, { seg: 12, rings: 8 })
  m.ball('satin', [0, 1.612, 0.11], [0.018, 0.012, 0.012], lip, { seg: 6, rings: 4 })
  m.box('satin', [-0.01, 1.635, 0.112], [0.01, 1.648, 0.122], skin)
  m.ball('satin', [0, 1.72, -0.02], [0.11, 0.1, 0.118], hair, { seg: 10, rings: 6, from: -20 })
  m.loft('satin', [oval(1.7, 0.1, 0.05, 0, -0.08), oval(1.5, 0.12, 0.048, 0, -0.1), oval(1.28, 0.1, 0.032, 0, -0.1)], hair)
}

/** The pool table: championship green cloth, mahogany rails, gold corners, six pockets. Its long side runs along z. */
export function poolTable(m) {
  const { hw, hl, top } = TABLE, c = 0.05, W = hw + 0.2, L = hl + 0.2
  const rail = '#2a140c', silver = '#e8c56a'
  m.box('felt', [-hw, top - 0.04, -hl], [hw, top, hl], WHITE, { skip: 'd' })
  for (const s of [-1, 1]) {
    m.box('mahogany', [s < 0 ? -hw - c : hw, top - 0.02, -hl - c], [s < 0 ? -hw : hw + c, top + 0.055, hl + c], rail)
    m.box('mahogany', [-hw, top - 0.02, s < 0 ? -hl - c : hl], [hw, top + 0.055, s < 0 ? -hl : hl + c], rail)
    m.box('mahogany', [s < 0 ? -W : hw + c, top - 0.16, -L], [s < 0 ? -hw - c : W, top + 0.065, L], WHITE)
    m.box('mahogany', [-hw - c, top - 0.16, s < 0 ? -L : hl + c], [hw + c, top + 0.065, s < 0 ? -hl - c : L], WHITE)
    m.box('chrome', [s < 0 ? -W : hw + c, top + 0.065, -L], [s < 0 ? -hw - c : W, top + 0.078, L], silver)
    m.box('chrome', [-hw - c, top + 0.065, s < 0 ? -L : hl + c], [hw + c, top + 0.078, s < 0 ? -hl - c : L], silver)
    for (const z of [-0.87, -0.43, 0.43, 0.87]) m.box('glowGold', [s * (hw + 0.125) - 0.015, top + 0.065, z - 0.015], [s * (hw + 0.125) + 0.015, top + 0.078, z + 0.015], WHITE, { skip: 'd' })
    m.box('glowGold', [s * (W - 0.1) - 0.01, top - 0.42, -L + 0.2], [s * (W - 0.1) + 0.01, top - 0.38, L - 0.2], WHITE)
    for (const z of [-L + 0.25, L - 0.25]) m.box('paint', [s * (W - 0.25) - 0.11, 0, z - 0.11], [s * (W - 0.25) + 0.11, top - 0.36, z + 0.11], BLACK)
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    m.box('chrome', [sx * (W - 0.18), top + 0.05, sz * (L - 0.18)], [sx * (W + 0.01), top + 0.09, sz * (L + 0.01)], silver)
    m.box('glowGold', [sx * (W - 0.09) - 0.04, top + 0.078, sz * (L - 0.09) - 0.04], [sx * (W - 0.09) + 0.04, top + 0.09, sz * (L - 0.09) + 0.04], WHITE)
  }
  for (const x of [-hw, hw]) for (const z of [-hl, 0, hl]) m.cyl('paint', [x, top + 0.001, z], 0.095, 0.066, '#050506', { seg: 14 })
  m.box('mahogany', [-W + 0.06, top - 0.38, -L + 0.06], [W - 0.06, top - 0.16, L - 0.06], '#1a0c08')
}

/** A steel-tip dart, about 36 cm: tip at +z (into the board), flights at -z. Origin is where the point meets the barrel. */
export function dart(m) {
  const STEEL = '#d4d8de', TUNG = '#2c3038', RING = '#e6bd5e', STEM = '#9aa3ad', RED = '#e01838', INK = '#14080c'
  m.cyl('chrome', [0, 0, 0], 0.0068, 0.058, STEEL, { axis: 'z', r2: 0.0011, seg: 8, caps: 'top' })
  m.cyl('chrome', [0, 0, -0.01], 0.0074, 0.01, STEEL, { axis: 'z', seg: 8, caps: 'none' })
  m.cyl('brushed', [0, 0, -0.092], 0.0124, 0.082, TUNG, { axis: 'z', seg: 10, r2: 0.011 })
  for (const z of [-0.018, -0.036, -0.054, -0.072]) {
    m.cyl('chrome', [0, 0, z], 0.0134, 0.0055, RING, { axis: 'z', seg: 10, caps: 'none' })
  }
  m.cyl('chrome', [0, 0, -0.104], 0.007, 0.014, RING, { axis: 'z', seg: 8 })
  m.cyl('chrome', [0, 0, -0.208], 0.0044, 0.104, STEM, { axis: 'z', seg: 8, caps: 'none' })
  m.cyl('chrome', [0, 0, -0.218], 0.0052, 0.01, STEM, { axis: 'z', seg: 8 })
  const z0 = -0.2, z1 = -0.348, y = 0.036
  const vane = (rz, a, b) => m.group({ rz }, () => {
    m.face('leaf', [[0, 0.001, z0], [0, y, z1 + 0.028], [0, 0.001, z1]], a)
    m.face('leaf', [[0, -0.001, z0], [0, -0.001, z1], [0, -y, z1 + 0.028]], a)
    m.face('leaf', [[0, 0.001, z0], [0, y * 0.55, z1 + 0.04], [0, 0.001, z1 + 0.09]], b)
    m.face('leaf', [[0, -0.001, z0], [0, -0.001, z1 + 0.09], [0, -y * 0.55, z1 + 0.04]], b)
  })
  vane(0, RED, INK)
  vane(90, RED, INK)
}

/** The dartboard, about its middle and facing +z: 1.2 m across so it can be read from the throwing line, in a black case with a ring of white light. */
export function dartboard(m) {
  const s = BOARD.reach / 0.98, edge = 0.78
  m.box('paint', [-edge, -edge, 0], [edge, edge, 0.06], '#0a0a0c')
  m.face('board', [[-s, -s, 0.065], [s, -s, 0.065], [s, s, 0.065], [-s, s, 0.065]], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  for (const [x0, y0, x1, y1] of [[-edge, edge - 0.05, edge, edge], [-edge, -edge, edge, -edge + 0.05], [-edge, -edge, -edge + 0.05, edge], [edge - 0.05, -edge, edge, edge]]) m.box('glowPink', [x0, y0, 0.06], [x1, y1, 0.09], PINK)
  for (const [x0, y0, x1, y1] of [[-edge, edge - 0.016, edge, edge], [-edge, -edge, edge, -edge + 0.016], [-edge, -edge, -edge + 0.016, edge], [edge - 0.016, -edge, edge, edge]]) m.box('chrome', [x0, y0, 0.07], [x1, y1, 0.084], GOLD)
}

// ---------------------------------------------------------------------------------------------------------------------
// The cars. Both are skins over many sections along their length, with the wheel arches cut out of the sections.

/** A straight-line curve through [x, y] keys. */
const lin = keys => x => {
  if (x <= keys[0][0]) return keys[0][1]
  for (let k = 0; k + 1 < keys.length; k++) if (x <= keys[k + 1][0]) return keys[k][1] + (keys[k + 1][1] - keys[k][1]) * (x - keys[k][0]) / (keys[k + 1][0] - keys[k][0])
  return keys[keys.length - 1][1]
}
/** A smooth curve through [x, y] keys. */
const curve = keys => x => {
  const n = keys.length
  if (x <= keys[0][0]) return keys[0][1]
  if (x >= keys[n - 1][0]) return keys[n - 1][1]
  let k = 0
  while (x > keys[k + 1][0]) k++
  const [x0, y0] = keys[k], [x1, y1] = keys[k + 1], h = x1 - x0, t = (x - x0) / h
  const m0 = k > 0 ? (y1 - keys[k - 1][1]) / (x1 - keys[k - 1][0]) : (y1 - y0) / h
  const m1 = k + 2 < n ? (keys[k + 2][1] - y0) / (keys[k + 2][0] - x0) : (y1 - y0) / h
  return (2 * t ** 3 - 3 * t * t + 1) * y0 + (t ** 3 - 2 * t * t + t) * h * m0 + (-2 * t ** 3 + 3 * t * t) * y1 + (t ** 3 - t * t) * h * m1
}

/** A skin over rings of points, like loft, but each panel may have its own material and colour (o.look), panels are smoothed only
 *  within their own group (o.group), and o.out may say which way a panel faces. A point given twice in a ring makes a crease. */
function skin(m, mat, rings, col, o = {}) {
  const R = rings.length, N = rings[0].length, span = o.open ? N - 1 : N
  const mid = rings.map(ring => mul(ring.reduce(add), 1 / N)), sums = new Map(), quads = []
  for (let r = 0; r + 1 < R; r++) for (let i = 0; i < span; i++) {
    const j = (i + 1) % N, at = [[r, i], [r, j], [r + 1, j], [r + 1, i]], pts = at.map(([a, b]) => rings[a][b])
    let n = cross(sub(pts[2], pts[0]), sub(pts[3], pts[1]))
    if (len(n) < 1e-10) continue
    const centre = mul(add(add(pts[0], pts[1]), add(pts[2], pts[3])), 0.25)
    if (dot(n, o.out?.(r, i, centre) ?? sub(centre, mul(add(mid[r], mid[r + 1]), 0.5))) < 0) n = mul(n, -1)
    n = norm(n)
    const g = o.group?.(r, i) ?? 0
    quads.push({ r, i, pts, n, at, g })
    for (const [a, b] of at) { const key = a + ',' + b + ',' + g; sums.set(key, add(sums.get(key) ?? [0, 0, 0], n)) }
  }
  for (const q of quads) {
    const keep = [0, 1, 2, 3].filter(k => q.pts.findIndex(w => len(sub(w, q.pts[k])) < 1e-9) === k)
    if (keep.length < 3) continue
    const look = o.look?.(q.r, q.i) ?? {}
    m.face(look.mat ?? mat, keep.map(k => q.pts[k]), look.col ?? col, { normals: keep.map(k => (o.flat ? q.n : norm(sums.get(q.at[k][0] + ',' + q.at[k][1] + ',' + q.g)))) })
  }
  for (const [r, other, c] of [[0, 1, o.first], [R - 1, R - 2, o.last]]) {
    if (!c) continue
    const n = norm(sub(mid[r], mid[other])), ring = rings[r].filter((p, k) => rings[r].findIndex(w => len(sub(w, p)) < 1e-9) === k)
    m.face(c.mat ?? mat, ring, c.col ?? col, { normals: ring.map(() => n) })
  }
}

/** A shape turned about the y axis: prof is [[height, radius], ...], listed so that the outside is on the left going along it
 *  (up the inside, over the top, down the outside is wrong; out along the bottom, up the outside, in along the top is right...
 *  in short: the normal of a step (dh, dr) is (-dr, dh)). A point given twice makes a crease. o.arc: [from, to] degrees. */
function revolve(m, mat, prof, col, o = {}) {
  const seg = o.seg ?? 20, [a0, a1] = o.arc ?? [0, 360], P = prof.length, steps = []
  for (let k = 0; k + 1 < P; k++) {
    const dh = prof[k + 1][0] - prof[k][0], dr = prof[k + 1][1] - prof[k][1], l = Math.hypot(dh, dr)
    steps.push(l < 1e-9 ? null : [-dr / l, dh / l])
  }
  const at = k => {
    const a = steps[k - 1], b = steps[k], s = a && b ? [a[0] + b[0], a[1] + b[1]] : a ?? b, l = Math.hypot(s[0], s[1]) || 1
    return [s[0] / l, s[1] / l]
  }
  for (let k = 0; k + 1 < P; k++) {
    if (!steps[k]) continue
    const n0 = o.flat ? steps[k] : at(k), n1 = o.flat ? steps[k] : at(k + 1), c = typeof col === 'function' ? col(k) : col
    for (let i = 0; i < seg; i++) {
      const t0 = (a0 + (a1 - a0) * i / seg) * Math.PI / 180, t1 = (a0 + (a1 - a0) * (i + 1) / seg) * Math.PI / 180
      const p = (j, t) => [prof[j][1] * Math.cos(t), prof[j][0], prof[j][1] * Math.sin(t)], n = (v, t) => [v[1] * Math.cos(t), v[0], v[1] * Math.sin(t)]
      m.face(mat, [p(k, t0), p(k, t1), p(k + 1, t1), p(k + 1, t0)], c, { normals: [n(n0, t0), n(n0, t1), n(n1, t1), n(n1, t0)] })
    }
  }
}

/** A square bar from a to b: t thick, o.wide across (level). */
function bar(m, mat, a, b, t, col, o = {}) {
  const d = norm(sub(b, a)), u = norm(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u), h = t / 2, w = (o.wide ?? t) / 2
  const ring = p => [add(add(p, mul(u, w)), mul(v, h)), add(add(p, mul(u, -w)), mul(v, h)), add(add(p, mul(u, -w)), mul(v, -h)), add(add(p, mul(u, w)), mul(v, -h))]
  m.loft(mat, [ring(a), ring(b)], col, { flat: true })
}
/** A box on the side s (1 or -1) of the car: x0 and x1 are distances out from the middle. */
const sbox = (m, mat, s, x0, x1, y0, y1, z0, z1, col, o) => m.box(mat, [Math.min(s * x0, s * x1), y0, z0], [Math.max(s * x0, s * x1), y1, z1], col, o)

/** Where the sections of a car's body are cut: the ones asked for, and nine across each wheel arch [axle z, radius]. */
function stations(list, arches) {
  const out = []
  for (const [zw, ra] of arches) {
    for (let j = 0; j <= 6; j++) out.push(zw + ra * Math.cos(j * Math.PI / 6))
    out.push(zw - ra - 0.012, zw + ra + 0.012)
  }
  for (const z of list) if (!out.some(v => Math.abs(v - z) < 0.035)) out.push(z)
  return out.sort((a, b) => a - b)
}

/** A car's body. half(z) is the right half of the section at z, as [x, y] points from the bottom middle up and over to the top
 *  middle; the left half mirrors it. arches: [axle z, radius, axle height] each cut a wheel opening. look({ k, s, z0, z1, wall })
 *  may give a panel its own { mat, col }: k counts the panels from the bottom middle, s is the side, wall is true inside an arch. */
function carBody(m, mat, zs, half, arches, col, look, ends = {}) {
  const lip = 0.07, cut = [], rings = []
  for (const z of zs) {
    const h = half(z).map(p => [p[0], p[1]]), flags = h.map(() => false)
    let ay = -1
    for (const [zw, ra, ya] of arches) if (Math.abs(z - zw) <= ra + 1e-9) ay = ya + Math.sqrt(Math.max(0, ra * ra - (z - zw) ** 2))
    let c = 0
    while (c < h.length - 1 && h[c][1] < ay) c++
    if (c > 1) {
      const a = h[c - 1], b = h[c], t = b[1] === a[1] ? 0 : (ay - a[1]) / (b[1] - a[1]), x = a[0] + (b[0] - a[0]) * t
      for (let i = 0; i < c; i++) { h[i] = i === 0 ? [0, ay] : i === 1 ? [x - lip, ay] : [x, ay]; flags[i] = true }
    }
    cut.push(flags)
    rings.push([...h.map(([x, y]) => [x, y, z]), ...h.slice(1, -1).reverse().map(([x, y]) => [-x, y, z])])
  }
  const H = half(zs[0]).length, N = 2 * H - 2
  const panel = i => (i < H - 1 ? i : N - 1 - i)
  const wall = (r, i) => { const k = panel(i); return (cut[r][k] && cut[r][k + 1]) || (cut[r + 1][k] && cut[r + 1][k + 1]) }
  skin(m, mat, rings, col, {
    group: (r, i) => (wall(r, i) ? 1 : 0),
    out: (r, i, at) => {
      if (wall(r, i)) { const a = arches.find(([zw, ra]) => Math.abs(at[2] - zw) <= ra + 0.02); if (a) return [0, a[2] - at[1], a[0] - at[2]] }
      return panel(i) === 0 ? [0, -1, 0] : undefined
    },
    look: (r, i) => look({ k: panel(i), s: i < H - 1 ? 1 : -1, z0: zs[r], z1: zs[r + 1], wall: wall(r, i), r }),
    first: ends.first, last: ends.last,
  })
  /** A dark shut line down the body at z, over the panels k0 to k1. */
  return (z, k0, k1, colour = '#050506') => {
    const h = half(z)
    for (const s of [-1, 1]) for (let k = k0; k <= k1; k++) {
      const a = h[k], b = h[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (l < 1e-6) continue
      const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], e = 0.004, p = (q, dz) => [s * (q[0] + n[0] * e), q[1] + n[1] * e, z + dz]
      m.face('paint', [p(a, -0.005), p(a, 0.005), p(b, 0.005), p(b, -0.005)], colour, { normals: [0, 1, 2, 3].map(() => [s * n[0], n[1], 0]) })
    }
  }
}

/** A wheel at [x, y, z] on the side s: a tyre, a deep rim with spokes, a brake disc and its caliper. */
function wheel(m, at, s, r, o = {}) {
  const hw = (o.wide ?? 0.28) / 2, rr = o.rim ?? r * 0.7, metal = o.metal ?? SILVER, n = o.spokes ?? 7, t = o.thick ?? 0.014, seg = o.seg ?? 12
  m.group({ at, rz: s > 0 ? -90 : 90 }, () => {
    revolve(m, 'paint', [[-hw, r - 0.03], [-hw + 0.03, r], [hw - 0.035, r], [hw, r - 0.035], [hw, rr + 0.012], [hw - 0.01, rr]], '#0c0c0e', { seg })
    revolve(m, 'chrome', [[hw - 0.01, rr], [hw - 0.002, rr - 0.012], [hw - 0.002, rr - 0.012], [hw - 0.06, rr - 0.03], [-0.02, rr - 0.05]], k => (k < 2 ? metal : o.barrel ?? '#6d7076'), { seg })
    revolve(m, 'brushed', [[0, rr - 0.055], [0, 0.05]], '#9a9da2', { seg })
    m.group({ ry: 40 }, () => m.box('gloss', [rr * 0.42, -0.012, -0.075], [rr - 0.06, 0.05, 0.075], o.caliper ?? '#ff2d95'))
    for (let k = 0; k < n; k++) m.group({ ry: (k + 0.5) * 360 / n + (o.pairs && k % 2 ? -360 / n * 0.55 : 0) }, () => m.box('chrome', [0.04, hw - 0.08, -t], [rr - 0.028, hw - 0.05, t], metal, { skip: 'd' }))
    revolve(m, 'chrome', [[hw - 0.085, 0.075], [hw - 0.04, 0.055], [hw - 0.04, 0.055], [hw - 0.034, 0.002]], k => (k < 2 ? metal : o.cap ?? '#111114'), { seg: 10 })
  })
}

export { lin, curve, revolve, bar, sbox, stations, carBody, wheel }

/** The supercar: a low white wedge, open-topped, with pink seats and a teal light beneath. No badge: it is nobody's make. */
export function supercar(m) {
  const paint = '#f5f5f8', dark = '#0b0b0d', pink = '#ff4fa8', hot = '#ff2d95'
  const F = { z: 1.36, r: 0.34, ra: 0.385, track: 0.825, wide: 0.27 }, B = { z: -1.38, r: 0.37, ra: 0.415, track: 0.84, wide: 0.3 }
  const arches = [[F.z, F.ra, F.r], [B.z, B.ra, B.r]]
  const wid = curve([[-2.2, 0.8], [-2.08, 0.9], [-1.9, 0.955], [-1.38, 0.99], [-0.6, 0.955], [0.3, 0.935], [1, 0.955], [1.36, 0.965], [1.8, 0.9], [2.05, 0.76], [2.17, 0.62]])
  const sh = curve([[-2.2, 0.83], [-2.08, 0.9], [-1.8, 0.99], [-1.38, 1.025], [-0.7, 1], [0.2, 0.965], [0.8, 0.89], [1.36, 0.835], [1.75, 0.69], [2, 0.53], [2.17, 0.43]])
  const deck = curve([[-2.2, 0.81], [-2, 0.88], [-1.4, 0.93], [-0.7, 0.92], [0.25, 0.9], [0.45, 0.87], [0.9, 0.75], [1.36, 0.66], [1.9, 0.5], [2.17, 0.41]])
  const bot = curve([[-2.2, 0.44], [-2.05, 0.34], [-1.85, 0.2], [-0.95, 0.15], [0.95, 0.15], [1.8, 0.17], [2.05, 0.22], [2.17, 0.28]])
  const half = z => {
    const w = wid(z), yb = bot(z), ys = Math.max(sh(z), yb + 0.1), yd = deck(z), h = ys - yb, f = Math.min(1, w / 0.9)
    return [[0, yb], [w - 0.18 * f, yb], [w - 0.045, yb + 0.07 * h], [w - 0.012, yb + 0.26 * h], [w, yb + 0.55 * h], [w, yb + 0.55 * h], [w - 0.012, ys - 0.11 * h],
      [w - 0.06 * f, ys - 0.02 * h], [w - 0.14 * f, ys], [w - 0.3 * f, yd + 0.5 * (ys - yd)], [w - 0.46 * f, yd + 0.1 * (ys - yd)], [(w - 0.46 * f) * 0.5, yd], [0, yd + 0.012]]
  }
  const zs = stations([-2.2, -2.16, -2.08, -1.95, -0.85, -0.72, -0.5, -0.25, 0, 0.2, 0.4, 0.6, 0.8, 1.85, 1.95, 2.05, 2.12, 2.17], arches)
  const seam = carBody(m, 'carpaint', zs, half, arches, paint, ({ k, z0, z1, wall }) => {
    if (wall || k === 0) return { mat: 'paint', col: '#060607' }
    if (k === 1) return { col: dark }
    if (k === 2 && z0 > -0.96 && z1 < 0.97) return { col: hot }
    if (k === 3 && z0 > -0.96 && z1 < -0.49) return { col: dark }
    if (k === 8 && z0 > 1.84 && z1 < 2.13) return { mat: 'glowWhite', col: WHITE }
    return {}
  }, { first: { mat: 'gloss', col: dark }, last: { mat: 'gloss', col: dark } })
  seam(0.32, 2, 8); seam(-0.76, 2, 8)

  for (const s of [-1, 1]) {
    wheel(m, [s * F.track, F.r, F.z], s, F.r, { wide: F.wide, rim: 0.245, spokes: 7, metal: SILVER, caliper: hot, cap: hot })
    wheel(m, [s * B.track, B.r, B.z], s, B.r, { wide: B.wide, rim: 0.265, spokes: 7, metal: SILVER, caliper: hot, cap: hot })
    for (const w of [F, B]) m.box('paint', [s * 0.3, 0.1, w.z - w.ra], [s * (w.track - w.wide / 2 - 0.02), w.r + w.ra - 0.02, w.z + w.ra], '#040405')
  }

  // The cockpit: a dark tub, a dashboard, a wheel, two bucket seats.
  m.box('satin', [-0.74, 0.86, -0.72], [0.74, 0.975, 0.2], '#15151a')
  m.loft('satin', [-0.74, 0.74].map(x => [[x, 0.9, 0.08], [x, 1.03, 0.08], [x, 1.04, 0.2], [x, 0.93, 0.4], [x, 0.9, 0.4]]), '#1b1b21', { flat: true })
  m.box('screen', [-0.52, 0.99, 0.074], [-0.24, 1.026, 0.08], WHITE, { skip: 'f' })
  m.box('gloss', [-0.07, 0.975, -0.6], [0.07, 1.0, 0.08], '#101014')
  for (const s of [-1, 1]) m.box('glowPink', [s * 0.07 - 0.006, 0.976, -0.58], [s * 0.07 + 0.006, 1.004, 0.06], WHITE, { skip: 'd' })
  m.group({ at: [-0.38, 1.035, 0.07], rx: -72 }, () => {
    revolve(m, 'satin', Array.from({ length: 7 }, (_, k) => [0.014 * Math.cos(k * Math.PI / 3), 0.15 - 0.014 * Math.sin(k * Math.PI / 3)]), '#101014', { seg: 10 })
    for (const a of [0, 120, 240]) m.group({ ry: a + 90 }, () => m.box('chrome', [0.02, -0.008, -0.012], [0.14, 0.008, 0.012], SILVER))
    m.cyl('satin', [0, -0.1, 0], 0.03, 0.115, '#101014', { seg: 8 })
  })
  for (const s of [-1, 1]) {
    const x = s * 0.38
    m.loft('fabric', [-0.53, -0.3, -0.08, -0.04].map((z, k) => { const d = k === 3 ? 0.03 : 0; return [[x - 0.24, 0.9, z], [x + 0.24, 0.9, z], [x + 0.24, 0.985 - d, z], [x + 0.17, 1 - d, z], [x + 0.12, 0.972 - d, z], [x - 0.12, 0.972 - d, z], [x - 0.17, 1 - d, z], [x - 0.24, 0.985 - d, z]] }), pink, { colours: (r, i) => (i === 4 ? '#ffd0e6' : pink), tile: 0.2 })
    m.loft('fabric', [[0.92, 0.24, 0], [1.08, 0.24, 0], [1.17, 0.225, 0], [1.215, 0.15, 0.012], [1.27, 0.14, 0.02], [1.3, 0.1, 0.035]].map(([y, w, d]) => [[x - w + 0.04, y, -0.72 + d], [x + w - 0.04, y, -0.72 + d], [x + w, y, -0.69 + d], [x + w, y, -0.52], [x + w - 0.07, y, -0.555], [x - w + 0.07, y, -0.555], [x - w, y, -0.52], [x - w, y, -0.69 + d]]), pink, { colours: (r, i) => (i === 4 && r < 3 ? '#ffd0e6' : pink), tile: 0.2 })
    // A fairing behind each seat, running back into the deck.
    m.loft('carpaint', [[-0.735, 1.285, 0.21], [-0.9, 1.27, 0.21], [-1.15, 1.19, 0.19], [-1.45, 1.07, 0.15], [-1.75, 0.94, 0.08]].map(([z, top, w]) => Array.from({ length: 7 }, (_, k) => [x + w * Math.cos(k * Math.PI / 6), 0.9 + (top - 0.9) * Math.sin(k * Math.PI / 6), z])), paint, { capCol: dark })
    // Mirrors, head lights' day strips, skirts, under-glow.
    bar(m, 'gloss', [s * 0.86, 0.97, 0.27], [s * 0.94, 1.05, 0.27], 0.03, dark)
    m.ball('carpaint', [s * 0.95, 1.06, 0.27], [0.062, 0.036, 0.045], paint, { seg: 6, rings: 4 })
    sbox(m, 'glowWhite', s, 0.2, 0.55, 0.375, 0.395, 2.165, 2.19, WHITE)
    sbox(m, 'gloss', s, 0.9, 0.975, 0.1, 0.15, -0.94, 0.95, dark)
    sbox(m, 'glowTeal', s, 0.8, 0.86, 0.09, 0.115, -0.9, 0.9, WHITE)
    // The wing's posts and end plates.
    bar(m, 'gloss', [s * 0.5, 0.9, -1.88], [s * 0.5, 1.15, -2.04], 0.03, dark, { wide: 0.03 })
    sbox(m, 'gloss', s, 0.915, 0.935, 1.09, 1.25, -2.215, -1.84, dark)
    m.cyl('chrome', [s * 0.11, 0.57, -2.224], 0.06, 0.07, SILVER, { axis: 'z', seg: 12, caps: 'bottom', capCol: '#050506' })
  }
  // The windscreen: three panes in a dark frame with a bright header.
  m.face('glass', [[-0.62, 0.93, 0.39], [0.62, 0.93, 0.39], [0.55, 1.22, 0], [-0.55, 1.22, 0]], '#9fe6e6')
  for (const s of [-1, 1]) {
    m.face('glass', [[s * 0.62, 0.93, 0.39], [s * 0.86, 0.975, 0.16], [s * 0.78, 1.19, -0.06], [s * 0.55, 1.22, 0]], '#9fe6e6')
    bar(m, 'gloss', [s * 0.62, 0.93, 0.39], [s * 0.55, 1.225, 0], 0.022, dark)
    bar(m, 'gloss', [s * 0.86, 0.975, 0.16], [s * 0.78, 1.195, -0.06], 0.022, dark)
    bar(m, 'chrome', [s * 0.55, 1.228, 0], [s * 0.78, 1.198, -0.06], 0.02, SILVER)
  }
  bar(m, 'chrome', [-0.55, 1.228, 0], [0.55, 1.228, 0], 0.02, SILVER)
  // The wing, the engine cover, the tail.
  m.loft('carpaint', [-0.915, 0.915].map(x => [[x, 1.15, -1.86], [x, 1.178, -1.95], [x, 1.19, -2.1], [x, 1.205, -2.2], [x, 1.19, -2.2], [x, 1.158, -2.05], [x, 1.142, -1.92]]), paint)
  m.box('gloss', [-0.16, 0.9, -1.72], [0.16, 0.948, -0.8], '#0d0d12')
  for (let k = 0; k < 6; k++) m.box('gloss', [-0.14, 0.948, -1.66 + k * 0.15], [0.14, 0.958, -1.58 + k * 0.15], '#1d1d24', { skip: 'd' })
  for (const s of [-1, 1]) m.box('glowPink', [s * 0.165 - 0.007, 0.93, -1.7], [s * 0.165 + 0.007, 0.953, -0.82], WHITE, { skip: 'd' })
  m.box('glowRed', [-0.74, 0.69, -2.225], [0.74, 0.725, -2.2], WHITE)
  for (const s of [-1, 1]) sbox(m, 'glowRed', s, 0.6, 0.74, 0.725, 0.765, -2.225, -2.2, WHITE)
  m.box('paint', [-0.72, 0.17, -2.19], [0.72, 0.45, -1.85], '#070708')
  for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) m.box('gloss', [x - 0.012, 0.15, -2.215], [x + 0.012, 0.4, -1.95], dark)
  m.box('glowTeal', [-0.5, 0.1, -2.12], [0.5, 0.125, -2.08], WHITE)
  // The splitter under the nose.
  m.loft('gloss', [[0.93, 1.74], [0.66, 2.215]].map(([w, z]) => [[-w, 0.1, z], [w, 0.1, z], [w, 0.13, z], [-w, 0.13, z]]), dark, { flat: true })
  m.box('paint', [-0.6, 0.13, 1.8], [0.6, 0.3, 2.16], '#070708')
  m.box('glowTeal', [-0.5, 0.075, 2.05], [0.5, 0.1, 2.09], WHITE)
}

/** The SUV: tall, black and gold, with dark glass all round. */
export function suv(m) {
  const paint = '#121216', clad = '#17171a', glass = { mat: 'mirror', col: '#20303a' }
  const F = { z: 1.45, r: 0.43, ra: 0.48, track: 0.87 }, B = { z: -1.5, r: 0.43, ra: 0.48, track: 0.87 }
  const arches = [[F.z, F.ra, F.r], [B.z, B.ra, B.r]]
  const wid = curve([[-2.35, 0.88], [-2.25, 0.95], [-2.05, 0.98], [2, 0.98], [2.22, 0.95], [2.34, 0.88]])
  const bot = curve([[-2.35, 0.5], [-2.2, 0.4], [-1.98, 0.3], [1.93, 0.3], [2.15, 0.38], [2.34, 0.48]])
  const top = lin([[-2.35, 1], [-2.29, 1.1], [-2.08, 1.73], [-1.9, 1.755], [-0.4, 1.77], [0.4, 1.74], [1.15, 1.12], [2.05, 1.08], [2.25, 1.04], [2.34, 0.99]])
  const belt = lin([[-2.35, 0.97], [-2.29, 1.05], [-2.08, 1.06], [1.15, 1.03], [2.05, 1], [2.25, 0.97], [2.34, 0.93]])
  const half = z => {
    const w = wid(z), yb = bot(z), yt = top(z), yl = belt(z), g = Math.max(0.02, yt - yl), t = 0.17 * g
    return [[0, yb], [w - 0.16, yb], [w - 0.04, yb + 0.05], [w, yb + 0.16], [w, yl - 0.2], [w, yl], [w, yl], [w - 0.02 - t * 0.9, yl + 0.86 * g],
      [w - 0.05 - t, yl + 0.97 * g], [(w - t) * 0.72, yt + 0.02], [(w - t) * 0.36, yt + 0.03], [0, yt + 0.035]]
  }
  const zs = stations([-2.35, -2.29, -2.08, -0.9, -0.42, -0.32, 0, 0.4, 0.8, 1.15, 2.05, 2.2, 2.29, 2.34], arches)
  const inside = (z0, z1, a, b) => z0 >= a && z1 <= b
  const seam = carBody(m, 'carpaint', zs, half, arches, paint, ({ k, z0, z1, wall }) => {
    if (wall || k === 0) return { mat: 'paint', col: '#060607' }
    if (k <= 2) return { mat: 'paint', col: clad }
    if (k === 6 && (inside(z0, z1, -1.95, -1.31) || inside(z0, z1, -1.17, -0.41) || inside(z0, z1, -0.33, 0.81))) return glass
    if (k >= 8 && (inside(z0, z1, 0.39, 1.16) || inside(z0, z1, -2.3, -2.07))) return glass
    if (k >= 9 && inside(z0, z1, -0.91, 0.01)) return glass
    return {}
  }, { first: {}, last: {} })
  seam(0.93, 3, 4); seam(-0.37, 3, 4); seam(-1.005, 3, 4)

  for (const s of [-1, 1]) {
    for (const w of [F, B]) {
      wheel(m, [s * w.track, w.r, w.z], s, w.r, { wide: 0.28, rim: 0.3, spokes: 7, thick: 0.017, metal: GOLD, barrel: '#7a6a44', caliper: '#111114', cap: '#111114' })
      m.box('paint', [s * 0.3, 0.2, w.z - w.ra], [s * (w.track - 0.16), w.r + w.ra - 0.02, w.z + w.ra], '#040405')
      m.group({ at: [s * 0.98, w.r, w.z], rz: s > 0 ? -90 : 90 }, () => revolve(m, 'paint', [[0, w.ra + 0.075], [0.022, w.ra + 0.055], [0.022, w.ra + 0.055], [0.022, w.ra]], clad, { seg: 8, arc: s > 0 ? [90, 270] : [-90, 90] }))
    }
    // Roof rails, the waist line, running boards, handles, mirrors, lights.
    bar(m, 'chrome', [s * 0.7, 1.815, -1.78], [s * 0.7, 1.815, 0.28], 0.03, GOLD)
    for (const z of [-1.72, -0.75, 0.22]) m.box('chrome', [s * 0.7 - 0.018, 1.75, z - 0.05], [s * 0.7 + 0.018, 1.802, z + 0.05], GOLD, { skip: 'du' })
    bar(m, 'chrome', [s * 0.984, 1.058, -2.06], [s * 0.984, 1.031, 1.12], 0.02, GOLD, { wide: 0.012 })
    sbox(m, 'chrome', s, 0.88, 1.005, 0.285, 0.325, -0.98, 0.93, GOLD)
    sbox(m, 'glowGold', s, 0.8, 0.86, 0.24, 0.265, -0.95, 0.9, WHITE)
    for (const z of [-0.26, -0.96]) sbox(m, 'chrome', s, 0.978, 0.994, 0.955, 0.975, z, z + 0.15, GOLD)
    m.ball('carpaint', [s * 0.957, 1.13, 0.84], [0.075, 0.05, 0.055], paint, { seg: 6, rings: 4 })
    sbox(m, 'chrome', s, 0.9, 1.02, 1.078, 1.088, 0.8, 0.88, GOLD)
    sbox(m, 'glowWhite', s, 0.54, 0.83, 0.82, 0.9, 2.33, 2.358, WHITE)
    sbox(m, 'glowWhite', s, 0.54, 0.83, 0.775, 0.79, 2.33, 2.358, WHITE)
    sbox(m, 'glowWarm', s, 0.66, 0.8, 0.5, 0.535, 2.3, 2.352, WHITE)
    sbox(m, 'glowRed', s, 0.6, 0.84, 0.84, 0.93, -2.37, -2.34, WHITE)
    sbox(m, 'chrome', s, 0.47, 0.5, 0.575, 0.955, 2.33, 2.365, GOLD)
    sbox(m, 'chrome', s, 0.54, 0.72, 0.435, 0.5, -2.37, -2.28, GOLD, { face: { b: '#050506' } })
  }
  // The grille: gold frame and slats on black; a skid plate under it.
  m.box('paint', [-0.47, 0.6, 2.33], [0.47, 0.93, 2.35], '#050506')
  for (const y of [0.575, 0.93]) m.box('chrome', [-0.47, y, 2.33], [0.47, y + 0.025, 2.365], GOLD)
  for (let k = 0; k < 11; k++) m.box('chrome', [-0.41 + k * 0.082 - 0.011, 0.6, 2.35], [-0.41 + k * 0.082 + 0.011, 0.93, 2.375], GOLD, { skip: 'b' })
  m.box('paint', [-0.62, 0.49, 2.3], [0.62, 0.555, 2.354], '#050506')
  m.box('chrome', [-0.5, 0.39, 2.18], [0.5, 0.47, 2.37], GOLD)
  // The tail: a red bar, gold trim, a bumper step, a lip over the back window.
  m.box('glowRed', [-0.6, 0.935, -2.37], [0.6, 0.965, -2.345], WHITE)
  m.box('chrome', [-0.6, 0.8, -2.362], [0.6, 0.815, -2.345], GOLD)
  m.box('paint', [-0.87, 0.5, -2.366], [0.87, 0.62, -2.28], clad)
  m.box('chrome', [-0.45, 0.42, -2.36], [0.45, 0.5, -2.2], GOLD)
  m.box('carpaint', [-0.72, 1.74, -2.2], [0.72, 1.772, -2.02], paint)
  m.box('glowRed', [-0.3, 1.746, -2.207], [0.3, 1.762, -2.2], WHITE)
  m.box('glowGold', [-0.5, 0.2, -2.15], [0.5, 0.225, -2.11], WHITE)
  m.box('glowGold', [-0.5, 0.2, 2.1], [0.5, 0.225, 2.14], WHITE)
}
