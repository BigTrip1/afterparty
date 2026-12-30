  let onPlayKey = () => {}, onRouKey = () => {}, onHud = () => {}
  if (typeof plot.input === 'function') {
    plot.input(e => {
      if (ed.on && adBoard && e.screen === adBoard.id && e.down && e.at) return tapAd(e.at[0], e.at[1])
      if (e.hud) return onHud(e)
      onRouKey(e)
      onPlayKey(e)
    }, { fire: 'play' })
  }
  paintAd()
  plot.after(0.5, () => paintAd())

