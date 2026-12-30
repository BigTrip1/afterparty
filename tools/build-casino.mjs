#!/usr/bin/env node
// The light furniture, the front doors and the way in. Leaves plot.js alone. node tools/build-casino.mjs
import { writeFileSync } from 'node:fs'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { slotsLobby, slotsVip, cardTables, cabin, cannon, doorLeaf } from './models/machines.mjs'
import { arrival } from './models/arrival.mjs'

const textures = makeTextures()
const models = { 'slots-lobby': slotsLobby, 'slots-vip': slotsVip, 'card-tables': cardTables, cabin, cannon, 'door-l': doorLeaf(-1), 'door-r': doorLeaf(1), arrival }
for (const [name, make] of Object.entries(models)) {
  const m = new Mesh(MATERIALS)
  make(m)
  const glb = m.glb(name, textures), { lo, hi } = m.bounds()
  writeFileSync(new URL(`../files/${name}.glb`, import.meta.url), glb)
  console.log(name.padEnd(12), String(m.triangles).padStart(5), 'triangles', m.parts.size, 'materials', Math.round(glb.length / 1024), 'KB', lo.map(v => v.toFixed(2)).join(' '), 'to', hi.map(v => v.toFixed(2)).join(' '))
}
