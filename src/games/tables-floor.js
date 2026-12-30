  words('TABLES', [0, LEVEL.tables + 2.4, 1.4], { size: 0.22, color: GOLD, glow: 2.4 })
  words('FREE PLAY', [R.x, LEVEL.tables + 2.35, R.z], { size: 0.1, color: PINK, glow: 2, turn: 90 })
  model('files/card-tables.glb', [0, LEVEL.tables, 0])
  for (const z of [-3.8, -7.2]) box(2.45, LEVEL.tables, z - 0.6, 4.55, LEVEL.tables + 0.95, z + 0.6, { solid: true, opacity: 0 })
  pad(3.5, LEVEL.tables, -7.2, 1.8, 1.2, 1.4).use('play 21, free', () => openTable('cards'), { reach: 1.6 })

  // The posts that cost $PARTY. The game host draws what is won, by the odds in plot.json, and hands it over here: the wheel and the cards
  // below only show that result. Coins go through pay(), so what the till cannot pay now is owed at the green post in the club.
  const sellAt = (x, z, turn, color, text, sku, won) => {
    post(x, LEVEL.tables, z, color).sells(sku, prize => won(String(prize || '')), { reach: 1.3 })
    words(`${text}  50 $PARTY`, turn ? [x, LEVEL.tables + 1.17, z] : [x, LEVEL.tables + 0.6, z + 0.12], { size: 0.08, color: color === '#222' ? WHITE : color, glow: 2.4, turn })
  }
  const paidColour = (name, color, z, sku, is) => sellAt(-3.9, z, 90, color, name, sku, prize => {
    const won = prize.endsWith('-win'), fits = WHEEL.filter(n => is(n) === won), n = fits[Math.floor(plot.time * 10) % fits.length]
    if (won) pay(100, 'roulette')
    paidSpin = { n, from: plot.time, line: `The wheel stops on ${n}${n ? REDS.has(n) ? ' red' : ' black' : ''}. ${won ? `${name} wins.` : `Not ${name.toLowerCase()} this time.`}` }
    sound('reel', rouAt, 0.6)
  })
  paidColour('RED', '#ff2d2d', -4.45, 'rou-red-50', n => REDS.has(n))
  paidColour('BLACK', '#222', -3.4, 'rou-black-50', n => n > 0 && !REDS.has(n))
  words('A hit pays 100 coins', [-3.9, LEVEL.tables + 1.42, -3.4], { size: 0.1, color: GOLD, glow: 2, turn: 90 })

  // How each result of the 21 draw looks: the player's cards and the house's, 1 for an ace, 11 to 13 for the pictures.
  const HANDS = {
    bj: [100, [1, 13], [10, 9], 'Blackjack.'],
    win: [50, [7, 4, 10], [12, 9], '21 beats 19.'],
    push: [10, [10, 9], [13, 9], 'A push, 19 each.'],
    bust: [0, [10, 6, 9], [11, 7], '25: bust.'],
  }
  // It leans back on the table, 50 degrees from upright, towards the post.
  const cardScreen = plot.screen({ at: spot([3.5, LEVEL.tables + 1, -3.6]), turn: [-90, -40, -90], size: [1.6, 0.8], pixels: [512, 256] })
  /** The first so many cards of a hand on the screen at the table, or what there is to win. */
  const showHand = (hand, many = 9) => {
    const c = cardScreen.ctx
    if (!c) return
    c.fillStyle = FELT; c.fillRect(0, 0, 512, 256)
    write(c, hand ? 'YOU' : '21 LUCKY DRAW', hand ? 128 : 256, hand ? 30 : 56, hand ? 30 : 46, GOLD)
    if (hand) write(c, 'HOUSE', 384, 30, 30, GOLD)
    else ['Blackjack: 100 coins', 'A winning 21: 50 coins', 'A push: 10 coins'].forEach((text, i) => write(c, text, 256, 118 + i * 44, 30))
    if (hand) hand.slice(1, 3).forEach((ranks, side) => ranks.forEach((r, i) => {
      if (i * 2 + side < many) drawCard(c, { r, s: (r + i + side) % 4, t: -9 }, 128 + side * 256 + (i - ranks.length / 2) * 78 + 4, 72, 72, 104, false, [0, 0])
    }))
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
