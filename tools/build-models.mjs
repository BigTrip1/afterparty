#!/usr/bin/env node
// Makes the plot's models (files/*.glb) and the list of solid boxes in plot.js. Nothing to install: node tools/build-models.mjs
// tools/ stays on this machine: the kit sends only plot.js, plot.json and files/.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { solidList, APARTMENTS } from './models/layout.mjs'
import { tower } from './models/tower.mjs'
import { front } from './models/front.mjs'
import { palm, host, poolTable, dartboard, supercar, suv } from './models/props.mjs'
import { guard, guestSit, guestSit2, guestStand, guestStand2, guestWade, guestBar, shades, suit, lounge, lounge2 } from './models/people.mjs'
import { slot, chair } from './models/casino.mjs'
import { lobby, club, apartment, roof, HOMES } from './models/interiors.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const textures = makeTextures()
const { list, solid } = solidList()

const models = {
  tower: m => tower(m, solid),
  front: m => front(m, solid),
  lobby: m => lobby(m, solid),
  club: m => club(m, solid),
  'home-a': m => apartment(m, solid, APARTMENTS[0], HOMES.a),
  'home-b': m => apartment(m, solid, APARTMENTS[1], HOMES.b),
  'home-ph': m => apartment(m, solid, APARTMENTS[2], HOMES.ph),
  roof: m => roof(m, solid),
  palm, host, 'pool-table': poolTable, dartboard, supercar, suv,
  guard, 'guest-sit': guestSit, 'guest-sit2': guestSit2, 'guest-stand': guestStand,
  'guest-stand2': guestStand2, 'guest-wade': guestWade, 'guest-bar': guestBar,
  shades, suit, lounge, lounge2, slot, chair,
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

// The solid boxes go into plot.js between two marks, so the walls there are always the walls of the models.
const file = join(root, 'plot.js'), begin = '// SOLIDS:BEGIN', end = '// SOLIDS:END'
if (existsSync(file)) {
  const code = readFileSync(file, 'utf8'), a = code.indexOf(begin), b = code.indexOf(end)
  if (a < 0 || b < a) console.log('plot.js has no SOLIDS marks: the solid boxes were not written')
  else {
    const pad = code.slice(code.lastIndexOf('\n', a) + 1, a)
    const rows = list.map(row => `${pad}  [${row.join(', ')}],`).join('\n')
    writeFileSync(file, `${code.slice(0, a)}${begin} (written by tools/build-models.mjs: x0, y0, z0, x1, y1, z1, then 1 for one that is see-through)\n${pad}const SOLIDS = [\n${rows}\n${pad}]\n${pad}${code.slice(b)}`)
    console.log(`${list.length} solid boxes written into plot.js`)
  }
}
