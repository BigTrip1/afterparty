#!/usr/bin/env node
// Original winking wedjat (Eye of Horus) on the vip glass. Not a brand, not a slot.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './lib/mesh.mjs'
import { GOLD, distPoly, neon } from './lib/neon.mjs'

const W = 1024, H = 372
const PINK = [1, 0.22, 0.62], TEAL = [0.12, 0.88, 0.82], WHITE = [1, 0.96, 0.98]
const LINER = [0.96, 0.78, 0.28], IRIS = [0.08, 0.42, 0.48], KOHL = [0.05, 0.04, 0.03]
const BG = [0.012, 0.01, 0.018]
const here = dirname(fileURLToPath(import.meta.url))
mkdirSync(join(here, 'art'), { recursive: true })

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
const oval = (cx, cy, rx, ry, n = 22) => {
  const out = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return out
}
const inside = (px, py, pts) => {
  let n = 0
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const yi = pts[i][1], yj = pts[j][1]
    if ((yi > py) !== (yj > py) && px < (pts[j][0] - pts[i][0]) * (py - yi) / ((yj - yi) || 1e-9) + pts[i][0]) n++
  }
  return n % 2 === 1
}

const GLYPH = {
  C: [[[0.84, 0.78], [0.64, 1], [0.32, 1], [0.14, 0.82], [0.14, 0.18], [0.32, 0], [0.64, 0], [0.84, 0.22]]],
  E: [[[0.88, 1], [0.14, 1], [0.14, 0], [0.88, 0]], [[0.14, 0.5], [0.72, 0.5]]],
  L: [[[0.16, 1], [0.16, 0], [0.86, 0]]],
  M: [[[0.08, 0], [0.08, 1], [0.5, 0.38], [0.92, 1], [0.92, 0]]],
  O: 'O',
  W: [[[0.04, 1], [0.22, 0], [0.5, 0.52], [0.78, 0], [0.96, 1]]],
}
const ADVANCE = { L: 0.7, M: 0.96, W: 0.98, default: 0.78 }
const distO = (px, py) => {
  const cx = 0.5, cy = 0.5, rx = 0.36, ry = 0.46
  let d = Infinity
  for (let i = 0; i < 28; i++) {
    const a0 = i / 28 * Math.PI * 2, a1 = (i + 1) / 28 * Math.PI * 2
    d = Math.min(d, distPoly(px, py, [
      [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry],
      [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry],
    ]))
  }
  return d
}
const welcome = (() => {
  const text = [...'WELCOME']
  const widths = text.map(c => ADVANCE[c] ?? ADVANCE.default)
  const gap = 0.13, x0 = 0.12, x1 = 0.88, y0 = 0.78, y1 = 0.94
  const total = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1)
  const scale = (x1 - x0) / total
  const out = []
  let x = x0
  for (let i = 0; i < text.length; i++) {
    const w = widths[i] * scale
    out.push({ c: text[i], x, y: y0, w, h: y1 - y0 })
    x += w + gap * scale
  }
  return out
})()
const distLetter = (px, py, g) => {
  const u = (px - g.x) / g.w, v = (py - g.y) / g.h
  if (u < -0.2 || u > 1.2 || v < -0.2 || v > 1.2) return 9
  if (GLYPH[g.c] === 'O') return distO(u, v) * Math.min(g.w, g.h)
  let d = 9
  for (const poly of GLYPH[g.c]) d = Math.min(d, distPoly(u, v, poly))
  return d * Math.min(g.w, g.h)
}

/** Classic wedjat: almond, brow, teardrop, outer spiral. lid 0 open … 1 shut. */
const wedjat = lid => {
  const cx = 0.50, cy = 0.42
  const open = 0.155 * (1 - lid * 0.92)
  const upper = bez([0.22, cy], [0.34, cy + 0.17], [0.66, cy + 0.17], [0.80, cy], 18)
  const lower = bez([0.80, cy], [0.66, cy - 0.13], [0.34, cy - 0.13], [0.22, cy], 18)
  const shut = bez([0.22, cy], [0.38, cy + 0.02], [0.62, cy + 0.02], [0.80, cy], 16)
  const lidLine = lid > 0.82
    ? shut
    : bez([0.22, cy], [0.34, cy + open], [0.66, cy + open], [0.80, cy], 18)
  const almond = lid > 0.82 ? [...shut, ...lower] : [...upper, ...lower]
  const brow = bez([0.18, cy + 0.20], [0.36, cy + 0.32], [0.68, cy + 0.30], [0.84, cy + 0.16], 16)
  const kohl = bez([0.80, cy], [0.86, cy - 0.01], [0.90, cy - 0.02], [0.94, cy - 0.01], 8)
  const tear = [
    ...bez([0.24, cy - 0.02], [0.235, cy - 0.12], [0.24, cy - 0.22], [0.255, cy - 0.30], 10),
    ...bez([0.255, cy - 0.30], [0.28, cy - 0.32], [0.30, cy - 0.28], [0.29, cy - 0.22], 8),
  ]
  const spiral = [
    ...bez([0.62, cy - 0.10], [0.68, cy - 0.18], [0.72, cy - 0.26], [0.70, cy - 0.32], 10),
    ...bez([0.70, cy - 0.32], [0.64, cy - 0.36], [0.56, cy - 0.32], [0.58, cy - 0.24], 10),
    ...bez([0.58, cy - 0.24], [0.62, cy - 0.22], [0.64, cy - 0.26], [0.62, cy - 0.28], 6),
  ]
  const irisR = 0.078 * (1 - lid * 0.35)
  const iris = oval(cx - 0.01, cy - 0.01, irisR * 1.05, irisR, 20)
  const pupil = oval(cx - 0.01, cy - 0.01, irisR * 0.42, irisR * 0.42, 14)
  const glint = oval(cx + 0.018, cy + 0.018, 0.012, 0.016, 8)
  return { almond, lidLine, brow, kohl, tear, spiral, iris, pupil, glint, cx, cy, irisR, lid }
}

const frame = k => {
  const lid = [0.02, 0.38, 0.97, 0.42][k]
  const e = wedjat(lid)
  return png(W, H, (u, v, x, y) => {
    const px = x / W, py = 1 - y / H
    const edge = Math.min(px, 1 - px, py, 1 - py)
    let dEye = distPoly(px, py, e.lidLine)
    dEye = Math.min(dEye, distPoly(px, py, e.almond), distPoly(px, py, e.brow))
    dEye = Math.min(dEye, distPoly(px, py, e.kohl), distPoly(px, py, e.tear), distPoly(px, py, e.spiral))
    dEye = Math.min(dEye, distPoly(px, py, e.iris), distPoly(px, py, e.pupil))
    let dLet = 9
    for (const g of welcome) dLet = Math.min(dLet, distLetter(px, py, g))
    const goldBar = Math.abs(edge - 0.018)
    const tealBar = Math.abs(edge - 0.048)
    const d = Math.min(dEye, dLet, goldBar, tealBar) * Math.min(W, H)
    let col = LINER
    if (dLet < dEye && dLet < goldBar && dLet < tealBar) col = GOLD
    else if (goldBar < tealBar && goldBar < dEye) col = GOLD
    else if (tealBar < goldBar && tealBar < dEye) col = TEAL
    else if (distPoly(px, py, e.brow) < 0.01 || distPoly(px, py, e.kohl) < 0.008) col = GOLD
    else if (distPoly(px, py, e.tear) < 0.01 || distPoly(px, py, e.spiral) < 0.01) col = TEAL
    else if (distPoly(px, py, e.pupil) < 0.008) col = PINK
    else col = LINER
    const tube = col === PINK ? 11 : col === TEAL ? 8 : 10
    const lit = neon(d, tube, 4, col === GOLD ? 48 : 40, col)
    if (lit) {
      if (col === GOLD) return [Math.min(1, lit[0] + 0.08), Math.min(1, lit[1] + 0.06), lit[2]]
      return lit
    }
    if (e.lid < 0.72 && inside(px, py, e.iris) && !inside(px, py, e.pupil)) return [0.10, 0.38, 0.42]
    if (e.lid < 0.72 && inside(px, py, e.pupil)) return KOHL
    if (e.lid < 0.72 && inside(px, py, e.glint)) return WHITE
    if (inside(px, py, e.almond) && e.lid < 0.78) return [0.08, 0.07, 0.06]
    if (edge < 0.032) return [0.42, 0.30, 0.10]
    return BG
  })
}

for (let k = 0; k < 4; k++) {
  const art = frame(k)
  writeFileSync(join(here, 'art', `welcome-${k}.png`), art)
  console.log(`welcome-${k} ${(art.length / 1024).toFixed(0)} KB`)
}
