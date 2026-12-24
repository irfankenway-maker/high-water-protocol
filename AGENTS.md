# Working on High Water Protocol

Plain JavaScript modules, three.js and Vite. Pushing to `main` deploys to production: https://high-water-protocol.vercel.app

## Release
1. Raise `version` in `package.json`, `package-lock.json` and both files in `desktop/`, or nobody gets the update notice.
2. `npm test`, `npm run build`, then `npx vite preview` and `node scripts/check.mjs` (pretend thumbs, controller, Free Play, reset, update notice), and `node scripts/flash.mjs URL blank|range|still0|still1|still2` (black frames, broken colours, flickering surfaces).
   `node scripts/flash.mjs URL still0 stack|base|lantern|port|marina` for the other places.
  Never resize the canvas after drawing: it empties the screen (`resharp`, `resized` in `src/game.js`).
3. The owner's rule for every update: a very picky reviewer looks at it first, it is improved again, and only then it goes live. Reply with screenshots.

4. Publish a GitHub release named after the version (`v0.4.0`): the `Steam Deck download` Action builds `High-Water-Protocol-SteamDeck.AppImage` from `desktop/` and attaches it. Copies already on a Deck update themselves. `node scripts/steam.mjs` redraws the Steam library pictures.

## Where things are
- `src/sim/missions.js` the missions as data (parts, who comes when, story); `src/maps.js` every place: `src/level.js` the block, `src/maps/stack.js` Car Park 9, `src/maps/lantern.js` Lantern Street (drawn by `src/gfx/lantern.js`), `src/maps/port.js` Pasir Quay (`src/gfx/port.js`), `src/maps/base.js` the command post (a mission that is `calm`). Each place has a drawing file in `src/gfx/` and its own light: `node tools/bake.mjs stack|base|lantern|port|marina` after moving walls or lamps.
- `src/war.js` keeps score of the city war (who holds what, orders, threat, commanders, tries); `src/sim/ops.js` makes a fight out of an order; `src/gfx/table.js` is the 3D war map, `src/gfx/beacon.js` the beacon and its ring. Each mode keeps two fights you left (`save.parts`: war, free, cwar, cfree).
- `src/sim/lines.js` everything that is said; `src/talk.js` who speaks when (a queue in game time); `tools/voices.py FOLDER [speakers]` records the lines with the free Kokoro voices into `public/audio/voices.*`.
- Lantern Street: `sim.tide`/`sim.low` move the water (below zero is higher water), `sim.surface()` brings a raider up out of it, `L.drops` are the great signs, `player.tow()` is the harpoon line. `src/fonts/hanzi.woff2` holds only the characters painted on its signs.
- Pasir Quay: `L.drops` hang from the cranes and `L.fallen` are the same boxes lying in the lane (solids that come and go, `later` in the map); `src/sim/hauler.js` is the boss, a `big` foe with its own hit boxes, drawn by `src/gfx/hauler.js`.
- The Barrage (`src/maps/marina.js`, `src/gfx/marina.js`): `src/sim/flood.js` sends the waves down the five channels (`GATES`), `src/sim/gunship.js` is the Kestrel, a boss that flies (`fly`, `big`), drawn by `src/gfx/kestrel.js`. `S.open` says which gates stand open, `S.pumping` how the channels fill, `S.sky` how much storm is left.
- `src/sim/specs.js` the three specialties and their weapons.
- `src/sim/guns.js` guns and the four gadgets (any two are carried).
- `src/level.js` the block, as solids with colours and patterns; `src/world.js` walls, floors, cover places, paths, breaking.
- `src/sim/` the fight, without drawing: `sim.js` (steps, gadgets, score, coming back), `player.js`, `foes.js`, `guns.js`. It tells the outside what happens with `sim.ev(kind, {...})`; `view.js`, `hud.js` and `audio.js` listen.
- `src/gear.js` finds, sets, talents, comparing (no drawing, no saving); `src/looks.js` what an agent can look like; `src/sim/mate.js` your two squadmates; `src/gfx/agent.js` and `src/gfx/gearup.js` build agents and cut their gear to the body; `tools/agent.py` made the bodies from MakeHuman.
- `src/gfx/` drawing: `stage.js` (light, materials, picture finish), `place.js` (the block), `sky.js` (sky, water, rain), `people.js` (bodies, poses, falling), `crew.js` (soldiers, you, things), `fx.js`.
- `src/game.js` joins everything. `src/ui.js` menus, `src/hud.js` the fight's display, `src/input.js`, `src/pad.js`, `src/binds.js`.
- `public/data/light.bin` is bounced light, made by `npm run bake`: run it after moving walls or lamps.

## Measures
x east, z south, y up. Water is at 0, dry ground 0.35, void deck 0.5, first corridor 3.85. People face +z at yaw 0. Guns point to -z.

## Looking and testing
- `node scripts/play.mjs plan.json [desk|phone|pad] [url]` steps the real game and takes pictures; `node scripts/look.mjs` for the place alone.
- `node tests/bot.mjs SEEDS SKILL LEVEL THREAT` lets a pretend player fight without drawing (add `squad`, then a mission id such as `stack`); `node tests/bot.mjs career 6 0.7 squad 1` plays threat after threat, wearing the best finds. `node tests/war.mjs THREAT squad|solo LEVEL KIND PLACE` does the same for the city war (`CHIEF=hawk` picks a commander). Skill 0.6 should win on Agent, and with a few falls on Veteran and at threat 6.

## What the owner wants
Real 3D, believable shapes slightly stylised, smooth on the phone. Heavy guns that are easy to control. No high ringing sounds. Menus hold still. Plain words. Own names only, nothing from other games. No generated songs without asking.
