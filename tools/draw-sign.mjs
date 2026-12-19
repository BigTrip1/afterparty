#!/usr/bin/env node
// Neon wordmark for the marquee and the roof board. node tools/draw-sign.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './lib/mesh.mjs'

const GOLD = [1, 0.78, 0.28], PINK = [1, 0.22, 0.62], WHITE = [1, 0.96, 0.98]
const GLYPH = {
  A: [[[0.06, 0], [0.5, 1], [0.94, 0]], [[0.28, 0.36], [0.72, 0.36]]],
  B: [[[0.16, 0], [0.16, 1], [0.58, 1], [0.82, 0.86], [0.82, 0.64], [0.58, 0.52], [0.16, 0.52]], [[0.16, 0.52], [0.62, 0.52], [0.86, 0.36], [0.86, 0.14], [0.62, 0], [0.16, 0]]],
  C: [[[0.84, 0.78], [0.64, 1], [0.32, 1], [0.14, 0.82], [0.14, 0.18], [0.32, 0], [0.64, 0], [0.84, 0.22]]],
  E: [[[0.88, 1], [0.14, 1], [0.14, 0], [0.88, 0]], [[0.14, 0.5], [0.72, 0.5]]],
  F: [[[0.14, 0], [0.14, 1], [0.88, 1]], [[0.14, 0.5], [0.68, 0.5]]],
  G: [[[0.84, 0.78], [0.64, 1], [0.32, 1], [0.14, 0.82], [0.14, 0.18], [0.32, 0], [0.64, 0], [0.84, 0.22], [0.84, 0.48], [0.52, 0.48]]],
  H: [[[0.14, 0], [0.14, 1]], [[0.86, 0], [0.86, 1]], [[0.14, 0.5], [0.86, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  L: [[[0.16, 1], [0.16, 0], [0.86, 0]]],
  M: [[[0.08, 0], [0.08, 1], [0.5, 0.38], [0.92, 1], [0.92, 0]]],
  N: [[[0.14, 0], [0.14, 1]], [[0.14, 1], [0.86, 0]], [[0.86, 0], [0.86, 1]]],
  O: 'O',
  P: [[[0.16, 0], [0.16, 1], [0.62, 1], [0.84, 0.78], [0.84, 0.58], [0.62, 0.38], [0.16, 0.38]]],
  S: [[[0.82, 0.82], [0.62, 1], [0.32, 1], [0.14, 0.84], [0.14, 0.68], [0.3, 0.54], [0.7, 0.46], [0.86, 0.32], [0.86, 0.16], [0.68, 0], [0.36, 0], [0.16, 0.16]]],
  T: [[[0.08, 1], [0.92, 1]], [[0.5, 1], [0.5, 0]]],
  U: [[[0.14, 1], [0.14, 0.22], [0.28, 0], [0.72, 0], [0.86, 0.22], [0.86, 1]]],
  W: [[[0.04, 1], [0.22, 0], [0.5, 0.52], [0.78, 0], [0.96, 1]]],
}
const ADVANCE = { I: 0.4, F: 0.7, L: 0.7, T: 0.72, M: 0.96, W: 0.98, default: 0.78, ' ': 0.32 }

const distSeg = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}
const distPoly = (px, py, pts) => {
  let d = Infinity
  for (let i = 0; i + 1 < pts.length; i++) d = Math.min(d, distSeg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]))
  return d
}
const distO = (px, py) => {
  const cx = 0.5, cy = 0.5, rx = 0.36, ry = 0.46
  let d = Infinity
  for (let i = 0; i < 28; i++) {
    const a0 = i / 28 * Math.PI * 2, a1 = (i + 1) / 28 * Math.PI * 2
    d = Math.min(d, distSeg(px, py, cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry))
  }
  return d
}

const layout = (text, x0, y0, x1, y1) => {
  const chars = [...text]
  const widths = chars.map(c => ADVANCE[c] ?? ADVANCE.default)
  const gap = 0.13
  const total = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1)
  const scale = (x1 - x0) / total
  const h = y1 - y0
  const out = []
  let x = x0
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], w = widths[i] * scale
    if (c !== ' ') {
      if (!GLYPH[c]) throw new Error(`no glyph for ${c}`)
      out.push({ c, x, y: y0, w, h })
    }
    x += w + gap * scale
  }
  return out
}

const distLetter = (px, py, g) => {
  const u = (px - g.x) / g.w, v = (py - g.y) / g.h
  if (u < -0.2 || u > 1.2 || v < -0.2 || v > 1.2) return 9
  const glyph = GLYPH[g.c]
  if (glyph === 'O') return distO(u, v) * Math.min(g.w, g.h)
  let d = 9
  for (const poly of glyph) d = Math.min(d, distPoly(u, v, poly))
  return d * Math.min(g.w, g.h)
}

const draw = (W, H, letters, goldFromY) => png(W, H, (u, v, x, y) => {
  const py = H - 1 - y
  let d = 80, kind = 'gold'
  for (const g of letters) {
    const t = distLetter(x, py, g)
    if (t < d) { d = t; kind = g.y < goldFromY ? 'pink' : 'gold' }
  }
  const tube = kind === 'pink' ? 11 : 8
  const core = kind === 'pink' ? 4.2 : 3.2
  const glowR = kind === 'pink' ? 52 : 36
  const col = kind === 'pink' ? PINK : GOLD
  if (d > glowR) return [0.015, 0.012, 0.02]
  const glow = Math.pow(1 - d / glowR, 2.1)
  const tubeN = d < tube ? (1 - d / tube) : 0
  const coreN = d < core ? (1 - d / core) : 0
  const r = 0.015 + col[0] * (0.35 * glow + 0.85 * tubeN) + WHITE[0] * coreN
  const g = 0.012 + col[1] * (0.35 * glow + 0.85 * tubeN) + WHITE[1] * coreN
  const b = 0.02 + col[2] * (0.35 * glow + 0.85 * tubeN) + WHITE[2] * coreN
  return [Math.min(1, r), Math.min(1, g), Math.min(1, b)]
})

const here = dirname(fileURLToPath(import.meta.url))
const write = (name, art, W, H) => {
  const out = join(here, 'art', `${name}.png`)
  writeFileSync(out, art)
  console.log(`${name} ${W}x${H}  ${(art.length / 1024).toFixed(0)} KB`)
}

const W = 2400, H = 548
write('sign', draw(W, H, [
  ...layout('HOUSE OF', 80, 390, W - 80, 520),
  ...layout('PASSION', 50, 40, W - 50, 360),
], 370), W, H)

const RW = 2400, RH = 560
write('roof-sign', draw(RW, RH, [
  ...layout('WELCOME TO THE', 70, 400, RW - 70, 530),
  ...layout('MILE HIGH CLUB', 40, 40, RW - 40, 370),
], 385), RW, RH)
