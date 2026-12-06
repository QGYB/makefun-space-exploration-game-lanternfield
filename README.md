# Lanternfield

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/QGYB/makefun-space-exploration-game-lanternfield/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/QGYB/makefun-space-exploration-game-lanternfield/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Drive a survey rover across the moon of Ordel. Recover four relay cores and deliver them to Wick Station to bring the sector back online.

Run `node serve.ts` and open `http://127.0.0.1:8080` in desktop Chrome.

| Control | Action |
| --- | --- |
| WASD / arrow keys | Drive |
| Space / Pulse | Scan terrain and recover the nearest site in range |
| E / Dock | Recharge and bank samples at Wick Station |
| 1 / 2 | Buy a scanner or wheel upgrade at the station |
| M / Sector map | Open or close the sector chart |
| Click a chart marker | Set it as the active trace |
| L / Field log | Open or close the full field log |
| Esc | Close the chart, field log, or current discovery card |

## Why this entry works

Ice saves battery but carries the rover into turns. Soft sand and Keel Crater’s rim burn more charge. Every pulse spends 2.8% of the pack, so a sweep from the edge of a landmark can save a detour and reveal part of the way home.

Twenty-two sites include wrecks, structures, and natural features. Scanning one recovers samples and points to another trace. At Wick Station, bank the samples and spend them on a wider scanner or treads that handle sand and crater rims. The mission ends when four relay cores reach the station, and the rest of the sector stays open for surveying.

The four fixed-seed queries in `shots.json` use the same terrain, rover, scanner, and chart as live play. With Playwright Core and Chromium installed, run `node scripts/shoot.mjs --verify` to check the live controls and regenerate the JPEGs. Set `PLAYWRIGHT_MODULE` or `CHROMIUM_PATH` to use an existing local installation.
