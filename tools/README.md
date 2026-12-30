# How a model is built and compressed

Two steps, always in this order: a script makes the plain model in `files/`, then `squeeze.mjs` makes it small.

Once, for steps that need packages: `npm ci` in `tools/import/`.

| Model | Made by |
| --- | --- |
| tower, front, lobby, club, home-ph, roof, pool-table, roulette-table, ticket | `node tools/rebuild-look.mjs <name>` |
| tables, vip, spa, `ball` (mirror ball), `stand-red`, `stand-black`, `stand-gold` | `node tools/import/floors.mjs`, or `node tools/import/floors.mjs files vip,spa` for some of them |
| card-tables, cannon, cabin, doors | `node tools/build-casino.mjs` (it writes the slot rooms too, see below) |
| portrait | `node tools/build-portrait.mjs` |
| the four cars and `stage` (the light on the ground) | `node tools/import/cars.mjs` |
| the ten people | `node tools/import/people.mjs`, or `node tools/import/people.mjs files guard,host` for some of them |

Then: `node tools/import/squeeze.mjs <name> <name>`

- Shapes are packed with Meshopt, pictures become webp, and fine grain (velvet, mahogany, felt, wood) is halved. A squeezed model is left alone,
  so to squeeze again, build it again first.
- `people.mjs` squeezes its own models. The cars need `squeeze.mjs`.
- `files/slots-*.glb` belong to Reel: do not squeeze them, and put them back if `build-casino.mjs` wrote over them.
- Do not use `rebuild-look.mjs` or `build-models.mjs` for `guard`, `host` or `npc-*`: they still hold the old mannequins and would write over the new people.
- Do not use `rebuild-look.mjs` or `build-shell.mjs` for `tables`, `vip` or `spa`: they still hold the old plain halls and would write over the dressed-up floors.
- `build-shell.mjs` also rewrites the solid boxes in `src/core/`. Its tower and roof must be squeezed afterwards.

After any change: `node tools/try.mjs mason`, look, then `node tools/try.mjs mason --check`.

## Rules the scripts keep

- Cars: no part of 500 triangles or more, or the game draws a rough version that smears the colours. Little metal in the paint: it looks black in the game.
- People: clothes are in `people.mjs`; gowns, dark glasses and the rifle are in `outfit.mjs`. If the rifle moves, the script prints where the
  muzzle is. Put it in `MUZ` in `src/property/door.js`: sideways and forward times 1.06 (the guard's size), the height as printed, as the code sizes that itself.
- Floors: the three share one painted picture, `tools/lib/lux.mjs`. What people bump into is `SOLID` in `tools/models/floors.mjs`; the rows in
  `src/property/building.js` must be the same. No solid may end 1.48 to 2.85 m above a floor: the camera would sit on it.
- Soft light is 0.98 see-through, not 1: at exactly 1 the game turns a two-sided picture into a hard cut-out.

## Credits

- Cars: "Car Concept" by Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0. The credit is inside each car's file and must stay.
- People: Microsoft Rocketbox, MIT. The licence is in `tools/import/source/LICENSE.txt`.
