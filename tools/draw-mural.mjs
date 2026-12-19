#!/usr/bin/env node
// Original red neon mural: a woman in a dress holding a pole. Outline logo, not copied.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './lib/mesh.mjs'
import { BLACK, distPoly, distSeg, neon } from './lib/neon.mjs'

const W = 1200, H = 2100
const bez = (a, b, c, d, n = 14) => {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t
    out.push([
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ])
  }
  return out
}

const pole = bez([0.2, 0.04], [0.2, 0.32], [0.2, 0.68], [0.2, 0.97], 6)
const hair = [
  ...bez([0.5, 0.88], [0.62, 0.9], [0.74, 0.78], [0.7, 0.6], 12),
  ...bez([0.52, 0.84], [0.64, 0.82], [0.72, 0.7], [0.66, 0.54], 10),
  ...bez([0.48, 0.86], [0.44, 0.9], [0.4, 0.86], [0.42, 0.8], 8),
]
const body = [
  ...bez([0.46, 0.74], [0.5, 0.9], [0.6, 0.88], [0.58, 0.76], 12),
  ...bez([0.58, 0.76], [0.56, 0.7], [0.62, 0.62], [0.7, 0.5], 10),
  ...bez([0.7, 0.5], [0.6, 0.46], [0.56, 0.4], [0.6, 0.3], 8),
  ...bez([0.6, 0.3], [0.72, 0.2], [0.86, 0.12], [0.9, 0.08], 10),
  ...bez([0.9, 0.08], [0.86, 0.04], [0.8, 0.06], [0.74, 0.12], 6),
  ...bez([0.74, 0.12], [0.58, 0.24], [0.5, 0.26], [0.42, 0.28], 8),
  ...bez([0.42, 0.28], [0.32, 0.22], [0.24, 0.16], [0.2, 0.14], 8),
  ...bez([0.2, 0.14], [0.16, 0.1], [0.22, 0.08], [0.26, 0.12], 6),
  ...bez([0.26, 0.12], [0.34, 0.22], [0.4, 0.32], [0.42, 0.42], 8),
  ...bez([0.42, 0.42], [0.4, 0.54], [0.38, 0.64], [0.3, 0.78], 8),
  ...bez([0.3, 0.78], [0.24, 0.86], [0.2, 0.9], [0.18, 0.9], 8),
  ...bez([0.18, 0.9], [0.16, 0.86], [0.2, 0.84], [0.24, 0.78], 6),
  ...bez([0.24, 0.78], [0.34, 0.7], [0.42, 0.7], [0.46, 0.74], 8),
]
const hem = bez([0.4, 0.44], [0.48, 0.42], [0.54, 0.4], [0.58, 0.36], 8)

const inside = (px, py, pts) => {
  let n = 0
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const yi = pts[i][1], yj = pts[j][1]
    if ((yi > py) !== (yj > py) && px < (pts[j][0] - pts[i][0]) * (py - yi) / ((yj - yi) || 1e-9) + pts[i][0]) n++
  }
  return n % 2 === 1
}

const art = png(W, H, (u, v, x, y) => {
  const px = x / W, py = 1 - y / H
  let d = distPoly(px, py, pole)
  d = Math.min(d, distPoly(px, py, hair), distPoly(px, py, body), distPoly(px, py, hem))
  d = Math.min(d, distSeg(px, py, 0.2, 0.04, 0.2, 0.97))
  d *= Math.min(W, H)
  const lit = neon(d, 11, 4, 48)
  if (lit) return lit
  if (inside(px, py, body)) return [0.05, 0.0, 0.01]
  return BLACK
})

const out = join(dirname(fileURLToPath(import.meta.url)), 'art', 'mural.png')
writeFileSync(out, art)
console.log(`mural ${W}x${H}  ${(art.length / 1024).toFixed(0)} KB`)
