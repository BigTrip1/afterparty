// Pyramid casino shell: gold stepped faces, neon arrises, a glass lobby in the base, the lift as a gold spine.
import { OUT, IN, LEVEL, GLAZED, HIGH, TOP, THICK, HOUSE, LIFT, POOL, BALCONY, BACK_DOOR as GATE, SKIN as g, PY, plate, pyHalf } from './layout.mjs'
import { add, sub, mul, len } from '../lib/mesh.mjs'

export const CREAM = '#fff0dc', WHITE = '#ffffff', PINK = '#f79ac0', TEAL = '#4fd2c6', DARK = '#23252e', GOLD = '#e6bd5e'
const GLASS = '#8fe6e0', BASE = '#4a4350'
const BODY = '#f7f2ea', CHAR = '#15161f', SMOKE = '#2a7480', STEEL = '#e8eef2', INK = '#060508'
const STONE = '#e8c36a', STONE2 = '#d4a84a'

/** A number from 0 to 1 that is always the same for the same a, b, c: which rooms have their lights on. */
const chance = (a, b, c = 0) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const NEON = i => (i % 2 ? 'glowPink' : 'glowTeal')

const ring = y => {
  const p = plate(y)
  return [[p.x0, y, p.z0], [p.x1, y, p.z0], [p.x1, y, p.z1], [p.x0, y, p.z1]]
}

function tube(m, a, b, r, mat, col, seg = 5) {
  const d = sub(b, a), L = len(d)
  if (L < 1e-4) return
  const n = mul(d, 1 / L)
  const ry = Math.atan2(n[0], n[2]) * 180 / Math.PI
  const rx = -Math.asin(Math.max(-1, Math.min(1, n[1]))) * 180 / Math.PI
  m.group({ at: a, ry, rx }, () => m.cyl(mat, [0, 0, 0], r, L, col, { axis: 'z', seg, caps: 'both' }))
}

export function tower(m, solid) {
  const wall = (x0, y0, z0, x1, y1, z1, col = STONE, mat = 'satin') => {
    if (!(x1 > x0 + 0.04 && y1 > y0 + 0.04 && z1 > z0 + 0.04)) return
    solid(x0, y0, z0, x1, y1, z1)
    m.box(mat, [x0 - g, y0, z0 - g], [x1 + g, y1, z1 + g], col)
  }

  const apex = [PY.cx, PY.apexY, PY.cz]
  const floors = [0, ...GLAZED, LEVEL.pool, TOP, HOUSE]

  // Four gold faces, band by band, so each casino floor reads as a terrace of the pyramid.
  for (let i = 0; i < floors.length - 1; i++) {
    const y0 = floors[i], y1 = floors[i + 1]
    const a = ring(y0), b = ring(y1)
    const col = i % 2 ? STONE : STONE2
    for (let k = 0; k < 4; k++) {
      const p0 = a[k], p1 = a[(k + 1) % 4], p2 = b[(k + 1) % 4], p3 = b[k]
      m.face('satin', [p0, p3, p2, p1], col)
      // A glass strip in the middle of the band, warm rooms behind.
      const u0 = 0.22, u1 = 0.82
      const lerp = (p, q, t) => add(p, mul(sub(q, p), t))
      const g0 = lerp(p0, p3, u0), g1 = lerp(p1, p2, u0), g2 = lerp(p1, p2, u1), g3 = lerp(p0, p3, u1)
      const warm = chance(i, k, 8) < 0.78
      if (y0 >= LEVEL.tables && y1 <= TOP) m.face(warm ? 'exteriorGlassWarm' : 'exteriorGlassClear', [g0, g3, g2, g1], warm ? WHITE : GLASS)
    }
    const p = plate(y0)
    // Walkable terrace and a neon cornice on every step. Floors already hold feet (slab).
    if (y0 > 0) {
      m.box('marbleGold', [p.x0, y0 - 0.08, p.z0], [p.x1, y0, p.z1], GOLD, { skip: 'd' })
      const q = plate(Math.max(0, y0 - 0.02))
      m.box(NEON(i), [q.x0 - 0.06, y0 - 0.16, q.z0 - 0.06], [q.x1 + 0.06, y0 - 0.04, q.z0], WHITE)
      m.box(NEON(i), [q.x0 - 0.06, y0 - 0.16, q.z1], [q.x1 + 0.06, y0 - 0.04, q.z1 + 0.06], WHITE)
      m.box(NEON(i), [q.x0 - 0.06, y0 - 0.16, q.z0], [q.x0, y0 - 0.04, q.z1], WHITE)
      m.box(NEON(i), [q.x1, y0 - 0.16, q.z0], [q.x1 + 0.06, y0 - 0.04, q.z1], WHITE)
    }
    // Collision only on three shells so we stay under 400 things. The gold faces show every band.
    const collide = y0 === 0 || y0 === LEVEL.club || y0 === LEVEL.pent
    if (!collide) continue
    const p1 = plate(y1)
    const xL = Math.min(p.x0, p1.x0), xR = Math.max(p.x1, p1.x1)
    const zB = Math.min(p.z0, p1.z0), zF = Math.max(p.z1, p1.z1)
    const thick = 0.28
    const yTop = y0 === 0 ? LEVEL.club : y0 === LEVEL.club ? LEVEL.pent : HOUSE
    wall(xL, y0, zB, xL + thick, yTop, zF, STONE)
    const liftHere = xR > LIFT.x0 - 0.2 && zB < LIFT.z1 && zF > LIFT.z0
    if (!liftHere) wall(xR - thick, y0, zB, xR, yTop, zF, STONE)
    else {
      if (LIFT.z0 > zB) wall(xR - thick, y0, zB, xR, yTop, LIFT.z0, STONE)
      if (zF > LIFT.z1) wall(xR - thick, y0, LIFT.z1, xR, yTop, zF, STONE)
    }
    if (y0 >= GATE.y1) wall(xL, y0, zB, xR, yTop, zB + thick, STONE)
    else {
      wall(xL, y0, zB, GATE.x0, Math.min(yTop, GATE.y1), zB + thick, STONE)
      wall(GATE.x1, y0, zB, xR, Math.min(yTop, GATE.y1), zB + thick, STONE)
      if (yTop > GATE.y1) wall(xL, GATE.y1, zB, xR, yTop, zB + thick, STONE)
    }
    if (y0 >= HIGH.lobby) wall(xL, y0, zF - thick, xR, yTop, zF, STONE)
  }

  // Gold and neon tubes up the four corners, to a point under the cross.
  const bot = ring(0), top = ring(HOUSE)
  for (let k = 0; k < 4; k++) {
    tube(m, bot[k], apex, 0.16, k % 2 ? 'glowPink' : 'glowGold', WHITE)
    tube(m, add(bot[k], [k < 2 ? 0.12 : -0.12, 0, k % 3 ? 0.12 : -0.12]), apex, 0.055, k % 2 ? 'glowTeal' : 'glowPink', WHITE)
    tube(m, bot[k], bot[(k + 1) % 4], 0.14, 'glowGold', WHITE)
    tube(m, top[k], top[(k + 1) % 4], 0.08, 'glowTeal', WHITE)
  }
  for (const t of [0.22, 0.44, 0.66, 0.84]) {
    const y = t * HOUSE
    const r = ring(y)
    const mat = t > 0.5 ? 'glowTeal' : 'glowPink'
    for (let k = 0; k < 4; k++) tube(m, r[k], r[(k + 1) % 4], 0.07, mat, WHITE)
  }

  // Pyramidion: four gold faces from the house ring to the apex.
  for (let k = 0; k < 4; k++) m.face('chrome', [top[k], apex, top[(k + 1) % 4]], GOLD)
  m.ball('glowGold', apex, 0.42, WHITE, { seg: 8, rings: 6 })

  // Floors you stand on, inset to the pyramid at that height.
  const slab = (y, z1) => {
    const p = plate(y)
    solid(p.x0, y - THICK, p.z0, p.x1, y, z1, true)
    m.box('paint', [p.x0 + 0.05, y - 0.4, p.z0 + 0.05], [p.x1 - 0.05, y - 0.02, z1], WHITE, { skip: 'lrb' })
  }
  for (const y of GLAZED) slab(y, plate(y).z1)
  slab(LEVEL.pool, plate(LEVEL.pool).z1)

  /** One sheet of glass in the lobby front. From inside it is clear. */
  const pane = (x0, y0, x1, y1, warm = false) => {
    const sheet = (mat, z, way, col) => m.face(mat, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, { normals: [0, 1, 2, 3].map(() => [0, 0, way]) })
    sheet('exteriorGlassClear', 2.04, -1, GLASS)
    sheet(warm ? 'exteriorGlassWarm' : 'exteriorGlassClear', 2.06, 1, warm ? WHITE : GLASS)
  }

  const lobby = HIGH.lobby
  m.box('marble', [IN.x0, 0, IN.z0], [IN.x1, 0.03, OUT.z1], '#3a3238', { skip: 'dlrb' })
  m.box('marble', [GATE.x0, 0, OUT.z0 - 0.02], [GATE.x1, 0.03, IN.z0 + 0.05], '#3a3238', { skip: 'd' })
  solid(IN.x0, 0, IN.z1, -2, lobby, OUT.z1, true)
  solid(2, 0, IN.z1, IN.x1, lobby, OUT.z1, true)
  solid(-2, 3.2, IN.z1, 2, lobby, OUT.z1, true)
  pane(IN.x0, 0.12, -2, 3.14); pane(2, 0.12, IN.x1, 3.14); pane(IN.x0, 3.26, IN.x1, lobby - 0.12, true)
  for (const x of [-6.5, -4.25, 4.25, 6.5]) m.box('exteriorMetal', [x - 0.05, 0, 1.97], [x + 0.05, lobby, 2.13], GOLD)
  for (const x of [-2.07, 2.07]) m.box('exteriorMetal', [x - 0.07, 0, 1.96], [x + 0.07, lobby, 2.14], GOLD)
  m.box('exteriorMetal', [IN.x0, 0, 1.97], [-2, 0.12, 2.13], GOLD)
  m.box('exteriorMetal', [2, 0, 1.97], [IN.x1, 0.12, 2.13], GOLD)
  m.box('exteriorMetal', [IN.x0, 3.14, 1.95], [IN.x1, 3.26, 2.15], GOLD)
  m.box('exteriorMetal', [IN.x0, lobby - 0.12, 1.97], [IN.x1, lobby, 2.13], GOLD)

  // Marquee on the first terrace, HOUSE OF PASSION still reads from the road.
  const face = OUT.z1 + g
  const mq0 = LEVEL.tables + 0.18, mq1 = mq0 + 3.72
  m.box('satin', [-5.72, mq0, face], [5.72, mq1, face + 0.1], '#050508', { skip: 'b' })
  m.box('glowGold', [-5.90, mq1, face], [5.90, mq1 + 0.2, face + 0.18], WHITE, { skip: 'b' })
  m.box('glowGold', [-5.90, mq0 - 0.2, face], [5.90, mq0, face + 0.18], WHITE, { skip: 'b' })
  for (const x of [-5.90, 5.74]) m.box('glowGold', [x, mq0, face], [x + 0.16, mq1, face + 0.18], WHITE, { skip: 'b' })
  m.box('glowPink', [-6.00, mq1 + 0.2, face], [6.00, mq1 + 0.28, face + 0.14], WHITE, { skip: 'b' })
  m.box('glowPink', [-6.00, mq0 - 0.28, face], [6.00, mq0 - 0.2, face + 0.14], WHITE, { skip: 'b' })
  for (const x of [-6.00, 5.90]) m.box('glowPink', [x, mq0 - 0.2, face], [x + 0.10, mq1 + 0.2, face + 0.14], WHITE, { skip: 'b' })

  // Balcony doors on the first few terraces, while the plate is still wide enough.
  const [door0, door1] = BALCONY.door
  GLAZED.forEach((y, i) => {
    const p = plate(y)
    if (p.x1 < door1 + 0.4 || p.z1 < 2.4) return
    const top = y + HIGH.apartment
    solid(p.x0 + 0.2, y, IN.z1, door0, top, Math.min(p.z1, OUT.z1), true)
    solid(door1, y, IN.z1, p.x1 - 0.2, top, Math.min(p.z1, OUT.z1), true)
    m.box('paint', [Math.max(p.x0, BALCONY.x0), y - 0.25, OUT.z1], [Math.min(p.x1, BALCONY.x1), y - 0.01, Math.min(p.z1, BALCONY.z1)], WHITE, { skip: 'b', mats: { u: 'tile' }, face: { u: '#f3e2cf' } })
    m.box(NEON(i), [Math.max(p.x0, BALCONY.x0), y - 0.21, Math.min(p.z1, BALCONY.z1)], [Math.min(p.x1, BALCONY.x1), y - 0.12, Math.min(p.z1, BALCONY.z1) + 0.04], WHITE, { skip: 'b' })
  })

  // Roof pool: glass front where the pyramid still faces the street.
  const rp = plate(LEVEL.pool)
  const deckSolid = (x0, z0, x1, z1) => {
    if (x1 - x0 > 0.08 && z1 - z0 > 0.08) solid(x0, LEVEL.pool, z0, x1, LEVEL.deck, z1, true)
  }
  deckSolid(rp.x0, rp.z0, rp.x1, Math.min(POOL.z0, rp.z1))
  deckSolid(Math.min(POOL.x1, rp.x1), Math.max(POOL.z0, rp.z0), rp.x1, Math.min(POOL.z1, rp.z1))
  deckSolid(rp.x0, Math.max(POOL.z0, rp.z0), Math.max(POOL.x0, rp.x0), Math.min(POOL.z1, rp.z1))
  const gx0 = Math.max(POOL.x0, rp.x0), gx1 = Math.min(POOL.x1, rp.x1), gz = Math.min(1.97, rp.z1 - 0.05)
  if (gx1 > gx0 + 0.08 && rp.z1 > 1.2) m.box('glass', [gx0, LEVEL.pool - 0.02, gz], [gx1, LEVEL.deck + 1.1, gz + 0.14], '#7fe8e0')

  // Elevator spine: gold pylon on the right-rear, full height, so the cab always has a house.
  const side = LIFT.x0 - 0.3
  solid(side, HIGH.lobby, LIFT.z0, LIFT.x0, HOUSE, LIFT.z1)
  solid(side, TOP, OUT.z0, OUT.x1, HOUSE, IN.z0)
  solid(IN.x1, TOP, IN.z0, OUT.x1, HOUSE, LIFT.z1)
  solid(side, HOUSE + 0.3 - THICK, OUT.z0, OUT.x1, HOUSE + 0.3, LIFT.z1, true)
  m.box('satin', [side - g, LEVEL.deck, LIFT.z0], [LIFT.x0 + g, HOUSE, LIFT.z1 + g], GOLD)
  m.box('satin', [side - g, TOP, OUT.z0 - g], [OUT.x1 + g, HOUSE, IN.z0 + g], GOLD)
  m.box('satin', [IN.x1 - g, TOP, IN.z0], [OUT.x1 + g, HOUSE, LIFT.z1 + g], GOLD)
  m.box('glowGold', [side - 0.12, HOUSE, OUT.z0 - 0.06], [OUT.x1 + 0.06, HOUSE + 0.28, LIFT.z1 + 0.12], WHITE)
  m.box('glowPink', [side - 0.14, 0.4, LIFT.z1 + 0.02], [side - 0.08, HOUSE, LIFT.z1 + 0.08], WHITE)

  // Back door, gold portal, EXIT bar.
  {
    const zOut = OUT.z0 - 0.04, zIn = IN.z0
    m.box('exteriorGloss', [GATE.x0 - 0.16, 0, zOut], [GATE.x0, GATE.y1 + 0.18, zIn], CHAR)
    m.box('exteriorGloss', [GATE.x1, 0, zOut], [GATE.x1 + 0.16, GATE.y1 + 0.18, zIn], CHAR)
    m.box('exteriorGloss', [GATE.x0 - 0.16, GATE.y1, zOut], [GATE.x1 + 0.16, GATE.y1 + 0.18, zIn], CHAR)
    m.box('glowGold', [GATE.x0 - 0.06, 0.08, zOut - 0.02], [GATE.x0 + 0.03, GATE.y1, zOut + 0.03], WHITE)
    m.box('glowGold', [GATE.x1 - 0.03, 0.08, zOut - 0.02], [GATE.x1 + 0.06, GATE.y1, zOut + 0.03], WHITE)
    m.box('glowPink', [GATE.x0 - 0.1, GATE.y1 + 0.02, zOut - 0.02], [GATE.x1 + 0.1, GATE.y1 + 0.1, zOut + 0.03], WHITE)
    m.box('paint', [GATE.x0 + 0.12, GATE.y1 + 0.14, zOut - 0.05], [GATE.x1 - 0.12, GATE.y1 + 0.5, zOut + 0.02], CHAR)
    m.box('glowGold', [GATE.x0 + 0.16, GATE.y1 + 0.18, zOut - 0.06], [GATE.x1 - 0.16, GATE.y1 + 0.46, zOut - 0.02], WHITE)
  }

  // Entrance portal and canopy, under the first pyramid face.
  for (const s of [-1, 1]) {
    m.box('exteriorGloss', [s * 2.28 - 0.14, 0, 2.14], [s * 2.28 + 0.14, 3.62, 2.48], CHAR)
    m.box('glowPink', [s * 2.28 - 0.05, 0.08, 2.48], [s * 2.28 + 0.05, 3.5, 2.56], WHITE, { skip: 'b' })
    m.box('glowGold', [s * 2 - 0.03, 0.15, 2.2], [s * 2 + 0.03, 3.15, 2.44], WHITE)
    m.cyl('exteriorMetal', [s * 3.6, 0, 4.15], 0.16, 4, GOLD, { seg: 14, caps: 'none' })
    m.cyl('marble', [s * 3.6, 0, 4.15], 0.27, 0.25, WHITE, { seg: 14 })
    m.cyl('glowGold', [s * 3.6, 0.25, 4.15], 0.19, 0.06, WHITE, { seg: 14, caps: 'none' })
    solid(s * 3.6 - 0.12, 0, 4.03, s * 3.6 + 0.12, 4, 4.27)
  }
  m.box('exteriorGloss', [-2.14, 3.26, 2.14], [2.14, 3.62, 2.48], CHAR)
  m.box('glowPink', [-2.315, 3.4, 2.48], [2.315, 3.47, 2.52], WHITE, { skip: 'b' })
  m.box('exteriorGloss', [-4.1, 4, face], [4.1, 4.34, 4.55], CHAR)
  m.box('exteriorRoomGold', [-3.75, 3.97, 2.5], [3.75, 4, 4.3], WHITE, { skip: 'u' })
  m.box('glowPink', [-4.13, 4.12, 4.55], [4.13, 4.22, 4.58], WHITE, { skip: 'b' })
  m.box('exteriorMetal', [-4.1, 4.34, face], [4.1, 4.38, 4.55], GOLD, { skip: 'd' })

  // Base plinth, so the pyramid sits on gold from the street.
  const base = plate(0)
  m.box('marble', [base.x0 - 0.2, 0, base.z0 - 0.2], [base.x1 + 0.2, 0.18, base.z1 + 0.2], BASE, { skip: 'd' })
  m.box('glowGold', [base.x0 - 0.15, 0.18, base.z0 - 0.15], [base.x1 + 0.15, 0.32, base.z1 + 0.15], WHITE, { skip: 'd' })
}
