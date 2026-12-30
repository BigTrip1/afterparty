  // ---------------------------------------------------------------- The building
  // Where feet stand on each floor: the same numbers as tools/models/layout.mjs. The pool's floor is a metre under the deck.
  const LEVEL = { tables: 4, vip: 7.6, club: 11.2, spa: 14.8, pent: 18.4, ph: 18.4, pool: 22, deck: 23.2 }
  model('files/tower.glb')
  model('files/front.glb')
  model('files/lobby.glb')
  model('files/portrait.glb', [0, 2.35, -9.52], { glow: 0.45 })
  model('files/tables.glb', [0, LEVEL.tables, 0])
  model('files/vip.glb', [0, LEVEL.vip, 0])
  model('files/club.glb', [0, LEVEL.club, 0])
  model('files/spa.glb', [0, LEVEL.spa, 0])
  model('files/home-ph.glb', [0, LEVEL.pent, 0])
  model('files/roof.glb')
  for (const f of ['files/neon-passion.glb', 'files/neon-house-of.glb', 'files/neon-horus.glb', 'files/neon-of-the-a.glb', 'files/neon-of-the-b.glb', 'files/horus-marks.glb']) model(f)
  model('files/mark.glb', [0, 3.64, 2.5])
  const host = model('files/host.glb', [0, 0, -9.3])
  host.loaded((_, anims) => { if (anims.includes('Wave')) host.play('Wave'); else if (anims.includes('Idle')) host.play('Idle') })
