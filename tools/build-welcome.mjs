#!/usr/bin/env node
// Four thin glowing welcome boards. Face only, so the unique-triangle cost stays tiny.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const here = dirname(fileURLToPath(import.meta.url))
const W = 11.28, H = 9.55, D = 0.05

for (let k = 0; k < 4; k++) {
  const name = `welcome-${k}`
  const materials = { ...MATERIALS, face: { tex: name, color: '#ffffff', glow: '#ffffff', emissiveTex: true, strength: 3.6, rough: 0.2, double: true } }
  const m = new Mesh(materials)
  m.face('face', [
    [-W / 2, 0, D], [W / 2, 0, D],
    [W / 2, H, D], [-W / 2, H, D],
  ], '#ffffff', { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  m.face('paint', [
    [W / 2, 0, -0.02], [-W / 2, 0, -0.02],
    [-W / 2, H, -0.02], [W / 2, H, -0.02],
  ], '#050508')
  const art = readFileSync(join(here, 'art', `${name}.png`))
  const glb = m.glb(name, { [name]: { png: art, mime: 'image/png' } })
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  console.log(`${name} ${m.triangles} tris  ${(glb.length / 1024).toFixed(0)} KB`)
}
