  // Roof billboard: sit and type or paint. 1000 coins to post. Everyone sees plot.keep('ad').
  const AD_INK = ['#141018', GOLD, PINK, TEAL, WHITE, '#ff2d2d', '#2d6bff', '#2ecc55']
  const GW = 40, GH = 10
  const KEYS = [
    ...'QWERTYUIOP'.split('').map((c, i) => ({ c, x: 4 + i * 40, y: 76, w: 38, h: 14 })),
    ...'ASDFGHJKL'.split('').map((c, i) => ({ c, x: 24 + i * 40, y: 92, w: 38, h: 14 })),
    ...'ZXCVBNM'.split('').map((c, i) => ({ c, x: 44 + i * 40, y: 108, w: 38, h: 14 })),
    { c: ' ', x: 324, y: 108, w: 56, h: 14, name: 'spc' },
    { c: '<', x: 384, y: 108, w: 28, h: 14, name: 'del' },
    { c: 'P', x: 416, y: 76, w: 92, h: 46, name: 'POST' },
  ]
  const ed = { on: false, mode: 'text', msg: '', grid: '0'.repeat(GW * GH), ink: 2 }
  const neonLine = (c, text, y, col, size) => {
    c.save()
    c.font = `italic 900 ${size}px Arial Black, Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.shadowColor = col
    c.shadowBlur = 18
    c.fillStyle = col
    c.fillText(text, adW / 2, y)
    c.shadowBlur = 0
    c.fillStyle = '#fff8ee'
    c.globalAlpha = 0.55
    c.fillText(text, adW / 2, y)
    c.restore()
  }
  const paintBoard = (c, ad) => {
    c.fillStyle = '#120e08'
    c.fillRect(0, 0, adW, adH)
    c.strokeStyle = GOLD
    c.lineWidth = 3
    c.strokeRect(2, 2, adW - 4, adH - 4)
    if (ad && ad.t === 'x' && ad.m) {
      const lines = String(ad.m).toUpperCase().slice(0, 48).split(/\s+/).reduce((a, w) => {
        const last = a[a.length - 1]
        if (last && (last + ' ' + w).length <= 18) a[a.length - 1] = last + ' ' + w
        else a.push(w)
        return a
      }, [])
      const top = lines.length === 1 ? 64 : 44
      lines.slice(0, 2).forEach((line, i) => neonLine(c, line, top + i * 44, i ? PINK : GOLD, i ? 38 : 28))
      return
    }
    if (ad && ad.t === 'd' && typeof ad.g === 'string') {
      const cw = adW / GW, ch = adH / GH
      for (let i = 0; i < ad.g.length && i < GW * GH; i++) {
        const n = parseInt(ad.g[i], 16)
        if (!n) continue
        c.fillStyle = AD_INK[n % AD_INK.length]
        c.fillRect((i % GW) * cw, Math.floor(i / GW) * ch, cw + 0.5, ch + 0.5)
      }
      return
    }
    neonLine(c, 'WELCOME TO THE', 40, GOLD, 22)
    neonLine(c, 'MILE HIGH CLUB', 86, PINK, 36)
  }
  const hitKey = (x, y) => KEYS.find(k => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)
  const paintAd = () => {
    if (!adBoard || !adBoard.ctx) return
    const c = adBoard.ctx
    const live = plot.kept('ad')
    if (!ed.on) {
      paintBoard(c, live)
      adBoard.show()
      return
    }
    paintBoard(c, ed.mode === 'text' ? { t: 'x', m: ed.msg || 'TYPE YOUR AD' } : { t: 'd', g: ed.grid })
    c.fillStyle = 'rgba(0,0,0,0.55)'
    c.fillRect(0, 72, adW, 56)
    KEYS.forEach(k => {
      c.fillStyle = k.name === 'POST' ? GOLD : '#2a2430'
      c.fillRect(k.x, k.y, k.w, k.h)
      c.fillStyle = k.name === 'POST' ? '#111' : WHITE
      c.font = 'bold 11px Arial, sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(k.name || k.c, k.x + k.w / 2, k.y + k.h / 2)
    })
    c.fillStyle = ed.mode === 'text' ? PINK : '#2a2430'
    c.fillRect(8, 3, 44, 12)
    c.fillStyle = ed.mode === 'draw' ? TEAL : '#2a2430'
    c.fillRect(56, 3, 44, 12)
    c.fillStyle = WHITE
    c.font = 'bold 10px Arial, sans-serif'
    c.textAlign = 'center'
    c.fillText('TEXT', 30, 10)
    c.fillText('DRAW', 78, 10)
    c.textAlign = 'left'
    c.fillText(DEV ? 'DEV  post free' : '1000 coins to POST', 110, 10)
    if (ed.mode === 'draw') {
      AD_INK.forEach((col, i) => {
        if (!i) return
        c.fillStyle = col
        c.fillRect(300 + i * 22, 4, 20, 12)
        if (ed.ink === i) { c.strokeStyle = WHITE; c.strokeRect(300 + i * 22, 4, 20, 12) }
      })
    }
    adBoard.show()
  }
  const postAd = () => {
    const go = () => {
      plot.keep('ad', ed.mode === 'draw' ? { t: 'd', g: ed.grid } : { t: 'x', m: ed.msg.slice(0, 48) })
      plot.send({ k: 'ad' })
      ed.on = false
      if (adBoard.close) adBoard.close()
      paintAd()
      plot.say('Your ad is on the roof.', 4)
      sound('gong', [-1.75, LEVEL.deck + 2, -11], 0.45)
    }
    if (DEV || typeof plot.charge !== 'function') return go()
    plot.charge(1000, 'roof ad', ok => { if (ok) go(); else plot.say('Ad not posted. Need 1000 coins.', 3) })
  }
  const tapAd = (x, y) => {
    if (y < 18 && x < 100) {
      ed.mode = x < 52 ? 'text' : 'draw'
      paintAd()
      return
    }
    if (ed.mode === 'draw' && y < 18 && x >= 300) {
      const ink = Math.floor((x - 300) / 22)
      if (ink >= 1 && ink <= 7) { ed.ink = ink; paintAd() }
      return
    }
    if (y < 72 && ed.mode === 'draw') {
      const i = Math.floor(x / (adW / GW)) + Math.floor(y / (adH / GH)) * GW
      if (i >= 0 && i < GW * GH) {
        const g = ed.grid.split('')
        g[i] = String(ed.ink)
        ed.grid = g.join('')
        paintAd()
      }
      return
    }
    const k = hitKey(x, y)
    if (!k) return
    if (k.name === 'POST') return postAd()
    if (k.c === '<') ed.msg = ed.msg.slice(0, -1)
    else if (k.c === ' ' || /[A-Z]/.test(k.c)) {
      ed.mode = 'text'
      if (ed.msg.length < 48) ed.msg += k.c
    }
    paintAd()
  }
  adBoard.use('advertise on the board', () => {
    ed.on = true
    ed.mode = 'text'
    ed.msg = ''
    plot.say('Type on the keys, or tap DRAW and stamp colours. POST is 1000 coins.', 6)
    paintAd()
  }, { reach: 8 })
  adBoard.opened(on => { ed.on = on; if (!on) paintAd() })
