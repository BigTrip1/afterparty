# Board

Kept by Ace. Work that is not here does not start. Two agents never have the same file.

Live: version 46 (new guests and cars, games fixed, clean-up). Kit: 2026-12-29 14:00, up to date. Code: 168,855 of 200,000 characters.

## Now

| Agent | Task | May change |
|---|---|---|
| Mason | **Round 3.** Ceilings, VIP showpiece, tables floor, spa, picture memory under 30 MB. | `src/property/`, `tools/models/`, `tools/import/`, `tools/lib/`, the property's `files/` |
| Reel | Done: five machines, ready in `.afterparty/try/v47/` (version 46 plus the slots) and on http://localhost:4400. | - |
| Chip | **Round 3.** Club music, a dance floor with a beat, a real volleyball net. At most 600 characters more. | `src/games/`, its sounds in `files/` |
| Ace | Version 47 waits for Vince's yes. Then push it from `.afterparty/try/v47/`, run `node .afterparty/switch/apply.mjs .` on the real project, and delete `tools/slots/slots.js` and `draws.json`. | `src/core/`, `src/slots/`, `plot.json` |

## Plan

From all chats and saved plans, checked against the code on 2026-12-30. Each round goes live only after Vince says push.

**Round 1: what everybody sees**

1. Mason: guests. The cars chat had them ready in `.afterparty/show/` and `.afterparty/guests/` when it was stopped at 01:25. Mason finishes it.
2. Mason: cars that stand out by day and by night.
3. Mason: compress 24 models, 9.1 to about 4.6 MB.

**Round 2: games and slots**

4. Chip: fix the play-test problems 1 to 8, 10 and 11, and take out the dead aiming code. Later: a real volleyball net and rally, a dance beat you can hear.
5. Chip: paid wins on the 21 and roulette posts are lost when the till is short (`tables-floor.js:9` and `:18` skip `pay()`).
6. Reel with Ace: new slots in, old slots out, in one step. Needs the room from 4.

**Round 3: the floors**

7. Mason: light beams through the spa floor, sky-coloured ceilings, laser beams through rooms, wrong texts.
8. Mason: a real spa, dressed VIP and tables floors, brass stands instead of glowing sticks, light in the dark rooms.
9. Mason: something to see on the plain back and sides of the building.
10. Ace with Chip: music that plays in the club (`plot.loop`), a dance floor where players really dance (`plot.act`).

**Round 4: more slots**

11. Reel: five machines in all, two cabinets of each.
12. Ace: the Games Pass, and the High Roller pass for the VIP floor with its own machines and tables.

## Decided by Vince on 2026-12-30

- No free coins at the door: visitors play with their own coins.
- The High Roller pass opens a dressed-up VIP floor with its own machines and tables.
- Slots play with the coins in the player's own account, and wins come out of the till.
- The rest is up to Ace. So: five different machines, two cabinets of each, instead of ten. The laser show, roof ad board and outdoor bar stay (the bar would free only about 2,000 characters and sells two drinks). Rounds of 5 stay as they are.

## Waiting for Vince


## Next for Reel, after the machines

- A machine shows CLOSED, HOUSE IS REFILLING when `plot.till` is under the top prize of 100, before anybody presses spin. The game refuses the go then, so nobody pays. Never a machine that takes bets while it cannot win: the odds on the box would be false.
- The payment box stays: only the Afterparty dev can change it.

## Still to clean

- After the slots switch: the five `reel-*.glb`, `wet-bandit.png` and `slot-pay.png` leave `files/`.
- About 0.7 GB of test browser profiles in `.afterparty/`, when nobody is testing.
- `tools/rebuild-look.mjs` and `tools/build-models.mjs` still hold the old mannequins and would overwrite the new guests.
- Picture memory is 32.1 MB with the library models, a little over the aim of 30.

## Known problems

- After the slots only about 1,400 characters are left with what Mason and Chip are adding. The two passes need about 2,500.
- Picture memory is 36.2 MB with the slot sheets (aim 30, refused over 60). A sheet loads only when somebody sits down.
- **The ten lobby slots and the four VIP slots do nothing when E is pressed, live too** (seen on 4400 and on a copy of version 45). `old-bandit.js:185` calls `plot.choose` without a title, so the game refuses it. Since version 46 they say that new machines open soon. Not repaired on purpose: those spins cost $PARTY for poor prizes, and the new slots replace them. First thing after the guests update. If that has to wait, the stools say that new machines open soon.
- `tools/shop-draft.json` is older than `plot.json`. `tools/shop.mjs` refuses to run until it is brought up to date.
- A 500 $PARTY spin on the old slots has nearly the same prizes as a 10 $PARTY one. Goes away with the new slots.
- Guests throw you off the roof whatever you answer. Vince asked for that on 2026-12-19, so it stays.

## Slots map (Reel, 2026-12-30)

- With the bets the switch comes to 202,503 of 200,000 characters: too long until the 9,392 of dead code are out, then 193,111. Kit check passed on a scratch copy.
- Six odds tables, all used: `slots-2`, `slots-10`, `slots-20`, `slots-50`, `roulette`, `blackjack`.
- The other machines, high-roller slots, passes and coin tables are then an estimated 10,500 to 20,100 short.
- The switch is one step by Reel and Ace together: old and new do not fit side by side, and `plot.json` changes with the code.

## Done

- 2026-12-30: version 46 live and on GitHub.
- 2026-12-30: version 45 live: worse-value paid posts out, unpaid wins remembered, no free coins at the door.
- 2026-12-30: roof signs readable from both sides, lift reset goes to reception. In `src/core/`, not live yet.
- 2026-12-30: version 44 live and on GitHub (`2f9711d`), as Vince asked.
- 2026-12-30: elevator floors on the full screen, opened by one E. Ridden with mouse, touch and keys in the preview. In `plot.js`, not live. `elevator.js` is Mason's again.
- 2026-12-30: safe point committed (`19ce5e6`). The project's git hook also sent it to the public GitHub repo. `plot.js` split into `src/`, the same byte for byte. Team, rules, kit watch and archive set up.
