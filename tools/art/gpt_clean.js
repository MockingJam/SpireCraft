// Cleans a 16x16 texture read back from a ChatGPT grid image (2026-12-08): the image model's cells carry sampling noise,
// so the colours are snapped to a small palette found by k-means on the texture itself.
//   --k N           palette size (default 10)
//   --host f.png    ores: every pixel within --tol (default 48) of the host rock's pixel is reset to the host exactly,
//                   so the host stays the untouched vanilla / mod rock and only the deposits are kept from the drawing
//   --ramp f.png    recolour the kept pixels (the deposits, or everything without --host) onto this texture's colours,
//                   matched by brightness rank (the drawing gives shape and light, the ramp gives the material)
// Usage: node tools/art/gpt_clean.js <in.png> <out.png> [--k N] [--host f.png] [--tol N] [--ramp f.png]
const { readPng, writePng } = require('../png');
const a = process.argv.slice(2);
const opt = (n, d) => { const i = a.indexOf(n); return i < 0 ? d : a[i + 1]; };
const [inF, outF] = a;
const img = readPng(inF), N = img.w * img.h;
const K = +opt('--k', 10), TOL = +opt('--tol', 48);
const host = opt('--host') && readPng(opt('--host')), rampF = opt('--ramp');
const px = i => [img.d[i * 4], img.d[i * 4 + 1], img.d[i * 4 + 2]];
const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const keep = [];                                   // indices drawn by the model (not reset to the host)
for (let i = 0; i < N; i++) {
  if (img.d[i * 4 + 3] < 128) continue;
  if (host && dist(px(i), [host.d[i * 4], host.d[i * 4 + 1], host.d[i * 4 + 2]]) < TOL) { img.d.set(host.d.subarray(i * 4, i * 4 + 4), i * 4); continue; }
  keep.push(i);
}
// k-means on the kept pixels. Deterministic farthest-point start (darkest pixel first, then always the pixel farthest
// from every centre so far), so small accents of another hue (a leaf, a stem, a gem) get their own colour.
const pts = keep.map(px);
const k = Math.min(K, pts.length);
let cen = [pts.reduce((b, p) => lum(p) < lum(b) ? p : b).slice()];
while (cen.length < k) {
  let best = pts[0], bd = -1;
  for (const p of pts) { const d = Math.min(...cen.map(c => dist(p, c))); if (d > bd) { bd = d; best = p; } }
  cen.push(best.slice());
}
let lab = new Array(pts.length).fill(0);
for (let it = 0; it < 30; it++) {
  lab = pts.map(p => { let b = 0; for (let j = 1; j < k; j++) if (dist(p, cen[j]) < dist(p, cen[b])) b = j; return b; });
  cen = cen.map((c, j) => { const m = pts.filter((_, n) => lab[n] === j); return m.length ? [0, 1, 2].map(ch => Math.round(m.reduce((s, p) => s + p[ch], 0) / m.length)) : c; });
}
let out = cen;
if (rampF) {                                       // map each cluster to the ramp colour of the same brightness rank
  const r = readPng(rampF), cols = [];
  for (let i = 0; i < r.w * r.h; i++) if (r.d[i * 4 + 3] > 128) cols.push([r.d[i * 4], r.d[i * 4 + 1], r.d[i * 4 + 2]]);
  cols.sort((p, q) => lum(p) - lum(q));
  const order = cen.map((c, j) => j).sort((p, q) => lum(cen[p]) - lum(cen[q]));
  out = cen.slice();
  order.forEach((j, rank) => { out[j] = cols[Math.min(cols.length - 1, Math.round((rank + 0.5) / order.length * cols.length - 0.5))]; });
}
keep.forEach((i, n) => img.d.set([...out[lab[n]], 255], i * 4));
writePng(outF, img);
console.log(`${outF}: ${keep.length} px redrawn, ${k} colours${host ? ', host restored elsewhere' : ''}`);
