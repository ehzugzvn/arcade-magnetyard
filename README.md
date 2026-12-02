# MAGNET YARD

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![make.fun rank · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000/ehzugzvn/arcade-magnetyard/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![make.fun reward · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000/ehzugzvn/arcade-magnetyard/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A bright construction-yard arcade game for the make.fun bounty
[best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

Drive the huge yellow crane trolley, swing the horseshoe magnet on its cable,
catch falling colour crates, and drop each one into its matching dock.
Chain deliveries for a combo multiplier, grab the fast golden crate for 500,
let bombs fall safely into the sand, and survive rising wind across waves.
Three lives; a missed crate or a bomb hit costs one.

## Controls

- **A/D or arrow keys / mouse** — move the trolley
- **W/S or up/down arrows** — shorten / lengthen the cable
- **SPACE or click** — magnet on (grab) / off (drop)
- **P** — pause · **R** — instant restart · **ENTER** — start

## Run

Serve the `game/` folder with any static file server and open it in a desktop
browser, for example `python3 -m http.server --directory game 8080`, then
visit the local address it prints. No build step, no network requests.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — yard geometry, crate colours, wave tuning
- `game/src/random.js` — deterministic seeded RNG
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — WebAudio bleeps
- `game/src/world.js` — pendulum, crates, docks, scoring, waves
- `game/src/render.js` — canvas yard, crane and HUD
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|title|wave|over`)
- `game/src/main.js` — fixed-step loop and mode keys
- `main.ts` — hand-in program · `vendor/makefun-game.ts` — kit dossier library
