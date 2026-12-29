#!/usr/bin/env node
// Rebuild named GLBs without rewriting SOLIDS. node tools/rebuild-look.mjs tower front club
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { makeTextures, MATERIALS } from './lib/textures.mjs'
import { LEVEL } from './models/layout.mjs'
import { tower } from './models/tower.mjs'
import { front } from './models/front.mjs'
import { lobby, club, apartment, roof, hall, HOMES } from './models/interiors.mjs'
import { host, poolTable, dartboard, dart } from './models/props.mjs'
import { pyramid } from './models/pyramid.mjs'
import { chair, rouletteTable, rouletteWheel } from './models/casino.mjs'
import {
  guard, ticket, guestSit, guestSit2, guestSit3, guestWade, guestDance, guestDance2, guestDance3, guestCrew, lounge, gownRed, tuxIvory,
} from './models/people.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const textures = makeTextures()
const solid = () => {}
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
  host,
  'pool-table': poolTable,
  dartboard,
  dart,
  pyramid,
  chair,
  'roulette-table': rouletteTable,
  'roulette-wheel': rouletteWheel,
  guard,
  ticket,
  'npc-club-a': guestDance,
  'npc-club-b': guestDance2,
  'npc-bar-a': guestSit,
  'npc-bar-b': guestSit2,
  'npc-pool-a': guestSit3,
  'npc-pool-b': guestWade,
  'npc-roof': guestDance3,
  'npc-mix': guestCrew,
  'npc-boss': lounge,
  'npc-walk-a': gownRed,
  'npc-walk-b': tuxIvory,
}
const want = process.argv.slice(2)
if (!want.length) {
  console.error('usage: node tools/rebuild-look.mjs tower front club')
  process.exit(1)
}
for (const name of want) {
  const make = models[name]
  if (!make) { console.error(`unknown model ${name}`); process.exit(1) }
  const m = new Mesh(MATERIALS)
  make(m)
  const glb = m.glb(name, textures)
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB`)
}
