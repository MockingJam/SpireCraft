// Gas Bomb — Act 2 Underdocks rework (Issue #64)
// STS2 art: volatile compact pod of translucent mauve-lavender gas (matching Living Fog's palette) trailing a lively
// curling smoke wisp upward (`tent_0`), cradling a crackling bright emissive neon-pink energy core and jagged spark
// arcs spinning beneath its belly (`orbit`, emissive).
//
// Scripted animated bones (SpireMobModel.scripted): body, orbit (spins!), tent_0 (sways!).
// Render: translucent, glow: true (`hover = true` in ScriptedDefs).
// Size target: STS2 [136, 146] -> ~0.68 tall x 0.73 long blocks (~12 px tall x 8 px wide).
const { S, pat, all, glow, shine, spots, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// Smooth translucent mauve-lavender gas matching Living Fog
const gasMain = pat(
  jelly(195, '#eadced', '#cab4d2', '#a88eb4', '#866c94'),
  spots('#dfd0e8', { cell: 4, r: 1.4, seed: 5, amount: 0.4 })
);

const gasWisp = pat(
  jelly(150, '#f2e6f6', '#d6c2de', '#b49cc0'),
  shine(0.5, 0.35)
);

// Bright crackling emissive magenta-pink core & volatile lightning arcs
const sparkCore = glow(pat(S('#fff4ff', '#ffacee', '#f06ed8', '#cc42b4'), shine(1.2, 0.3)));
const sparkArc = glow(S('#fff8ff', '#ffc2f4', '#f478de'));

// Clean jagged volatile lightning-bolt spark masks on crossed zero-thickness planes
const arcMaskA = (f, x, y, w, h) => {
  const bolt1 = Math.abs(y - Math.round(x * 0.65)) === 0 && x < w;
  const bolt2 = Math.abs(y - (h - 1 - Math.round(x * 0.5))) === 0 && x > 1;
  return bolt1 || bolt2;
};

const arcMaskB = (f, x, y, w, h) => {
  const bolt1 = Math.abs(y - Math.round((w - 1 - x) * 0.6)) === 0;
  const bolt2 = (y === 1 && (x === 1 || x === 4)) || (y === 2 && (x === 2 || x === 3));
  return bolt1 || bolt2;
};

const bones = [
  // Plump unstable hovering mauve gas pod
  {
    name: 'body',
    pivot: [0, 6.0, 0],
    cubes: [
      B([-3.5, 4.0, -3.5], [7, 5, 7], gasMain),
    ],
  },
  // Swirling upper gas puffs angled organically off-axis
  rotBox('puff_mid', 'body', [1.2, 9.2, 0.8], [5, 4, 5], [16, 26, -14], gasMain),
  rotBox('puff_side', 'body', [-2.2, 7.6, -1.0], [4, 4, 4], [-10, -24, 18], gasWisp),

  // Swaying trailing smoke tail curling upward (`tent_0` animates smoothly in scripted())
  {
    name: 'tent_0',
    parent: 'body',
    pivot: [2.2, 11.2, 1.8],
    rot: [26, 20, -22],
    cubes: [
      B([1.2, 11.2, 0.8], [2, 3, 2], gasWisp),
      B([1.7, 14.2, 1.3], [1, 2, 1], gasWisp),
    ],
  },

  // Crackling spinning emissive pink energy core & jagged spark arcs under the belly (`orbit` spins via yRot!)
  {
    name: 'orbit',
    parent: 'body',
    pivot: [0, 2.8, 0],
    cubes: [
      // Solid bright emissive heart orb
      B([-1.5, 1.8, -1.5], [3, 3, 3], sparkCore),
      // Crossed jagged lightning spark arcs radiating around the core
      B([-3.5, 1.2, 0], [7, 4, 0], sparkArc, { mask: arcMaskA }),
      B([0, 1.2, -3.5], [0, 4, 7], sparkArc, { mask: arcMaskB }),
      // Floating crackling spark motes
      B([-4.2, 3.0, -2.5], [1, 1, 1], sparkCore),
      B([3.2, 2.2, 2.0], [1, 1, 1], sparkCore),
    ],
  },
];

module.exports = { gas_bomb: { render: 'translucent', glow: true, bones } };
