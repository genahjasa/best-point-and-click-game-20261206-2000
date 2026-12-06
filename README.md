# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/genahjasa/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/genahjasa/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Nara and the Starlight Garden** — a tiny original point-and-click tale. Nara, a young garden keeper, has one night to light three star-lanterns before dawn, or the old garden sleeps forever. Catch fireflies in her jar, wake the stone lantern and the paper lantern, pick up her Brass Key to unlock the garden gate and reach the Star Lantern, and wake the sleeping Spirit Tree — who remembers how many lanterns you have lit and answers differently each time. A painted night garden, a walking heroine, dialogue, a two-object satchel, a moon pond that answers back, and a dawn to earn — all in static files, no network, no build step.

## How to play

- **Click** a glowing spot and Nara walks over and uses it. Hovering a spot shows its name.
- **Tab / Shift+Tab** cycles the glowing spots, **Enter** uses the focused one.
- **1 / 2** picks the Brass Key or the jar from the satchel; click a slot to select it. The gate only opens while the Brass Key is picked up — its floating mark turns into a key when you are ready.
- **Click the moon pond** and Nara strolls over to it; it has something to say too.
- **H** asks Nara for a hint, **M** toggles sound, **R** restarts after the win.
- Goal: light all three lanterns, then visit the Spirit Tree and wake it before dawn.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is `game/` — static files only; serve the folder with any static server. `main.ts` (Node 22, standard library only) hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

The four images in `screenshots/` are real renders of the game's own code, captured in a headless browser from `?shot=start`, `?shot=play`, `?shot=lanterns` and `?shot=win`. The first by name is the cover.

---

<sub>Entered on [make.fun](https://make.fun/?ref=maqpwds7&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
