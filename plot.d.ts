// What plot.js is given. The same as the game's: game/src/core/plots/sandbox.ts.
export type V3 = [number, number, number]
export interface Look { at?: V3; turn?: V3; scale?: number | V3; color?: string; glow?: number; opacity?: number; visible?: boolean; metal?: number; rough?: number }
/** metal and rough, 0 to 1, are for shapes: metal 1 mirrors the sky, rough 0 is polished and 0.8 is the usual. shadow: false, and it casts none.
 *  picture: one of your own, 'files/brick.png', on every side; tile: how many metres one covers, over and over; holes: what is see-through in it is cut out. */
export interface ShapeOptions extends Look { size?: V3; solid?: boolean; shadow?: boolean; picture?: string; tile?: number; holes?: boolean }
export interface ModelOptions extends Look { fit?: number; solid?: boolean; shadow?: boolean }
/** outline: corners, across and up in metres, cut out as thick as depth. Or profile: how far out and how high, turned round like a pot, in `around` steps. */
export interface FormOptions extends Look { outline?: [number, number][]; depth?: number; profile?: [number, number][]; around?: number; solid?: boolean; shadow?: boolean; picture?: string; tile?: number }
export type Ease = 'line' | 'in' | 'out' | 'soft' | 'bounce'
export type Effect = 'sparks' | 'embers' | 'fire' | 'smoke' | 'dust' | 'splash' | 'sparkle' | 'magic' | 'leaves' | 'confetti'
/** on: a thing of yours it stays with. color, to: at first and at the end. rate: specks a second. area: how wide a spot they come from. up: how hard they rise. */
export interface EffectOptions { at?: V3; on?: { id: number }; color?: string; to?: string; rate?: number; size?: number; speed?: number; area?: number; up?: number; life?: number }
export interface BurstOptions extends Omit<EffectOptions, 'on' | 'rate'> { count?: number }
/** A sound that goes on until it is stopped. */
export interface Loop { volume(v: number): Loop; stop(): void }
/** A part of the plot that knows whether the player is in it. */
export interface Zone { readonly inside: boolean; remove(): void }
export interface WordsOptions extends Look { size?: number; font?: string }
export interface ScreenOptions extends Look { size?: [number, number]; pixels?: [number, number] }
export type View = 'first' | 'third' | { at: V3; look: V3; fov?: number; lock?: boolean } | { follow: V3; fov?: number } | null
export type Key = 'up' | 'down' | 'left' | 'right' | 'jump' | 'use' | 'fire' | 'escape' | 'move' | 'stick'
/** A key or a tap. screen: the id of the screen they sit at; at: the pixel tapped on it; hit: the id of your thing a fire hit; point: where.
 *  hud: on your open hud, with at in its pixels; finger: which pointer, 0 the mouse or the first finger; for move, by is how far since the
 *  last one, down whether it is pressed, and from where that press began. stick: the free stick of plot.pad, at [across, down], each -1 to 1. */
export interface Press { key: Key; down: boolean; screen?: number; at?: [number, number]; hit?: number | null; point?: V3 | null; hud?: true; finger?: number; from?: [number, number]; by?: [number, number] }
export interface Thing {
  readonly id: number
  set(look: Look): Thing
  play(animation: string, once?: boolean): Thing
  /** The game moves it for you, smoothly and at no cost to your code. A solid box carries whoever stands on it. loop: there and back, in step for everyone. */
  glide(to: Look, seconds: number, o?: { ease?: Ease; loop?: boolean; then?: () => void }): Thing
  /** So many degrees a second round x, y and z. */
  spin(degrees: V3): Thing
  bob(metres: number, seconds?: number): Thing
  /** Along a round line through these points: round and round, or once with loop: false. face: its front goes first. */
  path(points: V3[], seconds: number, o?: { loop?: boolean; face?: boolean; then?: () => void }): Thing
  /** Whatever the game was doing with it ends. */
  stay(): Thing
  use(does: string, fn?: () => void, o?: { reach?: number; price?: number; item?: string }): Thing
  /** Sell something from the shop in plot.json for $PARTY. fn runs once it is paid. */
  sells(item: string, fn?: (prize?: string) => void, o?: { reach?: number }): Thing
  loaded(fn: (size: V3, animations: string[]) => void): Thing
  remove(): void
}
/** A screen you draw on: draw on ctx, then show(). With use, E sits the player down at it. */
export interface Screen extends Thing {
  readonly canvas: OffscreenCanvas | null
  readonly ctx: OffscreenCanvasRenderingContext2D | null
  readonly width: number
  readonly height: number
  show(): Screen
  opened(fn: (on: boolean) => void): Screen
  close(): void
}
/** A canvas of your own over the whole game: draw on ctx, then show(). open() pops it up after the player's E; Esc or the game's × closes it. */
export interface Hud {
  readonly canvas: OffscreenCanvas | null
  readonly ctx: OffscreenCanvasRenderingContext2D | null
  readonly width: number
  readonly height: number
  readonly on: boolean
  open(): Hud
  show(): Hud
  opened(fn: (on: boolean) => void): Hud
  close(): void
}
/** A row of plot.menu. note: a line under its name; picture: one of your own images; off: shown, but not to be picked now. */
export interface Row { label: string; note?: string; picture?: string; off?: boolean }
export interface Plot {
  readonly id: number; readonly size: V3; readonly name: string; readonly time: number
  readonly me: { at: V3 | null; inside: boolean; tall: boolean; touch: boolean }
  box(o?: ShapeOptions): Thing; ball(o?: ShapeOptions): Thing; cylinder(o?: ShapeOptions): Thing; cone(o?: ShapeOptions): Thing
  /** wedge: a ramp, low in front (+z); ring: a hoop standing up; tube: a pipe, open at both ends; dome: half a ball. */
  wedge(o?: ShapeOptions): Thing; ring(o?: ShapeOptions): Thing; tube(o?: ShapeOptions): Thing; dome(o?: ShapeOptions): Thing; pyramid(o?: ShapeOptions): Thing
  form(o: FormOptions): Thing
  model(file: string, o?: ModelOptions): Thing
  words(text: string, o?: WordsOptions): Thing
  lamp(o?: { at?: V3; color?: string; reach?: number; strength?: number }): Thing
  effect(kind: Effect, o?: EffectOptions): Thing
  burst(kind: Effect, o?: BurstOptions): void
  sound(name: string, o?: { at?: V3; volume?: number }): void
  loop(name: string, o?: { at?: V3; volume?: number; reach?: number; rate?: number }): Loop
  zone(o: { at: V3; size: V3 }, on?: { enter?: () => void; leave?: () => void }): Zone
  say(text: string, seconds?: number): void
  push(speed: V3): void
  place(at: V3): void
  view(how: View): void
  screen(o?: ScreenOptions): Screen
  hud(o?: { pixels?: [number, number]; back?: string | null }): Hud
  choose(title: string, options: string[], pick: (i: number) => void): void
  menu(title: string | null, rows?: (string | Row)[], pick?: (i: number) => void): void
  charge(coins: number, what: string, done: (ok: boolean) => void): void
  draw(name: string, done: (r: { ok: boolean; prize: string; coins: number; why: string }) => void, o?: { show?: number }): void
  stat(label: string, value: string | number | null): void
  meter(label: string, fraction: number | null, text?: string): void
  hold(on: boolean): void
  input(fn: (e: Press) => void, o?: { fire?: string }): void
  pad(o: { stick?: boolean | 'free'; buttons?: { key: Key; label?: string }[] } | null): void
  picture(file: string, fn: (bitmap: ImageBitmap | null) => void): void
  font(font: string, fn: (family: string | null) => void): void
  using(item: string): boolean
  act(move: string): void
  every(seconds: number, fn: () => void): () => void
  after(seconds: number, fn: () => void): () => void
  frame(fn: (dt: number) => void): void
  enter(fn: () => void): void
  leave(fn: () => void): void
  keep(key: string, value: unknown): void
  kept<T = unknown>(key: string): T | undefined
  owns(item: string): boolean
  readonly till: number
  pay(coins: number, why?: string, done?: (ok: boolean) => void): void
  changed(fn: (key: string, value: unknown) => void): void
  send(data: unknown): void
  heard(fn: (data: unknown) => void): void
}
