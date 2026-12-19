// Before/after sheet for a review round (2026-12-08): one row per texture - the current texture and the new one at x8,
// and for blocks a 3x3 tiling of the new one at x4 - on slot grey with 4 px gaps. No text (image reviewers get the
// order from the prompt).
// Usage: node tools/art/compare_sheet.js <out.png> <old.png>:<new.png>[:block] ...
const { readPng, writePng } = require('../png');
const [outF, ...pairs] = process.argv.slice(2);
const S = 8, T = 4, G = 8, BG = [139, 139, 139, 255];
const rows = pairs.map(p => { const [o, n, b] = p.split(/:(?![\\/])/); return { o: readPng(o), n: readPng(n), block: b === 'block' }; });
const rowH = 16 * Math.max(S, 3 * T), W = G + 16 * S + G + 16 * S + G + 48 * T + G;
const H = G + rows.length * (rowH + G);
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set(BG, i * 4);
const blit = (img, x0, y0, s, tiles) => {
  for (let ty = 0; ty < tiles; ty++) for (let tx = 0; tx < tiles; tx++)
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const i = (y * 16 + x) * 4; if (img.d[i + 3] < 128) continue;
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) {
        const X = x0 + (tx * 16 + x) * s + u, Y = y0 + (ty * 16 + y) * s + v;
        d.set(img.d.subarray(i, i + 3), (Y * W + X) * 4); d[(Y * W + X) * 4 + 3] = 255;
      }
    }
};
rows.forEach((r, k) => {
  const y = G + k * (rowH + G);
  blit(r.o, G, y, S, 1);
  blit(r.n, G + 16 * S + G, y, S, 1);
  if (r.block) blit(r.n, G + 2 * (16 * S + G), y, T, 3);
});
writePng(outF, { w: W, h: H, d });
console.log(outF, W + 'x' + H);
