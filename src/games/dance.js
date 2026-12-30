  // ---------------------------------------------------------------- Dance floor: free. Coins for hitting the beat, a multiplier for a run.
  const onDance = p => !!p && p[1] > LEVEL.club - 0.2 && p[1] < LEVEL.club + 2 && p[0] > -4.2 && p[0] < 4.2 && p[2] > -2.4 && p[2] < 1.15
  let danceCombo = 1, danceWait = 0
  bothSides('DANCE FLOOR: E on the beat. Coins.', [0, LEVEL.club + 0.12, -2.55], { size: 0.13, color: PINK })
  const musicPost = post(-3.55, LEVEL.club, -2.35, TEAL, 0.7)
  const bindMusic = () => musicPost.use(musicOn ? 'club music off' : 'club music on', () => {
    musicOn = !musicOn
    bindMusic()
    plot.say(musicOn ? 'Club music on.' : 'Club music off. The floor is quiet.', 3)
    if (musicOn) sound('blast', [0, LEVEL.club + 1.4, -0.6], 0.45)
  }, { reach: 1.4 })
  bindMusic()
  pad(0, LEVEL.club, -0.6, 8, 0.2, 3.4).use('dance to the beat', () => {
    const p = here()
    if (!onDance(p) || plot.time < danceWait) return
    danceWait = plot.time + 0.5
    const beat = (plot.time * 2) % 1
    const hit = beat < 0.22 || beat > 0.82
    if (!hit) { danceCombo = 1; plot.say('Off the beat. Combo lost.', 2); if (musicOn) sound('tick', p, 0.3); return }
    danceCombo = Math.min(8, danceCombo + 1)
    const n = Math.min(16, 2 * danceCombo)
    award(n, `dancing, x${danceCombo}`, p)
    plot.say(danceCombo > 4 ? `On fire: x${danceCombo}. ${n} coins.` : `On beat. x${danceCombo}, ${n} coins.`, 2)
    if (musicOn) sound(danceCombo > 4 ? 'level-up' : 'hit', [0, LEVEL.club + 1.2, 0], 0.45)
  }, { reach: 1.2 })

