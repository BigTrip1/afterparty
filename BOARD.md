# Board

Kept by Ace. Work that is not here does not start. Two agents never have the same file.

Live: version 50. GitHub: version 49 (`c542b56`) until this commit. Kit: 2026-12-29 14:00, installed again (same date, stricter model check). Code: 199,943 of 200,000 characters. Preview built. Till: 2,307 coins.

2026-12-31: Vince: you choose, then push the update. Ace chose sitters on the bare floors, then a live push. Version 50 is live.

## Now

| Agent | Task | May change |
|---|---|---|
| Chip | Done: HIGH LIMIT roulette and 21 open as free play, and the free tables open the HUD. | - |
| Reel | Done: VIP wall behind the cabinets, stand-up stays at that stool, a new sit starts at bet 20. Preview rebuilt. | - |
| Mason | Done: sitters on TABLES, SPA, penthouse and the HIGH LIMIT bar. Reception and the lift plaque name HIGH LIMIT. | - |
| Ace | Version 50 live. Git this update. Then Flix. | `src/core/`, `src/property/elevator.js`, `plot.json` |
| Shill | Done: fact sheet, posting schedule, and drafts in Vince's voice. Media posts wait for Flix. Never post. | `.afterparty/shill/` |
| Flix | Walkthrough of the whole house, titles first, then a voice cut to compare. Real plot footage only. | `.afterparty/flix/` |

A copy of everything unfinished is in `.afterparty/archive/night-2026-12-30/`.

## Plan

1. **Version 48: floors, music, volleyball, slots at 5 coins and 5 spins.** Live. Code 199,307 of 200,000, picture memory 39.1 MB.
2. **Room in the code.** 1,450 characters are left with version 48. Steps 3 and 4 need about 3,500. Look first at the club's TV channels, which show nothing, and at shared drawing helpers. If a feature has to go, Vince decides.
3. **Things to buy with coins.** One short list in the code, a small stand for each. Nine tenths of the price go into the till, a tenth is burned. Prices are proposals.
   - Reception: black shades 250, white suit 800, house chips 40 (made already, sold nowhere now)
   - Tables floor: lucky chip to wear 150, a drink brought to the table 15
   - VIP: gold cheer 80 (made already), champagne with sparkles for the room 200, cigar 120
   - Club: neon toast 25 (made already), confetti cannon 50, choose the next light show 30, name on the big screen 100
   - Spa: sauna steam 15, plunge 10, glowing robe 600
   - Penthouse: fireworks from the balcony 250, room service 60
   - Roof: a shot from the cannon 20, zip line fast pass 10, floating duck 150
   - Driveway: rev with flames 15, a photo spot with a car 25
   - Beach bar: the two $PARTY drinks also for coins, 15 and 20
   - At most 12 kept items on the plot, 10 are used: so two new ones to keep, the rest are moments.
4. **Passes.** High Roller ($2 in $PARTY a visit): VIP floor with its machines, the two new tables and the host. Games Pass ($0.50) only if Vince still wants it. Pass sales stop when the till is under 100.
5. **Roulette and 21 for coins** through `plot.draw` (both odds tables are in `plot.json` already). The last three $PARTY bets go out.
6. **Till guard.** Dance, volleyball and swimming pay free coins out of the till: a limit for each visit. Test with a small amount whether an owner can pay his own coins in.
7. **Looks and phones.** A cabinet of its own for each slot machine, smaller slot pictures (picture memory 39.1 MB with version 48, aim 30), a test on a real phone.
8. **For the dev:** one yes for many spins, prizes over 100 coins, a button to pay coins into your own till.

## Decided by Vince on 2026-12-30

- No free coins at the door: visitors play with their own coins.
- The High Roller pass opens a dressed-up VIP floor with its own machines and tables.
- Slots play with the coins in the player's own account, and wins come out of the till.
- The rest is up to Ace. So: five different machines, two cabinets of each, instead of ten. The laser show, roof ad board and outdoor bar stay (the bar would free only about 2,000 characters and sells two drinks). Rounds of 5 stay as they are.
- Slots: the game's payment box stays for coins. Free play has none. Name Wet Bandit kept, "Soaked Bandit" if the review objects.

- The outdoor bar may go if the room is needed (it sells two drinks for $PARTY).
- He asked again for coin spins without the payment box. Not possible from our side; told him so on 2026-12-30, 03:56.
- Sit-down bet is 5, then 10, 20. Every paid go is at least 5 spins. More spins if he asks, before he presses spin. A prize is at most 100 coins, so a round costs at most 100: 40 and 80 a spin cannot be paid back.

## Known problems

- `tools/shop-draft.json` is older than `plot.json`. `tools/shop.mjs` refuses to run.
- `tools/rebuild-look.mjs` and `tools/build-models.mjs` hold the old mannequins and would overwrite the new guests.
- About 0.7 GB of test browser profiles in `.afterparty/` can go when nobody is testing.

## Done

- 2026-12-31: version 50 live: sitters on TABLES, SPA, penthouse and the HIGH LIMIT bar. HIGH LIMIT tables play. Reception and the lift plaque say so.
- 2026-12-30: version 49 live: modern slot cabinets, spins plus and minus in steps of 5.
- 2026-12-30: version 48 live and on GitHub (`f285ebb`): floors, music, volleyball, slots sit at 5 coins and 5 spins, bets 5/10/20.
- 2026-12-30: version 47 live and on GitHub: five slot machines, bets, rounds of 5, free play.
- 2026-12-30: version 46 live and on GitHub.
- 2026-12-30: version 45 live: worse-value paid posts out, unpaid wins remembered, no free coins at the door.
- 2026-12-30: roof signs readable from both sides, lift reset goes to reception. In `src/core/`, not live yet.
- 2026-12-30: version 44 live and on GitHub (`2f9711d`), as Vince asked.
- 2026-12-30: elevator floors on the full screen, opened by one E. Ridden with mouse, touch and keys in the preview. In `plot.js`, not live. `elevator.js` is Mason's again.
- 2026-12-30: safe point committed (`19ce5e6`). The project's git hook also sent it to the public GitHub repo. `plot.js` split into `src/`, the same byte for byte. Team, rules, kit watch and archive set up.
