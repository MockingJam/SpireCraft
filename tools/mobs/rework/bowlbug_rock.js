// Bowlbug (Rock) - rebuilt from the STS2 art, 2026-12-29. The body is in _bowlbug.js. Its own marks:
//   * coral red, the head shell angular: a broad shield with straight edges, widest a third of the way up;
//   * ONE boulder as wide as the bowl, cut in big flat facets, each in one tone: a crown over the
//     front half, pale khaki on top, that slopes down to a lower shoulder at the back; olive sides, dark next to the head and low behind.
const { bowlbug, cut, tint } = require('./_bowlbug');

// one flat tone per facet
const stone = c => tint([c, c]);
const TOP = stone('#a29873'), SLOPE = stone('#aea47e'), SIDE = stone('#a29974'), REAR = stone('#918864'), LOW = stone('#988f6a'), HEAD = stone('#8b815b');
const load = (m, z) => {
  const at = (n, p, t) => [n, [p[0], p[1], p[2] + z], t];
  // one convex stone
  cut(m, 'boulder', 'load', [
    at([0.04, 1, -0.05], [0, 18.1, -1.6], TOP), at([0.6, 0.8, 0.06], [2.8, 17.8, -1.2], TOP), at([-0.58, 0.81, 0.03], [-2.7, 17.9, -1.2], TOP),
    at([0.04, 0.85, 0.53], [0, 18.2, 0.5], SLOPE), at([0.62, 0.68, 0.42], [4.5, 15.2, 2.8], SLOPE), at([-0.6, 0.68, 0.46], [-4.5, 15.2, 2.8], SLOPE),
    at([1, 0.07, -0.1], [6.1, 11.6, -0.4], SIDE), at([-1, 0.08, 0.06], [-6.1, 11.6, -0.4], SIDE),
    at([0.74, 0.1, 0.66], [4.55, 11.6, 4.2], REAR), at([-0.7, 0.12, 0.7], [-4.5, 11.6, 4.3], REAR), at([0.06, 0.1, 1], [0, 11.6, 6.2], REAR),
    at([0.86, -0.5, 0], [6, 10.2, 0], LOW), at([-0.86, -0.5, 0], [-6, 10.2, 0], LOW), at([0.6, -0.52, 0.6], [4.4, 10.3, 4.1], LOW), at([-0.6, -0.52, 0.6], [-4.4, 10.3, 4.2], LOW), at([0, -0.52, 0.86], [0, 10.4, 6.2], LOW),
    at([0.68, 0.3, -0.68], [4.6, 13.4, -4.2], HEAD), at([-0.7, 0.32, -0.66], [-4.6, 13.4, -4.2], HEAD), at([0, 0.28, -0.96], [0, 14, -5.6], HEAD), at([0, -1, 0], [0, 7.6, 0]),
  ]);
};
module.exports = { bowlbug_rock: bowlbug({
  shell: ['#f06052', '#e85346', '#da4236', '#ba342a', '#9c2a22'], low: '#e0665c', bowl: ['#f2766c', '#ec6a60', '#da584e', '#b04840'], seam: '#7e1c17', rim: '#f2a097', gloss: '#f07468',
  outline: [[2.4, 2.9], [5.3, 4.4], [7.1, 8.2], [6.6, 12.6], [2.4, 15.3]], tip: [2.9, 14.8], load }) };
