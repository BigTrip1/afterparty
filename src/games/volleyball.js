  // ---------------------------------------------------------------- Roof volleyball and swim tricks (free; coins from the till)
  // The ball must clear the net and comes down on the disc. Alone you play the duck, which swims slower as the rally gets longer; who hits the
  // ball back from the other side takes its place. volley: a your points, b theirs, combo your hits in this rally, hit who hit last: 1 you, 2 they.
  const NET = -2.5, NET_TOP = LEVEL.pool + 2.05, WATER = LEVEL.pool + 0.95, LIFT = 3.6, FALL = 3.2
  box(NET - 0.01, NET_TOP - 0.75, -1.25, NET + 0.01, NET_TOP, 1.8, { picture: 'files/net.png', holes: true, glow: 0.4, shadow: false })
  const duck = made.model('props:rubber-duck', { fit: 1.2 }), volleyPad = made.cylinder({ size: [0.8, 0.02, 0.8], color: GOLD, glow: 2, opacity: 0.6, shadow: false })
  const scoreSides = [180, 0].map((turn, i) => label([NET, LEVEL.deck + 1.55, -0.5 + 0.06 * i], { size: 0.14, color: GOLD, turn }))
  let mySide = -1, launched = 0, pressed = -9, rivalUntil = -9, playedAt = -99, mark = [0, 0], from = mark, duckAt = [0, 0.3]
  const markBall = (x, z) => { mark = [x, z]; volleyPad.set({ at: spot([x, WATER + 0.02, z]) }) }
  /** Seconds in the air from this height. */
  const airTime = y => (LIFT + Math.sqrt(LIFT * LIFT + 2 * FALL * (y - WATER))) / FALL
  const launch = (hit, x, z) => {
    const y = Math.max(volley.y, WATER + 0.2), secs = airTime(y)
    launched = plot.time
    from = [volley.x, y, volley.z]
    Object.assign(volley, { y, vx: (x - volley.x) / secs, vz: (z - volley.z) / secs, air: true, last: launched, hit })
    markBall(x, z)
    sound('hit', [volley.x, y, volley.z], 0.5)
  }
  /** The ball floats on your side, for you to hit it off. */
  const newBall = () => {
    Object.assign(volley, { x: NET + mySide * 2.3, z: 0.3, air: false, combo: 0 })
    markBall(volley.x, volley.z)
    scoreSides.forEach(side => side(`YOU ${volley.a} – ${volley.b} ${plot.time < rivalUntil ? 'THEM' : 'DUCK'}`))
  }
  newBall()
  const point = mine => {
    const over = ++volley[mine ? 'a' : 'b'] > 4
    if (mine) award(clamp(2 * volley.combo, 2, 12) + (over ? 10 : 0), over ? 'a volleyball game' : 'a volleyball point', [volley.x, WATER, volley.z])
    plot.say(`${mine ? 'Your point' : volley.hit === 1 ? 'Into the net' : 'It fell on your side'}: ${volley.a} – ${volley.b}. ${over ? `You ${mine ? 'win' : 'lose'} the game.` : ''}`, 3)
    if (over) volley.a = volley.b = 0
    newBall()
  }
  volleyPad.use('hit the volleyball', () => { pressed = plot.time }, { reach: 2.2 })
  /** A press just too early still hits. You aim with your feet: the ball goes from you through where it is. */
  const playBall = (p, t) => {
    if (t - pressed > 0.4 || (volley.air && volley.hit === 1) || Math.hypot(volley.x - p[0], volley.y - p[1] - 1.1, volley.z - p[2]) > 2) return
    pressed = -9
    playedAt = t
    volley.combo++
    launch(1, NET - mySide * clamp(2.4 + (p[0] - volley.x) * mySide, 1.1, 4), clamp(volley.z + (volley.z - p[2]) * 1.4, -1, 1.6))
    plot.send({ k: 'volley', x: volley.x, y: volley.y, z: volley.z, vx: volley.vx, vz: volley.vz })
  }
  const trick = (why, at) => {
    if (plot.time < swimUntil) return
    swimCombo = swimUntil && plot.time < swimUntil + 8 ? Math.min(6, swimCombo + 1) : 1
    swimUntil = plot.time + 2.5
    award(Math.min(16, 3 * swimCombo), `${why}, x${swimCombo}`, at)
  }
