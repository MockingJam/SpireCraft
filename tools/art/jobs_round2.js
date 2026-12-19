// Round 2 (2026-12-07): targeted fixes after looking at round 1 (kept: strawberry, mango, pear, polished alloy, orange
// dough, dough lump, hive soil bricks, both brass ages, core crystal block). Inputs are the better of before / round 1.
const T = 'src/main/resources/assets/spirecraft/textures/';
const S = process.env.ART_SCRATCH, R1 = S + '/r1/';
const U = 'D:/MCmodev/SpireCraft/art/refs/user/';
module.exports = [
  { name: 'polished_orange_dough', in: T + 'block/polished_orange_dough.png', block: true,
    ask: 'Keep this design (orange polished panel with a raised rim and a carved cross/star in the middle). Only improve it: make the central motif a clear four-pointed STAR in relief (about 7x7 pixels, light upper-left edges, darker lower-right edges), keep the bevelled rim, remove stray noisy pixels. Same orange palette.' },
  { name: 'cracked_core_crystal_block', in: R1 + 'core_crystal_block.png', block: true,
    ask: 'This is the intact core crystal block. Make the CRACKED version of it: keep every stone and facet where it is, make the colours one step duller and slightly darker, and cut 3 connected 1-pixel dark fracture lines across several stones (zig-zagging a little), plus 2 chipped corners. Do not blur anything.' },
  { name: 'twig_nest', in: T + 'block/twig_nest.png', block: true,
    ask: 'Keep this design (vertical twig grain, opaque). Only add a few more thin light-brown twig lines crossing the vertical ones at slight diagonal angles, so it reads as woven twigs; keep the dark gaps between them; no fine noise, no checkerboard.' },
  { name: 'orichalcum_ore', in: R1 + 'orichalcum_ore.png', block: true,
    ask: 'The metal deposits are now too small to see. Keep the stone, and grow 5-6 of the yellow specks into clear ore deposits, each 3-5 pixels, irregular nugget shapes like vanilla gold ore: a dark olive rim, a muted metallic green body, a bright pale yellow-green highlight pixel on the upper left.' },
  { name: 'junk_block', in: T + 'block/junk_block.png', block: true, refs: [U + '2026-11-25-09-19_3.webp'],
    ask: 'Keep this layout idea but make it less regular and less sparse: the grey ring parts repeat in a grid - vary them (one ring bearing, two hex nuts, bolt heads, short strap pieces of different lengths) and fill more of the dark gaps with small grey parts, each 2-3 pixels, with a lit top-left pixel. Keep the rust-red wire bits. No single-pixel noise.' },
  { name: 'scrap', in: T + 'item/scrap.png', refs: [U + '2026-11-25-09-19_3.webp'],
    ask: 'Keep this design (a ring bearing with a grey part on top and a red wire). Make the silhouette compact and evenly rounded (fill the gaps so it is one heap, nothing sticking out), add a riveted strap and a bolt head overlapping, keep iron greys with a few light highlight pixels.' },
  { name: 'webbed_hive_soil', in: T + 'block/webbed_hive_soil.png', block: true,
    ask: 'Keep the colours. Turn the flat noise into visible caked clumps: 6-8 rounded lumps of 3-4 pixels, each with a lighter top-left pixel and a darker lower-right pixel, separated by irregular darker 1-pixel gaps; a few pale silk threads (1 pixel, light grey-beige) running across the clumps and continuing across the tile borders.' },
];
