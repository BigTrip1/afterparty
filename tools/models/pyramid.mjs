// Neon Egyptian pyramid crown for the roof: glass faces, gold/pink/teal tubes,
// truncated top, gold pyramidion with a pink Eye of Horus on every side.
import { add, sub, mul, len } from '../lib/mesh.mjs'

const WHITE = '#ffffff', GOLD = '#e6bd5e'

function tube(m, a, b, r, mat, col, seg = 5) {
  const d = sub(b, a), L = len(d)
  if (L < 1e-4) return
  const n = mul(d, 1 / L)
  const ry = Math.atan2(n[0], n[2]) * 180 / Math.PI
  const rx = -Math.asin(Math.max(-1, Math.min(1, n[1]))) * 180 / Math.PI
  m.group({ at: a, ry, rx }, () => m.cyl(mat, [0, 0, 0], r, L, col, { axis: 'z', seg, caps: 'both' }))
}

const ring = (y, hx, hz) => [[-hx, y, -hz], [hx, y, -hz], [hx, y, hz], [-hx, y, hz]]

/** Built in plot space like roof.glb: origin at the plot middle, base on the deck.
 *  Base sits on the outer roof and front pylons (OUT ±9 × -11.8..3.5): a hollow glass tent over the pool. */
export function pyramid(m) {
  const HX = 9, HZ = 7.5, BODY = 26, TY = 0.24
  const DECK = 25.2, Z = -4.1
  m.group({ at: [0, DECK, Z] }, () => pyramidBody(m, HX, HZ, BODY, TY))
}

function pyramidBody(m, HX, HZ, BODY, TY) {
  const TX = HX * 0.13, TZ = HZ * 0.13
  const CAP_Y = TY + BODY + 0.18, CAP_HX = 2.55, CAP_HZ = 2.15, CAP_H = 4.4
  const bot = ring(TY, HX, HZ), top = ring(TY + BODY, TX, TZ)
  const sill = 0.15

  m.box('chrome', [-HX - sill, 0, -HZ - sill], [HX + sill, 0.16, -HZ + 0.22], GOLD)
  m.box('chrome', [-HX - sill, 0, HZ - 0.22], [HX + sill, 0.16, HZ + sill], GOLD)
  m.box('chrome', [-HX - sill, 0, -HZ], [-HX + 0.22, 0.16, HZ], GOLD)
  m.box('chrome', [HX - 0.22, 0, -HZ], [HX + sill, 0.16, HZ], GOLD)
  m.box('glowGold', [-HX - 0.1, 0.16, -HZ - 0.1], [HX + 0.1, TY, -HZ + 0.14], WHITE)
  m.box('glowGold', [-HX - 0.1, 0.16, HZ - 0.14], [HX + 0.1, TY, HZ + 0.1], WHITE)
  m.box('glowGold', [-HX - 0.1, 0.16, -HZ], [-HX + 0.14, TY, HZ], WHITE)
  m.box('glowGold', [HX - 0.14, 0.16, -HZ], [HX + 0.1, TY, HZ], WHITE)
  for (const c of bot) {
    m.cyl('chrome', [c[0], 0.04, c[2]], 0.2, 0.5, GOLD, { seg: 6 })
    m.ball('glowPink', [c[0], 0.72, c[2]], 0.26, WHITE, { seg: 7, rings: 4 })
  }

  for (let i = 0; i < 4; i++) {
    const a = bot[i], b = bot[(i + 1) % 4], c = top[(i + 1) % 4], d = top[i]
    m.face('pyramidGlass', [a, b, c, d], i % 2 ? '#5a1840' : '#3a2048')
    m.face('glowPink', [
      add(a, mul(sub(d, a), 0.035)), add(b, mul(sub(c, b), 0.035)),
      add(b, mul(sub(c, b), 0.085)), add(a, mul(sub(d, a), 0.085)),
    ], WHITE)
  }
  m.box('glowTeal', [-TX - 0.08, TY + BODY, -TZ - 0.08], [TX + 0.08, TY + BODY + 0.1, TZ + 0.08], WHITE)
  m.box('chrome', [-TX - 0.03, TY + BODY + 0.1, -TZ - 0.03], [TX + 0.03, CAP_Y, TZ + 0.03], GOLD)

  for (let i = 0; i < 4; i++) {
    tube(m, bot[i], bot[(i + 1) % 4], 0.18, 'glowGold', WHITE)
    tube(m, bot[i], top[i], 0.14, i % 2 ? 'glowPink' : 'glowGold', WHITE)
    tube(m, add(bot[i], mul(sub(top[i], bot[i]), 0.02)), add(top[i], mul(sub(bot[i], top[i]), 0.02)), 0.055, 'glowPink', WHITE)
    tube(m, top[i], top[(i + 1) % 4], 0.09, 'glowTeal', WHITE)
  }
  for (const t of [0.28, 0.52, 0.74]) {
    const y = TY + t * BODY, sx = HX + (TX - HX) * t, sz = HZ + (TZ - HZ) * t
    const r = ring(y, sx, sz)
    const mat = t === 0.52 ? 'glowTeal' : 'glowPink'
    for (let i = 0; i < 4; i++) tube(m, r[i], r[(i + 1) % 4], t === 0.52 ? 0.09 : 0.07, mat, WHITE)
  }

  const capBot = ring(CAP_Y, CAP_HX, CAP_HZ), capApex = [0, CAP_Y + CAP_H, 0]
  for (let i = 0; i < 4; i++) {
    m.face('chrome', [capBot[i], capBot[(i + 1) % 4], capApex], GOLD)
    tube(m, capBot[i], capBot[(i + 1) % 4], 0.1, 'glowGold', WHITE)
    tube(m, capBot[i], capApex, 0.08, 'glowPink', WHITE)
  }
  m.ball('glowPink', capApex, 0.4, WHITE, { seg: 8, rings: 6 })
  m.cyl('glowPink', [0, CAP_Y + CAP_H - 0.02, 0], 0.1, 4.2, WHITE, { r2: 0.018, seg: 6, caps: 'top' })
  m.cyl('glowGold', [0, CAP_Y + CAP_H - 0.02, 0], 0.03, 2.1, WHITE, { r2: 0.01, seg: 5, caps: 'none' })

  const tEye = 0.42
  const yEye = TY + tEye * BODY
  const zEye = HZ + (TZ - HZ) * tEye
  const bodySlope = Math.atan2(HZ - TZ, BODY) * 180 / Math.PI
  m.group({ at: [0, yEye, zEye + 0.12], rx: -bodySlope }, () => {
    const w = 4.4, h = 2.8
    m.face('horus', [[-w, -h, 0], [w, -h, 0], [w, h, 0], [-w, h, 0]], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
    const frame = [[-w - 0.1, -h - 0.1, 0.04], [w + 0.1, -h - 0.1, 0.04], [w + 0.1, h + 0.1, 0.04], [-w - 0.1, h + 0.1, 0.04]]
    for (let i = 0; i < 4; i++) tube(m, frame[i], frame[(i + 1) % 4], 0.055, 'glowPink', WHITE, 4)
  })

  const slopeX = Math.atan2(CAP_HX, CAP_H) * 180 / Math.PI
  const slopeZ = Math.atan2(CAP_HZ, CAP_H) * 180 / Math.PI
  const eyeY = CAP_Y + CAP_H * 0.38
  const faces = [
    { at: [0, eyeY, CAP_HZ * 0.62], rx: -slopeZ, ry: 0 },
    { at: [0, eyeY, -CAP_HZ * 0.62], rx: -slopeZ, ry: 180 },
    { at: [CAP_HX * 0.62, eyeY, 0], rx: -slopeX, ry: 90 },
    { at: [-CAP_HX * 0.62, eyeY, 0], rx: -slopeX, ry: -90 },
  ]
  const ew = 2.05, eh = 1.32
  for (const f of faces) {
    m.group({ at: f.at, ry: f.ry, rx: f.rx }, () => {
      m.face('horus', [[-ew, -eh, 0.04], [ew, -eh, 0.04], [ew, eh, 0.04], [-ew, eh, 0.04]], WHITE, {
        uvs: [[0, 1], [1, 1], [1, 0], [0, 0]],
      })
      const frame = [[-ew - 0.05, -eh - 0.05, 0.05], [ew + 0.05, -eh - 0.05, 0.05], [ew + 0.05, eh + 0.05, 0.05], [-ew - 0.05, eh + 0.05, 0.05]]
      for (let i = 0; i < 4; i++) tube(m, frame[i], frame[(i + 1) % 4], 0.028, 'glowPink', WHITE, 4)
    })
  }
}
