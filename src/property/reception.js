  // ---------------------------------------------------------------- Reception: she welcomes you, then walks you through the house
  const DESK = [
    { does: 'talk to reception', line: 'Welcome. I have been waiting on a face like that. You are on the list, so the whole house is open. VIP too.' },
    { does: 'ask about the basement', line: 'Come downstairs and play with my Wet Bandit. Slots, darts, pool, roulette. I will keep your seat warm.' },
    { does: 'ask about a room', line: 'A room upstairs. Pink is a night with us. Gold is a key, so you can keep coming back to me.' },
    { does: 'ask about the roof', line: 'Roof pool is on. Save me a lap when you are done showing off.' },
    { does: 'take the lift to the club', line: 'Club is floor 3. Go make a little trouble. I will be right here when you come back up.', go: 3 },
    { does: 'take the lift to the roof', line: 'Top floor. The party is waiting. Watch the edge. Come tell me how the water felt.', go: 6 },
    { does: 'just look around', line: 'The house is yours. Living rooms, gold lift, me at this desk. E if you get lonely.' },
  ]
  let deskStep = 0
  const deskPad = pad(0, 0, -8.55, 1.6, 1.5, 1.1)
  const deskShow = () => {
    const step = DESK[deskStep % DESK.length]
    const talk = () => {
      const s = DESK[deskStep % DESK.length]
      if (typeof host.play === 'function') host.play('Wave')
      if (s.go !== undefined) {
        goLift(s.go, true)
        plot.say(s.line, 4)
      } else {
        plot.say(s.line, 6)
        sound('bell', [0, 1.2, -8], 0.35)
      }
      deskStep++
      deskShow()
    }
    deskPad.use(step.does, talk, { reach: 1.55 })
  }
  deskShow()
  passion(host, 'talk to reception', P.host, 1.7)

  // VIP gallery is gone (4 m lobby sits under the tables slab). Boss sits in reception.
  const BOSS_AT = [2.8, 0, -6.2], BOSS_PH = [5.15, LEVEL.ph, -5.05]
  const boss = person('files/npc-boss.glb', BOSS_AT, 0)
  boss.set({ glow: 0.85 })
  const stairL = model('files/guard.glb', [-6.2, 0, -1.2], { turn: 90, scale: 1.06 })
  const stairR = model('files/guard.glb', [6.2, 0, -1.2], { turn: -90, scale: 1.06 })
  const rearBounce = model('files/guard-rear.glb', [-3.35, 0, -11.08], { turn: 180, scale: 1.06 })
  const stairGuards = [
    { thing: stairL, x: -6.2, y: 0, z: -1.2, rest: 90, yaw: 90 },
    { thing: stairR, x: 6.2, y: 0, z: -1.2, rest: -90, yaw: -90 },
  ]
  let bossRide = false
  const seatBoss = where => {
    const at = where === 'ph' ? BOSS_PH : BOSS_AT
    boss.set({ at: spot(at), turn: [0, (where === 'ph' ? -90 : 0) + quarter, 0], glow: 0.85 })
  }
  const vipPaint = () => {
    if (vipPaid && !banned()) {
      stairL.use('speak to the floor', () => runPassion(P.vipL), { reach: 1.7 })
      stairR.use('speak to the floor', () => runPassion(P.vipR), { reach: 1.7 })
    } else {
      stairL.use('go to tables — take the lift', () => plot.say('Tables are on floor 1. Take the gold lift.', 4), { reach: 1.7 })
      stairR.use('go to tables — take the lift', () => plot.say('Tables are on floor 1. Take the gold lift.', 4), { reach: 1.7 })
    }
  }
  vipPaint()
  const rearPaint = () => {
    if (doorPaid && !banned()) rearBounce.use('speak to security', () => runPassion(P.rear), { reach: 1.7 })
    else rearBounce.use(DEV ? 'come in (dev)' : (freeEntry ? 'come in — first is free' : 'come in: the ticket booth is at the front'), takeDoor, { reach: 1.7 })
  }
  rearPaint()
  const toastNight = () => {
    plot.place(spot([4.7, LEVEL.ph + 0.12, -5.1]))
    seatBoss('ph')
    sound('gong', [5.5, LEVEL.ph + 1, -5], 0.45)
    plot.say('A toast. Just us on the stone. Then I ask one thing.', 5)
    plot.after(2.2, () => {
      ask('You got nerve?', ['No', 'Yes'], i => {
        if (i === 0) {
          plot.say('Nerve and your word is all you get in this house. Cute, but get out.', 6)
          plot.after(1.4, () => kickOut('The floor sent you back. Thirty seconds.'))
        } else if (i > 0) {
          plot.pay(100, 'house chips')
          plot.say('Then this is for you. Keep the rest. You earned the night with me.', 6)
          sound('chips', [5.5, LEVEL.ph + 1, -5], 0.7)
          sound('level-up', [5.5, LEVEL.ph + 1, -5])
        }
      })
    })
  }
  const rideUp = () => {
    bossRide = true
    plot.say('You want to play it loud? Meet me upstairs. I like the way you said that.', 5)
    sound('bell', [0, 4, -6.4], 0.4)
    goLift(4, true)
  }
  const talkBoss = () => {
    if (!vipPaid || banned()) return plot.say('See the door first, gorgeous. Then we talk.', 4)
    runPassion(P.boss)
  }
  boss.use('talk to the man on the glass', talkBoss, { reach: 1.8 })
  const crewAt = () => {
    const b = bossRide && liftRide ? [CAB.x, liftRide.from, CAB.z] : (bossRide ? BOSS_PH : BOSS_AT)
    return [[-2.55, 0, 3.15], [2.55, 0, 3.15], [-6.2, 0, -1.2], [6.2, 0, -1.2], [-3.35, 0, -11.08], [0, 0, -9.3], b]
  }
  resetCrew = () => {
    bossRide = false
    seatBoss('vip')
    doorShow()
    vipPaint()
    rearPaint()
  }

  model('files/shades.glb', [-1.15, 1.12, -7.15], { turn: 0 })
  model('files/suit-show.glb', [1.2, 1.15, -7.2], { turn: 0, scale: 0.35 })
  model('files/passion-bumper.glb', [-2.4, 1.16, -7.15], { turn: 0 })
  // Suit and shades are slot jackpots, not desk sales (prize ids cannot also be shop SKUs).
  // house-crate dropped: shop SKUs are the casino.
  const gear = (id, does, x, y, z, color, line) => {
    post(x, y, z, color).use(does, () => { plot.say(line, 4); sound('coins', [x, y + 1, z], 0.4) }, buy(id, { reach: 1.3 }))
  }
  gear('neon-vape', 'buy a neon vape', -3.55, 0, -7.15, PINK, 'Yours. Hold it from your bag, anywhere.')
  gear('rocket-soda', 'buy rocket soda', 3.45, 0, -7.15, TEAL, 'Yours. Drink it from your bag for a burst of speed.')
  gear('roof-spring', 'buy a roof spring', -4.35, LEVEL.deck + 0.28, -1.58, GOLD, 'Yours. Wear it from your bag to bounce higher.')
  gear('valet-jet', 'buy a valet jetpack', 7.35, 0, 5.45, WHITE, 'Yours. Wear it from your bag to fly.')
  gear('passion-bumper', 'buy a passion bumper', -2.4, 0, -7.15, GOLD, 'Yours. Wear it from your bag: people bounce off you anywhere in the world.')
  const SPAWN = [0, 0.12, 13.2]
  if (plot.me.inside) plot.place(spot(SPAWN))
  plot.enter(() => {
    plot.place(spot(SPAWN))
    locks()
    plot.pay(100, 'house chips')
    if (DEV) {
      doorPaid = true
      vipPaid = true
      boughtIn = true
      freeEntry = false
      for (const h of homes) h.stay = true
      locks()
      doorShow()
      vipPaint()
      rearPaint()
    } else {
      freeEntry = true
      boughtIn = false
      doorPaid = false
      resetEntry()
      doorShow()
      rearPaint()
    }
    const n = (Number(plot.kept('gate.n')) || 0) + 1
    plot.keep('gate.n', n)
    plot.keep('gate.last', me.slice(0, 6).toUpperCase())
    visits++
    if (visits >= (Number(plot.kept('gate.best')) || 0)) {
      plot.keep('gate.best', visits)
      plot.keep('gate.star', me.slice(0, 6).toUpperCase())
    }
    plot.send({ k: 'here', who: me.slice(0, 6), n })
    plot.say(DEV ? 'Dev: all access. Door and penthouse are open.' : 'House chips on me. First entry is free. After that it is 5 $PARTY.', 5)
  })

