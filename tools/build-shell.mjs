#!/usr/bin/env node
// Makes the shell and the roof, and writes every solid box into plot.js. The rooms' own files are left as they are.
import { readFileSync, writeFileSync } from 'node:fs'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { solidList, LEVEL } from './models/layout.mjs'
import { tower } from './models/tower.mjs'
import { front } from './models/front.mjs'
import { lobby, club, apartment, roof, hall, HOMES } from './models/interiors.mjs'

const at = p => new URL(`../${p}`, import.meta.url), textures = makeTextures(), { list, solid } = solidList()
const make = {
  tower: m => tower(m, solid),
  front: m => front(m, solid),
  lobby: m => lobby(m, solid),
  club: m => club(m, solid),
  tables: m => hall(m, solid, LEVEL.tables),
  vip: m => hall(m, solid, LEVEL.vip),
  spa: m => hall(m, solid, LEVEL.spa),
  ph: m => apartment(m, solid, LEVEL.pent, HOMES.ph),
  roof: m => roof(m, solid),
}
for (const [name, fn] of Object.entries(make)) {
  const m = new Mesh(MATERIALS)
  fn(m)
  if (name !== 'tower' && name !== 'roof') continue
  const glb = m.glb(name, textures)
  writeFileSync(at(`files/${name}.glb`), glb)
  console.log(name, m.triangles, 'triangles', m.parts.size, 'materials', Math.round(glb.length / 1024), 'KB', JSON.stringify(m.bounds()))
}
const code = readFileSync(at('plot.js'), 'utf8'), a = code.indexOf('const SOLIDS = ['), b = code.indexOf('// SOLIDS:END')
if (a < 0 || b < a) throw new Error('no SOLIDS marks in plot.js')
const rows = list.map(r => `    [${r.join(', ')}],`).join('\n')
writeFileSync(at('plot.js'), `${code.slice(0, a)}const SOLIDS = [\n${rows}\n  ]\n  ${code.slice(b)}`)
console.log(list.length, 'solid boxes')
