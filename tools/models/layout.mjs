// Where everything in the building is, in metres. x runs across the front, z towards the street (+z is the front), y up.
// The models and the solid boxes in plot.js are both made from these numbers, so walls you see are walls you bump into.

/** The tower's outer faces, and its inner ones (walls are 0.3 thick). */
export const OUT = { x0: -9, x1: 9, z0: -11.8, z1: 2.2 }
export const IN = { x0: -8.7, x1: 8.7, z0: -11.5, z1: 1.9 }
/** Floor levels: where feet stand. */
export const LEVEL = { lobby: 0, club: 7.2, a: 12.2, b: 16.2, ph: 20.2, pool: 24.2, deck: 25.2 }
export const APARTMENTS = [LEVEL.a, LEVEL.b, LEVEL.ph]
/** Room heights, floor to ceiling, as drawn. Slabs are drawn 0.4 thick. */
export const HIGH = { lobby: 6.8, club: 4.6, apartment: 3.6 }
export const TOP = 26.3
/** How thick the solid part of every floor over people's heads is. The game lifts the camera on top of anything solid whose top is
 *  within 1.3 m above it, and that would put it on the floor upstairs; a solid this thick keeps the camera far enough beneath its top.
 *  Its lower part is unseen, under the ceiling that is drawn. For the same reason a floor must be 3.6 m or more above the one under it. */
export const THICK = 1.15
/** The top of the walls of the elevator's house on the roof; its roof lies on them. */
export const HOUSE = LEVEL.deck + 3.3
/** The elevator alcove, the same on every floor, open towards the front. */
export const LIFT = { x0: 5.6, x1: 8.7, z0: -11.5, z1: -8.6, high: 3 }
/** The rooftop pool. Its front wall is the glass of the facade. */
export const POOL = { x0: -7.5, x1: 2.5, z0: -3, z1: 1.9, floor: LEVEL.pool, water: LEVEL.pool + 0.85 }
/** Balconies run between the two pylons at the front corners. */
export const BALCONY = { x0: -8.4, x1: 8.4, z1: 3.5, door: [-7.5, -6] }
/** The elevator's buttons, in the order they sit on the panel: the floor each goes to, and its light. plot.js has the same order. */
export const BUTTONS = [['club', 'glowWhite'], ['lobby', 'glowGold'], ['a', 'glowPink'], ['b', 'glowTeal'], ['ph', 'glowPurple'], ['deck', 'glowBlue']]
export const BUTTON_X = i => 6.3 + 0.36 * i
/** Lobby back door, left of the desk: a hole in the rear wall so you can walk out of the building. */
export const BACK_DOOR = { x0: -4.25, x1: -2.45, y1: 2.55 }
/** The lobby's twin stairs and the gallery they climb to. */
export const STAIRS = { steps: 12, rise: 0.3, tread: 0.45, wide: 1.6, from: -3.1, top: 3.6 }
/** The pool table in the club: its middle, on the club's floor, long side along z. hw and hl are half the playing surface, r a ball. */
export const TABLE = { x: 5.4, z: -2.55, hw: 0.65, hl: 1.3, top: 0.82, r: 0.05 }
/** The dartboard on the club's right wall: its middle, and how far out the scoring rings reach, in metres. */
export const BOARD = { x: 8.62, y: 1.75, z: 1.0, reach: 0.6 }
/** The driveway loop: two straights joined by half circles, about the island. */
export const LOOP = { xa: -5.4, xb: -0.6, z: 8.2, r: 2.45 }
/** Visible walls are this much fatter than the solid boxes inside them, so the boxes never show. */
export const SKIN = 0.03

/** Collects the solid boxes as the models are made. clear: true for one that must not be seen (floors you look at, glass). */
export function solidList() {
  const list = []
  const solid = (x0, y0, z0, x1, y1, z1, clear = false) => {
    if (!(x1 > x0 && y1 > y0 && z1 > z0)) throw new Error(`a solid with no size: ${[x0, y0, z0, x1, y1, z1]}`)
    list.push([x0, y0, z0, x1, y1, z1].map(v => Math.round(v * 1000) / 1000).concat(clear ? [1] : []))
  }
  return { list, solid }
}
