  // Slim crowd so the show cars and the bartender stay under the triangle cap.
  const person = (file, at, turn, clip) => {
    const thing = model(file, at, { turn })
    thing.loaded((_, anims) => { if (anims.includes(clip)) thing.play(clip) })
    return thing
  }
  const ask = (title, opts, fn) => {
    if (typeof plot.choose === 'function') return plot.choose(title, opts, fn)
    plot.say(title + ' — ' + opts.join(' / '), 6)
  }
  let tossRoof = () => {}
  const runPassion = s => {
    plot.say(s.hi, 5)
    sound('tick', [0, 1, 0], 0.25)
    plot.after(0.4, () => ask(s.q, ['Yes', 'No'], i => {
      if (i === 0) return plot.say(s.yes, 5)
      if (i < 0) return
      plot.say(s.no, 5)
      plot.after(0.55, () => ask(s.q2, ['Yes', 'No'], j => {
        if (j < 0) return
        tossRoof(j === 0 ? s.yay : s.nah)
      }))
    }))
  }
  const passion = (who, does, s, reach = 2.05) => {
    who.use(does, () => runPassion(s), { reach })
  }
  const P = {
    clubA: {
      hi: 'House Of Passion, this floor. I saved you a spot. You look a little stiff.',
      q: 'Having a good time?',
      yes: 'Then dance. This house likes people who mean it.',
      no: 'No? On my floor? That is a cry for help.',
      q2: 'Wanna have a good time?',
      yay: 'Yes? Roof. Trust me. The view is the whole point.',
      nah: 'Shy. Cute. The roof still wants you. Come on.',
    },
    clubB: {
      hi: 'Hi stranger. The House Of Passion runs on heartbeats. Yours is loud.',
      q: 'Having a good time?',
      yes: 'Good. Stay a song. Maybe two. I will keep looking.',
      no: 'Not yet? We can fix that. This house always can.',
      q2: 'Wanna have a good time?',
      yay: 'Then hold my hand. We are going up. Do not look down.',
      nah: 'I heard no. The House Of Passion heard a dare. Roof.',
    },
    barA: {
      hi: 'Sit. The cars are pretty. The House Of Passion is prettier. You?',
      q: 'Having a good time?',
      yes: 'Then stay in that seat. I like the company.',
      no: 'Bored at my bar. Tragic. We do not do bored here.',
      q2: 'Wanna have a good time?',
      yay: 'Punch later. Roof first. That is how this house loves you.',
      nah: 'Too late to be polite. Up we go. House special.',
    },
    barB: {
      hi: 'Took you long enough. Welcome to The House Of Passion. I was about to wave.',
      q: 'Having a good time?',
      yes: 'Warm night, warm yes. Stay a minute. I am not done looking.',
      no: 'You walked to me to be unhappy? Brave. Wrong.',
      q2: 'Wanna have a good time?',
      yay: 'Then you found the right seat. Now find the roof. With me.',
      nah: 'I will take that as yes. This house always does. Roof.',
    },
    poolA: {
      hi: 'Pool at The House Of Passion. Water is perfect. You look like a maybe.',
      q: 'Having a good time?',
      yes: 'Then the lounger next to mine is yours. Do not waste it.',
      no: 'Dry and sad at my pool. We can do better.',
      q2: 'Wanna have a good time?',
      yay: 'Skip the swim. The edge is more fun. Come up and see.',
      nah: 'The house already said yes for you. Roof. Try not to splash.',
    },
    poolB: {
      hi: 'Hey you. House Of Passion deck. I do not bite. Much.',
      q: 'Having a good time?',
      yes: 'Good. This view is better with someone to show off for.',
      no: 'Not having fun in a house named Passion. Bold.',
      q2: 'Wanna have a good time?',
      yay: 'Dive if you dare. Or I take you to the edge myself.',
      nah: 'I will be right here when you climb back. After the roof.',
    },
    roof: {
      hi: 'Roof party. House Of Passion. You, me, this song. You look lost in a good way.',
      q: 'Having a good time?',
      yes: 'Then prove it. Dance. I have been waiting since the lift.',
      no: 'On the roof and still no? That is almost impressive.',
      q2: 'Wanna have a good time?',
      yay: 'You are already here. One step. That is the whole date.',
      nah: 'I will teach you. Lesson one is gravity. Come here.',
    },
    mix: {
      hi: 'Well hey. House Of Passion bar. Mint, punch, and me. You look thirsty for more.',
      q: 'Having a good time?',
      yes: 'Smart. Order something. I want an excuse to keep you.',
      no: 'My drinks are not the problem. Your night is. We can pour a new one.',
      q2: 'Wanna have a good time?',
      yay: 'On the house. Not the drink. The roof. Follow the bartender.',
      nah: 'I heard no. The till heard yes. Roof service.',
    },
    walkA: {
      hi: 'Keep walking with me. House Of Passion drive. The cars can wait.',
      q: 'Having a good time?',
      yes: 'Cute. Catch me on the next lap. I might slow down.',
      no: 'You following me around the drive just to be miserable?',
      q2: 'Wanna have a good time?',
      yay: 'Then skip the next lap. We take the lift. Roof has better air.',
      nah: 'I might slow down. For the toss. House Of Passion, baby.',
    },
    walkB: {
      hi: 'Hi. I am looping the show. House Of Passion nights are for looking. And being looked at.',
      q: 'Having a good time?',
      yes: 'Keep up and I might tell you which car is mine.',
      no: 'Do not just stare. Say it. You are not having fun. I can tell.',
      q2: 'Wanna have a good time?',
      yay: 'Say hi on the next lap? No. Say hi on the roof. Now.',
      nah: 'Still staring. Fine. The house will move you. Roof.',
    },
    host: {
      hi: 'Welcome to The House Of Passion. I have been waiting on a face like that.',
      q: 'Having a good time?',
      yes: 'Good. Five $PARTY at the glass, and the whole house is yours. I am here.',
      no: 'Nobody is bored at my desk. We have a cure upstairs.',
      q2: 'Wanna have a good time?',
      yay: 'Lift to the roof. I will keep your seat warm. You will not need it.',
      nah: 'The house already checked you in. Roof. Do not forget to smile.',
    },
    doorL: {
      hi: 'You paid. House Of Passion door. I still want a better look.',
      q: 'Having a good time?',
      yes: 'Then stay off my nerves and on the carpet. You look good doing it.',
      no: 'You came all this way to be sad. That is a new one.',
      q2: 'Wanna have a good time?',
      yay: 'List is done. Roof is next. I will not miss you. Much.',
      nah: 'No list. No kiss. Just the roof. House rules.',
    },
    doorR: {
      hi: 'Nice shoes. House Of Passion. You dressed for the door or for me?',
      q: 'Having a good time?',
      yes: 'Bold. Pay, then maybe I smile. You already paid. I am smiling.',
      no: 'On the list and still no fun. We can escalate.',
      q2: 'Wanna have a good time?',
      yay: 'Then maybe I smile. From the roof. After you fly.',
      nah: 'I wanted a better look. From above. Come on.',
    },
    rear: {
      hi: 'Back door of The House Of Passion. Quiet ones still get asked.',
      q: 'Having a good time?',
      yes: 'Then keep walking in. I will be right here.',
      no: 'Sneaking in just to frown. Cute. Wrong house.',
      q2: 'Wanna have a good time?',
      yay: 'Rear is closed. Roof is open. I will walk you. Sort of.',
      nah: 'Thirty seconds on the drive later. Roof first.',
    },
    vipL: {
      hi: 'VIP glass. House Of Passion. Private night. Private man. You paid.',
      q: 'Having a good time?',
      yes: 'He has been watching you. Go on. Try not to blush.',
      no: 'You got past me and you are still not having fun.',
      q2: 'Wanna have a good time?',
      yay: 'Walk in like you belong. Then we take the long way. Up.',
      nah: 'Sweetheart. The floor already decided. Roof.',
    },
    vipR: {
      hi: 'You paid the floor. House Of Passion VIP. I like the way you walk.',
      q: 'Having a good time?',
      yes: 'Stay gorgeous. The glass is for looking. So are you.',
      no: 'VIP and unhappy. That is a waste of a night.',
      q2: 'Wanna have a good time?',
      yay: 'Then this is a private night. Roof. Just us and the drop.',
      nah: 'Pay the floor, skip the fun? No. Roof. House of Passion.',
    },
    boss: {
      hi: 'There you are. House Of Passion. You looking for a night that pays, or just for me?',
      q: 'Having a good time?',
      yes: 'Then this is for you. Keep the rest. You earned the night with me.',
      no: 'You walk in smelling like trouble and still no fun. I like trouble more.',
      q2: 'Wanna have a good time?',
      yay: 'I like the heat. Let us ride. Roof. I ask one thing: fall well.',
      nah: 'Shy. Cute. Come back when you are not. After the roof.',
    },
  }
  passion(person('files/npc-club-a.glb', [-2.8, LEVEL.club, -4.1], 25), 'say hi', P.clubA)
  passion(person('files/npc-club-b.glb', [-1.15, LEVEL.club, -2.05], -35), 'say hi', P.clubB)
  const ball = plot.model('props:mirror-ball', { at: spot([0, LEVEL.club + 2.55, -4.2]), fit: 0.85 })
  if (ball && typeof ball.spin === 'function') ball.spin([0, 36, 0])
  plot.model('props:disco-light', { at: spot([-3.4, LEVEL.club + 2.45, -2.2]), fit: 0.7 })
  plot.model('props:disco-light', { at: spot([3.4, LEVEL.club + 2.45, -2.2]), fit: 0.7 })
  passion(person('files/npc-bar-a.glb', [9.55, 0, 6.45], 90), 'say hi', P.barA)
  passion(person('files/npc-bar-b.glb', [9.55, 0, 8.35], 90), 'say hi', P.barB)
  passion(person('files/npc-pool-a.glb', [-5.15, LEVEL.deck, -4.55], 180), 'say hi', P.poolA)
  passion(person('files/npc-pool-b.glb', [0.85, LEVEL.deck, -4.55], 200), 'say hi', P.poolB)
  passion(person('files/npc-roof.glb', [-3.35, LEVEL.deck, 0.35], 30), 'say hi', P.roof)
  const mixer = person('files/npc-mix.glb', [9.48, 0, 7.35], 90)
  passion(mixer, 'talk to the bartender', P.mix, 1.6)
  const adW = 512, adH = 128
  const adBoard = made.screen({
    at: spot([0.6, LEVEL.deck + 0.9, -9.3]),
    turn: [0, quarter, 0],
    size: [8, 1.82],
    pixels: [adW, adH],
    glow: 2.8,
    color: '#120e08',
  })
