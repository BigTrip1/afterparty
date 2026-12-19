#!/usr/bin/env node
// Original engine idles and revs. Not a recording of anyone's car. node tools/make-revs.mjs
import { writeFileSync, mkdirSync, unlinkSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const tmp = join(here, 'art', 'revs')
mkdirSync(tmp, { recursive: true })

const wav = (samples, rate = 22050) => {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2)
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8)
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22)
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34)
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, samples[i] * 32767 | 0)), 44 + i * 2)
  return buf
}

const tone = (t, hz, shape) => {
  const p = (t * hz) % 1
  if (shape === 'saw') return 2 * p - 1
  if (shape === 'square') return p < 0.5 ? 1 : -1
  return Math.sin(2 * Math.PI * p)
}

const rumble = (seconds, o) => {
  const rate = 22050, n = Math.floor(rate * seconds), out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / rate, u = t / seconds
    const env = o.rev ? Math.min(1, u * 8) * Math.min(1, (1 - u) * 3) * (0.55 + 0.45 * u) : 0.55 + 0.15 * Math.sin(t * 18)
    const hz = o.hz * (o.rev ? 1 + 1.35 * u * u : 1 + 0.04 * Math.sin(t * 9))
    let s = 0.55 * tone(t, hz, o.shape) + 0.22 * tone(t, hz * 2.02, 'saw') + 0.12 * tone(t, hz * 0.5, 'square')
    s += 0.08 * tone(t, hz * 3.1, 'sin')
    s += (Math.random() * 2 - 1) * (o.noise ?? 0.08)
    out[i] = s * env * (o.gain ?? 0.55)
  }
  return out
}

const cars = [
  { id: 'volt', hz: 72, shape: 'saw', noise: 0.1, gain: 0.5 },
  { id: 'silver', hz: 88, shape: 'saw', noise: 0.06, gain: 0.48 },
  { id: 'night', hz: 58, shape: 'square', noise: 0.12, gain: 0.52 },
  { id: 'crimson', hz: 96, shape: 'saw', noise: 0.07, gain: 0.5 },
  { id: 'azure', hz: 110, shape: 'sin', noise: 0.05, gain: 0.46 },
]

let ffmpeg = 'ffmpeg'
try { ffmpeg = createRequire(import.meta.url)('ffmpeg-static') } catch {}
const encode = (wavPath, mp3Path) => {
  const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', wavPath, '-codec:a', 'libmp3lame', '-q:a', '6', mp3Path], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error((r.stderr || r.error?.message || 'ffmpeg failed').slice(-500))
}

for (const c of cars) {
  writeFileSync(join(tmp, `idle-${c.id}.wav`), wav(rumble(1.05, c)))
  writeFileSync(join(tmp, `rev-${c.id}.wav`), wav(rumble(1.55, { ...c, rev: true, gain: (c.gain ?? 0.5) * 1.18 })))
  encode(join(tmp, `idle-${c.id}.wav`), join(root, 'files', `idle-${c.id}.mp3`))
  encode(join(tmp, `rev-${c.id}.wav`), join(root, 'files', `rev-${c.id}.mp3`))
  unlinkSync(join(tmp, `idle-${c.id}.wav`))
  unlinkSync(join(tmp, `rev-${c.id}.wav`))
  console.log(c.id, 'idle+rev')
}
