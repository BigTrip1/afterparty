  // ---------------------------------------------------------------- Driveway: four supercars split around a red carpet into the door
  // Made from "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0, changed: see tools/import/cars.mjs.
  const SHOW_Z = 8.05
  const SHOW = [
    { name: 'Volt', file: 'files/car-volt.glb', idle: 'files/idle-volt.mp3', rev: 'files/rev-volt.mp3', x: -7.45 },
    { name: 'Quicksilver', file: 'files/car-silver.glb', idle: 'files/idle-silver.mp3', rev: 'files/rev-silver.mp3', x: -4.45 },
    { name: 'Crimson', file: 'files/car-crimson.glb', idle: 'files/idle-crimson.mp3', rev: 'files/rev-crimson.mp3', x: 4.32 },
    { name: 'Azure', file: 'files/car-azure.glb', idle: 'files/idle-azure.mp3', rev: 'files/rev-azure.mp3', x: 6.76 },
  ].map(c => {
    model(c.file, [c.x, 0.035, SHOW_Z])
    box(c.x - 1.02, 0, SHOW_Z - 1.85, c.x + 1.02, 0.72, SHOW_Z + 2.15, { solid: true, opacity: 0 })
    box(c.x - 0.75, 0, SHOW_Z - 1.4, c.x + 0.75, 1.02, SHOW_Z + 0.7, { solid: true, opacity: 0 })
    return { ...c, z: SHOW_Z, seat: pad(c.x, 0, SHOW_Z, 1.5, 1.3, 4.3) }
  })
  model('files/stage.glb', [0, 0, SHOW_Z], { shadow: false }) // the light under them and round their bays
  // Started from beside it: the cars have roofs, and nobody's head would fit under one.
  let sitting = -1, lastRev = -20, idleAt = 0
  const hopOut = () => {
    if (sitting < 0) return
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
  // Two guests out for a walk, moved by the game: she goes up and down the carpet, he goes round the Volt. Clear of the ropes, the pools and the cars.
  const stroll = (file, says, seconds, way) => {
    const thing = person(file, [way[0][0], 0, way[0][1]], 0, 'Walk')
    thing.path(way.map(([x, z]) => spot([x, 0, z])), seconds, { face: true })
    passion(thing, 'say hi', says)
  }
  stroll('files/npc-walk-a.glb', P.walkA, 12.5, [[-0.8, 5.9], [-0.8, 8.5], [-0.8, 10.8], [0, 11.5], [0.8, 10.8], [0.8, 8.5], [0.8, 5.9], [0, 5.2]])
  stroll('files/npc-walk-b.glb', P.walkB, 15, [[-9.6, 9.6], [-9.6, 6.6], [-9.1, 5.4], [-6.6, 5.3], [-6, 6.2], [-6, 8.1], [-6, 10], [-6.6, 10.9], [-9.1, 10.9]])
  const walkGuests = () => {
    const t = plot.time
    if (sitting < 0) return
    const c = SHOW[sitting], p = here()
    if (!p || Math.hypot(p[0] - c.x, p[2] - c.z) > 5) return hopOut() // walked away: the engine goes off
    if (t > idleAt) {
      idleAt = t + 0.95
      sound(c.idle, [c.x, 1, c.z], 0.32)
    }
  }

