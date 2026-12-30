  // HOME OF THE HORUS: an eye of our own that winks when a cucumber pokes it. Everyone sees the same, from plot.time.
  model('files/horus-eye.glb')
  const brow = model('files/horus-brow.glb'), cucumber = model('files/cucumber.glb')
  const lids = ['files/horus-lid-0.glb', 'files/horus-lid-1.glb', 'files/horus-lid-2.glb'].map(f => model(f, [0, 0, 0], { visible: false }))
  const CUKE_WAY = [0.758, 0.259, 0.598], WINK_EVERY = 8
  const ease = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k) }
  const signBeat = beat(30)
  let lidShown = -1, winked = false
  const signShow = () => {
    const t = plot.time
    if (!signBeat(t)) return
    const c = t % WINK_EVERY
    // Slides in from 3 s to 4.2 s, is held while the eye is shut, and slides out again from 5.4 s.
    const inside = ease((c - 3) / 1.2) * (1 - ease((c - 5.4) / 1.2)), out = 1.9 - 3.1 * inside
    cucumber.set({ at: spot(CUKE_WAY.map(v => v * out)) })
    const shut = ease((c - 4.05) / 0.28) * (1 - ease((c - 5.25) / 0.35))
    const lid = shut < 0.12 ? -1 : shut < 0.45 ? 0 : shut < 0.85 ? 1 : 2
    if (lid !== lidShown) { lidShown = lid; lids.forEach((l, i) => l.set({ visible: i === lid })) }
    brow.set({ at: spot([0, -0.32 * shut, 0]) })
    if (c < 1) winked = false
    if (c > 5.4 && !winked) {
      winked = true
      if (typeof plot.burst === 'function') plot.burst('sparkle', { at: spot([0, 14.6, 3.4]), color: GOLD, count: 24 })
    }
  }
  signShow()
  // Miami neon on the frame: four bands from the street up, each in two colours that take turns. Two steps a second,
  // so no tube goes on and off more than once a second. The same on every screen.
  const miami = [
    ['files/miami-0-0.glb', 'files/miami-0-1.glb'],
    ['files/miami-1-0.glb', 'files/miami-1-1.glb'],
    ['files/miami-2-0.glb', 'files/miami-2-1.glb'],
    ['files/miami-3-0.glb', 'files/miami-3-1.glb'],
  ].map(pair => pair.map(f => model(f)))
  let miamiStep = -1
  const miamiShow = () => {
    const step = Math.floor(plot.time * 2) % 48
    if (step === miamiStep) return
    miamiStep = step
    miami.forEach((pair, band) => pair.forEach((tubes, half) => {
      const on = step < 16 ? (step + band) % 2 === half // the colours swap
        : step < 28 ? band <= (step - 16) % 6 // light climbs from the street to the tip
        : step < 36 ? true
        : (band * 2 + half - step % 4 + 8) % 4 < 2 // a chase round the bands
      tubes.set({ visible: on })
    }))
  }
  miamiShow()

