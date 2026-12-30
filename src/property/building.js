  // ---------------------------------------------------------------- The building
  // Where feet stand on each floor: the same numbers as tools/models/layout.mjs. The pool's floor is a metre under the deck.
  const LEVEL = { tables: 4, vip: 7.6, club: 11.2, spa: 14.8, pent: 18.4, ph: 18.4, pool: 22, deck: 23.2 }
  const room = (file, y = 0) => model(file, [0, y, 0], { shadow: false }) // indoors: nobody sees the shadows they would cast
  model('files/tower.glb')
  model('files/front.glb')
  room('files/lobby.glb')
  model('files/portrait.glb', [0, 2.35, -9.52], { glow: 0.45 })
  room('files/tables.glb', LEVEL.tables)
  room('files/vip.glb', LEVEL.vip)
  room('files/club.glb', LEVEL.club)
  room('files/spa.glb', LEVEL.spa)
  room('files/home-ph.glb', LEVEL.pent)
  model('files/roof.glb')
  for (const f of ['files/neon-passion.glb', 'files/neon-house-of.glb', 'files/neon-horus.glb', 'files/neon-of-the-a.glb', 'files/neon-of-the-b.glb', 'files/horus-marks.glb']) model(f)
  model('files/mark.glb', [0, 3.64, 2.5])
  // The people are Microsoft Rocketbox (MIT), dressed and made lighter by tools/import/people.mjs. Each starts a little later than the one before,
  // so that no two move in step.
  let crowd = 0
  const person = (file, at, turn = 0, move = 'Idle', look = {}) => {
    const thing = model(file, at, { ...look, turn }), wait = move === 'Walk' ? 0 : crowd++ * 1.3 % 7
    thing.loaded(() => plot.after(wait, () => thing.play(move)))
    return thing
  }
  const guard = (x, z, turn) => person('files/guard.glb', [x, 0, z], turn, 'Idle', { scale: 1.06 })
  const host = person('files/host.glb', [0, 0, -9.3])
