// Preview sheet for one texture (2026-12-07, for the Codex texture loop):
//   node tools/art/tex_preview.js <tex.png> <out.png> [--block] [--ref <png>]...
// Left: the texture x16 with a faint pixel grid (exact pixels). Then, for --block, a 3x3 tiling at x6 (seams between
// neighbouring blocks) and the seam score; for items, the texture at x1, x2, x4 on an inventory-slot grey. Each --ref
// (vanilla textures to match) is drawn the same way underneath. Prints the colour count and the seam score.
const { readPng, writePng } = require('../png');
const args = process.argv.slice(2);
const [inF, outF] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--ref');
const block = args.includes('--block');
const refs = args.flatMap((a, i) => (a === '--ref' ? [args[i + 1]] : []));
const rows = [inF, ...refs].map(f => readPng(f));
const N = rows[0].w;
const BIG = 16, TILE = 6, PAD = 12;
const rowW = N * BIG + PAD + (block ? N * 3 * TILE : N * (1 + 2 + 4) + PAD * 2) + PAD * 2;
const rowH = Math.max(N * BIG, block ? N * 3 * TILE : N * 4) + PAD;
const o = { w: rowW, h: rowH * rows.length + PAD, d: new Uint8Array(rowW * (rowH * rows.length + PAD) * 4) };
const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < o.w && y < o.h) o.d.set(c, (y * o.w + x) * 4); };
for (let i = 0; i < o.w * o.h; i++) o.d.set([139, 139, 139, 255], i * 4);
const px = (a, x, y) => a.d.subarray(((y % a.h) * a.w + (x % a.w)) * 4, ((y % a.h) * a.w + (x % a.w)) * 4 + 4);
const over = (c, bg) => (c[3] < 128 ? bg : [c[0], c[1], c[2], 255]);
rows.forEach((a, r) => {
  const y0 = PAD + r * rowH, n = a.w;
  // x16 with a grid
  for (let y = 0; y < n * BIG; y++) for (let x = 0; x < n * BIG; x++) {
    const chk = ((x / 8 | 0) + (y / 8 | 0)) % 2 ? [150, 150, 150, 255] : [120, 120, 120, 255];
    let c = over(px(a, x / BIG | 0, y / BIG | 0), chk);
    if (x % BIG === 0 || y % BIG === 0) c = [c[0] * 0.85, c[1] * 0.85, c[2] * 0.85, 255];
    put(PAD + x, y0 + y, c);
  }
  let x0 = PAD + n * BIG + PAD;
  if (block) {
    for (let y = 0; y < n * 3 * TILE; y++) for (let x = 0; x < n * 3 * TILE; x++) put(x0 + x, y0 + y, over(px(a, x / TILE | 0, y / TILE | 0), [0, 0, 0, 255]));
  } else {
    for (const z of [1, 2, 4]) {
      for (let y = -2; y < n * z + 2; y++) for (let x = -2; x < n * z + 2; x++) put(x0 + x, y0 + y, [139, 139, 139, 255]);
      for (let y = 0; y < n * z; y++) for (let x = 0; x < n * z; x++) put(x0 + x, y0 + y, over(px(a, x / z | 0, y / z | 0), [139, 139, 139, 255]));
      x0 += n * z + PAD;
    }
  }
});
writePng(outF, o);
// stats for the first texture
const a = rows[0], cols = new Set();
let inner = 0, ni = 0, seam = 0, ns = 0;
const step = (i, j) => Math.abs(a.d[i] - a.d[j]) + Math.abs(a.d[i + 1] - a.d[j + 1]) + Math.abs(a.d[i + 2] - a.d[j + 2]);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const i = (y * N + x) * 4;
  if (a.d[i + 3] > 0) cols.add(a.d.subarray(i, i + 4).join(','));
  const rt = (y * N + (x + 1) % N) * 4, dn = (((y + 1) % N) * N + x) * 4;
  if (x < N - 1) { inner += step(i, rt); ni++; } else { seam += step(i, rt); ns++; }
  if (y < N - 1) { inner += step(i, dn); ni++; } else { seam += step(i, dn); ns++; }
}
console.log(`${N}x${N}, ${cols.size} colours` + (block ? `, seam score ${((seam / ns) / Math.max(1, inner / ni)).toFixed(2)} (about 1 = seamless, > 1.5 = visible seam)` : '') + ' ->', outF);
