// What plot.js is given. The same as the game's: game/src/core/plots/sandbox.ts.
export type V3 = [number, number, number]
export interface Look { at?: V3; turn?: V3; scale?: number | V3; color?: string; glow?: number; opacity?: number; visible?: boolean }
export interface ShapeOptions extends Look { size?: V3; solid?: boolean }
export interface ModelOptions extends Look { fit?: number; solid?: boolean }
export interface WordsOptions extends Look { size?: number }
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
export interface Plot {
  readonly id: number; readonly size: V3; readonly name: string; readonly time: number
  readonly me: { at: V3 | null; inside: boolean }
  box(o?: ShapeOptions): Thing; ball(o?: ShapeOptions): Thing; cylinder(o?: ShapeOptions): Thing; cone(o?: ShapeOptions): Thing
  model(file: string, o?: ModelOptions): Thing
  words(text: string, o?: WordsOptions): Thing
  lamp(o?: { at?: V3; color?: string; reach?: number; strength?: number }): Thing
  sound(name: string, o?: { at?: V3; volume?: number }): void
  say(text: string, seconds?: number): void
  push(speed: V3): void
  place(at: V3): void
  view(how: 'first' | 'third' | { at?: V3; look?: V3; fov?: number; follow?: V3 } | null): void
  choose(title: string, options: string[], pick: (i: number) => void): void
  stat(label: string, value: string | number | null): void
  meter(label: string, fraction: number, text?: string): void
  hold(on: boolean): void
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
