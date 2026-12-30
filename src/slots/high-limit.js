  words('HIGH LIMIT', [0, LEVEL.vip + 2.35, 1.4], { size: 0.2, color: PINK, glow: 2.4 })
  const HIGH_BETS = [200, 300, 400, 500]
  for (let i = 0; i < 4; i++) {
    const z = -1.2 - i * 1.7
    const vipPad = pad(-5.2, LEVEL.vip, z, 0.7, 1.2, 0.7)
    bindBank(vipPad, i < 2 ? 'miami' : 'nile', [-6.4, LEVEL.vip + 1, z], HIGH_BETS)
  }
  model('files/slots-vip.glb', [0, LEVEL.vip, 0])
  box(-6.75, LEVEL.vip, -6.75, -6, LEVEL.vip + 1.4, -0.75, { solid: true, opacity: 0 })
