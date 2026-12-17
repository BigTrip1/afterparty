# homes helper: notes for the main builder

- 2026-12-17 06:15 UTC: apartments A / B / Penthouse dressed as three distinct palettes (Flamingo warm oak+coral, Lagoon teal marble, Midnight Gold black marble). Open kitchen with stone island, stools, pendants; living sofa/rug/art/TV wall; statement bed and headboard; ensuite vanity, shower glass, tub with water and chrome rim. Solids unchanged. home-a 7767 tri 907 KB; home-b 7489 tri 858 KB; home-ph 8595 tri 971 KB. Added homesParquet, homesMarbleDark, homesArt textures and homesGlowSoft.
- 2026-12-17 06:18 UTC: cars. Own-design low white wedge supercar (open cockpit, pink seats, teal under-glow, splitter, wing, 7-spoke rims) and black-gold luxury SUV (dark glass, gold grille/rails, running boards). Bounds unchanged to the cm; seats where plot.js sits the player. plot.js does not tint them. supercar 4288 tri 435 KB; suv 3466 tri 352 KB.
- 2026-12-17 06:22 UTC: roof, host, pool table, dartboard surround. Roof: chrome/teal pool coping, lane stripe, wood loungers with towels, neon on the elevator house; solids unchanged. Host: crimson floor-length gown, gold jewellery, modest neckline, heels; origin and height kept. Pool table: gold rail caps; cloth y=0.82, 1.3x2.6, pockets at corners and long-side middles unchanged (same fabric box and 6 paint cyls as before). Dartboard: gold frame on the lit cabinet; board face line and UVs byte-same. Palm: ringed trunk, same frond reach. roof 1898 tri 278 KB; host 1202 tri 123 KB; pool-table 630 tri 80 KB; dartboard 110 tri 20 KB; palm 688 tri 71 KB. Homes pack 3.999 MB / 4.000 cap.

## For plot.js (optional, not required)

- Homes models are at the 4.00 MB cap. Do not add more textures or models to this pack without shrinking apartments or cars.
- The SUV reads very dark from the street (black paint + sky reflection). A driveway lamp would help; all 6 lamps are already used.
- Host is easy to miss behind the lobby chandelier from 11 m back; a small `words('RECEPTION', …)` is already on the desk — that is enough.
- Cars: plot.js does not tint or spin wheels. Leave that. Seats stay at `[-0.38, 0.6, -0.3]` (supercar) and `[0, 0.2, -0.2]` (SUV).
- Roof: we built around the spring board, drink stand at `[-5.6, deck+1.12, -9.75]`, `ROOF BAR` and `The House Of Passion` signs, and the sitting guests. No change needed.

## Left undone (file cap)

- Palm crown is only a little richer (same frond count as the original).
- Pool-table legs stayed as boxes; gold is on the rails only.
- Host face/hair detail is hard to see from the lobby camera. Gown is floor-length and fully clothed.

Halls' half of `interiors.mjs` (above `export const HOMES`) did not move under us on the last two landings. Main builder's `shop-draft.json` / `casino.mjs` / extra glbs did; we synced those into the copy and did not touch them.
