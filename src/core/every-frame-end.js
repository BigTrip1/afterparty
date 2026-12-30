    if (GAME) paintHud()
    if (floor === CLUB) {
      lightShow()
      dartAim(dt)
      if (GAME !== 'darts' && (myThrow() || dartFly) && !liftRide) {
        const [x, y] = dartFly ? [dartFly.x, dartFly.y] : dartPoint()
        const s = dartFly ? 0.55 : 1.25
        cross.set({ at: onBoard(x, y, 0.07), scale: s, glow: 5.5, color: WHITE, visible: true })
      } else cross.set({ visible: false })
      if (dartFly) {
        const u = Math.min(1, (t - dartFly.t0) / 0.4)
        const from = spot([DART_SEAT[0] + 0.3, LEVEL.club + 1.38, DART_SEAT[2]]), to = onBoard(dartFly.x, dartFly.y, 0.04)
        const lift = 0.34 * Math.sin(Math.PI * u)
        dartThings[dartFly.i].set({
          visible: true,
          turn: dartTurn(dartFly.i),
          at: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + lift, from[2] + (to[2] - from[2]) * u],
        })
        if (u >= 1) {
          dartThings[dartFly.i].set({ at: to, turn: dartTurn(dartFly.i) })
          dartFly = null
          sound('hit', [BOARD.x, BOARD.y, BOARD.z], 0.6)
        }
      }
      playPool(dt)
    }
  })
}
