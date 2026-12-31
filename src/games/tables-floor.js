  words('FREE PLAY', [R.x, LEVEL.tables + 2.35, R.z], { size: 0.1, color: PINK, glow: 2, turn: 90 })
  model('files/card-tables.glb', [0, LEVEL.tables, 0])
  box(2.45, LEVEL.tables, -4.4, 4.55, LEVEL.tables + 0.95, -3.2, { solid: true, opacity: 0 })
  box(2.45, LEVEL.tables, -7.8, 4.55, LEVEL.tables + 0.8, -6.6, { solid: true, opacity: 0 })
  pad(3.5, LEVEL.tables, -7.2, 1.8, 1.2, 1.4).use('play 21, free', () => openTable('cards'), { reach: 2.2 })
  ;[[3.2, -4.55, 'play 21, free', 'cards'], [-1.7, -4.55, 'play roulette', 'roulette']].forEach(([x, z, t, g]) => pad(x, LEVEL.vip, z, 2.4, 1.1, 1.1).use(t, () => openTable(g), { reach: 1.8 }))

  const STAND = { '#ff2d2d': 'files/stand-red.glb', '#222': 'files/stand-black.glb', [GOLD]: 'files/stand-gold.glb' }
  const sellAt = (x, z, turn, color, text, sku, won) => {
    model(STAND[color], [x, LEVEL.tables, z]).sells(sku, prize => won(String(prize || '')), { reach: 1.3 })
    words(`${text}  50 $PARTY`, [x, LEVEL.tables + 1.2, z], { size: 0.08, color: color === '#222' ? WHITE : color, glow: 2.4, turn })
  }
  const paidColour = (name, color, z, sku, is) => sellAt(-3.9, z, 90, color, name, sku, prize => {
    const won = prize.endsWith('-win'), fits = WHEEL.filter(n => is(n) === won), n = fits[Math.floor(plot.time * 10) % fits.length]
    if (won) pay(100, 'roulette')
    paidSpin = { n, from: plot.time, line: `The wheel stops on ${n} ${hueOf(n)}. ${won ? `${name} wins.` : `Not ${name.toLowerCase()} this time.`}` }
    sound('reel', rouAt, 0.6)
  })
  paidColour('RED', '#ff2d2d', -4.45, 'rou-red-50', n => REDS.has(n))
  paidColour('BLACK', '#222', -3.4, 'rou-black-50', n => n > 0 && !REDS.has(n))
  words('A hit pays 100 coins', [-3.9, LEVEL.tables + 1.42, -3.4], { size: 0.1, color: GOLD, glow: 2, turn: 90 })

  const HANDS = {
    bj: [100, [1, 13], [10, 9], 'Blackjack.'],
    win: [50, [7, 4, 10], [12, 9], '21 beats 19.'],
    push: [10, [10, 9], [13, 9], 'A push, 19 each.'],
    bust: [0, [10, 6, 9], [11, 7], '25: bust.'],
  }
  const cardScreen = plot.screen({ at: spot([3.5, LEVEL.tables + 1, -3.6]), turn: [-90, -40, -90], size: [1.6, 0.8], pixels: [512, 256] })
  const showHand = (hand, many = 9) => {
    const c = cardScreen.ctx
    if (!c) return
    c.fillStyle = FELT; c.fillRect(0, 0, 512, 256)
    if (hand) hand.slice(1, 3).forEach((ranks, side) => {
      const x = 128 + side * 256
      write(c, side ? 'HOUSE' : 'YOU', x, 30, 30, GOLD)
      ranks.forEach((r, i) => { if (i * 2 + side < many) drawCard(c, { r, s: (r + i + side) % 4, t: -9 }, x + (i - ranks.length / 2) * 78 + 4, 72, 72, 104, false, [0, 0]) })
    })
    else ['21 LUCKY DRAW', 'Blackjack: 100 coins', 'A winning 21: 50 coins', 'A push: 10 coins'].forEach((text, i) => write(c, text, 256, 56 + i * 48, i ? 30 : 46, i ? WHITE : GOLD))
    if (hand && many > 5) write(c, hand[3], 256, 218, 34)
    cardScreen.show()
  }
  let dealt = 0, dealtAt = -99
  sellAt(3.5, -2.6, 0, GOLD, '21 DRAW', 'lucky-21-50', prize => {
    const hand = HANDS[prize.split('-').pop()], mine = ++dealt
    if (!hand) return
    dealtAt = plot.time
    if (hand[0]) pay(hand[0], '21 lucky draw')
    for (let i = 1; i < 7; i++) plot.after(i * 0.4, () => { if (mine === dealt) { showHand(hand, i); sound('step', [3.5, LEVEL.tables + 1, -4.3], 0.5) } })
    plot.after(2.6, () => plot.say(hand[3], 4))
  })
  each(4, () => { if (plot.time > dealtAt + 15) showHand() })
