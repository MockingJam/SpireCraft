// Hand fixes after the last Codex review (2026-12-07): the stop rule allows no more Codex rounds for these three.
// Usage: node tools/art/final_touch.js <final dir> <clean alloy block png>
const { readPng, writePng } = require('../png');
const [dir, alloyFile] = process.argv.slice(2);
const N = 16, at = (a, x, y) => ((((y % N) + N) % N) * N + (((x % N) + N) % N)) * 4;
const lum = (a, i) => 0.3 * a.d[i] + 0.59 * a.d[i + 1] + 0.11 * a.d[i + 2];
// cracked crystal: one jagged 1-px fracture across the middle facets, a few lighter chip pixels beside it
{
  const f = dir + '/cracked_core_crystal_block.png', a = readPng(f);
  let dark = [255, 255, 255]; for (let i = 0; i < 256; i++) if (lum(a, i * 4) < lum({ d: dark }, 0)) dark = [a.d[i * 4], a.d[i * 4 + 1], a.d[i * 4 + 2]];
  const path = [[2, 4], [3, 5], [4, 5], [5, 6], [6, 7], [7, 7], [8, 8], [9, 9], [10, 9], [11, 10], [12, 11], [13, 11]];
  for (const [x, y] of path) a.d.set([...dark, 255], at(a, x, y));
  for (const [x, y] of [[4, 4], [8, 7], [11, 9]]) { const i = at(a, x, y); for (let c = 0; c < 3; c++) a.d[i + c] = Math.min(255, a.d[i + c] + 45); }
  writePng(f, a);
}
// hardened soil: two short branching 1-px silk threads (wrapping)
{
  const f = dir + '/webbed_hive_soil.png', a = readPng(f), silk = [206, 192, 170];
  for (const [x, y] of [[1, 2], [2, 3], [3, 3], [4, 4], [5, 5], [4, 6], [3, 7], [6, 5], [7, 5], [10, 10], [11, 11], [12, 11], [13, 12], [12, 13], [14, 13], [15, 14]]) a.d.set([...silk, 255], at(a, x, y));
  writePng(f, a);
}
// most-aged brass: the frame and a few worn spots back towards the clean brass, two or three steps brighter
{
  const f = dir + '/derelict_automaton_alloy_block.png', a = readPng(f), b = readPng(alloyFile);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const frame = x === 0 || y === 0 || x === N - 1 || y === N - 1, worn = (x * 7 + y * 11) % 13 === 0;
    if (!frame && !worn) continue;
    const i = at(a, x, y), t = frame ? 0.45 : 0.6;
    for (let c = 0; c < 3; c++) a.d[i + c] = Math.round(a.d[i + c] * (1 - t) + b.d[i + c] * 0.8 * t);
  }
  writePng(f, a);
}
console.log('touched 3');
