// 16x16 textures <-> an enlarged, gridded picture Codex can edit pixel for pixel (2026-12-07, user: "let Codex draw at
// low resolution directly - downscaling its hi-res art loses the features; you can also have one part redrawn").
//   up:   a 16x16 (or NxN) texture -> one big picture: a 1-cell magenta frame round it, each texture pixel a flat
//         square of `cell` px, thin grid lines between cells; transparent pixels shown as flat #8B8B8B.
//   down: the edited picture -> the texture again: finds the magenta frame, takes the median colour of the middle of
//         each cell; cells that are (near) the background grey become transparent (sprites only).
// Usage: node tools/art/grid_io.js up <in.png> <out.png> [--cell 56]
//        node tools/art/grid_io.js down <in.png> <out.png> [--n 16] [--opaque]
const { readPng, writePng } = require('../png');
const [mode, inF, outF, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : d; };
const BG = [139, 139, 139], MAG = [255, 0, 255], LINE = [60, 60, 66];

if (mode === 'up') {
  const a = readPng(inF), N = a.w, C = +opt('cell', 56), S = (N + 2) * C;
  const o = { w: S, h: S, d: new Uint8Array(S * S * 4) };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const cx = Math.floor(x / C) - 1, cy = Math.floor(y / C) - 1;
    let c;
    if (cx < 0 || cy < 0 || cx >= N || cy >= N) c = MAG;
    else if (x % C === 0 || y % C === 0) c = LINE;
    else { const i = (cy * N + cx) * 4; c = a.d[i + 3] > 127 ? [a.d[i], a.d[i + 1], a.d[i + 2]] : BG; }
    o.d.set([...c, 255], (y * S + x) * 4);
  }
  writePng(outF, o);
} else {
  const a = readPng(inF), N = +opt('n', 16), opaque = rest.includes('--opaque');
  const isMag = (x, y) => { const i = (y * a.w + x) * 4; return a.d[i] > 200 && a.d[i + 1] < 90 && a.d[i + 2] > 200; };
  // the inner edge of the magenta frame: scan the middle row / column from each side
  const my = a.h >> 1, mx = a.w >> 1;
  let x0 = 0; while (x0 < a.w && !isMag(x0, my)) x0++; while (x0 < a.w && isMag(x0, my)) x0++;
  let x1 = a.w - 1; while (x1 > 0 && !isMag(x1, my)) x1--; while (x1 > 0 && isMag(x1, my)) x1--;
  let y0 = 0; while (y0 < a.h && !isMag(mx, y0)) y0++; while (y0 < a.h && isMag(mx, y0)) y0++;
  let y1 = a.h - 1; while (y1 > 0 && !isMag(mx, y1)) y1--; while (y1 > 0 && isMag(mx, y1)) y1--;
  const cw = (x1 - x0 + 1) / N, ch = (y1 - y0 + 1) / N;
  const o = { w: N, h: N, d: new Uint8Array(N * N * 4) };
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
    const rs = [], gs = [], bs = [];
    for (let sy = 0.3; sy <= 0.71; sy += 0.1) for (let sx = 0.3; sx <= 0.71; sx += 0.1) {
      const i = (Math.floor(y0 + (cy + sy) * ch) * a.w + Math.floor(x0 + (cx + sx) * cw)) * 4;
      rs.push(a.d[i]); gs.push(a.d[i + 1]); bs.push(a.d[i + 2]);
    }
    const med = v => v.sort((p, q) => p - q)[v.length >> 1];
    const c = [med(rs), med(gs), med(bs)];
    const bg = Math.abs(c[0] - BG[0]) + Math.abs(c[1] - BG[1]) + Math.abs(c[2] - BG[2]) < 24;
    o.d.set([...c, opaque || !bg ? 255 : 0], (cy * N + cx) * 4);
  }
  writePng(outF, o);
  console.log(`frame ${x0},${y0} - ${x1},${y1}, cell ${cw.toFixed(1)} x ${ch.toFixed(1)}`);
}
