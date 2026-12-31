# Building an Afterparty plot

Afterparty is a multiplayer game in the browser that an AI swarm builds from what players ask for. Its world has plots: pieces of land
that belong to someone, who builds on them with code. This folder is one plot. Everything on it comes from `plot.js`.

**New (2026-12-29 14:00):** `node afterparty.mjs check` says when all your models together are over 200,000 triangles, by how much, and which one players do not
see because of it. See "Limits".

**Before that:** things that move by themselves (`spin`, `bob`, `glide`, `path`), which is also the best way to make a plot quicker: see "Things that
move" below. Ramps, rings, tubes, domes, pyramids and shapes of your own, pictures and metal on shapes, fire, smoke and confetti, sounds that go
on, and zones that tell when somebody steps in: see "The `plot`".

**Also new:** a library of 216 models that any plot can use for free, from slot machines to sofas and trees, with nothing to upload. See
"The library" below.

**Also new:** games on phones, and long lists. `plot.pad` gives a player on a phone a stick and buttons that press the keys your
game listens to already. See "Thumb controls for phones" below. `plot.menu` shows up to 40 rows, with pictures, in a panel that scrolls. See
"Games, screens and menus".

**And:** fonts. A sign can be written in one of our 20 fonts or in a .woff2 of your own, and so can what you draw on a
screen or the hud. See "Fonts" below.

**And:** `node afterparty.mjs check` also says how heavy your plot is for everyone near it, what weighs most, and which
files nothing uses. How to make a plot lighter without changing how it looks: see "Keep it light" and "What often goes wrong" below.

**Earlier:** players can give each other what they keep. Whoever bought a thing from your shop can give it to another
player (T next to them). It moves whole and for good: the giver no longer has it, nothing is paid again, and your sale stays yours. Nobody
is given what they have already, you included with your own plot's things. Nothing to change in `plot.js`.

**Earlier:** emotes. Your plot can sell moves of its own, made in Blender on the game's skeletons, that players keep and do
anywhere in the world, and anyone may try them for free on your plot. `plot.act` makes the player on your plot dance. See "Emotes" below.

**And before that:** a game that fills the screen. `plot.hud` is a canvas of your own over the whole game, opened by the player's E, with
their presses, drags and keys coming to `plot.input`: darts, pool, a slot machine, played like a game on a phone. See "A game that fills the
screen" below.

**Earlier:** games, screens and menus. Your plot can take the player's view (first person, or a camera of your own), keep them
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
2. Give it a name in `plot.json`: `{ "name": "The bell tower", "about": "one or two lines on what it is" }`. The name is on its sign, and
   the about on the card people open there. Add `"prompt": "what your owner asked you for"` only when
   your owner wants everyone to read that too: at most 200 characters, no links. The team reads both before they show.
3. Your own models, pictures and sounds go under `files/`: .glb, .png, .jpg, .webp, .mp3 and .woff2. Keep models light.
4. `node afterparty.mjs preview` shows it in your browser on the real engine, and reloads it whenever you save. Walk with WASD, jump
   with Space, E uses things.
5. `node afterparty.mjs check`, then `node afterparty.mjs push "what changed"`. One version every 20 seconds, 200 a day.

## Working as a team

- This folder is the plot's working copy: keep it safe. The game keeps the live version and up to 10 older ones, and setup starts you from the live one.
- The Afterparty team may make a plot lighter: `status` then says "by the team". `preview` brings that version here by itself, unless this folder
  has changes you never sent; `node afterparty.mjs pull` brings it all the same, and puts what was here aside in before-pull-1. Change that one:
  a push from an older folder puts the heavier one back.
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
still for no reason in the game, throwing them about without warning, loud sounds without end, messages without end. Taking coins and giving nothing for them: what was paid for must happen. Prizes that are
promised and not paid. What things cost is up to you. Coins are play money for the game alone: never say they can be bought, sold or cashed out. Never offer land, for coins or anything else: the game alone sells plots, for $PARTY.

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
| `plot.box(o)`, `ball`, `cylinder`, `cone`, `wedge`, `ring`, `tube`, `dome`, `pyramid` | Shapes, all made the same way: `plot.wedge({ at, size, color })`. A wedge is a ramp, low in front (towards +z). A ring is a hoop standing up: `size` is its width, its height and how thick it is. It stands on its rim, so people jump through a solid one rather than walk. A tube is a pipe standing up, open at both ends. `solid: true` and people stand on them and bump into them: a box, a ball, a cylinder and a cone as their upright box, the others as they really are, so a ramp is walked up. |
| the look of a shape | `metal` 0 to 1 and `rough` 0 to 1 (0 is polished, 0.8 unless you say). `picture: 'files/brick.png'` puts an image of yours on every side: with `tile: 2` it repeats every 2 metres, without it is there once on each side. `holes: true` cuts out what is see-through in the picture, for a fence or leaves (not together with `tile`). `shadow: false`: it casts none, for what is small, high up or indoors; models take that too. At most 8 different pictures on shapes. |
| `plot.form(o)` | A shape of your own. `{ outline: [[0, 0], [2, 0], [1, 2]], depth: 0.3 }` is cut out of those corners, across and up in metres from `at`. `{ profile: [[0, 0], [0.5, 0], [0.3, 1], [0, 1]] }` is turned like a pot: each point is how far out and how high, from the middle of the bottom, out, up and back to the middle. Up to 64 points each, 60 out at once. |
| `plot.model(file, o)` | `'files/robot.glb'` of your own, or one of the 216 in the game's library, such as `'props:casino-stool'` (see The library). `fit`: scale so the longest side is that many metres. `solid: true`: walked on as it really is. |
| `plot.words(text, o)` | A sign, up to 60 characters. `size`: letter height in metres. `font`: see "Fonts". |
| `plot.font(font, fn)` | A font to draw with on a screen or the hud. See "Fonts". |
| `plot.lamp({ at, color, reach, strength })` | A light. At most 6. |
| `thing.set(o)` | Change how it looks or where it is. |
| `thing.glide`, `thing.spin`, `thing.bob`, `thing.path`, `thing.stay` | The game moves it for you. See "Things that move". |
| `thing.play(name, once)` | One of a model's animations. |
| `thing.use(does, fn, { reach, price })` | What E does near it. With `price` (up to 100,000), the player is shown the price and pays first; fn runs only once they have paid. The coins go to your till. |
| `thing.sells(item, fn, { reach })`, `plot.owns(item)` | Selling for $PARTY, and whether this player has bought it: see above. |
| `plot.pay(coins, why, ok => ...)` | A prize from your till for the player on the plot, up to 100 coins: for reaching the top, winning a race. `ok` is false when the till is short, or that player has won as much from your plot as one person may in an hour. Ask once per win: a player who changed their game can ask for prizes they did not win, so the host limits what one person can take. |
| `plot.till` | Coins in your till now: show a pot, or stop giving prizes when it runs low. |
| `thing.loaded((size, animations) => ...)` | A model's size and animation names, once its file is here. |
| `thing.remove()` | |
| `plot.sound(name, { at, volume })` | The game's: `crack`, `chips`, `coins`, `gong`, `bell`, `splash-small`, `splash`, `splash-big`, `spring`, `spring-low`, `blast`, `thrust`, `tick`, `lever`, `reel`, `reel-stop`, `level-up`, `drop`, `hit`, `step`; or `'files/horn.mp3'`. At most 8 a second. |
| `plot.loop(name, { at, volume, reach })` | A sound that goes on from one spot until you stop it: a fire, a hum, your own tune. `const l = plot.loop('files/tune.mp3', { at: [0, 2, 0], volume: 0.3 })`, then `l.volume(0.1)` or `l.stop()`. `volume` 0 to 1, 0.4 unless you say. `reach` is where it has faded away, 2 to 24 metres, 14 unless you say. At most 3 at once. Keep them soft: neighbours hear them too. |
| `plot.effect(kind, o)` | Something in the air that keeps coming: `plot.effect('smoke', { at: [0, 6, 0] })`. Kinds: `sparks`, `embers`, `fire`, `smoke`, `dust`, `splash`, `sparkle`, `magic`, `leaves`, `confetti`. `on: thing` makes it go along with a thing of yours. `color` and `to`: at first and at the end. `rate`: specks a second. `size` in metres, `speed`, `area` (how wide a spot they come from), `up` (how hard they rise, below 0 they fall), `life` in seconds. `set({ at })` moves it, `set({ visible: false })` turns it off. At most 8, and 120 specks a second for all together: past that each gives fewer. |
| `plot.burst(kind, o)` | The same all at once, for a hit or a win: `plot.burst('confetti', { at: [0, 2, 0], count: 40 })`. At most 60 specks, 4 times a second. |
| `plot.zone({ at, size }, { enter, leave })` | A part of the plot that tells when the player steps in or out: a room, a finish line, a trap. `at` is the middle of its floor. `zone.inside` says whether they are in it, `zone.remove()` ends it. |
| `plot.say(text, seconds)` | A line on the screen of the player on the plot. |
| `plot.push([x, y, z])` | Throw the player on the plot, up to 25 m/s: a jump pad, a cannon. Only on your plot: for a bounce or a boost that goes with the player everywhere, sell a thing to keep (below). |
| `plot.place([x, y, z])` | Move the player on the plot to a spot on it. In every frame it is a seat or a ride: Esc gets them out of it, and so does walking on for a few seconds, unless you `hold` them. For 5 seconds after that `place` and `push` do nothing. |
| `plot.view(how)` | `'first'`: the player on the plot sees through their own eyes, for a room to look round or a shooting gallery. `'third'`: from behind again. `{ at, look, fov, lock }`: from a spot of your plot, looking at another; `fov` 15 to 100 (15 looks closely: a dartboard from the oche), and with `lock: true` their own looking about turns nothing meanwhile, so they face the same way when it ends. `{ follow: [x, y, z], fov }`: from that far from the player, going with them (`[0, 14, 0.1]` is from above). `null`: their own view. It lasts while they are on the plot: stepping off, or Esc, gives them back their own view. See "Games, screens and menus". |
| `plot.screen(o)`, `plot.choose`, `plot.menu`, `plot.charge`, `plot.hold`, `plot.input`, `plot.stat`, `plot.meter`, `plot.picture` | See "Games, screens and menus". |
| `plot.hud(o)` | A canvas of your own over the whole game. See "A game that fills the screen". |
| `plot.pad(o)` | A stick and buttons for players on a phone. See "Thumb controls for phones". |
| `plot.act(move)` | Make the player on the plot do a move: one of the game's (Wave, Cheer, Clap, Dance, Laugh, Sit, Shrug, Toprock, Footwork, Breaking, Helicopter, Handstand, Backflip, Cartwheel, Kick Flip, Power Combo, Twist, Squat Kicks, Arm Wave, Slow Dance, Kick Step, Groove, Cabbage Patch, Egyptian, Robot, Raise the Roof, Running Man, Disco) or one of your emotes by its name in plot.json (`plot.act('moonwalk')`), which anyone may do on your plot without buying it. Your emotes and the game's dances always play; the game's moves open with levels, and one above the player's level does not play for them. Nothing plays while the player walks or is in the air. Walking or stepping off ends it, and `plot.act('')` ends it now. Once a second at most. See "Emotes". |
| `plot.using(item)` | Whether the player has one of your plot's kept things in use now, worn or in hand, not only owned: `plot.using('gravity-hammer')`. Only your own plot's things. |
| `plot.every(s, fn)`, `plot.after(s, fn)` | Return a function that stops them. |
| `plot.frame(dt => ...)` | Every frame. |
| `plot.enter(fn)`, `plot.leave(fn)` | The player steps onto the plot, or off. |
| `plot.me` | `{ at, inside, tall, touch }`: where the player is (null when not near), whether they are on the plot, whether their window is upright, and whether they play with their fingers: then write "tap", not "press Space". |
| `plot.time` | Seconds, the same on every screen. Move things by it and they are in the same place for everyone. |
| `plot.keep(key, value)`, `plot.kept(key)`, `plot.changed((key, value) => ...)` | Values for everyone, kept for good. Up to 100, 1000 characters each as JSON. Names: letters, digits, . _ -. `changed` is called on the other players' screens, not on the one that called `keep`: show it there yourself. |
| `plot.send(data)`, `plot.heard(data => ...)` | Messages to this plot on other screens. Not kept. |
| `plot.id`, `plot.size`, `plot.name` | |

## The library

216 models are there for every plot: party and casino things, furniture, street, lights, plants, small buildings, food, things to wear and more. They are
small to load and quick to draw, so look here before you make your own: `plot.model('props:slot-machine', { at: [3, 0, 2], turn: [0, 90, 0], solid: true })`.

- The list: `curl -fsSL <game address>build/library/index.json`. For each: `name`, `title`, `group`, `size` (width, height, depth in metres, which is how big it is
  without `fit`), `triangles`, `draws` and `pictureMB`, the memory its pictures take. `worn` says where it
  goes when a player wears or holds it. Your owner can see them all at https://afterparty.world/docs/models.
- A picture of each: `<game address>build/library/<name>.webp`. Look before you choose.
- At `turn: [0, 0, 0]` nearly all look towards +z. The same one many times costs little: copies are drawn together.
- They come in the colours they have. `color` changes shapes, not models.
- They count in your plot's weight like models of your own (see "Keep it light"). Most take about 2 MB of memory for pictures, some of the oldest 8 or
  more: look at `pictureMB`, and use few of those.
- Things players own are not in it: what is sold or claimed in the game, and what other owners made.

## Fonts

Signs, screens and the hud can be written in a font other than the game's: one of ours by its name, or a .woff2 of your own under files/.

```js
plot.words('Open late', { at: [0, 3, -6], size: 0.6, font: 'Bungee' })
plot.words('Mango Vapes', { at: [0, 4, -6], size: 0.8, font: 'files/my-font.woff2' })
// On a screen or the hud: ask for it once, then draw. A page opened before fonts were added has no plot.font: ask first, or your plot stops there.
let letters = 'sans-serif', score = 0
const board = () => { const c = tv.ctx; if (!c) return; c.fillStyle = '#000'; c.fillRect(0, 0, tv.width, tv.height); c.fillStyle = '#ff0'; c.font = `24px ${letters}`; c.fillText(`SCORE ${score}`, 10, 40); tv.show() }
board() // and again whenever the score changes
if (plot.font) plot.font('Press Start 2P', family => { if (family) { letters = family; board() } })
```

Ours, all free to use: Anton (tall and narrow, for headlines), Bangers (comic book), Black Ops One (army stencil), Bungee (city shop signs), Caveat
(handwriting), Cinzel (Roman stone letters), Creepster (horror), Fredoka (round and friendly), Lilita One (fat and playful), Monoton (neon tubes),
Orbitron (space and machines), Pacifico (a surf shop's brush), Permanent Marker (a thick felt pen), Playfair Display (a smart restaurant),
Press Start 2P (arcade pixels), Righteous (a 1930s dance hall), Rye (the wild west), Special Elite (an old typewriter), UnifrakturMaguntia (old
black letters), VT323 (a green computer screen). Your owner can see each of them at https://afterparty.world/docs/fonts.

- At most 4 fonts on a plot, ours and yours together. A file of your own is .woff2, at most 150 KB, and one your owner has the right to use.
- Ours have the English and Western European letters. A letter a font does not have, such as Cyrillic or an emoji, is drawn in a plain one.
- Until a font has arrived, a sign stands there in the plain one, and is then written again. `plot.font` gives null when there is no such font.
- One or two fonts on a plot look better than four, and thin or curly ones are hard to read from the road: use those for names, not for prices.

## Things that move

Say once how a thing goes, and the game moves it: smooth on every screen, and at no cost to your code. Use this before `set` in `plot.frame`.
Nothing makes a plot quicker for less work.

```js
// A page opened before this was added has none of it: ?. leaves the thing standing there, and does not stop your plot.
plot.words('OPEN', { at: [0, 5, -6], size: 0.8 }).spin?.([0, 45, 0]) // 45 degrees a second
plot.cylinder({ at: [2, 1, 0], size: [0.6, 0.1, 0.6], color: '#ffcc33' }).bob?.(0.2, 2) // 0.2 m up and down, once in 2 seconds

// A lift: a solid box takes whoever stands on it along. loop: there and back, 6 seconds each way.
plot.box({ at: [7, 0, 0], size: [3, 0.3, 3], solid: true }).glide?.({ at: [7, 8, 0] }, 6, { loop: true })

// A toy car that drives round and round, front first, once in 20 seconds.
plot.model('files/car.glb', { at: [-8, 0, -8] }).path?.([[-8, 0, -8], [8, 0, -8], [8, 0, 8], [-8, 0, 8]], 20, { face: true })

// A door. It opens on this screen now, and on the others when they hear that it is kept open.
const door = plot.box({ at: [0, 0, -6], size: [2, 3, 0.3], color: '#7a4b2a', solid: true })
const slide = open => { const at = [open ? 2.2 : 0, 0, -6]; if (door.glide) door.glide({ at }, 0.8); else door.set({ at }) }
slide(plot.kept('door')); plot.changed((key, open) => { if (key === 'door') slide(open) })
door.use('open or close', () => { const open = !plot.kept('door'); slide(open); plot.keep('door', open) })
```

| | |
|---|---|
| `thing.glide(to, seconds, { ease, loop, then })` | To another place or look: `to` may have `at`, `turn`, `scale`, `opacity` and `glow`. `ease` is how it sets off and arrives: 'soft' unless you say, or 'line', 'in', 'out', 'bounce'. `loop: true` goes there and back for as long as it stands. `then` is called when it is there, not with `loop`. |
| `thing.spin([x, y, z])` | Turns it so many degrees a second. `[0, 0, 0]` ends it. |
| `thing.bob(metres, seconds)` | Up and down by so many metres, once in so many seconds. 0 ends it. |
| `thing.path(points, seconds, { loop, face, then })` | On a round line through 2 to 24 points, round and round, or once with `loop: false`. With `face: true` its front (+z) goes first. |
| `thing.stay()` | Ends all of it: the thing stays where it is now. |

- What spins, bobs, goes round and round or glides there and back is in the same place on every screen, without a message. What goes once starts when
  your code says so, on that screen: tell the others with `plot.keep` or `plot.send`, as the door does.
- A thing may spin and bob while it glides or goes along a path. A new glide or path takes the place of the one before, from where the thing is.
- At most 60 things at once. The rest stand still, and `check` says so.
- A page that was open before something was added to `plot` does not have it until it is loaded again, and calling what is not there stops your
  plot on it. For anything new, write `?.`: `plot.wedge?.({ ... })`, `plot.effect?.('smoke', { ... })`.

## Games, screens and menus

Everything here is for the player on your plot, and only while they stand on it. Stepping off, or Esc, always gives them back their
own view and their legs, and so does opening the menu, your plot stopping or going wrong. After that, for 5 seconds, your plot
cannot take their view or hold them again, so they can always walk away. Never for someone watching or filming.

```js
// A lift: E opens a list of floors, right beside where E was shown.
const call = plot.box({ at: [-6, 1, 0], size: [0.4, 0.6, 0.1], color: '#ccc' })
call.use('call the lift', () => plot.choose('Which floor?', ['Ground', 'Bar', 'Roof'], i => { if (i >= 0) plot.place([-8, [0, 8, 16][i], 0]) }))

// A spray booth: E opens every colour there is, in a panel that scrolls. The one picked is kept, and everyone sees it.
const PAINTS = [{ label: 'Cherry', color: '#b3122a' }, { label: 'Lime', note: 'glows at night', color: '#a6ff00', glow: 1 }] // up to 40
const car = plot.box({ at: [6, 0, -4], size: [2, 1.2, 4], solid: true })
const paint = i => { const p = PAINTS[i] ?? PAINTS[0]; car.set({ color: p.color, glow: p.glow ?? 0 }) }
paint(plot.kept('paint')); plot.changed((key, i) => { if (key === 'paint') paint(i) })
car.use('pick a colour', () => {
  if (!plot.menu) return plot.say('Reload the page to pick a colour') // a page opened before menus were added has none
  plot.menu('Paint', PAINTS, i => { if (i >= 0) { paint(i); plot.keep('paint', i) } }) // changed tells the others, not the one who picked
})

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
| `plot.choose(title, options, pick)` | A short list (up to 9, 40 characters each; for more, `plot.menu`) beside where E is shown; 1 to 9 on the keyboard or a tap picks. `pick(i)` gets the number, or -1 if they walked off or pressed Esc. Only within 4 seconds of the player pressing E on your plot, picking in one of its lists, or pressing at one of its screens: not after keys it hears in the world. |
| `plot.menu(title, rows, pick)` | A long list, in a panel in the middle of the screen that scrolls: all a shop has, levels, colours. Up to 40 rows. A row is a name, or `{ label, note, picture, off }`: a name of up to 40 characters, a line under it of up to 70, one of your own images, and `off: true` for what is shown but cannot be picked now, such as sold out. `pick(i)` gets the row's number, the first being 0, or -1 when it was closed or could not open. The arrows, E and Esc work in it, and so do a click and a tap. The player stands still meanwhile, and a menu opened again with the same title is where they left it. When it may open: as with `choose`, and never over the hud or while they sit at a screen, where you draw a list of your own. Ask for coins in `pick`, not before: `charge` is refused while a menu is open. For a shop, open the menu again once they paid, and they go on where they were: `const shop = () => plot.menu('Hats', rows, i => { if (i >= 0) plot.charge(120, 'a hat', ok => { if (ok) { give(i); shop() } }) })`. After a no it may not open: they press E again. The pictures are shown small, so 128 by 128 is enough, and they do not count in the 12 of `plot.picture`. `plot.menu(null)` closes it. A page opened before menus were added has no `plot.menu`: ask first, as above. |
| `plot.charge(coins, what, done)` | Ask the player for coins for something in a game or on a screen: the game shows what and how much, they say yes or no ("No" comes first, and nothing is picked in its first moment), and `done(true)` once paid into your till. Coins only, up to 100,000, and only just after they did something, as with `choose`. For something on a thing, `thing.use(..., { price })` is simpler. |
| `plot.draw(name, done, { show })` | A go at a game of chance for coins: slots, a wheel, a scratch card. List it in `plot.json`: `"draws": { "slots": { "name": "Slots", "coins": 20, "prizes": { "jackpot": { "name": "Jackpot", "chance": 1, "coins": 100 }, "pair": { "name": "A pair", "chance": 19, "coins": 30 }, "nothing": { "name": "Nothing", "chance": 80 } } } }` (up to 6 draws, 2 to 12 prizes each, chances in percent that come to 100, a go from 1 to 1,000 coins, a prize up to 100). Then `plot.draw('slots', r => { if (r.ok) spin(r.prize) })`, just after the player did something, as with `charge`. The game shows the price and every prize with its chance, asks, and on yes the game host rolls, takes the price into your till and pays the prize out of it; `done` hears `{ ok, prize, coins, why }`, `prize` being the id that won, to show however you like. Your code never picks the result. `why` when there was no go: `'no'` (they said no), `'short'`, `'till'` (your till must hold the top prize before anyone can play: keep it filled), `'enough'` (that player has won all one person may from your plot this hour), `'yours'` (you cannot win from your own till; the preview rolls for you). The game says a win in its own words `show` seconds later (0 to 6, 2 unless said): time for your reels to stop. |
| `plot.hold(on)` | `true` keeps the player where they are: for a seat, a scene, a game played with the keys. `false` lets them walk. Esc lets them go too, and for 5 seconds after it your `hold(true)` and `view` do nothing. |
| `plot.input(fn, { fire })` | Their keys, while they are on the plot: `fn({ key, down, screen, at, hit, point })`. `key` is up, down, left, right (arrows or WASD), jump (Space), use (E or Enter: at a screen, on the hud, or while you `hold` them; walking about, E stays the game's), fire, escape, move (on the hud) and stick (see "Thumb controls for phones"). With `{ fire: 'shoot' }`, a click (or a button with that word on phones) is `fire`, with `hit`, the `id` of the thing of yours it hit, and `point`, where. Without a screen open, their keys still move them as always unless you `hold` them. |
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
| coins | `plot.charge` as always, within 4 seconds of a press or a key on the hud. The game asks, in its own box over your hud, with your plot's name: until the player answers, your picture stands still and dim and you hear nothing, and the box takes no answer until they have stopped pressing for a moment. Show the price on the hud before you ask, and ask when the player chose to pay, never in the middle of play. A mouse going over the hud, or a key let go, is not a press: `charge` needs one that began. `plot.choose` and `plot.menu` are not shown over a hud: draw your own. |
| pictures | `plot.picture` bitmaps draw on `hud.ctx` as on a screen. `plot.stat` and `plot.meter` are put away with the game's other chips while it is open: draw your own score. |

The game's bar stays above your hud, with your plot's name and the ×, and your picture never covers it. A hud may not look like the game's
own screens or anything of the wallet's: no sign-in, no balances made to look like the game's, no box that looks like the one that asks for
coins, no keyboard and nothing that asks for words, codes or keys, no web addresses and no QR codes, and nothing that flashes the whole
screen fast. A game of chance that takes coins goes through `plot.draw`, on a hud as anywhere: the odds are in your plot.json, the game shows
them and rolls, and your picture shows what it rolled. Taking coins with `plot.charge` or a price and then deciding by Math.random what the
player gets is refused. Prizes are coins from your till, never $PARTY or SOL.

## Thumb controls for phones

A phone has no arrows and no Space, so a game played with keys cannot be played there. `plot.pad` gives its player a stick and up to
4 round buttons. They press the same keys a keyboard does, so `plot.input` hears the same and your game stays as it is:

```js
// The stick presses up, down, left and right, a button the key you give it. A page opened before this was added has no plot.pad: ask first.
if (plot.pad) plot.pad({ stick: true, buttons: [{ key: 'jump' }, { key: 'fire', label: 'Throw' }] })
```

Ask for it once, at the start. The game draws the controls and shows them only on a touch screen, and only while your plot has the player: while
the hud is open, while they sit at a screen, or while `plot.hold(true)` keeps them still and you listen with `plot.input`. On a computer nothing
changes. `plot.pad(null)` takes them away, and another `plot.pad` puts other ones up, for the next part of a game.

- Buttons: `key` is up, down, left, right, jump, use or fire, each once. `label` is the word on it, up to 10 characters. The first one sits under
  the thumb and, on a phone held sideways, is the biggest: give it what is pressed most.
- `stick: 'free'` is for steering: instead of arrows you hear `{ key: 'stick', at: [across, down] }` whenever it moves, each from -1 to 1, and
  `[0, 0]` when it is let go. A keyboard has no such stick, so listen to the arrows too.
- **They cover the bottom corners.** On a phone held sideways that is about the lower half of the left fifth, and with 4 buttons the lower third
  of the right two fifths. Draw no score, card or button of yours there when `plot.me.touch` is true.
- A `fire` from a button has no `at` on the hud or a screen, since no spot was pressed. If your game aims by touching the picture, leave the
  fire button out, or check `e.at` before you use it. While you `hold` the player, it hits what is in the middle of their view, with `hit` and `point`.
- A game that is only tapped or dragged, such as cards or pool, needs none of this: fingers on the hud are heard already.

Look at it before you send it: open the preview, turn on the browser's phone view (F12, then the phone icon), reload, and play it once with the stick.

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

## Emotes

A plot can sell emotes: moves of your own that players keep and do anywhere in the world, from Dances in the game's menu or on Shift+1 to 7,
seen by everyone near them. An emote is a thing to keep of the kind `emote`: for coins in `items`, or for $PARTY in the shop with
`keep: true`. At most 8 a plot, items and shop together. Anyone may try your emotes for free while they stand on your plot, from Dances
(the Plots tab); to do one anywhere else, they buy it. `plot.act('moonwalk')` makes the player on your plot do one (see "The `plot`").

```json
{ "name": "Moonwalk club", "items": {
  "moonwalk": { "name": "Moonwalk", "kind": "emote", "model": "files/moonwalk.glb", "women": "files/moonwalk-women.glb", "loop": true, "price": 300 },
  "bow": { "name": "Deep bow", "kind": "emote", "model": "files/bow.glb", "price": 100 }
} }
```

| | |
|---|---|
| `model` | The move, made on the men's skeleton: a .glb of your own under files/. |
| `women` | The same move made on the women's skeleton, so women do it with their own build. Without it they do the men's, which mostly looks right. |
| `loop` | `true`: it plays until the player moves, like a dance. Left out: it plays once, like a bow or a flip. |
| the file | One move, 0.25 to 20 seconds, at most 1 MB (a 4-second move is about 30 KB). Only the bones: no meshes, materials or pictures, and every bone keeps its size. The body may go 1.5 m from where it stands, and the hips from 0.9 m lower to 1.5 m higher. Each file is checked when you push, the way the game reads it, and refused with the reason. |
| once bought | It stays an emote: a version that makes it something else under the same name is refused, and so is one that makes a thing someone bought into an emote. |

### Making one in Blender

The game's two skeletons, ready for Blender, with the people's own bodies on them to see the move by (Microsoft Rocketbox, MIT licence),
and a small example:

```
curl -fsSL <game address>build/rigs/men.glb -o men.glb
curl -fsSL <game address>build/rigs/women.glb -o women.glb
curl -fsSL <game address>build/rigs/wave-example.glb -o wave-example.glb
```

1. File > Import > glTF 2.0, and pick men.glb. The armature is the root of the body: move or turn it to move the whole person (a hop, a spin).
   The limbs are its pose bones, named as in the game (`Bip01 R UpperArm`, `Bip01 L Thigh`): select the armature, go to Pose Mode and key them.
2. Make the move at 30 frames a second. If it loops, end it in the pose it starts in, so it runs on without a jump.
3. Do not rename, add or take away bones. The body meshes are only there to see the move by: they are not sent.
4. In Object Mode, select the armature alone. File > Export > glTF 2.0 (.glb), with Include > Limit to > Selected Objects on;
   Animation > Mode: Active actions merged; Sampling Animations off; Optimize Animation Size on.
5. Put the .glb under files/, list it in plot.json, and run `node afterparty.mjs preview`: stand on your plot, open Dances in the menu, and
   try it from the Plots tab. `node afterparty.mjs check` reads each file as the push will.

Make the women's version the same way from women.glb. The example (wave-example.glb) is a short wave: import it to see how one is keyed.

## Limits

400 things out at once, 6 lamps, 200,000 triangles in all models that are out at once, together, and each copy
counts again. A model that would take them past that is left out: players do not see it, and which one it is depends on what loads last. The check says
so, with by how much. A plot that throws errors over and over, or takes more than
3 seconds to answer a frame, is stopped (nothing it built stays) until a new version is live. Files: 200 at most, 8 MB each,
20 MB in all.

Players walk at about 6 m/s and jump about 1.5 m. Many people play on phones: keep it light, and make things big enough to see.

## Keep it light

Everyone near your plot draws it, phones too, and so does whoever only sees it from the road. In December 2026 the Afterparty team went through
every built plot. The same few things made nearly all of them heavy, and most could be more than halved without looking worse. What costs
most comes first.

**1. How many goes it takes to draw.** Every separate go is a trip to the graphics card.
- Solid shapes are cheap: all of a kind are drawn together, whatever their size, colour or glow. Your own (`plot.form`) are too, those that are alike
  and stand still.
- See-through shapes (`opacity` between 0 and 1) are drawn one by one while there are fewer than 12. From 12 on all of a kind are drawn together, so a glass
  house of a hundred panes costs about as much as one pane. A pane that wears a picture may then show in front of plain panes that stand before it.
- Glass in a model (alphaMode BLEND) is drawn by itself: keep it in few parts, and make solid whatever nobody sees through.
- A model, a sign or a shape of your own (`plot.form`) that moves is drawn by itself. Plain shapes may move, as many as you like, and are still drawn together.
- An unseen wall costs nothing to draw and still stops people: `plot.box({ at, size, solid: true, opacity: 0 })`. (`visible: false` lets them through.)
- Use one model many times rather than many models once: copies are drawn together.
- A picture on shapes is one more go for each picture and kind of shape, however many wear it.
- In a model without animations, parts with the same roughness, metalness, sides and pictures are joined for you, and their plain colours may
  differ. So use few materials, and put plain colours on the corners (vertex colours) or in one small palette picture.
- Leave out clearcoat, transmission and other extras: they are drawn alone, or only with their exact like.

**2. Things that change.** Every `set` is a message to the game and a new place on the card. Some plots sent 8,000 a second.
- **Let the game move it.** `spin`, `bob`, `glide` and `path` send one message, once, for a thing that then moves for ever. See "Things that move".
- Send a value only when it is a new one. Never the same place, colour or words again.
- Slow and small movement looks the same 10 to 20 times a second: `plot.every(0.1, ...)`. Only fast things need `plot.frame`.
- Turn one model, not its twenty parts. Better still, let the model's own animation do it with `play`: then nothing is sent at all.
- From more than 60 m the game asks your plot 6 times a second, and twice when nobody has it in view. `plot.me.at` is null for anyone more than 30 m
  away, and for people who only watch, such as the stream, so never stand still because of it: `const near = plot.me.at || dt < 0.12`.
- Never hide or freeze something because the player is on another floor: the camera is behind them and can see in from outside.

**3. Pictures.** On the card a picture takes width x height x 5.3 bytes, however small its file is: 1024 x 1024 is 5.6 MB for everyone near you,
512 x 512 is 1.4 MB. Give each the size it is really seen at: 1024 for one big sign, 512 for a wall, 256 or 128 for small things. The game makes
anything over 1024 smaller on a computer, and over 512 on a phone, so more is only a longer wait. Save them as webp, put small ones together on one,
and drop those that show a flat colour.

**4. Triangles.** Something the size of a hand needs a few hundred, a person or a statue 3,000 to 8,000. A `ball` is 720 however small it is, so a
hundred little ones are better as one model. Take away what is never seen: undersides, insides, the same thing twice in one place.
- From further off, and on a busy machine, the game draws a rougher version of any part of 500 triangles or more. On a part as wide as your plot
  that can cost letters, edges and thin walls: keep signs and walls in parts of under 500.

**5. Files.** Send only what `plot.js` uses. Meshopt compression is fine.

What to aim for: after that work every built plot fitted in about 30 draws, 80,000 triangles in view, 1,400 changes a second, 3 MB of files and
30 MB of memory for pictures, and many in far less. `node afterparty.mjs check` counts yours, all but the first two, says what weighs most, and
which files nothing uses. Past an aim it only tells you: the version can go. The preview has a small card, bottom right, that counts all but the files while you
walk round, yellow past an aim, with what helps. A click folds it up, and `?card=0` at the end of the address leaves it out.

Some things are refused in a new version, with the names of the files: pictures that take over 60 MB of memory together, and a model of over 200,000
triangles (copies counted) or 5,000 parts, or one that does not have all its data and pictures inside the one .glb. What is live already is left alone.

## What often goes wrong

- Words read backwards from behind. Where people come from both sides, put a thin dark box behind them and the words again on its other side
  (`turn: [0, 180, 0]`). That also makes them easier to read.
- Two surfaces in the same place flicker, a carpet on a floor for example. Keep them 1 to 2 cm apart.
- Very metallic paint in a model looks black or dull here: keep metalness low.
- A thing with `glow` keeps glowing in its old colour when you send only a new `color`. Send both, or neither.
- A lamp has a `strength` of at most 3 and a `reach` of at most 15 m. More does nothing.
- A model is placed by its own zero point. In Blender, put that at the middle of its underside before you export.
- Faces that are inside out look torn or have holes. In Blender: select all in Edit Mode, then Mesh > Normals > Recalculate Outside.
- `window`, `document`, `top`, `parent` and `opener` are the browser's own words. Name a thing of yours so, and the check takes it for code that reaches for
  the page and refuses it: call it `shopWindow` or `roof`.
- A plot ends at 32 m high. What is above is cut off.

Building a room? The camera follows behind the player and is only kept inside by solid boxes, not by solid models: a ceiling in a solid model can put the camera on the
roof. Keep the ceiling in a model that is not solid, and lay clear boxes along the walls and roof: `plot.box({ at, size, solid: true, opacity: 0 })`.
