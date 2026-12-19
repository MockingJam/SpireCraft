// Texture round 3 (2026-12-07): the user's notes on round 2, as Codex jobs (tools/art/codex_texture.js).
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const T = p => path.join(ROOT, 'src/main/resources/assets/spirecraft/textures', p + '.png');
const V = p => path.join(process.env.SPIRE_VANILLA || '', p + '.png');   // extracted vanilla textures/minecraft/textures
const OLD = p => path.join(process.env.SPIRE_OLD || '', p + '.png');      // the committed (pre-round) versions
const U = f => 'D:/MCmodev/SpireCraft/art/refs/user/' + f;
const ref = (f, what) => ({ f, what });

module.exports = [
  {
    name: 'webbed_hive_soil', target: 'block/webbed_hive_soil', block: true,
    complaint: 'Only two silk threads; the web should cover the block more evenly.',
    direction: `Hive soil (keep the base soil of the current texture / hive_soil) laced with silk. Lay 5-7 thin (1 px) pale
silk strands in varied directions - mostly diagonal, some crossing to make small knots where 2-3 strands meet - spread
evenly over the whole tile. Strands must run on across the tile edges (wrap around) so the 3x3 tiling shows one
continuous net with no strand stopping dead at an edge. Silk: pale grey-cream, a brighter pixel at knots, an
occasional darker pixel below a strand as its shadow on the soil.`,
    refs: [ref(T('block/hive_soil'), 'hive_soil, the base soil'), ref(V('block/cobweb'), 'vanilla cobweb (how vanilla draws silk)')],
  },
  {
    name: 'polished_orange_dough', target: 'block/polished_orange_dough', block: true,
    complaint: 'Not attractive, and the gem in the middle does not look like a gem.',
    direction: `A polished, chiselled block of hardened orange dough, in the manner of vanilla chiseled tuff / chiseled red
sandstone: a raised bevelled border (lit top-left, shaded bottom-right) that joins cleanly with the neighbouring blocks,
a smooth recessed field, and in the centre a carved setting holding a CUT GEM. The gem must read as a faceted jewel: a
bright flat table facet, lighter facets top-left, darker facets bottom-right, one white sparkle pixel, inside a darker
rim/setting. Gem colour: warm amber-gold glass, clearly different from the dough. Dough: the orange of orange_dough.`,
    refs: [ref(V('block/chiseled_tuff'), 'vanilla chiseled tuff'), ref(V('block/chiseled_red_sandstone'), 'vanilla chiseled red sandstone'),
      ref(V('item/diamond'), 'vanilla diamond (gem facets)'), ref(V('item/emerald'), 'vanilla emerald (gem facets)'), ref(T('block/orange_dough'), 'orange_dough (the material)')],
  },
  {
    name: 'orange_dough', target: 'block/orange_dough', block: true,
    complaint: 'No light and shadow, too flat - it does not show a bumpy, uneven surface.',
    direction: `A mass of soft orange dough: the surface is made of overlapping rounded lumps and bulges of different sizes
(like vanilla packed mud / clay, but blobby). Each lump has a lit top-left rim and a shadowed bottom-right crease where
it meets the next one; creases a darker red-brown orange; a few tiny air holes. Keep the orange hue family of the
current texture. Seamless, lumps spread evenly, no stripes or swirl pattern.`,
    refs: [ref(V('block/packed_mud'), 'vanilla packed mud'), ref(V('block/mud'), 'vanilla mud'), ref(V('block/honeycomb_block'), 'vanilla honeycomb block (blob shading)'),
      ref(U('2026-11-25-09-19_0.webp'), "the user's concept sketch of the orange dough and crystal")],
  },
  {
    name: 'orichalcum_ore', target: 'block/orichalcum_ore', block: true,
    complaint: 'Too much noise in the mineral.',
    direction: `Exactly like a vanilla ore: the vanilla stone texture unchanged as the host rock, plus 4-5 clean mineral
deposits in the manner of vanilla gold ore - each a compact cluster of 3-7 pixels with a light highlight pixel, mid
tones and a dark rim pixel on its lower-right side. No scattered single pixels, no speckle. Deposits spread evenly
and kept off the tile edges. Orichalcum colour: green-gold metal (pale yellow-green highlight, olive-gold mid, dark
bronze-green shadow), clearly separate from the grey stone.`,
    refs: [ref(V('block/stone'), 'vanilla stone (host rock, use as is)'), ref(V('block/gold_ore'), 'vanilla gold ore (deposit style)'),
      ref(V('block/copper_ore'), 'vanilla copper ore'), ref(T('block/orichalcum_block'), 'orichalcum block (the metal colour)')],
  },
  {
    name: 'deep_hive_rock_orichalcum_ore', target: 'block/deep_hive_rock_orichalcum_ore', block: true,
    complaint: 'Too much noise in the mineral.',
    direction: `The same orichalcum deposits as orichalcum_ore (vanilla gold-ore style, 4-5 compact clusters with highlight,
mid and dark rim, green-gold metal, no speckle), on the deep hive rock texture as the host rock (use it unchanged).`,
    refs: [ref(T('block/deep_hive_rock'), 'deep hive rock (host rock, use as is)'), ref(V('block/deepslate_gold_ore'), 'vanilla deepslate gold ore (deposit style)'),
      ref(T('block/orichalcum_block'), 'orichalcum block (the metal colour)')],
  },
  {
    name: 'junk_block', target: 'block/junk_block', block: true,
    complaint: 'The top and the bottom each have one gap line running across the whole tile - not even.',
    direction: `A block compacted from mechanical scrap: gears, bolts, nuts, bent plates, pipe ends and rusty bits jammed
together at random, of varied sizes, interlocking. Dark gaps only short and between pieces - NO straight gap running
across the whole width or height, and none on the tile edges (check the 3x3 tiling). Steel greys with rusty
red-brown pieces; light top-left on every piece.`,
    refs: [ref(U('2026-11-25-09-19_3.webp'), "the user's reference for the scrap block and item"), ref(T('item/scrap'), 'the scrap item texture'),
      ref(V('block/ancient_debris_side'), 'vanilla ancient debris'), ref(V('block/chiseled_copper'), 'vanilla chiseled copper')],
  },
  {
    name: 'orange_dough_lump', target: 'item/orange_dough_lump', block: false,
    complaint: 'Too round.',
    direction: `An irregular lump of orange dough: blobby and asymmetric, a pinched / pulled-up top, a flattened bottom
where it sits, a fold or dent in one side - not a circle. Soft volume shading (light top-left), outline in a dark
orange-brown, a couple of small highlights.`,
    refs: [ref(V('item/clay_ball'), 'vanilla clay ball'), ref(V('item/slime_ball'), 'vanilla slime ball'), ref(T('block/orange_dough'), 'orange_dough block (the material)')],
  },
  {
    name: 'strawberry', target: 'item/strawberry', block: false,
    complaint: 'The shape is odd, and the seeds join up into one blob.',
    direction: `A classic strawberry: a heart / cone shape with wide rounded shoulders at the top, tapering to a rounded
point at the bottom, full and symmetric. A green leafy calyx on top (3-5 small pointed leaves) with a short stem. Seeds:
single 1 px pale-yellow dots, each separated from the others by red pixels, in a staggered pattern (never touching,
never in straight rows). Red with a soft highlight top-left. About 10 x 12 pixels incl. leaves (smaller than the apple).`,
    refs: [ref(V('item/sweet_berries'), 'vanilla sweet berries'), ref(V('item/apple'), 'vanilla apple (size and shading)'), ref(V('item/glow_berries'), 'vanilla glow berries')],
  },
  {
    name: 'pear', target: 'item/pear', block: false,
    complaint: 'The shape has a dent - it looks caved in.',
    direction: `A full pear: a smaller round top and a wide round bottom joined by smooth convex sides; the neck narrows
only gently - no dent anywhere in the outline. Brown stem and one green leaf at the top right. Yellow-green with a soft
warm blush, volume shading light top-left. Size about like the vanilla apple.`,
    refs: [ref(V('item/apple'), 'vanilla apple'), ref(V('item/golden_apple'), 'vanilla golden apple')],
  },
];
