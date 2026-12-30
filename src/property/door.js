  // Private security on the door. They turn on their feet and step up if you rush the glass.
  const doorLeft = model('files/guard.glb', [-2.55, 0, 3.15], { turn: 12, scale: 1.06 })
  const doorRight = model('files/guard.glb', [2.55, 0, 3.15], { turn: -12, scale: 1.06 })
  const booth = model('files/ticket.glb', [-3.68, 0, 4.42])
  plot.model('props:carpet-ramp', { at: spot([0, 0, 3.55]), turn: [0, quarter, 0], fit: 2.6, solid: true })
  if (typeof plot.effect === 'function') {
    plot.effect('sparkle', { at: spot([0, 2.15, 3.35]), color: GOLD, to: WHITE, rate: 16, size: 0.07, area: 1.5, up: 0.32, life: 1.4 })
    plot.effect('sparkle', { at: spot([0, 1.05, 5.05]), color: WHITE, to: GOLD, rate: 10, size: 0.05, area: 2.2, up: 0.12, life: 1.8 })
    plot.effect('magic', { at: spot([0, 4.05, 2.45]), color: GOLD, rate: 5, size: 0.1, area: 2.6, up: 0.5, life: 2.2 })
  }
  // The way in: pools, palms and obelisks (tools/models/arrival.mjs), with a low fountain in each pool.
  model('files/arrival.glb')
  if (typeof plot.effect === 'function') for (const x of [-2.425, 2.425]) plot.effect('splash', { at: spot([x, 0.25, 8.1]), color: '#bff6ff', to: WHITE, rate: 16, size: 0.06, area: 0.12, up: 2.4, life: 0.8 })
  const doorGuards = [
    { thing: doorLeft, x: -2.55, z: 3.15, rest: 12, yaw: 12, step: 0 },
    { thing: doorRight, x: 2.55, z: 3.15, rest: -12, yaw: -12, step: 0 },
  ]
  let doorPaid = DEV, vipPaid = DEV, banUntil = 0, shotAt = -20, vipGlass = null, nowGame = '', resetCrew = () => {}
  let lastAt = null, entryTries = 0, lastStrike = -20, freeEntry = true, boughtIn = DEV
  const tellPlay = g => { nowGame = String(g || ''); plot.send({ k: 'play', g: nowGame, who: me.slice(0, 6) }) }
  const banned = () => plot.time < banUntil
  const resetEntry = () => { entryTries = 0 }
  const STRIKE_SAY = [
    'Easy. Five $PARTY at the door. That is one.',
    'Last warning. Pay, or we fire.',
  ]
  const wrapAng = a => ((a + 180) % 360 + 360) % 360 - 180
  const MOCK = [
    'House rules. Five $PARTY at the glass, then you are on the list.',
    'Private night. We check everyone. Nothing personal.',
    'Stay on the carpet. The door opens when you pay.',
  ]
  const mockLine = () => MOCK[Math.abs(Math.floor(plot.time * 3)) % MOCK.length]
  const MUZ = [0.08, 1.21, 1.16]
  const muzzleAt = g => {
    const rad = g.yaw * Math.PI / 180, reach = (g.step || 0) + MUZ[2]
    return [
      g.x + Math.sin(rad) * reach + Math.cos(rad) * MUZ[0],
      MUZ[1] * 1.06,
      g.z + Math.cos(rad) * reach - Math.sin(rad) * MUZ[0],
    ]
  }
  const shotBloom = made.ball({ size: [0.22, 0.22, 0.22], color: '#fff4a8', glow: 9, visible: false, solid: false })
  const shotFlame = made.cone({ size: [0.28, 2.4, 0.28], color: '#ff7a18', glow: 8, visible: false, solid: false })
  let shotGen = 0
  const fireGun = g => {
    const n = ++shotGen
    const at = muzzleAt(g)
    const p = here()
    const dx = p ? p[0] - at[0] : Math.sin(g.yaw * Math.PI / 180)
    const dz = p ? p[2] - at[2] : Math.cos(g.yaw * Math.PI / 180)
    const yaw = Math.atan2(dx, dz) * 180 / Math.PI
    const rad = yaw * Math.PI / 180
    const jet = Math.max(1.8, Math.min(5.2, Math.hypot(dx, dz) * 0.9 || 2.2))
    const mid = [at[0] + Math.sin(rad) * jet * 0.48, at[1], at[2] + Math.cos(rad) * jet * 0.48]
    shotBloom.set({ at: spot(at), visible: true, glow: 10, color: '#fff8c4', scale: 1.35 })
    shotFlame.set({ at: spot(mid), turn: [90, yaw + quarter, 0], visible: true, glow: 9, scale: jet / 2.4 })
    g.thing.set({ glow: 6.5 })
    sound('blast', at, 0.95)
    sound('crack', at, 0.75)
    plot.after(0.08, () => {
      if (n !== shotGen) return
      shotBloom.set({ glow: 5, color: '#ff6a22', scale: 1.9 })
      shotFlame.set({ glow: 4.2, scale: jet / 1.8 })
    })
    plot.after(0.22, () => {
      if (n !== shotGen) return
      shotBloom.set({ visible: false })
      shotFlame.set({ visible: false })
      g.thing.set({ glow: 1.4 })
    })
  }
  const KICK_LINE = 'Next bullet is to the head, brokie. Come back with the cash. This place is for passionates only.'
  const kickOut = why => {
    banUntil = plot.time + 30
    doorPaid = false
    vipPaid = false
    boughtIn = false
    gateWant = 0
    shotAt = plot.time
    resetEntry()
    const p = here()
    const first = p && Math.hypot(p[0] - doorGuards[0].x, p[2] - doorGuards[0].z) <= Math.hypot(p[0] - doorGuards[1].x, p[2] - doorGuards[1].z) ? 0 : 1
    fireGun(doorGuards[first])
    plot.after(0.12, () => fireGun(doorGuards[1 - first]))
    plot.say(KICK_LINE, 7)
    plot.push(spot([0, 14, 24]))
    plot.after(0.35, () => plot.place(spot([0, 0.12, 8.8])))
    resetCrew()
  }
  const warnEntry = shotLine => {
    if (DEV) return false
    if (banned()) { kickOut('Still banned. Thirty seconds on the drive.'); return true }
    if (plot.time < lastStrike + 1.6) return true
    lastStrike = plot.time
    entryTries++
    if (entryTries >= 3) {
      kickOut(shotLine)
      return true
    }
    plot.say(STRIKE_SAY[entryTries - 1], 5)
    sound('tick', [0, 1.4, 3.2], 0.7)
    doorLeft.set({ glow: 4 }); doorRight.set({ glow: 4 })
    plot.after(0.22, () => { doorLeft.set({ glow: 1.8 }); doorRight.set({ glow: 1.8 }) })
    plot.push(spot([0, 6, 12]))
    plot.after(0.28, () => plot.place(spot([0, 0.12, 6.8])))
    return true
  }
  const letInside = why => {
    doorPaid = true
    vipPaid = true // the door pass is for the whole house
    gateWant = 1
    resetEntry()
    plot.say(why, 5)
    sound('lever', [0, 1.6, 2.1], 0.55)
    doorShow()
    vipPaint()
    rearPaint()
  }
  const payDoor = () => {
    if (banned()) return plot.say('Cool off. Thirty seconds. Then you pay again.', 4)
    boughtIn = true
    freeEntry = false
    sound('coins', [0, 1.2, 3.2], 0.55)
    letInside('Paid. Ticket punched. Doors opening. Stay on the carpet.')
  }
  const giveFreeEntry = () => {
    if (banned() || !freeEntry) return false
    freeEntry = false
    letInside("First one's on the house. Next time through is 5 $PARTY.")
    return true
  }
  const doorChat = () => {
    if (banned()) return plot.say('Not yet. Thirty seconds on the drive.', 3)
    if (doorPaid) plot.say(mockLine() + ' You are on the list. Go in.', 4)
    else if (freeEntry) plot.say("First pass is on the house. After that it's 5 $PARTY.", 5)
    else plot.say(mockLine() + (entryTries ? ` ${3 - entryTries} left.` : ''), 5)
  }
  const takeDoor = () => {
    if (banned()) return plot.say('Cool off. Thirty seconds. Then you pay again.', 4)
    if (DEV) { payDoor(); return }
    if (giveFreeEntry()) return
    plot.say('E on the booth for 5 $PARTY entry.', 4)
  }
  const doorShow = () => {
    if (doorPaid && !banned()) {
      doorLeft.use('speak to security', () => runPassion(P.doorL), { reach: 1.8 })
      doorRight.use('speak to security', () => runPassion(P.doorR), { reach: 1.8 })
      booth.use('you are on the list', () => plot.say('On the list. Stay on the carpet.', 4), { reach: 2.05 })
    } else if (freeEntry || DEV) {
      const does = DEV ? 'come in (dev)' : 'come in — first is free'
      doorLeft.use(does, takeDoor, { reach: 1.8 })
      doorRight.use(does, takeDoor, { reach: 1.8 })
      booth.use(DEV ? 'take a ticket (dev)' : 'take a ticket — first is free', takeDoor, { reach: 2.05 })
    } else {
      doorLeft.sells('door-pass', payDoor, { reach: 1.8 })
      doorRight.sells('door-pass', payDoor, { reach: 1.8 })
      booth.sells('door-pass', payDoor, { reach: 2.05 })
    }
  }
  doorShow()
  if (typeof plot.leave === 'function') plot.leave(() => resetEntry())
  const GATE_Z = 2.08, GATE_H = 3.18, GATE_W = 1.96, GATE_D = 0.05
  const gateAt = (x, open) => spot([x + (x < 0 ? -1 : 1) * 1.92 * open, 0.02, GATE_Z])
  const leafL = made.model('files/door-l.glb', { at: gateAt(-1.02, 0), turn: [0, quarter, 0], solid: true })
  const leafR = made.model('files/door-r.glb', { at: gateAt(1.02, 0), turn: [0, quarter, 0], solid: true })
  // A line of light on the floor, as wide as the doors are open.
  const sill = made.box({ at: spot([0, 0.056, 2.62]), size: span([3.9, 0.012, 0.06]), color: GOLD, glow: 2.4, scale: span([0.02, 1, 1]) })
  const slideDoors = open => {
    for (const [leaf, x] of [[leafL, -1.02], [leafR, 1.02]]) { if (leaf.glide) leaf.glide({ at: gateAt(x, open) }, 1.5); else leaf.set({ at: gateAt(x, open) }) }
    const scale = span([open ? 1 : 0.02, 1, 1])
    if (sill.glide) sill.glide({ scale }, 1.5); else sill.set({ scale })
  }
  let gateOpen = 0
  let gateU = 0, gateWant = 0
  const inDoor = p => p[1] < 2.4 && p[0] > -2.2 && p[0] < 2.2 && p[2] > 1.5 && p[2] < 3.55
  const inHall = p => p[1] < 3.9 && p[0] > -8.6 && p[0] < 8.6 && p[2] < 2.05 && p[2] > -11.4
  const inYard = p => p[1] < 3.2 && p[2] > 2.2
  const inRear = p => p[1] < 2.6 && p[0] > -4.4 && p[0] < -2.3 && p[2] < -10.9
  const onStairs = p => p[1] > 0.45 && p[1] < 3.7 && Math.abs(p[0]) > 6.7 && p[2] < -2.9 && p[2] > -9.2
  let far = false // nobody on the plot, and nobody watching from near it
  const steerGuards = (p, dt) => {
    const unpaid = !doorPaid || banned(), shift = far ? 0 : Math.floor(plot.time / 3) % 2 ? 0.2 : -0.2
    const k = Math.min(1, dt * 5.2)
    for (const g of doorGuards) {
      let want = g.rest, glow = unpaid ? 1.1 : 0.25, wantStep = 0
      if (p && p[1] < 2.8 && p[2] > 1.4 && p[2] < 9.5) {
        want = Math.atan2(p[0] - g.x, p[2] - g.z) * 180 / Math.PI
        const dist = Math.hypot(p[0] - g.x, p[2] - g.z)
        glow = unpaid ? (dist < 3.2 ? 2.4 : 1.4) : 0.4
        if (unpaid && dist < 3.4 && dist > 0.5) wantStep = Math.min(0.58, (3.4 - dist) * 0.22)
      } else if (!p) glow = unpaid ? 0.9 : 0.2
      g.yaw += wrapAng(want - g.yaw) * k
      g.step += (wantStep - g.step) * Math.min(1, dt * 3.4)
      const rad = g.yaw * Math.PI / 180
      g.thing.set({
        at: spot([g.x + Math.sin(rad) * g.step, 0, g.z + Math.cos(rad) * g.step]),
        turn: [0, g.yaw + quarter + shift, 0],
        glow,
      })
    }
  }
