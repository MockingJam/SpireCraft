// Bowlbug (Silk) - round 3 (2026-12-22): shared STS2 body in _bowlbug.js, dusty-pink shell; the load is a big white
// ball of wound silk (crossing strands).
const { S, pat, all, shine, rotBox, rounded } = require('../kit2');
const { bowlbug } = require('./_bowlbug');
const strands = (f, x, y) => ((x + y) % 4 === 0 || (x - y + 40) % 5 === 0 ? 0.9 : 0);
const silk = pat(S('#f4f2ee', '#e4e2de', '#cecccA', '#b4b2b0', '#969494'), all(strands, shine(0.25, 0.3)));
const wrap = S('#eeece8', '#d6d4d0', '#bcbab6');
const load = [
  rounded('silk_ball', 'load', [0, 14.8, 3.6], [12, 12, 12], 1, silk),
  rotBox('silk_wrap_a', 'load', [0, 15, 3.6], [13, 2, 12], [0, 0, 28], wrap, { inflate: 0.1 }),
  rotBox('silk_wrap_b', 'load', [0, 15, 3.6], [12, 2, 13], [24, 0, -22], wrap, { inflate: 0.15 }),
];
module.exports = { bowlbug_silk: bowlbug({ shell: ['#d8b4ae', '#c09894', '#a47c7a', '#86605f', '#664646'], under: ['#b49290', '#987674', '#7a5c5c', '#5c4444'] }, load) };
