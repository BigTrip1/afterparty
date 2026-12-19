// People who stand on the plot: door bodyguards, and guests in swimwear round the roof pool.
// Each is made about its own feet, facing +z. They are adult figures, clothed for a pool or for the door, and not sexual.
import { add, mul, sub, cross, norm, len } from '../lib/mesh.mjs'

const oval = (y, rx, rz, cx = 0, cz = 0, n = 8) => Array.from({ length: n }, (_, i) => {
  const a = i * 2 * Math.PI / n
  return [cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz]
})

/** A limb from a to b, r0 at a and r1 at b. */
function bone(m, mat, a, b, r0, r1, col) {
  const d = sub(b, a), L = len(d) || 1, dir = mul(d, 1 / L)
  const side = Math.abs(dir[1]) < 0.92 ? norm(cross(dir, [0, 1, 0])) : norm(cross(dir, [1, 0, 0]))
  const up = norm(cross(side, dir))
  const ring = (p, r) => oval(0, r, r, 0, 0, 8).map(([x, , z]) => add(p, add(mul(side, x), mul(up, z))))
  m.loft(mat, [ring(a, r0), ring(b, r1)], col)
}

/** Private-security bodyguard: black suit, earpiece, shades, two-hand SMG aimed +z. */
export function guard(m) {
  const skin = '#c4a07a', suit = '#12131c', shirt = '#f3f1ec', shoe = '#0a0a0e', gold = '#c9a24a', hair = '#1a1614'
  const ovalN = (y, rx, rz, cx = 0, cz = 0, n = 10) => oval(y, rx, rz, cx, cz, n)

  for (const s of [-1, 1]) {
    bone(m, 'satin', [s * 0.1, 0.94, 0.02], [s * 0.11, 0.5, 0.03], 0.08, 0.058, suit)
    bone(m, 'satin', [s * 0.11, 0.5, 0.03], [s * 0.1, 0.08, 0.04], 0.055, 0.046, suit)
    m.box('gloss', [s * 0.1 - 0.055, 0, -0.09], [s * 0.1 + 0.055, 0.085, 0.17], shoe)
    m.box('chrome', [s * 0.1 - 0.05, 0.078, 0.1], [s * 0.1 + 0.05, 0.09, 0.165], '#3a3a42')
  }

  m.loft('gloss', [
    ovalN(0.92, 0.19, 0.13),
    ovalN(1.12, 0.21, 0.14),
    ovalN(1.34, 0.22, 0.135),
    ovalN(1.48, 0.2, 0.12),
    ovalN(1.56, 0.09, 0.08),
  ], suit)
  m.box('satin', [-0.045, 1.14, 0.11], [0.045, 1.5, 0.155], shirt)
  m.box('paint', [-0.016, 1.16, 0.148], [0.016, 1.46, 0.16], '#111114')
  m.cyl('chrome', [0, 1.48, 0.02], 0.075, 0.012, gold, { seg: 12, caps: 'none' })
  m.ball('chrome', [0.11, 1.42, 0.13], 0.012, gold, { seg: 6, rings: 4 })

  m.cyl('satin', [0, 1.54, 0.01], 0.048, 0.09, skin, { seg: 10 })
  m.ball('satin', [0, 1.7, 0.02], [0.098, 0.122, 0.105], skin, { seg: 12, rings: 8 })
  m.ball('satin', [0.09, 1.7, 0.0], 0.032, skin, { seg: 8, rings: 5 })
  m.ball('satin', [-0.09, 1.7, 0.0], 0.032, skin, { seg: 8, rings: 5 })
  m.box('paint', [-0.09, 1.708, 0.1], [0.09, 1.748, 0.145], '#111114')
  m.box('chrome', [-0.094, 1.722, 0.108], [0.094, 1.736, 0.138], '#5a5e66')
  m.box('paint', [-0.012, 1.668, 0.118], [0.012, 1.68, 0.128], '#6a4034')
  m.ball('satin', [0, 1.78, -0.01], [0.1, 0.07, 0.1], hair, { seg: 10, rings: 6, from: -28 })
  m.ball('satin', [0, 1.72, -0.04], [0.1, 0.08, 0.08], hair, { seg: 8, rings: 5, from: -40 })

  m.group({ at: [0.1, 1.7, 0.02] }, () => {
    m.box('chrome', [-0.01, 0.02, 0.04], [0.02, 0.05, 0.07], '#c0c6ce')
    m.cyl('chrome', [0.01, 0.03, 0.02], 0.006, 0.05, gold, { axis: 'z', seg: 5 })
  })
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2
    m.cyl('chrome', [0.1 + Math.cos(a) * 0.012, 1.52 - i * 0.035, 0.04 + Math.sin(a) * 0.01], 0.004, 0.04, '#8a8e96', { seg: 5, caps: 'none' })
  }

  bone(m, 'satin', [0.2, 1.4, 0.02], [0.26, 1.22, 0.16], 0.05, 0.042, suit)
  bone(m, 'satin', [0.26, 1.22, 0.16], [0.14, 1.18, 0.34], 0.04, 0.034, suit)
  bone(m, 'satin', [-0.2, 1.4, 0.02], [-0.08, 1.24, 0.16], 0.05, 0.042, suit)
  bone(m, 'satin', [-0.08, 1.24, 0.16], [0.04, 1.16, 0.32], 0.04, 0.034, suit)
  m.ball('satin', [0.13, 1.17, 0.36], 0.034, skin, { seg: 7, rings: 5 })
  m.ball('satin', [0.03, 1.15, 0.34], 0.032, skin, { seg: 7, rings: 5 })

  m.group({ at: [0.08, 1.19, 0.38] }, () => {
    m.box('paint', [-0.038, -0.05, -0.12], [0.038, 0.07, 0.26], '#2a2e38')
    m.box('paint', [-0.03, -0.03, -0.34], [0.03, 0.055, -0.12], '#16181e')
    m.box('chrome', [-0.02, 0.0, -0.34], [0.02, 0.04, -0.28], '#9aa2aa')
    m.box('chrome', [-0.03, -0.2, 0.0], [0.03, -0.04, 0.13], '#6a727c')
    m.box('paint', [-0.024, -0.17, -0.1], [0.024, -0.02, 0.03], '#14161c')
    m.cyl('chrome', [0, 0.02, 0.26], 0.02, 0.44, '#d0d6de', { axis: 'z', seg: 8, caps: 'top' })
    m.cyl('chrome', [0, 0.02, 0.7], 0.028, 0.07, '#a8b0b8', { axis: 'z', seg: 8 })
    m.box('chrome', [-0.016, 0.07, -0.04], [0.016, 0.092, 0.24], '#d8dee6')
    m.box('paint', [-0.022, 0.09, 0.0], [0.022, 0.15, 0.16], '#1a1c22')
    m.cyl('chrome', [0, 0.12, 0.16], 0.013, 0.09, '#b0b8c0', { axis: 'z', seg: 6 })
    m.box('chrome', [-0.012, -0.08, 0.04], [0.012, -0.02, 0.07], gold)
    m.box('glowGold', [-0.01, 0.01, 0.74], [0.01, 0.04, 0.8], '#ffc24a')
    m.box('glowRed', [-0.007, 0.036, 0.76], [0.007, 0.05, 0.82], '#ff2020')
  })
}

/**
 * One adult figure. o.kind is 'guest' (two-piece swimwear). Guards are the standalone export.
 * o.pose is 'stand', 'sit' (on a lounger, head towards +z), or 'wade'.
 */
function figure(m, o) {
  const skin = o.skin, hair = o.hair, hipY = o.pose === 'sit' ? 0.46 : 0.92
  const hipZ = o.pose === 'sit' ? 0.12 : 0
  const chestY = o.pose === 'sit' ? 0.92 : 1.32
  const neckY = o.pose === 'sit' ? 1.18 : 1.5
  const headY = o.pose === 'sit' ? 1.32 : 1.64
  const lean = o.pose === 'sit' ? 0.22 : 0

  const hips = [0, hipY, hipZ]
  const neck = [0, neckY, hipZ + lean]
  const head = [0, headY, hipZ + lean + 0.02]

  if (o.pose === 'sit') {
    bone(m, 'satin', [0.09, hipY, hipZ], [0.11, 0.4, -0.38], 0.07, 0.055, skin)
    bone(m, 'satin', [-0.09, hipY, hipZ], [-0.11, 0.4, -0.38], 0.07, 0.055, skin)
    bone(m, 'satin', [0.11, 0.4, -0.38], [0.1, 0.08, -0.72], 0.05, 0.045, skin)
    bone(m, 'satin', [-0.11, 0.4, -0.38], [-0.1, 0.08, -0.72], 0.05, 0.045, skin)
    m.box('gloss', [0.07, 0, -0.82], [0.16, 0.07, -0.58], '#1a1a1e')
    m.box('gloss', [-0.16, 0, -0.82], [-0.07, 0.07, -0.58], '#1a1a1e')
  } else {
    const footZ = o.kind === 'guard' ? 0.04 : 0.02
    for (const s of [-1, 1]) {
      bone(m, 'satin', [s * 0.09, hipY, hipZ], [s * 0.1, 0.48, footZ], 0.075, 0.055, skin)
      bone(m, 'satin', [s * 0.1, 0.48, footZ], [s * 0.09, 0.07, footZ + 0.02], 0.05, 0.042, skin)
      if (o.kind === 'guard') m.box('gloss', [s * 0.09 - 0.05, 0, -0.08], [s * 0.09 + 0.05, 0.08, 0.16], '#0c0c10')
      else m.box('gloss', [s * 0.09 - 0.045, 0, -0.06], [s * 0.09 + 0.045, 0.05, 0.14], o.slides ?? '#f4e6c8')
    }
  }

  m.loft('satin', [oval(hipY, 0.16, 0.11, 0, hipZ), oval(hipY + 0.16, 0.15, 0.1, 0, hipZ + lean * 0.3), oval(chestY, 0.17, 0.1, 0, hipZ + lean * 0.7), oval(neckY, 0.07, 0.06, 0, hipZ + lean)], skin)
  m.cyl('satin', neck, 0.045, 0.07, skin, { seg: 8 })
  m.ball('satin', head, [0.095, 0.118, 0.1], skin, { seg: 10, rings: 7 })

  if (o.pose === 'sit') {
    bone(m, 'satin', [0.17, chestY - 0.04, hipZ + lean * 0.6], [0.28, 0.72, 0.28], 0.045, 0.038, skin)
    bone(m, 'satin', [0.28, 0.72, 0.28], [0.22, 0.52, 0.02], 0.036, 0.03, skin)
    bone(m, 'satin', [-0.17, chestY - 0.04, hipZ + lean * 0.6], [-0.32, 0.78, 0.18], 0.045, 0.038, skin)
    bone(m, 'satin', [-0.32, 0.78, 0.18], [-0.2, 0.58, -0.05], 0.036, 0.03, skin)
    m.ball('satin', [0.22, 0.5, 0.0], 0.032, skin, { seg: 6, rings: 4 })
    m.ball('satin', [-0.2, 0.56, -0.05], 0.032, skin, { seg: 6, rings: 4 })
  } else if (o.pose === 'wade') {
    bone(m, 'satin', [0.18, 1.34, 0.02], [0.42, 1.55, 0.08], 0.045, 0.038, skin)
    bone(m, 'satin', [0.42, 1.55, 0.08], [0.52, 1.72, 0.12], 0.036, 0.03, skin)
    bone(m, 'satin', [-0.18, 1.34, 0.02], [-0.22, 1.05, 0.06], 0.045, 0.038, skin)
    bone(m, 'satin', [-0.22, 1.05, 0.06], [-0.18, 0.82, 0.1], 0.036, 0.03, skin)
    m.ball('satin', [0.52, 1.74, 0.12], 0.032, skin, { seg: 6, rings: 4 })
    m.ball('satin', [-0.18, 0.8, 0.1], 0.032, skin, { seg: 6, rings: 4 })
  } else if (o.pose === 'dance') {
    bone(m, 'satin', [0.18, 1.34, 0.02], [0.38, 1.62, 0.06], 0.045, 0.038, skin)
    bone(m, 'satin', [0.38, 1.62, 0.06], [0.42, 1.86, 0.1], 0.036, 0.03, skin)
    bone(m, 'satin', [-0.18, 1.34, 0.02], [-0.4, 1.48, 0.12], 0.045, 0.038, skin)
    bone(m, 'satin', [-0.4, 1.48, 0.12], [-0.52, 1.28, 0.18], 0.036, 0.03, skin)
    m.ball('satin', [0.42, 1.88, 0.1], 0.032, skin, { seg: 6, rings: 4 })
    m.ball('satin', [-0.52, 1.26, 0.18], 0.032, skin, { seg: 6, rings: 4 })
  } else {
    const hip = o.handOnHip
    bone(m, 'satin', [0.18, 1.34, 0.02], [0.32, hip ? 1.12 : 1.08, hip ? 0.04 : 0.08], 0.045, 0.038, skin)
    bone(m, 'satin', [0.32, hip ? 1.12 : 1.08, hip ? 0.04 : 0.08], [0.22, hip ? 0.98 : 0.86, hip ? 0.1 : 0.06], 0.036, 0.03, skin)
    bone(m, 'satin', [-0.18, 1.34, 0.02], [-0.28, 1.1, 0.1], 0.045, 0.038, skin)
    bone(m, 'satin', [-0.28, 1.1, 0.1], [-0.16, hip ? 1.22 : 0.9, hip ? 0.16 : 0.12], 0.036, 0.03, skin)
    m.ball('satin', [0.22, hip ? 0.96 : 0.84, hip ? 0.1 : 0.06], 0.032, skin, { seg: 6, rings: 4 })
    m.ball('satin', [-0.16, hip ? 1.2 : 0.88, hip ? 0.16 : 0.12], 0.032, skin, { seg: 6, rings: 4 })
  }

  // Face: whites, irises, brows, a mouth.
  const faceZ = hipZ + lean + 0.1
  for (const s of [-1, 1]) {
    m.box('paint', [s * 0.04 - 0.018, headY + 0.006, faceZ], [s * 0.04 + 0.018, headY + 0.032, faceZ + 0.01], '#f7f4ee')
    m.box('paint', [s * 0.04 - 0.01, headY + 0.01, faceZ + 0.008], [s * 0.04 + 0.01, headY + 0.028, faceZ + 0.014], o.eyes ?? '#2a1c14')
    m.box('paint', [s * 0.04 - 0.02, headY + 0.034, faceZ - 0.004], [s * 0.04 + 0.02, headY + 0.042, faceZ + 0.01], hair)
  }
  m.box('satin', [-0.018, headY - 0.042, faceZ], [0.018, headY - 0.028, faceZ + 0.01], '#c45a6a')

  if (o.kind === 'crew') {
    const shirt = o.top, pants = o.bottom
    m.loft('satin', [oval(0.1, 0.155, 0.11), oval(0.5, 0.15, 0.1), oval(hipY + 0.04, 0.165, 0.12, 0, hipZ)], pants)
    m.loft('satin', [oval(hipY + 0.02, 0.16, 0.11, 0, hipZ), oval(chestY, 0.175, 0.1, 0, hipZ + lean * 0.7), oval(neckY - 0.04, 0.1, 0.08, 0, hipZ + lean)], shirt)
  } else {
    // Swimwear: a two-piece that covers the chest and the hips, as at a pool, not as a show.
    const top = o.top, bottom = o.bottom
    m.loft('gloss', [oval(hipY - 0.04, 0.165, 0.12, 0, hipZ), oval(hipY + 0.02, 0.17, 0.115, 0, hipZ), oval(hipY + 0.12, 0.15, 0.1, 0, hipZ + lean * 0.2)], bottom)
    const bandY = chestY - 0.04
    m.loft('gloss', [oval(bandY - 0.03, 0.155, 0.09, 0, hipZ + lean * 0.65), oval(bandY + 0.05, 0.16, 0.095, 0, hipZ + lean * 0.7)], top)
    for (const s of [-1, 1]) {
      m.ball('gloss', [s * 0.07, bandY + 0.04, hipZ + lean * 0.7 + 0.07], [0.07, 0.055, 0.05], top, { seg: 8, rings: 5 })
      m.cyl('gloss', [s * 0.04, bandY + 0.08, hipZ + lean * 0.55], 0.012, 0.16, top, { seg: 5, r2: 0.01 })
    }
    m.cyl('gloss', [0, neckY - 0.02, hipZ + lean + 0.01], 0.012, 0.08, top, { axis: 'z', seg: 5 })
  }

  if (o.hair === 'long' || o.style === 'long') {
    m.ball('satin', [0, headY + 0.04, hipZ + lean - 0.02], [0.11, 0.12, 0.12], hair, { seg: 10, rings: 6, from: -20 })
    m.loft('satin', [oval(headY + 0.02, 0.1, 0.05, 0, hipZ + lean - 0.08), oval(headY - 0.25, 0.11, 0.05, 0, hipZ + lean - 0.1), oval(headY - 0.55, 0.09, 0.04, 0, hipZ + lean - 0.08)], hair)
  } else if (o.style === 'bun') {
    m.ball('satin', [0, headY + 0.05, hipZ + lean - 0.02], [0.11, 0.1, 0.11], hair, { seg: 10, rings: 6, from: -15 })
    m.ball('satin', [0, headY + 0.14, hipZ + lean - 0.06], 0.07, hair, { seg: 8, rings: 5 })
  } else if (o.style === 'short') {
    m.ball('satin', [0, headY + 0.05, hipZ + lean - 0.01], [0.108, 0.1, 0.11], hair, { seg: 10, rings: 6, from: -25 })
  } else {
    m.ball('satin', [0, headY + 0.04, hipZ + lean - 0.02], [0.112, 0.12, 0.118], hair, { seg: 10, rings: 6, from: -18 })
    m.loft('satin', [oval(headY, 0.1, 0.06, 0.04, hipZ + lean - 0.04), oval(headY - 0.2, 0.08, 0.05, 0.12, hipZ + lean), oval(headY - 0.35, 0.05, 0.04, 0.14, hipZ + lean + 0.04)], hair)
  }
}

export const guestSit = m => figure(m, {
  kind: 'guest', pose: 'sit', skin: '#e0b08a', hair: '#3a1e10', style: 'long',
  top: '#ff4fa8', bottom: '#ff4fa8', slides: '#ffffff',
})

export const guestSit2 = m => figure(m, {
  kind: 'guest', pose: 'sit', skin: '#c6865a', hair: '#111114', style: 'bun',
  top: '#19e6d8', bottom: '#19e6d8', slides: '#111114',
})

export const guestStand = m => figure(m, {
  kind: 'guest', pose: 'stand', skin: '#e8b796', hair: '#f0d28a', style: 'wave', handOnHip: true,
  top: '#ffffff', bottom: '#ff4fa8', slides: '#ff4fa8',
})

export const guestStand2 = m => figure(m, {
  kind: 'guest', pose: 'stand', skin: '#d9a078', hair: '#2a1208', style: 'long',
  top: '#9b5cff', bottom: '#9b5cff', slides: '#f4e6c8',
})

export const guestWade = m => figure(m, {
  kind: 'guest', pose: 'wade', skin: '#e8b796', hair: '#4a2214', style: 'long',
  top: '#ffc24a', bottom: '#ffc24a', slides: '#ffffff',
})

export const guestBar = m => figure(m, {
  kind: 'guest', pose: 'stand', skin: '#c6865a', hair: '#f4c4a0', style: 'bun', handOnHip: true,
  top: '#c4122a', bottom: '#c4122a', slides: '#c4122a',
})

export const guestDance = m => figure(m, {
  kind: 'guest', pose: 'dance', skin: '#e8b796', hair: '#f0d28a', style: 'wave',
  top: '#ff4fa8', bottom: '#ff4fa8', slides: '#ffffff', eyes: '#3a2818',
})
export const guestDance2 = m => figure(m, {
  kind: 'guest', pose: 'dance', skin: '#c6865a', hair: '#2a1208', style: 'long',
  top: '#19e6d8', bottom: '#19e6d8', slides: '#111114', eyes: '#1a1210',
})
export const guestDance3 = m => figure(m, {
  kind: 'guest', pose: 'dance', skin: '#d9a078', hair: '#4a2214', style: 'bun',
  top: '#9b5cff', bottom: '#9b5cff', slides: '#f4e6c8', eyes: '#2a1c14',
})
export const guestSit3 = m => figure(m, {
  kind: 'guest', pose: 'sit', skin: '#e8b796', hair: '#f0d28a', style: 'wave',
  top: '#ffc24a', bottom: '#ffc24a', slides: '#ffffff', eyes: '#4a3018',
})
export const guestCrew = m => figure(m, {
  kind: 'crew', pose: 'stand', skin: '#c4a07a', hair: '#1a1512', style: 'short', handOnHip: true,
  top: '#ff4fa8', bottom: '#12131c', slides: '#0c0c10', eyes: '#2a1c14',
})

/** A woman in an evening dress, sat upright on a chair, facing +z. For the games room, not the pool. */
export function lounge(m) {
  const skin = '#e0b08a', dress = '#c4122a', hair = '#2a1208'
  bone(m, 'satin', [0.1, 0.5, 0.04], [0.12, 0.28, 0.32], 0.055, 0.045, skin)
  bone(m, 'satin', [-0.1, 0.5, 0.04], [-0.12, 0.28, 0.32], 0.055, 0.045, skin)
  bone(m, 'satin', [0.12, 0.28, 0.32], [0.1, 0.07, 0.34], 0.042, 0.038, skin)
  bone(m, 'satin', [-0.12, 0.28, 0.32], [-0.1, 0.07, 0.34], 0.042, 0.038, skin)
  m.box('gloss', [0.06, 0, 0.26], [0.15, 0.07, 0.42], '#1a1a1e')
  m.box('gloss', [-0.15, 0, 0.26], [-0.06, 0.07, 0.42], '#1a1a1e')
  m.loft('gloss', [oval(0.48, 0.18, 0.14), oval(0.72, 0.16, 0.12), oval(1.05, 0.17, 0.11), oval(1.28, 0.14, 0.09), oval(1.42, 0.07, 0.06)], dress)
  m.cyl('satin', [0, 1.42, 0], 0.045, 0.08, skin, { seg: 8 })
  m.ball('satin', [0, 1.58, 0.02], [0.095, 0.116, 0.1], skin, { seg: 10, rings: 7 })
  bone(m, 'satin', [0.18, 1.22, 0.02], [0.28, 0.92, 0.12], 0.042, 0.036, skin)
  bone(m, 'satin', [0.28, 0.92, 0.12], [0.18, 0.62, 0.08], 0.034, 0.03, skin)
  bone(m, 'satin', [-0.18, 1.22, 0.02], [-0.3, 0.95, 0.1], 0.042, 0.036, skin)
  bone(m, 'satin', [-0.3, 0.95, 0.1], [-0.22, 0.7, 0.02], 0.034, 0.03, skin)
  m.ball('satin', [0.18, 0.6, 0.08], 0.03, skin, { seg: 6, rings: 4 })
  m.ball('satin', [-0.22, 0.68, 0.02], 0.03, skin, { seg: 6, rings: 4 })
  for (const s of [-1, 1]) m.box('paint', [s * 0.038 - 0.014, 1.59, 0.11], [s * 0.038 + 0.014, 1.608, 0.122], '#2a1c14')
  m.box('satin', [-0.02, 1.54, 0.11], [0.02, 1.552, 0.118], '#c45a6a')
  m.ball('satin', [0, 1.62, -0.02], [0.11, 0.1, 0.11], hair, { seg: 10, rings: 6, from: -18 })
  m.loft('satin', [oval(1.56, 0.1, 0.05, 0, -0.08), oval(1.28, 0.11, 0.05, 0, -0.1), oval(1.0, 0.08, 0.04, 0, -0.08)], hair)
  m.cyl('chrome', [0, 1.38, 0.02], 0.08, 0.012, '#e6bd5e', { seg: 10, caps: 'none' })
}

export function lounge2(m) {
  const skin = '#c6865a', dress = '#1a1a22', hair = '#f0d28a'
  bone(m, 'satin', [0.1, 0.5, 0.04], [0.12, 0.28, 0.32], 0.055, 0.045, skin)
  bone(m, 'satin', [-0.1, 0.5, 0.04], [-0.12, 0.28, 0.32], 0.055, 0.045, skin)
  bone(m, 'satin', [0.12, 0.28, 0.32], [0.1, 0.07, 0.34], 0.042, 0.038, skin)
  bone(m, 'satin', [-0.12, 0.28, 0.32], [-0.1, 0.07, 0.34], 0.042, 0.038, skin)
  m.box('gloss', [0.06, 0, 0.26], [0.15, 0.07, 0.42], '#1a1a1e')
  m.box('gloss', [-0.15, 0, 0.26], [-0.06, 0.07, 0.42], '#1a1a1e')
  m.loft('gloss', [oval(0.48, 0.18, 0.14), oval(0.72, 0.16, 0.12), oval(1.05, 0.17, 0.11), oval(1.28, 0.14, 0.09), oval(1.42, 0.07, 0.06)], dress)
  m.cyl('satin', [0, 1.42, 0], 0.045, 0.08, skin, { seg: 8 })
  m.ball('satin', [0, 1.58, 0.02], [0.095, 0.116, 0.1], skin, { seg: 10, rings: 7 })
  bone(m, 'satin', [0.18, 1.22, 0.02], [0.26, 0.88, 0.14], 0.042, 0.036, skin)
  bone(m, 'satin', [0.26, 0.88, 0.14], [0.16, 0.58, 0.06], 0.034, 0.03, skin)
  bone(m, 'satin', [-0.18, 1.22, 0.02], [-0.28, 0.9, 0.08], 0.042, 0.036, skin)
  bone(m, 'satin', [-0.28, 0.9, 0.08], [-0.2, 0.62, 0.0], 0.034, 0.03, skin)
  m.ball('satin', [0.16, 0.56, 0.06], 0.03, skin, { seg: 6, rings: 4 })
  m.ball('satin', [-0.2, 0.6, 0.0], 0.03, skin, { seg: 6, rings: 4 })
  for (const s of [-1, 1]) m.box('paint', [s * 0.038 - 0.014, 1.59, 0.11], [s * 0.038 + 0.014, 1.608, 0.122], '#2a1c14')
  m.box('satin', [-0.02, 1.54, 0.11], [0.02, 1.552, 0.118], '#c45a6a')
  m.ball('satin', [0, 1.64, -0.01], [0.11, 0.09, 0.11], hair, { seg: 10, rings: 6, from: -15 })
  m.ball('satin', [0, 1.72, -0.05], 0.065, hair, { seg: 8, rings: 5 })
  m.cyl('chrome', [0, 1.38, 0.02], 0.08, 0.012, '#e6bd5e', { seg: 10, caps: 'none' })
}

/** Shades worn on the head: origin at the bridge, facing +z. */
export function shades(m) {
  for (const s of [-1, 1]) {
    m.box('paint', [s * 0.055 - 0.04, -0.02, 0.02], [s * 0.055 + 0.04, 0.028, 0.045], '#111114')
    m.box('chrome', [s * 0.09, -0.008, -0.04], [s * 0.1, 0.01, 0.03], '#c9a24a')
  }
  m.box('chrome', [-0.018, 0.004, 0.028], [0.018, 0.016, 0.04], '#c9a24a')
}

/** A white suit worn on the body: origin at the chest, feet towards -y, facing +z. */
export function suit(m) {
  const cloth = '#f4f1ea', trim = '#111114'
  m.loft('satin', [oval(-0.28, 0.22, 0.14), oval(0.02, 0.24, 0.15), oval(0.28, 0.22, 0.13), oval(0.32, 0.1, 0.08)], cloth)
  m.box('satin', [-0.04, -0.2, 0.12], [0.04, 0.22, 0.16], '#f7f4ee')
  m.box('paint', [-0.015, -0.18, 0.155], [0.015, 0.16, 0.165], trim)
  for (const s of [-1, 1]) {
    m.loft('satin', [oval(0.22, 0.07, 0.07, s * 0.22, 0), oval(0.05, 0.065, 0.065, s * 0.32, 0.04), oval(-0.18, 0.055, 0.055, s * 0.3, 0.06)], cloth)
    m.loft('satin', [oval(-0.28, 0.1, 0.09, s * 0.1, 0), oval(-0.7, 0.09, 0.09, s * 0.11, 0.02), oval(-1.05, 0.075, 0.08, s * 0.1, 0.04)], cloth)
  }
}

/** A standing guest looking at the cars. o.kind is 'gown' or 'tux'. Fully clothed, not sexual. */
function showGuest(m, o) {
  const skin = o.skin, hair = o.hair, cloth = o.cloth
  for (const s of [-1, 1]) {
    bone(m, 'satin', [s * 0.09, 0.92, 0.02], [s * 0.1, 0.48, 0.04], 0.07, 0.05, o.kind === 'gown' ? cloth : skin)
    bone(m, 'satin', [s * 0.1, 0.48, 0.04], [s * 0.09, 0.07, 0.05], 0.048, 0.04, o.kind === 'gown' ? cloth : '#1a1a22')
    m.box('gloss', [s * 0.09 - 0.045, 0, -0.06], [s * 0.09 + 0.045, 0.07, 0.14], o.shoe)
  }
  if (o.kind === 'gown') {
    m.loft('gloss', [oval(0.08, 0.26, 0.2), oval(0.42, 0.2, 0.15), oval(0.9, 0.16, 0.12), oval(1.28, 0.15, 0.1), oval(1.44, 0.075, 0.065)], cloth)
  } else {
    m.loft('gloss', [oval(0.9, 0.17, 0.12), oval(1.18, 0.2, 0.13), oval(1.4, 0.19, 0.12), oval(1.48, 0.09, 0.08)], cloth)
    m.box('satin', [-0.04, 1.12, 0.1], [0.04, 1.42, 0.14], o.shirt)
    m.box('gloss', [-0.014, 1.14, 0.135], [0.014, 1.38, 0.145], o.tie)
    for (const s of [-1, 1]) m.loft('gloss', [oval(0.9, 0.09, 0.08, s * 0.1), oval(0.5, 0.08, 0.075, s * 0.1), oval(0.08, 0.07, 0.07, s * 0.09)], cloth)
  }
  m.cyl('satin', [0, 1.44, 0], 0.045, 0.08, skin, { seg: 8 })
  m.ball('satin', [0, 1.62, 0.02], [0.095, 0.116, 0.1], skin, { seg: 10, rings: 7 })
  bone(m, 'satin', [0.18, 1.32, 0.02], [0.28, 1.08, 0.12], 0.042, 0.036, skin)
  bone(m, 'satin', [0.28, 1.08, 0.12], [0.2, 0.92, 0.16], 0.034, 0.03, skin)
  bone(m, 'satin', [-0.18, 1.32, 0.02], [-0.26, 1.12, 0.08], 0.042, 0.036, skin)
  bone(m, 'satin', [-0.26, 1.12, 0.08], [-0.14, 1.02, 0.18], 0.034, 0.03, skin)
  m.ball('satin', [0.2, 0.9, 0.16], 0.03, skin, { seg: 6, rings: 4 })
  m.ball('satin', [-0.14, 1.0, 0.18], 0.03, skin, { seg: 6, rings: 4 })
  for (const s of [-1, 1]) m.box('paint', [s * 0.038 - 0.014, 1.63, 0.11], [s * 0.038 + 0.014, 1.648, 0.122], '#2a1c14')
  m.box('satin', [-0.02, 1.58, 0.11], [0.02, 1.592, 0.118], '#c45a6a')
  if (o.style === 'up') {
    m.ball('satin', [0, 1.68, -0.01], [0.11, 0.09, 0.11], hair, { seg: 10, rings: 6, from: -15 })
    m.ball('satin', [0, 1.76, -0.05], 0.06, hair, { seg: 8, rings: 5 })
  } else if (o.style === 'short') {
    m.ball('satin', [0, 1.66, -0.01], [0.108, 0.09, 0.11], hair, { seg: 10, rings: 6, from: -22 })
  } else {
    m.ball('satin', [0, 1.66, -0.02], [0.11, 0.1, 0.11], hair, { seg: 10, rings: 6, from: -18 })
    m.loft('satin', [oval(1.6, 0.1, 0.05, 0, -0.08), oval(1.32, 0.11, 0.05, 0, -0.1), oval(1.02, 0.08, 0.04, 0, -0.08)], hair)
  }
  if (o.kind === 'tux') m.cyl('chrome', [0, 1.4, 0.02], 0.07, 0.01, '#e6bd5e', { seg: 10, caps: 'none' })
}

export const gownRed = m => showGuest(m, {
  kind: 'gown', skin: '#e0b08a', hair: '#2a1208', cloth: '#9b1028', shoe: '#1a1a1e', style: 'long',
})
export const gownTeal = m => showGuest(m, {
  kind: 'gown', skin: '#c6865a', hair: '#f0d28a', cloth: '#0e8a82', shoe: '#111114', style: 'up',
})
export const tuxBlack = m => showGuest(m, {
  kind: 'tux', skin: '#c4a07a', hair: '#1a1512', cloth: '#12131a', shirt: '#e8e6e2', tie: '#6e1018', shoe: '#0c0c10', style: 'short',
})
export const tuxIvory = m => showGuest(m, {
  kind: 'tux', skin: '#e8b796', hair: '#3a1e10', cloth: '#f4f1ea', shirt: '#ffffff', tie: '#c4122a', shoe: '#111114', style: 'short',
})

/** Ticket booth on the drive: gold kiosk, glass, a woman sat inside taking cash. Faces +z. */
export function ticket(m) {
  const skin = '#e0b08a', jacket = '#12131c', blouse = '#e6c56a', hair = '#2a1208', gold = '#c9a24a'
  const x0 = -0.7, x1 = 0.7, z0 = -0.46, z1 = 0.4
  m.box('marble', [x0, 0, z0], [x1, 0.05, z1], '#2a2430')
  m.box('paint', [x0, 0, z0], [x0 + 0.07, 2.12, z1], jacket)
  m.box('paint', [x1 - 0.07, 0, z0], [x1, 2.12, z1], jacket)
  m.box('paint', [x0, 0, z0], [x1, 2.12, z0 + 0.07], jacket)
  m.box('paint', [x0 + 0.07, 0.04, 0.1], [x1 - 0.07, 1.02, z1], '#1a1c24')
  m.box('marble', [x0 + 0.04, 1.02, 0.08], [x1 - 0.04, 1.1, z1 + 0.1], '#f3f1ec')
  m.box('chrome', [x0 + 0.05, 1.1, z1 - 0.05], [x0 + 0.12, 2.04, z1 + 0.02], gold)
  m.box('chrome', [x1 - 0.12, 1.1, z1 - 0.05], [x1 - 0.05, 2.04, z1 + 0.02], gold)
  m.box('chrome', [x0 + 0.05, 1.1, z1 - 0.05], [x1 - 0.05, 1.18, z1 + 0.02], gold)
  m.box('chrome', [x0 + 0.05, 1.96, z1 - 0.05], [x1 - 0.05, 2.04, z1 + 0.02], gold)
  m.box('glowWarm', [x0 + 0.1, 1.14, z0 + 0.08], [x1 - 0.1, 1.2, 0.2], '#ffd7a0')
  m.box('chrome', [x0 - 0.06, 2.1, z0 - 0.04], [x1 + 0.06, 2.22, z1 + 0.16], gold)
  m.box('glowPink', [x0 + 0.04, 2.06, z1], [x1 - 0.04, 2.14, z1 + 0.14], '#ff4fa8')
  m.box('glowGold', [-0.28, 1.72, z1 + 0.02], [-0.16, 1.92, z1 + 0.04], gold)
  m.box('glowGold', [-0.08, 1.72, z1 + 0.02], [0.08, 1.92, z1 + 0.04], gold)
  m.box('glowGold', [0.16, 1.72, z1 + 0.02], [0.28, 1.92, z1 + 0.04], gold)
  m.box('chrome', [-0.08, 1.08, z1 + 0.02], [0.08, 1.14, z1 + 0.08], gold)
  for (const s of [-1, 1]) {
    m.cyl('gloss', [s * 0.62, 0, z1], 0.04, 2.12, gold, { seg: 7 })
    m.ball('glowGold', [s * 0.62, 2.16, z1], 0.055, '#ffffff', { seg: 7, rings: 4 })
  }
  m.box('chrome', [0.18, 1.1, 0.22], [0.34, 1.16, 0.34], gold)
  m.box('paint', [0.2, 1.16, 0.24], [0.32, 1.2, 0.32], '#ffc24a')

  const hipZ = -0.12
  bone(m, 'satin', [0.1, 0.5, hipZ], [0.12, 0.28, 0.18], 0.05, 0.042, '#1a1a22')
  bone(m, 'satin', [-0.1, 0.5, hipZ], [-0.12, 0.28, 0.18], 0.05, 0.042, '#1a1a22')
  bone(m, 'satin', [0.12, 0.28, 0.18], [0.1, 0.07, 0.2], 0.04, 0.036, '#1a1a22')
  bone(m, 'satin', [-0.12, 0.28, 0.18], [-0.1, 0.07, 0.2], 0.04, 0.036, '#1a1a22')
  m.box('gloss', [0.06, 0, 0.12], [0.15, 0.07, 0.28], '#0a0a0e')
  m.box('gloss', [-0.15, 0, 0.12], [-0.06, 0.07, 0.28], '#0a0a0e')
  m.loft('satin', [oval(0.48, 0.16, 0.12, 0, hipZ), oval(0.78, 0.15, 0.11, 0, hipZ + 0.02), oval(1.12, 0.16, 0.1, 0, hipZ + 0.04), oval(1.36, 0.08, 0.07, 0, hipZ + 0.04)], jacket)
  m.box('satin', [-0.04, 1.08, hipZ + 0.08], [0.04, 1.34, hipZ + 0.14], blouse)
  m.cyl('satin', [0, 1.38, hipZ + 0.03], 0.042, 0.07, skin, { seg: 8 })
  m.ball('satin', [0, 1.54, hipZ + 0.04], [0.092, 0.112, 0.098], skin, { seg: 10, rings: 7 })
  bone(m, 'satin', [0.17, 1.2, hipZ + 0.02], [0.22, 1.12, 0.12], 0.04, 0.034, jacket)
  bone(m, 'satin', [0.22, 1.12, 0.12], [0.14, 1.08, 0.22], 0.032, 0.028, skin)
  bone(m, 'satin', [-0.17, 1.2, hipZ + 0.02], [-0.22, 1.12, 0.12], 0.04, 0.034, jacket)
  bone(m, 'satin', [-0.22, 1.12, 0.12], [-0.12, 1.08, 0.22], 0.032, 0.028, skin)
  m.ball('satin', [0.14, 1.07, 0.24], 0.03, skin, { seg: 6, rings: 4 })
  m.ball('satin', [-0.12, 1.07, 0.24], 0.03, skin, { seg: 6, rings: 4 })
  for (const s of [-1, 1]) m.box('paint', [s * 0.036 - 0.013, 1.55, hipZ + 0.13], [s * 0.036 + 0.013, 1.568, hipZ + 0.142], '#2a1c14')
  m.box('satin', [-0.018, 1.5, hipZ + 0.13], [0.018, 1.512, hipZ + 0.138], '#c45a6a')
  m.ball('satin', [0, 1.6, hipZ + 0.01], [0.105, 0.09, 0.105], hair, { seg: 9, rings: 5, from: -16 })
  m.ball('satin', [0, 1.68, hipZ - 0.04], 0.058, hair, { seg: 7, rings: 4 })
  m.cyl('chrome', [0, 1.34, hipZ + 0.04], 0.072, 0.01, gold, { seg: 10, caps: 'none' })
}
