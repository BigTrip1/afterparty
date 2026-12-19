// The inside of each level: the red and black entrance hall, the basement club, the apartments and the roof.
// Each is made with its own floor at y = 0 and put at its level by plot.js; the solids are given where they really are.
import { IN, LIFT, POOL, BUTTONS, STAIRS, TABLE, BOARD, LEVEL, HIGH, THICK, BACK_DOOR as GATE, SKIN as g } from './layout.mjs'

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
    /** Thin panels over the tower's inner walls: left, right, back, and the front too if asked. hole cuts the back. */
    liner(mat, col, y0, y1, front = false, d = 0.06, hole = null) {
      m.box(mat, [IN.x0, y0, IN.z0], [IN.x0 + d, y1, IN.z1], col)
      m.box(mat, [IN.x1 - d, y0, IN.z0], [IN.x1, y1, IN.z1], col)
      if (!hole || y0 >= hole.y1) {
        m.box(mat, [IN.x0, y0, IN.z0], [IN.x1, y1, IN.z0 + d], col)
      } else {
        const yA = Math.min(y1, hole.y1)
        m.box(mat, [IN.x0, y0, IN.z0], [hole.x0, yA, IN.z0 + d], col)
        m.box(mat, [hole.x1, y0, IN.z0], [IN.x1, yA, IN.z0 + d], col)
        if (y1 > hole.y1) m.box(mat, [IN.x0, hole.y1, IN.z0], [IN.x1, y1, IN.z0 + d], col)
      }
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
      m.box('gloss', [6.22, 0.78, LIFT.z0 + 0.05], [8.12, 1.86, LIFT.z0 + 0.08], BLACK)
      m.box('glowGold', [6.28, 1.72, LIFT.z0 + 0.08], [8.06, 1.82, LIFT.z0 + 0.1], WHITE)
      BUTTONS.forEach(([, mat], i) => {
        const x = [6.52, 7.15, 7.78][i % 3], y = [1.42, 0.98][Math.floor(i / 3)]
        m.box(mat, [x - 0.16, y, LIFT.z0 + 0.08], [x + 0.16, y + 0.26, LIFT.z0 + 0.12], WHITE)
      })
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

/** A tall red-light window: gold frame, pink curtains, a gowned silhouette. Local +z is the face. Fully clothed. */
function redWindow(m, at, ry, w = 0.5, h = 1.42) {
  m.group({ at, ry }, () => {
    m.box('chrome', [-w / 2 - 0.055, -h / 2 - 0.055, 0], [w / 2 + 0.055, h / 2 + 0.055, 0.04], GOLD, { skip: 'b' })
    m.box('chrome', [-w / 2 - 0.02, -h / 2 - 0.02, 0.04], [w / 2 + 0.02, h / 2 + 0.02, 0.05], '#c9a24a', { skip: 'b' })
    m.box('paint', [-w / 2, -h / 2, 0.048], [w / 2, h / 2, 0.056], '#140308')
    m.box('glowRed', [-w / 2 + 0.025, -h / 2 + 0.025, 0.056], [w / 2 - 0.025, h / 2 - 0.025, 0.068], '#ff2a4a')
    m.box('glowPink', [-w / 2 + 0.025, -h / 2 + 0.025, 0.068], [-w / 2 + 0.1, h / 2 - 0.025, 0.076], WHITE)
    m.box('glowPink', [w / 2 - 0.1, -h / 2 + 0.025, 0.068], [w / 2 - 0.025, h / 2 - 0.025, 0.076], WHITE)
    m.box('glowGold', [-w / 2 + 0.025, h / 2 - 0.1, 0.068], [w / 2 - 0.025, h / 2 - 0.025, 0.076], WHITE)
    const ink = '#160508'
    m.ball('paint', [0.02, h * 0.16, 0.082], 0.07, ink, { seg: 8, rings: 5 })
    m.box('paint', [-0.05, 0, 0.07], [0.08, h * 0.14, 0.09], ink)
    m.box('paint', [-0.15, -h * 0.42, 0.07], [0.16, 0.02, 0.09], ink)
    m.box('paint', [-0.12, -0.04, 0.07], [-0.02, h * 0.1, 0.09], ink)
  })
}
/** A neon heart on the wall. */
function neonHeart(m, at, ry, s = 0.2) {
  m.group({ at, ry }, () => {
    m.ball('glowPink', [-s * 0.34, s * 0.12, 0.03], s * 0.4, WHITE, { seg: 8, rings: 5 })
    m.ball('glowPink', [s * 0.34, s * 0.12, 0.03], s * 0.4, WHITE, { seg: 8, rings: 5 })
    m.face('glowPink', [[-s * 0.7, s * 0.02, 0.03], [s * 0.7, s * 0.02, 0.03], [0, -s * 0.82, 0.03]], WHITE)
  })
}
/** Art-nouveau fan poster in a gold frame: gold and pink rays on black. */
function fanPoster(m, at, ry, w = 0.78, h = 1.05) {
  m.group({ at, ry }, () => {
    m.box('chrome', [-w / 2 - 0.05, -h / 2 - 0.05, 0], [w / 2 + 0.05, h / 2 + 0.05, 0.038], GOLD, { skip: 'b' })
    m.box('paint', [-w / 2, -h / 2, 0.038], [w / 2, h / 2, 0.048], '#10060a')
    const n = 8, lift = -h * 0.3
    for (let i = 0; i < n; i++) {
      const a0 = (-62 + i * 17.6) * Math.PI / 180, a1 = (-62 + (i + 0.88) * 17.6) * Math.PI / 180
      const p = (a, r) => [Math.sin(a) * r, lift + Math.cos(a) * r, 0.055]
      m.face(i % 2 ? 'glowPink' : 'glowGold', [p(a0, 0.07), p(a0, h * 0.4), p(a1, h * 0.4), p(a1, 0.07)], WHITE)
    }
  })
}

/** The entrance hall: black marble and red walls, twin stairs up the sides to a gallery, the desk under a chandelier. */
export function lobby(m, solid) {
  const k = kit(m, solid), H = HIGH.lobby, { steps, rise, tread, wide, from, top } = STAIRS, back = from - steps * tread, under = top - THICK
  k.liner('marble', BLACK, 0, 1.1, false, 0.06, GATE)
  k.liner('stucco', RED, 1.1, H, false, 0.06, GATE)
  k.liner('chrome', GOLD, 1.08, 1.14, false, 0.08, GATE)
  m.box('gloss', [IN.x0, H - 0.06, IN.z0], [IN.x1, H - 0.02, IN.z1], BLACK, { skip: 'u' })
  m.box('glowPink', [IN.x0 + 0.08, H - 0.16, IN.z0 + 0.08], [IN.x1 - 0.08, H - 0.08, IN.z0 + 0.16], WHITE)
  m.box('glowGold', [IN.x0 + 0.08, H - 0.16, IN.z1 - 0.16], [IN.x1 - 0.08, H - 0.08, IN.z1 - 0.08], WHITE)
  m.box('glowPink', [IN.x0 + 0.08, H - 0.16, IN.z0 + 0.08], [IN.x0 + 0.16, H - 0.08, IN.z1 - 0.08], WHITE)
  m.box('glowTeal', [IN.x1 - 0.16, H - 0.16, IN.z0 + 0.08], [IN.x1 - 0.08, H - 0.08, IN.z1 - 0.08], WHITE)
  for (const x of [-5.4, 0, 5.4]) for (const z of [-6.6, -3, 0.4]) {
    m.box('chrome', [x - 0.9, H - 0.09, z - 0.9], [x + 0.9, H - 0.06, z + 0.9], GOLD, { skip: 'u' })
    m.box('glowWarm', [x - 0.8, H - 0.1, z - 0.8], [x + 0.8, H - 0.09, z + 0.8], WHITE, { skip: 'u' })
  }
  // The red carpet from the door to the desk, edged in gold, and gold columns on the walls.
  m.box('fabric', [-1.3, 0.03, -7.4], [1.3, 0.045, 1.9], RED, { skip: 'd' })
  for (const s of [-1, 1]) m.box('chrome', [s * 1.36 - 0.03, 0.03, -7.4], [s * 1.36 + 0.03, 0.05, 1.9], GOLD, { skip: 'd' })
  for (const s of [-1, 1]) m.box('glowPink', [s * 1.42 - 0.02, 0.04, -7.4], [s * 1.42 + 0.02, 0.07, 1.9], WHITE, { skip: 'd' })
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

  // The wall behind the desk: red, framed in gold, with a setting sun in lights. The back door cuts the left of the panel.
  m.box('fabric', [GATE.x1 + 0.06, 0.15, IN.z0 + 0.06], [4.4, 2.05, IN.z0 + 0.09], RED)
  for (const [x0, y0, x1, y1] of [[GATE.x1, 0.1, 4.5, 0.16], [GATE.x1, 2.04, 4.5, 2.1], [GATE.x1, 0.1, GATE.x1 + 0.06, 2.1], [4.44, 0.1, 4.5, 2.1]]) m.box('chrome', [x0, y0, IN.z0 + 0.06], [x1, y1, IN.z0 + 0.11], GOLD)
  m.cyl('glowGold', [0, 1.2, IN.z0 + 0.09], 0.62, 0.03, WHITE, { axis: 'z', seg: 20, arc: [180, 360] })
  for (let i = 0; i < 4; i++) m.box('glowPink', [-0.95 + i * 0.12, 0.62 - i * 0.14 + 0.42, IN.z0 + 0.09], [0.95 - i * 0.12, 0.68 - i * 0.14 + 0.42, IN.z0 + 0.12], WHITE)
  // Gold portal on the back door, left of the desk, open door leaves, and a runner to it.
  m.box('fabric', [GATE.x0, 0.03, IN.z0], [GATE.x1, 0.045, -7.5], RED, { skip: 'd' })
  for (const s of [-1, 1]) m.box('chrome', [(s < 0 ? GATE.x0 : GATE.x1) - 0.03, 0.03, IN.z0], [(s < 0 ? GATE.x0 : GATE.x1) + 0.03, 0.05, -7.5], GOLD, { skip: 'd' })
  m.box('chrome', [GATE.x0 - 0.08, 0, IN.z0], [GATE.x0, GATE.y1 + 0.08, IN.z0 + 0.08], GOLD)
  m.box('chrome', [GATE.x1, 0, IN.z0], [GATE.x1 + 0.08, GATE.y1 + 0.08, IN.z0 + 0.08], GOLD)
  m.box('chrome', [GATE.x0 - 0.08, GATE.y1, IN.z0], [GATE.x1 + 0.08, GATE.y1 + 0.08, IN.z0 + 0.08], GOLD)
  m.box('glowGold', [GATE.x0 - 0.02, 0.1, IN.z0 + 0.08], [GATE.x0 + 0.02, GATE.y1, IN.z0 + 0.1], WHITE)
  m.box('glowGold', [GATE.x1 - 0.02, 0.1, IN.z0 + 0.08], [GATE.x1 + 0.02, GATE.y1, IN.z0 + 0.1], WHITE)
  m.box('glowPink', [GATE.x0, GATE.y1 + 0.02, IN.z0 + 0.08], [GATE.x1, GATE.y1 + 0.07, IN.z0 + 0.1], WHITE)
  m.box('paint', [GATE.x0 + 0.2, GATE.y1 + 0.12, IN.z0 + 0.06], [GATE.x1 - 0.2, GATE.y1 + 0.48, IN.z0 + 0.1], BLACK)
  m.box('glowGold', [GATE.x0 + 0.24, GATE.y1 + 0.16, IN.z0 + 0.1], [GATE.x1 - 0.24, GATE.y1 + 0.44, IN.z0 + 0.12], WHITE)
  m.group({ at: [GATE.x0, 0, IN.z0 + 0.04], ry: -72 }, () => {
    m.box('chrome', [0, 0, -0.03], [0.84, 2.46, 0.03], GOLD)
    m.box('glass', [0.07, 0.1, -0.012], [0.77, 2.36, 0.012], '#4a2030')
    m.box('chrome', [0.72, 1.05, 0.03], [0.8, 1.22, 0.07], GOLD)
  })
  m.group({ at: [GATE.x1, 0, IN.z0 + 0.04], ry: 72 }, () => {
    m.box('chrome', [-0.84, 0, -0.03], [0, 2.46, 0.03], GOLD)
    m.box('glass', [-0.77, 0.1, -0.012], [-0.07, 2.36, 0.012], '#4a2030')
    m.box('chrome', [-0.8, 1.05, 0.03], [-0.72, 1.22, 0.07], GOLD)
  })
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

  // Red-light wall art: Amsterdam windows, gowned silhouettes, neon hearts, fan posters. On the walls, above the dado.
  const wallL = IN.x0 + 0.08, wallR = IN.x1 - 0.08, wallB = IN.z0 + 0.08
  for (const z of [-1.85, 0.55]) {
    redWindow(m, [wallL, 2.42, z], 90)
    redWindow(m, [wallR, 2.42, z], -90)
  }
  fanPoster(m, [wallL, 2.38, -4.55], 90, 0.72, 1.1)
  fanPoster(m, [wallR, 2.38, -4.55], -90, 0.72, 1.1)
  neonHeart(m, [wallL, 3.42, -0.65], 90, 0.18)
  neonHeart(m, [wallR, 3.42, -0.65], -90, 0.18)
  redWindow(m, [2.55, 1.52, wallB], 0, 0.46, 1.28)
  redWindow(m, [3.55, 1.52, wallB], 0, 0.46, 1.28)
  neonHeart(m, [3.05, 2.42, wallB], 0, 0.16)
  fanPoster(m, [-6.35, 2.15, wallB], 0, 0.7, 0.95)
  for (const x of [-7.4, -5.5, -1.1, 1.15, 3.2]) redWindow(m, [x, 5.12, wallB], 0, 0.42, 1.18)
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
  m.box('glowPink', [IN.x0 + 0.08, H - 0.14, IN.z0 + 0.2], [IN.x0 + 0.16, H - 0.05, IN.z1 - 0.2], WHITE)
  m.box('glowTeal', [IN.x1 - 0.16, H - 0.14, IN.z0 + 0.2], [IN.x1 - 0.08, H - 0.05, IN.z1 - 0.2], WHITE)
  m.box('glowPurple', [IN.x0 + 0.2, H - 0.14, IN.z0 + 0.08], [IN.x1 - 0.2, H - 0.05, IN.z0 + 0.16], WHITE)
  m.box('glowPink', [IN.x0 + 0.2, H - 0.14, IN.z1 - 0.16], [IN.x1 - 0.2, H - 0.05, IN.z1 - 0.08], WHITE)
  for (const z of [-9.8, -6.4]) m.box('glowPink', [-6.5, H - 0.08, z - 0.04], [4.8, H - 0.06, z + 0.04], WHITE, { skip: 'u' })
  for (const [x0, x1] of [[IN.x0, -4], [4, IN.x1]]) m.box('glowTeal', [x0 + 0.3, 0.02, 1.8], [x1 - 0.3, 0.06, 1.84], WHITE)
  m.box('glowPink', [-4.15, 0.03, -5.68], [4.15, 0.055, -5.62], WHITE, { skip: 'd' })
  m.box('glowTeal', [-4.15, 0.03, -0.86], [4.15, 0.055, -0.8], WHITE, { skip: 'd' })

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
  // Two hero stacks on the stage, two bass bins on the floor, two hung from the roof.
  for (const x of [-4.4, 4.4]) { speaker(m, x, 0.3, 1.25, 1.1, 3.5, 0.9, 2); solid(x - 0.55, y + 0.3, 0.8, x + 0.55, y + 3.8, 1.7) }
  for (const x of [-7.8, 7.8]) { speaker(m, x, 0, 1.25, 1.3, 1.3, 1.1, 1); solid(x - 0.65, y, 0.7, x + 0.65, y + 1.3, 1.8) }
  for (const x of [-2, 2]) { speaker(m, x, 2.9, -0.9, 0.7, 1.5, 0.5, 2); m.box('chrome', [x - 0.03, 4.4, -0.95], [x + 0.03, H, -0.85], GOLD) }
  // The wall of light behind the booth, and a truss of lamps over the stage.
  for (let i = 0; i < 5; i++) m.box('paint', [-1.7 + i * 0.85 - 0.18, 0.3, 1.78], [-1.7 + i * 0.85 + 0.18, 4.2, 1.83], '#0b0b0e')
  m.box('brushed', [-5, 4.15, -0.5], [5, 4.25, -0.4], '#9a9da3')
  for (let i = 0; i < 6; i++) {
    const glow = i % 2 ? 'glowPink' : 'glowTeal'
    m.cyl('paint', [-4.4 + i * 1.76, 3.95, -0.45], 0.13, 0.2, '#0b0b0e', { seg: 10 })
    m.cyl(glow, [-4.4 + i * 1.76, 3.93, -0.45], 0.1, 0.02, WHITE, { seg: 10 })
  }

  // The bar along the left wall: a black counter lit white from below, shelves of bottles, stools.
  k.lump('paint', -7.5, 0, -10.6, -6.9, 1.08, -5.2, '#0b0b0e')
  m.box('gloss', [-7.6, 1.11, -10.7], [-6.75, 1.15, -5.1], '#0a0a10')
  m.box('chrome', [-7.62, 1.15, -10.72], [-6.73, 1.175, -5.08], GOLD)
  m.box('glowPink', [-6.87, 0.06, -10.6], [-6.855, 0.12, -5.2], WHITE)
  m.box('glowTeal', [-6.87, 0.98, -10.6], [-6.855, 1.04, -5.2], WHITE)
  m.box('paint', [IN.x0 + 0.06, 0, -10.8], [IN.x0 + 0.4, 3, -5], '#0b0b0e')
  for (let row = 0; row < 3; row++) {
    m.box('glowWhite', [IN.x0 + 0.4, 1.2 + row * 0.5, -10.7], [IN.x0 + 0.62, 1.23 + row * 0.5, -5.1], WHITE)
    k.bottles(IN.x0 + 0.5, 1.23 + row * 0.5, -10.7, -5.1, ['glowPink', 'glowGold', 'glass', 'glowTeal', 'chrome', 'glowPink'], row)
  }
  for (let i = 0; i < 6; i++) k.stool(-6.35, -10.2 + i * 0.92, i % 2 ? '#1a1a22' : '#111114')

  // The screen wall and its sofas. The picture itself is put there by plot.js.
  m.box('paint', [-3.6, 0.9, IN.z0 + 0.06], [0.8, 3.3, IN.z0 + 0.14], '#060608')
  m.box('glowPink', [-3.6, 0.82, IN.z0 + 0.06], [0.8, 0.86, IN.z0 + 0.16], WHITE)
  m.box('glowTeal', [-3.6, 3.3, IN.z0 + 0.06], [0.8, 3.34, IN.z0 + 0.16], WHITE)
  k.sofa(-3.6, -8.6, 0.8, -7.7, 'f', '#1a1a22')
  m.box('chrome', [-3.58, 0.84, -7.72], [0.78, 0.9, -7.68], GOLD)
  k.sofa(-5.2, -10.6, -4.3, -8.9, 'l', '#1a1a22')
  m.box('chrome', [-5.22, 0.84, -10.58], [-5.18, 0.9, -8.92], GOLD)
  m.box('gloss', [-2.3, 0, -9.9], [-0.5, 0.32, -9.2], '#08080e')
  m.box('chrome', [-2.32, 0.32, -9.92], [-0.48, 0.345, -9.18], GOLD)
  m.box('glass', [-2.22, 0.345, -9.82], [-0.58, 0.358, -9.28], '#9fe6e6')

  // The games room: a dark red carpet, the pool table's lamp, the dartboard's throwing line.
  m.box('fabric', [2.2, 0.02, -8.3], [IN.x1 - 0.06, 0.03, -1.3], '#4a1018', { skip: 'd' })
  solid(TABLE.x - TABLE.hw - 0.2, y, TABLE.z - TABLE.hl - 0.2, TABLE.x + TABLE.hw + 0.2, y + TABLE.top + 0.06, TABLE.z + TABLE.hl + 0.2)
  m.box('paint', [TABLE.x - 0.5, 2.5, TABLE.z - 1.1], [TABLE.x + 0.5, 2.62, TABLE.z + 1.1], '#0b0b0e')
  m.box('glowPurple', [TABLE.x - 0.44, 2.48, TABLE.z - 1.04], [TABLE.x + 0.44, 2.5, TABLE.z + 1.04], WHITE, { skip: 'u' })
  for (const z of [-0.8, 0.8]) m.box('chrome', [TABLE.x - 0.01, 2.62, TABLE.z + z - 0.01], [TABLE.x + 0.01, H - 0.06, TABLE.z + z + 0.01], GOLD)
  m.box('wood', [BOARD.x - 2.42, 0, BOARD.z - 0.55], [BOARD.x - 2.28, 0.08, BOARD.z + 0.55], '#5c3a22')
  m.box('glowGold', [BOARD.x - 2.4, 0.08, BOARD.z - 0.5], [BOARD.x - 2.34, 0.09, BOARD.z + 0.5], WHITE, { skip: 'd' })
  for (const z of [-7.5, -4.8, -2.1]) {
    m.cyl('chrome', [2.18, 0, z], 0.028, 0.92, GOLD, { seg: 8 })
    m.cyl('glowGold', [2.18, 0.92, z], 0.038, 0.04, GOLD, { seg: 8 })
  }
  m.box('glowPink', [2.16, 0.72, -7.5], [2.2, 0.78, -2.1], PINK)
  m.box('glowPink', [2.3, H - 0.12, -8.25], [IN.x1 - 0.1, H - 0.05, -8.17], WHITE)
  m.box('glowTeal', [2.3, H - 0.12, -1.38], [IN.x1 - 0.1, H - 0.05, -1.3], WHITE)

  k.lift(H, '#1a1a20', '#24242c')
  m.box('glowGold', [LIFT.x0, 2.6, LIFT.z1], [LIFT.x1, 2.66, LIFT.z1 + 0.02], WHITE)
}

/** The looks of the three apartments. */
export const HOMES = {
  // A, "Flamingo": warm white, oak chevrons, coral and blush, rose gold, pink light.
  a: {
    lux: 0, wall: '#fff1e2', trim: '#ffffff', ceiling: '#fffaf4', floorMat: 'homesParquet', floor: '#f6d7ab', floorTile: 1.6,
    sofa: '#f0907c', sofa2: '#f9d0c2', accent: '#ff6f91', accent2: '#ffc857', rug: '#fff3e6', rugEdge: '#f2a999',
    cabinet: '#fbf7f2', upper: '#e2b98c', upperMat: 'wood', counter: '#ffffff', stone: ['marble', '#ffffff'], splash: ['tile', '#f6c3b8', 0.15],
    bed: '#ffffff', wood: '#d6a878', dark: '#4a3a36', metal: '#f1c4a6', neon: 'glowPink', lift: '#f3cdb6', fridge: '#d9dce0',
    bathFloor: ['tile', '#fbeee8', 0.6], bathWall: ['tile', '#f4b5ac', 0.2], tub: '#ffffff', leaf: ['#3fae5e', '#2f9450'], pot: '#ffffff',
    art: { living: 0, bed: 2, bedTint: '#ffe9ee', tv: 3 },
  },
  // B, "Lagoon": cool white, white marble, deep teal velvet and navy, chrome, teal light.
  b: {
    lux: 1, wall: '#eef8f7', trim: '#ffffff', ceiling: '#f6fffe', floorMat: 'marble', floor: '#f3f8f8', floorTile: 3,
    sofa: '#17988e', sofa2: '#bfeee8', accent: '#19c9bb', accent2: '#1d3f5e', rug: '#f4fbfa', rugEdge: '#1d3f5e',
    cabinet: '#147a76', upper: '#147a76', upperMat: 'gloss', counter: '#ffffff', stone: ['marble', '#ffffff'], splash: ['tile', '#7fe0d6', 0.15],
    bed: '#ffffff', wood: '#dcc7a6', dark: '#16324a', metal: '#e8eef2', neon: 'glowTeal', lift: '#bfe9e4', fridge: '#d9dce0',
    bathFloor: ['marble', '#eef7f7', 3], bathWall: ['tile', '#45cfc6', 0.15], tub: '#ffffff', leaf: ['#2fa56b', '#23875a'], pot: '#16324a',
    art: { living: 1, bed: 1, bedTint: '#ffffff', tv: 3 },
  },
  // The Penthouse, "Midnight Gold": black marble veined in gold, cream, gold metal, gold and violet light.
  ph: {
    lux: 2, wall: '#3d3a44', trim: '#e6bd5e', ceiling: '#2a2830', floorMat: 'homesMarbleDark', floor: '#ffffff', floorTile: 3,
    sofa: '#f3eee4', sofa2: '#d9b25a', accent: '#e6bd5e', accent2: '#7a4bb5', rug: '#f6f1e6', rugEdge: '#17171c',
    cabinet: '#15151a', upper: '#15151a', upperMat: 'gloss', counter: '#ffffff', stone: ['homesMarbleDark', '#ffffff'], splash: ['mirror', '#d9b25a'],
    bed: '#f3eee4', wood: '#5a4030', dark: '#111114', metal: '#e6bd5e', neon: 'glowGold', lift: '#e6bd5e', fridge: '#2c2c33',
    bathFloor: ['homesMarbleDark', '#ffffff', 3], bathWall: ['tile', '#e6bd5e', 0.12], tub: '#17171c', leaf: ['#3b9a5c', '#2a7d48'], pot: '#e6bd5e',
    art: { living: 2, bed: 2, bedTint: '#fff2cc', tv: 3 },
  },
}

const UP4 = [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]

/** A cushion: a block whose top edge is rounded off. */
function soft(m, mat, a, b, col, r = 0.05, o = {}) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, c = Math.min(r, (x1 - x0) / 4, (z1 - z0) / 4), e = Math.min(r, (y1 - y0) / 2), i = c * 0.7
  const ring = (h, n) => [[x0 + n + c, h, z0 + n], [x1 - n - c, h, z0 + n], [x1 - n, h, z0 + n + c], [x1 - n, h, z1 - n - c], [x1 - n - c, h, z1 - n], [x0 + n + c, h, z1 - n], [x0 + n, h, z1 - n - c], [x0 + n, h, z0 + n + c]]
  const top = ring(y1, i)
  m.loft(mat, [ring(y0, 0), ring(y1 - e, 0), top], col, { caps: false, tile: o.tile })
  m.face(mat, top, col, { normals: top.map(() => [0, 1, 0]), tile: o.tile })
}

/** A wall of a round thing between two level ovals [y, rx, rz], seen from outside, or from inside if o.inside. */
function hoop(m, mat, c, lo, hi, col, o = {}) {
  const n = o.seg ?? 14
  const ring = ([h, rx, rz]) => Array.from({ length: n }, (_, i) => {
    const t = i * 2 * Math.PI / n
    return [c[0] + Math.cos(t) * rx, h, c[1] + Math.sin(t) * rz]
  })
  m.loft(mat, o.inside ? [ring(hi), ring(lo)] : [ring(lo), ring(hi)], col, { caps: false })
}
/** A flat oval lid at height h, facing up. */
const lid = (m, mat, c, h, rx, rz, col, n = 14) => {
  const pts = Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i * 2 * Math.PI / n) * rx, h, c[1] + Math.sin(i * 2 * Math.PI / n) * rz])
  m.face(mat, pts, col, { normals: pts.map(() => [0, 1, 0]) })
}

/** One of the four pictures of the homesArt texture (0 sunset, 1 swirl, 2 fan, 3 skyline), or a part of it, as the corners' uvs. */
const artUV = (piece, [u0, v0, u1, v1] = [0, 0, 1, 1]) => {
  const bx = (piece % 2) * 0.5 + 0.006, by = Math.floor(piece / 2) * 0.5 + 0.006, s = 0.488
  return [[bx + u0 * s, by + v1 * s], [bx + u1 * s, by + v1 * s], [bx + u1 * s, by + v0 * s], [bx + u0 * s, by + v0 * s]]
}
/** A framed picture hung at `at` (its middle), facing the way ry turns +z. */
function picture(m, at, ry, w, h, piece, frame, tint = WHITE, crop) {
  m.group({ at, ry }, () => {
    m.box('gloss', [-w / 2 - 0.045, -h / 2 - 0.045, 0], [w / 2 + 0.045, h / 2 + 0.045, 0.035], frame, { skip: 'b' })
    m.face('homesArt', [[-w / 2, -h / 2, 0.04], [w / 2, -h / 2, 0.04], [w / 2, h / 2, 0.04], [-w / 2, h / 2, 0.04]], tint, { uvs: artUV(piece, crop) })
  })
}

/** A plant in a pot: broad leaves on arching stems. */
function plant(m, x, y, z, high, pot, greens, o = {}) {
  const r = o.r ?? 0.21, top = y + (o.pot ?? 0.45), n = o.leaves ?? 8
  m.cyl('gloss', [x, y, z], r * 0.72, top - y, pot, { seg: 10, r2: r, capCol: '#2c2018' })
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + (o.turn ?? 0), t = (i + 0.5) / n, out = Math.min(o.spread ?? 0.42, high * (0.2 + 0.32 * t)) * (0.6 + 0.4 * t), up = high * (1 - 0.55 * t), w = high * (0.1 + 0.07 * t)
    const d = [Math.cos(a), 0, Math.sin(a)], s = [-Math.sin(a), 0, Math.cos(a)]
    const p0 = [x + d[0] * 0.04, top, z + d[2] * 0.04], p1 = [x + d[0] * out * 0.55, top + up * 0.8, z + d[2] * out * 0.55], p2 = [x + d[0] * out, top + up * 0.82 - high * 0.1 * t, z + d[2] * out]
    const p3 = [x + d[0] * out * 1.3, top + up * 0.62 - high * 0.2 * t, z + d[2] * out * 1.3]
    const l = v => [p2[0] + s[0] * w * v, p2[1] - 0.03, p2[2] + s[2] * w * v], g = greens[i % greens.length]
    m.face('leaf', [p0, [p1[0] + s[0] * 0.012, p1[1], p1[2] + s[2] * 0.012], [p1[0] - s[0] * 0.012, p1[1], p1[2] - s[2] * 0.012]], greens[1])
    m.face('leaf', [p1, l(1), p3], g)
    m.face('leaf', [p1, p3, l(-1)], greens[(i + 1) % greens.length])
  }
}

/** A curtain drawn back in folds, hanging across x at z. */
function drape(m, x0, x1, z, y0, y1, col, shade, n = 8) {
  for (let i = 0; i < n; i++) {
    const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, za = z + (i % 2 ? 0.045 : -0.045)
    m.face('leaf', [[xa, y0, za], [xb, y0, z - (za - z)], [xb, y1, z - (za - z)], [xa, y1, za]], i % 2 ? col : shade)
  }
}

/** One apartment: an open kitchen and living room on the glass, a master bedroom and its bathroom behind, and the elevator's lobby.
 *  The solid boxes are the same for all three, and are never changed here: P only dresses them. P.lux is 0, 1 or 2: how rich. */
export function apartment(m, solid, y, P) {
  const k = kit(m, solid, y), H = 3.6, L = P.lux, N = P.neon, M = P.metal, DARK = '#0c0c10'
  const wall = (x0, z0, x1, z1) => k.lump('stucco', x0, 0, z0, x1, H, z1, P.wall)
  const box = (mat, a, b, col, o) => m.box(mat, a, b, col, o)
  const [stone, stoneCol] = P.stone
  k.liner('stucco', P.wall, 0, H)
  box(P.floorMat, [IN.x0, 0, IN.z0], [IN.x1, 0.02, IN.z1], P.floor, { skip: 'd', tile: P.floorTile })
  box('paint', [IN.x0 + 0.06, 0.02, IN.z0 + 0.06], [IN.x0 + 0.075, 0.14, IN.z1], P.trim, { skip: 'ld' })
  box('paint', [IN.x0 + 0.06, 0.02, IN.z0 + 0.06], [IN.x1 - 0.06, 0.14, IN.z0 + 0.075], P.trim, { skip: 'bd' })
  // Ceilings: a lowered panel with a line of coloured light round it in the living room and the bedroom, and small lamps let into them.
  const tray = (x0, z0, x1, z1, low) => {
    box('paint', [x0, low, z0], [x1, H - 0.01, z1], P.ceiling, { skip: 'u' })
    box(N, [x0 - 0.05, low + 0.04, z0 - 0.05], [x1 + 0.05, low + 0.075, z0], WHITE)
    box(N, [x0 - 0.05, low + 0.04, z1], [x1 + 0.05, low + 0.075, z1 + 0.05], WHITE)
    box(N, [x0 - 0.05, low + 0.04, z0], [x0, low + 0.075, z1], WHITE, { skip: 'bf' })
    box(N, [x1, low + 0.04, z0], [x1 + 0.05, low + 0.075, z1], WHITE, { skip: 'bf' })
  }
  tray(-7.9, -5.3, 7.4, 1.25, 3.42)
  tray(-8.15, -11, -2.05, -6.85, 3.42)
  box(N, [IN.x0 + 0.08, 0.04, -5.15], [IN.x0 + 0.14, 0.1, 1.72], WHITE)
  box(N, [-7.85, 0.04, 1.72], [7.35, 0.1, 1.8], WHITE)
  box(N, [-7.7, 0.04, -5.28], [7.2, 0.1, -5.22], WHITE)
  for (const x of [-6.5, -2.2, 2.2, 6.5]) for (const z of [-9.5, -4, -0.5]) {
    const top = (z > -6 && x < 7.4) || (x < -2 && x > -8.15 && z > -11) ? 3.42 : H - 0.004
    box('glowWarm', [x - 0.11, top - 0.01, z - 0.11], [x + 0.11, top, z + 0.11], WHITE, { skip: 'u' })
  }

  // The walls: bedroom and bathroom behind the living room, a door into each, and the bathroom's side of the elevator.
  wall(IN.x0, -6.3, -3.3, -6)
  wall(-2.1, -6.3, LIFT.x0, -6)
  box('stucco', [-3.3, 2.3, -6.3 - g], [-2.1, H, -6 + g], P.wall)
  wall(-1.5, IN.z0, -1.2, -8.2)
  wall(-1.5, -7, -1.2, -6.3)
  box('stucco', [-1.5 - g, 2.3, -8.2], [-1.2 + g, H, -7], P.wall)
  wall(LIFT.x0 - 0.3, LIFT.z1, LIFT.x0, -6.3)
  // Door frames in metal.
  for (const x of [-3.3, -2.1]) box('chrome', [x - 0.03, 0, -6.34], [x + 0.03, 2.3, -5.96], M)
  box('chrome', [-3.33, 2.3, -6.34], [-2.07, 2.36, -5.96], M)
  for (const z of [-8.2, -7]) box('chrome', [-1.54, 0, z - 0.03], [-1.16, 2.3, z + 0.03], M)
  box('chrome', [-1.54, 2.3, -8.23], [-1.16, 2.36, -6.97], M)

  // The elevator's lobby: glass on to the apartment, so it can be seen before anything is paid, and the door plot.js locks.
  k.lift(H, P.lift, P.wall)
  k.pane(LIFT.x0, 0, LIFT.z1, 6.2, H, LIFT.z1 + 0.08)
  k.pane(7.4, 0, LIFT.z1, IN.x1, H, LIFT.z1 + 0.08)
  box('glass', [6.2, 2.3, LIFT.z1], [7.4, H, LIFT.z1 + 0.08], GLASS)
  for (const x of [6.2, 7.4]) box('chrome', [x - 0.04, 0, LIFT.z1 - 0.02], [x + 0.04, 2.3, LIFT.z1 + 0.1], M)
  box('chrome', [6.16, 2.3, LIFT.z1 - 0.02], [7.44, 2.38, LIFT.z1 + 0.1], M)
  box(N, [LIFT.x0, H - 0.1, LIFT.z1 + 0.09], [IN.x1, H - 0.05, LIFT.z1 + 0.12], WHITE)
  box('fabric', [6.25, 0.02, -8.4], [7.35, 0.032, -6.9], P.rugEdge, { skip: 'd' })
  box('fabric', [6.37, 0.032, -8.28], [7.23, 0.036, -7.02], P.rug, { skip: 'd' })

  // ---- The kitchen: units, a tall fridge and a hob under its hood along the right wall; a stone island with stools and lamps.
  const kx = 8.05 - g
  k.S(8.05, 0, -7.4, IN.x1 - 0.06, 0.92, -1.6)
  box('paint', [8.13, 0, -7.4], [IN.x1 - 0.06, 0.1, -1.6], DARK, { skip: 'rd' })
  box(N, [8.1, 0.015, -7.4], [8.13, 0.05, -1.6], WHITE, { skip: 'rd' })
  box('gloss', [kx, 0.1, -7.4 - g], [IN.x1 - 0.06, 0.92, -1.6 + g], P.cabinet, { skip: 'ru' })
  for (let i = 1; i < 10; i++) box('paint', [kx - 0.003, 0.11, -7.4 + i * 0.58 - 0.007], [kx + 0.002, 0.91, -7.4 + i * 0.58 + 0.007], DARK, { skip: 'r' })
  for (let i = 0; i < 10; i++) box('chrome', [kx - 0.03, 0.8, -7.4 + i * 0.58 + 0.12], [kx - 0.01, 0.825, -7.4 + i * 0.58 + 0.46], M, { skip: 'r' })
  box(stone, [7.97, 0.92, -7.43], [IN.x1 - 0.06, 0.985, -1.56], stoneCol, { skip: 'rd' })
  box(stone, [7.97, 0, -1.6 + g], [IN.x1 - 0.06, 0.92, -1.53], stoneCol, { skip: 'ru' })
  box(P.splash[0], [8.615, 0.985, -7.4], [IN.x1 - 0.06, 1.6, -1.6], P.splash[1], { skip: 'rdu', tile: P.splash[2] })
  // Wall units either side of the hood, lit beneath and above.
  for (const [z0, z1] of [[-6.4, -4.75], [-3.65, -1.6]]) {
    box(P.upperMat, [8.3, 1.6, z0], [IN.x1 - 0.06, 2.4, z1], P.upper, { skip: 'r', tile: 0.8 })
    box('glowWarm', [8.34, 1.585, z0 + 0.03], [8.6, 1.6, z1 - 0.03], WHITE, { skip: 'ru' })
    box(N, [8.4, 2.4, z0 + 0.05], [8.6, 2.425, z1 - 0.05], WHITE, { skip: 'rd' })
    const n = Math.round((z1 - z0) / 0.55)
    for (let i = 1; i < n; i++) box('paint', [8.297, 1.61, z0 + i * (z1 - z0) / n - 0.006], [8.302, 2.39, z0 + i * (z1 - z0) / n + 0.006], DARK, { skip: 'r' })
  }
  box('brushed', [8.22, 1.62, -4.7], [IN.x1 - 0.06, 1.76, -3.7], P.fridge)
  box('brushed', [8.42, 1.76, -4.4], [IN.x1 - 0.06, H, -4], P.fridge, { skip: 'rdu' })
  box('glowWarm', [8.28, 1.61, -4.6], [8.58, 1.62, -3.8], WHITE, { skip: 'u' })
  box('gloss', [8.14, 0.985, -4.62], [8.6, 0.992, -3.78], '#0a0a0c', { skip: 'd' })
  for (const [dx, dz, r] of [[8.26, -4.42, 0.085], [8.26, -3.98, 0.085], [8.47, -4.42, 0.065], [8.47, -3.98, 0.1]]) m.cyl('glowGold', [dx, 0.992, dz], r, 0.003, WHITE, { seg: 10, caps: 'top' })
  // The sink and its tap, and things left out on the worktop.
  box('brushed', [8.14, 0.975, -3.25], [8.6, 0.989, -2.45], '#9aa0a8', { skip: 'd' })
  box('paint', [8.19, 0.98, -3.2], [8.55, 0.991, -2.5], '#22252b', { skip: 'd' })
  m.cyl('chrome', [8.57, 0.985, -2.85], 0.022, 0.34, M, { seg: 6, caps: 'none' })
  box('chrome', [8.36, 1.31, -2.87], [8.6, 1.345, -2.83], M)
  box('chrome', [8.36, 1.25, -2.87], [8.39, 1.31, -2.83], M, { skip: 'u' })
  box('gloss', [8.3, 0.985, -7.05], [8.6, 1.36, -6.75], P.dark)
  box('chrome', [8.27, 1.2, -7.02], [8.3, 1.3, -6.78], M)
  m.cyl('chrome', [8.32, 0.985, -6.5], 0.07, 0.24, M, { seg: 8 })
  for (const [z, h, c] of [[-2.1, 0.3, P.accent], [-1.95, 0.24, P.accent2], [-1.82, 0.2, '#ffffff']]) m.cyl('gloss', [8.45, 0.985, z], 0.05, h, c, { seg: 6 })
  box('wood', [8.28, 0.985, -5.6], [8.58, 1.005, -5.15], P.wood, { skip: 'd', tile: 0.5 })
  // The fridge: two tall doors, with a cupboard over it.
  k.S(7.95, 0, -8.35, IN.x1 - 0.06, 2.1, -7.45)
  box('brushed', [7.95 - g, 0, -8.35 - g], [IN.x1 - 0.06, 2.1 + g, -7.45 + g], P.fridge, { skip: 'rd' })
  box('paint', [7.915, 0.02, -7.906], [7.921, 2.1, -7.894], DARK, { skip: 'r' })
  for (const z of [-7.97, -7.83]) box('chrome', [7.88, 0.7, z - 0.012], [7.905, 1.75, z + 0.012], M)
  box(P.upperMat, [7.98, 2.13, -8.38], [IN.x1 - 0.06, 2.75, -7.42], P.upper, { skip: 'r', tile: 0.8 })
  // The island: stone on every side, its top oversailing the stools' side, a line of light at its foot.
  k.S(5, 0, -6.4, 6, 0.92, -3.6)
  box('paint', [5.05, 0, -6.35], [5.95, 0.07, -3.65], DARK, { skip: 'du' })
  box(stone, [5 - g, 0.07, -6.4 - g], [6 + g, 0.92, -3.6 + g], stoneCol, { skip: 'u' })
  box(stone, [4.8, 0.92, -6.52], [6.12, 0.995, -3.48], stoneCol)
  for (const z of [-6.52, -3.54]) box(stone, [4.8, 0, z], [6.12, 0.92, z + 0.06], stoneCol, { skip: 'ud' })
  box(N, [4.97, 0.02, -6.46], [5, 0.055, -3.54], WHITE, { skip: 'r' })
  box(N, [6, 0.02, -6.46], [6.03, 0.055, -3.54], WHITE, { skip: 'l' })
  box(N, [4.9, 0.9, -6.44], [4.97, 0.915, -3.56], WHITE, { skip: 'u' })
  for (const z of [-5.9, -5, -4.1]) {
    // A stool with a low back, on a pedestal.
    m.cyl('chrome', [4.5, 0.02, z], 0.2, 0.025, M, { seg: 10, caps: 'top' })
    m.cyl('chrome', [4.5, 0.045, z], 0.03, 0.63, M, { seg: 6, caps: 'none' })
    m.cyl('chrome', [4.5, 0.3, z], 0.15, 0.02, M, { seg: 10 })
    m.cyl('fabric', [4.5, 0.675, z], 0.17, 0.09, P.sofa, { seg: 10, r2: 0.2, caps: 'top' })
    soft(m, 'fabric', [4.27, 0.765, z - 0.17], [4.35, 1.05, z + 0.17], P.sofa, 0.03)
  }
  // Lamps over the island, kept up near the ceiling so that they never hang between the camera and the player.
  if (L < 2) for (const z of [-5.9, -5, -4.1]) {
    box('chrome', [5.495, 3.16, z - 0.005], [5.505, 3.42, z + 0.005], M, { skip: 'ud' })
    if (L === 0) m.ball('glowWarm', [5.5, 3.04, z], 0.13, WHITE, { seg: 8, rings: 5 })
    else m.cyl('glowWarm', [5.5, 2.86, z], 0.085, 0.3, WHITE, { seg: 8 })
    m.cyl('chrome', [5.5, 3.14, z], 0.05, 0.04, M, { seg: 8, r2: 0.02 })
  } else {
    box('chrome', [5.47, 3.0, -6.2], [5.53, 3.05, -3.8], M)
    for (const z of [-5.9, -4.1]) box('chrome', [5.495, 3.05, z - 0.005], [5.505, 3.42, z + 0.005], M, { skip: 'ud' })
    for (let i = 0; i < 6; i++) m.ball('glowWarm', [5.5, 2.92, -6 + i * 0.4], 0.085, WHITE, { seg: 7, rings: 4 })
  }
  // On the island: a bowl of fruit and a vase.
  m.cyl('chrome', [5.55, 0.995, -4.3], 0.1, 0.07, M, { seg: 10, r2: 0.2, caps: 'none' })
  for (const [dx, dz, c] of [[0, 0, '#ff8a2a'], [0.09, 0.05, '#ffd23a'], [-0.08, 0.06, '#e8413a'], [0.01, -0.09, '#9fd64a']]) m.ball('satin', [5.55 + dx, 1.07, -4.3 + dz], 0.065, c, { seg: 6, rings: 4 })
  m.cyl('gloss', [5.45, 0.995, -5.75], 0.05, 0.3, P.accent, { seg: 8, r2: 0.085 })
  plant(m, 5.45, 1.25, -5.75, 0.5, P.accent, P.leaf, { r: 0.05, pot: 0.05, leaves: 6 })

  // ---- The living room: a rug, a corner sofa heaped with cushions, a low table, the screen wall, and pictures.
  box('fabric', [-3.2, 0.02, -5.05], [2.6, 0.031, -0.7], P.rugEdge, { skip: 'd' })
  box('fabric', [-3, 0.031, -4.85], [2.4, 0.036, -0.9], P.rug, { skip: 'd' })
  for (const z of [-4.6, -4.45]) box('fabric', [-3, 0.036, z], [2.4, 0.038, z + 0.07], P.accent, { skip: 'd' })
  k.S(-2.4, 0, -1.9, 1.8, 0.45, -0.9)
  k.S(1.8, 0, -3.6, 2.8, 0.45, -0.9)
  box('fabric', [-2.34, 0, -1.84], [2.74, 0.1, -0.96], P.sofa, { skip: 'du' })
  box('fabric', [1.86, 0, -3.54], [2.74, 0.1, -1.84], P.sofa, { skip: 'du' })
  box('fabric', [-2.4, 0.1, -1.9], [2.8, 0.42, -0.9], P.sofa)
  box('fabric', [1.8, 0.1, -3.6], [2.8, 0.42, -1.9], P.sofa)
  for (let i = 0; i < 3; i++) soft(m, 'fabric', [-2.16 + i * 1.32, 0.24, -1.9], [-0.86 + i * 1.32, 0.45, -1.14], P.sofa, 0.06)
  soft(m, 'fabric', [1.8, 0.24, -1.9], [2.56, 0.45, -1.14], P.sofa, 0.06)
  for (let i = 0; i < 2; i++) soft(m, 'fabric', [1.8, 0.24, -3.6 + i * 0.85], [2.56, 0.45, -2.77 + i * 0.85], P.sofa, 0.06)
  for (let i = 0; i < 3; i++) soft(m, 'fabric', [-2.16 + i * 1.32, 0.24, -1.16], [-0.86 + i * 1.32, 0.92, -0.9], P.sofa, 0.07)
  soft(m, 'fabric', [1.8, 0.24, -1.16], [2.8, 0.92, -0.9], P.sofa, 0.07)
  for (let i = 0; i < 2; i++) soft(m, 'fabric', [2.54, 0.24, -3.6 + i * 1.22], [2.8, 0.92, -2.4 + i * 1.22], P.sofa, 0.07)
  soft(m, 'fabric', [-2.4, 0.24, -1.9], [-2.14, 0.68, -0.9], P.sofa, 0.07)
  // Scatter cushions, and a throw over the end of the long seat.
  for (const [x, z, ry, c] of [[-1.7, -1.28, 8, P.sofa2], [-1.15, -1.3, -12, P.accent], [0.9, -1.28, 10, P.accent2], [2.38, -1.5, 60, P.sofa2], [2.42, -2.9, 84, P.accent]]) {
    m.group({ at: [x, 0.45, z], ry, rx: -16 }, () => soft(m, 'fabric', [-0.24, 0, -0.07], [0.24, 0.44, 0.07], c, 0.07, { tile: 0.3 }))
  }
  box('fabric', [1.78, 0.452, -3.62], [2.58, 0.47, -3.2], P.accent2, { skip: 'd' })
  box('fabric', [1.78, 0.1, -3.625], [2.58, 0.47, -3.6], P.accent2, { skip: 'f' })
  // The low table.
  if (L === 0) {
    for (const [x, z, r, h] of [[-0.55, -3.15, 0.6, 0.36], [0.4, -2.75, 0.36, 0.46]]) {
      m.cyl('chrome', [x, 0.036, z], r * 0.55, 0.02, M, { seg: 12, caps: 'top' })
      m.cyl('chrome', [x, 0.05, z], 0.035, h - 0.08, M, { seg: 6, caps: 'none' })
      m.cyl('marble', [x, h - 0.03, z], r, 0.04, WHITE, { seg: 16 })
    }
    box('gloss', [-0.85, 0.37, -3.35], [-0.5, 0.4, -3.1], P.accent)
    box('gloss', [-0.82, 0.4, -3.33], [-0.52, 0.425, -3.12], '#ffffff')
    m.cyl('glowWarm', [-0.3, 0.37, -2.95], 0.04, 0.09, WHITE, { seg: 6 })
  } else {
    box('paint', [-1, 0.036, -3.4], [0.4, 0.1, -2.8], DARK, { skip: 'du' })
    box(stone, [-1.1, 0.1, -3.5], [0.5, 0.36, -2.7], stoneCol)
    box('chrome', [-1.12, 0.36, -3.52], [0.52, 0.385, -2.68], M)
    box(L === 2 ? 'gloss' : 'glass', [-1.1, 0.385, -3.5], [0.5, 0.4, -2.7], L === 2 ? '#0c0c10' : GLASS, { skip: 'd' })
    box('gloss', [-0.9, 0.4, -3.35], [-0.5, 0.43, -3.05], P.accent)
    box('gloss', [-0.87, 0.43, -3.33], [-0.53, 0.455, -3.07], '#ffffff')
    m.cyl('chrome', [0.1, 0.4, -3.1], 0.16, 0.02, M, { seg: 10 })
    for (const dx of [-0.05, 0.06]) m.cyl('glowWarm', [0.1 + dx, 0.42, -3.1 + dx], 0.03, 0.08 + dx, WHITE, { seg: 6 })
  }
  // The screen wall: a panel from floor to ceiling with a line of light down each side, the screen, and a long low cabinet.
  const slab = L === 2 ? ['homesMarbleDark', '#ffffff', 3] : ['wood', P.wood, 0.5]
  box(slab[0], [-2.05, 0, -5.97], [1.65, 3.42, -5.94], slab[1], { skip: 'bd', tile: slab[2] })
  for (const x of [-2.1, 1.65]) box(N, [x, 0.12, -5.97], [x + 0.05, 3.3, -5.93], WHITE, { skip: 'b' })
  k.S(-1.7, 0, -5.97, 1.3, 0.45, -5.55)
  box('paint', [-1.6, 0, -5.94], [1.2, 0.12, -5.62], DARK, { skip: 'du' })
  box(L === 2 ? 'gloss' : 'wood', [-1.7 - g, 0.12, -5.94], [1.3 + g, 0.45, -5.55 + g], L === 2 ? P.cabinet : P.wood, { skip: 'b', tile: 1.6 })
  box(stone, [-1.76, 0.45, -5.94], [1.36, 0.485, -5.5], stoneCol, { skip: 'b' })
  box(N, [-1.7, 0.09, -5.6], [1.3, 0.12, -5.57], WHITE)
  for (const x of [-0.7, 0.3]) box('paint', [x - 0.006, 0.14, -5.522], [x + 0.006, 0.44, -5.515], DARK, { skip: 'b' })
  if (L === 2) {
    // The Penthouse's fire: a long flame behind glass in the cabinet's front.
    box('paint', [-1.25, 0.17, -5.525], [0.85, 0.4, -5.512], '#050506', { skip: 'b' })
    box('glowGold', [-1.15, 0.2, -5.515], [0.75, 0.27, -5.505], WHITE, { skip: 'b' })
    for (let i = 0; i < 9; i++) box('glowWarm', [-1.08 + i * 0.21, 0.27, -5.515], [-0.98 + i * 0.21, 0.31 + (i * 5 % 3) * 0.025, -5.505], WHITE, { skip: 'bd' })
  }
  box('gloss', [-1.55, 0.74, -5.94], [1.15, 2.22, -5.9], '#08080a', { skip: 'b' })
  m.face('homesArt', [[-1.5, 0.79, -5.897], [1.1, 0.79, -5.897], [1.1, 2.17, -5.897], [-1.5, 2.17, -5.897]], WHITE, { uvs: artUV(P.art.tv, [0, 0.2, 1, 0.73]) })
  box('brushed', [-0.9, 0.5, -5.84], [0.5, 0.6, -5.72], '#33353c')
  m.cyl('gloss', [-1.4, 0.485, -5.72], 0.06, 0.36, P.accent, { seg: 8, r2: 0.1 })
  box('gloss', [0.75, 0.485, -5.86], [1.15, 0.52, -5.62], P.accent2)
  box('gloss', [0.78, 0.52, -5.84], [1.12, 0.55, -5.64], '#ffffff')
  m.ball('chrome', [0.95, 0.63, -5.74], 0.08, M, { seg: 8, rings: 5 })
  // Shelves beside it, lit from behind, with bottles and books; the Penthouse has a wall of wine.
  box('homesGlowSoft', [2.05, 0.95, -5.97], [4.65, 2.55, -5.955], WHITE, { skip: 'b' })
  for (const [a, b] of [[[2, 0.9, -5.97], [4.7, 0.95, -5.72]], [[2, 2.55, -5.97], [4.7, 2.6, -5.72]], [[2, 0.95, -5.97], [2.05, 2.55, -5.72]], [[4.65, 0.95, -5.97], [4.7, 2.55, -5.72]]]) box(L === 2 ? 'chrome' : 'wood', a, b, L === 2 ? M : P.wood, { skip: 'b', tile: 0.5 })
  for (const sy of [1.45, 2]) box(L === 2 ? 'chrome' : 'wood', [2.05, sy, -5.955], [4.65, sy + 0.035, -5.74], L === 2 ? M : P.wood, { skip: 'b', tile: 0.5 })
  if (L === 2) for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) m.cyl('gloss', [2.25 + i * 0.275, (row ? 0.985 + row * 0.55 : 0.95) + 0.06, -5.95], 0.045, 0.2, i % 3 ? '#1c2a1e' : '#3a1420', { axis: 'z', seg: 6, caps: 'top', capCol: i % 2 ? M : '#8a1c2c' })
  else {
    for (let i = 0; i < 6; i++) m.cyl('gloss', [2.3 + i * 0.16, 0.95, -5.84], 0.04, 0.24 + (i * 7 % 4) * 0.03, [P.accent, '#ffffff', P.accent2, P.dark][i % 4], { seg: 6 })
    for (let i = 0; i < 7; i++) box('paint', [3.5 + i * 0.07, 1.485, -5.93], [3.56 + i * 0.07, 1.7 + (i * 5 % 3) * 0.03, -5.77], [P.accent, P.sofa2, P.dark, '#ffffff', P.accent2][i % 5], { skip: 'bd' })
    m.ball('chrome', [2.5, 1.585, -5.84], 0.1, M, { seg: 8, rings: 5 })
    m.cyl('gloss', [4.3, 0.95, -5.84], 0.07, 0.3, '#ffffff', { seg: 8, r2: 0.11 })
    plant(m, 3, 2.035, -5.84, 0.34, P.pot, P.leaf, { r: 0.08, pot: 0.12, leaves: 6 })
    box('gloss', [3.9, 2.035, -5.93], [4.4, 2.37, -5.9], P.accent)
  }
  // A picture in three parts on the long side wall, with a light over it; a tall plant in each front corner.
  for (let i = 0; i < 3; i++) picture(m, [IN.x0 + 0.06, 1.75, -1.85 - (i - 1) * 1.22], 90, 1.1, 1.7, P.art.living, L === 2 ? M : '#0c0c10', WHITE, [(2 - i) / 3, 0, (3 - i) / 3, 1])
  box('chrome', [IN.x0 + 0.06, 2.78, -3.6], [IN.x0 + 0.16, 2.8, -0.1], M)
  box('glowWarm', [IN.x0 + 0.1, 2.765, -3.55], [IN.x0 + 0.15, 2.78, -0.15], WHITE, { skip: 'u' })
  picture(m, [-5.9, 1.75, -6 + g], 0, 1.7, 1.3, L === 1 ? 0 : 1, L === 2 ? M : '#0c0c10', L === 0 ? '#ffe3ea' : WHITE, [0, 0.12, 1, 0.88])
  plant(m, -8.02, 0.02, 1.1, 1.5, P.pot, P.leaf, { turn: 1 })
  plant(m, 7.95, 0.02, 1.05, 1.7, P.pot, P.leaf, { r: 0.24, turn: 2.2 })
  if (L > 0) plant(m, -7.95, 0.02, -5.3, 1.3, P.pot, P.leaf, { turn: 0.5 })
  // Curtains drawn back to the side walls, under a pelmet with a warm light that shows from the street.
  box('paint', [IN.x0 + 0.06, 3.3, 1.55], [IN.x1 - 0.06, 3.42, 1.72], P.ceiling, { skip: 'u' })
  box('glowWarm', [IN.x0 + 0.1, 3.33, 1.72], [IN.x1 - 0.1, 3.37, 1.75], WHITE, { skip: 'b' })
  drape(m, IN.x0 + 0.08, -7.62, 1.8, 0.04, 3.4, P.sofa2, '#ffffff')
  drape(m, 7.55, IN.x1 - 0.08, 1.8, 0.04, 3.4, P.sofa2, '#ffffff')

  // ---- The table by the glass, laid for four, under its own light.
  k.S(4, 0.7, -1.1, 6.2, 0.76, 0)
  box(L === 0 ? 'wood' : stone, [3.97, 0.7, -1.13], [6.23, 0.77, 0.03], L === 0 ? P.wood : stoneCol, { tile: 1.2 })
  for (const x of [4.45, 5.75]) {
    box(L === 0 ? 'wood' : 'chrome', [x - 0.05, 0.02, -0.95], [x + 0.05, 0.7, -0.15], L === 0 ? P.wood : M, { skip: 'ud', tile: 1.2 })
    box(L === 0 ? 'wood' : 'chrome', [x - 0.2, 0.02, -0.98], [x + 0.2, 0.06, -0.12], L === 0 ? P.wood : M, { skip: 'd', tile: 1.2 })
  }
  for (const x of [4.6, 5.6]) for (const s of [-1, 1]) {
    const z = -0.55 + s * 0.92
    soft(m, 'fabric', [x - 0.24, 0.4, z - 0.22], [x + 0.24, 0.5, z + 0.22], P.sofa, 0.04)
    m.group({ at: [x, 0.47, z + s * 0.2], rx: s * 9 }, () => soft(m, 'fabric', [-0.24, 0, -0.04], [0.24, 0.52, 0.04], P.sofa, 0.04))
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18]) m.cyl('chrome', [x + dx, 0.02, z + dz], 0.016, 0.39, M, { seg: 4, caps: 'none' })
    m.cyl('gloss', [x, 0.77, -0.55 + s * 0.33], 0.14, 0.012, '#ffffff', { seg: 10, caps: 'top' })
    m.cyl('chrome', [x, 0.782, -0.55 + s * 0.33], 0.09, 0.004, M, { seg: 8, caps: 'top' })
  }
  box('fabric', [4.2, 0.77, -0.68], [6, 0.776, -0.42], P.accent, { skip: 'd' })
  m.cyl('gloss', [5.1, 0.776, -0.55], 0.07, 0.26, L === 2 ? M : '#ffffff', { seg: 8, r2: 0.04 })
  plant(m, 5.1, 0.99, -0.55, 0.42, P.pot, [P.accent, P.leaf[0]], { r: 0.04, pot: 0.05, leaves: 7 })
  for (const x of [4.75, 5.45]) m.cyl('glowWarm', [x, 0.776, -0.55], 0.025, 0.14, WHITE, { seg: 6 })
  if (L === 2) {
    // A ring of lights.
    m.cyl('chrome', [5.1, 3.0, -0.55], 0.62, 0.07, M, { seg: 16, caps: 'none' })
    m.cyl('chrome', [5.1, 3.0, -0.55], 0.57, 0.07, M, { seg: 16, caps: 'bottom', capMat: 'homesGlowSoft', capCol: WHITE })
    for (let i = 0; i < 12; i++) m.ball('glowWarm', [5.1 + Math.cos(i * Math.PI / 6) * 0.62, 2.95, -0.55 + Math.sin(i * Math.PI / 6) * 0.62], 0.055, WHITE, { seg: 6, rings: 4 })
    for (const dx of [-0.5, 0.5]) box('chrome', [5.1 + dx - 0.005, 3.07, -0.555], [5.1 + dx + 0.005, 3.42, -0.545], M, { skip: 'ud' })
  } else {
    for (const [dx, dz, h] of [[-0.45, 0, 2.98], [0, 0.08, 2.86], [0.45, -0.05, 3.04]]) {
      box('chrome', [5.1 + dx - 0.005, h + 0.1, -0.555 + dz], [5.1 + dx + 0.005, 3.42, -0.545 + dz], M, { skip: 'ud' })
      if (L === 0) m.ball('glowWarm', [5.1 + dx, h, -0.55 + dz], 0.12, WHITE, { seg: 8, rings: 5 })
      else m.cyl('glowWarm', [5.1 + dx, h - 0.1, -0.55 + dz], 0.16, 0.05, WHITE, { seg: 10 })
    }
  }

  // ---- The master bedroom: a wide bed against a panelled wall, lamps each side, mirrored wardrobes, pictures.
  box('fabric', [-8.15, 0.02, -10.75], [-3.45, 0.031, -7.45], P.rugEdge, { skip: 'd' })
  box('fabric', [-7.97, 0.031, -10.57], [-3.63, 0.036, -7.63], P.rug, { skip: 'd' })
  const head = L === 2 ? ['homesMarbleDark', '#ffffff', 3] : ['wood', P.wood, 0.5]
  box(head[0], [-8.35, 0, IN.z0 + 0.06], [-3.85, 3.42, IN.z0 + 0.09], head[1], { skip: 'bd', tile: head[2] })
  for (const x of [-8.4, -3.85]) box(N, [x, 0.12, IN.z0 + 0.06], [x + 0.05, 3.3, IN.z0 + 0.1], WHITE, { skip: 'b' })
  k.S(-7.3, 0, -11.4, -4.9, 0.3, -9)
  box('paint', [-7.22, 0, -11.38], [-4.98, 0.08, -9.08], DARK, { skip: 'du' })
  box(L === 0 ? 'wood' : 'fabric', [-7.3 - g, 0.08, -11.4], [-4.9 + g, 0.3, -9 + g], L === 0 ? P.wood : P.sofa, { skip: 'b' })
  box(N, [-7.3, 0.02, -8.985], [-4.9, 0.06, -8.96], WHITE, { skip: 'b' })
  for (const x of [-7.345, -4.895]) box(N, [x, 0.02, -11.3], [x + 0.03, 0.06, -9], WHITE)
  soft(m, 'fabric', [-7.2, 0.3, -11.3], [-5, 0.56, -9.08], '#ffffff', 0.07)
  soft(m, 'fabric', [-7.25, 0.42, -10.5], [-4.95, 0.63, -9.04], P.bed, 0.06)
  box('fabric', [-7.26, 0.6, -10.72], [-4.94, 0.65, -10.4], P.sofa2, { skip: 'd' })
  soft(m, 'fabric', [-7.28, 0.5, -9.55], [-4.92, 0.665, -9.12], P.accent, 0.05)
  for (const x of [-6.68, -5.52]) m.group({ at: [x, 0.56, -11.12], rx: 24 }, () => soft(m, 'fabric', [-0.52, 0, -0.09], [0.52, 0.5, 0.09], '#ffffff', 0.08))
  for (const [x, c] of [[-6.6, P.sofa2], [-5.6, P.sofa2], [-6.1, P.accent2]]) m.group({ at: [x, 0.56, -10.86 + (c === P.accent2 ? 0.14 : 0)], rx: 22 }, () => soft(m, 'fabric', [-0.3, 0, -0.07], [0.3, c === P.accent2 ? 0.3 : 0.4, 0.07], c, 0.07, { tile: 0.3 }))
  // The headboard: buttoned panels, taller as the homes get richer.
  const high = [1.5, 1.95, 2.3][L]
  for (let i = 0; i < 5; i++) soft(m, 'fabric', [-7.55 + i * 0.58, 0.3, IN.z0 + 0.09], [-7.0 + i * 0.58 + 0.01, high, IN.z0 + 0.22], i % 2 || L === 2 ? P.sofa : P.sofa2, 0.05, { tile: 0.3 })
  if (L > 0) for (const x of [-7.63, -4.65]) box(L === 2 ? 'chrome' : 'fabric', [x, 0, IN.z0 + 0.09], [x + 0.08, high + 0.06, IN.z0 + 0.36], L === 2 ? M : P.sofa)
  if (L > 0) box(L === 2 ? 'chrome' : 'fabric', [-7.63, high, IN.z0 + 0.09], [-4.57, high + 0.06, IN.z0 + 0.26], L === 2 ? M : P.sofa)
  if (L === 2) {
    // The Penthouse's bed has four gold posts and a canopy rail, hung with sheer curtains at its head.
    for (const x of [-7.27, -4.93]) for (const z of [-11.2, -9.04]) box('chrome', [x - 0.035, 0.3, z - 0.035], [x + 0.035, 2.62, z + 0.035], M, { skip: 'd' })
    for (const x of [-7.27, -4.93]) box('chrome', [x - 0.03, 2.56, -11.2], [x + 0.03, 2.62, -9.04], M)
    for (const z of [-11.2, -9.04]) box('chrome', [-7.27, 2.56, z - 0.03], [-4.93, 2.62, z + 0.03], M)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = -6.1 + s * 1.17, za = -11.18 + i * 0.13, w = 0.035 * (i % 2 ? 1 : -1)
      m.face('leaf', [[x + w, 0.62, za], [x - w, 0.62, za + 0.13], [x - w, 2.56, za + 0.13], [x + w, 2.56, za]], i % 2 ? '#ffffff' : '#f3e9d2')
    }
  } else picture(m, [-6.1, high + 0.75, IN.z0 + 0.09], 0, 2.3, 0.9, P.art.bed, '#0c0c10', P.art.bedTint, [0, 0.3, 1, 0.69])
  // Bedside tables and lamps.
  for (const x of [-7.95, -4.25]) {
    box(L === 2 ? 'gloss' : 'wood', [x - 0.27, 0.16, -11.41], [x + 0.27, 0.5, -10.92], L === 2 ? P.cabinet : P.wood, { tile: 0.8 })
    box(stone, [x - 0.29, 0.5, -11.41], [x + 0.29, 0.53, -10.9], stoneCol, { skip: 'd' })
    box('chrome', [x - 0.1, 0.36, -10.92], [x + 0.1, 0.375, -10.9], M)
    box(N, [x - 0.25, 0.13, -11.38], [x + 0.25, 0.16, -10.94], WHITE, { skip: 'u' })
    if (L === 2) {
      box('chrome', [x - 0.004, 1.62, -11.154], [x + 0.004, H, -11.146], M, { skip: 'ud' })
      m.cyl('chrome', [x, 1.56, -11.15], 0.06, 0.06, M, { seg: 8, r2: 0.02 })
      m.cyl('glowWarm', [x, 1.26, -11.15], 0.06, 0.3, WHITE, { seg: 8 })
    } else {
      m.cyl('chrome', [x, 0.53, -11.15], 0.08, 0.02, M, { seg: 8 })
      m.cyl('chrome', [x, 0.55, -11.15], 0.016, 0.2, M, { seg: 5, caps: 'none' })
      if (L === 0) m.ball('glowWarm', [x, 0.86, -11.15], 0.12, WHITE, { seg: 8, rings: 5 })
      else m.cyl('glowWarm', [x, 0.75, -11.15], 0.15, 0.24, WHITE, { seg: 10, r2: 0.11 })
    }
  }
  // Wardrobes: three mirrored doors under a row of cupboards.
  k.S(IN.x0 + 0.06, 0, -8.6, IN.x0 + 0.7, 2.4, -6.5)
  box('mirror', [IN.x0 + 0.06, 0, -8.6 - g], [IN.x0 + 0.7 + g, 2.4 + g, -6.5 + g], '#a9c0ca', { skip: 'ld' })
  for (const z of [-8.6 - g, -7.9, -7.2, -6.5 + g]) box('chrome', [-8 + g, 0, z - 0.015], [-8 + g + 0.008, 2.4, z + 0.015], M, { skip: 'l' })
  box('chrome', [-8 + g, 2.38, -8.6], [-8 + g + 0.008, 2.43, -6.5], M, { skip: 'l' })
  box(P.upperMat, [IN.x0 + 0.06, 2.43, -8.63], [-8 + g, H - 0.01, -6.47], P.upper, { skip: 'lu', tile: 0.8 })
  picture(m, [-5.6, 1.65, -6.3 - g], 180, 1.6, 1.2, L === 2 ? 3 : 0, L === 2 ? M : '#0c0c10', WHITE, [0, 0.1, 1, 0.85])
  picture(m, [-2.75, 1.7, IN.z0 + 0.06], 0, 1.1, 1.5, L === 1 ? 2 : 1, L === 2 ? M : '#0c0c10', L === 0 ? '#ffe3ea' : WHITE, [0.15, 0, 0.88, 1])
  plant(m, -2.2, 0.02, -10.75, 1.4, P.pot, P.leaf, { turn: 3 })
  if (L === 2) {
    // A bench at the foot of the Penthouse's bed.
    soft(m, 'fabric', [-6.9, 0.2, -8.82], [-5.3, 0.46, -8.4], P.accent2, 0.05)
    for (const x of [-6.8, -5.4]) for (const z of [-8.74, -8.48]) box('chrome', [x - 0.02, 0.02, z - 0.02], [x + 0.02, 0.2, z + 0.02], M, { skip: 'ud' })
  }

  // ---- The bathroom: a long vanity with two basins under lit mirrors, a walk-in shower behind glass, a deep tub in its own alcove.
  const [bf, bfc, bft] = P.bathFloor, [bw, bwc, bwt] = P.bathWall
  box(bf, [-1.2, 0.02, IN.z0], [LIFT.x0 - 0.3, 0.03, -6.3], bfc, { skip: 'd', tile: bft })
  box(stone, [-1.05, 0.91, IN.z0 + 0.06], [2.65, 2.75, IN.z0 + 0.075], stoneCol, { skip: 'bd' })
  k.S(-0.8, 0, IN.z0 + 0.06, 2.4, 0.85, -10.9)
  box('paint', [-0.7, 0, IN.z0 + 0.06], [2.3, 0.22, -10.98], DARK, { skip: 'bdu' })
  box(L === 2 ? 'gloss' : 'wood', [-0.8 - g, 0.22, IN.z0 + 0.06], [2.4 + g, 0.85, -10.9 + g], L === 2 ? P.cabinet : P.wood, { skip: 'bu', tile: 1.6 })
  box(N, [-0.8, 0.19, -10.93], [2.4, 0.22, -10.9 + g], WHITE, { skip: 'u' })
  for (let i = 1; i < 4; i++) box('paint', [-0.8 + i * 0.8 - 0.006, 0.24, -10.9 + g], [-0.8 + i * 0.8 + 0.006, 0.84, -10.9 + g + 0.004], DARK, { skip: 'b' })
  for (let i = 0; i < 4; i++) box('chrome', [-0.6 + i * 0.8, 0.66, -10.9 + g], [-0.2 + i * 0.8, 0.68, -10.9 + g + 0.02], M, { skip: 'b' })
  box(stone, [-0.86, 0.85, IN.z0 + 0.06], [2.46, 0.91, -10.84], stoneCol, { skip: 'b' })
  for (const x of [0, 1.6]) {
    m.cyl('gloss', [x, 0.91, -11.13], 0.17, 0.13, '#ffffff', { seg: 12, r2: 0.23, caps: 'top', capCol: '#cfe6ee' })
    box('chrome', [x - 0.015, 1.13, IN.z0 + 0.07], [x + 0.015, 1.16, -11.24], M)
    for (const dx of [-0.12, 0.12]) m.cyl('chrome', [x + dx, 1.145, IN.z0 + 0.075], 0.025, 0.04, M, { axis: 'z', seg: 6, caps: 'top' })
    if (L === 1) continue
    // A round mirror with a ring of light behind it; the Penthouse's is framed in gold under an arch.
    m.cyl(L === 2 ? 'glowGold' : 'glowWarm', [x, 1.78, IN.z0 + 0.075], 0.49, 0.012, WHITE, { axis: 'z', seg: 18, caps: 'top' })
    m.cyl(L === 2 ? 'chrome' : 'mirror', [x, 1.78, IN.z0 + 0.075], 0.455, 0.022, L === 2 ? M : '#bdd2da', { axis: 'z', seg: 18, caps: 'top' })
    if (L === 2) m.cyl('mirror', [x, 1.78, IN.z0 + 0.075], 0.41, 0.03, '#bdd2da', { axis: 'z', seg: 18, caps: 'top' })
  }
  if (L === 1) {
    box('glowWhite', [-0.62, 1.18, IN.z0 + 0.075], [2.22, 2.42, IN.z0 + 0.085], WHITE, { skip: 'b' })
    box('mirror', [-0.56, 1.24, IN.z0 + 0.075], [2.16, 2.36, IN.z0 + 0.1], '#bdd2da', { skip: 'b' })
  }
  m.cyl('gloss', [0.8, 0.91, -11.2], 0.05, 0.2, P.accent, { seg: 6, r2: 0.03 })
  box('fabric', [2.02, 0.91, -11.3], [2.34, 1.0, -10.98], '#ffffff')
  // The shower: tiled, behind a sheet of glass, with a wide head and a lit shelf.
  box(bw, [3.3, 0.03, IN.z0], [LIFT.x0 - 0.3, 0.06, -9.4], bwc, { skip: 'd', tile: bwt })
  box(bw, [3.3, 0, IN.z0 + 0.06], [LIFT.x0 - 0.3 - g, 3, IN.z0 + 0.08], bwc, { skip: 'bd', tile: bwt })
  box(bw, [LIFT.x0 - 0.3 - g - 0.02, 0, IN.z0 + 0.06], [LIFT.x0 - 0.3 - g, 3, -9.4], bwc, { skip: 'rd', tile: bwt })
  k.pane(3.25, 0, IN.z0, 3.31, 2.2, -10)
  box('chrome', [3.24, 2.2, IN.z0 + 0.06], [3.32, 2.24, -9.98], M)
  box('chrome', [4.28, 2.42, -11.42], [4.32, 2.46, -10.6], M)
  m.cyl('chrome', [4.3, 2.36, -10.6], 0.2, 0.06, M, { seg: 12 })
  for (const h of [1.1, 1.3]) m.cyl('chrome', [4.9, h, IN.z0 + 0.08], 0.05, 0.04, M, { axis: 'z', seg: 8, caps: 'top' })
  box('paint', [3.6, 1.2, IN.z0 + 0.08], [4.1, 1.55, IN.z0 + 0.085], DARK, { skip: 'b' })
  box(N, [3.6, 1.55, IN.z0 + 0.08], [4.1, 1.575, IN.z0 + 0.1], WHITE, { skip: 'b' })
  for (const [x, c] of [[3.7, P.accent], [3.85, '#ffffff'], [3.98, P.accent2]]) m.cyl('gloss', [x, 1.2, IN.z0 + 0.14], 0.035, 0.2, c, { seg: 6 })
  box('brushed', [3.5, 0.06, -9.52], [5.1, 0.065, -9.44], '#8a9098', { skip: 'd' })
  // The tub: a deep oval, standing free in front of a tiled alcove with a light either side.
  k.S(1.3, 0, -7.7, 3.1, 0.6, -6.75)
  box('gloss', [1.3 - g, 0, -7.7 - g], [3.1 + g, 0.6, -6.75 + g], P.tub)
  box(L === 2 ? 'homesMarbleDark' : 'gloss', [1.38, 0.5, -7.62], [3.02, 0.54, -6.83], L === 2 ? '#ffffff' : '#eaf6fa')
  box('water', [1.4, 0.54, -7.6], [3.0, 0.62, -6.85], '#bfefff', { skip: 'd' })
  const tc = [2.2, -7.225]
  box(bw, [1, 0, -6.3 - g - 0.02], [3.4, L ? 2.1 : 2.6, -6.3 - g], bwc, { skip: 'fd', tile: bwt })
  box('chrome', [0.94, 0, -6.3 - g - 0.012], [3.46, L ? 2.1 : 2.66, -6.3 - g], M, { skip: 'fd' })
  if (L) {
    m.cyl('chrome', [2.2, 2.1, -6.3 - g - 0.012], 1.26, 0.012, M, { axis: 'z', seg: 16, arc: [180, 360], caps: 'bottom' })
    m.cyl(bw, [2.2, 2.1, -6.3 - g - 0.02], 1.2, 0.02, bwc, { axis: 'z', seg: 16, arc: [180, 360], caps: 'bottom', tile: bwt })
    m.cyl('mirror', [2.2, 1.85, -6.3 - g - 0.035], 0.5, 0.015, '#bdd2da', { axis: 'z', seg: 16, caps: 'bottom' })
    m.cyl('chrome', [2.2, 1.85, -6.3 - g - 0.027], 0.54, 0.007, M, { axis: 'z', seg: 16, caps: 'bottom' })
  } else picture(m, [2.2, 1.75, -6.3 - g - 0.02], 180, 1.3, 0.9, 1, '#ffffff', '#ffe3ea', [0, 0.2, 1, 0.89])
  for (const x of [1.3, 3.1]) {
    box('chrome', [x - 0.03, 1.55, -6.42], [x + 0.03, 1.6, -6.35], M)
    m.cyl('glowWarm', [x, 1.6, -6.42], 0.05, 0.3, WHITE, { seg: 8 })
  }
  const oval = (h, rx, rz) => Array.from({ length: 16 }, (_, i) => { const t = i * Math.PI / 8; return [tc[0] + Math.cos(t) * rx, h, tc[1] + Math.sin(t) * rz] })
  m.loft('chrome', [oval(0.6, 0.9, 0.475), oval(0.63, 0.9, 0.475), oval(0.63, 0.82, 0.4), oval(0.6, 0.82, 0.4)], M, { caps: false })
  m.cyl('chrome', [3.02, 0.02, -6.83], 0.022, 0.95, M, { seg: 6, caps: 'none' })
  box('chrome', [2.8, 0.95, -6.85], [3.04, 0.98, -6.81], M)
  box('chrome', [2.8, 0.9, -6.85], [2.83, 0.95, -6.81], M, { skip: 'u' })
  box('wood', [2.05, 0.605, -7.72], [2.35, 0.63, -6.73], P.wood, { tile: 0.5 })
  m.cyl('glowWarm', [2.2, 0.63, -7.5], 0.035, 0.09, WHITE, { seg: 6 })
  m.cyl('gloss', [2.2, 0.63, -6.95], 0.04, 0.16, P.accent, { seg: 6, r2: 0.025 })
  box('fabric', [1.45, 0.03, -8.45], [2.95, 0.045, -7.85], P.accent, { skip: 'd', tile: 0.3 })
  // The toilet, a rail of towels, and a plant.
  box('gloss', [4.27, 0.36, -6.52], [4.73, 0.86, -6.34], '#ffffff')
  hoop(m, 'gloss', [4.5, -6.72], [0.02, 0.13, 0.2], [0.38, 0.2, 0.27], '#ffffff', { seg: 10, lean: -0.3 })
  lid(m, 'gloss', [4.5, -6.72], 0.38, 0.2, 0.27, '#ffffff', 10)
  lid(m, 'gloss', [4.5, -6.72], 0.4, 0.21, 0.28, '#ffffff', 10)
  hoop(m, 'gloss', [4.5, -6.72], [0.38, 0.21, 0.28], [0.4, 0.21, 0.28], '#ffffff', { seg: 10 })
  box('chrome', [4.42, 0.9, -6.345], [4.58, 0.98, -6.335], M)
  for (const h of [1.0, 1.5]) box('chrome', [LIFT.x0 - 0.3 - g - 0.06, h, -8.9], [LIFT.x0 - 0.3 - g - 0.04, h + 0.02, -7.5], M)
  for (const [z, c, h] of [[-8.7, '#ffffff', 1.0], [-8.2, P.accent, 1.0], [-8.5, P.accent, 1.5], [-7.95, '#ffffff', 1.5]]) box('fabric', [LIFT.x0 - 0.3 - g - 0.09, h - 0.42, z], [LIFT.x0 - 0.3 - g - 0.02, h + 0.03, z + 0.4], c, { skip: 'r', tile: 0.3 })
  plant(m, -0.55, 0.03, -6.95, 1.2, P.pot, P.leaf, { turn: 4 })
}

/** The roof: the pool against its glass front, the sun deck, a diving board, a bar under a pergola, and the elevator's house. */
export function roof(m, solid) {
  const y = LEVEL.deck, k = kit(m, solid, 0), sand = '#f3d7b0', aqua = '#2eb8cc', p = POOL
  const f = p.floor
  m.box('tile', [IN.x0, f, IN.z0], [IN.x1, y, p.z0], sand, { skip: 'd' })
  m.box('tile', [p.x1, f, p.z0], [IN.x1, y, IN.z1], sand, { skip: 'd' })
  m.box('tile', [IN.x0, f, p.z0], [p.x0, y, IN.z1], sand, { skip: 'd' })
  // The pool: mosaic floor, glass-front water, lit coping, two steps at the back corner.
  m.box('tile', [p.x0, f, p.z0], [p.x1, f + 0.02, p.z1], aqua, { skip: 'd' })
  m.box('tile', [-2.52, f + 0.021, p.z0], [-2.48, f + 0.03, p.z1], WHITE, { skip: 'd' })
  m.box('tile', [p.x0, f, p.z0], [p.x1, y - 0.01, p.z0 + 0.02], aqua)
  m.box('tile', [p.x0, f, p.z0], [p.x0 + 0.02, y - 0.01, p.z1], aqua)
  m.box('tile', [p.x1 - 0.02, f, p.z0], [p.x1, y - 0.01, p.z1], aqua)
  m.box('water', [p.x0 + 0.02, f + 0.02, p.z0 + 0.02], [p.x1 - 0.02, p.water, 1.96], '#27d3e0')
  for (const [z0, z1, top] of [[-2.2, -1.4, f + 0.37], [-3, -2.2, f + 0.7]]) k.lump('tile', 1.7, f, z0, 2.5 - 0.03, top - g, z1, WHITE)
  for (const x of [p.x0, p.x1]) {
    m.box('chrome', [x - 0.05, y - 0.01, p.z0], [x + 0.05, y + 0.025, p.z1], '#e8eef2')
    m.box('glowTeal', [x - 0.03, y, p.z0], [x + 0.03, y + 0.03, p.z1], WHITE)
  }
  m.box('chrome', [p.x0, y - 0.01, p.z0 - 0.05], [p.x1, y + 0.025, p.z0 + 0.05], '#e8eef2')
  m.box('glowTeal', [p.x0, y, p.z0 - 0.03], [p.x1, y + 0.03, p.z0 + 0.03], WHITE)
  m.box('glowTeal', [p.x0 + 0.08, f + 0.04, 1.88], [p.x1 - 0.08, f + 0.08, 1.94], WHITE)
  // The diving board.
  k.lump('paint', -2.9, y, -5, -2.3, y + 0.28, -1.4, WHITE)
  for (const z of [-4.6, -3.8, -3, -2.2]) m.box('paint', [-2.93, y + 0.31, z], [-2.27, y + 0.315, z + 0.2], aqua, { skip: 'd' })
  m.box('glowPink', [-2.9, y + 0.31, -1.75], [-2.3, y + 0.32, -1.45], WHITE, { skip: 'd' })
  // Sun loungers along the back of the pool and down the right-hand deck, with two parasols.
  const lounger = (x, z, turn) => m.group({ at: [x, y, z], ry: turn }, () => {
    m.box('wood', [-0.35, 0.18, -1], [0.35, 0.28, 0.5], '#e8c99a')
    m.face('wood', [[-0.35, 0.28, 0.5], [0.35, 0.28, 0.5], [0.35, 0.75, 1], [-0.35, 0.75, 1]], '#e8c99a')
    m.face('fabric', [[-0.3, 0.3, 0.5], [0.3, 0.3, 0.5], [0.3, 0.77, 0.98], [-0.3, 0.77, 0.98]], '#f4c4d4', { normals: [0, 1, 2, 3].map(() => [0, 1, -1]) })
    m.box('fabric', [-0.3, 0.28, -0.95], [0.3, 0.33, 0.5], '#f7dde6')
    m.box('fabric', [-0.12, 0.33, -0.9], [0.12, 0.4, -0.55], '#e8f6f4')
    for (const lx of [-0.3, 0.3]) for (const lz of [-0.9, 0.4]) m.box('chrome', [lx - 0.02, 0, lz - 0.02], [lx + 0.02, 0.2, lz + 0.02], '#e8eef2')
  })
  for (const x of [-6.6, -5.2, -0.6, 0.8]) { lounger(x, -4.6, 180); solid(x - 0.35, y, -5.6, x + 0.35, y + 0.3, -3.6) }
  for (const z of [-1.6, 0.2]) { lounger(5.2, z, -90); solid(4.2, y, z - 0.35, 6.2, y + 0.3, z + 0.35) }
  for (const [x, z] of [[-5.9, -5.4], [6.9, -0.7]]) {
    m.cyl('chrome', [x, y, z], 0.035, 2.28, '#e8eef2', { seg: 6 })
    m.cyl('fabric', [x, y + 2.05, z], 1.3, 0.45, '#19c9bb', { seg: 12, r2: 0.05, capMat: 'fabric' })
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
  m.box('glowPink', [-8.5, y + 2.46, -11.28], [-4.3, y + 2.5, -11.24], WHITE)
  m.box('glowPink', [IN.x0 + 0.1, y + 0.04, IN.z0 + 0.1], [IN.x1 - 0.1, y + 0.1, IN.z0 + 0.18], WHITE)
  m.box('glowTeal', [p.x1 + 0.08, y + 0.04, p.z0], [IN.x1 - 0.1, y + 0.1, IN.z1 - 0.1], WHITE)

  // The elevator's house, with a neon crown (the House of Passion sign sits above on plot.js).
  m.group({ at: [0, y, 0] }, () => {
    kit(m, solid).lift(3, '#e9e2d6', WHITE)
    m.box('glowPink', [LIFT.x0 - 0.3, 2.94, LIFT.z0], [LIFT.x1, 3.02, LIFT.z1], WHITE)
  })
}
