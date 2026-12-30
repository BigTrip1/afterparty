#!/usr/bin/env node
// Makes only the two slot-room models. node tools/build-cabinets.mjs [outDir]
// Default outDir is files/. Pass another folder while the look is still being tried.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { slotsLobby, slotsVip } from './models/machines.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = process.argv[2] ? join(root, process.argv[2]) : join(root, 'files')
mkdirSync(out, { recursive: true })
const textures = makeTextures()
for (const [name, make] of [['slots-lobby', slotsLobby], ['slots-vip', slotsVip]]) {
  const m = new Mesh(MATERIALS)
  make(m)
  const glb = m.glb(name, textures), { lo, hi } = m.bounds()
  writeFileSync(join(out, `${name}.glb`), glb)
  console.log(name.padEnd(12), String(m.triangles).padStart(5), 'triangles', m.parts.size, 'materials', Math.round(glb.length / 1024), 'KB', lo.map(v => v.toFixed(2)).join(' '), 'to', hi.map(v => v.toFixed(2)).join(' '))
}
