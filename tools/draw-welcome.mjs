#!/usr/bin/env node
// Welcome GIF stacked on the marquee: same width, gold/cyan cinema frame, same lettering as HOUSE OF PASSION.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './lib/mesh.mjs'
import { GOLD, distPoly, neon } from './lib/neon.mjs'

const W = 1280, H = 1088
const PINK = [1, 0.22, 0.62], TEAL = [0.1, 0.9, 0.85], WHITE = [1, 0.96, 0.98]
const BG = [0.015, 0.012, 0.02]
const here = dirname(fileURLToPath(import.meta.url))
mkdirSync(join(here, 'art'), { recursive: true })

const bez = (a, b, c, d, n = 12) => {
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
const oval = (cx, cy, rx, ry, n = 18) => {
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
const thicken = (pts, r) => {
  if (pts.length < 2) return pts
  const L = [], R = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i === 0 ? 0 : i - 1], b = pts[i === pts.length - 1 ? i : i + 1]
    let dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
    dx /= l; dy /= l
    L.push([pts[i][0] - dy * r, pts[i][1] + dx * r])
    R.push([pts[i][0] + dy * r, pts[i][1] - dx * r])
  }
  return [...L, ...R.reverse()]
}

const dress = (cx, sway) => [
  ...bez([cx - 0.04, 0.70], [cx - 0.12, 0.68], [cx - 0.14, 0.62], [cx - 0.11, 0.54], 8),
  ...bez([cx - 0.11, 0.54], [cx - 0.16, 0.42], [cx - 0.20, 0.28], [cx - 0.22, 0.18], 10),
  ...bez([cx - 0.22, 0.18], [cx - 0.12, 0.14], [cx + 0.12, 0.14], [cx + 0.22, 0.18], 12),
  ...bez([cx + 0.22, 0.18], [cx + 0.20, 0.28], [cx + 0.16, 0.42], [cx + 0.11, 0.54], 10),
  ...bez([cx + 0.11, 0.54], [cx + 0.14, 0.62], [cx + 0.12, 0.68], [cx + 0.04, 0.70], 8),
  ...bez([cx + 0.04, 0.70], [cx + 0.02, 0.72], [cx - 0.02, 0.72], [cx - 0.04, 0.70], 6),
]

const pose = k => {
  const sway = [-0.035, 0.038, 0.008, 0.016][k]
  const cx = 0.50 + sway * 0.35
  const hx = cx + sway * 0.15, hy = 0.80
  const wave = k < 2, high = k === 1, curl = k === 3
  const rsx = cx + 0.06, rsy = 0.665
  const lsx = cx - 0.06, lsy = 0.665
  const right = wave
    ? [[rsx, rsy], [rsx + 0.12, rsy + (high ? 0.08 : 0.03)], [rsx + 0.16, rsy + (high ? 0.17 : 0.12)], [rsx + 0.18, rsy + (high ? 0.21 : 0.15)]]
    : [[rsx, rsy], [rsx + 0.16, rsy - 0.05], [rsx + 0.26, rsy - 0.07], curl
      ? [rsx + 0.30, rsy - 0.13]
      : [rsx + 0.32, rsy - 0.05]]
  const left = wave
    ? [[lsx, lsy], [lsx - 0.14, lsy - 0.01], [lsx - 0.20, lsy - 0.07]]
    : [[lsx, lsy], [lsx - 0.10, lsy - 0.07], [lsx - 0.06, lsy - 0.16]]
  const hair = bez([hx - 0.03, hy + 0.04], [hx - 0.12, hy + 0.06], [hx - 0.16, hy - 0.02], [hx - 0.10 + sway, hy - 0.10], 10)
  return {
    head: oval(hx, hy, 0.048, 0.055, 18),
    hair: thicken(hair, 0.018),
    dress: dress(cx, sway),
    left: thicken(left, 0.020),
    right: thicken(right, 0.020),
    neck: thicken([[hx, hy - 0.052], [cx, 0.71]], 0.016),
  }
}

// Same glyphs as the HOUSE OF PASSION marquee.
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
  const gap = 0.13, x0 = 0.14, x1 = 0.86, y0 = 0.055, y1 = 0.128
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

const frame = k => {
  const p = pose(k)
  return png(W, H, (u, v, x, y) => {
    const px = x / W, py = 1 - y / H
    const edge = Math.min(px, 1 - px, py, 1 - py)
    let d = distPoly(px, py, p.head)
    d = Math.min(d, distPoly(px, py, p.hair), distPoly(px, py, p.dress), distPoly(px, py, p.neck))
    d = Math.min(d, distPoly(px, py, p.left), distPoly(px, py, p.right))
    for (const g of welcome) d = Math.min(d, distLetter(px, py, g))
    const goldBar = Math.abs(edge - 0.018)
    const tealBar = Math.abs(edge - 0.048)
    d = Math.min(d, goldBar, tealBar)
    d *= Math.min(W, H)
    let col = PINK
    if (py < 0.15 || goldBar < tealBar) col = GOLD
    if (tealBar < goldBar && tealBar < 0.012) col = TEAL
    const tube = col === PINK ? 13 : col === TEAL ? 7 : 10
    const lit = neon(d, tube, 4, col === PINK ? 56 : 40, col)
    if (lit) {
      if (col === GOLD) return [Math.min(1, lit[0] + WHITE[0] * 0.08), Math.min(1, lit[1] + WHITE[1] * 0.08), lit[2]]
      return lit
    }
    if (edge < 0.032) return [0.42, 0.28, 0.08]
    if (inside(px, py, p.dress) || inside(px, py, p.head)) return [0.07, 0.01, 0.04]
    return BG
  })
}

for (let k = 0; k < 4; k++) {
  const art = frame(k)
  writeFileSync(join(here, 'art', `welcome-${k}.png`), art)
  console.log(`welcome-${k} ${(art.length / 1024).toFixed(0)} KB`)
}
