  // ---------------------------------------------------------------- Slot machines
  // Source: tools/slots/slots.js. The game host rolls every paid spin (plot.draw, odds in plot.json). What it rolled is then shown by a
  // spin of the machine's own reels: spins are drawn from them until one pays exactly that. Nothing here decides what anybody wins.
  const makeSlots = (plot, sound) => {
    const TURN = Math.PI * 2, CREAM = '#fff6e8', INK = '#14060f'
    // What a go costs and every prize with its chance in percent, as in plot.json. tools/slots/verify.mjs compares the two.
    const TABLES = {
      steady: { draw: 'lobby-steady', bet: 2, odds: [[100, 0.05, 'Top prize'], [50, 0.15, 'Huge win'], [20, 1, 'Big win'], [10, 2, 'Great win'], [8, 2.5, 'Good win'], [6, 5, 'Nice win'], [4, 8, 'Small win'], [2, 19.75, 'Bet back'], [0, 61.55, 'No win']] },
    }
    const LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1]]
    const LINE_INK = ['#ff3d7f', '#18b8a6', '#f29a1f', '#7a4df0', '#2f8cff', '#e0402a', '#1f9d4d', '#c43bd0', '#d9a400', '#0aa3c2']
    // art: the sheet and the row of its first symbol. symbols: a letter, a name, and coins for 3, 4 and 5. mix: how often each is on a reel.
    const MACHINES = {
      flamingo: {
        name: 'Flamingo Fizz', table: 'steady', feature: 'respin', bothWays: true, art: ['files/slots-a.webp', 0], wild: 'f', wildReels: [1, 2, 3],
        symbols: [['f', 'Flamingo'], ['c', 'Pink fizz', 10, 20, 50], ['b', 'Champagne', 8, 20, 50], ['p', 'Pineapple', 6, 10, 20], ['s', 'Shades', 4, 8, 20], ['o', 'Pearl', 4, 6, 10], ['l', 'Lime', 2, 6, 10], ['t', 'Starfish', 2, 4, 8]],
        mix: 'cc bb ppp ssss oooo lllll ttttt',
        look: { room: ['#3a0f3f', '#12040f'], body: ['#ff6fae', '#a3195c'], neon: '#ff5fb0', second: '#38e0cf', reel: ['#fffdf8', '#ffe6ee'], sign: 'Pacifico' },
        rules: ['Three or more alike on a line pay, from the left or from the right.', 'A flamingo on reels 2, 3 or 4 is wild, fills its reel and stays for a respin, up to twice.'],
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
      const roll = dice(977 * (n + 1)), letters = m.mix.replaceAll(' ', '')
      m.reels = [0, 1, 2, 3, 4].map(k => reelOf(letters + (m.wildReels.includes(k) ? m.wild : ''), roll))
      m.pays = Object.fromEntries(m.symbols.map(([letter, , ...pays]) => [letter, pays]))
      m.cell = Object.fromEntries(m.symbols.map(([letter], i) => [letter, [(i % 4) * 256, (m.art[1] + Math.floor(i / 4)) * 256]]))
      m.stock = new Map()
    })

    // ------------------------------ What a spin pays
    /** Every line that pays on this grid: { cells, pay, line }. A line never pays the same five twice. */
    const lineWins = (m, grid) => {
      const wins = []
      LINES.forEach((rows, line) => {
        const on = rows.map((r, k) => grid[k][r])
        for (const back of m.bothWays ? [false, true] : [false]) {
          const row = back ? [...on].reverse() : on
          let n = 1
          while (n < 5 && (row[n] === row[0] || row[n] === m.wild)) n++
          const pay = n >= 3 ? m.pays[row[0]]?.[n - 3] : 0
          if (!pay || (back && n === 5)) continue
          wins.push({ line, pay, cells: Array.from({ length: n }, (_, i) => { const k = back ? 4 - i : i; return [k, rows[k]] }) })
        }
      })
      return wins
    }
    // Each feature plays a whole go and gives its steps, in the order they are shown.
    const FEATURES = {
      respin: (m, roll) => {
        const steps = [], held = []
        for (let go = 0; go < 3; go++) {
          const stops = m.reels.map((reel, k) => (held.includes(k) ? -1 : Math.floor(roll() * reel.length)))
          const grid = m.reels.map((reel, k) => [0, 1, 2].map(r => (stops[k] < 0 ? m.wild : reel[(stops[k] + r) % reel.length])))
          const fresh = m.wildReels.filter(k => stops[k] >= 0 && grid[k].includes(m.wild))
          const full = grid.map((col, k) => (fresh.includes(k) ? [m.wild, m.wild, m.wild] : col))
          const wins = lineWins(m, full)
          steps.push({ stops, grid, full, fresh, held: [...held], wins, pay: wins.reduce((a, w) => a + w.pay, 0) })
          if (!fresh.length) break
          held.push(...fresh)
        }
        return steps
      },
    }
    const play = (m, seed) => FEATURES[m.feature](m, dice(seed))
    const paid = steps => steps.reduce((a, s) => a + s.pay, 0)
    /** Tries some spins and puts those that pay a prize of the table away, a few of each, so one is ready when the host has rolled. */
    const stockUp = (m, tries) => {
      const odds = TABLES[m.table].odds
      if (tries < 100 && odds.every(o => m.stock.get(o[0])?.length > 2)) return // enough put away while nobody spins
      for (let i = 0; i < tries; i++) {
        const seed = Math.floor(Math.random() * 4294967296) | 0, coins = paid(play(m, seed))
        const kept = m.stock.get(coins) ?? []
        if (kept.length < 6 && odds.some(o => o[0] === coins)) { kept.push(seed); m.stock.set(coins, kept) }
      }
    }

    // ------------------------------ The machine somebody sits at
    const s = { m: null, at: [0, 0, 0], mode: 'idle', clock: 0, last: 0, steps: [], i: 0, since: 0, cols: [], view: [], coins: 0, meter: 0, spent: 0, won: 0, result: null, line: '', demo: false, info: false, quick: false, hurry: false, pull: 0, pulled: -9, grab: null, pressed: -9 }
    let pointer = null, taps = [], ui = 'sans-serif', signs = {}, layers = null
    const sheets = {}, blurred = {}
    const canvasOf = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : null)
    if (typeof plot.font === 'function') {
      plot.font('Righteous', f => { if (f) { ui = f; layers = null } })
      for (const f of new Set(Object.values(MACHINES).map(m => m.look.sign))) plot.font(f, family => { if (family) { signs[f] = family; layers = null } })
    }
    const loadArt = m => {
      const file = m.art[0]
      if (sheets[file] !== undefined || typeof plot.picture !== 'function') return
      sheets[file] = null
      plot.picture(file, img => {
        sheets[file] = img; layers = null
        const soft = img && canvasOf(img.width, img.height), c = soft && soft.getContext('2d')
        if (!c) return
        // Each symbol smeared up and down in its own cell, for a reel at speed.
        const cell = img.width / 4
        for (let y = 0; y < 4; y++) {
          c.save(); c.beginPath(); c.rect(0, y * cell, img.width, cell); c.clip()
          for (let d = -5; d <= 5; d++) { c.globalAlpha = 0.17; c.drawImage(img, 0, y * cell, img.width, cell, 0, y * cell + d * cell * 0.045, img.width, cell) }
          c.restore()
        }
        blurred[file] = soft
      })
    }
    const ding = (name, volume = 0.5) => sound(name, s.at, volume)
    const sit = (id, at) => {
      const m = MACHINES[id], roll = dice(id.length * 71 + 5)
      loadArt(m); layers = null; pointer = null
      const stops = m.reels.map(reel => Math.floor(roll() * reel.length))
      Object.assign(s, { m, at, mode: 'idle', last: plot.time, steps: [], coins: 0, meter: 0, spent: 0, won: 0, result: null, demo: false, info: false, hurry: false, grab: null, pulled: -9 })
      s.view = m.reels.map((reel, k) => [0, 1, 2].map(r => reel[(stops[k] + r) % reel.length]))
      s.cols = stops.map(pos => ({ pos, mode: 'still' }))
      s.line = `${TABLES[m.table].bet} coins a spin`
    }
    const WHY = { no: 'No bet placed.', short: 'Not enough coins for this bet.', till: 'The house cannot cover the top prize now. Try again later.', enough: 'You have won all one player may here this hour.', soon: 'One moment, then spin again.', where: 'Stand on the plot to play.' }
    const spin = () => {
      if (!s.m || s.info) return
      if (s.mode === 'play') { s.hurry = true; return }
      if (s.mode !== 'idle') return
      const t = TABLES[s.m.table]
      s.pressed = s.clock
      if (typeof plot.draw !== 'function') { s.line = 'Reload the page to play.'; return }
      s.mode = 'ask'; s.result = null; s.line = 'Place your bet'
      plot.draw(t.draw, r => {
        if (s.mode !== 'ask') return
        if (r.ok) return begin(r.coins, false)
        // Owners win nothing from their own till, so they get a spin to look at.
        if (r.why === 'yours') {
          let u = Math.random() * 100
          return begin((t.odds.find(o => (u -= o[1]) < 0) ?? t.odds.at(-1))[0], true)
        }
        s.mode = 'idle'; s.line = WHY[r.why] ?? 'No spin this time.'
      }, { show: 4.5 })
    }
    const begin = (coins, demo) => {
      Object.assign(s, { mode: 'find', coins, demo, meter: 0, line: demo ? 'DEMO: your own plot pays you nothing' : 'Good luck', pulled: s.clock, hurry: false, since: s.clock })
      if (!demo) s.spent += TABLES[s.m.table].bet
      s.cols = s.cols.map(c => ({ ...c, mode: 'run', from: s.clock, stop: Infinity }))
      ding('lever', 0.6); ding('reel', 0.45)
    }
    const startStep = i => {
      const step = s.steps[i]
      let n = 0
      Object.assign(s, { i, mode: 'play', stage: 'reels', since: s.clock })
      s.cols = s.cols.map((c, k) => {
        if (step.stops[k] < 0) return { pos: 0, mode: 'still' }
        return { pos: c.pos, mode: 'run', from: i ? s.clock : c.from, stop: s.clock + (i ? 0.42 : 0.55) + 0.16 * n++, target: step.stops[k] }
      })
      if (i) ding('reel', 0.35)
    }
    const finish = () => {
      const t = TABLES[s.m.table], name = t.odds.find(o => o[0] === s.coins)?.[2] ?? ''
      if (!s.demo) s.won += s.coins
      Object.assign(s, { mode: 'idle', hurry: false, meter: s.coins, result: { coins: s.coins, name, at: s.clock, big: s.coins > t.bet } })
      s.line = !s.coins ? 'No win' : s.coins > t.bet ? `${name}: ${s.coins} coins` : `${name}: ${s.coins} coins, what you paid`
      if (s.demo) s.line = `DEMO  ${s.line}`
      if (s.coins >= t.bet * 10) { ding('gong', 0.7); ding('level-up', 0.6) } else if (s.coins > t.bet) ding('coins', 0.6)
    }
    const LAND = 0.34, SETTLE = 0.16, SPEED = 26
    const tick = () => {
      const real = Math.min(0.1, Math.max(0, plot.time - s.last))
      s.last = plot.time
      const dt = real * (s.mode === 'play' ? (s.hurry ? 3 : s.quick ? 1.7 : 1) : 1)
      s.clock += dt
      const m = s.m
      if (s.mode === 'idle' || s.mode === 'ask') stockUp(m, 60)
      if (s.mode === 'find') {
        for (let i = 0; i < 12 && !m.stock.get(s.coins)?.length; i++) stockUp(m, 150)
        const seed = m.stock.get(s.coins)?.pop()
        if (seed !== undefined) { s.steps = play(m, seed); startStep(0) }
      }
      s.cols.forEach((c, k) => {
        const size = m.reels[k].length
        if (c.mode === 'run') {
          c.pos -= SPEED * Math.min(1, (s.clock - c.from) / 0.18) * dt
          if (s.clock >= c.stop - LAND) { c.mode = 'land'; c.from = c.stop - LAND }
        }
        if (c.mode === 'land') {
          const x = (s.clock - c.from) / LAND, y = (s.clock - c.from - LAND) / SETTLE
          c.pos = x < 1 ? c.target + 4.4 * (1 - x) ** 2 : c.target - 0.11 * Math.sin(Math.PI * Math.min(1, y))
          if (x >= 1 && !c.told) { c.told = true; ding('reel-stop', 0.5) }
          if (y >= 1) { c.pos = c.target; c.mode = 'still'; s.view[k] = s.steps[s.i].grid[k] }
        }
        c.pos = ((c.pos % size) + size) % size
      })
      if (s.mode !== 'play') return
      const step = s.steps[s.i], been = s.clock - s.since
      const to = stage => { s.stage = stage; s.since = s.clock }
      if (s.stage === 'reels' && s.cols.every(c => c.mode === 'still')) {
        if (step.fresh.length) { to('grow'); ding('spring', 0.4) } else to('wins')
        if (s.stage === 'wins') scored(step)
      } else if (s.stage === 'grow' && been > 0.5) {
        s.view = step.full; to('wins'); scored(step)
      } else if (s.stage === 'wins' && been > (!step.wins.length ? 0.05 : s.i + 1 < s.steps.length ? 0.6 : 0.8)) {
        if (s.i + 1 < s.steps.length) { s.line = `Respin ${s.i + 1}`; startStep(s.i + 1) } else finish()
      }
    }
    const scored = step => { s.meter += step.pay; if (step.wins.length) ding('bell', 0.4) }

    // ------------------------------ Drawing. Everything is laid out in 1280 x 720, or 720 x 1280 on an upright phone.
    const WIDE = { W: 1280, H: 720, sign: [330, 14, 620, 104], reels: [232, 134, 816, 369], deck: 551, lever: [1156, 404, 170], spin: [640, 634, 104, 58], bet: [150, 592, 190, 88], win: [352, 592, 170, 88], visit: [758, 592, 170, 88], info: [940, 592, 90, 88], quick: [1042, 592, 100, 88], line: [640, 534], side: [40, 170, 150, 320] }
    const TALL = { W: 720, H: 1280, sign: [60, 26, 600, 150], reels: [30, 226, 660, 468], deck: 880, lever: null, spin: [360, 1130, 150, 84], bet: [40, 916, 200, 96], win: [260, 916, 200, 96], visit: [480, 916, 200, 96], info: [40, 1086, 130, 88], quick: [550, 1086, 130, 88], line: [360, 734], side: [60, 766, 600, 96] }
    const rounded = (c, x, y, w, h, r) => {
      c.beginPath(); c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath()
    }
    const fade = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([at, colour]) => g.addColorStop(at, colour)); return g }
    const gold = (c, y0, y1) => fade(c, 0, y0, 0, y1, [0, '#fff3c4'], [0.3, '#e9b949'], [0.55, '#9a6a1c'], [0.75, '#f3d27a'], [1, '#7a4d10'])
    const text = (c, what, x, y, size, colour, { font = ui, align = 'center', most } = {}) => {
      c.font = `${size}px ${font}, Arial, sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'
      if (most) c.fillText(what, x, y, most); else c.fillText(what, x, y)
    }
    const symbol = (c, m, letter, x, y, size, soft) => {
      const art = (soft && blurred[m.art[0]]) || sheets[m.art[0]], [sx, sy] = m.cell[letter]
      if (art) c.drawImage(art, sx, sy, 256, 256, x - size / 2, y - size / 2, size, size)
      else text(c, m.symbols.find(q => q[0] === letter)[1], x, y, size * 0.2, INK)
    }
    /** A neon tube along whatever path was just made. */
    const tube = (c, colour, w) => {
      c.save(); c.lineJoin = 'round'; c.shadowColor = colour; c.shadowBlur = w * 5
      c.strokeStyle = colour; c.lineWidth = w; c.stroke(); c.stroke()
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = w * 0.35; c.stroke(); c.restore()
    }
    /** All that stands still: the room, the cabinet, its sign and its deck. Painted once. */
    const paintCabinet = (c, L, m) => {
      const { look } = m, [x, y, w, h] = L.reels, [sx, sy, sw, sh] = L.sign, tall = !L.lever
      c.fillStyle = fade(c, 0, 0, 0, L.H, [0, look.room[0]], [1, look.room[1]]); c.fillRect(0, 0, L.W, L.H)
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
      c.beginPath(); c.moveTo(inX, sy + 40); c.lineTo(L.W - inX, sy + 40); c.lineTo(L.W - out, L.H); c.lineTo(out, L.H); c.closePath()
      c.fillStyle = fade(c, inX, 0, L.W - inX, 0, [0, look.body[1]], [0.12, look.body[0]], [0.5, look.body[1]], [0.88, look.body[0]], [1, look.body[1]]); c.fill()
      c.lineWidth = 5; c.strokeStyle = gold(c, sy, L.H); c.stroke()
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(inX + 8, sy + 50, L.W - inX * 2 - 16, L.deck - sy - 60)
      for (const side of [-1, 1]) {
        const tx = L.W / 2 + side * (w / 2 + (tall ? 18 : 24))
        c.beginPath(); c.moveTo(tx, y + 4); c.lineTo(tx, y + h - 4); c.lineCap = 'round'; tube(c, side < 0 ? look.neon : look.second, tall ? 5 : 7)
      }
      // The sign.
      rounded(c, sx, sy, sw, sh, sh * 0.42); c.fillStyle = gold(c, sy, sy + sh); c.fill()
      rounded(c, sx + 7, sy + 7, sw - 14, sh - 14, sh * 0.36); c.fillStyle = fade(c, 0, sy, 0, sy + sh, [0, '#2a0820'], [1, '#0b0208']); c.fill()
      const size = sh * 0.56, cx = L.W / 2, cy = sy + sh * 0.52, font = signs[look.sign] ?? ui, most = sw - 136 - sh * 0.76
      c.save(); c.shadowColor = look.neon; c.shadowBlur = 26
      text(c, m.name, cx, cy, size, look.neon, { font, most }); text(c, m.name, cx, cy, size, look.neon, { font, most })
      c.shadowBlur = 0; text(c, m.name, cx, cy - 1, size, '#fff0f8', { font, most }); c.restore()
      symbol(c, m, m.symbols[0][0], sx + 58, cy, sh * 0.76); symbol(c, m, m.symbols[1][0], sx + sw - 58, cy, sh * 0.76)
      // The frame round the reels.
      rounded(c, x - 14, y - 14, w + 28, h + 28, 20); c.fillStyle = gold(c, y - 14, y + h + 14); c.fill()
      rounded(c, x - 5, y - 5, w + 10, h + 10, 12); c.fillStyle = INK; c.fill()
      // The deck you lean on.
      const d = L.deck
      c.beginPath(); c.moveTo(tall ? 8 : 176, d); c.lineTo(L.W - (tall ? 8 : 176), d); c.lineTo(L.W - (tall ? 0 : 40), L.H); c.lineTo(tall ? 0 : 40, L.H); c.closePath()
      c.fillStyle = fade(c, 0, d, 0, L.H, [0, '#4a1a38'], [0.12, '#250b1d'], [1, '#0c0309']); c.fill()
      c.beginPath(); c.moveTo(tall ? 8 : 176, d); c.lineTo(L.W - (tall ? 8 : 176), d); c.lineWidth = 6; c.strokeStyle = gold(c, d - 3, d + 3); c.stroke()
      for (const [bx, by, bw, bh] of [L.bet, L.win, L.visit]) {
        rounded(c, bx, by, bw, bh, 12); c.fillStyle = '#050104'; c.fill(); c.lineWidth = 3; c.strokeStyle = gold(c, by, by + bh); c.stroke()
      }
      const [px, py, pw, ph] = L.side, top = TABLES[m.table].odds[0][0]
      if (tall) text(c, `TOP PRIZE ${top} COINS   ·   ${LINES.length} LINES${m.bothWays ? ', BOTH WAYS' : ''}`, px + pw / 2, py + ph / 2, 25, '#ffe2a6', { most: pw })
      else {
        rounded(c, px, py, pw, ph, 16); c.fillStyle = 'rgba(12,3,9,0.82)'; c.fill(); c.lineWidth = 3; c.strokeStyle = gold(c, py, py + ph); c.stroke()
        text(c, 'TOP PRIZE', px + pw / 2, py + 34, 20, '#ffe2a6'); text(c, String(top), px + pw / 2, py + 84, 62, '#ffffff'); text(c, 'COINS', px + pw / 2, py + 126, 20, '#ffe2a6')
        symbol(c, m, m.wild, px + pw / 2, py + 192, 84); text(c, 'WILD', px + pw / 2, py + 244, 20, look.neon)
        text(c, `${LINES.length} LINES`, px + pw / 2, py + 276, 18, '#ffe2a6'); if (m.bothWays) text(c, 'BOTH WAYS', px + pw / 2, py + 298, 15, '#ffe2a6')
      }
    }
    /** What lies over the reels: they are round, and behind glass. */
    const paintGlass = (c, L) => {
      const [x, y, w, h] = L.reels, cw = w / 5
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, 'rgba(30,4,20,0.72)'], [0.13, 'rgba(30,4,20,0.2)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [0.87, 'rgba(30,4,20,0.2)'], [1, 'rgba(30,4,20,0.72)']); c.fillRect(x, y, w, h)
      for (let k = 0; k <= 5; k++) {
        const lx = x + k * cw
        c.fillStyle = fade(c, lx - 9, 0, lx + 9, 0, [0, 'rgba(20,2,12,0)'], [0.4, 'rgba(20,2,12,0.75)'], [0.5, '#e9b949'], [0.6, 'rgba(20,2,12,0.75)'], [1, 'rgba(20,2,12,0)']); c.fillRect(Math.max(x, lx - 9), y, 18, h)
      }
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.beginPath(); c.moveTo(x + w * 0.05, y); c.lineTo(x + w * 0.3, y); c.lineTo(x + w * 0.08, y + h); c.lineTo(x - w * 0.17, y + h); c.closePath()
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, 'rgba(255,255,255,0.2)'], [1, 'rgba(255,255,255,0.02)']); c.fill(); c.restore()
    }
    const layer = (L, k, paint) => {
      const canvas = canvasOf(Math.round(L.W * k), Math.round(L.H * k)), c = canvas?.getContext('2d')
      if (!c) return null
      c.scale(k, k); paint(c)
      return canvas
    }
    const middle = (L, k, r) => { const [x, y, w, h] = L.reels; return [x + (k + 0.5) * w / 5, y + (r + 0.5) * h / 3] }
    const drawWild = (c, L, m, k, grown) => {
      const [x, y, w, h] = L.reels, cw = w / 5, from = Math.max(0, s.view[k].indexOf(m.wild)), [mx, my] = middle(L, k, from)
      const h0 = h / 3, now = h0 + (h - h0) * grown, cy = my + (y + h / 2 - my) * grown
      c.fillStyle = fade(c, 0, cy - now / 2, 0, cy + now / 2, [0, m.look.neon], [0.5, '#fff0f7'], [1, m.look.second]); c.fillRect(x + k * cw, cy - now / 2, cw, now)
      symbol(c, m, m.wild, mx, cy - now * 0.04, Math.min(cw * 1.02, h0 * 1.02) * (1 + grown * 0.22 + Math.sin(s.clock * 5) * 0.02 * grown))
      c.save(); c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.font = `${30 + grown * 6}px ${ui}, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
      c.strokeText('WILD', mx, cy + now * 0.5 - 24); c.restore()
      text(c, 'WILD', mx, cy + now * 0.5 - 24, 30 + grown * 6, '#fff3c4')
    }
    const drawReels = (c, L, m) => {
      const [x, y, w, h] = L.reels, cw = w / 5, ch = h / 3, size = Math.min(cw, ch) * 0.86
      const step = s.steps[s.i], playing = s.mode === 'play', grow = playing && s.stage === 'grow' ? Math.min(1, (s.clock - s.since) / 0.4) : 0
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.fillStyle = fade(c, 0, y, 0, y + h, [0, m.look.reel[1]], [0.5, m.look.reel[0]], [1, m.look.reel[1]]); c.fillRect(x, y, w, h)
      s.cols.forEach((col, k) => {
        const mx = x + (k + 0.5) * cw
        if (col.mode === 'still') {
          const whole = s.view[k].every(q => q === m.wild), fresh = playing && s.stage === 'grow' && step.fresh.includes(k)
          if (whole || fresh) return drawWild(c, L, m, k, whole ? 1 : 1 - (1 - grow) ** 3)
          s.view[k].forEach((letter, r) => symbol(c, m, letter, mx, y + (r + 0.5) * ch, size))
          return
        }
        const reel = m.reels[k], first = Math.floor(col.pos), part = col.pos - first, soft = col.mode === 'run' && s.clock - col.from > 0.12
        for (let r = 0; r <= 3; r++) symbol(c, m, reel[(first + r) % reel.length], mx, y + (r + 0.5 - part) * ch, size, soft)
      })
      c.restore()
    }
    /** The lines that paid, with everything else dimmed: all together first, then one after the other. */
    const drawWins = (c, L) => {
      const live = s.mode === 'play' && s.stage === 'wins', rest = s.mode === 'idle' && s.result?.coins
      const steps = s.steps.filter(q => q.wins.length), step = live ? s.steps[s.i] : steps.at(-1)
      if (!(live || rest) || !step?.wins.length) return
      const [x, y, w, h] = L.reels, cw = w / 5, ch = h / 3, since = rest ? s.clock - s.result.at : 0
      // At rest the last grid is on the reels, so only a win on that grid can be shown there.
      if (rest && step !== s.steps.at(-1)) return
      const shown = since < 1.4 ? step.wins : [step.wins[Math.floor((since - 1.4) / 1.1) % step.wins.length]]
      const lit = new Set(shown.flatMap(q => q.cells.map(([k, r]) => k * 3 + r)))
      c.fillStyle = 'rgba(30,4,20,0.5)'
      for (let k = 0; k < 5; k++) for (let r = 0; r < 3; r++) if (!lit.has(k * 3 + r)) c.fillRect(x + k * cw, y + r * ch, cw, ch)
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = c.lineJoin = 'round'
      const beat = 0.6 + 0.4 * Math.sin(s.clock * 9)
      for (const q of shown) {
        const ink = LINE_INK[q.line]
        c.beginPath(); LINES[q.line].forEach((r, k) => { const [px, py] = middle(L, k, r); if (k) c.lineTo(px, py); else { c.moveTo(x, py); c.lineTo(px, py) } if (k === 4) c.lineTo(x + w, py) })
        c.globalAlpha = 0.35; c.strokeStyle = ink; c.lineWidth = 16; c.stroke()
        c.globalAlpha = 1; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.stroke()
        for (const [k, r] of q.cells) { rounded(c, x + k * cw + 8, y + r * ch + 6, cw - 16, ch - 12, 12); c.globalAlpha = beat; c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); c.globalAlpha = 1 }
      }
      c.restore()
      if (shown.length === 1) {
        const q = shown[0], [px, py] = middle(L, q.cells.at(-1)[0], q.cells.at(-1)[1])
        rounded(c, px - 34, py + ch * 0.2, 68, 36, 18); c.fillStyle = INK; c.fill(); text(c, `+${q.pay}`, px, py + ch * 0.2 + 19, 26, '#ffe08a')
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
      s.pull = s.grab ? Math.min(1, Math.max(0, (pointer[1] - s.grab[1]) / 190)) : since < 0.16 ? since / 0.16 : since < 0.62 ? 1 - ((since - 0.16) / 0.46) ** 0.7 : 0
      const a = s.pull * 2.2, bx = x + 22 + Math.sin(a) * 16, by = y - Math.cos(a) * long, r = 27 * (1 + Math.sin(Math.min(a, 1.9)) * 0.42)
      rounded(c, x - 34, y - 46, 62, 92, 16); c.fillStyle = gold(c, y - 46, y + 46); c.fill()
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
      const t = TABLES[m.table], net = s.won - s.spent, busy = s.mode !== 'idle'
      const box = ([x, y, w, h], head, value, colour) => { text(c, head, x + w / 2, y + 22, 17, '#c99bb4'); text(c, value, x + w / 2, y + h * 0.65, 40, colour, { most: w - 20 }) }
      const count = s.result?.big ? Math.round(s.meter * Math.min(1, (s.clock - s.result.at) / 0.9)) : s.meter
      box(L.bet, 'BET', String(t.bet), '#ffd76a'); box(L.win, s.demo ? 'DEMO WIN' : 'WIN', String(count), count ? '#7dffb0' : '#5d7a68')
      box(L.visit, 'THIS VISIT', net > 0 ? `+${net}` : net < 0 ? `\u2212${-net}` : '0', net > 0 ? '#7dffb0' : net < 0 ? '#ff9aa8' : '#d8c6d0')
      const key = (b, label, fn, on) => {
        const [x, y, w, h] = b
        rounded(c, x, y + 5, w, h, 14); c.fillStyle = '#050104'; c.fill()
        rounded(c, x, y, w, h, 14); c.fillStyle = on ? fade(c, 0, y, 0, y + h, [0, '#5ff0df'], [1, '#0f8f84']) : fade(c, 0, y, 0, y + h, [0, over(b) ? '#8a3f6c' : '#6d2a52'], [1, '#33102a']); c.fill()
        c.lineWidth = 3; c.strokeStyle = gold(c, y, y + h); c.stroke()
        text(c, label, x + w / 2, y + h / 2, 23, on ? INK : CREAM); taps.push({ box: b, fn })
      }
      key(L.info, 'INFO', () => { if (!busy) s.info = true }); key(L.quick, 'QUICK', () => { s.quick = !s.quick }, s.quick)
      // The big button: lit while it waits for you, down while it is pressed.
      const [x, y, rx, ry] = L.spin, down = s.clock - s.pressed < 0.14 || busy ? 7 : 0, glow = busy ? 0 : 0.5 + 0.5 * Math.sin(s.clock * 4)
      const oval = (ox, oy, a, b) => { c.beginPath(); c.ellipse(ox, oy, a, b, 0, 0, TURN) }
      oval(x, y + 12, rx + 10, ry + 8); c.fillStyle = gold(c, y - ry, y + ry + 20); c.fill()
      oval(x, y + 11, rx, ry); c.fillStyle = '#4a0719'; c.fill()
      if (glow) { oval(x, y, rx + 16, ry + 14); c.fillStyle = `rgba(255,120,150,${0.16 * glow})`; c.fill() }
      const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.5 + down, 6, x, y + down, rx)
      g.addColorStop(0, busy ? '#b04a62' : '#ff9db2'); g.addColorStop(0.5, busy ? '#7c1a33' : '#f0204e'); g.addColorStop(1, busy ? '#4a0c1d' : '#a00b30')
      oval(x, y + down, rx, ry); c.fillStyle = g; c.fill()
      oval(x, y + down - ry * 0.45, rx * 0.66, ry * 0.3); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fill()
      text(c, s.mode === 'play' ? 'FASTER' : busy ? '...' : 'SPIN', x, y + down + 2, ry * (s.mode === 'play' ? 0.5 : 0.72), '#ffffff')
      taps.push({ box: [x - rx, y - ry, rx * 2, ry * 2 + 14], fn: spin })
      const [lx, ly] = L.line
      text(c, s.line, lx, ly, L.lever ? 21 : 30, s.result?.big ? '#ffe08a' : CREAM, { most: L.reels[2] })
    }
    /** A win that is more than the bet: coins fall, and it is counted up. */
    const drawParty = (c, L) => {
      const since = s.result?.big ? s.clock - s.result.at : 9
      if (since > 2.6) return
      const [x, y, w, h] = L.reels, many = Math.min(60, 14 + s.result.coins)
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      for (let i = 0; i < many; i++) {
        const fall = since * (0.5 + (i % 7) * 0.09) - (i * 0.137 % 0.8)
        if (fall < 0 || fall > 1.1) continue
        const cx = x + (i * 0.6180339 % 1) * w, cy = y - 20 + fall * (h + 40), r = 9 + i % 6, flat = Math.abs(Math.cos(since * 7 + i))
        c.fillStyle = '#8a5a10'; c.beginPath(); c.ellipse(cx, cy + 2, r, Math.max(2, r * flat), 0, 0, TURN); c.fill()
        c.fillStyle = i % 2 ? '#ffd24a' : '#fff0a8'; c.beginPath(); c.ellipse(cx, cy, r, Math.max(1.5, r * flat), 0, 0, TURN); c.fill()
      }
      c.restore()
      const pop = Math.min(1, since / 0.22), size = (1 + 0.25 * Math.sin(pop * Math.PI)) * pop, cx = x + w / 2, cy = y + h / 2
      c.save(); c.globalAlpha = since > 2.2 ? (2.6 - since) / 0.4 : 1; c.translate(cx, cy); c.scale(size, size)
      rounded(c, -210, -82, 420, 164, 34); c.fillStyle = 'rgba(16,3,11,0.9)'; c.fill(); c.lineWidth = 6; c.strokeStyle = gold(c, -82, 82); c.stroke()
      text(c, s.result.name.toUpperCase(), 0, -42, 36, '#ff9ecb'); text(c, `${Math.round(s.result.coins * Math.min(1, since / 0.9))}`, 0, 24, 88, gold(c, -20, 66))
      c.restore()
    }
    /** What every symbol pays, the lines, and the true odds. */
    const drawInfo = (c, L, m) => {
      const tall = !L.lever, t = TABLES[m.table], back = t.odds.reduce((a, [n, p]) => a + n * p / 100, 0) / t.bet * 100
      c.fillStyle = 'rgba(8,1,6,0.94)'; c.fillRect(0, 0, L.W, L.H)
      text(c, m.name, L.W / 2, 46, 44, m.look.neon, { font: signs[m.look.sign] ?? ui })
      const list = m.symbols.filter(q => q.length > 2), x0 = tall ? 40 : 50, y0 = tall ? 130 : 128, step = tall ? 74 : 60
      text(c, 'COINS FOR 3, 4 AND 5', x0, y0 - 38, 20, '#ffe2a6', { align: 'left' })
      list.forEach(([letter, name, ...pays], i) => {
        const y = y0 + 12 + i * step
        symbol(c, m, letter, x0 + 30, y, 60); text(c, name, x0 + 76, y, 23, CREAM, { align: 'left' })
        pays.forEach((n, k) => text(c, String(n), x0 + 260 + k * 56, y, 26, '#ffd76a'))
      })
      // The lines, each on a little grid.
      const gx = tall ? 40 : 480, gy = tall ? 700 : 128
      text(c, `${LINES.length} LINES`, gx, gy - 38, 20, '#ffe2a6', { align: 'left' })
      LINES.forEach((rows, i) => {
        const across = tall ? 5 : 3, bx = gx + (i % across) * (tall ? 128 : 112), by = gy - 12 + Math.floor(i / across) * 66
        c.fillStyle = '#2c1024'; for (let k = 0; k < 5; k++) for (let r = 0; r < 3; r++) c.fillRect(bx + k * 18, by + r * 17, 16, 15)
        c.fillStyle = LINE_INK[i]; rows.forEach((r, k) => c.fillRect(bx + k * 18, by + r * 17, 16, 15))
      })
      const ox = tall ? 440 : 880, oy = tall ? 130 : 128, right = tall ? 680 : 1230
      text(c, `CHANCES, ${t.bet} COINS A SPIN`, ox, oy - 38, 20, '#ffe2a6', { align: 'left', most: right - ox })
      t.odds.forEach(([n, p, name], i) => {
        const y = oy + i * (tall ? 46 : 40)
        text(c, n ? `${name}, ${n}` : name, ox, y, 21, CREAM, { align: 'left' }); text(c, `${p}%`, right, y, 21, '#ffd76a', { align: 'right' })
      })
      const notes = [...m.rules, `Over a very long time this machine pays back ${back.toFixed(0)}% of what is bet. The house keeps the rest.`, 'The game rolls each prize first. The reels then show a spin that pays exactly that.']
      const ry = tall ? 890 : 566
      notes.forEach((line, i) => text(c, line, tall ? 40 : 50, ry + i * (tall ? 42 : 31), 20, '#e8cfdc', { align: 'left', most: L.W - (tall ? 80 : 340) }))
      const b = tall ? [230, 1130, 260, 84] : [1020, 610, 210, 74]
      rounded(c, ...b, 18); c.fillStyle = over(b) ? '#ff4f7a' : '#c8143f'; c.fill(); c.lineWidth = 4; c.strokeStyle = gold(c, b[1], b[1] + b[3]); c.stroke()
      text(c, 'BACK', b[0] + b[2] / 2, b[1] + b[3] / 2, 32, '#ffffff'); taps = [{ box: [0, 0, L.W, L.H], fn: () => { s.info = false } }]
    }
    const draw = (c, W, H) => {
      const m = s.m; if (!m) return
      const L = H > W ? TALL : WIDE, k = Math.min(W / L.W, H / L.H)
      tick(); taps = []
      if (!layers || layers.m !== m || layers.L !== L || layers.k !== k) layers = { m, L, k, back: layer(L, k, q => paintCabinet(q, L, m)), glass: layer(L, k, q => paintGlass(q, L)) }
      c.save(); c.fillStyle = m.look.room[1]; c.fillRect(0, 0, W, H)
      c.translate((W - L.W * k) / 2, (H - L.H * k) / 2); c.scale(k, k); s.fit = { L, k, W, H }
      if (layers.back) c.drawImage(layers.back, 0, 0, L.W, L.H); else paintCabinet(c, L, m)
      if (s.info) { drawInfo(c, L, m); c.restore(); return }
      drawReels(c, L, m); drawWins(c, L)
      if (layers.glass) c.drawImage(layers.glass, 0, 0, L.W, L.H); else paintGlass(c, L)
      drawBulbs(c, L); if (L.lever) drawLever(c, L)
      drawDeck(c, L, m); drawParty(c, L)
      c.restore()
    }
    const press = e => {
      if (!s.m || !s.fit) return
      const { L, k, W, H } = s.fit
      if (e.at) pointer = [(e.at[0] - (W - L.W * k) / 2) / k, (e.at[1] - (H - L.H * k) / 2) / k]
      if (e.down && (e.key === 'use' || e.key === 'jump')) { if (s.info) s.info = false; else spin(); return }
      if (e.key !== 'fire') return
      // The arm is pulled down, or only tapped.
      if (!e.down) { const pull = s.pull, held = s.grab; s.grab = null; if (held && (pull > 0.45 || pull < 0.05)) spin(); return }
      const hit = e.at && [...taps].reverse().find(q => over(q.box))
      if (hit?.lever && s.mode === 'idle') s.grab = pointer; else hit?.fn()
    }
    /** They stood up. A spin that was still turning is already paid: say what it was. */
    const leave = () => {
      if ((s.mode === 'play' || s.mode === 'find') && !s.demo) plot.say(s.coins ? `Your last spin paid ${s.coins} coins.` : 'Your last spin did not win.', 4)
      s.mode = 'idle'; s.m = null; s.grab = null
    }
    return { sit, draw, press, leave, MACHINES, TABLES, play, paid, state: s }
  }
  // ---------------------------------------------------------------- End of the slot machines
