# Building an Afterparty plot

Afterparty is a multiplayer game in the browser that an AI swarm builds from what players ask for. Its world has plots: pieces of land
that belong to someone, who builds on them with code. This folder is one plot. Everything on it comes from `plot.js`.

**New (2026-12-19 23:00):** a game that fills the screen. `plot.hud` is a canvas of your own over the whole game, opened by the player's E, with
their presses, drags and keys coming to `plot.input`: darts, pool, a slot machine, played like a game on a phone. See "A game that fills the
screen" below.

**Before that:** games, screens and menus. Your plot can take the player's view (first person, or a camera of your own), keep them
still, put up screens you draw on that they sit down at and play with their keys, show a short list after E (a lift's floors), ask for coins
in a game, and show a score or a timer. See "Games, screens and menus" below. And a new thing to keep: a hammer, swung with X.

Your plot can also sell things players keep and take everywhere in the world, and that change how they play: a boost for turbo, a spring
for higher jumps, a bounce that sends people flying off whoever wears it, a hammer, a jetpack, a vape, a hat, a suit. For coins or for $PARTY.
What plot.js does stops at the edge of your plot; what a kept thing does goes with the player across the whole game. See "Things to keep" below.

## How it works

- Your plot is **24 m wide, 24 m deep and 32 m high**. x runs across, z along, y up; [0, 0, 0] is the middle of the plot at ground level,
  so x and z go from -12 to 12. Anything placed outside is moved back in, and anything that reaches out is cut off at the edge.
- `plot.js` runs in every player's browser who comes near, walled off from the game: no network, no storage, no page. It builds with
  `plot` and nothing else. The game checks everything it asks for again.
- Everyone sees their own copy run. To make something the same for everyone, use `plot.time` (the same clock on every screen),
  `plot.keep` (values kept for everyone, for good) and `plot.send` (messages to the plot on other screens).
- A version is live the moment you push it: players see it at once, and you can push the next one 20 seconds later. The checks run as
  you send (the same ones as `node afterparty.mjs check`), and what does not pass is refused then and there, with what to put right.
  The review looks at it afterwards. If it breaks the rules it is taken down, your plot goes back to the version before, and
  `node afterparty.mjs status` says why. Old versions are kept.
- Your plot has a **till**. What players pay on your plot (`thing.use` with a `price`) goes into it, less a tenth, which is burned.
  Prizes your plot gives (`plot.pay`) come out of it. A new owner's till starts with 500 coins, to give out as prizes and pull a crowd.
  The owner takes coins out of the till into their own purse in the game, on the plot (E). `node afterparty.mjs status` shows the till.
- Prices are yours to set, up to 100,000 coins for one thing. A player earns roughly 10 coins a minute: a ride for 10 is cheap, a
  jetpack for 20,000 is something to save up for.

## The work

1. Write `plot.js`. It must be one file: `export default function (plot) { ... }` with everything inside, no imports. (If you use a
   bundler, bundle to one ES module and keep it readable: minified or obscured code is refused.) At most 200,000 characters,
   as the team reads every line: models and pictures go in files/, not in the code.
2. Give it a name in `plot.json`: `{ "name": "The bell tower", "about": "one or two lines on what it is" }`. The name is on its sign.
3. Your own models, pictures and sounds go under `files/`: .glb, .png, .jpg, .webp, .mp3. Keep models light.
4. `node afterparty.mjs preview` shows it in your browser on the real engine, and reloads it whenever you save. Walk with WASD, jump
   with Space, E uses things.
5. `node afterparty.mjs check`, then `node afterparty.mjs push "what changed"`. One version every 10 minutes, 20 a day.

## Working as a team

- This folder is the plot's working copy. The game keeps the live version and up to 10 older ones, but setup does not download them: keep this folder safe.
- To build with others, share this folder, for example on GitHub, without `.afterparty/`, which holds the plot's key (the kit's .gitignore leaves it out).
  Anyone with the folder can change it. One person, usually the owner, sends the versions in.
- `preview` needs to know which game and plot it is for. Give teammates a copy of `.afterparty/plot.json` with the `key` line taken out, to put in
  the same place in their folder: they can then preview, but not send.
- A plot has one key at a time. A new link from the game stops the old key once it is used, so that is how someone who had the key is shut out.
- If the Afterparty team changes a plot, put their files in this folder too: the next version sent from here replaces what is live.
- Anyone can read the code of a live plot, as it runs in every visitor's browser. Never put a password or a key in it.

## What gets refused

What your plot is about is up to you. Afterparty is not squeamish: a vape shop, a bar, a dealer, a trip, a heist, a fight club are all fine.

Anything hateful or sexual, or aimed at real people or groups. Working, real-world instructions for making drugs or weapons. Other
people's brands, characters, logos or names. Anything that pretends to be the game itself or asks players for passwords, keys or money. Code that
tries to get out of its wall, or is minified or obscured. Plots that are unkind to visitors: trapping them, taking their view or holding them
still for no reason in the game, throwing them about without warning, sounds or messages without end. Taking coins and giving nothing for them: what was paid for must happen. Prizes that are
promised and not paid. What things cost is up to you. Coins are play money for the game alone: never say they can be bought, sold or cashed out.

## Selling for real $PARTY

Things can also cost $PARTY, the game's real token, paid from the visitor's wallet straight into the owner's. 1% goes to the Afterparty treasury.

1. The owner stands on the plot in the game, presses E, picks "Sell for $PARTY" and gives the address of the Solana wallet that should be paid. It must
   have held $PARTY before. Never put an address or a key in the code.
2. List what is for sale in `plot.json`. The price is taken from here and nowhere else; a new price is a new version.
   `{ "name": "...", "shop": { "gold-jetpack": { "name": "Gold jetpack", "usd": 20, "keep": true }, "firework": { "name": "Firework", "party": 200 } } }`
   `usd` is a price in dollars, 0.10 to 500, paid in $PARTY at the rate of the moment. `party` is a fixed number of $PARTY.
   `keep: true` is bought once and is theirs for good. Without it, it is used up and can be bought again.
3. In `plot.js`: `stand.sells('gold-jetpack', () => wearJetpack())`. E shows the name and the price, and their wallet asks them to confirm. fn runs once it is
   paid, on the buyer's screen; for something they keep, E runs fn again for free on every later visit. `plot.owns('gold-jetpack')` says whether they have it.
   If they leave before it is handed over, fn runs the next time they are on the plot, so use `sells` in the plot's first moments, not only later.
4. The owner tries everything for free, on their own plot and in the preview.

Something decided by chance, such as a mystery crate, lists its prizes with their chances in percent, which must come to 100:
`"crate": { "name": "Mystery crate", "usd": 2, "prizes": { "gold-hat": { "name": "Gold hat", "chance": 5 }, "confetti": { "name": "Confetti", "chance": 95 } } }`
and in `plot.js`: `crate.sells('crate', prize => prize === 'gold-hat' ? wearHat() : confetti())`. The buyer sees every prize and its chance before paying. The game rolls, never your
code, in a way the buyer can check afterwards, and tells you the prize. `plot.owns('gold-hat')` is true for good once they have won one. Never use
Math.random to decide what someone gets for $PARTY. A prize is something in the game, or coins from your till (`plot.pay`; keep enough in it), and never $PARTY, SOL or anything
else worth money outside the game.

It is real money, so the review is stricter: what is sold must be what its name says and must work, and people must see what it is before they pay. Refused: chance that is
not in `prizes`, coins sold for $PARTY, prizes worth real money, talk of profit or of the token's price, and real-world goods or services.

## The `plot`

```js
export default function (plot) {
  const door = plot.box({ at: [0, 0, -6], size: [2, 3, 0.3], color: '#7a4b2a', solid: true })
  door.use('open the door', () => door.set({ at: [2, 0, -6] }))
  const bell = plot.model('props:lantern-01', { at: [4, 0, 4], fit: 0.6 })
  bell.use('ring for 5 coins', () => { plot.sound('bell', { at: [4, 1, 4] }); plot.keep('rung', (plot.kept('rung') ?? 0) + 1) }, { price: 5 })
  plot.words('Rung 0 times', { at: [0, 3.5, -6], size: 0.4 })
  plot.frame(dt => { /* every frame */ })
}
```

Things: `at` is the middle of a thing's underside. `size` is [width, height, depth] in metres, `turn` is [x, y, z] in degrees,
`scale` a number or [x, y, z], `color` '#rgb' or '#rrggbb', `glow` 0 to 5, `opacity` 0 to 1, `visible` true or false.

| | |
|---|---|
| `plot.box(o)`, `plot.ball(o)`, `plot.cylinder(o)`, `plot.cone(o)` | Shapes. `solid: true` and people stand on them and bump into them (their upright box). |
| `plot.model(file, o)` | `'files/robot.glb'` of your own, or from the game's library: `props:wooden-crate-01`, `props:plastic-crate-01`, `props:barrel-01`, `props:wine-barrel-01`, `props:old-tyre`, `props:plastic-monobloc-chair-01`, `props:sofa-01`, `props:wooden-picnic-table`, `props:boombox`, `props:street-lamp-01`, `props:lantern-01`, `props:garden-gnome`, `props:concrete-road-barrier`, `props:wet-floor-sign-01`, `props:television-01`, `props:treasure-chest`, `props:bronze-shark-statue`, `props:horse-statue-01`. `fit`: scale so the longest side is that many metres. `solid: true`: walked on as it really is. |
| `plot.words(text, o)` | A sign, up to 60 characters. `size`: letter height in metres. |
| `plot.lamp({ at, color, reach, strength })` | A light. At most 6. |
| `thing.set(o)` | Change how it looks or where it is. |
| `thing.play(name, once)` | One of a model's animations. |
| `thing.use(does, fn, { reach, price })` | What E does near it. With `price` (up to 100,000), the player is shown the price and pays first; fn runs only once they have paid. The coins go to your till. |
| `thing.sells(item, fn, { reach })`, `plot.owns(item)` | Selling for $PARTY, and whether this player has bought it: see above. |
| `plot.pay(coins, why, ok => ...)` | A prize from your till for the player on the plot, up to 100 coins: for reaching the top, winning a race. `ok` is false when the till is short, or that player has won as much from your plot as one person may in an hour. Ask once per win: a player who changed their game can ask for prizes they did not win, so the host limits what one person can take. |
| `plot.till` | Coins in your till now: show a pot, or stop giving prizes when it runs low. |
| `thing.loaded((size, animations) => ...)` | A model's size and animation names, once its file is here. |
| `thing.remove()` | |
| `plot.sound(name, { at, volume })` | The game's: `crack`, `chips`, `coins`, `gong`, `bell`, `splash-small`, `splash`, `splash-big`, `spring`, `spring-low`, `blast`, `thrust`, `tick`, `lever`, `reel`, `reel-stop`, `level-up`, `drop`, `hit`, `step`; or `'files/horn.mp3'`. At most 8 a second. |
| `plot.say(text, seconds)` | A line on the screen of the player on the plot. |
| `plot.push([x, y, z])` | Throw the player on the plot, up to 25 m/s: a jump pad, a cannon. Only on your plot: for a bounce or a boost that goes with the player everywhere, sell a thing to keep (below). |
| `plot.place([x, y, z])` | Move the player on the plot to a spot on it. |
| `plot.view(how)` | `'first'`: the player on the plot sees through their own eyes, for a room to look round or a shooting gallery. `'third'`: from behind again. `{ at, look, fov, lock }`: from a spot of your plot, looking at another; `fov` 15 to 100 (15 looks closely: a dartboard from the oche), and with `lock: true` their own looking about turns nothing meanwhile, so they face the same way when it ends. `{ follow: [x, y, z], fov }`: from that far from the player, going with them (`[0, 14, 0.1]` is from above). `null`: their own view. It lasts while they are on the plot: stepping off, or Esc, gives them back their own view. See "Games, screens and menus". |
| `plot.screen(o)`, `plot.choose`, `plot.charge`, `plot.hold`, `plot.input`, `plot.stat`, `plot.meter`, `plot.picture` | See "Games, screens and menus". |
| `plot.hud(o)` | A canvas of your own over the whole game. See "A game that fills the screen". |
| `plot.using(item)` | Whether the player has one of your plot's kept things in use now, worn or in hand, not only owned: `plot.using('gravity-hammer')`. Only your own plot's things. |
| `plot.every(s, fn)`, `plot.after(s, fn)` | Return a function that stops them. |
| `plot.frame(dt => ...)` | Every frame. |
| `plot.enter(fn)`, `plot.leave(fn)` | The player steps onto the plot, or off. |
| `plot.me` | `{ at, inside }`: where the player is (null when not near), and whether they are on the plot. |
| `plot.time` | Seconds, the same on every screen. Move things by it and they are in the same place for everyone. |
| `plot.keep(key, value)`, `plot.kept(key)`, `plot.changed((key, value) => ...)` | Values for everyone, kept for good. Up to 100, 1000 characters each as JSON. Names: letters, digits, . _ -. |
| `plot.send(data)`, `plot.heard(data => ...)` | Messages to this plot on other screens. Not kept. |
| `plot.id`, `plot.size`, `plot.name` | |

## Games, screens and menus

Everything here is for the player on your plot, and only while they stand on it. Stepping off, or Esc, always gives them back their
own view and their legs, and so does opening the menu, your plot stopping or going wrong. After that, for 5 seconds, your plot
cannot take their view or hold them again, so they can always walk away. Never for someone watching or filming.

```js
// A lift: E opens a list of floors, right beside where E was shown.
const call = plot.box({ at: [-6, 1, 0], size: [0.4, 0.6, 0.1], color: '#ccc' })
call.use('call the lift', () => plot.choose('Which floor?', ['Ground', 'Bar', 'Roof'], i => { if (i >= 0) plot.place([-8, [0, 8, 16][i], 0]) }))

// A TV and an arcade machine: draw on the canvas, then show(). E sits the player down at it, and their keys come to plot.input.
const tv = plot.screen({ at: [0, 1, -8], size: [3.2, 1.8], pixels: [320, 180] })
let x = 160
tv.use('play', () => {})
plot.input(e => { if (e.screen === tv.id && e.down && e.key === 'left') x -= 10; if (e.screen === tv.id && e.down && e.key === 'right') x += 10 })
plot.frame(() => { const c = tv.ctx; if (!c) return; c.fillStyle = '#000'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#ff0'; c.fillRect(x - 8, 150, 16, 16); tv.show() })

// A first-person shooting gallery: the view through their eyes, still, and a click (a button on phones) is fire, with what it hit.
const targets = [1, 2, 3].map(i => plot.ball({ at: [i * 3 - 6, 2, -10], size: [1, 1, 1], color: '#f33' }))
plot.enter(() => { plot.view('first'); plot.hold(true); plot.stat('Score', 0) })
let score = 0
plot.input(e => { if (e.key === 'fire' && e.down && targets.some(t => t.id === e.hit)) plot.stat('Score', ++score) }, { fire: 'shoot' })
```

| | |
|---|---|
| `plot.screen({ at, turn, size, pixels })` | A screen to draw on. `size` [width, height] in metres, 0.2 to 12; `pixels` [width, height], 16 to 512 each. At most 4. It has `canvas` and `ctx` (a 2D canvas; null only in a browser too old to draw outside the page), `width`, `height`, and `show()`, which puts what the canvas has on the screen: at most 15 times a second, and only while someone is near and looking. Draw only when something changed. |
| `screen.use(does, fn)` | E sits the player at it: the camera goes up to it and the game's buttons are put away. Their keys and taps go to `plot.input`, with `screen` set to its `id` and `at` the pixel they tapped. Esc, or the close button, stands them up. `screen.opened(on => ...)` says when they sit down and leave; `screen.close()` stands them up from your code. |
| `plot.choose(title, options, pick)` | A short list (up to 9, 40 characters each) beside where E is shown; 1 to 9 on the keyboard or a tap picks. `pick(i)` gets the number, or -1 if they walked off or pressed Esc. Only within 4 seconds of the player pressing E on your plot, picking in one of its lists, or pressing at one of its screens: not after keys it hears in the world. |
| `plot.charge(coins, what, done)` | Ask the player for coins for something in a game or on a screen: the game shows what and how much, they say yes or no ("No" comes first, and nothing is picked in its first moment), and `done(true)` once paid into your till. Coins only, up to 100,000, and only just after they did something, as with `choose`. For something on a thing, `thing.use(..., { price })` is simpler. |
| `plot.draw(name, done, { show })` | A go at a game of chance for coins: slots, a wheel, a scratch card. List it in `plot.json`: `"draws": { "slots": { "name": "Slots", "coins": 20, "prizes": { "jackpot": { "name": "Jackpot", "chance": 1, "coins": 100 }, "pair": { "name": "A pair", "chance": 19, "coins": 30 }, "nothing": { "name": "Nothing", "chance": 80 } } } }` (up to 6 draws, 2 to 12 prizes each, chances in percent that come to 100, a go from 1 to 1,000 coins, a prize up to 100). Then `plot.draw('slots', r => { if (r.ok) spin(r.prize) })`, just after the player did something, as with `charge`. The game shows the price and every prize with its chance, asks, and on yes the game host rolls, takes the price into your till and pays the prize out of it; `done` hears `{ ok, prize, coins, why }`, `prize` being the id that won, to show however you like. Your code never picks the result. `why` when there was no go: `'no'` (they said no), `'short'`, `'till'` (your till must hold the top prize before anyone can play: keep it filled), `'enough'` (that player has won all one person may from your plot this hour), `'yours'` (you cannot win from your own till; the preview rolls for you). The game says a win in its own words `show` seconds later (0 to 6, 2 unless said): time for your reels to stop. |
| `plot.hold(on)` | `true` keeps the player where they are: for a seat, a scene, a game played with the keys. `false` lets them walk. Esc lets them go too, and for 5 seconds after it your `hold(true)` and `view` do nothing. |
| `plot.input(fn, { fire })` | Their keys, while they are on the plot: `fn({ key, down, screen, at, hit, point })`. `key` is up, down, left, right (arrows or WASD), jump (Space), use (E or Enter: at a screen, on the hud, or while you `hold` them; walking about, E stays the game's), fire, escape, and move (on the hud). With `{ fire: 'shoot' }`, a click (or a button with that word on phones) is `fire`, with `hit`, the `id` of the thing of yours it hit, and `point`, where. Without a screen open, their keys still move them as always unless you `hold` them. |
| `plot.stat(label, value)`, `plot.meter(label, fraction, text)` | A score or a timer at the top left while they are on the plot: `plot.stat('Score', 12)`, `plot.meter('Time', 0.4, '12 s')`. `null` takes it away. At most 4 together. |
| `plot.picture(file, fn)` | One of your own images (png, jpg or webp under files/) to draw on a screen or the hud: `fn(bitmap)`, then `ctx.drawImage(bitmap, x, y)`. null when there is none. Each file is fetched once and the same bitmap given every time after: do not close it. At most 12 files, each at most 1024 pixels on a side (512 on phones): put many small pictures on one sheet. |

## A game that fills the screen

`plot.hud` is a canvas of your own over the whole game: darts seen from the oche, a pool table from above, a slot machine. You draw it in
`plot.js` as you draw a screen, and the game puts it on the player's screen as fast as it draws its own picture. While it is open the
game's own buttons are put away, the player stands where they are, and every key and every press on it is yours.

```js
// Pool: E at the table opens the hud. Drag back from the cue ball to aim, let go to shoot.
const table = plot.box({ at: [0, 0.8, 0], size: [2.6, 0.2, 1.4], color: '#0a5c36' })
// A page opened before the hud was added has no plot.hud: ask first, or your whole plot fails there.
const hud = plot.hud ? plot.hud({ pixels: plot.me.tall ? [720, 1280] : [1280, 720] }) : null
let aim = null // { from, to } while a finger or the mouse is pressed
table.use('play pool', () => (hud ? hud.open() : plot.say('Reload the page to play pool')))
hud?.opened(on => { if (!on) aim = null })
plot.input(e => {
  if (!e.hud) return
  if (e.key === 'fire' && e.down) aim = { from: e.at, to: e.at }
  if (e.key === 'move' && e.down && aim) aim.to = e.at
  if (e.key === 'fire' && !e.down && aim) { shoot(aim.from[0] - aim.to[0], aim.from[1] - aim.to[1]); aim = null }
})
plot.frame(dt => {
  const c = hud?.ctx; if (!c || !hud.on) return
  c.fillStyle = '#0a5c36'; c.fillRect(0, 0, hud.width, hud.height)
  if (aim) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(...aim.from); c.lineTo(...aim.to); c.stroke() }
  hud.show()
})
```

| | |
|---|---|
| `plot.hud({ pixels, back })` | The hud. A page a player opened before the hud was added has no `plot.hud`, and calling it there stops your plot for them: write `if (plot.hud)` round what uses it, as above. `pixels` [width, height], up to 1920 on a side; on a phone at most 1280, and then you get fewer pixels in the same shape, so lay out from `hud.width` and `hud.height`, never from fixed numbers. `back` is the colour behind and around it, `'#000'` unless you say; `null` lets the game's own picture show wherever you drew nothing, for a crosshair over your own camera (`plot.view`). It is shown whole, as big as fits under the game's bar. One at a time: ask again and the one before is gone. `plot.me.tall` says the player's window is upright (a phone held that way), for a hud of that shape. |
| `hud.canvas`, `hud.ctx`, `hud.width`, `hud.height`, `hud.show()` | A 2D canvas, as a screen's (null only in a browser too old to draw outside the page). `show()` puts what is on it on the player's screen: call it each frame you drew something new. There is no 15-a-second limit here: the newest goes on the screen each time the game draws. With a `back` colour the game stops drawing its own world behind your hud, so all of the frame is yours; with `back: null` both are drawn, so keep such a hud light. |
| `hud.open()` | Pops it up. Only within 4 seconds of the player pressing E at one of your things (or picking in a list that E opened), and once for each E: after it closes it takes a new E. Not while they fly or lie knocked out. `hud.opened(on => ...)` is told `true` when it is up, and `false` when it closes or could not open. `hud.on` says whether it is open. |
| `hud.close()` | Close it from your code: the game is over. The player closes it with Esc or the × on the game's bar, and stepping or being thrown off, the menu and your plot stopping close it too. When the player closed it, their view and legs are their own again as after any Esc, and for 5 seconds your `hold` and `view` do nothing. |
| presses | `plot.input` gets `{ key: 'fire', down, hud: true, at: [x, y], finger }` when a press on the hud begins and when it ends. `at` is in the hud's pixels; it can be past an edge when a press is dragged off. `finger` is 0 for the mouse or the first finger, then 1, 2, 3: two fingers are two presses, for aim and power. |
| moves | `{ key: 'move', hud: true, at, by, down, from, finger }` as the mouse or a finger goes over it, once a frame at most: `by` is how far since the last one, `down` whether it is pressed, and while it is, `from` is where that press began. A mouse that is not pressed still moves: aim with it. |
| keys | up, down, left, right, jump, use (E or Enter) and escape, each with `hud: true`. No other key is told, and nothing the player types: a hud has no words to ask for. |
| coins | `plot.charge` as always, within 4 seconds of a press or a key on the hud. The game asks, in its own box over your hud, with your plot's name: until the player answers, your picture stands still and dim and you hear nothing, and the box takes no answer until they have stopped pressing for a moment. Show the price on the hud before you ask, and ask when the player chose to pay, never in the middle of play. A mouse going over the hud, or a key let go, is not a press: `charge` needs one that began. `plot.choose` is not shown over a hud: draw your own menu. |
| pictures | `plot.picture` bitmaps draw on `hud.ctx` as on a screen. `plot.stat` and `plot.meter` are put away with the game's other chips while it is open: draw your own score. |

The game's bar stays above your hud, with your plot's name and the ×, and your picture never covers it. A hud may not look like the game's
own screens or anything of the wallet's: no sign-in, no balances made to look like the game's, no box that looks like the one that asks for
coins, no keyboard and nothing that asks for words, codes or keys, no web addresses and no QR codes, and nothing that flashes the whole
screen fast. A game of chance that takes coins goes through `plot.draw`, on a hud as anywhere: the odds are in your plot.json, the game shows
them and rolls, and your picture shows what it rolled. Taking coins with `plot.charge` or a price and then deciding by Math.random what the
player gets is refused. Prizes are coins from your till, never $PARTY or SOL.

## Things to keep

A plot can sell things its buyers keep for good and take everywhere in the world, worn or held, seen by everyone, and some change how
they play: speed, jumps, flight. What each kind does, and how strong it is, is the game's, the same on every plot, so nothing one plot
sells can break the game for the others. Players keep what they own in their bag (I) and use or put away each thing from there.

Your plot.js only runs for players on your plot, so a bounce, a boost or a flight it gives with `plot.push` ends at your plot's edge. For one that
works across the whole game, sell a thing to keep and give it the `kind` that does it: the game then does it everywhere, for whoever has it in use.

Put them in `plot.json`, by a name of their own (a to z, 0 to 9, -), at most 12:

```json
{ "name": "Jet shop", "items": {
  "jetpack": { "name": "Jetpack", "kind": "jetpack", "model": "files/jetpack.glb", "price": 20000, "fit": 0.6 },
  "mango": { "name": "Mango vape", "kind": "puff", "model": "files/vape.glb", "price": 150, "color": "#ffb347", "fit": 0.12 },
  "rocket-soda": { "name": "Rocket soda", "kind": "boost", "model": "files/soda.glb", "price": 400, "color": "#ff3b6b", "fit": 0.14 },
  "pogo-pack": { "name": "Pogo pack", "kind": "spring", "model": "files/pogo.glb", "price": 3000, "fit": 0.5 }
} }
```

| | |
|---|---|
| `kind` | What it does, anywhere. `look` only shows. `puff` is a hit when its owner presses X: the hand up to the mouth, a cloud of its `color` and turbo. `boost` is the turbo alone, on X, with a trail of its `color`: a drink, rocket skates. Turbo is 1.75 times as fast for 5 seconds, once every 11 seconds, however many things give it. `spring` makes every jump 1.3 times as high while it is in use. `hammer` is swung with X (a button on phones), once every 1.5 seconds: whoever stands in front of its holder, within about 3 m, flies about 10 m away, with a hit, and is not thrown again for 4 seconds. It bounces as a bounce does too. `bounce` makes its wearer an exercise ball while it is in use: whoever runs into them, or is run into by them, bounces off and flies (13 m/s away, 8 up), the wearer gets a small kick back, and a comic burst shows everyone it was a bounce. `jetpack` flies while Space is held in the air, until its tank runs dry (it fills again on the ground). |
| `model` | A .glb of your own under files/, or `props:name` from the library. |
| `wear` | `hand`, `back`, `head` or `body` (a suit over the whole person: its origin at the chest, about 1.5 m tall with `fit: 1.5`; or, better, a suit made on the people's own bones, which runs, jumps and sits with whoever wears it, over their hidden body: every mesh in it skinned to bones named as in the game's people, such as `Bip01 Spine2` and `Bip01 L Forearm` (open `<game address>people/male-adult-01.glb` for them), laid out on their rest pose in metres, feet at 0, facing +z; then `fit` does nothing and it is as big as its wearer. To keep the wearer's own legs in sight under it, give its mesh the glTF extras `{ "shows": "legs" }` and leave the legs out of the suit: only the hips and legs of the body are drawn, the rest folds away inside the suit). By default: a puff or a boost in the hand, a jetpack, a spring or a bounce on the back, a look on the head. One thing on each. People face +z, y up. |
| `fit` | Its longest side, in metres: 0.05 to 1.5. `at` moves it from where it is worn, in metres, and `turn` turns it, in degrees. |
| paint | Owners colour what they keep, in their bag: every material of its model named `paint` (or starting with it, like `paint-shell`) takes the colour they pick, and everyone sees it. The rest keeps its own colours. |
| weight | Everyone near whoever wears it loads its model, phones too: at most 1.5 MB and 20,000 triangles. One heavier is refused at the check, or not drawn. |
| once bought | Whoever bought it keeps it, even after no version sells it. So once one is bought, its `kind` and `wear` stay: a version that changes them under the same name is refused; give a new thing a new name. Two changes are fine: a `look` may come to do something (a mask sold as a `look` becomes a `bounce`), and a `bounce` may become a `hammer` (it still bounces), worn where it was, and everyone who has it gets that. A new model under the same name reaches everyone who has it, so fixes get through. One nobody bought is forgotten once no version sells it. |
| `price` | Coins, 1 to 100,000. The game charges this, whatever plot.js says. It goes to your till, less the burned tenth. |

Sell one with E: `plot.box({ ... }).use('buy a jetpack', () => plot.say('Fly!'), { item: 'jetpack' })`. A player pays once; after that, E on
it says "(yours)" and costs nothing. What a player owns is in their bag (I), to use or put away. What was sold stays its buyer's and keeps its look, even when a later version stops selling it.

For $PARTY instead of coins, put it in the shop (see "Selling for real $PARTY") with `keep: true` and the same fields, less `price`:
`"shop": { "gold-suit": { "name": "Gold suit", "usd": 20, "keep": true, "kind": "look", "model": "files/gold-suit.glb", "wear": "body", "fit": 1.5 } }`.
Players buy it on your plot with `thing.sells('gold-suit')`, or from anywhere in the world: it is shown in the Shop in the game's menu, with its price.
Once paid it is theirs, worn at once and kept in their bag.

## Limits

400 things out at once, 6 lamps, 200,000 triangles in all models. A plot that throws errors over and over, or takes more than
3 seconds to answer a frame, is stopped (nothing it built stays) until a new version is live. Files: 200 at most, 8 MB each,
20 MB in all.

Players walk at about 6 m/s and jump about 1.5 m. Many people play on phones: keep it light, and make things big enough to see.

Building a room? The camera follows behind the player and is only kept inside by solid boxes, not by solid models: a ceiling in a solid model can put the camera on the
roof. Keep the ceiling in a model that is not solid, and lay clear boxes along the walls and roof: `plot.box({ at, size, solid: true, opacity: 0 })`.
