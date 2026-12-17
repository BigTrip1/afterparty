// The textures, drawn by code so that none is anybody else's, and the materials that use them.
// Most are pale and neutral: the models tint them with vertex colours, so one stucco does pink, teal and cream walls.
import { png } from './mesh.mjs'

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
  const black = [0.07, 0.07, 0.08], cream = [0.91, 0.86, 0.74], red = [0.82, 0.12, 0.16], green = [0.1, 0.56, 0.28], wire = [0.75, 0.76, 0.78]
  if (r > DARTS.edge) return [0.05, 0.05, 0.06]
  const turn = ((Math.atan2(x, y) / (2 * Math.PI)) + 1) % 1, slot = Math.floor(turn * 20 + 0.5) % 20
  if (r > DARTS.double[1] + 1) {
    // The number of this slot, upright, in 5 mm squares.
    const a = slot / 20 * 2 * Math.PI, cx = 197 * Math.sin(a), cy = 197 * Math.cos(a)
    const text = String(DARTS.order[slot]), width = text.length * 4 - 1
    const px = Math.floor((x - cx) / 5 + width / 2), py = Math.floor((cy - y) / 5 + 2.5)
    if (px >= 0 && px < width && py >= 0 && py < 5 && px % 4 < 3 && DIGITS[Number(text[Math.floor(px / 4)])][py * 3 + (px % 4)] === '1') return [0.95, 0.95, 0.95]
    return black
  }
  if (r <= DARTS.bull) return red
  if (r <= DARTS.outer) return Math.abs(r - DARTS.bull) < 0.9 ? wire : green
  for (const ring of [DARTS.outer, ...DARTS.treble, ...DARTS.double]) if (Math.abs(r - ring) < 0.9) return wire
  const across = (turn * 20 + 0.5) % 1
  if (Math.min(across, 1 - across) * (2 * Math.PI * r / 20) < 0.9) return wire
  const ring = (r >= DARTS.treble[0] && r <= DARTS.treble[1]) || r >= DARTS.double[0]
  return ring ? (slot % 2 ? green : red) : slot % 2 ? cream : black
}

/** Every texture, as { name: { png } }. */
export function makeTextures() {
  const all = {
    stucco: [128, stucco], marble: [256, marble], wood: [128, wood], concrete: [128, concrete], asphalt: [128, asphalt], tile: [64, tile],
    fabric: [64, fabric], grille: [32, grille], brushed: [64, brushed], thatch: [64, thatch], dartboard: [256, dartboard],
  }
  return Object.fromEntries(Object.entries(all).map(([name, [size, fn]]) => [name, { png: png(size, size, fn) }]))
}

/** The materials. tile: metres one repeat of the texture covers. glow: lit from within, in that colour. alpha: see-through. */
export const MATERIALS = {
  paint: { rough: 0.85 },
  satin: { rough: 0.5 },
  gloss: { rough: 0.16, metal: 0.3 },
  chrome: { rough: 0.2, metal: 1 },
  mirror: { rough: 0.06, metal: 1 },
  stucco: { tex: 'stucco', rough: 0.92, tile: 2.5 },
  marble: { tex: 'marble', rough: 0.14, tile: 3 },
  wood: { tex: 'wood', rough: 0.5, tile: 1.6 },
  concrete: { tex: 'concrete', rough: 0.9, tile: 2.4 },
  asphalt: { tex: 'asphalt', rough: 0.95, tile: 3 },
  tile: { tex: 'tile', rough: 0.2, tile: 0.6 },
  fabric: { tex: 'fabric', rough: 1, tile: 0.5 },
  grille: { tex: 'grille', rough: 0.7, tile: 0.25 },
  brushed: { tex: 'brushed', rough: 0.35, metal: 0.9, tile: 1 },
  thatch: { tex: 'thatch', rough: 1, tile: 1.2 },
  leaf: { rough: 0.7, double: true },
  board: { tex: 'dartboard', rough: 0.8 },
  glass: { rough: 0.04, alpha: 0.3, double: true },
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
