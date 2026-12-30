// Where everything in the building is, in metres. x runs across the front, z towards the street (+z is the front), y up.
// The models and the solid boxes in plot.js are both made from these numbers, so walls you see are walls you bump into.

/** The tower's outer faces, and its inner ones (walls are 0.3 thick). */
export const OUT = { x0: -9, x1: 9, z0: -11.8, z1: 2.2 }
export const IN = { x0: -8.7, x1: 8.7, z0: -11.5, z1: 1.9 }
/** Floor levels: where feet stand. Lobby is 4 m so slot cabinets fit; every floor above is 3.6 m (camera perch). */
export const LEVEL = {
  lobby: 0,
  tables: 4,
  vip: 7.6,
  club: 11.2,
  spa: 14.8,
  pent: 18.4,
  pool: 22,
  deck: 23.2,
}
/** Glass fronts with balconies: tables through penthouse. */
export const GLAZED = [LEVEL.tables, LEVEL.vip, LEVEL.club, LEVEL.spa, LEVEL.pent]
/** Only the penthouse still uses the apartment interior mesh. */
export const APARTMENTS = [LEVEL.pent]
/** Room heights, floor to ceiling, as drawn. Slabs are drawn 0.4 thick. */
export const HIGH = { lobby: 4, club: 3.6, apartment: 3.6, hall: 3.6 }
export const TOP = 24.4
/** How thick the solid part of every floor over people's heads is. The game lifts the camera on top of anything solid whose top is
 *  within 1.3 m above it, and that would put it on the floor upstairs; a solid this thick keeps the camera far enough beneath its top.
 *  Its lower part is unseen, under the ceiling that is drawn. For the same reason a floor must be 3.6 m or more above the one under it. */
export const THICK = 1.15
/** The top of the walls of the elevator's house on the roof; its roof lies on them. Gold cross sits on this. */
export const HOUSE = LEVEL.deck + 3.3
/** The elevator alcove, the same on every floor, open towards the front. */
export const LIFT = { x0: 5.6, x1: 8.7, z0: -11.5, z1: -8.6, high: 3 }
/** The rooftop pool. Its front wall is the glass of the facade. */
export const POOL = { x0: -7.5, x1: 2.5, z0: -3, z1: 1.9, floor: LEVEL.pool, water: LEVEL.pool + 0.85 }
/** Balconies run between the two pylons at the front corners. */
export const BALCONY = { x0: -8.4, x1: 8.4, z1: 3.5, door: [-7.5, -6] }
/** The elevator's buttons, in the order they sit on the panel: the floor each goes to, and its light. plot.js has the same order. */
export const BUTTONS = [
  ['lobby', 'glowGold'],
  ['tables', 'glowPink'],
  ['vip', 'glowTeal'],
  ['club', 'glowWhite'],
  ['spa', 'glowPurple'],
  ['pent', 'glowGold'],
  ['deck', 'glowBlue'],
]
export const BUTTON_X = i => 6.12 + 0.32 * i
/** Lobby back door, left of the desk: a hole in the rear wall so you can walk out of the building. */
export const BACK_DOOR = { x0: -4.25, x1: -2.45, y1: 2.55 }
/** Unused: lift-first lobby, no gallery stairs (4 m lobby sits under the tables slab). */
export const STAIRS = { steps: 12, rise: 0.3, tread: 0.45, wide: 1.6, from: -3.1, top: 3.6 }
/** The pool table in the club: its middle, on the club's floor, long side along z. hw and hl are half the playing surface, r a ball. */
export const TABLE = { x: 5.4, z: -2.55, hw: 0.65, hl: 1.3, top: 0.82, r: 0.05 }
/** The dartboard on the club's right wall: its middle, and how far out the scoring rings reach, in metres. */
export const BOARD = { x: 8.62, y: 1.75, z: 1.0, reach: 0.6 }
/** The driveway loop: two straights joined by half circles, about the island. */
export const LOOP = { xa: -5.4, xb: -0.6, z: 8.2, r: 2.45 }
/** Visible walls are this much fatter than the solid boxes inside them, so the boxes never show. */
export const SKIN = 0.03
/** Stepped pyramid envelope: wide gold base, each casino floor steps in, cap under the cross.
 *  The lift stays a gold spine on the right-rear so the cab never leaves the shaft. */
export const PY = {
  cx: 0,
  cz: -4.15,
  apexY: 31.15,
  baseX: 11.35,
  baseZ: 7.85,
}
/** Half-width and half-depth of the pyramid at height y (tapers to a point at PY.apexY). */
export function pyHalf(y) {
  const t = Math.max(0, Math.min(1, y / PY.apexY))
  return { hx: PY.baseX * (1 - t) + 0.18 * t, hz: PY.baseZ * (1 - t) + 0.18 * t }
}
/** Outer plate of the pyramid at a floor. Lift shaft is allowed to sit outside this on the right. */
export function plate(y) {
  const { hx, hz } = pyHalf(y)
  return { x0: PY.cx - hx, x1: PY.cx + hx, z0: PY.cz - hz, z1: PY.cz + hz }
}

/** The stepped pyramid: three leaning stone tiers, each wider than the rooms inside it (IN is 8.7 either side), then a glass crown.
 *  y0, y1: from and to. x0, x1: half-widths at the foot and the top. f0, f1: how far forward the front is at the foot and the top. */
export const TIERS = [
  { y0: 0, y1: LEVEL.vip, x0: 11.85, x1: 11.1, f0: 4.3, f1: 3.6 },
  { y0: LEVEL.vip, y1: LEVEL.spa, x0: 10.5, x1: 9.95, f0: 3.2, f1: 2.95 },
  { y0: LEVEL.spa, y1: LEVEL.deck, x0: 9.5, x1: 9.15, f0: 2.75, f1: 2.45 },
]
/** The back of every tier stands upright, just inside the plot's edge. */
export const BACK = -11.93
/** The glass crown over the pool. Its glass starts above people's heads; under that there are only ribs. */
export const CROWN = { y0: LEVEL.deck, glass: LEVEL.deck + 2.4, apexY: 31.4, hx: 9.1, z0: -11.8, z1: 2.3 }
/** Half the width, at height y, of the pyramid drawn on the front: one straight line from the ground to the tip. */
export const faceHalf = y => 11.6 * (1 - y / CROWN.apexY)

/** Collects the solid boxes as the models are made. clear: true for one that must not be seen (floors you look at, glass). */
export function solidList() {
  const list = []
  const solid = (x0, y0, z0, x1, y1, z1, clear = false) => {
    if (!(x1 > x0 && y1 > y0 && z1 > z0)) throw new Error(`a solid with no size: ${[x0, y0, z0, x1, y1, z1]}`)
    list.push([x0, y0, z0, x1, y1, z1].map(v => Math.round(v * 1000) / 1000).concat(clear ? [1] : []))
  }
  return { list, solid }
}
