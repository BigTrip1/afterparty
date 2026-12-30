  // ---------------------------------------------------------------- The roof: the pool and the spring board
  let wet = false, dived = -100, swimCombo = 1, swimUntil = 0, lastShore = 0, crossed = false
  const inPool = p => !!p && p[0] > -7.5 && p[0] < 2.5 && p[2] > -3 && p[2] < 1.9 && p[1] > LEVEL.deck - 1.5 && p[1] < LEVEL.deck - 0.1
  const spring = () => { dived = plot.time; plot.push(spot([0, 9, 3.2])); sound('spring', [-2.6, LEVEL.deck + 0.5, -1.7]); plot.say('Spring!', 1) }
  post(-2.6, LEVEL.deck + 0.28, -1.58, PINK, 0.55).use('spring off the board, into the pool', spring, { reach: 1.8 })
  bothSides('SPRING  E at the pink post', [-2.6, LEVEL.deck + 0.55, -4.9], { size: 0.13, color: PINK })
  words('ROOF BAR', [-6.4, LEVEL.deck + 2.7, -8.5], { size: 0.22, color: TEAL })
  bothSides('VOLLEY: E to hit. Coins for a point, more for a run.', [-2.5, LEVEL.deck + 2.15, 1.7], { size: 0.12, color: GOLD })
  box(-0.85, LEVEL.deck + 0.33, -5.15, -0.35, LEVEL.deck + 0.365, -4.05, { color: WHITE, glow: 0.25 })
  box(4.7, LEVEL.deck + 0.33, 0.05, 5.7, LEVEL.deck + 0.365, 0.45, { color: PINK, glow: 0.25 })
  post(-6.75, LEVEL.ph, 1.5, TEAL, 1.15).use('look out over the driveway', () => {
    plot.place(spot([-6.75, LEVEL.ph + 0.12, 1]))
    plot.say('The car show and the beach bar, twelve floors down.', 5)
    sound('tick', [-6.75, LEVEL.ph + 1, 1.5], 0.35)
  }, { reach: 1.4 })
  bothSides('TELESCOPE', [-6.75, LEVEL.ph + 1.25, 1.5], { size: 0.1, color: TEAL })
  // Roof cannon on the front-right deck, aimed over the edge: E to climb in, E to fire. A chute opens on the way down.
  const CANNON = { x: 7.35, y: LEVEL.deck, z: 0.95 }
  model('files/cannon.glb', [CANNON.x, CANNON.y, CANNON.z])
  // Same drop as the game's rocket (features/rocket): sink 6, coast 4, open after 0.8 s. plot.push sets velocity, at most 25.
  const ROCKET = { sink: 6, coast: 4, open: 0.8, sinkEase: 4, xzEase: 2.6, gravity: 26 }
  const chute = made.cone({ size: [4.4, 2.2, 4.4], color: '#fff4e4', glow: 1.4, visible: false, turn: [180, quarter, 0] })
  let inCannon = false, flight = { on: false, t: 0, peak: 0, fallAt: 0, opened: false, sink: 0, vx: 0, vz: 0, prev: null }
  const fireCannon = (line) => {
    inCannon = false
    const p = here()
    flight = { on: true, t: plot.time, peak: p ? p[1] : LEVEL.deck, fallAt: 0, opened: false, sink: 0, vx: 0, vz: 8, prev: p ? [p[0], p[1], p[2]] : null }
    plot.push(spot([0, 18, 8]))
    sound('blast', [CANNON.x, CANNON.y + 1, CANNON.z], 0.9)
    sound('thrust', [CANNON.x, CANNON.y + 1, CANNON.z], 0.7)
    plot.say(line || 'Fired. Chute opens on the way down, same drop as the rocket.', 4)
  }
  tossRoof = line => {
    plot.say(line, 5)
    sound('gong', [CANNON.x, LEVEL.deck + 1, CANNON.z], 0.5)
    plot.place(spot([0.15, LEVEL.deck + 0.14, 1.55]))
    plot.after(0.85, () => {
      plot.place(spot([CANNON.x, CANNON.y + 0.72, CANNON.z]))
      plot.after(0.28, () => fireCannon('The House Of Passion. Off you go. Chute opens. You land here.'))
    })
  }
  pad(CANNON.x, CANNON.y, CANNON.z, 1.6, 1.4, 1.6).use('climb into the cannon, or fire', () => {
    const p = here()
    if (!p || p[1] < LEVEL.deck - 0.4) return
    if (inCannon) { fireCannon(); return }
    inCannon = true
    plot.place(spot([CANNON.x, CANNON.y + 0.62, CANNON.z + 0.1]))
    plot.say('You chose this: E fires you off the roof. A chute opens as you fall. You land on this plot.', 7)
    sound('lever', [CANNON.x, CANNON.y + 1, CANNON.z], 0.45)
  }, { reach: 1.8 })
  bothSides('CANNON  E in, E fire  (you chose)', [CANNON.x, CANNON.y + 1.7, CANNON.z], { size: 0.13, color: GOLD })
  // A net across the pool and a ball for free volleyball.
  for (const z of [-2.9, -0.5, 1.8]) box(-2.7, LEVEL.pool, z - 0.04, -2.3, LEVEL.deck + 1.4, z + 0.04, { color: GOLD, glow: 1.2 })
  const vball = made.model('files/vball.glb', { at: spot([-4.8, LEVEL.pool + 1.15, -0.5]) })
  const volley = { x: -4.8, y: LEVEL.pool + 1.15, z: -0.5, vx: 0, vz: 0, air: false, a: 0, b: 0, last: 0, combo: 1 }

