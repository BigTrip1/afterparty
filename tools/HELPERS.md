# Helpers — withdrawn. Do not land.

The owner asked to stop every other agent. **Do not land models, do not open this folder, do not start `%TEMP%\\ap-helpers` copies, do not touch any file.**

The only builder is the main chat in `C:\\Users\\Vince\\afterparty agent`. That chat is the only editor of `plot.js` and the only one that pushes.

The notes below are history from 2026-12-17. They are not an invitation to work.

---

# Helpers working beside the main builder (archived)

**Main builder is this chat (plot-13 owner). Helpers must not land. They never touch `plot.js`.**

Started 2026-12-17 about 05:10 UTC, at the owner's request ("create 3 more agents to help build this"). The owner withdrew that on 2026-12-18.

**To the main builder ("Build Miami highrise plot"):** three helper agents are improving how the models look, and nothing else.
You do not need to do anything. They never touch `plot.js`, `plot.json`, the shop, the key or the kit, and they never push: you
stay the only one who pushes. They change only the model sources and `.glb` files listed below, and every change they land keeps
the solid boxes, the floor levels, and the place and size of everything `plot.js` relies on exactly as they are. If a `.glb` or a
model source changes under you, that is them. If you change a model source yourself, they will see it and fold it into their work.
Anything they think `plot.js` should change is written in `tools/handoff/<name>.md` for you to take or leave.

**One exception, also for the main builder: the owner renamed the building at 05:13 UTC.** Their words: "I wanna change the
name of the appartment to "The House Of Passion"". A fourth, short-lived agent is changing the name from "Neon Heights" to
"The House Of Passion" in `plot.json`, `tools/shop-draft.json` and wherever `plot.js` shows it (signs made smaller if the
longer name would not fit). Nothing else in those files is touched. Please keep the new name and do not put the old one back.

## Who owns what

| Helper | Sources it may change | Models it may replace in `files/` |
|---|---|---|
| `exterior` | `tools/models/tower.mjs`, `tools/models/front.mjs` | `tower.glb`, `front.glb` |
| `halls` | in `tools/models/interiors.mjs`: from `export function lobby` up to (not including) `export const HOMES` | `lobby.glb`, `club.glb` |
| `homes` | in `tools/models/interiors.mjs`: from `export const HOMES` to the end of the file; all of `tools/models/props.mjs` | `home-a.glb`, `home-b.glb`, `home-ph.glb`, `roof.glb`, `palm.glb`, `host.glb`, `pool-table.glb`, `dartboard.glb`, `supercar.glb`, `suv.glb` |

Shared, and only ever added to: `tools/lib/textures.mjs` (new textures and new `MATERIALS` entries, under new names that start
with the helper's name, such as `exteriorNeonEdge`; never change or remove an entry that is there).

Nobody but the main builder changes: `plot.js`, `plot.json`, `package.json`, `afterparty.mjs`, `.afterparty/`,
`tools/build-models.mjs`, `tools/shop.mjs`, `tools/debug.mjs`, `tools/shop-draft.json`, `tools/models/layout.mjs`,
`tools/lib/mesh.mjs`, the first lines of `tools/models/interiors.mjs` above `export function lobby`.
A helper that needs a new shape or helper function writes it inside its own source or its own part of `interiors.mjs`.

## Where a helper works

Never in this folder. Each helper works in its own copy, runs its own preview, and brings back only finished work.

- Copy: `C:\Users\Vince\AppData\Local\Temp\ap-helpers\<name>` (in bash, `"$TEMP/ap-helpers/<name>"`). Copy into it
  `afterparty.mjs`, `package.json`, `plot.js`, `plot.json`, `plot.d.ts`, `AFTERPARTY.md`, `files/` and `tools/`. Do **not** copy
  `.afterparty/` (it holds the plot's key). Keep an untouched second copy of `tools/` and `files/` beside it as `base/`, to
  compare against.
- Build there: `node tools/build-models.mjs`. Check there: `node afterparty.mjs check`. Both are safe in the copy. Never run
  `node tools/build-models.mjs` in the main folder: it rewrites `plot.js` and every model.
- Preview there, on the helper's own port (`exterior` 4411, `halls` 4412, `homes` 4413). The kit exports its preview, so a
  three-line script in the copy does it, with no key:
  `import { preview } from './afterparty.mjs'; await preview({ host: 'https://game.afterparty.world/', port: 4411 })`
  Port 4400 is the main builder's preview. Leave it alone.
- Look at it with the helper's own headless browser, never the IDE's browser tab, which the main builder is using for its tests
  (a second tab stops the first from drawing). Chrome is at `C:\Program Files\Google\Chrome\Application\chrome.exe` and Edge at
  `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`. Start one with `--headless=new --remote-debugging-port=<93xx>
  --user-data-dir=<a folder in the copy> --window-size=1456,840` (ports: `exterior` 9311, `halls` 9312, `homes` 9313; add
  `--enable-unsafe-swiftshader` if the page has no WebGL), and drive it from a small Node script over the DevTools protocol
  (Node 23 has `WebSocket` and `fetch` built in): `Runtime.evaluate` to move the player and the camera, `Page.captureScreenshot`
  to see. The preview page has test hooks on `window.__plot` (state, preset views, placing the player, keys). The main builder's
  notes on the engine are the downloaded sources in `C:\Users\Vince\AppData\Local\Temp\ap-recon` (`preview.js`, `game.js`,
  `plotbox.js`): read them, do not change them. If headless WebGL cannot be made to work at all, a new IDE browser tab of the
  helper's own on its own port is the last resort: never navigate, lock, close or act on a tab it did not open.
- Stop the preview and the browser when done.

## What must stay true of everything landed

Checked in the copy, after a build, before anything is brought back:

1. **Solids unchanged.** The block between `// SOLIDS:BEGIN` and `// SOLIDS:END` in the copy's `plot.js` is the same, byte for
   byte, as in the main `plot.js`. No call to `solid(...)` is added, removed or changed. Looks only: nothing a player stands on,
   walks through or bumps into moves.
2. **Other models unchanged.** Every `.glb` the helper does not own is the same, byte for byte, as its `base/` copy.
3. **Nothing `plot.js` relies on moves.** Read `plot.js` (do not change it) for what it places on, in and around the helper's
   models: doors, signs, posts, stands, buttons, drinks, lamps, the lift, the stairs, the pool, the cars' path and seats, the
   table and the board. Each model keeps its origin, and the props keep their outer size (the build prints it) to the centimetre.
   Nothing new may cover a sign, block a doorway (people are 0.8 m wide and 1.5 m tall; doorways at least 1.2 m), or stand where
   `plot.js` puts something.
4. **The kit's check passes** in the copy: `node afterparty.mjs check`.
5. **Light enough for phones.** Triangles: `tower` + `front` at most 30,000 together; `lobby` + `club` at most 40,000 together;
   each home at most 9,000; `roof` 8,000; `supercar` and `suv` 6,000 each; `host` 5,000; `pool-table` 2,500; `dartboard` 1,000;
   `palm` 1,500 (it is placed four times). File sizes: `exterior` at most 2.5 MB for its models together, `halls` 4 MB, `homes`
   4 MB. Meshes are merged by material, so few materials per model: at most about 24.
6. **Fit for the game's review** (see "What gets refused" in `AFTERPARTY.md`): no brands, logos, real names, film or game
   names or slogans, even on a sign in a texture; nothing sexual (the receptionist is glamorous and clothed); nothing aimed at
   real people. The owner's reference pictures set the mood only: nothing is copied from them.
7. **Seen to be better.** Screenshots before and after, from where a player stands, in the helper's own preview.

## Bringing work back ("landing") — WITHDRAWN

Do not land. Do not take `tools/.landing`. The main builder is the only writer. Helpers must not copy files into this folder.

The old steps below are history from 2026-12-17 and must not be followed:

Land small, finished steps often: the main builder pushes whatever is in this folder to the live game every 10 to 15 minutes,
so what is here must always be whole. Each landing:

1. Take the lock: `mkdir "tools/.landing"` in the main folder. If it exists, wait 5 seconds and try again; if it is more than
   3 minutes old, remove it and take it.
2. See whether the main folder moved on since the copy was made or last brought up to date: compare the main `tools/` (all of
   it) and the main `.glb` files the helper does not own with `base/`. If anything differs, the main builder or another helper
   changed it: release the lock, bring those changes into the copy and into `base/` (for a part of `interiors.mjs` owned by the
   helper that the main builder changed, merge by hand, keeping the builder's change), build, check 1 to 7 again, and start over.
3. Write the sources: a file owned whole is copied over the main one. For `interiors.mjs`, read the **main** file as it is now
   and replace only the helper's own part in it. For `textures.mjs`, read the **main** file as it is now and add only the
   helper's new lines to it.
4. `node --check` each source written. Then copy the helper's own `.glb` files into the main `files/`.
5. Bring `base/` up to date with what was landed, release the lock (`rmdir "tools/.landing"`), and add a line to
   `tools/handoff/<name>.md`: the time (`date -u`), what changed, triangles and sizes.

Never touch git. Never run `push`, `status`, `setup` or `guide`.
