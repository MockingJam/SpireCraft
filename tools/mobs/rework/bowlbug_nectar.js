// Bowlbug (Nectar) - rebuilt from the STS2 art, 2026-12-29. The body is in _bowlbug.js. Its own marks:
//   * magenta purple, the head shell wavy: the edge swings in and out twice between chin and crown;
//   * a big soft drop of nectar with a scalloped outline of round lobes, the highest in the middle: golden yellow outside, in the
//     middle of every side a round scalloped heart of deep orange, open only to the bowl; pale yellow gleams.
const { mottle3, cross, norm, scl, add } = require('../sculpt');
const { bowlbug, loft, octa, poly, post, block, tint } = require('./_bowlbug');

const LOBE = [[2.75, 8.4, 2.35], [3.1, 11.8, 2.7], [3, 13.9, 2.7], [2.2, 15.5, 2.65], [1, 16.3, 2.6]];   // [radius, height, how far out]
const load = (m, z) => {
  // the heart, seen square on from every side: a round patch with a wavy edge, a paler ring round it, gold margin outside
  const heart = p => {
    const x = Math.abs(p[0]), w = p[2] - z, u = x > Math.abs(w) ? w : p[0], v = p[1] - 11, a = Math.atan2(u, Math.max(v, 0)), r = Math.hypot(u, Math.max(v, 0)), wave = 3 + 0.35 * Math.cos(5 * a);
    return r < wave ? { color: '#dd842a', t: 1 } : r < wave + 0.7 ? { color: '#dc9a32', t: 0.9 } : 0;
  };
  const gold = tint(['#dfa93a', '#dba334', '#d4992e'], { y: [8, 18], grad: 1, start: 0, paint: [mottle3(0.25, 5, 4), heart] });
  // one soft drop: four round shoulders that run straight down into the bowl and into each other, so that nothing on it looks
  // down, and the hump of the crown over them; the outline waves from every side
  const rings = [[5.3, 8], [5.5, 13], [4.5, 15.2], [3.5, 16.3], [2.5, 17.5], [1, 18.1]].map(([r, y]) => octa([0, y, z], r));
  loft(m, 'drop', 'load', rings, gold, { far: 0.2 });
  poly(m, 'drop_top', 'load', rings[5], gold, { inside: [0, 10, z] });
  post(m, 'drop_core', 'load', [0, z], 4.9, 8.2, 13.4, gold); post(m, 'drop_core_up', 'load', [0, z], 3, 13.2, 16, gold);
  for (const x of [-1, 1]) for (const w of [-1, 1]) {
    const lobe = LOBE.map(([r, y, c]) => octa([x * c, y, z + w * c], r)), q = (x < 0 ? 'l' : 'r') + (w < 0 ? 'f' : 'b');
    loft(m, 'lobe_' + q, 'load', lobe, gold, { far: 0.2, only: (i, j) => { const g = (j + 1) * Math.PI / 4; return Math.sin(g) * x - Math.cos(g) * w > -0.1; } });
    poly(m, 'lobe_top_' + q, 'load', lobe[LOBE.length - 1], gold, { inside: [0, 10, z] });
    post(m, 'lobe_core_' + q, 'load', [x * 2.5, z + w * 2.5], 2.5, 8.4, 13.9, gold);
  }
  // gleams: a slanted bar high at the front, a dot beside it, a small one low at the rear
  const GLEAM = tint(['#e4b84c', '#e4b84c']);
  const lay = (name, turn, [r0, y0], [r1, y1], t, x, roll, w, h) => {
    const g = turn * Math.PI / 180, out = [Math.sin(g), 0, -Math.cos(g)], up = norm(add(scl(out, r1 - r0), [0, y1 - y0, 0])), s = norm(cross(up, out)), n = cross(s, up), v = add(scl(up, Math.cos(roll)), scl(s, Math.sin(roll))), r = (r0 + (r1 - r0) * t) * 0.98;
    block(m, name, 'load', add([out[0] * r, y0 + (y1 - y0) * t, z + out[2] * r], add(scl(s, x), scl(n, 0.09))), [cross(v, n), v, n], [-w / 2, -h / 2, -0.6], [w, h, 0.6], GLEAM);
  };
  for (const s of [-1, 1]) {
    lay('gleam_a' + (s + 1), s * 45, [7.03, 11.8], [6.95, 13.9], 0.65, s * -0.2, s * 0.35, 1.33, 2.4);
    lay('gleam_b' + (s + 1), s * 45, [6.95, 13.9], [6.05, 15.5], 0.72, s * 0.55, s * 0.9, 0.8, 1.33);
    lay('gleam_c' + (s + 1), s * 135, [6.55, 9.8], [7.03, 11.8], 0.6, 0, 0, 0.67, 1.6);
  }
};
module.exports = { bowlbug_nectar: bowlbug({
  shell: ['#de62bc', '#d65ab4', '#c84fa6', '#b84a98', '#a24088'], low: '#c066aa', bowl: ['#e688cc', '#e07cc4', '#cc66b0', '#a0508c'], seam: '#5e234b', rim: '#dc92c8', gloss: '#e08aca',
  outline: [[2.4, 2.9], [5.6, 4.4], [6.4, 6.4], [6, 8.4], [6.8, 11], [4.7, 13.2], [2, 15.4]], tip: [2.9, 14.9], load }) };
