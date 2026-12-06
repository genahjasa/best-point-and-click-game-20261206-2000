# Nara and the Starlight Garden

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/genahjasa/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/genahjasa/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point-and-click tale for the [make.fun best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

Nara, a young garden keeper, has one night to light three star-lanterns before dawn — or the old garden sleeps forever. Catch fireflies in your jar, wake the stone lantern and the paper lantern, find the Brass Key for the old gate, and listen to the moon pond: it keeps a secret. The Spirit Tree remembers everything you do, and speaks differently as each light wakes.

## How to play

- **Click** a firefly to catch it in your jar (the jar holds the only light that wakes a lantern).
- **Click** a lantern to walk over and light it — the star lantern above the tree wakes last, once its two sisters burn.
- **Click** the moon pond: the reeds hide a third firefly.
- **Click** the Brass Key on the flat stone, then hold it up (click it in your satchel, or press `2`) to open the old garden gate.
- **Click** the Spirit Tree to hear what it remembers.
- **Tab** cycles hotspots, **Enter** uses the focused one, **H** asks for a hint, **M** mutes the night, **R** restarts, **1 / 2** choose the jar or the key in your satchel.

Win by lighting all three star-lanterns: the Spirit Tree wakes and dawn breaks over the garden.

## How to run

No build step, no network — plain static files.

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser and play. Node 22 or later is all you need.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`).

## Screenshots

The four screenshots under `screenshots/` are real renders of this game's own code, staged with `?shot=start|play|lanterns|win` (see `shots.json`): the title night, mid-game with one lantern lit, the late game with two lanterns lit, and the garden awake at dawn.

## Layout

- `game/index.html` — the page, one canvas
- `game/src/main.js` — boot and the frame loop
- `game/src/state.js` — the garden's state
- `game/src/world.js` — hotspots, deeds, and the night's rules
- `game/src/render.js` — the painter: every pixel is drawn by code
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio: a night pad and a phrase for every deed
- `game/src/shots.js` — the screenshot scenes behind `?shot=`

All art and sound are original and made by this code: canvas painting and synthesised WebAudio. MIT licensed.
