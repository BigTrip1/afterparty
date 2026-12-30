#!/usr/bin/env node
// Gold-framed painting for the penthouse balcony, facing the street. Does not rewrite SOLIDS.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const art = readFileSync(join(here, 'art', 'scareface.jpg'))

const GOLD = '#e6bd5e', DARK = '#b8892a', LINER = '#14080a', WHITE = '#ffffff'
const W = 2.88, H = 1.62, F = 0.12, D = 0.08
const materials = {
  ...MATERIALS,
  painting: { tex: 'scareface', color: WHITE, glow: '#4a3824', rough: 0.34 },
}
const m = new Mesh(materials)
const rail = (x0, y0, x1, y1, z0, z1, mat, col) => m.box(mat, [x0, y0, z0], [x1, y1, z1], col)

rail(-W / 2 - F, -H / 2 - F, -W / 2, H / 2 + F, 0, D, 'chrome', GOLD)
rail(W / 2, -H / 2 - F, W / 2 + F, H / 2 + F, 0, D, 'chrome', GOLD)
rail(-W / 2, -H / 2 - F, W / 2, -H / 2, 0, D, 'chrome', GOLD)
rail(-W / 2, H / 2, W / 2, H / 2 + F, 0, D, 'chrome', GOLD)
m.box('paint', [-W / 2 - F, -H / 2 - F, -0.02], [W / 2 + F, H / 2 + F, 0.01], '#1a100c')
const f2 = 0.04
rail(-W / 2 - f2, -H / 2 - f2, -W / 2, H / 2 + f2, D, D + 0.018, 'gloss', DARK)
rail(W / 2, -H / 2 - f2, W / 2 + f2, H / 2 + f2, D, D + 0.018, 'gloss', DARK)
rail(-W / 2, -H / 2 - f2, W / 2, -H / 2, D, D + 0.018, 'gloss', DARK)
rail(-W / 2, H / 2, W / 2, H / 2 + f2, D, D + 0.018, 'gloss', DARK)
const f3 = 0.016
rail(-W / 2 - f3, -H / 2 - f3, -W / 2, H / 2 + f3, D + 0.018, D + 0.028, 'paint', LINER)
rail(W / 2, -H / 2 - f3, W / 2 + f3, H / 2 + f3, D + 0.018, D + 0.028, 'paint', LINER)
rail(-W / 2, -H / 2 - f3, W / 2, -H / 2, D + 0.018, D + 0.028, 'paint', LINER)
rail(-W / 2, H / 2, W / 2, H / 2 + f3, D + 0.018, D + 0.028, 'paint', LINER)
for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
  const cx = sx * (W / 2 + F * 0.42), cy = sy * (H / 2 + F * 0.42)
  m.box('chrome', [cx - 0.07, cy - 0.07, D - 0.008], [cx + 0.07, cy + 0.07, D + 0.028], GOLD)
}
m.face('painting', [
  [-W / 2, -H / 2, D + 0.024], [W / 2, -H / 2, D + 0.024],
  [W / 2, H / 2, D + 0.024], [-W / 2, H / 2, D + 0.024],
], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })

const glb = m.glb('scareface', { scareface: { png: art, mime: 'image/jpeg' } })
writeFileSync(join(root, 'files', 'scareface.glb'), glb)
const { lo, hi } = m.bounds()
console.log(`scareface ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
