// Five original mid-engine show cars. Same quality pipeline as the plot supercar: lofted body, real wheels, glass, lights, wing.
// Nobody's make. Unique paint, wing, wheels and glow so the row reads as five different cars.
import { curve, stations, carBody, wheel, bar, sbox, revolve } from './props.mjs'

const WHITE = '#ffffff', SILVER = '#dfe3e8', DARK = '#0b0b0d'

function seats(m, x0, col, shine) {
  for (const s of [-1, 1]) {
    const x = s * x0
    m.loft('fabric', [-0.5, -0.28, -0.06, -0.02].map((z, k) => {
      const d = k === 3 ? 0.03 : 0
      return [[x - 0.22, 0.88, z], [x + 0.22, 0.88, z], [x + 0.22, 0.97 - d, z], [x + 0.16, 0.99 - d, z], [x + 0.11, 0.96 - d, z], [x - 0.11, 0.96 - d, z], [x - 0.16, 0.99 - d, z], [x - 0.22, 0.97 - d, z]]
    }), col, { colours: (r, i) => (i === 4 ? shine : col), tile: 0.2 })
    m.loft('fabric', [[0.9, 0.22, 0], [1.06, 0.22, 0], [1.16, 0.2, 0], [1.2, 0.14, 0.01], [1.26, 0.13, 0.02], [1.28, 0.09, 0.03]].map(([y, w, d]) => [
      [x - w + 0.04, y, -0.68 + d], [x + w - 0.04, y, -0.68 + d], [x + w, y, -0.65 + d], [x + w, y, -0.5],
      [x + w - 0.06, y, -0.53], [x - w + 0.06, y, -0.53], [x - w, y, -0.5], [x - w, y, -0.65 + d],
    ]), col, { colours: (r, i) => (i === 4 && r < 3 ? shine : col), tile: 0.2 })
  }
}

function wheelSteer(m, at, col = '#101014') {
  m.group({ at, rx: -72 }, () => {
    revolve(m, 'satin', Array.from({ length: 7 }, (_, k) => [0.014 * Math.cos(k * Math.PI / 3), 0.14 - 0.014 * Math.sin(k * Math.PI / 3)]), col, { seg: 10 })
    for (const a of [0, 120, 240]) m.group({ ry: a + 90 }, () => m.box('chrome', [0.02, -0.008, -0.012], [0.13, 0.008, 0.012], SILVER))
    m.cyl('satin', [0, -0.09, 0], 0.028, 0.11, col, { seg: 8 })
  })
}

/** One high-quality mid-engine body. o.wing: 'tall' | 'mid'. o.closed: low glass roof. */
function racer(m, o) {
  const paint = o.paint, dark = DARK, accent = o.accent, glow = o.glow, glowMat = o.glowMat
  const F = { z: 1.36, r: 0.34, ra: 0.385, track: 0.83, wide: 0.27 }, B = { z: -1.38, r: 0.37, ra: 0.415, track: 0.85, wide: 0.3 }
  const arches = [[F.z, F.ra, F.r], [B.z, B.ra, B.r]]
  const fat = o.wide ?? 0
  const wid = curve([[-2.2, 0.8 + fat], [-2.08, 0.9 + fat], [-1.9, 0.955 + fat], [-1.38, 0.99 + fat], [-0.6, 0.955 + fat], [0.3, 0.935 + fat], [1, 0.955 + fat], [1.36, 0.965 + fat], [1.8, 0.9 + fat], [2.05, 0.76 + fat], [2.17, 0.62 + fat]])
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
    if (k === 2 && z0 > -0.96 && z1 < 0.97) return { col: accent }
    if (k === 3 && z0 > -0.96 && z1 < -0.49) return { col: dark }
    if (k >= 9) return { mat: 'carpaint', col: paint }
    if (k === 8 && z0 > 1.84 && z1 < 2.13) return { mat: 'glowWhite', col: WHITE }
    return {}
  }, { first: { mat: 'gloss', col: dark }, last: { mat: 'carpaint', col: paint } })
  seam(0.32, 2, 8); seam(-0.76, 2, 8)

  for (const s of [-1, 1]) {
    wheel(m, [s * F.track, F.r, F.z], s, F.r, { wide: F.wide, rim: 0.245, spokes: o.spokes, pairs: o.pairs, metal: o.metal ?? SILVER, caliper: o.caliper, cap: o.caliper })
    wheel(m, [s * B.track, B.r, B.z], s, B.r, { wide: B.wide, rim: 0.265, spokes: o.spokes, pairs: o.pairs, metal: o.metal ?? SILVER, caliper: o.caliper, cap: o.caliper })
    m.box('paint', [s * 0.28, 0.1, F.z - F.ra], [s * (F.track - F.wide / 2 - 0.02), F.r + F.ra - 0.02, F.z + F.ra], '#040405')
    m.box('paint', [s * 0.28, 0.1, B.z - B.ra], [s * (B.track - B.wide / 2 - 0.02), B.r + B.ra - 0.02, B.z + B.ra], '#040405')
  }

  m.box('satin', [-0.78, 0.58, -0.76], [0.78, 0.72, 0.4], '#101014')
  m.box('satin', [-0.74, 0.86, -0.72], [0.74, 0.975, 0.2], '#15151a')
  m.loft('satin', [-0.74, 0.74].map(x => [[x, 0.9, 0.08], [x, 1.03, 0.08], [x, 1.04, 0.2], [x, 0.93, 0.4], [x, 0.9, 0.4]]), '#1b1b21', { flat: true })
  m.loft('satin', [-0.7, 0.7].map(x => [[x, 0.88, 0.38], [x, 1.02, 0.32], [x, 1.04, 0.12], [x, 0.9, 0.1]]), '#16161c', { flat: true })
  m.box('screen', [-0.52, 0.99, 0.074], [-0.24, 1.026, 0.08], WHITE, { skip: 'f' })
  wheelSteer(m, [-0.38, 1.035, 0.07])
  seats(m, 0.38, o.seat, o.seatShine)

  for (const s of [-1, 1]) {
    const x = s * 0.38
    m.loft('carpaint', [[-0.735, 1.285, 0.21], [-0.9, 1.27, 0.21], [-1.15, 1.19, 0.19], [-1.45, 1.07, 0.15], [-1.75, 0.94, 0.08]].map(([z, top, w]) => Array.from({ length: 7 }, (_, k) => [x + w * Math.cos(k * Math.PI / 6), 0.9 + (top - 0.9) * Math.sin(k * Math.PI / 6), z])), paint, { capCol: dark })
    bar(m, 'gloss', [s * 0.86, 0.97, 0.27], [s * 0.94, 1.05, 0.27], 0.03, dark)
    m.ball('carpaint', [s * 0.95, 1.06, 0.27], [0.062, 0.036, 0.045], paint, { seg: 6, rings: 4 })
    sbox(m, 'glowWhite', s, 0.18, 0.58, 0.36, 0.42, 2.15, 2.2, WHITE)
    sbox(m, glowMat, s, 0.8, 0.86, 0.09, 0.115, -0.9, 0.9, WHITE)
    const wingY = o.wing === 'tall' ? 1.2 : 1.1
    bar(m, 'gloss', [s * 0.5, 0.9, -1.88], [s * 0.5, wingY, -2.04], 0.03, dark, { wide: 0.03 })
    sbox(m, 'gloss', s, 0.9, 0.94, wingY - 0.02, wingY + 0.08, -2.22, -1.84, dark)
  }

  const glass = o.glass ?? '#0c2430'
  m.face('gloss', [[-0.56, 1.02, 0.34], [0.56, 1.02, 0.34], [0.46, 1.24, -0.02], [-0.46, 1.24, -0.02]], glass)
  for (const s of [-1, 1]) {
    m.face('gloss', [[s * 0.56, 1.02, 0.34], [s * 0.82, 1.0, 0.12], [s * 0.7, 1.2, -0.06], [s * 0.46, 1.24, -0.02]], glass)
    bar(m, 'gloss', [s * 0.56, 1.02, 0.34], [s * 0.46, 1.245, -0.02], 0.028, dark)
    bar(m, 'chrome', [s * 0.46, 1.245, -0.02], [s * 0.7, 1.2, -0.06], 0.016, o.metal ?? SILVER)
  }
  bar(m, 'chrome', [-0.46, 1.245, -0.02], [0.46, 1.245, -0.02], 0.016, o.metal ?? SILVER)

  if (o.closed) {
    m.loft('carpaint', [-0.46, 0.46].map(x => [[x, 1.23, -0.02], [x, 1.25, -0.22], [x, 1.22, -0.52], [x, 1.1, -0.78]]), paint)
    m.face('glass', [[-0.42, 1.1, -0.78], [0.42, 1.1, -0.78], [0.5, 0.96, -0.82], [-0.5, 0.96, -0.82]], glass)
    for (const s of [-1, 1]) {
      m.face('glass', [[s * 0.82, 1.0, 0.1], [s * 0.76, 0.98, -0.55], [s * 0.58, 1.16, -0.58], [s * 0.7, 1.2, -0.06]], glass)
      bar(m, 'gloss', [s * 0.7, 1.2, -0.06], [s * 0.58, 1.16, -0.58], 0.018, dark)
    }
  }

  const wy = o.wing === 'tall' ? 1.2 : 1.12
  m.loft('carpaint', [-0.92, 0.92].map(x => [[x, wy - 0.05, -1.86], [x, wy + 0.02, -1.95], [x, wy + 0.04, -2.1], [x, wy + 0.05, -2.2], [x, wy + 0.02, -2.2], [x, wy - 0.02, -2.05], [x, wy - 0.04, -1.92]]), paint)
  m.box('glowRed', [-0.74, 0.69, -2.225], [0.74, 0.725, -2.2], WHITE)
  for (const s of [-1, 1]) sbox(m, 'glowRed', s, 0.58, 0.78, 0.72, 0.78, -2.225, -2.2, WHITE)
  m.box('paint', [-0.72, 0.17, -2.19], [0.72, 0.45, -1.85], '#070708')
  m.loft('gloss', [[0.93, 1.74], [0.66, 2.215]].map(([w, z]) => [[-w, 0.1, z], [w, 0.1, z], [w, 0.13, z], [-w, 0.13, z]]), dark, { flat: true })
  m.loft('carpaint', [-0.52, 0.52].map(x => [[x, 0.5, 0.72], [x, 0.64, 1.05], [x, 0.58, 1.55], [x, 0.46, 2.08]]), paint)
  m.box(glowMat, [-0.5, 0.075, 2.05], [0.5, 0.1, 2.09], WHITE)
  m.box(glowMat, [-0.5, 0.075, -2.12], [0.5, 0.1, -2.06], WHITE)
  if (o.stripe) m.box('carpaint', [-0.055, 0.905, -1.62], [0.055, 0.938, 1.55], o.stripe)
  if (o.scoop) m.loft('carpaint', [-0.15, 0.15].map(x => [[x, 1.175, -0.12], [x, 1.255, -0.28], [x, 1.24, -0.52], [x, 1.155, -0.6]]), paint)
  if (o.canards) for (const s of [-1, 1]) m.box('gloss', [s * 0.58, 0.27, 1.88], [s * 0.9, 0.31, 2.14], dark)
  for (const x of o.pipes ?? [-0.2, 0.2]) m.cyl('chrome', [x, 0.3, -2.28], 0.032, 0.08, '#1a1a1c', { seg: 8, axis: 'z' })
}

export const carVolt = m => racer(m, {
  paint: '#6ef03a', accent: '#2f9a18', glow: '#6ef03a', glowMat: 'glowTeal',
  seat: '#1a1a14', seatShine: '#8aff5a', caliper: '#6ef03a', spokes: 7, wing: 'tall', closed: true,
  stripe: '#1c5a10', scoop: true, pipes: [-0.32, -0.12, 0.12, 0.32],
})
export const carSilver = m => racer(m, {
  paint: '#d4dae2', accent: '#8a929c', glow: '#eef2f6', glowMat: 'glowWhite',
  seat: '#1a1a22', seatShine: '#8890a0', caliper: '#111114', spokes: 10, metal: SILVER, wing: 'mid', closed: true, wide: 0.02,
  canards: true, pipes: [-0.28, 0.28],
})
export const carNight = m => racer(m, {
  paint: '#4a5160', accent: '#19e6d8', glow: '#19e6d8', glowMat: 'glowTeal',
  seat: '#111114', seatShine: '#19e6d8', caliper: '#19e6d8', spokes: 6, pairs: true, wing: 'mid', closed: true,
  scoop: true, stripe: '#19e6d8', pipes: [-0.22, 0.22],
})
export const carCrimson = m => racer(m, {
  paint: '#ef2038', accent: '#8a1020', glow: '#ff3048', glowMat: 'glowRed',
  seat: '#1a0a0c', seatShine: '#ff6a7a', caliper: '#ff2030', spokes: 5, wing: 'tall', closed: true, wide: -0.02,
  stripe: '#4a0810', canards: true, pipes: [-0.34, -0.18, 0.18, 0.34],
})
export const carAzure = m => racer(m, {
  paint: '#3d74ff', accent: '#1a3cb0', glow: '#5a9aff', glowMat: 'glowBlue',
  seat: '#0a1020', seatShine: '#6aa0ff', caliper: '#3d74ff', spokes: 8, metal: SILVER, wing: 'tall', closed: true,
  scoop: true, canards: true, pipes: [-0.24, 0.24],
})
