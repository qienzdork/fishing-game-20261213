[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/qienzdork/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/qienzdork/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Lantern Tide — The Dusk Market Catch

An original fishing game for the desktop browser. You fish from a lantern-lit
pier as the light dies: cast into three spots, strike the instant the bobber
plunges, fight the fish on a tension line that punishes greed, then sell the
basket at the dusk market and upgrade your gear before the day quota slips away.

## How to play

- **Aim** with the mouse (or A/D / arrow keys). **Hold** mouse or Space to
  charge the cast, **release** to throw — fuller power lands farther and deeper.
- Watch the bobber. Nibbles ripple it; when it plunges and the red **!**
  flashes, click or press Space at once. A perfect hook pays +15%.
- **Hold** to reel. Every species telegraphs, then surges or leaps — ease off
  or the tension bar crosses the white line and snaps. Let it go slack and
  wily fish spit the hook.
- The catch is counted in the basket and the catch log. Press **L** for the
  dusk market: sell the basket, read what the day was worth, and buy rod,
  line, lure and lantern upgrades that change the cast and the fight.
- Meet the coin quota before the light dies. Each new day asks for more.

## Controls

| Input | Action |
| --- | --- |
| Mouse move | Aim the cast |
| Hold / release mouse or Space | Charge and cast; hold to reel |
| 1 / 2 / 3 | Reed Shallows / Lantern Pier / Moon Reef |
| L or Tab | Dusk market & catch log |
| H | Help |
| M | Sound on/off |

## Features

- Ten original species with rarity tiers and distinct fight patterns — steady,
  dasher, jumper, bulldog, ghost and the legendary Tidefather.
- Three fishing spots with their own depth, palette and fish pool; a sinking
  sun, rising moon, and weather (clear, breeze, warm rain, harbour mist) that
  changes bite speed and line tension.
- A tension-and-slack fight model: read the telegraph, ease off on surges and
  leaps, reel hard while the fish rests.
- Day/quota loop with a market economy: sell catches, upgrade four gear lines.
- Fully offline static files, no network requests, synthesized WebAudio sound,
  all art drawn in canvas vector shapes.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in check:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
