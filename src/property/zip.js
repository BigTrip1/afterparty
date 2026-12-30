  // Zip: west front of the tower, beside the pool, down to the plaza left of the door. Lands on the roof deck, not in the pylon.
  const ZA = [-8.15, LEVEL.deck + 2.28, 2.62], ZB = [-8.15, 2.32, 5.12]
  const LAND_ROOF = [-8.15, LEVEL.deck + 0.16, 1.12], LAND_DRIVE = [-8.15, 0.14, 5.12]
  const zdx = ZB[0] - ZA[0], zdy = ZB[1] - ZA[1], zdz = ZB[2] - ZA[2]
  const zlen = Math.hypot(zdx, zdy, zdz)
  const zyaw = Math.atan2(zdx, zdz) * 180 / Math.PI
  const zpitch = Math.atan2(-zdy, Math.hypot(zdx, zdz)) * 180 / Math.PI
  const zipCable = (yOff, color, glow, thick) => made.box({
    at: spot([(ZA[0] + ZB[0]) / 2, (ZA[1] + ZB[1]) / 2 + yOff, (ZA[2] + ZB[2]) / 2]),
    size: span([thick, thick, zlen]),
    turn: [zpitch, zyaw + quarter, 0],
    color, glow, solid: false,
  })
  zipCable(0, GOLD, 2.8, 0.075)
  zipCable(-0.045, PINK, 3.4, 0.038)
  box(-8.5, LEVEL.deck, 0.78, -7.8, LEVEL.deck + 0.12, 1.62, { color: GOLD, glow: 2.1, solid: true })
  let zipRide = null
  const zipHang = along => {
    const x = ZA[0] + zdx * along, y = ZA[1] + zdy * along - 1.12, z = ZA[2] + zdz * along
    let px = x, py = y, pz = z
    if (along < 0.16) {
      const t = 1 - along / 0.16
      px += (LAND_ROOF[0] - px) * t
      py += (LAND_ROOF[1] - py) * t
      pz += (LAND_ROOF[2] - pz) * t
    }
    if (along > 0.88) {
      const t = (along - 0.88) / 0.12
      px += (LAND_DRIVE[0] - px) * t
      py += (LAND_DRIVE[1] - py) * t
      pz += (LAND_DRIVE[2] - pz) * t
    }
    return [px, py, pz]
  }
  const rideZip = down => {
    if (zipRide || liftRide) return
    zipRide = { t0: plot.time, dur: down ? 4.8 : 5.6, down }
    plot.say(down ? 'Hang on. Roof to the door.' : 'Hang on. Zip to the roof.', 3)
    sound('spring', down ? ZA : ZB, 0.55)
    if (typeof plot.hold === 'function') plot.hold(true)
  }
  pad(-8.15, LEVEL.deck, 1.12, 0.9, 1.4, 1.0).use('zip to the drive', () => rideZip(true), { reach: 1.7 })
  pad(-8.15, 0, 5.12, 0.9, 1.4, 1.0).use('zip to the roof', () => rideZip(false), { reach: 1.9 })

