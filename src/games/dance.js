  // ---------------------------------------------------------------- Dance floor: free. Coins for hitting the beat, more for a run.
  const onDance = p => !!p && floor === CLUB && Math.abs(p[0] + 1) < 3.2 && p[2] > -5.7 && p[2] < -0.7
  bothSides('DANCE FLOOR: press when the ring closes', [-1, LEVEL.club + 0.3, -5.85], { size: 0.15, color: PINK })
  const musicPost = post(-4.6, LEVEL.club, -1.2, TEAL, 0.7)
  const bindMusic = () => musicPost.use(musicOn ? 'club music off' : 'club music on', () => { musicOn = !musicOn; bindMusic() }, { reach: 1.4 })
  bindMusic()
  // Our own loop (tools/make-music.mjs), two beats to a second like the lights, for who is in the club. The sound card has its own clock:
  // so it sets off on a beat, and again every four rounds, in the silence at its seam. Its first beat is 23 ms in.
  let music = null, musicNext = 0
  const loopMusic = volume => plot.loop('files/club-loop.mp3', { at: spot([0, LEVEL.club + 1.6, 0.5]), volume, reach: 18 })
  loopMusic(0).stop() // fetches it, for later
  each(0.2, () => {
    const t = plot.time, wanted = () => musicOn && floor === CLUB && !!here()
    if (!wanted()) { music?.stop(); music = null; musicNext = 0 }
    else if (t > musicNext - 0.3) {
      const at = music ? musicNext : Math.ceil((t + 0.1) * 2) / 2
      musicNext = at + (music ? 96 : 24) // the first may have started late, still loading
      plot.after(at - 0.08 - t, () => { music?.stop(); music = wanted() ? loopMusic(0.3) : null })
    }
  })
  // The floor lights up on every beat, and a ring closes round the player's feet: press when it is as small as the disc.
  const DANCES = ['Groove', 'Kick Step', 'Running Man', 'Disco'], flat = { color: WHITE, glow: 3, shadow: false, visible: false }
  const floorLight = pad(-0.9, LEVEL.club + 0.03, -3.2, 6.2, 0.01, 4.8, { color: PINK, glow: 2.4, shadow: false })
  const feet = made.cylinder({ ...flat, size: [0.9, 0.012, 0.9], opacity: 0.5 })
  const ringLook = { ...flat, size: [1, 1, 0.05], turn: [90, 0, 0] }, closing = thrifty(plot.ring(ringLook), ringLook)
  let danceRun = 1, lastBeat = 0, danceInk = WHITE, streakShown = null
  const danceStep = (p, t) => {
    const beat = Math.floor(t * 2), part = t * 2 - beat, visible = onDance(p), scale = 2.6 - 1.6 * part, [x, , z] = spot(p), color = t * 2 > lastBeat + 0.5 ? WHITE : danceInk
    if (t * 2 > lastBeat + 4.5) danceRun = 1
    floorLight.set({ opacity: floor === CLUB ? 0.03 + 0.3 * (1 - part) ** 2 : 0, color: beat % 2 ? PINK : TEAL })
    feet.set({ visible, color, at: [x, LEVEL.club + 0.05, z] })
    closing.set({ visible, color, scale, at: [x, LEVEL.club + 0.07, z - scale / 2] })
    const streak = visible && danceRun > 1 ? `x${danceRun}` : null
    if (streak !== streakShown) plot.stat('Dance streak', streakShown = streak)
  }
  // One press counts for each beat, so pressing faster wins nothing.
  pad(-1, LEVEL.club, -3.2, 6, 0.2, 4.8).use('dance to the beat', () => {
    const p = here(), beat = Math.round(plot.time * 2), off = plot.time * 2 - beat, hit = off > -0.2 && off < 0.28
    if (!onDance(p) || beat === lastBeat) return
    lastBeat = beat
    danceRun = hit ? Math.min(8, danceRun + 1) : 1
    danceInk = hit ? GOLD : '#ff3b30'
    plot.act(DANCES[Math.max(0, (danceRun >> 1) - 1)])
    if (hit) return award(2 * danceRun, `dancing, x${danceRun}`, p)
    sound('tick', p, 0.3)
    plot.say(off < 0 ? 'Too early. Wait until the ring closes.' : 'Too late. Press as it closes.', 2)
  }, { reach: 1.2 })
