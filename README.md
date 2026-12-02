# LUMEN LOCK — Make the best arcade game

[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/albar30/best-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/albar30/best-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

## The game

You are the keeper of a lighthouse. Gloom motes drift down out of the dark toward your lamp. Your only weapon is the beam itself.

- **Aim** the beam with the **mouse** or the **arrow keys** (A / D work too).
- **Hold SPACE or the mouse button** to **focus** the beam into a narrow lance: it burns fast, but heat climbs fast. Let go to sweep wide — slow burn, and the lamp cools.
- **Close Burns**: kill a mote close to the lamp for **5x points**. Chain three Close Burns without losing a life and the score multiplier climbs — up to **x4**.
- **Grey FOG** reflects a focused beam back as heat — dissolve it with the wide beam instead.
- **Golden EMBERS** cool the lamp when the beam burns them. Let one escape and it becomes Gloom.
- **Overheat** at 100% and the lamp goes blind for 2 seconds while the dark closes in.
- **Waves** escalate: sine-weaving Weavers from wave 3, lamp-rushing Swarmers from wave 6, and a **Blackout** every 5th wave where only the beam reveals the motes.
- **3 lives.** Lose one whenever Gloom touches the lamp. Game over shows your final score; **R** restarts instantly.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network requests, no libraries. Open `game/index.html` in desktop Chrome and play.

## Layout

- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/index.html`, `game/style.css` — the page and its styling.
- `game/src/main.js` — boot + game loop.
- `game/src/game.js` — states (menu / playing / paused / game over), combat and wave flow.
- `game/src/lamp.js` — the beam, aiming and heat.
- `game/src/enemies.js` — Drifters, Weavers, Swarmers, Fog and Embers.
- `game/src/waves.js` — the wave director and Blackouts.
- `game/src/score.js` — points, Close-Burn chains and lives.
- `game/src/render.js` — all drawing, HUD, menu and game-over screens.
- `game/src/input.js` — keyboard + mouse.
- `game/src/audio.js` — synthesized sound effects (Web Audio, no files).
- `game/src/random.js` — seeded RNG for reproducible screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the game (menu, gameplay, game over).

## Screenshots

The three screenshots in `screenshots/` are staged with `?shot=start|play|end&seed=1` (see `shots.json`): the title menu, a wave-3 firefight, and the game-over screen with its final score.

## License

MIT — see [LICENSE](LICENSE).
