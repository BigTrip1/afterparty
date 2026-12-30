  // ---------------------------------------------------------------- Coins won and owed
  // A prize can be refused: the till may be short, or the player may have had all the game lets one person win in an hour.
  // What is refused is remembered for this visit, and can be asked for again at the cashier's post.
  let owed = 0
  const cashier = post(8.3, LEVEL.club, -3.65, '#7dff9a', 1.2)
  const pay = (coins, why) => plot.pay(coins, why, ok => {
    if (ok) return
    owed += coins
    cashier.set({ visible: true })
    plot.say(`The house could not pay your ${coins} coins just now. Ask again at the green post.`, 6)
  })
  cashier.set({ visible: false })
  cashier.use('collect the coins you are owed', () => { const n = Math.min(owed, 100); if (!n) return; owed -= n; cashier.set({ visible: owed > 0 }); pay(n, 'coins you were owed') }, { reach: 1 })
  const tillShown = label([8.15, LEVEL.club + 0.42, -3.35], { size: 0.1, color: GOLD, turn: -90 })
  const burst = at => { sound('coins', at, 0.55) }
  // Coins from the till for dance, swim, volleyball and slots. If the till is short, pay() parks them at the cashier. Keep paying.
  const award = (coins, why, at) => { pay(coins, why); burst(at) }

