# Lantern Cove GP — Keeper Sari's 8-kart, 3-lap, 12-lantern night race

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/wasu-tenan/kart-racer-dec22/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/wasu-tenan/kart-racer-dec22/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

You are Keeper Sari, kart #7, racing Bimo, Ratna, Dimas, Ayu, Joko, Mira and Tono
over 3 laps of a lantern-lit island cove at dusk: 8 named karts on the grid,
12 lantern crates, 6 items (Turbo Chili, Coconut Shell, Durian Peel, Star Lantern,
Bubble Shield, Monsoon Gust), 6 boost pads, 1 dirt shortcut past Sari's lighthouse,
24 palms, 9 fishing boats and a grandstand. Drift to charge a mini-turbo, watch the
lap counter and live order, and cross the chequered finish first.

## Play

Serve `game/` with any static server, or from this repository:

```sh
node serve.ts   # then open http://localhost:8080
```

- WASD / arrow keys drive, SHIFT drifts for mini-turbo
- E or click uses your item; mouse hold accelerates, mouse move steers
- P pause, R restart, M mute

No network requests, no build step, no libraries: plain canvas 2D and WebAudio,
split into `config`, `track`, `racers`, `items`, `render`, `hud`, `audio` and `main`
modules under `game/src/`. `main.ts` hands the game in by copying `game/` and
`screenshots/` to `/output` and writing the dossier with `vendor/makefun-game.ts`.

## Screenshots

![Lap 2 of 3: Sari hunts Ratna, Coconut Shell ready](screenshots/1-race.jpg)
![8 karts on the grid under the Lantern Cove GP gantry](screenshots/2-grid.jpg)
![Drift mini-turbo on the final lap, shell away](screenshots/3-item.jpg)
![Sari crosses the finish first](screenshots/4-finish.jpg)

MIT licensed; see `LICENSE`.
