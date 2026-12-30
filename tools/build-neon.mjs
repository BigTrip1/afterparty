#!/usr/bin/env node
// The signs on the dark pyramid, as real tubes: HOUSE OF PASSION, HOME OF THE HORUS, the eye with its three lids, and the cucumber.
// All are made where they hang, in the building's own metres, so plot.js puts each at [0, 0, 0]. node tools/build-neon.mjs
import { writeFileSync } from 'node:fs'
import { Mesh, add, sub, mul, len, norm } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { TIERS, BACK, CROWN } from './models/layout.mjs'
import { tube as bar } from './models/tower.mjs'

const mats = {
  ...MATERIALS,
  neonGold: { glow: '#ffb93d', strength: 1.35 },
  neonPink: { glow: '#ff2d8f', strength: 1.5 },
  neonTeal: { glow: '#12d8c8', strength: 1.25 },
  miamiPink: { glow: '#ff2d8f', strength: 1.7 },
  miamiTeal: { glow: '#10e0d0', strength: 1.5 },
  miamiOrange: { glow: '#ff7a2a', strength: 1.6 },
  miamiPurple: { glow: '#9a4dff', strength: 1.8 },
  eyeWhite: { color: '#efe0bd', glow: '#c9a566', strength: 0.35, rough: 0.6 },
  eyeIris: { color: '#0b6f78', glow: '#0fb5b5', strength: 0.6, rough: 0.4 },
  eyePupil: { color: '#050608', glow: '#050608', strength: 0.2, rough: 0.1 },
  eyeLid: { color: '#b8862f', glow: '#a86a14', strength: 0.4, rough: 0.4 },
  cuke: { rough: 0.45 },
}
const textures = makeTextures(), WHITE = '#ffffff', Z = 3.1
const GLYPH = {
  A: [[[0.06, 0], [0.5, 1], [0.94, 0]], [[0.24, 0.36], [0.76, 0.36]]],
  E: [[[0.86, 1], [0.14, 1], [0.14, 0], [0.86, 0]], [[0.14, 0.5], [0.72, 0.5]]],
  F: [[[0.14, 0], [0.14, 1], [0.86, 1]], [[0.14, 0.5], [0.68, 0.5]]],
  H: [[[0.14, 0], [0.14, 1]], [[0.86, 0], [0.86, 1]], [[0.14, 0.5], [0.86, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  M: [[[0.08, 0], [0.08, 1], [0.5, 0.3], [0.92, 1], [0.92, 0]]],
  N: [[[0.14, 0], [0.14, 1], [0.86, 0], [0.86, 1]]],
  O: [Array.from({ length: 12 }, (_, i) => [0.5 + 0.38 * Math.sin(i / 11 * 2 * Math.PI), 0.5 + 0.5 * Math.cos(i / 11 * 2 * Math.PI)])],
  P: [[[0.16, 0], [0.16, 1], [0.62, 1], [0.84, 0.86], [0.84, 0.56], [0.62, 0.42], [0.16, 0.42]]],
  R: [[[0.16, 0], [0.16, 1], [0.62, 1], [0.84, 0.86], [0.84, 0.58], [0.62, 0.46], [0.16, 0.46]], [[0.54, 0.46], [0.88, 0]]],
  S: [[[0.84, 0.84], [0.64, 1], [0.34, 1], [0.14, 0.86], [0.14, 0.66], [0.34, 0.53], [0.66, 0.47], [0.86, 0.34], [0.86, 0.14], [0.66, 0], [0.34, 0], [0.14, 0.16]]],
  T: [[[0.06, 1], [0.94, 1]], [[0.5, 1], [0.5, 0]]],
  U: [[[0.14, 1], [0.14, 0.2], [0.32, 0], [0.68, 0], [0.86, 0.2], [0.86, 1]]],
}
const WIDE = { I: 0.45, ' ': 0.5 }

/** A tube along points on the front, mitred at the corners. r may be a number or r(0..1). */
function tube(m, mat, pts, r, z = Z, seg = 4) {
  const N = pts.length, R = typeof r === 'number' ? () => r : r
  const dir = i => { const a = pts[Math.max(0, i)], b = pts[Math.min(N - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l] }
  const rings = pts.map((p, i) => {
    const a = dir(Math.max(0, i - 1)), b = dir(Math.min(N - 2, i))
    let n = [-(a[1] + b[1]), a[0] + b[0]]
    const l = Math.hypot(...n) || 1
    n = [n[0] / l, n[1] / l]
    const wide = Math.min(1.6, 1 / Math.max(0.4, -a[1] * n[0] + a[0] * n[1])), q = R(i / (N - 1))
    return Array.from({ length: seg }, (_, k) => {
      const t = (k + 0.5) / seg * 2 * Math.PI
      return [p[0] + n[0] * Math.cos(t) * q * wide, p[1] + n[1] * Math.cos(t) * q * wide, z + Math.sin(t) * q]
    })
  })
  m.loft(mat, rings, WHITE)
}
function line(m, mat, text, width, y0, y1, r, middle = 0) {
  const w = [...text].map(c => WIDE[c] ?? 0.82), gap = 0.12, all = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1), k = width / all
  let x = middle - width / 2
  ;[...text].forEach((c, i) => {
    for (const s of GLYPH[c] ?? []) tube(m, mat, s.map(([u, v]) => [x + (u * w[i]) * k, y0 + v * (y1 - y0)]), r)
    x += (w[i] + gap) * k
  })
}
const bez = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t
  return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])
})
/** The skin between two lines of the same number of points, facing the street. */
function skin(m, mat, a, b, z, col = WHITE) {
  for (let i = 0; i + 1 < a.length; i++) {
    const q = [a[i], a[i + 1], b[i + 1], b[i]].filter((p, k, all) => all.findIndex(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < 1e-6) === k)
    if (q.length > 2) m.face(mat, q.map(p => [p[0], p[1], z]), col, { normals: q.map(() => [0, 0, 1]) })
  }
}

const EY = 14.35, at = pts => pts.map(([x, y]) => [x, y + EY])
const upper = at(bez([-3.6, -0.1], [-1.8, 1.95], [1.6, 1.95], [3.4, 0], 16)), lower = at(bez([-3.6, -0.1], [-1.8, -1.4], [1.6, -1.4], [3.4, 0], 16))
const IRIS = [0, EY + 0.27], disc = r => [0, 1].map(k => Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [IRIS[0] - Math.cos(a) * r, IRIS[1] + (k ? -1 : 1) * Math.sin(a) * r] }))
/** The way the cucumber points out of the eye: to the right, a little up, and towards the street. */
export const OUTWARD = norm([0.76, 0.26, 0.6])

const models = {
  'neon-passion': m => line(m, 'neonPink', 'PASSION', 7.5, 18.6, 20.35, 0.12),
  'neon-house-of': m => line(m, 'neonGold', 'HOUSE OF', 5.2, 20.85, 21.75, 0.08),
  'neon-horus': m => line(m, 'neonPink', 'HORUS', 9.4, 8.35, 9.85, 0.12),
  'neon-of-the-a': m => line(m, 'neonGold', 'HOME', 2.8, 10.2, 11, 0.075, -2.35),
  'neon-of-the-b': m => line(m, 'neonGold', 'OF THE', 3.9, 10.2, 11, 0.075, 1.8),
  'horus-eye': m => {
    skin(m, 'eyeWhite', upper, lower, 2.95)
    skin(m, 'eyeIris', ...disc(1.0), 2.98)
    skin(m, 'eyePupil', ...disc(0.5), 3.01)
    tube(m, 'neonGold', upper, 0.12)
    tube(m, 'neonGold', lower, 0.09)
    tube(m, 'neonGold', at(bez([3.3, 0.05], [3.9, -0.1], [4.5, -0.05], [5.1, 0.12], 6)), t => 0.12 - 0.07 * t)
  },
  'horus-marks': m => {
    tube(m, 'neonTeal', [...disc(1.0)[0], ...disc(1.0)[1].reverse().slice(1)], 0.05, 3.02)
    tube(m, 'neonTeal', at([[-1.45, -1.3], [-1.4, -3], [-0.65, -1.35]]), 0.085)
    tube(m, 'neonTeal', at([...bez([0.5, -1.25], [1.5, -2.2], [2.5, -2.95], [3.6, -2.75], 9), ...bez([3.6, -2.75], [4.5, -2.6], [4.4, -1.7], [3.7, -1.8], 7).slice(1), ...bez([3.7, -1.8], [3.2, -1.9], [3.3, -2.35], [3.7, -2.3], 5).slice(1)]), 0.085)
  },
  'horus-brow': m => tube(m, 'neonGold', at(bez([-3.9, 1.35], [-1.6, 2.95], [2.2, 2.9], [4.6, 1.5], 16)), t => 0.09 + 0.1 * Math.sin(Math.PI * Math.min(1, t + 0.1))),
  cucumber: m => {
    const long = 3.5, d = OUTWARD, side = norm([d[2], 0, -d[0]]), up = [side[1] * -d[2] + side[2] * d[1], side[2] * -d[0] + side[0] * d[2], side[0] * -d[1] + side[1] * d[0]]
    const stops = [[0, 0.06], [0.05, 0.22], [0.16, 0.34], [0.4, 0.42], [1.1, 0.46], [1.9, 0.46], [2.7, 0.44], [3.15, 0.38], [3.38, 0.24], [long, 0.08]]
    const rings = stops.map(([s, r]) => Array.from({ length: 12 }, (_, k) => {
      const a = k / 12 * 2 * Math.PI, bend = 0.16 * Math.sin(Math.PI * s / long)
      return add(add([IRIS[0], IRIS[1], 2.92], mul(d, s)), add(mul(side, Math.cos(a) * r), mul(up, Math.sin(a) * r + bend)))
    }))
    m.loft('cuke', rings, '#2f8f35', { colours: (r, k) => (r === 0 || r === 8 ? '#a9cf6a' : k % 3 === 0 ? '#7fc257' : k % 3 === 1 ? '#2f8f35' : '#1f6e2b') })
    const tail = add([IRIS[0], IRIS[1], 2.92], mul(d, long)), tip = add(tail, mul(d, 0.28))
    const ring = (c, r) => Array.from({ length: 6 }, (_, k) => add(c, add(mul(side, Math.cos(k * Math.PI / 3) * r), mul(up, Math.sin(k * Math.PI / 3) * r))))
    m.loft('cuke', [ring(tail, 0.07), ring(add(tip, mul(up, 0.08)), 0.05)], '#5d7a34')
  },
}
;[0.35, 0.7, 1].forEach((shut, i) => {
  models[`horus-lid-${i}`] = m => {
    const edge = upper.map((p, k) => [p[0] + (lower[k][0] - p[0]) * shut, p[1] + (lower[k][1] - p[1]) * shut])
    skin(m, 'eyeLid', upper, edge, 3.1)
    tube(m, 'neonGold', edge, 0.09)
  }
})

// Miami neon along the frame. Four bands from the street up (three tiers and the crown), each in two halves that take turns along every edge.
const BANDS = [['miamiPink', 'miamiTeal'], ['miamiOrange', 'miamiPurple'], ['miamiTeal', 'miamiPink'], ['miamiPink', 'miamiOrange']]
const edges = TIERS.map(t => {
  const x = t.x1 + 0.17, z = t.f1 + 0.17, y = t.y1 - 0.13, top = t.y1 - 0.5, u = (top - t.y0) / (t.y1 - t.y0), out = []
  const xt = t.x0 + (t.x1 - t.x0) * u, zt = t.f0 + (t.f1 - t.f0) * u, foot = t.y0 + 0.35
  for (const s of [-1, 1]) {
    out.push([[s * (t.x0 + 0.03), foot, t.f0 + 0.03], [s * (xt + 0.03), top, zt + 0.03]])
    out.push([[s * (t.x0 + 0.03), foot, BACK], [s * (xt + 0.03), top, BACK]])
    out.push([[s * 8.98, foot, t.f0 + 0.05], [s * 8.98, top, zt + 0.05]])
    out.push([[s * x, y, BACK], [s * x, y, z]], [[s * x, y, z], [s * 8.98, y, z]])
  }
  out.push([[-x, y, BACK - 0.01], [x, y, BACK - 0.01]])
  const lip = t.y0 === 0 ? t.f1 + 0.08 : 2.72
  out.push([[-8.9, y, lip], [8.9, y, lip]])
  return out
})
{
  const c = [[-1, CROWN.z1], [1, CROWN.z1], [1, CROWN.z0], [-1, CROWN.z0]].map(([s, z]) => [s * CROWN.hx, CROWN.y0, z]), tip = [0, 30, (CROWN.z0 + CROWN.z1) / 2]
  const up = (p, k) => add(p, mul(sub(tip, p), k))
  edges.push(c.flatMap((p, i) => [[add(p, [0, 0.16, 0]), add(up(p, 0.97), [0, 0.16, 0])], [add(p, [0, 0.12, 0]), add(c[(i + 1) % 4], [0, 0.12, 0])]]))
}
edges.forEach((list, band) => [0, 1].forEach(half => {
  models[`miami-${band}-${half}`] = m => {
    let n = 0
    for (const [a, b] of list) {
      const parts = Math.max(2, Math.round(len(sub(b, a)) / 2)), at = k => add(a, mul(sub(b, a), k / parts))
      for (let k = 0; k < parts; k++, n++) if (n % 2 === half) bar(m, add(at(k), mul(sub(at(k + 1), at(k)), 0.03)), add(at(k), mul(sub(at(k + 1), at(k)), 0.97)), 0.11, BANDS[band][half], WHITE, 4)
    }
  }
}))
// The game joins parts that stand still and look exactly alike, over all files, and draws a joined part of 500 triangles or more
// roughly from further off: whole letters went. So every file glows a thousandth brighter than the one before, and none are joined.
const own = i => Object.fromEntries(Object.entries(mats).map(([k, v]) => [k, v.glow ? { ...v, strength: Math.round(((v.strength ?? 1) + (i + 1) / 1000) * 1000) / 1000 } : v]))
for (const [i, [name, make]] of Object.entries(models).entries()) {
  const m = new Mesh(own(i))
  make(m)
  writeFileSync(new URL(`../files/${name}.glb`, import.meta.url), m.glb(name, textures))
  const { lo, hi } = m.bounds()
  if (m.triangles >= 500) console.log('TOO MANY, it will be thinned from afar:', name)
  console.log(name.padEnd(14), m.triangles, [...m.parts].map(([k, p]) => `${k} ${p.idx.length / 3}`).join(', '), lo.map(v => v.toFixed(1)).join(' '), 'to', hi.map(v => v.toFixed(1)).join(' '))
}
console.log('outward', OUTWARD.map(v => v.toFixed(3)).join(', '))
