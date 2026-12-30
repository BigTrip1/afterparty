// The shell: a stepped limestone pyramid, always wider than the rooms in it, with a dark glass pyramid on its front that carries
// the signs, and a glass pyramid crown over the pool. What you bump into is separate and never drawn.
import { OUT, IN, LEVEL, GLAZED, HIGH, TOP, THICK, HOUSE, LIFT, POOL, BACK_DOOR as GATE, SKIN as g, TIERS, BACK, CROWN, faceHalf } from './layout.mjs'
import { add, sub, mul, len, cross, dot, norm } from '../lib/mesh.mjs'

export const CREAM = '#fff0dc', WHITE = '#ffffff', PINK = '#f79ac0', TEAL = '#4fd2c6', DARK = '#23252e', GOLD = '#e6bd5e'
const GLASS = '#8ecad8', STONE = '#ffc9a6', STONE2 = '#f0b48e', STONE3 = '#b98468', BRONZE = '#8a6840', NIGHT = '#0b1016'
const lerp = (p, q, t) => add(p, mul(sub(q, p), t))

/** A flat sheet that faces the way of toward. */
function sheet(m, mat, pts, col, toward) {
  let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
  if (dot(n, toward) < 0) n = mul(n, -1)
  m.face(mat, pts, col, { normals: pts.map(() => n) })
}
/** A bar from a to b. */
export function tube(m, a, b, r, mat, col, seg = 5) {
  const d = sub(b, a), L = len(d)
  if (L < 1e-4) return
  const n = mul(d, 1 / L), ry = Math.atan2(n[0], n[2]) * 180 / Math.PI, rx = -Math.asin(Math.max(-1, Math.min(1, n[1]))) * 180 / Math.PI
  m.group({ at: a, ry, rx }, () => m.cyl(mat, [0, 0, 0], r, L, col, { axis: 'z', seg, caps: 'both' }))
}

/** A rising sun in lines of light on a plain wall: four arches, gold and pink in turn, and rays between them. at(y, a): a place on the wall. */
function sun(m, at, mid, R, toward, foot = 0.55) {
  const p = (r, t) => at(foot + Math.sin(t) * r, mid + Math.cos(t) * r), N = 12
  ;[1, 0.76, 0.52, 0.28].forEach((k, j) => { for (let i = 0; i < N; i++) { const a = Math.PI * i / N, b = Math.PI * (i + 1) / N, r = R * k; sheet(m, j % 2 ? 'glowPink' : 'glowGold', [p(r - 0.12, a), p(r, a), p(r, b), p(r - 0.12, b)], WHITE, toward) } })
  for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8, d = 0.012; for (const [u, v] of [[0.31, 0.49], [0.55, 0.73], [0.79, 0.97]]) if ((i + (u > 0.5)) % 2 || u > 0.7) sheet(m, 'exteriorRoomGold', [p(R * u, a - d / u), p(R * v, a - d / v), p(R * v, a + d / v), p(R * u, a + d / u)], WHITE, toward) }
}

export function tower(m, solid) {
  const inner = 8.95, front = 2.2

  // Three leaning tiers. Each ends in a gap of warm light under a stone cap that stands proud of it.
  TIERS.forEach((t, i) => {
    const high = t.y1 - t.y0, body = 1 - 0.42 / high, yb = t.y1 - 0.42
    const xa = u => t.x0 + (t.x1 - t.x0) * u, fa = u => t.f0 + (t.f1 - t.f0) * u
    const xb = xa(body), fb = fa(body)
    for (const s of [-1, 1]) {
      const at = (u, z, out = 0) => [s * (xa(u) + out), t.y0 + high * u, z]
      sheet(m, 'stucco', [at(0, BACK), at(0, t.f0), at(body, fb), at(body, BACK)], STONE, [s, 0, 0])
      sheet(m, 'stucco', [[s * inner, t.y0, t.f0], at(0, t.f0), at(body, fb), [s * inner, yb, fb]], STONE, [0, 0, 1])
      sheet(m, 'stucco', [[s * inner, t.y0, front], [s * inner, t.y0, t.f0], [s * inner, yb, fb], [s * inner, yb, front]], STONE2, [-s, 0, 0])
      // Courses of stone, and tall slots with the rooms' light in them.
      for (let k = 1; k < 5; k++) {
        const u = body * k / 5, v = u + 0.045 / high
        sheet(m, 'paint', [at(u, BACK, 0.008), at(u, fa(u), 0.008), at(v, fa(v), 0.008), at(v, BACK, 0.008)], STONE3, [s, 0, 0])
        sheet(m, 'paint', [[s * inner, t.y0 + high * u, fa(u) + 0.008], [s * xa(u), t.y0 + high * u, fa(u) + 0.008], [s * xa(v), t.y0 + high * v, fa(v) + 0.008], [s * inner, t.y0 + high * v, fa(v) + 0.008]], STONE3, [0, 0, 1])
      }
      if (i === 0) sun(m, (y, a) => at(y / high, a, 0.03), -4.2, 5.7, [s, 0, 0])
      else for (let k = 0; k < 6; k++) {
        const z = -10.2 + k * 2.1, lo = 0.16, hi = body - 0.1
        sheet(m, 'exteriorRoomGold', [at(lo, z, 0.02), at(lo, z + 0.42, 0.02), at(hi, z + 0.42, 0.02), at(hi, z, 0.02)], WHITE, [s, 0, 0])
      }
      const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)]
      const [l0, l1] = X(inner, xb - 0.1), [c0, c1] = X(inner, t.x1 + 0.12)
      m.box('glowWarm', [l0, yb, BACK + 0.1], [l1, yb + 0.16, fb - 0.1], WHITE, { skip: 'ud' })
      m.box('stucco', [c0, yb + 0.16, BACK], [c1, t.y1, t.f1 + 0.12], STONE2)
    }
    // The cap runs on across the front between the wings.
    const lip = i === 0 ? t.f1 : 2.62
    m.box('glowWarm', [-inner, yb + 0.02, front], [inner, yb + 0.16, lip - 0.12], WHITE, { skip: 'udblr' })
    m.box('stucco', [-inner, yb + 0.16, front - 0.1], [inner, t.y1, lip], STONE2, { skip: 'blr' })
    // The back, upright.
    const back = (x0, y0, x1, y1) => sheet(m, 'stucco', [[-x0, y0, BACK], [x0, y0, BACK], [x1, y1, BACK], [-x1, y1, BACK]], STONE, [0, 0, -1])
    if (i) back(t.x0, t.y0, t.x1, t.y1)
    else {
      const w = xa(GATE.y1 / high)
      sheet(m, 'stucco', [[-t.x0, 0, BACK], [GATE.x0, 0, BACK], [GATE.x0, GATE.y1, BACK], [-w, GATE.y1, BACK]], STONE, [0, 0, -1])
      sheet(m, 'stucco', [[GATE.x1, 0, BACK], [t.x0, 0, BACK], [w, GATE.y1, BACK], [GATE.x1, GATE.y1, BACK]], STONE, [0, 0, -1])
      back(w, GATE.y1, t.x1, t.y1)
    }
    if (i === 0) sun(m, (y, a) => [a, y, BACK - 0.03], 3.7, 5.7, [0, 0, -1])
    else for (let k = 0; k < 7; k++) {
      const x = -7.6 + k * 2.4
      m.box('exteriorRoomGold', [x, t.y0 + high * 0.18, BACK - 0.015], [x + 0.5, t.y0 + high * 0.8, BACK], WHITE, { skip: 'f' })
    }
  })
  for (const s of [-1, 1]) m.box('marble', [s > 0 ? inner : -11.94, 0, BACK], [s > 0 ? 11.94 : -inner, 0.3, 4.42], STONE3, { skip: 'd' })

  // The glass front from the tables up to the pool: warm from the street, clear from inside, bronze fins and floor edges.
  const pane = (x0, y0, x1, y1, warm) => {
    const face = (mat, z, way, col) => m.face(mat, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, { normals: [0, 1, 2, 3].map(() => [0, 0, way]) })
    face('exteriorGlassClear', 2.04, -1, GLASS)
    face(warm ? 'exteriorGlassWarm' : 'exteriorGlassClear', 2.06, 1, warm ? WHITE : GLASS)
  }
  pane(-inner, LEVEL.tables, inner, LEVEL.pool, true)
  for (const x of [-8.82, -7.35, -5.88, -4.41, -2.94, -1.47, 0, 1.47, 2.94, 4.41, 5.88, 7.35, 8.82]) m.box('exteriorMetal', [x - 0.04, LEVEL.tables, 2.06], [x + 0.04, LEVEL.pool, 2.36], BRONZE, { skip: 'bud' })
  for (const y of GLAZED) m.box('exteriorMetal', [-inner, y - 0.36, 2.06], [inner, y + 0.02, 2.3], BRONZE, { skip: 'blr' })
  for (const s of [-1, 1]) m.box('exteriorMetal', [s > 0 ? 8.7 : -inner, 0, 1.95], [s > 0 ? inner : -8.7, LEVEL.tables, 2.3], BRONZE)
  for (const [x0, x1] of [[-inner, POOL.x0], [POOL.x1, inner]]) m.box('stucco', [x0, LEVEL.pool, 2], [x1, LEVEL.deck, 2.3], STONE)

  // The dark pyramid on the front. From the street its edges run in one line from the ground to the tip of the crown.
  const low = LEVEL.vip + 0.35, top = 22.5, zp = 2.92, w0 = faceHalf(low) - 0.12, w1 = faceHalf(top) - 0.12
  sheet(m, 'exteriorGlassDark', [[-w0, low, zp], [w0, low, zp], [w1, top, zp], [-w1, top, zp]], NIGHT, [0, 0, 1])
  for (const s of [-1, 1]) sheet(m, 'exteriorGlassDark', [[s * w0, low, zp], [s * w0, low, 2.3], [s * w1, top, 2.3], [s * w1, top, zp]], NIGHT, [s, 0, 0])
  // The backs of the signs that hang in front of windows, as boards with gold lines, so that nobody inside reads them backwards.
  for (const [y0, y1, half] of [[low, LEVEL.club - 0.36, 4.95], [LEVEL.spa, 16.35, 3.95], [LEVEL.pent, LEVEL.pool - 0.3, 3.95]]) {
    sheet(m, 'exteriorGloss', [[-half, y0, zp - 0.02], [half, y0, zp - 0.02], [half, y1, zp - 0.02], [-half, y1, zp - 0.02]], NIGHT, [0, 0, -1])
    for (let k = 0; k <= 8; k++) { const x = -half + 0.05 + k * (half - 0.05) / 4; sheet(m, 'glowGold', [[x - 0.018, y0, zp - 0.03], [x + 0.018, y0, zp - 0.03], [x + 0.018, y1, zp - 0.03], [x - 0.018, y1, zp - 0.03]], WHITE, [0, 0, -1]) }
  }
  m.box('exteriorGloss', [-w0 - 0.05, low - 0.12, 2.3], [w0 + 0.05, low, zp + 0.12], GOLD)
  const apex = [0, CROWN.apexY, (CROWN.z0 + CROWN.z1) / 2]
  for (const s of [-1, 1]) {
    const run = [[0.05, 4.5], [low, 3.85], [low + 0.02, 3.1], [top, 3.02]].map(([y, z]) => [s * faceHalf(y), y, z]).concat([[s * 0.35, 30.4, apex[2] + 1]])
    for (let k = 0; k + 1 < run.length; k++) {
      tube(m, run[k], run[k + 1], 0.13, 'exteriorGloss', GOLD, 6)
      const off = [-s * 0.17, 0, 0.05]
      tube(m, add(run[k], off), add(run[k + 1], off), 0.04, 'glowGold', WHITE, 5)
    }
  }

  // The crown: bronze ribs from the deck, glass from above people's heads, a gold tip.
  const h = CROWN.apexY - CROWN.y0
  const foot = [[-CROWN.hx, CROWN.y0, CROWN.z1], [CROWN.hx, CROWN.y0, CROWN.z1], [CROWN.hx, CROWN.y0, CROWN.z0], [-CROWN.hx, CROWN.y0, CROWN.z0]]
  const level = y => foot.map(p => lerp(p, apex, (y - CROWN.y0) / h))
  const cg = level(CROWN.glass), cap = level(30.2)
  foot.forEach((p, k) => {
    const n = (k + 1) % 4, toward = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][k]
    sheet(m, 'exteriorGlassClear', [cg[k], cg[n], cap[n], cap[k]], GLASS, toward)
    tube(m, p, cap[k], 0.1, 'exteriorMetal', BRONZE, 6)
    for (const u of [0.25, 0.5, 0.75]) tube(m, lerp(cg[k], cg[n], u), lerp(cap[k], cap[n], u), 0.035, 'exteriorMetal', BRONZE, 4)
    const eaves = level(CROWN.glass), mid = level(27.6)
    tube(m, eaves[k], eaves[n], 0.055, 'glowGold', WHITE, 5)
    tube(m, mid[k], mid[n], 0.05, 'exteriorMetal', BRONZE, 5)
    const wide = q => [q[0] * 1.08, q[1], apex[2] + (q[2] - apex[2]) * 1.08]
    sheet(m, 'exteriorGloss', [wide(cap[k]), wide(cap[n]), apex], GOLD, toward)
    tube(m, wide(cap[k]), wide(cap[n]), 0.05, 'glowGold', WHITE, 5)
  })
  // A low glass rail round the deck.
  for (const s of [-1, 1]) m.box('glass', [s * 8.9 - 0.03, LEVEL.deck, -11.5], [s * 8.9 + 0.03, LEVEL.deck + 1, 2.1], '#bfe9ee')
  m.box('glass', [-8.9, LEVEL.pool, 2.02], [8.9, LEVEL.deck + 1, 2.08], '#bfe9ee')

  // What holds people in and up: one wall each way from the ground to the rail, and a floor under every room.
  const rail = LEVEL.deck + 1.1, lobby = HIGH.lobby
  for (const s of [-1, 1]) {
    const S = (a, y0, b, y1, z1) => solid(Math.min(s * a, s * b), y0, BACK, Math.max(s * a, s * b), y1, z1)
    S(8.7, 0, 9.1, rail, front)
    S(9.1, 0, 11.45, LEVEL.vip, 3.9)
    S(9.1, LEVEL.vip, 10.2, LEVEL.spa, 3)
  }
  solid(-8.7, 0, BACK, GATE.x0, GATE.y1, IN.z0)
  solid(GATE.x1, 0, BACK, 8.7, GATE.y1, IN.z0)
  solid(-8.7, GATE.y1, BACK, 8.7, rail, IN.z0)
  solid(IN.x0, 0, IN.z1, -2, lobby, front, true)
  solid(2, 0, IN.z1, IN.x1, lobby, front, true)
  solid(-2, 3.2, IN.z1, 2, lobby, front, true)
  solid(IN.x0, lobby, IN.z1, IN.x1, rail, front, true)
  for (const y of [...GLAZED, LEVEL.pool]) {
    solid(IN.x0, y - THICK, IN.z0, IN.x1, y, IN.z1, true)
    m.box('paint', [IN.x0, y - 0.4, IN.z0], [IN.x1, y - 0.02, 2], WHITE, { skip: 'lrbdu' })
    // Every room has a ceiling of its own; this one, just over it, is there to keep the sun out.
    m.box('paint', [IN.x0, y - 0.045, IN.z0], [IN.x1, y - 0.02, 2], NIGHT, { skip: 'lrbf' })
  }
  solid(IN.x0, LEVEL.pool, IN.z0, IN.x1, LEVEL.deck, POOL.z0, true)
  solid(POOL.x1, LEVEL.pool, POOL.z0, IN.x1, LEVEL.deck, IN.z1, true)
  solid(IN.x0, LEVEL.pool, POOL.z0, POOL.x0, LEVEL.deck, IN.z1, true)

  // The lobby: its floor, its glass and the way in at the back.
  m.box('marble', [IN.x0, 0, IN.z0], [IN.x1, 0.03, OUT.z1], '#3a3238', { skip: 'dlrb' })
  m.box('marble', [GATE.x0, 0, BACK - 0.02], [GATE.x1, 0.03, IN.z0 + 0.05], '#3a3238', { skip: 'd' })
  pane(IN.x0, 0.12, -2, 3.14)
  pane(2, 0.12, IN.x1, 3.14)
  pane(IN.x0, 3.26, IN.x1, lobby - 0.12, true)
  for (const x of [-6.5, -4.25, 4.25, 6.5]) m.box('exteriorMetal', [x - 0.05, 0, 1.97], [x + 0.05, lobby, 2.13], BRONZE)
  for (const x of [-2.07, 2.07]) m.box('exteriorGloss', [x - 0.08, 0, 1.96], [x + 0.08, lobby, 2.16], GOLD)
  m.box('exteriorGloss', [IN.x0, 0, 1.97], [-2, 0.12, 2.13], GOLD)
  m.box('exteriorGloss', [2, 0, 1.97], [IN.x1, 0.12, 2.13], GOLD)
  m.box('exteriorGloss', [IN.x0, 3.14, 1.95], [IN.x1, 3.26, 2.15], GOLD)
  for (const [x0, x1] of [[GATE.x0 - 0.16, GATE.x0], [GATE.x1, GATE.x1 + 0.16]]) m.box('stucco', [x0, 0, BACK - 0.04], [x1, GATE.y1 + 0.18, IN.z0], STONE2)
  m.box('exteriorGloss', [GATE.x0 - 0.16, GATE.y1, BACK - 0.04], [GATE.x1 + 0.16, GATE.y1 + 0.18, IN.z0], GOLD)
  m.box('glowGold', [GATE.x0 + 0.16, GATE.y1 + 0.22, BACK - 0.05], [GATE.x1 - 0.16, GATE.y1 + 0.3, BACK], WHITE)

  // The lift's shaft and its house on the roof.
  const side = LIFT.x0 - 0.3
  solid(side, lobby, LIFT.z0, LIFT.x0, HOUSE, LIFT.z1)
  solid(side, TOP, OUT.z0, OUT.x1, HOUSE, IN.z0)
  solid(IN.x1, TOP, IN.z0, OUT.x1, HOUSE, LIFT.z1)
  solid(side, HOUSE + 0.3 - THICK, OUT.z0, OUT.x1, HOUSE + 0.3, LIFT.z1, true)
  m.box('stucco', [side - g, LEVEL.deck, OUT.z0], [LIFT.x0, HOUSE, LIFT.z1 + g], STONE2)
  m.box('stucco', [side - g, LEVEL.deck, OUT.z0 - g], [OUT.x1, HOUSE, IN.z0], STONE)
  m.box('stucco', [IN.x1, LEVEL.deck, IN.z0], [OUT.x1, HOUSE, LIFT.z1 + g], STONE2)
  m.box('exteriorGloss', [side - 0.1, HOUSE, OUT.z0 - 0.06], [OUT.x1 + 0.06, HOUSE + 0.12, LIFT.z1 + 0.1], GOLD)

  // The way in: stone piers, a gold beam, and a canopy with a lit underside on two gold columns. The doors are in plot.js.
  for (const s of [-1, 1]) {
    m.box('stucco', [s * 2.28 - 0.16, 0, 2.14], [s * 2.28 + 0.16, 3.72, 2.52], STONE2)
    m.box('glowGold', [s * 2.28 - 0.05, 0.08, 2.5], [s * 2.28 + 0.05, 3.58, 2.55], WHITE, { skip: 'b' })
    m.cyl('exteriorGloss', [s * 3.6, 0, 4.15], 0.16, 4, GOLD, { seg: 12, caps: 'none' })
    m.cyl('stucco', [s * 3.6, 0, 4.15], 0.28, 0.28, STONE, { seg: 12 })
    solid(s * 3.6 - 0.12, 0, 4.03, s * 3.6 + 0.12, 4, 4.27)
  }
  m.box('exteriorGloss', [-2.14, 3.26, 2.14], [2.14, 3.72, 2.52], GOLD)
  m.box('stucco', [-4.2, 4, 2.23], [4.2, 4.38, 4.55], STONE2)
  m.box('exteriorRoomGold', [-3.95, 3.97, 2.5], [3.95, 4, 4.4], WHITE, { skip: 'u' })
  m.box('glowGold', [-4.24, 4.16, 4.55], [4.24, 4.24, 4.59], WHITE, { skip: 'b' })
}
