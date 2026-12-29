// Bowlbug (Silk) - rebuilt from the STS2 art, 2026-12-29. The body is in _bowlbug.js. Its own marks:
//   * dusty pink, the head shell round: two smooth bulging lobes, widest above the middle;
//   * a round ball of wound white silk: narrow white bands laid round it on the slant, crossing in an X on the sides, fine pale
//     blue-grey threads between them, a little grey in the shade low at the rear.
const { fade3, dot, cross, norm, scl, add, sub } = require('../sculpt');
const { bowlbug, loft, octa, poly, block, post, tint } = require('./_bowlbug');

const load = (m, z) => {
  const C = [0, 10.5, z], TALL = 1.2, shade = fade3('#a3abb4', { at: p => p[2] - z - p[1], from: -7.5, to: -4.5, amount: 0.3 });
  // threads run along the box they are drawn on: rows() counts its texels
  const rows = (f, along) => p => Math.floor(along ? dot(sub(p, f.o), f.v) / f.h * f.H : dot(sub(p, f.o), f.u) / f.w * f.W);
  let turn = 0;
  const ground = f => { const row = rows(f, turn++ % 3 !== 1); return tint(['#fbfcfd', '#f2f5f8', '#e6ebf0'], { y: [7, 18], grad: 1, start: 0, paint: [p => (((row(p) % 3) + 3) % 3 === 1 ? { color: '#cbd6e2', t: 0.5 } : 0), shade] }); };
  const band = f => { const row = rows(f, true); return tint(['#ffffff', '#fbfcfd', '#f6f8fa'], { y: [7, 18], grad: 1, start: 0, paint: [(p, n) => (dot(n, f.n) < 0.5 ? (n[1] > -0.2 ? { color: '#cfd6de', t: 0.7 } : 0) : row(p) % 3 === 1 ? { color: '#cbd6e2', t: 0.5 } : 0), shade] }); };
  const rings = [[5.45, 8], [5.45, 11.4], [4.95, 13.3], [3.9, 15], [2.4, 16.3], [0.9, 16.9]].map(([r, y]) => octa([0, y, z], r, [1, 0, 0], [0, 0, 1], 12));
  loft(m, 'silk', 'load', rings, ground, { far: 0.27 });
  poly(m, 'silk_top', 'load', rings[5], ground, { inside: C });
  post(m, 'silk_core', 'load', [0, z], 4.6, 8.2, 13.6, tint(['#f4f6f8', '#eceff3'], { y: [7, 18] }));
  // the bands: circles on the ball (a little taller than wide, its middle low: most of it looks up into the light), each a little further out than the one before, so that it lies wholly over it; [axis, distance
  // from the middle]. The first two cross in an X in the middle of both sides
  [[[0.15, 0.97, 0.1], -1.2], [[0.3, 0.2, 0.93], 0.6], [[0.7, 0.7, 0], 0], [[0.62, -0.72, 0.2], 0.5], [[-0.55, 0.45, -0.7], 0.8], [[0, 0.7, 0.7], 0], [[0, 0.7, -0.7], 0]].forEach(([ax, d], q) => {
    const a = norm(ax), u = norm(cross(a, [0.2, 1, 0.1])), v = cross(a, u), rad = 5.55 + q * 0.125, r = Math.sqrt(rad * rad - d * d), n = 16;
    const at = g => add(scl(a, d), add(scl(u, Math.cos(g) * r), scl(v, Math.sin(g) * r))), on = g => add(C, at(g).map((x, j) => (j === 1 ? x * TALL : x))), h = Math.PI / n;
    for (let i = 0; i < n; i++) {
      const g = i * 2 * h, c = on(g), t = sub(on(g + h), on(g - h)), N0 = norm(at(g).map((x, j) => (j === 1 ? x / TALL : x))), along = norm(sub(t, scl(N0, dot(t, N0)))), N = N0, l = Math.hypot(...t) / Math.cos(h);
      if (c[1] < 8.9 || Math.hypot(c[0], c[2] - z) < 0.4) continue;
      block(m, 'band' + q + '_' + i, 'load', c, [along, cross(N, along), N], [-l / 2 - 0.04, -1, -1.34], [l + 0.08, 2, 1.34], band);
    }
  });
};
module.exports = { bowlbug_silk: bowlbug({
  shell: ['#e6bfbb', '#deb5b1', '#cca29f', '#b08a87', '#947370'], low: '#c49c99', bowl: ['#d9b5b2', '#d1aeab', '#c39e9b', '#a68886'], seam: '#6a4a46', rim: '#e0c2bf', gloss: '#e6c4c1',
  outline: [[2.4, 2.8], [4.8, 4.3], [6.4, 7.2], [7.1, 10], [6.7, 12.8], [4.9, 14.5], [2.2, 15.2]], tip: [2.8, 14.8], load }) };
