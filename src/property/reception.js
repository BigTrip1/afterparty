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
      host.play('Wave', true)
      plot.after(5.4, () => host.play('Idle'))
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
  const BOSS_AT = [2.8, 0, -6.2]
  const boss = person('files/npc-boss.glb', BOSS_AT)
  // One on each side of the lift, clear of the slot machines.
  const stairL = guard(4.75, -8.05, 0), stairR = guard(8.3, -7.9, -20), rearBounce = guard(-3.35, -11.08, 180)
  const stairGuards = [
    { thing: stairL, x: 4.75, y: 0, z: -8.05, rest: 0, yaw: 0 },
    { thing: stairR, x: 8.3, y: 0, z: -7.9, rest: -20, yaw: -20 },
  ]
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
  const talkBoss = () => {
    if (!vipPaid || banned()) return plot.say('See the door first, gorgeous. Then we talk.', 4)
    runPassion(P.boss)
  }
  boss.use('talk to the man on the glass', talkBoss, { reach: 1.8 })
  const crewAt = () => {
    // Not the two by the lift: whoever runs for it would be taken for an attacker.
    return [[-2.55, 0, 3.15], [2.55, 0, 3.15], [-3.35, 0, -11.08], [0, 0, -9.3], BOSS_AT]
  }
  resetCrew = () => {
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
    plot.say(DEV ? 'Dev: all access. Door and penthouse are open.' : 'Welcome to the House Of Passion. First entry is free. After that it is 5 $PARTY.', 5)
  })

