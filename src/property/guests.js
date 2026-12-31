  const ask = (title, opts, fn) => {
    if (typeof plot.choose === 'function') return plot.choose(title, opts, fn)
    plot.say(title + ' — ' + opts.join(' / '), 6)
  }
  let tossRoof = () => {}
  const runPassion = s => {
    plot.say(s.hi, 5)
    sound('tick', [0, 1, 0], 0.25)
    plot.after(0.4, () => ask('Having a good time?', ['Yes', 'No'], i => {
      if (i === 0) return plot.say(s.yes, 5)
      if (i < 0) return
      plot.say(s.no, 5)
      plot.after(0.55, () => ask('Wanna have a good time?', ['Yes', 'No'], j => {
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
      yes: 'Then dance. This house likes people who mean it.',
      no: 'No? On my floor? That is a cry for help.',
      yay: 'Yes? Roof. Trust me. The view is the whole point.',
      nah: 'Shy. Cute. The roof still wants you. Come on.',
    },
    clubB: {
      hi: 'Hi stranger. The House Of Passion runs on heartbeats. Yours is loud.',
      yes: 'Good. Stay a song. Maybe two. I will keep looking.',
      no: 'Not yet? We can fix that. This house always can.',
      yay: 'Then hold my hand. We are going up. Do not look down.',
      nah: 'I heard no. The House Of Passion heard a dare. Roof.',
    },
    barA: {
      hi: 'Sit. The cars are pretty. The House Of Passion is prettier. You?',
      yes: 'Then stay in that seat. I like the company.',
      no: 'Bored at my bar. Tragic. We do not do bored here.',
      yay: 'Punch later. Roof first. That is how this house loves you.',
      nah: 'Too late to be polite. Up we go. House special.',
    },
    barB: {
      hi: 'Took you long enough. Welcome to The House Of Passion. I was about to wave.',
      yes: 'Warm night, warm yes. Stay a minute. I am not done looking.',
      no: 'You walked to me to be unhappy? Brave. Wrong.',
      yay: 'Then you found the right seat. Now find the roof. With me.',
      nah: 'I will take that as yes. This house always does. Roof.',
    },
    poolA: {
      hi: 'Pool at The House Of Passion. Water is perfect. You look like a maybe.',
      yes: 'Then the lounger next to mine is yours. Do not waste it.',
      no: 'Dry and sad at my pool. We can do better.',
      yay: 'Skip the swim. The edge is more fun. Come up and see.',
      nah: 'The house already said yes for you. Roof. Try not to splash.',
    },
    poolB: {
      hi: 'Hey you. House Of Passion deck. I do not bite. Much.',
      yes: 'Good. This view is better with someone to show off for.',
      no: 'Not having fun in a house named Passion. Bold.',
      yay: 'Dive if you dare. Or I take you to the edge myself.',
      nah: 'I will be right here when you climb back. After the roof.',
    },
    roof: {
      hi: 'Roof party. House Of Passion. You, me, this song. You look lost in a good way.',
      yes: 'Then prove it. Dance. I have been waiting since the lift.',
      no: 'On the roof and still no? That is almost impressive.',
      yay: 'You are already here. One step. That is the whole date.',
      nah: 'I will teach you. Lesson one is gravity. Come here.',
    },
    mix: {
      hi: 'Well hey. House Of Passion bar. Mint, punch, and me. You look thirsty for more.',
      yes: 'Smart. Order something. I want an excuse to keep you.',
      no: 'My drinks are not the problem. Your night is. We can pour a new one.',
      yay: 'On the house. Not the drink. The roof. Follow the bartender.',
      nah: 'I heard no. The till heard yes. Roof service.',
    },
    walkA: {
      hi: 'Keep walking with me. House Of Passion drive. The cars can wait.',
      yes: 'Cute. Catch me on the next lap. I might slow down.',
      no: 'You following me around the drive just to be miserable?',
      yay: 'Then skip the next lap. We take the lift. Roof has better air.',
      nah: 'I might slow down. For the toss. House Of Passion, baby.',
    },
    walkB: {
      hi: 'Hi. I am looping the show. House Of Passion nights are for looking. And being looked at.',
      yes: 'Keep up and I might tell you which car is mine.',
      no: 'Do not just stare. Say it. You are not having fun. I can tell.',
      yay: 'Say hi on the next lap? No. Say hi on the roof. Now.',
      nah: 'Still staring. Fine. The house will move you. Roof.',
    },
    host: {
      hi: 'Welcome to The House Of Passion. I have been waiting on a face like that.',
      yes: 'Good. Five $PARTY at the glass, and the whole house is yours. I am here.',
      no: 'Nobody is bored at my desk. We have a cure upstairs.',
      yay: 'Lift to the roof. I will keep your seat warm. You will not need it.',
      nah: 'The house already checked you in. Roof. Do not forget to smile.',
    },
    doorL: {
      hi: 'You paid. House Of Passion door. I still want a better look.',
      yes: 'Then stay off my nerves and on the carpet. You look good doing it.',
      no: 'You came all this way to be sad. That is a new one.',
      yay: 'List is done. Roof is next. I will not miss you. Much.',
      nah: 'No list. No kiss. Just the roof. House rules.',
    },
    doorR: {
      hi: 'Nice shoes. House Of Passion. You dressed for the door or for me?',
      yes: 'Bold. Pay, then maybe I smile. You already paid. I am smiling.',
      no: 'On the list and still no fun. We can escalate.',
      yay: 'Then maybe I smile. From the roof. After you fly.',
      nah: 'I wanted a better look. From above. Come on.',
    },
    rear: {
      hi: 'Back door of The House Of Passion. Quiet ones still get asked.',
      yes: 'Then keep walking in. I will be right here.',
      no: 'Sneaking in just to frown. Cute. Wrong house.',
      yay: 'Rear is closed. Roof is open. I will walk you. Sort of.',
      nah: 'Thirty seconds on the drive later. Roof first.',
    },
    vipL: {
      hi: 'VIP glass. House Of Passion. Private night. Private man. You paid.',
      yes: 'He has been watching you. Go on. Try not to blush.',
      no: 'You got past me and you are still not having fun.',
      yay: 'Walk in like you belong. Then we take the long way. Up.',
      nah: 'Sweetheart. The floor already decided. Roof.',
    },
    vipR: {
      hi: 'You paid the floor. House Of Passion VIP. I like the way you walk.',
      yes: 'Stay gorgeous. The glass is for looking. So are you.',
      no: 'VIP and unhappy. That is a waste of a night.',
      yay: 'Then this is a private night. Roof. Just us and the drop.',
      nah: 'Pay the floor, skip the fun? No. Roof. House of Passion.',
    },
    boss: {
      hi: 'There you are. House Of Passion. You looking for a night that pays, or just for me?',
      yes: 'Then this is for you. Keep the rest. You earned the night with me.',
      no: 'You walk in smelling like trouble and still no fun. I like trouble more.',
      yay: 'I like the heat. Let us ride. Roof. I ask one thing: fall well.',
      nah: 'Shy. Cute. Come back when you are not. After the roof.',
    },
  }
  passion(person('files/npc-club-a.glb', [-2.8, LEVEL.club, -4.1], 25, 'Dance'), 'say hi', P.clubA)
  passion(person('files/npc-club-b.glb', [0.4, LEVEL.club, -4.4], -50, 'Dance'), 'say hi', P.clubB)
  model('files/ball.glb', [0, LEVEL.club + 2.95, -4.2]).spin([0, 36, 0])
  passion(person('files/npc-bar-a.glb', [9.55, 0.11, 5.5], -65, 'Sit'), 'say hi', P.barA)
  passion(person('files/npc-bar-b.glb', [9.55, 0.05, 9.3], 60, 'Sit'), 'say hi', P.barB)
  passion(person('files/npc-bar-a.glb', [-5.9, LEVEL.deck + 0.1, -8.95], 15, 'Sit'), 'say hi', P.poolA)
  passion(person('files/npc-walk-b.glb', [3.1, LEVEL.deck, -5.2], 45, 'Dance'), 'say hi', P.poolB)
  passion(person('files/npc-club-b.glb', [4.3, LEVEL.deck, -4.1], -135, 'Dance'), 'say hi', P.roof)
  passion(person('files/npc-mix.glb', [5.15, LEVEL.vip, -7.2], 100), 'talk to your host', P.vipL)
  passion(person('files/npc-bar-b.glb', [1.95, LEVEL.tables + 0.05, -7.2], -90, 'Sit'), 'say hi', P.barA, 1.35)
  passion(person('files/npc-bar-a.glb', [1.95, LEVEL.tables + 0.05, -3.8], -90, 'Sit'), 'say hi', P.barB, 1.35)
  passion(person('files/npc-bar-b.glb', [-6.85, LEVEL.tables + 0.05, -4.2], -90, 'Sit'), 'say hi', P.poolA, 1.35)
  ;[[1.95, -7.2], [1.95, -3.8], [-6.85, -4.2]].map(([x, z]) => { made.cylinder({ at: spot([x, LEVEL.tables + 0.75, z]), size: [0.34, 0.07, 0.34], color: '#3a1830' }); made.cylinder({ at: spot([x, LEVEL.tables + 0.37, z]), size: [0.07, 0.74, 0.07], color: GOLD }) })
  passion(person('files/npc-bar-a.glb', [7.35, LEVEL.spa, -4], -90, 'Sit'), 'say hi', P.poolB)
  passion(person('files/npc-bar-b.glb', [-7.15, LEVEL.spa - 0.4, -10.22], 0, 'Sit'), 'say hi', P.poolA)
  passion(person('files/npc-bar-a.glb', [-0.35, LEVEL.pent - 0.4, -1.42], 180, 'Sit'), 'say hi', P.mix)
  passion(person('files/npc-bar-b.glb', [-7, LEVEL.vip + 0.05, -8.45], 180, 'Sit'), 'say hi', P.barB)
  passion(person('files/npc-bar-a.glb', [-3.1, LEVEL.vip + 0.05, -8.45], 180, 'Sit'), 'say hi', P.mix)
  const mixer = person('files/npc-mix.glb', [11, 0.05, 7.35], -90)
  passion(mixer, 'talk to the bartender', P.mix, 2.1)
  const adW = 512, adH = 128
  const adBoard = made.screen({
    at: spot([0.6, LEVEL.deck + 0.9, -9.3]),
    turn: [0, quarter, 0],
    size: [8, 1.82],
    pixels: [adW, adH],
    glow: 2.8,
    color: '#120e08',
  })
