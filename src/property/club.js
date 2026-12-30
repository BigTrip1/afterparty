  // ---------------------------------------------------------------- The club: the screen and the DJ
  const CHANNELS = [['Channel 1: sunset over the bay', '#ff5a3c', '#ffb347'], ['Channel 2: the reef, live', '#0a7fd6', '#19e6d8'], ['Channel 3: neon nights', '#ff2d95', '#9b5cff'], ['Channel 4: gold hour', '#ffc24a', '#fff6d0'], ['Channel 5: static', '#8a8f98', '#e8ecf2']]
  const screen = box(-3.5, LEVEL.club + 0.96, -11.36, 0.7, LEVEL.club + 3.24, -11.34, { color: '#08060c', glow: 0.4, solid: false })
  const showing = label([-1.4, LEVEL.club + 1.08, -11.28], { size: 0.13 })
  const channel = () => ((Number(plot.kept('tv')) || 0) % CHANNELS.length + CHANNELS.length) % CHANNELS.length
  let zapped = 0
  pad(-4.75, LEVEL.club, -9.75, 0.9, 0.45, 1.6).use('change the channel', () => {
    if (GAME === 'slots' || plot.time < zapped) return
    zapped = plot.time + 1
    plot.keep('tv', (channel() + 1) % CHANNELS.length)
    sound('lever', [-4.75, LEVEL.club + 1, -9.7], 0.4)
  }, { reach: 1.4 })
  const TRACKS = ['Midnight Causeway', 'Pink Flamingo Drive', 'Low Tide, High Bass', 'Palm Shadow', 'Chrome Sunrise']
  const playing = label([0, LEVEL.club + 4.24, 1.7], { size: 0.17, turn: 180 })
  const track = () => ((Number(plot.kept('dj')) || 0) % TRACKS.length + TRACKS.length) % TRACKS.length
  // Five bars of light behind the booth and four beams over the floor, all run from the shared clock so everyone sees one show.
  const bars = Array.from({ length: 5 }, (_, i) => box(-1.6 + i * 0.8, LEVEL.club + 0.35, 1.72, -1.2 + i * 0.8, LEVEL.club + 4.15, 1.76, { color: WHITE, glow: 1, solid: false }))
  const BEAM = 4.2
  const beams = Array.from({ length: 4 }, () => made.cone({ size: [1.1, BEAM, 1.1], color: WHITE, glow: 1.5, opacity: 0.16 }))
  let dropped = -100, dropWait = 0
  let musicOn = true
  const drop = () => {
    dropped = plot.time
    if (!musicOn) return
    sound('blast', [0, LEVEL.club + 1.5, 0.5], 0.85)
    for (let i = 1; i <= 10; i++) plot.after(i * 0.35, () => { if (musicOn) sound(i % 2 ? 'hit' : 'step', [0, LEVEL.club + 1.5, 0.5], 0.55) })
  }
  pad(0, LEVEL.club + 0.3, 1.3, 2.4, 1, 0.7).use('drop the next track', () => {
    if (plot.time < dropWait) return plot.say('Let this one play a moment.', 2)
    dropWait = plot.time + 6
    plot.keep('dj', (track() + 1) % TRACKS.length)
    plot.send({ k: 'drop' })
    drop()
  }, { reach: 1 })
  const beamBeat = beat(30), barBeat = beat(15)
  const lightShow = () => {
    const t = plot.time, beat = 1 - ((t * 2) % 1), hot = musicOn && t - dropped < 8
    if (!beamBeat(t)) return
    if (barBeat(t) || hot) bars.forEach((b, i) => b.set({ glow: 0.08 + 2.2 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 3 + (hot ? beat * 2.4 : 0), color: hot && i % 2 ? GOLD : WHITE }))
    beams.forEach((b, i) => {
      const lean = 0.55 * Math.sin(t * (hot ? 3.2 : 0.75) + i * 1.05), x = -3.3 + i * 2.2
      b.set({ at: spot([x + BEAM * Math.sin(lean), LEVEL.club + 4.5 - BEAM * Math.cos(lean), -3.2]), turn: [0, quarter, lean * 180 / Math.PI], color: i % 2 ? GOLD : WHITE, glow: (0.45 + beat * (hot ? 4.2 : 1.1)) * (musicOn ? 1 : 0.2), opacity: (hot ? 0.38 : 0.12) * (musicOn ? 1 : 0.2) })
    })
    stageLamp.set({
      color: hot ? (Math.floor(t * 2) % 2 ? PINK : GOLD) : '#4a5160',
      at: spot([hot ? Math.sin(t * 2.4) * 1.1 : 0, LEVEL.club + 3.8, hot ? -2.6 + Math.cos(t * 1.9) * 0.7 : -2.6]),
    })
  }
  lightShow()

