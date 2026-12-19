// Round 3, second ChatGPT pass (2026-12-08): the installed round-3 textures go back to ChatGPT's image generation with
// the fixes its own review asked for (and that Claude agreed with). Prepared by hand into per-job folders, then sent
// through the ChatGPT website; the results are cleaned with gpt_clean.js and compared with the installed versions.
const T = 'src/main/resources/assets/spirecraft/textures/';
const KEEP = 'Keep everything that already works (palette, overall layout, light direction); change only what is asked.';
module.exports = [
  { name: 'webbed_hive_soil', target: 'block/webbed_hive_soil', block: true, refs: [],
    ask: `The silk now covers the tile evenly, but it forms a regular diagonal lattice that looks like a manufactured net or fence when tiled. Make it look like natural spider silk: move some crossing points by 1-2 cells, let a few strands end at a knot instead of running on, vary the strand directions (some steeper, some flatter, one or two short curved strands), and break a few strands with a darker gap. Still about evenly spread, still continuous across the tile edges. ${KEEP}` },
  { name: 'polished_orange_dough', target: 'block/polished_orange_dough', block: true, refs: [],
    ask: `The cut gem in the centre must read clearly as a faceted jewel. Keep the octagonal setting and the bevelled frame. Sharpen the facets: a flat bright table in the middle, a pale facet top-left, a mid facet top, a dark facet bottom-right and a darker pavilion edge, with one white sparkle pixel - each facet one flat colour with a clear boundary. Gem colour warm amber-gold, clearly different from the orange dough around it. Give the setting a 1-cell lighter lip on its lower-right so it looks carved into the block. ${KEEP}` },
  { name: 'orange_dough', target: 'block/orange_dough', block: true, refs: [],
    ask: `The lumpy volume is good, but when tiled the lumps line up into obvious diagonal rows. Break the repetition: make one lump in the middle 2 cells bigger, make the lumps different sizes and shapes, interrupt the continuous diagonal creases so no crease runs all the way across the tile. Keep the lit top-left rims and dark bottom-right creases. ${KEEP}` },
  { name: 'orichalcum_ore', target: 'block/orichalcum_ore', block: true, refs: ['block/orichalcum_block'],
    ask: `The deposits look like floating green crystals stuck on top of the stone. Make them look embedded like vanilla gold or copper ore: irregular asymmetric clusters, a dark rim pixel on the lower-right where the metal sinks into the rock, a small bright metallic glint top-left. Keep the colours of the orichalcum block (second image): mint green metal. Do not change the grey stone pixels outside the deposits. ${KEEP}` },
  { name: 'deep_hive_rock_orichalcum_ore', target: 'block/deep_hive_rock_orichalcum_ore', block: true, refs: ['block/orichalcum_block'],
    ask: `The deposits look like geometric glowing shapes. Make them irregular, asymmetric clusters embedded in the dark rock like vanilla deepslate gold ore: dark olive-green rim pixels against the rock on the lower-right, a small metallic glint top-left. Mint-green metal colours of the orichalcum block (second image). Do not change the rock pixels outside the deposits. ${KEEP}` },
  { name: 'orange_dough_lump', target: 'item/orange_dough_lump', block: false, refs: ['block/orange_dough'],
    ask: `The irregular shape is good but the pointed top makes it look a bit like a flame. Shorten the pulled-up top by 1-2 cells and round its tip, soften the dark crease on the lower right (one tone lighter, shorter). It must read as a soft lump of dough. ${KEEP}` },
  { name: 'strawberry', target: 'item/strawberry', block: false, refs: [],
    ask: `This is already close. Only small polish: make the leafy crown read as 4-5 pointed leaves (a little wider than the berry's shoulders, darker green underside), keep every seed a separate single pixel, seeds on the shaded right side slightly darker. Do not change the berry's outline. ${KEEP}` },
  { name: 'pear', target: 'item/pear', block: false, refs: [],
    ask: `The transition from the narrow neck to the wide body is abrupt on the upper-left. Make the outline one smooth convex curve from the neck down to the body (no step, no dent), mirrored on the right. Keep the brown stem clearly separate from the green leaf. ${KEEP}` },
  { name: 'junk_block', target: 'block/junk_block', block: true, refs: [],
    ask: `The parts now read (gear, pipe ring, plates). Polish: give every piece a clean 1-cell dark edge on its bottom-right and a lit edge top-left, remove isolated single noisy pixels in the gaps, make the gear's teeth and centre hole crisper, keep the rusty pieces a clear rust red-brown. No straight gap across the tile. ${KEEP}` },
];
