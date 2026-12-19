#!/usr/bin/env node
// Paytable: real reel art and gold coin amounts only. No row words.
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './lib/mesh.mjs'
import { BLACK, GOLD, RED, distLetter, distSeg, layoutPrintRight, layoutScript, neon } from './lib/neon.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const artDir = join(here, 'art')
const N = 192
const py = spawnSync('python', ['-c', `
from PIL import Image
from pathlib import Path
here = Path(r${JSON.stringify(artDir)})
for name in ['reel-seven','reel-gem','reel-bell','reel-cherry','reel-lemon']:
    im = Image.open(here / (name + '.jpg')).convert('RGB').resize((${N},${N}), Image.Resampling.LANCZOS)
    (here / (name + '.rgb')).write_bytes(im.tobytes())
print('ok')
`], { encoding: 'utf8' })
if (py.status) throw new Error(py.stderr || py.stdout || 'python failed')

const loadRgb = name => readFileSync(join(artDir, `${name}.rgb`))
const ICONS = {
  seven: loadRgb('reel-seven'),
  gem: loadRgb('reel-gem'),
  bell: loadRgb('reel-bell'),
  cherry: loadRgb('reel-cherry'),
  lemon: loadRgb('reel-lemon'),
}
const sample = (buf, u, v) => {
  const x = Math.max(0, Math.min(N - 1, (u * N) | 0))
  const y = Math.max(0, Math.min(N - 1, ((1 - v) * N) | 0))
  const i = (y * N + x) * 3
  return [buf[i] / 255, buf[i + 1] / 255, buf[i + 2] / 255]
}

const W = 1600, H = 2000
const title = layoutScript('THE WET BANDIT', 60, 1720, W - 60, 1940).map(g => ({ ...g, ink: 'red' }))
const rows = [
  { y: 1400, pay: '100', icons: ['seven', 'seven', 'seven'] },
  { y: 1136, pay: '50', icons: ['gem', 'gem', 'gem'] },
  { y: 872, pay: '25', icons: ['bell', 'bell', 'bell'] },
  { y: 608, pay: '15', icons: ['cherry', 'cherry', 'cherry'] },
  { y: 344, pay: '10', icons: ['lemon', 'lemon', 'lemon'] },
  { y: 80, pay: '5', icons: ['seven', 'cherry'] },
]
const nums = rows.flatMap(r => layoutPrintRight(r.pay, 1520, r.y + 48, r.y + 200).map(g => ({ ...g, ink: 'gold' })))
const all = [...title, ...nums]

const goldEdge = (x, py) => Math.min(
  distSeg(x, py, 40, 32, W - 40, 32),
  distSeg(x, py, 40, H - 32, W - 40, H - 32),
  distSeg(x, py, 40, 32, 40, H - 32),
  distSeg(x, py, W - 40, 32, W - 40, H - 32),
  distSeg(x, py, 70, 1688, W - 70, 1688),
)

const art = png(W, H, (u, v, x, y) => {
  const py = H - 1 - y
  for (const r of rows) {
    for (let i = 0; i < r.icons.length; i++) {
      const s = 240, x0 = 70 + i * 260, y0 = r.y + 8
      if (x >= x0 && x < x0 + s && py >= y0 && py < y0 + s) {
        const ou = (x - x0) / s, ov = (py - y0) / s
        const m = Math.max(Math.abs(ou - 0.5), Math.abs(ov - 0.5)) * 2
        if (m > 0.97) return GOLD
        if (m > 0.9) return [0.12, 0.04, 0.02]
        return sample(ICONS[r.icons[i]], ou, ov)
      }
    }
  }
  let d = 800, ink = RED
  for (const g of all) {
    const t = distLetter(x, py, g)
    if (t < d) { d = t; ink = g.ink === 'gold' ? GOLD : RED }
  }
  const edge = goldEdge(x, py)
  if (edge < d) { d = edge; ink = GOLD }
  return neon(d, ink === GOLD ? 12 : 13, 4.8, 32, ink) ?? BLACK
})

const out = join(artDir, 'paytable.png')
writeFileSync(out, art)
console.log(`paytable ${W}x${H}  ${(art.length / 1024).toFixed(0)} KB`)
