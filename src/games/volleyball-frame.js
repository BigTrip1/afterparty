    danceStep(p, t)
    if (!volley.air && p[1] > LEVEL.pool - 1) mySide = p[0] < NET ? -1 : 1
    playBall(p, t)
    const home = () => (volley.x < NET) === (mySide < 0), alone = t > rivalUntil, vigour = 1.05 - volley.combo * 0.08
    if (volley.air) {
      if (volley.last !== launched) { // hit on somebody else's screen
        const secs = airTime(volley.y)
        launched = volley.last
        from = [volley.x, volley.y, volley.z]
        volley.hit = volley.vx * mySide > 0 ? 2 : 1
        if (volley.hit > 1) rivalUntil = t + 20
        markBall(volley.x + volley.vx * secs, volley.z + volley.vz * secs)
      }
      const was = volley.x < NET, secs = t - volley.last
      Object.assign(volley, { x: from[0] + volley.vx * secs, y: from[1] + (LIFT - FALL * secs / 2) * secs, z: from[2] + volley.vz * secs })
      if (volley.hit === 1 && was !== volley.x < NET && volley.y < NET_TOP + 0.12) {
        from = [NET + (was ? -0.1 : 0.1) + volley.vx * 0.15 * secs, from[1], volley.z]
        volley.vx *= -0.15
        volley.vz = 0
      }
      if (volley.y < WATER) {
        sound('splash-small', [volley.x, WATER, volley.z], 0.4)
        if (alone && volley.hit === 1 && !home() && Math.hypot(volley.x - duckAt[0], volley.z - duckAt[1]) < vigour) launch(2, NET + mySide * (2.3 + 1.1 * Math.sin(t * 7)), 0.3 + 1.2 * Math.sin(t * 11))
        else if (t - playedAt < 20) point(!home())
        else newBall()
      }
    } else {
      volley.y = WATER + 0.04 * Math.sin(t * 3)
      if (!home()) newBall()
    }
    const [tx, tz] = volley.air && volley.hit === 1 ? mark : [NET - mySide * 2.4, 0.3], dx = tx - duckAt[0], dz = tz - duckAt[1]
    const step = Math.min(1, dt * vigour / (Math.hypot(dx, dz) || 1))
    duckAt = Math.abs(dx) > 4 ? [tx, tz] : [duckAt[0] + dx * step, duckAt[1] + dz * step]
    if (volley.air || ballBeat(t)) {
      vball.set({ at: spot([volley.x, volley.y, volley.z]) })
      duck.set({ at: spot([duckAt[0], WATER - 0.12, duckAt[1]]), turn: [0, quarter + 90 * mySide, 0], visible: alone })
    }
    // The spring board throws the player up; this carries them out over the water, beside the net.
    const up = t - dived
    if (up < 0.7 && p[2] < -0.6) plot.push(spot([-3, 9 - 26 * up, 4]))
    const swim = inPool(p)
    if (swim !== wet) {
      wet = swim
      sound(swim ? 'splash' : 'splash-small', p, 0.6)
      if (swim && t - dived < 2.5) trick('a dive off the board', p)
      if (!swim) lastShore = p[0]
    }
    if (swim) {
      if ((lastShore < -5 && p[0] > 0.5) || (lastShore > 0.5 && p[0] < -5)) {
        lastShore = p[0]
        trick('a lap of the pool', p)
      }
    }
