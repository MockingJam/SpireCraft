// Effect icons for the monster debuffs that had none (issue #22, 2026-12-13): Shrink (Shrinker Beetle), Ringing
// (Ceremonial Beast, Chomper) and Disintegration (Knowledge Demon). 18x18, the vanilla effect icon style the other
// icons use: the STS2 Icon_* glyph (four arrows pointing in at a dot; a bell between two sound arcs; a green mound
// dissolving into bubbles), a dark same-hue outline, lit from the top left.
// Usage: node tools/monster_effect_icons.js
const path = require('path');
const { writePng } = require('./png');
const OUT = path.resolve(__dirname, '../src/main/resources/assets/spirecraft/textures/mob_effect/');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const W = 18;

/**
 * rows: 18 strings, one char per pixel ('.' = empty). regions: char -> ramp [dark, mid, light, highlight].
 * Every pixel is shaded by its open sides: open top/left = lit, open bottom/right = shaded (top-left light), unless
 * shade(x, y, ch, k) returns another ramp index. The outline is drawn on every empty pixel next to a filled one.
 */
function icon(name, rows, regions, outline, shade) {
  if (rows.length !== W || rows.some(r => r.length !== W)) throw new Error(name + ': rows must be 18x18');
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= W) ? '.' : rows[y][x];
  const img = { w: W, h: W, d: new Uint8Array(W * W * 4) };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const ch = at(x, y);
    let colour = null;
    if (ch !== '.') {
      const open = (dx, dy) => at(x + dx, y + dy) === '.' ? 1 : 0;
      const score = open(0, -1) + open(-1, 0) - open(0, 1) - open(1, 0);
      let k = score >= 2 ? 3 : score === 1 ? 2 : score === 0 ? 1 : 0;
      if (shade) k = shade(x, y, ch, k);
      colour = regions[ch][Math.max(0, Math.min(3, k))];
    } else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== '.')) {
      colour = outline;
    }
    if (colour) img.d.set([...hex(colour), 255], (y * W + x) * 4);
  }
  writePng(path.join(OUT, name + '.png'), img);
}

// Shrink: four pale-blue arrows close in on a white dot (STS2 Icon_Shrink).
{
  const q = ['##....', '###...', '.###.#', '..####', '...###', '..####'];   // top-left arrow, pointing at the centre
  const g = Array.from({ length: W }, () => Array(W).fill('.'));
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if (q[y][x] === '#') {
    for (const [mx, my] of [[x + 1, y + 1], [16 - x, y + 1], [x + 1, 16 - y], [16 - x, 16 - y]]) g[my][mx] = 'A';
  }
  for (const [x, y] of [[8, 8], [9, 8], [8, 9], [9, 9]]) g[y][x] = 'D';
  icon('shrink', g.map(r => r.join('')), {
    A: ['#3f8ccb', '#6cb8ec', '#a6dcfb', '#dff4ff'],
    D: ['#c2ced9', '#f2f6fa', '#ffffff', '#ffffff'],
  }, '#13283f');
}

// Ringing: a silver bell between two sound arcs (STS2 Icon_Ringing).
icon('ringing', [
  '..................',
  '..................',
  '..W.....BB.....W..',
  '.W.....BBBB.....W.',
  '.W....BBBBBB....W.',
  '.W....BBBBBB....W.',
  '.W....BBBBBB....W.',
  '..W...BBBBBB...W..',
  '.....BBBBBBBB.....',
  '.....BBBBBBBB.....',
  '....BBBBBBBBBB....',
  '...BBBBBBBBBBBB...',
  '...BBBBBBBBBBBB...',
  '........CC........',
  '........CC........',
  '..................',
  '..................',
  '..................',
], {
  B: ['#5e6774', '#8f9aa7', '#bcc5cf', '#eaeff3'],
  C: ['#383f4a', '#4f5865', '#6b7583', '#8b95a2'],
  W: ['#8f9aa7', '#bcc5cf', '#dfe6ec', '#f3f6f8'],
}, '#1b2028', (x, y, ch, k) => {
  if (ch !== 'B') return k;
  // metal: lit left edge, a bright sheen stripe left of centre, darker right third; the lip a shade darker
  const row = [...Array(W).keys()].filter(i => ['B'].includes(
    ['..W.....BB.....W..', '.W.....BBBB.....W.', '.W....BBBBBB....W.', '.W....BBBBBB....W.', '.W....BBBBBB....W.', '.W....BBBBBB....W.',
      '..W...BBBBBB...W..', '.....BBBBBBBB.....', '.....BBBBBBBB.....', '....BBBBBBBBBB....', '...BBBBBBBBBBBB...', '...BBBBBBBBBBBB...'][y - 2][i]));
  const u = (x - row[0]) / Math.max(1, row[row.length - 1] - row[0]);
  let t = u < 0.12 ? 2 : u < 0.4 ? 3 : u < 0.68 ? 2 : u < 0.85 ? 1 : 0;
  if (y <= 3) t = Math.max(t, 2);
  if (y >= 11) t = Math.max(0, t - 1);
  if (y === 12) t = Math.max(0, t - 1);
  return t;
});

// Disintegration: a green mound whose top breaks up into rising bubbles (STS2 Icon_Disintegration).
icon('disintegration', [
  '..................',
  '....GG..........G.',
  '....GG............',
  '............GG....',
  '............GG....',
  '..G...GGG.........',
  '......GGG.......G.',
  '......GGG.........',
  '..................',
  '...G........GG....',
  '..................',
  '...GGG...GGGGG....',
  '..GGGGGGGGGGGGGG..',
  '..GGGGGGGGGGGGGG..',
  '..GGGGGGGGGGGGGG..',
  '...GGGGGGGGGGGG...',
  '.....GGGGGGGG.....',
  '..................',
], {
  G: ['#3a7826', '#5ca63a', '#8bd259', '#c3ee8b'],
}, '#15300c', (x, y, ch, k) => {
  // the mound darkens towards its base, with a few darker rot spots
  if ([[5, 13], [11, 14], [8, 15]].some(([sx, sy]) => sx === x && sy === y)) return 0;
  if (y >= 15) return Math.min(k, 1);
  return k;
});

console.log('wrote shrink, ringing, disintegration');
