// Seamless-by-construction block textures (2026-12-07). Codex drafts give the look and the palette, but image models
// cannot keep the edges continuous (user: "blocks of the same kind must join without broken lines"). These are built
// on a torus - every distance, band and seed wraps at 16 - so neighbouring blocks continue each other exactly.
//   orange_dough            - broad wavy grain bands (integer frequencies only) and one small spiral knot
//   core_crystal_block      - faceted crystal stones: a wrapped Voronoi, 1-px dark seams, light top-left facets, glints
//   cracked_core_crystal_block - the same stones, a step duller, with wrapped cracks
//   hive_cache              - the hive comb block with every hole filled by a glossy honey bubble (walls unchanged)
// Palettes are taken (sorted by brightness) from the pixelized Codex drafts passed in.
// Usage: node tools/art/seamless_blocks.js <draft dir> <hive_comb.png> <out dir>
const fs = require('fs');
const path = require('path');
const { readPng, writePng } = require('../png');
const [draftDir, combFile, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const N = 16, TAU = Math.PI * 2;
const lum = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
const hex = c => c;
function palette(file, k) {
  const a = readPng(file), seen = new Map();
  for (let i = 0; i < a.w * a.h; i++) if (a.d[i * 4 + 3]) { const c = [a.d[i * 4], a.d[i * 4 + 1], a.d[i * 4 + 2]]; seen.set(c.join(), c); }
  const all = [...seen.values()].sort((p, q) => lum(p) - lum(q));
  if (all.length <= k) return all;
  return Array.from({ length: k }, (_, i) => all[Math.round(i * (all.length - 1) / (k - 1))]);
}
const mix = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * t));
function save(name, px) {
  const o = { w: N, h: N, d: new Uint8Array(N * N * 4) };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o.d.set([...px(x, y), 255], (y * N + x) * 4);
  writePng(path.join(outDir, name + '.png'), o);
  console.log('wrote', name);
}
const wd = (a, b) => { const d = Math.abs(a - b) % N; return Math.min(d, N - d); };   // wrapped distance on one axis

// ---- orange dough: grain bands
{
  const P = palette(path.join(draftDir, 'orange_dough.png'), 6);
  save('orange_dough', (x, y) => {
    // bands running down to the right, waved twice across the block; all frequencies are whole turns per 16 px
    let v = Math.sin(TAU * (2 * y + x) / N + 0.9 * Math.sin(TAU * x / N) + 0.5 * Math.sin(TAU * 2 * y / N));
    // review 1 (Codex): a clear stepped spiral knot instead of flecks - drawn by hand at (10..14, 9..13)
    const KNOT = ['.ddd.', 'd...d', 'd.d.d', 'd.dd.', '.d...'];
    const kx = x - 10, ky = y - 9;
    if (kx >= 0 && kx < 5 && ky >= 0 && ky < 5) { const ch = KNOT[ky][kx]; if (ch === 'd') return P[1]; return P[P.length - 2]; }
    const t = (v + 1) / 2;   // 0..1
    return P[Math.max(1, Math.min(P.length - 1, Math.round(1 + t * (P.length - 2))))];
  });
}

// ---- core crystal: wrapped Voronoi stones with facets
function crystal(name, P, cracks) {
  const seeds = [[3, 3], [11, 2], [13, 10], [5, 11], [8, 7]];   // review 1: fewer, larger stones
  const near = (x, y) => {
    const ds = seeds.map(([sx, sy], i) => [Math.hypot(wd(x + 0.5, sx + 0.5), wd(y + 0.5, sy + 0.5)), i]).sort((p, q) => p[0] - q[0]);
    return ds;
  };
  const crack = new Set();
  // review 1: connected 1-px fracture lines running across the faces
  if (cracks) for (const pts of [[[2, 1], [3, 2], [3, 3], [4, 4], [4, 5], [5, 6]], [[10, 8], [11, 9], [12, 9], [13, 10], [13, 11], [14, 12], [15, 12]], [[6, 12], [7, 13], [7, 14], [8, 15]], [[12, 1], [12, 2], [13, 3], [14, 3]]])
    for (const [x, y] of pts) crack.add(x + ',' + y);
  save(name, (x, y) => {
    const ds = near(x, y);
    if (ds[1][0] - ds[0][0] < 0.9) return P[0];                    // seam
    if (crack.has(x + ',' + y)) return P[0];
    const [sx, sy] = seeds[ds[0][1]];
    // signed offset from the stone's centre on the torus
    let ox = x - sx, oy = y - sy;
    if (ox > N / 2) ox -= N; if (ox < -N / 2) ox += N; if (oy > N / 2) oy -= N; if (oy < -N / 2) oy += N;
    const facet = -(ox + oy) / Math.max(1, ds[0][0] * 1.4);       // +1 top-left .. -1 bottom-right
    const edge = (ds[1][0] - ds[0][0]) < 1.9;                       // the rim next to the seam is a little darker
    // facets: split each stone into a lit top-left plane and a shaded bottom-right plane along its diagonal
    let i = (ox + oy < 0 ? 4 : ox + oy === 0 ? 3 : 2) - (edge ? 1 : 0) + (facet > 0.8 ? 1 : 0);
    if (ox === -2 && oy === -2 && ds[0][1] % 2 === 0 && !cracks) return P[P.length - 1];   // a 1-px glint on some stones only
    return P[Math.max(1, Math.min(P.length - 2, i))];
  });
}
{
  const P = palette(path.join(draftDir, 'core_crystal_block.png'), 7);
  crystal('core_crystal_block', P, false);
  const dull = palette(path.join(draftDir, 'cracked_core_crystal_block.png'), 7);
  crystal('cracked_core_crystal_block', dull, true);
}

// ---- hive cache: the comb's holes filled with honey
{
  const comb = readPng(combFile);
  const at = (x, y) => { const i = ((((y % N) + N) % N) * N + (((x % N) + N) % N)) * 4; return [comb.d[i], comb.d[i + 1], comb.d[i + 2]]; };
  const lums = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) lums.push(lum(at(x, y)));
  const cut = [...lums].sort((p, q) => p - q)[Math.round(lums.length * 0.42)];
  const hole = (x, y) => lum(at(x, y)) <= cut;
  // components on the torus
  const comp = new Int16Array(N * N).fill(-1); let nc = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!hole(x, y) || comp[y * N + x] >= 0) continue;
    const st = [[x, y]]; comp[y * N + x] = nc;
    while (st.length) { const [cx, cy] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = (cx + dx + N) % N, ny = (cy + dy + N) % N; if (hole(nx, ny) && comp[ny * N + nx] < 0) { comp[ny * N + nx] = nc; st.push([nx, ny]); } } }
    nc++;
  }
  // honey ramp (dark amber → pale highlight)
  const H = [[122, 58, 8], [168, 86, 12], [212, 122, 22], [240, 162, 40], [252, 206, 96], [255, 240, 186]];
  // per component: its wrapped bounding box, to shade each bubble top-left light → bottom-right dark
  const boxes = Array.from({ length: nc }, () => []);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (comp[y * N + x] >= 0) boxes[comp[y * N + x]].push([x, y]);
  const centre = boxes.map(ps => {   // circular mean on the torus
    const ang = k => Math.atan2(ps.reduce((s, p) => s + Math.sin(TAU * p[k] / N), 0), ps.reduce((s, p) => s + Math.cos(TAU * p[k] / N), 0));
    return [((ang(0) / TAU * N) + N) % N, ((ang(1) / TAU * N) + N) % N];
  });
  save('hive_cache', (x, y) => {
    const c = comp[y * N + x];
    if (c < 0) return at(x, y);
    let ox = x - centre[c][0], oy = y - centre[c][1];
    if (ox > N / 2) ox -= N; if (ox < -N / 2) ox += N; if (oy > N / 2) oy -= N; if (oy < -N / 2) oy += N;
    const r = Math.hypot(ox, oy), t = -(ox + oy) / 3;   // light from the top-left
    // the rim of the opening (next to the wax wall) stays dark; the honey sits compact inside it
    const rim = [[1, 0], [0, 1]].some(([dx, dy]) => comp[((y + dy + N) % N) * N + (x + dx + N) % N] !== c);
    if (rim) return [110, 52, 10];
    if (Math.abs(ox + 0.5) < 0.6 && Math.abs(oy + 0.5) < 0.6) return H[5];
    return H[Math.max(1, Math.min(4, Math.round(2.6 + t * 1.2 - r * 0.4)))];
  });
}
// ---- machine scrap (review 1: no grid of gears; varied interlocking parts, a readable cable, nothing cut at the edge
// in a way that repeats in rows): parts stamped on a dark tangle at irregular places, wrapping across the edges
{
  const C = { gap: '#201c1b', gap2: '#3a322e', dk: '#5d5553', md: '#817776', lt: '#9b9290', hl: '#b2aaa9', wh: '#e2dedf', rust: '#754533', red: '#b85040', redd: '#7a3428' };
  const h2c = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const grid = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => ((x * 7 + y * 13) % 5 === 0 ? 'gap2' : (x * 3 + y * 5) % 7 === 0 ? 'rust' : 'gap')));
  const stamp = (x0, y0, rows, map) => rows.forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.') grid[(y0 + dy) % N][(x0 + dx) % N] = map[ch]; }));
  const M = { w: 'wh', h: 'hl', l: 'lt', m: 'md', d: 'dk', k: 'gap', r: 'red', R: 'redd', u: 'rust' };
  stamp(1, 9, ['.hll.', 'hmkmd', 'lk.kd', 'mmkdd', '.ddd.'].map(s => s.replace(/\./g, '.')), M);      // a bearing ring
  stamp(7, 2, ['hllllll', 'lmwmmwd', 'dddddd.'], M);                                                    // a riveted strap, leaning
  stamp(12, 7, ['.hl', 'lkd', 'dd.'], M);                                                               // a hex nut
  stamp(4, 4, ['hl', 'lm', 'md', 'm.', 'd.'], M);                                                       // a bolt
  stamp(13, 13, ['hll', 'lmd', 'md.'], M);                                                              // a small plate
  stamp(8, 11, ['..rr', '.rR.', 'rR..', 'R...'], M);                                                    // the red wire
  stamp(14, 1, ['rr', '.R'], M);                                                                        // ...and where it comes back
  stamp(9, 6, ['dm', 'lh'], M);                                                                         // a chip
  stamp(0, 0, ['ml', '.d'], M);
  stamp(11, 10, ['.l.', 'lkd', '.d.'], M);                                                              // a small ring
  stamp(2, 0, ['mm', '.mm', '..mm', '...md'].map(s => s.padEnd(5, '.')), M);                           // a grey cable
  stamp(5, 14, ['hlm', 'lkd'], M);                                                                      // a nut, half
  stamp(0, 4, ['h', 'l', 'm', 'd'], M);                                                                 // a rod end
  stamp(13, 4, ['hl', 'md'], M);
  save('junk_block', (x, y) => h2c(C[grid[y][x]]));
}

// ---- twig nest (review 1: woven, not bark - several 1-px twigs crossing on diagonals, varied, continuing across edges)
{
  const C = { bg: '#36251c', bg2: '#554844', dk: '#6a412c', md: '#965e3d', lt: '#ba7952', gr: '#867874' };
  const h2c = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const g = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => ((x + y * 3) % 6 === 0 ? 'bg2' : 'bg')));
  // each twig: start x at y = 0, slope in px per row (rational, so it wraps after 16 rows), width, colour; drawn in order
  const twigs = [[1, 0.5, 2, 'md'], [9, -0.5, 1, 'lt'], [5, 0.75, 1, 'dk'], [13, -0.75, 2, 'md'], [3, -0.25, 1, 'gr'], [11, 0.25, 1, 'lt'], [7, 1, 1, 'md'], [15, -1, 1, 'dk']];
  for (const [x0, slope, w, col] of twigs) for (let y = 0; y < N; y++) for (let k = 0; k < w; k++) {
    const x = ((Math.round(x0 + slope * y) + k) % N + N) % N;
    g[y][x] = col;
    if (k === 0 && w === 2) g[y][(x + 1) % N] = col === 'md' ? 'lt' : col;   // a lit edge on the thick ones
  }
  save('twig_nest', (x, y) => h2c(C[g[y][x]]));
}
void hex; void mix;
