#!/usr/bin/env node
// Facade wordmark and door monogram. Does not rewrite SOLIDS. node tools/build-sign.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const GOLD = '#e6bd5e', BLACK = '#050508', WHITE = '#ffffff'

const panel = (art, name, W, H, F = 0.04, D = 0.06, glow = '#ffffff', strength = 3.4, mime = 'image/jpeg') => {
  const materials = {
    ...MATERIALS,
    face: { tex: name, color: WHITE, glow, emissiveTex: true, strength, rough: 0.22 },
  }
  const m = new Mesh(materials)
  m.box('paint', [-W / 2 - F, 0, -0.02], [W / 2 + F, H + 2 * F, 0.01], BLACK)
  const y0 = F, y1 = H + F
  m.face('face', [
    [-W / 2, y0, D], [W / 2, y0, D],
    [W / 2, y1, D], [-W / 2, y1, D],
  ], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  const glb = m.glb(name, { [name]: { png: art, mime } })
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  const { lo, hi } = m.bounds()
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
}

// Black board on the tower is 11.10 x 2.54 m. This sheet sits inside the gold frame.
panel(readFileSync(join(here, 'art', 'sign.jpg')), 'sign', 11.28, 3.72, 0.02, 0.05, '#ffffff', 3.8)
panel(readFileSync(join(here, 'art', 'mark.jpg')), 'mark', 0.78, 0.78, 0.05, 0.06, '#ff4fa8', 2.2)
// Roof billboard is 13.1 x 3.1 m. Same neon tubes as the front wordmark.
panel(readFileSync(join(here, 'art', 'roof-sign.png')), 'roof-sign', 12.55, 2.86, 0.03, 0.04, '#ffffff', 3.8, 'image/png')

// Club slots sign, paytable and reel frame: node tools/build-slots.mjs
