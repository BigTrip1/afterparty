#!/usr/bin/env node
// Square reel-symbol cards. Does not rewrite SOLIDS. node tools/build-reels.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const BLACK = '#050508', WHITE = '#ffffff', GOLD = '#e6bd5e'

const card = (art, name) => {
  const W = 0.2, H = 0.2, F = 0.01, D = 0.014
  const materials = {
    ...MATERIALS,
    face: { tex: name, color: WHITE, glow: WHITE, emissiveTex: true, strength: 2.6, rough: 0.28, double: true },
  }
  const m = new Mesh(materials)
  m.box('paint', [-W / 2 - F, -H / 2 - F, -0.012], [W / 2 + F, H / 2 + F, 0.006], BLACK)
  m.box('chrome', [-W / 2 - F, -H / 2 - F, 0.006], [W / 2 + F, H / 2 + F, 0.01], GOLD)
  m.face('face', [
    [-W / 2, -H / 2, D], [W / 2, -H / 2, D],
    [W / 2, H / 2, D], [-W / 2, H / 2, D],
  ], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  m.face('face', [
    [W / 2, -H / 2, -0.01], [-W / 2, -H / 2, -0.01],
    [-W / 2, H / 2, -0.01], [W / 2, H / 2, -0.01],
  ], WHITE, { uvs: [[1, 1], [0, 1], [0, 0], [1, 0]] })
  const glb = m.glb(name, { [name]: { png: art, mime: 'image/jpeg' } })
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  const { lo, hi } = m.bounds()
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
}

const names = ['reel-cherry', 'reel-lemon', 'reel-gem', 'reel-bell', 'reel-seven']
for (const name of names) {
  card(readFileSync(join(here, 'art', `${name}.jpg`)), name)
}
