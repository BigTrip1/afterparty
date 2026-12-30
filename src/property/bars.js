  // ---------------------------------------------------------------- Drinks at the three bars
  // A drink is poured where its buyer can see it, and goes down as they stand there.
  const glasses = []
  const glassAt = (x, y, z) => {
    const g = {
      at: [x, y, z], until: 0, from: 0, beside: [],
      glass: made.cylinder({ at: spot([x, y, z]), size: [0.13, 0.22, 0.13], color: WHITE, opacity: 0.3, visible: false }),
      drink: made.cylinder({ at: spot([x, y + 0.01, z]), size: [0.1, 0.19, 0.1], color: WHITE, glow: 1.2, visible: false }),
    }
    glasses.push(g)
    return g
  }
  const serve = (g, color, line, pop = 'splash-small', beside = []) => {
    g.beside.forEach(t => t.set({ visible: false }))
    g.beside = beside
    beside.forEach(t => t.set({ visible: true }))
    g.from = plot.time; g.until = plot.time + 8
    g.glass.set({ visible: true })
    g.drink.set({ visible: true, color, glow: 1.2, scale: [1, 1, 1] })
    sound(pop, g.at, 0.6)
    plot.after(1, () => sound('chips', g.at, 0.4))
    plot.say(line, 4)
  }
  const bottle = (x, y, z, color) => pad(x, y, z, 0.14, 0.34, 0.14, { opacity: 1, color, glow: 1.4 })
  const beach = glassAt(10.25, 1.12, 7.3), sky = glassAt(-5.6, LEVEL.deck + 1.12, -9.75)
  bottle(10.4, 1.12, 6.2, '#7dff9a').sells('mint-cooler', () => serve(beach, '#7dff9a', 'One mint cooler, ice cold. For you. Cheers, trouble.'), { reach: 1.5 })
  bottle(10.4, 1.12, 8.4, '#ff8a2a').sells('sunset-punch', () => serve(beach, '#ff8a2a', 'Sunset punch. I poured it pretty. Do not waste it.'), { reach: 1.5 })
  bottle(-6.4, LEVEL.deck + 1.12, -9.8, PINK).use('a poolside spritz — on the house', () => serve(sky, PINK, 'A poolside spritz. Sip it slow. I am watching.'), { reach: 1.5 })

