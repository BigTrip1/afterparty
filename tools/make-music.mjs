#!/usr/bin/env node
// The club's own house loop, made from sums: no recording, no sample, nobody else's tune. node tools/make-music.mjs
// 120 beats a minute, as the lights of the club, 12 bars, 24 seconds. That is exactly 1,000 mp3 frames of 1,152 samples at 48,000 a second.
// So that it goes round without a gap: the tune is encoded three times in a row and only the frames of the middle one are kept. Whatever a
// decoder adds or shifts, the end then runs on into the start. The first beat comes 23 ms into the file: the start in dance.js allows for it.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RATE = 48000, BEAT = RATE / 2, BEATS = 48, N = BEAT * BEATS, TAU = Math.PI * 2
const root = new URL('../', import.meta.url), tmp = new URL('.afterparty/music/', root)
const hz = note => 440 * 2 ** ((note - 69) / 12)
// The same noise every time, so that the file is the same every time.
let seed = 11
const noise = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1

const drums = new Float32Array(N), music = new Float32Array(N)
/** Adds one sound at a beat. What rings on past the end comes in again at the start. fn(seconds since it began) */
const add = (to, beat, seconds, fn) => { const from = Math.round(beat * BEAT); for (let i = 0; i < seconds * RATE; i++) to[(from + i) % N] += fn(i / RATE) * Math.min(1, i / 60) * Math.min(1, (seconds * RATE - i) / 400) }
const saw = (hzs, t) => { let s = 0; for (let k = 1; k <= 7; k++) s += Math.sin(TAU * hzs * k * t) / k * Math.exp(-k * 0.28); return s }

const kick = b => add(drums, b, 0.3, t => 0.95 * Math.sin(TAU * (48 * t + 5.2 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 11) + 0.18 * Math.exp(-t * 420))
const hat = (b, long, level) => { let was = 0; add(drums, b, long, t => { const n = noise(), h = n - was; was = n; return level * h * Math.exp(-t * (4.5 / long)) }) }
const clap = b => { let low = 0; add(drums, b, 0.2, t => { const n = noise(); low += (n - low) * 0.45; const hand = t < 0.03 ? 1 - (t % 0.01) * 70 : Math.exp(-(t - 0.03) * 24); return 0.34 * (n - low) * hand }) }

// Four chords of three bars: A minor 9, F major 7, C major 9, G 6. The bass plays between the kicks.
const CHORDS = [[57, 60, 64, 71], [53, 57, 60, 64], [55, 60, 64, 71], [55, 59, 62, 64]], ROOTS = [33, 29, 36, 31]
const TUNE = [[0, 76], [1.5, 79], [2.5, 81], [4, 79], [5.5, 76], [7, 74], [8, 72], [9.5, 74], [10.5, 76]]
for (let b = 0; b < BEATS; b++) {
  const bar = Math.floor(b / 4), part = Math.floor(bar / 3), chord = CHORDS[part], root = ROOTS[part]
  kick(b)
  if (b % 2) clap(b)
  hat(b + 0.5, 0.16, 0.16)
  for (const q of [0.25, 0.75]) hat(b + q, 0.05, 0.07)
  for (const [q, up] of [[0.5, 0], [0.75, b % 4 === 3 ? 12 : 0]]) add(music, b + q, 0.2, t => 0.42 * (Math.sin(TAU * hz(root + 12 + up) * t) + 0.35 * saw(hz(root + 12 + up), t)) * Math.exp(-t * 7))
  // Chord stabs, off the beat, and a soft pad under them.
  if (b % 4 === 1 || b % 4 === 2) for (const n of chord) add(music, b + (b % 4 === 1 ? 0.5 : 0.75), 0.34, t => 0.085 * saw(hz(n + 12), t) * Math.exp(-t * 9))
  if (b % 12 === 0) for (const n of chord) for (const off of [-0.6, 0.6]) add(music, b, 6.3, t => 0.028 * saw(hz(n) + off, t) * Math.min(1, t * 2) * Math.min(1, (6.3 - t) * 3))
}
for (const round of [12, 36]) for (const [b, n] of TUNE) add(music, round + b, 0.5, t => 0.12 * (Math.sin(TAU * hz(n) * t) + 0.3 * Math.sin(TAU * 2 * hz(n) * t)) * Math.exp(-t * 6))

// Everything but the drums ducks under each kick, and is silent for the last 26 ms before it: the seam lies in one of those.
const out = new Float32Array(N)
let top = 0
for (let i = 0; i < N; i++) {
  const since = i % BEAT, left = BEAT - since, duck = Math.min(1, 0.25 + since / (RATE * 0.2)) * Math.max(0, Math.min(1, (left - RATE * 0.026) / (RATE * 0.02)))
  out[i] = Math.tanh((drums[i] * 0.8 + music[i] * duck * 0.8) * 1.05)
  top = Math.max(top, Math.abs(out[i]))
}
const pcm = Buffer.alloc(N * 2)
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(out[i] / top * 0.8 * 32767), i * 2)

mkdirSync(tmp, { recursive: true })
const raw = new URL('three.raw', tmp), mp3 = new URL('three.mp3', tmp), path = fileURLToPath
writeFileSync(raw, Buffer.concat([pcm, pcm, pcm]))
const ffmpeg = createRequire(import.meta.url)('ffmpeg-static')
const made = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', path(raw), '-codec:a', 'libmp3lame', '-b:a', '96k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', path(mp3)], { encoding: 'utf8' })
if (made.status !== 0) throw new Error((made.stderr || made.error?.message || 'ffmpeg failed').slice(-500))
// 96,000 bits a second at 48,000 samples: every frame is 288 bytes.
const all = readFileSync(mp3), FRAME = 288, FRAMES = N / 1152
for (let i = 0; i < FRAMES * 3; i++) if (all[i * FRAME] !== 0xff || (all[i * FRAME + 1] & 0xe0) !== 0xe0) throw new Error(`frame ${i} is not where it should be`)
const loop = all.subarray(FRAMES * FRAME, FRAMES * 2 * FRAME)
writeFileSync(new URL('files/club-loop.mp3', root), loop)
rmSync(tmp, { recursive: true, force: true })
console.log(`files/club-loop.mp3: ${N / RATE} seconds, ${BEATS} beats, ${loop.length.toLocaleString('en')} bytes`)
