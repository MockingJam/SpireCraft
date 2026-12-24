// Issue #54 (user, 2026-12-20: "the hourglass site can have new building blocks based on vanilla ones, crafted with the
// hourglass's wither sand - ancient end stone bricks, eroded purpur bricks..."):
//   ancient_end_stone_bricks - vanilla end stone bricks, aged a little greyer and darker, with fine vanilla cracks
//   eroded_purpur_bricks     - vanilla purpur, worn pale and grey by the sand, the cracks as soft worn grooves
// One hue each, moderate contrast, cracks one or two steps darker (texture rules). Usage: node tools/end_glory_textures.js <vfull dir>
const path = require('path');
const { readPng, writePng } = require('./png');
const V = process.argv[2] + '/assets/minecraft/textures/';
const OUT = path.resolve(__dirname, '..', 'src/main/resources/assets/spirecraft/textures/') + '/';
const v = n => readPng(V + n + '.png');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const clone = img => ({ w: img.w, h: img.h, d: new Uint8Array(img.d) });
const get = (img, x, y) => { const i = (y * img.w + x) * 4; return [img.d[i], img.d[i + 1], img.d[i + 2], img.d[i + 3]]; };
const set = (img, x, y, c) => { const i = (y * img.w + x) * 4; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2]; img.d[i + 3] = 255; };
const pick = (ramp, t) => hex(ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(t * (ramp.length - 1))))]);
function recolor(src, ramp, range = [0, 1]) {
  const img = clone(src); let lo = 255, hi = 0;
  for (let i = 0; i < img.d.length; i += 4) { const L = lum(img.d[i], img.d[i + 1], img.d[i + 2]); lo = Math.min(lo, L); hi = Math.max(hi, L); }
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const [r, g, b] = get(src, x, y); set(img, x, y, pick(ramp, range[0] + (lum(r, g, b) - lo) / (hi - lo) * (range[1] - range[0]))); }
  return img;
}
function cracks(target, ramp, step) {
  const whole = v('block/stone_bricks'), cracked = v('block/cracked_stone_bricks');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const a = get(whole, x, y), b = get(cracked, x, y);
    // only on the brick faces (not across the mortar joints), every other crack pixel, so the wear stays light
    const t = get(target, x, y);
    if (lum(a[0], a[1], a[2]) - lum(b[0], b[1], b[2]) > 22 && lum(t[0], t[1], t[2]) > lum(...hex(ramp[3])) && (x + y) % 3 !== 0) set(target, x, y, hex(ramp[step]));
  }
  return target;
}
const ANCIENT = ['#76714f', '#8a845d', '#9e986c', '#b1ab7c', '#c2bc8b', '#d0ca98', '#dbd5a4'];
const ERODED = ['#6e5e70', '#807083', '#938396', '#a596a8', '#b5a7b8', '#c3b6c5', '#cec2cf'];
const jobs = {
  'block/ancient_end_stone_bricks': cracks(recolor(v('block/end_stone_bricks'), ANCIENT, [0.05, 1]), ANCIENT, 2),
  'block/eroded_purpur_bricks': cracks(recolor(v('block/purpur_block'), ERODED, [0.05, 1]), ERODED, 3),
};
for (const [k, img] of Object.entries(jobs)) writePng(OUT + k + '.png', img);
console.log('wrote', Object.keys(jobs).join(' '));
