// Bowlbug (Nectar) - round 3 (2026-12-22): shared STS2 body in _bowlbug.js, magenta shell; the load is a wobbly
// blob of orange nectar, darker in its core, filling the bowl and bulging over the rim.
const { S, pat, all, shine, rounded } = require('../kit2');
const { bowlbug } = require('./_bowlbug');
const nectar = pat(S('#f4c460', '#eca640', '#dc8a2c', '#be6e20', '#985418'), shine(0.4, 0.3));
const load = [
  rounded('nectar', 'load', [0, 13.6, 3.6], [13, 10, 12], 1, nectar),
  rounded('nectar_lobe_l', 'load', [-2.6, 18.4, 2.4], [7, 4, 7], 1, nectar),
  rounded('nectar_lobe_r', 'load', [3, 18, 5], [7, 4, 7], 1, nectar),
];
module.exports = { bowlbug_nectar: bowlbug({ shell: ['#d07cc4', '#b45eaa', '#94448e', '#723070', '#521f52'], under: ['#ac5ca2', '#8c4486', '#6c306a', '#4e204e'] }, load) };
