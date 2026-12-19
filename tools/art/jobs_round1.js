// Round 1 of the grid edits (2026-12-07): every texture in docs/REWORK.md's current scope, edited from its CURRENT
// version (user: the previous versions are better than downscaled AI art), with the user's earlier complaints as the
// edit list. Reference images: the user's own concept art (2026-11-25) and vanilla textures.
const T = 'src/main/resources/assets/spirecraft/textures/';
const U = 'D:/MCmodev/SpireCraft/art/refs/user/';
const S = process.env.ART_SCRATCH;   // scratch dir with vanilla_ref_blocks.png / vanilla_ref_items.png
const VB = S + '/vanilla_ref_blocks.png', VI = S + '/vanilla_ref_items.png';
module.exports = [
  // ---- blocks
  { name: 'orange_dough', in: T + 'block/orange_dough.png', block: true, refs: [U + '2026-11-25-09-19_0.webp'],
    ask: 'Orange dough block (the second image is the art direction: the orange block on the lower left). Problems to fix: the grain bands are crowded on the left and sparse on the right - spread the bands evenly over the whole tile; remove isolated noisy pixels; keep one or two small clear spiral knots; keep the warm orange palette and soft shading.' },
  { name: 'polished_orange_dough', in: T + 'block/polished_orange_dough.png', block: true,
    ask: 'Polished orange dough block. Make it a polished panel of its OWN orange material (not stone): a bevelled raised rim (light top/left edges, darker bottom/right edges) and a small four-pointed star carved in relief in the centre. Smooth, little noise.' },
  { name: 'core_crystal_block', in: T + 'block/core_crystal_block.png', block: true, refs: [U + '2026-11-25-09-19_0.webp'],
    ask: 'Core crystal block (the second image is the art direction: the cyan crystal block on the upper left). Problems: too many dark areas; it reads as crystal fragments, not crystal - make 5-7 bigger angular crystal stones with clear facets (a light top-left facet, a mid face, a darker lower-right facet) and a 1-pixel bright glint on some of them, separated by thin 1-pixel dark teal seams; the stones fill the whole block; not all facing the same way.' },
  { name: 'cracked_core_crystal_block', in: T + 'block/cracked_core_crystal_block.png', block: true, refs: [U + '2026-11-25-09-19_0.webp'],
    ask: 'Cracked core crystal block: the same as an intact crystal block of bigger faceted cyan stones (see art direction, upper left), a little duller, with 2-3 connected 1-pixel dark fracture lines running across the faces. Fewer dark areas than now.' },
  { name: 'junk_block', in: T + 'block/junk_block.png', block: true, refs: [U + '2026-11-25-09-19_3.webp'],
    ask: 'Machine scrap block (the second image is the art direction: the scrap block on the left). Problems: not jumbled enough and the single parts are too big. Make it a dense compacted mass of SMALL iron-grey parts (a ring bearing, hex nuts, bolt heads, short riveted strap pieces, a bit of rust-red wire, a grey cable) with dark gaps, each part 2-4 pixels, iron greys dominate, no big rectangles.' },
  { name: 'twig_nest', in: T + 'block/twig_nest.png', block: true,
    ask: 'Twig nest block (an opaque woven bird nest of twigs). Make the twig grain run VERTICALLY, with more and denser light/dark twig lines (thin light-brown twigs crossing each other at slight angles over darker gaps), keep it opaque and the brown palette.' },
  { name: 'hive_cache', in: T + 'block/hive_cache.png', block: true, refs: [T + 'block/hive_comb.png'],
    ask: 'Hive cache block = the insect hive comb block (second image, the normal hive comb texture) with every hole of the comb FILLED with glossy honey (amber with a small pale highlight). Everything that is not a hole must have exactly the same colours as the normal hive comb block (not lighter). Match the comb\'s hole layout.' },
  { name: 'hive_soil_bricks', in: T + 'block/hive_soil_bricks.png', block: true, refs: [VB],
    ask: 'Hive soil bricks: keep this design (bricks the size of vanilla mud bricks, second image shows vanilla blocks including mud bricks). Make each brick slightly darker and more contrasted, the joint gaps between bricks deeper/darker, and the joints a little irregular (not perfectly straight rows).' },
  { name: 'webbed_hive_soil', in: T + 'block/webbed_hive_soil.png', block: true,
    ask: 'Hardened hive soil: the grey-brown hive earth set hard. Make it read as natural caked clumps and granules (2-4 px rounded lumps with lighter tops and darker undersides) with natural irregular darker gaps between them (no straight lines), grainier than ordinary soil, no isolated noise.' },
  { name: 'tarnished_automaton_alloy_block', in: T + 'block/tarnished_automaton_alloy_block.png', block: true, refs: [T + 'block/automaton_alloy_block.png', VB],
    ask: 'Brass ageing, stage 1. The second image is the clean brass block. Keep the clean brass block\'s texture pattern (every line and plate the same), but recolour it the way vanilla copper ages (third image: copper, exposed, weathered, oxidized): the whole block a little darker and browner, plus a few irregular PATCHES (blobs, not single pixels) that have turned darker brown. Brass darkens to brown, never green.' },
  { name: 'derelict_automaton_alloy_block', in: T + 'block/derelict_automaton_alloy_block.png', block: true, refs: [T + 'block/automaton_alloy_block.png', VB],
    ask: 'Brass ageing, stage 2 (the most aged). The second image is the clean brass block. Keep the clean brass block\'s texture pattern (the same lines and plates), recoloured mostly dark brown, with a few smaller patches of the old brass colour left, like vanilla oxidized copper keeps bits of the previous stage (third image).' },
  { name: 'polished_automaton_alloy', in: T + 'block/polished_automaton_alloy.png', block: true,
    ask: 'Polished brass (automaton alloy) block: its OWN brass surface, not stone. Make an embossed design: a raised border and, in the centre, a raised small cog with 6 teeth (light top/left edges, darker bottom/right edges), clean polished metal with a soft sheen, little noise.' },
  { name: 'orichalcum_ore', in: T + 'block/orichalcum_ore.png', block: true, refs: [VB],
    ask: 'Orichalcum ore in stone: it looks too much like vanilla emerald ore (second image shows emerald ore and gold ore). Keep the stone background. Replace the gem-like green crystals with metal ore deposits shaped like vanilla gold/iron ore deposits (small irregular metallic nuggets with a darker rim and a bright metallic highlight), coloured in a muted metallic green with a slight gold tint. Spread 5-7 deposits, not touching the edges too much.' },
  // ---- items
  { name: 'orange_dough_lump', in: T + 'item/orange_dough_lump.png', refs: [U + '2026-11-25-09-19_0.webp'],
    ask: 'Orange dough lump item (the second image is the art direction: the round orange lump at the lower right). Remove the noise; make the swirl grain bands smooth and even with one small clear spiral; keep a rounded lump silhouette with a darker same-hue outline.' },
  { name: 'core_crystal', in: T + 'item/core_crystal.png', refs: [U + '2026-11-25-09-19_0.webp'],
    ask: 'Core crystal item (art direction: the cyan crystal cluster at the upper right of the second image). Problems: not glossy enough and the base is too flat. Give the crystals clear facets (light left faces, darker right faces) and a bright 1-2 pixel glint; make the base pointed/gathered (crystals fanning out from one point) instead of flat.' },
  { name: 'scrap', in: T + 'item/scrap.png', refs: [U + '2026-11-25-09-19_3.webp'],
    ask: 'Machine scrap item (art direction: the scrap heap on the right of the second image). Problems: it is too scattered. Make a compact heap with an even rounded outline: a ring bearing, a riveted strap, a bolt and a short rust-red wire overlapping each other, no long pieces sticking out, iron greys with a few highlights.' },
  { name: 'strawberry', in: T + 'item/strawberry.png', refs: [VI],
    ask: 'Strawberry item (second image: vanilla items incl. the apple, for size and style). Make it a little smaller than the vanilla apple, plump and round (soft rounded heart shape, symmetric), centred. 6-8 single pale-yellow seed pixels spread evenly in a staggered pattern (not in rows, not touching, none on the outline). Keep the green calyx and the red palette; smooth shading.' },
  { name: 'mango', in: T + 'item/mango.png', refs: [VI],
    ask: 'Mango item (second image: vanilla items for size and style). No bigger than the vanilla apple. Plump and full; mostly golden yellow to orange with a smooth gradient (no hard colour bands), only faintly green near the leaf; make the leaf a bit bigger; smooth rounded outline.' },
  { name: 'pear', in: T + 'item/pear.png', refs: [VI],
    ask: 'Pear item (second image: vanilla items for size and style). No bigger than the vanilla apple. Soften it: rounded smooth outline with no sharp corners, gentle yellow-green shading (lighter upper-left), a short brown stem and a small leaf.' },
];
