#!/usr/bin/env node
// Makes tables, vip and spa (tools/models/floors.mjs), the mirror ball and the brass stands. node tools/import/floors.mjs [folder] [name,name]
// Then squeeze them: node tools/import/squeeze.mjs tables vip spa ball
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { Mesh } from '../lib/mesh.mjs'
import { makeTextures, MATERIALS } from '../lib/textures.mjs'
import { LUX, luxPicture, hazePicture } from '../lib/lux.mjs'
import { tables, vip, spa, ball, stand } from '../models/floors.mjs'

const out = process.argv[2] ?? 'files', only = process.argv[3]?.split(','), textures = { ...makeTextures(), lux: { png: await luxPicture(sharp) }, haze: { png: await hazePicture(sharp) } }
const own = { spaFloor: { tex: 'tile', color: '#ffffff', glow: '#6b5a48', emissiveTex: true, strength: 0.7, rough: 0.3, tile: 1.2 }, mirrorTile: { rough: 0.12, metal: 0.45, glow: '#8a94a4', strength: 0.25, color: '#ffffff' } }
const models = { tables, vip, spa, ball, 'stand-red': stand('glowRed'), 'stand-black': stand('homesGlowSoft'), 'stand-gold': stand('glowGold') }
for (const [name, make] of Object.entries(models)) {
  if (only && !only.includes(name)) continue
  const m = new Mesh({ ...MATERIALS, ...LUX, ...own })
  make(m)
  const glb = m.glb(name, textures)
  writeFileSync(new URL(`../../${out}/${name}.glb`, import.meta.url), glb)
  console.log(name.padEnd(12), m.triangles, 'triangles', m.parts.size, 'parts', Math.round(glb.length / 1024), 'KB', [...m.parts].map(([k, p]) => `${k} ${p.idx.length / 3}`).join(', '))
}
