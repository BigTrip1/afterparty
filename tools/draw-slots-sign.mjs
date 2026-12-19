#!/usr/bin/env node
// Two-line red neon "THE WET BANDIT" on black, gold-ready. node tools/draw-slots-sign.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { png } from './lib/mesh.mjs'
import { BLACK, distLetter, distSeg, layoutScript, neon } from './lib/neon.mjs'

const W = 2200, H = 620
const top = layoutScript('THE WET', 280, 400, W - 280, 580)
const bot = layoutScript('BANDIT', 80, 40, W - 80, 360)
const letters = [...top, ...bot]

const art = png(W, H, (u, v, x, y) => {
  const py = H - 1 - y
  let d = 800
  for (const g of letters) d = Math.min(d, distLetter(x, py, g))
  const edge = Math.min(
    distSeg(x, py, 36, 28, W - 36, 28),
    distSeg(x, py, 36, H - 28, W - 36, H - 28),
    distSeg(x, py, 36, 28, 36, H - 28),
    distSeg(x, py, W - 36, 28, W - 36, H - 28),
  )
  d = Math.min(d, edge)
  return neon(d, 14, 5.2, 40) ?? BLACK
})

const out = join(dirname(fileURLToPath(import.meta.url)), 'art', 'slots-sign.png')
writeFileSync(out, art)
console.log(`slots-sign ${W}x${H}  ${(art.length / 1024).toFixed(0)} KB`)
