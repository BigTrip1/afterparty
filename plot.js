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
  // Proud of the gallery lip so the full frame hangs above her head, not in the desk panel behind her.
  model('files/portrait.glb', [0, 2.62, -9.52], { glow: 0.45 })
  model('files/club.glb', [0, LEVEL.club, 0])
  model('files/home-a.glb', [0, LEVEL.a, 0])
  model('files/home-b.glb', [0, LEVEL.b, 0])
  model('files/home-ph.glb', [0, LEVEL.ph, 0])
  model('files/roof.glb')
  const host = model('files/host.glb', [0, 0, -9.3])
  host.loaded((_, anims) => { if (anims.includes('Wave')) host.play('Wave'); else if (anims.includes('Idle')) host.play('Idle') })
  // Palms frame the front door, off the carpet, the loop and the door opening. Roof palms stay in the quiet corners.
  for (const [x, y, z, turn, scale] of [[-5.85, 0, 3.58, -14, 0.88], [5.85, 0, 3.58, 14, 0.88], [8.05, LEVEL.deck, -9.15, 40, 0.5], [-8.05, LEVEL.deck, 1.55, 200, 0.5]]) model('files/palm.glb', [x, y, z], { turn, scale })
  box(-6.02, 0, 3.42, -5.68, 1.12, 3.74, { solid: true, opacity: 0 })
  box(5.68, 0, 3.42, 6.02, 1.12, 3.74, { solid: true, opacity: 0 })
  // Bodyguards: same names the engine uses for world props (park + placed furniture). Local ones ride above the head like the engine.
  const doorLeft = model('files/guard.glb', [-2.55, 0, 3.15], { turn: 10, scale: 1.12 })
  const doorRight = model('files/guard.glb', [2.55, 0, 3.15], { turn: -10, scale: 1.12 })
  const GUARD = [[doorLeft, -2.55, 3.15, 10], [doorRight, 2.55, 3.15, -10]]
  const doorTalk = line => { plot.say(line, 4); sound('tick', [0, 1.4, 3.15], 0.35) }
  let carrying = null, shotAt = -20, warned = false, aimed = false
  const isJunkName = s => {
    const n = String(s || '').toLowerCase().replace(/[_-]+/g, ' ')
    return n.includes('tyre') || n.includes('tire') || n.includes('barrel')
  }
  const readHeld = v => {
    if (v == null || v === false) return []
    if (typeof v === 'string' || typeof v === 'number') return [String(v)]
    if (Array.isArray(v)) return v.length > 12 ? [] : v.flatMap(readHeld)
    if (typeof v !== 'object') return []
    return ['name', 'id', 'kind', 'item', 'prop', 'thing', 'holding', 'held', 'hands', 'carry']
      .filter(k => k in v).flatMap(k => readHeld(v[k]))
  }
  const heldName = () => {
    if (carrying) return carrying.name
    const m = plot.me
    if (!m || typeof m !== 'object') return null
    const found = []
    for (const k of ['holding', 'held', 'hands', 'hand', 'carry', 'carrying', 'item', 'thing', 'prop', 'holds']) found.push(...readHeld(m[k]))
    try { for (const k of Object.keys(m)) if (k !== 'at' && k !== 'inside') found.push(...readHeld(m[k])) } catch {}
    return found.find(isJunkName) || null
  }
  const hasJunk = () => !!heldName()
  const parkItem = (mesh, home, turn, name, lift) => ({ name, mesh, home, turn, lift })
  const dropJunk = () => {
    if (!carrying) return
    carrying.mesh.set({ at: spot(carrying.home), turn: [0, carrying.turn, 0], visible: true })
    carrying = null
    aimed = false
    warned = false
    plot.say('On the ground. You can walk in.', 3)
  }
  const speakDoor = line => {
    if (carrying) { dropJunk(); doorTalk('Good. Hands empty. You are on the list.'); return }
    if (heldName()) { doorTalk('Throw it first. E dumps a tyre or barrel, then you can walk in.'); return }
    doorTalk(line)
  }
  doorLeft.use('speak to the door', () => speakDoor('You are on the list. No tyres, no barrels past this door.'), { reach: 1.6 })
  doorRight.use('speak to the door', () => speakDoor('Keep it civil. Drop any tyre or barrel before you walk in.'), { reach: 1.6 })
  const tyreM = plot.model('props:old-tyre', { at: spot([8.35, 0, 5.15]), fit: 0.9, turn: [0, quarter + 25, 0] })
  const barrelM = plot.model('props:barrel-01', { at: spot([8.95, 0, 4.85]), fit: 1.05, turn: [0, quarter, 0] })
  const junk = [
    parkItem(tyreM, [8.35, 0, 5.15], quarter + 25, 'tyre', 0.4),
    parkItem(barrelM, [8.95, 0, 4.85], quarter, 'barrel', 0.55),
  ]
  const grab = item => {
    if (carrying || heldName()) return plot.say('Hands are full. Throw it or speak to a guard. They fire if you go in holding a tyre or barrel.', 4)
    carrying = item
    warned = false
    plot.say(`You picked up the ${item.name}. Same rule as the rest of the world: drop it, or they shoot if you step inside.`, 5)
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
    plot.say('The door fired. No tyres or barrels inside. Down on the grass.', 5)
    plot.push(spot([0, 12, 22]))
    plot.after(0.35, () => plot.place(spot([0, 0.12, 8.6])))
    if (carrying) {
      carrying.mesh.set({ at: spot(carrying.home), turn: [0, carrying.turn, 0], visible: true })
      carrying = null
    }
  }
  const faceGuards = p => {
    for (const [g, gx, gz, rest] of GUARD) {
      if (!hasJunk() || !p) { g.set({ turn: [0, rest + quarter, 0], glow: 0 }); continue }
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
  for (const [x, z, turn] of [[7.05, -5.35, -90], [6.85, -2.05, -90], [4.55, -5.55, 40], [2.05, -9.55, 15]]) {
    model('files/chair.glb', [x, LEVEL.club, z], { turn })
  }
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
  model('files/sign.glb', [0, 7.72, 2.34])
  words('HOUSE OF PASSION', [-1.75, LEVEL.deck + 2.7, -11.28], { size: 0.42, color: GOLD, glow: 1.4 })
  model('files/mark.glb', [0, 3.64, 2.5])
  words('BEACH BAR', [10, 2.25, 7.4], { size: 0.28, color: TEAL, glow: 2.2, turn: -90 })
  words('LIFT  club flamingo lagoon gold roof', [6.35, 2.68, -8.38], { size: 0.14, color: GOLD, glow: 2.5 })
  words('RECEPTION', [0, 1.22, -7.58], { size: 0.16, color: GOLD, glow: 2 })
  words('EXIT', [-3.35, 2.78, -11.32], { size: 0.22, color: GOLD, glow: 2.6 })
  // Six lamps is the most a plot may have: the hall, the door, three in the club and one over the pool.
  const lamp = (x, y, z, color, reach, strength) => plot.lamp({ at: spot([x, y, z]), color, reach, strength })
  lamp(0, 3.7, -3, '#ffd7a0', 15, 1.8)
  lamp(0, 3.6, 3.4, PINK, 9, 1.2)
  lamp(-5.5, LEVEL.club + 3.4, -7.5, WHITE, 10, 1.2)
  lamp(5.4, LEVEL.club + 2.3, -3.7, '#9b5cff', 7, 1.05)
  const stageLamp = lamp(0, LEVEL.club + 3.8, -2.6, WHITE, 13, 2)
  lamp(-2.5, 24.55, -0.4, TEAL, 14, 1.6)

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
  const gear = (id, does, x, y, z, color, line) => {
    post(x, y, z, color).use(does, () => { plot.say(line, 4); sound('coins', [x, y + 1, z], 0.4) }, { item: id, reach: 1.3 })
  }
  gear('neon-vape', 'buy a neon vape', -3.55, 0, -7.15, PINK, 'Yours. Hold it from your bag, anywhere.')
  gear('rocket-soda', 'buy rocket soda', 3.45, 0, -7.15, TEAL, 'Yours. Drink it from your bag for a burst of speed.')
  gear('roof-spring', 'buy a roof spring', -4.35, LEVEL.deck + 0.28, -1.58, GOLD, 'Yours. Wear it from your bag to bounce higher.')
  gear('valet-jet', 'buy a valet jetpack', 7.35, 0, 5.45, WHITE, 'Yours. Wear it from your bag to fly.')
  plot.enter(() => {
    locks()
    plot.pay(100, 'house chips')
    plot.say(hasJunk() ? 'The door sees every tyre and barrel, from this lot or the rest of the world. Drop it, or they fire if you go in.' : 'Walk in. House chips are on the house. Club games are free to play.', 5)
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
  post(-4.15, 0, 6.2, PINK, 1.1).sells('supercar-lap', () => takeLap(0), { reach: 1.3 })
  post(2.55, 0, 9.35, GOLD, 1.1).sells('suv-lap', () => takeLap(1), { reach: 1.3 })
  if (OPEN.laps) {
    words('Pink supercar lap', [-4.15, 1.2, 6.2], { size: 0.1 })
    words('Gold supercar lap', [2.55, 1.4, 9.35], { size: 0.1 })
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
  const tillShown = label([3.95, LEVEL.club + 0.52, -9.7], { size: 0.1, color: GOLD })
  const coinsFx = Array.from({ length: 1 }, () => plot.ball({ size: [0.09, 0.09, 0.09], color: GOLD, glow: 2.4, visible: false }))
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
    const n = Math.min(16, 2 * danceCombo)
    award(n, `dancing, x${danceCombo}`, p)
    plot.say(danceCombo > 4 ? `On fire: x${danceCombo}. ${n} coins.` : `On beat. x${danceCombo}, ${n} coins.`, 2)
    sound(danceCombo > 4 ? 'level-up' : 'hit', [0, LEVEL.club + 1.2, 0], 0.45)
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

  // Trade-style game screen: a dark panel that fills the third-person view, with the minigame drawn on it.
  const APP = { on: '', seat: [0, 0, 0], wall: [0, 0, 0] }
  const appWall = plot.box({ size: span([6.8, 3.38, 0.12]), color: '#07060c', glow: 0.2, solid: false, visible: false })
  const appFelt = plot.box({ size: span([2.2, 3.15, 0.05]), color: '#0b5a30', glow: 0.45, solid: false, visible: false })
  const appPad = pad(0, LEVEL.club, 0, 2.8, 2.2, 2)
  appPad.set({ visible: false })
  const openApp = (kind, seat, wall, yaw) => {
    APP.on = kind
    APP.seat = seat
    APP.wall = wall
    appWall.set({ visible: true, at: spot([wall[0], LEVEL.club + 0.12, wall[2]]), turn: [0, yaw, 0] })
    appFelt.set({
      visible: kind === 'pool',
      at: spot([wall[0], LEVEL.club + 0.5, wall[2] + (kind === 'pool' ? 0.09 : 0)]),
      turn: [0, yaw, 0],
    })
    appPad.set({ at: spot([seat[0], LEVEL.club, seat[2]]), visible: true })
  }
  const closeApp = () => {
    const was = APP.on
    APP.on = ''
    appWall.set({ visible: false })
    appFelt.set({ visible: false })
    appPad.set({ visible: false })
    if (was === 'darts' && dartboard) dartboard.set({ at: spot([8.685, LEVEL.club + 1.75, -7.1]), scale: 1 })
  }

  // Same as the engine's world slot machine (index.js z9): 5 coins a spin, cherry lemon gem bell 7,
  // pair 2, three 15/15/35/25/100, odds 1.5 / 1.5 / 55.7 / 36.9, reels stop one after another.
  const SLOT_COST = 5, SLOT_WAIT = 4, SLOT_SPIN = 1.6, SLOT_STEP = 0.35, SLOT_PAIR = 2
  const SLOT_X = [2.45, 3.95, 5.45]
  const SLOT_SYMS = [
    { face: 'CH', col: '#ff2d2d', three: 15, name: 'CHERRY' },
    { face: 'LM', col: '#ffe14a', three: 15, name: 'LEMON' },
    { face: 'DM', col: '#7ee7ff', three: 35, name: 'GEM' },
    { face: 'BL', col: '#ffc24a', three: 25, name: 'BELL' },
    { face: '7', col: '#ff2d6f', three: 50, name: 'SEVEN' },
  ]
  const slot = { i: -1, view: -1, from: -9, until: 0, idx: [0, 3, 4], stopped: [true, true, true], pay: 0, line: '' }
  const slotReels = SLOT_X.map(x => [-0.24, 0, 0.24].map(dx => box(x + dx - 0.09, LEVEL.club + 1.02, -10.5, x + dx + 0.09, LEVEL.club + 1.64, -10.47, { color: '#fff8ee', glow: 0.4, solid: false })))
  const slotFace = [0, 1, 2].map(() => {
    let thing = null, key = ''
    return (text, at, size = 0.16, color = '#e0182d') => {
      const k = text + at.join(',') + size + color
      if (k === key) return
      key = k
      if (thing) thing.remove()
      thing = words(text, at, { size, color, glow: 2.8 })
    }
  })
  let slotHud = null, slotHudKey = ''
  const slotShown = (text, i) => {
    const zoom = APP.on === 'slots'
    const x = zoom ? APP.seat[0] : 3.95
    const at = zoom ? [x, LEVEL.club + 3.08, APP.wall[2] + 0.16] : [3.95, LEVEL.club + 0.72, -9.7]
    const k = `${text}|${at.join(',')}|${zoom}`
    if (k === slotHudKey) return
    slotHudKey = k
    if (slotHud) slotHud.remove()
    slotHud = text ? words(text, at, zoom ? { size: 0.2, color: GOLD, glow: 3.4 } : { size: 0.12, color: GOLD }) : null
  }
  const slotReelAt = (i, k, zoom) => zoom
    ? spot([APP.wall[0] + (k - 1) * 1.45, LEVEL.club + 1.52, APP.wall[2] + 0.14])
    : spot([SLOT_X[i] + (k - 1) * 0.24, LEVEL.club + 1.33, -10.485])
  const slotFaceAt = (i, k, zoom) => zoom
    ? [APP.wall[0] + (k - 1) * 1.45, LEVEL.club + 1.55, APP.wall[2] + 0.22]
    : [SLOT_X[i] + (k - 1) * 0.24, LEVEL.club + 1.28, -10.42]
  const slotOpen = i => {
    const seat = [SLOT_X[i], LEVEL.club + 0.12, -9.35]
    openApp('slots', seat, [SLOT_X[i], LEVEL.club + 0.12, -10.18], 90)
  }
  const slotCabs = SLOT_X.map(x => model('files/slot.glb', [x, LEVEL.club, -10.85]))
  const pickSlot = () => {
    const u = Math.random() * 100
    if (u < 0.4) return { idx: [4, 4, 4], pay: 50, line: '777 JACKPOT' }
    if (u < 2) {
      const s = Math.floor(Math.random() * 4)
      return { idx: [s, s, s], pay: SLOT_SYMS[s].three, line: 'THREE OF A KIND' }
    }
    if (u < 40) {
      const a = Math.floor(Math.random() * 5), b = (a + 1 + Math.floor(Math.random() * 4)) % 5, k = Math.floor(Math.random() * 3)
      const idx = [a, a, a]; idx[k] = b
      return { idx, pay: SLOT_PAIR, line: 'PAIR' }
    }
    let idx
    do { idx = [0, 1, 2].map(() => Math.floor(Math.random() * 5)) } while (idx[0] === idx[1] || idx[1] === idx[2] || idx[0] === idx[2])
    return { idx, pay: 0, line: 'Nothing. Again.' }
  }
  const spinSlot = i => {
    if (plot.time - slot.from <= SLOT_WAIT) return
    const row = pickSlot(), x = SLOT_X[i]
    Object.assign(slot, { i, view: i, from: plot.time, until: plot.time + SLOT_SPIN + SLOT_STEP * 2 + 0.35, idx: row.idx, stopped: [false, false, false], pay: row.pay, line: row.line })
    slotOpen(i)
    slotShown('SPINNING', i)
    sound('lever', [x, LEVEL.club + 1.5, -10.5], 0.6)
    sound('reel', [x, LEVEL.club + 1.2, -10.7], 0.4)
    plot.after(SLOT_SPIN + SLOT_STEP * 2 + 0.3, () => {
      const at = [x, LEVEL.club + 1.15, -10.2]
      if (row.pay) {
        award(row.pay, row.line, at)
        slotShown(`${row.line}  +${row.pay}`, i)
      } else slotShown('NOTHING  ·  E SPIN', i)
      bindSlot()
    })
    bindSlot()
  }
  const bindSlot = () => {
    const ready = plot.time - slot.from > SLOT_WAIT
    slotCabs.forEach((cab, i) => {
      cab.set({ visible: APP.on !== 'slots' })
      cab.use('open slots', () => {
        slot.view = i
        slotOpen(i)
        slotShown('E SPIN  ·  PAIR 2  THREE 15-35  777 50', i)
        bindSlot()
      }, { reach: 2.2 })
    })
    if (APP.on === 'slots') {
      if (!ready) appPad.use('the reels are still running', () => {}, { reach: 2.4 })
      else appPad.use('spin', () => spinSlot(slot.view >= 0 ? slot.view : 1), { reach: 2.4 })
    }
  }
  bindSlot()
  slotShown('E to open. E to spin. Pair 2, three 15-35, 777 pays 50.')
  slot.idx.forEach((s, k) => slotFace[k](SLOT_SYMS[s].face, [SLOT_X[1] + (k - 1) * 0.24, LEVEL.club + 1.28, -10.42]))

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
  rule('DARTS match: 501, three darts a turn, finish on a double', 6.5, PINK)
  rule('POOL match: 8-ball. First pot is your group, then the 8.', 7.5, TEAL)
  rule('Leave, or take over 45 seconds on a turn, and you lose.', 8.5)

  // ---------------------------------------------------------------- Darts
  // The board is 1.2 m across. Positions on it are in millimetres of that, from its middle: x to the right, y up.
  const BOARD = { x: 8.62, y: LEVEL.club + 1.75, z: -7.1, order: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] }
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
  const dartScale = () => (APP.on === 'darts' ? 2.55 : 1)
  const onBoard = (x, y, out) => spot([BOARD.x - out, BOARD.y + y / 1000 * dartScale(), BOARD.z + x / 1000 * dartScale()])
  const OCHE = [7.72, LEVEL.club + 0.12, BOARD.z]
  const dartEye = () => {
    const seat = [BOARD.x - 1.15, LEVEL.club + 0.12, BOARD.z]
    openApp('darts', seat, [BOARD.x - 0.38, LEVEL.club + 0.12, BOARD.z], 0)
    dartboard.set({ at: spot([BOARD.x - 0.28, BOARD.y, BOARD.z]), scale: dartScale(), glow: 0.5 })
  }
  const dartZoom = () => !liftRide && (dg.mode === 'solo' || (dg.mode === 'match' && (dg.a === me || dg.b === me)))
  const cross = plot.ball({ size: [0.038, 0.038, 0.038], color: WHITE, glow: 5, visible: false })
  let dartFly = null
  const dartThings = Array.from({ length: 3 }, () => plot.cylinder({ size: [0.028, 0.22, 0.028], turn: [0, quarter, 90], color: WHITE, glow: 0.8, visible: false }))
  const dartLabel = label([8.28, LEVEL.club + 3.12, -7.1], { size: 0.16, turn: -90 })
  const dartRecord = label([8.28, LEVEL.club + 3.32, -7.1], { size: 0.12, color: GOLD, turn: -90 })
  const throwPad = pad(BOARD.x - 1.2, LEVEL.club, BOARD.z, 2.4, 2.2, 2.2)
  const dartStand = post(6.9, LEVEL.club, -5.8, WHITE)
  const GAMES = [
    { id: '501', name: '501' },
    { id: '301', name: '301' },
    { id: 'bull', name: 'first to bullseye' },
    { id: 'world', name: 'around the world' },
  ]
  const modePosts = [
    post(6.35, LEVEL.club, -5.45, GOLD),
    post(6.85, LEVEL.club, -5.45, PINK),
    post(7.35, LEVEL.club, -5.45, TEAL),
    post(7.85, LEVEL.club, -5.45, WHITE),
  ]
  modePosts.forEach(p => p.set({ visible: false }))
  const dartPosts = stakePosts(-5)
  const quiet = () => { const t = { set() { return t }, use() { return t } }; return t }
  const dartAction = OPEN.matches ? post(8.3, LEVEL.club, -6, PINK, 1.2) : quiet()
  const dg = { mode: 'off', game: '501', log: [], a: '', b: '', turn: '', left: 0, leftA: 0, leftB: 0, visit: 0, visitStart: 0, target: 1, n: 0, done: false, due: 0, queued: 0, until: 0, aim: 'spin', ang: 0, rad: 210, dirR: 1 }
  const dartDuel = duel('darts', 'darts', [6.6, -7.1], dartPosts, dartAction)
  const whoTurn = () => dg.turn
  const leftOf = who => (who === dg.a ? dg.leftA : dg.leftB)
  const setLeft = (who, n) => { if (who === dg.a) dg.leftA = n; else dg.leftB = n }
  const myThrow = () => !dg.done && dg.visit < 3 && (dg.mode === 'solo' || (dg.mode === 'match' && dartDuel.d.phase === 'play' && dg.turn === me))
  const dartPoint = () => [dg.rad * Math.sin(dg.ang), dg.rad * Math.cos(dg.ang)]
  let dartAimName = ''
  const dartAim = dt => {
    if (!myThrow() || dartFly) return
    if (dg.aim !== 'depth') dg.ang += dt * 1.12
    else {
      dg.rad += dt * 160 * dg.dirR
      if (dg.rad > 470) { dg.rad = 470; dg.dirR = -1 }
      if (dg.rad < 12) { dg.rad = 12; dg.dirR = 1 }
    }
    const name = hit(...dartPoint()).name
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
    if (dg.mode === 'match') dartDuel.tell('dart', { n: dg.n, x, y })
    landed(x, y)
  }
  const best = key => Number(plot.kept(key)) || 0
  const nextWorld = () => (dg.target > 20 ? 'bull' : String(dg.target))
  const dartShow = () => {
    const d = dartDuel.d, mine = myThrow()
    throwPad.set({ visible: mine })
    if (mine) {
      throwPad.use(dg.aim === 'depth' ? 'throw' : 'lock the line', tapDarts, { reach: 2.2 })
      if (APP.on === 'darts') appPad.use(dg.aim === 'depth' ? 'throw' : 'lock the line', tapDarts, { reach: 2.4 })
    }
    cross.set({ visible: mine })
    dartStand.set({ visible: OPEN.darts && !dartsTaken() })
    modePosts.forEach((p, i) => {
      p.set({ visible: dg.mode === 'pick' })
      if (dg.mode === 'pick') p.use(`play ${GAMES[i].name}`, () => beginSolo(GAMES[i]), { reach: 1.2 })
    })
    dartRecord(best('darts.501') ? `501 best: ${best('darts.501')} darts` : 'Darts best: —')
    if (!OPEN.darts && !OPEN.matches) return dartLabel('Darts: opening soon')
    const aimHit = mine ? hit(...dartPoint()).name : ''
    const aimBit = aimHit ? `  ·  ${dg.aim === 'depth' ? 'THROW' : 'AIM'} ${aimHit}` : ''
    if (dg.mode === 'pick') dartLabel('Pick: 501 · 301 · bullseye · around the world')
    else if (dg.mode === 'solo' || dg.mode === 'shown') {
      const dart = `dart ${dg.visit + 1} of 3`
      if (dg.game === 'bull') dartLabel(`Bullseye: first to the inner 50. ${dart}${aimBit}`)
      else if (dg.game === 'world') dartLabel(`Around the world: on ${nextWorld()}. ${dart}${aimBit}`)
      else dartLabel(`${dg.game}: ${dg.left} left. ${dart}${aimBit}`)
    } else if (dg.mode === 'match') {
      const turn = d.phase !== 'play' ? 'match over' : dg.turn === me ? 'your throw' : dg.turn === d.a ? 'pink to throw' : 'teal to throw'
      dartLabel(`${d.a === me ? 'You' : 'Pink'} ${dg.leftA} : ${dg.leftB} ${d.b === me ? 'You' : 'Teal'}, ${turn}${aimBit}`)
    } else dartLabel(d.phase === 'offer' ? `Challenge open: ${STAKES[d.stake]} coins each` : d.phase === 'pay' ? 'Match made: waiting for the stake' : d.phase === 'busy' ? 'A match is on' : best('darts.501') ? `House 501: ${best('darts.501')} darts` : '501, 301, bullseye or around the world')
  }
  const clearDarts = () => { dartFly = null; dartThings.forEach(t => t.set({ visible: false })) }
  const beginVisit = () => {
    dg.visit = 0
    dg.visitStart = dg.mode === 'match' ? leftOf(dg.turn) : dg.left
    dg.aim = 'spin'
    dg.rad = 210
    dg.dirR = 1
    clearDarts()
    dg.due = plot.time + 45
  }
  const dartWin = (who, msg) => {
    dg.done = true
    if (dg.mode === 'match') return dartDuel.finish(who)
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
    if (dg.mode === 'match') {
      dg.turn = dg.turn === dg.a ? dg.b : dg.a
      beginVisit()
      if (dg.turn === me) plot.say('Your throw. Three darts.', 3)
    } else beginVisit()
    dartShow()
  }
  const landed = (x, y) => {
    if (dg.done || dg.visit >= 3) return
    const who = dg.mode === 'match' ? dg.turn : me, h = hit(x, y)
    dg.log.push([x, y])
    dg.n++
    dg.visit++
    dg.due = plot.time + 45
    dartFly = { i: (dg.visit - 1) % 3, x, y, t0: plot.time, color: dg.mode !== 'match' ? WHITE : who === dg.a ? PINK : TEAL }
    dartThings[dartFly.i].set({ visible: true, color: dartFly.color, at: spot([BOARD.x - 0.7, LEVEL.club + 1.48, BOARD.z]) })
    sound('tick', [BOARD.x - 0.7, LEVEL.club + 1.4, BOARD.z], 0.4)
    const countdown = dg.game === '501' || dg.game === '301' || dg.mode === 'match'
    if (countdown) {
      const now = (dg.mode === 'match' ? leftOf(who) : dg.left) - h.pts
      if (now < 0 || now === 1 || (now === 0 && !h.dbl)) {
        if (dg.mode === 'match') setLeft(who, dg.visitStart)
        else dg.left = dg.visitStart
        if (who === me) plot.say(`Bust! ${h.name}. Back to ${dg.visitStart}.`, 3)
        return endVisit()
      }
      if (dg.mode === 'match') setLeft(who, now)
      else dg.left = now
      if (who === me) plot.say(now === 0 ? `${h.name}: game shot!` : `${h.name}: ${h.pts}. ${now} left.`, 2)
      if (now === 0) return dartWin(who, dg.mode === 'match' ? '' : `Game shot in ${dg.game}.`)
    } else if (dg.game === 'bull') {
      if (who === me) plot.say(h.pts === 50 ? 'Bullseye!' : `${h.name}. Inner bull to win.`, 2)
      if (h.pts === 50) return dartWin(who, 'Inner bullseye.')
    } else {
      const want = dg.target, got = want <= 20 ? h.n === want : h.n === 25
      if (got) {
        dg.target++
        if (who === me) plot.say(dg.target > 21 ? `Hit ${want === 21 ? 'bull' : want}. Around the world!` : `Hit ${want}. Next: ${nextWorld()}.`, 2)
        if (dg.target > 21) return dartWin(who, 'Around the world.')
      } else if (who === me) plot.say(`${h.name}. Still on ${nextWorld()}.`, 2)
    }
    if (dg.visit >= 3) endVisit()
    else dartShow()
  }
  /** Whether the board is in use, as this screen sees it: a solo game here, a match on, or this player about to start one. */
  const dartsTaken = () => { const d = dartDuel.d; return dg.mode !== 'off' || d.phase === 'play' || d.phase === 'busy' || (d.phase === 'pay' && (d.a === me || d.b === me)) }
  const beginSolo = game => {
    if (dg.mode !== 'pick') return
    dartDuel.withdraw()
    Object.assign(dg, { mode: 'solo', game: game.id, log: [], n: 0, done: false, target: 1, left: game.id === '301' ? 301 : game.id === '501' ? 501 : 0 })
    beginVisit()
    dartEye()
    const line = game.id === '501' || game.id === '301'
      ? `${game.name}: three darts a turn. Finish on a double. Bust if you go past or leave 1.`
      : game.id === 'bull'
        ? 'First to the inner bullseye. Three darts a turn. Outer bull does not win.'
        : 'Around the world: 1 through 20, then bull. Three darts a turn. Single, double or treble all count.'
    plot.say(`Darts on the screen. E locks the number, E throws. ${line}`, 7)
    dartShow()
  }
  const soloDarts = () => {
    if (dartsTaken()) { dg.queued++; return plot.say('Your game of darts starts as soon as the board is free.', 4) }
    dartDuel.withdraw()
    dg.mode = 'pick'
    dg.until = plot.time + 50
    dartEye()
    dartShow()
    plot.say('Paid. Pick 501, 301, first to bullseye, or around the world on the screen. Three darts a turn.', 6)
    dartDuel.show()
  }
  const dartsFree = () => { if (!dartsTaken() && dg.queued > 0) { dg.queued--; soloDarts() } }
  dartDuel.d.game = {
    busy: () => dg.mode === 'solo' || dg.mode === 'shown' || dg.mode === 'pick' || dg.queued > 0,
    begin: (a, b) => {
      Object.assign(dg, { mode: 'match', game: '501', log: [], a, b, turn: a, leftA: 501, leftB: 501, n: 0, done: false })
      beginVisit()
      if (a === me || b === me) { dartEye(); plot.say(`501. Three darts a turn, finish on a double. ${a === me ? 'You throw first.' : 'Your rival throws first.'}`, 5) }
    },
    clear: () => { if (dg.mode === 'match') { dg.mode = 'off'; dg.log = []; dg.done = false; clearDarts() } plot.after(0.1, dartsFree) },
    turn: whoTurn,
    deadline: () => dg.due,
    show: dartShow,
    hear: (m, id) => {
      const x = Math.round(Number(m.x)), y = Math.round(Number(m.y))
      if (m.t === 'dart' && dg.mode === 'match' && Number(m.n) === dg.n && id === dg.turn && Math.abs(x) <= 600 && Math.abs(y) <= 600) landed(x, y)
    },
  }
  throwPad.use('throw a dart', tapDarts, { reach: 1.8 })
  dartStand.use('play darts', soloDarts, { reach: 1.6 })
  dartStand.sells('darts-game', soloDarts, { reach: 1.6 })
  if (OPEN.darts) words('DARTS  free, or $PARTY', [6.9, LEVEL.club + 1.05, -5.8], { size: 0.09, turn: -90 })

  // ---------------------------------------------------------------- Pool
  // The table's own terms: x across, z along, metres from its middle. Ball 0 is the cue ball. 1–7 solids, 8 black, 9–15 stripes.
  const T = { x: 5.4, z: -3.7, y: LEVEL.club + 0.82, hw: 0.65, hl: 1.3, r: 0.05 }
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
  // North of the table, the side you pay from. You are already looking south at the cloth.
  // Place once when a game starts — not every frame.
  const poolEye = () => openApp('pool', [T.x, LEVEL.club + 0.12, T.z + T.hl + 0.85], [T.x, LEVEL.club + 0.12, T.z + T.hl + 0.22], 90)
  const poolZoom = () => !liftRide && (pg.mode === 'solo' || (pg.mode === 'match' && (pg.a === me || pg.b === me)))
  const FELT_W = 2.12, FELT_H = 3.08
  const poolOnApp = (x, z) => {
    const pz = T.z + T.hl + 0.56
    return [T.x + (x / T.hw) * (FELT_W / 2), LEVEL.club + 0.58 + ((z + T.hl) / (2 * T.hl)) * FELT_H, pz]
  }
  const poolLabel = label([T.x, LEVEL.club + 3.22, T.z + T.hl + 0.58], { size: 0.13 })
  const poolRecord = label([T.x, LEVEL.club + 3.4, T.z + T.hl + 0.58], { size: 0.1, color: GOLD })
  const shootPad = pad(T.x, LEVEL.club, T.z + 0.35, 1.8, 2.4, 4.2)
  const poolStand = post(6.9, LEVEL.club, -2.15, WHITE)
  const poolPosts = stakePosts(-2.3)
  const poolAction = OPEN.matches ? post(8.3, LEVEL.club, -3.3, TEAL, 1.2) : quiet()
  const pg = { mode: 'off', balls: [], a: '', b: '', turn: '', group: 0, ga: 0, gb: 0, pots: [0, 0], shots: 0, down: 0, step: 'aim', angle: 0, from: 0, due: 0, rolling: false, shooter: '', queued: 0, until: 0, was: [] }
  const poolDuel = duel('pool', 'pool', [T.x, T.z], poolPosts, poolAction)
  const groupOf = i => (i >= 1 && i <= 7 ? 1 : i >= 9 ? 2 : 0)
  const gName = g => (g === 1 ? 'SOLIDS' : g === 2 ? 'STRIPES' : 'OPEN TABLE')
  const drawBalls = () => {
    let stack = 0
    const app = APP.on === 'pool'
    pg.balls.forEach((b, i) => {
      if (app) {
        if (b.in && i) {
          ballThings[i].set({ visible: true, scale: 1.8, at: spot([T.x - FELT_W / 2 + 0.12 + stack * 0.16, LEVEL.club + 3.05, T.z + T.hl + 0.56]) })
          stack++
          return
        }
        if (!i && b.in) return ballThings[0].set({ visible: false })
        const [px, py, pz] = poolOnApp(b.x, b.z)
        return ballThings[i].set({ visible: !b.in, scale: 2.2, at: spot([px, py, pz]) })
      }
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
    Object.assign(pg, { shots: 0, down: 0, pots: [0, 0], group: 0, ga: 0, gb: 0, rolling: false, step: 'aim', angle: 0, was: [] })
    drawBalls()
  }
  const myShot = () => !pg.rolling && (pg.mode === 'solo' || (pg.mode === 'match' && poolDuel.d.phase === 'play' && pg.turn === me))
  const power = () => { const u = ((plot.time - pg.from) * 0.9) % 2; return Math.max(0.08, u < 1 ? u : 2 - u) }
  const hudBalls = () => {
    const sol = [1, 2, 3, 4, 5, 6, 7].filter(i => !pg.balls[i]?.in).join(' ') || '—'
    const str = [9, 10, 11, 12, 13, 14, 15].filter(i => !pg.balls[i]?.in).join(' ') || '—'
    return `SOLIDS ${sol}   STRIPES ${str}`
  }
  const poolShow = () => {
    const d = poolDuel.d, mine = myShot()
    if (mine) {
      shootPad.use(pg.step === 'aim' ? 'lock aim' : 'set power', press, { reach: 2.4 })
      if (APP.on === 'pool') appPad.use(pg.step === 'aim' ? 'lock aim' : 'set power', press, { reach: 2.4 })
    }
    shootPad.set({ visible: mine })
    cue.set({ visible: mine })
    ghost.set({ visible: mine })
    aimLine.set({ visible: mine })
    powerRail.set({ visible: mine })
    powerFill.set({ visible: mine })
    poolStand.set({ visible: OPEN.pool && !poolTaken() })
    poolRecord(best('pool.best') ? `8-ball best: ${best('pool.best')} shots` : '8-ball best: —')
    if (!OPEN.pool && !OPEN.matches) return poolLabel('Pool: opening soon')
    if (pg.mode === 'solo' || pg.mode === 'shown') poolLabel(`${hudBalls()}  ·  ${gName(pg.group)}  ·  ${pg.shots} shots${mine ? (pg.step === 'aim' ? '  ·  E LOCK' : '  ·  E SHOOT') : ''}`)
    else if (pg.mode === 'match') {
      const turn = d.phase !== 'play' ? 'match over' : pg.turn === me ? 'your shot' : pg.turn === d.a ? 'pink to shoot' : 'teal to shoot'
      poolLabel(`${d.a === me ? 'You' : 'Pink'} ${gName(pg.ga)}  ·  ${d.b === me ? 'You' : 'Teal'} ${gName(pg.gb)}  ·  ${turn}`)
    } else poolLabel(d.phase === 'offer' ? `Challenge open: ${STAKES[d.stake]} coins each` : d.phase === 'pay' ? 'Match made: waiting for the stake' : d.phase === 'busy' ? 'A match is on' : best('pool.best') ? `House 8-ball: ${best('pool.best')} shots` : '8-ball: first pot is your group, then the 8')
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
      if (closing > 0) { const bump = closing * 0.975; a.vx -= nx * bump; a.vz -= nz * bump; b.vx += nx * bump; b.vz += nz * bump }
    }
    return moving
  }
  const strike = (angle, strength, who) => {
    const speed = 1.2 + 4.3 * strength / 1000, c = pg.balls[0]
    c.vx = Math.sin(angle / 1000) * speed; c.vz = Math.cos(angle / 1000) * speed
    Object.assign(pg, { rolling: true, shooter: who, step: 'roll', was: pg.balls.map(b => b.in) })
    sound('hit', [T.x + c.x, T.y, T.z + c.z], 0.5)
    poolShow()
  }
  function press() {
    if (!myShot()) return
    if (pg.step === 'aim') { pg.step = 'power'; pg.from = plot.time; plot.say('Aim locked. E again while the bar is where you want it.', 3); return poolShow() }
    const angle = Math.round(pg.angle * 1000), strength = Math.round(power() * 1000)
    if (pg.mode === 'match') poolDuel.tell('shot', { n: pg.shots, a: angle, p: strength })
    strike(angle, strength, me)
  }
  const roomAt = (x, z, skip) => pg.balls.every((b, i) => i === skip || b.in || Math.hypot(b.x - x, b.z - z) > T.r * 2 + 0.005)
  const respot = (i, z0) => {
    const b = pg.balls[i], spots = i ? [[RACK[i][0], RACK[i][1]], [0, 0.5], [0, 0], [0.12, 0], [-0.12, 0]] : [[0, z0 ?? -0.78], [0.12, -0.78], [-0.12, -0.78], [0.24, -0.78], [-0.24, -0.78], [0.36, -0.78], [-0.36, -0.78]]
    const at = spots.find(([x, z]) => roomAt(x, z, i)) || spots[0]
    b.in = false; b.vx = b.vz = 0; b.x = at[0]; b.z = at[1]
  }
  const shooterGroup = who => (pg.mode === 'match' ? (who === pg.a ? pg.ga : pg.gb) : pg.group)
  const assignGroup = (who, g) => {
    if (pg.mode === 'match') {
      if (who === pg.a) { pg.ga = g; pg.gb = g === 1 ? 2 : 1 }
      else { pg.gb = g; pg.ga = g === 1 ? 2 : 1 }
    } else pg.group = g
  }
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
    const mineIn = g === 1 ? solids.length : g === 2 ? stripes.length : solids.length + stripes.length
    const clearBefore = g && [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].every(i => groupOf(i) !== g || was[i])
    if (pg.mode === 'solo') {
      if (eightIn && pg.shots === 1) {
        plot.say('The 8 went down on the break. It is back on the spot.', 4)
        return nextShot()
      }
      if (eightIn) {
        if (clearBefore && !cueIn) return endSoloRack(true, '8-ball. You win.')
        return endSoloRack(false, cueIn ? 'Cue ball in on the 8. You lose.' : 'The 8 went down too soon. You lose.')
      }
      if (cueIn && who === me) plot.say('Cue ball in. It is back behind the line.', 3)
      if (!pg.group && !cueIn) {
        if (solids.length && !stripes.length) { assignGroup(who, 1); if (who === me) plot.say('You are SOLIDS. Clear 1 to 7, then the 8.', 4) }
        else if (stripes.length && !solids.length) { assignGroup(who, 2); if (who === me) plot.say('You are STRIPES. Clear 9 to 15, then the 8.', 4) }
      }
      if (pg.shots >= 40) return endSoloRack(false, `That was 40 shots. ${pg.down} down.`)
      return nextShot()
    }
    const d = poolDuel.d, other = who === d.a ? d.b : d.a
    if (eightIn && pg.shots === 1) {
      if (pg.turn === me) plot.say('The 8 went down on the break. It is back. Your shot.', 3)
      return nextShot()
    }
    if (eightIn) {
      return poolDuel.finish(clearBefore && !cueIn ? who : other)
    }
    if (!g && !cueIn) {
      if (solids.length && !stripes.length) { assignGroup(who, 1); if (who === me) plot.say('You are SOLIDS. They are stripes.', 4) }
      else if (stripes.length && !solids.length) { assignGroup(who, 2); if (who === me) plot.say('You are STRIPES. They are solids.', 4) }
    }
    if (pg.shots >= 60) return poolDuel.finish('draw')
    if (!mineIn || cueIn) pg.turn = other
    if (pg.turn === me) plot.say(cueIn ? 'Their cue ball went down. Your shot.' : mineIn ? 'Potted. Shoot again.' : 'Your shot.', 3)
    nextShot()
  }
  const validTable = b => Array.isArray(b) && b.length === 32 && b.every(n => Number.isInteger(n) && Math.abs(n) <= 9999)
  const poolTaken = () => { const d = poolDuel.d; return pg.mode !== 'off' || d.phase === 'play' || d.phase === 'busy' || (d.phase === 'pay' && (d.a === me || d.b === me)) }
  const soloPool = () => {
    if (poolTaken()) { pg.queued++; return plot.say('Your game of pool starts as soon as the table is free.', 4) }
    poolDuel.withdraw()
    pg.mode = 'solo'
    rack()
    poolEye()
    plot.say('8-ball on the screen. White line is aim, ghost is the first ball. E locks, E shoots. Right bar is power. First pot is solids or stripes, then the 8.', 8)
    nextShot()
    poolDuel.show()
  }
  const poolFree = () => { if (!poolTaken() && pg.queued > 0) { pg.queued--; soloPool() } }
  poolDuel.d.game = {
    busy: () => pg.mode === 'solo' || pg.mode === 'shown' || pg.queued > 0,
    begin: (a, b) => { Object.assign(pg, { mode: 'match', a, b, turn: a }); rack(); if (a === me || b === me) { poolEye(); plot.say(`8-ball. First pot is your group, then the 8. ${a === me ? 'You break.' : 'Your rival breaks.'}`, 5) } nextShot() },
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
  poolStand.use('play 8-ball', soloPool, { reach: 1.6 })
  poolStand.sells('pool-game', soloPool, { reach: 1.6 })
  if (OPEN.pool) words('8-BALL  free, or $PARTY', [6.9, LEVEL.club + 1.05, -2.15], { size: 0.09, turn: -90 })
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
        pg.angle = (pg.angle + (fine ? 0.22 : 0.72) * dt) % TAU
      }
      let reach = 2.4
      pg.balls.forEach((b, i) => {
        if (!i || b.in) return
        const ox = b.x - c.x, oz = b.z - c.z, proj = ox * dx + oz * dz
        if (proj < 0.08) return
        const perp = Math.hypot(ox - dx * proj, oz - dz * proj)
        if (perp < T.r * 2 && proj < reach) reach = Math.max(0.16, proj - T.r * 2)
      })
      const gx = c.x + dx * (reach + T.r), gz = c.z + dz * (reach + T.r)
      const pwr = pg.step === 'power' ? power() : 0.08
      if (APP.on === 'pool') {
        const a = poolOnApp(c.x, c.z), b = poolOnApp(gx, gz)
        const lx = b[0] - a[0], ly = b[1] - a[1], len = Math.max(0.2, Math.hypot(lx, ly))
        const ang = Math.atan2(ly, lx) * 180 / Math.PI
        ghost.set({ at: spot(b), color: WHITE, glow: 4.4, scale: 2.4, visible: true })
        aimLine.set({
          at: spot([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] + 0.03]),
          turn: [0, 90, ang],
          scale: [2.4, 2.4, len],
          glow: pg.step === 'aim' ? 4.6 : 2.8,
          color: pg.step === 'aim' ? WHITE : GOLD,
          visible: true,
        })
        const rail = [T.x + FELT_W / 2 + 0.32, LEVEL.club + 0.58, T.z + T.hl + 0.56]
        powerRail.set({ at: spot(rail), visible: true, scale: [1.4, 1.15, 1.4] })
        powerFill.set({
          at: spot([rail[0], rail[1] + 1.16 * pwr, rail[2] + 0.02]),
          color: pwr > 0.78 ? '#ff2d2d' : pwr > 0.42 ? GOLD : '#7CFF6B',
          glow: pwr > 0.78 ? 4.6 : 3.6,
          visible: true,
        })
        const back = poolOnApp(c.x - dx * (0.12 + 0.35 * pwr), c.z - dz * (0.12 + 0.35 * pwr))
        cue.set({ at: spot(back), turn: [0, 90, ang], scale: [1.2, 1.2, 0.9], visible: true, glow: 0.6 })
      } else {
        const yaw = pg.angle * 180 / Math.PI + quarter
        ghost.set({ at: spot([T.x + gx, T.y + 0.014, T.z + gz]), color: WHITE, glow: 4, scale: 1, visible: true })
        const mid = reach / 2
        aimLine.set({ at: spot([T.x + c.x + dx * mid, T.y + 0.016, T.z + c.z + dz * mid]), turn: [0, yaw, 0], scale: [1, 1, Math.max(0.18, reach)], glow: pg.step === 'aim' ? 4.4 : 2.6, color: pg.step === 'aim' ? WHITE : GOLD })
        const railX = T.x - T.hw - 0.22, railZ = T.z + 0.2
        powerRail.set({ at: spot([railX, T.y + 0.08, railZ]), visible: true })
        powerFill.set({
          at: spot([railX, T.y + 0.08 - 0.58 + 1.16 * pwr, railZ]),
          color: pwr > 0.78 ? '#ff2d2d' : pwr > 0.42 ? GOLD : '#7CFF6B',
          glow: pwr > 0.78 ? 4.4 : 3.4,
          visible: true,
        })
        const long = 1.18, gap = pg.step === 'power' ? 0.08 + 0.42 * pwr : 0.08, out = gap + long / 2
        cue.set({ at: spot([T.x + c.x - dx * out, T.y + 0.03, T.z + c.z - dz * out]), turn: [0, yaw, 0], scale: [1, 1, long / 1.35], color: '#5c3a22', glow: 0.5, visible: true })
      }
    } else {
      ghost.set({ visible: false }); aimLine.set({ visible: false }); powerFill.set({ visible: false }); powerRail.set({ visible: false }); cue.set({ visible: false })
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
    if (dg.mode === 'pick' && plot.time > dg.until) beginSolo(GAMES[0])
    if (dg.mode === 'shown' && plot.time > dg.until) { dg.mode = 'off'; dg.log = []; clearDarts(); if (APP.on === 'darts') closeApp(); dartDuel.show(); dartsFree() }
    if (pg.mode === 'shown' && plot.time > pg.until) { pg.mode = 'off'; rack(); if (APP.on === 'pool') closeApp(); poolDuel.show(); poolFree() }
    const [name, from, to] = CHANNELS[channel()]
    showing(name)
    screen.set({ color: blend(from, to, 0.5 + 0.5 * Math.sin(plot.time * 0.8)) })
    playing(`Now playing: ${TRACKS[track()]}`)
    tillShown(`Till ${Math.floor(Number(plot.till) || 0)} coins`)
  })
  dartDuel.show(); poolDuel.show()
  plot.frame(dt => {
    const p = here(), t = plot.time
    for (const r of rounds) { r.left -= dt; if (r.left <= 0) { r.left = r.seconds; r.fn() } }
    drive()
    if (carrying && p) {
      carrying.mesh.set({ at: spot([p[0], p[1] + 2.05 + carrying.lift, p[2]]), visible: true })
    }
    if (hasJunk() && p) faceGuards(p)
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
    if (!p) {
      if (cabMenu) setCabMenu(false, FLOORS[Math.max(0, floor)].y)
      if (flight.on) { flight.on = false; chute.set({ visible: false }) }
      return
    }
    if (hasJunk()) {
      if ((inHall(p) || inDoor(p)) && t > shotAt + 1.6) bang()
      else if (inYard(p) && !warned) {
        warned = true
        aimed = true
        plot.say('LEAVE. Drop the tyre or barrel. One step inside and they fire.', 4)
        sound('tick', [-2.55, 1.4, 3.15], 0.5)
      }
    } else {
      warned = false
      aimed = false
    }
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
      const live = slot.i
      const spinT = t - slot.from
      const spinningNow = live >= 0 && spinT >= 0 && spinT < SLOT_SPIN + SLOT_STEP * 2 + 0.4
      if (APP.on === 'slots' && !spinningNow && Math.hypot(p[0] - APP.seat[0], p[2] - APP.seat[2]) > 3.2) {
        slot.view = -1
        closeApp()
        slotShown('E to open. E to spin. Pair 2, three 15-35, 777 pays 50.')
        bindSlot()
      }
      const cab = slot.view >= 0 ? slot.view : live >= 0 ? live : -1
      const zoom = APP.on === 'slots'
      slotReels.forEach((row, i) => {
        const on = zoom && i === cab
        row.forEach((r, k) => {
          const stopAt = SLOT_SPIN + SLOT_STEP * k
          const spinning = i === live && spinT >= 0 && spinT < stopAt
          if (i === live && !slot.stopped[k] && spinT >= stopAt) {
            slot.stopped[k] = true
            sound('reel-stop', [SLOT_X[i], LEVEL.club + 1.2, -10.7], 0.5)
          }
          const flash = SLOT_SYMS[(Math.floor(t * 14) + k) % 5]
          const sym = spinning ? flash : SLOT_SYMS[i === live ? slot.idx[k] : (Math.floor(t * 2) + i + k) % 5]
          r.set({
            at: slotReelAt(i, k, on),
            scale: on ? [7.2, 1.85, 8] : 1,
            visible: !zoom || on,
            color: spinning ? flash.col : sym.col,
            glow: spinning ? 4.4 : on ? 3 : 0.8,
          })
        })
      })
      slotFace.forEach((show, k) => {
        const i = cab >= 0 ? cab : 1
        const stopAt = SLOT_SPIN + SLOT_STEP * k
        const spinning = live >= 0 && spinT >= 0 && spinT < stopAt
        const flash = SLOT_SYMS[(Math.floor(t * 14) + k) % 5]
        const sym = spinning ? flash : SLOT_SYMS[slot.idx[k]]
        show(sym.face, slotFaceAt(i, k, zoom), zoom ? 0.42 : 0.16, spinning ? flash.col : sym.col)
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
    if (floor === 0) {
      lightShow()
      dartAim(dt)
      if ((myThrow() || dartFly) && !liftRide) {
        const [x, y] = dartFly ? [dartFly.x, dartFly.y] : dartPoint()
        const s = (dartFly ? 0.7 : dg.aim === 'depth' ? 1.5 + 0.18 * Math.sin(t * 9) : 1.2) * dartScale()
        cross.set({ at: onBoard(x, y, 0.06), scale: s, glow: 5, color: dg.aim === 'depth' ? GOLD : WHITE, visible: true })
      } else if (!myThrow()) cross.set({ visible: false })
      if (dartFly) {
        const u = Math.min(1, (t - dartFly.t0) / 0.32)
        const from = spot([BOARD.x - 0.7, LEVEL.club + 1.48, BOARD.z]), to = onBoard(dartFly.x, dartFly.y, 0)
        dartThings[dartFly.i].set({ at: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u] })
        if (u >= 1) { dartFly = null; sound('hit', [BOARD.x, BOARD.y, BOARD.z], 0.55) }
      }
      playPool(dt)
    }
  })
}
