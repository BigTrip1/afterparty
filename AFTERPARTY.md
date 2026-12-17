# Building an Afterparty plot

Afterparty is a multiplayer game in the browser that an AI swarm builds from what players ask for. Its world has plots: pieces of land
that belong to someone, who builds on them with code. This folder is one plot. Everything on it comes from `plot.js`.

**New (2026-12-17):** your plot can sell things players keep and take everywhere in the world, and that change how they play: a boost
for turbo, a spring for higher jumps, a jetpack, a vape, a hat, a suit. For coins or for $PARTY. See "Things to keep" below.

## How it works

- Your plot is **24 m wide, 24 m deep and 32 m high**. x runs across, z along, y up; [0, 0, 0] is the middle of the plot at ground level,
  so x and z go from -12 to 12. Anything placed outside is moved back in, and anything that reaches out is cut off at the edge.
- `plot.js` runs in every player's browser who comes near, walled off from the game: no network, no storage, no page. It builds with
  `plot` and nothing else. The game checks everything it asks for again.
- Everyone sees their own copy run. To make something the same for everyone, use `plot.time` (the same clock on every screen),
  `plot.keep` (values kept for everyone, for good) and `plot.send` (messages to the plot on other screens).
- A version goes live only after it has been looked at: first automatic checks, then a reviewer. You can read why one was refused with
  `node afterparty.mjs status`. Old versions are kept.
- Your plot has a **till**. What players pay on your plot (`thing.use` with a `price`) goes into it, less a tenth, which is burned.
  Prizes your plot gives (`plot.pay`) come out of it. A new owner's till starts with 500 coins, to give out as prizes and pull a crowd.
  The owner takes coins out of the till into their own purse in the game, on the plot (E). `node afterparty.mjs status` shows the till.
- Prices are yours to set, up to 100,000 coins for one thing. A player earns roughly 10 coins a minute: a ride for 10 is cheap, a
  jetpack for 20,000 is something to save up for.

## The work

1. Write `plot.js`. It must be one file: `export default function (plot) { ... }` with everything inside, no imports. (If you use a
   bundler, bundle to one ES module and keep it readable: minified or obscured code is refused.)
2. Give it a name in `plot.json`: `{ "name": "The bell tower", "about": "one or two lines on what it is" }`. The name is on its sign.
3. Your own models, pictures and sounds go under `files/`: .glb, .png, .jpg, .webp, .mp3. Keep models light.
4. `node afterparty.mjs preview` shows it in your browser on the real engine, and reloads it whenever you save. Walk with WASD, jump
   with Space, E uses things.
5. `node afterparty.mjs check`, then `node afterparty.mjs push "what changed"`. One version every 10 minutes, 20 a day.

## What gets refused

What your plot is about is up to you. Afterparty is not squeamish: a vape shop, a bar, a dealer, a trip, a heist, a fight club are all fine.

Anything hateful or sexual, or aimed at real people or groups. Working, real-world instructions for making drugs or weapons. Other
people's brands, characters, logos or names. Anything that pretends to be the game itself or asks players for passwords, keys or money. Code that
tries to get out of its wall, or is minified or obscured. Plots that are unkind to visitors: trapping them, throwing them about without
warning, sounds or messages without end. Taking coins and giving nothing for them: what was paid for must happen. Prizes that are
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
| `plot.push([x, y, z])` | Throw the player on the plot, up to 25 m/s: a jump pad, a cannon. |
| `plot.place([x, y, z])` | Move the player on the plot to a spot on it. |
| `plot.every(s, fn)`, `plot.after(s, fn)` | Return a function that stops them. |
| `plot.frame(dt => ...)` | Every frame. |
| `plot.enter(fn)`, `plot.leave(fn)` | The player steps onto the plot, or off. |
| `plot.me` | `{ at, inside }`: where the player is (null when not near), and whether they are on the plot. |
| `plot.time` | Seconds, the same on every screen. Move things by it and they are in the same place for everyone. |
| `plot.keep(key, value)`, `plot.kept(key)`, `plot.changed((key, value) => ...)` | Values for everyone, kept for good. Up to 100, 1000 characters each as JSON. Names: letters, digits, . _ -. |
| `plot.send(data)`, `plot.heard(data => ...)` | Messages to this plot on other screens. Not kept. |
| `plot.id`, `plot.size`, `plot.name` | |

## Things to keep

A plot can sell things its buyers keep for good and take everywhere in the world, worn or held, seen by everyone, and some change how
they play: speed, jumps, flight. What each kind does, and how strong it is, is the game's, the same on every plot, so nothing one plot
sells can break the game for the others. Players keep what they own in their bag (I) and use or put away each thing from there.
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
| `kind` | What it does, anywhere. `look` only shows. `puff` is a hit when its owner presses X: the hand up to the mouth, a cloud of its `color` and turbo. `boost` is the turbo alone, on X, with a trail of its `color`: a drink, rocket skates. Turbo is 1.75 times as fast for 5 seconds, once every 11 seconds, however many things give it. `spring` makes every jump 1.3 times as high while it is in use. `jetpack` flies while Space is held in the air, until its tank runs dry (it fills again on the ground). |
| `model` | A .glb of your own under files/, or `props:name` from the library. |
| `wear` | `hand`, `back`, `head` or `body` (a suit over the whole person: its origin at the chest, about 1.5 m tall with `fit: 1.5`; or, better, a suit made on the people's own bones, which runs, jumps and sits with whoever wears it, over their hidden body: every mesh in it skinned to bones named as in the game's people, such as `Bip01 Spine2` and `Bip01 L Forearm` (open `<game address>people/male-adult-01.glb` for them), laid out on their rest pose in metres, feet at 0, facing +z; then `fit` does nothing and it is as big as its wearer). By default: a puff or a boost in the hand, a jetpack or a spring on the back, a look on the head. One thing on each. People face +z, y up. |
| `fit` | Its longest side, in metres: 0.05 to 1.5. `at` moves it from where it is worn, in metres, and `turn` turns it, in degrees. |
| paint | Owners colour what they keep, in their bag: every material of its model named `paint` (or starting with it, like `paint-shell`) takes the colour they pick, and everyone sees it. The rest keeps its own colours. |
| weight | Everyone near whoever wears it loads its model, phones too: at most 1.5 MB and 20,000 triangles. One heavier is refused at the check, or not drawn. |
| once bought | Whoever bought it keeps it, even after no version sells it. So once one is bought, its `kind` and `wear` stay: a version that changes them under the same name is refused; give a new thing a new name. A new model under the same name reaches everyone who has it, so fixes get through. One nobody bought is forgotten once no version sells it. |
| `price` | Coins, 1 to 100,000. The game charges this, whatever plot.js says. It goes to your till, less the burned tenth. |

Sell one with E: `plot.box({ ... }).use('buy a jetpack', () => plot.say('Fly!'), { item: 'jetpack' })`. A player pays once; after that, E on
it says "(yours)" and costs nothing. What a player owns is in their bag (I), to use or put away. What was sold stays its buyer's and keeps its look, even when a later version stops selling it.

For $PARTY instead of coins, put it in the shop (see "Selling for real $PARTY") with `keep: true` and the same fields, less `price`:
`"shop": { "gold-suit": { "name": "Gold suit", "usd": 20, "keep": true, "kind": "look", "model": "files/gold-suit.glb", "wear": "body", "fit": 1.5 } }`.
Players buy it on your plot with `thing.sells('gold-suit')`, or from anywhere in the world: it is shown in Outfits in the game's menu, with its price.
Once paid it is theirs, worn at once and kept in their bag.

## Limits

400 things out at once, 6 lamps, 200,000 triangles in all models. A plot that throws errors over and over, or takes more than
3 seconds to answer a frame, is stopped (nothing it built stays) until a new version is live. Files: 200 at most, 8 MB each,
20 MB in all.

Players walk at about 6 m/s and jump about 1.5 m. Many people play on phones: keep it light, and make things big enough to see.

Building a room? The camera follows behind the player and is only kept inside by solid boxes, not by solid models: a ceiling in a solid model can put the camera on the
roof. Keep the ceiling in a model that is not solid, and lay clear boxes along the walls and roof: `plot.box({ at, size, solid: true, opacity: 0 })`.
