// Seam check for block textures (2026-12-07, user: "consider how neighbouring blocks of the same kind join - some
// have broken lines"). For each texture: a 3x3 tiled preview (×8) and a seam score = mean colour step across the
// wrapped edges (column 15→0, row 15→0) divided by the mean step between neighbouring pixels inside the tile.
// ~1 means the edge looks like any other place in the texture; >1.5 means a visible seam.
// Usage: node tools/art/tilecheck.js <out.png> <tex.png>...   (prints the scores)
const { readPng, writePng } = require('../png');
const [out, ...files] = process.argv.slice(2);
const Z = 8, T = 3;
const step = (a, i, j) => Math.abs(a.d[i] - a.d[j]) + Math.abs(a.d[i + 1] - a.d[j + 1]) + Math.abs(a.d[i + 2] - a.d[j + 2]);
const imgs = files.map(f => readPng(f));
const cell = 16 * T * Z + Z * 2;
const o = { w: cell * imgs.length, h: cell, d: new Uint8Array(cell * imgs.length * cell * 4).fill(40) };
imgs.forEach((a, k) => {
  const N = a.w;
  let inner = 0, ni = 0, seam = 0, ns = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    const r = (y * N + (x + 1) % N) * 4, dn = (((y + 1) % N) * N + x) * 4;
    if (x < N - 1) { inner += step(a, i, r); ni++; } else { seam += step(a, i, r); ns++; }
    if (y < N - 1) { inner += step(a, i, dn); ni++; } else { seam += step(a, i, dn); ns++; }
  }
  console.log(files[k].split(/[\\/]/).pop(), 'seam score', ((seam / ns) / Math.max(1, inner / ni)).toFixed(2));
  for (let y = 0; y < N * T * Z; y++) for (let x = 0; x < N * T * Z; x++) {
    const s = (((y / Z | 0) % N) * N + ((x / Z | 0) % N)) * 4;
    o.d.set([a.d[s], a.d[s + 1], a.d[s + 2], 255], ((y + Z) * o.w + k * cell + Z + x) * 4);
  }
});
writePng(out, o);
