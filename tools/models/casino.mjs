// A hi-tech casino slot cabinet and a black-and-gold chair for the games room. Origin at the feet, facing +z.
const GOLD = '#e6bd5e', BLACK = '#0c0d12', PINK = '#ff4fa8', WHITE = '#ffffff'

/** One cabinet: gold frame, dark body, three reel windows, a coin tray and a lever. The reels themselves are drawn in plot.js. */
export function slot(m) {
  m.box('gloss', [-0.42, 0.08, -0.28], [0.42, 1.82, 0.26], BLACK)
  m.box('chrome', [-0.45, 0, -0.31], [0.45, 0.09, 0.32], GOLD)
  m.box('chrome', [-0.45, 1.78, -0.31], [0.45, 1.86, 0.32], GOLD)
  for (const s of [-1, 1]) {
    m.box('glowGold', [s * 0.435, 0.1, -0.29], [s * 0.45, 1.78, 0.27], WHITE)
    m.box('chrome', [s * 0.34 - 0.05, 0, -0.24], [s * 0.34 + 0.05, 0.1, 0.24], GOLD)
  }
  m.box('glowGold', [-0.4, 1.86, -0.2], [0.4, 2.18, 0.2], GOLD)
  m.box('glowPink', [-0.42, 1.9, 0.2], [0.42, 2.14, 0.24], WHITE)
  m.box('glowTeal', [-0.38, 1.86, -0.22], [0.38, 1.89, 0.18], WHITE)
  m.box('chrome', [-0.36, 0.86, 0.24], [0.36, 1.58, 0.33], GOLD)
  m.box('paint', [-0.32, 0.9, 0.27], [0.32, 1.54, 0.325], '#050508')
  for (const x of [-0.2, 0, 0.2]) {
    m.box('glowGold', [x - 0.09, 0.92, 0.32], [x + 0.09, 1.52, 0.335], WHITE)
  }
  m.box('glowTeal', [-0.3, 0.52, 0.26], [0.3, 0.8, 0.3], WHITE)
  m.box('chrome', [-0.3, 0.16, 0.26], [0.3, 0.3, 0.52], GOLD)
  m.box('glowGold', [-0.24, 0.22, 0.3], [0.24, 0.26, 0.48], WHITE)
  m.cyl('chrome', [0.48, 0.85, 0], 0.028, 0.58, GOLD, { seg: 8 })
  m.ball('glowPink', [0.48, 1.48, 0], 0.07, WHITE, { seg: 8, rings: 5 })
  m.box('glowPink', [-0.42, 0.32, 0.26], [0.42, 0.36, 0.28], WHITE)
}

/** A low casino chair: black cushion, gold legs, a back you can sit against. */
export function chair(m) {
  m.box('satin', [-0.28, 0.42, -0.28], [0.28, 0.5, 0.28], BLACK)
  m.box('fabric', [-0.26, 0.5, -0.26], [0.26, 0.56, 0.22], '#1a1a22')
  m.box('satin', [-0.28, 0.5, 0.18], [0.28, 1.05, 0.28], BLACK)
  m.box('glowGold', [-0.29, 0.92, 0.18], [0.29, 0.96, 0.29], WHITE)
  for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) {
    m.box('chrome', [x - 0.03, 0, z - 0.03], [x + 0.03, 0.42, z + 0.03], GOLD)
  }
}
