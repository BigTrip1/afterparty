  const paintHud = () => {
    if (!hud || !hud.on || !hud.ctx || !GAME) return
    const c = hud.ctx, W = hud.width, H = hud.height
    c.clearRect(0, 0, W, H)
    if (GAME === 'pool') drawPoolHud(c, W, H)
    else if (GAME === 'slots') drawSlotHud(c, W, H)
    else if (GAME === 'darts') drawDartHud(c, W, H)
    else if (GAME === 'lift') { taps = []; drawLift(c, W, H) }
    else if (GAME === 'roulette' || GAME === 'cards') { taps = []; if (GAME === 'cards') drawCards(c, W, H); else drawRoulette(c, W, H) }
    hud.show()
  }
  onHud = e => {
    if (!hud || !hud.on || !GAME) return
    const W = hud.width, H = hud.height
    const at = e.at
    if (e.key === 'use' && plot.time - hudSince < 0.4) return // the E that opened it
    if (GAME === 'roulette' || GAME === 'cards' || GAME === 'lift') {
      if (at) pointer = at
      if (GAME === 'lift' && e.down && (e.key === 'up' || e.key === 'down')) { pointer = null; cabPick = (cabPick + (e.key === 'up' ? 1 : FLOORS.length - 1)) % FLOORS.length }
      if (!e.down || (e.key !== 'use' && e.key !== 'fire')) return
      const t = e.key === 'use' || !at ? taps.find(k => k.main) : [...taps].reverse().find(k => inBox(k.b, at[0], at[1]))
      if (t) t.fn()
      return
    }
    if (GAME === 'pool' || GAME === 'darts') return e.finger ? undefined : (GAME === 'pool' ? poolInput : dartInput)(e, W, H)
    if (GAME === 'slots') {
      if (e.down && (e.key === 'fire' || e.key === 'use' || e.key === 'play')) {
        if (e.key === 'use') return spinSlot()
        if (at && inBox(slotLay(W, H).turbo, at[0], at[1])) slotUi.turbo = !slotUi.turbo
        else spinSlot()
      }
    }
  }
  const bindHud = () => {
    if (!hud || typeof hud.opened !== 'function') return
    hud.opened(on => {
      if (on) { hudUp = true; hudSince = plot.time; return }
      const was = GAME
      // For 5 seconds after a player closes a screen the game opens no other: say so, or E seems broken.
      if (was && !hudUp) plot.say('One moment, then press E again.', 2)
      hudUp = false
      GAME = ''
      holdMe(false)
      setView(null)
      if (was === 'darts') stopDarts()
      if (was === 'pool') stopPool()
      if (was === 'roulette' || was === 'cards') leaveTable(was)
      if (was === 'slots') { slot.i = -1; slotShown(''); bindSlot() }
    })
  }
  bindHud()
