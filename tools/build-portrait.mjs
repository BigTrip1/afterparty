#!/usr/bin/env node
// Original lobby portrait. Does not rewrite SOLIDS. node tools/build-portrait.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const art = readFileSync(join(here, 'art', 'portrait.jpg'))
const GOLD = '#e6bd5e', DARK = '#b8892a', LINER = '#14080a', WHITE = '#ffffff'
const W = 2.88, H = 1.62, F = 0.12, D = 0.08
const materials = { ...MATERIALS, painting: { tex: 'portrait', color: WHITE, glow: '#4a3824', rough: 0.34 } }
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
m.face('painting', [
  [-W / 2, -H / 2, D + 0.024], [W / 2, -H / 2, D + 0.024],
  [W / 2, H / 2, D + 0.024], [-W / 2, H / 2, D + 0.024],
], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
const glb = m.glb('portrait', { portrait: { png: art, mime: 'image/jpeg' } })
writeFileSync(join(root, 'files', 'portrait.glb'), glb)
console.log(`portrait ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB`)
