  const blitSheet = (c, key, x, y, w, h) => {
    const src = SLOT_SHEET[key]
    if (!slotSheet || !src) return false
    c.drawImage(slotSheet, src[0], src[1], src[2], src[3], x, y, w, h)
    return true
  }
  const drawSym = (c, kind, x, y, s) => {
    if (blitSheet(c, kind, x - s, y - s, s * 2, s * 2)) return
    c.save()
    c.translate(x, y)
    if (kind === 'cherry') {
      c.fillStyle = '#e03040'
      c.beginPath(); c.arc(-s * 0.18, s * 0.12, s * 0.28, 0, TAU); c.fill()
      c.beginPath(); c.arc(s * 0.18, s * 0.12, s * 0.28, 0, TAU); c.fill()
      c.strokeStyle = '#2ecc55'
      c.lineWidth = Math.max(2, s * 0.06)
      c.beginPath(); c.moveTo(0, -s * 0.32); c.lineTo(-s * 0.16, s * 0.02); c.moveTo(0, -s * 0.32); c.lineTo(s * 0.16, s * 0.02); c.stroke()
    } else if (kind === 'lemon') {
      c.fillStyle = '#f2d22e'
      c.save(); c.rotate(0.2); c.scale(1.45, 0.9)
      c.beginPath(); c.arc(0, 0, s * 0.3, 0, TAU); c.fill()
      c.restore()
    } else if (kind === 'gem') {
      c.fillStyle = '#5ad0ff'
      c.beginPath(); c.moveTo(0, -s * 0.42); c.lineTo(s * 0.38, 0); c.lineTo(0, s * 0.42); c.lineTo(-s * 0.38, 0); c.closePath(); c.fill()
    } else if (kind === 'bell') {
      c.fillStyle = '#ffc24a'
      c.beginPath(); c.arc(0, -s * 0.08, s * 0.28, Math.PI, 0); c.lineTo(s * 0.36, s * 0.28); c.lineTo(-s * 0.36, s * 0.28); c.closePath(); c.fill()
      c.fillStyle = '#c9a227'
      c.fillRect(-s * 0.1, s * 0.28, s * 0.2, s * 0.12)
    } else {
      c.fillStyle = '#ff3040'
      c.font = `bold ${Math.round(s * 1.15)}px Arial, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('7', 0, 4)
    }
    c.restore()
  }
