# Board

Kept by Ace. Work that is not here does not start. Two agents never have the same file.

Live: version 43. Kit: 2026-12-29 14:00, up to date. Code: 184,242 of 200,000 characters.

## Now

| Agent | Task | May change |
|---|---|---|
| Chip | Play-test every game on a wide screen and an upright phone. Rank the realism and control problems. | Nothing: report only |
| Cars chat, as Mason | Installing the new guests. Saved work at 01:24, test copy on port 4430. | `src/property/`, `tools/import/`, the guests in `files/` |
| Mason | The walk is done, see below. Waits: the cars chat has the property files. | Nothing until the guests are in |
| Reel | Bet sizes 2, 10, 20 and 50, a round of 5 spins for one payment box, and the phone picture fix. | `tools/slots/` |

## Waiting for Vince

- **Slots space**: simplify some machines, or drop a feature (laser show 6,046, roof ad board 5,552, volleyball 3,713, zip line 2,642, dance floor 1,543 characters).
- **GitHub**: every commit goes straight to the public repo, by the hook `.git/hooks/post-commit`. Keep it so, or turn it off?
- **Commit** of the new workspace (the split, the agents, the rules). Not committed yet, and with the hook on it would be public at once.

## Next

1. **Reel**: put the new slots in and take the old ones out. Vince approved Flamingo Fizz on 2026-12-30. Needs Ace for `src/core/hud.js`, `src/core/hud-wiring.js`, `src/order.json` and `plot.json`.
2. **Chip**: fix the top problems from the play-test.
3. **Mason**: build the upgrades Vince picks.
4. **Mason, Chip, Ace**: take out 9,392 characters of dead and repeated code that Reel found. Chip first confirms by playing that the old pool and darts aiming is unreachable.

## Building walk (Mason, 2026-12-30)

Pictures: `.afterparty/try/mason-test/`. Proposed order, waiting for Vince's go:

1. New guests: the cars chat is on it. For its attention: picture memory would rise from 17.4 to 38.4 MB (aim 30), triangles to about 111,000 (aim 100,000), and the new guard has no rifle. Ace builds and checks when it is done.
2. Club beams through the spa floor, blue ceilings (`tools/models/tower.mjs:138`), unreadable roof signs (`src/core/start.js:55`, Ace).
3. Compress 24 models and drop indoor shadows: files 9.1 to 4.6 MB on a private copy.

Then, if Vince picks them: closed wheel arches on the cars, black and gold ceilings, a real spa, dressed tables and VIP floors, brass stands, night lighting for the cars. Wrong texts: a basement that does not exist, "twelve floors down", a gold cross in `plot.json`, "Lift reset. Lobby."

## Slots map (Reel, 2026-12-30)

- The switch fits: 197,710 of 200,000 characters with Flamingo Fizz in and the old slots out. Kit check passed on a scratch copy, not played.
- The other machines, high-roller slots, passes and coin tables need an estimated 18,000 to 27,700 more. After the dead code is out, still about 6,300 to 16,000 short.
- Before the switch: phones get a smaller symbol sheet and the engine would cut out the wrong symbols (read in code, not seen on a phone). Reel fixes it in `tools/slots/`.
- The switch is one step by Reel and Ace together: old and new do not fit side by side, and `plot.json` changes with the code.

## Known problems

- The afterparty review said of version 42 that the rear door label asks 300 coins while the door costs 5 $PARTY. Not checked since.
- `tools/shop-draft.json` is older than `plot.json`. `tools/shop.mjs` refuses to run until it is brought up to date.

## Done

- 2026-12-30: elevator floors on the full screen, opened by one E. Ridden with mouse, touch and keys in the preview. In `plot.js`, not live. `elevator.js` is Mason's again.
- 2026-12-30: safe point committed (`19ce5e6`). The project's git hook also sent it to the public GitHub repo. `plot.js` split into `src/`, the same byte for byte. Team, rules, kit watch and archive set up.
