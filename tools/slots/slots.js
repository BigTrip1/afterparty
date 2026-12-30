  // ---------------------------------------------------------------- Slot machines
  // Source: tools/slots/slots.js. The game host rolls every paid spin (plot.draw, odds in plot.json). What it rolled is then shown by a
  // spin of the machine's own reels: spins are drawn from them until one pays exactly that. Nothing here decides what anybody wins.
  const makeSlots = (plot, sound) => {
    const TURN = Math.PI * 2, CREAM = '#fff6e8', INK = '#14060f', SAND = '#ffe2a6'
    // The bets: what a go costs, and every prize with its chance in percent, as in plot.json. tools/slots/verify.mjs compares the two.
    // pays: what a line that pays n at a bet of 2 pays here, at most 100. A round of 5 spins is one go of the table of 5 bets.
    const TABLES = {
      2: { draw: 'slots-2', pays: n => n, odds: [[100, 0.05, 'Top prize'], [50, 0.15, 'Huge win'], [20, 1, 'Big win'], [10, 2, 'Great win'], [8, 2.5, 'Good win'], [6, 5, 'Nice win'], [4, 8, 'Small win'], [2, 19.75, 'Bet back'], [0, 61.55, 'No win']] },
      10: { draw: 'slots-10', pays: n => n * 5, odds: [[100, 1.2, 'Top prize'], [50, 2, 'Huge win'], [40, 2.5, 'Big win'], [30, 4, 'Great win'], [20, 9, 'Good win'], [10, 25, 'Bet back'], [0, 56.3, 'No win']] },
      20: { draw: 'slots-20', pays: n => n * 10, odds: [[100, 4, 'Top prize'], [80, 3, 'Big win'], [60, 5, 'Great win'], [40, 10, 'Good win'], [20, 20, 'Bet back'], [0, 58, 'No win']] },
      50: { draw: 'slots-50', pays: n => 40 + n * 5, odds: [[100, 14, 'Top prize'], [90, 5, 'Big win'], [80, 6, 'Great win'], [70, 7, 'Good win'], [60, 8, 'Small win'], [50, 21, 'Bet back'], [0, 39, 'No win']] },
    }
    const BETS = Object.keys(TABLES).map(Number)
    const worth = (bet, n, times = 1) => Math.min(100, TABLES[bet].pays(n) * times)
    /** The prizes of a bet, the lowest first. */
    const ladder = bet => TABLES[bet].odds.map(o => o[0]).filter(Boolean).reverse()
    const LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1]]
    const LINE_INK = ['#ff3d7f', '#18b8a6', '#f29a1f', '#7a4df0', '#2f8cff', '#e0402a', '#1f9d4d', '#c43bd0', '#d9a400', '#0aa3c2']
    const GOLD = ['#fff3c4', '#e9b949', '#9a6a1c', '#f3d27a', '#7a4d10'], STEEL = ['#ffffff', '#b9c0cb', '#5d6573', '#dfe3ea', '#3c424d']
    // art: the sheet and its first row. pays: coins for 3, 4 and 5 at a bet of 2, for the last symbols. mix: how often each is on a reel.
    // show: when the game tells what one spin won. sounds: turning, a stop, a win, something special, a great win. rain: what flies about
    // after a win. look.top: the left shoulder of the cabinet, from the deck up.
    const MACHINES = {
      flamingo: {
        name: 'Flamingo Fizz', feature: 'respin', across: 5, lines: 10, bothWays: true, art: ['files/slots-a.webp', 0], wild: 'f', wildReels: [1, 2, 3], pays: [[10, 20, 50], [8, 20, 50], [6, 10, 20], [4, 8, 20], [4, 6, 10], [2, 6, 10], [2, 4, 8]],
        symbols: [['f', 'Flamingo'], ['c', 'Pink fizz'], ['b', 'Champagne'], ['p', 'Pineapple'], ['s', 'Shades'], ['o', 'Pearl'], ['l', 'Lime'], ['t', 'Starfish']],
        mix: 'cc bb ppp ssss oooo lllll ttttt', gap: 0.16, speed: 26, show: 4.5, sounds: ['reel', 'reel-stop', 'bell', 'spring', 'gong'], tags: ['WILD', '10 LINES', 'BOTH WAYS'], rain: ['cbs'],
        look: { room: '#3a0f3f', body: ['#ff6fae', '#a3195c'], neon: '#ff5fb0', second: '#38e0cf', reel: ['#fffdf8', '#ffe6ee'], sign: 'Pacifico', round: 0.42, deck: ['#4a1a38', '#250b1d', '#0c0309'], key: '#6d2a52', button: ['#ff9db2', '#f0204e', '#a00b30'], top: [[0, 40]] },
        rules: ['Three or more alike on a line pay, from the left or from the right.', 'A flamingo on reels 2, 3 or 4 is wild, fills its reel and stays for a respin, up to twice.'],
      },
      citrus: {
        name: 'Citrus Strip', feature: 'plain', across: 3, lines: 5, art: ['files/slots-a.webp', 2], wild: '23', pays: [[50], [10], [8], [6], [4], [2]],
        symbols: [['2', '2x'], ['3', '3x'], ['x', 'Lucky seven'], ['w', 'Watermelon'], ['c', 'Cherries'], ['o', 'Orange'], ['l', 'Lemon'], ['p', 'Pear']],
        mix: '2 3 x ww ccc ooo llll ppppp', gap: 0.24, speed: 20, kick: 0.24, big: 0.98, show: 2.6, sounds: ['reel', 'hit', 'bell', 'spring', 'coins'], tags: ['2x AND 3x WILD', '5 LINES'], rain: ['wcolp'],
        look: { room: '#0f5a4a', body: ['#ffd77a', '#a8480c'], neon: '#ffb02e', second: '#7be04a', reel: ['#fffef6', '#ffefc4'], sign: 'Righteous', round: 0.5, metal: STEEL, deck: ['#1f7a5f', '#0d4032', '#041a14'], key: '#d9541e', button: ['#e3ffb8', '#4fb52a', '#1c6b14'], top: [[-20, 535], [84, 500], [84, 110], [92, 66], [112, 44]] },
        wide: { reels: [336, 134, 608, 369], lever: [1092, 424, 210] }, tall: { reels: [30, 226, 548, 468], lever: [650, 620, 240] },
        rules: ['Three alike on a line pay. 2x and 3x stand in for any fruit.', '2x doubles what its line pays and 3x triples it, up to 100 coins.'],
      },
      vault: {
        name: 'Vault 13', feature: 'hold', across: 5, lines: 0, art: ['files/slots-b.webp', 0], wild: '', lock: 'g', pays: [],
        symbols: [['g', 'Coin'], ['b', 'Box'], ['w', 'Wheel'], ['p', 'Padlock'], ['k', 'Key'], ['d', 'Dial'], ['c', 'Camera'], ['s', 'Bars']],
        mix: 'ggg bbbb www ppp kk ddd cc s', gap: 0.16, speed: 30, show: 6, sounds: ['reel', 'step', 'coins', 'crack', 'blast'], rain: ['g', true],
        look: { room: '#2b313a', body: ['#99a2ae', '#3d444f'], neon: '#ff4a2e', second: '#ffb52e', reel: ['#39404b', '#1c2027'], sign: 'Black Ops One', round: 0.12, metal: STEEL, deck: ['#3a414c', '#1a1e25', '#07090c'], key: '#4d5663', button: ['#fff0b8', '#e5a51d', '#8a5608'], top: [[-44, 535], [-44, 60], [-14, 14]] },
        wide: { side: [22, 140, 176, 400] },
        rules: ['Three coins or more lock and give three respins. Every new coin locks too, and gives three again.', 'The coins that are locked at the end say what you win. Enough for GRAND opens the vault at once.', 'In a round of 5 every coin stays locked until the last spin, and then they pay once.'],
      },
    }
    /** Numbers from a seed, so a spin that was found can be shown again. */
    const dice = seed => () => {
      seed = (seed + 0x6d2b79f5) | 0
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    /** A reel: the symbols of the mix, shuffled, with no two alike next to each other. */
    const reelOf = (letters, roll) => {
      for (;;) {
        const pile = [...letters]
        for (let i = pile.length - 1; i > 0; i--) { const k = Math.floor(roll() * (i + 1)); [pile[i], pile[k]] = [pile[k], pile[i]] }
        if (pile.every((s, i) => s !== pile[(i + 1) % pile.length])) return pile
      }
    }
    Object.values(MACHINES).forEach((m, n) => {
      const roll = dice(977 * (n + 1)), letters = m.mix.replaceAll(' ', ''), { pays } = m
      m.reels = Array.from({ length: m.across }, (_, k) => reelOf(letters + (m.wildReels?.includes(k) ? m.wild : ''), roll))
      // Reels with one coin each, for what comes after coins have locked.
      if (m.lock) m.lean = m.reels.map(() => reelOf(letters.replaceAll(m.lock, '') + m.lock, roll))
      m.lines = LINES.slice(0, m.lines).map(rows => rows.slice(0, m.across))
      m.pays = Object.fromEntries(m.symbols.map(([letter], i) => [letter, pays[i + pays.length - m.symbols.length]]))
      m.cell = Object.fromEntries(m.symbols.map(([letter], i) => [letter, [i % 4, m.art[1] + Math.floor(i / 4)]]))
    })

    // ------------------------------ What a spin pays
    /** Every line that pays on this grid: { cells, pay, line }. A line never pays the same symbols twice. */
    const lineWins = (m, grid, bet) => {
      const wins = [], wild = q => m.wild.includes(q)
      m.lines.forEach((rows, line) => {
        const on = rows.map((r, k) => grid[k][r])
        for (const back of m.bothWays ? [false, true] : [false]) {
          // Nothing but wilds counts as the best symbol.
          const row = back ? [...on].reverse() : on, lead = row.find(q => !wild(q)) ?? m.symbols[m.wild.length][0]
          let n = 0
          while (n < m.across && (row[n] === lead || wild(row[n]))) n++
          const pay = m.pays[lead]?.[n - 3]
          if (!pay || (back && n === m.across)) continue
          const times = row.slice(0, n).reduce((a, q) => a * (Number(q) || 1), 1)
          wins.push({ line, pay: worth(bet, pay, times), cells: Array.from({ length: n }, (_, i) => { const k = back ? m.across - 1 - i : i; return [k, rows[k]] }) })
        }
      })
      return wins
    }
    /** One turn of the reels. still: reels that a wild has filled. */
    const turn = (m, roll, bet, still = [], reels = m.reels) => {
      const stops = reels.map((reel, k) => (still.includes(k) ? -1 : Math.floor(roll() * reel.length)))
      const grid = reels.map((reel, k) => [0, 1, 2].map(r => (stops[k] < 0 ? m.wild : reel[(stops[k] + r) % reel.length])))
      const fresh = stops.flatMap((at, k) => (at >= 0 && grid[k].includes(m.wild) ? [k] : []))
      const full = grid.map((col, k) => (fresh.includes(k) ? [m.wild, m.wild, m.wild] : col))
      return { reels, stops, grid, full, fresh, wins: lineWins(m, full, bet) }
    }
    // Each feature plays a whole spin and gives its steps, in the order they are shown.
    const FEATURES = {
      plain: (m, roll, bet) => [turn(m, roll, bet)],
      respin: (m, roll, bet) => {
        const steps = [], held = []
        for (let go = 0; go < 3; go++) {
          const step = turn(m, roll, bet, held)
          steps.push({ ...step, says: go ? 'Respin' : '' })
          if (!step.fresh.length) break
          held.push(...step.fresh)
        }
        return steps
      },
      // Three coins give respins. In a round of 5 there are none: all coins stay locked, and the end pays once.
      hold: (m, roll, bet, spins) => {
        const prizes = ladder(bet * spins), round = spins > 1, steps = []
        let held = [], left = spins
        while (left) {
          const spin = steps.length, more = spin && !round && { first: 0.3, gap: 0.02, rest: 0.3, says: `Respins left: ${left}` }, step = turn(m, roll, bet, [], round || spin ? m.lean : m.reels)
          const grid = step.grid.map((col, k) => col.map((q, r) => (held.includes(k * 3 + r) ? m.lock : q))), cells = grid.flatMap((col, k) => col.flatMap((q, r) => (q === m.lock ? [[k, r]] : []))), n = cells.length, fresh = n > held.length
          left = round || (n > 2 && n < prizes.length + 2 && !fresh) ? left - 1 : n < 3 || n > prizes.length + 1 ? 0 : 3
          const pay = !left && n > 2 ? prizes[Math.min(n - 3, prizes.length - 1)] : 0
          steps.push({ ...step, grid, held, ...more, ...(round && { spin }), wins: pay || (fresh && (round || n > 2)) ? [{ cells, pay }] : [] })
          held = cells.map(([k, r]) => k * 3 + r)
        }
        return steps
      },
    }
    const play = (m, seed, bet, spins = 1) => FEATURES[m.feature](m, dice(seed), bet, spins).map(q => ({ ...q, pay: q.wins.reduce((a, w) => a + w.pay, 0) }))
    const paid = steps => steps.reduce((a, q) => a + q.pay, 0)
    const LAND = 0.34, SETTLE = 0.16, GROW = 0.4
    /** The seconds these steps take. */
    const lasts = steps => steps.reduce((a, q) => a + q.first + SETTLE + q.gap * (q.stops.filter(k => k >= 0).length - 1) + (q.fresh.length ? GROW : 0) + (q.wins.length ? q.rest : 0.05), 0)
    /** Puts spins away with what each pays, to find a go in once the host has rolled. */
    const stockUp = tries => { for (let i = 0; i < tries && s.pool.length < 4000; i++) { const seed = Math.floor(Math.random() * 4294967296) | 0; s.pool.push({ seed, pay: paid(play(s.m, seed, s.bet, s.m.lock ? offer().n : 1)) }) } }
    /** Takes spins at random until they pay exactly what was rolled, and do not take too long to show. */
    const findGo = () => {
      const { n } = offer(), any = () => s.pool[Math.floor(Math.random() * s.pool.length)]
      for (let i = 0; i < 20000; i++) {
        const go = Array.from({ length: s.m.lock ? 1 : n }, any)
        if (go.reduce((a, q) => a + q.pay, 0) !== s.coins || new Set(go).size < go.length) continue
        const steps = go.flatMap((q, spin) => play(s.m, q.seed, s.bet, n / go.length).map(step => ({ spin, first: 0.4, gap: n > 1 ? 0.07 : s.m.gap, rest: n > 1 ? 0.35 : 0.7, ...step })))
        if (lasts(steps) > 7.5) continue
        s.pool = s.pool.filter(q => !go.includes(q))
        return steps
      }
    }

    // ------------------------------ The machine somebody sits at
    const s = { m: null, clock: 0, i: 0, rate: 1, quick: false, pressed: -9 }
    let pointer = null, taps = [], layers = null
    const sheets = {}, fonts = {}
    for (const f of new Set(Object.values(MACHINES).map(m => m.look.sign))) plot.font?.(f, family => { if (family) { fonts[f] = family; layers = null } })
    const loadArt = m => {
      const [file] = m.art
      if (!(file in sheets)) { sheets[file] = null; plot.picture?.(file, img => { sheets[file] = img; layers = null }) }
    }
    const ding = (name, volume = 0.5) => sound(name, s.at, volume)
    const sit = (id, at) => {
      const m = MACHINES[id], roll = dice(id.length * 71 + 5)
      loadArt(m); layers = null; pointer = null
      const stops = m.reels.map(reel => Math.floor(roll() * reel.length))
      Object.assign(s, { m, at, wide: { ...WIDE, ...m.wide }, tall: { ...TALL, ...m.tall }, bet: BETS[0], five: false, pool: [], mode: 'idle', last: plot.time, steps: [], coins: 0, meter: 0, spent: 0, won: 0, result: null, demo: false, info: false, hurry: false, grab: null, pulled: -9 })
      s.view = m.reels.map((reel, k) => [0, 1, 2].map(r => reel[(stops[k] + r) % reel.length]))
      s.cols = stops.map(pos => ({ pos, mode: 'still' }))
      s.line = 'Choose your bet, then spin'
    }
    /** What a go is now: n spins, for cost coins in all, on this table. show: seconds until the game tells what was won, at most 6. */
    const offer = () => { const n = s.five && TABLES[s.bet * 5] ? 5 : 1, cost = s.bet * n; return { n, cost, t: TABLES[cost], show: n > 1 ? 6 : s.m.show, says: n > 1 ? `5 spins for ${cost} coins in all. One prize is rolled for all 5.` : `1 spin for ${cost} coins` } }
    const change = (bet, five = s.five) => {
      if (s.mode !== 'idle' || !TABLES[bet]) return
      Object.assign(s, { bet, five, pool: [], steps: [], result: null, meter: 0, demo: false }); s.line = offer().says
      ding('tick', 0.4)
    }
    const nextBet = by => change(BETS[BETS.indexOf(s.bet) + by])
    const WHY = { no: 'No bet placed.', short: 'Not enough coins for this bet.', till: 'The house cannot cover the top prize now. Try again later.', enough: 'You have won all one player may here this hour.', soon: 'One moment, then spin again.', where: 'Stand on the plot to play.' }
    const spin = () => {
      if (!s.m || s.info) return
      if (s.mode === 'play') { s.hurry = true; return }
      if (s.mode !== 'idle') return
      const { t, says, show } = offer(), asked = s.asked = {}
      s.pressed = s.clock
      if (typeof plot.draw !== 'function') { s.line = 'Reload the page to play.'; return }
      s.mode = 'ask'; s.result = null; s.line = says
      plot.draw(t.draw, r => {
        if (s.mode !== 'ask' || s.asked !== asked) return
        if (r.ok) return begin(r.coins, false)
        // Owners win nothing from their own till, so they get a spin to look at.
        if (r.why === 'yours') {
          let u = Math.random() * 100
          return begin((t.odds.find(o => (u -= o[1]) < 0) ?? t.odds.at(-1))[0], true)
        }
        s.mode = 'idle'; s.line = WHY[r.why] ?? 'No spin this time.'
      }, { show })
    }
    const begin = (coins, demo) => {
      Object.assign(s, { mode: 'find', steps: [], coins, demo, meter: 0, line: demo ? 'DEMO: your own plot pays you nothing' : 'Good luck', pulled: s.clock, hurry: false, due: plot.time + offer().show - 0.4 })
      if (!demo) s.spent += offer().cost
      s.cols = s.cols.map(c => ({ ...c, mode: 'run', from: s.clock, stop: Infinity }))
      ding('lever', 0.6); ding(s.m.sounds[0], 0.45)
    }
    const startStep = i => {
      const step = s.steps[i]
      let n = 0
      // What is left goes a little faster when it would end after the game has told what was won.
      Object.assign(s, { i, mode: 'play', stage: 'reels', since: s.clock, rate: Math.max(1, lasts(s.steps.slice(i)) / Math.max(0.2, s.due - plot.time)) })
      s.line = [offer().n > 1 && `Spin ${step.spin + 1} of 5`, step.says].filter(Boolean).join('. ') || s.line
      s.cols = s.cols.map((c, k) => {
        if (step.stops[k] < 0) return { pos: 0, mode: 'still' }
        return { pos: c.pos, reel: step.reels[k], mode: 'run', from: i ? s.clock : c.from, stop: s.clock + step.first + step.gap * n++, target: step.stops[k] }
      })
      if (i) ding(s.m.sounds[0], 0.35)
    }
    const finish = () => {
      const { t, cost } = offer(), name = t.odds.find(o => o[0] === s.coins)[2]
      if (!s.demo) s.won += s.coins
      Object.assign(s, { mode: 'idle', hurry: false, meter: s.coins, result: { coins: s.coins, name, at: s.clock, big: s.coins > cost } })
      s.line = `${s.demo ? 'DEMO  ' : ''}${name}${s.coins ? `: ${s.coins} coins${s.coins > cost ? '' : ', what you paid'}` : ''}`
      if (s.coins === 100 || s.coins >= cost * 10) { ding(s.m.sounds[4], 0.7); ding('level-up', 0.6) } else if (s.coins > cost) ding('coins', 0.6)
    }
    const tick = () => {
      const real = Math.min(0.1, Math.max(0, plot.time - s.last))
      s.last = plot.time
      const dt = real * (s.mode === 'play' ? s.rate * (s.hurry ? 3 : s.quick ? 1.7 : 1) : 1)
      s.clock += dt
      const m = s.m
      if (s.mode === 'idle' || s.mode === 'ask') stockUp(60)
      if (s.mode === 'find') {
        stockUp(1500)
        const steps = findGo()
        if (steps) { s.steps = steps; startStep(0) } else s.pool.splice(0, 500)
      }
      s.cols.forEach((c, k) => {
        const size = (c.reel ?? m.reels[k]).length
        if (c.mode === 'run') {
          c.pos -= m.speed * Math.min(1, (s.clock - c.from) / 0.18) * dt
          if (s.clock >= c.stop - LAND) { c.mode = 'land'; c.from = c.stop - LAND }
        }
        if (c.mode === 'land') {
          const x = (s.clock - c.from) / LAND, y = (s.clock - c.from - LAND) / SETTLE
          c.pos = x < 1 ? c.target + 4.4 * (1 - x) ** 2 : c.target - (m.kick ?? 0.11) * Math.sin(Math.PI * Math.min(1, y))
          if (x >= 1 && !c.told) { c.told = true; if (s.steps[s.i].gap > 0.05 || k === m.across - 1) ding(m.sounds[1], 0.5) }
          if (y >= 1) { c.pos = c.target; c.mode = 'still'; s.view[k] = s.steps[s.i].grid[k] }
        }
        c.pos = ((c.pos % size) + size) % size
      })
      if (s.mode !== 'play') return
      const step = s.steps[s.i], been = s.clock - s.since
      const to = stage => { s.stage = stage; s.since = s.clock; if (stage === 'wins') scored(step) }
      if (s.stage === 'reels' && s.cols.every(c => c.mode === 'still')) {
        if (step.fresh.length) { to('grow'); ding(m.sounds[3], 0.4) } else to('wins')
      } else if (s.stage === 'grow' && been > GROW) {
        s.view = step.full; to('wins')
      } else if (s.stage === 'wins' && been > (step.wins.length ? step.rest : 0.05)) {
        if (s.i + 1 < s.steps.length) startStep(s.i + 1); else finish()
      }
    }
    const scored = step => { s.meter += step.pay; if (step.wins.length) ding(s.m.sounds[step.pay ? 2 : 3], 0.4) }

    // ------------------------------ Drawing. Everything is laid out in 1280 x 720, or 720 x 1280 on an upright phone.
    const WIDE = { W: 1280, H: 720, sign: [330, 14, 620, 104], reels: [232, 134, 816, 369], deck: 551, lever: [1156, 404, 170], spin: [640, 634, 104, 58], less: [146, 592, 84, 88], bet: [236, 592, 96, 88], more: [338, 592, 84, 88], five: [430, 592, 92, 88], win: [758, 592, 104, 88], visit: [868, 592, 104, 88], info: [980, 592, 78, 88], quick: [1064, 592, 82, 88], cost: [334, 573, 17, 376], line: [640, 534], side: [40, 170, 150, 320] }
    const TALL = { W: 720, H: 1280, sign: [60, 26, 600, 150], reels: [30, 226, 660, 468], deck: 880, tall: true, spin: [360, 1136, 150, 84], less: [30, 920, 100, 96], bet: [138, 920, 164, 96], more: [310, 920, 100, 96], five: [440, 920, 250, 96], win: [30, 1036, 164, 88], visit: [526, 1036, 164, 88], info: [30, 1140, 130, 88], quick: [560, 1140, 130, 88], cost: [360, 901, 24, 660], line: [360, 734], side: [60, 766, 600, 96] }
    const rounded = (c, x, y, w, h, r) => {
      c.beginPath(); c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath()
    }
    const fade = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([at, colour]) => g.addColorStop(at, colour)); return g }
    /** The metal of this machine. */
    const gold = (c, y0, y1) => fade(c, 0, y0, 0, y1, ...(s.m.look.metal ?? GOLD).map((colour, i) => [[0, 0.3, 0.55, 0.75, 1][i], colour]))
    const plate = (c, [x, y, w, h], r, fill, edge = 3) => {
      rounded(c, x, y, w, h, r); c.fillStyle = fill; c.fill()
      if (edge) { c.lineWidth = edge; c.strokeStyle = gold(c, y, y + h); c.stroke() }
    }
    const text = (c, what, x, y, size, colour, { font = fonts.Righteous, align = 'center', most } = {}) => {
      c.font = `${size}px ${font}, Arial, sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'
      c.fillText(what, x, y, most)
    }
    const symbol = (c, m, letter, x, y, size, soft) => {
      const art = sheets[m.art[0]], [col, row] = m.cell[letter], cell = art && art.width / 4 // a phone gets a smaller sheet
      if (art) {
        // Smeared, at speed.
        if (soft) c.globalAlpha = 0.34
        for (const d of soft ? [-2, -1, 0, 1, 2] : [0]) c.drawImage(art, col * cell, row * cell, cell, cell, x - size / 2, y - size / 2 + d * size * 0.09, size, size)
        if (soft) c.globalAlpha = 1
      } else text(c, m.symbols.find(q => q[0] === letter)[1], x, y, size * 0.2, m.look.neon)
    }
    /** A neon tube along whatever path was just made. */
    const tube = (c, colour, w) => {
      c.save(); c.lineJoin = 'round'; c.shadowColor = colour; c.shadowBlur = w * 5
      c.strokeStyle = colour; c.lineWidth = w; c.stroke(); c.stroke()
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = w * 0.35; c.stroke(); c.restore()
    }
    /** The left side of a shape, from the bottom up, and the same mirrored. */
    const slab = (c, W, left, fill) => {
      c.beginPath(); for (const [x, y] of [...left, ...left.map(([x, y]) => [W - x, y]).reverse()]) c.lineTo(x, y)
      c.closePath(); c.fillStyle = fill; c.fill()
    }
    /** All that stands still: the room, the cabinet, its sign and its deck. Painted once. */
    const paintCabinet = (c, L, m) => {
      const { look } = m, [x, y, w, h] = L.reels, [sx, sy, sw, sh] = L.sign, { tall } = L
      c.fillStyle = fade(c, 0, 0, 0, L.H, [0, look.room], [1, look.deck[2]]); c.fillRect(0, 0, L.W, L.H)
      const roll = dice(41)
      for (let i = 0; i < 46; i++) {
        const bx = roll() * L.W, by = roll() * L.H * 0.8, r = 8 + roll() * 34
        const g = c.createRadialGradient(bx, by, 0, bx, by, r)
        g.addColorStop(0, i % 3 ? look.neon : look.second); g.addColorStop(1, 'rgba(0,0,0,0)')
        c.globalAlpha = 0.1 + roll() * 0.18; c.fillStyle = g; c.fillRect(bx - r, by - r, r * 2, r * 2)
      }
      c.globalAlpha = 1
      // The body, wider at the deck as it comes towards you.
      const inX = tall ? 8 : 196, out = tall ? 0 : 60
      slab(c, L.W, [[out, L.H], ...look.top.map(([dx, dy]) => [inX + dx * (tall ? 0.3 : 1), sy + dy])], fade(c, inX, 0, L.W - inX, 0, ...[1, 0, 1, 0, 1].map((n, i) => [[0, 0.12, 0.5, 0.88, 1][i], look.body[n]])))
      c.lineWidth = 5; c.strokeStyle = gold(c, sy, L.H); c.stroke()
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x - (tall ? 14 : 28), sy + 50, w + (tall ? 28 : 56), L.deck - sy - 60)
      for (const side of [-1, 1]) {
        const tx = x + w / 2 + side * (w / 2 + (tall ? 18 : 24))
        c.beginPath(); c.moveTo(tx, y + 4); c.lineTo(tx, y + h - 4); c.lineCap = 'round'; tube(c, side < 0 ? look.neon : look.second, tall ? 5 : 7)
      }
      // The sign.
      plate(c, L.sign, sh * look.round, gold(c, sy, sy + sh), 0)
      plate(c, [sx + 7, sy + 7, sw - 14, sh - 14], sh * (look.round - 0.06), fade(c, 0, sy, 0, sy + sh, [0, look.deck[1]], [1, look.deck[2]]), 0)
      const size = sh * 0.56, cx = L.W / 2, cy = sy + sh * 0.52, font = fonts[look.sign], most = sw - 136 - sh * 0.76
      c.save(); c.shadowColor = look.neon; c.shadowBlur = 26
      text(c, m.name, cx, cy, size, look.neon, { font, most }); text(c, m.name, cx, cy, size, look.neon, { font, most })
      c.shadowBlur = 0; text(c, m.name, cx, cy - 1, size, '#fff0f8', { font, most }); c.restore()
      symbol(c, m, m.symbols[0][0], sx + 58, cy, sh * 0.76); symbol(c, m, m.symbols[1][0], sx + sw - 58, cy, sh * 0.76)
      // The frame round the reels.
      plate(c, [x - 14, y - 14, w + 28, h + 28], 20, gold(c, y - 14, y + h + 14), 0); plate(c, [x - 5, y - 5, w + 10, h + 10], 12, INK, 0)
      // The deck you lean on.
      const d = L.deck, side = tall ? 8 : 176
      slab(c, L.W, [[tall ? 0 : 40, L.H], [side, d]], fade(c, 0, d, 0, L.H, [0, look.deck[0]], [0.12, look.deck[1]], [1, look.deck[2]]))
      c.fillStyle = gold(c, d - 3, d + 3); c.fillRect(side, d - 3, L.W - side * 2, 6)
      for (const b of [L.bet, L.win, L.visit]) plate(c, b, 12, '#050104')
      const [px, py, pw, ph] = L.side, mid = px + pw / 2
      if (m.lock) return // its prizes are there, drawn as they light up
      if (tall) return text(c, ['TOP PRIZE 100 COINS', ...m.tags.slice(1)].join('   ·   '), mid, py + ph / 2, 25, SAND, { most: pw })
      plate(c, L.side, 16, 'rgba(12,3,9,0.82)')
      text(c, 'TOP PRIZE', mid, py + 34, 20, SAND); text(c, '100', mid, py + 84, 62, '#ffffff'); text(c, 'COINS', mid, py + 126, 20, SAND)
      symbol(c, m, m.symbols[0][0], mid, py + 192, 84)
      m.tags.forEach((tag, i) => text(c, tag, mid, py + 245 + i * 27, 19 - i * 2, i ? SAND : look.neon, { most: pw - 16 }))
    }
    /** What lies over the reels: they are round, and behind glass. */
    const paintGlass = (c, L) => {
      const [x, y, w, h] = L.reels, { across, look: { deck: [, , dark], metal = GOLD } } = s.m
      c.fillStyle = fade(c, 0, y, 0, y + h, ...['b8', '33', '00', '00', '33', 'b8'].map((clear, i) => [[0, 0.13, 0.3, 0.7, 0.87, 1][i], dark + clear])); c.fillRect(x, y, w, h)
      for (let k = 0; k <= across; k++) {
        const lx = x + k * w / across
        c.fillStyle = fade(c, lx - 9, 0, lx + 9, 0, [0, `${dark}00`], [0.4, `${dark}bf`], [0.5, metal[1]], [0.6, `${dark}bf`], [1, `${dark}00`]); c.fillRect(Math.max(x, lx - 9), y, 18, h)
      }
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.beginPath(); c.moveTo(x + w * 0.05, y); c.lineTo(x + w * 0.3, y); c.lineTo(x + w * 0.08, y + h); c.lineTo(x - w * 0.17, y + h); c.closePath()
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, 'rgba(255,255,255,0.2)'], [1, 'rgba(255,255,255,0.02)']); c.fill(); c.restore()
    }
    const layer = (L, k, paint) => {
      const canvas = new OffscreenCanvas(Math.round(L.W * k), Math.round(L.H * k)), c = canvas.getContext('2d')
      c.scale(k, k); paint(c)
      return canvas
    }
    const middle = (L, k, r) => { const [x, y, w, h] = L.reels; return [x + (k + 0.5) * w / s.m.across, y + (r + 0.5) * h / 3] }
    /** A wild that fills its reel, from where it landed. */
    const drawWild = (c, L, m, k, grown) => {
      const [x, y, w, h] = L.reels, cw = w / m.across, [mx, my] = middle(L, k, Math.max(0, s.view[k].indexOf(m.wild)))
      const h0 = h / 3, now = h0 + (h - h0) * grown, cy = my + (y + h / 2 - my) * grown
      c.fillStyle = fade(c, 0, cy - now / 2, 0, cy + now / 2, [0, m.look.neon], [0.5, '#fff0f7'], [1, m.look.second]); c.fillRect(x + k * cw, cy - now / 2, cw, now)
      symbol(c, m, m.wild, mx, cy - now * 0.04, Math.min(cw * 1.02, h0 * 1.02) * (1 + grown * 0.22 + Math.sin(s.clock * 5) * 0.02 * grown))
      for (const [dx, dy, ink] of [[-3, 0, INK], [3, 0, INK], [0, 4, INK], [0, -3, INK], [0, 0, '#fff3c4']]) text(c, 'WILD', mx + dx, cy + now * 0.5 - 24 + dy, 30 + grown * 6, ink)
    }
    const drawReels = (c, L, m) => {
      const [x, y, w, h] = L.reels, cw = w / m.across, ch = h / 3, size = Math.min(cw, ch) * (m.big ?? 0.86)
      const step = s.steps[s.i], playing = s.mode === 'play', grow = playing && s.stage === 'grow' ? Math.min(1, (s.clock - s.since) / GROW) : 0
      const put = (letter, k, r) => {
        const [mx, my] = middle(L, k, r), locked = letter === m.lock
        if (locked) { c.fillStyle = fade(c, 0, my - ch / 2, 0, my + ch / 2, [0, '#3a2405'], [0.5, '#c98a1c'], [1, '#3a2405']); c.fillRect(mx - cw / 2, my - ch / 2, cw, ch) }
        symbol(c, m, letter, mx, my, size * (locked ? 1.06 + 0.04 * Math.sin(s.clock * 6 + k) : 1))
      }
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, m.look.reel[1]], [0.5, m.look.reel[0]], [1, m.look.reel[1]]); c.fillRect(x, y, w, h)
      s.cols.forEach((col, k) => {
        if (col.mode === 'still') {
          const whole = s.view[k].every(q => q === m.wild), fresh = playing && s.stage === 'grow' && step.fresh.includes(k)
          if (whole || fresh) drawWild(c, L, m, k, whole ? 1 : 1 - (1 - grow) ** 3); else s.view[k].forEach((letter, r) => put(letter, k, r))
          return
        }
        const reel = col.reel ?? m.reels[k], first = Math.floor(col.pos), part = col.pos - first, soft = col.mode === 'run' && s.clock - col.from > 0.12
        for (let r = 0; r <= 3; r++) symbol(c, m, reel[(first + r) % reel.length], x + (k + 0.5) * cw, y + (r + 0.5 - part) * ch, size, soft)
        for (const i of step?.held ?? []) if (Math.floor(i / 3) === k) put(m.lock, k, i % 3)
      })
      c.restore()
    }
    /** What every number of locked coins pays, lit as far as they have come. */
    const drawLadder = (c, L, m) => {
      const [x, y, w, h] = L.side, prizes = ladder(offer().cost), many = prizes.length, step = s.steps[s.i]
      const locked = step ? s.cols.flatMap((col, k) => [0, 1, 2].filter(r => (col.mode === 'still' ? s.view[k][r] === m.lock : step.held.includes(k * 3 + r)))).length : 0
      prizes.forEach((coins, i) => {
        const past = Math.min(locked, many + 2) - 3 - i, name = ['GRAND', 'MAJOR', 'MINI'][many - 1 - i] ?? 'COINS'
        const b = L.tall ? [x + i * w / many, y, w / many - 5, h] : [x, y + h - (i + 1) * h / many, w, h / many - 5], [bx, by, bw, bh] = b, ink = past ? CREAM : INK
        // The next one up blinks while there are respins.
        plate(c, b, 8, !past ? m.look.second : past === -1 && s.mode === 'play' && Math.sin(s.clock * 12) > 0 ? '#a3301c' : m.look.deck[past > 0 ? 0 : 1], 2)
        text(c, `${i + 3} ${name}`, bx + bw / 2, by + bh * 0.26, bh * 0.28, ink, { most: bw - 10 }); text(c, String(coins), bx + bw / 2, by + bh * 0.68, bh * 0.5, ink, { most: bw - 10 })
      })
    }
    /** The lines that paid, with everything else dimmed: all together first, then one after the other. */
    const drawWins = (c, L) => {
      // At rest the last grid is on the reels, so only a win on that one can be shown.
      const live = s.mode === 'play' && s.stage === 'wins', step = live ? s.steps[s.i] : s.mode === 'idle' && s.result?.coins ? s.steps.at(-1) : null
      if (!step?.wins.length) return
      const { across, lines, look } = s.m, [x, y, w, h] = L.reels, cw = w / across, ch = h / 3, since = live ? 0 : s.clock - s.result.at
      const shown = since < 1.4 ? step.wins : [step.wins[Math.floor((since - 1.4) / 1.1) % step.wins.length]]
      const lit = new Set(shown.flatMap(q => q.cells.map(([k, r]) => k * 3 + r)))
      c.fillStyle = `${look.deck[2]}80`
      for (let k = 0; k < across; k++) for (let r = 0; r < 3; r++) if (!lit.has(k * 3 + r)) c.fillRect(x + k * cw, y + r * ch, cw, ch)
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = c.lineJoin = 'round'
      const beat = 0.6 + 0.4 * Math.sin(s.clock * 9)
      for (const q of shown) {
        const ink = LINE_INK[q.line] ?? look.second
        c.beginPath(); lines[q.line]?.forEach((r, k) => { const [px, py] = middle(L, k, r); if (k) c.lineTo(px, py); else { c.moveTo(x, py); c.lineTo(px, py) } if (k === across - 1) c.lineTo(x + w, py) })
        c.globalAlpha = 0.35; c.strokeStyle = ink; c.lineWidth = 16; c.stroke()
        c.globalAlpha = 1; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.stroke()
        for (const [k, r] of q.cells) { rounded(c, x + k * cw + 8, y + r * ch + 6, cw - 16, ch - 12, 12); c.globalAlpha = beat; c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); c.globalAlpha = 1 }
      }
      c.restore()
      if (shown.length === 1 && shown[0].pay) {
        const q = shown[0], [px, py] = middle(L, q.cells.at(-1)[0], q.cells.at(-1)[1])
        plate(c, [px - 34, py + ch * 0.2, 68, 36], 18, INK, 0); text(c, `+${q.pay}`, px, py + ch * 0.2 + 19, 26, '#ffe08a')
      }
    }
    const drawBulbs = (c, L) => {
      const [x, y, w, h] = L.sign, n = 26, party = s.result?.big && s.clock - s.result.at < 3, r = h * 0.42
      const run = Math.floor(s.clock * (party ? 12 : s.mode === 'play' || s.mode === 'find' ? 7 : 2.5))
      for (let i = 0; i < n; i++) {
        const bx = x + r + (i % (n / 2)) * (w - r * 2) / (n / 2 - 1), by = i < n / 2 ? y + 3.5 : y + h - 3.5, on = (i + run) % 3 === 0 || (party && run % 2)
        if (on) { c.fillStyle = 'rgba(255,214,120,0.35)'; c.beginPath(); c.arc(bx, by, 11, 0, TURN); c.fill() }
        c.fillStyle = on ? '#fffbe6' : '#8a5a1c'; c.beginPath(); c.arc(bx, by, 4.6, 0, TURN); c.fill()
      }
    }
    /** The arm on the right. It comes down towards you, so the ball grows. */
    const drawLever = (c, L) => {
      const [x, y, long] = L.lever, since = s.clock - s.pulled
      s.pull = s.grab ? Math.min(1, Math.max(0, (pointer[1] - s.grab[1]) / 190)) : since < 0.16 ? since / 0.16 : Math.exp((0.16 - since) * 5) * Math.cos((since - 0.16) * 13)
      const a = s.pull * 2.2, bx = x + 22 + Math.sin(a) * 16, by = y - Math.cos(a) * long, r = 27 * (1 + Math.sin(Math.min(a, 1.9)) * 0.42)
      plate(c, [x - 34, y - 46, 62, 92], 16, gold(c, y - 46, y + 46), 0)
      c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by)
      c.strokeStyle = '#4b4b55'; c.lineWidth = 19; c.stroke(); c.strokeStyle = '#d9dbe4'; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke()
      c.fillStyle = '#5a3a10'; c.beginPath(); c.arc(x, y, 17, 0, TURN); c.fill()
      const g = c.createRadialGradient(bx - r * 0.35, by - r * 0.4, 2, bx, by, r)
      g.addColorStop(0, '#ffd9e2'); g.addColorStop(0.35, '#ff2b57'); g.addColorStop(1, '#7a0620')
      c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TURN); c.fill()
      taps.push({ box: [x - 60, y - long - 60, 170, long + 110], lever: true, fn: spin })
    }
    const over = ([x, y, w, h]) => pointer && pointer[0] >= x && pointer[0] <= x + w && pointer[1] >= y && pointer[1] <= y + h
    const drawDeck = (c, L, m) => {
      const { look } = m, { n, says } = offer(), net = s.won - s.spent, busy = s.mode !== 'idle'
      const box = ([x, y, w, h], head, value, colour) => { text(c, head, x + w / 2, y + 22, 17, '#c99bb4', { most: w - 12 }); text(c, value, x + w / 2, y + h * 0.65, 40, colour, { most: w - 20 }) }
      const count = s.result?.big ? Math.round(s.meter * Math.min(1, (s.clock - s.result.at) / 0.9)) : s.meter
      box(L.bet, n > 1 ? 'BET, 5 TIMES' : 'BET', String(s.bet), '#ffd76a'); box(L.win, s.demo ? 'DEMO WIN' : 'WIN', String(count), count ? '#7dffb0' : '#5d7a68')
      box(L.visit, 'THIS VISIT', net > 0 ? `+${net}` : net < 0 ? `\u2212${-net}` : '0', net > 0 ? '#7dffb0' : net < 0 ? '#ff9aa8' : '#d8c6d0')
      const key = (b, label, fn, on, off) => {
        const [x, y, w, h] = b
        c.globalAlpha = off ? 0.35 : 1
        plate(c, [x, y + 5, w, h], 14, '#050104', 0)
        plate(c, b, 14, fade(c, 0, y, 0, y + h, ...(on ? [[0, '#5ff0df'], [1, '#0f8f84']] : [[0, over(b) ? look.body[1] : look.key], [1, look.deck[1]]])))
        text(c, label, x + w / 2, y + h / 2, label.length > 1 ? 23 : 52, on ? INK : CREAM, { most: w - 12 }); c.globalAlpha = 1; taps.push({ box: b, fn })
      }
      key(L.less, '\u2212', () => nextBet(-1), false, busy || s.bet === BETS[0]); key(L.more, '+', () => nextBet(1), false, busy || s.bet === BETS.at(-1))
      key(L.five, '5 SPINS', () => { if (TABLES[s.bet * 5]) change(s.bet, !s.five) }, n > 1, busy || !TABLES[s.bet * 5])
      const [ox, oy, high, wide] = L.cost
      text(c, says, ox, oy, high, '#ffd76a', { most: wide })
      key(L.info, 'INFO', () => { if (!busy) s.info = true }); key(L.quick, 'QUICK', () => { s.quick = !s.quick }, s.quick)
      // The big button: lit while it waits for you, down while it is pressed.
      const [x, y, rx, ry] = L.spin, down = s.clock - s.pressed < 0.14 || busy ? 7 : 0, glow = busy ? 0 : 0.5 + 0.5 * Math.sin(s.clock * 4)
      const oval = (ox, oy, a, b) => { c.beginPath(); c.ellipse(ox, oy, a, b, 0, 0, TURN) }
      oval(x, y + 12, rx + 10, ry + 8); c.fillStyle = gold(c, y - ry, y + ry + 20); c.fill()
      oval(x, y + 11, rx, ry); c.fillStyle = look.deck[2]; c.fill()
      if (glow) { oval(x, y, rx + 16, ry + 14); c.globalAlpha = 0.16 * glow; c.fillStyle = look.button[0]; c.fill(); c.globalAlpha = 1 }
      const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.5 + down, 6, x, y + down, rx)
      look.button.forEach((colour, i) => g.addColorStop(i / 2, colour))
      oval(x, y + down, rx, ry); c.fillStyle = g; c.fill()
      if (busy) { c.fillStyle = 'rgba(12,2,8,0.45)'; c.fill() }
      oval(x, y + down - ry * 0.45, rx * 0.66, ry * 0.3); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fill()
      text(c, s.mode === 'play' ? 'FASTER' : busy ? '...' : 'SPIN', x, y + down + 2, ry * (s.mode === 'play' ? 0.5 : 0.72), '#ffffff')
      taps.push({ box: [x - rx, y - ry, rx * 2, ry * 2 + 14], fn: spin })
      const [lx, ly] = L.line
      text(c, s.line, lx, ly, L.tall ? 30 : 21, s.result?.big ? '#ffe08a' : CREAM, { most: L.reels[2] })
    }
    /** A win that is more than the bet: coins fall, and it is counted up. */
    const drawParty = (c, L) => {
      const since = s.result?.big ? s.clock - s.result.at : 9
      if (since > 2.6) return
      const [x, y, w, h] = L.reels, many = Math.min(60, 14 + s.result.coins), { rain: [what, burst] } = s.m
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      for (let i = 0; i < many; i++) {
        const fall = since * (0.5 + (i % 7) * 0.09) - (i * 0.137 % 0.8)
        if (fall < 0 || fall > 1.1) continue
        const far = fall * w * 0.62, way = i * 2.4
        symbol(c, s.m, what[i % what.length], x + (burst ? w / 2 + Math.cos(way) * far : (i * 0.6180339 % 1) * w), y + (burst ? h / 2 + Math.sin(way) * far : fall * (h + 40) - 20), 45 + i % 6 * 5)
      }
      c.restore()
      const pop = Math.min(1, since / 0.22), size = (1 + 0.25 * Math.sin(pop * Math.PI)) * pop, cx = x + w / 2, cy = y + h / 2
      c.save(); c.globalAlpha = since > 2.2 ? (2.6 - since) / 0.4 : 1; c.translate(cx, cy); c.scale(size, size)
      plate(c, [-210, -82, 420, 164], 34, 'rgba(16,3,11,0.9)', 6)
      text(c, s.result.name.toUpperCase(), 0, -42, 36, s.m.look.neon); text(c, `${Math.round(s.result.coins * Math.min(1, since / 0.9))}`, 0, 24, 88, gold(c, -20, 66))
      c.restore()
    }
    /** What every symbol pays, the lines, and the true odds. */
    const drawInfo = (c, L, m) => {
      const { tall } = L, { n: spins, cost, t } = offer(), back = t.odds.reduce((a, [n, p]) => a + n * p, 0) / cost
      c.fillStyle = 'rgba(8,1,6,0.94)'; c.fillRect(0, 0, L.W, L.H)
      text(c, m.name, L.W / 2, 46, 44, m.look.neon, { font: fonts[m.look.sign] })
      const list = m.lock ? ladder(cost).map((n, i) => [m.lock, `${i + 3} locked`, n]) : m.symbols.filter(q => m.pays[q[0]]).map(q => [...q, ...m.pays[q[0]].map(n => worth(s.bet, n))]), x0 = tall ? 40 : 50, y0 = tall ? 130 : 128, step = m.lock ? 52 : tall ? 74 : 60
      text(c, `COINS FOR ${m.lock ? '3 OR MORE' : m.across > 3 ? '3, 4 AND 5' : '3 ALIKE'}, AT ${s.bet} A SPIN`, x0, y0 - 38, 20, SAND, { align: 'left' })
      list.forEach(([letter, name, ...pays], i) => {
        const y = y0 + 12 + i * step
        symbol(c, m, letter, x0 + 30, y, m.lock ? 46 : 60); text(c, name, x0 + 76, y, 23, CREAM, { align: 'left' })
        pays.forEach((n, k) => text(c, String(n), x0 + 236 + k * 54, y, 26, '#ffd76a'))
      })
      // The lines, each on a little grid.
      const gx = tall ? 40 : 480, gy = tall ? 700 : y0
      if (m.lock) symbol(c, m, m.lock, gx + 170, gy + 50, 200); else text(c, m.tags[1], gx, gy - 38, 20, SAND, { align: 'left' })
      m.lines.forEach((rows, i) => {
        const across = tall ? 5 : 3, bx = gx + (i % across) * (tall ? 128 : 112), by = gy - 12 + Math.floor(i / across) * 66
        c.fillStyle = '#2c1024'; for (let k = 0; k < m.across; k++) for (let r = 0; r < 3; r++) c.fillRect(bx + k * 18, by + r * 17, 16, 15)
        c.fillStyle = LINE_INK[i]; rows.forEach((r, k) => c.fillRect(bx + k * 18, by + r * 17, 16, 15))
      })
      const ox = tall ? 440 : 880, right = tall ? 680 : 1230
      text(c, `CHANCES, ${spins > 1 ? '5 SPINS' : '1 SPIN'} FOR ${cost} COINS`, ox, y0 - 38, 20, SAND, { align: 'left', most: right - ox })
      t.odds.forEach(([n, p, name], i) => {
        const y = y0 + i * (tall ? 46 : 40)
        text(c, n ? `${name}, ${n}` : name, ox, y, 21, CREAM, { align: 'left' }); text(c, `${p}%`, right, y, 21, '#ffd76a', { align: 'right' })
      })
      const notes = [...m.rules, `Over a very long time this machine pays back ${back.toFixed(0)}% of what is bet. The house keeps the rest.`, `The game first rolls one prize${spins > 1 ? ' for all 5 spins together' : ''}. The reels then show exactly that.`]
      const ry = tall ? 890 : 566
      notes.forEach((line, i) => text(c, line, x0, ry + i * (tall ? 42 : 31), 20, '#e8cfdc', { align: 'left', most: L.W - (tall ? 80 : 340) }))
      const b = tall ? [230, 1130, 260, 84] : [1020, 610, 210, 74]
      plate(c, b, 18, over(b) ? '#ff4f7a' : '#c8143f', 4)
      text(c, 'BACK', b[0] + b[2] / 2, b[1] + b[3] / 2, 32, '#ffffff'); taps = [{ box: [0, 0, L.W, L.H], fn: () => { s.info = false } }]
    }
    const draw = (c, W, H) => {
      const m = s.m; if (!m) return
      const L = H > W ? s.tall : s.wide, k = Math.min(W / L.W, H / L.H)
      tick(); taps = []
      if (layers?.L !== L || layers.k !== k) layers = { L, k, back: layer(L, k, q => paintCabinet(q, L, m)), glass: layer(L, k, q => paintGlass(q, L)) }
      c.save(); c.fillStyle = m.look.deck[2]; c.fillRect(0, 0, W, H)
      c.translate((W - L.W * k) / 2, (H - L.H * k) / 2); c.scale(k, k); s.fit = { L, k, W, H }
      c.drawImage(layers.back, 0, 0, L.W, L.H)
      if (s.info) { drawInfo(c, L, m); c.restore(); return }
      drawReels(c, L, m); drawWins(c, L)
      c.drawImage(layers.glass, 0, 0, L.W, L.H)
      drawBulbs(c, L); if (L.lever) drawLever(c, L)
      if (m.lock) drawLadder(c, L, m)
      drawDeck(c, L, m); drawParty(c, L)
      c.restore()
    }
    const press = e => {
      if (!s.m || !s.fit) return
      const { L, k, W, H } = s.fit
      if (e.at) pointer = [(e.at[0] - (W - L.W * k) / 2) / k, (e.at[1] - (H - L.H * k) / 2) / k]
      if (e.down && (e.key === 'use' || e.key === 'jump')) { if (s.info) s.info = false; else spin(); return }
      if (e.down && (e.key === 'left' || e.key === 'right')) return nextBet(e.key === 'left' ? -1 : 1)
      if (e.key !== 'fire') return
      // The arm is pulled down, or only tapped.
      if (!e.down) { const pull = s.pull, held = s.grab; s.grab = null; if (!held) return; s.pulled = s.clock - 0.16; if (pull > 0.45 || pull < 0.05) spin(); return }
      const hit = e.at && [...taps].reverse().find(q => over(q.box))
      if (hit?.lever && s.mode === 'idle') { s.grab = pointer; ding('tick', 0.5) } else hit?.fn()
    }
    /** They stood up. A spin that was still turning is already paid: say what it was. */
    const leave = () => {
      if ((s.mode === 'play' || s.mode === 'find') && !s.demo) plot.say(`Your last ${offer().n > 1 ? '5 spins' : 'spin'} ${s.coins ? `paid ${s.coins} coins` : 'did not win'}.`, 4)
      s.mode = 'idle'; s.m = null; s.grab = null
    }
    return { sit, draw, press, leave, MACHINES, TABLES, ladder, play, paid, state: s }
  }
  // ---------------------------------------------------------------- End of the slot machines
