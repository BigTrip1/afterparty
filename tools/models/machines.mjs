// Our own light furniture for the casino floors, many to a file: slot cabinets with their stools, card tables, the lift cabin, the roof
// cannon and the two glass doors. Everything faces +z with its feet at y 0, and is put in place with m.group.
const GOLD = '#e6bd5e', BRONZE = '#9c7440', BLACK = '#0b0b12', WHITE = '#ffffff', WOOD = '#3a1d12'

/** A cabinet 1.9 m high. look: { art, glow, top, seat }, the materials of its panels and lights and the colour of its stool. */
function cabinet(m, look) {
  m.box('exteriorMetal', [-0.44, 0, -0.34], [0.44, 0.09, 0.36], GOLD, { skip: 'd' })
  m.box('gloss', [-0.4, 0.09, -0.32], [0.4, 0.74, 0.3], BLACK, { skip: 'du' })
  m.box(look.art, [-0.31, 0.18, 0.3], [0.31, 0.64, 0.315], WHITE, { skip: 'dbu' })
  // The deck you lean on, with its buttons.
  m.group({ at: [0, 0.74, 0.1], rx: 8 }, () => {
    m.box('gloss', [-0.43, 0, -0.1], [0.43, 0.08, 0.42], '#1a1a24')
    m.box('exteriorMetal', [-0.43, 0.01, 0.42], [0.43, 0.07, 0.445], GOLD, { skip: 'b' })
    for (let i = 0; i < 4; i++) m.box(i === 3 ? 'glowRed' : 'glowWarm', [-0.33 + i * 0.18, 0.08, 0.2], [-0.2 + i * 0.18, 0.1, 0.32], WHITE, { skip: 'd' })
  })
  m.box('gloss', [-0.4, 0.8, -0.32], [0.4, 1.56, 0.1], BLACK, { skip: 'd' })
  for (const s of [-1, 1]) m.box(look.glow, [Math.min(s * 0.36, s * 0.4), 0.86, 0.1], [Math.max(s * 0.36, s * 0.4), 1.54, 0.13], WHITE, { skip: 'bd' })
  // Three reels behind glass, each with its symbols, and the line across them.
  for (let k = -1; k <= 1; k++) {
    const x = k * 0.215
    m.box('homesGlowSoft', [x - 0.1, 0.92, 0.1], [x + 0.1, 1.3, 0.112], WHITE, { skip: 'bdulr' })
    for (let r = 0; r < 3; r++) {
      const y = 0.985 + r * 0.125, s = 0.045
      m.face(['glowRed', 'glowGold', 'glowTeal'][(r + k + 4) % 3], [[x - s, y, 0.118], [x, y - s, 0.118], [x + s, y, 0.118], [x, y + s, 0.118]], WHITE, { normals: [0, 1, 2, 3].map(() => [0, 0, 1]) })
    }
  }
  m.box('glowRed', [-0.33, 1.106, 0.12], [0.33, 1.114, 0.124], WHITE, { skip: 'bdulr' })
  m.box(look.art, [-0.32, 1.35, 0.1], [0.32, 1.52, 0.115], WHITE, { skip: 'bdulr' })
  // A lit half-moon on top.
  m.cyl('exteriorMetal', [0, 1.56, -0.14], 0.4, 0.2, GOLD, { axis: 'z', seg: 8, arc: [180, 360] })
  m.cyl(look.top, [0, 1.58, 0.06], 0.3, 0.012, WHITE, { axis: 'z', seg: 8, arc: [180, 360], caps: 'top' })
}

/** Its stool: a round seat with a low back. */
function stool(m, seat) {
  m.cyl('exteriorMetal', [0, 0, 0], 0.2, 0.03, GOLD, { seg: 8, caps: 'top' })
  m.cyl('exteriorMetal', [0, 0.03, 0], 0.035, 0.53, GOLD, { seg: 5, caps: 'none' })
  m.cyl('satin', [0, 0.56, 0], 0.2, 0.09, seat, { seg: 8, r2: 0.22, caps: 'top' })
  m.box('satin', [-0.17, 0.68, -0.22], [0.17, 0.96, -0.17], seat)
}

const MIAMI = { art: 'exteriorRoomRose', glow: 'glowPink', top: 'glowTeal', seat: '#c2246c' }
const NILE = { art: 'exteriorRoomGold', glow: 'glowGold', top: 'glowOrange', seat: '#7a5a1c' }
/** One cabinet and its stool, `gap` metres in front of it. */
const seatAt = (m, look, at, ry, gap) => m.group({ at, ry }, () => {
  cabinet(m, look)
  m.group({ at: [0, 0, gap], ry: 180 }, () => stool(m, look.seat))
})

/** The lobby: five Miami cabinets along the left, five Nile along the right. */
export function slotsLobby(m) {
  for (let i = 0; i < 5; i++) {
    const z = -0.4 - i * 1.45
    seatAt(m, MIAMI, [-7.15, 0, z], 90, 1.3)
    seatAt(m, NILE, [7.15, 0, z], -90, 1.3)
  }
}
/** The high limit room: two of each. */
export function slotsVip(m) {
  for (let i = 0; i < 4; i++) seatAt(m, i < 2 ? MIAMI : NILE, [-6.4, 0, -1.2 - i * 1.7], 90, 1.2)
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
