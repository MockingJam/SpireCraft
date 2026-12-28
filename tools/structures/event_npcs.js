// The STS2 event sites, first half: the ones that trade or offer a service (docs/design/ancients.md §4.5). Rebuilt
// 2026-12-28 after the original events' own descriptions; the first version was one plain box each. Every site holds its
// NPC (mob/EventNpc), facing the way in on +z, with a block to spare above it. y = 0 is the ground layer unless a site says
// otherwise (g in site()).
const E = require('./event_kit');
const { K, DIR, free, mix, put, air, stair, log, post, show, sign, doubleDoor, door, gableRoof, hipRoof, tentRoof, path, plants, lamp, hang, tree, floorDisc, ground } = E;
const { box, walls, mob, banner } = K;

module.exports = function eventNpcs({ Struct, rng, loot, site = () => {} }) {
  // ---------------------------------------------------------------- Tea Master
  // "a dimly lit shack ... a very peaceful space containing an obsessive variety of tea": a low dark-timbered tea house on a
  // raised floor, white plaster and paper windows, a hip-and-gable roof with lifted corners, a whole wall of tea jars; a
  // little tea garden in front, a stone lantern, a basin, a cherry tree.
  function teaHouse() {
    const r = rng(11), W = 17, D = 21, C = 8, s = new Struct(W, 14, D), x0 = 3, x1 = 13, z0 = 3, z1 = 9;
    ground(s, 'grass_block');
    box(s, x0 - 1, 0, z0 - 1, x1 + 1, 0, z1 + 1, 'cobblestone');
    // the raised floor and the veranda round it
    for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) s.set(x, 1, z, x >= x0 && x <= x1 && z >= z0 && z <= z1 ? 'bamboo_mosaic' : 'spruce_planks');
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 1, z1 + 2, stair('spruce_stairs', 'north'));
    // walls: dark posts, a planked dado, paper windows, plaster above, a beam on top
    walls(s, x0, z0, x1, z1, 2, 2, 'dark_oak_planks');
    walls(s, x0, z0, x1, z1, 3, 4, 'calcite');
    for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) s.set(x, 5, z, log('stripped_dark_oak_log', 'x'));
    for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) s.set(x, 5, z, log('stripped_dark_oak_log', 'z'));
    for (const x of [x0, x0 + 3, x1 - 3, x1]) for (const z of [z0, z1]) post(s, x, 2, 5, z, log('dark_oak_log'));
    for (const x of [x0, x1]) post(s, x, 2, 5, z0 + 3, log('dark_oak_log'));
    for (const x of [x0 + 1, x0 + 2, x1 - 2, x1 - 1]) s.set(x, 3, z1, 'white_stained_glass_pane');
    for (const x of [x0, x1]) for (const z of [z0 + 1, z0 + 2, z1 - 2, z1 - 1]) s.set(x, 3, z, 'white_stained_glass_pane');
    // the way in, a cloth hung over it
    for (let x = C - 1; x <= C + 1; x++) { for (let y = 2; y <= 3; y++) s.set(x, y, z1, 'air'); s.set(x, 4, z1, 'dark_oak_planks'); banner(s, x, 4, z1 + 1, x === C ? 'white' : 'green', 'south'); }
    // the veranda's posts and rail
    for (const x of [x0 - 1, x1 + 1]) for (const z of [z0 - 1, z0 + 3, z1 + 1]) post(s, x, 2, 4, z, 'dark_oak_fence');
    for (const z of [z0, z0 + 1, z0 + 2, z0 + 4, z0 + 5, z1]) for (const x of [x0 - 1, x1 + 1]) s.set(x, 2, z, 'dark_oak_fence');
    // the roof: two rings of hipped eaves with lifted corners, a small gable riding on them
    hipRoof(s, x0, z0, x1, z1, 6, { stair: 'dark_oak_stairs', slab: 'dark_oak_slab', block: 'dark_oak_planks', plate: 'dark_oak_planks', eaves: 2, rings: 3, lift: true });
    box(s, x0 + 1, 7, z0 + 1, x1 - 1, 7, z1 - 1, 'dark_oak_planks');
    gableRoof(s, x0 + 2, z0 + 2, x1 - 2, z1 - 2, 8, { axis: 'x', stair: 'dark_oak_stairs', slab: 'dark_oak_slab', wall: 'calcite', plate: 'dark_oak_planks', ridge: 'dark_oak_planks' });
    for (const x of [x0 + 1, x1 - 1]) s.set(x, 11, z0 + 3, 'dark_oak_slab[type=bottom]');
    // inside: the wall of tea - barrels, jars, shelves; the hearth with its kettle; the low table and the cushions
    air(s, x0 + 1, 2, z0 + 1, x1 - 1, 6, z1 - 1);
    const leaf = ['dried_kelp', 'fern', 'glow_berries', 'sugar_cane', 'wheat', 'cocoa_beans', 'sweet_berries', 'bamboo'];
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      s.set(x, 2, z0 + 1, 'barrel[facing=south,open=false]');
      s.set(x, 3, z0 + 1, x % 2 ? 'decorated_pot[facing=south,cracked=false,waterlogged=false]' : 'barrel[facing=south,open=false]');
      s.set(x, 4, z0 + 1, 'dark_oak_shelf[facing=south,powered=false,side_chain=unconnected,waterlogged=false]', { id: 'minecraft:shelf', align_items_to_bottom: true, Items: [0, 1, 2].map(i => ({ Slot: E.BYTE(i), id: 'minecraft:' + leaf[(x * 3 + i) % leaf.length], count: 1 })) });
    }
    s.set(x0 + 2, 2, z1 - 2, 'soul_campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    for (let y = 5; y <= 6; y++) s.set(x0 + 2, y, z1 - 2, 'iron_chain[axis=y,waterlogged=false]');
    s.set(x0 + 2, 4, z1 - 2, 'water_cauldron[level=2]');
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 2, z0 + 4, 'dark_oak_trapdoor[facing=north,half=top,open=false,powered=false,waterlogged=false]');
    s.set(C - 1, 3, z0 + 4, 'candle[candles=2,lit=true,waterlogged=false]');
    show(s, C, 3, z0 + 4, 'up', 'bowl'); show(s, C + 1, 3, z0 + 4, 'up', 'flower_pot');
    for (const [x, z, c] of [[C - 1, z1 - 1, 'red'], [C + 1, z1 - 1, 'red'], [x1 - 1, z1 - 2, 'green'], [x1 - 1, z1 - 3, 'green']]) s.set(x, 2, z, c + '_carpet');
    s.set(x1 - 1, 2, z1 - 1, 'potted_bamboo');
    hang(s, C + 3, 7, z0 + 3, 1); hang(s, C - 3, 7, z0 + 2, 1);
    mob(s, C, 2, z0 + 3, 'tea_master');   // right behind his table: a player reaches three blocks
    // the garden: stepping stones, two rows of tea bushes, a stone lantern, a basin under a bamboo spout, a cherry tree
    for (let z = z1 + 3; z < D; z++) { const x = C + (z % 4 === 0 ? 1 : z % 4 === 2 ? -1 : 0); s.set(x, 0, z, 'polished_andesite').set(C, 0, z, z % 2 ? 'andesite' : s.get(C, 0, z)); }
    for (const z of [z1 + 4, z1 + 6, z1 + 8]) for (let x = 1; x <= 5; x++) s.set(x, 1, z, (x + z) % 4 ? 'azalea_leaves[persistent=true]' : 'flowering_azalea_leaves[persistent=true]');
    s.set(C + 3, 1, z1 + 4, 'stone_brick_wall').set(C + 3, 2, z1 + 4, 'chiseled_stone_bricks').set(C + 3, 3, z1 + 4, 'lantern[hanging=false,waterlogged=false]');
    s.set(x1 + 1, 1, z1 + 4, 'water_cauldron[level=3]').set(x1 + 2, 1, z1 + 4, 'bamboo_fence').set(x1 + 2, 2, z1 + 4, 'bamboo_fence').set(x1 + 1, 2, z1 + 4, 'bamboo_trapdoor[facing=west,half=top,open=false,powered=false,waterlogged=false]');
    tree(s, r, 13, 1, z1 + 9, 'cherry_log', 'cherry_leaves', 4, 2.6);
    plants(s, r, 60, ['pink_petals[facing=north,flower_amount=4]', 'pink_petals[facing=east,flower_amount=3]', 'short_grass', 'fern'], { keep: (x, z) => z > z1 + 2 && Math.abs(x - C) > 1 });
    return E.finish(s, { base: 'grass_block' }).save('tea_house/1');
  }

  // ---------------------------------------------------------------- Ranwid the Elder
  // "the oldest person you have ever seen", who drinks your potion, chews your gold and eats your relic: a hut an old spruce
  // has pushed crooked - patched roof, leaning chimney, a porch buried in jars - with a plate of bitten gold on the table.
  function ranwidHut() {
    const r = rng(23), W = 17, D = 17, s = new Struct(W, 17, D), x0 = 3, x1 = 10, z0 = 4, z1 = 10;
    ground(s, 'podzol');
    box(s, x0, 0, z0, x1, 0, z1, 'spruce_planks');
    const boards = mix(r, ['spruce_planks', 8], ['stripped_spruce_wood[axis=y]', 3], ['dark_oak_planks', 1], ['oak_planks', 1]);
    walls(s, x0, z0, x1, z1, 1, 1, mix(r, ['mossy_cobblestone', 3], ['cobblestone', 2]));
    walls(s, x0, z0, x1, z1, 2, 4, boards);
    for (const x of [x0, x1]) for (const z of [z0, z1]) post(s, x, 1, 5, z, log('spruce_log'));
    air(s, x0 + 1, 1, z0 + 1, x1 - 1, 4, z1 - 1);
    // the roof, patched over and over: darker tiles, moss, a board nailed across
    const tiles = mix(r, ['spruce_stairs', 9], ['dark_oak_stairs', 3], ['mossy_cobblestone_stairs', 1]);
    const top = gableRoof(s, x0, z0, x1, z1, 5, { axis: 'z', stair: 'spruce_stairs', slab: 'spruce_slab', wall: 'spruce_planks', plate: log('spruce_log', 'z'), trim: 'dark_oak_stairs', eaves: 2, verge: 1, ridge: 'dark_oak_slab[type=bottom]' });
    s.forEach((x, y, z, st) => { if (y > 3 && /^spruce_stairs\[.*half=bottom/.test(st) && r.chance(0.35)) s.set(x, y, z, st.replace('spruce_stairs', tiles())); });
    // windows with their shutters, one hanging open
    for (const z of [z0 + 2, z0 + 4]) { s.set(x0, 3, z, 'glass_pane'); s.set(x0 - 1, 3, z - 1, 'spruce_trapdoor[facing=west,half=bottom,open=true,powered=false,waterlogged=false]'); }
    s.set(x1, 3, z1 - 2, 'glass_pane');
    door(s, x0 + 4, 1, z1, 'spruce', 'south');
    s.set(x0 + 2, 3, z1, 'glass_pane');
    // the chimney: up the back wall, a step to the side half-way, smoking
    for (let y = 0; y <= 6; y++) s.set(x0 + 1, y, z0 - 1, y % 3 ? 'cobblestone' : 'mossy_cobblestone').set(x0 + 2, y, z0 - 1, 'cobblestone');
    for (let y = 6; y <= 10; y++) s.set(x0 + 2, y, z0 - 1, y % 2 ? 'cobblestone' : 'mossy_cobblestone').set(x0 + 3, y, z0 - 1, y < 8 ? 'cobblestone' : 'cobblestone_wall');
    s.set(x0 + 2, 11, z0 - 1, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    s.set(x0 + 2, 1, z0, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]').set(x0 + 2, 2, z0, 'cobblestone').set(x0 + 1, 1, z0, 'cobblestone').set(x0 + 3, 1, z0, 'cobblestone');
    // the old spruce that leans on the back corner, roots under the wall, moss up its trunk
    for (let y = 0; y <= 14; y++) for (const [dx, dz] of y < 11 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]]) s.set(x1 + 1 + dx, y, z0 - 1 + dz, log('spruce_log'));
    for (const [x, z, a] of [[x1 + 3, z0, 'x'], [x1 + 4, z0, 'x'], [x1 + 1, z0 + 1, 'z'], [x1 + 2, z0 + 2, 'z'], [x1 + 2, z0 - 2, 'z'], [x1 + 1, z0 - 3, 'z']]) s.set(x, 1, z, log('spruce_wood', a));
    for (const [y, rad] of [[8, 3.4], [10, 2.8], [12, 2.2], [14, 1.4], [15, 0.6]]) for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
      const x = x1 + 1 + dx, z = z0 - 1 + dz, d = Math.hypot(dx - (y < 11 ? 0.5 : 0), dz - (y < 11 ? 0.5 : 0));
      if (d <= rad && (d < rad - 0.9 || r.chance(0.7)) && free(s.get(x, y, z)) && y > top - 1) s.set(x, y, z, 'spruce_leaves[persistent=true]');
    }
    // the porch: a sagging lean-to over a jumble of barrels, jars and pots
    for (let x = x0; x <= x1; x++) { s.set(x, 0, z1 + 1, 'spruce_planks').set(x, 0, z1 + 2, 'spruce_planks'); s.set(x, x < x0 + 3 ? 3 : 4, z1 + 3, x < x0 + 3 ? 'spruce_slab[type=top]' : 'spruce_slab[type=bottom]'); s.set(x, 4, z1 + 2, 'dark_oak_slab[type=top]'); s.set(x, 5, z1 + 1, stair('spruce_stairs', 'north')); }
    post(s, x0, 1, 2, z1 + 3, 'spruce_fence'); post(s, x1, 1, 3, z1 + 3, 'spruce_fence');
    s.set(x0, 1, z1 + 1, 'barrel[facing=up,open=false]').set(x0 + 1, 1, z1 + 1, 'barrel[facing=south,open=false]').set(x0, 2, z1 + 1, 'decorated_pot[facing=south,cracked=false,waterlogged=false]');
    s.set(x1, 1, z1 + 1, 'composter[level=4]').set(x1 - 1, 1, z1 + 1, 'decorated_pot[facing=south,cracked=false,waterlogged=false]').set(x1, 1, z1 + 2, 'cauldron').set(x0 + 1, 1, z1 + 2, 'potted_brown_mushroom');
    s.set(x0 + 5, 3, z1 + 2, 'bell[attachment=ceiling,facing=south,powered=false]').set(x0 + 2, 3, z1 + 2, 'lantern[hanging=true,waterlogged=false]');
    // inside: the table with its plate of bitten gold, shelves of bottles, what he has taken in trade, an unmade bed
    s.set(x1 - 1, 1, z0 + 3, 'spruce_fence').set(x1 - 1, 2, z0 + 3, 'spruce_pressure_plate[powered=false]').set(x1 - 1, 1, z0 + 2, 'spruce_fence').set(x1 - 1, 2, z0 + 2, 'spruce_pressure_plate[powered=false]').set(x1 - 2, 1, z0 + 3, stair('spruce_stairs', 'west'));
    show(s, x1 - 1, 2, z0 + 3, 'up', 'gold_nugget'); show(s, x1 - 1, 2, z0 + 2, 'up', 'glass_bottle', { rot: 3 });
    show(s, x1 - 1, 3, z0 + 1, 'south', 'clock'); show(s, x1 - 2, 3, z0 + 1, 'south', 'spirecraft:blood_vial'); show(s, x0 + 1, 3, z0 + 1, 'south', 'compass');
    s.set(x1 - 1, 1, z0 + 1, 'barrel[facing=south,open=false]').set(x1 - 2, 1, z0 + 1, 'brewing_stand[has_bottle_0=true,has_bottle_1=true,has_bottle_2=false]');
    s.set(x0 + 1, 1, z1 - 2, 'brown_bed[facing=south,part=foot,occupied=false]').set(x0 + 1, 1, z1 - 1, 'brown_bed[facing=south,part=head,occupied=false]');
    s.chest(x0 + 1, 1, z1 - 3, 'east', 'ranwid_clutter');
    s.set(x1 - 1, 1, z1 - 1, 'bookshelf').set(x1 - 1, 2, z1 - 1, 'candle[candles=3,lit=true,waterlogged=false]');
    for (let x = x0 + 3; x <= x0 + 5; x++) for (let z = z0 + 3; z <= z0 + 5; z++) if (free(s.get(x, 1, z))) s.set(x, 1, z, (x + z) % 2 ? 'brown_carpet' : 'green_carpet');
    s.set(x0 + 4, 4, z0 + 3, log('spruce_log', 'x')).set(x0 + 4, 3, z0 + 3, 'lantern[hanging=true,waterlogged=false]');
    for (let x = x0 + 1; x < x1; x++) if (x !== x0 + 4) s.set(x, 4, z0 + 3, log('spruce_log', 'x'));
    mob(s, x0 + 4, 1, z0 + 2, 'ranwid');
    path(s, [[x0 + 4, z1 + 4], [x0 + 5, D - 1]], 2, mix(r, ['coarse_dirt', 3], ['gravel', 1], ['podzol', 2]));
    plants(s, r, 46, ['fern', 'fern', 'red_mushroom', 'brown_mushroom', 'large_fern', 'moss_carpet', 'sweet_berry_bush[age=2]', 'leaf_litter[facing=north,segment_amount=3]'], { keep: (x, z) => !(Math.abs(x - x0 - 4) < 2 && z > z1) });
    return E.finish(s, { base: 'podzol' }).save('ranwid_hut/1');
  }

  // ---------------------------------------------------------------- Relic Trader
  // "a shadowy figure ... flares open his cloak to reveal a slew of suspicious wares": a big striped marquee with an awning on
  // poles, rugs from end to end, relics laid out on low tables, his wagon and a hitching rail beside it.
  function relicTraderTent() {
    const r = rng(37), W = 21, D = 18, s = new Struct(W, 11, D), x0 = 2, x1 = 12, z0 = 3, z1 = 10, C = 7;
    ground(s, 'sand');
    const cloth = z => (z === z0 || z === z1 ? 'yellow_wool' : (z - z0) % 3 === 0 ? 'black_wool' : 'purple_wool');
    box(s, x0, 0, z0, x1, 0, z1 + 3, 'smooth_sandstone');
    // the marquee: walls two high, then a steep roof to a yellow ridge, a pole through the top at each end
    for (let z = z0; z <= z1; z++) {
      for (const x of [x0, x1]) for (let y = 1; y <= 2; y++) s.set(x, y, z, cloth(z));
      for (let k = 0; k <= 5; k++) { const y = 3 + Math.min(k, 5); s.set(x0 + k, y, z, k === 5 ? 'yellow_wool' : cloth(z)); s.set(x1 - k, y, z, k === 5 ? 'yellow_wool' : cloth(z)); if (k) for (const x of [x0 + k, x1 - k]) for (let yy = 1; yy < y; yy++) s.set(x, yy, z, 'air'); }
    }
    for (let x = x0 + 1; x < x1; x++) for (let y = 1; y <= 2 + Math.min(x - x0, x1 - x); y++) s.set(x, y, z0, (x + y) % 4 === 0 ? 'black_wool' : 'purple_wool');
    for (const z of [z0 - 1, z1 + 1]) { s.set(C, 8, z, log('stripped_dark_oak_log', 'z')); }
    post(s, C, 1, 7, z0 + 2, 'dark_oak_fence');
    // the front: drawn curtains either side of a wide opening, an awning on two poles with a fringe
    for (const x of [x0 + 1, x0 + 2, x1 - 2, x1 - 1]) for (let y = 1; y <= 2 + Math.min(x - x0, x1 - x); y++) s.set(x, y, z1, (x === x0 + 2 || x === x1 - 2) && y < 3 ? 'air' : 'purple_wool');
    for (const x of [x0 + 3, x1 - 3]) post(s, x, 1, 4, z1, 'dark_oak_fence');
    for (let x = x0 + 3; x <= x1 - 3; x++) s.set(x, 5, z1, 'purple_wool').set(x, 6, z1, Math.abs(x - C) <= 1 ? 'purple_wool' : s.get(x, 6, z1));
    for (let x = x0 + 1; x <= x1 - 1; x++) for (let z = z1 + 1; z <= z1 + 3; z++) s.set(x, z === z1 + 1 ? 5 : 4, z, x % 2 ? 'purple_wool' : 'yellow_wool');
    for (const x of [x0 + 1, x1 - 1]) post(s, x, 1, 3, z1 + 3, 'dark_oak_fence');
    for (let x = x0 + 2; x <= x1 - 2; x += 2) banner(s, x, 4, z1 + 4, 'purple', 'south');
    // rugs, low tables of relics, chests, candles
    for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z <= z1 + 3; z++) if (free(s.get(x, 1, z))) s.set(x, 1, z, x === x0 + 1 || x === x1 - 1 || z === z1 + 3 ? 'yellow_carpet' : (x + z) % 3 === 0 ? 'black_carpet' : (x * z) % 5 === 0 ? 'red_carpet' : 'purple_carpet');
    const wares = ['kunai', 'shuriken', 'blood_vial', 'lizard_tail', 'horn_cleat', 'anchor', 'akabeko', 'pen_nib'];
    [[x0 + 2, z0 + 2], [x0 + 2, z0 + 3], [x0 + 2, z0 + 5], [x1 - 2, z0 + 2], [x1 - 2, z0 + 3], [x1 - 2, z0 + 5], [C - 2, z1 + 2], [C + 2, z1 + 2]].forEach(([x, z], i) => {
      s.set(x, 1, z, 'dark_oak_trapdoor[facing=north,half=top,open=false,powered=false,waterlogged=false]'); show(s, x, 2, z, 'up', 'spirecraft:' + wares[i], { rot: i % 8 });
    });
    s.set(x0 + 1, 1, z0 + 1, 'chest[facing=south,type=single,waterlogged=false]').set(x1 - 1, 1, z0 + 1, 'barrel[facing=up,open=false]').set(x1 - 1, 2, z0 + 1, 'candle[candles=4,lit=true,waterlogged=false]');
    for (const [x, z] of [[C - 2, z0 + 1], [C + 2, z0 + 1]]) s.set(x, 1, z, 'candle[candles=3,lit=true,waterlogged=false]');
    hang(s, C - 1, 7, z0 + 4, 1); hang(s, C + 1, 7, z0 + 5, 2);
    s.set(C - 1, 7, z0 + 4, log('stripped_dark_oak_log', 'x')).set(C + 1, 7, z0 + 5, log('stripped_dark_oak_log', 'x')).set(C, 7, z0 + 4, log('stripped_dark_oak_log', 'x')).set(C, 7, z0 + 5, log('stripped_dark_oak_log', 'x'));
    s.set(C, 1, z0 + 3, 'red_carpet');
    mob(s, C, 1, z0 + 4, 'relic_trader');
    // the wagon: a box on wheels under a rounded canvas, its shafts resting on the sand
    const wx = 15, wz = 4;
    for (let z = wz; z <= wz + 4; z++) for (let x = wx; x <= wx + 2; x++) s.set(x, 2, z, 'dark_oak_planks');
    for (let z = wz; z <= wz + 4; z++) for (const [x, f] of [[wx - 1, 'west'], [wx + 3, 'east']]) if (z !== wz + 2) s.set(x, z === wz || z === wz + 4 ? 1 : 2, z, `spruce_trapdoor[facing=${f},half=${z === wz || z === wz + 4 ? 'top' : 'bottom'},open=true,powered=false,waterlogged=false]`);
    for (const z of [wz, wz + 4]) for (const [x, f] of [[wx, 'west'], [wx + 2, 'east']]) s.set(x, 1, z, 'spruce_fence');
    for (let z = wz; z <= wz + 4; z++) { for (const x of [wx, wx + 2]) s.set(x, 3, z, 'purple_wool').set(x, 4, z, z % 2 ? 'black_wool' : 'purple_wool'); s.set(wx + 1, 5, z, 'yellow_wool'); s.set(wx + 1, 3, z, z === wz ? 'purple_wool' : 'air').set(wx + 1, 4, z, z === wz ? 'purple_wool' : 'air'); }
    s.set(wx + 1, 3, wz + 1, 'barrel[facing=south,open=false]').set(wx + 1, 3, wz + 2, 'chest[facing=south,type=single,waterlogged=false]').set(wx + 1, 4, wz + 1, 'purple_candle[candles=2,lit=false,waterlogged=false]');
    for (const x of [wx, wx + 2]) for (let z = wz + 5; z <= wz + 7; z++) s.set(x, z === wz + 7 ? 1 : 2, z, 'spruce_fence');
    // the hitching rail, hay and a trough
    for (let z = 12; z <= 15; z++) s.set(17, z === 12 || z === 15 ? 1 : 2, z, 'acacia_fence').set(17, 2, z, 'acacia_fence');
    s.set(15, 1, 13, 'hay_block[axis=x]').set(15, 1, 14, 'hay_block[axis=z]').set(15, 2, 14, 'hay_block[axis=y]').set(18, 1, 15, 'water_cauldron[level=3]');
    plants(s, r, 14, ['dead_bush', 'short_dry_grass', 'tall_dry_grass'], { on: /^sand/, keep: (x, z) => z > z1 + 4 || x < x0 });
    return E.finish(s, { base: 'sand' }).save('relic_trader_tent/1');
  }

  // ---------------------------------------------------------------- Welcome to Wongo's
  // "the least enthusiastic clerk you have ever met": a small timbered shop with a striped awning over an open counter, a
  // big W on the roof, the bargain bin, the featured item under its own light, a heap of mystery boxes.
  function wongoStall() {
    const r = rng(41), W = 17, D = 17, C = 8, s = new Struct(W, 15, D), x0 = 3, x1 = 13, z0 = 3, z1 = 8;
    ground(s, 'grass_block');
    box(s, x0 - 1, 0, z0 - 1, x1 + 1, 0, z1 + 4, 'polished_andesite');
    box(s, x0, 0, z0, x1, 0, z1, 'oak_planks');
    walls(s, x0, z0, x1, z1, 1, 1, 'bricks');
    walls(s, x0, z0, x1, z1, 2, 4, 'white_terracotta');
    for (const x of [x0, x0 + 5, x1]) for (const z of [z0, z1]) if (!(x === x0 + 5 && z === z1)) post(s, x, 1, 4, z, log('stripped_oak_log'));
    for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) s.set(x, 5, z, log('stripped_oak_log', 'x'));
    for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) s.set(x, 5, z, log('stripped_oak_log', 'z'));
    air(s, x0 + 1, 1, z0 + 1, x1 - 1, 5, z1 - 1);
    // the open front: a counter from post to post, the hatch above it
    for (let x = x0 + 1; x < x1; x++) { s.set(x, 1, z1, x % 2 ? 'red_terracotta' : 'white_terracotta'); s.set(x, 2, z1, 'oak_slab[type=bottom,waterlogged=false]').set(x, 3, z1, 'air').set(x, 4, z1, 'air'); }
    // side window, a door for the staff at the back
    for (const x of [x0, x1]) for (const z of [z0 + 2, z0 + 3]) s.set(x, 3, z, 'glass_pane');
    door(s, x0 + 2, 1, z0, 'oak', 'north');
    // the roof, and in front of it the sign: a gold W on red
    gableRoof(s, x0, z0, x1, z1, 6, { axis: 'x', stair: 'brick_stairs', slab: 'brick_slab', wall: 'white_terracotta', plate: 'oak_planks', trim: 'oak_stairs', eaves: 1, verge: 1 });
    const glyph = ['#...#', '#...#', '#.#.#', '##.##', '#...#'];
    for (let x = C - 4; x <= C + 4; x++) for (let y = 6; y <= 12; y++) {
      const edge = x === C - 4 || x === C + 4 || y === 6 || y === 12, g = !edge && x > C - 3 && x < C + 3 && glyph[11 - y] && glyph[11 - y][x - (C - 2)] === '#';
      s.set(x, y, z1 + 1, edge ? log('stripped_oak_log', y === 6 || y === 12 ? 'x' : 'y') : g ? 'yellow_wool' : 'red_wool');
    }
    for (const x of [C - 4, C + 4]) s.set(x, 13, z1 + 1, 'lantern[hanging=false,waterlogged=false]');
    for (const x of [C - 3, C + 3]) for (let y = 7; y <= 9; y++) if (free(s.get(x, y, z1))) s.set(x, y, z1, 'oak_fence');
    // the awning: red and white, dipping towards the street, on two posts
    for (let x = x0 - 1; x <= x1 + 1; x++) { const c = x % 2 ? 'red' : 'white'; s.set(x, 5, z1 + 1, free(s.get(x, 6, z1 + 1)) ? c + '_wool' : c + '_wool'); s.set(x, 4, z1 + 2, c + '_wool').set(x, 4, z1 + 3, c + '_wool'); if (x > x0 - 1 && x < x1 + 1) s.set(x, 3, z1 + 4, 'air'); }
    for (const x of [x0 - 1, x1 + 1]) post(s, x, 1, 3, z1 + 3, 'oak_fence');
    for (let x = x0 + 1; x < x1; x += 2) banner(s, x, 4, z1 + 4, 'red', 'south');
    // inside: stock to the ceiling
    for (let x = x0 + 3; x < x1; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z0 + 1, (x + y) % 3 === 0 ? 'barrel[facing=south,open=false]' : (x + y) % 3 === 1 ? 'chest[facing=south,type=single,waterlogged=false]' : 'barrel[facing=up,open=false]');
    for (const z of [z0 + 2, z0 + 3]) s.set(x1 - 1, 1, z, 'bookshelf').set(x1 - 1, 2, z, 'potted_red_tulip');
    s.set(x0 + 1, 1, z1 - 1, 'crafting_table');
    for (let x = x0 + 1; x < x1; x++) s.set(x, 5, z0 + 3, log('stripped_oak_log', 'x'));   // a tie beam for the lamps
    hang(s, C - 2, 5, z0 + 3, 0); hang(s, C + 2, 5, z0 + 3, 0);
    show(s, C - 2, 2, z1, 'up', 'paper'); show(s, C + 2, 2, z1, 'up', 'emerald');
    mob(s, C, 1, z1 - 1, 'wongo');
    // the bargain bin on the left, the featured item on the right, the mystery boxes beside it
    ['stick', 'bone', 'string', 'leather', 'bowl'].forEach((it, i) => { s.set(x0 + i % 3, 1, z1 + 3 + (i > 2 ? 1 : 0), 'barrel[facing=up,open=true]'); show(s, x0 + i % 3, 2, z1 + 3 + (i > 2 ? 1 : 0), 'up', it, { rot: i }); });
    sign(s, x0 + 3, 1, z1 + 4, 'oak', 0, ['sign.spirecraft.wongo.bin.1', 'sign.spirecraft.wongo.bin.2'], { color: 'red' });
    s.set(x1 - 1, 1, z1 + 4, 'chiseled_stone_bricks').set(x1 - 1, 2, z1 + 4, 'polished_andesite_slab[type=bottom,waterlogged=false]'); show(s, x1 - 1, 2, z1 + 4, 'up', 'spirecraft:captains_wheel', { glow: true });
    for (const [x, y, z] of [[x1 + 1, 1, z1 + 5], [x1 + 2, 1, z1 + 5], [x1 + 1, 1, z1 + 6], [x1 + 1, 2, z1 + 5]]) s.set(x, y, z, 'yellow_glazed_terracotta[facing=south]');
    s.set(x1 + 1, 3, z1 + 5, 'red_carpet').set(x1 + 2, 2, z1 + 5, 'red_carpet').set(x1 + 1, 2, z1 + 6, 'red_carpet');
    sign(s, C, 1, z1 + 7, 'oak', 0, ['sign.spirecraft.wongo.1', 'sign.spirecraft.wongo.2'], { color: 'black' });
    for (const x of [C - 1, C + 1]) s.set(x, 1, z1 + 7, 'potted_dandelion');
    plants(s, r, 40, ['short_grass', 'short_grass', 'dandelion', 'poppy', 'bush'], { keep: (x, z) => z > z1 + 4 || x < x0 - 1 || x > x1 + 2 });
    return E.finish(s, { base: 'grass_block' }).save('wongo_stall/1');
  }

  // ---------------------------------------------------------------- Waterlogged Scriptorium
  // "a withered figure working a small shop ... shelves stuffed full of damp scrolls ... implements arranged on a desk": a stone
  // reading room sunk into the swamp, a round apse at the back, one corner of the roof fallen in. The floor is two below
  // the ground and under water; the desk stands dry in the apse. Ground layer: y = 2.
  function scriptorium() {
    const r = rng(53), W = 19, D = 23, C = 9, G = 2, s = new Struct(W, 17, D), x0 = 4, x1 = 14, z0 = 7, z1 = 18;
    box(s, 0, 0, 0, W - 1, 1, D - 1, 'mud'); box(s, 0, G, 0, W - 1, G, D - 1, 'grass_block');
    const brick = mix(r, ['stone_bricks', 7], ['mossy_stone_bricks', 5], ['cracked_stone_bricks', 2]);
    const inApse = (x, z, rad) => z <= z0 && Math.hypot(x - C, z - z0) <= rad;
    // floor and water, the nave's walls, the apse
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const nave = x >= x0 && x <= x1 && z >= z0 && z <= z1, apse = inApse(x, z, 5.4);
      if (!nave && !apse) continue;
      s.set(x, 0, z, brick());
      const shell = nave ? (x === x0 || x === x1 || z === z1) : !inApse(x, z, 4.4);
      for (let y = 1; y <= G + 5; y++) s.set(x, y, z, shell ? brick() : y === 1 ? 'water[level=0]' : 'air');
    }
    // pilasters outside, tall windows between them, some panes gone
    for (const x of [x0 - 1, x1 + 1]) for (const z of [z0, z0 + 4, z0 + 8, z1]) { for (let y = 1; y <= G + 4; y++) s.set(x, y, z, brick()); s.set(x, G + 5, z, stair('stone_brick_stairs', x < C ? 'east' : 'west')); }
    for (const x of [x0, x1]) for (const z of [z0 + 2, z0 + 6, z0 + 10]) for (let y = G + 2; y <= G + 4; y++) s.set(x, y, z, r.chance(0.7) ? 'green_stained_glass_pane' : 'air');
    for (const a of [-0.9, 0, 0.9]) { const x = Math.round(C + Math.sin(a) * 5), z = Math.round(z0 - Math.cos(a) * 5); for (let y = G + 2; y <= G + 4; y++) s.set(x, y, z, 'green_stained_glass_pane'); }
    // roofs: mud-brick tiles on the nave, a half cone over the apse
    gableRoof(s, x0, z0, x1, z1, G + 6, { axis: 'z', stair: 'mud_brick_stairs', slab: 'mud_brick_slab', wall: brick, plate: 'stone_bricks', eaves: 1, verge: 1, ridge: 'mud_bricks' });
    for (let k = 0; k <= 5; k++) for (let x = C - 6; x <= C + 6; x++) for (let z = z0 - 7; z < z0 - 1; z++) { const d = Math.hypot(x - C, z - z0); if (d <= 6.2 - k && d > 5.0 - k) s.set(x, G + 6 + k, z, k % 2 ? 'mud_bricks' : 'packed_mud'); }
    // the fallen corner: a bite out of roof and wall, the rubble in the water under it
    const bite = [x1 - 1, G + 7, z1 - 2];
    s.forEach((x, y, z, st) => { if (y > G + 2 && !free(st) && Math.hypot(x - bite[0], (y - bite[1]) * 0.9, z - bite[2]) < 3.6 + r() * 0.8) s.set(x, y, z, 'air'); });
    for (const [x, z, h] of [[x1 - 1, z1 - 1, 3], [x1 - 1, z1 - 2, 2], [x1 - 2, z1 - 1, 2], [x1 - 2, z1 - 3, 1], [x1 - 3, z1 - 1, 1]]) for (let y = 1; y <= h; y++) s.set(x, y, z, y === h ? 'mossy_stone_brick_slab[type=bottom,waterlogged=' + (y === 1) + ']' : 'mossy_stone_bricks');
    // the way in: a pointed arch in the front wall, steps down into the water
    for (let x = C - 1; x <= C + 1; x++) for (let y = G + 1; y <= G + 3; y++) s.set(x, y, z1, 'air');
    s.set(C - 1, G + 3, z1, stair('stone_brick_stairs', 'west', 'top')).set(C + 1, G + 3, z1, stair('stone_brick_stairs', 'east', 'top'));
    for (let x = C - 1; x <= C + 1; x++) s.set(x, G, z1, 'mossy_stone_bricks').set(x, 1, z1 - 1, 'stone_bricks').set(x, G, z1 - 1, stair('stone_brick_stairs', 'south')).set(x, 1, z1 - 2, stair('stone_brick_stairs', 'south').replace(']', ',waterlogged=true]'));
    for (const x of [C - 2, C + 2]) { s.set(x, G + 1, z1 + 1, 'mossy_stone_brick_wall').set(x, G + 2, z1 + 1, 'lantern[hanging=false,waterlogged=false]'); }
    // shelves standing in the water, two of them gone over, books afloat
    for (const [x, f] of [[x0 + 1, 'east'], [x1 - 1, 'west']]) for (const z of [z0 + 1, z0 + 2, z0 + 4, z0 + 5, z0 + 7]) {
      if (x > C && z > z0 + 5) continue;
      for (let y = 1; y <= G + 2; y++) s.set(x, y, z, r.chance(0.25) && y > 1 ? `chiseled_bookshelf[facing=${f},slot_0_occupied=true,slot_1_occupied=false,slot_2_occupied=true,slot_3_occupied=false,slot_4_occupied=true,slot_5_occupied=false]` : 'bookshelf');
    }
    s.set(C - 3, 1, z1 - 4, 'bookshelf').set(C - 4, 1, z1 - 4, 'bookshelf').set(C + 3, 1, z0 + 6, 'bookshelf');
    for (const [x, z] of [[C - 2, z0 + 5], [C + 1, z0 + 7], [C - 3, z0 + 8], [C + 2, z0 + 3]]) s.set(x, G, z, 'lily_pad');
    // the dry floor of the apse, two steps up out of the water, and the desk with quill, red ink and the prickly sponge
    for (let x = 0; x < W; x++) for (let z = 0; z <= z0; z++) if (inApse(x, z, 4.4)) s.set(x, 1, z, 'stone_bricks').set(x, G, z, 'polished_andesite');
    for (let x = C - 3; x <= C + 3; x++) s.set(x, 1, z0 + 1, stair('stone_brick_stairs', 'north').replace(']', ',waterlogged=true]'));
    for (const x of [C - 2, C - 1, C + 1, C + 2]) s.set(x, G + 1, z0 - 1, 'dark_oak_planks');
    s.set(C - 2, G + 2, z0 - 1, 'candle[candles=3,lit=true,waterlogged=false]'); show(s, C - 1, G + 2, z0 - 1, 'up', 'feather'); show(s, C + 1, G + 2, z0 - 1, 'up', 'red_dye'); show(s, C + 2, G + 2, z0 - 1, 'up', 'sponge');
    for (const [x, z] of [[C - 3, z0 - 2], [C + 3, z0 - 2], [C - 2, z0 - 3], [C + 2, z0 - 3]]) for (let y = G + 1; y <= G + 2; y++) s.set(x, y, z, 'bookshelf');
    hang(s, C, G + 10, z0 - 2, 5);   // from the cone over the apse
    for (let x = x0 + 1; x < x1; x++) s.set(x, G + 6, z0 + 5, log('stripped_dark_oak_log', 'x'));
    hang(s, C, G + 6, z0 + 5, 1);
    mob(s, C, G + 1, z0 - 2, 'scribe');
    // overgrowth: vines through the hole and down the walls, moss on the ground, reeds of the swamp
    for (let i = 0; i < 70; i++) {
      const x = r.int(1, W - 2), z = r.int(1, D - 2), f = r.pick(['north', 'south', 'east', 'west']), [dx, dz] = DIR[f];
      const y = r.int(G + 1, G + 6), back = s.get(x + dx, y, z + dz);
      if (free(s.get(x, y, z)) && back && /brick(s|)$|mud_bricks$/.test(back)) for (let k = 0; k < r.int(1, 3) && y - k > G && free(s.get(x, y - k, z)); k++) s.set(x, y - k, z, `vine[${f}=true]`);
    }
    plants(s, r, 60, ['short_grass', 'fern', 'moss_carpet', 'blue_orchid', 'brown_mushroom', 'firefly_bush'], { y: G + 1, keep: (x, z) => Math.abs(x - C) > 1 || z < z1 });
    path(s, [[C, z1 + 1], [C, D - 1]], 2, mix(r, ['mossy_cobblestone', 2], ['mud_bricks', 1], ['packed_mud', 2]), G);
    return E.finish(s, { ground: G, base: ['grass_block', 'mud'] }).save('scriptorium/1');
  }

  // ---------------------------------------------------------------- Crystal Sphere
  // "a raspy voice calls out as you enter a mystic hut": a round purple tent under a tall crooked hat of a roof set with
  // stars, a crescent on top, a path between amethysts and candles, the table for the sphere inside.
  function fortuneTent() {
    const r = rng(61), W = 19, D = 23, C = 9, Z = 9, s = new Struct(W, 21, D);
    ground(s, 'grass_block');
    floorDisc(s, C, Z, 6.4, 'spruce_planks');
    const star = (x, y, z) => (x * 7 + y * 11 + z * 13) % 17 === 0;
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const d = Math.hypot(x - C, z - Z), a = Math.atan2(z - Z, x - C);
      if (d > 5.4 && d <= 6.4) for (let y = 1; y <= 4; y++) s.set(x, y, z, y === 4 ? 'yellow_wool' : Math.floor((a + Math.PI) / (Math.PI / 8)) % 2 ? 'purple_wool' : 'magenta_wool');
      else if (d <= 5.4) for (let y = 1; y <= 4; y++) s.set(x, y, z, 'air');
    }
    const top = tentRoof(s, C, Z, 7.3, 5, 10, (x, y, z, a, d) => (d > 6.7 ? 'magenta_wool' : star(x, y, z) ? 'yellow_wool' : 'purple_wool'), 1.5);
    // the crescent on its pole
    post(s, C, top + 1, top + 1, Z, 'dark_oak_fence');
    for (const [dx, dy] of [[0, 2], [-1, 3], [-1, 4], [0, 5], [1, 5], [1, 2]]) s.set(C + dx, top + dy, Z, 'yellow_wool');
    // the way in, curtains tied back
    for (let x = C - 1; x <= C + 1; x++) for (let z = Z + 5; z <= Z + 7; z++) for (let y = 1; y <= 3; y++) s.set(x, y, z, 'air');
    for (const x of [C - 2, C + 2]) { for (let y = 1; y <= 3; y++) s.set(x, y, Z + 6, 'yellow_wool'); s.set(x, 4, Z + 7, 'air'); banner(s, x, 3, Z + 7, 'purple', 'south'); }
    // inside: rugs in rings, the draped table, cushions, books, lanterns on chains from a cross-beam
    floorDisc(s, C, Z, 5.2, (x, z, d) => (d > 4.2 ? 'purple_carpet' : d > 2.6 ? 'magenta_carpet' : (x + z) % 2 ? 'yellow_carpet' : 'purple_carpet'), 1);
    for (let d = -3; d <= 3; d++) s.set(C + d, 7, Z, log('stripped_dark_oak_log', 'x')).set(C, 7, Z + d, log('stripped_dark_oak_log', 'z'));
    for (const [dx, dz, n] of [[-3, 0, 1], [3, 0, 0], [0, -3, 0], [0, 3, 1]]) hang(s, C + dx, 7, Z + dz, n, dx ? 'lantern' : 'soul_lantern');
    for (const x of [C - 1, C, C + 1]) s.set(x, 1, Z, x === C ? 'purple_wool' : 'dark_oak_trapdoor[facing=north,half=top,open=false,powered=false,waterlogged=false]');
    s.set(C - 1, 2, Z, 'purple_candle[candles=3,lit=true,waterlogged=false]').set(C + 1, 2, Z, 'magenta_candle[candles=3,lit=true,waterlogged=false]');
    show(s, C, 2, Z, 'up', 'ender_pearl', { glow: true });   // the sphere lies low: a cluster of crystals hid her face
    for (const [x, z, f] of [[C - 4, Z - 2, 'east'], [C - 4, Z - 1, 'east'], [C + 4, Z - 2, 'west']]) for (let y = 1; y <= 2; y++) s.set(x, y, z, y === 1 ? 'bookshelf' : `chiseled_bookshelf[facing=${f},slot_0_occupied=true,slot_1_occupied=true,slot_2_occupied=false,slot_3_occupied=true,slot_4_occupied=false,slot_5_occupied=true]`);
    s.set(C + 4, 1, Z - 1, 'enchanting_table').set(C + 3, 1, Z + 2, 'purple_wool').set(C - 3, 1, Z + 2, 'purple_wool').set(C - 4, 3, Z - 1, 'amethyst_cluster[facing=up,waterlogged=false]');
    show(s, C - 3, 2, Z + 2, 'up', 'spyglass'); show(s, C + 3, 2, Z + 2, 'up', 'map');
    mob(s, C, 1, Z - 1, 'fortune_teller');
    // the path
    path(s, [[C, Z + 7], [C + 1, Z + 10], [C, D - 1]], 2, mix(r, ['purple_terracotta', 1], ['gravel', 3], ['coarse_dirt', 2]));
    for (const [x, z, st] of [[C - 2, Z + 9, 'amethyst_block'], [C + 3, Z + 9, 'amethyst_block'], [C - 2, Z + 12, 'amethyst_block'], [C + 3, Z + 12, 'amethyst_block']]) s.set(x, 0, z, st).set(x, 1, z, x < C ? 'amethyst_cluster[facing=up,waterlogged=false]' : 'large_amethyst_bud[facing=up,waterlogged=false]');
    for (const [x, z] of [[C - 2, Z + 10], [C + 3, Z + 11], [C - 2, Z + 13]]) s.set(x, 1, z, 'purple_candle[candles=4,lit=true,waterlogged=false]');
    plants(s, r, 60, ['short_grass', 'fern', 'allium', 'blue_orchid', 'bush', 'leaf_litter[facing=east,segment_amount=2]'], { keep: (x, z) => Math.hypot(x - C, z - Z) > 7.6 && (Math.abs(x - C) > 1 || z < Z) });
    return E.finish(s, { base: 'grass_block' }).save('fortune_tent/1');
  }

  // ---------------------------------------------------------------- Endless Conveyor
  // "a shack with a bright but crooked sign ... a winding chitinous belt": an open-fronted eating house, the belt running out
  // of the kitchen, along the bar and back, dishes all the way round; three smoking chimneys and the sign hung askew.
  function conveyorKitchen() {
    const r = rng(71), W = 23, D = 17, C = 11, s = new Struct(W, 14, D), x0 = 3, x1 = 19, z0 = 3, z1 = 9;
    ground(s, 'grass_block');
    box(s, x0, 0, z0, x1, 0, z1 + 2, 'spruce_planks');
    box(s, x0 + 1, 0, z0 + 1, x1 - 1, 0, z1 - 1, mix(r, ['polished_andesite', 4], ['andesite', 1]));
    walls(s, x0, z0, x1, z1, 1, 4, mix(r, ['spruce_planks', 7], ['stripped_spruce_wood[axis=y]', 2]));
    walls(s, x0, z0, x1, z1, 1, 1, 'cobblestone');
    const posts = [x0, x0 + 6, x1 - 6, x1];   // none in the middle: the chef stands there
    for (const x of posts) for (const z of [z0, z1]) post(s, x, 1, 4, z, log('spruce_log'));
    for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) s.set(x, 5, z, log('stripped_spruce_log', 'x'));
    for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) s.set(x, 5, z, log('stripped_spruce_log', 'z'));
    air(s, x0 + 1, 1, z0 + 1, x1 - 1, 5, z1 - 1);
    // the whole front open above the belt
    for (let x = x0 + 1; x < x1; x++) for (let y = 1; y <= 4; y++) if (!posts.includes(x)) s.set(x, y, z1, 'air');
    gableRoof(s, x0, z0, x1, z1, 6, { axis: 'x', stair: 'spruce_stairs', slab: 'spruce_slab', wall: 'spruce_planks', plate: 'spruce_planks', trim: 'dark_oak_stairs', eaves: 2, verge: 1 });
    // the belt: a loop round the chef, a dish on every other plate of it
    const bx0 = x0 + 1, bx1 = x1 - 1, bz0 = z0 + 2, bz1 = z1;
    const belt = [];
    for (let x = bx0; x <= bx1; x++) belt.push([x, bz1]);
    for (let z = bz1 - 1; z >= bz0; z--) belt.push([bx1, z]);
    for (let x = bx1 - 1; x >= bx0; x--) belt.push([x, bz0]);
    for (let z = bz0 + 1; z < bz1; z++) belt.push([bx0, z]);
    const dishes = ['cooked_salmon', 'beetroot_soup', 'cookie', 'cooked_cod', 'mushroom_stew', 'pumpkin_pie', 'tropical_fish', 'suspicious_stew', 'cake', 'baked_potato', 'honey_bottle', 'cooked_rabbit'];
    belt.forEach(([x, z], i) => {
      const corner = (x === bx0 || x === bx1) && (z === bz0 || z === bz1);
      const shape = corner ? (z === bz0 ? 'south_' : 'north_') + (x === bx0 ? 'east' : 'west') : (z === bz0 || z === bz1) ? 'east_west' : 'north_south';
      if (z === bz1 && posts.includes(x)) { s.set(x, 1, z, log('spruce_log')); return; }   // the posts of the front stand in it
      s.set(x, 1, z, 'polished_blackstone').set(x, 2, z, `rail[shape=${shape},waterlogged=false]`);
      if (i % 2 === 0) show(s, x, 2, z, 'up', dishes[(i / 2) % dishes.length], { rot: i % 8 });
    });
    // the kitchen: ovens along the back, three chimneys, hooks with fish and meat, barrels
    for (let x = x0 + 1; x < x1; x++) s.set(x, 1, z0 + 1, x % 3 === 0 ? 'smoker[facing=south,lit=true]' : x % 3 === 1 ? 'furnace[facing=south,lit=true]' : 'barrel[facing=south,open=false]').set(x, 2, z0 + 1, x % 3 === 2 ? 'air' : 'bricks');
    for (const x of [x0 + 3, C, x1 - 3]) { for (let y = 1; y <= 11; y++) s.set(x, y, z0 - 1, y > 9 ? 'brick_wall' : 'bricks'); s.set(x, 12, z0 - 1, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]').set(x, 11, z0 - 1, 'bricks').set(x, 10, z0 - 1, 'bricks'); }
    for (let x = x0 + 1; x < x1; x++) s.set(x, 5, z0 + 2, log('stripped_spruce_log', 'x'));
    ['cod', 'salmon', 'beef', 'porkchop', 'chicken', 'cod', 'mutton'].forEach((it, i) => show(s, x0 + 2 + i * 2, 4, z0 + 1, 'south', it, { rot: i % 2 ? 1 : 7 }));
    for (const x of [x0 + 4, C, x1 - 4]) { s.set(x, 5, z0 + 4, log('stripped_spruce_log', 'z')).set(x, 5, z0 + 3, log('stripped_spruce_log', 'z')).set(x, 5, z0 + 5, log('stripped_spruce_log', 'z')); s.set(x, 4, z0 + 4, 'lantern[hanging=true,waterlogged=false]'); }
    s.set(C - 2, 1, z1 - 2, 'crafting_table').set(C + 2, 1, z1 - 2, 'water_cauldron[level=3]'); show(s, C - 2, 2, z1 - 2, 'up', 'iron_sword', { rot: 2 });
    mob(s, C, 1, z1 - 1, 'chef');
    // the bar stools and the porch
    for (let x = x0 + 1; x < x1; x++) if ((x - x0) % 2) s.set(x, 1, z1 + 1, 'spruce_trapdoor[facing=north,half=top,open=false,powered=false,waterlogged=false]');
    // the sign: a long board that has slipped at one end, lanterns on it, the price on a smaller one
    for (let x = C - 5; x <= C + 5; x++) { const y = 7 + (x < C - 1 ? 1 : 0); for (let k = 0; k < 2; k++) s.set(x, y + k, z1 + 2, x === C - 5 || x === C + 5 ? log('stripped_dark_oak_log') : 'yellow_terracotta'); }
    for (const x of [C - 4, C + 4]) for (let y = 6; y <= 7; y++) if (free(s.get(x, y, z1 + 2))) s.set(x, y, z1 + 2, 'dark_oak_fence');
    sign(s, C - 3, 8, z1 + 3, 'dark_oak', 'south', ['sign.spirecraft.conveyor.1', 'sign.spirecraft.conveyor.2'], { color: 'orange', glow: true });
    sign(s, C + 2, 7, z1 + 3, 'dark_oak', 'south', ['sign.spirecraft.conveyor.3', 'sign.spirecraft.conveyor.4'], { color: 'orange', glow: true });
    for (const [x, y] of [[C - 5, 10], [C + 5, 9]]) s.set(x, y, z1 + 2, 'lantern[hanging=false,waterlogged=false]');
    sign(s, x1 - 1, 1, z1 + 3, 'spruce', 1, ['sign.spirecraft.conveyor.price'], { color: 'red' });
    s.set(x0 - 1, 1, z1, 'barrel[facing=up,open=false]').set(x0 - 1, 1, z1 - 1, 'barrel[facing=south,open=false]').set(x0 - 1, 2, z1 - 1, 'barrel[facing=up,open=false]').set(x1 + 1, 1, z1, 'composter[level=6]').set(x1 + 1, 1, z1 - 1, 'hay_block[axis=x]');
    path(s, [[C, z1 + 3], [C + 1, D - 1]], 3, mix(r, ['dirt_path', 4], ['gravel', 1], ['coarse_dirt', 1]));
    plants(s, r, 50, ['short_grass', 'short_grass', 'bush', 'dandelion', 'azure_bluet'], { keep: (x, z) => z > z1 + 2 && Math.abs(x - C) > 2 || x < x0 - 1 || x > x1 + 1 });
    return E.finish(s, { base: 'grass_block' }).save('conveyor_kitchen/1');
  }

  // ---------------------------------------------------------------- Doors of Light and Dark
  // "two shimmering doorways and a well-dressed doorman ... How is this place so clean?": a spotless round court, half white
  // and half black, a great gate of light on one side and of darkness on the other, the doorman on his red carpet between.
  function doors() {
    const r = rng(83), W = 23, D = 21, C = 11, Z = 10, s = new Struct(W, 13, D);
    ground(s, 'grass_block');
    floorDisc(s, C, Z, 9.4, (x, z, d) => {
      if (d > 8.5) return 'polished_andesite';
      const odd = (x + z) % 2;
      return x < C ? (odd ? 'smooth_quartz' : 'calcite') : x > C ? (odd ? 'polished_blackstone' : 'polished_deepslate') : 'polished_andesite';
    });
    // a low balustrade, white on one side and black on the other, open to the front
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const d = Math.hypot(x - C, z - Z); if (d > 8.4 && d <= 9.4 && !(z > Z && Math.abs(x - C) <= 3)) s.set(x, 1, z, x < C ? 'diorite_wall' : x > C ? 'blackstone_wall' : 'andesite_wall'); }
    for (const [x, l] of [[C - 4, 'lantern'], [C + 4, 'soul_lantern']]) s.set(x, 1, Z + 8, x < C ? 'quartz_bricks' : 'polished_blackstone_bricks').set(x, 2, Z + 8, l + '[hanging=false,waterlogged=false]');
    // the gates: five wide, seven high, two deep, the shimmer set back between the jambs
    const gate = (cx, light) => {
      const pil = light ? 'quartz_pillar[axis=y]' : 'polished_blackstone_bricks', cap = light ? 'chiseled_quartz_block' : 'chiseled_polished_blackstone', st = light ? 'quartz_stairs' : 'polished_blackstone_brick_stairs';
      const z = Z - 5;
      for (const dx of [-2, 2]) for (const dz of [0, 1]) { s.set(cx + dx, 1, z + dz, cap); for (let y = 2; y <= 6; y++) s.set(cx + dx, y, z + dz, y === 6 ? cap : pil); }
      for (const dx of [-3, 3]) { s.set(cx + dx, 1, z, cap).set(cx + dx, 2, z, pil).set(cx + dx, 3, z, light ? 'end_rod[facing=up]' : 'soul_lantern[hanging=false,waterlogged=false]'); }
      for (let dx = -1; dx <= 1; dx++) for (let y = 1; y <= 5; y++) {
        const arch = y === 5 && dx !== 0;
        s.set(cx + dx, y, z - 1, light ? 'ochre_froglight[axis=y]' : 'crying_obsidian');
        s.set(cx + dx, y, z, arch ? stair(st, dx < 0 ? 'west' : 'east', 'top') : light ? 'white_stained_glass' : 'purple_stained_glass');
        s.set(cx + dx, y, z + 1, arch ? stair(st, dx < 0 ? 'west' : 'east', 'top') : 'air');
      }
      for (const dx of [-2, 2]) for (let y = 1; y <= 6; y++) s.set(cx + dx, y, z - 1, light ? 'quartz_bricks' : 'obsidian');
      // the pediment
      for (let dx = -3; dx <= 3; dx++) for (const dz of [0, 1]) s.set(cx + dx, 7, z + dz, Math.abs(dx) === 3 ? stair(st, dx < 0 ? 'east' : 'west') : light ? 'smooth_quartz' : 'polished_blackstone');
      for (let dx = -1; dx <= 1; dx++) for (const dz of [0, 1]) s.set(cx + dx, 8, z + dz, dx ? stair(st, dx < 0 ? 'east' : 'west') : cap);
      for (let dx = -2; dx <= 2; dx++) s.set(cx + dx, 7, z - 1, light ? 'smooth_quartz' : 'polished_blackstone');
      s.set(cx, 6, z, cap).set(cx, 6, z + 1, cap).set(cx, 6, z - 1, cap);
      for (const dx of [-1, 1]) for (let dz = -1; dz <= 1; dz++) s.set(cx + dx, 6, z + dz, cap);
      s.set(cx, 9, z, light ? 'end_rod[facing=up]' : 'soul_lantern[hanging=false,waterlogged=false]');
      for (let dx = -1; dx <= 1; dx++) s.set(cx + dx, 0, z + 2, light ? 'smooth_quartz' : 'polished_blackstone').set(cx + dx, 1, z + 1, light ? 'white_carpet' : 'black_carpet');
    };
    gate(C - 5, true); gate(C + 5, false);
    // the doorman on his carpet, his stand of umbrellas, two benches
    for (let z = Z - 4; z <= Z + 9; z++) s.set(C, 1, z, 'red_carpet');
    s.set(C, 0, Z - 5, 'polished_andesite').set(C, 1, Z - 5, 'chiseled_stone_bricks').set(C, 2, Z - 5, 'potted_white_tulip');
    for (const [x, f] of [[C - 1, 'east'], [C + 1, 'west']]) s.set(x, 1, Z - 5, x < C ? 'quartz_bricks' : 'polished_blackstone_bricks').set(x, 2, Z - 5, x < C ? 'white_candle[candles=4,lit=true,waterlogged=false]' : 'black_candle[candles=4,lit=true,waterlogged=false]');
    mob(s, C, 1, Z - 3, 'doorman');
    for (const x of [C - 6, C - 5]) s.set(x, 1, Z + 5, stair('smooth_quartz_stairs', 'south'));
    for (const x of [C + 5, C + 6]) s.set(x, 1, Z + 5, stair('polished_blackstone_stairs', 'south'));
    // a white tree and a black one, to the front so that they frame the gates and hide neither
    for (const x of [C - 7, C + 7]) s.set(x, 0, Z + 4, 'podzol');
    tree(s, r, C - 7, 1, Z + 4, 'birch_log', 'birch_leaves', 3, 1.8); tree(s, r, C + 7, 1, Z + 4, 'dark_oak_log', 'dark_oak_leaves', 3, 1.8);
    return E.finish(s, { base: 'grass_block' }).save('doors_of_light_and_dark/1');
  }

  // ---------------------------------------------------------------- War Historian, Repy
  // "an academic is trapped in a hanging cage next to a treasure chest ... furiously writing something": a war-broken watch
  // tower, its hoist beam run out over the yard with the cage on a chain. The cage hangs a step above the ground and its front
  // has a gap a hand wide open, so he can be seen and spoken to; the chest beside it is chained shut.
  function repyCage() {
    const r = rng(97), W = 19, D = 19, s = new Struct(W, 17, D);
    ground(s, 'grass_block');
    floorDisc(s, 10, 9, 7.5, (x, z, d) => (d < 5.5 || r.chance(0.6) ? r.pick(['coarse_dirt', 'gravel', 'coarse_dirt', 'cobblestone', 'dirt_path']) : null));
    const brick = mix(r, ['stone_bricks', 6], ['mossy_stone_bricks', 3], ['cracked_stone_bricks', 3], ['cobblestone', 1]);
    // the tower: 7x7, whole at the back, broken down towards the front corner
    const x0 = 2, x1 = 8, z0 = 2, z1 = 8;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const wall = x === x0 || x === x1 || z === z0 || z === z1, corner = (x === x0 || x === x1) && (z === z0 || z === z1);
      s.set(x, 0, z, 'cobblestone');
      if (!wall) continue;
      const h = Math.max(corner ? 3 : 1, Math.round(13 - (z - z0) * 1.55 - (x === x0 ? (z - z0) * 0.5 : 0) + r() * 1.6));
      for (let y = 1; y <= h; y++) s.set(x, y, z, brick());
      if (h < 12) s.set(x, h + 1, z, r.chance(0.5) ? 'stone_brick_slab[type=bottom,waterlogged=false]' : 'air');
    }
    for (const x of [x0 + 2, x1 - 2]) for (let y = 4; y <= 5; y++) s.set(x, y, z0, 'air');
    for (let y = 1; y <= 3; y++) s.set(x0 + 3, y, z1, 'air');
    for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z <= z0 + 3; z++) if (r.chance(0.85)) s.set(x, 6, z, r.chance(0.7) ? 'spruce_planks' : 'spruce_slab[type=top,waterlogged=false]');
    for (let y = 1; y <= 6; y++) s.set(x1 - 1, y, z0 + 1, 'ladder[facing=south,waterlogged=false]');
    for (const [x, z] of [[x1 - 1, z0 + 1]]) for (let y = 1; y <= 6; y++) if (free(s.get(x, y, z - 1))) s.set(x, y, z - 1, brick());
    // the beam: from inside the tower out over the yard, braced against the wall
    for (let x = x1 - 3; x <= 13; x++) s.set(x, 9, z0 + 2, log('stripped_spruce_log', 'x'));
    for (let y = 1; y <= 9; y++) if (free(s.get(x1, y, z0 + 2))) s.set(x1, y, z0 + 2, brick());
    s.set(x1 + 1, 8, z0 + 2, stair('spruce_stairs', 'west', 'top')).set(x1 + 1, 7, z0 + 2, 'spruce_fence');
    // the cage: floor, corner bars, a gap in the middle of the front, a lid on the chain
    const cx = 12, cz = z0 + 2;
    for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) {
      s.set(x, 1, z, 'spruce_slab[type=top,waterlogged=false]').set(x, 5, z, x === cx && z === cz ? 'spruce_planks' : 'spruce_slab[type=bottom,waterlogged=false]');
      if ((x !== cx || z !== cz) && !(x === cx && z === cz + 1)) for (let y = 2; y <= 4; y++) s.set(x, y, z, 'iron_bars');
    }
    for (let y = 6; y <= 8; y++) s.set(cx, y, cz, 'iron_chain[axis=y,waterlogged=false]');
    mob(s, cx, 2, cz, 'repy');
    // what he has written, dropped through the bars; his bag, a lectern somebody dragged over
    for (const [x, z, it] of [[cx - 1, cz + 3, 'paper'], [cx + 1, cz + 2, 'paper'], [cx, cz + 4, 'writable_book'], [cx + 2, cz + 4, 'paper'], [cx - 2, cz + 2, 'feather']]) show(s, x, 1, z, 'up', it, { rot: r.int(0, 7) });
    s.set(cx + 3, 1, cz, 'lectern[facing=west,has_book=false,powered=false]').set(cx + 3, 1, cz + 1, 'bookshelf');
    // the treasure chest: on a plinth, a chain across, locked for good (the event gives what is in it)
    s.set(cx + 3, 1, cz + 4, 'chiseled_stone_bricks').set(cx + 4, 1, cz + 4, 'stone_bricks').set(cx + 2, 0, cz + 4, 'cobblestone');
    s.set(cx + 3, 2, cz + 4, 'chest[facing=west,type=single,waterlogged=false]', { id: 'minecraft:chest', lock: { items: 'minecraft:command_block' }, CustomName: { translate: 'sign.spirecraft.repy.chest' } });
    for (const z of [cz + 3, cz + 5]) s.set(cx + 3, 1, z, 'cobblestone_wall').set(cx + 3, 2, z, 'iron_chain[axis=z,waterlogged=false]');
    s.chest(x0 + 1, 1, z0 + 1, 'south', 'repy_records');
    // the old battle: a leaning standard, blades in the ground, bones, a broken cart
    post(s, 14, 1, 4, 13, 'spruce_fence'); s.set(14, 5, 13, 'red_banner[rotation=9]');
    for (const [x, z, it] of [[6, 12, 'iron_sword'], [9, 14, 'iron_axe'], [15, 10, 'bow'], [4, 14, 'shield']]) show(s, x, 1, z, 'up', it, { rot: r.int(0, 7) });
    s.set(7, 1, 13, 'skeleton_skull[rotation=5,powered=false]').set(13, 1, 15, 'bone_block[axis=x]').set(5, 1, 11, 'bone_block[axis=z]');
    for (let x = 3; x <= 5; x++) s.set(x, x === 5 ? 1 : 2, 16, 'spruce_slab[type=' + (x === 5 ? 'bottom' : 'top') + ',waterlogged=false]'); s.set(3, 1, 16, 'spruce_fence').set(4, 1, 17, 'spruce_trapdoor[facing=south,half=bottom,open=true,powered=false,waterlogged=false]');
    s.set(9, 1, 11, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]').set(8, 1, 11, log('spruce_log', 'z')).set(10, 1, 12, log('spruce_log', 'x'));
    lamp(s, 16, 7, { h: 2 });
    for (let i = 0; i < 60; i++) { const x = r.int(1, 9), z = r.int(1, 9), y = r.int(2, 10), f = r.pick(['north', 'south', 'east', 'west']), [dx, dz] = DIR[f]; if (free(s.get(x, y, z)) && /brick/.test(s.get(x + dx, y, z + dz) || '')) s.set(x, y, z, `vine[${f}=true]`); }
    plants(s, r, 40, ['short_grass', 'fern', 'poppy', 'bush', 'leaf_litter[facing=south,segment_amount=3]'], {});
    return E.finish(s, { base: 'grass_block' }).save('repy_cage/1');
  }

  // ---------------------------------------------------------------- Tinker Time
  // "an endless sea of corpses ... a mad scientist scavenging for various scraps ... my next atrocity device": a brick and
  // copper workshop with one corner blown out, a lightning tower, a yard of scrap and bones, a copper giant half built.
  function tinkerWorkshop() {
    const r = rng(101), W = 23, D = 21, s = new Struct(W, 20, D), x0 = 3, x1 = 13, z0 = 3, z1 = 10;
    ground(s, 'grass_block');
    floorDisc(s, 11, 13, 9, (x, z, d) => (z > z1 && d < 6.5 + r() * 2 ? r.pick(['coarse_dirt', 'coarse_dirt', 'gravel', 'dirt_path']) : null));
    box(s, x0, 0, z0, x1, 0, z1, 'smooth_stone');
    walls(s, x0, z0, x1, z1, 1, 5, mix(r, ['bricks', 12], ['granite', 1]));
    for (const x of [x0, x0 + 5, x1]) for (const z of [z0, z1]) post(s, x, 1, 5, z, 'waxed_exposed_cut_copper');
    air(s, x0 + 1, 1, z0 + 1, x1 - 1, 5, z1 - 1);
    const copper = mix(r, ['waxed_cut_copper_stairs', 5], ['waxed_exposed_cut_copper_stairs', 4], ['waxed_weathered_cut_copper_stairs', 2]);
    gableRoof(s, x0, z0, x1, z1, 6, { axis: 'x', stair: 'waxed_exposed_cut_copper_stairs', slab: 'waxed_exposed_cut_copper_slab', wall: 'bricks', plate: 'waxed_exposed_cut_copper', eaves: 1, verge: 1 });
    s.forEach((x, y, z, st) => { if (/^waxed_exposed_cut_copper_stairs/.test(st)) s.set(x, y, z, st.replace('waxed_exposed_cut_copper_stairs', copper())); });
    for (const x of [x0 + 2, x0 + 3]) for (let y = 2; y <= 3; y++) s.set(x, y, z1, 'orange_stained_glass_pane');
    for (const z of [z0 + 2, z0 + 3, z0 + 5]) for (let y = 2; y <= 3; y++) s.set(x0, y, z, 'orange_stained_glass_pane');
    for (let x = x0 + 6; x <= x0 + 7; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z1, 'air');
    // the blast: the front right corner gone, soot round the hole, bricks thrown out over the yard
    s.forEach((x, y, z, st) => { const d = Math.hypot(x - x1, (y - 4) * 0.8, z - z1); if (free(st) || y < 1) return; if (d < 3.3 + r() * 0.7) s.set(x, y, z, 'air'); else if (d < 4.7 && /brick|granite|copper/.test(st) && !/stairs|slab/.test(st) && r.chance(0.6)) s.set(x, y, z, r.pick(['blackstone', 'polished_blackstone_bricks', 'cracked_polished_blackstone_bricks'])); });
    for (const [x, z, st] of [[x1 + 1, z1 + 1, 'bricks'], [x1 + 2, z1, 'brick_slab[type=bottom,waterlogged=false]'], [x1, z1 + 2, 'brick_slab[type=bottom,waterlogged=false]'], [x1 + 3, z1 + 2, 'brick_wall'], [x1 - 1, z1 - 1, 'brick_slab[type=bottom,waterlogged=false]']]) s.set(x, 1, z, st);
    floorDisc(s, x1, z1, 2.6, (x, z) => (x > x1 || z > z1 ? (r.chance(0.6) ? 'black_concrete_powder' : 'coarse_dirt') : 'blackstone'));
    // the lightning tower: a copper lattice on the back corner, bulbs glowing up its middle, the rod on top
    for (let y = 1; y <= 14; y++) for (let dx = 0; dx <= 2; dx++) for (let dz = 0; dz <= 2; dz++) {
      const x = x0 + dx, z = z0 + dz, corner = dx !== 1 && dz !== 1, mid = dx === 1 && dz === 1;
      if (y <= 9 && !(y > 5 && (corner || mid)) && !(y === 6 || y === 9)) { if (y > 5) s.set(x, y, z, 'waxed_exposed_copper_grate[waterlogged=false]'); continue; }
      if (y > 5) s.set(x, y, z, y === 14 ? (mid ? 'waxed_copper_block' : 'waxed_exposed_cut_copper_slab[type=bottom,waterlogged=false]') : mid ? (y % 3 === 1 ? 'waxed_copper_bulb[lit=true,powered=false]' : 'waxed_copper_block') : corner ? 'waxed_exposed_copper' : y % 4 === 2 ? 'waxed_exposed_copper_trapdoor[facing=north,half=top,open=false,powered=false,waterlogged=false]' : 'waxed_exposed_copper_bars');
    }
    for (let y = 15; y <= 16; y++) s.set(x0 + 1, y, z0 + 1, y === 15 ? 'waxed_copper_block' : 'lightning_rod[facing=up,powered=false,waterlogged=false]');
    // inside: benches, parts, the crafter, a caged bulb over the work table
    s.set(x0 + 3, 1, z0 + 1, 'crafter[orientation=south_up,crafting=false,triggered=false]').set(x0 + 4, 1, z0 + 1, 'smithing_table').set(x0 + 5, 1, z0 + 1, 'grindstone[face=floor,facing=south]').set(x0 + 6, 1, z0 + 1, 'blast_furnace[facing=south,lit=true]').set(x0 + 7, 1, z0 + 1, 'waxed_copper_bulb[lit=true,powered=false]').set(x0 + 8, 1, z0 + 1, 'piston[facing=up,extended=false]').set(x0 + 9, 1, z0 + 1, 'observer[facing=west,powered=false]');
    for (const [x, it] of [[x0 + 4, 'iron_pickaxe'], [x0 + 5, 'shears'], [x0 + 7, 'copper_axe'], [x0 + 8, 'redstone']]) show(s, x, 3, z0 + 1, 'south', it, { rot: 1 });
    s.set(x0 + 1, 1, z1 - 2, 'cartography_table').set(x0 + 1, 1, z1 - 1, 'brewing_stand[has_bottle_0=true,has_bottle_1=false,has_bottle_2=true]'); s.chest(x0 + 1, 1, z1 - 3, 'east', 'tinker_parts');
    for (const x of [x0 + 5, x0 + 6, x0 + 7]) s.set(x, 1, z0 + 4, 'waxed_cut_copper_slab[type=top,waterlogged=false]'); show(s, x0 + 5, 2, z0 + 4, 'up', 'comparator'); show(s, x0 + 7, 2, z0 + 4, 'up', 'clock');
    for (let x = x0 + 1; x <= x0 + 8; x++) s.set(x, 6, z0 + 4, log('stripped_spruce_log', 'x'));
    hang(s, x0 + 6, 6, z0 + 4, 1, 'copper_lantern', 'copper_chain'); hang(s, x0 + 3, 6, z0 + 4, 0, 'copper_lantern', 'copper_chain');
    mob(s, x0 + 6, 1, z0 + 5, 'tinker');
    // the half-built giant: legs, a hollow chest with its heart lit, one arm, no head yet, in its scaffold
    const gx = 18, gz = 13;
    for (const dx of [-1, 1]) for (let y = 1; y <= 3; y++) s.set(gx + dx, y, gz, y === 1 ? 'waxed_exposed_cut_copper' : 'waxed_copper_block');
    for (let dx = -1; dx <= 1; dx++) for (let y = 4; y <= 7; y++) for (let dz = 0; dz <= 1; dz++) s.set(gx + dx, y, gz - dz, dx === 0 && dz === 0 && y === 6 ? 'waxed_copper_bulb[lit=true,powered=false]' : y === 5 && dx ? 'waxed_exposed_copper_grate[waterlogged=false]' : (dx + y) % 2 ? 'waxed_exposed_copper' : 'waxed_copper_block');
    for (let y = 4; y <= 7; y++) s.set(gx - 2, y, gz, y === 4 ? 'waxed_exposed_chiseled_copper' : 'waxed_exposed_copper');
    s.set(gx + 2, 7, gz, 'waxed_exposed_copper').set(gx + 2, 6, gz, 'waxed_copper_chain[axis=y,waterlogged=false]').set(gx, 8, gz, 'waxed_lightning_rod[facing=up,powered=false,waterlogged=false]');
    for (let y = 1; y <= 7; y++) s.set(gx + 3, y, gz - 1, 'scaffolding[bottom=false,distance=0,waterlogged=false]'); s.set(gx + 2, 7, gz - 1, 'scaffolding[bottom=true,distance=1,waterlogged=false]');
    for (const [x, z, p] of [[gx - 3, gz + 2, 'sitting'], [gx + 1, gz + 3, 'star']]) s.set(x, 1, z, `waxed_exposed_copper_golem_statue[facing=west,copper_golem_pose=${p},waterlogged=false]`);
    // scrap and bones
    for (const [cx, cz, h] of [[3, 14, 3], [6, 17, 2], [15, 18, 2]]) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { const t = Math.round(h - Math.hypot(dx, dz) * 1.1 + r() * 0.9); for (let y = 1; y <= t; y++) if (cx + dx >= 0) s.set(cx + dx, y, cz + dz, r.pick(['spirecraft:junk_block', 'spirecraft:junk_block', 'waxed_weathered_copper', 'raw_iron_block'].slice(0, 3))); }
    for (const [x, z, a] of [[9, 16, 'x'], [10, 16, 'x'], [12, 14, 'z'], [8, 19, 'z']]) s.set(x, 1, z, `bone_block[axis=${a}]`);
    s.set(11, 1, 17, 'skeleton_skull[rotation=2,powered=false]').set(5, 1, 13, 'skeleton_skull[rotation=11,powered=false]').set(13, 1, 16, 'chipped_anvil[facing=north]');
    lamp(s, 8, 13, { fence: 'spruce_fence', h: 2, lantern: 'copper_lantern' });
    plants(s, r, 40, ['short_grass', 'bush', 'dandelion', 'short_dry_grass'], {});
    return E.finish(s, { base: 'grass_block' }).save('tinker_workshop/1');
  }

  loot('ranwid_clutter', [{ rolls: [3, 5], items: [['glass_bottle', 6, 1, 3], ['string', 5, 1, 4], ['candle', 4, 1, 2], ['book', 4, 1, 2], ['emerald', 3, 1, 3], ['spirecraft:pebble', 4, 1, 3], ['clock', 1], ['compass', 1]] }]);
  loot('repy_records', [{ rolls: [3, 5], items: [['paper', 8, 2, 6], ['book', 6, 1, 3], ['writable_book', 2], ['map', 3], ['iron_sword', 2], ['arrow', 4, 3, 9], ['emerald', 3, 1, 4]] }]);
  loot('tinker_parts', [{ rolls: [3, 6], items: [['redstone', 8, 2, 8], ['copper_ingot', 8, 1, 5], ['iron_nugget', 6, 3, 9], ['repeater', 3, 1, 2], ['comparator', 2], ['piston', 2], ['spirecraft:tungsten_ingot', 1]] }]);

  const OVERGROWTH = ['spirecraft:overgrowth', 'spirecraft:misty_overgrowth', 'spirecraft:mushroom_overgrowth'];
  site('tea_house', [teaHouse()], ['minecraft:cherry_grove', 'minecraft:meadow', 'minecraft:flower_forest', ...OVERGROWTH]);
  site('ranwid_hut', [ranwidHut()], ['minecraft:taiga', 'minecraft:snowy_taiga', 'minecraft:old_growth_spruce_taiga', 'minecraft:old_growth_pine_taiga', 'minecraft:snowy_plains']);
  site('relic_trader_tent', [relicTraderTent()], ['minecraft:desert', 'minecraft:savanna', 'minecraft:savanna_plateau', 'minecraft:badlands', 'minecraft:wooded_badlands']);
  site('wongo_stall', [wongoStall()], ['minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:savanna', 'minecraft:snowy_plains']);
  site('scriptorium', [scriptorium()], ['minecraft:swamp', 'minecraft:mangrove_swamp', 'spirecraft:beach_docks', 'spirecraft:stone_forest_docks'], { sink: 3, wet: 2 });
  site('fortune_tent', [fortuneTent()], ['minecraft:forest', 'minecraft:birch_forest', 'minecraft:flower_forest', ...OVERGROWTH]);
  site('conveyor_kitchen', [conveyorKitchen()], ['minecraft:plains', 'minecraft:savanna', 'minecraft:forest', 'minecraft:beach', 'spirecraft:beach_docks']);
  site('doors_of_light_and_dark', [doors()], ['minecraft:meadow', 'minecraft:plains', 'minecraft:windswept_hills', 'minecraft:snowy_plains']);
  site('repy_cage', [repyCage()], ['minecraft:forest', 'minecraft:old_growth_birch_forest', 'minecraft:taiga', 'minecraft:snowy_taiga', ...OVERGROWTH]);
  site('tinker_workshop', [tinkerWorkshop()], ['minecraft:plains', 'minecraft:savanna_plateau', 'minecraft:windswept_savanna', 'minecraft:meadow', 'minecraft:badlands']);
};
