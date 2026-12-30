  const paintHud = () => {
    if (!hud || !hud.on || !hud.ctx || !GAME) return
    bindHudPointer()
    const c = hud.ctx, W = hud.width, H = hud.height
    c.clearRect(0, 0, W, H)
    if (GAME === 'pool') drawPoolHud(c, W, H)
    else if (GAME === 'slots') drawSlotHud(c, W, H)
    else if (GAME === 'darts') drawDartHud(c, W, H)
    else if (GAME === 'lift') { taps = []; drawLift(c, W, H) }
    else if (GAME === 'roulette' || GAME === 'cards') { taps = []; if (GAME === 'cards') drawCards(c, W, H); else drawRoulette(c, W, H) }
    hud.show()
  }
  const firePool = (px, py) => {
    if (!myShot() || pg.rolling || !hud) return
    const a = poolCueAim(px, py)
    if (!a || a.power < 0.08) return
    pg.angle = a.angle
    strike(Math.round(pg.angle * 1000), Math.round(a.power * 1000), me)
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
    if (GAME === 'pool') {
      if (e.down && e.key === 'left') pg.angle += 0.07
      if (e.down && e.key === 'right') pg.angle -= 0.07
      if (at && (e.key === 'move' || e.key === 'fire')) {
        poolDrag.x = at[0]; poolDrag.y = at[1]; poolDrag.on = true
        if (myShot()) {
          const a = poolCueAim(at[0], at[1])
          if (a) pg.angle = a.angle
        }
      }
      if (e.key === 'fire' && at) {
        if (e.down) { poolDrag.down = true; poolDrag.from = at; poolDrag.to = at }
        else {
          firePool(at[0], at[1])
          poolDrag.down = false
          poolDrag.from = poolDrag.to = null
        }
      }
      if (e.down && (e.key === 'use' || e.key === 'play')) {
        if (at && poolDrag.on) firePool(at[0], at[1])
        else if (poolDrag.on) firePool(poolDrag.x, poolDrag.y)
        else strike(Math.round(pg.angle * 1000), 550, me)
      }
      return
    }
    if (GAME === 'darts') {
      if (at) {
        const [x, y] = dartMap(W, H).toBoard(at[0], at[1])
        dartPtr.x = x
        dartPtr.y = y
      }
      if (e.down && (e.key === 'fire' || e.key === 'use')) tapDarts()
      return
    }
    if (GAME === 'slots') {
      if (e.down && (e.key === 'fire' || e.key === 'use' || e.key === 'play')) {
        if (e.key === 'use') return spinSlot()
        if (at && inBox(slotLay(W, H).turbo, at[0], at[1])) slotUi.turbo = !slotUi.turbo
        else spinSlot()
      }
    }
  }
  const bindHudPointer = () => {
    const canvas = hud && (hud.canvas || (hud.ctx && hud.ctx.canvas))
    if (!canvas || canvas._apPtr || typeof canvas.getBoundingClientRect !== 'function') return
    canvas._apPtr = true
    const hudAt = e => {
      const r = canvas.getBoundingClientRect()
      if (r.width < 2 || r.height < 2) return null
      return [(e.clientX - r.left) / r.width * hud.width, (e.clientY - r.top) / r.height * hud.height]
    }
    canvas.addEventListener('pointerdown', e => {
      if (!hud.on || !GAME) return
      const p = hudAt(e)
      if (p) onHud({ key: 'fire', down: true, at: p, hud: true })
    })
    canvas.addEventListener('pointermove', e => {
      if (!hud.on || !GAME) return
      const p = hudAt(e)
      if (p) onHud({ key: 'move', down: !!e.buttons, at: p, hud: true })
    })
    canvas.addEventListener('pointerup', e => {
      if (!hud.on || !GAME) return
      const p = hudAt(e)
      if (p) onHud({ key: 'fire', down: false, at: p, hud: true })
    })
  }
  const bindHud = () => {
    if (!hud || typeof hud.opened !== 'function') return
    hud.opened(on => {
      if (on) { hudUp = true; hudSince = plot.time; return bindHudPointer() }
      const was = GAME
      // For 5 seconds after a player closes a screen the game opens no other: say so, or E seems broken.
      if (was && !hudUp) plot.say('One moment, then press E again.', 2)
      hudUp = false
      GAME = ''
      poolDrag.from = poolDrag.to = null
      poolDrag.down = false
      poolDrag.on = false
      holdMe(false)
      setView(null)
      if (was === 'darts') stopDarts()
      if (was === 'pool') stopPool()
      if (was === 'roulette' || was === 'cards') leaveTable(was)
      if (was === 'slots') { slot.i = -1; slotShown(''); bindSlot() }
    })
  }
  bindHud()
