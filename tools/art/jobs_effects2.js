// Status-effect icons, round 2 (2026-12-07): the four that round 1 made worse or left unreadable.
const T = 'src/main/resources/assets/spirecraft/textures/mob_effect/';
const S = process.env.ART_SCRATCH;
const common = ' Vanilla Minecraft effect-icon polish (second image): clean 1-pixel outline in a dark tone of the icon\'s own hue, 3-5 tones per colour, light from the top-left, no noise, centred.';
const j = (name, src, ask) => ({ name, in: src, refs: [S + '/effects_vanilla.png'], ask: ask + common });
module.exports = [
  j('artifact', T + 'artifact.png', 'Keep this golden cog medallion with the square gem in the middle (do not remove the gem). Only make the teeth more even (8 teeth, symmetric) and add a metal sheen: brighter upper-left teeth, darker lower-right.'),
  j('blood_heal', T + 'blood_heal.png', 'Keep this drop shape. Remove the odd pale white in the middle; colour it a rich blood red (light red upper-left to dark red lower-right) with ONE short curved pale highlight streak on the upper left, like a liquid reflection.'),
  j('stolen_speed', T + 'stolen_speed.png', 'Redraw this icon so it reads clearly: a pale grey winged boot (a boot with a small white wing on its heel), seen from the side, with a small dark iron hook snagging its toe from the right.'),
  j('stolen_strength', T + 'stolen_strength.png', 'Redraw this icon so it reads clearly: a red flexed arm (a bicep curl, fist up) seen from the side, with a small dark iron hook snagging the forearm from the right.'),
];
