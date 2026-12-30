  const drawDartHud = (c, W, H) => {
    const m = dartMap(W, H)
    const [px, py] = m.toPx(dartPtr.x, dartPtr.y)
    const aim = hit(dartPtr.x, dartPtr.y)
    c.strokeStyle = 'rgba(255,255,255,0.9)'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(px - 22, py); c.lineTo(px - 7, py); c.moveTo(px + 7, py); c.lineTo(px + 22, py)
    c.moveTo(px, py - 22); c.lineTo(px, py - 7); c.moveTo(px, py + 7); c.lineTo(px, py + 22)
    c.stroke()
    c.beginPath(); c.arc(px, py, 6, 0, TAU); c.stroke()
    c.fillStyle = 'rgba(0,0,0,0.5)'
    c.fillRect(0, 0, W, 70)
    c.fillRect(0, H - 58, W, 58)
    c.fillStyle = GOLD
    c.font = `bold ${Math.max(16, Math.round(W * 0.026))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(dartHead(), W / 2, 26)
    c.fillStyle = WHITE
    c.font = `bold ${Math.max(13, Math.round(W * 0.018))}px Arial, sans-serif`
    const last = dg.last
    const line = dg.bust && last ? `BUST  ${shortHit(last)}` : last ? `HIT  ${shortHit(last)}  ${last.pts}` : (aim ? aim.name : 'AIM')
    c.fillText(line, W / 2, 52)
    const slots = [0, 1, 2].map(i => shortHit(dg.visitHits[i]))
    c.fillText(`VISIT  ${slots.join('   ')}   ·   MOVE TO AIM, CLICK TO THROW`, W / 2, H - 28)
    dg.log.forEach(([x, y], i) => {
      const [dx, dy] = m.toPx(x, y)
      c.fillStyle = i === dg.log.length - 1 ? WHITE : 'rgba(255,255,255,0.55)'
      c.beginPath(); c.arc(dx, dy, i === dg.log.length - 1 ? 7 : 5, 0, TAU); c.fill()
    })
  }
  const drawPoolBall = (c, i, x, y, r) => {
    c.fillStyle = 'rgba(0,0,0,0.35)'
    c.beginPath(); c.arc(x + r * 0.18, y + r * 0.22, r, 0, TAU); c.fill()
    c.fillStyle = COLOURS[i]
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    if (!i) {
      c.fillStyle = 'rgba(255,255,255,0.55)'
      c.beginPath(); c.arc(x - r * 0.28, y - r * 0.28, r * 0.28, 0, TAU); c.fill()
      return
    }
    const stripe = i >= 9
    if (stripe) {
      c.save()
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip()
      c.fillStyle = WHITE
      c.fillRect(x - r, y - r * 0.38, r * 2, r * 0.76)
      c.restore()
    }
    c.fillStyle = WHITE
    c.beginPath(); c.arc(x, y, r * 0.42, 0, TAU); c.fill()
    c.fillStyle = i === 8 ? '#111' : '#1a1220'
    c.font = `bold ${Math.max(8, Math.round(r * 0.78))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(String(i), x, y + 0.5)
  }
  const drawPoolHud = (c, W, H) => {
    c.fillStyle = '#0b0a10'
    c.fillRect(0, 0, W, H)
    const m = poolMap(W, H), rail = m.rail, br = Math.max(7, m.br)
    const x0 = m.cx - m.fw / 2, y0 = m.cy - m.fh / 2
    c.fillStyle = '#5a3218'
    c.beginPath()
    if (c.roundRect) c.roundRect(x0 - rail, y0 - rail, m.fw + rail * 2, m.fh + rail * 2, rail * 0.55)
    else c.rect(x0 - rail, y0 - rail, m.fw + rail * 2, m.fh + rail * 2)
    c.fill()
    c.fillStyle = '#3a1e0c'
    c.fillRect(x0 - rail * 0.28, y0 - rail * 0.28, m.fw + rail * 0.56, m.fh + rail * 0.56)
    c.fillStyle = '#1c7a45'
    c.fillRect(x0, y0, m.fw, m.fh)
    c.fillStyle = '#176b3c'
    c.fillRect(x0, y0, m.fw, 3)
    c.fillRect(x0, y0 + m.fh - 3, m.fw, 3)
    const diamond = (x, y) => {
      c.fillStyle = '#e8d9b0'
      c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y); c.lineTo(x, y + 5); c.lineTo(x - 4, y); c.closePath(); c.fill()
    }
    for (let i = 1; i <= 3; i++) {
      diamond(x0 + m.fw * i / 4, y0 - rail * 0.55)
      diamond(x0 + m.fw * i / 4, y0 + m.fh + rail * 0.55)
    }
    diamond(x0 - rail * 0.55, y0 + m.fh / 2)
    diamond(x0 + m.fw + rail * 0.55, y0 + m.fh / 2)
    const pr = Math.max(11, br * 1.55)
    POCKETS.forEach(([px, pz]) => {
      const [x, y] = m.toPx(px, pz)
      c.fillStyle = '#2a1810'
      c.beginPath(); c.arc(x, y, pr + 3, 0, TAU); c.fill()
      c.fillStyle = '#050308'
      c.beginPath(); c.arc(x, y, pr, 0, TAU); c.fill()
    })
    const cueB = pg.balls[0]
    let pwr = 0
    if (myShot() && cueB && !cueB.in) {
      const aim = poolDrag.on ? poolCueAim(poolDrag.x, poolDrag.y) : null
      if (aim) { pg.angle = aim.angle; if (poolDrag.down) pwr = aim.power }
      const hit = aimHit(pg.angle)
      const [cx, cy] = m.toPx(cueB.x, cueB.z)
      const [gx, gy] = m.toPx(hit.gx, hit.gz)
      const legal = hit.aimI && legalBall(me, hit.aimI)
      c.save()
      c.strokeStyle = pwr > 0.78 ? '#ff3b3b' : (legal || !hit.aimI ? 'rgba(255,255,255,0.92)' : '#ff5a5a')
      c.lineWidth = 2
      c.setLineDash([7, 7])
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(gx, gy); c.stroke()
      c.setLineDash([])
      c.restore()
      c.fillStyle = 'rgba(255,255,255,0.28)'
      c.beginPath(); c.arc(gx, gy, br + 2, 0, TAU); c.fill()
      c.strokeStyle = 'rgba(255,255,255,0.7)'
      c.lineWidth = 1.5
      c.stroke()
      const back = 1.15 + pwr * 1.15
      const [sx, sy] = m.toPx(cueB.x - hit.dx * back, cueB.z - hit.dz * back)
      const [tx, ty] = m.toPx(cueB.x - hit.dx * 0.12, cueB.z - hit.dz * 0.12)
      c.strokeStyle = '#c4a574'
      c.lineWidth = Math.max(5, br * 0.42)
      c.lineCap = 'round'
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke()
      c.strokeStyle = '#5c3a22'
      c.lineWidth = Math.max(3, br * 0.22)
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke()
    }
    pg.balls.forEach((b, i) => {
      if (b.in) return
      const [x, y] = m.toPx(b.x, b.z)
      drawPoolBall(c, i, x, y, br)
    })
    const trayY = 36
    let tx = 24
    ;[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].forEach(i => {
      if (!pg.balls[i]?.in) return
      drawPoolBall(c, i, tx, trayY, 11)
      tx += 26
    })
    const barX = W - 46, barY = m.top, barH = H - m.top - 48, barW = 18
    c.fillStyle = '#1a1420'
    c.fillRect(barX, barY, barW, barH)
    c.strokeStyle = '#5a4a40'
    c.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1)
    if (pwr > 0) {
      const fill = barH * pwr
      c.fillStyle = pwr > 0.78 ? '#ff2d2d' : pwr > 0.42 ? GOLD : '#7CFF6B'
      c.fillRect(barX + 2, barY + barH - fill, barW - 4, fill)
    }
    c.fillStyle = GOLD
    c.font = `bold ${Math.max(15, Math.round(W * 0.022))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(`8-BALL  ·  ${gName(pg.group)}  ·  ${pg.shots} SHOTS`, W / 2, 18)
    c.fillStyle = WHITE
    c.font = `bold ${Math.max(12, Math.round(W * 0.015))}px Arial, sans-serif`
    c.fillText(pg.rolling ? 'ROLLING' : (poolDrag.down ? 'POWER  ·  LET GO TO SHOOT' : 'MOVE TO AIM  ·  PULL BACK TO SHOOT'), W / 2, H - 18)
  }
