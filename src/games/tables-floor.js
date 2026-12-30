  words('TABLES', [0, LEVEL.tables + 2.4, 1.4], { size: 0.22, color: GOLD, glow: 2.4 })
  words('FREE PLAY table.  $PARTY colour bets at the posts', [R.x, LEVEL.tables + 2.35, R.z], { size: 0.1, color: PINK, glow: 2, turn: 90 })
  model('files/card-tables.glb', [0, LEVEL.tables, 0])
  for (const z of [-3.8, -7.2]) box(2.45, LEVEL.tables, z - 0.6, 4.55, LEVEL.tables + 0.95, z + 0.6, { solid: true, opacity: 0 })
  words('21 LUCKY DRAW', [3.5, LEVEL.tables + 1.55, -5.5], { size: 0.13, color: GOLD, glow: 2.2 })
  const bind21 = (thing, sku) => thing.sells(sku, prize => {
    const id = String(prize || '')
    const coins = id.endsWith('-bj') ? 100 : id.endsWith('-win') ? 50 : id.endsWith('-push') ? 10 : 0
    if (coins) plot.pay(coins, '21 lucky draw')
    plot.say(id.endsWith('-bj') ? 'Blackjack. 100 coins from the till.' : id.endsWith('-win') ? 'You hold. 50 coins.' : id.endsWith('-push') ? 'Push. 10 coins.' : 'Bust.', 4)
    sound(coins ? 'gong' : 'tick', [3.5, LEVEL.tables + 1, -5.5], 0.55)
  }, { reach: 1.5 })
  bind21(post(2.4, LEVEL.tables, -2.6, GOLD), 'lucky-21-50')
  bind21(post(4.6, LEVEL.tables, -2.6, PINK), 'lucky-21-200')
  pad(3.5, LEVEL.tables, -7.2, 1.8, 1.2, 1.4).use('play 21, free', () => openTable('cards'), { reach: 1.6 })
  const bindRouPay = (x, z, sku, color) => {
    post(x, LEVEL.tables, z, color).sells(sku, prize => {
      if (String(prize || '').endsWith('-win')) { plot.pay(100, 'roulette'); plot.say('Hit. 100 coins from the till.', 4); sound('gong', [x, LEVEL.tables + 1, z], 0.7) }
      else { plot.say('Not this colour.', 3); sound('tick', [x, LEVEL.tables + 1, z], 0.4) }
    }, { reach: 1.45 })
  }
  bindRouPay(-7.5, -6.6, 'rou-red-50', '#ff2d2d')
  bindRouPay(-7.5, -7.2, 'rou-black-50', '#222')
  bindRouPay(-7.5, -7.8, 'rou-green-50', '#0b8a3a')
  bindRouPay(-8.2, -6.6, 'rou-red-200', '#ff2d2d')
  bindRouPay(-8.2, -7.2, 'rou-black-200', '#222')
  bindRouPay(-8.2, -7.8, 'rou-green-200', '#0b8a3a')
