# SOLMARA — 12 Districts · 36 Contracts · 18 Landmarks · 9 Tide-Bells

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/competitions/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/hioraeriska/solmara-bells/rank.svg)](https://make.fun/competitions/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/hioraeriska/solmara-bells/reward.svg)](https://make.fun/competitions/best-open-world-game-20261224-0000)

Ride, sail and glide across one connected open world to relight the nine
tide-bells before the Dusk Tide — then face the Dusk Warden below Castle
Solmara. Every number in the title is real and playable:

- **12 districts** — Tidehaven Harbour, Lantern Market, Pinewood Village,
  Mirrorlake Shore, Goldune Caravanserai, Castle Solmara, Emberpeak
  Volcano, Gullspire Lighthouse, Shrine of the Ninth Wave, Wheatwind Farm,
  Crystal Cave Mouth, Frostfall Hamlet — joined by a road network.
- **36 contracts** — deliver, collect and defeat jobs from 14 named people,
  with gold rewards and a golden route marker.
- **18 landmarks** — labelled in the world, on the minimap and on the full
  map (M), with route, distance and you-are-here.
- **9 tide-bells** — the main quest chain, rung in order, ending in a boss
  fight and a win screen (death respawns you at the harbour).
- **3 vehicles** — Biscuit the horse (land), a sailing skiff (deep water),
  and gliders launched from 4 high posts (stamina-limited).
- Combat with 6 enemy types and HP bars, chests, 60 tide pearls, levels,
  day–dusk–night cycle with rain, synthesized WebAudio sound, journal (L),
  pause/settings (P), and localStorage save/continue.

## Play

Static files, no build step, fully offline. Serve `game/` with any static
server, or run `node serve.ts` and open http://localhost:8080.

Controls: WASD/arrows move · Shift sprint · Space or click sword ·
E ride / sail / glide / talk / ring bell · M full map · L journal ·
P pause & settings.

## Structure

- `game/index.html` — page shell
- `game/src/config.js` — districts, landmarks, bells, people, 36 contracts
- `game/src/world.js` — terrain zones, roads, towns, props, collision
- `game/src/render.js` — painted terrain, structures, characters, vehicles
- `game/src/hud.js` — quest banner, vitals, compass, minimap, map, menus
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/main.js` — game state, quests, combat, vehicles, save, loop
- `main.ts` — hand-in program (copies game + screenshots, writes dossier)
- `screenshots/` — four real renders of the game (cover first)

MIT licensed. Original code, art and world; no external assets.
