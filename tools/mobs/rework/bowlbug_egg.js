// Bowlbug (Egg) - round 3 (2026-12-22): shared STS2 body in _bowlbug.js, lime-green shell; the load is a big
// translucent teal egg with darker blotches, sitting in the bowl.
const { S, pat, all, spots, shine, rounded } = require('../kit2');
const { bowlbug } = require('./_bowlbug');
const egg = { ...pat(S('#b4e4de', '#96d0cc', '#78b8b6', '#5a9a9a', '#427c7e'), all(spots('#3e7e80', { cell: 5, r: 1.6, seed: 4, amount: 0.5 }), shine(0.35, 0.3))) };
const load = [
  rounded('egg', 'load', [0, 14.6, 3.6], [12, 12, 12], 1, egg),
  rounded('egg_top', 'load', [0, 20.8, 3.6], [8, 2, 8], 0.5, egg),
];
module.exports = { bowlbug_egg: bowlbug({ shell: ['#c8d880', '#aec064', '#90a44c', '#728638', '#566828'], under: ['#a0b05a', '#829444', '#667832', '#4c5a24'] }, load) };
