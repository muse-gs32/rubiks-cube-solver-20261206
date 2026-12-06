// Rubik's cube solver: make.fun's two-phase 1.0.0 (MIT, derived from cubejs 1.3.2;
// see NOTICE) with a deeper deterministic node-budgeted search, run on both the
// cube and its inverse.
//
// Per cube: first solve(first: true) for a guaranteed <=22-move solution, then
// two deep searches that keep looking for shorter solutions until their node
// budgets are spent: one on the cube itself, one on its inverse (a solution of
// the inverse, reversed and inverted move by move, solves the cube in the same
// number of moves). The two-phase search order differs between a cube and its
// inverse, so splitting the budget across both finds shorter solutions than
// spending it all on one. Keep the shortest of the three.
//
// Budgeting is by search nodes only, never the wall clock, so two runs of this
// program produce byte-identical output.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

// Deep-search node budget per cube per direction. Locally (single CPU)
// 35M + 35M nodes/cube is ~32 s for the whole 10-cube set, inside the 60 s
// wall budget with headroom for a slower grading CPU.
const DEEP_NODES = 35000000;

/** The inverse cube: the position that undoes `c`. */
function inverse(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** A move list reversed with each move inverted (quarter <-> counter-quarter). */
function invertMoves(moves) {
  return moves.slice().reverse().map((m) => ((m / 3) | 0) * 3 + [2, 1, 0][m % 3]);
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = solve(cube, { maxLength: 22, first: true }).moves;
  const deep = solve(cube, { maxLength: 22, nodes: DEEP_NODES });
  if (deep.moves && (!best || deep.moves.length < best.length)) best = deep.moves;
  const deepInv = solve(inverse(cube), { maxLength: 22, nodes: DEEP_NODES });
  if (deepInv.moves && (!best || deepInv.moves.length < best.length)) best = invertMoves(deepInv.moves);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
