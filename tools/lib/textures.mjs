// The textures, drawn by code so that none is anybody else's, and the materials that use them.
// Most are pale and neutral: the models tint them with vertex colours, so one stucco does pink, teal and cream walls.
// Felt, velvet, mahogany, carpet, marble and oak are photographs we made, loaded from tools/art/tex/.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './mesh.mjs'

const ART = join(dirname(fileURLToPath(import.meta.url)), '..', 'art', 'tex')
const jpeg = name => ({ png: readFileSync(join(ART, name)), mime: 'image/jpeg' })

const hash = (x, y, s) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const smooth = t => t * t * (3 - 2 * t)
/** Value noise that repeats: px cells across and py down. */
function noise(u, v, px, py, seed) {
  const x = u * px, y = v * py, x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0)
  const g = (i, j) => hash(((i % px) + px) % px, ((j % py) + py) % py, seed)
  const a = g(x0, y0), b = g(x0 + 1, y0), c = g(x0, y0 + 1), d = g(x0 + 1, y0 + 1)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
const fbm = (u, v, px, py, seed, octaves = 4) => {
  let sum = 0, amp = 0.5, total = 0
  for (let o = 0; o < octaves; o++) { sum += amp * noise(u, v, px << o, py << o, seed + o * 17); total += amp; amp *= 0.5 }
  return sum / total
}
const grey = v => [v, v, v]

const stucco = (u, v, x, y) => grey(0.84 + 0.14 * fbm(u, v, 8, 8, 1) - 0.05 * hash(x, y, 2))

function marble(u, v) {
  const w = fbm(u, v, 3, 3, 11, 5)
  const vein = Math.pow(1 - Math.abs(Math.sin(Math.PI * (2 * u + v) + 7 * w)), 10)
  const fine = Math.pow(1 - Math.abs(Math.sin(Math.PI * (u - 3 * v) + 9 * fbm(u, v, 4, 4, 23, 4))), 16)
  const base = 0.96 - 0.07 * fbm(u, v, 6, 6, 5) - 0.42 * vein - 0.22 * fine
  return [base, base, Math.min(1, base * 1.01)]
}

function wood(u, v) {
  const plank = Math.floor(u * 4), tone = 0.84 + 0.16 * hash(plank, 0, 3)
  const grain = fbm(u, v, 48, 3, 7, 3)
  const seam = (u * 4) % 1 < 0.035 ? 0.62 : 1
  const joint = Math.abs(((v + hash(plank, 1, 5)) % 1) - 0.5) < 0.007 ? 0.66 : 1
  return grey(tone * (0.76 + 0.24 * grain) * seam * joint)
}

function concrete(u, v, x, y) {
  let c = 0.7 + 0.22 * fbm(u, v, 4, 4, 21, 5) + 0.06 * (hash(x, y, 22) - 0.5)
  if (u < 0.012 || v < 0.012) c *= 0.68
  for (const [a, b] of [[0.14, 0.14], [0.86, 0.14], [0.14, 0.86], [0.86, 0.86]]) if (Math.hypot(u - a, v - b) < 0.024) c *= 0.6
  return grey(c)
}

const asphalt = (u, v, x, y) => grey(0.55 + 0.25 * hash(x, y, 31) + 0.2 * fbm(u, v, 8, 8, 32))

function tile(u, v) {
  const edge = Math.min(u, 1 - u, v, 1 - v)
  return grey(edge < 0.035 ? 0.7 : 0.92 + 0.08 * noise(u, v, 2, 2, 41))
}

const fabric = (u, v, x, y) => grey(0.8 + 0.1 * ((x + y) % 2) + 0.1 * noise(u, v, 16, 16, 51))

function grille(u, v, x, y) {
  const d = Math.hypot((x % 8) - 3.5, (y % 8) - 3.5)
  return grey(d < 2.6 ? 0.3 : 1)
}

const brushed = (u, v) => grey(0.78 + 0.22 * fbm(u, v, 2, 64, 61, 2))

const thatch = (u, v, x, y) => grey(0.62 + 0.3 * fbm(u, v, 40, 3, 71, 3) + 0.08 * hash(x, y, 72))

// A dartboard, to the real board's proportions. The numbers ring ends at 225 mm, which is 0.98 of the way to the picture's edge.
export const DARTS = { order: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], bull: 6.35, outer: 15.9, treble: [99, 107], double: [162, 170], edge: 225 }
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111']
function dartboard(u, v) {
  const x = (u - 0.5) * 2 / 0.98 * DARTS.edge, y = (0.5 - v) * 2 / 0.98 * DARTS.edge, r = Math.hypot(x, y)
  const black = [0.06, 0.06, 0.07], pink = [0.92, 0.16, 0.52], wire = [0.92, 0.92, 0.95]
  if (r > DARTS.edge) return [0.05, 0.05, 0.06]
  const turn = ((Math.atan2(x, y) / (2 * Math.PI)) + 1) % 1, slot = Math.floor(turn * 20 + 0.5) % 20
  if (r > DARTS.double[1] + 1) {
    // The number of this slot, upright, in 5 mm squares.
    const a = slot / 20 * 2 * Math.PI, cx = 197 * Math.sin(a), cy = 197 * Math.cos(a)
    const text = String(DARTS.order[slot]), width = text.length * 4 - 1
    const px = Math.floor((x - cx) / 5 + width / 2), py = Math.floor((cy - y) / 5 + 2.5)
    if (px >= 0 && px < width && py >= 0 && py < 5 && px % 4 < 3 && DIGITS[Number(text[Math.floor(px / 4)])][py * 3 + (px % 4)] === '1') return [0.98, 0.98, 1]
    return black
  }
  if (r <= DARTS.bull) return pink
  if (r <= DARTS.outer) return Math.abs(r - DARTS.bull) < 0.9 ? wire : black
  for (const ring of [DARTS.outer, ...DARTS.treble, ...DARTS.double]) if (Math.abs(r - ring) < 0.9) return wire
  const across = (turn * 20 + 0.5) % 1
  if (Math.min(across, 1 - across) * (2 * Math.PI * r / 20) < 0.9) return wire
  const ring = (r >= DARTS.treble[0] && r <= DARTS.treble[1]) || r >= DARTS.double[0]
  return ring ? (slot % 2 ? black : pink) : slot % 2 ? pink : black
}

const distSeg = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, den = dx * dx + dy * dy || 1
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / den))
  return Math.hypot(px - ax - dx * t, py - ay - dy * t)
}
const distBez = (px, py, a, c, b, steps = 22) => {
  let d = Infinity, p = a
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, u = 1 - t
    const q = [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]
    d = Math.min(d, distSeg(px, py, p[0], p[1], q[0], q[1]))
    p = q
  }
  return d
}
/** Pink neon Eye of Horus on black, for the pyramidion. y-up in the math, v-down in the picture. */
function horus(u, v) {
  const x = u, y = 1 - v
  const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t)
  const pink = [1, 0.18, 0.58], gold = [1, 0.78, 0.32], dark = [0.025, 0.008, 0.02]
  const brow = distBez(x, y, [0.08, 0.76], [0.50, 0.92], [0.93, 0.74])
  const up = distBez(x, y, [0.12, 0.58], [0.48, 0.73], [0.84, 0.56])
  const lo = distBez(x, y, [0.12, 0.58], [0.47, 0.40], [0.84, 0.56])
  const iris = Math.abs(Math.hypot(x - 0.50, y - 0.56) - 0.105)
  const tear = Math.min(
    distSeg(x, y, 0.82, 0.54, 0.80, 0.28),
    distSeg(x, y, 0.80, 0.28, 0.76, 0.14),
    distBez(x, y, [0.76, 0.14], [0.90, 0.06], [0.96, 0.22]),
  )
  const curl = Math.min(
    distBez(x, y, [0.14, 0.54], [0.02, 0.44], [0.10, 0.32]),
    distBez(x, y, [0.10, 0.32], [0.22, 0.24], [0.16, 0.14]),
  )
  const cheek = Math.min(
    distSeg(x, y, 0.50, 0.44, 0.48, 0.20),
    distBez(x, y, [0.48, 0.20], [0.42, 0.04], [0.30, 0.12]),
  )
  const pupilR = Math.hypot(x - 0.50, y - 0.56)
  const almond = ((x - 0.48) / 0.36) ** 2 + ((y - 0.56) / 0.125) ** 2
  const stroke = Math.min(brow - 0.028, up - 0.016, lo - 0.016, iris - 0.012, tear - 0.016, curl - 0.015, cheek - 0.015)
  const halo = Math.exp(-Math.max(0, stroke) * 22)
  let c = mix(dark, pink, Math.min(1, halo * 0.95))
  if (almond < 1 && y < 0.70 && y > 0.42) c = mix(c, [0.12, 0.03, 0.08], 0.55)
  if (pupilR < 0.105) c = mix(pink, [1, 0.55, 0.78], 1 - pupilR / 0.105)
  if (pupilR < 0.038) c = [0.08, 0.01, 0.04]
  if (pupilR < 0.018) c = [1, 0.85, 0.95]
  if (stroke < 0) c = brow - 0.028 <= stroke + 1e-9 ? mix(gold, [1, 0.95, 0.7], 0.4) : [1, 0.34, 0.7]
  return c
}

// homes:textures:begin (added by the helper "homes": the apartments' floors, stone and pictures)
/** Oak laid in chevrons: four columns of slanted planks a repeat. */
function homesParquet(u, v) {
  const c = Math.floor(u * 4), fu = u * 4 - c, t = (v * 4 + (c % 2 ? fu : -fu)) * 3, p = Math.floor(t), ft = t - p
  const tone = 0.8 + 0.2 * hash(((p % 12) + 12) % 12, c, 91), grain = 0.88 + 0.12 * fbm(u, v, 24, 24, 93, 2)
  return grey(tone * grain * (ft < 0.07 || fu < 0.035 ? 0.62 : 1))
}
/** Black marble with pale gold veins. */
function homesMarbleDark(u, v) {
  const w = fbm(u, v, 3, 3, 111, 5)
  const vein = Math.pow(1 - Math.abs(Math.sin(Math.PI * (2 * u + v) + 7 * w)), 14)
  const fine = Math.pow(1 - Math.abs(Math.sin(Math.PI * (u - 3 * v) + 9 * fbm(u, v, 4, 4, 123, 4))), 24)
  const b = 0.075 + 0.06 * fbm(u, v, 6, 6, 105), g = 0.8 * vein + 0.45 * fine
  return [b + g, b + g * 0.86, b * 1.1 + g * 0.6]
}
/** Four pictures in one: a striped sun going down behind palms, a marbled swirl, a fan of rays, and a skyline at night. None is anybody's. */
function homesArt(u, v) {
  const cu = (u * 2) % 1, cv = (v * 2) % 1, which = (u < 0.5 ? 0 : 1) + (v < 0.5 ? 0 : 2)
  const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return a.map((x, i) => x + (b[i] - x) * t) }
  if (which === 0) {
    const horizon = 0.64
    let c
    if (cv < horizon) {
      const t = cv / horizon
      c = t < 0.55 ? mix([0.17, 0.05, 0.38], [0.86, 0.17, 0.56], t / 0.55) : mix([0.86, 0.17, 0.56], [1, 0.66, 0.3], (t - 0.55) / 0.45)
      if (Math.hypot(cu - 0.5, cv - 0.42) < 0.235 && !(cv > 0.43 && ((cv - 0.43) * 24) % 1 < 0.3 + (cv - 0.43))) c = mix([1, 0.94, 0.5], [1, 0.28, 0.55], (cv - 0.19) / 0.46)
    } else {
      const t = (cv - horizon) / (1 - horizon)
      c = mix([0.42, 0.09, 0.42], [0.07, 0.03, 0.18], t)
      if (Math.abs(cu - 0.5) < 0.22 * (1 - t) + 0.02 && ((cv - horizon) * 38) % 1 < 0.42) c = mix(c, [1, 0.62, 0.5], 0.75)
    }
    for (const [px, top, lean, long] of [[0.15, 0.2, 0.07, 0.17], [0.87, 0.31, -0.05, 0.14]]) {
      const ty = (cv - top) / (1 - top), hx = px + lean
      if (ty > 0 && Math.abs(cu - (px + lean * (1 - ty) * (1 - ty))) < 0.008 + 0.008 * ty) return [0.05, 0.02, 0.1]
      if (Math.hypot(cu - hx, cv - top) > long * 1.1) continue
      for (let k = 0; k < 7; k++) {
        const a = Math.PI * (1.08 + k * 0.14), dx = Math.cos(a), dy = Math.sin(a)
        for (let s = 0; s <= 1; s += 0.08) if (Math.hypot(cu - hx - dx * long * s, cv - top - dy * long * s - 0.11 * s * s) < 0.006 + 0.018 * Math.sin(Math.PI * Math.min(1, s + 0.12))) return [0.05, 0.02, 0.1]
      }
    }
    return c
  }
  if (which === 1) {
    const w = fbm(cu, cv, 3, 3, 131, 4), band = Math.sin(9 * Math.PI * w + 5 * cu + 2 * cv), line = Math.abs(band)
    if (line < 0.07) return [0.93, 0.76, 0.42]
    const t = band * 0.5 + 0.5
    return t < 0.5 ? mix([0.05, 0.16, 0.3], [0.1, 0.62, 0.66], t * 2) : mix([0.1, 0.62, 0.66], [0.96, 0.95, 0.9], t * 2 - 1)
  }
  if (which === 2) {
    const x = cu - 0.5, y = 1.04 - cv, r = Math.hypot(x, y), a = Math.atan2(x, y), ray = Math.floor((a / Math.PI + 0.5) * 22), ring = Math.floor(r * 7)
    if (Math.abs(r * 7 - Math.round(r * 7)) < 0.045 || Math.abs((a / Math.PI + 0.5) * 22 - Math.round((a / Math.PI + 0.5) * 22)) * r < 0.012) return [0.95, 0.78, 0.4]
    return (ray + ring) % 2 ? [0.07, 0.07, 0.09] : ring % 3 === 0 ? [0.85, 0.3, 0.5] : [0.94, 0.9, 0.82]
  }
  let c = cv < 0.72 ? mix([0.04, 0.03, 0.16], [0.75, 0.2, 0.55], Math.pow(cv / 0.72, 2.2)) : mix([0.2, 0.06, 0.3], [0.03, 0.02, 0.1], (cv - 0.72) / 0.28)
  if (hash(Math.floor(cu * 64), Math.floor(cv * 64), 141) > 0.985 && cv < 0.5) c = [1, 1, 0.9]
  if (Math.hypot(cu - 0.78, cv - 0.2) < 0.07) c = [1, 0.95, 0.8]
  const col = Math.floor(cu * 18), high = 0.16 + 0.34 * hash(col, 0, 143) * (0.5 + 0.5 * Math.sin(col * 0.7) ** 2), top = 0.72 - high
  if (cv > top && cv < 0.72) {
    const wx = Math.floor(cu * 18 * 4) % 4, wy = Math.floor((cv - top) * 60)
    c = wx > 0 && wx < 3 && wy % 2 && hash(Math.floor(cu * 72), wy, 145) > 0.45 ? (hash(col, wy, 147) > 0.7 ? [0.3, 0.95, 0.9] : [1, 0.8, 0.45]) : [0.06, 0.05, 0.13]
  } else if (cv >= 0.72 && ((cv - 0.72) * 40) % 1 < 0.5 && hash(Math.floor(cu * 36), Math.floor((cv - 0.72) * 40), 149) > 0.6) c = mix(c, [1, 0.5, 0.7], 0.5)
  return c
}
// homes:textures:end

/** Every texture, as { name: { png } }. */
export function makeTextures() {
  const all = {
    // homes:all:begin
    homesParquet: [128, homesParquet], homesMarbleDark: [256, homesMarbleDark], homesArt: [256, homesArt],
    // homes:all:end
    stucco: [128, stucco], marble: [256, marble], wood: [128, wood], concrete: [128, concrete], asphalt: [128, asphalt], tile: [64, tile],
    fabric: [64, fabric], grille: [32, grille], brushed: [64, brushed], thatch: [64, thatch], dartboard: [256, dartboard],
    horus: [512, horus],
  }
  const drawn = Object.fromEntries(Object.entries(all).map(([name, [size, fn]]) => [name, { png: png(size, size, fn) }]))
  return {
    ...drawn,
    felt: jpeg('felt.jpg'),
    velvet: jpeg('velvet.jpg'),
    wood: jpeg('oak.jpg'),
    mahogany: jpeg('mahogany.jpg'),
    carpet: jpeg('carpet.jpg'),
    marbleGold: jpeg('marble-gold.jpg'),
  }
}

/** The materials. tile: metres one repeat of the texture covers. glow: lit from within, in that colour. alpha: see-through. */
export const MATERIALS = {
  // homes:materials:begin
  homesParquet: { tex: 'homesParquet', rough: 0.32, tile: 1.6 },
  homesMarbleDark: { tex: 'homesMarbleDark', rough: 0.1, tile: 3 },
  homesArt: { tex: 'homesArt', color: '#ffffff', glow: '#3a3632', rough: 0.3 },
  homesGlowSoft: { glow: '#ffd9a8', strength: 0.85 },
  // homes:materials:end
  paint: { rough: 0.85 },
  'paint-trim': { rough: 0.4, metal: 0.15 },
  satin: { rough: 0.5 },
  gloss: { rough: 0.16, metal: 0.3 },
  chrome: { rough: 0.2, metal: 1 },
  mirror: { rough: 0.06, metal: 1 },
  stucco: { tex: 'stucco', rough: 0.92, tile: 2.5 },
  marble: { tex: 'marble', rough: 0.14, tile: 3 },
  wood: { tex: 'wood', rough: 0.42, tile: 1.4 },
  mahogany: { tex: 'mahogany', rough: 0.28, tile: 0.75 },
  felt: { tex: 'felt', rough: 0.88, tile: 0.85 },
  carpet: { tex: 'carpet', rough: 0.95, tile: 1.8 },
  marbleGold: { tex: 'marbleGold', rough: 0.08, tile: 2.6 },
  concrete: { tex: 'concrete', rough: 0.9, tile: 2.4 },
  asphalt: { tex: 'asphalt', rough: 0.95, tile: 3 },
  tile: { tex: 'tile', rough: 0.2, tile: 0.6 },
  fabric: { tex: 'fabric', rough: 1, tile: 0.5 },
  velvet: { tex: 'velvet', rough: 0.9, tile: 0.42 },
  grille: { tex: 'grille', rough: 0.7, tile: 0.25 },
  brushed: { tex: 'brushed', rough: 0.35, metal: 0.9, tile: 1 },
  thatch: { tex: 'thatch', rough: 1, tile: 1.2 },
  leaf: { rough: 0.7, double: true },
  board: { tex: 'dartboard', rough: 0.8 },
  glass: { rough: 0.04, alpha: 0.3, double: true },
  pyramidGlass: { color: '#5a1838', glow: '#ff2d95', strength: 0.9, alpha: 0.58, rough: 0.08, double: true },
  horus: { tex: 'horus', glow: '#ff4fa8', strength: 3.6, emissiveTex: true, rough: 0.22, double: true },
  water: { rough: 0.05, alpha: 0.55 },
  carpaint: { rough: 0.22, metal: 0.55 },
  glowGold: { glow: '#ffbf4d', strength: 1.8 },
  screen: { glow: '#bfe6ff', strength: 1.2 },
  glowWhite: { glow: '#ffffff', strength: 2.4 },
  glowWarm: { glow: '#ffd7a0', strength: 2 },
  glowPink: { glow: '#ff2d95', strength: 3 },
  glowTeal: { glow: '#19e6d8', strength: 2.4 },
  glowPurple: { glow: '#9b5cff', strength: 3 },
  glowOrange: { glow: '#ff8a2a', strength: 2.6 },
  glowLime: { glow: '#7be04a', strength: 2.4 },
  glowRed: { glow: '#ff2020', strength: 2.6 },
  glowBlue: { glow: '#2f7dff', strength: 2.6 },
  // exterior:begin (the exterior helper's). Rooms seen lit through the drawn windows of the sides and the back, dark in themselves so
  // that daylight does not wash them out; a window with its light off; the front's glass, clear from inside and warm from outside;
  // a smooth gloss and a half-metal to tint, which stay bright where there is no sky to mirror.
  exteriorRoomGold: { color: '#3a2a18', glow: '#ffae42', strength: 0.75 },
  exteriorRoomAmber: { color: '#30200f', glow: '#f08a34', strength: 0.6 },
  exteriorRoomDeep: { color: '#22140c', glow: '#b85c20', strength: 0.5 },
  exteriorRoomRose: { color: '#30141f', glow: '#ee5a96', strength: 0.5 },
  exteriorRoomAqua: { color: '#10282c', glow: '#39c4c4', strength: 0.45 },
  exteriorGlassDark: { color: '#1c2c3e', rough: 0.1 },
  exteriorGlassWarm: { color: '#3a2412', glow: '#ff9a44', strength: 0.55, alpha: 0.38, rough: 0.05 },
  exteriorGlassClear: { rough: 0.04, alpha: 0.26 },
  exteriorGloss: { rough: 0.12 },
  exteriorMetal: { rough: 0.28, metal: 0.45 },
  // exterior:end
}
