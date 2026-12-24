// Bowlbug (Rock) - round 3 (2026-12-22): shared STS2 body in _bowlbug.js; the load is a moss-flecked boulder.
const { S, pat, all, spots, shine, rotBox, rounded } = require('../kit2');
const { bowlbug } = require('./_bowlbug');
const rock = pat(S('#a8a488', '#8e8a70', '#76725c', '#5e5b4a', '#46443a'), all(spots('#6e7a4a', { cell: 6, r: 2, seed: 7, amount: 0.45 }), shine(0.3, 0.3)));
const rockDark = S('#827e66', '#6a6754', '#545142', '#3e3c32');
const load = [
  rounded('boulder', 'load', [0, 14.2, 3.6], [12, 10, 11], 1, rock, [4, 12, -4]),
  rotBox('boulder_face', 'load', [3.8, 12.5, 5.5], [5, 6, 5], [10, -18, 12], rockDark),
  rotBox('boulder_top', 'load', [-1.5, 17.6, 2.5], [6, 3, 6], [-8, 28, 6], rock),
];
module.exports = { bowlbug_rock: bowlbug({ shell: ['#e48c7c', '#cc6c60', '#ac5048', '#883a36', '#622828'], under: ['#c47468', '#a2574e', '#7e3e3a', '#5a2a28'] }, load) };
