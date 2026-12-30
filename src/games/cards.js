  // 21 against the house: it stands on 17, and two cards that make 21 pay 3 to 2.
  const CARD_AT = [3.5, LEVEL.tables + 1, -7.2], RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUIT = ['\u2660\uFE0E', '\u2665\uFE0E', '\u2666\uFE0E', '\u2663\uFE0E']
  const cards = { mode: 'bet', bet: 0, before: 25, you: [], house: [], deck: [], next: 0, line: '', result: '', wins: 0 }
  const sum = hand => {
    let n = hand.reduce((a, k) => a + Math.min(10, k.r), 0)
    const soft = hand.some(k => k.r === 1) && n <= 11
    if (soft) n += 10
    return { n, soft }
  }
  const natural = hand => hand.length === 2 && sum(hand).n === 21
  const takeCard = (to, wait = 0) => {
    if (cards.deck.length < 1) {
      cards.deck = Array.from({ length: 52 }, (_, i) => ({ r: i % 13 + 1, s: Math.floor(i / 13) }))
      for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards.deck[i], cards.deck[j]] = [cards.deck[j], cards.deck[i]] }
    }
    to.push({ ...cards.deck.pop(), t: plot.time + wait })
    if (wait) plot.after(wait, () => sound('step', CARD_AT, 0.35)); else sound('step', CARD_AT, 0.35)
  }
  const cardBet = v => {
    if (cards.mode === 'shown') Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' })
    if (cards.mode !== 'bet') return
    if (!cards.bet) topUp()
    const n = Math.min(v, purse.chips)
    purse.chips -= n
    cards.bet += n
    sound('chips', CARD_AT, 0.4)
  }
  const dealCards = () => {
    if (cards.mode === 'shown') { cardBet(cards.before) }
    if (cards.mode !== 'bet') return
    if (!cards.bet) cardBet(purse.pick)
    cards.before = cards.bet
    Object.assign(cards, { mode: 'deal', deck: [], you: [], house: [], line: '', next: plot.time + 1.25 })
    takeCard(cards.you); takeCard(cards.house, 0.28); takeCard(cards.you, 0.56); takeCard(cards.house, 0.84)
  }
  const hitCards = () => {
    if (cards.mode !== 'you') return
    takeCard(cards.you)
    if (sum(cards.you).n >= 21) Object.assign(cards, { mode: 'house', next: plot.time + 0.7 })
  }
  const standCards = () => { if (cards.mode === 'you') Object.assign(cards, { mode: 'house', next: plot.time + 0.5 }) }
  const canDouble = () => cards.mode === 'you' && cards.you.length === 2 && purse.chips >= cards.bet
  const doubleCards = () => {
    if (!canDouble()) return
    purse.chips -= cards.bet
    cards.bet *= 2
    takeCard(cards.you)
    Object.assign(cards, { mode: 'house', next: plot.time + 0.8 })
  }
  const endHand = (quiet = false) => {
    if (quiet) while (sum(cards.you).n <= 21 && !natural(cards.you) && sum(cards.house).n < 17) cards.house.push({ ...cards.deck.pop(), t: 0 })
    const you = sum(cards.you).n, house = sum(cards.house).n, a = natural(cards.you), b = natural(cards.house)
    const won = you <= 21 && !b && (a || house > 21 || you > house), even = !won && you <= 21 && (a === b) && you === house
    const back = won ? cards.bet + (a ? Math.floor(cards.bet * 1.5) : cards.bet) : even ? cards.bet : 0
    purse.chips += back
    cards.wins = won ? cards.wins + 1 : even ? cards.wins : 0
    cards.result = won ? 'win' : even ? 'even' : 'lose'
    cards.line = you > 21 ? `${you}. Over 21, the house takes it.` : won ? (a ? `BLACKJACK! You win ${back - cards.bet}.` : house > 21 ? `House goes over. You win ${back - cards.bet}.` : `${you} beats ${house}. You win ${back - cards.bet}.`) : even ? 'Level. Your chips come back.' : b ? 'House has blackjack.' : `House has ${house}. Not this time.`
    cards.mode = 'shown'
    if (!quiet) sound(won ? 'level-up' : 'tick', CARD_AT, 0.45)
  }
  const stepCards = () => {
    if (plot.time < cards.next) return
    if (cards.mode === 'deal') {
      if (natural(cards.you) || natural(cards.house)) Object.assign(cards, { mode: 'house', next: plot.time + 0.5 })
      else cards.mode = 'you'
    } else if (cards.mode === 'house') {
      if (sum(cards.you).n > 21 || natural(cards.you) || sum(cards.house).n >= 17) return endHand()
      takeCard(cards.house)
      cards.next = plot.time + 0.75
    }
  }
  const drawCard = (c, k, x, y, w, h, hidden, from) => {
    const u = ease((plot.time - k.t) / 0.28)
    if (plot.time < k.t) return
    const px = from[0] + (x - from[0]) * u, py = from[1] + (y - from[1]) * u, b = { x: px, y: py, w, h }
    round(c, { x: px + 3, y: py + 5, w, h }, w * 0.09); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill()
    round(c, b, w * 0.09); c.fillStyle = hidden ? '#7a1424' : '#fbf8f0'; c.fill()
    if (hidden) {
      round(c, { x: px + w * 0.08, y: py + w * 0.08, w: w * 0.84, h: h - w * 0.16 }, w * 0.06); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke()
      return write(c, 'HOP', px + w / 2, py + h / 2, w * 0.3, GOLD)
    }
    const col = k.s === 1 || k.s === 2 ? '#c8202f' : '#15151c'
    write(c, RANK[k.r], px + w * 0.2, py + w * 0.2, w * 0.28, col)
    write(c, SUIT[k.s], px + w * 0.2, py + w * 0.45, w * 0.24, col)
    write(c, SUIT[k.s], px + w * 0.58, py + h * 0.64, w * 0.58, col)
  }
  const drawCards = (c, W, H) => {
    stepCards()
    const tall = H > W, k = tall ? W / 720 : Math.min(W / 1280, H / 720), cw = (tall ? 132 : 112) * k, ch = cw * 1.42, mid = W / 2
    tableTop(c, W, H, '21', tall)
    const hy = tall ? H * 0.13 : H * 0.125, yy = tall ? H * 0.46 : H * 0.5, open = cards.mode === 'house' || cards.mode === 'shown', from = [W - cw - 40, 80]
    const row = (hand, y, hide) => {
      const gap = Math.min(cw * 1.08, (W - 80 - cw) / Math.max(1, hand.length - 1)), x0 = mid - (cw + gap * (hand.length - 1)) / 2
      hand.forEach((q, i) => drawCard(c, q, x0 + i * gap, y, cw, ch, hide && i === 1, from))
    }
    const landed = hand => hand.filter(q => plot.time >= q.t + 0.2)
    const count = hand => { const v = landed(hand); if (!v.length) return ''; const s = sum(v); return `${s.soft && s.n < 21 ? 'soft ' : ''}${s.n}` }
    if (!cards.you.length) {
      write(c, 'Closest to 21 beats the house.', mid, hy + ch * 0.42, 34 * k, GOLD)
      write(c, 'Blackjack pays 3 to 2. The house stands on 17.', mid, hy + ch * 0.78, 21 * k, '#bfe6d0')
    } else {
      row(cards.house, hy, !open)
      row(cards.you, yy, false)
      write(c, `HOUSE  ${open ? count(cards.house) : count(cards.house.slice(0, 1))}`, mid, hy + ch + 24 * k, 23 * k, '#bfe6d0')
      write(c, `YOU  ${count(cards.you)}`, mid, yy + ch + 24 * k, 26 * k, WHITE)
    }
    const ly = tall ? H * 0.395 : H * 0.447
    if (cards.mode === 'shown') write(c, cards.line + (cards.wins > 1 && cards.result === 'win' ? `  ${cards.wins} in a row.` : ''), mid, ly, 31 * k, cards.result === 'win' ? GOLD : cards.result === 'even' ? WHITE : '#ff9a94', 'center', W - 60)
    else if (cards.mode === 'you') write(c, 'Your move', mid, ly, 24 * k, WHITE)
    if (cards.bet) {
      const bx = tall ? W * 0.12 : W * 0.13, by = yy + ch * 0.45
      drawChip(c, bx, by, 38 * k, cards.bet)
      write(c, 'YOUR BET', bx, by + 60 * k, 17 * k, '#bfe6d0')
    }
    const bh = 64 * k, by = H - bh - 26, keys = n => { const gap = 14, w = Math.min(230 * k, (W - 60 - gap * (n - 1)) / n), x = mid - (w * n + gap * (n - 1)) / 2; return i => ({ x: x + i * (w + gap), y: by, w, h: bh }) }
    if (cards.mode === 'bet' || cards.mode === 'shown') {
      const r = (tall ? 40 : 32) * k, cy = by - r - 22 * k
      if (cards.mode === 'bet') chipRow(c, mid - r * 4.2, cy, r, r * 2.8)
      const at = keys(2)
      if (cards.mode === 'bet') {
        plate(c, at(0), 'TAKE BACK', '#1a2a24', () => { purse.chips += cards.bet; cards.bet = 0 }, { on: cards.bet > 0, size: 0.32 })
        plate(c, at(1), 'DEAL', '#a3172a', dealCards, { main: true })
      } else {
        plate(c, at(0), 'CHANGE BET', '#1a2a24', () => Object.assign(cards, { mode: 'bet', bet: 0, you: [], house: [], line: '' }), { size: 0.32 })
        plate(c, at(1), 'DEAL AGAIN', '#a3172a', dealCards, { main: true, size: 0.34 })
      }
    } else {
      const at = keys(3), on = cards.mode === 'you'
      plate(c, at(0), 'HIT', '#128a4a', hitCards, { on, main: true })
      plate(c, at(1), 'STAND', '#a3172a', standCards, { on })
      plate(c, at(2), 'DOUBLE', '#6b35b8', doubleCards, { on: canDouble() })
    }
  }
