  // ---------------------------------------------------------------- Penthouse: 300 $PARTY for the night.
  const homes = [
    { y: LEVEL.pent, name: 'the penthouse', wall: '#e6bd5e', ink: '#111114' },
  ].map(h => ({
    ...h, stay: false,
    night: post(8.3, h.y, -9.05, PINK),
    bed: box(-3.28, h.y, -6.18, -2.12, h.y + 3.45, -5.92, { solid: true, color: h.wall, glow: 0.5 }),
    bath: box(-1.54, h.y, -8.18, -1.16, h.y + 3.45, -7.02, { solid: true, color: h.ink, glow: 0.35 }),
  }))
  const openHome = h => h.stay
  const locks = () => {
    for (const h of homes) {
      const shut = !openHome(h)
      h.bed.set({ solid: shut, visible: shut, opacity: shut ? 1 : 0 })
      h.bath.set({ solid: shut, visible: shut, opacity: shut ? 1 : 0 })
    }
  }
  const checkIn = h => { h.stay = true; locks(); plot.say(`Checked in: ${h.name} is yours tonight. Make it count.`, 5); sound('level-up', [6.8, h.y + 1, -9]) }
  homes[0].night.sells('stay-ph', () => checkIn(homes[0]), { reach: 1.3 })
  for (const h of homes) {
    words('PENTHOUSE', [6.8, h.y + 2.5, -8.75], { size: 0.2, color: GOLD, turn: 180 })
    words('300 $PARTY for the night', [-2.7, h.y + 2.42, -6.05], { size: 0.1, color: GOLD })
    h.bed.use('the penthouse', () => plot.say(openHome(h) ? 'Your suite. Lock the door. Make it a night.' : 'Private. 300 $PARTY for the night.', 4), { reach: 1.4 })
    h.bath.use('the private bath', () => plot.say(openHome(h) ? 'Your bath. Take your time.' : 'Private. Rent the night first.', 3), { reach: 1.3 })
  }
  if (DEV) for (const h of homes) h.stay = true
  locks()

