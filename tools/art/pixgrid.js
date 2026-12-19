// Cuts a Codex-generated sheet into cells and turns each cell into a Minecraft-size texture (2026-12-07).
//  sprite cells: the flat background is flooded away from the cell border, the subject is cropped and centred;
//  tile cells:   the cell's middle square is taken as a whole (seamless block textures fill their cell).
// Then the colours are reduced with k-means (the palette comes from the painting) and the image is downscaled by
// majority vote per output pixel (no blending, so no muddy in-between colours).
// Usage: node tools/art/pixgrid.js <sheet.png> <cols>x<rows> <outDir> <name,name,...> [--size 16] [--mode sprite|tile]
//        [--colors 10] [--fill 0.85] [--inset 0.04] [--minfg 0.45]
// Names may be '-' to skip a cell. Writes <outDir>/<name>.png and <outDir>/<name>_x16.png (preview).
const fs = require('fs');
const path = require('path');
const { readPng, writePng } = require('../png');

const a = process.argv.slice(2);
const [sheetFile, grid, outDir, namesArg] = a.filter((x, i) => !x.startsWith('--') && !(i > 0 && a[i - 1].startsWith('--')));
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const N = +opt('size', 16), MODE = opt('mode', 'sprite'), K = +opt('colors', 10), FILL = +opt('fill', 0.85), INSET = +opt('inset', 0.04), MINFG = +opt('minfg', 0.45);
const [cols, rows] = grid.split('x').map(Number);
const names = namesArg.split(',');
const img = readPng(sheetFile);
fs.mkdirSync(outDir, { recursive: true });
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;

function kmeans(px, k) {
  const pts = px.length > 6000 ? px.filter((_, i) => i % Math.ceil(px.length / 6000) === 0) : px;
  let c = [pts[0]];
  while (c.length < k) {   // k-means++ seeding (deterministic: farthest point)
    let best = null, bd = -1;
    for (const p of pts) { const m = Math.min(...c.map(q => d2(p, q))); if (m > bd) { bd = m; best = p; } }
    c.push(best);
  }
  for (let it = 0; it < 12; it++) {
    const sum = c.map(() => [0, 0, 0, 0]);
    for (const p of pts) { let bi = 0, bd = 1e18; c.forEach((q, i) => { const dd = d2(p, q); if (dd < bd) { bd = dd; bi = i; } }); const s = sum[bi]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; }
    c = c.map((q, i) => (sum[i][3] ? [sum[i][0] / sum[i][3], sum[i][1] / sum[i][3], sum[i][2] / sum[i][3]] : q));
  }
  return c.map(q => q.map(Math.round));
}

names.forEach((name, idx) => {
  if (name === '-' || !name) return;
  const cx = idx % cols, cy = Math.floor(idx / cols);
  const cw = img.w / cols, ch = img.h / rows;
  let x0 = Math.round(cx * cw + cw * INSET), y0 = Math.round(cy * ch + ch * INSET), x1 = Math.round((cx + 1) * cw - cw * INSET), y1 = Math.round((cy + 1) * ch - ch * INSET);
  const W = x1 - x0, H = y1 - y0, get = (x, y) => { const p = ((y + y0) * img.w + x + x0) * 4; return [img.d[p], img.d[p + 1], img.d[p + 2]]; };
  const fg = new Uint8Array(W * H).fill(1);
  if (MODE === 'sprite' || MODE === 'tilebox') {
    // background = the median colour on the cell border; flood it from the border
    const border = [];
    for (let x = 0; x < W; x++) border.push(get(x, 0), get(x, H - 1));
    for (let y = 0; y < H; y++) border.push(get(0, y), get(W - 1, y));
    const bg = [0, 1, 2].map(k => border.map(p => p[k]).sort((p, q) => p - q)[border.length >> 1]);
    const tol = 38 * 38 * 3, seen = new Uint8Array(W * H), st = [];
    for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
    for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
    while (st.length) { const i = st.pop(); if (seen[i]) continue; seen[i] = 1; const x = i % W, y = (i / W) | 0; if (d2(get(x, y), bg) > tol) continue; fg[i] = 0; if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W); }
  }
  // the square to sample: sprite = the subject's bounding box made square (+ margin so it fills FILL of the canvas)
  let bx0 = 0, by0 = 0, bx1 = W, by1 = H;
  if (MODE === 'sprite') {
    bx0 = W; by0 = H; bx1 = 0; by1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fg[y * W + x]) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x + 1); by1 = Math.max(by1, y + 1); }
    // --pix auto: measure the drawn pixel size (the commonest run length of one colour along rows) and keep the
    // sprite's own size on a 16-pixel canvas instead of stretching it to FILL
    let side = Math.max(bx1 - bx0, by1 - by0) / FILL;
    if (opt('pix')) {
      let pix = +opt('pix');
      const widths = opt('widths') ? opt('widths').split(',').map(Number) : null;
      if (widths && widths[idx]) pix = (bx1 - bx0) / widths[idx];   // the sprite's width in texture pixels, as asked of Codex
      if (!pix) {
        const runs = [];
        for (let y = by0; y < by1; y += 3) { let run = 1; for (let x = bx0 + 1; x < bx1; x++) { if (fg[y * W + x] && fg[y * W + x - 1] && d2(get(x, y), get(x - 1, y)) < 300) run++; else { if (run > 4) runs.push(run); run = 1; } } }
        runs.sort((p, q) => p - q);
        pix = runs[Math.floor(runs.length * 0.3)] || (bx1 - bx0) / 12;
      }
      side = pix * N;
      console.log(name, 'pixel size', pix.toFixed(1));
    }
    const mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2;
    bx0 = mx - side / 2; bx1 = mx + side / 2; by0 = my - side / 2; by1 = my + side / 2;
  } else if (MODE === 'tilebox') {   // a tile drawn somewhere in the cell: exactly its bounding box (inset a pixel)
    bx0 = W; by0 = H; bx1 = 0; by1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fg[y * W + x]) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x + 1); by1 = Math.max(by1, y + 1); }
    fg.fill(1);
  } else { const side = Math.min(W, H); bx0 = (W - side) / 2; by0 = (H - side) / 2; bx1 = bx0 + side; by1 = by0 + side; }
  const pal = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fg[y * W + x]) pal.push(get(x, y));
  const P = kmeans(pal, K);
  const nearest = p => { let bi = 0, bd = 1e18; P.forEach((q, i) => { const dd = d2(p, q); if (dd < bd) { bd = dd; bi = i; } }); return bi; };
  const out = { w: N, h: N, d: new Uint8Array(N * N * 4) };
  const s = (bx1 - bx0) / N, sY = (by1 - by0) / N;
  for (let oy = 0; oy < N; oy++) for (let ox = 0; ox < N; ox++) {
    const votes = new Array(K).fill(0); let tot = 0, f = 0;
    // sample the inner 70% of the output pixel (avoids the painted grid lines / neighbours)
    for (let sy = 0.15; sy < 0.86; sy += 0.1) for (let sx = 0.15; sx < 0.86; sx += 0.1) {
      const x = Math.floor(bx0 + (ox + sx) * s), y = Math.floor(by0 + (oy + sy) * sY);
      tot++;
      if (x < 0 || y < 0 || x >= W || y >= H || !fg[y * W + x]) continue;
      f++; votes[nearest(get(x, y))]++;
    }
    if (MODE === 'sprite' && f / tot < MINFG) continue;
    const c = P[votes.indexOf(Math.max(...votes))];
    out.d.set([c[0], c[1], c[2], 255], (oy * N + ox) * 4);
  }
  writePng(path.join(outDir, name + '.png'), out);
  const Z = 16, pv = { w: N * Z, h: N * Z, d: new Uint8Array(N * Z * N * Z * 4) };
  for (let y = 0; y < N * Z; y++) for (let x = 0; x < N * Z; x++) { const p = ((y / Z | 0) * N + (x / Z | 0)) * 4; const al = out.d[p + 3]; const ch = ((x >> 3) + (y >> 3)) % 2 ? 150 : 170; pv.d.set(al ? [out.d[p], out.d[p + 1], out.d[p + 2], 255] : [ch, ch, ch, 255], (y * N * Z + x) * 4); }
  writePng(path.join(outDir, name + '_x16.png'), pv);
  console.log(name, `cell ${cx},${cy}`, `${P.length} colours`);
});
