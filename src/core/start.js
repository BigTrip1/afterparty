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
  /** A thing that is told only what is new: the place, turn, colour or glow it has already is not sent again, however often it is asked for.
   *  Closer than SLACK is the same. painted: false for models and the ad board, whose own paint the game never tints or lights, so that is not sent. */
  const SLACK = { at: 0.002, turn: 0.15, scale: 0.003, glow: 0.03, opacity: 0.01 }
  const same = (k, a, b) => {
    if (a === b) return true
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < (SLACK[k] || 1e-6)
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((n, i) => Math.abs(n - b[i]) < (SLACK[k] || 1e-6))
  }
  const thrifty = (thing, look = {}, painted = true) => {
    const had = { visible: true, opacity: 1, scale: 1, ...look }, raw = thing.set
    let dull = look.color === undefined || look.glow === undefined
    thing.set = o => {
      const out = {}
      let any = false
      for (const k in o) {
        if (o[k] === undefined || (!painted && (k === 'glow' || k === 'color' || k === 'opacity' || k === 'fit'))) continue
        if (!same(k, had[k], o[k])) { had[k] = out[k] = o[k]; any = true }
      }
      if (painted && o.glow !== undefined && (dull || out.color !== undefined)) { had.glow = out.glow = o.glow; any = true } // a glow is in the colour the thing had when it was sent
      if (out.color !== undefined) dull = out.glow === undefined
      else if (out.glow !== undefined) dull = false
      if (any) raw(out)
      return thing
    }
    return thing
  }
  const made = {
    box: o => thrifty(plot.box(o), o), ball: o => thrifty(plot.ball(o), o), cylinder: o => thrifty(plot.cylinder(o), o), cone: o => thrifty(plot.cone(o), o),
    model: (file, o) => thrifty(plot.model(file, o), o, false), words: (text, o) => thrifty(plot.words(text, o), o, false), screen: o => thrifty(plot.screen(o), o, false),
  }
  /** True so many times a second, for what need not move in every picture. */
  const beat = hz => { let next = 0; return t => { if (t < next && next - t < 1) return false; next = t + 1 / hz - 0.004; return true } }
  /** A box from its lowest corner to its highest. */
  const box = (x0, y0, z0, x1, y1, z1, look = {}) => made.box({ at: spot([(x0 + x1) / 2, y0, (z0 + z1) / 2]), size: span([x1 - x0, y1 - y0, z1 - z0]), ...look })
  /** A box about a spot on the floor: unseen unless it is given a look, for the things E works on. */
  const pad = (x, y, z, w, h, d, look = {}) => box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, { opacity: 0, solid: false, ...look })
  /** A lit post to press E at. */
  const post = (x, y, z, color, high = 1) => pad(x, y, z, 0.2, high, 0.2, { opacity: 1, color, glow: 1.3 })
  const model = (file, at = [0, 0, 0], look = {}) => made.model(file, { ...look, at: spot(at), turn: [0, (look.turn ?? 0) + quarter, 0] })
  const words = (text, at, look = {}) => made.words(text, { ...look, at: spot(at), turn: [0, (look.turn ?? 0) + quarter, 0] })
  /** Words to read from both sides of a dark board. */
  const bothSides = (text, [x, y, z], look = {}, way = 1) => {
    const half = text.length * look.size * 0.24 + 0.1, mid = z + 0.03 * way
    box(x - half, y - look.size, mid - 0.015, x + half, y + look.size, mid + 0.015, { color: '#141018' })
    words(text, [x, y, z], { ...look, turn: way > 0 ? 180 : 0 })
    words(text, [x, y, z + 0.06 * way], { ...look, turn: way > 0 ? 0 : 180 })
  }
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
  // Preview is always plot 1. Live is plot 13, so this is dead once pushed. Do not turn it on for the live id.
  const DEV = plot.id === 1
  const buy = (id, o) => (DEV ? o : { item: id, ...o })
  /** Stands in for thing.sells(id, fn, o) while that thing is not on sale: its stand is put away. */
  const soon = thing => thing.set({ visible: false })
  // A name for this screen, this visit only. Used in the visitor book. Never a wallet.
  const me = Math.random().toString(36).slice(2, 10)

