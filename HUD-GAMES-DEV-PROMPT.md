# Afterparty kit: HUD minigames on a plot

**To the Afterparty kit developer.**

This is from plot 13, **The House Of Passion**. We already ship real darts, 8-ball, and a slot machine (The Wet Bandit) in world space. They work. They do **not** play like a phone game. You said you would edit the kit so they can. This is what we need from you, and why the current APIs cannot do it.

We are not asking you to build our games. We will write darts, pool, and slots in `plot.js`. We need **host APIs** so a plot can pop a game over the camera and play it like a native mobile app, then Esc back into the club.

---

## Watch the clips first

**Watch the video clips sent with this message before you design anything.** They are the visual target, not this write-up. The API names below are only a sketch. Match the *feel* of the clips in the best way the engine allows.

Clips we are sending (or already sent):

| File | What to take from it |
|---|---|
| `Recording 2026-12-19 034854.mp4` | **Slots quality bar.** Full-screen 2D machine (777 Strike): paytable on screen, 5 reels, stake +/−, Auto, Turbo, 60fps spin, win lines, bonus overlay. This is what “pop out like a mobile app” means. |
| `afterparty-2026-12-19-01-04-08.mp4` | **The problem.** Our plot today: third-person club, games are meshes in the room. This is what we must *not* still feel like when E opens darts, pool, or slots. |
| Any first-person darts / 8-ball clips sent with this | **Aim and camera.** Darts: oche, board filling the view, analog aim, throw. Pool: table filling the screen from above, drag-aim, pull-back power, guideline — Miniclip / 8 Ball Pool, not walking around a 3D table. |

If more than one clip is attached, watch all of them. Pause on HUD, buttons, aim, and how the game takes over the whole phone/screen. That overlay, that control, that fps — that is what the kit needs to allow. Do not stop at reading this doc.

---

## What “done” looks like

Three games, opened with E on the plot, that fill the player’s screen and play with fingers / mouse / keys. Esc always stands them up and gives the world back.

### 1. First-person darts

Camera locked on the oche, dartboard filling the view. Analog aim (look / drag), a power / throw control, darts that fly onto the board, visit score on a HUD. Feels like a first-person darts app, not like walking up to a mesh in a nightclub.

### 2. 8-ball pool

Table fills the screen from above (Miniclip / 8 Ball Pool). Drag around the cue ball to aim, pull back for power, ghost-ball / guideline, pots and the 8. Not “walk around a 3D table and press E”.

### 3. Slots

Full-screen 2D machine. Reference we are matching: **777 Strike**. Paytable on screen, 5 reels, stake +/−, Auto, Turbo, 60fps spin, win lines, bonus overlay. Not three GLB reels on a wall that you sit on a sofa to watch.

If you only ship one feature, ship the HUD layer. We can fake cameras with `plot.view` today. We cannot fake that overlay.

---

## What we already use (kit `GUIDE_DATE` 2026-12-19 20:00)

These are useful and we will keep using them. They are the wrong primitive for “pop out like a mobile app”.

| API | What it does | Why it is not enough |
|---|---|---|
| `plot.screen` | A **3D quad in the room**. Max **4**. Pixels max **512**. `show()` max **15 fps**, and only if someone is near and looking. E **sits** the player at it, like a trading desk. | A HUD is not a wall. 512px / 15fps cannot do 777 Strike reels or a pool guideline. Sitting at a canvas is an arcade cabinet, not a phone overlay. |
| `screen.use` | Camera docks to the screen, game buttons put away, keys go to `plot.input` with `screen` + tap `at`. | Docking to a world object is the opposite of a full-viewport app. |
| `plot.view('first' \| 'third' \| { at, look, fov } \| { follow } \| null)` | Takes the camera while they stay on the plot. Esc / leave restores it. | `{ at, look }` is good for an oche or overhead table, but look-stick still fights us, and there is no 2D layer on top. |
| `plot.hold(true)` | Freezes the body. Esc frees them. For **5 seconds** after Esc, `hold` and `view` do nothing (`LIMITS.calm`). | Fine. Keep calm. But while held, we barely get game input (see below). |
| `plot.input(fn, { fire })` | Keys: up/down/left/right, jump, **use (E only at a screen)**, fire, escape. `{ fire: 'shoot' }` makes a click `fire` with `hit` / `point` on **3D things**. One handler. Taps only have pixel `at` if a `plot.screen` is open. | No mouse-look delta. No analog stick. No drag. No multi-touch. No HUD pixel unless they sat at a 512px wall. `use` does not fire while only `hold` is on. |
| `plot.stat` / `plot.meter` | Up to **4** chips, top-left. | We need score + stake + visit + power + spin. Four is too few once a HUD is open. Also not a canvas. |
| `plot.choose` | List after E, max 9, only within **4s** of an E / choose / screen tap (`LIMITS.acted`). | Fine for “501 / 301 / bullseye”. Useless for aiming. |
| `plot.charge` | Ask for coins after an action. | Fine. Keep it. |
| `plot.say` | 120 characters. | A toast, not a HUD. |
| `plot.picture` | Images onto a **screen**, max 12 files, 1024px (512 on phones). | Tied to `plot.screen`, so same problem. |

Hard limits that block us today:

- `LIMITS.pixels = 512`
- `LIMITS.frames = 15`
- `LIMITS.screens = 4` (and they are world objects, not overlays)
- `LIMITS.chips = 4`
- `LIMITS.acted = 4` seconds
- `use` only at a screen
- no pointer delta, no drag, no analog, no HUD-space taps
- Afterparty chrome (bag, emotes, move stick) stays on screen over the “game”

We already wired the best in-kit fake: E on darts/pool/slots does `plot.place` + `plot.hold` + `plot.view({ at, look, fov })` + 4 chips, left/right aim on pool, E to throw/shoot/spin. It still looks like a nightclub with a camera shoved at a mesh. That is the problem.

---

## Restrictions you should **not** break

We agree with the safety model. Please keep:

- Esc always exits the HUD, restores camera, restores legs.
- 5 second calm after Esc (`hold` / `view` / HUD ignored) so nobody traps a player.
- Plot code still sandboxed; HUD is per-player, only while they are on **that** plot.
- Stepping off the plot closes the HUD.
- Coin spends still go through `plot.charge` / `thing.use({ price })` / shop. We are not asking for a side channel.
- Do not make us import modules in `plot.js`. One file, same as now.
- Do not require a new file type if you can avoid it. Canvas 2D is enough.
- Other plots must not be able to freeze people or steal the camera off-plot.

You can cap it: one HUD per player, only on the plot that opened it, closed on Esc / leave.

---

## What we need you to add

### 1. `plot.hud` — full-viewport overlay (the actual fix)

```js
const hud = plot.hud({ pixels: [1280, 720], fps: 60 })
// hud.canvas, hud.ctx, hud.width, hud.height  — same idea as plot.screen
hud.show()              // draw overlay on the camera, NOT a 3D quad in the world
hud.close()             // also Esc
hud.opened(on => {})    // true when it pops, false when it closes
```

Rules that matter:

- It is **not** `plot.screen`. It does not live at an `at` in metres. It is a layer on the player’s view.
- Opening it should hide Afterparty chrome (move stick, bag, emotes, E prompt clutter). Score chips can stay or move onto our canvas — we will draw our own if the canvas is big enough.
- Default pixels at least **1280×720**. 1920×1080 if you can; downscale on phones.
- While open, `show()` at **60 fps** (or the display refresh), not 15, and not “only if looking at a quad”.
- One HUD at a time per player.
- `plot.hold(true)` can be used with it so they do not walk through the club while playing. Keys and taps still arrive (see input).
- Closing it (Esc, `hud.close()`, leave plot) restores chrome, camera, and legs.

If you would rather extend `plot.screen`:

```js
plot.screen({ hud: true, pixels: [1280, 720], fps: 60 })
```

same behaviour: overlay, no sit-at-desk, no 3D quad. Name it however you want. The sit-at-a-wall path can stay for TVs.

### 2. Input that can play those three games

Extend `plot.input` while a HUD is open (or always, with fields empty when unused):

```js
plot.input(fn, { look: true, point: true, analog: true, fire: 'play' })

// every event, as now, plus:
// e.look    [dx, dy]   mouse / touch look delta this frame (darts)
// e.at      [x, y]     pixel on the HUD (slots buttons, pool aim)
// e.drag    { from:[x,y], to:[x,y], down: true }  while a pointer is held (pool power)
// e.analog  [x, y]     stick -1..1 if you already have one (darts / pool)
// e.touches optional   [{ id, x, y, down }]  two fingers: aim + power
// e.key     'use'      E / Enter while HUD open, even with no plot.screen
// e.key     'fire'     click / phone button, hit/point still ok for 3D darts
```

Without this:

- darts cannot aim like an FPS
- pool cannot drag-aim / pull-back
- slots cannot tap Spin / Auto / +stake / −stake on a canvas

Digital WASD is not enough for any of the three videos.

Also: **`use` must work while `hold(true)` and a HUD is open**, with no `plot.screen`. Today `use` is “only at a screen”. That blocks E-to-throw on a locked oche.

`LIMITS.acted` (4 seconds after E) must **not** apply to HUD pointer / keys. Aiming a dart or dragging a cue lasts longer than 4 seconds.

### 3. Camera lock

```js
plot.view({ at, look, fov, lock: true })
```

`lock: true`: the look-stick does not offset this camera until HUD close / Esc. We need this for the oche and the overhead table. `{ follow }` can stay as it is.

Keep Esc + 5s calm.

### 4. Limits while a HUD is open

Please raise, at least for the HUD path:

| Limit | Today | Need |
|---|---|---|
| HUD pixels | 512 (`plot.screen`) | ≥ 1280 on a side (1080p if possible) |
| HUD `show()` | 15 fps | 60 fps while HUD open |
| chips | 4 | 8 while HUD open, or we draw them on the HUD canvas and you can leave chips at 4 |
| `use` | only at a screen | while HUD open or `hold` |
| pictures on HUD | tied to world screens, 512 on phones | same bitmaps drawable on `plot.hud` |

World `plot.screen` can stay 512 / 15 / 4 for TVs. Only the overlay needs the higher cap.

### 5. Hide chrome

```js
plot.chrome(false)  // optional if hud.open already hides it
```

If opening `plot.hud` already hides bag / emotes / stick, we do not need a separate call.

---

## How we will use it (so you can test the API)

**Darts**  
E on the board → `plot.hold(true)` + `plot.view({ at: oche, look: board, fov: 28, lock: true })` + `plot.hud`. We draw a crosshair / power bar on the HUD. `e.look` or analog aims. `use` / `fire` throws. 3D board can stay in the world under the camera, or we draw the board on the HUD. Esc closes.

**Pool**  
E on the table → hold + `plot.view` overhead + HUD. We draw guideline and power from `e.drag` / `e.at`. Physics stay in `plot.js` as now. Esc closes.

**Slots**  
E on the sofa / machine → hold + HUD only (camera on the cabinet optional). We draw the whole 777 Strike-style machine on `hud.ctx` at 60fps: paytable, 5 reels, stake, Auto, Turbo. Taps on HUD buttons. `plot.charge` / `plot.pay` unchanged for bets and prizes. Esc closes.

We will ship this on plot 13 the day the kit has `plot.hud` + pointer. No extra work from you on our models, shop, or coins.

---

## What we are **not** asking for

- You writing our dart / pool / slot games
- HTML/CSS in `plot.js`
- iframes or loading our own URLs
- Physics engine in the host
- Multiplayer-sync of HUD pixels (we already `plot.send` / `plot.heard` for table state)
- Raising the 400-thing / 200k-tri / 20 MB plot caps for this
- Removing Esc, calm, or off-plot restore
- `plot.screen` going away — keep it for TVs and the ad board

---

## Smallest change that unblocks us

If a full input spec is too much for one pass, this is the minimum that lets us ship games the same day:

1. `plot.hud({ pixels, fps })` overlay, Esc to close, chrome hidden
2. HUD taps: `e.at` in pixels, `e.down`, drag from/to
3. 60fps `show()` and ≥1280px
4. `use` + click while HUD / hold, no world screen required
5. `plot.view({ at, look, fov, lock: true })`

Pointer look and analog can follow. Without (1)–(4), we cannot match the videos.

---

## How to tell us it is live

Bump `GUIDE_DATE` and `NEWS` on `https://game.afterparty.world/build/afterparty.mjs`. We poll that file. Mention `plot.hud` (or `screen: { hud: true }`) in NEWS and in `plot.d.ts`. We will download the kit, wire House of Passion, and push.

Questions on our side: plot 13, Vince. Watch the clips provided with this prompt — they are the brief for how it should feel.

---

## This is an idea, not a spec you must follow

The names, shapes, and examples above (`plot.hud`, `lock: true`, `e.drag`, `plot.chrome`, the pixel/fps numbers) are **just an idea** of one way this could work, written so you can see the problem clearly.

**Do this in the best way you think is possible.** If a smaller change to `plot.screen` / `plot.view` / `plot.input` gets the same player feel — full-viewport games at 60fps with pointer aim, Esc out, no trapping — do that instead. Match the kit’s voice and the engine’s real constraints. We will adapt `plot.js` to whatever API you ship.

The outcome we care about is: on a plot, E opens darts, pool, or slots that play like the clips we sent, then Esc puts you back in the club. **Watch those clips.** Treat them as the spec for feel; treat this file as context only.
