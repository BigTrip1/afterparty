#!/usr/bin/env node
// Makes the plot's models (files/*.glb) and the list of solid boxes in src/core/solids.js, then builds plot.js. Nothing to install: node tools/build-models.mjs
// tools/ stays on this machine: the kit sends only plot.js, plot.json and files/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { solidList, LEVEL } from './models/layout.mjs'
import { tower } from './models/tower.mjs'
import { front } from './models/front.mjs'
import { palm, host, poolTable, dartboard, dart, supercar } from './models/props.mjs'
import { pyramid } from './models/pyramid.mjs'
import { guard, shades, suit, ticket } from './models/people.mjs'
import { slot, chair, rouletteTable, rouletteWheel } from './models/casino.mjs'
import { lobby, club, apartment, roof, hall, HOMES } from './models/interiors.mjs'
import { build, partWith } from './build-plot.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const textures = makeTextures()
const { list, solid } = solidList()

const models = {
  tower: m => tower(m, solid),
  front: m => front(m, solid),
  lobby: m => lobby(m, solid),
  club: m => club(m, solid),
  tables: m => hall(m, solid, LEVEL.tables, { wall: '#4a2028' }),
  vip: m => hall(m, solid, LEVEL.vip, { wall: '#2a1828' }),
  spa: m => hall(m, solid, LEVEL.spa, { wall: '#1a2a28' }),
  'home-ph': m => apartment(m, solid, LEVEL.pent, HOMES.ph),
  roof: m => roof(m, solid),
  palm, host, 'pool-table': poolTable, dartboard, dart, supercar, pyramid,
  guard, shades, suit, ticket, slot, chair, 'roulette-table': rouletteTable, 'roulette-wheel': rouletteWheel,
}

mkdirSync(join(root, 'files'), { recursive: true })
let bytes = 0, triangles = 0
for (const [name, make] of Object.entries(models)) {
  const m = new Mesh(MATERIALS)
  make(m)
  const glb = m.glb(name, textures), { lo, hi } = m.bounds()
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  bytes += glb.length; triangles += m.triangles
  const size = hi.map((v, i) => (v - lo[i]).toFixed(1)).join(' x ')
  console.log(`${name.padEnd(14)} ${String(m.triangles).padStart(6)} triangles  ${(glb.length / 1024).toFixed(0).padStart(5)} KB  ${m.parts.size} materials  ${size} m`)
}
console.log(`${'all'.padEnd(14)} ${String(triangles).padStart(6)} triangles  ${(bytes / 1024).toFixed(0).padStart(5)} KB (each model counts once here; plot.js may place one several times)`)

// The solid boxes go into their part of src/ between two marks, so the walls there are always the walls of the models.
const begin = '// SOLIDS:BEGIN', end = '// SOLIDS:END', file = partWith(begin)
{
  const code = readFileSync(file, 'utf8'), a = code.indexOf(begin), b = code.indexOf(end)
  if (a < 0 || b < a) console.log('src/ has no SOLIDS marks: the solid boxes were not written')
  else {
    const pad = code.slice(code.lastIndexOf('\n', a) + 1, a)
    const rows = list.map(row => `${pad}  [${row.join(', ')}],`).join('\n')
    writeFileSync(file, `${code.slice(0, a)}${begin} (written by tools/build-models.mjs: x0, y0, z0, x1, y1, z1, then 1 for one that is see-through)\n${pad}const SOLIDS = [\n${rows}\n${pad}]\n${pad}${code.slice(b)}`)
    build()
    console.log(`${list.length} solid boxes written into src/, and plot.js built`)
  }
}
