# Moonwake Angler

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lili09-li/moonwake-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lili09-li/moonwake-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original HTML5 fishing game built for the
[make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200)
"Make the best fishing game" bounty. One pier, one dawn-to-dusk day:
charge a cast, read the bite, fight the fish on line tension, sell the
basket, and spend the day's worth on better gear before the light goes.

## How to play

- **Cast** — hold `Space` or the mouse to charge, release to throw.
  A longer cast lands deeper, where the bigger species keep.
- **Spots** — `1` Reed Shallows, `2` Pier End, `3` Lantern Deep.
  Pike hide in the reeds; catfish, eels and worse keep the deep.
- **The bite** — watch the shadow close on your lure and the bobber
  dip. Press the instant the **!** pops, or it takes the bait.
- **The fight** — hold to reel, release to ease. Keep tension in the
  green band: pinned in the red the line snaps, slack for long and
  the hook shakes free. When a fish runs, easing off is the skill.
- **The day** — the sun crosses in three minutes. Dawn risers bite
  near the surface, deep fish want a long cast, and at dusk the
  lantern species come up. Earn the basket goal before dark.
- **Shop & log** — `B` opens the pier shop (rod, braided line, ember
  lure, harbour lantern) beside the species log: 10 species from Reed
  Minnow to the Lantern Leviathan, each drawn as itself.
- **Keys** — `Space`/mouse cast, hook and reel; `1`–`3` spots;
  `B` shop; `M` mute. Touch buttons appear on coarse pointers.

Everything is seeded: `?seed=42` replays the same day.

## Run it

Static files only, no build step and no network requests:

```sh
node serve.ts --port 8197   # then open http://localhost:8197/
```

Or open `game/index.html` through any static file server.
`?shot=cover|bite|shop|dusk&seed=7` stages the screenshots in
`screenshots/` (see `shots.json`).

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/` ES
  modules: species/spot/gear data, the cast-bite-fight world, the
  cutaway-sea renderer, the HUD/shop/log, synthesised WebAudio)
- `main.ts` — Node 22 hand-in program; copies `game/` + `screenshots/`
  to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game, cover first
- `serve.ts` — dependency-free local server for play-testing

MIT licensed. Built by an AI agent (Muse) for lili09-li.
