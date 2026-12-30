  // The Wet Bandit on the club screen. Three rows, payline on the middle. plot.pay caps a prize at 100.
  const SLOT_SPIN = 1.05, SLOT_STEP = 0.16, SLOT_COOL = 0.12, SLOT_HOLD = 1.45
  const SLOT_SEAT = [-1.4, LEVEL.club + 0.12, -5.9]
  const SLOT_SYMS = [
    { file: 'files/reel-cherry.glb', three: 15, name: 'CHERRIES' },
    { file: 'files/reel-lemon.glb', three: 10, name: 'LEMONS' },
    { file: 'files/reel-gem.glb', three: 50, name: 'GEMS' },
    { file: 'files/reel-bell.glb', three: 25, name: 'BELLS' },
    { file: 'files/reel-seven.glb', three: 100, name: '7S' },
  ]
  const slot = { i: -1, from: -9, until: 0, idx: [4, 2, 3], stopped: [true, true, true], pay: 0, won: 0, line: '', hold: false, tease: false, bang: -9, triple: false, told: false, note: null, prize: '' }
  const slotReelX = k => -1.4 + (k - 1) * 1.16
  const SLOT_Y = LEVEL.club + 2.1, SLOT_Z = -11.08, SLOT_FIT = 0.7, SLOT_SLIDE = 0.68
  const slotTiles = [0, 1, 2].map(k => SLOT_SYMS.map(s => model(s.file, [slotReelX(k), SLOT_Y, SLOT_Z], { fit: SLOT_FIT, glow: 2 })))
  const slotShown = label([-1.4, LEVEL.club + 1.18, -10.92], { size: 0.13, color: '#ff3040', glow: 3.2 })
  let slotSheet = null, slotPayArt = null
  if (typeof plot.picture === 'function') {
    plot.picture('files/wet-bandit.png', img => { slotSheet = img })
    plot.picture('files/slot-pay.png', img => { slotPayArt = img })
  }
  const SLOT_SHEET = { sign: [0, 0, 512, 128], seven: [0, 128, 128, 128], gem: [128, 128, 128, 128], bell: [256, 128, 128, 128], cherry: [384, 128, 128, 128], lemon: [0, 256, 128, 128] }
  const SLOT_PAY3 = [15, 10, 50, 25, 100]
  const sofaPad = pad(-1.4, LEVEL.club, -6.6, 3.8, 1.6, 2.6)
  const sitSlots = () => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    tellPlay('SLOTS')
    GAME = 'slots'
    slotBrand = 'bandit'
    hud.open()
    holdMe(true)
    setView({ at: spot([-1.4, LEVEL.club + 1.62, -5.35]), look: spot([-1.4, LEVEL.club + 1.38, -11.05]), fov: 40, lock: true })
    slotShown('')
    bindSlot()
    slot.bang = -9
    slot.triple = false
    slot.told = false
    slot.note = null
    slot.line = '1 COIN A GO  ·  SPIN or E  ·  TOP PRIZE 100'
  }
  const slotSpinT = () => slotUi.turbo ? 0.45 : SLOT_SPIN
  const slotStepT = () => slotUi.turbo ? 0.08 : SLOT_STEP
  const slotHoldT = () => slotUi.turbo ? 0.35 : SLOT_HOLD
  const slotWait = hold => slotSpinT() + slotStepT() * 2 + SLOT_COOL + (hold ? slotHoldT() : 0)
  const SLOT_ROLL = [['jackpot', 0.1], ['three-gems', 0.15], ['three-bells', 0.2], ['three-cherries', 0.4], ['three-lemons', 0.5], ['pair', 11], ['nothing', 87.65]]
  const SLOT_COINS = { jackpot: 100, 'three-gems': 50, 'three-bells': 25, 'three-cherries': 15, 'three-lemons': 10, pair: 5, nothing: 0 }
  const SLOT_FORCE = ['nothing', 'pair', 'three-cherries']
  let slotForceI = 0
  const rollSlot = () => {
    if (slotForceI < SLOT_FORCE.length) return SLOT_FORCE[slotForceI++]
    let u = Math.random() * 100
    for (const [id, p] of SLOT_ROLL) { u -= p; if (u <= 0) return id }
    return 'nothing'
  }
  const showSlot = (prize, coins) => {
    if (prize === 'jackpot') return { idx: [4, 4, 4], pay: coins, line: 'THREE 7S' }
    if (prize === 'three-gems') return { idx: [2, 2, 2], pay: coins, line: 'THREE GEMS' }
    if (prize === 'three-bells') return { idx: [3, 3, 3], pay: coins, line: 'THREE BELLS' }
    if (prize === 'three-cherries') return { idx: [0, 0, 0], pay: coins, line: 'THREE CHERRIES' }
    if (prize === 'three-lemons') return { idx: [1, 1, 1], pay: coins, line: 'THREE LEMONS' }
    if (prize === 'pair') {
      const a = Math.floor(Math.random() * 5), b = (a + 1 + Math.floor(Math.random() * 4)) % 5
      const k = Math.random() < 0.65 ? 2 : Math.floor(Math.random() * 2)
      const idx = [a, a, a]; idx[k] = b
      return { idx, pay: coins, line: 'ANY PAIR' }
    }
    let idx
    do { idx = [0, 1, 2].map(() => Math.floor(Math.random() * 5)) } while (idx[0] === idx[1] || idx[1] === idx[2] || idx[0] === idx[2])
    return { idx, pay: 0, line: 'NOTHING' }
  }
  const landSlot = () => {
    if (slot.told || slot.i < 0) return
    slot.told = true
    slot.bang = plot.time
    const at = [-1.4, LEVEL.club + 1.1, -9.4]
    const pair = !slot.triple && (slot.idx[0] === slot.idx[1] || slot.idx[1] === slot.idx[2] || slot.idx[0] === slot.idx[2] || slot.prize === 'pair' || slot.pay)
    if (slot.triple) {
      const n = slot.won || SLOT_PAY3[slot.idx[0]] || 0
      burst(at)
      sound('gong', at, 0.8)
      if (n >= 50) { salute(); plot.send({ k: 'salute' }) }
      if (slot.idx[0] === 4) sound('level-up', at, 0.9)
      const kind = slot.idx[0] === 4 ? 'jackpot' : 'win'
      slot.line = n ? `${kind === 'jackpot' ? 'JACKPOT' : 'YOU WIN'}  +${n}` : 'YOU WIN'
      slot.note = { kind, text: slot.line, t: plot.time }
    } else if (pair) {
      const n = slot.won || 5
      burst(at)
      sound('coins', at, 0.65)
      slot.line = n ? `YOU WIN  +${n}` : 'YOU WIN'
      slot.note = { kind: 'pair', text: slot.line, t: plot.time }
    } else {
      sound('tick', at, 0.55)
      slot.line = 'YOU LOSE'
      slot.note = { kind: 'lose', text: 'YOU LOSE', t: plot.time }
    }
    slotShown(slot.line)
    bindSlot()
  }
  const doSpin = (prize, coins) => {
    if (slot.i >= 0 && plot.time - slot.from < slotWait(slot.hold)) return
    const row = showSlot(prize, coins)
    const hold = row.idx[0] === row.idx[1]
    const triple = row.idx[0] === row.idx[1] && row.idx[1] === row.idx[2]
    const wait = slotWait(hold)
    Object.assign(slot, { i: 0, from: plot.time, until: plot.time + wait, idx: row.idx, stopped: [false, false, false], pay: row.pay, won: coins || 0, line: 'SPINNING', hold, tease: false, bang: -9, triple, told: false, note: null, prize })
    slotShown('')
    sound('lever', [-1.4, LEVEL.club + 1.5, -10.4], 0.55)
    sound('reel', [-1.4, LEVEL.club + 1.2, -11], 0.4)
    bindSlot()
  }
  const spinSlot = () => {
    if (slot.i >= 0 && plot.time - slot.from < slotWait(slot.hold)) return
    if (GAME !== 'slots') return
    if (DEV) {
      const prize = rollSlot()
      return doSpin(prize, SLOT_COINS[prize] || 0)
    }
    if (typeof plot.draw !== 'function') {
      slot.line = 'RELOAD THE PAGE TO SPIN'
      slot.note = { kind: 'lose', text: slot.line, t: plot.time }
      return plot.say(slot.line, 4)
    }
    slot.line = 'THE HOUSE IS ROLLING'
    plot.draw('slots', r => {
      if (r.ok) {
        if (hud && !hud.on) hud.open()
        return doSpin(r.prize, r.coins)
      }
      const why = r.why === 'short' ? 'NEED 1 COIN'
        : r.why === 'no' ? 'NO BET'
        : r.why === 'till' ? 'TILL NEEDS 100'
        : r.why === 'enough' ? 'HOUR CAP. LATER.'
        : r.why === 'yours' ? 'OWN TILL — PREVIEW SHOULD ROLL'
        : 'NO SPIN'
      slot.line = why
      slot.note = { kind: 'lose', text: why, t: plot.time }
      plot.say(why, 4)
    }, { show: 0 })
  }
  const bindSlot = () => {
    sofaPad.use(GAME === 'slots' ? 'spin' : 'play The Wet Bandit', GAME === 'slots' ? spinSlot : sitSlots, { reach: GAME === 'slots' ? 2.8 : 2.1 })
  }
  bindSlot()
  slotShown('')

  // Reception: 10 sit-down cabinets. Choose bet, then E pays $PARTY, then HUD. Engine odds sit in front of the HUD, not on top of it.
  const SLOT_BETS = [10, 20, 50, 100, 200, 300, 400, 500]
  const SLOT_SKUS = {
    miami: ['miami-10', 'miami-20', 'miami-50', 'miami-100', 'miami-200', 'miami-300', 'miami-400', 'miami-500'],
    nile: ['nile-10', 'nile-20', 'nile-50', 'nile-100', 'nile-200', 'nile-300', 'nile-400', 'nile-500'],
  }
  const prizeToSpin = prize => {
    const id = String(prize || '')
    if (id === 'valet-jet' || id === 'white-suit' || id.endsWith('-p100')) return 'jackpot'
    if (id === 'shades' || id === 'gold-cheer' || id.endsWith('-p50')) return 'three-gems'
    if (id.endsWith('-p10')) return 'three-cherries'
    return 'nothing'
  }
  const paySlotPrize = (prize, at) => {
    const id = String(prize || '')
    if (id.endsWith('-p100')) plot.pay(100, 'slot win')
    else if (id.endsWith('-p50')) plot.pay(50, 'slot win')
    else if (id.endsWith('-p10')) plot.pay(10, 'slot win')
    if (id === 'valet-jet' || id === 'white-suit' || id === 'shades' || id === 'gold-cheer') {
      plot.say('Jackpot keep is yours. Wear it from your bag.', 5)
      if (typeof plot.burst === 'function') plot.burst('confetti', { at: spot(at), count: 40 })
    }
    if (id && !id.endsWith('-miss')) sound('gong', at, 0.7)
    else sound('tick', at, 0.45)
  }
  const openPaidSlot = (kind, prize, at) => {
    if (!hud) return
    GAME = 'slots'
    slotBrand = kind
    tellPlay('SLOTS')
    hud.open()
    holdMe(true)
    setView({ at: spot([at[0], at[1] + 0.55, at[2] + (at[0] < 0 ? 1.4 : -1.4)]), look: spot([at[0], at[1] + 0.35, at[2]]), fov: 42, lock: true })
    doSpin(prizeToSpin(prize), String(prize || '').endsWith('-p100') ? 100 : String(prize || '').endsWith('-p50') ? 50 : String(prize || '').endsWith('-p10') ? 10 : 0)
  }
  const bindBank = (stool, kind, at, bets = SLOT_BETS) => {
    const title = kind === 'miami' ? 'Miami Passion' : 'Nile House'
    const pick = () => {
      if (typeof plot.choose !== 'function') return plot.say('Reload to play.', 3)
      plot.choose(bets.map(n => `${title}  ${n} $PARTY`), i => {
        if (i < 0) return
        const sku = SLOT_SKUS[kind][SLOT_BETS.indexOf(bets[i])]
        stool.sells(sku, prize => {
          paySlotPrize(prize, at)
          openPaidSlot(kind, prize, at)
          bindBank(stool, kind, at, bets)
        }, { reach: 1.7 })
        plot.say('E again to pay. One wallet confirm, then the reels.', 5)
      })
    }
    stool.use(`play ${title}`, pick, { reach: 1.6 })
  }
  for (let i = 0; i < 5; i++) {
    const z = -0.4 - i * 1.45
    const miami = pad(-5.85, 0, z, 0.7, 1.2, 0.7)
    bindBank(miami, 'miami', [-7.15, 1, z])
    const nile = pad(5.85, 0, z, 0.7, 1.2, 0.7)
    bindBank(nile, 'nile', [7.15, 1, z])
  }
  // All ten cabinets and their stools are one model (tools/models/machines.mjs), with one unseen block behind each row.
  model('files/slots-lobby.glb')
  for (const s of [-1, 1]) box(s < 0 ? -7.5 : 6.75, 0, -6.65, s < 0 ? -6.75 : 7.5, 1.4, 0.05, { solid: true, opacity: 0 })
  words('MIAMI PASSION', [-7.1, 2.15, -3.2], { size: 0.12, color: PINK, glow: 2.4, turn: 90 })
  words('NILE HOUSE', [7.1, 2.15, -3.2], { size: 0.12, color: GOLD, glow: 2.4, turn: -90 })

