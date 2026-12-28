// The STS2 event sites, second half: trials, bargains and curses (docs/design/ancients.md §4.5). Rebuilt 2026-12-28 after
// the original events' own descriptions. Every site holds its NPC (mob/EventNpc), facing the way in on +z, with a block to
// spare above it. y = 0 is the ground layer unless a site says otherwise (sink in site()).
const E = require('./event_kit');
const { K, DIR, free, mix, put, air, stair, log, post, show, sign, doubleDoor, gableRoof, path, plants, lamp, hang, tree, floorDisc, ground } = E;
const { box, walls, mob, banner } = K;

module.exports = function eventNpcs2({ Struct, rng, loot, site = () => {} }) {
  // ---------------------------------------------------------------- Battleworn Dummy
  // "it begins to rumble and fizzle and lights up brilliantly! TIME TO TRAIN!!!": a round sanded ring with a target painted on
  // it, a log palisade, straw targets, racks, a stand of benches either side, the factory's copper-roofed shed behind, and
  // water by the gate ("be sure to hydrate").
  function trainingYard() {
    const r = rng(211), W = 25, D = 26, C = 12, Z = 14, s = new Struct(W, 11, D);
    ground(s, 'grass_block');
    const sand = mix(r, ['sand', 6], ['coarse_dirt', 2], ['packed_mud', 1]);
    floorDisc(s, C, Z, 8.4, (x, z, d) => (d < 1.3 ? 'smooth_stone' : d < 2.4 ? 'red_terracotta' : d < 3.5 ? 'white_terracotta' : d < 4.5 ? 'red_terracotta' : sand()));
    // the palisade: a ring of posts with rails between, open at the gate, pennants on the taller ones
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const d = Math.hypot(x - C, z - Z); if (d > 8.4 && d <= 9.4 && !(z > Z && Math.abs(x - C) <= 1) && !(z < Z && Math.abs(x - C) <= 3)) s.set(x, 0, z, 'coarse_dirt').set(x, 1, z, 'oak_fence'); }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) * Math.PI / 6, x = Math.round(C + Math.sin(a) * 9), z = Math.round(Z + Math.cos(a) * 9); if (z < Z - 7 && Math.abs(x - C) <= 3) continue; post(s, x, 1, i % 2 ? 2 : 3, z, log('stripped_oak_log')); s.set(x, i % 2 ? 3 : 4, z, i % 2 ? 'lantern[hanging=false,waterlogged=false]' : `red_banner[rotation=${Math.round((8 - i * 16 / 12) + 32) % 16}]`); }
    for (const x of [C - 2, C + 2]) { post(s, x, 1, 4, Z + 9, log('oak_log')); s.set(x, 0, Z + 9, 'cobblestone'); }
    for (let x = C - 2; x <= C + 2; x++) s.set(x, 5, Z + 9, log('stripped_oak_log', 'x'));
    for (const x of [C - 1, C + 1]) s.set(x, 4, Z + 9, 'lantern[hanging=true,waterlogged=false]');
    sign(s, C, 5, Z + 10, 'oak', 'south', ['sign.spirecraft.dummy.1', 'sign.spirecraft.dummy.2'], { color: 'red' });
    // straw targets at the back of the ring, a rack of blunted weapons on either side
    for (const [x, z] of [[C - 6, Z - 3], [C + 6, Z - 3], [C - 4, Z - 6], [C + 4, Z - 6]]) s.set(x, 1, z, 'hay_block[axis=y]').set(x, 2, z, 'target[power=0]').set(x, 1, z - 1, 'hay_block[axis=x]');
    for (const [x, f, its] of [[C - 7, 'east', ['wooden_sword', 'stone_axe', 'shield']], [C + 7, 'west', ['iron_sword', 'bow', 'trident']]]) for (let k = 0; k < 3; k++) { const z = Z + k; s.set(x, 1, z, 'spruce_planks').set(x, 2, z, 'spruce_planks').set(x, 3, z, 'spruce_slab[type=bottom,waterlogged=false]'); show(s, x + DIR[f][0], 2, z, f, its[k], { rot: 1 }); }
    // the benches: two rows on each side outside the rail
    for (const [x, f] of [[1, 'west'], [2, 'west'], [W - 2, 'east'], [W - 3, 'east']]) for (let z = Z - 3; z <= Z + 3; z++) { const back = x === 1 || x === W - 2; if (back) s.set(x, 1, z, 'spruce_planks'); s.set(x, back ? 2 : 1, z, stair('spruce_stairs', f)); }
    // the factory shed: brick posts, a hipped copper roof, bench, forge, spare parts
    box(s, C - 4, 0, 1, C + 4, 0, 5, 'smooth_stone');
    walls(s, C - 4, 1, C + 4, 5, 1, 3, 'bricks'); air(s, C - 3, 1, 2, C + 3, 3, 4); air(s, C - 3, 1, 5, C + 3, 3, 5);
    for (const x of [C - 4, C, C + 4]) { post(s, x, 1, 3, 5, 'waxed_cut_copper'); }
    for (const x of [C - 4, C + 4]) s.set(x, 2, 3, 'glass_pane');
    E.hipRoof(s, C - 4, 1, C + 4, 5, 4, { stair: 'waxed_cut_copper_stairs', slab: 'waxed_cut_copper_slab', block: 'waxed_cut_copper', plate: 'waxed_cut_copper', eaves: 1, ridge: 'waxed_cut_copper' });
    s.set(C - 3, 1, 2, 'blast_furnace[facing=south,lit=true]').set(C - 2, 1, 2, 'smithing_table').set(C - 1, 1, 2, 'chipped_anvil[facing=east]').set(C + 1, 1, 2, 'barrel[facing=south,open=false]').set(C + 2, 1, 2, 'barrel[facing=up,open=false]').set(C + 3, 1, 2, 'waxed_copper_block').set(C + 3, 2, 2, 'waxed_copper_bulb[lit=true,powered=false]');
    show(s, C - 2, 3, 2, 'south', 'iron_ingot'); show(s, C + 1, 3, 2, 'south', 'potion');
    s.set(C + 2, 2, 2, 'waxed_copper_golem_statue[facing=south,copper_golem_pose=running,waterlogged=false]');
    // water by the gate
    for (const x of [C - 4, C + 4]) s.set(x, 1, Z + 10, 'water_cauldron[level=3]').set(x + Math.sign(x - C), 1, Z + 10, 'barrel[facing=up,open=true]');
    sign(s, C + 3, 1, Z + 10, 'oak', 0, ['sign.spirecraft.dummy.water.1', 'sign.spirecraft.dummy.water.2'], { color: 'blue' });
    mob(s, C, 1, Z, 'dummy');
    plants(s, r, 50, ['short_grass', 'short_grass', 'dandelion', 'bush'], { keep: (x, z) => Math.hypot(x - C, z - Z) > 9.5 && z > 6 });
    return E.finish(s, { base: 'grass_block' }).save('training_yard/1');
  }

  // ---------------------------------------------------------------- The Trial
  // "a line of people entering a massive building ... under a golden archway, horns blare, confetti explodes, and streamers
  // glide down from the ceiling": a columned hall on a stepped base, a gold arch over the door, benches for the crowd, the
  // dock behind bars, the Arbiter's high desk under his banners, paper all over the floor.
  function courthouse() {
    const r = rng(223), W = 25, D = 33, C = 12, s = new Struct(W, 26, D), x0 = 4, x1 = 20, z0 = 3, z1 = 21, F = 1;
    ground(s, 'grass_block');
    // the base: two steps all round, the floor on it
    box(s, x0 - 2, 0, z0 - 2, x1 + 2, 0, z1 + 7, 'stone_bricks');
    box(s, x0 - 1, F, z0 - 1, x1 + 1, F, z1 + 5, 'polished_andesite');
    for (let x = x0 - 1; x <= x1 + 1; x++) s.set(x, F, z1 + 6, stair('polished_andesite_stairs', 'north'));
    for (let x = x0 - 1; x <= x1 + 1; x++) s.set(x, F, z0 - 2, 'air');
    box(s, x0 + 1, F, z0 + 1, x1 - 1, F, z1 - 1, (x, y, z) => ((x + z) % 2 ? 'polished_andesite' : 'polished_diorite'));
    // walls with pilasters, tall amber windows, a cornice under the eaves
    const wall = mix(r, ['stone_bricks', 14], ['cracked_stone_bricks', 1]);
    walls(s, x0, z0, x1, z1, 2, 10, wall);
    walls(s, x0, z0, x1, z1, 2, 2, 'polished_andesite');
    for (let z = z0; z <= z1; z += 3) for (const [x, f] of [[x0 - 1, 'east'], [x1 + 1, 'west']]) { for (let y = 2; y <= 9; y++) s.set(x, y, z, y === 2 || y === 9 ? 'chiseled_stone_bricks' : 'polished_andesite'); s.set(x, 10, z, stair('stone_brick_stairs', f, 'top')); }
    for (let z = z0 + 1; z < z1; z++) if ((z - z0) % 3) for (const x of [x0, x1]) for (let y = 4; y <= 8; y++) s.set(x, y, z, y === 8 ? 'orange_stained_glass_pane' : 'yellow_stained_glass_pane');
    air(s, x0 + 1, 2, z0 + 1, x1 - 1, 10, z1 - 1);
    // one long roof over hall and porch; the pediment with the scales of the court
    gableRoof(s, x0, z0, x1, z1 + 4, 11, { axis: 'z', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', wall: 'stone_bricks', plate: 'chiseled_stone_bricks', trim: 'polished_andesite_stairs', eaves: 2, verge: 1, ridge: 'polished_andesite' });
    const zf = z1 + 4;
    for (let x = x0; x <= x1; x++) s.set(x, 10, zf, 'smooth_quartz').set(x, 11, zf, 'smooth_quartz').set(x, 10, zf - 1, 'smooth_quartz').set(x, 10, zf - 2, 'smooth_quartz').set(x, 10, zf - 3, 'smooth_quartz');
    for (const [dx, y] of [[0, 13], [0, 14], [0, 15], [0, 16], [-1, 16], [1, 16], [-2, 16], [2, 16], [-3, 16], [3, 16], [-3, 15], [3, 15], [-4, 14], [-3, 14], [-2, 14], [4, 14], [3, 14], [2, 14], [-1, 13], [1, 13]]) if (y < 20 - Math.abs(dx)) s.set(C + dx, y, zf, 'honeycomb_block');
    // the porch: six quartz columns
    for (const x of [x0, x0 + 3, C - 2, C + 2, x1 - 3, x1]) { s.set(x, 2, zf, 'chiseled_quartz_block'); for (let y = 3; y <= 8; y++) s.set(x, y, zf, 'quartz_pillar[axis=y]'); s.set(x, 9, zf, 'chiseled_quartz_block'); }
    // the golden arch and the door under it
    for (let x = C - 2; x <= C + 2; x++) for (let y = 2; y <= 7; y++) { const in3 = Math.abs(x - C) <= 1; if (in3 && y <= 5) s.set(x, y, z1, 'air'); else s.set(x, y, z1, y === 7 && Math.abs(x - C) === 2 ? 'stone_bricks' : 'honeycomb_block'); }
    for (const x of [C - 2, C + 2]) s.set(x, 3, z1 + 1, 'lantern[hanging=false,waterlogged=false]').set(x, 2, z1 + 1, 'polished_andesite');
    for (const [x, c] of [[x0 + 2, 'red'], [x1 - 2, 'red'], [x0 + 4, 'yellow'], [x1 - 4, 'yellow']]) banner(s, x, 8, z1 + 1, c, 'south');
    // inside: roof beams with streamers, lights on chains
    for (const z of [z0 + 5, z0 + 9, z0 + 13]) {
      for (let x = x0 + 1; x < x1; x++) s.set(x, 10, z, log('stripped_dark_oak_log', 'x'));
      ['red', 'yellow', 'light_blue', 'white', 'lime', 'orange', 'magenta'].forEach((c, i) => banner(s, x0 + 2 + i * 2, 10, z + 1, c, 'south'));
      for (const x of [C - 4, C + 4]) hang(s, x, 10, z, 2);
    }
    // the Arbiter: a platform, the high desk before him, the great chair and the court's banners behind
    for (let x = C - 4; x <= C + 4; x++) for (let z = z0 + 1; z <= z0 + 2; z++) s.set(x, 2, z, 'dark_oak_planks');
    for (let x = C - 4; x <= C + 4; x++) for (let y = 2; y <= 3; y++) s.set(x, y, z0 + 3, y === 2 ? log('dark_oak_log') : x % 2 ? 'dark_oak_planks' : log('stripped_dark_oak_log', 'x'));
    for (const x of [C - 4, C + 4]) s.set(x, 4, z0 + 3, 'lantern[hanging=false,waterlogged=false]');
    show(s, C + 2, 4, z0 + 3, 'up', 'writable_book'); show(s, C - 2, 4, z0 + 3, 'up', 'feather');
    for (const x of [C - 1, C + 1]) for (let y = 3; y <= 6; y++) s.set(x, y, z0 + 1, y === 6 ? 'dark_oak_slab[type=bottom,waterlogged=false]' : log('stripped_dark_oak_log'));
    s.set(C, 6, z0 + 1, 'honeycomb_block').set(C, 7, z0 + 1, 'dark_oak_slab[type=bottom,waterlogged=false]');
    for (const [x, c] of [[C - 3, 'black'], [C + 3, 'black'], [C - 5, 'yellow'], [C + 5, 'yellow']]) banner(s, x, 8, z0 + 1, c, 'south');
    mob(s, C, 3, z0 + 2, 'judge');
    // the dock (left) and the witness stand (right)
    for (let x = x0 + 1; x <= x0 + 3; x++) for (let z = z0 + 5; z <= z0 + 7; z++) { s.set(x, 2, z, 'dark_oak_slab[type=bottom,waterlogged=false]'); if (x === x0 + 3 || z === z0 + 5 || z === z0 + 7) for (let y = 2; y <= 4; y++) if (!(z === z0 + 6 && y < 4 && x === x0 + 3)) s.set(x, y, z, 'iron_bars'); }
    for (const z of [z0 + 5, z0 + 6, z0 + 7]) s.set(x1 - 3, 2, z, z === z0 + 6 ? 'dark_oak_planks' : 'dark_oak_fence'); s.set(x1 - 2, 2, z0 + 5, 'dark_oak_fence').set(x1 - 1, 2, z0 + 5, 'dark_oak_fence');
    show(s, x1 - 3, 3, z0 + 6, 'up', 'book');
    // the rail and the crowd's benches, a red runner up the middle
    for (let x = x0 + 1; x < x1; x++) if (Math.abs(x - C) > 1) s.set(x, 2, z0 + 9, 'dark_oak_fence');
    for (const z of [z0 + 11, z0 + 13, z0 + 15]) for (let x = x0 + 2; x < x1 - 1; x++) if (Math.abs(x - C) > 1) s.set(x, 2, z, stair('dark_oak_stairs', 'south'));
    for (let z = z0 + 4; z <= z1 + 4; z++) s.set(C, 2, z, 'red_carpet');
    // the Decider's stand: a step up to the desk, to look the Arbiter in the eye (from the floor he is out of reach)
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 2, z0 + 4, 'dark_oak_planks').set(x, 2, z0 + 5, stair('dark_oak_stairs', 'north'));
    s.set(C, 3, z0 + 4, 'red_carpet');
    // confetti: petals and scraps of coloured paper
    const bits = ['pink_petals[facing=north,flower_amount=3]', 'wildflowers[facing=east,flower_amount=3]', 'pink_petals[facing=west,flower_amount=2]', 'wildflowers[facing=south,flower_amount=2]'];
    for (let i = 0; i < 80; i++) { const x = r.int(x0 + 1, x1 - 1), z = r.int(z0 + 4, z1 + 3); if (z !== z1 && free(s.get(x, 2, z))) { s.set(x, F, z, 'moss_block'); s.set(x, F, z, (x + z) % 2 ? 'polished_andesite' : 'polished_diorite'); if (r.chance(0.6)) s.set(x, 2, z, r.pick(['yellow_carpet', 'light_blue_carpet', 'lime_carpet', 'magenta_carpet', 'orange_carpet'])); } }
    for (let i = 0; i < 50; i++) { const x = r.int(1, W - 2), z = r.int(z1 + 7, D - 1); if (free(s.get(x, 1, z)) && s.get(x, 0, z) === 'grass_block' && Math.abs(x - C) > 1) s.set(x, 1, z, r.pick(bits)); }
    // the queue outside: rope posts, clipped trees either side of the steps
    for (const x of [C - 2, C + 2]) for (const z of [z1 + 8, z1 + 10]) s.set(x, 1, z, 'stone_brick_wall').set(x, 2, z, 'lantern[hanging=false,waterlogged=false]');
    for (const x of [x0 + 1, x1 - 1]) { s.set(x, 1, z1 + 9, log('oak_log')); for (let y = 2; y <= 4; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (y < 4 || !dx && !dz) s.set(x + dx, y, z1 + 9 + dz, y === 2 && !dx && !dz ? log('oak_log') : 'oak_leaves[persistent=true]'); }
    path(s, [[C, z1 + 8], [C, D - 1]], 3, mix(r, ['stone_bricks', 3], ['polished_andesite', 2], ['gravel', 1]));
    return E.finish(s, { base: 'grass_block' }).save('courthouse/1');
  }

  // ---------------------------------------------------------------- Museum of Torture
  // "a small but elaborate museum ... the door you came through is locked tight ... the attendant gleefully staring": a tall
  // narrow deepslate gallery with red lancets and a spired porch; a carpet down the middle, eight alcoves of instruments
  // roped off with chains, the curator waiting at the far end.
  function museum() {
    const r = rng(227), W = 21, D = 31, C = 10, s = new Struct(W, 25, D), x0 = 3, x1 = 17, z0 = 3, z1 = 23;
    ground(s, 'podzol');
    box(s, x0 - 1, 0, z0 - 1, x1 + 1, 0, z1 + 3, 'cobbled_deepslate');
    box(s, x0, 0, z0, x1, 0, z1, (x, y, z) => ((x + z) % 2 ? 'polished_deepslate' : 'deepslate_tiles'));
    const wall = mix(r, ['deepslate_bricks', 10], ['cracked_deepslate_bricks', 2], ['cobbled_deepslate', 1]);
    walls(s, x0, z0, x1, z1, 1, 9, wall);
    for (let z = z0; z <= z1; z += 4) for (const [x, f, out] of [[x0 - 1, 'east', -1], [x1 + 1, 'west', 1]]) { for (let y = 1; y <= 8; y++) s.set(x, y, z, y % 4 === 0 ? 'chiseled_deepslate' : 'polished_deepslate'); s.set(x, 9, z, stair('deepslate_tile_stairs', f)); s.set(x + out, 1, z, 'polished_deepslate').set(x + out, 2, z, 'polished_deepslate').set(x + out, 3, z, stair('deepslate_tile_stairs', f)); }
    for (let z = z0 + 2; z < z1; z += 4) for (const x of [x0, x1]) for (let y = 4; y <= 7; y++) s.set(x, y, z, 'red_stained_glass_pane');
    for (const [dx, y0, y1] of [[-1, 4, 7], [0, 4, 8], [1, 4, 7]]) for (let y = y0; y <= y1; y++) s.set(C + dx, y, z0, 'red_stained_glass_pane');
    air(s, x0 + 1, 1, z0 + 1, x1 - 1, 9, z1 - 1);
    gableRoof(s, x0, z0, x1, z1, 10, { axis: 'z', stair: 'deepslate_tile_stairs', slab: 'deepslate_tile_slab', wall, plate: 'polished_deepslate', trim: 'polished_deepslate_stairs', eaves: 1, verge: 1, ridge: 'deepslate_tiles' });
    // a ridge crest of spikes, a rose window over the door
    for (let z = z0; z <= z1; z += 2) s.set(C, 19, z, 'deepslate_brick_wall');
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) s.set(C + dx, 12 + dy, z1, 'red_stained_glass');
    // the porch: a steep little gable on two pillars, iron-barred lights, heavy doors
    for (const x of [C - 2, C + 2]) { for (let y = 1; y <= 5; y++) s.set(x, y, z1 + 2, 'polished_deepslate').set(x, y, z1 + 1, y < 5 ? 'air' : 'polished_deepslate'); s.set(x, 4, z1 + 1, 'soul_lantern[hanging=true,waterlogged=false]'); }
    gableRoof(s, C - 2, z1 + 1, C + 2, z1 + 2, 6, { axis: 'z', stair: 'deepslate_tile_stairs', slab: 'deepslate_tile_slab', wall: 'deepslate_bricks', plate: 'polished_deepslate', eaves: 1, verge: 0, ridge: 'deepslate_tiles' });
    s.set(C, 10, z1 + 2, 'deepslate_brick_wall').set(C, 11, z1 + 2, 'iron_bars');
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 4; y++) s.set(x, y, z1, y <= 3 ? 'air' : 'chiseled_deepslate');
    for (const x of [C - 1, C + 1]) for (let y = 1; y <= 3; y++) s.set(x, y, z1, 'iron_bars');
    s.set(C, 3, z1, 'iron_bars');
    sign(s, C, 5, z1 + 3, 'dark_oak', 'south', ['sign.spirecraft.museum.1', 'sign.spirecraft.museum.2'], { color: 'red', glow: true });
    s.set(C, 5, z1 + 2, 'polished_deepslate').set(C - 1, 5, z1 + 2, 'polished_deepslate').set(C + 1, 5, z1 + 2, 'polished_deepslate');
    // the runner, the ropes, the lamps
    for (let z = z0 + 3; z <= z1 + 3; z++) for (const x of z > z1 - 1 ? [C] : [C - 1, C, C + 1]) s.set(x, 1, z, x === C ? 'red_carpet' : 'black_carpet');
    for (let z = z0 + 4; z < z1; z += 4) { for (let x = x0 + 1; x < x1; x++) s.set(x, 9, z, log('stripped_dark_oak_log', 'x')); hang(s, C, 9, z, 2, 'soul_lantern'); for (const x of [C - 3, C + 3]) s.set(x, 1, z, 'polished_blackstone_brick_wall').set(x, 2, z, 'polished_blackstone_brick_wall'); }
    for (let z = z0 + 1; z < z1; z++) for (const x of [C - 3, C + 3]) if (free(s.get(x, 2, z)) && z > z0 + 4) s.set(x, 2, z, 'iron_chain[axis=z,waterlogged=false]');
    for (let z = z0 + 4; z < z1; z += 4) for (const x of [C - 3, C + 3]) show(s, x, 3, z, 'up', 'paper');
    // the exhibits, left then right, from the door inwards
    const L = x0 + 1, R = x1 - 1, bay = i => z1 - 3 - i * 4, stand = (x, z, w = 3) => { for (let dx = 0; dx < w; dx++) for (let dz = -1; dz <= 1; dz++) s.set(x + (x < C ? dx : -dx), 1, z + dz, 'polished_blackstone_slab[type=bottom,waterlogged=false]'); };
    // the vice
    s.set(L, 1, bay(0), 'obsidian').set(L, 2, bay(0), 'piston[facing=down,extended=false]').set(L + 1, 1, bay(0), 'crying_obsidian').set(L, 1, bay(0) - 1, 'obsidian').set(L, 1, bay(0) + 1, 'obsidian').set(L, 3, bay(0), 'iron_trapdoor[facing=east,half=bottom,open=false,powered=false,waterlogged=false]');
    // the thumbscrew, very small, on a very big pedestal
    s.set(R, 1, bay(0), 'polished_blackstone').set(R - 1, 1, bay(0), 'polished_blackstone').set(R, 2, bay(0), 'chiseled_polished_blackstone').set(R - 1, 2, bay(0), 'polished_blackstone_slab[type=bottom,waterlogged=false]'); show(s, R, 3, bay(0), 'up', 'tripwire_hook', { glow: true });
    // the collar on its chains
    for (let y = 8; y >= 4; y--) s.set(L, y, bay(1), 'iron_chain[axis=y,waterlogged=false]'); s.set(L, 3, bay(1), 'heavy_core[waterlogged=false]').set(L, 9, bay(1), 'polished_deepslate'); stand(L, bay(1), 2); show(s, L, 2, bay(1), 'up', 'lead');
    // the iron maiden, ajar
    for (let y = 1; y <= 3; y++) s.set(R, y, bay(1), y === 3 ? 'polished_deepslate_slab[type=bottom,waterlogged=false]' : 'cobweb').set(R, y, bay(1) - 1, y === 3 ? 'polished_deepslate_slab[type=bottom,waterlogged=false]' : 'polished_deepslate').set(R, y, bay(1) + 1, y === 3 ? 'polished_deepslate_slab[type=bottom,waterlogged=false]' : 'polished_deepslate');
    for (let y = 1; y <= 2; y++) s.set(R - 1, y, bay(1) + 1, 'iron_trapdoor[facing=north,half=bottom,open=true,powered=false,waterlogged=false]');
    // the blade
    for (const dz of [-1, 1]) post(s, L, 1, 5, bay(2) + dz, log('stripped_dark_oak_log')); s.set(L, 5, bay(2), log('stripped_dark_oak_log', 'z')).set(L, 4, bay(2), 'iron_trapdoor[facing=east,half=top,open=true,powered=false,waterlogged=false]').set(L, 1, bay(2), 'dark_oak_slab[type=bottom,waterlogged=false]').set(L + 1, 1, bay(2), 'cauldron');
    // the rack
    for (let dz = -1; dz <= 1; dz++) s.set(R - 1, 1, bay(2) + dz, 'spruce_slab[type=top,waterlogged=false]').set(R, 1, bay(2) + dz, 'spruce_slab[type=top,waterlogged=false]'); s.set(R, 2, bay(2) - 1, 'iron_chain[axis=x,waterlogged=false]').set(R, 2, bay(2) + 1, 'iron_chain[axis=x,waterlogged=false]').set(R, 2, bay(2), 'skeleton_skull[rotation=12,powered=false]');
    // the stocks
    s.set(L, 1, bay(3) - 1, 'dark_oak_fence').set(L, 1, bay(3) + 1, 'dark_oak_fence').set(L, 2, bay(3) - 1, 'dark_oak_fence').set(L, 2, bay(3) + 1, 'dark_oak_fence').set(L, 2, bay(3), 'dark_oak_fence_gate[facing=east,in_wall=false,open=false,powered=false]').set(L, 1, bay(3), stair('dark_oak_stairs', 'west'));
    // the cage
    for (let dz = -1; dz <= 1; dz++) for (let y = 1; y <= 3; y++) { s.set(R - 1, y, bay(3) + dz, 'iron_bars'); if (dz) s.set(R, y, bay(3) + dz, 'iron_bars'); } s.set(R, 1, bay(3), 'bone_block[axis=y]').set(R, 2, bay(3), 'skeleton_skull[rotation=4,powered=false]');
    // the curator by his ledger
    for (let x = C - 2; x <= C + 2; x++) for (let z = z0 + 1; z <= z0 + 2; z++) s.set(x, 1, z, 'polished_blackstone_slab[type=double,waterlogged=false]');
    for (let x = C - 2; x <= C + 2; x++) s.set(x, 1, z0 + 3, stair('polished_blackstone_stairs', 'north'));
    s.set(C - 2, 2, z0 + 2, 'lectern[facing=south,has_book=false,powered=false]').set(C + 2, 2, z0 + 2, 'chiseled_bookshelf[facing=south,slot_0_occupied=true,slot_1_occupied=true,slot_2_occupied=true,slot_3_occupied=false,slot_4_occupied=true,slot_5_occupied=true]').set(C - 2, 2, z0 + 1, 'black_candle[candles=4,lit=true,waterlogged=false]').set(C + 2, 3, z0 + 2, 'black_candle[candles=3,lit=true,waterlogged=false]');
    mob(s, C, 2, z0 + 2, 'curator');
    // the garden: iron railings, a gravel drive, dead trees
    for (let x = 0; x < W; x++) if (Math.abs(x - C) > 2) s.set(x, 1, D - 2, x % 4 === 0 ? 'polished_deepslate_wall' : 'iron_bars');
    for (const x of [C - 3, C + 3]) s.set(x, 1, D - 2, 'polished_deepslate').set(x, 2, D - 2, 'polished_deepslate').set(x, 3, D - 2, 'soul_lantern[hanging=false,waterlogged=false]');
    path(s, [[C, z1 + 4], [C, D - 1]], 3, mix(r, ['gravel', 3], ['cobbled_deepslate', 1], ['coarse_dirt', 1]));
    for (const [x, z, h] of [[2, z1 + 4, 5], [W - 3, z1 + 5, 4]]) { post(s, x, 1, h, z, log('dark_oak_wood')); s.set(x + 1, h - 1, z, log('dark_oak_wood', 'x')).set(x - 1, h, z, log('dark_oak_wood', 'x')).set(x, h, z + 1, log('dark_oak_wood', 'z')); }
    plants(s, r, 50, ['fern', 'dead_bush', 'brown_mushroom', 'leaf_litter[facing=west,segment_amount=4]', 'leaf_litter[facing=north,segment_amount=2]'], { keep: (x, z) => z > z1 + 3 || x < x0 - 2 || x > x1 + 2 });
    return E.finish(s, { base: 'podzol' }).save('museum_of_torture/1');
  }

  // ---------------------------------------------------------------- Bugslayer
  // "a Mighty Rugged Warrior-Man fighting beside you ... while stepping on a giant bug": a jungle clearing mostly filled by the
  // beetle he has just finished - long horn, six legs, one wing case knocked open over its glassy wings - and his camp beside
  // it: hammock, smoking rack, trophy posts, a stake fence.
  function bugCamp() {
    const r = rng(229), W = 25, D = 23, s = new Struct(W, 13, D);
    ground(s, 'grass_block');
    floorDisc(s, 11, 13, 8.5, (x, z, d) => (d < 6 + r() * 2.5 ? r.pick(['coarse_dirt', 'coarse_dirt', 'packed_mud', 'podzol', 'rooted_dirt']) : null));
    // the beetle: lying along z, head to the front; a domed body in dark plates with a seam down the back
    const bx = 17, bz = 9, RX = 3.8, RZ = 5.4, RY = 3.9;
    for (let x = bx - 5; x <= bx + 5; x++) for (let z = bz - 6; z <= bz + 6; z++) for (let y = 1; y <= 5; y++) {
      const e = ((x - bx) / RX) ** 2 + ((z - bz) / RZ) ** 2 + ((y - 0.6) / RY) ** 2;
      if (e > 1.02) continue;
      const seam = x === bx && z < bz + 2, collar = z === bz + 2;
      s.set(x, y, z, seam ? 'black_terracotta' : collar ? 'polished_blackstone' : z > bz + 2 ? 'black_terracotta' : y === 1 ? 'brown_terracotta' : (z + bz) % 3 === 0 ? 'green_glazed_terracotta[facing=north]'.replace('_glazed', '') : 'green_concrete');
    }
    // the right wing case thrown open, the clear wing under it spread over the grass
    for (let k = 0; k < 4; k++) for (let z = bz - 4 + (k >> 1); z <= bz; z++) s.set(bx + 3 + (k >> 1), 4 + k, z, z % 3 === 0 ? 'green_terracotta' : 'green_concrete');
    for (let x = bx - 8; x <= bx - 4; x++) for (let z = bz - 4; z <= bz - 1; z++) if (Math.hypot(x - bx + 4, (z - bz + 2.5) * 1.6) < 4.3 && free(s.get(x, 1, z))) s.set(x, 1, z, 'light_gray_stained_glass_pane');
    // head, eyes, the horn curving up and forward
    for (let x = bx - 1; x <= bx + 1; x++) for (let z = bz + 5; z <= bz + 7; z++) for (let y = 1; y <= 3; y++) s.set(x, y, z, Math.abs(x - bx) === 1 && z === bz + 7 && y === 2 ? 'orange_terracotta' : 'polished_blackstone');
    for (const [y, z] of [[3, bz + 8], [4, bz + 9], [5, bz + 9], [6, bz + 10], [7, bz + 9]]) s.set(bx, y, z, 'polished_blackstone_bricks');
    for (const x of [bx - 1, bx + 1]) s.set(x, 1, bz + 8, 'polished_blackstone_brick_wall');
    // the legs: out from the flank and down
    for (const z of [bz - 3, bz, bz + 3]) for (const d of [-1, 1]) { const x = bx + d * 4; s.set(x, 2, z, 'polished_blackstone_brick_wall').set(x + d, 3, z, 'polished_blackstone_brick_wall').set(x + d, 2, z, 'polished_blackstone_brick_wall').set(x + d * 2, 1, z + 1, 'polished_blackstone_brick_wall').set(x + d * 2, 2, z, 'polished_blackstone_brick_wall').set(x + d, 1, z, 'air'); if (free(s.get(x, 1, z))) s.set(x, 1, z, 'air'); }
    for (const [x, y, z] of [[bx - 1, 4, bz - 1], [bx + 1, 4, bz + 1], [bx - 2, 3, bz + 3]]) show(s, x, y + 1, z, 'up', 'arrow', { rot: r.int(0, 7) });
    // the camp: fire and smoking rack, the hammock between two posts, stores, the can he is so proud of
    s.set(7, 1, 14, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    for (const x of [5, 9]) post(s, x, 1, 3, 14, 'jungle_fence'); for (let x = 5; x <= 9; x++) s.set(x, 4, 14, log('stripped_jungle_log', 'x'));
    for (const [x, it] of [[6, 'beef'], [7, 'spider_eye'], [8, 'rabbit']]) show(s, x, 4, 15, 'south', it, { rot: 1 });
    for (const [x, z, a] of [[6, 17, 'x'], [7, 17, 'x'], [4, 16, 'z'], [10, 16, 'z']]) s.set(x, 1, z, log('jungle_log', a));
    for (const x of [2, 7]) post(s, x, 1, 4, 8, log('jungle_log')); for (let x = 3; x <= 6; x++) s.set(x, x === 3 || x === 6 ? 3 : 2, 8, x === 3 || x === 6 ? 'jungle_fence' : 'white_wool'); s.set(6, 2, 8, 'white_wool').set(3, 2, 8, 'white_wool').set(4, 3, 8, 'brown_carpet').set(5, 3, 8, 'brown_carpet');
    for (let x = 1; x <= 8; x++) for (let z = 6; z <= 10; z++) { const y = 5 + (z < 8 ? z - 6 : 10 - z) * 0.5; s.set(x, Math.floor(y), z, `jungle_slab[type=${y % 1 ? 'top' : 'bottom'},waterlogged=false]`); }
    s.chest(3, 1, 11, 'south', 'bugslayer_camp'); s.set(4, 1, 11, 'barrel[facing=up,open=false]').set(4, 2, 11, 'brewing_stand[has_bottle_0=true,has_bottle_1=true,has_bottle_2=true]').set(5, 1, 11, 'barrel[facing=south,open=false]'); show(s, 5, 2, 11, 'up', 'splash_potion');
    // trophies on posts
    for (const [x, z, st] of [[3, 15, 'spirecraft:bug_carcass'], [5, 18, 'spirecraft:bug_carcass'], [14, 19, 'spirecraft:bug_carcass']]) { post(s, x, 1, 2, z, 'jungle_fence'); s.set(x, 3, z, st); }
    lamp(s, 13, 18, { fence: 'jungle_fence', h: 2, arm: 'west' });
    // stakes leaning round the back, bamboo and vines between
    for (let x = 1; x < W - 1; x += 2) if (x < 11) { const h = r.int(2, 4); post(s, x, 1, h, 3, log('stripped_jungle_log')); s.set(x, h + 1, 3, 'jungle_fence'); }
    for (const [x, z] of [[10, 4], [11, 5], [12, 3], [23, 17], [22, 19]]) { const h = r.int(4, 7); for (let y = 1; y <= h; y++) s.set(x, y, z, `bamboo[age=1,leaves=${y > h - 2 ? 'large' : 'none'},stage=1]`); }
    mob(s, 10, 1, 12, 'bugslayer');   // clear of the beetle's legs
    plants(s, r, 70, ['fern', 'large_fern', 'short_grass', 'bush', 'brown_mushroom', 'moss_carpet'], { keep: (x, z) => Math.hypot(x - 10, z - 13) > 2 });
    return E.finish(s, { base: 'grass_block' }).save('bugslayer_camp/1');
  }

  // ---------------------------------------------------------------- Spirit Grafter
  // "Above, a cocoon is shaking and wriggling ... The cocoon ignites!": a great tree split down the middle by lightning, its
  // heart still burning; one half holds a limb out over a scorched clearing, and from it, on chain and silk, the cocoon.
  function burntTree() {
    const r = rng(233), W = 25, D = 23, s = new Struct(W, 25, D), tx = 8, tz = 9, cx = 16, cz = 12;
    ground(s, 'grass_block');
    floorDisc(s, cx, cz, 6.8, (x, z, d) => (d < 4.6 + r() * 2 ? r.pick(d < 2 ? ['black_concrete_powder', 'coal_block', 'coarse_dirt'] : ['coarse_dirt', 'coarse_dirt', 'black_concrete_powder', 'gravel']) : null));
    floorDisc(s, tx, tz, 4.6, (x, z, d) => (r.chance(0.7) ? r.pick(['coarse_dirt', 'rooted_dirt', 'black_concrete_powder']) : null));
    const bark = mix(r, ['stripped_dark_oak_wood[axis=y]', 5], ['dark_oak_wood[axis=y]', 3], ['black_terracotta', 2]);
    const blob = (x, y, z, rad, st) => { for (let dx = -Math.ceil(rad); dx <= rad; dx++) for (let dy = -Math.ceil(rad); dy <= rad; dy++) for (let dz = -Math.ceil(rad); dz <= rad; dz++) if (Math.hypot(dx, dy, dz) <= rad + 0.15 && y + dy > 0) put(s, Math.round(x + dx), Math.round(y + dy), Math.round(z + dz), st); };
    const limb = (pts, r0, r1, st = bark) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6); for (let k = 0; k <= n; k++) { const t = k / n, u = (i + t) / (pts.length - 1); blob(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r0 + (r1 - r0) * u, st); } } };
    // the two halves, leaning apart from a shared foot, fire between them
    limb([[tx - 1, 1, tz], [tx - 1.6, 5, tz], [tx - 3, 9, tz - 0.6], [tx - 4.4, 13, tz - 1]], 1.7, 0.9);
    limb([[tx + 1, 1, tz], [tx + 1.8, 5, tz], [tx + 2.6, 9, tz + 0.6], [tx + 3.4, 14, tz + 1], [tx + 3.2, 18, tz + 1.4]], 1.8, 0.7);
    for (let y = 1; y <= 7; y++) for (const z of [tz, tz + 1]) for (const x of [tx, y > 4 ? tx : tx + 0]) s.set(x, y, z, y < 6 ? (y % 2 ? 'magma_block' : 'orange_terracotta') : 'air');
    s.set(tx, 6, tz, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    // roots
    for (const [dx, dz] of [[-4, 2], [-3, -3], [3, -3], [2, 4], [4, 1], [-1, 5]]) limb([[tx + dx * 0.3, 1, tz + dz * 0.3], [tx + dx, 0.7, tz + dz]], 0.9, 0.2);
    // the limb over the clearing, a stump of a branch on each half, twigs
    limb([[tx + 2.8, 11, tz + 0.8], [tx + 5, 13, tz + 1.8], [cx, 14, cz]], 0.9, 0.4);
    limb([[tx - 3.4, 10, tz - 0.6], [tx - 6, 12, tz + 1]], 0.7, 0.2); limb([[tx + 3.2, 16, tz + 1.2], [tx + 1, 19, tz + 3]], 0.6, 0.2); limb([[tx - 4.2, 12, tz - 1], [tx - 4, 16, tz - 3]], 0.5, 0.1); limb([[cx - 2, 13.6, cz - 1], [cx + 1, 16, cz - 3]], 0.4, 0.1);
    // chain and silk down to the cocoon (the spirit stands on air two above the ground)
    for (let y = 13; y >= 6; y--) s.set(cx, y, cz, 'iron_chain[axis=y,waterlogged=false]');
    s.set(cx, 5, cz, 'cobweb').set(cx, 13, cz, 'cobweb').set(cx + 1, 13, cz, 'cobweb').set(cx - 1, 6, cz, 'cobweb');
    mob(s, cx, 2, cz, 'spirit_grafter');
    // embers
    for (const [x, z] of [[cx - 3, cz + 2], [cx + 3, cz - 1], [cx + 1, cz + 4], [tx + 3, tz + 5]]) s.set(x, 1, z, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    for (const [x, z] of [[cx - 4, cz - 1], [cx + 4, cz + 2], [cx - 1, cz - 4]]) s.set(x, 0, z, 'magma_block');
    limb([[cx + 3, 1, cz + 5], [cx + 7, 1, cz + 3]], 0.5, 0.3); limb([[3, 1, 17], [7, 1, 19]], 0.5, 0.2);
    plants(s, r, 40, ['dead_bush', 'dead_bush', 'short_dry_grass', 'tall_dry_grass', 'short_grass'], { on: /^(grass_block|coarse_dirt|rooted_dirt)/, keep: (x, z) => Math.hypot(x - cx, z - cz) > 3 });
    return E.finish(s, { base: 'grass_block' }).save('burnt_tree/1');
  }

  // ---------------------------------------------------------------- Shrine of the Warlord
  // "A passageway in the floor takes you to an underground shrine devoted to a massive khimeric beast. Its massive frame looms
  // over 3 distinct artifacts. There's a plaque ... BECOME MIGHTY.": a ring of broken columns on the hill, a stair going
  // down through the middle of it, and at the foot of the stair Tanx in stone - lion, mane, wings, serpent tail - over three
  // altars. Ground layer: y = 13.
  function warlordShrine() {
    const r = rng(239), W = 25, L = 6, D = 25 + L, C = 12, G = 13, CZ = 17, s = new Struct(W, 24, D);   // L: the open floor before the altars
    const brick = mix(r, ['stone_bricks', 8], ['cracked_stone_bricks', 2], ['mossy_stone_bricks', 2], ['andesite', 1]);
    box(s, 0, G, 0, W - 1, G, D - 1, 'grass_block');
    // the hall: 19 x 25 inside solid walls, nine high
    box(s, 2, 0, 2, 22, G - 1, 22 + L, (x, y, z) => (y === 0 || y >= 11 || x === 2 || x === 22 || z === 2 || z === 22 + L ? brick() : 'air'));
    box(s, 3, 1, 3, 21, 1, 21 + L, (x, y, z) => ((x + z) % 2 ? 'polished_andesite' : Math.max(Math.abs(x - C), Math.abs(z - C)) % 4 === 0 ? 'chiseled_stone_bricks' : 'stone_bricks'));
    box(s, 3, 2, 3, 21, 10, 21 + L, 'air');
    for (const x of [5, 19]) for (const z of [8, 14, 20, 25]) { for (let y = 2; y <= 10; y++) s.set(x, y, z, y === 2 || y === 10 ? 'chiseled_stone_bricks' : 'polished_andesite'); for (const [d, f] of [[[1, 0], 'west'], [[-1, 0], 'east'], [[0, 1], 'north'], [[0, -1], 'south']]) { s.set(x + d[0], 10, z + d[1], stair('stone_brick_stairs', f, 'top')); s.set(x + d[0], 2, z + d[1], stair('stone_brick_stairs', f)); } }
    // the stair: from the ring down the middle of the hall towards the statue
    for (let k = 0; k <= 11; k++) {
      const z = 21 + L - k, y = G - k;
      for (let x = C - 1; x <= C + 1; x++) {
        s.set(x, y, z, stair('polished_andesite_stairs', 'south'));
        for (let yy = y - 1; yy >= Math.max(2, y - 2); yy--) s.set(x, yy, z, yy === y - 1 ? 'stone_bricks' : 'air');
        for (let yy = y + 1; yy <= Math.min(23, y + 4); yy++) s.set(x, yy, z, 'air');
      }
      for (const x of [C - 2, C + 2]) { if (y < 11 && y > 2) { s.set(x, y, z, 'stone_bricks').set(x, y + 1, z, 'stone_brick_wall'); } }
      if (y > 2) for (const x of [C - 2, C + 2]) if (k % 4 === 2) for (let yy = 2; yy < y; yy++) s.set(x, yy, z, brick());
    }
    for (let z = 14 + L; z <= 21 + L; z++) for (let x = C - 1; x <= C + 1; x++) for (let y = 11; y <= G; y++) if (y > G - (21 + L - z)) s.set(x, y, z, 'air');
    // braziers along the walls and at the foot of the stair
    for (const [x, z] of [[4, 5], [20, 5], [4, 17], [20, 17], [C - 4, 13], [C + 4, 13]]) s.set(x, 2, z, 'chiseled_stone_bricks').set(x, 3, z, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    for (const [x, z, f] of [[3, 11, 'east'], [3, 22, 'east'], [21, 11, 'west'], [21, 22, 'west']]) banner(s, x, 7, z, 'red', f);
    // Tanx: a plinth, legs, the great chest and shoulders, fists on hips, the mane like a sunflower round the maw, wings
    const hide = mix(r, ['polished_granite', 5], ['granite', 2]), mane = mix(r, ['yellow_terracotta', 3], ['smooth_sandstone', 1]), wing = mix(r, ['calcite', 4], ['polished_diorite', 1]);
    box(s, C - 5, 2, 3, C + 5, 2, 6, 'polished_blackstone_bricks'); for (let x = C - 5; x <= C + 5; x++) s.set(x, 2, 7, stair('polished_blackstone_brick_stairs', 'north'));
    for (const d of [-1, 1]) {
      box(s, C + d * 2 - (d < 0 ? 1 : 0), 3, 3, C + d * 2 + (d > 0 ? 1 : 0), 4, 4, hide);                                                  // legs
      s.set(C + d * 2, 3, 5, hide()).set(C + d * 3, 3, 5, hide());                                                                       // paws
      box(s, C + d * 4, 5, 3, C + d * 4, 7, 4, hide); s.set(C + d * 5, 6, 4, hide()).set(C + d * 4, 5, 5, hide()).set(C + d * 5, 7, 3, hide());   // arms
      for (const [dx, y0, y1] of [[5, 7, 9], [6, 6, 10], [7, 5, 10], [8, 5, 9]]) for (let y = y0; y <= y1; y++) if (free(s.get(C + d * dx, y, 3))) s.set(C + d * dx, y, 3, wing());
    }
    box(s, C - 3, 5, 3, C + 3, 7, 4, hide); box(s, C - 2, 5, 5, C + 2, 6, 5, mix(r, ['smooth_sandstone', 1])); s.set(C, 4, 4, hide()).set(C, 4, 3, hide()).set(C - 1, 4, 3, hide()).set(C + 1, 4, 3, hide());
    for (let x = C - 3; x <= C + 3; x++) for (let y = 6; y <= 10; y++) { const d = Math.hypot(x - C, (y - 8.4) * 1.1); if (d <= 3.1 && d > 1.3) s.set(x, y, 5, mane()); if (d <= 2.3) s.set(x, y, 4, mane()); }
    for (let x = C - 1; x <= C + 1; x++) for (let y = 7; y <= 9; y++) s.set(x, y, 5, hide()).set(x, y, 6, y === 7 ? 'black_terracotta' : hide());
    s.set(C - 1, 9, 6, 'magma_block').set(C + 1, 9, 6, 'magma_block').set(C - 1, 7, 7, 'pointed_dripstone[thickness=tip,vertical_direction=down,waterlogged=false]').set(C + 1, 7, 7, 'pointed_dripstone[thickness=tip,vertical_direction=down,waterlogged=false]').set(C, 8, 7, 'granite_slab[type=bottom,waterlogged=false]');
    s.set(C - 1, 8, 7, 'granite_slab[type=bottom,waterlogged=false]').set(C + 1, 8, 7, 'granite_slab[type=bottom,waterlogged=false]');
    // the three altars and what lies on them, the plaque in front
    for (const [x, it] of [[C - 5, 'iron_axe'], [C, 'shield'], [C + 5, 'elytra']]) { s.set(x, 2, 9, 'chiseled_polished_blackstone').set(x - 1, 2, 9, stair('polished_blackstone_brick_stairs', 'east')).set(x + 1, 2, 9, stair('polished_blackstone_brick_stairs', 'west')); show(s, x, 3, 9, 'up', it, { glow: true }); }
    sign(s, C, 2, 10, 'dark_oak', 'south', ['sign.spirecraft.warlord.1', 'sign.spirecraft.warlord.2'], { color: 'yellow', glow: true });
    mob(s, C + 3, 2, 11, 'warlord');
    s.chest(20, 2, 20 + L, 'west', 'warlord_offerings');
    // above: the ring of columns, some down, moss and rubble
    floorDisc(s, C, CZ, 10.4, (x, z, d) => (Math.abs(x - C) <= 1 && z >= 14 + L && z <= 21 + L ? null : d > 9.2 ? 'mossy_stone_bricks' : r.pick(['stone_bricks', 'polished_andesite', 'grass_block', 'grass_block', 'gravel', 'mossy_cobblestone'])), G);
    for (let i = 0; i < 10; i++) { const a = (i + 0.5) * Math.PI / 5, x = Math.round(C + Math.sin(a) * 9), z = Math.round(CZ + Math.cos(a) * 9), h = [6, 3, 5, 1, 6, 4, 2, 6, 3, 5][i]; if (z > CZ && Math.abs(x - C) < 3) continue; for (let y = 1; y <= h; y++) s.set(x, G + y, z, y === 1 ? 'chiseled_stone_bricks' : brick()); if (h === 6) s.set(x, G + 7, z, 'stone_brick_slab[type=bottom,waterlogged=false]'); }
    for (const [x, z, a] of [[5, 12, 'x'], [6, 12, 'x'], [7, 12, 'x']]) s.set(x, G + 1, z, `stripped_oak_log[axis=${a}]`.replace('stripped_oak_log', 'polished_basalt'));
    for (let z = 14 + L; z <= 21 + L; z++) for (const x of [C - 2, C + 2]) s.set(x, G, z, 'stone_bricks').set(x, G + 1, z, z % 3 === 0 ? 'stone_brick_wall' : 'stone_brick_slab[type=bottom,waterlogged=false]');
    for (const x of [C - 2, C + 2]) s.set(x, G + 1, 21 + L, 'chiseled_stone_bricks').set(x, G + 2, 21 + L, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    for (let x = C - 2; x <= C + 2; x++) s.set(x, G, 13 + L, 'stone_bricks').set(x, G + 1, 13 + L, Math.abs(x - C) === 2 ? 'chiseled_stone_bricks' : 'stone_brick_wall');
    for (const x of [C - 1, C, C + 1]) s.set(x, G, 22 + L, 'polished_andesite').set(x, G, 23 + L, 'stone_bricks');
    plants(s, r, 60, ['short_grass', 'fern', 'moss_carpet', 'azure_bluet', 'cornflower'], { y: G + 1 });
    return E.finish(s, { ground: G, base: 'grass_block', keep: (x, z) => x >= 1 && x <= 23 && z >= 1 && z <= 23 + L }).save('warlord_shrine/1');
  }

  // ---------------------------------------------------------------- Grave of the Forgotten (Nether, soul sand valley)
  // "a single grave with a roiling blue flame ... a prideful warrior": one tall headstone under the ribs of something huge,
  // soul fire pouring off the mound, a broken sword before it, snapped basalt all round.
  function forgottenGrave() {
    const r = rng(241), W = 23, D = 23, C = 11, s = new Struct(W, 16, D);
    ground(s, 'soul_soil');
    s.forEach((x, y, z) => { if (y === 0 && r.chance(0.35)) s.set(x, 0, z, 'soul_sand'); });
    // the ribs: five pairs rising from the ground and bending in, a spine along the top broken at one end
    for (let i = 0; i < 5; i++) {
      const z = 3 + i * 3, R = [5.6, 6.8, 7.2, 6.8, 5.4][i], H = [7, 9, 10, 9, 7][i];
      for (const d of [-1, 1]) for (let k = 0; k <= 40; k++) {
        const t = k / 40 * (i === 4 && d === 1 ? 0.45 : i === 1 && d === -1 ? 0.7 : 0.94), a = t * Math.PI / 2, x = Math.round(C + d * Math.cos(a) * R), y = Math.round(Math.sin(a) * H);
        if (y >= 1) s.set(x, y, z, `bone_block[axis=${t < 0.55 ? 'y' : 'x'}]`); else s.set(x, 0, z, 'bone_block[axis=y]');
      }
    }
    for (let z = 2; z <= 13; z++) { const y = Math.round(7 + 3 * Math.sin((z - 1) / 14 * Math.PI)); s.set(C, y, z, 'bone_block[axis=z]'); if (z % 3 === 0) s.set(C, y + 1, z, 'bone_block[axis=y]'); }
    for (const [x, z, a] of [[C + 4, 17, 'x'], [C + 5, 17, 'x'], [C + 6, 18, 'x'], [C - 7, 18, 'z']]) s.set(x, 1, z, `bone_block[axis=${a}]`);
    // the mound and the headstone
    for (let x = C - 2; x <= C + 2; x++) for (let z = 7; z <= 13; z++) { const d = Math.hypot((x - C) / 2.6, (z - 10) / 3.6); if (d <= 1) s.set(x, 1, z, 'soul_soil'); if (d <= 0.55) s.set(x, 1, z, 'soul_soil'); }
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 5; y++) s.set(x, y, 6, y === 5 ? (x === C ? 'chiseled_polished_blackstone' : stair('polished_blackstone_brick_stairs', x < C ? 'east' : 'west')) : y === 3 && x === C ? 'gilded_blackstone' : r.chance(0.3) ? 'cracked_polished_blackstone_bricks' : 'polished_blackstone_bricks');
    for (const x of [C - 2, C + 2]) s.set(x, 1, 6, 'polished_blackstone_bricks').set(x, 2, 6, 'soul_lantern[hanging=false,waterlogged=false]');
    sign(s, C, 2, 7, 'crimson', 'south', ['sign.spirecraft.forgotten.1', 'sign.spirecraft.forgotten.2'], { color: 'light_blue', glow: true });
    // the flame: over the head of the grave and down its sides, clear of the way up to it
    for (const [x, z] of [[C - 2, 9], [C + 2, 9], [C - 2, 11], [C + 2, 11]]) s.set(x, 0, z, 'soul_soil').set(x, 1, z, 'soul_soil').set(x, 2, z, 'soul_fire');
    for (const [x, z] of [[C - 4, 14], [C + 4, 14]]) s.set(x, 1, z, 'polished_blackstone').set(x, 2, z, 'soul_campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    show(s, C, 1, 15, 'up', 'stone_sword', { rot: 1 }); show(s, C - 2, 1, 16, 'up', 'iron_helmet', { rot: 3 }); show(s, C + 3, 1, 12, 'up', 'shield', { rot: 6 });
    // snapped basalt
    for (const [x, z, h] of [[2, 4, 5], [3, 5, 2], [W - 3, 3, 4], [W - 4, 18, 3], [2, 17, 3], [4, 20, 1], [W - 3, 11, 2], [1, 11, 4]]) for (let y = 1; y <= h; y++) s.set(x, y, z, 'basalt[axis=y]');
    mob(s, C, 2, 9, 'forgotten');
    return E.finish(s, { base: 'soul_soil' }).save('forgotten_grave/1');
  }

  // ---------------------------------------------------------------- Lost Wisp
  // "Mounds and mounds of deceased insects, surrounding what looks to be a small glowing mote ... it lash[es] out some flames":
  // drifts of carapaces, legs and feelers round a bowl of scorched, half-melted sand.
  function wispMound() {
    const r = rng(251), W = 25, D = 25, C = 12, s = new Struct(W, 12, D);
    ground(s, 'sand');
    const husk = mix(r, ['spirecraft:bug_carcass', 6], ['brown_terracotta', 3], ['black_terracotta', 2], ['green_terracotta', 2], ['packed_mud', 2]);
    const mounds = [[5, 7, 4.4, 5], [12, 4, 4.8, 6], [20, 8, 4.2, 4], [19, 17, 3.8, 4], [4, 17, 4.2, 4], [10, 7, 2.6, 3], [17, 12, 2.4, 2], [6, 12, 2.4, 2]];
    const H = (x, z) => Math.max(...mounds.map(([mx, mz, rad, h]) => h * (1 - (Math.hypot(x - mx, z - mz) / rad) ** 1.5)));
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const d = Math.hypot(x - C, z - 13);
      if (d < 4 || (Math.abs(x - C) <= 2 && z > 13)) continue;
      const h = Math.round(H(x, z) + r() * 0.8 - 0.3);
      for (let y = 1; y <= h; y++) s.set(x, y, z, husk());
      if (h >= 1 && r.chance(0.14)) s.set(x, h + 1, z, r.pick(['dead_bush', 'dark_oak_button[face=floor,facing=north,powered=false]', 'brown_carpet']).replace('dead_bush', 'polished_blackstone_brick_wall'));
    }
    // whole beetles lying on the drifts: a shell, a head, legs in the air
    const beetle = (x, y, z, a, st) => { for (let l = -1; l <= 1; l++) for (let w = 0; w <= 1; w++) s.set(a ? x + l : x + w, y, a ? z + w : z + l, st).set(a ? x + l : x + w, y + 1, a ? z + w : z + l, l ? 'air' : st); const hx = a ? x + 2 : x, hz = a ? z : z + 2; s.set(hx, y, hz, 'polished_blackstone'); for (const l of [-1, 1]) for (const w of [-1, 2]) s.set(a ? x + l : x + w, y, a ? z + w : z + l, 'dark_oak_fence').set(a ? x + l : x + w, y + 1, a ? z + w : z + l, 'dark_oak_fence'); };
    beetle(4, 5, 6, false, 'green_concrete'); beetle(12, 6, 3, true, 'black_terracotta'); beetle(19, 4, 17, true, 'green_concrete'); beetle(3, 4, 17, false, 'brown_terracotta');
    beetle(20, 1, 13, false, 'green_terracotta'); beetle(7, 1, 20, true, 'black_terracotta');
    // the bowl: sand burnt black and run to glass, bones, the coins the greedy ones dropped
    floorDisc(s, C, 13, 3.7, (x, z, d) => (d < 1.3 ? 'magma_block' : r.pick(d < 2.6 ? ['black_concrete_powder', 'gray_stained_glass', 'smooth_sandstone'] : ['black_concrete_powder', 'sand', 'smooth_sandstone'])));
    s.set(C, 0, 13, 'black_concrete_powder').set(C - 1, 0, 14, 'black_concrete_powder');
    for (const [x, z] of [[C - 3, 12], [C + 3, 14]]) s.set(x, 1, z, 'campfire[facing=south,lit=true,signal_fire=false,waterlogged=false]');
    for (const [x, z] of [[C - 2, 16], [C + 3, 17], [C + 1, 19]]) show(s, x, 1, z, 'up', 'emerald', { rot: r.int(0, 7) });
    mob(s, C, 2, 13, 'wisp');
    plants(s, r, 16, ['dead_bush', 'short_dry_grass'], { on: /^sand/, keep: (x, z) => Math.hypot(x - C, z - 13) > 5 });
    return E.finish(s, { base: 'sand' }).save('wisp_mound/1');
  }

  // ---------------------------------------------------------------- Wuppy in Trouble
  // "a shrill cry rings out from a thicket of electric coral ... a lone wuppy is tangled up and getting zapped": a tide pool
  // full of living coral, taller branches of it arching over the water with sparks at their tips, Wuppy on a rock in the
  // middle, stepping stones out to it. Ground layer: y = 2, the pool is two deep.
  function wuppyThicket() {
    const r = rng(257), W = 21, D = 21, C = 10, Z = 9, G = 2, s = new Struct(W, 11, D);
    box(s, 0, 0, 0, W - 1, 1, D - 1, 'sandstone'); box(s, 0, G, 0, W - 1, G, D - 1, 'sand');
    const rim = (x, z) => Math.hypot(x - C, (z - Z) * 1.05) + Math.sin(x * 1.3) * 0.5 + Math.cos(z * 1.1) * 0.5;
    const kinds = ['tube', 'brain', 'bubble', 'fire', 'horn'];
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const d = rim(x, z);
      if (d > 7) { if (d < 8.3 && r.chance(0.5)) s.set(x, G, z, r.pick(['gravel', 'stone', 'mossy_cobblestone'])); continue; }
      s.set(x, 0, z, 'sand').set(x, 1, z, 'water[level=0]').set(x, 2, z, 'water[level=0]');
      const k = r.pick(kinds), roll = r();
      if (d < 1.6) continue;
      if (roll < 0.22) s.set(x, 1, z, `${k}_coral_block`).set(x, 2, z, r.chance(0.5) ? `${k}_coral_fan[waterlogged=true]` : `${k}_coral[waterlogged=true]`);
      else if (roll < 0.4) s.set(x, 1, z, `${k}_coral_fan[waterlogged=true]`);
      else if (roll < 0.47) s.set(x, 1, z, 'sea_pickle[pickles=3,waterlogged=true]');
    }
    // the rock, and the stones out to it
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 1; y <= G; y++) s.set(C + dx, y, Z + dz, dx && dz ? (y === G ? 'mossy_cobblestone' : 'stone') : 'stone');
    for (let z = Z + 3; z <= Z + 8; z += 2) s.set(C, 1, z, 'cobblestone').set(C, 2, z, 'mossy_cobblestone'); s.set(C, 1, Z + 2, 'cobblestone').set(C, 2, Z + 2, 'stone');
    // the electric branches: stems of coral-coloured clay out of the pool, arching over the rock, sparks at the ends
    const hues = ['magenta_terracotta', 'pink_terracotta', 'light_blue_terracotta', 'yellow_terracotta', 'cyan_terracotta', 'purple_terracotta'];
    [[-5, -2, 4, 1], [-4, -5, 5, 1], [0, -6, 6, 0], [4, -5, 5, -1], [5, -1, 4, -1], [-5, 2, 4, 1], [5, 3, 3, -1], [-2, -4, 3, 1], [3, -3, 4, -1]].forEach(([dx, dz, h, lean], i) => {
      const hue = hues[i % hues.length]; let x = C + dx, z = Z + dz;
      for (let y = 1; y <= G + h; y++) { if (y > G + 1 && (y - G) % 2 === 0) { s.set(x, y, z, hue); x += lean; if (Math.abs(dz) > 3) z += dz < 0 ? 1 : -1; } s.set(x, y, z, hue); }
      s.set(x, G + h + 1, z, i % 3 === 0 ? 'lightning_rod[facing=up,powered=false,waterlogged=false]' : 'end_rod[facing=up]');
      const side = x + (lean || 1); if (free(s.get(side, G + h, z))) s.set(side, G + h, z, i % 2 ? 'pearlescent_froglight[axis=y]' : 'verdant_froglight[axis=y]');
      const twig = C + dx - (lean || 1); if (free(s.get(twig, G + 2, Z + dz))) s.set(twig, G + 2, Z + dz, hue).set(twig, G + 3, Z + dz, 'end_rod[facing=up]');
    });
    // the net that caught him
    for (const [x, y, z] of [[C - 2, G + 1, Z - 1], [C + 2, G + 1, Z], [C - 1, G + 2, Z - 2]]) s.set(x, y, z, 'cobweb');
    s.set(C - 2, G, Z - 1, 'stone').set(C + 2, G, Z, 'stone').set(C - 1, G, Z - 2, 'stone').set(C - 1, G + 1, Z - 2, 'stone');
    mob(s, C, G + 1, Z, 'wuppy');
    // the beach: driftwood, a basket somebody left, reeds
    for (const [x, a] of [[3, 'x'], [4, 'x'], [5, 'x']]) s.set(x, G + 1, Z + 9, log('stripped_oak_log', a)); s.set(5, G + 1, Z + 10, 'oak_fence').set(16, G + 1, Z + 9, 'barrel[facing=west,open=true]').set(17, G + 1, Z + 9, 'composter[level=2]');
    lamp(s, 13, Z + 10, { fence: 'oak_fence', h: 2, y: G + 1 });
    plants(s, r, 20, ['dead_bush', 'short_dry_grass'], { y: G + 1, on: /^sand$/ });
    return E.finish(s, { ground: G, base: ['sand', 'sandstone'] }).save('wuppy_thicket/1');
  }

  // ---------------------------------------------------------------- Brain Leech (dripstone caves)
  // "SHARE KNOWLEDGE???": the last camp of a scholar who shared too much - a sagging tent, stacks of books, notes all over the
  // floor, what is left of him in his blanket - and the leech, very full, on top of the tallest pile.
  function leechLair() {
    const r = rng(263), W = 17, D = 17, C = 8, s = new Struct(W, 11, D);
    ground(s, 'stone');
    s.forEach((x, y, z) => { if (y === 0) s.set(x, 0, z, r.pick(['stone', 'dripstone_block', 'dripstone_block', 'tuff', 'gravel', 'andesite'])); });
    // the pile of books, stepped like a throne
    for (let x = C - 2; x <= C + 2; x++) for (let z = 4; z <= 6; z++) { const h = 3 - Math.max(Math.abs(x - C), 6 - z > 1 ? 1 : 0) + (z === 5 && x === C ? 0 : 0); for (let y = 1; y <= Math.max(0, h - 1); y++) s.set(x, y, z, r.chance(0.25) ? `chiseled_bookshelf[facing=south,slot_0_occupied=true,slot_1_occupied=true,slot_2_occupied=${r.chance(0.5)},slot_3_occupied=true,slot_4_occupied=false,slot_5_occupied=true]` : 'bookshelf'); }
    mob(s, C, 3, 6, 'brain_leech');
    for (const [x, z, it] of [[C - 2, 7, 'book'], [C + 2, 7, 'book'], [C + 3, 6, 'writable_book'], [C - 1, 9, 'paper'], [C + 1, 10, 'paper'], [C - 3, 10, 'paper'], [C + 4, 9, 'book'], [C, 12, 'paper']]) show(s, x, 1, z, 'up', it, { rot: r.int(0, 7) });
    // the tent, half down over the bedroll
    for (let z = 7; z <= 11; z++) { s.set(1, 1, z, 'brown_wool').set(2, 2, z, 'brown_wool').set(3, 3, z, z < 10 ? 'white_wool' : 'air').set(4, 2, z, z < 9 ? 'brown_wool' : 'air').set(5, 1, z, z < 8 ? 'brown_wool' : 'air'); }
    for (const z of [7, 9]) post(s, 3, 1, 2, z, 'spruce_fence'); s.set(3, 1, 9, 'air').set(3, 2, 9, 'air');
    s.set(3, 1, 11, 'red_bed[facing=north,part=foot,occupied=false]').set(3, 1, 10, 'red_bed[facing=north,part=head,occupied=false]').set(4, 1, 10, 'skeleton_skull[rotation=3,powered=false]').set(4, 1, 12, 'bone_block[axis=x]');
    // his desk, his lantern still burning, a cold fire, the chest
    s.set(12, 1, 8, 'spruce_planks').set(12, 1, 9, 'lectern[facing=west,has_book=false,powered=false]').set(12, 2, 8, 'lantern[hanging=false,waterlogged=false]').set(11, 1, 8, stair('spruce_stairs', 'west')).set(13, 1, 8, 'bookshelf').set(13, 2, 8, 'candle[candles=2,lit=false,waterlogged=false]');
    s.set(C + 1, 1, 12, 'campfire[facing=south,lit=false,signal_fire=false,waterlogged=false]').set(C + 3, 1, 12, log('spruce_log', 'z')); s.chest(13, 1, 11, 'west', 'leech_lair');
    // dripstone, up and down, and a puddle
    for (const [x, z, h] of [[1, 2, 4], [2, 1, 2], [14, 2, 5], [15, 4, 3], [15, 13, 3], [2, 14, 2], [5, 2, 1], [11, 2, 2]]) { for (let y = 1; y < h; y++) s.set(x, y, z, 'dripstone_block'); s.set(x, h, z, 'pointed_dripstone[thickness=tip,vertical_direction=up,waterlogged=false]'); }
    for (const [x, z] of [[11, 13], [12, 13], [12, 14], [11, 14], [10, 14]]) s.set(x, 0, z, 'water[level=0]');
    for (const [x, z] of [[7, 13], [6, 12], [9, 14]]) s.set(x, 1, z, 'brown_mushroom');
    return E.finish(s, { base: 'stone' }).save('leech_lair/1');
  }

  loot('bugslayer_camp', [{ rolls: [3, 5], items: [['cooked_beef', 6, 1, 4], ['string', 6, 2, 6], ['spider_eye', 5, 1, 3], ['arrow', 4, 4, 12], ['iron_ingot', 3, 1, 3], ['emerald', 3, 1, 3], ['spirecraft:pebble', 3, 1, 3]] }]);
  loot('leech_lair', [{ rolls: [3, 5], items: [['bread', 6, 1, 3], ['torch', 6, 2, 8], ['iron_pickaxe', 2], ['map', 2], ['book', 4, 1, 2], ['emerald', 3, 2, 5], ['rotten_flesh', 4, 1, 4]] }]);
  loot('warlord_offerings', [{ rolls: [3, 5], items: [['iron_ingot', 6, 1, 4], ['arrow', 6, 4, 12], ['gold_nugget', 5, 3, 9], ['cooked_beef', 4, 1, 3], ['iron_sword', 2], ['emerald', 3, 1, 4], ['spirecraft:brimstone', 2, 1, 2]] }]);

  const OVERGROWTH = ['spirecraft:overgrowth', 'spirecraft:misty_overgrowth', 'spirecraft:mushroom_overgrowth'];
  site('training_yard', [trainingYard()], ['minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:savanna', 'minecraft:meadow']);
  site('courthouse', [courthouse()], ['minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:forest']);
  site('museum_of_torture', [museum()], ['minecraft:old_growth_spruce_taiga', 'minecraft:pale_garden', ...OVERGROWTH]);
  site('bugslayer_camp', [bugCamp()], ['minecraft:jungle', 'minecraft:sparse_jungle', 'minecraft:bamboo_jungle', 'minecraft:swamp']);
  site('burnt_tree', [burntTree()], ['minecraft:savanna', 'minecraft:savanna_plateau', 'minecraft:windswept_savanna', 'minecraft:sparse_jungle']);
  site('warlord_shrine', [warlordShrine()], ['minecraft:windswept_hills', 'minecraft:windswept_gravelly_hills', 'minecraft:stony_shore', 'minecraft:meadow'], { sink: 14, footprint: 11 });
  site('wisp_mound', [wispMound()], ['minecraft:desert', 'minecraft:badlands', 'minecraft:eroded_badlands']);
  site('wuppy_thicket', [wuppyThicket()], ['minecraft:beach', 'spirecraft:beach_docks', 'minecraft:mangrove_swamp', 'minecraft:swamp'], { sink: 3, wet: 2 });
  // the two that lie in caves keep a grid of their own
  site('forgotten_grave', [forgottenGrave()], ['minecraft:soul_sand_valley'], { alone: [32, 10], mode: 'cave_floor', min_y: 31, max_y: 90, step: 'surface_structures' });
  site('leech_lair', [leechLair()], ['minecraft:dripstone_caves'], { alone: [32, 10], mode: 'cave_floor', min_y: -40, max_y: 40, step: 'underground_decoration' });
};
