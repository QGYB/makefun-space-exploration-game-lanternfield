[![Best Space Exploration Game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![Lanternfield rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/QGYB/makefun-space-exploration-game-lanternfield/rank.svg)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![Lanternfield reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/QGYB/makefun-space-exploration-game-lanternfield/reward.svg)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)

# Lanternfield

Drive a survey rover across Iona Basin. Find four relay cores and return to Wick Station to hear the transmission the crew left behind.

Run `node serve.ts` and open `http://localhost:8080` in desktop Chrome.

| Control | Action |
| --- | --- |
| WASD or arrows | Drive |
| Space | Scan terrain and recover samples from sites |
| E | Dock, recharge, and bank samples |
| M | Open the sector map |
| R | Call for recovery after running out of charge |
| Mouse | Follow traces, review the archive, or buy upgrades at Wick |

## Why this entry works

Glass ice stretches the battery and makes the rover slide. Copper dunes slow the rover and draw more power, so a longer route can leave more charge for the return to Wick.

A scanner pulse uncovers terrain and records what it finds. Each discovery leaves a TRACE in the log that sets a new waypoint. Samples buy a wider scanner or better treads, and returning all four cores to Wick plays the last message from Iona.

The four JPEGs come from fixed-seed survey states rendered by the same game code. They show the basalt survey, a dune crossing, a discovery record, and the completed sector chart.
