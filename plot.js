// The House Of Passion: a Miami highrise. It runs in the browser of everyone who comes near: see AFTERPARTY.md.
// The models in files/ and the SOLIDS list below are made by tools/build-models.mjs, from the same measurements.
// What costs $PARTY is listed, with its price, in the "shop" of plot.json. Coming in, the elevator, the roof, the screen and the DJ are free.
/** @param {import('./plot').Plot} plot */
export default function (plot) {
  // Which way the front faces: 0 is +z (the side the preview starts on), 1 is +x, 2 is -z, 3 is -x.
  // Everything below is written for 0, and this one number turns the whole building.
  const FACING = 3
  const quarter = FACING * 90, TAU = Math.PI * 2
  /** A spot in the building's own terms, as a spot on the plot; and back again. */
  const spot = ([x, y, z]) => (FACING === 0 ? [x, y, z] : FACING === 1 ? [z, y, -x] : FACING === 2 ? [-x, y, -z] : [-z, y, x])
  const home = ([x, y, z]) => (FACING === 0 ? [x, y, z] : FACING === 1 ? [-z, y, x] : FACING === 2 ? [-x, y, -z] : [z, y, -x])
  const span = ([w, h, d]) => (FACING % 2 ? [d, h, w] : [w, h, d])
  /** A box from its lowest corner to its highest. */
  const box = (x0, y0, z0, x1, y1, z1, look = {}) => plot.box({ at: spot([(x0 + x1) / 2, y0, (z0 + z1) / 2]), size: span([x1 - x0, y1 - y0, z1 - z0]), ...look })
  /** A box about a spot on the floor: unseen unless it is given a look, for the things E works on. */
  const pad = (x, y, z, w, h, d, look = {}) => box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, { opacity: 0, solid: false, ...look })
  /** A lit post to press E at. */
  const post = (x, y, z, color, high = 1) => pad(x, y, z, 0.2, high, 0.2, { opacity: 1, color, glow: 1.3 })
  const model = (file, at = [0, 0, 0], look = {}) => plot.model(file, { ...look, at: spot(at), turn: [0, (look.turn ?? 0) + quarter, 0] })
  const words = (text, at, look = {}) => plot.words(text, { ...look, at: spot(at), turn: [0, (look.turn ?? 0) + quarter, 0] })
  /** Words that can change: give it the new text. */
  const label = (at, look) => {
    let thing = null, shown = ''
    return text => { if (text === shown) return; shown = text; if (thing) thing.remove(); thing = text ? words(text, at, look) : null }
  }
  /** Where the player is, in the building's terms, or null when they are not near. */
  const here = () => (plot.me.at ? home(plot.me.at) : null)
  const sound = (name, at, volume = 0.5) => plot.sound(name, { at: spot(at), volume })
  /** Like plot.every, but counted in the frames' own time: it keeps going whatever the shared clock does. Run from plot.frame, below. */
  const rounds = []
  const each = (seconds, fn) => { rounds.push({ seconds, fn, left: seconds }) }
  const PINK = '#ff4fa8', TEAL = '#19e6d8', GOLD = '#ffc24a', WHITE = '#ffffff'
  // What is open. Anything still being tested is left shut: its stand is put away, it is not in the shop in plot.json, and nothing is
  // charged for it. tools/shop.mjs sets this line and the shop together. darts and pool are the solo games; matches are those for a stake.
  const OPEN = { laps: true, darts: true, pool: true, matches: false }
  /** Stands in for thing.sells(id, fn, o) while that thing is not on sale: its stand is put away. */
  const soon = thing => thing.set({ visible: false })
  // A name for this screen, this visit only. Used in the visitor book and in matches. Never a wallet.
  const me = Math.random().toString(36).slice(2, 10)

  // SOLIDS:BEGIN (written by tools/build-models.mjs: x0, y0, z0, x1, y1, z1, then 1 for one that is see-through)
  const SOLIDS = [
    [-9, 0, -11.8, 9, 26.3, -11.5],
    [-9, 0, -11.5, -8.7, 26.3, 2.2],
    [8.7, 0, -11.5, 9, 26.3, 2.2],
    [-9, 0, 2.2, -8.4, 27.7, 3.5],
    [8.4, 0, 2.2, 9, 27.7, 3.5],
    [-9, 6.05, -11.8, 9, 7.2, 2.2, 1],
    [-9, 11.05, -11.8, 9, 12.2, 3.5, 1],
    [-9, 15.05, -11.8, 9, 16.2, 3.5, 1],
    [-9, 19.05, -11.8, 9, 20.2, 3.5, 1],
    [-9, 23.05, -11.8, 9, 24.2, 2.2, 1],
    [-8.7, 0, 1.9, -2, 6.8, 2.2, 1],
    [2, 0, 1.9, 8.7, 6.8, 2.2, 1],
    [-2, 3.2, 1.9, 2, 6.8, 2.2, 1],
    [-8.7, 7.2, 1.9, 8.7, 11.8, 2.2],
    [-8.7, 12.2, 1.9, -7.5, 23.8, 2.2, 1],
    [-6, 12.2, 1.9, 8.7, 23.8, 2.2, 1],
    [-7.5, 14.6, 1.9, -6, 15.8, 2.2, 1],
    [-8.4, 12.2, 3.4, 8.4, 13.2, 3.5],
    [-7.5, 18.6, 1.9, -6, 19.8, 2.2, 1],
    [-8.4, 16.2, 3.4, 8.4, 17.2, 3.5],
    [-7.5, 22.6, 1.9, -6, 23.8, 2.2, 1],
    [-8.4, 20.2, 3.4, 8.4, 21.2, 3.5],
    [-9, 24.2, -11.8, 9, 25.2, -3, 1],
    [2.5, 24.2, -3, 9, 25.2, 2.2, 1],
    [-9, 24.2, -3, -7.5, 25.2, 2.2, 1],
    [2.5, 25.2, 1.9, 8.7, 26.3, 2.2],
    [-8.7, 25.2, 1.9, -7.5, 26.3, 2.2],
    [-7.5, 24.2, 1.9, 2.5, 26.3, 2.2, 1],
    [5.3, 6.8, -11.5, 5.6, 28.5, -8.6],
    [5.3, 26.3, -11.8, 9, 28.5, -11.5],
    [8.7, 26.3, -11.5, 9, 28.5, -8.6],
    [5.3, 27.65, -11.8, 9, 28.8, -8.6, 1],
    [-3.72, 0, 4.03, -3.48, 4, 4.27],
    [3.48, 0, 4.03, 3.72, 4, 4.27],
    [-6.3, 0, 7.3, 0.3, 0.2, 9.1, 1],
    [-4.1, 0, 7.1, -1.9, 0.55, 9.3, 1],
    [5.98, 0, 4.83, 6.32, 0.85, 11.87],
    [10.13, 0, 4.93, 10.67, 1.1, 9.87],
    [11.58, 0, 4.93, 11.87, 2.3, 9.87],
    [-8.7, 0, -3.55, -7.1, 0.3, -3.1],
    [-8.7, 0, -4, -7.1, 0.6, -3.55],
    [-8.7, 0, -4.45, -7.1, 0.9, -4],
    [-8.7, 0, -4.9, -7.1, 1.2, -4.45],
    [-8.7, 0, -5.35, -7.1, 1.5, -4.9],
    [-8.7, 0, -5.8, -7.1, 1.8, -5.35],
    [-8.7, 0, -6.25, -7.1, 2.1, -5.8],
    [-8.7, 0, -6.7, -7.1, 2.4, -6.25],
    [-8.7, 0, -7.15, -7.1, 2.7, -6.7],
    [-8.7, 0, -7.6, -7.1, 3, -7.15],
    [-8.7, 0, -8.05, -7.1, 3.3, -7.6],
    [-8.7, 0, -8.5, -7.1, 3.6, -8.05],
    [7.1, 0, -3.55, 8.7, 0.3, -3.1],
    [7.1, 0, -4, 8.7, 0.6, -3.55],
    [7.1, 0, -4.45, 8.7, 0.9, -4],
    [7.1, 0, -4.9, 8.7, 1.2, -4.45],
    [7.1, 0, -5.35, 8.7, 1.5, -4.9],
    [7.1, 0, -5.8, 8.7, 1.8, -5.35],
    [7.1, 0, -6.25, 8.7, 2.1, -5.8],
    [7.1, 0, -6.7, 8.7, 2.4, -6.25],
    [7.1, 0, -7.15, 8.7, 2.7, -6.7],
    [7.1, 0, -7.6, 8.7, 3, -7.15],
    [7.1, 0, -8.05, 8.7, 3.3, -7.6],
    [7.1, 0, -8.5, 8.7, 3.6, -8.05],
    [-8.7, 0, -11.5, -5.6, 3.6, -8.5, 1],
    [5.3, 0, -11.5, 5.6, 2.45, -8.6],
    [5.3, 2.45, -11.5, 8.7, 3.6, -8.5, 1],
    [-5.6, 2.45, -11.5, 5.3, 3.6, -10, 1],
    [-5.6, 3.6, -10.08, 5.3, 4.6, -10, 1],
    [-7.1, 3.6, -8.58, -5.6, 4.6, -8.5, 1],
    [-5.68, 3.6, -10, -5.6, 4.6, -8.58, 1],
    [5.3, 3.6, -8.58, 7.1, 4.6, -8.5, 1],
    [5.3, 3.6, -10, 5.38, 4.6, -8.58, 1],
    [-8.5, 3.6, -11.2, -6.4, 4.05, -10.3],
    [6.2, 3.6, -11.2, 8.3, 4.05, -10.3],
    [-2.6, 0, -8.5, 2.6, 1.08, -7.7],
    [-8.5, 0, -2.3, -7.6, 0.45, 0.9],
    [7.6, 0, -2.3, 8.5, 0.45, 0.9],
    [-5, 7.2, -0.6, 5, 7.5, 1.9],
    [-1.7, 7.5, 0.1, 1.7, 8.5, 0.85],
    [-4.95, 7.5, 0.8, -3.85, 11, 1.7],
    [-3.65, 7.5, 0.8, -2.55, 11, 1.7],
    [2.55, 7.5, 0.8, 3.65, 11, 1.7],
    [3.85, 7.5, 0.8, 4.95, 11, 1.7],
    [-8.45, 7.2, 0.7, -7.15, 8.5, 1.8],
    [-6.95, 7.2, 0.7, -5.65, 8.5, 1.8],
    [5.65, 7.2, 0.7, 6.95, 8.5, 1.8],
    [7.15, 7.2, 0.7, 8.45, 8.5, 1.8],
    [-7.5, 7.2, -10.6, -6.9, 8.28, -5.2],
    [-3.6, 7.2, -8.6, 0.8, 7.65, -7.7],
    [-5.2, 7.2, -10.6, -4.3, 7.65, -8.9],
    [4.55, 7.2, -5.2, 6.25, 8.08, -2.2],
    [-8.7, 12.2, -6.3, -3.3, 15.8, -6],
    [-2.1, 12.2, -6.3, 5.6, 15.8, -6],
    [-1.5, 12.2, -11.5, -1.2, 15.8, -8.2],
    [-1.5, 12.2, -7, -1.2, 15.8, -6.3],
    [5.3, 12.2, -8.6, 5.6, 15.8, -6.3],
    [5.6, 12.2, -8.6, 6.2, 15.8, -8.52, 1],
    [7.4, 12.2, -8.6, 8.7, 15.8, -8.52, 1],
    [8.05, 12.2, -7.4, 8.64, 13.12, -1.6],
    [7.95, 12.2, -8.35, 8.64, 14.3, -7.45],
    [5, 12.2, -6.4, 6, 13.12, -3.6],
    [-2.4, 12.2, -1.9, 1.8, 12.65, -0.9],
    [1.8, 12.2, -3.6, 2.8, 12.65, -0.9],
    [-1.7, 12.2, -5.97, 1.3, 12.65, -5.55],
    [4, 12.9, -1.1, 6.2, 12.96, 0],
    [-7.3, 12.2, -11.4, -4.9, 12.5, -9],
    [-8.64, 12.2, -8.6, -8, 14.6, -6.5],
    [-0.8, 12.2, -11.44, 2.4, 13.05, -10.9],
    [3.25, 12.2, -11.5, 3.31, 14.4, -10, 1],
    [1.3, 12.2, -7.7, 3.1, 12.8, -6.75],
    [-8.7, 16.2, -6.3, -3.3, 19.8, -6],
    [-2.1, 16.2, -6.3, 5.6, 19.8, -6],
    [-1.5, 16.2, -11.5, -1.2, 19.8, -8.2],
    [-1.5, 16.2, -7, -1.2, 19.8, -6.3],
    [5.3, 16.2, -8.6, 5.6, 19.8, -6.3],
    [5.6, 16.2, -8.6, 6.2, 19.8, -8.52, 1],
    [7.4, 16.2, -8.6, 8.7, 19.8, -8.52, 1],
    [8.05, 16.2, -7.4, 8.64, 17.12, -1.6],
    [7.95, 16.2, -8.35, 8.64, 18.3, -7.45],
    [5, 16.2, -6.4, 6, 17.12, -3.6],
    [-2.4, 16.2, -1.9, 1.8, 16.65, -0.9],
    [1.8, 16.2, -3.6, 2.8, 16.65, -0.9],
    [-1.7, 16.2, -5.97, 1.3, 16.65, -5.55],
    [4, 16.9, -1.1, 6.2, 16.96, 0],
    [-7.3, 16.2, -11.4, -4.9, 16.5, -9],
    [-8.64, 16.2, -8.6, -8, 18.6, -6.5],
    [-0.8, 16.2, -11.44, 2.4, 17.05, -10.9],
    [3.25, 16.2, -11.5, 3.31, 18.4, -10, 1],
    [1.3, 16.2, -7.7, 3.1, 16.8, -6.75],
    [-8.7, 20.2, -6.3, -3.3, 23.8, -6],
    [-2.1, 20.2, -6.3, 5.6, 23.8, -6],
    [-1.5, 20.2, -11.5, -1.2, 23.8, -8.2],
    [-1.5, 20.2, -7, -1.2, 23.8, -6.3],
    [5.3, 20.2, -8.6, 5.6, 23.8, -6.3],
    [5.6, 20.2, -8.6, 6.2, 23.8, -8.52, 1],
    [7.4, 20.2, -8.6, 8.7, 23.8, -8.52, 1],
    [8.05, 20.2, -7.4, 8.64, 21.12, -1.6],
    [7.95, 20.2, -8.35, 8.64, 22.3, -7.45],
    [5, 20.2, -6.4, 6, 21.12, -3.6],
    [-2.4, 20.2, -1.9, 1.8, 20.65, -0.9],
    [1.8, 20.2, -3.6, 2.8, 20.65, -0.9],
    [-1.7, 20.2, -5.97, 1.3, 20.65, -5.55],
    [4, 20.9, -1.1, 6.2, 20.96, 0],
    [-7.3, 20.2, -11.4, -4.9, 20.5, -9],
    [-8.64, 20.2, -8.6, -8, 22.6, -6.5],
    [-0.8, 20.2, -11.44, 2.4, 21.05, -10.9],
    [3.25, 20.2, -11.5, 3.31, 22.4, -10, 1],
    [1.3, 20.2, -7.7, 3.1, 20.8, -6.75],
    [1.7, 24.2, -2.2, 2.47, 24.54, -1.4],
    [1.7, 24.2, -3, 2.47, 24.87, -2.2],
    [-2.9, 25.2, -5, -2.3, 25.48, -1.4],
    [-6.95, 25.2, -5.6, -6.25, 25.5, -3.6],
    [-5.55, 25.2, -5.6, -4.85, 25.5, -3.6],
    [-0.95, 25.2, -5.6, -0.25, 25.5, -3.6],
    [0.45, 25.2, -5.6, 1.15, 25.5, -3.6],
    [4.2, 25.2, -1.95, 6.2, 25.5, -1.25],
    [4.2, 25.2, -0.15, 6.2, 25.5, 0.55],
    [-8.2, 25.2, -10.1, -4.6, 26.25, -9.5],
    [-8.3, 25.2, -11.5, -4.5, 26.3, -11.1],
  ]
  // SOLIDS:END
  // Camera sits about 1.5 m above the feet and perches on any solid whose top is between +1.5 and +2.8 m.
  // Lobby desks are lower, so reception walks smoothly. Taller furniture and short glass in the other rooms
  // were in that band: shrink the short ones, raise the tall ones to the ceiling so the camera ignores them.
  const STANDS = [0, 7.2, 12.2, 16.2, 20.2, 24.2, 25.2]
  const standY = y => STANDS.reduce((best, f) => (y + 0.05 >= f && f >= best ? f : best), 0)
  const roomHigh = feet => (feet >= 24 ? 3.2 : feet >= 12 ? 3.55 : feet >= 7.2 ? 4.55 : 6.7)
  for (const [x0, y0, z0, x1, y1, z1, clear] of SOLIDS) {
    let top = y1
    const feet = standY(y0), above = y1 - feet
    // Leave the lobby (and its stairs) as built: reception already walks. Other floors: furniture
    // whose top sits in the camera perch band is shrunk or raised to the ceiling.
    if (feet > 0 && Math.abs(y0 - feet) < 0.4 && above > 1.48 && above < 2.85) top = (y1 - y0 >= 2 ? feet + roomHigh(feet) : feet + 1.12)
    box(x0, y0, z0, x1, top, z1, clear ? { solid: true, opacity: 0 } : { solid: true, color: '#3a3c46' })
  }

  // ---------------------------------------------------------------- The building
  // Where feet stand on each floor: the same numbers as tools/models/layout.mjs. The pool's floor is a metre under the deck.
  const LEVEL = { club: 7.2, a: 12.2, b: 16.2, ph: 20.2, pool: 24.2, deck: 25.2 }
  model('files/tower.glb')
  model('files/front.glb')
  model('files/lobby.glb')
  model('files/scareface.glb', [0, LEVEL.ph + 1.7, 2.28])
  model('files/club.glb', [0, LEVEL.club, 0])
  model('files/home-a.glb', [0, LEVEL.a, 0])
  model('files/home-b.glb', [0, LEVEL.b, 0])
  model('files/home-ph.glb', [0, LEVEL.ph, 0])
  model('files/roof.glb')
  const host = model('files/host.glb', [0, 0, -9.3])
  host.loaded((_, anims) => { if (anims.includes('Wave')) host.play('Wave'); else if (anims.includes('Idle')) host.play('Idle') })
  // Palms frame the front door, off the carpet, the loop and the door opening. Roof palms stay in the quiet corners.
  for (const [x, y, z, turn, scale] of [[-4.45, 0, 3.45, -18, 1], [4.45, 0, 3.45, 18, 1], [8.05, LEVEL.deck, -9.15, 40, 0.5], [-8.05, LEVEL.deck, 1.55, 200, 0.5]]) model('files/palm.glb', [x, y, z], { turn, scale })
  box(-4.62, 0, 3.28, -4.28, 1.12, 3.62, { solid: true, opacity: 0 })
  box(4.28, 0, 3.28, 4.62, 1.12, 3.62, { solid: true, opacity: 0 })
  // Bodyguards: the kit cannot read a player's bag. These two watch a tyre and a barrel on this plot; empty hands walk in.
  const doorLeft = model('files/guard.glb', [-2.55, 0, 3.15], { turn: 10, scale: 1.12 })
  const doorRight = model('files/guard.glb', [2.55, 0, 3.15], { turn: -10, scale: 1.12 })
  const GUARD = [[doorLeft, -2.55, 3.15, 10], [doorRight, 2.55, 3.15, -10]]
  const doorTalk = line => { plot.say(line, 4); sound('tick', [0, 1.4, 3.15], 0.35) }
  let carrying = null, shotAt = -20, warned = false, aimed = false
  const dropJunk = () => {
    if (!carrying) return
    carrying.mesh.set({ visible: true })
    carrying = null
    aimed = false
    warned = false
    plot.say('On the ground. You can walk in.', 3)
  }
  const speakDoor = line => {
    if (carrying) { dropJunk(); doorTalk('Good. Hands empty. You are on the list.'); return }
    doorTalk(line)
  }
  pad(-2.55, 0, 3.15, 0.9, 1.8, 0.9).use('speak to the door', () => speakDoor('You are on the list. No tyres, no barrels past this door.'), { reach: 1.5 })
  pad(2.55, 0, 3.15, 0.9, 1.8, 0.9).use('speak to the door', () => speakDoor('Keep it civil. Drop any tyre or barrel before you walk in.'), { reach: 1.5 })
  const tyreM = plot.model('props:old-tyre', { at: spot([8.35, 0, 5.15]), fit: 0.9, turn: [0, quarter + 25, 0] })
  const barrelM = plot.model('props:barrel-01', { at: spot([8.95, 0, 4.85]), fit: 1.05, turn: [0, quarter, 0] })
  const junk = [{ name: 'tyre', mesh: tyreM }, { name: 'barrel', mesh: barrelM }]
  const grab = item => {
    if (carrying) return plot.say('Hands are full. Speak to a guard to put it down, or they will fire if you go in.', 4)
    carrying = item
    warned = false
    item.mesh.set({ visible: false })
    plot.say(`You picked up the ${item.name}. The door is live. Drop it, or they shoot if you step inside.`, 5)
  }
  tyreM.use('pick up the tyre', () => grab(junk[0]), { reach: 1.5 })
  barrelM.use('pick up the barrel', () => grab(junk[1]), { reach: 1.5 })
  const inDoor = p => p[1] < 2.4 && p[0] > -2.2 && p[0] < 2.2 && p[2] > 1.5 && p[2] < 3.55
  const inHall = p => p[1] < 6.4 && p[0] > -8.6 && p[0] < 8.6 && p[2] < 2.05 && p[2] > -11.4
  const inYard = p => p[1] < 3.2 && p[2] > 2.2
  const bang = () => {
    shotAt = plot.time
    aimed = false
    warned = true
    doorLeft.set({ glow: 4 }); doorRight.set({ glow: 4 })
    plot.after(0.14, () => { doorLeft.set({ glow: 0 }); doorRight.set({ glow: 0 }) })
    sound('blast', [-2.55, 1.4, 3.15], 0.95)
    sound('hit', [2.55, 1.4, 3.15], 0.85)
    plot.say('The door fired. You chose to walk in holding it. Down on the grass.', 5)
    plot.push(spot([0, 12, 22]))
    plot.after(0.35, () => plot.place(spot([0, 0.12, 8.6])))
    if (carrying) { carrying.mesh.set({ visible: true }); carrying = null }
  }
  const faceGuards = p => {
    for (const [g, gx, gz, rest] of GUARD) {
      if (!carrying || !p) { g.set({ turn: [0, rest + quarter, 0], glow: 0 }); continue }
      const yaw = Math.atan2(p[0] - gx, p[2] - gz) * 180 / Math.PI
      g.set({ turn: [22, yaw + quarter, 0], glow: 2.4 })
    }
  }
  // Slim crowd so both supercars and the bartender stay under the triangle cap.
  const person = (file, at, turn, clip) => {
    const thing = model(file, at, { turn })
    thing.loaded((_, anims) => { if (anims.includes(clip)) thing.play(clip) })
    return thing
  }
  person('files/kat.glb', [-5.2, LEVEL.deck, -4.55], 180, 'Sit')
  person('files/lena.glb', [0.8, LEVEL.deck, -4.55], 180, 'Sit')
  person('files/mia.glb', [-2.8, LEVEL.club, -4.1], 25, 'Dance')
  const mixer = person('files/chef.glb', [9.48, 0, 7.35], 90, 'Idle')
  for (const [x, z, turn] of [[7.05, -5.35, -90], [6.85, -2.05, -90], [4.55, -5.55, 40], [2.05, -9.55, 15], [6.55, -3.7, -90], [4.25, -3.7, 90]]) {
    model('files/chair.glb', [x, LEVEL.club, z], { turn })
  }
  pad(6.55, LEVEL.club, -3.7, 0.55, 0.7, 0.55).use('sit by the pool table', () => { plot.place(spot([6.55, LEVEL.club + 0.52, -3.7])); plot.say('Front row for the table.', 2) }, { reach: 1.3 })
  pad(4.25, LEVEL.club, -3.7, 0.55, 0.7, 0.55).use('sit by the pool table', () => { plot.place(spot([4.25, LEVEL.club + 0.52, -3.7])); plot.say('A seat by the felt.', 2) }, { reach: 1.3 })
  pad(-7.2, LEVEL.deck, -0.35, 0.8, 1.6, 0.8).use('say hello', () => plot.say('The water is perfect up here. Come in!', 3), { reach: 1.4 })
  let barTalk = 0
  const barLine = () => {
    const lines = [
      { does: 'talk to the bartender', line: 'Welcome. Mint cooler on the left, sunset punch on the right. E on a bottle, or E here again.' },
      { does: 'ask for a mint cooler', line: 'Mint cooler, 30 $PARTY. Ice, mint, glass in front of you. Press E on the green bottle.' },
      { does: 'ask for sunset punch', line: 'Sunset punch, 40 $PARTY. Orange sky in a glass. Press E on the orange bottle.' },
      { does: 'just look around', line: 'Look around. The loop is free to hop in. The house is open behind the guards.' },
    ]
    const s = lines[barTalk % lines.length]
    barTalk++
    plot.say(s.line, 6)
    sound('chips', [9.5, 1.2, 7.3], 0.4)
    mixer.use(s.does, barLine, { reach: 1.6 })
    barPad.use(s.does, barLine, { reach: 1.5 })
  }
  const barPad = pad(9.35, 0, 7.35, 0.9, 1.6, 0.9)
  mixer.use('talk to the bartender', barLine, { reach: 1.6 })
  barPad.use('talk to the bartender', barLine, { reach: 1.5 })
  const neonSign = words('The House Of Passion', [0, 8.85, 2.36], { size: 0.9, color: PINK, glow: 3.4 })
  words('The House Of Passion', [-1.75, LEVEL.deck + 3.2, -11.3], { size: 0.9, color: PINK, glow: 3 })
  words('The House Of Passion', [-4.6, 4.55, -9.85], { size: 0.28, color: PINK, glow: 2.4 })
  words('BEACH BAR', [10, 2.25, 7.4], { size: 0.3, color: TEAL, glow: 2.2, turn: -90 })
  words('ELEVATOR', [6.35, 2.85, -8.42], { size: 0.32, color: GOLD, glow: 2.4 })
  words('RECEPTION', [0, 0.4, -7.62], { size: 0.26, color: GOLD, glow: 1.6 })
  // Six lamps is the most a plot may have: the hall, the door, three in the club and one over the pool.
  const lamp = (x, y, z, color, reach, strength) => plot.lamp({ at: spot([x, y, z]), color, reach, strength })
  lamp(0, 3.7, -3, '#ffd7a0', 15, 1.8)
  lamp(0, 3.6, 3.4, PINK, 9, 1.2)
  lamp(-5.5, LEVEL.club + 3.4, -7.5, WHITE, 10, 1.2)
  lamp(5.4, LEVEL.club + 2.3, -3.7, WHITE, 8, 1.4)
  const stageLamp = lamp(0, LEVEL.club + 3.8, -2.6, WHITE, 13, 2)
  lamp(-2.5, 24.55, -0.4, TEAL, 14, 1.6)

  // ---------------------------------------------------------------- The elevator: a cab ride with a chime, not a snap
  const FLOORS = [
    { y: LEVEL.club, name: 'the basement club' }, { y: 0, name: 'the lobby' }, { y: LEVEL.a, name: 'Apartment A' },
    { y: LEVEL.b, name: 'Apartment B' }, { y: LEVEL.ph, name: 'the Penthouse' }, { y: LEVEL.deck, name: 'the roof pool' },
  ]
  /** Which of FLOORS someone whose feet are at y is on. The pool's floor counts as the roof. */
  const floorAt = y => (y < LEVEL.club - 0.3 ? 1 : y < LEVEL.a - 0.3 ? 0 : y < LEVEL.b - 0.3 ? 2 : y < LEVEL.ph - 0.3 ? 3 : y < LEVEL.deck - 1.3 ? 4 : 5)
  const COL = [6.52, 7.15, 7.78], ROW = [1.42, 0.98]
  const CAB = { x: 7.15, z: -9.85 }
  const PANEL_Z = -11.18
  const buttonAt = (i, y) => [COL[i % 3], y + ROW[Math.floor(i / 3)], PANEL_Z]
  const inCab = p => !!p && p[0] > 5.85 && p[0] < 8.55 && p[2] > -11.4 && p[2] < -8.52
  let liftRide = null, liftTick = 0
  const cabinLight = plot.ball({ at: spot([CAB.x, 2.35, CAB.z]), size: [0.42, 0.1, 0.42], color: PINK, glow: 3.6 })
  const cabFloor = plot.box({ size: span([2.85, 0.06, 2.55]), color: '#3a3224', glow: 1.2, solid: false })
  const cabCeil = plot.box({ size: span([2.85, 0.06, 2.55]), color: PINK, glow: 2.6, solid: false })
  const cabBack = plot.box({ size: span([2.85, 2.15, 0.05]), color: '#16161e', glow: 0.8, solid: false })
  const cabLeft = plot.box({ size: span([0.05, 2.15, 2.4]), color: TEAL, glow: 1.4, solid: false })
  const cabRight = plot.box({ size: span([0.05, 2.15, 2.4]), color: PINK, glow: 1.4, solid: false })
  const setCabin = y => {
    cabFloor.set({ at: spot([CAB.x, y + 0.02, CAB.z]) })
    cabCeil.set({ at: spot([CAB.x, y + 2.28, CAB.z]) })
    cabBack.set({ at: spot([CAB.x, y + 0.08, -11.18]) })
    cabLeft.set({ at: spot([5.78, y + 0.08, CAB.z]) })
    cabRight.set({ at: spot([8.52, y + 0.08, CAB.z]) })
    cabinLight.set({ at: spot([CAB.x, y + 2.22, CAB.z]) })
  }
  setCabin(0)
  const goLift = (i, escort = false) => {
    if (liftRide) return
    const p = here()
    if (!escort && !inCab(p)) return plot.say('Step inside the lift, then press a floor.', 3)
    const hereY = p ? p[1] : 0
    const from = FLOORS[floor === -1 ? floorAt(hereY) : floor] || FLOORS[1]
    const to = FLOORS[i]
    plot.place(spot([CAB.x, from.y + 0.12, -10.45]))
    if (from === to) {
      plot.say(`This is ${to.name}.`, 2)
      sound('bell', [CAB.x, to.y + 1, CAB.z], 0.45)
      return
    }
    const dy = Math.abs(to.y - from.y)
    liftRide = { from: from.y, to: to.y, t0: plot.time, dur: Math.max(2.2, Math.min(5.6, dy * 0.38)), i }
    sound('lever', [CAB.x, from.y + 1, CAB.z], 0.5)
    sound('files/lift.mp3', [CAB.x, from.y + 1.2, CAB.z], 0.4)
    plot.say(`Doors closing. Lift to ${to.name}.`, 2)
  }
  const BTN = [WHITE, GOLD, PINK, TEAL, '#9b5cff', '#2f7dff']
  const TAG = ['CLUB', 'LOBBY', 'APT A', 'APT B', 'PENT', 'ROOF']
  const buttons = FLOORS.map((f, i) => {
    const [x, y] = buttonAt(i, 0)
    return pad(x, y, PANEL_Z, 0.36, 0.26, 0.12, { opacity: 1, color: BTN[i], glow: 3 }).use(`go to ${TAG[i]}: ${f.name}`, () => goLift(i), { reach: 1.45 })
  })
  const tags = TAG.map((t, i) => {
    const [x, y] = buttonAt(i, 0)
    return words(t, [x, y + 0.07, PANEL_Z + 0.08], { size: 0.085, color: WHITE, glow: 3 })
  })
  const pickSign = words('PICK A FLOOR', [7.15, 1.82, PANEL_Z + 0.06], { size: 0.12, color: GOLD, glow: 2.2 })
  let floor = -1
  const DIR = ['CLUB', 'LOBBY', 'APT A', 'APT B', 'PENT', 'ROOF']
  const LIST = 'CLUB  LOBBY  APT A  APT B  PENT  ROOF'
  let floorSign = null, floorText = '', dirSign = null
  const floorShown = (text, y) => {
    if (text !== floorText) {
      floorText = text
      if (floorSign) floorSign.remove()
      floorSign = words(`NOW  ${text}`, [8.28, y + 1.92, CAB.z], { size: 0.13, color: GOLD, glow: 2.4, turn: -90 })
    } else if (floorSign) floorSign.set({ at: spot([8.28, y + 1.92, CAB.z]) })
    if (!dirSign) dirSign = words(LIST, [8.28, y + 1.58, CAB.z], { size: 0.075, color: WHITE, glow: 1.2, turn: -90 })
    else dirSign.set({ at: spot([8.28, y + 1.58, CAB.z]) })
    pickSign.set({ at: spot([7.15, y + 1.82, PANEL_Z + 0.06]) })
    tags.forEach((w, i) => {
      const [x, yy] = buttonAt(i, y)
      w.set({ at: spot([x, yy + 0.07, PANEL_Z + 0.08]) })
    })
  }
  const doorL = plot.box({ size: span([1.42, 2.25, 0.06]), color: GOLD, glow: 1.8, solid: false })
  const doorR = plot.box({ size: span([1.42, 2.25, 0.06]), color: GOLD, glow: 1.8, solid: false })
  const setDoors = (y, shut) => {
    const gap = shut ? 0 : 1.38
    doorL.set({ at: spot([CAB.x - 0.74 - gap, y + 0.05, -8.58]) })
    doorR.set({ at: spot([CAB.x + 0.74 + gap, y + 0.05, -8.58]) })
  }
  setDoors(0, false)
  const atFloor = n => {
    if (n === floor) return
    floor = n
    buttons.forEach((b, i) => b.set({ at: spot(buttonAt(i, FLOORS[n].y)), visible: true, glow: i === n ? 4.5 : 2.6, opacity: i === n ? 0.55 : 1 }))
    floorShown(DIR[n], FLOORS[n].y)
    setDoors(FLOORS[n].y, false)
    setCabin(FLOORS[n].y)
  }

  // ---------------------------------------------------------------- Reception: she welcomes you, then walks you through the house
  const DESK = [
    { does: 'talk to reception', line: 'Welcome to The House Of Passion. Walk in free. Press E for a night, a key, the club, or the roof.' },
    { does: 'ask about renting a night', line: 'A stay is this visit. Pink post on each floor, 900 $PARTY. Living rooms are open without it. The suite is the lock.' },
    { does: 'ask about buying a key', line: 'A key is kept for good. A 100k, B 200k, Penthouse 300k $PARTY. It opens that suite every time you come back.' },
    { does: 'ask about the club and games', line: 'Basement club: dance, darts, pool. Press E again and I send you down in the lift.' },
    { does: 'go to the club', line: 'The lift, down to the club. Enjoy the night.', go: 0 },
    { does: 'ask about the roof bar and pool', line: 'Roof: bar, pool, cannon. Press E again and I send you up.' },
    { does: 'go to the rooftop bar and pool', line: 'The lift, up to the roof. Watch the edge.', go: 5 },
    { does: 'just look around', line: 'Look around. Living rooms are open. The lift is at the back, gold doors. E starts this over.' },
  ]
  let deskStep = 0
  const deskPad = pad(0, 0, -8.55, 1.6, 1.5, 1.1)
  const deskShow = () => {
    const step = DESK[deskStep % DESK.length]
    const talk = () => {
      const s = DESK[deskStep % DESK.length]
      host.play('Wave')
      if (s.go !== undefined) {
        goLift(s.go, true)
        plot.say(s.line, 4)
      } else {
        plot.say(s.line, 6)
        sound('bell', [0, 1.2, -8], 0.35)
      }
      deskStep++
      deskShow()
    }
    deskPad.use(step.does, talk, { reach: 1.55 })
    host.use(step.does, talk, { reach: 1.7 })
  }
  deskShow()
  words('VISITOR BOOK', [-2.15, 1.22, -7.12], { size: 0.09, color: GOLD })
  const bookPad = pad(-2.15, 0, -7.12, 0.36, 1.05, 0.36, { opacity: 0.9, color: GOLD, glow: 1.1 })
  const bookShown = label([-2.15, 1.42, -7.12], { size: 0.08, color: WHITE })
  const bookLines = () => String(plot.kept('book') || '').split('\n').filter(Boolean)
  const showBook = () => {
    const rows = bookLines()
    bookShown(rows.length ? rows.slice(0, 3).join(' · ').slice(0, 60) : 'Press E and leave a line')
  }
  bookPad.use('sign the visitor book', () => {
    const tag = me.slice(0, 6)
    const rows = bookLines().filter(l => !l.startsWith(tag + ' '))
    plot.keep('book', [`${tag} stopped by`, ...rows].slice(0, 6).join('\n'))
    plot.say('Signed. Your session is in the book.', 3)
    sound('tick', [-2.15, 1, -7.12], 0.4)
    showBook()
  }, { reach: 1.3 })
  showBook()
  model('files/shades.glb', [-1.15, 1.12, -7.15], { turn: 0 })
  model('files/suit.glb', [1.2, 1.15, -7.2], { turn: 0, scale: 0.35 })
  pad(-1.15, 0, -7.15, 0.4, 1.2, 0.4).sells('shades', () => { plot.say('Yours. Wear them from your bag, anywhere in the world.', 5); sound('coins', [-1.15, 1, -7.15], 0.4) }, { reach: 1.3 })
  pad(1.2, 0, -7.2, 0.5, 1.4, 0.5).sells('white-suit', () => { plot.say('Yours. Wear it from your bag, anywhere in the world.', 5); sound('coins', [1.2, 1, -7.2], 0.4) }, { reach: 1.3 })
  plot.enter(() => {
    locks()
    plot.say(carrying ? 'The door sees what is in your hands. Drop the tyre or barrel, or they fire if you go in.' : 'The House Of Passion: walk in, the door is open.', 4)
  })

  // ---------------------------------------------------------------- Apartments: open to walk through. A night or a key is yours if you buy it.
  const homes = [
    { y: LEVEL.a, name: 'Apartment A', key: 'key-a' }, { y: LEVEL.b, name: 'Apartment B', key: 'key-b' }, { y: LEVEL.ph, name: 'the Penthouse', key: 'key-ph' },
  ].map(h => ({
    ...h, stay: false,
    night: post(8.3, h.y, -9.05, PINK), keys: post(5.95, h.y, -9.05, GOLD),
    bed: box(-3.28, h.y, -6.18, -2.12, h.y + 3.45, -5.92, { solid: true, color: '#1a1a22', glow: 0.2 }),
    bath: box(-1.54, h.y, -8.18, -1.16, h.y + 3.45, -7.02, { solid: true, color: '#1a1a22', glow: 0.2 }),
  }))
  const openHome = h => h.stay || plot.owns(h.key)
  const locks = () => {
    for (const h of homes) {
      const shut = !openHome(h)
      h.bed.set({ solid: shut, visible: shut, opacity: shut ? 1 : 0 })
      h.bath.set({ solid: shut, visible: shut, opacity: shut ? 1 : 0 })
    }
  }
  const checkIn = h => { h.stay = true; locks(); plot.say(`Checked in: the private suite in ${h.name} is yours tonight.`, 5); sound('level-up', [6.8, h.y + 1, -9]) }
  const welcome = h => { locks(); plot.say(`Your key opens the private suite in ${h.name}, every visit.`, 5); sound('lever', [6.8, h.y + 1, -9]) }
  homes[0].night.sells('stay-a', () => checkIn(homes[0]), { reach: 1.3 })
  homes[1].night.sells('stay-b', () => checkIn(homes[1]), { reach: 1.3 })
  homes[2].night.sells('stay-ph', () => checkIn(homes[2]), { reach: 1.3 })
  homes[0].keys.sells('key-a', () => welcome(homes[0]), { reach: 1.3 })
  homes[1].keys.sells('key-b', () => welcome(homes[1]), { reach: 1.3 })
  homes[2].keys.sells('key-ph', () => welcome(homes[2]), { reach: 1.3 })
  for (const h of homes) {
    words(h.name.replace('the ', '').toUpperCase(), [6.8, h.y + 2.5, -8.75], { size: 0.2, color: GOLD, turn: 180 })
    words('Private suite: pink stay or gold key', [-2.7, h.y + 2.42, -6.05], { size: 0.1, color: GOLD })
    h.bed.use('the private suite', () => plot.say(openHome(h) ? 'Your suite. Make yourself at home.' : 'Private. A night at the pink post, or the gold key.', 4), { reach: 1.4 })
    h.bath.use('the private bath', () => plot.say(openHome(h) ? 'Your bath.' : 'Private. Rent a night or buy the key.', 3), { reach: 1.3 })
  }
  locks()

  // ---------------------------------------------------------------- Drinks at the three bars
  // A drink is poured where its buyer can see it, and goes down as they stand there.
  const glasses = []
  const glassAt = (x, y, z) => {
    const g = {
      at: [x, y, z], until: 0, from: 0, beside: [],
      glass: plot.cylinder({ at: spot([x, y, z]), size: [0.13, 0.22, 0.13], color: WHITE, opacity: 0.3, visible: false }),
      drink: plot.cylinder({ at: spot([x, y + 0.01, z]), size: [0.1, 0.19, 0.1], color: WHITE, glow: 1.2, visible: false }),
    }
    glasses.push(g)
    return g
  }
  const serve = (g, color, line, pop = 'splash-small', beside = []) => {
    g.beside.forEach(t => t.set({ visible: false }))
    g.beside = beside
    beside.forEach(t => t.set({ visible: true }))
    g.from = plot.time; g.until = plot.time + 8
    g.glass.set({ visible: true })
    g.drink.set({ visible: true, color, glow: 1.2, scale: [1, 1, 1] })
    sound(pop, g.at, 0.6)
    plot.after(1, () => sound('chips', g.at, 0.4))
    plot.say(line, 4)
  }
  const bottle = (x, y, z, color) => pad(x, y, z, 0.14, 0.34, 0.14, { opacity: 1, color, glow: 1.4 })
  const beach = glassAt(10.25, 1.12, 7.3), cellar = glassAt(-7.05, LEVEL.club + 1.15, -7.9), sky = glassAt(-5.6, LEVEL.deck + 1.12, -9.75)
  // The bubbly is a bottle, stood by its glass on the counter.
  const fizz = [
    plot.cylinder({ at: spot([-7.05, LEVEL.club + 1.15, -7.55]), size: [0.12, 0.27, 0.12], color: '#1d5a3a', visible: false }),
    plot.cylinder({ at: spot([-7.05, LEVEL.club + 1.42, -7.55]), size: [0.05, 0.15, 0.05], color: GOLD, glow: 0.8, visible: false }),
  ]
  bottle(10.4, 1.12, 6.2, '#7dff9a').sells('mint-cooler', () => serve(beach, '#7dff9a', 'One mint cooler, ice cold. Cheers!'), { reach: 1.5 })
  bottle(10.4, 1.12, 8.4, '#ff8a2a').sells('sunset-punch', () => serve(beach, '#ff8a2a', 'One sunset punch, the colour of the sky. Cheers!'), { reach: 1.5 })
  bottle(-7.2, LEVEL.club + 1.15, -9, WHITE).sells('neon-shot', () => serve(cellar, '#e8f6ff', 'One neon shot. Down it goes!'), { reach: 1.5 })
  bottle(-7.2, LEVEL.club + 1.15, -6.8, GOLD).sells('bubbly', () => serve(cellar, GOLD, 'A bottle of bubbly, and the first glass poured. Pop!', 'blast', fizz), { reach: 1.5 })
  bottle(-6.4, LEVEL.deck + 1.12, -9.8, PINK).sells('pool-spritz', () => serve(sky, PINK, 'A poolside spritz. Mind the edge!'), { reach: 1.5 })

  // ---------------------------------------------------------------- The fountain, the cars and the driveway
  const drops = Array.from({ length: 1 }, () => plot.ball({ size: [0.14, 0.14, 0.14], color: '#9ff4ff', glow: 2.6 }))
  // The cars keep to a loop round the island: two straights joined by half circles. s is metres along it.
  const LOOP = { xa: -5.4, xb: -0.6, z: 8.2, r: 2.45 }, STRAIGHT = LOOP.xb - LOOP.xa, ARC = Math.PI * LOOP.r, LAP = 2 * (STRAIGHT + ARC), LAP_TIME = 9
  /** Where the loop is at s, and which way it heads: [x, z, heading x, heading z]. */
  const onLoop = at => {
    let s = ((at % LAP) + LAP) % LAP
    if (s < STRAIGHT) return [LOOP.xa + s, LOOP.z - LOOP.r, 1, 0]
    s -= STRAIGHT
    if (s < ARC) return [LOOP.xb + Math.sin(s / LOOP.r) * LOOP.r, LOOP.z - Math.cos(s / LOOP.r) * LOOP.r, Math.cos(s / LOOP.r), Math.sin(s / LOOP.r)]
    s -= ARC
    if (s < STRAIGHT) return [LOOP.xb - s, LOOP.z + LOOP.r, -1, 0]
    s -= STRAIGHT
    return [LOOP.xa - Math.sin(s / LOOP.r) * LOOP.r, LOOP.z + Math.cos(s / LOOP.r) * LOOP.r, -Math.cos(s / LOOP.r), -Math.sin(s / LOOP.r)]
  }
  // The two start half a lap apart and always drive together, so neither is ever in the other's way.
  const cars = [
    { name: 'pink supercar', file: 'files/supercar.glb', start: 1.8, long: 4.2, wide: 1.85, high: 0.48, seat: [-0.36, 0.78, 0.12], out: 3, paint: PINK },
    { name: 'gold supercar', file: 'files/supercar.glb', start: 1.8 + LAP / 2, long: 4.2, wide: 1.85, high: 0.48, seat: [-0.36, 0.78, 0.12], out: -3.15, paint: '#e6b325' },
  ].map(c => {
    const [x, z] = onLoop(c.start)
    const thing = plot.model(c.file, {})
    if (c.paint) thing.set({ color: c.paint })
    return { ...c, thing, block: box(x - c.long / 2, 0, z - c.wide / 2, x + c.long / 2, c.high, z + c.wide / 2, { solid: true, opacity: 0 }) }
  })
  /** Where a car is at s, and where somebody in its seat is. */
  const carAt = (c, s) => {
    const [x, z, hx, hz] = onLoop(s), [sx, sy, sz] = c.seat
    return { x, z, turn: Math.atan2(hx, hz) * 180 / Math.PI, seat: [x + sx * hz + sz * hx, sy, z - sx * hx + sz * hz] }
  }
  const park = (c, s) => { const a = carAt(c, s); c.thing.set({ at: spot([a.x, 0, a.z]), turn: [0, a.turn + quarter, 0] }); return a }
  cars.forEach(c => park(c, c.start))
  // Laps wait their turn: each is the time it sets off, by the clock every screen shares.
  let laps = [], ride = null, parked = true
  const lapEnd = () => (laps.length ? laps[laps.length - 1] + LAP_TIME : 0)
  const takeLap = i => {
    const at = Math.max(plot.time + 1.5, lapEnd() + 1.5)
    laps.push(at)
    plot.send({ k: 'lap', at })
    ride = { car: cars[i], at }
    plot.say(at > plot.time + 2 ? `Your lap in the ${cars[i].name} starts when the cars are back: you will be sat in it.` : `Hold on: one lap of the driveway in the ${cars[i].name}. You are let out where it stops.`, 5)
    sound('thrust', [LOOP.xa, 1, LOOP.z - LOOP.r], 0.5)
  }
  post(-0.9, 0, 4.6, PINK, 1.1).sells('supercar-lap', () => takeLap(0), { reach: 1.3 })
  post(0.05, 0.2, 8.6, GOLD, 1.1).sells('suv-lap', () => takeLap(1), { reach: 1.3 })
  if (OPEN.laps) {
    words('Pink supercar lap', [-0.9, 1.2, 4.6], { size: 0.1 })
    words('Gold supercar lap', [0.05, 1.4, 8.6], { size: 0.1 })
  }
  // Sitting in a parked car costs nothing. Solid cannot be toggled, so the block is parked underground while you sit.
  let sitting = -1
  const blockAt = (c, s, y = 0) => {
    const [x, z] = onLoop(s)
    c.block.set({ at: spot([x, y, z]), visible: y >= 0 })
  }
  const seatIn = (c, s) => {
    blockAt(c, s, -6)
    plot.place(spot(carAt(c, s).seat))
  }
  const hopOut = i => {
    const c = cars[i]
    sitting = -1
    blockAt(c, c.start, parked ? 0 : -6)
    const [x, z, hx, hz] = onLoop(c.start)
    plot.place(spot([x + hz * 2.4, 0.12, z - hx * 2.4]))
    plot.say(`Out of the ${c.name}.`, 2)
  }
  cars.forEach((c, i) => {
    const a = onLoop(c.start), hx = a[0], hz = a[1]
    pad(hx, 0, hz, 2.15, 1.1, 1.55).use(`hop in or out of the ${c.name}`, () => {
      if (sitting === i) return hopOut(i)
      if (sitting >= 0) hopOut(sitting)
      if (!parked || ride) return plot.say('Wait until the cars park, then hop in.', 3)
      sitting = i
      seatIn(c, c.start)
      plot.say(`In the ${c.name}. Press E again to hop out.`, 4)
      sound('thrust', [hx, 1, hz], 0.25)
    }, { reach: 1.45 })
    words('HOP IN  free', [hx, 1.48, hz], { size: 0.11, color: c.paint })
  })
  const drive = () => {
    const t = plot.time
    while (laps.length && t > laps[0] + LAP_TIME) laps.shift()
    const still = !laps.length
    if (still !== parked) {
      parked = still
      cars.forEach((c, i) => { blockAt(c, c.start, still && sitting !== i ? 0 : -6); if (still) park(c, c.start) })
    }
    if (sitting >= 0) {
      if (!parked || ride) sitting = -1
      else seatIn(cars[sitting], cars[sitting].start)
    }
    if (still && !ride && sitting < 0) return
    const u = laps.length ? Math.min(1, Math.max(0, (t - laps[0]) / LAP_TIME)) : 0, eased = u * u * (3 - 2 * u)
    for (const c of cars) {
      const a = park(c, c.start + LAP * eased)
      if (!ride || ride.car !== c) continue
      blockAt(c, c.start, -6)
      if (t < ride.at - 1.5) continue
      if (t < ride.at + LAP_TIME) plot.place(spot(t < ride.at ? carAt(c, c.start).seat : a.seat))
      else {
        const [x, z, hx] = onLoop(c.start)
        plot.place(spot([x + hx * c.out, 0.1, z]))
        plot.say('Back where you started. Thanks for riding.', 3)
        ride = null
        sitting = -1
        blockAt(c, c.start, 0)
      }
    }
  }

  // ---------------------------------------------------------------- The roof: the pool and the spring board
  let wet = false, dived = -100, swimCombo = 1, swimUntil = 0, lastShore = 0, crossed = false
  const inPool = p => !!p && p[0] > -7.5 && p[0] < 2.5 && p[2] > -3 && p[2] < 1.9 && p[1] > LEVEL.deck - 1.5 && p[1] < LEVEL.deck - 0.1
  const spring = () => { dived = plot.time; plot.push(spot([0, 9, 3.2])); sound('spring', [-2.6, LEVEL.deck + 0.5, -1.7]); plot.say('Spring!', 1) }
  post(-2.6, LEVEL.deck + 0.28, -1.58, PINK, 0.55).use('spring off the board, into the pool', spring, { reach: 1.8 })
  pad(-2.6, LEVEL.deck + 0.28, -2.2, 0.9, 0.45, 2.4).use('spring off the board, into the pool', spring, { reach: 1.6 })
  words('SPRING  E at the pink post', [-2.6, LEVEL.deck + 0.55, -4.9], { size: 0.13, color: PINK })
  words('ROOF BAR', [-6.4, LEVEL.deck + 2.7, -8.5], { size: 0.22, color: TEAL })
  words('INFINITY EDGE', [-2.5, LEVEL.deck + 0.08, 1.55], { size: 0.14, color: TEAL })
  words('VOLLEY: E to hit. Coins for a point, more for a run.', [-2.5, LEVEL.deck + 2.15, 1.7], { size: 0.12, color: GOLD })
  words('Dives and laps pay. Keep the combo on the board.', [-2.5, LEVEL.deck + 1.95, 1.7], { size: 0.11, color: WHITE })
  box(-0.85, LEVEL.deck + 0.33, -5.15, -0.35, LEVEL.deck + 0.365, -4.05, { color: WHITE, glow: 0.25 })
  box(4.7, LEVEL.deck + 0.33, 0.05, 5.7, LEVEL.deck + 0.365, 0.45, { color: PINK, glow: 0.25 })
  post(-6.75, LEVEL.ph, 2.95, TEAL, 1.15).use('look out over the driveway', () => {
    plot.place(spot([-6.75, LEVEL.ph + 0.12, 3.18]))
    plot.say('The fountain, the loop and the beach bar, twelve floors down.', 5)
    sound('tick', [-6.75, LEVEL.ph + 1, 2.95], 0.35)
  }, { reach: 1.4 })
  words('TELESCOPE', [-6.75, LEVEL.ph + 1.25, 2.95], { size: 0.1, color: TEAL })
  // Roof cannon on the front-right deck, aimed over the edge: E to climb in, E to fire. A chute opens on the way down.
  const CANNON = { x: 7.35, y: LEVEL.deck, z: 0.95 }
  box(CANNON.x - 0.7, CANNON.y, CANNON.z - 0.5, CANNON.x + 0.7, CANNON.y + 0.46, CANNON.z + 0.55, { color: '#1a120c' })
  box(CANNON.x - 0.62, CANNON.y + 0.42, CANNON.z - 0.2, CANNON.x + 0.62, CANNON.y + 0.58, CANNON.z + 0.72, { color: GOLD, glow: 0.7 })
  for (const x of [-0.72, 0.72]) box(CANNON.x + x - 0.08, CANNON.y, CANNON.z - 0.38, CANNON.x + x + 0.08, CANNON.y + 0.64, CANNON.z + 0.38, { color: GOLD, glow: 0.45 })
  const cannonBarrel = plot.box({
    at: spot([CANNON.x, CANNON.y + 0.82, CANNON.z + 0.7]),
    size: span([0.44, 0.44, 2.15]),
    turn: [38, quarter, 0],
    color: GOLD,
    glow: 1.1,
  })
  plot.ball({ at: spot([CANNON.x, CANNON.y + 1.22, CANNON.z + 1.55]), size: [0.42, 0.42, 0.42], color: '#fff2a8', glow: 2.4 })
  const chute = plot.cone({ size: [3.4, 2.4, 3.4], color: PINK, glow: 1.8, visible: false, turn: [180, quarter, 0] })
  let inCannon = false, flight = { on: false, t: 0, peak: 0, lastLift: 0, lifts: 0 }
  const fireCannon = () => {
    inCannon = false
    flight = { on: true, t: plot.time, peak: 0, lastLift: 0, lifts: 0 }
    plot.push(spot([0, 18, 14]))
    sound('blast', [CANNON.x, CANNON.y + 1, CANNON.z], 0.9)
    sound('thrust', [CANNON.x, CANNON.y + 1, CANNON.z], 0.7)
    plot.say('Fired. Chute opening. You will land on this plot.', 5)
  }
  pad(CANNON.x, CANNON.y, CANNON.z, 1.6, 1.4, 1.6).use('climb into the cannon, or fire', () => {
    const p = here()
    if (!p || p[1] < LEVEL.deck - 0.4) return
    if (inCannon) { fireCannon(); return }
    inCannon = true
    plot.place(spot([CANNON.x, CANNON.y + 0.62, CANNON.z + 0.1]))
    plot.say('You chose this: E fires you off the roof. A chute opens as you fall. You land on this plot.', 7)
    sound('lever', [CANNON.x, CANNON.y + 1, CANNON.z], 0.45)
  }, { reach: 1.8 })
  words('CANNON  E in, E fire  (you chose)', [CANNON.x, CANNON.y + 1.7, CANNON.z], { size: 0.13, color: GOLD })
  // A net across the pool and a ball for free volleyball.
  box(-2.62, LEVEL.pool + 0.85, -2.95, -2.38, LEVEL.deck + 1.35, 1.85, { color: WHITE, opacity: 0.55, glow: 0.6, solid: false })
  for (const z of [-2.9, -0.5, 1.8]) box(-2.7, LEVEL.pool, z - 0.04, -2.3, LEVEL.deck + 1.4, z + 0.04, { color: GOLD, glow: 1.2 })
  const vball = plot.ball({ size: [0.28, 0.28, 0.28], color: '#fff6c2', glow: 1.4 })
  const volley = { x: -4.8, y: LEVEL.pool + 1.15, z: -0.5, vx: 0, vz: 0, air: false, a: 0, b: 0, last: 0, combo: 1 }

  // ---------------------------------------------------------------- The club: the screen and the DJ
  const CHANNELS = [['Channel 1: sunset over the bay', '#ff5a3c', '#ffb347'], ['Channel 2: the reef, live', '#0a7fd6', '#19e6d8'], ['Channel 3: neon nights', '#ff2d95', '#9b5cff'], ['Channel 4: gold hour', '#ffc24a', '#fff6d0'], ['Channel 5: static', '#8a8f98', '#e8ecf2']]
  const screen = box(-3.5, LEVEL.club + 0.96, -11.36, 0.7, LEVEL.club + 3.24, -11.34, { color: '#ff5a3c', glow: 1, solid: false })
  const showing = label([-1.4, LEVEL.club + 3.36, -11.3], { size: 0.14 })
  const channel = () => ((Number(plot.kept('tv')) || 0) % CHANNELS.length + CHANNELS.length) % CHANNELS.length
  const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
  let zapped = 0
  pad(-1.4, LEVEL.club, -9.55, 1.8, 0.4, 0.7).use('change the channel', () => {
    if (plot.time < zapped) return
    zapped = plot.time + 1
    plot.keep('tv', (channel() + 1) % CHANNELS.length)
    sound('lever', [-1.4, LEVEL.club + 1, -9.5], 0.4)
  }, { reach: 1.2 })
  const TRACKS = ['Midnight Causeway', 'Pink Flamingo Drive', 'Low Tide, High Bass', 'Palm Shadow', 'Chrome Sunrise']
  const playing = label([0, LEVEL.club + 4.24, 1.7], { size: 0.17, turn: 180 })
  const track = () => ((Number(plot.kept('dj')) || 0) % TRACKS.length + TRACKS.length) % TRACKS.length
  // Five bars of light behind the booth and four beams over the floor, all run from the shared clock so everyone sees one show.
  const bars = Array.from({ length: 5 }, (_, i) => box(-1.6 + i * 0.8, LEVEL.club + 0.35, 1.72, -1.2 + i * 0.8, LEVEL.club + 4.15, 1.76, { color: WHITE, glow: 1, solid: false }))
  const BEAM = 4.2
  const beams = Array.from({ length: 4 }, () => plot.cone({ size: [1.1, BEAM, 1.1], color: WHITE, glow: 1.5, opacity: 0.16 }))
  for (const x of [-7.55, 7.55]) {
    for (let n = 0; n < 2; n++) {
      box(x - 0.38, LEVEL.club + n * 0.7, 0.95, x + 0.38, LEVEL.club + n * 0.7 + 0.58, 1.52, { color: '#121214', solid: false })
      box(x - 0.26, LEVEL.club + n * 0.7 + 0.12, 1.52, x + 0.26, LEVEL.club + n * 0.7 + 0.46, 1.6, { color: '#2c2c34', glow: 0.5, solid: false })
    }
  }
  let dropped = -100, dropWait = 0
  const drop = () => {
    dropped = plot.time
    sound('blast', [0, LEVEL.club + 1.5, 0.5], 0.85)
    for (let i = 1; i <= 10; i++) plot.after(i * 0.35, () => sound(i % 2 ? 'hit' : 'step', [0, LEVEL.club + 1.5, 0.5], 0.55))
  }
  pad(0, LEVEL.club + 0.3, 1.3, 2.4, 1, 0.7).use('drop the next track', () => {
    if (plot.time < dropWait) return plot.say('Let this one play a moment.', 2)
    dropWait = plot.time + 6
    plot.keep('dj', (track() + 1) % TRACKS.length)
    plot.send({ k: 'drop' })
    drop()
  }, { reach: 1 })
  const lightShow = () => {
    const t = plot.time, beat = 1 - ((t * 2) % 1), hot = t - dropped < 8
    bars.forEach((b, i) => b.set({ glow: 0.08 + 2.2 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 3 + (hot ? beat * 2.4 : 0), color: hot && i % 2 ? GOLD : WHITE }))
    beams.forEach((b, i) => {
      const lean = 0.55 * Math.sin(t * (hot ? 3.2 : 0.75) + i * 1.05), x = -3.3 + i * 2.2
      b.set({ at: spot([x + BEAM * Math.sin(lean), LEVEL.club + 4.5 - BEAM * Math.cos(lean), -3.2]), turn: [0, quarter, lean * 180 / Math.PI], color: i % 2 ? GOLD : WHITE, glow: 0.45 + beat * (hot ? 4.2 : 1.1), opacity: hot ? 0.38 : 0.12 })
    })
    stageLamp.set({
      color: hot ? ((t * 9) % 1 > 0.45 ? '#0a0a12' : WHITE) : '#4a5160',
      at: spot([hot ? Math.sin(t * 14) * 1.1 : 0, LEVEL.club + 3.8, hot ? -2.6 + Math.cos(t * 11) * 0.7 : -2.6]),
    })
  }
  lightShow()

  // ---------------------------------------------------------------- Coins won and owed
  // A prize can be refused: the till may be short, or the player may have had all the game lets one person win in an hour.
  // What is refused is remembered for this visit, and can be asked for again at the cashier's post.
  // The stakes a match can be played for, what its winner is paid, and what comes back when a match is drawn or never played.
  // The game burns a tenth of every stake on its way to the till, so the till gets 9, 22 or 45 of each: it never pays out more than came in.
  const STAKES = [10, 25, 50], WINS = [17, 43, 86], BACK = [9, 22, 45]
  let owed = 0
  const cashier = post(8.3, LEVEL.club, -3.65, '#7dff9a', 1.2)
  const pay = (coins, why) => plot.pay(coins, why, ok => {
    if (ok) return
    owed += coins
    cashier.set({ visible: true })
    plot.say(`The house could not pay your ${coins} coins just now. Ask again at the green post.`, 6)
  })
  cashier.set({ visible: false })
  cashier.use('collect the coins you are owed', () => { const n = Math.min(owed, 100); if (!n) return; owed -= n; cashier.set({ visible: owed > 0 }); pay(n, 'coins you were owed') }, { reach: 1 })
  const coinsFx = Array.from({ length: 2 }, () => plot.ball({ size: [0.09, 0.09, 0.09], color: GOLD, glow: 2.4, visible: false }))
  let burstAt = null, burstFrom = 0
  const burst = at => { burstAt = at; burstFrom = plot.time; sound('coins', at, 0.55) }
  // Coins from the till for dance, swim, volleyball and slots. If the till is short, pay() parks them at the cashier. Keep paying.
  const award = (coins, why, at) => { pay(coins, why); burst(at) }

  // ---------------------------------------------------------------- Dance floor: free. Coins for hitting the beat, a multiplier for a run.
  const onDance = p => !!p && p[1] > LEVEL.club - 0.2 && p[1] < LEVEL.club + 2 && p[0] > -4.2 && p[0] < 4.2 && p[2] > -2.4 && p[2] < 1.15
  let danceCombo = 1, danceWait = 0
  words('DANCE FLOOR: E on the beat. Coins.', [0, LEVEL.club + 0.12, -2.55], { size: 0.13, color: PINK })
  pad(0, LEVEL.club, -0.6, 8, 0.2, 3.4).use('dance to the beat', () => {
    const p = here()
    if (!onDance(p) || plot.time < danceWait) return
    danceWait = plot.time + 0.5
    const beat = (plot.time * 2) % 1
    const hit = beat < 0.22 || beat > 0.82
    if (!hit) { danceCombo = 1; plot.say('Off the beat. Combo lost.', 2); sound('tick', p, 0.3); return }
    danceCombo = Math.min(8, danceCombo + 1)
    const n = Math.min(100, 8 * danceCombo)
    award(n, `dancing, x${danceCombo}`, p)
    plot.say(danceCombo > 4 ? `On fire: x${danceCombo}. ${n} coins.` : `On beat. x${danceCombo}, ${n} coins.`, 2)
    sound(danceCombo > 4 ? 'level-up' : 'hit', [0, LEVEL.club + 1.2, 0], 0.45)
  }, { reach: 4 })

  // ---------------------------------------------------------------- Roof volleyball and swim tricks (free; coins from the till)
  const volleyLabel = label([-2.5, LEVEL.deck + 1.55, -0.5], { size: 0.14, color: GOLD })
  const showVolley = () => volleyLabel(`Volley ${volley.a} – ${volley.b}   x${volley.combo}`)
  showVolley()
  const volleyReset = () => { Object.assign(volley, { x: -4.8, y: LEVEL.pool + 1.15, z: -0.5, vx: 0, vz: 0, air: false }) }
  volleyReset()
  pad(-2.5, LEVEL.pool + 0.9, -0.5, 9.6, 1.2, 4.6).use('hit the volleyball', () => {
    const p = here()
    if (!p || !(inPool(p) || (p[1] > LEVEL.deck - 0.2 && p[1] < LEVEL.deck + 1.6 && p[0] > -7.6 && p[0] < 2.6 && p[2] > -3.1 && p[2] < 2))) return
    const dx = volley.x - p[0], dz = volley.z - p[2]
    if (Math.hypot(dx, dz, volley.y - (p[1] + 0.8)) > 2.2) return plot.say('Get closer to the ball.', 2)
    const left = p[0] < -2.5
    volley.hit = left ? 'a' : 'b'
    volley.vx = (left ? 4.6 : -4.6) + dx * -0.4
    volley.vz = (volley.z > p[2] ? 1.4 : -1.4)
    volley.y = Math.max(volley.y, p[1] + 1.1)
    volley.air = true
    volley.last = plot.time
    plot.send({ k: 'volley', x: volley.x, z: volley.z, vx: volley.vx, vz: volley.vz })
    sound('hit', [volley.x, volley.y, volley.z], 0.5)
  }, { reach: 2.4 })
  const trick = (why, at) => {
    if (plot.time < swimUntil) return
    swimCombo = swimUntil && plot.time < swimUntil + 8 ? Math.min(6, swimCombo + 1) : 1
    swimUntil = plot.time + 2.5
    const n = Math.min(100, 8 * swimCombo)
    award(n, why, at)
    plot.say(`${why}. Combo x${swimCombo}: ${n} coins.`, 3)
  }

  // Neon slots: E sits you in the cabinet (the reels fill the view). E on the spin button pays 10 coins; wins come from the till.
  const SLOT_COST = 10
  const SLOT_X = [2.45, 3.95, 5.45]
  const SLOT_PAYS = [
    { face: ['7', '7', '7'], col: ['#ff2d2d', '#ff2d2d', '#ff2d2d'], glow: 3.6, pay: 100, line: 'JACKPOT 777', w: 1 },
    { face: ['BAR', 'BAR', 'BAR'], col: [GOLD, GOLD, GOLD], glow: 3.0, pay: 50, line: 'TRIPLE BAR', w: 2 },
    { face: ['7', '7', 'BAR'], col: ['#ff2d2d', '#ff2d2d', GOLD], glow: 2.5, pay: 25, line: 'SEVENS', w: 5 },
    { face: ['BAR', 'BAR', '7'], col: [GOLD, GOLD, '#ff2d2d'], glow: 2.1, pay: 15, line: 'DOUBLE BAR', w: 8 },
    { face: ['CH', 'CH', '7'], col: [PINK, PINK, '#ff2d2d'], glow: 1.9, pay: 8, line: 'CHERRIES', w: 14 },
    { face: ['CH', 'BAR', '7'], col: [PINK, GOLD, '#445566'], glow: 1.2, pay: 0, line: 'No win', w: 70 },
  ]
  const SLOT_COL = ['#ff2d2d', GOLD, PINK, TEAL, WHITE]
  const slot = { i: -1, until: 0, from: 0, row: SLOT_PAYS[5], faces: ['7', 'BAR', 'CH'] }
  const slotEye = i => plot.place(spot([SLOT_X[i], LEVEL.club + 1.34, -10.16]))
  const slotReels = SLOT_X.map(x => [-0.24, 0, 0.24].map(dx => box(x + dx - 0.09, LEVEL.club + 1.0, -10.51, x + dx + 0.09, LEVEL.club + 1.64, -10.47, { color: GOLD, glow: 1.8, solid: false })))
  const slotShown = label([3.95, LEVEL.club + 0.72, -9.7], { size: 0.12, color: GOLD })
  const spinPad = pad(3.95, LEVEL.club + 0.45, -10.05, 0.55, 0.7, 0.45, { color: PINK, glow: 2.2, opacity: 0.85 })
  spinPad.set({ visible: false })
  SLOT_X.forEach(x => model('files/slot.glb', [x, LEVEL.club, -10.85]))
  const sitPads = SLOT_X.map(x => pad(x, LEVEL.club, -9.72, 0.9, 1.4, 0.7))
  const pickPay = () => {
    let r = Math.random() * 100
    for (const row of SLOT_PAYS) { r -= row.w; if (r < 0) return row }
    return SLOT_PAYS[SLOT_PAYS.length - 1]
  }
  const bindSlot = () => {
    sitPads.forEach((p, i) => {
      if (slot.i === i) p.use('stand up from the slots', () => {
        plot.place(spot([SLOT_X[i], LEVEL.club + 0.12, -9.45]))
        slot.i = -1
        spinPad.set({ visible: false })
        slotShown('E to sit. Paytable above. Spin is 10 coins.')
        plot.say('You stood up.', 2)
        bindSlot()
      }, { reach: 1.9 })
      else p.use('sit at the slots', () => {
        slot.i = i
        slotEye(i)
        spinPad.set({ visible: true, at: spot([SLOT_X[i], LEVEL.club + 0.52, -10.02]), color: PINK, glow: 2.6, opacity: 0.9 })
        slotShown('E the pink button to spin. 10 coins. JACKPOT 100.')
        plot.say('Reels fill the view. Paytable: 777=100  BAR=50  77=25  2BAR=15  CHERRY=8. Spin is 10 coins.', 7)
        sound('lever', [SLOT_X[i], LEVEL.club + 1, -10.5], 0.4)
        bindSlot()
      }, { reach: 1.6 })
    })
    if (slot.i >= 0 && plot.time >= slot.until) {
      spinPad.set({ visible: true })
      spinPad.use('spin the reels', () => {
        if (slot.i < 0 || plot.time < slot.until) return
        const row = pickPay(), i = slot.i, x = SLOT_X[i]
        slot.row = row
        slot.from = plot.time
        slot.until = plot.time + 2.4
        spinPad.set({ visible: false })
        slotShown('Reels spinning...')
        sound('reel', [x, LEVEL.club + 1.2, -10.7], 0.75)
        plot.after(2.35, () => {
          slot.until = plot.time
          slot.faces = row.face
          sound(row.pay >= 50 ? 'level-up' : row.pay ? 'coins' : 'reel-stop', [x, LEVEL.club + 1.2, -10.7], 0.85)
          if (row.pay) {
            award(row.pay, row.line, [x, LEVEL.club + 1.15, -10.2])
            slotShown(`${row.line}  +${row.pay} coins`)
            plot.say(`${row.line}: ${row.pay} coins from the till.`, 5)
          } else {
            slotShown('No win. E the pink button to spin again.')
            plot.say('No win. Spin again for 10 coins.', 4)
          }
          bindSlot()
        })
      }, { price: SLOT_COST, reach: 1.8 })
    }
  }
  bindSlot()
  slotShown('E to sit. Spin 10 coins. JACKPOT 100.')
  words('NEON SLOTS', [3.95, LEVEL.club + 2.55, -10.48], { size: 0.16, color: GOLD, glow: 1.6 })
  words('PAYTABLE  777=100  BAR BAR BAR=50  77=25', [3.95, LEVEL.club + 2.36, -10.48], { size: 0.1, color: WHITE })
  words('DOUBLE BAR=15  CHERRIES=8  SPIN=10 COINS', [3.95, LEVEL.club + 2.22, -10.48], { size: 0.1, color: GOLD })

  // ---------------------------------------------------------------- A match for a stake, between two players
  // The stake is coins, never $PARTY, and the match itself costs nothing more. One player opens a challenge; another takes it by paying
  // the stake; then the challenger pays, and they play. Whoever has paid gets it back if the match never starts, is void or is drawn.
  // Each screen works the result out for itself from the moves both have seen, so the two agree; skill decides, never chance.
  function duel(k, name, middle, posts, action) {
    const d = { phase: 'idle', a: '', b: '', stake: 0, at: 0, staked: false, seen: {}, away: 0, beat: 0, game: null }
    const tell = (t, more = {}) => plot.send({ k, t, id: me, ...more })
    const mine = () => d.a === me || d.b === me
    const rival = () => (d.a === me ? d.b : d.a)
    const enough = i => plot.till >= WINS[i] + STAKES[i]
    const giveBack = () => { if (d.staked) { d.staked = false; pay(BACK[d.stake], 'your stake, returned') } }
    const reset = () => { d.phase = 'idle'; d.a = d.b = ''; d.staked = false; d.game.clear(); show() }
    const start = () => {
      d.away = 0; d.at = plot.time; d.seen[d.a] = d.seen[d.b] = plot.time
      if (d.game.busy()) d.phase = 'busy'
      else { d.phase = 'play'; d.game.begin(d.a, d.b) }
      show()
    }
    const finish = (w, why = '') => {
      if (d.phase !== 'play') return
      d.phase = 'done'; d.at = plot.time
      if (mine()) {
        if (w === me) {
          if (d.staked) pay(WINS[d.stake], `won at ${name}`)
          plot.say(d.staked ? `You win${why}. ${WINS[d.stake]} coins are yours.` : `You win${why}.`, 5)
          sound('level-up', [middle[0], LEVEL.club + 1, middle[1]])
          tell('over', { w })
          d.staked = false
        } else if (w === 'draw') { giveBack(); plot.say(`A draw. ${BACK[d.stake]} coins of your stake come back.`, 5) }
        else { d.staked = false; plot.say(`You lost this one${why}.`, 4) }
      }
      show()
    }
    const offer = i => {
      if (!OPEN.matches || d.phase !== 'idle' || d.game.busy()) return
      if (!enough(i)) return plot.say('The house is short of coins for that stake just now. Try a smaller one.', 4)
      Object.assign(d, { phase: 'offer', a: me, b: '', stake: i, at: plot.time })
      tell('offer', { s: i })
      plot.say(`Challenge open for a minute: ${STAKES[i]} coins each, the winner gets ${WINS[i]}.`, 5)
      show()
    }
    // The taker has just paid stake i. If the challenge went while they were paying, the coins go straight back.
    const take = i => {
      if (d.phase !== 'offer' || d.a === me || d.stake !== i || d.game.busy()) return pay(BACK[i], 'your stake, returned')
      Object.assign(d, { phase: 'pay', b: me, at: plot.time, staked: true })
      tell('take', { a: d.a })
      plot.say('Stake paid. Waiting for the challenger to pay theirs.', 4)
      show()
    }
    const payUp = i => {
      if (d.phase !== 'pay' || d.a !== me || d.stake !== i) return pay(BACK[i], 'your stake, returned')
      d.staked = true
      tell('go', { b: d.b, s: d.stake })
      start()
    }
    const withdraw = () => { if (d.phase === 'offer' && d.a === me) { tell('cancel'); reset() } }
    function show() {
      const free = d.phase === 'idle' && !d.game.busy(), i = d.stake
      posts.forEach(p => p.set({ visible: OPEN.matches && free }))
      let on = true
      if (d.phase === 'offer' && d.a === me) action.use('withdraw your challenge', withdraw, { reach: 1 })
      else if (d.phase === 'offer' && !d.game.busy() && enough(i)) action.use(`take the ${name} match, winner gets ${WINS[i]}`, () => take(i), { price: STAKES[i], reach: 1 })
      else if (d.phase === 'pay' && d.a === me && plot.time - d.at <= 18) action.use('pay your stake and start the match', () => payUp(i), { price: STAKES[i], reach: 1 })
      else on = false
      action.set({ visible: on })
      d.game.show()
    }
    const tick = () => {
      const t = plot.time, p = here(), close = !!p && plot.me.inside && floorAt(p[1]) === 0 && Math.hypot(p[0] - middle[0], p[2] - middle[1]) < 9
      if (d.phase === 'offer') {
        if (d.a === me ? t - d.at > 60 || !close : t - d.at > 70) { if (d.a === me) { tell('cancel'); plot.say('Nobody took your challenge. Nothing was paid.', 4) } reset() }
      } else if (d.phase === 'pay') {
        if (t - d.at > 25) {
          if (d.staked) { tell('void'); plot.say(`The challenger did not pay. ${BACK[d.stake]} coins of your stake come back.`, 5); giveBack() }
          reset()
        } else if (d.a === me && t - d.at > 18) show()
      } else if (d.phase === 'play') {
        if (!mine()) { if (t - Math.max(d.seen[d.a] ?? 0, d.seen[d.b] ?? 0) > 15) reset(); return }
        if (t - d.beat > 3) { d.beat = t; tell('hb', { a: d.a, b: d.b }) }
        d.away = close ? 0 : d.away + 0.5
        if (d.away > 4 || (d.game.turn() === me && t > d.game.deadline())) { tell('left'); finish(rival(), d.away > 4 ? ' by walking away' : ' by running out of time') }
        else if (t - (d.seen[rival()] ?? d.at) > 12 || (d.game.turn() === rival() && t > d.game.deadline() + 6)) finish(me, ': your rival left')
      } else if (d.phase === 'busy') { if (t - d.at > 10) reset() }
      else if (d.phase === 'done' && t - d.at > 5) reset()
    }
    const hear = m => {
      const id = String(m.id ?? ''), t = plot.time, s = Number(m.s)
      if (!OPEN.matches || !id || id === me) return
      d.seen[id] = t
      if (m.t === 'offer') {
        if (s >= 0 && s < 3 && (d.phase === 'idle' || (d.phase === 'offer' && d.a === me && id < me))) { Object.assign(d, { phase: 'offer', a: id, b: '', stake: Math.floor(s), at: t }); show() }
      } else if (m.t === 'cancel') {
        if ((d.phase === 'offer' || d.phase === 'pay') && id === d.a) { if (d.staked) { plot.say('The challenge was withdrawn. Your stake comes back, less the burned tenth.', 5); giveBack() } reset() }
      } else if (m.t === 'take') {
        if (d.phase === 'offer' && m.a === d.a) { Object.assign(d, { phase: 'pay', b: id, at: t }); if (d.a === me) plot.say('Your challenge was taken. Pay your stake to start.', 5); show() }
      } else if (m.t === 'go') {
        if (!(s >= 0 && s < 3) || d.phase === 'play') return
        // A start that names this player counts only if they are waiting for it with their stake down; otherwise the challenger is told it is off.
        if (m.b === me && !(d.phase === 'pay' && d.b === me && d.staked && id === d.a)) return tell('void')
        if (d.staked && m.b !== me) { plot.say('Someone else got there first. Your stake comes back, less the burned tenth.', 5); giveBack() }
        Object.assign(d, { a: id, b: String(m.b), stake: Math.floor(s) })
        start()
      } else if (m.t === 'void') {
        if (d.phase === 'play' && mine() && id === rival()) { plot.say('The match was called off. Your stake comes back, less the burned tenth.', 5); giveBack(); reset() }
      } else if (m.t === 'left') {
        if (d.phase === 'play' && mine() && id === rival()) finish(me, ': your rival left')
      } else if (m.t === 'over') {
        if (d.phase !== 'play') return
        if (!mine()) { d.phase = 'done'; d.at = t; show() }
        else if (id === rival() && m.w === id) {
          // The rival says they won, and this screen had not got there. Fair if this player ran out of time or left; otherwise the two disagree, and the match is void.
          if (d.away > 2 || (d.game.turn() === me && t > d.game.deadline() - 1)) finish(id)
          else { plot.say('The two screens did not agree on the result, so the match is void. Your stake comes back, less the burned tenth.', 6); giveBack(); d.phase = 'done'; d.at = t; show() }
        }
      } else if (m.t === 'hb') {
        if (d.phase === 'idle') { Object.assign(d, { phase: 'busy', a: String(m.a), b: String(m.b), at: t }); show() } else if (d.phase === 'busy') d.at = t
      } else if (d.phase === 'play' && (id === d.a || id === d.b)) d.game.hear(m, id)
    }
    posts.forEach((p, i) => p.use(`challenge someone at ${name}: stake ${STAKES[i]} coins`, () => offer(i), { reach: 1 }))
    return { d, tell, finish, hear, tick, show, withdraw }
  }
  const stakePosts = z => OPEN.matches ? STAKES.map((s, i) => {
    words(String(s), [8.3, LEVEL.club + 1.05, z + i * 0.5], { size: 0.1, color: GOLD, turn: -90 })
    return post(8.3, LEVEL.club, z + i * 0.5, GOLD)
  }) : []
  const rule = (text, row, color = WHITE) => OPEN.matches && words(text, [8.6, LEVEL.club + 3.7 - row * 0.2, -3.65], { size: 0.11, color, turn: -90 })
  rule('MATCHES FOR COINS: challenge at a gold 10, 25 or 50 post', 0, GOLD)
  rule('Both pay that stake in coins. The match costs nothing more.', 1)
  rule('The winner is paid 17, 43 or 86 coins. Skill only, no luck.', 2)
  rule('The game burns a tenth of every stake paid.', 3)
  rule('A draw or a match not played returns 9, 22 or 45.', 4)
  rule('The game limits what one player can win here in an hour.', 5)
  rule('DARTS match: 3 turns of 3 darts each, top score wins', 6.5, PINK)
  rule('POOL match: take turns, first to pot 4 of the 7 wins', 7.5, TEAL)
  rule('Leave, or take over 45 seconds on a turn, and you lose.', 8.5)

  // ---------------------------------------------------------------- Darts
  // The board is 1.2 m across. Positions on it are in millimetres of that, from its middle: x to the right, y up.
  const BOARD = { x: 8.62, y: LEVEL.club + 1.75, z: -7.1, order: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] }
  plot.model('files/dartboard.glb', { at: spot([8.685, BOARD.y, BOARD.z]), turn: [0, -90 + quarter, 0] })
  /** What a dart at x, y scores, and what to call it: the rings of a real board, scaled up. */
  const score = (x, y) => {
    const r = Math.hypot(x, y) * 0.375
    if (r > 170) return [0, 'Off the board']
    if (r <= 6.35) return [50, 'Bullseye']
    if (r <= 15.9) return [25, 'Outer bull']
    const n = BOARD.order[Math.floor((Math.atan2(x, y) / TAU + 1) % 1 * 20 + 0.5) % 20]
    return r >= 162 ? [n * 2, `Double ${n}`] : r >= 99 && r <= 107 ? [n * 3, `Treble ${n}`] : [n, `${n}`]
  }
  /** Where the sight is at time t: it wanders, slower up close so a throw can be timed. */
  const sight = t => [160 * Math.sin(1.05 * t) + 55 * Math.sin(2.7 * t + 1), 160 * Math.sin(1.35 * t + 0.7) + 55 * Math.cos(2.2 * t)]
  const onBoard = (x, y, out) => spot([BOARD.x - out, BOARD.y + y / 1000, BOARD.z + x / 1000])
  const OCHE = [7.72, LEVEL.club + 0.12, BOARD.z]
  const dartEye = () => plot.place(spot([BOARD.x - 0.62, BOARD.y - 0.18, BOARD.z]))
  const cross = plot.ball({ size: [0.045, 0.045, 0.045], color: '#fff36b', glow: 4, visible: false })
  const dartRing = plot.cylinder({ size: [0.16, 0.012, 0.16], color: PINK, glow: 2.4, opacity: 0.7, visible: false })
  let dartFly = null
  const dartThings = Array.from({ length: 6 }, () => plot.cylinder({ size: [0.028, 0.22, 0.028], turn: [0, quarter, 90], color: WHITE, glow: 0.8, visible: false }))
  const dartLabel = label([8.5, LEVEL.club + 2.62, -7.1], { size: 0.15, turn: -90 })
  const dartRecord = label([8.48, LEVEL.club + 2.92, -7.1], { size: 0.11, color: GOLD, turn: -90 })
  const throwPad = pad(OCHE[0], LEVEL.club, BOARD.z, 1.4, 2.2, 1.6)
  const dartStand = post(6.9, LEVEL.club, -5.8, WHITE)
  const dartPosts = stakePosts(-5)
  const dartAction = post(8.3, LEVEL.club, -6, PINK, 1.2)
  const dg = { mode: 'off', log: [], a: '', b: '', due: 0, queued: 0, until: 0 }
  const dartDuel = duel('darts', 'darts', [6.6, -7.1], dartPosts, dartAction)
  /** Whose dart number n is, in a match: three turns of three each, then one each until they differ. */
  const thrower = n => (n < 18 ? (Math.floor(n / 3) % 2 ? dg.b : dg.a) : (n - 18) % 2 ? dg.b : dg.a)
  const myThrow = () => (dg.mode === 'solo' ? dg.log.length < 9 : dg.mode === 'match' && dartDuel.d.phase === 'play' && thrower(dg.log.length) === me)
  const totals = () => {
    let a = 0, b = 0
    dg.log.forEach(([x, y], n) => { if (dg.mode !== 'match' || thrower(n) === dg.a) a += score(x, y)[0]; else b += score(x, y)[0] })
    return [a, b]
  }
  const best = key => Number(plot.kept(key)) || 0
  const dartShow = () => {
    const d = dartDuel.d, mine = myThrow(), [a, b] = totals()
    throwPad.set({ visible: mine })
    cross.set({ visible: mine })
    dartRing.set({ visible: mine })
    dartStand.set({ visible: OPEN.darts && !dartsTaken() })
    dartRecord(`Darts best: ${best('darts.best') || '—'}`)
    if (!OPEN.darts && !OPEN.matches) return dartLabel('Darts: opening soon')
    if (dg.mode === 'solo' || dg.mode === 'shown') dartLabel(`Solo: ${a} points, ${9 - dg.log.length} darts left`)
    else if (dg.mode === 'match') {
      const who = thrower(dg.log.length), turn = d.phase !== 'play' ? 'match over' : who === me ? 'your throw' : who === d.a ? 'pink to throw' : 'teal to throw'
      dartLabel(`${d.a === me ? 'You' : 'Pink'} ${a} : ${b} ${d.b === me ? 'You' : 'Teal'}, ${turn}`)
    } else dartLabel(d.phase === 'offer' ? `Challenge open: ${STAKES[d.stake]} coins each` : d.phase === 'pay' ? 'Match made: waiting for the stake' : d.phase === 'busy' ? 'A match is on' : `House record: ${best('darts.best')} from 9 darts`)
  }
  const clearDarts = () => { dartFly = null; dartThings.forEach(t => t.set({ visible: false })) }
  const landed = (x, y) => {
    const n = dg.log.length, who = dg.mode === 'match' ? thrower(n) : me, [points, what] = score(x, y)
    dg.log.push([x, y])
    dg.due = plot.time + 45
    dartFly = { i: n % 6, x, y, t0: plot.time, color: dg.mode !== 'match' ? WHITE : who === dg.a ? PINK : TEAL }
    dartThings[dartFly.i].set({ visible: true, color: dartFly.color, at: spot([OCHE[0] + 0.35, LEVEL.club + 1.48, BOARD.z]) })
    sound('tick', [OCHE[0], LEVEL.club + 1.4, BOARD.z], 0.4)
    if (who === me) plot.say(`${what}: ${points}`, 2)
    if (dg.mode === 'solo') {
      if (dg.log.length === 9) {
        const total = totals()[0], record = best('darts.best')
        if (total > record) { plot.keep('darts.best', total); plot.say(`${total} points: a new house record!`, 5); sound('level-up', [BOARD.x, BOARD.y, BOARD.z]) }
        else plot.say(`${total} points from nine darts. The house record is ${record}.`, 5)
        dg.mode = 'shown'; dg.until = plot.time + 5
      }
    } else {
      const [a, b] = totals(), thrown = dg.log.length
      if ((thrown === 18 || (thrown > 18 && thrown % 2 === 0)) && a !== b) dartDuel.finish(a > b ? dg.a : dg.b)
      else if (thrown >= 30) dartDuel.finish('draw')
    }
    dartShow()
  }
  /** Whether the board is in use, as this screen sees it: a solo game here, a match on, or this player about to start one. */
  const dartsTaken = () => { const d = dartDuel.d; return dg.mode !== 'off' || d.phase === 'play' || d.phase === 'busy' || (d.phase === 'pay' && (d.a === me || d.b === me)) }
  const soloDarts = () => {
    if (dartsTaken()) { dg.queued++; return plot.say('Your game of darts starts as soon as the board is free.', 4) }
    dartDuel.withdraw()
    dg.mode = 'solo'; dg.log = []
    clearDarts()
    dartEye()
    plot.say('Board fills the view. Press E as the yellow sight crosses your target.', 6)
    dartDuel.show()
  }
  const dartsFree = () => { if (!dartsTaken() && dg.queued > 0) { dg.queued--; soloDarts() } }
  dartDuel.d.game = {
    busy: () => dg.mode === 'solo' || dg.mode === 'shown' || dg.queued > 0,
    begin: (a, b) => { Object.assign(dg, { mode: 'match', log: [], a, b, due: plot.time + 45 }); clearDarts(); if (a === me || b === me) { dartEye(); plot.say(`The board is on you. ${a === me ? 'You throw first.' : 'Your rival throws first.'}`, 4) } },
    clear: () => { if (dg.mode === 'match') { dg.mode = 'off'; dg.log = []; clearDarts() } plot.after(0.1, dartsFree) },
    turn: () => thrower(dg.log.length),
    deadline: () => dg.due,
    show: dartShow,
    hear: (m, id) => {
      const x = Math.round(Number(m.x)), y = Math.round(Number(m.y))
      if (m.t === 'dart' && dg.mode === 'match' && Number(m.n) === dg.log.length && id === thrower(dg.log.length) && Math.abs(x) <= 600 && Math.abs(y) <= 600) landed(x, y)
    },
  }
  throwPad.use('throw a dart', () => {
    if (!myThrow()) return
    const [x, y] = sight(plot.time).map(Math.round)
    if (dg.mode === 'match') dartDuel.tell('dart', { n: dg.log.length, x, y })
    landed(x, y)
  }, { reach: 2.4 })
  dartStand.sells('darts-game', soloDarts, { reach: 1.6 })
  if (OPEN.darts) words('DARTS  9 darts  E zooms the board', [6.9, LEVEL.club + 1.05, -5.8], { size: 0.1, turn: -90 })

  // ---------------------------------------------------------------- Pool
  // The table's own terms: x across, z along, metres from its middle. Ball 0 is the cue ball.
  const T = { x: 5.4, z: -3.7, y: LEVEL.club + 0.82, hw: 0.65, hl: 1.3, r: 0.05 }
  plot.model('files/pool-table.glb', { at: spot([T.x, LEVEL.club, T.z]), turn: [0, quarter, 0] })
  const RACK = [[0, -0.78], [0, 0.45], [-0.051, 0.538], [0.051, 0.538], [-0.102, 0.626], [0, 0.626], [0.102, 0.626], [0, 0.714]]
  const COLOURS = [WHITE, PINK, TEAL, '#ffb347', '#9b5cff', '#15151a', '#ff5a3c', '#7dff9a']
  const POCKETS = [[-T.hw, -T.hl], [T.hw, -T.hl], [-T.hw, 0], [T.hw, 0], [-T.hw, T.hl], [T.hw, T.hl]]
  const ballThings = COLOURS.map(color => plot.ball({ size: [T.r * 2, T.r * 2, T.r * 2], color, glow: color === WHITE ? 0.3 : 0.1 }))
  const cue = plot.box({ size: [0.02, 0.02, 1], color: '#fff36b', glow: 2.5, visible: false })
  const ghost = plot.ball({ size: [0.1, 0.1, 0.1], color: WHITE, glow: 1.8, opacity: 0.4, visible: false })
  const aimLine = plot.box({ size: [0.014, 0.014, 1], color: WHITE, glow: 2.2, opacity: 0.75, visible: false })
  const powerRail = plot.box({ size: [0.09, 1.25, 0.09], color: '#120818', glow: 0.5, visible: false })
  const powerFill = plot.box({ size: [0.07, 0.08, 0.07], color: GOLD, glow: 2.6, visible: false })
  const ballNums = COLOURS.slice(1).map((_, i) => plot.words(String(i + 1), { at: spot([T.x, T.y, T.z]), size: 0.045, color: WHITE, glow: 0.6, visible: false }))
  const SEAT_POOL = [T.x, T.y + 1.22, T.z + 0.08]
  const poolEye = () => plot.place(spot(SEAT_POOL))
  const poolLabel = label([8.5, LEVEL.club + 1.62, -2.3], { size: 0.15, turn: -90 })
  const poolRecord = label([8.48, LEVEL.club + 1.95, -2.3], { size: 0.11, color: GOLD, turn: -90 })
  const shootPad = pad(T.x, LEVEL.club, T.z, 2.1, 2.4, 3.4)
  const poolStand = post(6.9, LEVEL.club, -2.15, WHITE)
  const poolPosts = stakePosts(-2.3)
  const poolAction = post(8.3, LEVEL.club, -3.3, TEAL, 1.2)
  const pg = { mode: 'off', balls: [], a: '', b: '', turn: '', pots: [0, 0], shots: 0, down: 0, step: 'aim', angle: 0, from: 0, due: 0, rolling: false, shooter: '', queued: 0, until: 0 }
  const poolDuel = duel('pool', 'pool', [T.x, T.z], poolPosts, poolAction)
  const drawBalls = () => {
    pg.balls.forEach((b, i) => ballThings[i].set({ at: spot([T.x + b.x, T.y, T.z + b.z]), visible: !b.in }))
    ballNums.forEach((w, i) => {
      const b = pg.balls[i + 1]
      w.set({ at: spot([T.x + b.x, T.y + 0.055, T.z + b.z]), visible: !!(b && !b.in) })
    })
  }
  const rack = () => {
    pg.balls = RACK.map(([x, z]) => ({ x, z, vx: 0, vz: 0, in: false }))
    Object.assign(pg, { shots: 0, down: 0, pots: [0, 0], rolling: false, step: 'aim', angle: 0 })
    drawBalls()
  }
  const myShot = () => !pg.rolling && (pg.mode === 'solo' || (pg.mode === 'match' && poolDuel.d.phase === 'play' && pg.turn === me))
  const power = () => { const u = ((plot.time - pg.from) * 0.9) % 2; return Math.max(0.08, u < 1 ? u : 2 - u) }
  const poolShow = () => {
    const d = poolDuel.d, mine = myShot()
    if (mine) shootPad.use(pg.step === 'aim' ? 'fix your aim' : 'shoot', press, { reach: 2.8 })
    shootPad.set({ visible: mine })
    cue.set({ visible: mine })
    ghost.set({ visible: mine })
    aimLine.set({ visible: mine })
    powerRail.set({ visible: mine })
    powerFill.set({ visible: mine })
    poolStand.set({ visible: OPEN.pool && !poolTaken() })
    poolRecord(best('pool.best') ? `Pool best: ${best('pool.best')} shots` : 'Pool best: —')
    if (!OPEN.pool && !OPEN.matches) return poolLabel('Pool: opening soon')
    if (pg.mode === 'solo' || pg.mode === 'shown') poolLabel(`Solo: ${pg.down} of 7 down in ${pg.shots} shots`)
    else if (pg.mode === 'match') {
      const turn = d.phase !== 'play' ? 'match over' : pg.turn === me ? 'your shot' : pg.turn === d.a ? 'pink to shoot' : 'teal to shoot'
      poolLabel(`${d.a === me ? 'You' : 'Pink'} ${pg.pots[0]} : ${pg.pots[1]} ${d.b === me ? 'You' : 'Teal'}, ${turn}`)
    } else poolLabel(d.phase === 'offer' ? `Challenge open: ${STAKES[d.stake]} coins each` : d.phase === 'pay' ? 'Match made: waiting for the stake' : d.phase === 'busy' ? 'A match is on' : best('pool.best') ? `House record: cleared in ${best('pool.best')} shots` : 'No record yet: clear the rack')
  }
  const nextShot = () => { pg.step = 'aim'; pg.due = plot.time + 45; poolShow() }
  /** One step of the balls rolling. Returns whether any still moves. */
  const roll = h => {
    let moving = false
    pg.balls.forEach((b, i) => {
      if (b.in) return
      const v = Math.hypot(b.vx, b.vz)
      if (v < 0.03) { b.vx = b.vz = 0; return }
      const k = Math.max(0, v - 1.1 * h) / v
      b.vx *= k; b.vz *= k; b.x += b.vx * h; b.z += b.vz * h
      moving = true
      if (POCKETS.some(([px, pz]) => Math.hypot(b.x - px, b.z - pz) < 0.105) || Math.abs(b.x) > T.hw + 0.03 || Math.abs(b.z) > T.hl + 0.03) {
        b.in = true; b.vx = b.vz = 0
        sound('drop', [T.x + b.x, T.y, T.z + b.z], i ? 0.5 : 0.3)
        return
      }
      const mouthX = Math.abs(b.z) > T.hl - 0.12 || Math.abs(b.z) < 0.1, mouthZ = Math.abs(b.x) > T.hw - 0.12
      if (Math.abs(b.x) > T.hw - T.r && !mouthX) { b.x = Math.sign(b.x) * (T.hw - T.r); b.vx *= -0.8 }
      if (Math.abs(b.z) > T.hl - T.r && !mouthZ) { b.z = Math.sign(b.z) * (T.hl - T.r); b.vz *= -0.8 }
    })
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
      const a = pg.balls[i], b = pg.balls[j]
      if (a.in || b.in) continue
      const dx = b.x - a.x, dz = b.z - a.z, apart = Math.hypot(dx, dz)
      if (apart >= T.r * 2 || apart === 0) continue
      const nx = dx / apart, nz = dz / apart, closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, overlap = (T.r * 2 - apart) / 2
      a.x -= nx * overlap; a.z -= nz * overlap; b.x += nx * overlap; b.z += nz * overlap
      if (closing > 0) { const hit = closing * 0.975; a.vx -= nx * hit; a.vz -= nz * hit; b.vx += nx * hit; b.vz += nz * hit }
    }
    return moving
  }
  const strike = (angle, strength, who) => {
    const speed = 1.2 + 4.3 * strength / 1000, c = pg.balls[0]
    c.vx = Math.sin(angle / 1000) * speed; c.vz = Math.cos(angle / 1000) * speed
    Object.assign(pg, { rolling: true, shooter: who, step: 'roll' })
    sound('hit', [T.x + c.x, T.y, T.z + c.z], 0.5)
    poolShow()
  }
  function press() {
    if (!myShot()) return
    if (pg.step === 'aim') { pg.step = 'power'; pg.from = plot.time; plot.say('Guideline locked. E again to shoot. The bar is power.', 3); return poolShow() }
    const angle = Math.round(pg.angle * 1000), strength = Math.round(power() * 1000)
    if (pg.mode === 'match') poolDuel.tell('shot', { n: pg.shots, a: angle, p: strength })
    strike(angle, strength, me)
  }
  /** The table after a shot, as its shooter saw it settle: every screen takes this as what happened. */
  const settled = (res, who) => {
    pg.rolling = false
    pg.balls.forEach((b, i) => {
      b.vx = b.vz = 0; b.in = res.b[i * 2] === 9999
      if (!b.in) { b.x = res.b[i * 2] / 1000; b.z = res.b[i * 2 + 1] / 1000 }
    })
    const down = pg.balls.filter((b, i) => i && b.in).length, got = Math.max(0, down - pg.down), foul = pg.balls[0].in
    pg.down = down; pg.shots++
    if (foul) {
      // The cue ball went down: it comes back behind the line, wherever there is room.
      const c = pg.balls[0]
      c.in = false; c.z = -0.78
      c.x = [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36].find(x => pg.balls.every((b, i) => !i || b.in || Math.hypot(b.x - x, b.z - c.z) > T.r * 2 + 0.005)) ?? 0
    }
    drawBalls()
    if (pg.mode === 'solo') {
      if (down === 7 || pg.shots >= 30) {
        const record = best('pool.best')
        if (down === 7 && (!record || pg.shots < record)) { plot.keep('pool.best', pg.shots); plot.say(`Cleared in ${pg.shots} shots: a new house record!`, 5); sound('level-up', [T.x, T.y, T.z]) }
        else plot.say(down === 7 ? `Cleared in ${pg.shots} shots. The house record is ${record}.` : `That was your 30 shots: ${down} of 7 down.`, 5)
        pg.mode = 'shown'; pg.until = plot.time + 5
        return poolShow()
      }
      if (who === me && foul) plot.say('The cue ball went down. It is back behind the line.', 3)
      return nextShot()
    }
    const d = poolDuel.d, side = who === d.a ? 0 : 1, other = who === d.a ? d.b : d.a
    pg.pots[side] += got
    if (pg.pots[side] >= 4) return poolDuel.finish(who)
    if (pg.shots >= 60) return poolDuel.finish(pg.pots[0] === pg.pots[1] ? 'draw' : pg.pots[0] > pg.pots[1] ? d.a : d.b)
    if (!got || foul) pg.turn = other
    if (pg.turn === me) plot.say(foul ? 'Their cue ball went down. Your shot.' : got ? 'Potted! Shoot again.' : 'Your shot.', 3)
    nextShot()
  }
  const validTable = b => Array.isArray(b) && b.length === 16 && b.every(n => Number.isInteger(n) && Math.abs(n) <= 9999)
  const poolTaken = () => { const d = poolDuel.d; return pg.mode !== 'off' || d.phase === 'play' || d.phase === 'busy' || (d.phase === 'pay' && (d.a === me || d.b === me)) }
  const soloPool = () => {
    if (poolTaken()) { pg.queued++; return plot.say('Your game of pool starts as soon as the table is free.', 4) }
    poolDuel.withdraw()
    pg.mode = 'solo'
    rack()
    poolEye()
    plot.say('Table in front of you. E locks the guideline, E again shoots. The bar on your left is power.', 7)
    nextShot()
    poolDuel.show()
  }
  const poolFree = () => { if (!poolTaken() && pg.queued > 0) { pg.queued--; soloPool() } }
  poolDuel.d.game = {
    busy: () => pg.mode === 'solo' || pg.mode === 'shown' || pg.queued > 0,
    begin: (a, b) => { Object.assign(pg, { mode: 'match', a, b, turn: a }); rack(); if (a === me || b === me) { poolEye(); plot.say(`The table is on you. First to pot 4. ${a === me ? 'You break.' : 'Your rival breaks.'}`, 5) } nextShot() },
    clear: () => { if (pg.mode === 'match') { pg.mode = 'off'; rack() } plot.after(0.1, poolFree) },
    turn: () => pg.turn,
    deadline: () => (pg.rolling ? Infinity : pg.due),
    show: poolShow,
    hear: (m, id) => {
      if (pg.mode !== 'match' || id !== pg.turn || Number(m.n) !== pg.shots) return
      const a = Number(m.a), p = Number(m.p)
      if (m.t === 'shot' && !pg.rolling && Number.isFinite(a) && p >= 0 && p <= 1000) strike(a, p, id)
      else if (m.t === 'res' && validTable(m.b)) settled(m, id)
    },
  }
  poolStand.sells('pool-game', soloPool, { reach: 1.6 })
  if (OPEN.pool) words('POOL  one rack  guideline + power', [6.9, LEVEL.club + 1.05, -2.15], { size: 0.1, turn: -90 })
  rack()
  const playPool = dt => {
    if (pg.rolling) {
      let left = Math.min(dt, 0.1), moving = true
      while (left > 0 && moving) { moving = roll(1 / 120); left -= 1 / 120 }
      drawBalls()
      if (moving) return
      pg.rolling = false
      if (pg.shooter !== me) return
      const res = { n: pg.shots, b: pg.balls.flatMap(b => (b.in ? [9999, 0] : [Math.round(b.x * 1000), Math.round(b.z * 1000)])) }
      if (pg.mode === 'match') poolDuel.tell('res', res)
      settled(res, me)
    } else if (myShot()) {
      const c = pg.balls[0], dx = Math.sin(pg.angle), dz = Math.cos(pg.angle)
      if (pg.step === 'aim') {
        const fine = pg.balls.some((b, i) => i && !b.in && Math.abs(((pg.angle - Math.atan2(b.x - c.x, b.z - c.z)) % TAU + TAU + Math.PI) % TAU - Math.PI) < 0.16)
        pg.angle = (pg.angle + (fine ? 0.28 : 0.95) * dt) % TAU
      }
      let reach = 2.2
      pg.balls.forEach((b, i) => {
        if (!i || b.in) return
        const ox = b.x - c.x, oz = b.z - c.z, proj = ox * dx + oz * dz
        if (proj < 0.08) return
        const perp = Math.hypot(ox - dx * proj, oz - dz * proj)
        if (perp < T.r * 2 && proj < reach) reach = Math.max(0.16, proj - T.r * 2)
      })
      const gx = c.x + dx * (reach + T.r), gz = c.z + dz * (reach + T.r)
      ghost.set({ at: spot([T.x + gx, T.y, T.z + gz]) })
      const mid = reach / 2 + 0.04
      aimLine.set({ at: spot([T.x + c.x + dx * mid, T.y + 0.02, T.z + c.z + dz * mid]), turn: [0, pg.angle * 180 / Math.PI + quarter, 0], scale: [1, 1, Math.max(0.2, reach)] })
      const pwr = pg.step === 'power' ? power() : 0.12
      powerRail.set({ at: spot([T.x - 0.95, T.y + 0.02, T.z]) })
      powerFill.set({ at: spot([T.x - 0.95, T.y + 0.02, T.z - 0.52 + 0.52 * pwr]), scale: [1, 0.18 + 1.05 * pwr, 1], color: pwr > 0.75 ? '#ff2d2d' : pwr > 0.4 ? GOLD : TEAL, visible: true })
      const long = pg.step === 'power' ? 0.25 + 0.85 * pwr : 0.55, out = 0.1 + long / 2
      cue.set({ at: spot([T.x + c.x - dx * out, T.y + 0.04, T.z + c.z - dz * out]), turn: [0, pg.angle * 180 / Math.PI + quarter, 0], scale: [1, 1, long], color: pg.step === 'power' ? PINK : '#fff36b' })
    } else {
      ghost.set({ visible: false }); aimLine.set({ visible: false }); powerFill.set({ visible: false }); powerRail.set({ visible: false })
    }
  }

  // ---------------------------------------------------------------- What other screens say, and what happens every frame
  const ears = {
    lap: m => { const at = Number(m.at); if (Number.isFinite(at) && at > plot.time - 1 && at < plot.time + 60 && !laps.includes(at)) { laps.push(at); laps.sort((a, b) => a - b) } },
    drop: () => drop(),
    darts: m => dartDuel.hear(m),
    pool: m => poolDuel.hear(m),
    volley: m => {
      const x = Number(m.x), z = Number(m.z), vx = Number(m.vx), vz = Number(m.vz)
      if ([x, z, vx, vz].every(Number.isFinite)) Object.assign(volley, { x, z, vx, vz, y: LEVEL.pool + 1.4, air: true, last: plot.time })
    },
  }
  plot.heard(m => { if (m && typeof m === 'object' && Object.hasOwn(ears, m.k)) ears[m.k](m) })
  plot.changed(key => { if (key === 'darts.best') dartShow(); else if (key === 'pool.best') poolShow(); else if (key === 'book') showBook() })
  each(0.5, () => {
    dartDuel.tick(); poolDuel.tick()
    if (dg.mode === 'shown' && plot.time > dg.until) { dg.mode = 'off'; dg.log = []; clearDarts(); dartDuel.show(); dartsFree() }
    if (pg.mode === 'shown' && plot.time > pg.until) { pg.mode = 'off'; rack(); poolDuel.show(); poolFree() }
    const [name, from, to] = CHANNELS[channel()]
    showing(name)
    screen.set({ color: blend(from, to, 0.5 + 0.5 * Math.sin(plot.time * 0.8)) })
    playing(`Now playing: ${TRACKS[track()]}`)
  })
  dartDuel.show(); poolDuel.show()
  plot.frame(dt => {
    const p = here(), t = plot.time
    for (const r of rounds) { r.left -= dt; if (r.left <= 0) { r.left = r.seconds; r.fn() } }
    drive()
    if (carrying && p) faceGuards(p)
    else {
      doorLeft.set({ turn: [0, 10 + quarter + 5 * Math.sin(t * 0.35), 0], glow: 0 })
      doorRight.set({ turn: [0, -10 + quarter + 5 * Math.sin(t * 0.4 + 1.2), 0], glow: 0 })
    }
    if (liftRide) {
      const u = Math.min(1, Math.max(0, (t - liftRide.t0) / liftRide.dur))
      const ease = u * u * (3 - 2 * u)
      const yMove = liftRide.from + (liftRide.to - liftRide.from) * ease
      // Floor slabs cross the shaft, so the player only moves at the end: doors shut, wait, arrive, ding.
      const y = u < 0.86 ? liftRide.from : liftRide.to
      plot.place(spot([CAB.x, y + 0.12, -10.45]))
      setCabin(yMove)
      cabinLight.set({ glow: 0.6 + 2.4 * Math.abs(Math.sin(t * 8)) })
      buttons.forEach((b, i) => b.set({ at: spot(buttonAt(i, y)) }))
      floorShown(DIR[liftRide.i], y)
      setDoors(y, u < 0.88)
      if (t > liftTick + 0.7) {
        liftTick = t
        sound('tick', [CAB.x, y + 1.2, CAB.z], 0.16)
      }
      if (u >= 1 || t > liftRide.t0 + liftRide.dur + 2.4) {
        const i = u >= 1 ? liftRide.i : 1
        const land = FLOORS[i]
        sound('bell', [CAB.x, land.y + 1, CAB.z], 0.55)
        sound('gong', [CAB.x, land.y + 1, CAB.z], 0.28)
        plot.place(spot([CAB.x, land.y + 0.12, -10.45]))
        plot.say(u >= 1 ? `Doors opening. This is ${land.name}.` : 'Lift reset. Lobby.', 3)
        liftRide = null
        atFloor(i)
      }
    }
    for (const g of glasses) {
      if (!g.until) continue
      const u = (t - g.from) / (g.until - g.from)
      if (u >= 1 || u < 0) { g.until = 0; g.glass.set({ visible: false }); g.drink.set({ visible: false }); g.beside.forEach(b => b.set({ visible: false })) }
      else if (u > 0.3) g.drink.set({ scale: [1, Math.max(0.04, 1 - (u - 0.3) / 0.7), 1] })
    }
    const pulse = (t * 0.55) % 5
    const blink = pulse > 4.82 || (pulse > 2.05 && pulse < 2.12)
    neonSign.set({ glow: blink ? 1.2 : 3.6 + Math.sin(t * 2.2) * 0.6, opacity: blink ? 0.7 : 1 })
    if (!p) return
    if (carrying) {
      if ((inHall(p) || inDoor(p)) && t > shotAt + 1.6) bang()
      else if (inYard(p) && !warned) {
        warned = true
        aimed = true
        plot.say('LEAVE. Drop the tyre or barrel. One step inside and they fire.', 4)
        sound('tick', [-2.55, 1.4, 3.15], 0.5)
      }
    }
    if (!liftRide) {
      atFloor(floorAt(p[1]))
      if (inCab(p) && FLOORS.every(f => Math.abs(p[1] - f.y) > 2.2)) {
        plot.place(spot([CAB.x, 0.12, -10.45]))
        atFloor(1)
        plot.say('Lift reset. Lobby.', 3)
      }
    }
    if (flight.on) {
      if (p[1] > flight.peak) flight.peak = p[1]
      if (p[1] < flight.peak - 0.8 && p[1] > 2.2) {
        chute.set({ visible: true, at: spot([p[0], p[1] + 2.1, p[2]]), turn: [180, quarter, 0], glow: 2.2 })
        if (flight.lifts < 3 && t > flight.lastLift + 0.6) {
          flight.lifts++
          flight.lastLift = t
          plot.push(spot([0, 3.5, 0.4]))
        }
      } else chute.set({ visible: false })
      if (p[1] < 1.5 || t > flight.t + 6.5) {
        flight.on = false
        chute.set({ visible: false })
        if (p[1] > 2.2) {
          plot.place(spot([0, 0.12, 8.6]))
          plot.say('Chute down. Driveway.', 3)
        } else plot.say('Chute down.', 2)
      }
    } else chute.set({ visible: false })
    drops.forEach((d, i) => {
      const n = drops.length, u = (t * 0.7 + i / n) % 1, a = i * TAU / n + 0.2
      const r = 0.18 + 0.9 * u
      const y = 1.5 + 2.9 * u - 3.5 * u * u
      d.set({ at: spot([-3 + Math.cos(a) * r, y, 8.2 + Math.sin(a) * r]), glow: 2.4 + 2 * (1 - u) })
    })
    if (burstAt && t < burstFrom + 1.1) {
      coinsFx.forEach((c, i) => {
        const u = (t - burstFrom) / 1.1, a = i * TAU / coinsFx.length
        c.set({ visible: true, at: spot([burstAt[0] + Math.cos(a) * 0.35 * u, burstAt[1] + 0.2 + 1.4 * u, burstAt[2] + Math.sin(a) * 0.35 * u]) })
      })
    } else if (burstAt) { burstAt = null; coinsFx.forEach(c => c.set({ visible: false })) }
    {
      const seated = slot.i >= 0
      if (seated && !liftRide) slotEye(slot.i)
      const spinning = seated && t < slot.until
      const look = slot.row
      slotReels.forEach((row, i) => {
        const live = slot.i === i
        const u = live && seated ? 1 : 0
        row.forEach((r, k) => {
          const z = -10.51 + 0.28 * u
          const y0 = LEVEL.club + 1.0 - 0.06 * u, y1 = LEVEL.club + 1.64 + 0.14 * u
          r.set({
            at: spot([SLOT_X[i] + (k - 1) * (0.24 + 0.05 * u), y0, z]),
            size: span([0.18 + 0.07 * u, y1 - y0, 0.04 + 0.03 * u]),
            color: live && spinning ? SLOT_COL[(Math.floor(t * 22) + k * 2) % 5] : live ? look.col[k] : SLOT_COL[(Math.floor(t * 4) + i + k) % 5],
            glow: live && spinning ? 3.6 : live ? look.glow : 1.5 + Math.sin(t * 3 + k),
          })
        })
      })
    }
    vball.set({ at: spot([volley.x, volley.y, volley.z]) })
    if (volley.air) {
      volley.x += volley.vx * dt
      volley.z += volley.vz * dt
      volley.y += (2.4 - (t - volley.last) * 7) * dt
      if (volley.x < -7.4 || volley.x > 2.4) { volley.vx *= -0.4; volley.x = Math.max(-7.35, Math.min(2.35, volley.x)) }
      if (volley.z < -2.95 || volley.z > 1.85) { volley.vz *= -0.4; volley.z = Math.max(-2.9, Math.min(1.8, volley.z)) }
      if (volley.y <= LEVEL.pool + 0.95) {
        volley.air = false
        volley.y = LEVEL.pool + 0.95
        const land = volley.x < -2.5 ? 'a' : 'b'
        if (t - volley.last < 8 && volley.hit && land !== volley.hit && volley.x > -7.5 && volley.x < 2.5) {
          volley[volley.hit] += 1
          volley.combo = Math.min(6, volley.combo + 1)
          const n = Math.min(100, 8 * volley.combo)
          award(n, 'a volleyball point', [volley.x, volley.y, volley.z])
          plot.say(`Point ${volley.hit === 'a' ? 'west' : 'east'}. Combo x${volley.combo}: ${n} coins.`, 3)
          if (volley.a >= 5 || volley.b >= 5) {
            plot.keep('volley.best', Math.max(best('volley.best'), volley.a + volley.b))
            award(25, 'a volleyball game', [volley.x, volley.y, volley.z])
            plot.say(`Game: ${volley.a} – ${volley.b}. 25 coins for the game.`, 5)
            volley.a = volley.b = 0
            volley.combo = 1
          }
          showVolley()
        }
        volley.vx = volley.vz = 0
      }
    } else {
      volley.y = LEVEL.pool + 0.95 + 0.04 * Math.sin(t * 3)
    }
    const swim = inPool(p)
    if (swim !== wet) {
      wet = swim
      sound(swim ? 'splash' : 'splash-small', p, 0.6)
      if (swim && t - dived < 2.5) trick('a dive off the board', p)
      if (!swim) lastShore = p[0]
    }
    if (swim) {
      if ((lastShore < -5 && p[0] > 0.5) || (lastShore > 0.5 && p[0] < -5)) {
        lastShore = p[0]
        trick('a lap of the pool', p)
      }
    }
    if (floor !== 0 && floor !== 5) return
    if (floor === 0) {
      lightShow()
      if ((myThrow() || dartFly) && !liftRide) {
        dartEye()
        const [x, y] = sight(t)
        const at = onBoard(x, y, 0.04)
        cross.set({ at })
        dartRing.set({ at, turn: [0, -90 + quarter, 90] })
      }
      if (dartFly) {
        const u = Math.min(1, (t - dartFly.t0) / 0.32)
        const from = spot([OCHE[0] + 0.2, LEVEL.club + 1.5, BOARD.z]), to = onBoard(dartFly.x, dartFly.y, 0)
        dartThings[dartFly.i].set({ at: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u] })
        if (u >= 1) { dartFly = null; sound('hit', [BOARD.x, BOARD.y, BOARD.z], 0.55) }
      }
      if (myShot() && !liftRide) poolEye()
      playPool(dt)
    }
  })
}
