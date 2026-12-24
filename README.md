# Cat Alley · 小猫出巷

A compact mobile HTML5 puzzle adventure set in a lantern-lit cat night market. Players move directional cats out of a blocked board, then match groups of three while managing finite tray capacity and a timer. Multi-cell cats, sleepers, bells and locked routes change the dependency graph.

| Home | Interactive level |
| --- | --- |
| ![Night market](screenshots/home.png) | ![First board](screenshots/gameplay.png) |

Actual screenshots captured from this source in a fresh offline headless Chromium session at 414 × 736 CSS pixels.

## What is built

- **180 seeded campaign levels**, six chapters, daily puzzles and endless play.
- **Single source of truth for rules:** the board generator, legal-move queries, solution certification, undo and bounded hint solver share the engine. Generation has a certified fallback to avoid unsolvable boards.
- **Gameplay beyond the board:** a night-market progression loop, shop stamps, collections and snacks.
- **Performance-oriented browser runtime:** cached occupancy and unlock information, incremental DOM updates, compressed local WebP artwork, compact replay checkpoints for saved boards, and reduced-effects mode for low-end devices.
- **Mobile lifecycle handling:** pause detection, asset-retry behavior and optional reward handling. A plain browser works without a platform account.

## Run locally

No JavaScript dependencies are needed.

```sh
python -m http.server 8000 --directory src
```

Open http://localhost:8000. Select the large start button, then tap cats whose exit ray is clear. Three matching colors leave the tray. Long-press to inspect blocked paths.

## Fresh verification

Executed against these exact files on 2026-12-24 with Node.js 24:

```sh
node tests/engine.test.cjs
```

The test regenerates each of the 180 campaign levels twice from the same seed, certifies both built-in solution routes, replays each move through the public engine and verifies undo restores the initial board. See `tests/verification.json`.

| Test | Result |
| --- | ---: |
| Level seeds verified | 180 |
| Certified routes replayed | 360 |
| Legal moves executed | 25,566 |
| Undo restoration checks | 180 |
| Offline browser smoke test | Launch and start a real board, 0 uncaught errors and 0 failed requests |

These are reproducible local checks, not a claim about production traffic, game-store approval, ad revenue, physical-phone frame rates or real advertising services.

## Code map

- `src/engine.js`: directional geometry, occupancy, moves, undo, certification and solver
- `src/levels.js`, `src/puzzles.js`: seeded level generation and puzzle modes
- `src/main.js`, `src/street.js`, `src/harbor.js`: game loop, market scenes and persistent game progress
- `src/runtime.js`, `src/timer.js`, `src/reward.js`: lifecycle, timer and optional rewards
- `src/assets/`: compressed artwork
- `tests/`: reproducible rules and generation verification

Potential next steps for AI-assisted development include profiling the bounded solver on low-end devices, improving seed regression suites and isolating timing/state failures into minimal reproducible examples. This is a plan for future development, not a claim that Grok built the current code.

## Scope

A portfolio snapshot of the original game source, not a store release. No private saves, credentials, hidden VCS history, or production account files are included. This repository does not grant a blanket license to redistribute the source or artwork.

