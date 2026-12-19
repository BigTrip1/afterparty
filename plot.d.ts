// What plot.js is given. The same as the game's: game/src/core/plots/sandbox.ts.
export type V3 = [number, number, number]
export interface Look { at?: V3; turn?: V3; scale?: number | V3; color?: string; glow?: number; opacity?: number; visible?: boolean }
export interface ShapeOptions extends Look { size?: V3; solid?: boolean }
export interface ModelOptions extends Look { fit?: number; solid?: boolean }
export interface WordsOptions extends Look { size?: number }
export interface ScreenOptions extends Look { size?: [number, number]; pixels?: [number, number] }
export type View = 'first' | 'third' | { at: V3; look: V3; fov?: number; lock?: boolean } | { follow: V3; fov?: number } | null
export type Key = 'up' | 'down' | 'left' | 'right' | 'jump' | 'use' | 'fire' | 'escape' | 'move'
/** A key or a tap. screen: the id of the screen they sit at; at: the pixel tapped on it; hit: the id of your thing a fire hit; point: where.
 *  hud: on your open hud, with at in its pixels; finger: which pointer, 0 the mouse or the first finger; for move, by is how far since the
 *  last one, down whether it is pressed, and from where that press began. */
export interface Press { key: Key; down: boolean; screen?: number; at?: [number, number]; hit?: number | null; point?: V3 | null; hud?: true; finger?: number; from?: [number, number]; by?: [number, number] }
export interface Thing {
  readonly id: number
  set(look: Look): Thing
  play(animation: string, once?: boolean): Thing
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
export interface Plot {
  readonly id: number; readonly size: V3; readonly name: string; readonly time: number
  readonly me: { at: V3 | null; inside: boolean; tall: boolean }
  box(o?: ShapeOptions): Thing; ball(o?: ShapeOptions): Thing; cylinder(o?: ShapeOptions): Thing; cone(o?: ShapeOptions): Thing
  model(file: string, o?: ModelOptions): Thing
  words(text: string, o?: WordsOptions): Thing
  lamp(o?: { at?: V3; color?: string; reach?: number; strength?: number }): Thing
  sound(name: string, o?: { at?: V3; volume?: number }): void
  say(text: string, seconds?: number): void
  push(speed: V3): void
  place(at: V3): void
  view(how: View): void
  screen(o?: ScreenOptions): Screen
  hud(o?: { pixels?: [number, number]; back?: string | null }): Hud
  choose(title: string, options: string[], pick: (i: number) => void): void
  charge(coins: number, what: string, done: (ok: boolean) => void): void
  draw(name: string, done: (r: { ok: boolean; prize: string; coins: number; why: string }) => void, o?: { show?: number }): void
  stat(label: string, value: string | number | null): void
  meter(label: string, fraction: number | null, text?: string): void
  hold(on: boolean): void
  input(fn: (e: Press) => void, o?: { fire?: string }): void
  picture(file: string, fn: (bitmap: ImageBitmap | null) => void): void
  using(item: string): boolean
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
