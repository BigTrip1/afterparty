  // One HUD for pool, slots, and darts. back: null — fill opaque for pool/slots, draw only glass for darts.
  const makeHud = () => (typeof plot.hud === 'function'
    ? plot.hud({ pixels: plot.me && plot.me.tall ? [720, 1280] : [1280, 720], back: null })
    : null)
  let hud = makeHud()
  let hudTall = !!(plot.me && plot.me.tall)
  let GAME = ''
  let slotBrand = 'bandit'
  const poolDrag = { from: null, to: null, down: false, x: 0, y: 0, on: false }
  const dartPtr = { x: 0, y: 80 }
  const slotUi = { turbo: false }
  let hudSince = -9, hudUp = false
  const setView = how => { if (typeof plot.view === 'function') plot.view(how) }
  const holdMe = on => { if (typeof plot.hold === 'function') plot.hold(!!on) }
  const shutHud = () => { if (hud && hud.on && typeof hud.close === 'function') hud.close() }

