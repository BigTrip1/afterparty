#!/usr/bin/env node
// Tiny worn items. Does not rewrite SOLIDS. node tools/build-gear.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PINK = '#ff4fa8', GOLD = '#e6bd5e', TEAL = '#19e6d8', WHITE = '#ffffff', BLACK = '#15151a', RED = '#ff3b6b'

const save = (name, make) => {
  const m = new Mesh(MATERIALS)
  make(m)
  const glb = m.glb(name)
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB`)
}

save('neon-vape', m => {
  m.cyl('gloss', [0, 0, 0], 0.012, 0.11, BLACK, { seg: 8 })
  m.cyl('glowPink', [0, 0.11, 0], 0.01, 0.02, PINK, { seg: 8 })
  m.cyl('chrome', [0, 0.13, 0], 0.008, 0.018, GOLD, { seg: 8 })
})

save('rocket-soda', m => {
  m.cyl('gloss', [0, 0, 0], 0.032, 0.1, RED, { seg: 10 })
  m.cyl('chrome', [0, 0.1, 0], 0.03, 0.012, '#dfe3e8', { seg: 10, r2: 0.022 })
  m.cyl('glowPink', [0, 0.04, 0], 0.033, 0.02, PINK, { seg: 10, caps: 'none' })
})

save('roof-spring', m => {
  m.cyl('chrome', [0, 0, 0], 0.05, 0.02, GOLD, { seg: 10 })
  for (let i = 0; i < 5; i++) m.cyl('chrome', [0, 0.03 + i * 0.035, 0], 0.04, 0.012, i % 2 ? TEAL : GOLD, { seg: 10, caps: 'none' })
  m.cyl('chrome', [0, 0.2, 0], 0.05, 0.02, GOLD, { seg: 10 })
})

save('valet-jet', m => {
  m.box('paint', [-0.08, 0.02, -0.04], [-0.01, 0.28, 0.04], BLACK)
  m.box('paint', [0.01, 0.02, -0.04], [0.08, 0.28, 0.04], BLACK)
  m.box('chrome', [-0.09, 0.12, -0.02], [0.09, 0.16, 0.05], GOLD)
  m.cyl('glowTeal', [-0.045, 0, 0], 0.025, 0.03, TEAL, { seg: 8 })
  m.cyl('glowTeal', [0.045, 0, 0], 0.025, 0.03, TEAL, { seg: 8 })
  m.box('paint', [-0.1, 0.14, 0.04], [0.1, 0.2, 0.07], WHITE)
})

save('passion-bumper', m => {
  m.ball('paint', [0, 0.055, 0], 0.055, GOLD, { seg: 8, rings: 6 })
  m.cyl('paint', [0, 0.018, 0], 0.078, 0.016, GOLD, { seg: 12, caps: 'none' })
  m.cyl('chrome', [0, 0.01, 0], 0.09, 0.01, GOLD, { seg: 12 })
  m.cyl('chrome', [0, 0.086, 0], 0.09, 0.01, GOLD, { seg: 12 })
})

save('house-chips', m => {
  for (let i = 0; i < 3; i++) m.box('chrome', [-0.028, i * 0.011, -0.018], [0.028, i * 0.011 + 0.009, 0.018], GOLD)
})

save('neon-toast', m => {
  m.cyl('glowPink', [0, 0, 0], 0.022, 0.07, PINK, { seg: 8 })
  m.cyl('chrome', [0, 0.07, 0], 0.018, 0.012, GOLD, { seg: 8 })
})

save('gold-cheer', m => {
  m.box('chrome', [-0.016, 0, -0.016], [0.016, 0.07, 0.016], GOLD)
  m.ball('chrome', [0, 0.082, 0], 0.018, GOLD, { seg: 6, rings: 4 })
})

save('shades', m => {
  for (const s of [-1, 1]) {
    m.box('paint', [s * 0.055 - 0.04, -0.02, 0.02], [s * 0.055 + 0.04, 0.028, 0.045], '#111114')
    m.box('paint-trim', [s * 0.09, -0.008, -0.04], [s * 0.1, 0.01, 0.03], GOLD)
  }
  m.box('paint-trim', [-0.018, 0.004, 0.028], [0.018, 0.016, 0.04], GOLD)
})
