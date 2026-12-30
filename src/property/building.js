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
  // Solid: x0, z0, x1, z1, high. As SOLID in tools/models/floors.mjs.
  for (const [y, ...list] of [
    [LEVEL.tables, [-8.7, -9.65, -4.65, -9.05, 3.5], [-4.85, -11.5, -4.65, -9.6, 3.5], [3.6, 0.55, 6.6, 1.45, 0.45], [-7.2, 0.55, -4.2, 1.45, 0.45]],
    [LEVEL.vip, [-7.7, -9.55, -2.3, -8.85, 1.1], [1.95, -4.35, 4.45, -3.05, 0.92], [-3.15, -4.35, -0.25, -3.05, 0.9], [-4.75, 1.26, 4.75, 1.4, 3.5], [-4.6, 0.3, -1.9, 1.2, 0.45], [1.9, 0.3, 4.6, 1.2, 0.45], [7.7, -4.6, 8.6, -1.4, 0.45]],
    [LEVEL.spa, [-8.7, -7.95, -5.6, -7.85, 3.5], [-4.5, -7.95, -3.35, -7.85, 3.5], [-3.45, -11.5, -3.35, -7.85, 3.5], [-8.7, -10.55, -4.5, -9.95, 0.45], [-8.7, -11.5, -4.5, -10.55, 0.9], [-4.3, -11.35, -3.55, -10.55, 0.75], [2, -4.7, 6.4, -4.38, 0.52], [2, -1.02, 6.4, -0.7, 0.52], [2, -4.38, 2.32, -1.02, 0.52], [6.08, -4.38, 6.4, -1.02, 0.52], [1.5, -3.3, 2, -2.1, 0.27], [-7.95, -5.8, -6.1, -3.5, 0.2], [-7.75, -2.4, -6.5, -1.9, 0.9], [-5.4, -2.8, -3.9, -1.5, 0.52], [-7.6, 0.75, -4.55, 1.1, 0.9]],
  ]) for (const [x0, z0, x1, z1, high] of list) box(x0, y, z0, x1, y + high, z1, { solid: true, opacity: 0 })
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
