// A hi-tech casino slot cabinet and a black-and-gold chair for the games room. Origin at the feet, facing +z.
const GOLD = '#e6bd5e', BLACK = '#08090e', PINK = '#ff4fa8', WHITE = '#ffffff', RED = '#ff2d2d', TEAL = '#19e6d8'

/** One cabinet: gold frame, dark body, three reel windows, a coin tray, a lever and a lit jackpot marquee. Reels in plot.js. */
export function slot(m) {
  m.box('chrome', [-0.5, 0, -0.36], [0.5, 0.1, 0.38], GOLD)
  m.box('gloss', [-0.46, 0.1, -0.32], [0.46, 1.9, 0.3], BLACK)
  for (const s of [-1, 1]) {
    m.box('chrome', [s * 0.46, 0.1, -0.34], [s * 0.5, 1.9, 0.32], GOLD)
    m.box('glowGold', [s * 0.498, 0.16, -0.28], [s * 0.508, 1.84, 0.26], WHITE)
    m.box('chrome', [s * 0.38 - 0.05, 0, -0.28], [s * 0.38 + 0.05, 0.1, 0.3], GOLD)
  }
  m.box('chrome', [-0.52, 1.9, -0.38], [0.52, 2.4, 0.38], GOLD)
  m.box('glowRed', [-0.48, 1.94, 0.34], [0.48, 2.36, 0.4], RED)
  m.box('glowGold', [-0.44, 1.96, -0.32], [0.44, 2.34, 0.34], GOLD)
  for (const x of [-0.28, 0, 0.28]) {
    m.box('glowRed', [x - 0.09, 2.04, 0.35], [x + 0.09, 2.28, 0.39], RED)
    m.box('glowGold', [x - 0.03, 2.08, 0.388], [x + 0.03, 2.24, 0.4], WHITE)
  }
  for (const x of [-0.4, -0.2, 0, 0.2, 0.4]) {
    m.ball('glowGold', [x, 2.42, 0.05], 0.035, GOLD, { seg: 6, rings: 4 })
  }
  m.box('chrome', [-0.4, 0.94, 0.28], [0.4, 1.72, 0.36], GOLD)
  m.box('paint', [-0.36, 0.98, 0.32], [0.36, 1.68, 0.35], '#f6f3ea')
  for (const x of [-0.24, 0, 0.24]) {
    m.box('paint', [x - 0.1, 1.02, 0.348], [x + 0.1, 1.64, 0.358], '#fff8ee')
  }
  for (const x of [-0.12, 0.12]) {
    m.box('chrome', [x - 0.016, 0.98, 0.34], [x + 0.016, 1.68, 0.36], GOLD)
  }
  m.box('glowTeal', [-0.34, 0.5, 0.28], [0.34, 0.88, 0.34], TEAL)
  m.box('paint', [-0.3, 0.54, 0.335], [0.3, 0.84, 0.348], '#0a1018')
  m.box('chrome', [-0.08, 0.34, 0.3], [0.08, 0.4, 0.44], GOLD)
  m.cyl('glowPink', [0, 0.4, 0.38], 0.055, 0.05, PINK, { seg: 10 })
  m.box('chrome', [-0.34, 0.1, 0.3], [0.34, 0.24, 0.62], GOLD)
  m.box('paint', [-0.3, 0.22, 0.34], [0.3, 0.235, 0.58], '#1a1408')
  for (const x of [-0.18, -0.06, 0.06, 0.18]) {
    m.cyl('glowGold', [x, 0.235, 0.44], 0.042, 0.016, GOLD, { seg: 8 })
  }
  m.box('paint', [0.3, 0.62, 0.3], [0.44, 0.74, 0.34], '#111114')
  m.box('chrome', [0.32, 0.65, 0.338], [0.42, 0.71, 0.35], GOLD)
  m.box('chrome', [0.48, 0.64, -0.05], [0.58, 0.76, 0.05], GOLD)
  m.cyl('chrome', [0.53, 0.76, 0], 0.028, 0.72, GOLD, { seg: 8 })
  m.ball('glowPink', [0.53, 1.52, 0], 0.08, PINK, { seg: 8, rings: 5 })
  m.box('glowPink', [-0.46, 0.28, 0.3], [0.46, 0.32, 0.32], WHITE)
}

/** A low casino chair: black cushion, gold legs, a back behind the sitter (facing +z). */
export function chair(m) {
  m.box('satin', [-0.28, 0.42, -0.28], [0.28, 0.5, 0.28], BLACK)
  m.box('velvet', [-0.26, 0.5, -0.24], [0.26, 0.56, 0.24], '#1a1a22')
  m.box('satin', [-0.28, 0.5, -0.28], [0.28, 1.08, -0.16], BLACK)
  m.box('glowGold', [-0.29, 0.94, -0.29], [0.29, 0.98, -0.15], WHITE)
  m.box('chrome', [-0.28, 0.48, -0.04], [-0.24, 0.7, 0.04], GOLD)
  m.box('chrome', [0.24, 0.48, -0.04], [0.28, 0.7, 0.04], GOLD)
  for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) {
    m.box('chrome', [x - 0.03, 0, z - 0.03], [x + 0.03, 0.42, z + 0.03], GOLD)
  }
}

const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
/** European wheel order, clockwise from 0. */
const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]

/** Felt table, origin at the feet, long side along +z. European 0 and 1-36 plus even money. Wheel at +z. */
export function rouletteTable(m) {
  const top = 0.82, hw = 0.58, hl = 1.25, wood = '#1a0e08'
  m.box('mahogany', [-hw - 0.08, 0, -hl - 0.08], [hw + 0.08, top - 0.04, hl + 0.08], wood)
  m.box('felt', [-hw, top - 0.04, -hl], [hw, top, hl], WHITE)
  m.box('chrome', [-hw - 0.09, top - 0.02, -hl - 0.09], [hw + 0.09, top + 0.03, -hl], GOLD)
  m.box('chrome', [-hw - 0.09, top - 0.02, hl], [hw + 0.09, top + 0.03, hl + 0.09], GOLD)
  for (const s of [-1, 1]) m.box('chrome', [s * (hw + 0.04) - 0.05, top - 0.02, -hl], [s * (hw + 0.04) + 0.05, top + 0.03, hl], GOLD)
  m.box('glowTeal', [-0.4, top, 0.26], [0.4, top + 0.012, 0.38], '#0b8a3a', { skip: 'd' })
  for (let n = 1; n <= 36; n++) {
    const col = n % 3 === 1 ? 0 : n % 3 === 2 ? 1 : 2, row = Math.floor((n - 1) / 3)
    const x0 = -0.4 + col * 0.27, z1 = 0.25 - row * 0.088, z0 = z1 - 0.082
    const red = REDS.has(n)
    m.box(red ? 'glowRed' : 'paint', [x0, top, z0], [x0 + 0.25, top + 0.012, z1], red ? RED : '#15151a', { skip: 'd' })
  }
  const even = [
    { x0: -0.4, x1: -0.14, z0: -1.12, z1: -0.96, mat: 'glowPink', col: PINK },
    { x0: -0.12, x1: 0.12, z0: -1.12, z1: -0.96, mat: 'glowGold', col: GOLD },
    { x0: 0.14, x1: 0.4, z0: -1.12, z1: -0.96, mat: 'glowRed', col: RED },
    { x0: -0.4, x1: -0.14, z0: -0.94, z1: -0.82, mat: 'paint', col: '#15151a' },
    { x0: -0.12, x1: 0.12, z0: -0.94, z1: -0.82, mat: 'glowTeal', col: TEAL },
    { x0: 0.14, x1: 0.4, z0: -0.94, z1: -0.82, mat: 'glowWhite', col: WHITE },
  ]
  for (const z of even) m.box(z.mat, [z.x0, top, z.z0], [z.x1, top + 0.012, z.z1], z.col, { skip: 'd' })
  m.cyl('chrome', [0, top, 0.78], 0.4, 0.04, GOLD, { seg: 14 })
  m.cyl('paint', [0, top + 0.04, 0.78], 0.34, 0.02, '#0a3a28', { seg: 14 })
  for (const x of [-hw + 0.12, hw - 0.12]) for (const z of [-hl + 0.12, hl - 0.12]) {
    m.box('wood', [x - 0.05, 0, z - 0.05], [x + 0.05, top - 0.04, z + 0.05], wood)
  }
}

/** Rotatable wheel. Origin at its underside centre. Pockets follow European order clockwise from +z. */
export function rouletteWheel(m) {
  m.cyl('chrome', [0, 0, 0], 0.36, 0.05, GOLD, { seg: 16 })
  m.cyl('paint', [0, 0.05, 0], 0.33, 0.035, '#0b5a3a', { seg: 16 })
  const n = WHEEL.length, step = 360 / n
  WHEEL.forEach((num, i) => {
    const col = num === 0 ? '#0b5a3a' : REDS.has(num) ? RED : '#15151a'
    const mat = num === 0 ? 'glowTeal' : REDS.has(num) ? 'glowRed' : 'paint'
    m.group({ ry: i * step }, () => {
      m.box(mat, [-0.018, 0.08, 0.12], [0.018, 0.11, 0.33], col)
    })
  })
  m.cyl('chrome', [0, 0.08, 0], 0.07, 0.05, GOLD, { seg: 10 })
  m.box('chrome', [-0.01, 0.13, -0.02], [0.01, 0.16, 0.08], GOLD)
}
