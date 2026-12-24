// Neow, Mother of Resurrection (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a colossal pale-blue rounded head like a whale's, filling the cave - smooth domed top with a few small
// dark pits, one long jagged dark-red mouth seam sewn shut with pale stitches across the lower face, three small
// glowing yellow eyes clustered on her right above the mouth, a thin scratch scar on her left cheek; below her the
// glowing cyan water. User: she lives in the ocean as a great whale, so the head sits on a whale's body and tail.
//
// Bones: body (root, the head), tail, tail_1 (sway in SpireMobModel.scripted), fin_l / fin_r.
const { S, pat, glow, all, spots, shine, B, rotBox } = require('../kit2');

const skin = pat(S('#e2f8fc', '#c4eef8', '#a4e0f2', '#84cce6', '#66b2d2', '#4c94b6'), all(
  spots('#8cc4d8', { cell: 9, r: 2.6, seed: 4, amount: 0.25 }), shine(0.5, 0.3)));
const skinDark = pat(S('#a8e0f0', '#88cce4', '#6cb4d2', '#5298ba', '#3e7ea0'), shine(0.4, 0.3));
const belly = pat(S('#e6f8fc', '#c8eaf4', '#a8d8e8', '#88c2d6'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 0 ? 0.35 : 0));
const eyeGlow = glow(S('#fffbd0', '#fff07a', '#f0d040', '#c8a020'));

// the face: the sewn mouth and the scar (eyes are glowing cubes on top of it)
const MOUTH = [13, 13, 14, 13, 12, 12, 13, 14, 14, 13, 13, 12, 12, 13, 13, 14, 13, 12, 12, 13, 14, 14, 13, 12, 12, 13, 13, 12, 13, 14];
const neowFace = (x, y, w) => {
  const mx = x - 3;
  if (mx >= 0 && mx < MOUTH.length) {
    const my = MOUTH[mx];
    if (y === my) return '#6a141c';
    if (y === my + 1) return '#8a2a2e';
    if (mx % 3 === 1 && (y === my - 1 || y === my + 2)) return '#ead8c4';   // stitches across the seam
  }
  if (x >= 3 && x <= 6 && y === 8 + (x - 3) % 2) return '#5a9ab6';           // the scratch on her right cheek (viewer's left)
  if ((x === 4 && y === 7) || (x === 6 && y === 10)) return '#5a9ab6';
  return null;
};
const pits = (x, y) => {
  for (const [px, py, r] of [[9, 12, 2], [14, 7, 1.5], [24, 10, 1.2], [19, 22, 1.5]]) if ((x - px) ** 2 + (y - py) ** 2 <= r * r) return '#5a92ac';
  return null;
};

const bones = [
  { name: 'body', pivot: [0, 14, 0], cubes: [
    B([-20, 4, -20], [40, 22, 40], skin, { detail: { up: pits } }),
    B([-18, 0, -20], [36, 30, 40], skin, { detail: { up: pits } }),
    B([-18, 4, -22], [36, 22, 44], skin, { detail: { north: neowFace } }),
    B([-16, 30, -17], [32, 3, 34], skin, { detail: { up: pits } }),           // the dome, in steps
    B([-12, 33, -13], [24, 3, 26], skin, { detail: { up: pits } }),
    B([-7, 36, -8], [14, 1, 16], skin),
    B([-15, -1, -17], [30, 2, 34], belly),                                    // pale underside
  ] },
  // three glowing eyes, clustered on her right (viewer's left is her right: -X) above the mouth
  rotBox('eye_a', 'body', [5, 18.5, -22.2], [3, 2, 1], [0, 0, 8], eyeGlow),
  rotBox('eye_b', 'body', [9.5, 17.5, -22.2], [3, 2, 1], [0, 0, 4], eyeGlow),
  rotBox('eye_c', 'body', [13.5, 16, -22.2], [2, 2, 1], [0, 0, 0], eyeGlow),
  // whale body behind the head, tapering into the flukes
  { name: 'tail', parent: 'body', pivot: [0, 14, 20], cubes: [
    B([-15, 3, 20], [30, 22, 18], skin),
    B([-14, 2, 21], [28, 2, 16], belly),
  ] },
  { name: 'tail_1', parent: 'tail', pivot: [0, 14, 38], cubes: [
    B([-10, 6, 38], [20, 15, 14], skinDark),
    B([-6, 9, 52], [12, 9, 10], skinDark),
  ] },
  rotBox('fluke_l', 'tail_1', [-9, 13, 66], [16, 2, 9], [0, 20, -6], skinDark),
  rotBox('fluke_r', 'tail_1', [9, 13, 66], [16, 2, 9], [0, -20, 6], skinDark),
  rotBox('fin_l', 'body', [-22, 6, 6], [12, 2, 8], [0, 15, -25], skinDark),
  rotBox('fin_r', 'body', [22, 6, 6], [12, 2, 8], [0, -15, 25], skinDark),
];

module.exports = { neow: { render: 'cutout', tone: { sat: 0.92, knee: 0.82, keep: 0.6 }, bones } };   // keep her pale glowing blue
