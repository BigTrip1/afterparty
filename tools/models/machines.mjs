// Our own light furniture for the casino floors, many to a file: slot cabinets with their stools, card tables, the lift cabin, the roof
// cannon and the two glass doors. Everything faces +z with its feet at y 0, and is put in place with m.group.
const GOLD = '#e6bd5e', BRONZE = '#9c7440', BLACK = '#0b0b12', WHITE = '#ffffff', WOOD = '#3a1d12'
const STEEL = '#9aa3ae', INK = '#101018'

/** Five looks, unmistakable from across the room. vip: richer, more gold. */
const LOOK = {
  flamingo: { body: '#2a1020', belly: '#e02878', trim: '#ff5fb0', metal: '#d8c4cc', glow: 'glowPink', glow2: 'glowTeal', seat: '#c2246c', screen: '#ff8ec8', mark: ['#ff5fb0', '#38e0cf', '#fff0f6'] },
  vault: { body: '#1c222a', belly: '#5a6570', trim: '#c5ccd4', metal: STEEL, glow: 'glowRed', glow2: 'glowGold', seat: '#2a3038', screen: '#8a96a4', mark: ['#ff4a2e', '#ffb52e', '#ffffff'] },
  desert: { body: '#0e2c30', belly: '#14948a', trim: '#e6bd5e', metal: GOLD, glow: 'glowTeal', glow2: 'glowGold', seat: '#7a5a1c', screen: '#7ee8dc', mark: ['#2ff0dc', '#ffc24a', '#fff6dc'] },
  citrus: { body: '#241808', belly: '#e07018', trim: '#ff8a2a', metal: '#d4a060', glow: 'glowOrange', glow2: 'glowLime', seat: '#3a5a18', screen: '#ffd080', mark: ['#ff8a2a', '#7be04a', '#fff3c4'] },
  bandit: { body: '#14080c', belly: '#8a1424', trim: '#ff2a3c', metal: '#3a3a42', glow: 'glowRed', glow2: 'glowRed', seat: '#2a080c', screen: '#6a1824', mark: ['#ff2a3c', '#ffb0b8', '#ffffff'] },
}

/** A thin disc facing +z, for bubbles, slices, bolts and drops. */
const disc = (m, mat, x, y, z, r, col, seg = 6) => m.cyl(mat, [x, y, z], r, 0.012, col, { axis: 'z', seg, caps: 'top' })

/** Motifs on the belly and beside the screen, cheap and readable. */
function motifs(m, id, look, vip) {
  const ink = vip ? GOLD : look.trim
  if (id === 'flamingo') {
    for (const [x, y, r] of [[-0.16, 0.28, 0.045], [0.14, 0.38, 0.055], [-0.08, 0.5, 0.035], [0.18, 0.22, 0.03]]) disc(m, 'glowTeal', x, y, 0.208, r, WHITE, 5)
    disc(m, 'glowPink', 0.02, 0.34, 0.21, 0.04, WHITE, 5)
  } else if (id === 'vault') {
    for (const x of [-0.2, 0.2]) for (const y of [0.22, 0.52]) disc(m, 'exteriorMetal', x, y, 0.208, 0.028, look.metal, 5)
    m.box('glowRed', [-0.22, 0.34, 0.206], [0.22, 0.37, 0.214], WHITE, { skip: 'bdulr' })
  } else if (id === 'desert') {
    m.box('glowGold', [-0.2, 0.24, 0.206], [0.2, 0.28, 0.214], WHITE, { skip: 'bdulr' })
    m.box('glowTeal', [-0.2, 0.46, 0.206], [0.2, 0.5, 0.214], WHITE, { skip: 'bdulr' })
    m.face('glowGold', [[0, 0.58, 0.21], [-0.08, 0.4, 0.21], [0.08, 0.4, 0.21]], WHITE)
  } else if (id === 'citrus') {
    disc(m, 'glowOrange', -0.12, 0.32, 0.208, 0.07, WHITE, 7)
    disc(m, 'glowLime', 0.13, 0.42, 0.208, 0.065, WHITE, 7)
    disc(m, 'satin', -0.12, 0.32, 0.22, 0.028, '#ffe08a', 5)
    disc(m, 'satin', 0.13, 0.42, 0.22, 0.026, '#e8ffb0', 5)
  } else {
    for (const [x, y] of [[-0.14, 0.48], [0.12, 0.4], [-0.04, 0.26], [0.16, 0.22]]) {
      m.cyl('glowRed', [x, y - 0.05, 0.208], 0.018, 0.05, WHITE, { seg: 5, r2: 0.006, caps: 'none' })
    }
    m.box(ink === GOLD ? 'glowGold' : 'glowRed', [-0.22, 0.54, 0.206], [0.22, 0.565, 0.214], WHITE, { skip: 'bdulr' })
  }
}

/** Floating or ring toppers. Nothing above 1.94 m: the sit camera is at 2.02, names at 2.24. */
function topper(m, id, look, vip) {
  const metal = vip ? GOLD : look.metal, glow = look.glow, glow2 = look.glow2
  m.box('exteriorMetal', [-0.26, 1.76, -0.16], [0.26, 1.8, 0.06], metal, { skip: 'd' })
  if (id === 'flamingo') {
    m.cyl(glow2, [0, 1.86, -0.02], 0.12, 0.014, WHITE, { axis: 'z', seg: 8, caps: 'none' })
    m.cyl(glow, [0, 1.86, -0.01], 0.08, 0.01, WHITE, { axis: 'z', seg: 8, caps: 'none' })
    disc(m, glow, 0, 1.86, 0.01, 0.035, WHITE, 6)
    for (const [x, y, r] of [[-0.1, 1.9, 0.018], [0.09, 1.91, 0.016], [0.01, 1.915, 0.014]]) disc(m, glow2, x, y, 0, r, WHITE, 5)
  } else if (id === 'vault') {
    m.cyl('exteriorMetal', [0, 1.86, -0.04], 0.12, 0.04, metal, { axis: 'z', seg: 8 })
    m.cyl(glow, [0, 1.86, 0.005], 0.095, 0.01, WHITE, { axis: 'z', seg: 8, caps: 'top' })
    m.cyl(glow2, [0, 1.86, 0.016], 0.045, 0.01, WHITE, { axis: 'z', seg: 6, caps: 'top' })
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, x = Math.cos(a) * 0.07, y = 1.86 + Math.sin(a) * 0.07
      m.box('exteriorMetal', [x - 0.01, y - 0.01, 0.02], [x + 0.01, y + 0.01, 0.034], metal)
    }
  } else if (id === 'desert') {
    m.cyl(glow, [0, 1.82, -0.02], 0.11, 0.012, WHITE, { axis: 'z', seg: 8, caps: 'none' })
    m.face(vip ? 'glowGold' : 'exteriorMetal', [[0, 1.94, -0.02], [-0.1, 1.82, 0.06], [0.1, 1.82, 0.06]], vip ? WHITE : GOLD)
    m.face(glow2, [[0, 1.94, -0.02], [0.1, 1.82, 0.06], [0.1, 1.82, -0.09]], WHITE)
    m.face(glow, [[0, 1.94, -0.02], [0.1, 1.82, -0.09], [-0.1, 1.82, -0.09]], WHITE)
    m.face('glowGold', [[0, 1.94, -0.02], [-0.1, 1.82, -0.09], [-0.1, 1.82, 0.06]], WHITE)
  } else if (id === 'citrus') {
    m.cyl(glow, [0, 1.86, -0.03], 0.12, 0.022, WHITE, { axis: 'z', seg: 8, arc: [20, 340] })
    m.cyl(glow2, [0, 1.86, -0.01], 0.09, 0.012, WHITE, { axis: 'z', seg: 8, caps: 'top' })
    m.box(glow2, [-0.01, 1.78, 0.01], [0.01, 1.93, 0.026], WHITE)
    m.box(glow, [-0.08, 1.85, 0.01], [0.08, 1.87, 0.026], WHITE)
  } else {
    m.cyl(glow, [0, 1.86, -0.02], 0.12, 0.012, WHITE, { axis: 'z', seg: 8, caps: 'none' })
    disc(m, 'gloss', 0, 1.86, 0.01, 0.07, INK, 6)
    for (const x of [-0.08, 0, 0.08]) m.cyl(glow, [x, 1.74, 0.04], 0.014, 0.07, WHITE, { seg: 5, r2: 0.004, caps: 'none' })
  }
}

/** Tall slim cabinet: leaning portrait glass, one lit button, light on the floor. Top stays under the names at 2.24 m. */
function cabinet(m, id, vip) {
  const look = LOOK[id], metal = vip ? GOLD : look.metal, body = look.body
  m.box(look.glow, [-0.3, 0.004, -0.18], [0.3, 0.02, 0.3], WHITE, { skip: 'd' })
  m.box('gloss', [-0.32, 0.02, -0.24], [0.32, 0.1, 0.22], body, { skip: 'd' })
  m.box('exteriorMetal', [-0.32, 0.02, 0.22], [0.32, 0.1, 0.245], metal, { skip: 'bd' })
  m.box('gloss', [-0.3, 0.1, -0.24], [0.3, 0.7, 0.18], body, { skip: 'd' })
  m.box('satin', [-0.26, 0.14, 0.18], [0.26, 0.64, 0.2], look.belly, { skip: 'bdulr' })
  motifs(m, id, look, vip)
  for (const s of [-1, 1]) m.box(look.glow, [Math.min(s * 0.3, s * 0.325), 0.12, 0.18], [Math.max(s * 0.3, s * 0.325), 0.68, 0.2], WHITE, { skip: 'bd' })
  m.group({ at: [0, 0.7, 0.08], rx: 8 }, () => {
    m.box('gloss', [-0.32, 0, -0.08], [0.32, 0.045, 0.28], INK)
    m.box('exteriorMetal', [-0.32, 0.008, 0.28], [0.32, 0.04, 0.3], metal, { skip: 'b' })
    m.cyl(look.glow, [0, 0.045, 0.12], 0.046, 0.018, WHITE, { seg: 8, caps: 'top' })
  })
  // Portrait glass, leaning a little toward the stool. homesGlowSoft keeps it readable on High.
  m.group({ at: [0, 0.78, 0.05], rx: 6 }, () => {
    m.box('gloss', [-0.3, 0, -0.05], [0.3, 0.98, 0.028], body)
    m.box('homesGlowSoft', [-0.24, 0.05, 0.028], [0.24, 0.93, 0.036], look.screen, { skip: 'bdulr' })
    m.box(look.glow, [-0.28, 0.03, 0.03], [-0.242, 0.95, 0.042], WHITE, { skip: 'bd' })
    m.box(look.glow2, [0.242, 0.03, 0.03], [0.28, 0.95, 0.042], WHITE, { skip: 'bd' })
    m.box(look.glow, [-0.24, 0.93, 0.03], [0.24, 0.96, 0.042], WHITE, { skip: 'bdulr' })
    for (let k = -1; k <= 1; k++) for (let r = 0; r < 3; r++) {
      const x = k * 0.14, y = 0.2 + r * 0.24, c = look.mark[(r + k + 4) % 3]
      m.face(look.glow, [[x - 0.05, y, 0.038], [x, y - 0.05, 0.038], [x + 0.05, y, 0.038], [x, y + 0.05, 0.038]], c, { normals: [0, 1, 2, 3].map(() => [0, 0, 1]) })
    }
  })
  m.box('gloss', [-0.28, 1.68, -0.22], [0.28, 1.76, 0.05], body, { skip: 'd' })
  if (vip) {
    m.box('exteriorMetal', [-0.3, 1.66, -0.22], [0.3, 1.71, 0.07], GOLD, { skip: 'd' })
    m.box('glowGold', [-0.26, 0.66, 0.2], [0.26, 0.69, 0.21], WHITE, { skip: 'bdulr' })
  }
  topper(m, id, look, vip)
}

/** A modern stool: slim stem, round seat, a thin hoop for a back. */
function stool(m, seat, metal) {
  m.cyl('exteriorMetal', [0, 0, 0], 0.17, 0.022, metal, { seg: 8, caps: 'top' })
  m.cyl('exteriorMetal', [0, 0.022, 0], 0.026, 0.5, metal, { seg: 5, caps: 'none' })
  m.cyl('satin', [0, 0.522, 0], 0.18, 0.06, seat, { seg: 8, r2: 0.2, caps: 'top' })
  m.cyl('exteriorMetal', [0, 0.6, -0.15], 0.15, 0.016, metal, { axis: 'z', seg: 8, caps: 'none', arc: [210, 330] })
}

/** One cabinet and its stool, `gap` metres in front of it. */
const seatAt = (m, id, at, ry, gap, vip) => m.group({ at, ry }, () => {
  cabinet(m, id, vip)
  m.group({ at: [0, 0, gap], ry: 180 }, () => stool(m, LOOK[id].seat, vip ? GOLD : LOOK[id].metal))
})

const LEFT = ['flamingo', 'vault', 'desert', 'citrus', 'bandit']
const RIGHT = ['citrus', 'bandit', 'flamingo', 'vault', 'desert']
const HIGH = ['desert', 'vault', 'bandit', 'flamingo']

/** The lobby: the five machines of seats.js, left row then right. */
export function slotsLobby(m) {
  for (let i = 0; i < 5; i++) {
    const z = -0.4 - i * 1.45
    seatAt(m, LEFT[i], [-7.15, 0, z], 90, 1.3, false)
    seatAt(m, RIGHT[i], [7.15, 0, z], -90, 1.3, false)
  }
}
/** The high limit room: the same looks, richer, lined up with seats.js at x -7.15. */
export function slotsVip(m) {
  for (let i = 0; i < 4; i++) seatAt(m, HIGH[i], [-7.15, 0, -1.2 - i * 1.7], 90, 1.3, true)
}

function cardTable(m) {
  const top = 0.92, z = -0.45, arc = [0, 180]
  m.cyl('mahogany', [0, 0, z + 0.1], 0.42, 0.1, WOOD, { seg: 8, arc, caps: 'top' })
  m.cyl('mahogany', [0, 0.1, z + 0.1], 0.24, top - 0.25, WOOD, { seg: 6, arc, r2: 0.4, caps: 'none' })
  m.cyl('mahogany', [0, top - 0.15, z], 1, 0.12, WOOD, { seg: 14, arc, r2: 1.05, caps: 'bottom' })
  m.cyl('exteriorMetal', [0, top - 0.03, z], 1.06, 0.05, GOLD, { seg: 14, arc })
  m.cyl('felt', [0, top + 0.012, z], 0.95, 0.012, '#4fd08a', { seg: 14, arc, caps: 'top' })
  m.box('mahogany', [-1.06, top - 0.15, z - 0.14], [1.06, top + 0.02, z + 0.01], WOOD)
  m.box('mahogany', [-0.4, 0, z - 0.1], [0.4, top - 0.15, z + 0.1], WOOD, { skip: 'du' })
  const y = top + 0.026
  // The dealer's tray of chips, and a hand at each of five places.
  m.box('gloss', [-0.36, y, z + 0.06], [0.36, y + 0.03, z + 0.2], BLACK, { skip: 'd' })
  ;['#d8283c', '#19b8ac', '#e6bd5e', '#f4f0e4', '#7a3cc2'].forEach((c, i) => m.box('satin', [-0.32 + i * 0.13, y + 0.03, z + 0.08], [-0.21 + i * 0.13, y + 0.055, z + 0.18], c, { skip: 'd' }))
  for (let i = 0; i < 5; i++) m.group({ at: [0, y, z], ry: -56 + i * 28 }, () => {
    m.box('glowWarm', [-0.13, 0, 0.8], [0.13, 0.002, 0.812], WHITE, { skip: 'dlrbf' })
    for (const dx of [-0.045, 0.045]) m.box('satin', [dx - 0.04, 0, 0.62 - dx * 0.4], [dx + 0.04, 0.004, 0.74 - dx * 0.4], '#fbf8f0', { skip: 'd' })
    if (i % 2 === 0) m.cyl('satin', [0.17, 0, 0.7], 0.035, 0.05, i ? '#e6bd5e' : '#d8283c', { seg: 6, caps: 'top' })
  })
  m.box('gloss', [0.55, y, z + 0.08], [0.72, y + 0.09, z + 0.3], '#7a1424', { skip: 'd' })
}
/** The card room: two tables. */
export function cardTables(m) {
  for (const z of [-3.8, -7.2]) m.group({ at: [3.5, 0, z] }, () => cardTable(m))
}

/** The lift's cabin, about the middle of its floor: bronze, with a lit ceiling and a lit seam in every corner. */
export function cabin(m) {
  m.box('gloss', [-1.42, 0.02, -1.27], [1.42, 0.08, 1.27], '#3a3224')
  m.box('exteriorMetal', [-1.42, 2.28, -1.27], [1.42, 2.34, 1.27], GOLD)
  m.box('homesGlowSoft', [-1.1, 2.265, -0.95], [1.1, 2.28, 0.95], WHITE, { skip: 'u' })
  m.box('gloss', [-1.42, 0.08, -1.36], [1.42, 2.28, -1.31], '#16161e')
  for (const s of [-1, 1]) {
    m.box('exteriorMetal', [Math.min(s * 1.35, s * 1.4), 0.08, -1.2], [Math.max(s * 1.35, s * 1.4), 2.28, 1.2], BRONZE)
    m.box('exteriorMetal', [Math.min(s * 1.29, s * 1.35), 0.95, -1.1], [Math.max(s * 1.29, s * 1.35), 1.01, 1.1], GOLD)
    m.box(s < 0 ? 'glowTeal' : 'glowPink', [Math.min(s * 1.3, s * 1.34), 0.1, -1.29], [Math.max(s * 1.3, s * 1.34), 2.26, -1.25], WHITE, { skip: 'du' })
  }
}

/** The roof cannon: bronze barrel on a gold carriage, up and out over the edge. */
export function cannon(m) {
  m.box('mahogany', [-0.5, 0.1, -0.7], [0.5, 0.42, 0.5], WOOD)
  for (const s of [-1, 1]) {
    m.cyl('exteriorMetal', [s < 0 ? -0.72 : 0.58, 0.42, -0.05], 0.42, 0.14, GOLD, { axis: 'x', seg: 12 })
    m.cyl('gloss', [s < 0 ? -0.735 : 0.6, 0.42, -0.05], 0.28, 0.135, WOOD, { axis: 'x', seg: 8 })
    m.box('exteriorMetal', [Math.min(s * 0.36, s * 0.46), 0.42, -0.4], [Math.max(s * 0.36, s * 0.46), 0.86, 0.2], GOLD, { skip: 'd' })
  }
  m.group({ at: [0, 0.72, -0.1], rx: -48 }, () => {
    m.cyl('exteriorMetal', [0, 0, -0.55], 0.34, 1.9, BRONZE, { axis: 'z', seg: 12, r2: 0.29, capCol: '#120c08' })
    for (const [z, r] of [[-0.5, 0.37], [0.2, 0.35], [1.2, 0.34]]) m.cyl('exteriorMetal', [0, 0, z], r, 0.12, GOLD, { axis: 'z', seg: 12, caps: 'none' })
    m.ball('exteriorMetal', [0, 0, -0.6], 0.2, GOLD, { seg: 8, rings: 5 })
  })
}

/** One leaf of the front door, 1.96 m wide, about the middle of its foot: glass in a gold frame with a long handle. side: -1 left, 1 right. */
export const doorLeaf = side => m => {
  const w = 0.98, h = 3.16, f = 0.075, d = 0.04, x0 = -side * w
  m.box('exteriorMetal', [-w, 0, -d], [w, 0.16, d], GOLD)
  m.box('exteriorMetal', [-w, h - f, -d], [w, h, d], GOLD)
  for (const s of [-1, 1]) m.box('exteriorMetal', [Math.min(s * w, s * (w - f)), 0.16, -d], [Math.max(s * w, s * (w - f)), h - f, d], GOLD, { skip: 'du' })
  m.box('exteriorMetal', [-w + f, 1, -0.025], [w - f, 1.05, 0.025], GOLD, { skip: 'lr' })
  m.box('exteriorGlassClear', [-w + f, 0.16, -0.012], [w - f, h - f, 0.012], '#d6eef2', { skip: 'lrdu' })
  // The handle stands off the glass on both sides, at the edge where the leaves meet.
  const hx = x0 + side * 0.24
  for (const z of [-1, 1]) {
    m.cyl('exteriorMetal', [hx, 0.7, z * 0.13], 0.028, 1.5, GOLD, { seg: 8 })
    for (const y of [0.85, 2.05]) m.box('exteriorMetal', [hx - 0.018, y - 0.018, Math.min(0, z * 0.13)], [hx + 0.018, y + 0.018, Math.max(0, z * 0.13)], GOLD)
  }
  // A lit line up the meeting edge.
  m.box('glowGold', [Math.min(x0, x0 + side * 0.012), 0.16, d], [Math.max(x0, x0 + side * 0.012), h - f, d + 0.008], WHITE)
}
