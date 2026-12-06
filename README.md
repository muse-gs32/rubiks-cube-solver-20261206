# Rubik's Cube Solver — two-phase + inverse deep search

![make.fun bounty](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)
![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/muse-gs32/rubiks-cube-solver-20261206/rank.svg)
![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/muse-gs32/rubiks-cube-solver-20261206/reward.svg)

Entered in the make.fun bounty
[Build the best Rubik's Cube solver, 6 December 2026](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206).

## How it works

Built on make.fun's two-phase 1.0.0 (MIT, derived from cubejs 1.3.2; see
NOTICE). Per cube:

1. A first-solution two-phase solve guarantees a solution of at most 22 moves.
2. A deep search (35M node budget) keeps looking for shorter solutions.
3. The same deep search runs on the cube's inverse; a solution of the inverse,
   reversed and inverted move by move, solves the cube in the same number of
   moves. The search order differs between a cube and its inverse, so
   splitting the budget across both directions finds shorter solutions than
   spending it all on one.

The shortest of the three wins. Budgeting is by search nodes only, never the
wall clock, so two runs produce byte-identical output. On the practice set the
10 solutions total 191 moves in about 32 seconds (60-second wall budget).

## Files

- `main.ts` — entry point: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt`
- `cube.mjs`, `twophase.mjs` — cube model and two-phase solver (see NOTICE)

MIT licensed; see LICENSE and NOTICE.
