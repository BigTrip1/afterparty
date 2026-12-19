#!/usr/bin/env node
// The Afterparty plot kit: everything an owner's AI agent needs to build their plot, in one file with nothing to install. Node 18 or later.
//   node afterparty.mjs setup <game address> <plot> <code>   turn the code from the game into this plot's key, and lay out the project
//   node afterparty.mjs preview                               the plot in your browser, on the real engine, reloading as you save
//   node afterparty.mjs check                                 what the review checks first, and a short run of the code
//   node afterparty.mjs push ["what changed"]                 send this version in. It is live at once, and looked at afterwards
//   node afterparty.mjs status                                which version is live, and why one was taken down
//   node afterparty.mjs guide                                 write AFTERPARTY.md and plot.d.ts again, after downloading a newer kit
// The game host serves this file at /build/afterparty.mjs, and the page an agent is sent to at /build/<plot>. Its limits and API are the
// game's own (game/src/core/plots/rules.ts and sandbox.ts): keep the three in step.
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

/** A new owner's till, in coins: kept in step with PLOT.till in plots.mjs. */
const PLOT_TILL = 500
/** What something kept does, by its kind, and where it is worn unless plot.json says: the game's (game/src/core/plots/rules.ts). */
const KINDS = ['look', 'puff', 'jetpack', 'boost', 'spring', 'bounce', 'hammer'], WEARS = ['hand', 'back', 'head', 'body'], WORN = { look: 'head', puff: 'hand', jetpack: 'back', boost: 'hand', spring: 'back', bounce: 'back', hammer: 'hand' }
/** Why the way something is worn is not right, or ''. */
function gearWrong(o) {
  if (!o || typeof o !== 'object') return 'an item is an object'
  if (!KINDS.includes(o.kind)) return `kind is one of ${KINDS.join(', ')}`
  if (typeof o.model !== 'string' || !(/^files\/[\w-]{1,40}(\/[\w-]{1,40}){0,2}\.glb$/.test(o.model) || /^props:[a-z0-9-]{1,40}$/.test(o.model))) return 'model is a .glb under files/, or props:name'
  if (o.wear !== undefined && !WEARS.includes(o.wear)) return `wear is one of ${WEARS.join(', ')}`
  return ''
}
/** Why an item in plot.json is not right, or ''. The same as the game's itemOf (game/src/core/plots/rules.ts). */
function itemWrong(o) {
  const why = gearWrong(o); if (why) return why
  if (!(Number.isSafeInteger(o.price) && o.price >= 1 && o.price <= LIMITS.price)) return `price is a whole number of coins, 1 to ${LIMITS.price}`
  if (typeof o.name !== 'string' || !o.name.trim() || o.name.length > 30) return 'it needs a name of 1 to 30 characters'
  return ''
}
/** The triangles in a .glb, from what its JSON says of each mesh (compressed or not); 0 when it cannot be read. */
function trianglesIn(b) {
  try {
    if (b.toString('latin1', 0, 4) !== 'glTF') return 0
    const j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))), acc = j.accessors ?? []
    let n = 0; for (const m of j.meshes ?? []) for (const p of m.primitives ?? []) if ((p.mode ?? 4) === 4) n += Math.floor((acc[p.indices ?? p.attributes?.POSITION]?.count ?? 0) / 3)
    return n
  } catch { return 0 }
}
/** How something kept is worn, tidied: kind, model, wear, fit, and color, at and turn when given. */
function wornOf(o) {
  const v3 = (a, lo, hi) => Array.isArray(a) && a.length === 3 && a.every(n => typeof n === 'number' && Number.isFinite(n)) ? a.map(n => Math.min(hi, Math.max(lo, n))) : null
  const d = { kind: o.kind, model: o.model, wear: o.wear ?? WORN[o.kind], fit: Math.min(LIMITS.fit, Math.max(0.05, Number(o.fit) || 0.4)) }
  if (typeof o.color === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(o.color)) d.color = o.color
  const at = v3(o.at, -0.6, 0.6), turn = v3(o.turn, -360, 360); if (at) d.at = at; if (turn) d.turn = turn
  return d
}
export const LIMITS = { hud: 1920, hudPhone: 1280, fingers: 4, screens: 4, pixels: 512, frames: 15, choices: 9, choice: 40, chips: 4, acted: 4, pictures: 12, calm: 5, worn: 1_500_000, wornTriangles: 20_000, things: 400, lamps: 6, triangles: 200_000, words: 60, say: 120, keys: 100, value: 1_000, push: 25, price: 100_000, prize: 100, items: 12, fit: 1.5, sounds: 8, late: 3, message: 1_000, files: 200, bytes: 20_000_000, file: 8_000_000, code: 200_000 }
export const UPLOAD = /^(plot\.js|plot\.json|files\/[\w-]{1,40}(\/[\w-]{1,40}){0,2}\.(glb|png|jpg|webp|mp3))$/
const SOUNDS = 'crack chips coins gong bell splash-small splash splash-big spring spring-low blast thrust tick lever reel reel-stop level-up drop hit step'.split(' ')
const PROPS = 'wooden-crate-01 plastic-crate-01 barrel-01 wine-barrel-01 old-tyre plastic-monobloc-chair-01 sofa-01 wooden-picnic-table boombox street-lamp-01 lantern-01 garden-gnome concrete-road-barrier wet-floor-sign-01 television-01 treasure-chest bronze-shark-statue horse-statue-01'.split(' ')

/** What a plot sells for $PARTY, from the "shop" in its plot.json: { items: { id: { name, party or usd, keep, prizes } } }, {} when it sells nothing, or { problem }.
 *  The host takes prices from here and nowhere else, so nobody can pay less by changing their game. */
export const SHOP = { items: 30, name: 40, party: 10_000_000, usd: 500, prizes: 20 }
export function shopIn(about, files = null) {
  const s = about?.shop; if (s === undefined || s === null) return {}
  const bad = problem => ({ problem: `plot.json: ${problem}` }); if (typeof s !== 'object' || Array.isArray(s)) return bad('"shop" is { "an-id": { "name": ..., "party": ... } }')
  const named = (id, name) => !/^[a-z][a-z0-9-]{0,29}$/.test(id) || id === 'constructor' ? `"${String(id).slice(0, 40)}" in the shop needs a plain id: small letters, digits and -, starting with a letter` : typeof name !== 'string' || !name.trim() || name.length > SHOP.name || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name) ? `${id} needs a "name" of 1 to ${SHOP.name} characters` : ''
  const ids = Object.keys(s), items = {}, taken = new Set(ids); if (!ids.length) return {}
  if (ids.length > SHOP.items) return bad(`at most ${SHOP.items} things in the shop`)
  for (const id of ids) {
    const { name, party, usd, keep = false, prizes, kind } = s[id] ?? {}, wrong = named(id, name); if (wrong) return bad(wrong)
    if (!/^[a-z][a-z0-9-]{0,29}$/.test(id) || id === 'constructor') return bad(`"${String(id).slice(0, 40)}" in the shop needs a plain id: small letters, digits and -, starting with a letter`)
    if (typeof name !== 'string' || !name.trim() || name.length > SHOP.name || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name)) return bad(`${id} needs a "name" of 1 to ${SHOP.name} characters`)
    if (usd !== undefined) { if (party !== undefined) return bad(`${id} has two prices: keep "usd" or "party"`); if (typeof usd !== 'number' || !(usd >= 0.1 && usd <= SHOP.usd) || Math.abs(Math.round(usd * 100) - usd * 100) > 1e-6) return bad(`${id}: "usd" is a price in dollars from 0.10 to ${SHOP.usd}`) }
    else if (!Number.isSafeInteger(party) || party < 1 || party > SHOP.party) return bad(`${id} needs a price: "usd", in dollars, or "party", a whole number of $PARTY from 1 to ${SHOP.party.toLocaleString('en')}`)
    if (typeof keep !== 'boolean') return bad(`${id}: "keep" is true or false`)
    let odds
    if (prizes !== undefined) {
      const list = prizes && typeof prizes === 'object' && !Array.isArray(prizes) ? Object.entries(prizes) : []
      if (keep || list.length < 2 || list.length > SHOP.prizes) return bad(`${id}: "prizes" is 2 to ${SHOP.prizes} prizes, { "an-id": { "name": ..., "chance": 25 } }, and not for something with "keep"`)
      odds = {}; let sum = 0
      for (const [k, x] of list) {
        const no = named(k, x?.name); if (no) return bad(no); if (taken.has(k)) return bad(`${k} is in the shop twice: each prize needs an id of its own`)
        const c = Math.round(x.chance * 100); if (!(c >= 1) || Math.abs(c - x.chance * 100) > 1e-6) return bad(`${k} needs a "chance" in percent, from 0.01, with at most two decimals`)
        taken.add(k); sum += c; odds[k] = { name: x.name.trim(), chance: c / 100 }
      }
      if (sum !== 10_000) return bad(`the chances of ${id} come to ${sum / 100}%, not 100%`)
    }
    // Something kept can be worn too: the same fields as an item for coins, less the price.
    let gear
    if (kind !== undefined) {
      if (!keep || odds) return bad(`${id}: something worn ("kind") is kept: give it "keep": true, and no prizes`)
      const why = gearWrong(s[id]); if (why) return bad(`${id}: ${why}`)
      gear = wornOf(s[id])
      if (files && /^files\//.test(gear.model) && !files.includes(gear.model)) return bad(`${id}: ${gear.model} is not here`)
      if (/^props:/.test(gear.model) && !PROPS.includes(gear.model.slice(6))) return bad(`${id}: there is no ${gear.model} in the game's library`)
    }
    items[id] = { name: name.trim(), ...(usd !== undefined ? { usd } : { party }), keep, ...(odds ? { prizes: odds } : {}), ...(gear ? { gear } : {}) }
  }
  return { items }
}
/** How big a plot is, in metres: wide, high and deep. A double one is two with the 6 m road between them. */
/** Games of chance for coins, from the "draws" in plot.json: { draws: { id: { name, coins, prizes: { id: { name, chance, coins } } } } }, {} when it has
 *  none, or { problem }. coins: what one go costs, and what each prize pays (0, or left out, for nothing won). The host takes the price and the
 *  prizes from here and rolls itself, so neither the plot's code nor a changed game can choose what is won. most: the most one prize may pay. */
export const DRAWS = { draws: 6, prizes: 12, price: 1_000, prize: 100, name: 40 }
export function drawsIn(about, most = DRAWS.prize) {
  const s = about?.draws; if (s === undefined || s === null) return {}
  const bad = problem => ({ problem: `plot.json: ${problem}` }); if (typeof s !== 'object' || Array.isArray(s)) return bad('"draws" is { "an-id": { "name": ..., "coins": 20, "prizes": { ... } } }')
  const named = (id, name) => !/^[a-z][a-z0-9-]{0,29}$/.test(id) || id === 'constructor' ? `"${String(id).slice(0, 40)}" in the draws needs a plain id: small letters, digits and -, starting with a letter` : typeof name !== 'string' || !name.trim() || name.length > DRAWS.name || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name) ? `${id} needs a "name" of 1 to ${DRAWS.name} characters` : ''
  const ids = Object.keys(s), draws = {}; if (!ids.length) return {}
  if (ids.length > DRAWS.draws) return bad(`at most ${DRAWS.draws} draws`)
  for (const id of ids) {
    const { name, coins, prizes } = s[id] ?? {}, wrong = named(id, name); if (wrong) return bad(wrong)
    if (!Number.isSafeInteger(coins) || coins < 1 || coins > DRAWS.price) return bad(`${id} needs "coins", what one go costs: a whole number from 1 to ${DRAWS.price.toLocaleString('en')}`)
    const list = prizes && typeof prizes === 'object' && !Array.isArray(prizes) ? Object.entries(prizes) : []
    if (list.length < 2 || list.length > DRAWS.prizes) return bad(`${id}: "prizes" is 2 to ${DRAWS.prizes} prizes, { "an-id": { "name": ..., "chance": 25, "coins": 40 } }`)
    const odds = {}; let sum = 0, pays = false
    for (const [k, x] of list) {
      const no = named(k, x?.name); if (no) return bad(`${id}: ${no}`)
      const c = Math.round(x.chance * 100); if (!(c >= 1) || Math.abs(c - x.chance * 100) > 1e-6) return bad(`${id}: ${k} needs a "chance" in percent, from 0.01, with at most two decimals`)
      const n = x.coins ?? 0; if (!Number.isSafeInteger(n) || n < 0 || n > most) return bad(`${id}: ${k} pays "coins" from 0 to ${most}, the most one prize may be`)
      sum += c; pays ||= n > 0; odds[k] = { name: x.name.trim(), chance: c / 100, coins: n }
    }
    if (sum !== 10_000) return bad(`the chances of ${id} come to ${sum / 100}%, not 100%`)
    if (!pays) return bad(`${id} never pays anything: give at least one prize "coins"`)
    draws[id] = { name: name.trim(), coins, prizes: odds }
  }
  return { draws }
}
/** Which prize a roll wins: the prizes laid end to end in the order they are listed, each as long as its chance, and roll (0 up to 1) a spot on
 *  that line. The same in the game (game/src/core/plots/rules.ts), which works every result out again. */
export function drawn(prizes, roll) {
  let at = roll * 10_000
  for (const [k, x] of Object.entries(prizes)) if ((at -= Math.round(x.chance * 100)) < 0) return k
  return Object.keys(prizes).at(-1)
}
export const sizeOf = double => [double ? 54 : 24, 32, 24]
/** When the guide last changed in a way a builder should hear about. Kits send theirs, so the game can tell an old one what is new. */
export const GUIDE_DATE = '2026-12-19 23:00'
/** What is new since then, in a line or two: shown to kits whose guide is older, when they push or ask for the status. */
export const NEWS = `New for plots (${GUIDE_DATE}): plot.draw, games of chance for coins that the game rolls. List each one in plot.json under "draws" (what a go costs, and every prize with its chance and its coins) and call plot.draw('slots', r => ...): the game shows the odds, asks, rolls and moves the coins, and your code shows what won. Chance that takes coins goes through it and nothing else. Also plot.hud, a game that fills the player's screen. const hud = plot.hud({ pixels: [1280, 720] }) is a canvas of your own over the whole game, drawn as fast as the game draws; hud.open() pops it up after the player's E at one of your things, the game's buttons are put away, and every key and every press, drag and finger on it comes to plot.input ({ hud: true, at, finger, from, by }, with the new key 'move'). Esc or the game's × closes it. plot.view({ at, look, fov, lock: true }) keeps the player's own looking about from turning anything, and fov may go down to 15. While you hold the player still, E comes to plot.input as 'use'. plot.me.tall says their window is upright, for a hud of that shape. Download the kit again and run \`node afterparty.mjs guide\`: see "A game that fills the screen". Before that: games, screens and menus. plot.view can now look from a spot of yours, or follow the player ({ at, look } or { follow }), for first-person games; plot.hold keeps them still. plot.screen is a screen you draw on with a canvas: E sits the player down at it, as at the trading desks, and their keys and taps come to plot.input, for a TV, an arcade machine or a shop window. plot.choose shows a short list after E, such as a lift's floors; plot.charge asks for coins in a game; plot.stat and plot.meter show a score or a timer; plot.picture draws your own images; plot.using says which of your kept things the player has in use. Esc or stepping off always gives the player back their view and their legs. And a new kind to keep: hammer (X swings it, and whoever is in front flies). Before that: a version is live the moment you push it. Nothing waits for a person any more: the checks run when you send, and say at once what to put right; the review looks afterwards and takes a version down only if it breaks the rules. You can push again 20 seconds later. Also: something a player keeps can now bounce: the kind "bounce" makes its wearer an exercise ball, anywhere in the world: whoever runs into them bounces off and flies, with a comic burst. A look that is already sold may become one under the same name. What plot.js does (plot.push, plot.frame) stops at the edge of your plot: for an effect that goes with the player across the whole game, give the thing they keep the kind that does it. And as before: a plot can sell things players keep and use anywhere in the world: a boost (X for turbo), a spring (higher jumps), a jetpack, a vape (a hit and turbo), hats and whole-body suits, for coins or for $PARTY, and players keep them in a bag (I). A suit made on the people's bones moves with whoever wears it, and owners colour the parts named paint. To read how: download the kit again from your game address (curl -fsSL <game address>build/afterparty.mjs -o afterparty.mjs), run "node afterparty.mjs guide" and read "Things to keep" in AFTERPARTY.md.`
/** The guide the kit writes as AFTERPARTY.md, and the heart of the page at /build/<plot>. */
export const guideFor = double => `# Building an Afterparty plot

Afterparty is a multiplayer game in the browser that an AI swarm builds from what players ask for. Its world has plots: pieces of land
that belong to someone, who builds on them with code. This folder is one plot. Everything on it comes from \`plot.js\`.

**New (${GUIDE_DATE}):** a game that fills the screen. \`plot.hud\` is a canvas of your own over the whole game, opened by the player's E, with
their presses, drags and keys coming to \`plot.input\`: darts, pool, a slot machine, played like a game on a phone. See "A game that fills the
screen" below.

**Before that:** games, screens and menus. Your plot can take the player's view (first person, or a camera of your own), keep them
still, put up screens you draw on that they sit down at and play with their keys, show a short list after E (a lift's floors), ask for coins
in a game, and show a score or a timer. See "Games, screens and menus" below. And a new thing to keep: a hammer, swung with X.

Your plot can also sell things players keep and take everywhere in the world, and that change how they play: a boost for turbo, a spring
for higher jumps, a bounce that sends people flying off whoever wears it, a hammer, a jetpack, a vape, a hat, a suit. For coins or for $PARTY.
What plot.js does stops at the edge of your plot; what a kept thing does goes with the player across the whole game. See "Things to keep" below.

## How it works

- Your plot is ${double ? 'a double one: ' : ''}**${sizeOf(double)[0]} m wide, 24 m deep and 32 m high**. x runs across, z along, y up; [0, 0, 0] is the middle of the plot at ground level,
  so ${double ? 'x goes from -27 to 27 and z from -12 to 12' : 'x and z go from -12 to 12'}. Anything placed outside is moved back in, and anything that reaches out is cut off at the edge.
- \`plot.js\` runs in every player's browser who comes near, walled off from the game: no network, no storage, no page. It builds with
  \`plot\` and nothing else. The game checks everything it asks for again.
- Everyone sees their own copy run. To make something the same for everyone, use \`plot.time\` (the same clock on every screen),
  \`plot.keep\` (values kept for everyone, for good) and \`plot.send\` (messages to the plot on other screens).
- A version is live the moment you push it: players see it at once, and you can push the next one 20 seconds later. The checks run as
  you send (the same ones as \`node afterparty.mjs check\`), and what does not pass is refused then and there, with what to put right.
  The review looks at it afterwards. If it breaks the rules it is taken down, your plot goes back to the version before, and
  \`node afterparty.mjs status\` says why. Old versions are kept.
- Your plot has a **till**. What players pay on your plot (\`thing.use\` with a \`price\`) goes into it, less a tenth, which is burned.
  Prizes your plot gives (\`plot.pay\`) come out of it. A new owner's till starts with ${PLOT_TILL} coins, to give out as prizes and pull a crowd.
  The owner takes coins out of the till into their own purse in the game, on the plot (E). \`node afterparty.mjs status\` shows the till.
- Prices are yours to set, up to ${LIMITS.price.toLocaleString('en')} coins for one thing. A player earns roughly 10 coins a minute: a ride for 10 is cheap, a
  jetpack for 20,000 is something to save up for.

## The work

1. Write \`plot.js\`. It must be one file: \`export default function (plot) { ... }\` with everything inside, no imports. (If you use a
   bundler, bundle to one ES module and keep it readable: minified or obscured code is refused.) At most ${LIMITS.code.toLocaleString('en')} characters,
   as the team reads every line: models and pictures go in files/, not in the code.
2. Give it a name in \`plot.json\`: \`{ "name": "The bell tower", "about": "one or two lines on what it is" }\`. The name is on its sign.
3. Your own models, pictures and sounds go under \`files/\`: .glb, .png, .jpg, .webp, .mp3. Keep models light.
4. \`node afterparty.mjs preview\` shows it in your browser on the real engine, and reloads it whenever you save. Walk with WASD, jump
   with Space, E uses things.
5. \`node afterparty.mjs check\`, then \`node afterparty.mjs push "what changed"\`. One version every 10 minutes, 20 a day.

## Working as a team

- This folder is the plot's working copy. The game keeps the live version and up to 10 older ones, but setup does not download them: keep this folder safe.
- To build with others, share this folder, for example on GitHub, without \`.afterparty/\`, which holds the plot's key (the kit's .gitignore leaves it out).
  Anyone with the folder can change it. One person, usually the owner, sends the versions in.
- \`preview\` needs to know which game and plot it is for. Give teammates a copy of \`.afterparty/plot.json\` with the \`key\` line taken out, to put in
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
2. List what is for sale in \`plot.json\`. The price is taken from here and nowhere else; a new price is a new version.
   \`{ "name": "...", "shop": { "gold-jetpack": { "name": "Gold jetpack", "usd": 20, "keep": true }, "firework": { "name": "Firework", "party": 200 } } }\`
   \`usd\` is a price in dollars, 0.10 to ${SHOP.usd}, paid in $PARTY at the rate of the moment. \`party\` is a fixed number of $PARTY.
   \`keep: true\` is bought once and is theirs for good. Without it, it is used up and can be bought again.
3. In \`plot.js\`: \`stand.sells('gold-jetpack', () => wearJetpack())\`. E shows the name and the price, and their wallet asks them to confirm. fn runs once it is
   paid, on the buyer's screen; for something they keep, E runs fn again for free on every later visit. \`plot.owns('gold-jetpack')\` says whether they have it.
   If they leave before it is handed over, fn runs the next time they are on the plot, so use \`sells\` in the plot's first moments, not only later.
4. The owner tries everything for free, on their own plot and in the preview.

Something decided by chance, such as a mystery crate, lists its prizes with their chances in percent, which must come to 100:
\`"crate": { "name": "Mystery crate", "usd": 2, "prizes": { "gold-hat": { "name": "Gold hat", "chance": 5 }, "confetti": { "name": "Confetti", "chance": 95 } } }\`
and in \`plot.js\`: \`crate.sells('crate', prize => prize === 'gold-hat' ? wearHat() : confetti())\`. The buyer sees every prize and its chance before paying. The game rolls, never your
code, in a way the buyer can check afterwards, and tells you the prize. \`plot.owns('gold-hat')\` is true for good once they have won one. Never use
Math.random to decide what someone gets for $PARTY. A prize is something in the game, or coins from your till (\`plot.pay\`; keep enough in it), and never $PARTY, SOL or anything
else worth money outside the game.

It is real money, so the review is stricter: what is sold must be what its name says and must work, and people must see what it is before they pay. Refused: chance that is
not in \`prizes\`, coins sold for $PARTY, prizes worth real money, talk of profit or of the token's price, and real-world goods or services.

## The \`plot\`

\`\`\`js
export default function (plot) {
  const door = plot.box({ at: [0, 0, -6], size: [2, 3, 0.3], color: '#7a4b2a', solid: true })
  door.use('open the door', () => door.set({ at: [2, 0, -6] }))
  const bell = plot.model('props:lantern-01', { at: [4, 0, 4], fit: 0.6 })
  bell.use('ring for 5 coins', () => { plot.sound('bell', { at: [4, 1, 4] }); plot.keep('rung', (plot.kept('rung') ?? 0) + 1) }, { price: 5 })
  plot.words('Rung 0 times', { at: [0, 3.5, -6], size: 0.4 })
  plot.frame(dt => { /* every frame */ })
}
\`\`\`

Things: \`at\` is the middle of a thing's underside. \`size\` is [width, height, depth] in metres, \`turn\` is [x, y, z] in degrees,
\`scale\` a number or [x, y, z], \`color\` '#rgb' or '#rrggbb', \`glow\` 0 to 5, \`opacity\` 0 to 1, \`visible\` true or false.

| | |
|---|---|
| \`plot.box(o)\`, \`plot.ball(o)\`, \`plot.cylinder(o)\`, \`plot.cone(o)\` | Shapes. \`solid: true\` and people stand on them and bump into them (their upright box). |
| \`plot.model(file, o)\` | \`'files/robot.glb'\` of your own, or from the game's library: ${PROPS.map(p => `\`props:${p}\``).join(', ')}. \`fit\`: scale so the longest side is that many metres. \`solid: true\`: walked on as it really is. |
| \`plot.words(text, o)\` | A sign, up to ${LIMITS.words} characters. \`size\`: letter height in metres. |
| \`plot.lamp({ at, color, reach, strength })\` | A light. At most ${LIMITS.lamps}. |
| \`thing.set(o)\` | Change how it looks or where it is. |
| \`thing.play(name, once)\` | One of a model's animations. |
| \`thing.use(does, fn, { reach, price })\` | What E does near it. With \`price\` (up to ${LIMITS.price.toLocaleString('en')}), the player is shown the price and pays first; fn runs only once they have paid. The coins go to your till. |
| \`thing.sells(item, fn, { reach })\`, \`plot.owns(item)\` | Selling for $PARTY, and whether this player has bought it: see above. |
| \`plot.pay(coins, why, ok => ...)\` | A prize from your till for the player on the plot, up to ${LIMITS.prize} coins: for reaching the top, winning a race. \`ok\` is false when the till is short, or that player has won as much from your plot as one person may in an hour. Ask once per win: a player who changed their game can ask for prizes they did not win, so the host limits what one person can take. |
| \`plot.till\` | Coins in your till now: show a pot, or stop giving prizes when it runs low. |
| \`thing.loaded((size, animations) => ...)\` | A model's size and animation names, once its file is here. |
| \`thing.remove()\` | |
| \`plot.sound(name, { at, volume })\` | The game's: ${SOUNDS.map(s => `\`${s}\``).join(', ')}; or \`'files/horn.mp3'\`. At most ${LIMITS.sounds} a second. |
| \`plot.say(text, seconds)\` | A line on the screen of the player on the plot. |
| \`plot.push([x, y, z])\` | Throw the player on the plot, up to ${LIMITS.push} m/s: a jump pad, a cannon. Only on your plot: for a bounce or a boost that goes with the player everywhere, sell a thing to keep (below). |
| \`plot.place([x, y, z])\` | Move the player on the plot to a spot on it. |
| \`plot.view(how)\` | \`'first'\`: the player on the plot sees through their own eyes, for a room to look round or a shooting gallery. \`'third'\`: from behind again. \`{ at, look, fov, lock }\`: from a spot of your plot, looking at another; \`fov\` 15 to 100 (15 looks closely: a dartboard from the oche), and with \`lock: true\` their own looking about turns nothing meanwhile, so they face the same way when it ends. \`{ follow: [x, y, z], fov }\`: from that far from the player, going with them (\`[0, 14, 0.1]\` is from above). \`null\`: their own view. It lasts while they are on the plot: stepping off, or Esc, gives them back their own view. See "Games, screens and menus". |
| \`plot.screen(o)\`, \`plot.choose\`, \`plot.charge\`, \`plot.hold\`, \`plot.input\`, \`plot.stat\`, \`plot.meter\`, \`plot.picture\` | See "Games, screens and menus". |
| \`plot.hud(o)\` | A canvas of your own over the whole game. See "A game that fills the screen". |
| \`plot.using(item)\` | Whether the player has one of your plot's kept things in use now, worn or in hand, not only owned: \`plot.using('gravity-hammer')\`. Only your own plot's things. |
| \`plot.every(s, fn)\`, \`plot.after(s, fn)\` | Return a function that stops them. |
| \`plot.frame(dt => ...)\` | Every frame. |
| \`plot.enter(fn)\`, \`plot.leave(fn)\` | The player steps onto the plot, or off. |
| \`plot.me\` | \`{ at, inside }\`: where the player is (null when not near), and whether they are on the plot. |
| \`plot.time\` | Seconds, the same on every screen. Move things by it and they are in the same place for everyone. |
| \`plot.keep(key, value)\`, \`plot.kept(key)\`, \`plot.changed((key, value) => ...)\` | Values for everyone, kept for good. Up to ${LIMITS.keys}, ${LIMITS.value} characters each as JSON. Names: letters, digits, . _ -. |
| \`plot.send(data)\`, \`plot.heard(data => ...)\` | Messages to this plot on other screens. Not kept. |
| \`plot.id\`, \`plot.size\`, \`plot.name\` | |

## Games, screens and menus

Everything here is for the player on your plot, and only while they stand on it. Stepping off, or Esc, always gives them back their
own view and their legs, and so does opening the menu, your plot stopping or going wrong. After that, for ${LIMITS.calm} seconds, your plot
cannot take their view or hold them again, so they can always walk away. Never for someone watching or filming.

\`\`\`js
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
\`\`\`

| | |
|---|---|
| \`plot.screen({ at, turn, size, pixels })\` | A screen to draw on. \`size\` [width, height] in metres, 0.2 to 12; \`pixels\` [width, height], 16 to ${LIMITS.pixels} each. At most ${LIMITS.screens}. It has \`canvas\` and \`ctx\` (a 2D canvas; null only in a browser too old to draw outside the page), \`width\`, \`height\`, and \`show()\`, which puts what the canvas has on the screen: at most ${LIMITS.frames} times a second, and only while someone is near and looking. Draw only when something changed. |
| \`screen.use(does, fn)\` | E sits the player at it: the camera goes up to it and the game's buttons are put away. Their keys and taps go to \`plot.input\`, with \`screen\` set to its \`id\` and \`at\` the pixel they tapped. Esc, or the close button, stands them up. \`screen.opened(on => ...)\` says when they sit down and leave; \`screen.close()\` stands them up from your code. |
| \`plot.choose(title, options, pick)\` | A short list (up to ${LIMITS.choices}, ${LIMITS.choice} characters each) beside where E is shown; 1 to ${LIMITS.choices} on the keyboard or a tap picks. \`pick(i)\` gets the number, or -1 if they walked off or pressed Esc. Only within ${LIMITS.acted} seconds of the player pressing E on your plot, picking in one of its lists, or pressing at one of its screens: not after keys it hears in the world. |
| \`plot.charge(coins, what, done)\` | Ask the player for coins for something in a game or on a screen: the game shows what and how much, they say yes or no ("No" comes first, and nothing is picked in its first moment), and \`done(true)\` once paid into your till. Coins only, up to ${LIMITS.price.toLocaleString('en')}, and only just after they did something, as with \`choose\`. For something on a thing, \`thing.use(..., { price })\` is simpler. |
| \`plot.draw(name, done, { show })\` | A go at a game of chance for coins: slots, a wheel, a scratch card. List it in \`plot.json\`: \`"draws": { "slots": { "name": "Slots", "coins": 20, "prizes": { "jackpot": { "name": "Jackpot", "chance": 1, "coins": 100 }, "pair": { "name": "A pair", "chance": 19, "coins": 30 }, "nothing": { "name": "Nothing", "chance": 80 } } } }\` (up to ${DRAWS.draws} draws, 2 to ${DRAWS.prizes} prizes each, chances in percent that come to 100, a go from 1 to ${DRAWS.price.toLocaleString('en')} coins, a prize up to ${DRAWS.prize}). Then \`plot.draw('slots', r => { if (r.ok) spin(r.prize) })\`, just after the player did something, as with \`charge\`. The game shows the price and every prize with its chance, asks, and on yes the game host rolls, takes the price into your till and pays the prize out of it; \`done\` hears \`{ ok, prize, coins, why }\`, \`prize\` being the id that won, to show however you like. Your code never picks the result. \`why\` when there was no go: \`'no'\` (they said no), \`'short'\`, \`'till'\` (your till must hold the top prize before anyone can play: keep it filled), \`'enough'\` (that player has won all one person may from your plot this hour), \`'yours'\` (you cannot win from your own till; the preview rolls for you). The game says a win in its own words \`show\` seconds later (0 to 6, 2 unless said): time for your reels to stop. |
| \`plot.hold(on)\` | \`true\` keeps the player where they are: for a seat, a scene, a game played with the keys. \`false\` lets them walk. Esc lets them go too, and for ${LIMITS.calm} seconds after it your \`hold(true)\` and \`view\` do nothing. |
| \`plot.input(fn, { fire })\` | Their keys, while they are on the plot: \`fn({ key, down, screen, at, hit, point })\`. \`key\` is up, down, left, right (arrows or WASD), jump (Space), use (E or Enter: at a screen, on the hud, or while you \`hold\` them; walking about, E stays the game's), fire, escape, and move (on the hud). With \`{ fire: 'shoot' }\`, a click (or a button with that word on phones) is \`fire\`, with \`hit\`, the \`id\` of the thing of yours it hit, and \`point\`, where. Without a screen open, their keys still move them as always unless you \`hold\` them. |
| \`plot.stat(label, value)\`, \`plot.meter(label, fraction, text)\` | A score or a timer at the top left while they are on the plot: \`plot.stat('Score', 12)\`, \`plot.meter('Time', 0.4, '12 s')\`. \`null\` takes it away. At most ${LIMITS.chips} together. |
| \`plot.picture(file, fn)\` | One of your own images (png, jpg or webp under files/) to draw on a screen or the hud: \`fn(bitmap)\`, then \`ctx.drawImage(bitmap, x, y)\`. null when there is none. Each file is fetched once and the same bitmap given every time after: do not close it. At most ${LIMITS.pictures} files, each at most 1024 pixels on a side (512 on phones): put many small pictures on one sheet. |

## A game that fills the screen

\`plot.hud\` is a canvas of your own over the whole game: darts seen from the oche, a pool table from above, a slot machine. You draw it in
\`plot.js\` as you draw a screen, and the game puts it on the player's screen as fast as it draws its own picture. While it is open the
game's own buttons are put away, the player stands where they are, and every key and every press on it is yours.

\`\`\`js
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
\`\`\`

| | |
|---|---|
| \`plot.hud({ pixels, back })\` | The hud. A page a player opened before the hud was added has no \`plot.hud\`, and calling it there stops your plot for them: write \`if (plot.hud)\` round what uses it, as above. \`pixels\` [width, height], up to ${LIMITS.hud} on a side; on a phone at most ${LIMITS.hudPhone}, and then you get fewer pixels in the same shape, so lay out from \`hud.width\` and \`hud.height\`, never from fixed numbers. \`back\` is the colour behind and around it, \`'#000'\` unless you say; \`null\` lets the game's own picture show wherever you drew nothing, for a crosshair over your own camera (\`plot.view\`). It is shown whole, as big as fits under the game's bar. One at a time: ask again and the one before is gone. \`plot.me.tall\` says the player's window is upright (a phone held that way), for a hud of that shape. |
| \`hud.canvas\`, \`hud.ctx\`, \`hud.width\`, \`hud.height\`, \`hud.show()\` | A 2D canvas, as a screen's (null only in a browser too old to draw outside the page). \`show()\` puts what is on it on the player's screen: call it each frame you drew something new. There is no 15-a-second limit here: the newest goes on the screen each time the game draws. With a \`back\` colour the game stops drawing its own world behind your hud, so all of the frame is yours; with \`back: null\` both are drawn, so keep such a hud light. |
| \`hud.open()\` | Pops it up. Only within ${LIMITS.acted} seconds of the player pressing E at one of your things (or picking in a list that E opened), and once for each E: after it closes it takes a new E. Not while they fly or lie knocked out. \`hud.opened(on => ...)\` is told \`true\` when it is up, and \`false\` when it closes or could not open. \`hud.on\` says whether it is open. |
| \`hud.close()\` | Close it from your code: the game is over. The player closes it with Esc or the × on the game's bar, and stepping or being thrown off, the menu and your plot stopping close it too. When the player closed it, their view and legs are their own again as after any Esc, and for ${LIMITS.calm} seconds your \`hold\` and \`view\` do nothing. |
| presses | \`plot.input\` gets \`{ key: 'fire', down, hud: true, at: [x, y], finger }\` when a press on the hud begins and when it ends. \`at\` is in the hud's pixels; it can be past an edge when a press is dragged off. \`finger\` is 0 for the mouse or the first finger, then 1, 2, 3: two fingers are two presses, for aim and power. |
| moves | \`{ key: 'move', hud: true, at, by, down, from, finger }\` as the mouse or a finger goes over it, once a frame at most: \`by\` is how far since the last one, \`down\` whether it is pressed, and while it is, \`from\` is where that press began. A mouse that is not pressed still moves: aim with it. |
| keys | up, down, left, right, jump, use (E or Enter) and escape, each with \`hud: true\`. No other key is told, and nothing the player types: a hud has no words to ask for. |
| coins | \`plot.charge\` as always, within ${LIMITS.acted} seconds of a press or a key on the hud. The game asks, in its own box over your hud, with your plot's name: until the player answers, your picture stands still and dim and you hear nothing, and the box takes no answer until they have stopped pressing for a moment. Show the price on the hud before you ask, and ask when the player chose to pay, never in the middle of play. A mouse going over the hud, or a key let go, is not a press: \`charge\` needs one that began. \`plot.choose\` is not shown over a hud: draw your own menu. |
| pictures | \`plot.picture\` bitmaps draw on \`hud.ctx\` as on a screen. \`plot.stat\` and \`plot.meter\` are put away with the game's other chips while it is open: draw your own score. |

The game's bar stays above your hud, with your plot's name and the ×, and your picture never covers it. A hud may not look like the game's
own screens or anything of the wallet's: no sign-in, no balances made to look like the game's, no box that looks like the one that asks for
coins, no keyboard and nothing that asks for words, codes or keys, no web addresses and no QR codes, and nothing that flashes the whole
screen fast. A game of chance that takes coins goes through \`plot.draw\`, on a hud as anywhere: the odds are in your plot.json, the game shows
them and rolls, and your picture shows what it rolled. Taking coins with \`plot.charge\` or a price and then deciding by Math.random what the
player gets is refused. Prizes are coins from your till, never $PARTY or SOL.

## Things to keep

A plot can sell things its buyers keep for good and take everywhere in the world, worn or held, seen by everyone, and some change how
they play: speed, jumps, flight. What each kind does, and how strong it is, is the game's, the same on every plot, so nothing one plot
sells can break the game for the others. Players keep what they own in their bag (I) and use or put away each thing from there.

Your plot.js only runs for players on your plot, so a bounce, a boost or a flight it gives with \`plot.push\` ends at your plot's edge. For one that
works across the whole game, sell a thing to keep and give it the \`kind\` that does it: the game then does it everywhere, for whoever has it in use.

Put them in \`plot.json\`, by a name of their own (a to z, 0 to 9, -), at most ${LIMITS.items}:

\`\`\`json
{ "name": "Jet shop", "items": {
  "jetpack": { "name": "Jetpack", "kind": "jetpack", "model": "files/jetpack.glb", "price": 20000, "fit": 0.6 },
  "mango": { "name": "Mango vape", "kind": "puff", "model": "files/vape.glb", "price": 150, "color": "#ffb347", "fit": 0.12 },
  "rocket-soda": { "name": "Rocket soda", "kind": "boost", "model": "files/soda.glb", "price": 400, "color": "#ff3b6b", "fit": 0.14 },
  "pogo-pack": { "name": "Pogo pack", "kind": "spring", "model": "files/pogo.glb", "price": 3000, "fit": 0.5 }
} }
\`\`\`

| | |
|---|---|
| \`kind\` | What it does, anywhere. \`look\` only shows. \`puff\` is a hit when its owner presses X: the hand up to the mouth, a cloud of its \`color\` and turbo. \`boost\` is the turbo alone, on X, with a trail of its \`color\`: a drink, rocket skates. Turbo is 1.75 times as fast for 5 seconds, once every 11 seconds, however many things give it. \`spring\` makes every jump 1.3 times as high while it is in use. \`hammer\` is swung with X (a button on phones), once every 1.5 seconds: whoever stands in front of its holder, within about 3 m, flies about 10 m away, with a hit, and is not thrown again for 4 seconds. It bounces as a bounce does too. \`bounce\` makes its wearer an exercise ball while it is in use: whoever runs into them, or is run into by them, bounces off and flies (13 m/s away, 8 up), the wearer gets a small kick back, and a comic burst shows everyone it was a bounce. \`jetpack\` flies while Space is held in the air, until its tank runs dry (it fills again on the ground). |
| \`model\` | A .glb of your own under files/, or \`props:name\` from the library. |
| \`wear\` | \`hand\`, \`back\`, \`head\` or \`body\` (a suit over the whole person: its origin at the chest, about 1.5 m tall with \`fit: 1.5\`; or, better, a suit made on the people's own bones, which runs, jumps and sits with whoever wears it, over their hidden body: every mesh in it skinned to bones named as in the game's people, such as \`Bip01 Spine2\` and \`Bip01 L Forearm\` (open \`<game address>people/male-adult-01.glb\` for them), laid out on their rest pose in metres, feet at 0, facing +z; then \`fit\` does nothing and it is as big as its wearer. To keep the wearer's own legs in sight under it, give its mesh the glTF extras \`{ "shows": "legs" }\` and leave the legs out of the suit: only the hips and legs of the body are drawn, the rest folds away inside the suit). By default: a puff or a boost in the hand, a jetpack, a spring or a bounce on the back, a look on the head. One thing on each. People face +z, y up. |
| \`fit\` | Its longest side, in metres: 0.05 to ${LIMITS.fit}. \`at\` moves it from where it is worn, in metres, and \`turn\` turns it, in degrees. |
| paint | Owners colour what they keep, in their bag: every material of its model named \`paint\` (or starting with it, like \`paint-shell\`) takes the colour they pick, and everyone sees it. The rest keeps its own colours. |
| weight | Everyone near whoever wears it loads its model, phones too: at most ${LIMITS.worn / 1e6} MB and ${LIMITS.wornTriangles.toLocaleString('en')} triangles. One heavier is refused at the check, or not drawn. |
| once bought | Whoever bought it keeps it, even after no version sells it. So once one is bought, its \`kind\` and \`wear\` stay: a version that changes them under the same name is refused; give a new thing a new name. Two changes are fine: a \`look\` may come to do something (a mask sold as a \`look\` becomes a \`bounce\`), and a \`bounce\` may become a \`hammer\` (it still bounces), worn where it was, and everyone who has it gets that. A new model under the same name reaches everyone who has it, so fixes get through. One nobody bought is forgotten once no version sells it. |
| \`price\` | Coins, 1 to ${LIMITS.price.toLocaleString('en')}. The game charges this, whatever plot.js says. It goes to your till, less the burned tenth. |

Sell one with E: \`plot.box({ ... }).use('buy a jetpack', () => plot.say('Fly!'), { item: 'jetpack' })\`. A player pays once; after that, E on
it says "(yours)" and costs nothing. What a player owns is in their bag (I), to use or put away. What was sold stays its buyer's and keeps its look, even when a later version stops selling it.

For $PARTY instead of coins, put it in the shop (see "Selling for real $PARTY") with \`keep: true\` and the same fields, less \`price\`:
\`"shop": { "gold-suit": { "name": "Gold suit", "usd": 20, "keep": true, "kind": "look", "model": "files/gold-suit.glb", "wear": "body", "fit": 1.5 } }\`.
Players buy it on your plot with \`thing.sells('gold-suit')\`, or from anywhere in the world: it is shown in the Shop in the game's menu, with its price.
Once paid it is theirs, worn at once and kept in their bag.

## Limits

${LIMITS.things} things out at once, ${LIMITS.lamps} lamps, ${LIMITS.triangles.toLocaleString('en')} triangles in all models. A plot that throws errors over and over, or takes more than
${LIMITS.late} seconds to answer a frame, is stopped (nothing it built stays) until a new version is live. Files: ${LIMITS.files} at most, ${LIMITS.file / 1e6} MB each,
${LIMITS.bytes / 1e6} MB in all.

Players walk at about 6 m/s and jump about 1.5 m. Many people play on phones: keep it light, and make things big enough to see.

Building a room? The camera follows behind the player and is only kept inside by solid boxes, not by solid models: a ceiling in a solid model can put the camera on the
roof. Keep the ceiling in a model that is not solid, and lay clear boxes along the walls and roof: \`plot.box({ at, size, solid: true, opacity: 0 })\`.
`

const TYPES = `// What plot.js is given. The same as the game's: game/src/core/plots/sandbox.ts.
export type V3 = [number, number, number]
export interface Look { at?: V3; turn?: V3; scale?: number | V3; color?: string; glow?: number; opacity?: number; visible?: boolean }
export interface ShapeOptions extends Look { size?: V3; solid?: boolean }
export interface ModelOptions extends Look { fit?: number; solid?: boolean }
export interface WordsOptions extends Look { size?: number }
export interface ScreenOptions extends Look { size?: [number, number]; pixels?: [number, number] }
export type View = 'first' | 'third' | { at: V3; look: V3; fov?: number; lock?: boolean } | { follow: V3; fov?: number } | null
export type Key = 'up' | 'down' | 'left' | 'right' | 'jump' | 'use' | 'fire' | 'escape' | 'move'
/** A key or a tap. screen: the id of the screen they sit at; at: the pixel tapped on it; hit: the id of your thing a fire hit; point: where.
 *  hud: on your open hud, with at in its pixels; finger: which pointer, 0 the mouse or the first finger; for move, by is how far since the
 *  last one, down whether it is pressed, and from where that press began. */
export interface Press { key: Key; down: boolean; screen?: number; at?: [number, number]; hit?: number | null; point?: V3 | null; hud?: true; finger?: number; from?: [number, number]; by?: [number, number] }
export interface Thing {
  readonly id: number
  set(look: Look): Thing
  play(animation: string, once?: boolean): Thing
  use(does: string, fn?: () => void, o?: { reach?: number; price?: number; item?: string }): Thing
  /** Sell something from the shop in plot.json for $PARTY. fn runs once it is paid. */
  sells(item: string, fn?: (prize?: string) => void, o?: { reach?: number }): Thing
  loaded(fn: (size: V3, animations: string[]) => void): Thing
  remove(): void
}
/** A screen you draw on: draw on ctx, then show(). With use, E sits the player down at it. */
export interface Screen extends Thing {
  readonly canvas: OffscreenCanvas | null
  readonly ctx: OffscreenCanvasRenderingContext2D | null
  readonly width: number
  readonly height: number
  show(): Screen
  opened(fn: (on: boolean) => void): Screen
  close(): void
}
/** A canvas of your own over the whole game: draw on ctx, then show(). open() pops it up after the player's E; Esc or the game's × closes it. */
export interface Hud {
  readonly canvas: OffscreenCanvas | null
  readonly ctx: OffscreenCanvasRenderingContext2D | null
  readonly width: number
  readonly height: number
  readonly on: boolean
  open(): Hud
  show(): Hud
  opened(fn: (on: boolean) => void): Hud
  close(): void
}
export interface Plot {
  readonly id: number; readonly size: V3; readonly name: string; readonly time: number
  readonly me: { at: V3 | null; inside: boolean; tall: boolean }
  box(o?: ShapeOptions): Thing; ball(o?: ShapeOptions): Thing; cylinder(o?: ShapeOptions): Thing; cone(o?: ShapeOptions): Thing
  model(file: string, o?: ModelOptions): Thing
  words(text: string, o?: WordsOptions): Thing
  lamp(o?: { at?: V3; color?: string; reach?: number; strength?: number }): Thing
  sound(name: string, o?: { at?: V3; volume?: number }): void
  say(text: string, seconds?: number): void
  push(speed: V3): void
  place(at: V3): void
  view(how: View): void
  screen(o?: ScreenOptions): Screen
  hud(o?: { pixels?: [number, number]; back?: string | null }): Hud
  choose(title: string, options: string[], pick: (i: number) => void): void
  charge(coins: number, what: string, done: (ok: boolean) => void): void
  draw(name: string, done: (r: { ok: boolean; prize: string; coins: number; why: string }) => void, o?: { show?: number }): void
  stat(label: string, value: string | number | null): void
  meter(label: string, fraction: number | null, text?: string): void
  hold(on: boolean): void
  input(fn: (e: Press) => void, o?: { fire?: string }): void
  picture(file: string, fn: (bitmap: ImageBitmap | null) => void): void
  using(item: string): boolean
  every(seconds: number, fn: () => void): () => void
  after(seconds: number, fn: () => void): () => void
  frame(fn: (dt: number) => void): void
  enter(fn: () => void): void
  leave(fn: () => void): void
  keep(key: string, value: unknown): void
  kept<T = unknown>(key: string): T | undefined
  owns(item: string): boolean
  readonly till: number
  pay(coins: number, why?: string, done?: (ok: boolean) => void): void
  changed(fn: (key: string, value: unknown) => void): void
  send(data: unknown): void
  heard(fn: (data: unknown) => void): void
}
`
const STARTER = `// Your plot. It runs in the browser of everyone who comes near: see AFTERPARTY.md.
/** @param {import('./plot').Plot} plot */
export default function (plot) {
  plot.words(plot.name, { at: [0, 0.2, -10], size: 0.8 })
  const ball = plot.ball({ at: [0, 1, 0], size: [1.5, 1.5, 1.5], color: '#ffcc33', glow: 0.4 })
  plot.frame(() => ball.set({ at: [0, 1 + Math.sin(plot.time * 2), 0] }))
  ball.use('say hello', () => plot.say('Hello from my plot'))
}
`

/** A page for an agent sent here with a link from the game. host: this game's address, ending in '/'. code: from the link, if it came with one. */
export function pageFor(id, code, host, double = false) {
  const okCode = /^[0-9A-F]{5}-[0-9A-F]{5}$/.test(code ?? '') ? code : '<the code from your link>'
  return `# Set up Afterparty plot ${id}

You have been sent here by the owner of plot ${id} in Afterparty (${host}), to set them up to build it.
This page tells you what to do. It only asks you to download one file into a new folder and run it there with Node 18 or later;
it touches nothing outside that folder.

1. Make a new folder for the plot, for example \`afterparty-plot-${id}\`, and work in it.
2. Download the kit: \`curl -fsSL ${host}build/afterparty.mjs -o afterparty.mjs\` (or save ${host}build/afterparty.mjs there).
   It is one readable file with nothing to install. Read it if you like.
3. Run \`node afterparty.mjs setup ${host} ${id} ${okCode}\`. The code works once, for 30 minutes: if it has run out, the owner gets
   a new link in the game, on their plot (E). Setup saves this plot's key in \`.afterparty/\` (kept out of git): never share it or put
   it anywhere public.
4. Tell the owner the plot is ready, and ask what they want to build. Then read AFTERPARTY.md, which setup writes, and build it in \`plot.js\`.

---

${guideFor(double)}`
}

// The kit itself: only when it is run, not when the game host reads the guide from it.
const here = process.cwd(), keyDir = join(here, '.afterparty'), keyFile = join(keyDir, 'plot.json')
const say = s => console.log(s), fail = s => { console.error(s); process.exit(1) }
const conf = () => existsSync(keyFile) ? JSON.parse(readFileSync(keyFile, 'utf8')) : fail('No plot here yet: run setup first (see AFTERPARTY.md, or the page that sent you here).')
async function call(c, path, { method = 'GET', body, raw } = {}) {
  const r = await fetch(new URL(path, c.host), { method, headers: { authorization: `Bearer ${c.key}`, 'x-afterparty-guide': GUIDE_DATE, ...(body ? { 'content-type': 'application/json' } : {}) }, body: raw ?? (body ? JSON.stringify(body) : undefined) })
  const j = await r.json().catch(() => ({})); if (!r.ok) fail(`${r.status}: ${j.message ?? 'the game did not take it'}`); return j
}
/** The files of this version: plot.js, plot.json and what is under files/. */
function files(dir = here) {
  const out = []
  for (const f of ['plot.js', 'plot.json']) if (existsSync(join(dir, f))) out.push(f)
  const walk = d => { if (!existsSync(d)) return; for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else out.push(relative(dir, p).split(sep).join('/')) } }
  walk(join(dir, 'files')); return out
}

/** What the review checks first, without running anything: the files, and what the code says. Returns { problems, notes }. */
export function checkFiles(list, read) {
  const problems = [], notes = []
  if (!list.includes('plot.js')) problems.push('there is no plot.js')
  if (list.length > LIMITS.files) problems.push(`${list.length} files: at most ${LIMITS.files}`)
  let total = 0
  for (const f of list) {
    const b = read(f); total += b.length
    if (!UPLOAD.test(f)) problems.push(`${f}: not a file a plot may have (plot.js, plot.json, and .glb .png .jpg .webp .mp3 under files/)`)
    if (b.length > LIMITS.file) problems.push(`${f}: ${(b.length / 1e6).toFixed(1)} MB, at most ${LIMITS.file / 1e6} MB a file`)
  }
  if (total > LIMITS.bytes) problems.push(`${(total / 1e6).toFixed(1)} MB in all, at most ${LIMITS.bytes / 1e6} MB`)
  if (list.includes('plot.json')) {
    try {
      const j = JSON.parse(read('plot.json').toString('utf8')); if (typeof j.name !== 'string' || !j.name.trim() || j.name.length > 40) problems.push('plot.json needs a "name" of 1 to 40 characters')
      if (j.items !== undefined) {
        const all = j.items && typeof j.items === 'object' && !Array.isArray(j.items) ? Object.entries(j.items) : null
        if (!all) problems.push('items in plot.json is an object of items by name')
        else if (all.length > LIMITS.items) problems.push(`plot.json: at most ${LIMITS.items} items`)
        else for (const [k, o] of all) {
          if (!/^[a-z0-9-]{1,30}$/.test(k)) { problems.push(`plot.json: ${k} is not a name for an item: a to z, 0 to 9 and -`); continue }
          const why = itemWrong(o); if (why) problems.push(`plot.json items.${k}: ${why}`)
          else if (/^files\//.test(o.model) && !list.includes(o.model)) problems.push(`plot.json items.${k}: ${o.model} is not here`)
          else if (/^props:/.test(o.model) && !PROPS.includes(o.model.slice(6))) problems.push(`plot.json items.${k}: there is no ${o.model} in the game's library`)
        }
      }
      const s = shopIn(j, list); if (s.problem) problems.push(s.problem)
      const d = drawsIn(j); if (d.problem) problems.push(d.problem)
      // Something worn is loaded by everyone near whoever wears it, phones too: its model is kept light.
      const kept = j.items && typeof j.items === 'object' && !Array.isArray(j.items) ? Object.entries(j.items) : []
      for (const [k, o] of [...kept, ...Object.entries(s.items ?? {}).filter(([, x]) => x.gear).map(([k, x]) => [k, x.gear])]) {
        if (typeof o?.model !== 'string' || !list.includes(o.model)) continue
        const b = read(o.model), tris = trianglesIn(b)
        if (b.length > LIMITS.worn) problems.push(`plot.json ${k}: ${o.model} is ${(b.length / 1e6).toFixed(1)} MB, and something worn is at most ${LIMITS.worn / 1e6} MB: everyone near whoever wears it loads it`)
        else if (tris > LIMITS.wornTriangles) problems.push(`plot.json ${k}: ${o.model} has ${tris.toLocaleString('en')} triangles, and something worn has at most ${LIMITS.wornTriangles.toLocaleString('en')}: it would not be drawn`)
      }
    } catch { problems.push('plot.json is not JSON') }
  }
  else notes.push('no plot.json: the plot will have no name on its sign')
  let shop = {}; try { shop = shopIn(JSON.parse(read('plot.json').toString('utf8'))).items ?? {} } catch { /* said above */ }
  if (list.includes('plot.js')) {
    const code = read('plot.js').toString('utf8'), bare = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    if (code.length > LIMITS.code) problems.push(`plot.js is ${code.length.toLocaleString('en')} characters, at most ${LIMITS.code.toLocaleString('en')}: the review reads every line`)
    if (!/export\s+default\s/.test(bare)) problems.push('plot.js must say what to build with: export default function (plot) { ... }')
    if (/^\s*import\s[^(]/m.test(bare) || /\bimport\s*\(/.test(bare)) problems.push('plot.js must be one file, with no imports: put everything in it, or bundle it into one readable module')
    for (const [what, re] of [['the network', /\b(fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|navigator\.sendBeacon)\b/], ['storage', /\b(localStorage|sessionStorage|indexedDB|caches)\b/], ['code made from text', /\beval\s*\(|\bnew\s+Function\b|\bFunction\s*\(/], ['the page', /\b(document|window|parent|top|opener)\s*\./]])
      if (re.test(bare)) problems.push(`plot.js reaches for ${what}: a plot has none of it, and the review refuses code that tries`)
    const lines = code.split('\n'); if (lines.some(l => l.length > 1000) || code.length / Math.max(1, lines.length) > 300) problems.push('plot.js looks minified: send it readable, as written')
    for (const m of bare.matchAll(/['"`](files\/[^'"`]+)['"`]/g)) if (!list.includes(m[1])) problems.push(`plot.js uses ${m[1]}, which is not here`)
    for (const m of bare.matchAll(/\.sells\(\s*['"`]([^'"`]+)['"`]/g)) if (!Object.hasOwn(shop, m[1])) problems.push(`plot.js sells ${m[1]}, which is not in the "shop" in plot.json`)
    for (const id of Object.keys(shop)) if (!bare.includes(id)) problems.push(`the shop in plot.json has ${id}, but plot.js never sells it`)
    for (const m of bare.matchAll(/['"`]props:([^'"`]+)['"`]/g)) if (!PROPS.includes(m[1])) problems.push(`there is no props:${m[1]} in the game's library`)
  }
  return { problems, notes }
}

/** A short run of the code, on your own machine, with a stand-in for the game: does it start, and does it keep within its limits? */
async function tryRun(double) {
  const errors = [], counts = { things: 0, lamps: 0, most: 0, screens: 0 }, pictures = new Set(), timers = [], frames = [], enters = [], kept = new Map()
  let time = 0, inside = false
  const thing = () => { counts.things++; counts.most = Math.max(counts.most, counts.things); const t = { id: counts.most, set: () => t, play: () => t, use: () => t, sells: () => t, loaded: () => t, remove: () => { counts.things-- } }; return t }
  const plot = {
    id: 1, size: sizeOf(double), name: 'Preview', get time() { return time }, get me() { return { at: inside ? [0, 0, 8] : null, inside, tall: false } },
    box: thing, ball: thing, cylinder: thing, cone: thing, model: thing, words: thing, lamp: () => { if (++counts.lamps > LIMITS.lamps) errors.push(`more than ${LIMITS.lamps} lamps`); return thing() },
    sound() {}, say() {}, push() {}, place() {}, view() {}, owns: () => false, using: () => false, till: PLOT_TILL,
    screen: (o = {}) => { if (++counts.screens > LIMITS.screens) errors.push(`more than ${LIMITS.screens} screens`); const [w, h] = Array.isArray(o.pixels) ? o.pixels : [320, 180], ctx = new Proxy({}, { get: (c, k) => (k in c ? c[k] : () => ({})), set: (c, k, v) => { c[k] = v; return true } }); return Object.assign(thing(), { canvas: { width: w, height: h, getContext: () => ctx }, ctx, width: w, height: h, show() { return this }, opened() { return this }, close() {} }) },
    hud: (o = {}) => { const a = Array.isArray(o.pixels) ? o.pixels : [1280, 720], k = Math.min(1, LIMITS.hud / Math.max(Number(a[0]) || 1280, Number(a[1]) || 720)), w = Math.max(16, Math.round((Number(a[0]) || 1280) * k)), h = Math.max(16, Math.round((Number(a[1]) || 720) * k)), ctx = new Proxy({}, { get: (c, key) => (key in c ? c[key] : () => ({})), set: (c, key, v) => { c[key] = v; return true } }); return { canvas: { width: w, height: h, getContext: () => ctx }, ctx, width: w, height: h, on: false, open() { return this }, show() { return this }, opened() { return this }, close() {} } },
    choose() {}, charge() {}, draw() {}, stat() {}, meter() {}, hold() {}, input() {}, picture: (f, fn) => { pictures.add(String(f)); if (pictures.size > LIMITS.pictures && errors.every(e => !e.includes('pictures'))) errors.push(`more than ${LIMITS.pictures} pictures: put them on one sheet`); fn?.(null) }, pay() {}, enter: f => enters.push(f), leave() {}, frame: f => frames.push(f), changed() {}, send() {}, heard() {},
    every: (s, f) => { const t = { at: Math.max(0.05, s), every: Math.max(0.05, s), f }; timers.push(t); return () => timers.splice(timers.indexOf(t), 1) },
    after: (s, f) => { const t = { at: s, every: 0, f }; timers.push(t); return () => timers.splice(timers.indexOf(t), 1) },
    keep: (k, v) => { if (!/^[\w.-]{1,40}$/.test(k)) throw new Error(`a kept value needs a plain name, not ${JSON.stringify(k)}`); if (v !== null && JSON.stringify(v).length > LIMITS.value) throw new Error(`${k} is too big to keep`); kept.set(k, v) }, kept: k => kept.get(k),
  }
  const run = f => { try { f() } catch (e) { errors.push(String(e?.stack ?? e).split('\n').slice(0, 3).join(' ')) } }
  try { const m = await import(`${pathToFileURL(join(here, 'plot.js')).href}?t=${Date.now()}`); if (typeof m.default !== 'function') return { errors: ['plot.js has no default function'], counts }; await m.default(plot) } catch (e) { return { errors: [String(e?.stack ?? e).split('\n').slice(0, 3).join(' ')], counts } }
  // Twenty seconds at 30 frames a second, stepping onto the plot after five.
  for (let i = 0; i < 600 && errors.length < 5; i++) {
    time += 1 / 30; if (i === 150) { inside = true; enters.forEach(run) }
    for (const t of [...timers]) if (time >= t.at) { if (t.every) t.at += t.every; else timers.splice(timers.indexOf(t), 1); run(t.f) }
    for (const f of frames) run(() => f(1 / 30))
  }
  if (counts.most > LIMITS.things) errors.push(`${counts.most} things out at once: at most ${LIMITS.things}`)
  return { errors, counts }
}

/** The preview: this plot's files as plot 1, and everything else from the live game, so it runs on the same engine. */
export function preview({ dir = here, host, double = false, port = 4400, quiet = false } = {}) {
  let v = 1, seen = ''
  const sign = () => files(dir).map(f => { const s = statSync(join(dir, f)); return `${f}:${s.size}:${s.mtimeMs}` }).join('|')
  const timer = setInterval(() => { const s = sign(); if (s !== seen) { if (seen && !quiet) say(`changed: version ${v + 1}`); seen = s; v++ } }, 700)
  const cache = new Map(), types = { '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }
  const server = createServer(async (q, r) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '')
    try {
      if (q.method !== 'GET') return r.writeHead(405).end()
      if (!path) return r.writeHead(302, { location: `/preview.html${double ? '?double' : ''}` }).end()
      if (path === 'plots/index.json') {
        let name = 'Your plot', shop, draws, items = {}
        try { const j = JSON.parse(readFileSync(join(dir, 'plot.json'), 'utf8')); name = j.name || name; shop = shopIn(j).items; draws = drawsIn(j).draws; for (const [k, o] of Object.entries(j.items ?? {})) if (!itemWrong(o)) items[k] = { ...o, v, sold: true } } catch { /* none */ }
        return r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ plots: [{ id: 1, v, name, owner: '', till: PLOT_TILL, items, ...(shop ? { shop, open: true } : {}), ...(draws ? { draws } : {}) }] }))
      }
      const m = /^plots\/1\/v\d+\/(.+)$/.exec(path)
      if (m) { if (!UPLOAD.test(m[1]) || !existsSync(join(dir, m[1]))) return r.writeHead(404).end(); return r.writeHead(200, { 'content-type': types[extname(m[1])], 'cache-control': 'no-store' }).end(readFileSync(join(dir, m[1]))) }
      if (!/^(preview\.html|assets\/[\w.-]+|people\/[\w./-]+|props\/[\w./-]+|sounds\/[\w.-]+|fonts\/[\w.-]+)$/.test(path) || path.includes('..')) return r.writeHead(404).end()
      let got = cache.get(path)
      if (!got) { const a = await fetch(new URL(path, host)); if (!a.ok) return r.writeHead(a.status).end(path === 'preview.html' ? 'This game has no preview yet. Ask the Afterparty team.' : ''); got = { type: a.headers.get('content-type') ?? 'application/octet-stream', body: Buffer.from(await a.arrayBuffer()) }; if (path !== 'preview.html') cache.set(path, got) }
      const head = { 'content-type': got.type, 'cache-control': 'no-store' }
      if (/(^|\/)plotbox-[\w-]{6,}\.js$/.test(path)) head['content-security-policy'] = "default-src 'none'; script-src 'self'; connect-src 'none'" // as the game host has it
      r.writeHead(200, head).end(got.body)
    } catch (e) { if (!r.headersSent) r.writeHead(502).end(String(e.message)) }
  })
  return new Promise(done => server.listen(port, '127.0.0.1', () => { const url = `http://localhost:${server.address().port}/`; if (!quiet) say(`Preview: ${url}\nIt reloads whenever a file changes. Ctrl+C stops it.`); done({ url, close: () => { clearInterval(timer); server.close() } }) }))
}

const commands = {
  async setup(host, id, code) {
    if (!/^https?:\/\//.test(host ?? '') || !/^\d{1,6}$/.test(id ?? '') || !code) fail('usage: node afterparty.mjs setup <game address> <plot> <code>')
    host = host.replace(/\/?$/, '/')
    const r = await fetch(new URL(`plots/${id}/key`, host), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) }), j = await r.json().catch(() => ({}))
    if (!r.ok) fail(j.message ?? `the game said ${r.status}`)
    mkdirSync(keyDir, { recursive: true }); writeFileSync(keyFile, JSON.stringify({ host, plot: Number(id), key: j.key, ...(j.double ? { double: true } : {}) }, null, 2)); writeFileSync(join(keyDir, '.gitignore'), '*\n')
    const gi = join(here, '.gitignore'); if (!existsSync(gi) || !readFileSync(gi, 'utf8').includes('.afterparty')) writeFileSync(gi, `${existsSync(gi) ? readFileSync(gi, 'utf8').replace(/\n?$/, '\n') : ''}.afterparty/\nnode_modules/\n`)
    writeFileSync(join(here, 'AFTERPARTY.md'), guideFor(j.double)); writeFileSync(join(here, 'plot.d.ts'), TYPES)
    if (!existsSync(join(here, 'plot.js'))) writeFileSync(join(here, 'plot.js'), STARTER)
    if (!existsSync(join(here, 'plot.json'))) writeFileSync(join(here, 'plot.json'), JSON.stringify({ name: `Plot ${id}`, about: '' }, null, 2) + '\n')
    mkdirSync(join(here, 'files'), { recursive: true })
    say(`Plot ${id} is set up${j.live ? ` (version ${j.live} is live now)` : ''}. Read AFTERPARTY.md, build in plot.js, try it with "node afterparty.mjs preview", send it with "node afterparty.mjs push".`)
  },
  async preview() { const c = conf(); await preview({ host: c.host, double: c.double }) },
  async check(quiet = false) {
    const list = files(), { problems, notes } = checkFiles(list, f => readFileSync(join(here, f)))
    for (const n of notes) say(`note: ${n}`)
    if (problems.length) { for (const p of problems) console.error(`problem: ${p}`); fail(`${problems.length} to put right before it can go.`) }
    const { errors, counts } = await tryRun(existsSync(keyFile) && conf().double)
    if (errors.length) { for (const e of errors) console.error(`problem when it ran: ${e}`); fail('Put that right before it can go.') }
    if (!quiet) say(`Looks right: ${list.length} files, up to ${counts.most} things out in a 20 second run. The review looks at how it plays and what is in it once it is live.`)
    return list
  },
  async push(...note) {
    const c = conf(), list = await commands.check(true), { upload } = await call(c, `plots/${c.plot}/upload`, { method: 'POST' })
    for (const f of list) await call(c, `plots/${c.plot}/upload/${upload}/${f}`, { method: 'PUT', raw: readFileSync(join(here, f)) })
    const j = await call(c, `plots/${c.plot}/upload/${upload}/send`, { method: 'POST', body: { note: note.join(' ') } })
    say(j.state === 'live' ? `Version ${j.version}: ${j.message}` : `Version ${j.version} sent. ${j.message}`)
  },
  async status() {
    const c = conf(), j = await call(c, `plots/${c.plot}/status`)
    say(`Plot ${j.plot}${j.name ? `, ${j.name}` : ''}: ${j.live ? `version ${j.live} is live` : 'nothing live yet'}.`)
    for (const v of j.versions.slice(-10)) say(`  v${v.n} ${v.state === 'refused' ? 'taken down' : v.state}${v.unseen && v.state === 'live' ? ', not looked at yet' : ''}${v.note ? ` (${v.note})` : ''}${v.why ? `: ${v.why}` : ''}`)
    if (typeof j.guide === 'string' && j.guide > GUIDE_DATE) say(`\nThe guide is newer on the game. ${typeof j.news === 'string' ? j.news.replace('<game address>', c.host) : ''}`)
  },
  /** Write the guide and plot.d.ts again, from this kit: after downloading a newer one. */
  async guide() {
    const c = conf(); writeFileSync(join(here, 'AFTERPARTY.md'), guideFor(c.double)); writeFileSync(join(here, 'plot.d.ts'), TYPES)
    say(`AFTERPARTY.md and plot.d.ts are up to date (${GUIDE_DATE}). Read "Things to keep" for what is new.`)
  },
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, ...args] = process.argv.slice(2)
  if (!Object.hasOwn(commands, cmd ?? '')) fail('usage: node afterparty.mjs setup <game address> <plot> <code> | preview | check | push ["what changed"] | status | guide')
  await commands[cmd](...args)
}
