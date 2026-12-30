  // ---------------------------------------------------------------- Roof volleyball and swim tricks (free; coins from the till)
  const scoreSides = [180, 0].map((turn, i) => label([-2.5, LEVEL.deck + 1.55, -0.5 + 0.06 * i], { size: 0.14, color: GOLD, turn }))
  const volleyLabel = text => scoreSides.forEach(side => side(text))
  const showVolley = () => volleyLabel(`Volley ${volley.a} – ${volley.b}   x${volley.combo}`)
  showVolley()
  const volleyReset = () => { Object.assign(volley, { x: -4.8, y: LEVEL.pool + 1.15, z: -0.5, vx: 0, vz: 0, air: false }) }
  volleyReset()
  // E works about the ball, wherever it is, and leaves the diving board its own.
  const volleyPad = pad(volley.x, LEVEL.pool + 0.6, volley.z, 0.6, 0.6, 0.6)
  volleyPad.use('hit the volleyball', () => {
    const p = here()
    if (!p || !(inPool(p) || (p[1] > LEVEL.deck - 0.2 && p[1] < LEVEL.deck + 1.6 && p[0] > -7.6 && p[0] < 2.6 && p[2] > -3.1 && p[2] < 2))) return
    const dx = volley.x - p[0], dz = volley.z - p[2]
    if (Math.hypot(dx, dz, volley.y - (p[1] + 0.8)) > 2.2) return plot.say('Get closer to the ball.', 2)
    const left = p[0] < -2.5
    volley.hit = left ? 'a' : 'b'
    volley.vx = (left ? 4.6 : -4.6) + dx * -0.4
    volley.vz = (volley.z > p[2] ? 1.4 : -1.4)
    volley.y = Math.max(volley.y, p[1] + 1.1)
    volley.air = true
    volley.last = plot.time
    plot.send({ k: 'volley', x: volley.x, z: volley.z, vx: volley.vx, vz: volley.vz })
    sound('hit', [volley.x, volley.y, volley.z], 0.5)
  }, { reach: 1.9 })
  const trick = (why, at) => {
    if (plot.time < swimUntil) return
    swimCombo = swimUntil && plot.time < swimUntil + 8 ? Math.min(6, swimCombo + 1) : 1
    swimUntil = plot.time + 2.5
    const n = Math.min(16, 3 * swimCombo)
    award(n, why, at)
    plot.say(`${why}. Combo x${swimCombo}: ${n} coins.`, 3)
  }

