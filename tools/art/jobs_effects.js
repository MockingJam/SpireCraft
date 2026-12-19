// Status-effect icons (2026-12-07, REWORK I2): each edited from its current 18x18 version on the grid, with the user's
// earlier notes (2026-11-13): vanilla effect-icon polish, keep each icon's idea; flat clean symbols where a symbol is
// wanted, gloss only where the material has it; symmetric where symmetric; outlines not too heavy.
const T = 'src/main/resources/assets/spirecraft/textures/mob_effect/';
const S = process.env.ART_SCRATCH;
const common = ' Make it as polished as the vanilla Minecraft effect icons (second image): clean 1-pixel outline in a dark tone of the icon\'s own hue (not too heavy, not pure black), 3-5 tones per colour, light from the top-left, no noise, no stray pixels, centred.';
const j = (name, ask) => ({ name, in: T + name + '.png', refs: [S + '/effects_vanilla.png'], ask: ask + common });
module.exports = [
  j('artifact', 'Artifact: a golden cog medallion with a square gem in the middle. Give the cog more, evenly spaced teeth (8), make it perfectly symmetric, and give it a metal sheen (bright upper-left teeth, darker lower-right).'),
  j('blood_heal', 'Blood heal: a red blood drop. Remove the odd white in the middle; give it a liquid reflection (a short curved pale-red highlight on the upper left), not a gem shine; round bottom, soft point.'),
  j('bound', 'Bound (chains of binding): green chain links. Make the links clearly read as two or three interlocked oval chain links, metal sheen.'),
  j('buffer', 'Buffer: three stacked square layers (green front, yellow middle, orange back). Keep it flat and simple, crisp edges, even offsets.'),
  j('capacity', 'Capacity: a brass bar with three orb slots, the left one holding a yellow orb, two empty dark slots. Cleaner bevel on the bar, rounder orb.'),
  j('dampen', 'Dampen: a small dagger pointing down into a brown splash. Make the dagger and the splash clearer and symmetric.'),
  j('dexterity', 'Dexterity: a green kite shield with a lighter arrow chevron, shaped like the vanilla shield icon silhouette.'),
  j('doom', 'Doom: a grey tombstone with a dark skull carved on it. Rounder top, cleaner skull (two eye holes, teeth line).'),
  j('frail', 'Frail: a blue kite shield with a dark crack down it, shaped like the vanilla shield icon silhouette.'),
  j('galvanic', 'Galvanic: a pale-blue lightning bolt with a white core; cleaner zig-zag.'),
  j('hex', 'Hex: a teal evil eye with a glowing yellow-green pupil; symmetric almond shape.'),
  j('intangible', 'Intangible: a ghostly pale grey shield with a few sparkle pixels around it; lighter, see-through feel.'),
  j('paper_cuts', 'Paper cuts: a lilac paper sheet with faint text lines, slashed diagonally by a red cut.'),
  j('poison', 'Poison: a sickly yellow-green skull; symmetric, two clear eye holes, small nose, teeth.'),
  j('prosperity', 'Prosperity: two golden coin sacks or a small pile of gold coins with a metal sheen.'),
  j('stolen_speed', 'Stolen speed: a grey winged boot caught by a dark hook; make the boot and the wing clear.'),
  j('stolen_strength', 'Stolen strength: a red clenched fist caught by a dark hook; make the fist clear.'),
  j('strength', 'Strength: a red sword pointing up-right like the vanilla strength icon sword shape, a bright blade edge and a darker red hilt.'),
  j('thorns', 'Thorns: a tan-brown spiky burr ball with evenly spaced sharp spikes, symmetric.'),
  j('vulnerable', 'Vulnerable: a red heart with a crack down the middle; the heart must be ROUNDED (soft round lobes, not a sharp diamond point).'),
  j('weak', 'Weak: a pale green sword broken in two, the tip drifting away.'),
  j('wound', 'Wound: a deep red diagonal gash with darker edges and a lighter wet centre line.'),
];
