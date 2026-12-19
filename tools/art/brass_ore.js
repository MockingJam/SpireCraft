// Brass (automaton alloy) ageing and the orichalcum ore (2026-12-07, docs/REWORK.md T10 / T13).
//  tarnished / derelict alloy: the alloy block's OWN texture kept pixel for pixel; patches of it (wrapped, so the
//    blocks still tile) darken towards brown, and the whole block darkens a step - like vanilla copper ageing
//    (user: "keep the brass texture, change the colour, in patches and overall; it darkens to brown, not green").
//  orichalcum ore: vanilla iron ore's deposits (the pixels that differ from stone), mirrored, recoloured on the
//    orichalcum ingot's green-metal ramp, on stone and on deep hive rock (user: "too much like emerald ore").
// Usage: node tools/art/brass_ore.js <vanilla block dir> <out dir>
const fs = require('fs');
const path = require('path');
const { readPng, writePng } = require('../png');
const [V, outDir] = process.argv.slice(2);
const T = path.resolve(__dirname, '../../src/main/resources/assets/spirecraft/textures/');
fs.mkdirSync(outDir, { recursive: true });
const N = 16, TAU = Math.PI * 2;
const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
const save = (name, img) => { writePng(path.join(outDir, name + '.png'), img); console.log('wrote', name); };

// ---- brass ageing
const base = readPng(path.join(T, 'block/automaton_alloy_block.png'));
const field = (x, y, s) => (Math.sin(TAU * (x + 2 * y) / N + s) + Math.sin(TAU * (3 * x - y) / N + s * 2) + 0.7 * Math.sin(TAU * (2 * y) / N + s * 3)) / 2.7;   // wraps at 16
function age(name, cover, tint, overall, seed) {
  const o = { w: N, h: N, d: new Uint8Array(base.d) };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, f = field(x, y, seed);
    const inPatch = f > 1 - 2 * cover, edge = Math.abs(f - (1 - 2 * cover)) < 0.12;   // a soft one-pixel fringe at the patch edge
    const k = inPatch ? (edge ? 0.5 : 1) : 0;
    for (let c = 0; c < 3; c++) o.d[i + c] = Math.round(base.d[i + c] * overall * (1 - k + k * tint[c]));
  }
  save(name, o);
}
// review 1 (Codex): keep more of the brass mid-tones, lighter patches; the patch field wraps so it continues across blocks
age('tarnished_automaton_alloy_block', 0.30, [0.88, 0.76, 0.62], 0.95, 0.6);
age('derelict_automaton_alloy_block', 0.60, [0.74, 0.60, 0.46], 0.84, 1.9);

// ---- orichalcum ore
const stone = readPng(path.join(V, 'stone.png')), iron = readPng(path.join(V, 'gold_ore.png'));   // 12-07 round 2 fallback: gold ore's broader nugget deposits
const ingot = readPng(path.join(T, 'item/orichalcum_ingot.png'));
const ramp = [];
for (let i = 0; i < ingot.w * ingot.h; i++) if (ingot.d[i * 4 + 3]) ramp.push([ingot.d[i * 4], ingot.d[i * 4 + 1], ingot.d[i * 4 + 2]]);
const uniq = [...new Map(ramp.map(c => [c.join(), c])).values()].sort((p, q) => (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) - (q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11));
// review 1 (Codex): muted, broader metal - drop the brightest greens and pull the ramp a little towards gold
const gold = [212, 190, 96];
const R = uniq.slice(Math.floor(uniq.length * 0.1), Math.ceil(uniq.length * 0.85)).map(c => c.map((v, i) => Math.round(v * 0.72 + gold[i] * 0.28)));
function ore(name, hostFile) {
  const host = readPng(hostFile), o = { w: N, h: N, d: new Uint8Array(host.d) };
  // the deposit mask and brightness from iron ore (mirrored left-right so the layout is not iron's)
  const dep = [], lums = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const sx = N - 1 - x, i = (y * N + sx) * 4;
    const diff = Math.abs(iron.d[i] - stone.d[i]) + Math.abs(iron.d[i + 1] - stone.d[i + 1]) + Math.abs(iron.d[i + 2] - stone.d[i + 2]);
    if (diff > 24) { dep.push([x, y, lum(iron.d, i)]); lums.push(lum(iron.d, i)); }   // the deposits' bright cores only: fewer specks, more rock
  }
  const lo = Math.min(...lums), hi = Math.max(...lums);
  for (const [x, y, l] of dep) {
    const t = (l - lo) / Math.max(1, hi - lo);
    const c = R[Math.max(0, Math.min(R.length - 1, Math.round(t * (R.length - 1))))];
    o.d.set([...c, 255], (y * N + x) * 4);
  }
  save(name, o);
}
ore('orichalcum_ore', path.join(V, 'stone.png'));
ore('deep_hive_rock_orichalcum_ore', path.join(T, 'block/deep_hive_rock.png'));

// ---- hardened (webbed) hive soil, review 1 (Codex): the clumpy draft plus a few connected 1-px pale silk ridges that
// run on and across the block edges (slopes that wrap after 16 rows)
const soilDraft = process.argv[4];
if (soilDraft) {
  const s = readPng(soilDraft), o = { w: N, h: N, d: new Uint8Array(s.d) };
  const silk = [[201, 186, 166], [168, 150, 128]];
  for (const [x0, slope] of [[2, 0.5], [11, -0.25], [7, 1]]) for (let y = 0; y < N; y++) {
    const x = ((Math.round(x0 + slope * y) % N) + N) % N;
    if ((y + x0) % 5 === 4) continue;   // broken now and then, so it reads as threads caught in the soil
    o.d.set([...silk[(y + x0) % 3 === 0 ? 0 : 1], 255], (y * N + x) * 4);
  }
  save('webbed_hive_soil', o);
}
