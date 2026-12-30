    if (volley.air || ballBeat(t)) vball.set({ at: spot([volley.x, volley.y, volley.z]) })
    if (volley.air) {
      volley.x += volley.vx * dt
      volley.z += volley.vz * dt
      volley.y += (2.4 - (t - volley.last) * 7) * dt
      if (volley.x < -7.4 || volley.x > 2.4) { volley.vx *= -0.4; volley.x = Math.max(-7.35, Math.min(2.35, volley.x)) }
      if (volley.z < -2.95 || volley.z > 1.85) { volley.vz *= -0.4; volley.z = Math.max(-2.9, Math.min(1.8, volley.z)) }
      if (volley.y <= LEVEL.pool + 0.95) {
        volley.air = false
        volley.y = LEVEL.pool + 0.95
        const land = volley.x < -2.5 ? 'a' : 'b'
        if (t - volley.last < 8 && volley.hit && land !== volley.hit && volley.x > -7.5 && volley.x < 2.5) {
          volley[volley.hit] += 1
          volley.combo = Math.min(6, volley.combo + 1)
          const n = Math.min(12, 2 * volley.combo)
          award(n, 'a volleyball point', [volley.x, volley.y, volley.z])
          plot.say(`Point ${volley.hit === 'a' ? 'west' : 'east'}. Combo x${volley.combo}: ${n} coins.`, 3)
          if (volley.a >= 5 || volley.b >= 5) {
            plot.keep('volley.best', Math.max(best('volley.best'), volley.a + volley.b))
            award(10, 'a volleyball game', [volley.x, volley.y, volley.z])
            plot.say(`Game: ${volley.a} – ${volley.b}. 10 coins for the game.`, 5)
            volley.a = volley.b = 0
            volley.combo = 1
          }
          showVolley()
        }
        volley.vx = volley.vz = 0
        volleyPad.set({ at: spot([volley.x, LEVEL.pool + 0.6, volley.z]) })
      }
    } else {
      volley.y = LEVEL.pool + 0.95 + 0.04 * Math.sin(t * 3)
    }
    // The spring board throws the player up; this carries them out over the water, whether they walk or not.
    const up = t - dived
    if (up < 0.7 && p[2] < -0.6) plot.push(spot([0, 9 - 26 * up, 4]))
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
