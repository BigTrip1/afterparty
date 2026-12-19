#!/usr/bin/env node
// Wet Bandit cabinet: black, gold chrome, red neon. Does not rewrite SOLIDS.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Mesh } from './lib/mesh.mjs'
import { MATERIALS } from './lib/textures.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const GOLD = '#e6bd5e', BLACK = '#050508', WHITE = '#ffffff', RED = '#ff2030'

const board = (art, name, W, H, F, D, strength) => {
  const materials = {
    ...MATERIALS,
    face: { tex: name, color: WHITE, glow: WHITE, emissiveTex: true, strength, rough: 0.16 },
  }
  const m = new Mesh(materials)
  const lip = 0.045
  const x0 = -W / 2 - F, x1 = W / 2 + F, y1 = H + 2 * F
  m.box('paint', [x0, 0, -0.02], [x1, y1, 0.01], BLACK)
  m.box('chrome', [x0 - lip, 0, 0.01], [x1 + lip, lip, D + 0.02], GOLD)
  m.box('chrome', [x0 - lip, y1 - lip, 0.01], [x1 + lip, y1, D + 0.02], GOLD)
  m.box('chrome', [x0 - lip, 0, 0.01], [x0 + lip, y1, D + 0.02], GOLD)
  m.box('chrome', [x1 - lip, 0, 0.01], [x1 + lip, y1, D + 0.02], GOLD)
  m.box('glowRed', [x0, lip, D], [x1, lip + 0.016, D + 0.02], WHITE)
  m.box('glowRed', [x0, y1 - lip - 0.016, D], [x1, y1 - lip, D + 0.02], WHITE)
  m.face('face', [
    [-W / 2, F, D], [W / 2, F, D],
    [W / 2, H + F, D], [-W / 2, H + F, D],
  ], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  const glb = m.glb(name, { [name]: { png: art, mime: 'image/png' } })
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  const { lo, hi } = m.bounds()
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
}

board(readFileSync(join(here, 'art', 'slots-sign.png')), 'slots-sign', 4.22, 1.12, 0.03, 0.05, 4.6)
board(readFileSync(join(here, 'art', 'paytable.png')), 'paytable', 1.88, 2.28, 0.03, 0.05, 4.2)
{
  const art = readFileSync(join(here, 'art', 'mural.png'))
  const name = 'mural', W = 1.92, H = 3.38, F = 0.02, D = 0.04
  const materials = {
    ...MATERIALS,
    face: { tex: name, color: WHITE, glow: WHITE, emissiveTex: true, strength: 4.5, rough: 0.18 },
  }
  const m = new Mesh(materials)
  const x0 = -W / 2 - F, x1 = W / 2 + F, y1 = H + 2 * F
  m.box('paint', [x0, 0, -0.02], [x1, y1, 0.01], BLACK)
  m.box('glowRed', [x0, 0, D], [x1, 0.018, D + 0.02], WHITE)
  m.box('glowRed', [x0, y1 - 0.018, D], [x1, y1, D + 0.02], WHITE)
  m.box('glowRed', [x0, 0, D], [x0 + 0.018, y1, D + 0.02], WHITE)
  m.box('glowRed', [x1 - 0.018, 0, D], [x1, y1, D + 0.02], WHITE)
  m.face('face', [
    [-W / 2, F, D], [W / 2, F, D],
    [W / 2, H + F, D], [-W / 2, H + F, D],
  ], WHITE, { uvs: [[0, 1], [1, 1], [1, 0], [0, 0]] })
  const glb = m.glb(name, { [name]: { png: art, mime: 'image/png' } })
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  const { lo, hi } = m.bounds()
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
}

{
  const name = 'reel-frame', W = 3.58, H = 2.28, T = 0.1
  const m = new Mesh(MATERIALS)
  m.box('paint', [-W / 2 + T, T, -0.05], [W / 2 - T, H - T, -0.02], BLACK)
  m.box('chrome', [-W / 2, 0, 0], [W / 2, T, 0.08], GOLD)
  m.box('chrome', [-W / 2, H - T, 0], [W / 2, H, 0.08], GOLD)
  m.box('chrome', [-W / 2, 0, 0], [-W / 2 + T, H, 0.08], GOLD)
  m.box('chrome', [W / 2 - T, 0, 0], [W / 2, H, 0.08], GOLD)
  for (const x of [-W / 6, W / 6]) m.box('chrome', [x - 0.04, T, 0.03], [x + 0.04, H - T, 0.07], GOLD)
  m.box('glowRed', [-W / 2 + 0.02, 0.02, 0.08], [W / 2 - 0.02, 0.04, 0.1], WHITE)
  m.box('glowRed', [-W / 2 + 0.02, H - 0.04, 0.08], [W / 2 - 0.02, H - 0.02, 0.1], WHITE)
  m.box('glowRed', [-W / 2 + 0.04, H / 2 - 0.03, 0.07], [W / 2 - 0.04, H / 2 + 0.03, 0.11], WHITE)
  m.box('glowRed', [-W / 2 + 0.04, H / 2 - 0.01, 0.08], [W / 2 - 0.04, H / 2 + 0.01, 0.12], RED)
  const glb = m.glb(name, {})
  writeFileSync(join(root, 'files', `${name}.glb`), glb)
  const { lo, hi } = m.bounds()
  console.log(`${name} ${m.triangles} triangles  ${(glb.length / 1024).toFixed(0)} KB  ${(hi[0] - lo[0]).toFixed(2)} x ${(hi[1] - lo[1]).toFixed(2)} x ${(hi[2] - lo[2]).toFixed(2)} m`)
}
