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
  // charged for it. tools/shop.mjs sets this line and the shop together. darts, pool and roulette are the solo games.
  const OPEN = { darts: true, pool: true, roulette: true }
  // Preview is always plot 1. Live is 13. No purse API, and plot.pay caps at 100, so dev skips coin prices.
  const DEV = plot.id === 1
  const paid = (n, o) => (DEV ? o : { price: n, ...o })
  /** Stands in for thing.sells(id, fn, o) while that thing is not on sale: its stand is put away. */
  const soon = thing => thing.set({ visible: false })
  // A name for this screen, this visit only. Used in the visitor book. Never a wallet.
  const me = Math.random().toString(36).slice(2, 10)
  let visits = 0

  // SOLIDS:BEGIN (written by tools/build-models.mjs: x0, y0, z0, x1, y1, z1, then 1 for one that is see-through)
  const SOLIDS = [
    [-9, 0, -11.8, -4.25, 26.3, -11.5],
    [-2.45, 0, -11.8, 9, 26.3, -11.5],
    [-4.25, 2.55, -11.8, -2.45, 26.3, -11.5],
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
    [8.02, 0, 4.83, 8.36, 0.85, 11.87],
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
    [3.85, 7.5, 0.8, 4.95, 11, 1.7],
    [-3.6, 7.2, -8.6, 0.8, 7.65, -7.7],
    [-5.2, 7.2, -10.6, -4.3, 7.65, -8.9],
    [4.55, 7.2, -4.05, 6.25, 8.08, -1.05],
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
  // Proud of the gallery lip so the full frame hangs above her head, not in the desk panel behind her.
  model('files/portrait.glb', [0, 2.62, -9.52], { glow: 0.45 })
  model('files/club.glb', [0, LEVEL.club, 0])
  model('files/home-a.glb', [0, LEVEL.a, 0])
  model('files/home-b.glb', [0, LEVEL.b, 0])
  model('files/home-ph.glb', [0, LEVEL.ph, 0])
  model('files/roof.glb')
  const host = model('files/host.glb', [0, 0, -9.3])
  host.loaded((_, anims) => { if (anims.includes('Wave')) host.play('Wave'); else if (anims.includes('Idle')) host.play('Idle') })
  // Bodyguards: same names the engine uses for world props (park + placed furniture). Local ones ride above the head like the engine.
  const doorLeft = model('files/guard.glb', [-2.55, 0, 3.15], { turn: 10, scale: 1.12 })
  const doorRight = model('files/guard.glb', [2.55, 0, 3.15], { turn: -10, scale: 1.12 })
  const GUARD = [[doorLeft, -2.55, 3.15, 10], [doorRight, 2.55, 3.15, -10]]
  let doorPaid = false, vipPaid = false, banUntil = 0, shotAt = -20, vipGlass = null, nowGame = '', resetCrew = () => {}
  let lastAt = null
  const tellPlay = g => { nowGame = String(g || ''); plot.send({ k: 'play', g: nowGame, who: me.slice(0, 6) }) }
  const banned = () => plot.time < banUntil
  const MOCK = [
    'Nice shoes. The rest of that outfit walked here by accident.',
    'That jacket. Bold. The door still costs three hundred.',
    'You dressed in the dark? Fine. Pay, then walk.',
  ]
  const mockLine = () => MOCK[Math.abs(Math.floor(plot.time * 3)) % MOCK.length]
  const kickOut = why => {
    banUntil = plot.time + 30
    doorPaid = false
    vipPaid = false
    shotAt = plot.time
    doorLeft.set({ glow: 4 }); doorRight.set({ glow: 4 })
    plot.after(0.16, () => { doorLeft.set({ glow: 0 }); doorRight.set({ glow: 0 }) })
    sound('blast', [-2.55, 1.4, 3.15], 0.95)
    sound('hit', [2.55, 1.4, 3.15], 0.85)
    plot.say(why, 5)
    plot.push(spot([0, 14, 24]))
    plot.after(0.35, () => plot.place(spot([0, 0.12, 8.8])))
    resetCrew()
  }
  const payDoor = () => {
    if (banned()) return plot.say('Cool off. Thirty seconds. Then you pay again.', 4)
    doorPaid = true
    plot.say('Paid. You are on the list. Do not make me regret the shoes.', 5)
    sound('coins', [0, 1.2, 3.2], 0.55)
  }
  const doorChat = () => {
    if (banned()) return plot.say('Not yet. Thirty seconds on the drive.', 3)
    if (doorPaid) plot.say(mockLine() + ' You paid. Go in.', 4)
    else plot.say(mockLine() + ' Three hundred at the door. No list, no entry.', 5)
  }
  const doorShow = () => {
    if (doorPaid && !banned()) {
      doorLeft.use('speak to the door', doorChat, { reach: 1.7 })
      doorRight.use('speak to the door', doorChat, { reach: 1.7 })
    } else {
      const take = () => { payDoor(); doorShow(); rearPaint() }
      doorLeft.use(DEV ? 'come in (dev)' : 'pay 300 coins to come in', take, paid(300, { reach: 1.7 }))
      doorRight.use(DEV ? 'come in (dev)' : 'pay 300 coins to come in', take, paid(300, { reach: 1.7 }))
    }
  }
  doorShow()
  const inDoor = p => p[1] < 2.4 && p[0] > -2.2 && p[0] < 2.2 && p[2] > 1.5 && p[2] < 3.55
  const inHall = p => p[1] < 6.4 && p[0] > -8.6 && p[0] < 8.6 && p[2] < 2.05 && p[2] > -11.4
  const inYard = p => p[1] < 3.2 && p[2] > 2.2
  const inRear = p => p[1] < 2.6 && p[0] > -4.4 && p[0] < -2.3 && p[2] < -10.9
  const onStairs = p => p[1] > 0.45 && p[1] < 3.7 && Math.abs(p[0]) > 6.7 && p[2] < -2.9 && p[2] > -9.2
  const faceGuards = p => {
    for (const [g, gx, gz, rest] of GUARD) {
      if (!p || p[2] < 1.0) { g.set({ turn: [0, rest + quarter, 0], glow: 0 }); continue }
      const yaw = Math.atan2(p[0] - gx, p[2] - gz) * 180 / Math.PI
      g.set({ turn: [20, yaw + quarter, 0], glow: doorPaid && !banned() ? 0.4 : 2.6 })
    }
  }
  // Slim crowd so the show cars and the bartender stay under the triangle cap.
  const person = (file, at, turn, clip) => {
    const thing = model(file, at, { turn })
    thing.loaded((_, anims) => { if (anims.includes(clip)) thing.play(clip) })
    return thing
  }
  person('files/kat.glb', [-2.8, LEVEL.club, -4.1], 25, 'Dance')
  person('files/lena.glb', [-1.15, LEVEL.club, -2.05], -35, 'Dance')
  person('files/lena.glb', [9.55, 0, 6.45], 90, 'Sit')
  person('files/lena.glb', [9.55, 0, 8.35], 90, 'Sit')
  person('files/lena.glb', [-5.15, LEVEL.deck, -4.55], 180, 'Sit')
  person('files/kat.glb', [0.85, LEVEL.deck, -4.55], 200, 'Sit')
  person('files/lena.glb', [-3.35, LEVEL.deck, 0.35], 30, 'Dance')
  const mixer = person('files/kat.glb', [9.48, 0, 7.35], 90, 'Dance')
  let barTalk = 0
  const barLine = () => {
    const lines = [
      { does: 'talk to the bartender', line: 'Welcome. Mint cooler on the left, sunset punch on the right. E on a bottle, or E here again.' },
      { does: 'ask for a mint cooler', line: 'Mint cooler, 30 $PARTY. Ice, mint, glass in front of you. Press E on the green bottle.' },
      { does: 'ask for sunset punch', line: 'Sunset punch, 40 $PARTY. Orange sky in a glass. Press E on the orange bottle.' },
      { does: 'just look around', line: 'Look around. Five original cars on the drive. The house is open behind the guards.' },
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
  const frontSign = model('files/sign.glb', [0, 7.72, 2.34])
  const roofSign = model('files/roof-sign.glb', [-1.75, 27.76, -11.36])
  const roofBoard = label([-1.75, 29.12, -11.12], { size: 0.16, color: GOLD, glow: 2.8 })
  model('files/mark.glb', [0, 3.64, 2.5])
  // Looping neon welcome on the apartment glass: wave, then beckon.
  const welcomeGif = [
    model('files/welcome-0.glb', [0, 12.04, 3.58], { glow: 0.85 }),
    model('files/welcome-2.glb', [0, 12.04, 3.58], { glow: 0.85 }),
  ]
  let welcomeFrame = 0
  welcomeGif.forEach((board, i) => { if (i) board.set({ visible: false }) })
  // Flashing tubes on the pylons, marquee and roof board. Baked glow in the tower cannot blink, so these are plot boxes.
  const neon = [
    box(-8.82, 0.35, 3.54, -8.58, 27.45, 3.7, { color: PINK, glow: 3.4, solid: false }),
    box(8.58, 0.35, 3.54, 8.82, 27.45, 3.7, { color: TEAL, glow: 3.4, solid: false }),
    box(-6.05, 11.66, 2.22, 6.05, 11.88, 2.44, { color: GOLD, glow: 3.2, solid: false }),
    box(-6.05, 7.36, 2.22, 6.05, 7.58, 2.44, { color: PINK, glow: 3.2, solid: false }),
  ]
  const flashOutside = () => {
    const t = plot.time
    const strobe = (t * 6) % 1 > 0.42
    const pulse = 2.1 + 3.6 * Math.abs(Math.sin(t * 7.2))
    const pulse2 = 2.1 + 3.6 * Math.abs(Math.sin(t * 7.2 + 1.15))
    const flip = Math.floor(t * 3) % 2
    neon[0].set({ glow: strobe ? pulse : 0.28, color: flip ? PINK : TEAL })
    neon[1].set({ glow: strobe ? pulse2 : 0.28, color: flip ? TEAL : PINK })
    neon[2].set({ glow: pulse, color: GOLD })
    neon[3].set({ glow: pulse2, color: PINK })
    frontSign.set({ glow: 2.4 + 2.1 * Math.abs(Math.sin(t * 2.8)) })
    roofSign.set({ glow: 2.6 + 2.3 * Math.abs(Math.sin(t * 2.8 + 0.85)) })
    if (vipGlass) vipGlass.set({ glow: 0.7 + 1.8 * Math.abs(Math.sin(t * 5.4)), color: (t * 2) % 2 > 1 ? '#58d7ff' : '#ff4fa8' })
  }
  flashOutside()
  words('BEACH BAR', [10, 2.25, 7.4], { size: 0.28, color: TEAL, glow: 2.2, turn: -90 })
  words('LIFT  club flamingo lagoon gold roof', [6.35, 2.68, -8.38], { size: 0.14, color: GOLD, glow: 2.5 })
  words('RECEPTION', [0, 1.22, -7.58], { size: 0.16, color: GOLD, glow: 2 })
  if (plot.kept('night.end') == null) plot.keep('night.end', plot.time + 15 * 3600)
  const nightClock = label([0, 1.52, -7.52], { size: 0.12, color: PINK, glow: 2.8 })
  const nightLeft = () => Math.max(0, Number(plot.kept('night.end')) - plot.time)
  const nightText = () => {
    const left = nightLeft()
    if (left <= 0) return 'THE NIGHT IS ON'
    const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = Math.floor(left % 60)
    return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
  }
  words('EXIT', [-3.35, 2.78, -11.32], { size: 0.22, color: GOLD, glow: 2.6 })
  // Six lamps is the most a plot may have: the hall, the door, three in the club and one over the pool.
  const lamp = (x, y, z, color, reach, strength) => plot.lamp({ at: spot([x, y, z]), color, reach, strength })
  lamp(0, 3.7, -3, '#ffd7a0', 15, 1.8)
  lamp(0, 3.6, 3.4, PINK, 9, 1.2)
  lamp(-5.5, LEVEL.club + 3.4, -7.5, WHITE, 10, 1.2)
  lamp(5.4, LEVEL.club + 2.3, -2.55, '#9b5cff', 7, 1.05)
  const stageLamp = lamp(0, LEVEL.club + 3.8, -2.6, WHITE, 13, 2)
  lamp(-2.5, 24.55, -0.4, TEAL, 14, 1.6)

  // ---------------------------------------------------------------- Zip line: roof left balcony down the house side to the drive. The kit has no zip kind, so this is a cable ride.
  const ZA = [-8.62, LEVEL.deck + 0.95, 3.22], ZB = [-8.62, 1.05, 10.55]
  const zdx = ZB[0] - ZA[0], zdy = ZB[1] - ZA[1], zdz = ZB[2] - ZA[2]
  const zlen = Math.hypot(zdx, zdy, zdz)
  const zyaw = Math.atan2(zdx, zdz) * 180 / Math.PI
  const zpitch = Math.atan2(-zdy, Math.hypot(zdx, zdz)) * 180 / Math.PI
  plot.box({
    at: spot([(ZA[0] + ZB[0]) / 2, (ZA[1] + ZB[1]) / 2, (ZA[2] + ZB[2]) / 2]),
    size: span([0.06, 0.06, zlen]),
    turn: [zpitch, zyaw + quarter, 0],
    color: GOLD, glow: 2.4, solid: false,
  })
  words('ZIP', [-8.62, LEVEL.deck + 1.35, 3.22], { size: 0.16, color: GOLD, glow: 2.6, turn: 90 })
  let zipRide = null
  const zipHang = u => {
    const x = ZA[0] + zdx * u, y = ZA[1] + zdy * u, z = ZA[2] + zdz * u
    return [x, y - 1.35, z]
  }
  const rideZip = () => {
    if (zipRide || liftRide) return
    zipRide = { t0: plot.time, dur: 5.2 }
    plot.say('Hang on. Roof to the drive.', 3)
    sound('spring', ZA, 0.55)
    if (typeof plot.hold === 'function') plot.hold(true)
  }
  pad(-8.62, LEVEL.deck, 3.22, 0.7, 1.3, 0.7, { opacity: 0.45, color: GOLD, glow: 1.6 }).use('ride the zip line', rideZip, { reach: 1.5 })

  // ---------------------------------------------------------------- The elevator: a cab ride with a chime, not a snap
  const FLOORS = [
    { y: LEVEL.club, name: 'the basement club' }, { y: 0, name: 'the lobby' }, { y: LEVEL.a, name: 'Flamingo' },
    { y: LEVEL.b, name: 'Lagoon' }, { y: LEVEL.ph, name: 'Midnight Gold' }, { y: LEVEL.deck, name: 'the roof pool' },
  ]
  /** Which of FLOORS someone whose feet are at y is on. The pool's floor counts as the roof. */
  const floorAt = y => (y < LEVEL.club - 0.3 ? 1 : y < LEVEL.a - 0.3 ? 0 : y < LEVEL.b - 0.3 ? 2 : y < LEVEL.ph - 0.3 ? 3 : y < LEVEL.deck - 1.3 ? 4 : 5)
  const CAB = { x: 7.15, z: -9.85 }
  const PANEL_Z = -11.18
  const BX = i => 6.15 + i * 0.4
  const BUTTON_Y = 0.96, BUTTON_Z = PANEL_Z + 0.06
  const buttonAt = (i, y) => [BX(i), y + BUTTON_Y, BUTTON_Z]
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
    if (liftRide || zipRide) return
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
  const TAG = ['CLUB', 'LOBBY', 'FLAM', 'LAGO', 'GOLD', 'ROOF']
  const buttons = FLOORS.map((f, i) => pad(BX(i), BUTTON_Y, BUTTON_Z, 0.38, 0.56, 0.14, { opacity: 1, color: BTN[i], glow: 3 }).use(`go to ${TAG[i]}: ${f.name}`, () => goLift(i), { reach: 1.35 }))
  const tags = TAG.map((t, i) => words(t, [BX(i), BUTTON_Y + 0.24, BUTTON_Z + 0.1], { size: t.length > 4 ? 0.075 : 0.1, color: WHITE, glow: 3 }))
  const pickSign = words('STAND BY A FLOOR', [CAB.x, 1.66, BUTTON_Z + 0.1], { size: 0.1, color: GOLD, glow: 2.4 })
  const cabPad = pad(CAB.x, 0.15, CAB.z, 2.5, 2.05, 2.4)
  let floor = -1, cabMenu = false, cabPick = 0
  const DIR = ['CLUB', 'LOBBY', 'A', 'B', 'PENT', 'ROOF']
  const LIST = 'CLUB  LOBBY  A  B  PENT  ROOF'
  const nearestFloor = p => {
    if (!p) return 0
    let best = 0, bestD = 1e9
    for (let i = 0; i < 6; i++) {
      const d = Math.abs(p[0] - BX(i))
      if (d < bestD) { bestD = d; best = i }
    }
    return best
  }
  const placeLiftUi = (y, open, pick) => {
    buttons.forEach((b, i) => {
      const lit = i === (open ? pick : floor)
      b.set({ at: spot(buttonAt(i, y)), scale: 1, visible: true, glow: lit ? 5 : 1.7, opacity: 1 })
    })
    tags.forEach((w, i) => {
      const [x, yy, z] = buttonAt(i, y)
      w.set({ at: spot([x, yy + 0.24, z + 0.1]), scale: i === (open ? pick : floor) ? 1.2 : 1 })
    })
    pickSign.set({ at: spot([CAB.x, y + 1.66, BUTTON_Z + 0.1]), visible: true })
  }
  const bindFloors = (open, pick, y) => {
    cabPad.set({ at: spot([CAB.x, y + 0.15, CAB.z]) })
    if (open) cabPad.use(`go to ${TAG[pick]}: ${FLOORS[pick].name}`, () => goLift(pick), { reach: 2.6 })
    else cabPad.use('step inside to pick a floor', () => {}, { reach: 0.05 })
  }
  const setCabMenu = (open, y, p) => {
    const pick = open ? nearestFloor(p) : Math.max(0, floor)
    const entered = open && !cabMenu
    const changed = open !== cabMenu || pick !== cabPick
    cabMenu = open
    cabPick = pick
    if (changed) bindFloors(open, pick, y)
    if (entered) plot.say('Stand left or right under a floor. E takes you there.', 3)
    placeLiftUi(y, open, pick)
  }
  let floorSign = null, floorText = '', dirSign = null
  const floorShown = (text, y) => {
    if (text !== floorText) {
      floorText = text
      if (floorSign) floorSign.remove()
      floorSign = words(`NOW  ${text}`, [8.28, y + 1.92, CAB.z], { size: 0.13, color: GOLD, glow: 2.4, turn: -90 })
    } else if (floorSign) floorSign.set({ at: spot([8.28, y + 1.92, CAB.z]) })
    if (!dirSign) dirSign = words(LIST, [8.28, y + 1.58, CAB.z], { size: 0.075, color: WHITE, glow: 1.2, turn: -90 })
    else dirSign.set({ at: spot([8.28, y + 1.58, CAB.z]) })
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
    const y = FLOORS[n].y
    floorShown(DIR[n], y)
    setDoors(y, false)
    setCabin(y)
    if (!cabMenu) placeLiftUi(y, false, n)
  }

  // ---------------------------------------------------------------- Reception: she welcomes you, then walks you through the house
  const DESK = [
    { does: 'talk to reception', line: 'Welcome to The House Of Passion. Three hundred at the door. The clock over the desk is the night. VIP glass is another three hundred.' },
    { does: 'ask about the basement', line: 'Come down to the basement and play with my Wet Bandit. Slots, darts, pool, roulette. The night starts there.' },
    { does: 'ask about a room', line: 'Head upstairs for a room. Pink post rents a night. Gold buys a key, and that suite stays yours.' },
    { does: 'ask about the roof', line: 'Check out the top floor for the pool party and more. Bar, cannon, a view that does not end.' },
    { does: 'take the lift to the club', line: 'Basement it is. Go play with my Wet Bandit. I will be here when you come back up.', go: 0 },
    { does: 'take the lift to the roof', line: 'Top floor. Pool party is on. Watch the edge, and do not forget the cannon.', go: 5 },
    { does: 'just look around', line: 'The house is yours. Living rooms are open. Lift at the back, gold doors. E if you want me again.' },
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

  // ---------------------------------------------------------------- VIP glass over reception. Paid stairs, seated host, original night.
  vipGlass = box(-5.4, 3.48, -8.32, 5.4, 3.6, -5.18, { color: '#58d7ff', opacity: 0.28, glow: 1.2, solid: true })
  box(-5.45, 3.6, -5.22, 5.45, 4.52, -5.06, { color: GOLD, opacity: 0.42, glow: 1.6, solid: true })
  box(-0.58, 3.6, -7.15, 0.58, 3.82, -5.95, { color: '#7a0410', glow: 0.55, solid: true })
  box(-0.7, 3.82, -7.22, 0.7, 5.12, -6.98, { color: GOLD, glow: 1.45, solid: true })
  words('VIP NIGHT', [0, 5.28, -6.95], { size: 0.18, color: GOLD, glow: 2.8 })
  const BOSS_AT = [0, 3.6, -6.42], BOSS_PH = [5.15, LEVEL.ph, -5.05]
  const boss = person('files/kat.glb', BOSS_AT, 0, 'Sit')
  boss.set({ glow: 0.85 })
  const stairL = model('files/guard.glb', [-6.2, 3.6, -8.22], { turn: 90, scale: 1.08 })
  const stairR = model('files/guard.glb', [6.2, 3.6, -8.22], { turn: -90, scale: 1.08 })
  const rearBounce = model('files/guard.glb', [-3.35, 0, -11.08], { turn: 180, scale: 1.1 })
  let bossRide = false
  const inVip = p => p[1] > 3.32 && p[1] < 4.95 && p[0] > -5.55 && p[0] < 5.55 && p[2] > -8.28 && p[2] < -5.12
  const seatBoss = where => {
    const at = where === 'ph' ? BOSS_PH : BOSS_AT
    boss.set({ at: spot(at), turn: [0, (where === 'ph' ? -90 : 0) + quarter, 0], glow: 0.85 })
    boss.play(where === 'ph' ? 'Idle' : 'Sit')
  }
  const payVip = () => {
    if (banned()) return plot.say('Cool off on the drive. Thirty seconds.', 4)
    vipPaid = true
    plot.say('Paid. VIP is yours. Do not shove the floor.', 5)
    sound('coins', [0, 4.2, -7.5], 0.55)
    vipPaint()
  }
  const vipChat = () => {
    if (banned()) return plot.say('Not yet.', 3)
    plot.say(vipPaid ? 'You paid. Walk to the man on the glass.' : 'Three hundred to pass. This is a private night.', vipPaid ? 4 : 5)
  }
  const vipPaint = () => {
    if (vipPaid && !banned()) {
      stairL.use('speak to the floor', vipChat, { reach: 1.7 })
      stairR.use('speak to the floor', vipChat, { reach: 1.7 })
    } else {
      stairL.use(DEV ? 'enter VIP (dev)' : 'pay 300 coins for VIP', payVip, paid(300, { reach: 1.7 }))
      stairR.use(DEV ? 'enter VIP (dev)' : 'pay 300 coins for VIP', payVip, paid(300, { reach: 1.7 }))
    }
  }
  vipPaint()
  const rearPaint = () => {
    if (doorPaid && !banned()) rearBounce.use('speak to the back door', doorChat, { reach: 1.7 })
    else rearBounce.use(DEV ? 'come in (dev)' : 'pay 300 coins to come in', () => { payDoor(); doorShow(); rearPaint() }, paid(300, { reach: 1.7 }))
  }
  rearPaint()
  const ask = (title, opts, fn) => {
    if (typeof plot.choose === 'function') return plot.choose(title, opts, fn)
    plot.say(title + ' — ' + opts.join(' / '), 6)
  }
  const toastNight = () => {
    plot.place(spot([4.7, LEVEL.ph + 0.12, -5.1]))
    seatBoss('ph')
    sound('gong', [5.5, LEVEL.ph + 1, -5], 0.45)
    plot.say('A toast on the stone. Then I ask one thing.', 5)
    plot.after(2.2, () => {
      ask('You got nerve?', ['No', 'Yes'], i => {
        if (i === 0) {
          plot.say('Nerve and your word is all you get in this house. Now get out.', 6)
          plot.after(1.4, () => kickOut('The floor sent you back. Thirty seconds.'))
        } else if (i > 0) {
          plot.pay(100, 'house chips')
          plot.say('Then this is for you. Keep the rest. You earned the night.', 6)
          sound('chips', [5.5, LEVEL.ph + 1, -5], 0.7)
          sound('level-up', [5.5, LEVEL.ph + 1, -5])
        }
      })
    })
  }
  const rideUp = () => {
    bossRide = true
    plot.say('You want to play it loud? Meet me upstairs.', 5)
    sound('bell', [0, 4, -6.4], 0.4)
    goLift(4, true)
  }
  const talkBoss = () => {
    if (!vipPaid || banned()) return plot.say('Pay the floor first. Three hundred.', 4)
    ask('You looking for a night that pays?', ['Hi', 'I will walk'], i => {
      if (i !== 0) return i > 0 && plot.say('Then keep walking.', 3)
      plot.say('You looking for a night that pays?', 4)
      plot.after(0.5, () => ask('You here for it?', ['Yes', 'No'], j => {
        if (j !== 0) return plot.say('Then keep walking.', 4)
        plot.say('You walk in smelling like the law. You sure you are with us?', 5)
        plot.after(0.7, () => ask('Your call.', ['Okay, I will be on my way then', 'I like the heat. Let us ride'], k => {
          if (k === 0) plot.say('Smart. The stairs are behind you.', 4)
          else if (k > 0) rideUp()
        }))
      }))
    })
  }
  boss.use('talk to the man on the glass', talkBoss, { reach: 1.8 })
  const crewAt = () => {
    const b = bossRide && liftRide ? [CAB.x, liftRide.from, CAB.z] : (bossRide ? BOSS_PH : BOSS_AT)
    return [[-2.55, 0, 3.15], [2.55, 0, 3.15], [-6.2, 3.6, -8.22], [6.2, 3.6, -8.22], [-3.35, 0, -11.08], [0, 0, -9.3], b]
  }
  resetCrew = () => {
    bossRide = false
    seatBoss('vip')
    doorShow()
    vipPaint()
    rearPaint()
  }

  model('files/shades.glb', [-1.15, 1.12, -7.15], { turn: 0 })
  model('files/white-suit.glb', [1.2, 1.15, -7.2], { turn: 0, scale: 0.35 })
  model('files/passion-bumper.glb', [0.05, 1.16, -7.15], { turn: 0 })
  pad(-1.15, 0, -7.15, 0.4, 1.2, 0.4).sells('shades', () => { plot.say('Yours. Wear them from your bag, anywhere in the world.', 5); sound('coins', [-1.15, 1, -7.15], 0.4) }, { reach: 1.3 })
  pad(1.2, 0, -7.2, 0.5, 1.4, 0.5).sells('white-suit', () => { plot.say('Yours. Wear it from your bag, anywhere in the world.', 5); sound('coins', [1.2, 1, -7.2], 0.4) }, { reach: 1.3 })
  pad(2.45, 0, -7.15, 0.4, 1.2, 0.4, { opacity: 0.9, color: GOLD, glow: 1 }).sells('house-crate', prize => {
    if (prize === 'house-chips') { plot.pay(40, 'house chips'); plot.say('Forty house chips from the crate.', 4) }
    else if (prize === 'neon-toast') { plot.say('A neon toast from the crate.', 4); sound('gong', [2.45, 1, -7.15], 0.55) }
    else { plot.say('A gold cheer from the crate.', 4); sound('level-up', [2.45, 1, -7.15]) }
  }, { reach: 1.3 })
  const gear = (id, does, x, y, z, color, line) => {
    post(x, y, z, color).use(does, () => { plot.say(line, 4); sound('coins', [x, y + 1, z], 0.4) }, { item: id, reach: 1.3 })
  }
  gear('neon-vape', 'buy a neon vape', -3.55, 0, -7.15, PINK, 'Yours. Hold it from your bag, anywhere.')
  gear('rocket-soda', 'buy rocket soda', 3.45, 0, -7.15, TEAL, 'Yours. Drink it from your bag for a burst of speed.')
  gear('roof-spring', 'buy a roof spring', -4.35, LEVEL.deck + 0.28, -1.58, GOLD, 'Yours. Wear it from your bag to bounce higher.')
  gear('valet-jet', 'buy a valet jetpack', 7.35, 0, 5.45, WHITE, 'Yours. Wear it from your bag to fly.')
  gear('passion-bumper', 'buy a passion bumper', 0.05, 0, -7.15, GOLD, 'Yours. Wear it from your bag: people bounce off you anywhere in the world.')
  plot.enter(() => {
    locks()
    plot.pay(100, 'house chips')
    if (DEV) {
      doorPaid = true
      vipPaid = true
      doorShow()
      vipPaint()
      rearPaint()
    }
    const n = (Number(plot.kept('gate.n')) || 0) + 1
    plot.keep('gate.n', n)
    plot.keep('gate.last', me.slice(0, 6).toUpperCase())
    visits++
    if (visits >= (Number(plot.kept('gate.best')) || 0)) {
      plot.keep('gate.best', visits)
      plot.keep('gate.star', me.slice(0, 6).toUpperCase())
    }
    plot.send({ k: 'here', who: me.slice(0, 6), n })
    plot.say(DEV ? 'Dev: on the list. Door and VIP are free.' : 'House chips are on the house. Three hundred at the door. Mock the shoes, pay, then walk.', 5)
  })

  // ---------------------------------------------------------------- Apartments: open to walk through. A night or a key is yours if you buy it.
  const homes = [
    { y: LEVEL.a, name: 'Flamingo', key: 'key-a', wall: '#ff6f91', ink: '#4a3a36' },
    { y: LEVEL.b, name: 'Lagoon', key: 'key-b', wall: '#19c9bb', ink: '#16324a' },
    { y: LEVEL.ph, name: 'Midnight Gold', key: 'key-ph', wall: '#e6bd5e', ink: '#111114' },
  ].map(h => ({
    ...h, stay: false,
    night: post(8.3, h.y, -9.05, PINK), keys: post(5.95, h.y, -9.05, GOLD),
    bed: box(-3.28, h.y, -6.18, -2.12, h.y + 3.45, -5.92, { solid: true, color: h.wall, glow: 0.5 }),
    bath: box(-1.54, h.y, -8.18, -1.16, h.y + 3.45, -7.02, { solid: true, color: h.ink, glow: 0.35 }),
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
  const beach = glassAt(10.25, 1.12, 7.3), sky = glassAt(-5.6, LEVEL.deck + 1.12, -9.75)
  bottle(10.4, 1.12, 6.2, '#7dff9a').sells('mint-cooler', () => serve(beach, '#7dff9a', 'One mint cooler, ice cold. Cheers!'), { reach: 1.5 })
  bottle(10.4, 1.12, 8.4, '#ff8a2a').sells('sunset-punch', () => serve(beach, '#ff8a2a', 'One sunset punch, the colour of the sky. Cheers!'), { reach: 1.5 })
  bottle(-6.4, LEVEL.deck + 1.12, -9.8, PINK).sells('pool-spritz', () => serve(sky, PINK, 'A poolside spritz. Mind the edge!'), { reach: 1.5 })

  // ---------------------------------------------------------------- The driveway car show: five unique 3D supercars, same angle, room to walk around
  const SHOW_Z = 7.95, SHOW_YAW = 22, SHOW_RAD = SHOW_YAW * Math.PI / 180
  const carXY = (lx, lz) => [lx * Math.cos(SHOW_RAD) + lz * Math.sin(SHOW_RAD), -lx * Math.sin(SHOW_RAD) + lz * Math.cos(SHOW_RAD)]
  const SHOW = [
    { name: 'Volt', file: 'files/car-volt.glb', idle: 'files/idle-volt.mp3', rev: 'files/rev-volt.mp3', x: -8.8 },
    { name: 'Quicksilver', file: 'files/car-silver.glb', idle: 'files/idle-silver.mp3', rev: 'files/rev-silver.mp3', x: -5.4 },
    { name: 'Night', file: 'files/car-night.glb', idle: 'files/idle-night.mp3', rev: 'files/rev-night.mp3', x: -2.0 },
    { name: 'Crimson', file: 'files/car-crimson.glb', idle: 'files/idle-crimson.mp3', rev: 'files/rev-crimson.mp3', x: 1.4 },
    { name: 'Azure', file: 'files/car-azure.glb', idle: 'files/idle-azure.mp3', rev: 'files/rev-azure.mp3', x: 4.8 },
  ].map(c => {
    const thing = model(c.file, [c.x, 0, SHOW_Z], { turn: SHOW_YAW })
    const block = plot.box({
      at: spot([c.x, 0, SHOW_Z]),
      size: span([2.1, 0.52, 4.5]),
      turn: [0, SHOW_YAW + quarter, 0],
      solid: true,
      opacity: 0,
    })
    const seat = pad(c.x, 0, SHOW_Z, 3.15, 1.55, 4.9)
    return { ...c, z: SHOW_Z, thing, block, seat }
  })
  let sitting = -1, engineOn = false, lastRev = -20, idleAt = 0, satAt = -20
  const hopOut = () => {
    if (sitting < 0) return
    const c = SHOW[sitting], i = sitting
    c.block.set({ at: spot([c.x, 0, c.z]), visible: true })
    c.thing.set({ glow: 0 })
    sitting = -1
    engineOn = false
    plot.send({ k: 'kill', i })
    const p = here()
    const [ox, oz] = carXY(p && p[0] > c.x ? 1.9 : -1.9, 0)
    plot.place(spot([c.x + ox, 0.12, c.z + oz]))
    plot.say(`Out of the ${c.name}.`, 2)
    bindCars()
  }
  const bindCars = () => {
    SHOW.forEach((c, i) => {
      if (sitting >= 0 && sitting !== i) {
        c.seat.use(`the ${c.name}`, () => {}, { reach: 0.05 })
        return
      }
      const does = sitting === i ? (engineOn ? `rev the ${c.name}` : `start the ${c.name}`) : `get in the ${c.name}`
      c.seat.use(does, () => {
        if (sitting !== i) {
          if (sitting >= 0) hopOut()
          sitting = i
          engineOn = false
          satAt = plot.time
          c.block.set({ at: spot([c.x, -6, c.z]), visible: false })
          const [sx, sz] = carXY(-0.36, 0.12)
          plot.place(spot([c.x + sx, 0.78, c.z + sz]))
          plot.say(`In the ${c.name}. E to start the engine. Walk away to hop out.`, 4)
          sound('tick', [c.x, 1, c.z], 0.4)
          bindCars()
          return
        }
        if (!engineOn) {
          engineOn = true
          idleAt = plot.time + 0.2
          sound(c.idle, [c.x, 1, c.z], 0.75)
          plot.send({ k: 'engine', i })
          c.thing.set({ glow: 1.4 })
          plot.say('Engine on. E to rev.', 3)
          bindCars()
          return
        }
        if (plot.time - lastRev < 0.55) return
        lastRev = plot.time
        sound(c.rev, [c.x, 1, c.z], 0.95)
        plot.send({ k: 'rev', i })
        c.thing.set({ glow: 3.4 })
        plot.after(0.45, () => { if (sitting === i && engineOn) c.thing.set({ glow: 1.4 }) })
        plot.say(`${c.name} revs.`, 1.4)
      }, { reach: sitting === i ? 2.8 : 1.9 })
    })
  }
  bindCars()
  const GUESTS = [
    { file: 'files/kat.glb', phase: 0 },
    { file: 'files/lena.glb', phase: 0.33 },
    { file: 'files/kat.glb', phase: 0.66 },
  ].map(g => {
    const thing = model(g.file, [-11.4, 0, 4.5])
    thing.loaded((_, anims) => { if (anims.includes('Walk')) thing.play('Walk') })
    return { ...g, thing, anim: 'Walk' }
  })
  // A clear loop around the bays, not through them: behind the tails, around the bar hedge, in front of the noses.
  const walkCorners = [[-11.45, 4.5], [7.35, 4.5], [7.35, 11.45], [-11.45, 11.45]]
  const walkLens = walkCorners.map((a, i) => {
    const b = walkCorners[(i + 1) % 4]
    return Math.hypot(b[0] - a[0], b[1] - a[1])
  })
  const walkTotal = walkLens.reduce((s, v) => s + v, 0)
  const walkGuests = () => {
    const t = plot.time
    for (const g of GUESTS) {
      let s = ((t * 0.55 + g.phase * walkTotal) % walkTotal + walkTotal) % walkTotal, i = 0
      while (i < 4 && s > walkLens[i]) { s -= walkLens[i]; i++ }
      const a = walkCorners[i], b = walkCorners[(i + 1) % 4], u = s / (walkLens[i] || 1)
      const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI
      g.thing.set({ at: spot([x, 0, z]), turn: [0, yaw + quarter, 0] })
    }
    if (sitting < 0) return
    const c = SHOW[sitting], p = here()
    if (t - satAt > 0.7 && (!p || Math.hypot(p[0] - c.x, p[2] - c.z) > 3.4)) return hopOut()
    if (engineOn && t > idleAt) {
      idleAt = t + 0.95
      sound(c.idle, [c.x, 1, c.z], 0.32)
    }
  }

  // ---------------------------------------------------------------- The roof: the pool and the spring board
  let wet = false, dived = -100, swimCombo = 1, swimUntil = 0, lastShore = 0, crossed = false
  const inPool = p => !!p && p[0] > -7.5 && p[0] < 2.5 && p[2] > -3 && p[2] < 1.9 && p[1] > LEVEL.deck - 1.5 && p[1] < LEVEL.deck - 0.1
  const spring = () => { dived = plot.time; plot.push(spot([0, 9, 3.2])); sound('spring', [-2.6, LEVEL.deck + 0.5, -1.7]); plot.say('Spring!', 1) }
  post(-2.6, LEVEL.deck + 0.28, -1.58, PINK, 0.55).use('spring off the board, into the pool', spring, { reach: 1.8 })
  words('SPRING  E at the pink post', [-2.6, LEVEL.deck + 0.55, -4.9], { size: 0.13, color: PINK })
  words('ROOF BAR', [-6.4, LEVEL.deck + 2.7, -8.5], { size: 0.22, color: TEAL })
  words('VOLLEY: E to hit. Coins for a point, more for a run.', [-2.5, LEVEL.deck + 2.15, 1.7], { size: 0.12, color: GOLD })
  box(-0.85, LEVEL.deck + 0.33, -5.15, -0.35, LEVEL.deck + 0.365, -4.05, { color: WHITE, glow: 0.25 })
  box(4.7, LEVEL.deck + 0.33, 0.05, 5.7, LEVEL.deck + 0.365, 0.45, { color: PINK, glow: 0.25 })
  post(-6.75, LEVEL.ph, 2.95, TEAL, 1.15).use('look out over the driveway', () => {
    plot.place(spot([-6.75, LEVEL.ph + 0.12, 3.18]))
    plot.say('The car show and the beach bar, twelve floors down.', 5)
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
  // Same drop as the game's rocket (features/rocket): sink 6, coast 4, open after 0.8 s. plot.push sets velocity, at most 25.
  const ROCKET = { sink: 6, coast: 4, open: 0.8, sinkEase: 4, xzEase: 2.6, gravity: 26 }
  const chute = plot.cone({ size: [4.4, 2.2, 4.4], color: '#fff4e4', glow: 1.4, visible: false, turn: [180, quarter, 0] })
  let inCannon = false, flight = { on: false, t: 0, peak: 0, fallAt: 0, opened: false, sink: 0, vx: 0, vz: 0, prev: null }
  const fireCannon = () => {
    inCannon = false
    const p = here()
    flight = { on: true, t: plot.time, peak: p ? p[1] : LEVEL.deck, fallAt: 0, opened: false, sink: 0, vx: 0, vz: 8, prev: p ? [p[0], p[1], p[2]] : null }
    plot.push(spot([0, 18, 8]))
    sound('blast', [CANNON.x, CANNON.y + 1, CANNON.z], 0.9)
    sound('thrust', [CANNON.x, CANNON.y + 1, CANNON.z], 0.7)
    plot.say('Fired. Chute opens on the way down, same drop as the rocket.', 4)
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
  const screen = box(-3.5, LEVEL.club + 0.96, -11.36, 0.7, LEVEL.club + 3.24, -11.34, { color: '#08060c', glow: 0.4, solid: false })
  const showing = label([-1.4, LEVEL.club + 1.08, -11.28], { size: 0.13 })
  model('files/slots-sign.glb', [-1.4, LEVEL.club + 3.24, -11.32])
  model('files/paytable.glb', [2.18, LEVEL.club + 0.96, -11.32])
  model('files/reel-frame.glb', [-1.4, LEVEL.club + 0.96, -11.12])
  model('files/mural.glb', [-5.5, LEVEL.club + 0.7, -11.32])
  const channel = () => ((Number(plot.kept('tv')) || 0) % CHANNELS.length + CHANNELS.length) % CHANNELS.length
  let zapped = 0
  pad(-4.75, LEVEL.club, -9.75, 0.9, 0.45, 1.6).use('change the channel', () => {
    if (APP.on === 'slots' || plot.time < zapped) return
    zapped = plot.time + 1
    plot.keep('tv', (channel() + 1) % CHANNELS.length)
    sound('lever', [-4.75, LEVEL.club + 1, -9.7], 0.4)
  }, { reach: 1.4 })
  const TRACKS = ['Midnight Causeway', 'Pink Flamingo Drive', 'Low Tide, High Bass', 'Palm Shadow', 'Chrome Sunrise']
  const playing = label([0, LEVEL.club + 4.24, 1.7], { size: 0.17, turn: 180 })
  const track = () => ((Number(plot.kept('dj')) || 0) % TRACKS.length + TRACKS.length) % TRACKS.length
  // Five bars of light behind the booth and four beams over the floor, all run from the shared clock so everyone sees one show.
  const bars = Array.from({ length: 5 }, (_, i) => box(-1.6 + i * 0.8, LEVEL.club + 0.35, 1.72, -1.2 + i * 0.8, LEVEL.club + 4.15, 1.76, { color: WHITE, glow: 1, solid: false }))
  const BEAM = 4.2
  const beams = Array.from({ length: 4 }, () => plot.cone({ size: [1.1, BEAM, 1.1], color: WHITE, glow: 1.5, opacity: 0.16 }))
  let dropped = -100, dropWait = 0
  let musicOn = true
  const drop = () => {
    dropped = plot.time
    if (!musicOn) return
    sound('blast', [0, LEVEL.club + 1.5, 0.5], 0.85)
    for (let i = 1; i <= 10; i++) plot.after(i * 0.35, () => { if (musicOn) sound(i % 2 ? 'hit' : 'step', [0, LEVEL.club + 1.5, 0.5], 0.55) })
  }
  pad(0, LEVEL.club + 0.3, 1.3, 2.4, 1, 0.7).use('drop the next track', () => {
    if (plot.time < dropWait) return plot.say('Let this one play a moment.', 2)
    dropWait = plot.time + 6
    plot.keep('dj', (track() + 1) % TRACKS.length)
    plot.send({ k: 'drop' })
    drop()
  }, { reach: 1 })
  const lightShow = () => {
    const t = plot.time, beat = 1 - ((t * 2) % 1), hot = musicOn && t - dropped < 8
    bars.forEach((b, i) => b.set({ glow: 0.08 + 2.2 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 3 + (hot ? beat * 2.4 : 0), color: hot && i % 2 ? GOLD : WHITE }))
    beams.forEach((b, i) => {
      const lean = 0.55 * Math.sin(t * (hot ? 3.2 : 0.75) + i * 1.05), x = -3.3 + i * 2.2
      b.set({ at: spot([x + BEAM * Math.sin(lean), LEVEL.club + 4.5 - BEAM * Math.cos(lean), -3.2]), turn: [0, quarter, lean * 180 / Math.PI], color: i % 2 ? GOLD : WHITE, glow: (0.45 + beat * (hot ? 4.2 : 1.1)) * (musicOn ? 1 : 0.2), opacity: (hot ? 0.38 : 0.12) * (musicOn ? 1 : 0.2) })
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
  const tillShown = label([8.15, LEVEL.club + 0.42, -3.35], { size: 0.1, color: GOLD, turn: -90 })
  const coinsFx = Array.from({ length: 1 }, () => plot.ball({ size: [0.09, 0.09, 0.09], color: GOLD, glow: 2.4, visible: false }))
  let burstAt = null, burstFrom = 0
  const burst = at => { burstAt = at; burstFrom = plot.time; sound('coins', at, 0.55) }
  // Coins from the till for dance, swim, volleyball and slots. If the till is short, pay() parks them at the cashier. Keep paying.
  const award = (coins, why, at) => { pay(coins, why); burst(at) }

  // ---------------------------------------------------------------- Dance floor: free. Coins for hitting the beat, a multiplier for a run.
  const onDance = p => !!p && p[1] > LEVEL.club - 0.2 && p[1] < LEVEL.club + 2 && p[0] > -4.2 && p[0] < 4.2 && p[2] > -2.4 && p[2] < 1.15
  let danceCombo = 1, danceWait = 0
  words('DANCE FLOOR: E on the beat. Coins.', [0, LEVEL.club + 0.12, -2.55], { size: 0.13, color: PINK })
  const musicPost = post(-3.55, LEVEL.club, -2.35, TEAL, 0.7)
  const bindMusic = () => musicPost.use(musicOn ? 'club music off' : 'club music on', () => {
    musicOn = !musicOn
    bindMusic()
    plot.say(musicOn ? 'Club music on.' : 'Club music off. The floor is quiet.', 3)
    if (musicOn) sound('blast', [0, LEVEL.club + 1.4, -0.6], 0.45)
  }, { reach: 1.4 })
  bindMusic()
  pad(0, LEVEL.club, -0.6, 8, 0.2, 3.4).use('dance to the beat', () => {
    const p = here()
    if (!onDance(p) || plot.time < danceWait) return
    danceWait = plot.time + 0.5
    const beat = (plot.time * 2) % 1
    const hit = beat < 0.22 || beat > 0.82
    if (!hit) { danceCombo = 1; plot.say('Off the beat. Combo lost.', 2); if (musicOn) sound('tick', p, 0.3); return }
    danceCombo = Math.min(8, danceCombo + 1)
    const n = Math.min(16, 2 * danceCombo)
    award(n, `dancing, x${danceCombo}`, p)
    plot.say(danceCombo > 4 ? `On fire: x${danceCombo}. ${n} coins.` : `On beat. x${danceCombo}, ${n} coins.`, 2)
    if (musicOn) sound(danceCombo > 4 ? 'level-up' : 'hit', [0, LEVEL.club + 1.2, 0], 0.45)
  }, { reach: 1.2 })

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
    const n = Math.min(16, 3 * swimCombo)
    award(n, why, at)
    plot.say(`${why}. Combo x${swimCombo}: ${n} coins.`, 3)
  }

  // Sit once on the floor, facing the real board or table — same pattern as the Wet Bandit sofa. No fake phone wall.
  const APP = { on: '', seat: [0, 0, 0], wall: [0, 0, 0] }
  const appWall = plot.box({ size: span([6.8, 3.38, 0.12]), color: '#07060c', glow: 0.2, solid: false, visible: false })
  const appFelt = plot.box({ size: span([2.2, 3.15, 0.05]), color: '#0b5a30', glow: 0.45, solid: false, visible: false })
  const appPad = pad(0, LEVEL.club, 0, 2.8, 2.2, 2)
  appPad.set({ visible: false })
  const setView = how => { if (typeof plot.view === 'function') plot.view(how) }
  const hudGame = kind => kind === 'darts' || kind === 'slots'
  const openApp = (kind, seat) => {
    APP.on = kind
    APP.seat = seat
    APP.wall = seat
    appWall.set({ visible: false })
    appFelt.set({ visible: false })
    appPad.set({ at: spot([seat[0], LEVEL.club, seat[2]]), visible: true })
    plot.place(spot(seat))
    setView(hudGame(kind) ? 'first' : 'third')
  }
  const closeApp = () => {
    const was = APP.on
    APP.on = ''
    appWall.set({ visible: false })
    appFelt.set({ visible: false })
    appPad.set({ visible: false })
    setView('third')
    if (was === 'darts' && dartboard) dartboard.set({ at: spot([8.685, BOARD.y, BOARD.z]), scale: 1, glow: 0 })
  }

  // The Wet Bandit on the club screen. Three rows, payline on the middle. plot.pay caps a prize at 100.
  const SLOT_SPIN = 1.05, SLOT_STEP = 0.16, SLOT_COOL = 0.12, SLOT_HOLD = 1.45, SLOT_PAIR = 5
  const slotWait = hold => SLOT_SPIN + SLOT_STEP * 2 + SLOT_COOL + (hold ? SLOT_HOLD : 0)
  const SLOT_SEAT = [-1.4, LEVEL.club + 0.12, -5.9]
  const SLOT_SYMS = [
    { file: 'files/reel-cherry.glb', three: 15, name: 'CHERRIES' },
    { file: 'files/reel-lemon.glb', three: 10, name: 'LEMONS' },
    { file: 'files/reel-gem.glb', three: 50, name: 'GEMS' },
    { file: 'files/reel-bell.glb', three: 25, name: 'BELLS' },
    { file: 'files/reel-seven.glb', three: 100, name: '7S' },
  ]
  const slot = { i: -1, from: -9, until: 0, idx: [0, 3, 4], stopped: [true, true, true], pay: 0, line: '', hold: false, tease: false }
  const slotReelX = k => -1.4 + (k - 1) * 1.16
  const SLOT_Y = LEVEL.club + 2.1, SLOT_Z = -11.08, SLOT_FIT = 0.7, SLOT_SLIDE = 0.68
  const slotTiles = [0, 1, 2].map(k => SLOT_SYMS.map(s => model(s.file, [slotReelX(k), SLOT_Y, SLOT_Z], { fit: SLOT_FIT, glow: 2 })))
  const slotShown = label([-1.4, LEVEL.club + 1.18, -10.92], { size: 0.13, color: '#ff3040', glow: 3.2 })
  const sofaPad = pad(-1.4, LEVEL.club, -6.6, 3.8, 1.6, 2.6)
  const sitSlots = () => {
    tellPlay('SLOTS')
    openApp('slots', SLOT_SEAT)
    appWall.set({ visible: false })
    appFelt.set({ visible: false })
    slotShown('E to spin')
    bindSlot()
  }
  const pickSlot = () => {
    const u = Math.random() * 100
    if (u < 0.5) return { idx: [4, 4, 4], pay: SLOT_SYMS[4].three, line: 'THREE 7S' }
    if (u < 2.2) {
      const s = Math.floor(Math.random() * 4)
      return { idx: [s, s, s], pay: SLOT_SYMS[s].three, line: `THREE ${SLOT_SYMS[s].name}` }
    }
    if (u < 40) {
      const a = Math.floor(Math.random() * 5), b = (a + 1 + Math.floor(Math.random() * 4)) % 5, k = Math.random() < 0.65 ? 2 : Math.floor(Math.random() * 2)
      const idx = [a, a, a]; idx[k] = b
      return { idx, pay: SLOT_PAIR, line: 'ANY PAIR' }
    }
    let idx
    do { idx = [0, 1, 2].map(() => Math.floor(Math.random() * 5)) } while (idx[0] === idx[1] || idx[1] === idx[2] || idx[0] === idx[2])
    return { idx, pay: 0, line: 'Nothing. Again.' }
  }
  const spinSlot = () => {
    if (plot.time - slot.from < slotWait(slot.hold)) return
    const row = pickSlot()
    const hold = row.idx[0] === row.idx[1]
    const wait = slotWait(hold)
    Object.assign(slot, { i: 0, from: plot.time, until: plot.time + wait, idx: row.idx, stopped: [false, false, false], pay: row.pay, line: row.line, hold, tease: false })
    if (APP.on !== 'slots') sitSlots()
    slotShown('')
    sound('lever', [-1.4, LEVEL.club + 1.5, -10.4], 0.55)
    sound('reel', [-1.4, LEVEL.club + 1.2, -11], 0.4)
    plot.after(wait, () => {
      const at = [-1.4, LEVEL.club + 1.1, -9.4]
      if (row.pay) {
        award(row.pay, row.line, at)
        slotShown(`${row.line}  +${row.pay}`)
      } else slotShown('Nothing. E to spin.')
      bindSlot()
    })
    bindSlot()
  }
  const bindSlot = () => {
    const ready = plot.time - slot.from >= slotWait(slot.hold)
    const onSofa = () => { if (ready) spinSlot() }
    if (APP.on === 'slots') {
      sofaPad.use(ready ? 'spin' : 'the reels are still running', onSofa, { reach: 2.8 })
      appPad.use(ready ? 'spin' : 'the reels are still running', onSofa, { reach: 2.8 })
    } else sofaPad.use('play The Wet Bandit', sitSlots, { reach: 2.1 })
  }
  bindSlot()
  slotShown('')

  // ---------------------------------------------------------------- Darts
  // The board is 1.2 m across. Positions on it are in millimetres of that, from its middle: x to the right, y up.
  const BOARD = { x: 8.62, y: LEVEL.club + 1.75, z: 1.0, order: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] }
  const dartboard = plot.model('files/dartboard.glb', { at: spot([8.685, BOARD.y, BOARD.z]), turn: [0, -90 + quarter, 0] })
  /** What a dart at x, y scores: the rings of a real board, scaled up. Inner bull is a double for a checkout. */
  const hit = (x, y) => {
    const r = Math.hypot(x, y) * 0.375
    if (r > 170) return { pts: 0, name: 'Off the board', n: 0, dbl: false }
    if (r <= 6.35) return { pts: 50, name: 'Bullseye', n: 25, dbl: true }
    if (r <= 15.9) return { pts: 25, name: 'Outer bull', n: 25, dbl: false }
    const n = BOARD.order[Math.floor((Math.atan2(x, y) / TAU + 1) % 1 * 20 + 0.5) % 20]
    if (r >= 162) return { pts: n * 2, name: `Double ${n}`, n, dbl: true }
    if (r >= 99 && r <= 107) return { pts: n * 3, name: `Treble ${n}`, n, dbl: false }
    return { pts: n, name: `${n}`, n, dbl: false }
  }
  const onBoard = (x, y, out) => spot([BOARD.x - out, BOARD.y + y / 1000, BOARD.z + x / 1000])
  const DART_SEAT = [BOARD.x - 2.48, LEVEL.club + 0.23, BOARD.z]
  // East club wall (inner face x=8.7). Kit has no plot.menu, so pegs on this wall are the game pick.
  const WALL_X = 8.52
  const dartEye = () => {
    openApp('darts', DART_SEAT)
    dartboard.set({ at: spot([8.685, BOARD.y, BOARD.z]), scale: 1, glow: 1.05 })
    appFelt.set({
      visible: true,
      at: spot([8.78, LEVEL.club + 0.55, BOARD.z]),
      scale: [40, 1.05, 0.03],
      color: '#050308',
      glow: 0.28,
    })
    appWall.set({ visible: false })
  }
  const cross = plot.ball({ size: [0.07, 0.07, 0.07], color: WHITE, glow: 6, visible: false })
  let dartFly = null
  const dartThings = Array.from({ length: 3 }, () => plot.cylinder({ size: [0.02, 0.28, 0.02], turn: [0, quarter, 90], color: WHITE, glow: 0.9, visible: false }))
  const throwPad = pad(BOARD.x - 1.15, LEVEL.club, BOARD.z, 1.6, 2.2, 1.5)
  const dartStand = post(WALL_X, LEVEL.club, -0.2, WHITE)
  const GAMES = [
    { id: '501', name: '501', mark: '501' },
    { id: '301', name: '301', mark: '301' },
    { id: 'bull', name: 'first to bullseye', mark: 'BULL' },
    { id: 'world', name: 'around the world', mark: 'WORLD' },
  ]
  const MODE_Z = [-0.48, -0.76, -1.04, -1.32]
  const modePosts = [
    post(WALL_X, LEVEL.club, MODE_Z[0], GOLD),
    post(WALL_X, LEVEL.club, MODE_Z[1], PINK),
    post(WALL_X, LEVEL.club, MODE_Z[2], TEAL),
    post(WALL_X, LEVEL.club, MODE_Z[3], WHITE),
  ]
  const modeInk = GAMES.map((g, i) => words(g.mark, [WALL_X - 0.12, LEVEL.club + 1.08, MODE_Z[i]], { size: 0.1, color: '#111111', turn: -90 }))
  const dartHud = (a, b, c, d) => {
    if (typeof plot.stat !== 'function') return
    plot.stat('Darts', a || null)
    plot.stat('Hit', b || null)
    plot.stat('Visit', c || null)
    plot.stat('Best', d || null)
  }
  const dg = { mode: 'off', game: '501', log: [], left: 0, visit: 0, visitStart: 0, target: 1, n: 0, done: false, due: 0, queued: 0, until: 0, aim: 'spin', ang: 0, rad: 210, dirR: 1, last: null, visitHits: [], bust: false }
  const myThrow = () => !dg.done && dg.visit < 3 && dg.mode === 'solo'
  const dartWobble = () => {
    if (dg.aim !== 'depth') return [0, 0]
    const s = plot.time, amp = 7
    return [Math.sin(s * 2.1) * amp + Math.sin(s * 4.7) * amp * 0.4, Math.cos(s * 1.7) * amp + Math.sin(s * 3.9) * amp * 0.35]
  }
  const dartPoint = () => {
    const [wx, wy] = dartWobble()
    return [dg.rad * Math.sin(dg.ang) + wx, dg.rad * Math.cos(dg.ang) + wy]
  }
  const dartHot = h => h.dbl || h.pts === 50 || h.pts === 25 || (h.name && h.name.startsWith('Treble'))
  let dartAimName = ''
  const dartAim = dt => {
    if (!myThrow() || dartFly) return
    const h = hit(...dartPoint())
    const slow = dartHot(h)
    if (dg.aim !== 'depth') dg.ang += dt * (slow ? 0.12 : 0.26)
    else {
      dg.rad += dt * (slow ? 28 : 48) * dg.dirR
      if (dg.rad > 455) { dg.rad = 455; dg.dirR = -1 }
      if (dg.rad < 18) { dg.rad = 18; dg.dirR = 1 }
    }
    const name = h.name
    if (name !== dartAimName) { dartAimName = name; dartShow() }
  }
  const tapDarts = () => {
    if (!myThrow() || dartFly) return
    if (dg.aim !== 'depth') {
      dg.aim = 'depth'
      sound('tick', [BOARD.x, BOARD.y, BOARD.z], 0.35)
      dartShow()
      return
    }
    const [x, y] = dartPoint().map(Math.round)
    dg.aim = 'spin'
    landed(x, y)
  }
  const best = key => Number(plot.kept(key)) || 0
  const nextWorld = () => (dg.target > 20 ? 'bull' : String(dg.target))
  const leaveDarts = () => {
    if (dg.mode === 'off') return
    dg.mode = 'off'
    dg.log = []
    dg.done = false
    dg.queued = 0
    dg.last = null
    dg.visitHits = []
    dg.bust = false
    clearDarts()
    closeApp()
    dartShow()
    dartsFree()
  }
  const dartShow = () => {
    const mine = myThrow()
    if (mine) {
      throwPad.set({ visible: true, at: spot([DART_SEAT[0], LEVEL.club, DART_SEAT[2]]) })
      throwPad.use(dg.aim === 'depth' ? 'throw' : 'lock aim', tapDarts, { reach: 1.4 })
      if (APP.on === 'darts') {
        appPad.set({ at: spot([DART_SEAT[0], LEVEL.club, DART_SEAT[2]]), visible: true })
        appPad.use(dg.aim === 'depth' ? 'throw' : 'lock aim', tapDarts, { reach: 2.8 })
      }
    } else {
      throwPad.set({ visible: false, at: spot([0, -20, 0]) })
      if (APP.on === 'darts' && dg.mode === 'pick') appPad.set({ visible: false, at: spot([0, -20, 0]) })
    }
    cross.set({ visible: mine })
    const wallMenu = OPEN.darts && (dg.mode === 'off' || dg.mode === 'pick')
    dartStand.set({ visible: wallMenu })
    if (dg.mode === 'solo' || dg.mode === 'shown') dartStand.use('leave darts', () => { leaveDarts(); plot.say('Left the board.', 2) }, { reach: 0.8 })
    else if (OPEN.darts && !dartsTaken()) dartStand.use('play darts', soloDarts, { reach: 1.6 })
    modePosts.forEach((p, i) => {
      p.set({ visible: wallMenu, at: spot([WALL_X, LEVEL.club, MODE_Z[i]]) })
      modeInk[i].set({ visible: wallMenu, at: spot([WALL_X - 0.12, LEVEL.club + 1.08, MODE_Z[i]]) })
      if (!wallMenu) return
      p.use(`play ${GAMES[i].name}`, () => beginSolo(GAMES[i]), { reach: 1.5 })
    })
    dartBoard(mine)
  }
  const shortHit = h => {
    if (!h) return '—'
    if (h.pts === 50) return 'BULL'
    if (h.pts === 25) return '25'
    if (h.dbl) return `D${h.n}`
    if (h.name && h.name.startsWith('Treble')) return `T${h.n}`
    if (h.pts) return String(h.n)
    return '0'
  }
  const recordKey = game => (game === '301' ? 'darts.301' : game === 'bull' ? 'darts.bull' : game === 'world' ? 'darts.world' : 'darts.501')
  const recBit = (game, tag) => {
    const n = best(recordKey(game))
    return n ? `${tag} ${n}` : `${tag} —`
  }
  const recordLine = game => {
    const n = best(recordKey(game))
    if (!n) return game === 'bull' ? 'BULL BEST  —' : game === 'world' ? 'WORLD BEST  —' : `${game} BEST  —`
    return game === 'bull' || game === 'world' ? `${game === 'bull' ? 'BULL' : 'WORLD'} BEST  ${n}` : `${game} BEST  ${n} DARTS`
  }
  const hitLine = (word, h) => h ? `${word}  ${shortHit(h)}  ${h.pts}` : word
  const dartBoard = mine => {
    const aim = mine ? hit(...dartPoint()) : null
    const last = dg.last
    const slots = [0, 1, 2].map(i => shortHit(dg.visitHits[i]))
    const visit = `VISIT  ${slots.join('   ')}`
    if (!OPEN.darts) {
      dartHud('DARTS', 'OPENING SOON', '', '')
      return
    }
    if (dg.mode === 'pick' || dg.mode === 'off') {
      dartHud('DARTS', 'E PLAY DARTS', `${recBit('501', '501')}  ${recBit('301', '301')}`, `${recBit('bull', 'BULL')}  ${recBit('world', 'WORLD')}`)
      return
    }
    if (dg.mode === 'solo' || dg.mode === 'shown') {
      const over = dg.mode === 'shown'
      const head = dg.game === 'bull'
        ? (over ? `BULL  ${dg.n} DARTS` : 'BULL  INNER')
        : dg.game === 'world'
          ? (over ? `WORLD  ${dg.n} DARTS` : `WORLD  ON  ${nextWorld().toUpperCase()}`)
          : (over && dg.left === 0 ? `GAME SHOT  ${dg.n}` : `${dg.game} LEFT  ${dg.left}`)
      const hitBit = dg.bust && last ? hitLine('BUST', last)
        : last ? hitLine('HIT', last)
        : aim ? hitLine(dg.aim === 'depth' ? 'THROW' : 'AIM', aim)
        : 'E LOCK, E THROW'
      dartHud(head, hitBit, over ? `THROWN  ${dg.n}` : visit, recordLine(dg.game))
      return
    }
    dartHud('DARTS', 'E PLAY DARTS', '', '')
  }
  const clearDarts = () => { dartFly = null; dartThings.forEach(t => t.set({ visible: false })) }
  const beginVisit = () => {
    dg.visit = 0
    dg.visitStart = dg.left
    dg.aim = 'spin'
    dg.rad = 270
    dg.ang = 0
    dg.dirR = 1
    dg.visitHits = []
    clearDarts()
    dg.due = plot.time + 45
  }
  const dartWin = (who, msg) => {
    dg.done = true
    const key = dg.game === '301' ? 'darts.301' : dg.game === 'bull' ? 'darts.bull' : dg.game === 'world' ? 'darts.world' : 'darts.501'
    const record = best(key)
    if (!record || dg.n < record) {
      plot.keep(key, dg.n)
      if (dg.game === '501') plot.keep('darts.best', dg.n)
      plot.say(`${msg} ${dg.n} darts: a new house record!`, 6)
      sound('level-up', [BOARD.x, BOARD.y, BOARD.z])
    } else plot.say(`${msg} ${dg.n} darts. The house record is ${record}.`, 6)
    dg.mode = 'shown'; dg.until = plot.time + 6
    dartShow()
  }
  const endVisit = () => {
    if (dg.done) return
    beginVisit()
    dartShow()
  }
  const landed = (x, y) => {
    if (dg.done || dg.visit >= 3) return
    const who = me, h = hit(x, y)
    dg.log.push([x, y])
    dg.last = h
    dg.bust = false
    dg.visitHits.push(h)
    dg.n++
    dg.visit++
    dg.due = plot.time + 45
    dartFly = { i: (dg.visit - 1) % 3, x, y, t0: plot.time, color: WHITE }
    dartThings[dartFly.i].set({ visible: true, color: dartFly.color, at: spot([DART_SEAT[0] + 0.3, LEVEL.club + 1.38, DART_SEAT[2]]) })
    sound('tick', [DART_SEAT[0], LEVEL.club + 1.4, DART_SEAT[2]], 0.45)
    const countdown = dg.game === '501' || dg.game === '301'
    if (countdown) {
      const now = dg.left - h.pts
      if (now < 0 || now === 1 || (now === 0 && !h.dbl)) {
        dg.left = dg.visitStart
        dg.bust = true
        plot.say(`Bust! ${h.name}. Back to ${dg.visitStart}.`, 3)
        return endVisit()
      }
      dg.left = now
      plot.say(now === 0 ? `${h.name}: game shot!` : `${h.name}: ${h.pts}. ${now} left.`, 2)
      if (now === 0) return dartWin(who, `Game shot in ${dg.game}.`)
    } else if (dg.game === 'bull') {
      plot.say(h.pts === 50 ? 'Bullseye!' : `${h.name}. Inner bull to win.`, 2)
      if (h.pts === 50) return dartWin(who, 'Inner bullseye.')
    } else {
      const want = dg.target, got = want <= 20 ? h.n === want : h.n === 25
      if (got) {
        dg.target++
        plot.say(dg.target > 21 ? `Hit ${want === 21 ? 'bull' : want}. Around the world!` : `Hit ${want}. Next: ${nextWorld()}.`, 2)
        if (dg.target > 21) return dartWin(who, 'Around the world.')
      } else plot.say(`${h.name}. Still on ${nextWorld()}.`, 2)
    }
    if (dg.visit >= 3) endVisit()
    else dartShow()
  }
  /** Whether the board is in use, as this screen sees it: a solo game here, a match on, or this player about to start one. */
  const dartsTaken = () => dg.mode !== 'off'
  const beginSolo = game => {
    if (dg.mode === 'solo') return
    Object.assign(dg, { mode: 'solo', game: game.id, log: [], n: 0, done: false, target: 1, left: game.id === '301' ? 301 : game.id === '501' ? 501 : 0, last: null, visitHits: [], bust: false })
    tellPlay('DARTS')
    beginVisit()
    dartEye()
    const line = game.id === '501' || game.id === '301'
      ? `${game.name}: three darts a turn. Finish on a double. Bust if you go past or leave 1.`
      : game.id === 'bull'
        ? 'First to the inner bullseye. Three darts a turn. Outer bull does not win.'
        : 'Around the world: 1 through 20, then bull. Three darts a turn. Single, double or treble all count.'
    plot.say(`E locks aim, E throws. Hold for the ring, then let it go. ${line}`, 7)
    dartShow()
  }
  const soloDarts = () => {
    if (dartsTaken()) { dg.queued++; return plot.say('Your game of darts starts as soon as the board is free.', 4) }
    const opts = GAMES.map(g => g.name)
    if (typeof plot.choose === 'function') {
      plot.choose('Play darts', opts, i => { if (i >= 0) beginSolo(GAMES[i]) })
      return
    }
    dg.mode = 'pick'
    dg.until = plot.time + 50
    dartShow()
    plot.say('Pick a colour on the wall: 501, 301, bullseye or around the world.', 6)
  }
  const dartsFree = () => { if (!dartsTaken() && dg.queued > 0) { dg.queued--; soloDarts() } }
  throwPad.use('throw a dart', tapDarts, { reach: 1.15 })
  dartStand.use('play darts', soloDarts, { reach: 1.6 })
  dartStand.sells('darts-game', soloDarts, { reach: 1.6 })

  // ---------------------------------------------------------------- Pool
  // The table's own terms: x across, z along, metres from its middle. Ball 0 is the cue ball. 1–7 solids, 8 black, 9–15 stripes.
  const T = { x: 5.4, z: -2.55, y: LEVEL.club + 0.82, hw: 0.65, hl: 1.3, r: 0.05 }
  plot.model('files/pool-table.glb', { at: spot([T.x, LEVEL.club, T.z]), turn: [0, quarter, 0] })
  const gap = T.r * 2 * 1.04
  const TRI = []
  for (let row = 0; row < 5; row++) {
    const n = row + 1, z = 0.5 + row * gap * 0.866, x0 = -(n - 1) * gap / 2
    for (let i = 0; i < n; i++) TRI.push([x0 + i * gap, z])
  }
  const ORDER = [1, 9, 12, 7, 8, 15, 14, 3, 10, 6, 11, 2, 13, 4, 5]
  const RACK = [[0, -0.78], ...Array.from({ length: 15 }, (_, i) => {
    const slot = ORDER.indexOf(i + 1)
    return TRI[slot]
  })]
  const COLOURS = [WHITE, '#ffd54a', '#2d6bff', '#e53935', '#7b3cff', '#ff8c2a', '#2ecc55', '#8b1a2a', '#15151a', '#ffe082', '#7aa8ff', '#ff8a80', '#b388ff', '#ffb74d', '#81c784', '#c48b8b']
  const POCKETS = [[-T.hw, -T.hl], [T.hw, -T.hl], [-T.hw, 0], [T.hw, 0], [-T.hw, T.hl], [T.hw, T.hl]]
  const ballThings = COLOURS.map(color => plot.ball({ size: [T.r * 2, T.r * 2, T.r * 2], color, glow: color === WHITE ? 0.35 : 0.12 }))
  const cue = plot.box({ size: [0.028, 0.028, 1.35], color: '#5c3a22', glow: 0.45, visible: false })
  const ghost = plot.ball({ size: [0.12, 0.12, 0.12], color: WHITE, glow: 3.6, opacity: 0.55, visible: false })
  const aimLine = plot.box({ size: [0.018, 0.018, 1], color: WHITE, glow: 4.2, opacity: 0.95, visible: false })
  const powerRail = plot.box({ size: [0.09, 1.35, 0.09], color: '#141018', glow: 0.8, visible: false })
  const powerFill = plot.box({ size: [0.12, 0.1, 0.12], color: WHITE, glow: 3.6, visible: false })
  // North of the table, the side you pay from. Place once on the floor — not every frame.
  const POOL_SEAT = [T.x, LEVEL.club + 0.12, T.z + T.hl + 0.85]
  const poolEye = () => openApp('pool', POOL_SEAT)
  const poolLabel = label([T.x, LEVEL.club + 3.22, T.z + T.hl + 0.58], { size: 0.13 })
  const poolRecord = label([T.x, LEVEL.club + 3.4, T.z + T.hl + 0.58], { size: 0.1, color: GOLD })
  const shootPad = pad(T.x, LEVEL.club, T.z, 3.8, 2.2, 5.0)
  const poolStand = post(WALL_X, LEVEL.club, -2.05, WHITE)
  const pg = { mode: 'off', balls: [], group: 0, pots: [0, 0], shots: 0, down: 0, step: 'aim', angle: 0, from: 0, due: 0, rolling: false, shooter: '', queued: 0, until: 0, was: [], firstHit: 0 }
  const groupOf = i => (i >= 1 && i <= 7 ? 1 : i >= 9 ? 2 : 0)
  const gName = g => (g === 1 ? 'SOLIDS' : g === 2 ? 'STRIPES' : 'OPEN TABLE')
  const onTheEight = who => {
    const g = shooterGroup(who)
    return !!(g && [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].every(i => groupOf(i) !== g || pg.balls[i].in))
  }
  const legalBall = (who, i) => {
    if (!i) return false
    const g = shooterGroup(who)
    if (!g) return true
    if (onTheEight(who)) return i === 8
    return groupOf(i) === g
  }
  const drawBalls = () => {
    let stack = 0
    pg.balls.forEach((b, i) => {
      ballThings[i].set({ scale: 1 })
      if (!i) return ballThings[0].set({ at: spot([T.x + b.x, T.y, T.z + b.z]), visible: !b.in })
      if (b.in) {
        ballThings[i].set({ visible: true, at: spot([T.x - T.hw + 0.1 + stack * 0.11, T.y + 0.02, T.z + T.hl + 0.14]) })
        stack++
      } else ballThings[i].set({ at: spot([T.x + b.x, T.y, T.z + b.z]), visible: true })
    })
  }
  const rack = () => {
    pg.balls = RACK.map(([x, z]) => ({ x, z, vx: 0, vz: 0, in: false }))
    Object.assign(pg, { shots: 0, down: 0, pots: [0, 0], group: 0, rolling: false, step: 'aim', angle: 0, was: [], firstHit: 0 })
    drawBalls()
  }
  const myShot = () => !pg.rolling && pg.mode === 'solo'
  const power = () => { const u = ((plot.time - pg.from) * 0.9) % 2; return Math.max(0.08, u < 1 ? u : 2 - u) }
  const hudBalls = () => {
    const sol = [1, 2, 3, 4, 5, 6, 7].filter(i => !pg.balls[i]?.in).length
    const str = [9, 10, 11, 12, 13, 14, 15].filter(i => !pg.balls[i]?.in).length
    return `S${sol} ${str}T`
  }
  const leavePool = () => {
    if (pg.mode === 'off') return
    pg.mode = 'off'
    pg.queued = 0
    rack()
    closeApp()
    poolShow()
    poolFree()
  }
  const poolShow = () => {
    const mine = myShot()
    if (mine) {
      shootPad.use(pg.step === 'aim' ? 'lock aim' : 'shoot', press, { reach: 2.8 })
      if (APP.on === 'pool') appPad.use(pg.step === 'aim' ? 'lock aim' : 'shoot', press, { reach: 2.8 })
    }
    shootPad.set({ visible: mine })
    cue.set({ visible: mine })
    ghost.set({ visible: mine })
    aimLine.set({ visible: mine })
    powerRail.set({ visible: mine })
    powerFill.set({ visible: mine })
    const canLeave = pg.mode === 'solo' || pg.mode === 'shown'
    poolStand.set({ visible: (OPEN.pool && !poolTaken()) || canLeave })
    if (canLeave) poolStand.use('leave 8-ball', () => { leavePool(); plot.say('Left the table.', 2) }, { reach: 0.8 })
    else if (OPEN.pool && !poolTaken()) poolStand.use('play 8-ball', soloPool, { reach: 1.6 })
    poolRecord(best('pool.best') ? `8-ball best: ${best('pool.best')} shots` : '8-ball best: —')
    if (!OPEN.pool) return poolLabel('Pool: opening soon')
    if (pg.mode === 'solo' || pg.mode === 'shown') poolLabel(`${hudBalls()} · ${gName(pg.group)} · ${pg.shots}${mine ? (pg.step === 'aim' ? ' · WALK AIM' : ' · E SHOOT') : ''}`)
    else poolLabel(best('pool.best') ? `House 8-ball: ${best('pool.best')} shots` : '8-ball: first pot is your group, then the 8')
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
    const nBalls = pg.balls.length
    for (let i = 0; i < nBalls; i++) for (let j = i + 1; j < nBalls; j++) {
      const a = pg.balls[i], b = pg.balls[j]
      if (a.in || b.in) continue
      const dx = b.x - a.x, dz = b.z - a.z, apart = Math.hypot(dx, dz)
      if (apart >= T.r * 2 || apart === 0) continue
      const nx = dx / apart, nz = dz / apart, closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, overlap = (T.r * 2 - apart) / 2
      a.x -= nx * overlap; a.z -= nz * overlap; b.x += nx * overlap; b.z += nz * overlap
      if (closing > 0) {
        const bump = closing * 0.975
        a.vx -= nx * bump; a.vz -= nz * bump; b.vx += nx * bump; b.vz += nz * bump
        if (!pg.firstHit) {
          if (i === 0) pg.firstHit = j
          else if (j === 0) pg.firstHit = i
        }
      }
    }
    return moving
  }
  const strike = (angle, strength, who) => {
    const speed = 1.2 + 4.3 * strength / 1000, c = pg.balls[0]
    c.vx = Math.sin(angle / 1000) * speed; c.vz = Math.cos(angle / 1000) * speed
    Object.assign(pg, { rolling: true, shooter: who, step: 'roll', was: pg.balls.map(b => b.in), firstHit: 0 })
    sound('hit', [T.x + c.x, T.y, T.z + c.z], 0.5)
    poolShow()
  }
  function press() {
    if (!myShot()) return
    if (pg.step === 'aim') { pg.step = 'power'; pg.from = plot.time; plot.say('Aim locked. E again when the bar is the power you want.', 3); return poolShow() }
    const angle = Math.round(pg.angle * 1000), strength = Math.round(power() * 1000)
    strike(angle, strength, me)
  }
  const roomAt = (x, z, skip) => pg.balls.every((b, i) => i === skip || b.in || Math.hypot(b.x - x, b.z - z) > T.r * 2 + 0.005)
  const respot = (i, z0) => {
    const b = pg.balls[i], spots = i ? [[RACK[i][0], RACK[i][1]], [0, 0.5], [0, 0], [0.12, 0], [-0.12, 0]] : [[0, z0 ?? -0.78], [0.12, -0.78], [-0.12, -0.78], [0.24, -0.78], [-0.24, -0.78], [0.36, -0.78], [-0.36, -0.78]]
    const at = spots.find(([x, z]) => roomAt(x, z, i)) || spots[0]
    b.in = false; b.vx = b.vz = 0; b.x = at[0]; b.z = at[1]
  }
  const shooterGroup = () => pg.group
  const assignGroup = (who, g) => { pg.group = g }
  const endSoloRack = (ok, msg) => {
    if (ok) {
      const record = best('pool.best')
      if (!record || pg.shots < record) { plot.keep('pool.best', pg.shots); plot.say(`${msg} ${pg.shots} shots: a new house record!`, 5); sound('level-up', [T.x, T.y, T.z]) }
      else plot.say(`${msg} ${pg.shots} shots. The house record is ${record}.`, 5)
    } else plot.say(msg, 5)
    pg.mode = 'shown'; pg.until = plot.time + 5
    return poolShow()
  }
  /** The table after a shot, as its shooter saw it settle: every screen takes this as what happened. */
  const settled = (res, who) => {
    pg.rolling = false
    pg.balls.forEach((b, i) => {
      b.vx = b.vz = 0; b.in = res.b[i * 2] === 9999
      if (!b.in) { b.x = res.b[i * 2] / 1000; b.z = res.b[i * 2 + 1] / 1000 }
    })
    const was = pg.was.length === pg.balls.length ? pg.was : pg.balls.map(() => false)
    const fresh = i => !was[i] && pg.balls[i].in
    const cueIn = fresh(0), eightIn = fresh(8)
    const solids = [1, 2, 3, 4, 5, 6, 7].filter(fresh), stripes = [9, 10, 11, 12, 13, 14, 15].filter(fresh)
    pg.down = pg.balls.filter((b, i) => i && b.in).length
    pg.shots++
    if (cueIn) respot(0)
    if (eightIn && pg.shots === 1) respot(8)
    drawBalls()
    const g = shooterGroup(who)
    const first = Number.isInteger(res.h) ? res.h : (pg.firstHit || 0)
    const onBreak = pg.shots === 1
    const wasOnEight = g && [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].every(i => groupOf(i) !== g || was[i])
    const firstOk = !first ? false : !g ? true : wasOnEight ? first === 8 : groupOf(first) === g
    const foul = !onBreak && ((!first && !cueIn) || (g && first && !firstOk))
    const clearBefore = wasOnEight
    if (eightIn && pg.shots === 1) {
      plot.say('The 8 went down on the break. It is back on the spot.', 4)
      return nextShot()
    }
    if (eightIn) {
      if (clearBefore && !cueIn && !foul) return endSoloRack(true, '8-ball. You win.')
      return endSoloRack(false, cueIn ? 'Cue ball in on the 8. You lose.' : 'The 8 went down too soon. You lose.')
    }
    if (cueIn) plot.say('Cue ball in. It is back behind the line.', 3)
    else if (foul) plot.say(first ? 'Foul. Hit your own ball first.' : 'Foul. You hit nothing.', 3)
    if (!pg.group && !cueIn && !foul) {
      if (solids.length && !stripes.length) { assignGroup(who, 1); plot.say('You are SOLIDS. Clear 1 to 7, then the 8.', 4) }
      else if (stripes.length && !solids.length) { assignGroup(who, 2); plot.say('You are STRIPES. Clear 9 to 15, then the 8.', 4) }
    }
    if (pg.shots >= 40) return endSoloRack(false, `That was 40 shots. ${pg.down} down.`)
    return nextShot()
  }
  const poolTaken = () => pg.mode !== 'off'
  const soloPool = () => {
    if (poolTaken()) { pg.queued++; return plot.say('Your game of pool starts as soon as the table is free.', 4) }
    pg.mode = 'solo'
    tellPlay('POOL')
    rack()
    poolEye()
    plot.say('Walk around the table: the cue is in your hands and aims where you stand. E locks, E shoots. Gold ghost is legal, red is not.', 8)
    nextShot()
  }
  const poolFree = () => { if (!poolTaken() && pg.queued > 0) { pg.queued--; soloPool() } }
  poolStand.use('play 8-ball', soloPool, { reach: 1.6 })
  poolStand.sells('pool-game', soloPool, { reach: 1.6 })
  if (OPEN.pool) words('8-BALL  free, or $PARTY', [8.35, LEVEL.club + 1.05, -1.2], { size: 0.09, turn: -90 })
  rack()
  const playPool = dt => {
    if (pg.rolling) {
      let left = Math.min(dt, 0.1), moving = true
      while (left > 0 && moving) { moving = roll(1 / 120); left -= 1 / 120 }
      drawBalls()
      if (moving) return
      pg.rolling = false
      if (pg.shooter !== me) return
      const res = { n: pg.shots, h: pg.firstHit || 0, b: pg.balls.flatMap(b => (b.in ? [9999, 0] : [Math.round(b.x * 1000), Math.round(b.z * 1000)])) }
      settled(res, me)
    } else if (myShot()) {
      const c = pg.balls[0]
      const p = here()
      if (APP.on === 'pool' && p) appPad.set({ at: spot([p[0], LEVEL.club, p[2]]), visible: true })
      if (pg.step === 'aim' && p) {
        const px = p[0] - T.x, pz = p[2] - T.z
        const onFelt = Math.abs(px) < T.hw + 0.05 && Math.abs(pz) < T.hl + 0.05
        const dist = Math.hypot(c.x - px, c.z - pz)
        if (!onFelt && dist > 0.2) pg.angle = Math.atan2(c.x - px, c.z - pz)
      }
      const dx = Math.sin(pg.angle), dz = Math.cos(pg.angle)
      let reach = 2.4, aimI = 0
      pg.balls.forEach((b, i) => {
        if (!i || b.in) return
        const ox = b.x - c.x, oz = b.z - c.z, proj = ox * dx + oz * dz
        if (proj < 0.08) return
        const perp = Math.hypot(ox - dx * proj, oz - dz * proj)
        if (perp < T.r * 2 && proj < reach) { reach = Math.max(0.16, proj - T.r * 2); aimI = i }
      })
      const gx = c.x + dx * (reach + T.r), gz = c.z + dz * (reach + T.r)
      const pwr = pg.step === 'power' ? power() : 0.08
      const legal = aimI && legalBall(me, aimI)
      const ghostCol = !aimI ? WHITE : legal ? GOLD : '#ff2d2d'
      const yaw = pg.angle * 180 / Math.PI + quarter
      ghost.set({ at: spot([T.x + gx, T.y + 0.014, T.z + gz]), color: ghostCol, glow: legal ? 4.4 : 3.2, scale: 1, visible: true })
      const mid = reach / 2
      aimLine.set({ at: spot([T.x + c.x + dx * mid, T.y + 0.016, T.z + c.z + dz * mid]), turn: [0, yaw, 0], scale: [1, 1, Math.max(0.18, reach)], glow: pg.step === 'aim' ? 4.4 : 2.6, color: pg.step === 'aim' ? ghostCol : GOLD })
      const railX = T.x - T.hw - 0.22, railZ = T.z + 0.2
      powerRail.set({ at: spot([railX, T.y + 0.08, railZ]), visible: true })
      powerFill.set({
        at: spot([railX, T.y + 0.08 - 0.58 + 1.16 * pwr, railZ]),
        color: pwr > 0.78 ? '#ff2d2d' : pwr > 0.42 ? GOLD : '#7CFF6B',
        glow: pwr > 0.78 ? 4.4 : 3.4,
        visible: true,
      })
      const pull = pg.step === 'power' ? 0.08 + 0.38 * pwr : 0
      const hx = p ? p[0] : T.x + c.x - dx * 1.5
      const hz = p ? p[2] : T.z + c.z - dz * 1.5
      const hy = LEVEL.club + 1.02
      const grip = 0.4
      const horiz = Math.hypot(T.x + c.x - hx, T.z + c.z - hz) || 1
      const long = Math.min(1.7, Math.max(1.05, horiz - grip - pull - 0.06))
      const along = grip + pull + long / 2
      cue.set({
        at: spot([hx + dx * along, hy, hz + dz * along]),
        turn: [0, yaw, 0],
        scale: [2.2, 2.2, long / 1.35],
        color: '#6a4228',
        glow: 0.7,
        visible: true,
      })
    } else {
      ghost.set({ visible: false }); aimLine.set({ visible: false }); powerFill.set({ visible: false }); powerRail.set({ visible: false }); cue.set({ visible: false })
    }
  }

  // ---------------------------------------------------------------- Roulette
  // Walk onto a colour on the felt, E spins. Even money only: red/black, even/odd, 1-18/19-36. 0 loses those.
  const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
  const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
  const R = { x: -7.2, z: -7.5, y: LEVEL.club + 0.82, hw: 0.58, hl: 1.25 }
  const rouTable = plot.model('files/roulette-table.glb', { at: spot([R.x, LEVEL.club, R.z]), turn: [0, quarter, 0] })
  const rouWheel = plot.model('files/roulette-wheel.glb', { at: spot([R.x, R.y, R.z + 0.78]), turn: [0, quarter, 0] })
  const rouBall = plot.ball({ size: [0.045, 0.045, 0.045], color: WHITE, glow: 2.2, visible: false })
  const rouChip = plot.cylinder({ size: [0.09, 0.025, 0.09], color: GOLD, glow: 2.4, visible: false })
  const rouStand = post(-8.52, LEVEL.club, -6.2, GOLD)
  const rouLabel = label([R.x, LEVEL.club + 2.12, R.z], { size: 0.12, turn: 90 })
  const rouBet = label([R.x, LEVEL.club + 1.92, R.z], { size: 0.1, color: GOLD, turn: 90 })
  const ZONES = [
    { id: 'red', name: 'RED', x0: -0.5, x1: -0.02, z0: 0.02, z1: 0.36, color: '#ff2d2d', win: n => REDS.has(n) },
    { id: 'black', name: 'BLACK', x0: 0.02, x1: 0.5, z0: 0.02, z1: 0.36, color: '#15151a', win: n => n > 0 && !REDS.has(n) },
    { id: 'even', name: 'EVEN', x0: -0.5, x1: -0.02, z0: -0.38, z1: -0.04, color: GOLD, win: n => n > 0 && n % 2 === 0 },
    { id: 'odd', name: 'ODD', x0: 0.02, x1: 0.5, z0: -0.38, z1: -0.04, color: TEAL, win: n => n > 0 && n % 2 === 1 },
    { id: 'low', name: '1-18', x0: -0.5, x1: -0.02, z0: -0.78, z1: -0.44, color: PINK, win: n => n >= 1 && n <= 18 },
    { id: 'high', name: '19-36', x0: 0.02, x1: 0.5, z0: -0.78, z1: -0.44, color: WHITE, win: n => n >= 19 && n <= 36 },
  ]
  const ROU_SEAT = [R.x + 1.1, LEVEL.club + 0.12, R.z]
  const rg = { mode: 'off', bet: null, n: -1, from: 0, until: 0, deg: 0, vel: 0, streak: 0, queued: 0 }
  const rouTaken = () => rg.mode !== 'off'
  const zoneAt = p => {
    const lx = p[0] - R.x, lz = p[2] - R.z
    const hit = ZONES.find(z => lx >= z.x0 - 0.2 && lx <= z.x1 + 0.2 && lz >= z.z0 - 0.2 && lz <= z.z1 + 0.2)
    if (hit) return hit
    let best = null, d = 0.9
    for (const z of ZONES) {
      const n = Math.hypot(lx - (z.x0 + z.x1) / 2, lz - (z.z0 + z.z1) / 2)
      if (n < d) { d = n; best = z }
    }
    return best
  }
  const pocketAt = deg => {
    const step = 360 / WHEEL.length
    const i = ((Math.round(-deg / step) % WHEEL.length) + WHEEL.length) % WHEEL.length
    return WHEEL[i]
  }
  const leaveRoulette = () => {
    if (rg.mode === 'off') return
    rg.mode = 'off'
    rg.bet = null
    rg.queued = 0
    rg.vel = 0
    rouBall.set({ visible: false })
    rouChip.set({ visible: false })
    closeApp()
    rouShow()
    rouFree()
  }
  const rouShow = () => {
    const live = rg.mode === 'play' || rg.mode === 'spin'
    const canLeave = live || rg.mode === 'shown'
    rouStand.set({ visible: (OPEN.roulette && !rouTaken()) || canLeave })
    if (rg.mode === 'play') {
      const name = rg.bet ? rg.bet.name : 'a colour'
      rouTable.use(`spin ${name}`, spinRoulette, { reach: 2.4 })
      if (APP.on === 'roulette') appPad.use(`spin ${name}`, spinRoulette, { reach: 2.6 })
      rouStand.use('leave roulette', () => { leaveRoulette(); plot.say('Left the table.', 2) }, { reach: 0.8 })
    } else {
      if (APP.on === 'roulette') appPad.set({ visible: false, at: spot([0, -20, 0]) })
      if (canLeave) rouStand.use('leave roulette', () => { leaveRoulette(); plot.say('Left the table.', 2) }, { reach: 0.8 })
      else if (OPEN.roulette && !rouTaken()) rouStand.use('play roulette', soloRoulette, { reach: 1.6 })
    }
    if (!OPEN.roulette) return rouLabel('Roulette: opening soon')
    if (rg.mode === 'spin') rouLabel('SPINNING')
    else if (rg.mode === 'shown') rouLabel(rg.n === 0 ? 'ZERO' : `HIT  ${rg.n}`)
    else if (rg.mode === 'play') rouLabel(rg.bet ? `ON  ${rg.bet.name}` : 'WALK ONTO A COLOUR')
    else rouLabel(best('roulette.best') ? `Roulette best: ${best('roulette.best')} wins` : 'Roulette: walk a colour, E spins')
    rouBet(rg.streak ? `STREAK  ${rg.streak}` : (best('roulette.best') ? `BEST  ${best('roulette.best')}` : 'EVEN MONEY'))
  }
  const spinRoulette = () => {
    if (rg.mode !== 'play') return
    if (!rg.bet) return plot.say('Walk onto red, black, even, odd, 1-18 or 19-36, then E.', 4)
    rg.mode = 'spin'
    rg.from = plot.time
    rg.until = plot.time + 3.6
    rg.vel = 420 + Math.random() * 180
    sound('reel', [R.x, R.y, R.z], 0.5)
    rouShow()
  }
  const settleRoulette = n => {
    rg.n = n
    rg.mode = 'shown'
    rg.until = plot.time + 4
    const win = rg.bet && rg.bet.win(n)
    if (win) {
      rg.streak++
      if (rg.streak > best('roulette.best')) plot.keep('roulette.best', rg.streak)
      award(12, 'roulette', [R.x, R.y, R.z])
      plot.say(`${n}. ${rg.bet.name} wins. Streak ${rg.streak}.`, 4)
      sound('level-up', [R.x, R.y, R.z], 0.45)
    } else {
      rg.streak = 0
      plot.say(n === 0 ? 'Zero. Even money loses.' : `${n}. ${rg.bet ? rg.bet.name : 'That'} loses.`, 4)
      sound('tick', [R.x, R.y, R.z], 0.4)
    }
    rouShow()
  }
  const soloRoulette = () => {
    if (rouTaken()) { rg.queued++; return plot.say('Your game of roulette starts as soon as the table is free.', 4) }
    rg.mode = 'play'
    rg.bet = null
    rg.streak = 0
    tellPlay('ROULETTE')
    openApp('roulette', ROU_SEAT)
    plot.say('Walk onto a colour: red, black, even, odd, 1-18 or 19-36. E spins. Zero loses even money.', 7)
    rouShow()
  }
  const rouFree = () => { if (!rouTaken() && rg.queued > 0) { rg.queued--; soloRoulette() } }
  rouStand.use('play roulette', soloRoulette, { reach: 1.6 })
  rouStand.sells('roulette-game', soloRoulette, { reach: 1.6 })
  if (!OPEN.roulette) soon(rouStand)
  const playRoulette = dt => {
    const p = here()
    if (APP.on === 'roulette' && p && rg.mode === 'play') appPad.set({ at: spot([p[0], LEVEL.club, p[2]]), visible: true })
    if (rg.mode === 'play' && p) {
      const z = zoneAt(p)
      if (z && z !== rg.bet) {
        rg.bet = z
        rouChip.set({ visible: true, color: z.color, glow: 3.2, at: spot([R.x + (z.x0 + z.x1) / 2, R.y + 0.03, R.z + (z.z0 + z.z1) / 2]) })
        rouShow()
      }
    }
    if (rg.mode === 'spin') {
      const u = Math.min(1, (plot.time - rg.from) / 3.6)
      rg.vel = Math.max(40, rg.vel * (1 - dt * 0.85))
      rg.deg = (rg.deg + rg.vel * dt) % 360
      rouWheel.set({ turn: [0, quarter + rg.deg, 0] })
      const a = (-rg.deg + 12) * Math.PI / 180, rad = 0.28 - 0.08 * u
      rouBall.set({
        visible: true,
        at: spot([R.x + Math.sin(a) * rad, R.y + 0.13 - 0.04 * u, R.z + 0.78 + Math.cos(a) * rad]),
      })
      if (u >= 1) {
        const n = pocketAt(rg.deg)
        const a0 = (WHEEL.indexOf(n) * 360 / WHEEL.length) * Math.PI / 180
        rouBall.set({ at: spot([R.x + Math.sin(a0) * 0.2, R.y + 0.1, R.z + 0.78 + Math.cos(a0) * 0.2]) })
        sound('hit', [R.x, R.y, R.z], 0.4)
        settleRoulette(n)
      }
    } else if (rg.mode !== 'play') {
      if (rg.mode === 'off') { rouBall.set({ visible: false }); rouChip.set({ visible: false }) }
    }
  }

  // ---------------------------------------------------------------- What other screens say, and what happens every frame
  const ears = {
    engine: m => { const c = SHOW[m.i]; if (c) { sound(c.idle, [c.x, 1, c.z], 0.7); c.thing.set({ glow: 1.4 }) } },
    rev: m => { const c = SHOW[m.i]; if (c) { sound(c.rev, [c.x, 1, c.z], 0.95); c.thing.set({ glow: 3.2 }); plot.after(0.45, () => c.thing.set({ glow: sitting === m.i && engineOn ? 1.4 : 0.8 })) } },
    kill: m => { const c = SHOW[m.i]; if (c && sitting !== m.i) c.thing.set({ glow: 0 }) },
    drop: () => drop(),
    play: m => { if (m.g) nowGame = String(m.g) },
    here: () => {},
    volley: m => {
      const x = Number(m.x), z = Number(m.z), vx = Number(m.vx), vz = Number(m.vz)
      if ([x, z, vx, vz].every(Number.isFinite)) Object.assign(volley, { x, z, vx, vz, y: LEVEL.pool + 1.4, air: true, last: plot.time })
    },
  }
  plot.heard(m => { if (m && typeof m === 'object' && Object.hasOwn(ears, m.k)) ears[m.k](m) })
  plot.changed(key => { if (String(key).startsWith('darts.')) dartShow(); else if (key === 'pool.best') poolShow(); else if (key === 'roulette.best') rouShow() })
  each(0.5, () => {
    if (dg.mode === 'pick' && plot.time > dg.until) beginSolo(GAMES[0])
    if (dg.mode === 'shown' && plot.time > dg.until) { dg.mode = 'off'; dg.log = []; clearDarts(); if (APP.on === 'darts') closeApp(); dartShow(); dartsFree() }
    if (pg.mode === 'shown' && plot.time > pg.until) { pg.mode = 'off'; rack(); if (APP.on === 'pool') closeApp(); poolShow(); poolFree() }
    if (rg.mode === 'shown' && plot.time > rg.until) { rg.mode = 'play'; rg.bet = null; rouChip.set({ visible: false }); rouShow() }
    showing('')
    screen.set({ color: APP.on === 'slots' ? '#08060c' : '#10080c', glow: APP.on === 'slots' ? 0.45 : 0.3 })
    playing(`Now playing: ${TRACKS[track()]}`)
    tillShown(`Till ${Math.floor(Number(plot.till) || 0)} coins`)
    const live = APP.on === 'slots' ? 'SLOTS' : APP.on === 'darts' ? 'DARTS' : APP.on === 'pool' ? 'POOL' : APP.on === 'roulette' ? 'ROULETTE' : (nowGame || '—')
    const n = Number(plot.kept('gate.n')) || 0
    const star = String(plot.kept('gate.star') || plot.kept('gate.last') || '—')
    roofBoard(`MOST ${star} · IN ${n} · LIVE ${live}`.slice(0, 60))
    nightClock(nightText())
  })
  dartShow(); poolShow(); rouShow()
  plot.frame(dt => {
    const p = here(), t = plot.time
    for (const r of rounds) { r.left -= dt; if (r.left <= 0) { r.left = r.seconds; r.fn() } }
    walkGuests()
    const wf = [0, 1, 1, 0][Math.floor(t * 4) % 4]
    if (wf !== welcomeFrame) {
      welcomeGif[welcomeFrame].set({ visible: false })
      welcomeFrame = wf
      welcomeGif[welcomeFrame].set({ visible: true })
    }
    if (p && (p[2] > 1.0 || !doorPaid || banned())) faceGuards(p)
    else {
      doorLeft.set({ turn: [0, 10 + quarter + 5 * Math.sin(t * 0.35), 0], glow: doorPaid ? 0.3 : 0 })
      doorRight.set({ turn: [0, -10 + quarter + 5 * Math.sin(t * 0.4 + 1.2), 0], glow: doorPaid ? 0.3 : 0 })
    }
    if (p && p[1] > 2.8 && p[1] < 5.2) {
      const yawL = Math.atan2(p[0] + 6.2, p[2] + 8.22) * 180 / Math.PI
      const yawR = Math.atan2(p[0] - 6.2, p[2] + 8.22) * 180 / Math.PI
      stairL.set({ turn: [18, yawL + quarter, 0], glow: vipPaid ? 0.4 : 2.4 })
      stairR.set({ turn: [18, yawR + quarter, 0], glow: vipPaid ? 0.4 : 2.4 })
    } else {
      stairL.set({ turn: [0, 90 + quarter, 0], glow: 0.3 })
      stairR.set({ turn: [0, -90 + quarter, 0], glow: 0.3 })
    }
    if (zipRide) {
      const u = Math.min(1, (t - zipRide.t0) / zipRide.dur)
      const ease = u * u * (0.35 + 0.65 * u)
      plot.place(spot(zipHang(ease)))
      if (u >= 1) {
        zipRide = null
        if (typeof plot.hold === 'function') plot.hold(false)
        plot.place(spot([ZB[0], 0.12, ZB[2]]))
        plot.say('The drive. Watch the cars.', 3)
        sound('hit', ZB, 0.4)
      }
    }
    if (liftRide) {
      const u = Math.min(1, Math.max(0, (t - liftRide.t0) / liftRide.dur))
      const ease = u * u * (3 - 2 * u)
      const yMove = liftRide.from + (liftRide.to - liftRide.from) * ease
      // Floor slabs cross the shaft, so the player only moves at the end: doors shut, wait, arrive, ding.
      const y = u < 0.86 ? liftRide.from : liftRide.to
      plot.place(spot([CAB.x, y + 0.12, -10.45]))
      if (bossRide) boss.set({ at: spot([CAB.x, yMove, CAB.z]), turn: [0, 90 + quarter, 0] })
      setCabin(yMove)
      cabinLight.set({ glow: 0.6 + 2.4 * Math.abs(Math.sin(t * 8)) })
      setCabMenu(false, y)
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
        if (bossRide && u >= 1 && i === 4) {
          liftRide = null
          atFloor(i)
          toastNight()
        } else {
          if (bossRide) { bossRide = false; seatBoss('vip') }
          plot.say(u >= 1 ? `Doors opening. This is ${land.name}.` : 'Lift reset. Lobby.', 3)
          liftRide = null
          atFloor(i)
        }
      }
    }
    for (const g of glasses) {
      if (!g.until) continue
      const u = (t - g.from) / (g.until - g.from)
      if (u >= 1 || u < 0) { g.until = 0; g.glass.set({ visible: false }); g.drink.set({ visible: false }); g.beside.forEach(b => b.set({ visible: false })) }
      else if (u > 0.3) g.drink.set({ scale: [1, Math.max(0.04, 1 - (u - 0.3) / 0.7), 1] })
    }
    flashOutside()
    if (!p) {
      if (cabMenu) setCabMenu(false, FLOORS[Math.max(0, floor)].y)
      if (flight.on) { flight.on = false; chute.set({ visible: false }) }
      return
    }
    const unpaid = !doorPaid || banned()
    if (!zipRide && unpaid && t > shotAt + 1.6 && inHall(p) && p[2] < 1.4 && p[2] > -10.55) {
      kickOut(banned() ? 'Still banned. Thirty seconds on the drive.' : 'No list. The door fired. Pay three hundred.')
    } else if (doorPaid && !vipPaid && !banned() && !bossRide && inVip(p) && t > shotAt + 1.6) {
      kickOut('VIP is closed. Three hundred or the drive.')
    }
    if (p && lastAt && t > shotAt + 1.2) {
      const step = Math.max(0.016, t - lastAt.t)
      const vx = (p[0] - lastAt.x) / step, vz = (p[2] - lastAt.z) / step
      const spd = Math.hypot(vx, vz)
      if (spd > 5.8) {
        for (const [nx, ny, nz] of crewAt()) {
          if (Math.abs(p[1] - ny) > 1.5) continue
          const dx = nx - p[0], dz = nz - p[2], dist = Math.hypot(dx, dz)
          if (dist < 0.9 && dist > 0.05 && (vx * dx + vz * dz) / dist > 3.8) {
            kickOut('The floor rushed you. All guns. Thirty seconds on the drive.')
            break
          }
        }
      }
    }
    if (p) lastAt = { x: p[0], z: p[2], t }
    else lastAt = null
    if (!liftRide) {
      atFloor(floorAt(p[1]))
      if (inCab(p) && FLOORS.every(f => Math.abs(p[1] - f.y) > 2.2)) {
        plot.place(spot([CAB.x, 0.12, -10.45]))
        atFloor(1)
        plot.say('Lift reset. Lobby.', 3)
      }
      const y = FLOORS[Math.max(0, floor)].y
      setCabMenu(inCab(p), y, p)
    }
    if (flight.on) {
      const step = Math.min(0.25, Math.max(0.016, dt))
      if (p[1] > flight.peak) flight.peak = p[1]
      if (flight.prev) {
        const inv = 1 / step
        flight.vx = (p[0] - flight.prev[0]) * inv
        flight.vz = (p[2] - flight.prev[2]) * inv
        const vy = (p[1] - flight.prev[1]) * inv
        if (!flight.fallAt && vy < -0.5 && p[1] < flight.peak - 0.8) {
          flight.fallAt = t
          flight.sink = Math.max(0, -vy)
        }
      }
      flight.prev = [p[0], p[1], p[2]]
      const falling = flight.fallAt && t >= flight.fallAt + ROCKET.open
      if (falling && !flight.opened) {
        flight.opened = true
        sound('spring-low', [p[0], p[1] + 2, p[2]], 0.5)
        plot.say('Chute open.', 2)
      }
      if (falling && p[1] > 0.45) {
        const kSink = 1 - Math.exp(-step * ROCKET.sinkEase)
        const kXz = 1 - Math.exp(-step * ROCKET.xzEase)
        flight.sink += (ROCKET.sink - flight.sink) * kSink
        const hz = Math.hypot(flight.vx, flight.vz)
        const coast = ROCKET.coast / Math.max(1, hz)
        flight.vx += (flight.vx * coast - flight.vx) * kXz
        flight.vz += (flight.vz * coast - flight.vz) * kXz
        if (Math.abs(p[0]) > 10) flight.vx += -Math.sign(p[0]) * 6 * step
        if (Math.abs(p[2]) > 10) flight.vz += -Math.sign(p[2]) * 6 * step
        plot.push(spot([flight.vx, -flight.sink + ROCKET.gravity * step, flight.vz]))
        chute.set({
          visible: true,
          at: spot([p[0], p[1] + 3.2, p[2]]),
          turn: [180 + 5 * Math.sin(t * 1.3), quarter, 3 * Math.sin(t * 1.7)],
          glow: 1.6,
        })
      } else chute.set({ visible: false })
      if (p[1] < 0.4) {
        flight.on = false
        chute.set({ visible: false })
        plot.say('Chute down.', 2)
      }
    } else chute.set({ visible: false })
    if (burstAt && t < burstFrom + 1.1) {
      coinsFx.forEach((c, i) => {
        const u = (t - burstFrom) / 1.1, a = i * TAU / coinsFx.length
        c.set({ visible: true, at: spot([burstAt[0] + Math.cos(a) * 0.35 * u, burstAt[1] + 0.2 + 1.4 * u, burstAt[2] + Math.sin(a) * 0.35 * u]) })
      })
    } else if (burstAt) { burstAt = null; coinsFx.forEach(c => c.set({ visible: false })) }
    {
      const live = slot.i
      const spinT = t - slot.from
      const wait = slotWait(slot.hold)
      const spinningNow = live >= 0 && spinT >= 0 && spinT < wait
      if (hudGame(APP.on)) setView('first')
      if (APP.on === 'slots' && p && !spinningNow && Math.hypot(p[0] - APP.seat[0], p[2] - APP.seat[2]) > 3.2) {
        slot.i = -1
        closeApp()
        slotShown('')
        bindSlot()
      }
      if (APP.on === 'darts' && p && Math.hypot(p[0] - APP.seat[0], p[2] - APP.seat[2]) > 3.2) {
        leaveDarts()
        plot.say('Left the board.', 2)
      }
      if (APP.on === 'pool' && p && !pg.rolling && Math.hypot(p[0] - T.x, p[2] - T.z) > 4.8) {
        leavePool()
        plot.say('Left the table.', 2)
      }
      if (APP.on === 'roulette' && p && rg.mode !== 'spin' && Math.hypot(p[0] - R.x, p[2] - R.z) > 4.2) {
        leaveRoulette()
        plot.say('Left the table.', 2)
      }
      slotTiles.forEach((col, k) => {
        const extra = k === 2 && slot.hold ? SLOT_HOLD : 0
        const stopAt = SLOT_SPIN + SLOT_STEP * k + extra
        const spinning = live >= 0 && spinT >= 0 && spinT < stopAt
        const tease = slot.hold && k === 2 && spinning && spinT > SLOT_SPIN + SLOT_STEP
        if (tease && !slot.tease) {
          slot.tease = true
          sound('reel', [-1.4, LEVEL.club + 1.2, -11], 0.55)
        }
        if (live >= 0 && !slot.stopped[k] && spinT >= stopAt) {
          slot.stopped[k] = true
          sound('reel-stop', [-1.4, LEVEL.club + 1.2, -11], 0.45)
        }
        let center = slot.idx[k], f = 0
        if (spinning) {
          const t0 = SLOT_SPIN + SLOT_STEP
          const u = tease ? t0 * 18 + (spinT - t0) * 7 + k * 2.4 : spinT * 18 + k * 2.4
          center = ((Math.floor(u) % 5) + 5) % 5
          f = u - Math.floor(u)
        }
        col.forEach((tile, si) => {
          let d = ((si - center) % 5 + 5) % 5
          if (d > 2) d -= 5
          const y = SLOT_Y - (d + f) * SLOT_SLIDE
          const vis = Math.abs(y - SLOT_Y) < SLOT_SLIDE * 1.55
          tile.set({
            at: spot([slotReelX(k), vis ? y : -20, SLOT_Z]),
            fit: SLOT_FIT,
            glow: tease ? 4.2 + 2 * Math.sin(spinT * 22) : spinning ? 2.8 : (d === 0 ? 2.4 : 1.6),
            visible: vis,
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
          const n = Math.min(12, 2 * volley.combo)
          award(n, 'a volleyball point', [volley.x, volley.y, volley.z])
          plot.say(`Point ${volley.hit === 'a' ? 'west' : 'east'}. Combo x${volley.combo}: ${n} coins.`, 3)
          if (volley.a >= 5 || volley.b >= 5) {
            plot.keep('volley.best', Math.max(best('volley.best'), volley.a + volley.b))
            award(10, 'a volleyball game', [volley.x, volley.y, volley.z])
            plot.say(`Game: ${volley.a} – ${volley.b}. 10 coins for the game.`, 5)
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
    if (APP.on === 'darts' && dg.mode === 'off') closeApp()
    if (APP.on === 'pool' && pg.mode === 'off') closeApp()
    if (APP.on === 'roulette' && rg.mode === 'off') closeApp()
    if (floor === 0) {
      lightShow()
      dartAim(dt)
      if ((myThrow() || dartFly) && !liftRide) {
        const [x, y] = dartFly ? [dartFly.x, dartFly.y] : dartPoint()
        const s = dartFly ? 0.55 : dg.aim === 'depth' ? 1.7 + 0.28 * Math.sin(t * 8) : 1.25
        cross.set({ at: onBoard(x, y, 0.07), scale: s, glow: dg.aim === 'depth' ? 7 : 5.5, color: dg.aim === 'depth' ? GOLD : WHITE, visible: true })
      } else if (!myThrow()) cross.set({ visible: false })
      if (dartFly) {
        const u = Math.min(1, (t - dartFly.t0) / 0.4)
        const from = spot([DART_SEAT[0] + 0.3, LEVEL.club + 1.38, DART_SEAT[2]]), to = onBoard(dartFly.x, dartFly.y, 0.04)
        const lift = 0.34 * Math.sin(Math.PI * u)
        dartThings[dartFly.i].set({
          visible: true,
          at: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + lift, from[2] + (to[2] - from[2]) * u],
        })
        if (u >= 1) {
          dartThings[dartFly.i].set({ at: to })
          dartFly = null
          sound('hit', [BOARD.x, BOARD.y, BOARD.z], 0.6)
        }
      }
      playPool(dt)
      playRoulette(dt)
    }
  })
}
