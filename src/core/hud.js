  // One screen for the lift and every game. Each fills it, and with a back colour the game does not draw its world behind it: faster on a phone.
  const makeHud = () => (typeof plot.hud === 'function'
    ? plot.hud({ pixels: plot.me && plot.me.tall ? [720, 1280] : [1280, 720], back: '#0b0a10' })
    : null)
  let hud = makeHud()
  let hudTall = !!(plot.me && plot.me.tall)
  let GAME = ''
  let slotBrand = 'bandit'
  const slotUi = { turbo: false }
  let hudSince = -9, hudUp = false
  const setView = how => { if (typeof plot.view === 'function') plot.view(how) }
  const holdMe = on => { if (typeof plot.hold === 'function') plot.hold(!!on) }
  const shutHud = () => { if (hud && hud.on && typeof hud.close === 'function') hud.close() }
  /** Opens the screen for a game, after an E. What the player should know is on the screen itself: of two messages in one second only the first is shown. */
  const openScreen = (game, title) => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    taps = []; pointer = null
    GAME = game
    hud.open()
    holdMe(true)
  }

