  // ---------------------------------------------------------------- The elevator: a cab ride with a chime, not a snap
  const FLOORS = [
    { y: 0, name: 'reception', sign: 'RECEPTION', about: 'Slots, front desk and the way out', ink: GOLD },
    { y: LEVEL.tables, name: 'tables', sign: 'TABLES', about: 'Roulette and 21', ink: PINK },
    { y: LEVEL.vip, name: 'high limit', sign: 'HIGH LIMIT', about: 'Slots, roulette and 21', ink: TEAL },
    { y: LEVEL.club, name: 'the club', sign: 'THE CLUB', about: 'Dance floor, darts and pool', ink: WHITE },
    { y: LEVEL.spa, name: 'gym and sauna', sign: 'GYM + SAUNA', about: 'Take it easy', ink: '#b48aff' },
    { y: LEVEL.pent, name: 'the penthouse', sign: 'PENTHOUSE', about: 'The suite for the night', ink: GOLD },
    { y: LEVEL.deck, name: 'the roof pool', sign: 'ROOF POOL', about: 'Pool, bar, zip line and cannon', ink: '#6aa8ff' },
  ]
  const CLUB = FLOORS.findIndex(f => f.y === LEVEL.club)
  const floorAt = y => {
    let i = 0
    for (let k = 0; k < FLOORS.length; k++) if (y + 0.4 >= FLOORS[k].y) i = k
    return i
  }
  const CAB = { x: 7.15, z: -9.85 }
  const inCab = p => !!p && p[0] > 5.85 && p[0] < 8.55 && p[2] > -11.4 && p[2] < -8.52
  let liftRide = null, liftTick = 0
  const cabinLight = made.cylinder({ at: spot([CAB.x, 2.35, CAB.z]), size: [0.42, 0.1, 0.42], color: PINK, glow: 3.6 })
  const cabin = made.model('files/cabin.glb', { at: spot([CAB.x, 0, CAB.z]), turn: [0, quarter, 0] })
  const setCabin = y => {
    cabin.set({ at: spot([CAB.x, y, CAB.z]) })
    cabinLight.set({ at: spot([CAB.x, y + 2.22, CAB.z]) })
  }
  setCabin(0)
  if (typeof plot.zone === 'function') {
    FLOORS.forEach(f => {
      plot.zone({ at: spot([0, f.y, -4.4]), size: [16.8, 3.2, 13.2] }, { enter: () => plot.say(f.name, 2) })
    })
  }
  const goLift = (i, escort = false) => {
    if (liftRide || zipRide) return
    const p = here()
    if (!escort && !inCab(p)) return plot.say('Step inside the lift, then press a floor.', 3)
    const hereY = p ? p[1] : 0
    const from = FLOORS[floor === -1 ? floorAt(hereY) : floor] || FLOORS[1]
    const to = FLOORS[i]
    plot.place(spot([CAB.x, from.y + 0.12, -10.45]))
    if (from === to) {
      plot.say(`This is ${to.name}.`, 2)
      sound('bell', [CAB.x, to.y + 1, CAB.z], 0.45)
      return
    }
    const dy = Math.abs(to.y - from.y)
    liftRide = { from: from.y, to: to.y, t0: plot.time, dur: Math.max(2.2, Math.min(5.6, dy * 0.38)), i }
    sound('lever', [CAB.x, from.y + 1, CAB.z], 0.5)
    sound('files/lift.mp3', [CAB.x, from.y + 1.2, CAB.z], 0.4)
    plot.say(`Doors closing. Lift to ${to.name}.`, 2)
  }
  // One panel on the back wall. E opens the floors on the whole screen: a plot may open its screen only after an E.
  const liftPanel = pad(CAB.x, 1, -11.12, 2, 0.8, 0.06, { opacity: 1, color: '#141018' })
  const liftSigns = [['PICK A FLOOR', 1.46, 0.2, WHITE], [plot.me.touch ? 'TAP THE BUTTON' : 'PRESS E', 1.14, 0.17, GOLD]].map(([text, up, size, color]) => ({ up, thing: words(text, [CAB.x, up, -11.05], { size, color, glow: 1.6 }) }))
  const cabPad = pad(CAB.x, 0.15, CAB.z, 2.5, 2.05, 2.4)
  let floor = -1, cabMenu = false, cabPick = 0
  const DIR = FLOORS.map(f => f.sign)
  const rideTo = i => { shutHud(); if (i !== floor) goLift(i) }
  const openLift = () => {
    if (liftRide) return
    if (!hud) return plot.choose('Pick a floor', DIR, i => { if (i >= 0) rideTo(i) })
    taps = []; pointer = null
    cabPick = (floor + 1) % FLOORS.length
    GAME = 'lift'
    hud.open()
    holdMe(true)
  }
  /** The floors as they are stacked, the roof on top. The mouse, a finger, or the arrows and E. */
  const drawLift = (c, W, H) => {
    const tall = H > W, top = H * (tall ? 0.13 : 0.15), wide = Math.min(W - 40, 860), high = (H - top - 20) / FLOORS.length, x = (W - wide) / 2
    c.fillStyle = 'rgba(12,8,18,0.93)'; c.fillRect(0, 0, W, H)
    write(c, 'PICK A FLOOR', W / 2, top * 0.52, top * 0.5, GOLD)
    FLOORS.forEach((f, i) => {
      const b = { x, y: top + (FLOORS.length - 1 - i) * high, w: wide, h: high - 10 }, mid = b.y + b.h / 2, on = i === floor
      if (over(b)) cabPick = i
      const lit = i === cabPick && !on, size = Math.min(b.h * 0.42, wide * 0.065)
      round(c, b, 16); c.fillStyle = lit ? f.ink : on ? '#2c2536' : '#1d1728'; c.fill()
      c.strokeStyle = f.ink; c.lineWidth = 3; c.stroke()
      write(c, i ? String(i) : 'G', x + b.h * 0.55, mid, size * 1.2, lit ? '#141018' : f.ink)
      write(c, f.sign, x + b.h * 1.1, mid - b.h * 0.15, size, lit ? '#141018' : WHITE, 'left')
      write(c, f.about, x + b.h * 1.1, mid + b.h * 0.25, size * 0.6, lit ? '#141018' : '#cfc6dd', 'left')
      if (on) write(c, 'YOU ARE HERE', x + wide - 20, mid, size * 0.62, f.ink, 'right')
      taps.push({ b, fn: () => rideTo(i), main: i === cabPick })
    })
  }
  const setCabMenu = (open, y) => {
    if (open === cabMenu) return
    cabMenu = open
    if (open) cabPad.use('pick a floor', openLift, { reach: 2.6 })
    else cabPad.use('step inside to pick a floor', () => {}, { reach: 0.05 })
  }
  /** The panel goes along with the cabin. */
  const placePanel = y => {
    cabPad.set({ at: spot([CAB.x, y + 0.15, CAB.z]) })
    liftPanel.set({ at: spot([CAB.x, y + 1, -11.12]) })
    for (const s of liftSigns) s.thing.set({ at: spot([CAB.x, y + s.up, -11.05]) })
  }
  let floorSign = null, floorText = ''
  const floorShown = (text, y) => {
    if (text !== floorText) {
      floorText = text
      if (floorSign) floorSign.remove()
      floorSign = words(text, [8.28, y + 1.8, CAB.z], { size: 0.2, color: GOLD, glow: 2.4, turn: -90 })
    } else if (floorSign) floorSign.set({ at: spot([8.28, y + 1.8, CAB.z]) })
  }
  const doorL = made.box({ size: span([1.42, 2.25, 0.06]), color: GOLD, glow: 1.8, solid: false })
  const doorR = made.box({ size: span([1.42, 2.25, 0.06]), color: GOLD, glow: 1.8, solid: false })
  const setDoors = (y, shut) => {
    const gap = shut ? 0 : 1.38
    doorL.set({ at: spot([CAB.x - 0.74 - gap, y + 0.05, -8.58]) })
    doorR.set({ at: spot([CAB.x + 0.74 + gap, y + 0.05, -8.58]) })
  }
  setDoors(0, false)
  const atFloor = n => {
    if (n === floor) return
    floor = n
    const y = FLOORS[n].y
    floorShown(DIR[n], y)
    setDoors(y, false)
    setCabin(y)
    placePanel(y)
  }

