// Bowlbug (Egg) - rebuilt from the STS2 art, 2026-12-29. The body is in _bowlbug.js. Its own marks:
//   * lime green, the head shell a petal: two smooth lobes meeting in a point at the top, the tallest of the four;
//   * one smooth teal egg, point up, as wide as the bowl: a lighter shell all round a darker heart, round dark bubbles in it,
//     two pale gleams high at the front, two very dark bubbles low at the rear.
const { fade3, add, scl, cross, norm } = require('../sculpt');
const { bowlbug, loft, octa, poly, block, disc, post, tint } = require('./_bowlbug');

const LINE = [[6, 8.6], [6.15, 11.2], [5.7, 13.9], [4.4, 16], [2.5, 17.5], [1, 18]];
const load = (m, z) => {
  const cz = z + 0.2, heart = p => (p[1] > 11.2 && p[1] < 15.9 ? { color: '#4ca79c', t: 0.95 } : 0);
  const egg = tint(['#60ceb2', '#5ac4aa', '#52b8a0', '#48a894'], { y: [8, 18], grad: 1.2, start: 0.1, paint: [heart, fade3('#308279', { at: p => p[2] - p[1] * 0.3 - cz, from: -3, to: 3, amount: 0.5, where: p => p[1] < 15.9 })] });
  const rings = LINE.map(([r, y]) => octa([0, y, cz], r));
  loft(m, 'egg', 'load', rings, egg);
  poly(m, 'egg_top', 'load', rings[rings.length - 1], egg, { inside: [0, 10, cz] });
  post(m, 'egg_core', 'load', [0, cz], 5.5, 8.2, 13, egg); post(m, 'egg_core_up', 'load', [0, cz], 4, 13, 15.6, egg);
  // round marks lying on one facet: turn = degrees from the front, y, across, radius; dash = a slanted oval of two bars
  let i = 0;
  const on = (turn, y, across) => {
    const j = Math.max(1, LINE.findIndex(q => y <= q[1])), [[r0, y0], [r1, y1]] = [LINE[j - 1], LINE[j]], g = turn * Math.PI / 180, out = [Math.sin(g), 0, -Math.cos(g)];
    const up = norm(add(scl(out, r1 - r0), [0, y1 - y0, 0])), side = norm(cross(up, out)), n = cross(side, up), r = (r0 + (r1 - r0) * (y - y0) / (y1 - y0)) * 0.98;
    return { at: add(add([out[0] * r, y, cz + out[2] * r], scl(side, across)), scl(n, 0.09)), side, up, n };
  };
  const flat = c => tint([c, c]), BUBBLE = flat('#35837a'), DEEP = flat('#20665e'), GLEAM = flat('#74dcc2');
  const spot = (turn, y, across, r, mat) => { const f = on(turn, y, across); if (r > 0.5) disc(m, 'mark_' + i++, 'load', f.at, f.n, r, 0.6, mat); else block(m, 'mark_' + i++, 'load', f.at, [f.side, cross(f.n, f.side), f.n], [-r, -r, -0.6], [2 * r, 2 * r, 0.6], mat); };
  const dash = (turn, y, across, l, w, roll) => { const f = on(turn, y, across), a = roll * Math.PI / 180, v = add(scl(f.up, Math.cos(a)), scl(f.side, Math.sin(a))), u = cross(v, f.n); block(m, 'mark_' + i++, 'load', f.at, [u, v, f.n], [-w / 2, -l / 2 + 0.35, -0.6], [w, l - 0.7, 0.6], GLEAM); block(m, 'mark_' + i++, 'load', f.at, [u, v, f.n], [-w / 2 + 0.35, -l / 2, -0.62], [w - 0.7, l, 0.6], GLEAM); };
  for (const s of [-1, 1]) {
    spot(s * 90, 12.4, s * -1.2, 0.95, BUBBLE); spot(s * 90, 14.9, s * 0.5, 0.9, BUBBLE); spot(s * 90, 12.6, s * 1.3, 0.45, BUBBLE);
    spot(s * 135, 10.4, s * -0.3, 0.85, DEEP); spot(s * 135, 12.6, s * -0.7, 0.75, DEEP); spot(s * 135, 12.4, s * 1.1, 0.33, DEEP);
    dash(s * 45, 15.05, s * 0.5, 1.75, 1.35, s * 14); spot(s * 45, 12.3, s * 0.9, 0.8, GLEAM);
  }
  spot(180, 13, 0.6, 0.95, BUBBLE); spot(180, 12.2, -1.5, 0.45, BUBBLE);
};
module.exports = { bowlbug_egg: bowlbug({
  shell: ['#bcd462', '#b0cc50', '#a0bc42', '#86a234', '#6c8226'], low: '#b2c860', bowl: ['#c6dc7c', '#bed66c', '#aeca5c', '#8ea64a'], seam: '#566420', rim: '#c8d98a', gloss: '#c2d874', gold: ['#e09c2a', '#dc9428', '#d68a26', '#ca7e24'],
  outline: [[2.6, 3.2], [5.6, 5.2], [6.9, 9.6], [5.9, 13.8], [2.6, 16.5]], tip: [3.1, 16.9], rise: 0.8, long: 1, load }) };
