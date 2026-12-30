  // ---------------------------------------------------------------- What other screens say, and what happens every frame
  const ears = {
    engine: m => { const c = SHOW[m.i]; if (c) { sound(c.idle, [c.x, 1, c.z], 0.7) } },
    rev: m => { const c = SHOW[m.i]; if (c) { sound(c.rev, [c.x, 1, c.z], 0.95) } },
    drop: () => drop(),
    salute: () => salute(),
    play: m => { if (m.g) nowGame = String(m.g) },
    here: () => {},
    ad: () => paintAd(),
    volley: m => {
      const x = Number(m.x), z = Number(m.z), vx = Number(m.vx), vz = Number(m.vz)
      if ([x, z, vx, vz].every(Number.isFinite)) Object.assign(volley, { x, z, vx, vz, y: LEVEL.pool + 1.4, air: true, last: plot.time })
    },
  }
  plot.heard(m => { if (m && typeof m === 'object' && Object.hasOwn(ears, m.k)) ears[m.k](m) })
  plot.changed(key => { if (String(key).startsWith('darts.')) dartShow(); else if (key === 'pool.best') poolShow(); else if (key === 'roulette.best') rouShow(); else if (key === 'ad') paintAd() })
  each(0.5, () => {
    if (hud && !hud.on && plot.me && !!plot.me.tall !== hudTall) {
      hudTall = !!plot.me.tall
      hud = makeHud()
      bindHud()
    }
    if (dg.mode === 'pick' && plot.time > dg.until) beginSolo(GAMES[0])
    if (dg.mode === 'shown' && plot.time > dg.until) { if (GAME === 'darts') shutHud(); else stopDarts() }
    if (pg.mode === 'shown' && plot.time > pg.until) { if (GAME === 'pool') shutHud(); else stopPool() }

    showing('')
    screen.set({ color: GAME === 'slots' ? '#08060c' : '#10080c', glow: GAME === 'slots' ? 0.45 : 0.3 })
    playing(`Now playing: ${TRACKS[track()]}`)
    tillShown(`Till ${Math.floor(Number(plot.till) || 0)} coins`)
    if (!clockShown || !far) { clockShown = true; nightClock(nightText()) }
  })
  dartShow(); poolShow(); rouShow()
  const ballBeat = beat(15), guardBeat = beat(30)
  let guardWait = 0, tock = 0
  plot.frame(dt => {
    const p = here(), t = plot.time
    for (const r of rounds) { r.left -= dt; if (r.left <= 0) { r.left = r.seconds; r.fn() } }
    walkGuests()
    far = !p && dt >= 0.12
    guardWait += dt
    if (!far && Math.floor(t / 3) !== tock) { tock = Math.floor(t / 3); if (pg.mode === 'off') racked.set({ at: spot([T.x, T.y + (tock % 2 ? 0.0006 : 0), T.z]) }) }
    if (guardBeat(t)) {
      const turned = Math.min(0.1, guardWait), k = Math.min(1, turned * 4.6)
      guardWait = 0
      steerGuards(p, turned)
      const near = p && p[1] > 2.8 && p[1] < 5.2
      for (const g of stairGuards) {
        const want = near ? Math.atan2(p[0] - g.x, p[2] - g.z) * 180 / Math.PI : g.rest
        g.yaw += wrapAng(want - g.yaw) * k
        g.thing.set({ turn: [0, g.yaw + quarter, 0], glow: near ? (vipPaid ? 0.45 : 2.1) : 0.3 })
      }
    }
    if (zipRide) {
      if (typeof plot.hold === 'function') plot.hold(true)
      const u = Math.min(1, (t - zipRide.t0) / zipRide.dur)
      const ease = u * u * (0.28 + 0.72 * u)
      const along = zipRide.down ? ease : 1 - ease
      const land = zipRide.down ? LAND_DRIVE : LAND_ROOF
      plot.place(spot(u >= 1 ? land : zipHang(along)))
      if (u >= 1) {
        zipRide = null
        plot.place(spot(land))
        if (typeof plot.hold === 'function') plot.hold(false)
        plot.say(land[1] > 10 ? 'The roof. Pool is yours.' : 'The door. Watch the cars.', 3)
        sound('hit', land, 0.4)
      }
    }
    if (liftRide) {
      const u = Math.min(1, Math.max(0, (t - liftRide.t0) / liftRide.dur))
      const ease = u * u * (3 - 2 * u)
      const yMove = liftRide.from + (liftRide.to - liftRide.from) * ease
      // Floor slabs cross the shaft, so the player only moves at the end: doors shut, wait, arrive, ding.
      const y = u < 0.86 ? liftRide.from : liftRide.to
      plot.place(spot([CAB.x, y + 0.12, -10.45]))
      if (bossRide) boss.set({ at: spot([CAB.x, yMove, CAB.z]), turn: [0, 90 + quarter, 0] })
      setCabin(yMove)
      cabinLight.set({ glow: 0.6 + 2.4 * Math.abs(Math.sin(t * 8)) })
      setCabMenu(false, y)
      placePanel(y)
      floorShown(DIR[liftRide.i], y)
      setDoors(y, u < 0.88)
      if (t > liftTick + 0.7) {
        liftTick = t
        sound('tick', [CAB.x, y + 1.2, CAB.z], 0.16)
      }
      if (u >= 1 || t > liftRide.t0 + liftRide.dur + 2.4) {
        const i = u >= 1 ? liftRide.i : 1
        const land = FLOORS[i]
        sound('bell', [CAB.x, land.y + 1, CAB.z], 0.55)
        sound('gong', [CAB.x, land.y + 1, CAB.z], 0.28)
        plot.place(spot([CAB.x, land.y + 0.12, -10.45]))
        if (bossRide && u >= 1 && i === 4) {
          liftRide = null
          atFloor(i)
          toastNight()
        } else {
          if (bossRide) { bossRide = false; seatBoss('vip') }
          plot.say(u >= 1 ? `Doors opening. This is ${land.name}.` : 'Lift reset. Lobby.', 3)
          liftRide = null
          atFloor(i)
        }
      }
    }
    for (const g of glasses) {
      if (!g.until) continue
      const u = (t - g.from) / (g.until - g.from)
      if (u >= 1 || u < 0) { g.until = 0; g.glass.set({ visible: false }); g.drink.set({ visible: false }); g.beside.forEach(b => b.set({ visible: false })) }
      else if (u > 0.3) g.drink.set({ scale: [1, Math.max(0.04, 1 - (u - 0.3) / 0.7), 1] })
    }
    signShow()
    miamiShow()
    laserShow()
    {
      const want = doorPaid && !banned() ? 1 : 0
      const next = gateU + (want - gateU) * Math.min(1, dt * 2.6)
      if (want > 0.5 && gateU < 0.05 && next >= 0.05) sound('lever', [0, 1.55, 2.1], 0.45)
      if (want < 0.5 && gateU > 0.85 && next <= 0.85) sound('hit', [0, 1.4, 2.1], 0.5)
      gateU = next
      if (want !== gateOpen) { gateOpen = want; slideDoors(want) }
    }
    if (!p) {
      if (cabMenu) setCabMenu(false, FLOORS[Math.max(0, floor)].y)
      if (flight.on) { flight.on = false; chute.set({ visible: false }) }
      if (!far && ballBeat(t)) vball.set({ at: spot([volley.x, volley.air ? volley.y : LEVEL.pool + 0.95 + 0.04 * Math.sin(t * 3), volley.z]) }) // for who only watches
      return
    }
    const unpaid = !doorPaid || banned()
    const pushingGate = p[1] < 3.05 && Math.abs(p[0]) < 2.08 && p[2] > 1.9 && p[2] < 2.52 && gateU < 0.72
    if (!DEV && !banned() && doorPaid && !boughtIn && !freeEntry && inYard(p) && p[2] > 4.2) {
      doorPaid = false
      gateWant = 0
      doorShow()
      rearPaint()
      plot.say('That was your free pass. 5 $PARTY to come back in.', 4)
    }
    if (!zipRide && unpaid && t > shotAt + 1.5 && (pushingGate || (inHall(p) && p[2] < 1.4 && p[2] > -10.55))) {
      if (!giveFreeEntry()) warnEntry('Three chances. You did not pay. They fired.')
    }
    if (p && lastAt && t > shotAt + 1.2) {
      const step = Math.max(0.016, t - lastAt.t)
      const vx = (p[0] - lastAt.x) / step, vz = (p[2] - lastAt.z) / step
      const spd = Math.hypot(vx, vz)
      if (spd > 5.8) {
        for (const [nx, ny, nz] of crewAt()) {
          if (Math.abs(p[1] - ny) > 1.5) continue
          const dx = nx - p[0], dz = nz - p[2], dist = Math.hypot(dx, dz)
          if (dist < 0.9 && dist > 0.05 && (vx * dx + vz * dz) / dist > 3.8) {
            kickOut('The floor rushed you. All guns. Thirty seconds on the drive.')
            break
          }
        }
      }
    }
    if (p) lastAt = { x: p[0], z: p[2], t }
    else lastAt = null
    if (!liftRide) {
      atFloor(floorAt(p[1]))
      if (inCab(p) && FLOORS.every(f => Math.abs(p[1] - f.y) > 2.2)) {
        plot.place(spot([CAB.x, 0.12, -10.45]))
        atFloor(1)
        plot.say('Lift reset. Lobby.', 3)
      }
      const y = FLOORS[Math.max(0, floor)].y
      setCabMenu(inCab(p), y, p)
    }
    if (flight.on) {
      const step = Math.min(0.25, Math.max(0.016, dt))
      if (p[1] > flight.peak) flight.peak = p[1]
      if (flight.prev) {
        const inv = 1 / step
        flight.vx = (p[0] - flight.prev[0]) * inv
        flight.vz = (p[2] - flight.prev[2]) * inv
        const vy = (p[1] - flight.prev[1]) * inv
        if (!flight.fallAt && vy < -0.5 && p[1] < flight.peak - 0.8) {
          flight.fallAt = t
          flight.sink = Math.max(0, -vy)
        }
      }
      flight.prev = [p[0], p[1], p[2]]
      const falling = flight.fallAt && t >= flight.fallAt + ROCKET.open
      if (falling && !flight.opened) {
        flight.opened = true
        sound('spring-low', [p[0], p[1] + 2, p[2]], 0.5)
        plot.say('Chute open.', 2)
      }
      if (falling && p[1] > 0.45) {
        const kSink = 1 - Math.exp(-step * ROCKET.sinkEase)
        const kXz = 1 - Math.exp(-step * ROCKET.xzEase)
        flight.sink += (ROCKET.sink - flight.sink) * kSink
        const hz = Math.hypot(flight.vx, flight.vz)
        const coast = ROCKET.coast / Math.max(1, hz)
        flight.vx += (flight.vx * coast - flight.vx) * kXz
        flight.vz += (flight.vz * coast - flight.vz) * kXz
        if (Math.abs(p[0]) > 10) flight.vx += -Math.sign(p[0]) * 6 * step
        if (Math.abs(p[2]) > 10) flight.vz += -Math.sign(p[2]) * 6 * step
        plot.push(spot([flight.vx, -flight.sink + ROCKET.gravity * step, flight.vz]))
        chute.set({
          visible: true,
          at: spot([p[0], p[1] + 3.2, p[2]]),
          turn: [180 + 5 * Math.sin(t * 1.3), quarter, 3 * Math.sin(t * 1.7)],
          glow: 1.6,
        })
      } else chute.set({ visible: false })
      if (p[1] < 0.4) {
        flight.on = false
        chute.set({ visible: false })
        plot.say('Chute down.', 2)
      }
    } else chute.set({ visible: false })
