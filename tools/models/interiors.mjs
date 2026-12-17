// The inside of each level: the red and black entrance hall, the basement club, the apartments and the roof.
// Each is made with its own floor at y = 0 and put at its level by plot.js; the solids are given where they really are.
import { IN, LIFT, POOL, BUTTONS, BUTTON_X, STAIRS, TABLE, BOARD, LEVEL, HIGH, THICK, SKIN as g } from './layout.mjs'

const WHITE = '#ffffff', BLACK = '#17171c', COAL = '#26262d', RED = '#8f1220', GOLD = '#e6bd5e', PINK = '#f79ac0', TEAL = '#4fd2c6', GLASS = '#9fe6e6'

/** Helpers for one level, whose floor is dy up. */
function kit(m, solid, dy = 0) {
  const S = (x0, y0, z0, x1, y1, z1, clear) => solid(x0, y0 + dy, z0, x1, y1 + dy, z1, clear)
  const k = {
    S,
    /** Something you bump into: a solid, and a box drawn a little fatter round it. */
    lump(mat, x0, y0, z0, x1, y1, z1, col, o) { S(x0, y0, z0, x1, y1, z1); m.box(mat, [x0 - g, y0, z0 - g], [x1 + g, y1 + g, z1 + g], col, o) },
    /** A sheet of glass you bump into. */
    pane(x0, y0, z0, x1, y1, z1, col = GLASS) { S(x0, y0, z0, x1, y1, z1, true); m.box('glass', [x0, y0, z0], [x1, y1, z1], col) },
    /** Thin panels over the tower's inner walls: left, right, back, and the front too if asked. */
    liner(mat, col, y0, y1, front = false, d = 0.06) {
      m.box(mat, [IN.x0, y0, IN.z0], [IN.x0 + d, y1, IN.z1], col)
      m.box(mat, [IN.x1 - d, y0, IN.z0], [IN.x1, y1, IN.z1], col)
      m.box(mat, [IN.x0, y0, IN.z0], [IN.x1, y1, IN.z0 + d], col)
      if (front) m.box(mat, [IN.x0, y0, IN.z1 - d], [IN.x1, y1, IN.z1], col)
    },
    /** A sofa on the floor between two corners, its back along one side: 'f' +z, 'b' -z, 'l' -x, 'r' +x. */
    sofa(x0, z0, x1, z1, back, col, y = 0) {
      S(x0, y, z0, x1, y + 0.45, z1)
      m.box('paint', [x0, y, z0], [x1, y + 0.15, z1], BLACK)
      m.box('fabric', [x0, y + 0.15, z0], [x1, y + 0.45, z1], col)
      const t = 0.25, across = back === 'f' || back === 'b'
      const b = back === 'f' ? [x0, z1 - t, x1, z1] : back === 'b' ? [x0, z0, x1, z0 + t] : back === 'l' ? [x0, z0, x0 + t, z1] : [x1 - t, z0, x1, z1]
      m.box('fabric', [b[0], y + 0.45, b[1]], [b[2], y + 0.88, b[3]], col)
      for (const end of [0, 1]) {
        if (across) m.box('fabric', [end ? x1 - 0.2 : x0, y + 0.45, z0], [end ? x1 : x0 + 0.2, y + 0.66, z1], col)
        else m.box('fabric', [x0, y + 0.45, end ? z1 - 0.2 : z0], [x1, y + 0.66, end ? z1 : z0 + 0.2], col)
      }
    },
    /** A round stool. */
    stool(x, z, col, y = 0, high = 0.72) {
      m.cyl('chrome', [x, y, z], 0.17, 0.03, '#e8eef2', { seg: 10 })
      m.cyl('chrome', [x, y + 0.03, z], 0.03, high - 0.03, '#e8eef2', { seg: 6, caps: 'none' })
      m.cyl('fabric', [x, y + high, z], 0.19, 0.08, col, { seg: 12 })
    },
    /** The elevator's room: its walls, its light, and the panel of six buttons on the back wall. high: floor to ceiling. */
    lift(high, col, wall = col) {
      m.box('stucco', [LIFT.x0 - 0.3 - g, 0, LIFT.z0], [LIFT.x0, high, LIFT.z1 + g], wall)
      m.box('brushed', [LIFT.x0, 0, LIFT.z0], [LIFT.x1, high, LIFT.z0 + 0.05], col)
      m.box('brushed', [LIFT.x0, 0, LIFT.z0], [LIFT.x0 + 0.05, high, LIFT.z1], col)
      m.box('brushed', [LIFT.x1 - 0.05, 0, LIFT.z0], [LIFT.x1, high, LIFT.z1], col)
      m.box('paint', [LIFT.x0, high - 0.03, LIFT.z0], [LIFT.x1, high - 0.01, LIFT.z1], COAL, { skip: 'u' })
      m.box('glowWhite', [LIFT.x0 + 0.5, high - 0.05, LIFT.z0 + 0.5], [LIFT.x1 - 0.5, high - 0.03, LIFT.z1 - 0.5], WHITE, { skip: 'u' })
      m.box('gloss', [BUTTON_X(0) - 0.25, 0.85, LIFT.z0 + 0.05], [BUTTON_X(5) + 0.25, 1.5, LIFT.z0 + 0.08], BLACK)
      BUTTONS.forEach(([, mat], i) => m.box(mat, [BUTTON_X(i) - 0.11, 1.05, LIFT.z0 + 0.08], [BUTTON_X(i) + 0.11, 1.3, LIFT.z0 + 0.1], WHITE))
      m.box('fabric', [LIFT.x0 + 0.3, 0.02, LIFT.z0 + 0.3], [LIFT.x1 - 0.3, 0.03, LIFT.z1 - 0.2], RED, { skip: 'd' })
    },
    /** A row of bottles, lit from within. */
    bottles(x, y, z0, z1, mats, seed = 0) {
      const n = Math.floor((z1 - z0) / 0.3)
      for (let i = 0; i < n; i++) m.cyl(mats[(i + seed) % mats.length], [x, y, z0 + 0.15 + i * 0.3], 0.045, 0.2 + ((i * 7 + seed * 3) % 4) * 0.03, WHITE, { seg: 6 })
    },
  }
  return k
}

/** The entrance hall: black marble and red walls, twin stairs up the sides to a gallery, the desk under a chandelier. */
export function lobby(m, solid) {
  const k = kit(m, solid), H = HIGH.lobby, { steps, rise, tread, wide, from, top } = STAIRS, back = from - steps * tread, under = top - THICK
  k.liner('marble', BLACK, 0, 1.1)
  k.liner('stucco', RED, 1.1, H)
  k.liner('chrome', GOLD, 1.08, 1.14, false, 0.08)
  m.box('gloss', [IN.x0, H - 0.06, IN.z0], [IN.x1, H - 0.02, IN.z1], BLACK, { skip: 'u' })
  for (const x of [-5.4, 0, 5.4]) for (const z of [-6.6, -3, 0.4]) {
    m.box('chrome', [x - 0.9, H - 0.09, z - 0.9], [x + 0.9, H - 0.06, z + 0.9], GOLD, { skip: 'u' })
    m.box('glowWarm', [x - 0.8, H - 0.1, z - 0.8], [x + 0.8, H - 0.09, z + 0.8], WHITE, { skip: 'u' })
  }
  // The red carpet from the door to the desk, edged in gold, and gold columns on the walls.
  m.box('fabric', [-1.3, 0.03, -7.4], [1.3, 0.045, 1.9], RED, { skip: 'd' })
  for (const s of [-1, 1]) m.box('chrome', [s * 1.36 - 0.03, 0.03, -7.4], [s * 1.36 + 0.03, 0.05, 1.9], GOLD, { skip: 'd' })
  for (const s of [-1, 1]) for (const z of [-2.9, -0.5, 1.6]) m.box('chrome', [s * 8.64 - 0.1, 0, z - 0.15], [s * 8.64 + 0.1, H - 0.06, z + 0.15], GOLD)

  // The twin stairs: black marble, a red runner, a line of light under each step.
  for (const s of [-1, 1]) {
    const xa = s < 0 ? IN.x0 : IN.x1 - wide, xb = xa + wide, mid = (xa + xb) / 2
    for (let i = 0; i < steps; i++) {
      const z1 = from - i * tread, z0 = z1 - tread, y = rise * (i + 1)
      solid(xa, 0, z0, xb, y, z1)
      m.box('marble', [xa - g, 0, z0 - g], [xb + g, y + 0.01, z1 + g], BLACK)
      m.box('fabric', [mid - 0.5, y + 0.01, z0], [mid + 0.5, y + 0.02, z1 + g], RED, { skip: 'd' })
      m.box('glowGold', [xa, y - 0.05, z1 + g], [xb, y - 0.02, z1 + g + 0.012], WHITE)
    }
    // A gold rail up the open side, on posts.
    const x = s < 0 ? xb : xa
    for (let i = 0; i <= steps; i += 2) m.box('chrome', [x - 0.03, i ? rise * i : 0, from - i * tread - 0.03], [x + 0.03, rise * i + 1, from - i * tread + 0.03], GOLD)
    m.loft('chrome', [[from, 1], [back, top + 1]].map(([z, y]) => [[x - 0.03, y - 0.03, z], [x + 0.03, y - 0.03, z], [x + 0.03, y + 0.03, z], [x - 0.03, y + 0.03, z]]), GOLD)
  }

  // The gallery: a landing at the head of each stair, and a bridge between them along the back wall.
  const lift = LIFT.x0 - 0.3, mirror = -LIFT.x0
  solid(IN.x0, 0, IN.z0, mirror, top, back, true)
  m.box('marble', [IN.x0, 0, IN.z0], [mirror + g, top - 0.2, back + g], BLACK)
  m.box('chrome', [mirror - 1.5, 0, back + g], [mirror - 0.3, 2.05, back + g + 0.03], GOLD)
  m.box('gloss', [mirror - 1.44, 0, back + g + 0.03], [mirror - 0.36, 1.99, back + g + 0.04], BLACK)
  // The landing over the elevator and the bridge are solid as deep as a floor is (see THICK), with room to walk beneath.
  solid(lift, 0, LIFT.z0, LIFT.x0, under, LIFT.z1)
  solid(lift, under, IN.z0, IN.x1, top, back, true)
  solid(mirror, under, IN.z0, lift, top, -10, true)
  const slab = (x0, z0, x1, z1) => {
    m.box('marble', [x0, top - 0.2, z0], [x1, top - 0.015, z1], BLACK)
    m.box('fabric', [x0 + 0.15, top - 0.015, z0 + 0.15], [x1 - 0.15, top - 0.005, z1 - 0.15], RED, { skip: 'd' })
    m.box('glowGold', [x0, top - 0.2, z1], [x1, top - 0.16, z1 + 0.012], WHITE)
  }
  slab(IN.x0, IN.z0, mirror + g, back + g)
  slab(lift - g, IN.z0, IN.x1, back + g)
  slab(mirror, IN.z0, lift, -10)
  const rail = (x0, z0, x1, z1) => {
    k.pane(x0, top, z0, x1, top + 1, z1)
    m.box('chrome', [x0 - 0.02, top + 1, z0 - 0.02], [x1 + 0.02, top + 1.05, z1 + 0.02], GOLD)
  }
  rail(mirror, -10.08, lift, -10)
  rail(IN.x0 + wide, back - 0.08, mirror, back)
  rail(mirror - 0.08, -10, mirror, back - 0.08)
  rail(lift, back - 0.08, IN.x1 - wide, back)
  rail(lift, -10, lift + 0.08, back - 0.08)
  k.sofa(-8.5, -11.2, -6.4, -10.3, 'b', RED, top)
  k.sofa(6.2, -11.2, 8.3, -10.3, 'b', RED, top)

  // The elevator, under the right-hand landing. Its doorway is beside the foot of the stair's last step.
  k.lift(under, GOLD, BLACK)
  m.box('marble', [lift - g, under, LIFT.z0], [IN.x1, top - 0.2, LIFT.z1 + 0.1], BLACK)
  m.box('glowGold', [LIFT.x0, under + 0.04, LIFT.z1 + 0.11], [IN.x1 - wide, under + 0.1, LIFT.z1 + 0.13], WHITE)

  // The wall behind the desk: red, framed in gold, with a setting sun in lights.
  m.box('fabric', [-4.4, 0.15, IN.z0 + 0.06], [4.4, 2.05, IN.z0 + 0.09], RED)
  for (const [x0, y0, x1, y1] of [[-4.5, 0.1, 4.5, 0.16], [-4.5, 2.04, 4.5, 2.1], [-4.5, 0.1, -4.44, 2.1], [4.44, 0.1, 4.5, 2.1]]) m.box('chrome', [x0, y0, IN.z0 + 0.06], [x1, y1, IN.z0 + 0.11], GOLD)
  m.cyl('glowGold', [0, 1.2, IN.z0 + 0.09], 0.62, 0.03, WHITE, { axis: 'z', seg: 20, arc: [180, 360] })
  for (let i = 0; i < 4; i++) m.box('glowPink', [-0.95 + i * 0.12, 0.62 - i * 0.14 + 0.42, IN.z0 + 0.09], [0.95 - i * 0.12, 0.68 - i * 0.14 + 0.42, IN.z0 + 0.12], WHITE)
  // The desk: black marble, a gold top, a red light beneath it.
  k.lump('marble', -2.6, 0, -8.5, 2.6, 1.08, -7.7, BLACK)
  m.box('chrome', [-2.7, 1.11, -8.6], [2.7, 1.15, -7.6], GOLD)
  m.box('glowRed', [-2.6, 0.96, -7.67], [2.6, 1.02, -7.655], WHITE)
  for (const x of [-1.9, -0.95, 0, 0.95, 1.9]) m.box('chrome', [x - 0.02, 0.1, -7.67], [x + 0.02, 0.9, -7.655], GOLD)
  m.cyl('glowWarm', [1.9, 1.15, -8.1], 0.1, 0.3, WHITE, { seg: 8, r2: 0.16 })
  m.box('chrome', [-2.1, 1.15, -8.2], [-1.7, 1.18, -7.95], GOLD)
  m.ball('chrome', [-1.9, 1.22, -8.07], 0.045, GOLD, { seg: 8, rings: 5 })

  // The chandelier: three rings of lights on a gold stem.
  m.cyl('chrome', [0, H - 2.9, -3], 0.04, 2.85, GOLD, { seg: 6 })
  for (const [r, y, n] of [[1.9, H - 2.85, 20], [1.35, H - 2.4, 14], [0.8, H - 1.95, 9]]) {
    m.cyl('chrome', [0, y, -3], r + 0.02, 0.05, GOLD, { seg: 24, caps: 'none' })
    for (let i = 0; i < n; i++) m.ball('glowWarm', [Math.cos(i * 2 * Math.PI / n) * r, y - 0.1, -3 + Math.sin(i * 2 * Math.PI / n) * r], 0.085, WHITE, { seg: 6, rings: 4 })
  }
  // Sofas by the glass, each with a low table.
  for (const s of [-1, 1]) {
    k.sofa(s < 0 ? -8.5 : 7.6, -2.3, s < 0 ? -7.6 : 8.5, 0.9, s < 0 ? 'l' : 'r', RED)
    m.cyl('marble', [s * 6.6, 0, -0.7], 0.45, 0.4, BLACK, { seg: 14 })
    m.cyl('chrome', [s * 6.6, 0.4, -0.7], 0.47, 0.03, GOLD, { seg: 14 })
  }
}

/** A loudspeaker, its cones facing -z. */
function speaker(m, x, y, z, w, h, d, cones) {
  m.box('paint', [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], '#0c0c0f')
  m.box('grille', [x - w / 2 + 0.05, y + 0.05, z - d / 2 - 0.012], [x + w / 2 - 0.05, y + h - 0.05, z - d / 2], '#3a3a42', { skip: 'f' })
  const r = Math.min(w * 0.4, h / cones * 0.42)
  for (let i = 0; i < cones; i++) {
    const cy = y + h * (i + 0.5) / cones
    m.group({ at: [x, cy, z - d / 2 - 0.012], rx: -90 }, () => {
      m.cyl('chrome', [0, 0, 0], r, 0.02, '#d9dde2', { seg: 16 })
      m.cyl('paint', [0, 0.02, 0], r * 0.9, 0.012, '#18181c', { seg: 16 })
      m.ball('satin', [0, 0.03, 0], [r * 0.34, r * 0.16, r * 0.34], WHITE, { seg: 10, rings: 4, from: 0 })
    })
  }
}

/** The club: black and white, a wall of loudspeakers round the DJ, a long bar, the games room and a screen to sit at. */
export function club(m, solid) {
  const y = LEVEL.club, k = kit(m, solid, y), H = 4.6
  k.liner('concrete', '#34343c', 0, H, true)
  m.box('gloss', [IN.x0, 0, IN.z0], [IN.x1, 0.02, IN.z1], '#0e0e12', { skip: 'd' })
  m.box('paint', [IN.x0, H - 0.06, IN.z0], [IN.x1, H - 0.02, IN.z1], '#08080a', { skip: 'u' })
  for (const z of [-9.8, -6.4]) m.box('glowWhite', [-6.5, H - 0.08, z - 0.04], [4.8, H - 0.06, z + 0.04], WHITE, { skip: 'u' })
  for (const [x0, x1] of [[IN.x0, -4], [4, IN.x1]]) m.box('glowWhite', [x0 + 0.3, 0.02, 1.8], [x1 - 0.3, 0.06, 1.84], WHITE)

  // The dance floor: black tiles with lines of white light between them.
  for (let i = 0; i <= 8; i++) m.box('glowWhite', [-4 + i - 0.02, 0.02, -5.6], [-4 + i + 0.02, 0.028, -0.8], WHITE, { skip: 'd' })
  for (let i = 0; i <= 4; i++) m.box('glowWhite', [-4, 0.02, -5.6 + i * 1.2 - 0.02], [4, 0.028, -5.6 + i * 1.2 + 0.02], WHITE, { skip: 'd' })
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) m.box('gloss', [-4 + i + 0.02, 0.02, -5.6 + j * 1.2 + 0.02], [-3 + i - 0.02, 0.026, -4.4 + j * 1.2 - 0.02], '#f4f4f4', { skip: 'd' })

  // The stage and the DJ's booth: white bars of light down its front, two decks, a mixer.
  solid(-5, y, -0.6, 5, y + 0.3, IN.z1)
  m.box('paint', [-5 - g, 0, -0.6 - g], [5 + g, 0.3 + g, IN.z1], '#0b0b0e')
  m.box('glowWhite', [-5, 0.22, -0.65], [5, 0.27, -0.635], WHITE)
  k.lump('paint', -1.7, 0.3, 0.1, 1.7, 1.3, 0.85, '#0b0b0e')
  for (let i = 0; i < 9; i++) m.box('glowWhite', [-1.5 + i * 0.36, 0.42, 0.055], [-1.34 + i * 0.36, 1.2, 0.07], WHITE)
  for (const s of [-1, 1]) {
    m.cyl('brushed', [s * 0.95, 1.33, 0.48], 0.3, 0.05, '#c9ccd2', { seg: 20 })
    m.cyl('paint', [s * 0.95, 1.38, 0.48], 0.24, 0.012, '#111114', { seg: 20 })
    m.cyl('glowWhite', [s * 0.95, 1.39, 0.48], 0.07, 0.01, WHITE, { seg: 10 })
  }
  m.box('brushed', [-0.35, 1.33, 0.2], [0.35, 1.4, 0.76], '#3a3a42')
  for (let i = 0; i < 4; i++) m.box('glowWhite', [-0.26 + i * 0.16, 1.4, 0.3], [-0.2 + i * 0.16, 1.412, 0.6], WHITE)
  // Four tall stacks on the stage, four bass bins on the floor beside it, and two more hung from the roof.
  for (const x of [-4.4, -3.1, 3.1, 4.4]) { speaker(m, x, 0.3, 1.25, 1.1, 3.5, 0.9, 3); solid(x - 0.55, y + 0.3, 0.8, x + 0.55, y + 3.8, 1.7) }
  for (const x of [-7.8, -6.3, 6.3, 7.8]) { speaker(m, x, 0, 1.25, 1.3, 1.3, 1.1, 1); solid(x - 0.65, y, 0.7, x + 0.65, y + 1.3, 1.8) }
  for (const x of [-6.3, 6.3]) speaker(m, x, 1.3, 1.3, 1.2, 1.3, 0.9, 2)
  for (const x of [-2, 2]) { speaker(m, x, 2.9, -0.9, 0.7, 1.5, 0.5, 3); m.box('chrome', [x - 0.03, 4.4, -0.95], [x + 0.03, H, -0.85], '#888') }
  // The wall of light behind the booth, and a truss of white lamps over the stage.
  for (let i = 0; i < 7; i++) m.box('paint', [-2.1 + i * 0.7 - 0.2, 0.3, 1.78], [-2.1 + i * 0.7 + 0.2, 4.2, 1.83], '#0b0b0e')
  m.box('brushed', [-5, 4.15, -0.5], [5, 4.25, -0.4], '#9a9da3')
  for (let i = 0; i < 6; i++) { m.cyl('paint', [-4.4 + i * 1.76, 3.95, -0.45], 0.13, 0.2, '#0b0b0e', { seg: 10 }); m.cyl('glowWhite', [-4.4 + i * 1.76, 3.93, -0.45], 0.1, 0.02, WHITE, { seg: 10 }) }

  // The bar along the left wall: a black counter lit white from below, shelves of bottles, stools.
  k.lump('paint', -7.5, 0, -10.6, -6.9, 1.08, -5.2, '#0b0b0e')
  m.box('marble', [-7.6, 1.11, -10.7], [-6.75, 1.15, -5.1], WHITE)
  m.box('glowWhite', [-6.87, 0.06, -10.6], [-6.855, 0.12, -5.2], WHITE)
  m.box('glowWhite', [-6.87, 0.98, -10.6], [-6.855, 1.04, -5.2], WHITE)
  m.box('paint', [IN.x0 + 0.06, 0, -10.8], [IN.x0 + 0.4, 3, -5], '#0b0b0e')
  for (let row = 0; row < 3; row++) {
    m.box('glowWhite', [IN.x0 + 0.4, 1.2 + row * 0.5, -10.7], [IN.x0 + 0.62, 1.23 + row * 0.5, -5.1], WHITE)
    k.bottles(IN.x0 + 0.5, 1.23 + row * 0.5, -10.7, -5.1, ['glass', 'glowWhite', 'chrome', 'glass'], row)
  }
  for (let i = 0; i < 6; i++) k.stool(-6.35, -10.2 + i * 0.92, i % 2 ? WHITE : '#22222a')

  // The screen wall and its sofas. The picture itself is put there by plot.js.
  m.box('paint', [-3.6, 0.9, IN.z0 + 0.06], [0.8, 3.3, IN.z0 + 0.14], '#060608')
  m.box('glowWhite', [-3.6, 0.82, IN.z0 + 0.06], [0.8, 0.86, IN.z0 + 0.16], WHITE)
  k.sofa(-3.6, -8.6, 0.8, -7.7, 'f', '#e9e9ee')
  k.sofa(-5.2, -10.6, -4.3, -8.9, 'l', '#e9e9ee')
  m.box('gloss', [-2.3, 0, -9.9], [-0.5, 0.35, -9.2], '#0b0b0e')
  m.box('glowWhite', [-2.3, 0.35, -9.9], [-0.5, 0.36, -9.2], WHITE, { skip: 'd' })

  // The games room: a dark red carpet, the pool table's lamp, the dartboard's throwing line.
  m.box('fabric', [2.2, 0.02, -8.3], [IN.x1 - 0.06, 0.03, -1.3], '#5a0f18', { skip: 'd' })
  solid(TABLE.x - TABLE.hw - 0.2, y, TABLE.z - TABLE.hl - 0.2, TABLE.x + TABLE.hw + 0.2, y + TABLE.top + 0.06, TABLE.z + TABLE.hl + 0.2)
  m.box('paint', [TABLE.x - 0.5, 2.5, TABLE.z - 1.1], [TABLE.x + 0.5, 2.62, TABLE.z + 1.1], '#0b0b0e')
  m.box('glowWhite', [TABLE.x - 0.44, 2.48, TABLE.z - 1.04], [TABLE.x + 0.44, 2.5, TABLE.z + 1.04], WHITE, { skip: 'u' })
  for (const z of [-0.8, 0.8]) m.box('chrome', [TABLE.x - 0.01, 2.62, TABLE.z + z - 0.01], [TABLE.x + 0.01, H - 0.06, TABLE.z + z + 0.01], '#999')
  m.box('glowWhite', [BOARD.x - 2.4, 0.03, BOARD.z - 0.5], [BOARD.x - 2.34, 0.036, BOARD.z + 0.5], WHITE, { skip: 'd' })

  k.lift(H, '#2c2c33', '#34343c')
  m.box('glowWhite', [LIFT.x0, 2.6, LIFT.z1], [LIFT.x1, 2.66, LIFT.z1 + 0.02], WHITE)
}

/** The looks of the three apartments. */
export const HOMES = {
  a: { wall: '#fff3e6', floorMat: 'wood', floor: '#d9a878', sofa: '#f08f7a', accent: '#ff6f91', cabinet: '#fafafa', counter: '#fff6ee', bed: '#fff', wood: '#b98a5e' },
  b: { wall: '#f2fbfa', floorMat: 'tile', floor: '#eef3f2', sofa: '#3fbfb3', accent: '#19c9bb', cabinet: '#2e9c94', counter: '#ffffff', bed: '#fff', wood: '#c9a27a' },
  ph: { wall: '#2a2a31', floorMat: 'marble', floor: '#4a4650', sofa: '#f4f1ea', accent: '#e6bd5e', cabinet: '#17171c', counter: '#ffffff', bed: '#f4f1ea', wood: '#3a2d26' },
}

/** One apartment: an open kitchen and living room on the glass, a master bedroom and its bathroom behind, and the elevator's lobby. */
export function apartment(m, solid, y, P) {
  const k = kit(m, solid, y), H = 3.6, wall = (x0, z0, x1, z1) => k.lump('stucco', x0, 0, z0, x1, H, z1, P.wall)
  k.liner('stucco', P.wall, 0, H)
  m.box(P.floorMat, [IN.x0, 0, IN.z0], [IN.x1, 0.02, IN.z1], P.floor, { skip: 'd' })
  for (const x of [-6.5, -2.2, 2.2, 6.5]) for (const z of [-9.5, -4, -0.5]) m.box('glowWarm', [x - 0.12, H - 0.012, z - 0.12], [x + 0.12, H - 0.004, z + 0.12], WHITE, { skip: 'u' })

  // The walls: bedroom and bathroom behind the living room, a door into each, and the bathroom's side of the elevator.
  wall(IN.x0, -6.3, -3.3, -6)
  wall(-2.1, -6.3, LIFT.x0, -6)
  m.box('stucco', [-3.3, 2.3, -6.3 - g], [-2.1, H, -6 + g], P.wall)
  wall(-1.5, IN.z0, -1.2, -8.2)
  wall(-1.5, -7, -1.2, -6.3)
  m.box('stucco', [-1.5 - g, 2.3, -8.2], [-1.2 + g, H, -7], P.wall)
  wall(LIFT.x0 - 0.3, LIFT.z1, LIFT.x0, -6.3)

  // The elevator's lobby: glass on to the apartment, so it can be seen before anything is paid, and the door plot.js locks.
  k.lift(H, P.accent, P.wall)
  k.pane(LIFT.x0, 0, LIFT.z1, 6.2, H, LIFT.z1 + 0.08)
  k.pane(7.4, 0, LIFT.z1, IN.x1, H, LIFT.z1 + 0.08)
  m.box('glass', [6.2, 2.3, LIFT.z1], [7.4, H, LIFT.z1 + 0.08], GLASS)
  for (const x of [6.2, 7.4]) m.box('chrome', [x - 0.04, 0, LIFT.z1 - 0.02], [x + 0.04, 2.3, LIFT.z1 + 0.1], P.accent)
  m.box('chrome', [6.16, 2.3, LIFT.z1 - 0.02], [7.44, 2.38, LIFT.z1 + 0.1], P.accent)

  // The kitchen: units and a tall fridge along the right wall, a marble island with stools and three lamps over it.
  k.lump('gloss', 8.05, 0, -7.4, IN.x1 - 0.06, 0.92, -1.6, P.cabinet)
  m.box('marble', [8, 0.95, -7.42], [IN.x1 - 0.06, 0.99, -1.58], P.counter)
  m.box('gloss', [8.3, 1.6, -6.4], [IN.x1 - 0.06, 2.4, -1.6], P.cabinet)
  m.box('glowWarm', [8.3, 1.57, -6.4], [8.62, 1.6, -1.6], WHITE, { skip: 'u' })
  k.lump('brushed', 7.95, 0, -8.35, IN.x1 - 0.06, 2.1, -7.45, '#cfd3d8')
  m.box('chrome', [7.9, 0.5, -7.95], [7.93, 1.7, -7.9], '#f0f0f0')
  m.box('gloss', [8.15, 0.99, -4.6], [8.6, 1, -3.8], '#111114')
  for (const z of [-4.4, -4]) m.cyl('glowOrange', [8.37, 1, z], 0.1, 0.004, WHITE, { seg: 10 })
  m.box('chrome', [8.15, 0.985, -3.2], [8.6, 0.995, -2.5], '#dfe3e8')
  m.cyl('chrome', [8.55, 0.99, -2.85], 0.02, 0.28, '#dfe3e8', { seg: 6 })
  k.lump('gloss', 5, 0, -6.4, 6, 0.92, -3.6, P.cabinet)
  m.box('marble', [4.85, 0.95, -6.5], [6.1, 1, -3.5], P.counter)
  for (const z of [-5.9, -5, -4.1]) {
    k.stool(4.55, z, P.accent)
    m.box('chrome', [5.49, 2.3, z - 0.01], [5.51, H, z + 0.01], '#999')
    m.cyl('glowWarm', [5.5, 2.1, z], 0.13, 0.22, WHITE, { seg: 10, r2: 0.05 })
  }

  // The living room: a rug, a corner sofa, a table, and the screen on the bedroom wall.
  m.box('fabric', [-3, 0.02, -4.9], [2.4, 0.03, -1], P.accent, { skip: 'd' })
  k.sofa(-2.4, -1.9, 1.8, -0.9, 'f', P.sofa)
  k.sofa(1.8, -3.6, 2.8, -0.9, 'r', P.sofa)
  m.box('gloss', [-1.1, 0, -3.5], [0.5, 0.36, -2.7], P.cabinet)
  m.box('marble', [-1.15, 0.36, -3.55], [0.55, 0.4, -2.65], P.counter)
  k.lump('wood', -1.7, 0, -5.97, 1.3, 0.45, -5.55, P.wood)
  m.box('paint', [-1.5, 0.75, -5.97], [1.1, 2.2, -5.9], '#0a0a0c')
  m.box('screen', [-1.44, 0.81, -5.9], [1.04, 2.14, -5.89], '#8fd0ff')
  // A table by the glass, with four chairs.
  k.lump('wood', 4, 0.7, -1.1, 6.2, 0.76, 0, P.wood)
  for (const x of [4.2, 6]) m.box('wood', [x - 0.05, 0, -0.6], [x + 0.05, 0.7, -0.5], P.wood)
  for (const x of [4.6, 5.6]) for (const s of [-1, 1]) {
    const z = -0.55 + s * 0.85
    m.box('fabric', [x - 0.22, 0.42, z - 0.22], [x + 0.22, 0.48, z + 0.22], P.sofa)
    m.box('fabric', [x - 0.22, 0.48, z + s * 0.17], [x + 0.22, 0.95, z + s * 0.22], P.sofa)
    for (const dx of [-0.19, 0.19]) for (const dz of [-0.19, 0.19]) m.box('chrome', [x + dx - 0.015, 0, z + dz - 0.015], [x + dx + 0.015, 0.42, z + dz + 0.015], '#bbb')
  }

  // The master bedroom: a wide bed against the back wall, a lamp each side, a mirrored wardrobe, a rug.
  m.box('fabric', [-8, 0.02, -10.6], [-3.6, 0.03, -7.6], P.accent, { skip: 'd' })
  k.lump('wood', -7.3, 0, -11.4, -4.9, 0.3, -9, P.wood)
  m.box('fabric', [-7.25, 0.33, -11.3], [-4.95, 0.58, -9.05], P.bed)
  m.box('fabric', [-7.25, 0.58, -10.2], [-4.95, 0.62, -9.05], P.accent)
  for (const x of [-6.7, -5.5]) m.box('fabric', [x - 0.45, 0.58, -11.25], [x + 0.45, 0.72, -10.7], WHITE)
  m.box('fabric', [-7.5, 0.3, -11.44], [-4.7, 1.5, -11.3], P.sofa)
  for (const x of [-7.9, -4.3]) {
    m.box('wood', [x - 0.25, 0, -11.4], [x + 0.25, 0.5, -10.9], P.wood)
    m.cyl('chrome', [x, 0.5, -11.15], 0.03, 0.25, '#ccc', { seg: 6 })
    m.cyl('glowWarm', [x, 0.75, -11.15], 0.14, 0.22, WHITE, { seg: 10, r2: 0.09 })
  }
  k.lump('mirror', IN.x0 + 0.06, 0, -8.6, IN.x0 + 0.7, 2.4, -6.5, '#9fb6c0')
  m.box('gloss', [-3.4, 0.9, IN.z0 + 0.06], [-2, 1.9, IN.z0 + 0.09], P.accent)

  // The bathroom: tiles, two basins under a lit mirror, a walk-in shower behind glass, a bath.
  m.box('tile', [-1.2, 0.02, IN.z0], [LIFT.x0 - 0.3, 0.03, -6.3], '#dfeaf0', { skip: 'd' })
  k.lump('gloss', -0.8, 0, IN.z0 + 0.06, 2.4, 0.85, -10.9, P.cabinet)
  m.box('marble', [-0.85, 0.88, IN.z0 + 0.06], [2.45, 0.92, -10.85], P.counter)
  for (const x of [0, 1.6]) {
    m.ball('satin', [x, 0.93, -11.15], [0.26, 0.1, 0.18], WHITE, { seg: 12, rings: 4, from: 0 })
    m.cyl('chrome', [x, 0.92, -11.38], 0.018, 0.22, '#e8eef2', { seg: 6 })
  }
  m.box('mirror', [-0.6, 1.2, IN.z0 + 0.06], [2.2, 2.3, IN.z0 + 0.08], '#b7ccd4')
  m.box('glowWhite', [-0.6, 2.3, IN.z0 + 0.06], [2.2, 2.36, IN.z0 + 0.1], WHITE)
  m.box('tile', [3.3, 0.03, IN.z0], [LIFT.x0 - 0.3, 0.06, -9.4], '#7fd6e6', { skip: 'd' })
  m.box('tile', [3.3, 0, IN.z0 + 0.06], [LIFT.x0 - 0.3 - g, 2.6, IN.z0 + 0.08], '#7fd6e6')
  k.pane(3.25, 0, IN.z0, 3.31, 2.2, -10)
  m.box('chrome', [4.28, 2.25, -11.4], [4.32, 2.29, -10.6], '#e8eef2')
  m.cyl('chrome', [4.3, 2.2, -10.6], 0.16, 0.04, '#e8eef2', { seg: 12 })
  k.lump('satin', 1.3, 0, -7.7, 3.1, 0.6, -6.75, WHITE)
  m.box('water', [1.4, 0.5, -7.6], [3, 0.62, -6.85], '#bfefff', { skip: 'd' })
  m.cyl('chrome', [1.5, 0.63, -7.22], 0.02, 0.25, '#e8eef2', { seg: 6 })
  m.box('satin', [4.25, 0, -6.95], [4.75, 0.42, -6.35], WHITE)
  m.box('satin', [4.25, 0.42, -6.5], [4.75, 0.9, -6.33], WHITE)
}

/** The roof: the pool against its glass front, the sun deck, a diving board, a bar under a pergola, and the elevator's house. */
export function roof(m, solid) {
  const y = LEVEL.deck, k = kit(m, solid, 0), tile = '#f6e7d2', aqua = '#35c3d6', p = POOL
  const f = p.floor
  m.box('tile', [IN.x0, f, IN.z0], [IN.x1, y, p.z0], tile, { skip: 'd' })
  m.box('tile', [p.x1, f, p.z0], [IN.x1, y, IN.z1], tile, { skip: 'd' })
  m.box('tile', [IN.x0, f, p.z0], [p.x0, y, IN.z1], tile, { skip: 'd' })
  // The pool: blue tiles, water to the brim, and two steps out at its back corner.
  m.box('tile', [p.x0, f, p.z0], [p.x1, f + 0.02, p.z1], aqua, { skip: 'd' })
  m.box('tile', [p.x0, f, p.z0], [p.x1, y - 0.01, p.z0 + 0.02], aqua)
  m.box('tile', [p.x0, f, p.z0], [p.x0 + 0.02, y - 0.01, p.z1], aqua)
  m.box('tile', [p.x1 - 0.02, f, p.z0], [p.x1, y - 0.01, p.z1], aqua)
  m.box('water', [p.x0 + 0.02, f + 0.02, p.z0 + 0.02], [p.x1 - 0.02, p.water, 1.96], '#27d3e0')
  for (const [z0, z1, top] of [[-2.2, -1.4, f + 0.37], [-3, -2.2, f + 0.7]]) k.lump('tile', 1.7, f, z0, 2.5 - 0.03, top - g, z1, WHITE)
  for (const x of [p.x0, p.x1]) m.box('glowTeal', [x - 0.03, y, p.z0], [x + 0.03, y + 0.02, p.z1], WHITE)
  m.box('glowTeal', [p.x0, y, p.z0 - 0.03], [p.x1, y + 0.02, p.z0 + 0.03], WHITE)
  // The diving board.
  k.lump('paint', -2.9, y, -5, -2.3, y + 0.28, -1.4, WHITE)
  for (const z of [-4.6, -3.8, -3, -2.2]) m.box('paint', [-2.93, y + 0.31, z], [-2.27, y + 0.315, z + 0.2], aqua, { skip: 'd' })
  m.box('glowPink', [-2.9, y + 0.31, -1.75], [-2.3, y + 0.32, -1.45], WHITE, { skip: 'd' })
  // Sun loungers along the back of the pool and down the right-hand deck, with two parasols.
  const lounger = (x, z, turn) => m.group({ at: [x, y, z], ry: turn }, () => {
    m.box('paint', [-0.35, 0.2, -1], [0.35, 0.28, 0.5], WHITE)
    m.face('paint', [[-0.35, 0.28, 0.5], [0.35, 0.28, 0.5], [0.35, 0.75, 1], [-0.35, 0.75, 1]], WHITE)
    m.face('fabric', [[-0.3, 0.3, 0.5], [0.3, 0.3, 0.5], [0.3, 0.77, 0.98], [-0.3, 0.77, 0.98]], PINK, { normals: [0, 1, 2, 3].map(() => [0, 1, -1]) })
    m.box('fabric', [-0.3, 0.28, -0.95], [0.3, 0.33, 0.5], PINK)
    for (const lx of [-0.3, 0.3]) for (const lz of [-0.9, 0.4]) m.box('chrome', [lx - 0.02, 0, lz - 0.02], [lx + 0.02, 0.2, lz + 0.02], '#ccc')
  })
  for (const x of [-6.6, -5.2, -0.6, 0.8]) { lounger(x, -4.6, 180); solid(x - 0.35, y, -5.6, x + 0.35, y + 0.3, -3.6) }
  for (const z of [-1.6, 0.2]) { lounger(5.2, z, -90); solid(4.2, y, z - 0.35, 6.2, y + 0.3, z + 0.35) }
  for (const [x, z] of [[-5.9, -5.4], [6.9, -0.7]]) {
    m.cyl('chrome', [x, y, z], 0.04, 2.3, '#ddd', { seg: 6 })
    m.cyl('fabric', [x, y + 2.05, z], 1.3, 0.45, TEAL, { seg: 12, r2: 0.05, capMat: 'fabric' })
  }
  // The roof bar: a white counter with a pink light, shelves on the back wall, a pergola over it.
  k.lump('stucco', -8.2, y, -10.1, -4.6, y + 1.05, -9.5, WHITE)
  m.box('marble', [-8.3, y + 1.08, -10.2], [-4.5, y + 1.12, -9.35], WHITE)
  m.box('glowPink', [-8.2, y + 0.95, -9.47], [-4.6, y + 1.01, -9.455], WHITE)
  m.box('wood', [-8.3, y, IN.z0 + 0.03], [-4.5, y + 1.1, IN.z0 + 0.4], '#c79562')
  k.S(-8.3, y, IN.z0, -4.5, y + 1.1, IN.z0 + 0.4)
  for (let i = 0; i < 12; i++) m.cyl(['glowPink', 'glowTeal', 'glowOrange', 'glowPurple'][i % 4], [-8.1 + i * 0.3, y + 1.1, IN.z0 + 0.22], 0.045, 0.22 + (i % 3) * 0.03, WHITE, { seg: 6 })
  for (let i = 0; i < 4; i++) k.stool(-7.8 + i * 0.95, -8.95, i % 2 ? PINK : TEAL, y)
  for (const [x, z] of [[-8.4, -8.6], [-4.4, -8.6]]) m.box('paint', [x - 0.06, y, z - 0.06], [x + 0.06, y + 2.5, z + 0.06], WHITE)
  for (let i = 0; i < 9; i++) m.box('paint', [-8.5 + i * 0.52, y + 2.5, -11.3], [-8.42 + i * 0.52, y + 2.6, -8.5], WHITE)
  m.box('glowTeal', [-8.5, y + 2.46, -8.56], [-4.3, y + 2.5, -8.52], WHITE)

  // The elevator's house.
  m.group({ at: [0, y, 0] }, () => kit(m, solid).lift(3, '#e9e2d6', WHITE))
}
