  const drawSlotHud = (c, W, H) => {
    c.fillStyle = '#050508'
    c.fillRect(0, 0, W, H)
    c.strokeStyle = GOLD
    c.lineWidth = 6
    c.strokeRect(3, 3, W - 6, H - 6)
    c.lineWidth = 2
    c.strokeStyle = '#ff2030'
    c.strokeRect(10, 10, W - 20, H - 20)
    const L = slotLay(W, H)
    const pulse = 0.55 + 0.45 * Math.sin(plot.time * 6)
    c.fillStyle = '#08060c'
    c.fillRect(L.sign.x, L.sign.y, L.sign.w, L.sign.h)
    c.strokeStyle = GOLD
    c.lineWidth = 3
    c.strokeRect(L.sign.x + 1, L.sign.y + 1, L.sign.w - 2, L.sign.h - 2)
    const brand = slotBrand === 'miami' ? ['MIAMI', 'PASSION', PINK, TEAL]
      : slotBrand === 'nile' ? ['NILE', 'HOUSE', GOLD, '#c9a227']
      : ['THE WET', 'BANDIT', '#ff2030', '#ff2030']
    const usedBanditArt = slotBrand === 'bandit' && blitSheet(c, 'sign', L.sign.x + 8, L.sign.y + 6, L.sign.w - 16, L.sign.h - 12)
    if (!usedBanditArt) {
      c.fillStyle = `rgba(255,32,48,${0.75 + pulse * 0.25})`
      c.font = `bold ${Math.max(22, Math.round(L.sign.h * 0.42))}px Arial, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = brand[2]
      c.shadowBlur = 18
      c.fillStyle = brand[2]
      c.fillText(brand[0], L.sign.x + L.sign.w / 2, L.sign.y + L.sign.h * 0.34)
      c.fillStyle = brand[3]
      c.fillText(brand[1], L.sign.x + L.sign.w / 2, L.sign.y + L.sign.h * 0.7)
      c.shadowBlur = 0
    }
    for (let i = 0; i < 9; i++) {
      const lx = L.sign.x + 14 + i * ((L.sign.w - 28) / 8)
      c.fillStyle = i % 2 === (Math.floor(plot.time * 4) % 2) ? GOLD : '#5a3a10'
      c.beginPath(); c.arc(lx, L.sign.y + 6, 4, 0, TAU); c.fill()
    }
    const spinT = plot.time - slot.from
    const wait = slotWait(slot.hold)
    if (slot.i >= 0 && spinT >= wait) landSlot()
    const spinningNow = slot.i >= 0 && spinT >= 0 && spinT < wait
    const spin = slotSpinT(), step = slotStepT(), holdT = slotHoldT()
    const kinds = ['cherry', 'lemon', 'gem', 'bell', 'seven']
    const note = slot.note
    const noteT = note ? plot.time - note.t : -1
    const noting = !!(note && noteT >= 0 && noteT < 2.8 && !spinningNow)
    const kind = noting ? note.kind : ''
    const jackpot = kind === 'jackpot'
    const winning = kind === 'win' || kind === 'jackpot' || kind === 'pair'
    const losing = kind === 'lose'
    const winT = noting ? noteT : -1
    const winAmt = slot.won || (slot.triple ? SLOT_PAY3[slot.idx[0]] || 0 : (kind === 'pair' ? 5 : 0))
    L.reels.forEach((r, k) => {
      c.fillStyle = winning ? (jackpot ? `rgba(255,32,48,${0.55 + pulse * 0.45})` : `rgba(230,189,94,${0.7 + pulse * 0.3})`) : '#e6bd5e'
      c.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12)
      c.fillStyle = '#f6f3ea'
      c.fillRect(r.x, r.y, r.w, r.h)
      const extra = k === 2 && slot.hold ? holdT : 0
      const stopAt = spin + step * k + extra
      const spinning = spinningNow && spinT < stopAt
      const tease = slot.hold && k === 2 && spinning && spinT > spin + step
      let center = slot.idx[k] || 0, f = 0
      if (spinning) {
        const t0 = spin + step
        const u = tease ? t0 * 18 + (spinT - t0) * 7 + k * 2.4 : spinT * (slotUi.turbo ? 28 : 18) + k * 2.4
        center = ((Math.floor(u) % 5) + 5) % 5
        f = u - Math.floor(u)
      }
      c.save()
      c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip()
      const cell = r.h * 0.42
      const pop = winning ? 1 + 0.08 * Math.sin(plot.time * 10 + k) : 1
      const sz = Math.min(r.w, cell) * 0.42 * pop
      for (let d = -1; d <= 1; d++) {
        const si = ((center + d) % 5 + 5) % 5
        const yy = r.y + r.h / 2 + (d - (spinning ? f : 0)) * cell
        drawSym(c, kinds[si], r.x + r.w / 2, yy, sz)
      }
      c.restore()
      c.fillStyle = 'rgba(5,5,8,0.55)'
      c.fillRect(r.x, r.y, r.w, r.h * 0.14)
      c.fillRect(r.x, r.y + r.h * 0.86, r.w, r.h * 0.14)
      c.strokeStyle = winning ? GOLD : (tease ? `rgba(255,32,48,${pulse})` : GOLD)
      c.lineWidth = winning ? 5 : 3
      c.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2)
      c.fillStyle = winning ? GOLD : '#ff2030'
      c.fillRect(r.x, r.y + r.h / 2 - (winning ? 5 : 2), r.w, winning ? 10 : 4)
    })
    if (noting) {
      const mid = L.reels[1]
      const cx = mid.x + mid.w / 2, cy = mid.y + mid.h / 2
      if (winning) {
        for (let i = 0; i < 36; i++) {
          const fall = (winT * (0.55 + (i % 7) * 0.07) + i * 0.13) % 1.15
          const x = L.reels[0].x + ((i * 47) % Math.max(20, L.reels[2].x + L.reels[2].w - L.reels[0].x))
          const y = L.reels[0].y + fall * (L.reels[0].h + 40) - 20
          const s = 5 + (i % 4)
          c.fillStyle = i % 3 ? GOLD : '#fff6c2'
          c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill()
          c.strokeStyle = '#a07820'
          c.lineWidth = 1
          c.stroke()
        }
      }
      const fade = winT < 0.12 ? winT / 0.12 : (winT > 2.3 ? Math.max(0, (2.8 - winT) / 0.5) : 1)
      const bw = Math.min(L.reels[2].x + L.reels[2].w - L.reels[0].x + 24, W * 0.62)
      const bh = Math.max(78, Math.round(mid.h * 0.38))
      c.save()
      c.globalAlpha = fade
      c.fillStyle = losing ? 'rgba(40, 6, 10, 0.92)' : 'rgba(8, 6, 12, 0.9)'
      c.fillRect(cx - bw / 2, cy - bh / 2, bw, bh)
      c.strokeStyle = losing ? '#ff3040' : (jackpot ? '#ff2030' : GOLD)
      c.lineWidth = 5
      c.strokeRect(cx - bw / 2 + 2, cy - bh / 2 + 2, bw - 4, bh - 4)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = losing ? '#ff2030' : (jackpot ? '#ff2030' : GOLD)
      c.shadowBlur = 22
      c.fillStyle = losing ? '#ff6b6b' : (jackpot ? '#ff3040' : GOLD)
      c.font = `bold ${Math.max(32, Math.round(bh * 0.34))}px Arial, sans-serif`
      const head = losing ? 'YOU LOSE' : (jackpot ? 'JACKPOT' : 'YOU WIN')
      c.fillText(head, cx, winning && winAmt ? cy - bh * 0.16 : cy)
      if (winning && winAmt) {
        c.fillStyle = WHITE
        c.font = `bold ${Math.max(36, Math.round(bh * 0.38))}px Arial, sans-serif`
        c.fillText(`+${winAmt}`, cx, cy + bh * 0.22)
      }
      c.restore()
    }
    c.fillStyle = '#0a1018'
    c.fillRect(L.screen.x, L.screen.y, L.screen.w, L.screen.h)
    c.strokeStyle = winning ? GOLD : (losing ? '#ff3040' : TEAL)
    c.lineWidth = 2
    c.strokeRect(L.screen.x + 1, L.screen.y + 1, L.screen.w - 2, L.screen.h - 2)
    c.fillStyle = winning ? GOLD : (losing || (slot.line === 'YOU LOSE') ? '#ff6b6b' : TEAL)
    c.font = `bold ${Math.max(13, Math.round(L.screen.h * 0.48))}px Arial, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const result = slot.line || '1 COIN  ·  then SPIN'
    c.fillText(result, L.screen.x + L.screen.w / 2, L.screen.y + L.screen.h / 2)
    const P = L.pay
    c.fillStyle = '#050508'
    c.fillRect(P.x, P.y, P.w, P.h)
    if (slotPayArt) c.drawImage(slotPayArt, P.x, P.y, P.w, P.h)
    else {
      c.strokeStyle = GOLD
      c.lineWidth = 3
      c.strokeRect(P.x + 1, P.y + 1, P.w - 2, P.h - 2)
    }
    if (winning && slot.triple) {
      const payRow = [3, 4, 1, 2, 0][slot.idx[0]]
      const y0 = P.y + P.h * 0.2 + payRow * (P.h * 0.8 / 6)
      c.fillStyle = `rgba(255, 194, 74, ${0.12 + 0.16 * pulse})`
      c.fillRect(P.x + 8, y0, P.w - 16, P.h * 0.8 / 6)
      c.strokeStyle = GOLD
      c.lineWidth = 2
      c.strokeRect(P.x + 8, y0, P.w - 16, P.h * 0.8 / 6)
    }
    const btn = (b, label, on, fill) => {
      c.fillStyle = on ? fill : '#1a1420'
      c.fillRect(b.x, b.y, b.w, b.h)
      c.strokeStyle = GOLD
      c.lineWidth = 3
      c.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2)
      c.fillStyle = WHITE
      c.font = `bold ${Math.round(b.h * 0.42)}px Arial, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(label, b.x + b.w / 2, b.y + b.h / 2)
    }
    btn(L.spin, spinningNow ? '...' : 'SPIN', !spinningNow, '#1e5a28')
    btn(L.turbo, slotUi.turbo ? 'TURBO ON' : 'TURBO', slotUi.turbo, '#5a1a22')
  }
