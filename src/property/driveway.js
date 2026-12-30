  // ---------------------------------------------------------------- Driveway: four supercars split around a red carpet into the door
  // Made from "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0, changed: see tools/import/cars.mjs.
  const SHOW_Z = 8.05
  const SHOW = [
    { name: 'Volt', file: 'files/car-volt.glb', idle: 'files/idle-volt.mp3', rev: 'files/rev-volt.mp3', x: -7.45 },
    { name: 'Quicksilver', file: 'files/car-silver.glb', idle: 'files/idle-silver.mp3', rev: 'files/rev-silver.mp3', x: -4.45 },
    { name: 'Crimson', file: 'files/car-crimson.glb', idle: 'files/idle-crimson.mp3', rev: 'files/rev-crimson.mp3', x: 4.32 },
    { name: 'Azure', file: 'files/car-azure.glb', idle: 'files/idle-azure.mp3', rev: 'files/rev-azure.mp3', x: 6.76 },
  ].map(c => {
    model(c.file, [c.x, 0, SHOW_Z])
    box(c.x - 1.02, 0, SHOW_Z - 1.85, c.x + 1.02, 0.72, SHOW_Z + 2.15, { solid: true, opacity: 0 })
    box(c.x - 0.75, 0, SHOW_Z - 1.4, c.x + 0.75, 1.02, SHOW_Z + 0.7, { solid: true, opacity: 0 })
    return { ...c, z: SHOW_Z, seat: pad(c.x, 0, SHOW_Z, 2.3, 1.3, 4.3) }
  })
  // Started from beside it: the cars have roofs, and nobody's head would fit under one.
  let sitting = -1, lastRev = -20, idleAt = 0
  const hopOut = () => {
    if (sitting < 0) return
    plot.send({ k: 'kill', i: sitting })
    sitting = -1
    bindCars()
  }
  const bindCars = () => {
    SHOW.forEach((c, i) => {
      c.seat.use(sitting === i ? `rev the ${c.name}` : `start the ${c.name}`, () => {
        if (sitting !== i) {
          hopOut()
          sitting = i
          lastRev = plot.time
          idleAt = plot.time + 0.95
          sound(c.idle, [c.x, 1, c.z], 0.75)
          plot.send({ k: 'engine', i })
          plot.say(`The ${c.name} is running. E to rev it.`, 3)
          bindCars()
          return
        }
        if (plot.time - lastRev < 0.55) return
        lastRev = plot.time
        sound(c.rev, [c.x, 1, c.z], 0.95)
        plot.send({ k: 'rev', i })
        plot.say(`${c.name} revs.`, 1.4)
      }, { reach: 1.9 })
    })
  }
  bindCars()
  box(-1.45, 0, 2.12, 1.45, 0.04, 13.35, { color: '#c4122f', glow: 0.55, solid: false })
  const GUESTS = [
    { file: 'files/npc-walk-a.glb', phase: 0 },
    { file: 'files/npc-walk-b.glb', phase: 0.5 },
  ].map(g => {
    const thing = model(g.file, [-11.4, 0, 4.5])
    return { ...g, thing }
  })
  passion(GUESTS[0].thing, 'say hi', P.walkA)
  passion(GUESTS[1].thing, 'say hi', P.walkB)
  // A clear loop around the bays, not through them: behind the tails, around the bar hedge, in front of the noses.
  const walkCorners = [[-10.8, 4.75], [9.05, 4.75], [9.05, 11.2], [-10.8, 11.2]]
  const walkLens = walkCorners.map((a, i) => {
    const b = walkCorners[(i + 1) % 4]
    return Math.hypot(b[0] - a[0], b[1] - a[1])
  })
  const walkTotal = walkLens.reduce((s, v) => s + v, 0)
  const walkBeat = beat(30)
  const walkGuests = () => {
    const t = plot.time
    if (walkBeat(t)) for (const g of GUESTS) {
      let s = ((t * 0.55 + g.phase * walkTotal) % walkTotal + walkTotal) % walkTotal, i = 0
      while (i < 4 && s > walkLens[i]) { s -= walkLens[i]; i++ }
      const a = walkCorners[i], b = walkCorners[(i + 1) % 4], u = s / (walkLens[i] || 1)
      const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI
      g.thing.set({ at: spot([x, 0, z]), turn: [0, yaw + quarter, 0] })
    }
    if (sitting < 0) return
    const c = SHOW[sitting], p = here()
    if (!p || Math.hypot(p[0] - c.x, p[2] - c.z) > 5) return hopOut() // walked away: the engine goes off
    if (t > idleAt) {
      idleAt = t + 0.95
      sound(c.idle, [c.x, 1, c.z], 0.32)
    }
  }

