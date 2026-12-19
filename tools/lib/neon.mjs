// Red neon tubes: original script wordmark and a readable print face.
export const RED = [1, 0.08, 0.14], GOLD = [1, 0.78, 0.22], WHITE = [1, 0.92, 0.94], BLACK = [0.01, 0.004, 0.006]

export const distSeg = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}
export const distPoly = (px, py, pts) => {
  let d = Infinity
  for (let i = 0; i + 1 < pts.length; i++) d = Math.min(d, distSeg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]))
  return d
}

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

// Original italic script. Each letter is a list of cubic strokes [p0,p1,p2,p3] in 0..1.
const SCRIPT_BEZ = {
  A: [
    [[0.02, 0.08], [0.22, 0.48], [0.36, 1.02], [0.50, 0.92]],
    [[0.50, 0.92], [0.62, 0.55], [0.78, 0.18], [0.98, 0.04]],
    [[0.22, 0.34], [0.40, 0.42], [0.62, 0.38], [0.78, 0.30]],
  ],
  B: [
    [[0.10, 0.02], [0.12, 0.38], [0.12, 0.72], [0.14, 1.00]],
    [[0.14, 0.98], [0.62, 1.08], [0.88, 0.78], [0.52, 0.54]],
    [[0.14, 0.52], [0.70, 0.58], [0.96, 0.22], [0.50, 0.00]],
    [[0.50, 0.00], [0.28, -0.02], [0.14, 0.04], [0.12, 0.10]],
  ],
  D: [
    [[0.10, 0.02], [0.12, 0.38], [0.12, 0.72], [0.14, 1.00]],
    [[0.14, 0.98], [0.58, 1.08], [0.98, 0.70], [0.92, 0.42]],
    [[0.92, 0.42], [0.86, 0.08], [0.48, -0.06], [0.12, 0.08]],
  ],
  E: [
    [[0.88, 0.72], [0.62, 1.12], [-0.06, 0.82], [0.22, 0.52]],
    [[0.22, 0.52], [0.58, 0.48], [0.70, 0.48], [0.78, 0.46]],
    [[0.22, 0.50], [-0.08, 0.22], [0.28, -0.10], [0.90, 0.18]],
  ],
  H: [
    [[0.06, 0.02], [0.10, 0.40], [0.12, 0.74], [0.16, 1.02]],
    [[0.14, 0.48], [0.42, 0.58], [0.68, 0.50], [0.92, 0.44]],
    [[0.78, 1.02], [0.84, 0.62], [0.90, 0.22], [0.98, 0.00]],
  ],
  I: [
    [[0.42, 0.04], [0.48, 0.38], [0.52, 0.72], [0.56, 1.00]],
  ],
  N: [
    [[0.06, 0.02], [0.10, 0.40], [0.12, 0.74], [0.16, 1.02]],
    [[0.16, 0.98], [0.40, 0.58], [0.66, 0.18], [0.94, 0.00]],
    [[0.78, 0.04], [0.84, 0.42], [0.90, 0.76], [0.96, 1.02]],
  ],
  T: [
    [[-0.08, 0.84], [0.30, 1.08], [0.76, 1.04], [1.08, 0.86]],
    [[0.48, 0.94], [0.50, 0.64], [0.50, 0.30], [0.50, 0.04]],
  ],
  W: [
    [[0.00, 1.00], [0.08, 0.50], [0.14, 0.04], [0.28, 0.10]],
    [[0.28, 0.10], [0.38, 0.62], [0.44, 0.62], [0.52, 0.08]],
    [[0.52, 0.08], [0.64, 0.04], [0.80, 0.58], [0.98, 1.00]],
  ],
}

const SCRIPT_ADV = { I: 0.42, E: 0.78, T: 0.86, W: 1.02, B: 0.84, default: 0.82, ' ': 0.3 }

export const scriptStrokes = letter => (SCRIPT_BEZ[letter] || []).map(c => bez(c[0], c[1], c[2], c[3]))

export const layoutScript = (text, x0, y0, x1, y1) => {
  const chars = [...text]
  const widths = chars.map(c => SCRIPT_ADV[c] ?? SCRIPT_ADV.default)
  const gap = 0.06
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, chars.length - 1)
  const scale = (x1 - x0) / total
  const out = []
  let x = x0
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], w = widths[i] * scale
    if (c !== ' ') out.push({ c, x, y: y0, w, h: y1 - y0, kind: 'script' })
    x += w + gap * scale
  }
  return out
}

const PRINT = {
  A: [[[0.06, 0], [0.5, 1], [0.94, 0]], [[0.28, 0.36], [0.72, 0.36]]],
  B: [[[0.16, 0], [0.16, 1], [0.62, 1], [0.82, 0.82], [0.82, 0.62], [0.58, 0.5], [0.16, 0.5]], [[0.16, 0.5], [0.64, 0.5], [0.84, 0.32], [0.84, 0.14], [0.6, 0], [0.16, 0]]],
  C: [[[0.86, 0.82], [0.62, 1], [0.32, 1], [0.12, 0.78], [0.12, 0.22], [0.32, 0], [0.62, 0], [0.86, 0.18]]],
  E: [[[0.86, 1], [0.16, 1], [0.16, 0], [0.86, 0]], [[0.16, 0.5], [0.7, 0.5]]],
  G: [[[0.86, 0.82], [0.62, 1], [0.32, 1], [0.12, 0.78], [0.12, 0.22], [0.32, 0], [0.62, 0], [0.86, 0.2], [0.86, 0.46], [0.5, 0.46]]],
  H: [[[0.16, 0], [0.16, 1]], [[0.84, 0], [0.84, 1]], [[0.16, 0.5], [0.84, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  L: [[[0.16, 1], [0.16, 0], [0.86, 0]]],
  M: [[[0.08, 0], [0.08, 1], [0.5, 0.42], [0.92, 1], [0.92, 0]]],
  N: [[[0.14, 0], [0.14, 1]], [[0.14, 1], [0.86, 0]], [[0.86, 0], [0.86, 1]]],
  O: 'O',
  P: [[[0.16, 0], [0.16, 1], [0.62, 1], [0.84, 0.78], [0.84, 0.58], [0.62, 0.38], [0.16, 0.38]]],
  R: [[[0.16, 0], [0.16, 1], [0.62, 1], [0.84, 0.78], [0.84, 0.58], [0.62, 0.38], [0.16, 0.38]], [[0.42, 0.38], [0.86, 0]]],
  S: [[[0.82, 0.82], [0.62, 1], [0.32, 1], [0.14, 0.84], [0.14, 0.68], [0.3, 0.54], [0.7, 0.46], [0.86, 0.32], [0.86, 0.16], [0.68, 0], [0.36, 0], [0.16, 0.16]]],
  T: [[[0.08, 1], [0.92, 1]], [[0.5, 1], [0.5, 0]]],
  U: [[[0.14, 1], [0.14, 0.22], [0.28, 0], [0.72, 0], [0.86, 0.22], [0.86, 1]]],
  Y: [[[0.12, 1], [0.5, 0.48]], [[0.88, 1], [0.5, 0.48]], [[0.5, 0.48], [0.5, 0]]],
  0: 'O',
  1: [[[0.32, 0.78], [0.5, 1], [0.5, 0]], [[0.28, 0], [0.72, 0]]],
  2: [[[0.16, 0.78], [0.28, 1], [0.7, 1], [0.84, 0.78], [0.84, 0.58], [0.2, 0.12], [0.16, 0], [0.86, 0]]],
  5: [[[0.84, 1], [0.18, 1], [0.18, 0.54], [0.62, 0.54], [0.86, 0.38], [0.82, 0.12], [0.48, 0], [0.16, 0.14]]],
  7: [[[0.16, 1], [0.86, 1], [0.36, 0]]],
}
const PRINT_ADV = { I: 0.38, 1: 0.42, L: 0.66, T: 0.7, Y: 0.72, M: 0.92, default: 0.76, ' ': 0.3 }

const distO = (px, py) => {
  const cx = 0.5, cy = 0.5, rx = 0.36, ry = 0.46
  let d = Infinity
  for (let i = 0; i < 28; i++) {
    const a0 = i / 28 * Math.PI * 2, a1 = (i + 1) / 28 * Math.PI * 2
    d = Math.min(d, distSeg(px, py, cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry))
  }
  return d
}

export const layoutPrint = (text, x0, y0, x1, y1) => {
  const chars = [...text]
  const widths = chars.map(c => PRINT_ADV[c] ?? PRINT_ADV.default)
  const gap = 0.12
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, chars.length - 1)
  const h = y1 - y0
  const scale = Math.min((x1 - x0) / Math.max(0.01, total), h)
  const out = []
  let x = x0
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], w = widths[i] * scale
    if (c !== ' ') out.push({ c, x, y: y0, w, h: scale, kind: 'print' })
    x += w + gap * scale
  }
  return out
}

export const layoutPrintRight = (text, x1, y0, y1) => {
  const chars = [...text]
  const widths = chars.map(c => PRINT_ADV[c] ?? PRINT_ADV.default)
  const gap = 0.12
  const h = y1 - y0
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, chars.length - 1)
  return layoutPrint(text, x1 - total * h, y0, x1, y1)
}

export const distLetter = (px, py, g) => {
  const u = (px - g.x) / g.w, v = (py - g.y) / g.h
  if (u < -0.35 || u > 1.35 || v < -0.35 || v > 1.35) return 800
  const su = u + (g.kind === 'script' ? 0.16 : 0.04) * v
  if (g.kind === 'script') {
    let d = 9
    for (const poly of scriptStrokes(g.c)) d = Math.min(d, distPoly(su, v, poly))
    return d * Math.min(g.w, g.h)
  }
  const glyph = PRINT[g.c]
  if (glyph === 'O') return distO(su, v) * Math.min(g.w, g.h)
  if (!glyph) return 800
  let d = 800
  for (const poly of glyph) d = Math.min(d, distPoly(su, v, poly))
  return d * Math.min(g.w, g.h)
}

export const neon = (d, tube, core, glowR, col = RED) => {
  if (d > glowR) return null
  const glow = Math.pow(1 - d / glowR, 2.05)
  const tubeN = d < tube ? 1 - d / tube : 0
  const coreN = d < core ? 1 - d / core : 0
  return [
    Math.min(1, BLACK[0] + col[0] * (0.5 * glow + 0.95 * tubeN) + WHITE[0] * coreN),
    Math.min(1, BLACK[1] + col[1] * (0.5 * glow + 0.95 * tubeN) + WHITE[1] * coreN),
    Math.min(1, BLACK[2] + col[2] * (0.5 * glow + 0.95 * tubeN) + WHITE[2] * coreN),
  ]
}
