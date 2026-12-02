[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dfh1949/gardening-game-dfh1949/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dfh1949/gardening-game-dfh1949/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpetal Acres

A small gardening game for the [make.fun best-gardening-game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant seeds, water
the beds, and pick your crops before the season turns — radishes are fast, pumpkins are
rich, and every season loves a different crop.

## How to play

- **Plant** (Q): pick a seed packet on the left, then click a bed. Seeds cost coins.
- **Water** (W): the watering can holds 6 waterings. Crops only grow in damp soil, so
  water carries between days. Refill at the pond (click it, or press F).
- **Harvest** (H): click a glowing, ready crop to pick it into your basket.
- **Shovel** (X): clear a weed — or a crop you no longer want.
- **End Day** (E): crops grow overnight where the soil is damp, beds dry out (rain
  refills them for free), and weeds may sprout. A season lasts 7 days; a year is 28.
- **Sell** (B): sell everything in your basket at today's season prices. Autumn
  pumpkins, summer tomatoes — plant what the season rewards.
- **Keyboard**: arrow keys move the bed cursor, Enter uses the tool in hand, 1–4 pick
  seeds, P pauses.

The game runs entirely offline: plain JavaScript and canvas, no libraries, no network
requests, no assets to download. Sounds are synthesized with the Web Audio API.

## Files

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `config.js` (tuning and palette), `crops.js` (crop rules and season bonuses),
  `seasons.js` (calendar and weather), `soil.js` (moisture), `world.js` (garden state
  and rules), `input.js` (keyboard and mouse), `render.js` (all drawing), `sound.js`
  (synthesized sounds), `shots.js` (the four screenshot scenes), `main.js` (boot and loop).
- `screenshots/` — four renders of the game (the first by name is the cover).
- `main.ts` — builds the submission dossier from `game/` and `screenshots/`.
- `vendor/makefun-game.ts` — the make.fun library, unchanged from the kit.

## License

MIT — see `LICENSE`.
