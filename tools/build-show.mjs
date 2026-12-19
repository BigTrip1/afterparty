#!/usr/bin/env node
// Five unique 3D show cars. Does not rewrite SOLIDS.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { carVolt, carSilver, carNight, carCrimson, carAzure } from './models/show-cars.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const textures = makeTextures()
const models = { 'car-volt': carVolt, 'car-silver': carSilver, 'car-night': carNight, 'car-crimson': carCrimson, 'car-azure': carAzure }
for (const [name, make] of Object.entries(models)) {
  const m = new Mesh(MATERIALS)
  make(m)
  const glb = m.glb(name, textures)
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  const { lo, hi } = m.bounds()
  console.log(`${name.padEnd(12)} ${String(m.triangles).padStart(6)} tris  ${(glb.length / 1024).toFixed(0).padStart(4)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
}
