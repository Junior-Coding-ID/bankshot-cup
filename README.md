# BANKSHOT CUP v3.3.1 — Ricochet Arena Soccer

[![Bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/Junior-Coding-ID/bankshot-cup/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/Junior-Coding-ID/bankshot-cup/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

**BANKSHOT CUP** is a 4v4 wall-assisted passing soccer game. RIVET FC vs COPPER CITY,
three outfield players plus a keeper per side, a 90-second match on an indoor
turf arena where the walls are part of the game: a pass that would be cut off
can be bent around the defence by bouncing it off the boards. Bounce the boards.
Break the press.

## The hook: bank passes

Every pass is a choice. A direct pass is faster to arrive but easy to read; a
bank pass takes the long way off the wall and reaches a receiver the defence
cannot see coming. The AI weighs both with the same utility function and only
banks when the direct lane is unsafe or the bank is clearly better. The gold
dashed preview shows the bounce before you commit.

## How to play

- **W / A / S / D** — move the active player (gold ring)
- **Shift** — sprint (drains stamina; tired players are slower and miscontrol)
- **Mouse** — aim
- **Left click, hold and release** — charge and shoot (higher power lifts the ball)
- **Right click** — direct pass to the best teammate
- **Space (hold, with the ball)** — bank-pass aim preview; release Space or right-click to send it
- **Space (without the ball)** — press / tackle
- **Q** — switch player · **Esc** — pause · **M** — mute · **R** — rematch

## What is inside

- **Real physics, 120 Hz fixed step** — drag, wall restitution 0.88, ball
  elevation with gravity, crossbar band, goal-line and glass rules, first-touch
  control that depends on ball speed, stamina and facing.
- **Team AI** — utility scoring over shoot / bank / direct / dribble, lane
  pressure, receiver prediction, defensive roles (presser, lane-blocker,
  goal-side cover), support runs, loose-ball chase and corner anti-stuck
  clearances. The keeper runs four states: guard, track, save, distribute.
- **A match that ends** — 90-second clock, goal freeze and kickoff reset,
  full-time panel with real stats (passes, bank passes, shots on target, saves,
  interceptions) and rematch.
- **Deterministic replays** — every screenshot is one frame of the real game
  from a seed: `?shot=play|shot|goal|end&seed=1`.
- **Procedural everything** — no image or audio assets; the crowd, the turf,
  the nets and every sound effect are generated in code.

## Run it

```sh
node serve.ts          # http://localhost:8080
```

Open the page and play, or open `?shot=play&seed=1` for the cover frame.
`node tests/run-tests.mjs` runs the physics, bank-geometry, match and AI
suites (152 checks). `node main.ts` builds the make.fun dossier into
`/output` (or `$MAKEFUN_OUTPUT_DIR`).

## License

MIT — see [LICENSE](LICENSE).
