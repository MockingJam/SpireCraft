// The STS2 event NPCs' sites, second batch (combat and curse events; docs/design/ancients.md §4, 2026-12-23). Each
// holds its NPC (mob/EventNpc, PersistenceRequired, facing the way in on +z). Convention as in build.js / glory_kit:
// y = 0 is the ground layer; open_ground turns +z to the lowest side.
const K = require('./glory_kit');
const { box, walls, mob, gable, hangLantern, banner } = K;
const BYTE = v => ({ t: 1, v });

module.exports = function eventNpcs2({ Struct, rng, loot, special }) {
  const frame = (s, x, y, z, facing, item, hidden) => s.entity(x, y, z, Object.assign({ id: 'minecraft:item_frame', Facing: BYTE({ down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 }[facing]), Fixed: BYTE(1), Item: { id: item, count: 1 } }, hidden ? { Invisible: BYTE(1) } : {}));
  const ground = (s, W, D, st) => box(s, 0, 0, 0, W - 1, 0, D - 1, st);

  // Battleworn Dummy: a fenced training yard of packed sand, target blocks and hay-bale butts along the sides, weapon
  // racks, a small brick-and-copper shed (the factory's) behind the dummy
  function trainingYard() {
    const W = 15, D = 15, C = 7, s = new Struct(W, 10, D);
    ground(s, W, D, 'grass_block');
    for (let x = 1; x < W - 1; x++) for (let z = 1; z < D - 1; z++) s.set(x, 0, z, (x * 3 + z * 5) % 7 ? 'coarse_dirt' : 'sand');
    for (let x = 1; x < W - 1; x++) for (const z of [1, D - 2]) if (z === 1 || Math.abs(x - C) > 1) s.set(x, 1, z, 'spruce_fence');
    for (let z = 1; z < D - 1; z++) for (const x of [1, W - 2]) s.set(x, 1, z, 'spruce_fence');
    for (const x of [1, W - 2]) for (const z of [1, D - 2]) s.set(x, 1, z, 'spruce_log[axis=y]').set(x, 2, z, 'lantern[hanging=false]');
    for (const z of [C - 3, C + 1]) for (const x of [2, W - 3]) { s.set(x, 1, z, 'hay_block[axis=y]').set(x, 2, z, 'target').set(x, 1, z + 1, 'hay_block[axis=y]'); }
    // the shed: brick, a cut-copper roof, a window each side, open toward the yard
    walls(s, C - 3, 2, C + 3, 4, 1, 3, 'bricks');
    for (let x = C - 2; x <= C + 2; x++) for (let y = 1; y <= 3; y++) s.set(x, y, 4, 'air');
    for (let x = C - 3; x <= C + 3; x++) for (const z of [2, 3, 4]) s.set(x, 4, z, z === 3 ? 'cut_copper' : `cut_copper_stairs[facing=${z === 2 ? 'south' : 'north'},half=bottom]`);
    for (let x = C - 3; x <= C + 3; x++) s.set(x, 4, 1, 'cut_copper_slab[type=top]').set(x, 4, 5, 'cut_copper_slab[type=top]');
    s.set(C - 2, 1, 3, 'blast_furnace[facing=south,lit=true]').set(C + 2, 1, 3, 'anvil[facing=east]').set(C, 1, 3, 'chest[facing=south]');
    s.set(C - 3, 2, 3, 'glass_pane').set(C + 3, 2, 3, 'glass_pane');
    // weapon racks along the front fence
    for (const x of [3, W - 4]) { s.set(x, 1, D - 3, 'spruce_fence').set(x, 2, D - 3, 'spruce_slab[type=bottom]'); frame(s, x, 2, D - 3, 'up', x === 3 ? 'minecraft:iron_sword' : 'minecraft:shield', true); }
    s.set(C, 0, C + 1, 'smooth_stone');
    mob(s, C, 1, C + 1, 'dummy');
    return K.finish(s, { ground: 0 }).save('training_yard/1');
  }

  // The Trial: a small stone courthouse - columns at the porch, the judge's high bench at the back under a banner, the
  // dock behind iron bars on one side, benches for the gallery
  function courthouse() {
    const W = 15, D = 17, C = 7, s = new Struct(W, 16, D), x0 = 1, x1 = W - 2, z0 = 1, z1 = D - 5;
    ground(s, W, D, 'grass_block');
    box(s, x0, 0, z0, x1, 0, D - 2, 'stone_bricks');
    for (let x = x0; x <= x1; x++) s.set(x, 1, D - 2, 'stone_brick_stairs[facing=south,half=bottom]');
    walls(s, x0, z0, x1, z1, 1, 6, 'stone_bricks');
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 7, z1 - 1, 'air');
    for (const x of [x0, x1]) for (let z = z0; z <= z1; z += 3) for (let y = 1; y <= 6; y++) s.set(x, y, z, y === 1 || y === 6 ? 'chiseled_stone_bricks' : 'polished_andesite');   // pilasters
    for (const x of [x0, x1]) for (const z of [z0 + 2, z0 + 5, z0 + 8]) for (let y = 3; y <= 4; y++) s.set(x, y, z, 'glass_pane');
    box(s, x0 + 1, 0, z0 + 1, x1 - 1, 0, z1 - 1, 'polished_andesite');
    gable(s, x0, z0, x1, z1 + 3, 7, { axis: 'z', stair: 'stone_brick_stairs', block: 'stone_bricks', gable: 'stone_bricks', overhang: 1 });
    // the porch: four columns carrying the roof's front
    for (const x of [x0, x0 + 3, x1 - 3, x1]) for (let y = 1; y <= 6; y++) s.set(x, y, z1 + 3, y === 1 || y === 6 ? 'chiseled_stone_bricks' : 'quartz_pillar[axis=y]');
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z1, 'air');
    s.set(C - 1, 1, z1, 'dark_oak_door[facing=south,half=lower,hinge=left]').set(C - 1, 2, z1, 'dark_oak_door[facing=south,half=upper,hinge=left]');
    s.set(C + 1, 1, z1, 'dark_oak_door[facing=south,half=lower,hinge=right]').set(C + 1, 2, z1, 'dark_oak_door[facing=south,half=upper,hinge=right]');
    // the high bench
    for (let x = C - 2; x <= C + 2; x++) { s.set(x, 1, z0 + 2, 'dark_oak_planks').set(x, 2, z0 + 2, 'dark_oak_slab[type=bottom]'); s.set(x, 1, z0 + 1, 'dark_oak_planks'); }
    banner(s, C, 5, z0 + 1, 'black', 'south');
    // the dock (west) and the witness stand (east)
    for (let z = z0 + 4; z <= z0 + 6; z++) s.set(x0 + 3, 1, z, 'iron_bars').set(x0 + 3, 2, z, 'iron_bars');
    s.set(x1 - 2, 1, z0 + 5, 'dark_oak_fence').set(x1 - 2, 2, z0 + 5, 'dark_oak_pressure_plate');
    // the gallery benches
    for (const z of [z1 - 3, z1 - 2]) for (let x = x0 + 1; x <= x1 - 1; x++) if (Math.abs(x - C) > 1) s.set(x, 1, z, 'dark_oak_stairs[facing=south,half=bottom]');
    hangLantern(s, C, 6, z0 + 5); hangLantern(s, C, 6, z1 - 3);
    mob(s, C, 1, z0 + 1, 'judge');
    return K.finish(s, { ground: 0 }).save('courthouse/1');
  }

  // The Museum of Torture: a dark deepslate gallery - a red carpet down the middle, glass display cases on pedestals
  // either side (chains, a mace, a shackle of iron bars), soul lanterns, the curator at the far end
  function museum() {
    const W = 13, D = 17, C = 6, s = new Struct(W, 16, D), x0 = 1, x1 = W - 2, z0 = 1, z1 = D - 2;
    ground(s, W, D, 'podzol');
    box(s, x0, 0, z0, x1, 0, z1, 'polished_deepslate');
    walls(s, x0, z0, x1, z1, 1, 6, 'deepslate_bricks');
    s.forEach((x, y, z, st) => { if (st === 'deepslate_bricks' && (x * 5 + y * 3 + z * 7) % 9 === 0) s.set(x, y, z, 'cracked_deepslate_bricks'); });
    for (const x of [x0, x1]) for (let z = z0; z <= z1; z += 4) for (let y = 1; y <= 6; y++) s.set(x, y, z, 'deepslate_tiles');
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 7, z1 - 1, 'air');
    gable(s, x0, z0, x1, z1, 7, { axis: 'z', stair: 'deepslate_tile_stairs', block: 'deepslate_tiles', gable: 'deepslate_bricks', overhang: 1 });
    for (const x of [x0, x1]) for (const z of [z0 + 2, z0 + 6, z0 + 10]) s.set(x, 4, z, 'red_stained_glass_pane').set(x, 5, z, 'red_stained_glass_pane');
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z1, 'air');
    for (let z = z0 + 1; z <= z1; z++) s.set(C, 0, z, 'red_wool');
    // the cases: a pedestal, glass on top, the exhibit in a frame inside
    const exhibits = ['minecraft:chain', 'minecraft:mace', 'minecraft:iron_bars', 'minecraft:shears', 'minecraft:fishing_rod', 'minecraft:lead'];
    let k = 0;
    for (const z of [z0 + 3, z0 + 7, z0 + 11]) for (const x of [C - 3, C + 3]) {
      s.set(x, 1, z, 'polished_blackstone').set(x, 3, z, 'glass');
      frame(s, x, 2, z, 'up', exhibits[k++ % exhibits.length], false);
    }
    for (const z of [z0 + 3, z0 + 7, z0 + 11]) hangLantern(s, C, 6, z, 'soul_lantern');
    s.set(C - 2, 1, z0 + 1, 'lectern[facing=south,has_book=false]').set(C + 2, 1, z0 + 1, 'chiseled_bookshelf[facing=south]');
    mob(s, C, 1, z0 + 2, 'curator');
    return K.finish(s, { ground: 0 }).save('museum_of_torture/1');
  }

  // Bugslayer's camp: a jungle clearing round a campfire - a lean-to tent of brown wool, a drying rack, and the husk of
  // a giant beetle he has just killed (a shell of dark prismarine and black, legs of fences), cobwebs
  function bugCamp() {
    const W = 15, D = 13, C = 7, s = new Struct(W, 9, D);
    ground(s, W, D, 'grass_block');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if (Math.hypot(x - C, z - 6) < 6 && (x + z) % 3) s.set(x, 0, z, 'coarse_dirt');
    s.set(C, 1, 7, 'campfire[lit=true,facing=south]');
    for (const [x, z] of [[C - 2, 7], [C + 2, 7], [C, 9]]) s.set(x, 1, z, 'spruce_log[axis=x]');
    // the lean-to (west)
    for (let z = 2; z <= 6; z++) for (let k = 0; k < 4; k++) s.set(1 + k, 1 + k, z, 'brown_wool');
    for (let z = 2; z <= 6; z += 4) for (let y = 1; y <= 4; y++) s.set(4, y, z, 'jungle_fence');
    s.set(2, 1, 4, 'brown_bed[facing=south,part=head]').set(2, 1, 5, 'brown_bed[facing=south,part=foot]');
    // the dead beetle (east): a domed shell, legs splayed
    const shell = (x, y, z) => s.set(x, y, z, (x + y + z) % 3 ? 'dark_prismarine' : 'black_concrete');
    for (let x = W - 6; x <= W - 2; x++) for (let z = 2; z <= 7; z++) { shell(x, 1, z); if (x > W - 6 && x < W - 2 && z > 2 && z < 7) shell(x, 2, z); }
    for (let z = 3; z <= 6; z++) shell(W - 4, 3, z);
    for (const z of [2, 4, 6]) { s.set(W - 7, 1, z, 'jungle_fence'); s.set(W - 1, 1, z + 1, 'jungle_fence'); }
    s.set(W - 4, 1, 1, 'black_concrete').set(W - 4, 1, 8, 'mud_bricks');
    for (const [x, z] of [[W - 3, 9], [W - 7, 8], [3, 9]]) s.set(x, 1, z, 'cobweb');
    s.chest(1, 1, 8, 'east', 'bugslayer_camp');
    mob(s, C, 1, 5, 'bugslayer');
    return K.finish(s, { ground: 0 }).save('bugslayer_camp/1');
  }

  // Spirit Grafter: a lightning-struck tree, charred and bare, the burning cocoon hanging from its branch over a ring of
  // scorched ground, embers (magma) among the roots
  function burntTree() {
    const W = 13, D = 13, C = 6, s = new Struct(W, 16, D);
    ground(s, W, D, 'grass_block');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const d = Math.hypot(x - C, z - C); if (d < 5) s.set(x, 0, z, d < 1.5 ? 'magma_block' : (x * 7 + z * 3) % 4 ? 'coarse_dirt' : 'blackstone'); }
    const char = 'stripped_dark_oak_log';
    for (let y = 1; y <= 11; y++) s.set(C - 3, y, C, `${y > 8 ? 'stripped_dark_oak_log' : char}[axis=y]`);
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.set(C - 3 + dx, 1, C + dz, 'dark_oak_wood[axis=y]');
    for (let x = C - 3; x <= C + 2; x++) s.set(x, 11, C, `${char}[axis=x]`);   // the branch reaching over the clearing
    s.set(C - 4, 9, C, `${char}[axis=x]`).set(C - 5, 10, C, `${char}[axis=x]`).set(C - 3, 12, C, `${char}[axis=y]`).set(C - 3, 13, C, `${char}[axis=y]`);
    for (let y = 10; y >= 8; y--) s.set(C + 1, y, C, 'chain[axis=y]');
    for (const [x, z] of [[C - 1, C + 3], [C + 3, C - 2], [C + 2, C + 3], [C - 4, C - 3]]) s.set(x, 1, z, 'campfire[lit=true,facing=south]');
    for (const [x, z] of [[C + 3, C + 1], [C - 2, C - 3]]) s.set(x, 1, z, 'dead_bush');
    mob(s, C + 1, 2, C, 'spirit_grafter');
    return K.finish(s, { ground: 0 }).save('burnt_tree/1');
  }

  // Shrine of the Warlord: a raised stone platform on the hilltop, a ring of eight pillars, red war banners, braziers,
  // and the warlord's altar with his sword, shield and wings laid out; his shade stands over it
  function warlordShrine() {
    const W = 15, D = 15, C = 7, s = new Struct(W, 11, D);
    ground(s, W, D, 'stone');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const d = Math.hypot(x - C, z - C); if (d <= 6.5) s.set(x, 0, z, 'stone_bricks'); if (d <= 5.5) s.set(x, 1, z, d <= 1.5 ? 'chiseled_stone_bricks' : 'polished_andesite'); }
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 1, C + 6, 'stone_brick_stairs[facing=south,half=bottom]');
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, x = Math.round(C + Math.sin(a) * 5), z = Math.round(C + Math.cos(a) * 5);
      if (i === 0) continue;   // the way in
      for (let y = 2; y <= 5; y++) s.set(x, y, z, y === 5 ? 'chiseled_stone_bricks' : (y + i) % 3 ? 'stone_bricks' : 'mossy_stone_bricks');
      s.set(x, 6, z, i % 2 ? 'campfire[lit=true,facing=south]' : 'stone_brick_slab[type=bottom]');
    }
    for (const [x, z, f] of [[C - 4, C - 4, 'south'], [C + 4, C - 4, 'south']]) banner(s, x, 4, z, 'red', f);
    // the altar
    for (let x = C - 2; x <= C + 2; x++) s.set(x, 2, C - 2, 'polished_blackstone_bricks');
    s.set(C - 2, 3, C - 2, 'polished_blackstone_brick_wall').set(C + 2, 3, C - 2, 'polished_blackstone_brick_wall');
    frame(s, C - 1, 3, C - 2, 'up', 'minecraft:iron_axe', true); frame(s, C, 3, C - 2, 'up', 'minecraft:shield', true); frame(s, C + 1, 3, C - 2, 'up', 'minecraft:feather', true);
    mob(s, C, 2, C, 'warlord');
    return K.finish(s, { ground: 0 }).save('warlord_shrine/1');
  }

  // Grave of the Forgotten (Nether, soul sand valley): one gravestone of polished blackstone on a low soul-soil mound,
  // ringed by basalt stumps and bones, blue soul fire burning before it, the warrior's broken sword stuck in the ground
  function forgottenGrave() {
    const W = 11, D = 11, C = 5, s = new Struct(W, 9, D);
    ground(s, W, D, 'soul_soil');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const d = Math.hypot(x - C, z - C); if (d < 3) s.set(x, 1, z, 'soul_soil'); if ((x * 5 + z * 7) % 6 === 0 && d >= 3) s.set(x, 0, z, 'soul_sand'); }
    s.set(C, 2, C - 1, 'polished_blackstone_bricks').set(C, 3, C - 1, 'polished_blackstone_bricks').set(C, 4, C - 1, 'chiseled_polished_blackstone');
    s.set(C - 1, 2, C - 1, 'polished_blackstone_brick_wall').set(C + 1, 2, C - 1, 'polished_blackstone_brick_wall');
    s.set(C, 2, C + 1, 'soul_campfire[lit=true,facing=south]');
    frame(s, C + 1, 2, C, 'up', 'minecraft:stone_sword', true);
    for (const [x, z, h] of [[1, 2, 3], [W - 2, 2, 2], [1, D - 3, 2], [W - 2, D - 3, 3], [C, 0, 2]]) for (let y = 1; y <= h; y++) s.set(x, y, z, 'basalt[axis=y]');
    for (const [x, z] of [[2, C], [W - 3, C + 1], [C - 2, D - 2]]) s.set(x, 1, z, 'bone_block[axis=x]');
    for (const [x, z] of [[C - 2, C + 2], [C + 2, C + 2]]) s.set(x, 1, z, 'soul_lantern[hanging=false]');
    mob(s, C, 2, C, 'forgotten');
    return K.finish(s, { ground: 0 }).save('forgotten_grave/1');
  }

  // The Lost Wisp: a mound of dead insects in the desert - husks of bone, mud and dead coral piled round a hollow where
  // the golden wisp floats, a few blackened scorch marks where it lashed out
  function wispMound() {
    const W = 13, D = 13, C = 6, s = new Struct(W, 8, D);
    ground(s, W, D, 'sand');
    const husk = (x, y, z) => s.set(x, y, z, ['bone_block[axis=y]', 'dead_brain_coral_block', 'packed_mud', 'dead_tube_coral_block', 'brown_terracotta'][(x * 3 + y * 7 + z * 5) % 5]);
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const d = Math.hypot(x - C, z - C);
      if (d > 5.5 || d < 2.5) continue;
      const h = Math.round(3 - Math.abs(d - 4) * 1.2 + ((x + z) % 2));
      if (x >= C - 1 && x <= C + 1 && z > C) continue;   // the gap toward the way in
      for (let y = 1; y <= h; y++) husk(x, y, z);
      if (h >= 1 && (x + z) % 4 === 0) s.set(x, h + 1, z, ['dead_horn_coral_fan', 'dead_fire_coral_fan', 'dead_bush'][(x + z) % 3]);
    }
    for (const [x, z] of [[C - 1, C], [C + 1, C - 1], [C, C + 1]]) s.set(x, 0, z, 'black_concrete_powder');
    mob(s, C, 2, C, 'wisp');
    return K.finish(s, { ground: 0 }).save('wisp_mound/1');
  }

  // Wuppy in Trouble: a thicket by the water - bushes of leaves, a fallen mangrove log, a torn fishing net (cobwebs) and
  // a sprung trap, Wuppy caught in the middle
  function wuppyThicket() {
    const W = 11, D = 11, C = 5, s = new Struct(W, 7, D);
    ground(s, W, D, 'grass_block');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const d = Math.hypot(x - C, z - C);
      if (d > 2.5 && d < 5 && !(x >= C - 1 && x <= C + 1 && z > C)) { s.set(x, 1, z, (x + z) % 3 ? 'mangrove_leaves[persistent=true]' : 'azalea_leaves[persistent=true]'); if ((x * z) % 5 === 1) s.set(x, 2, z, 'mangrove_leaves[persistent=true]'); }
    }
    for (let x = 1; x <= 5; x++) s.set(x, 1, 2, 'mangrove_log[axis=x]');
    for (const [x, z] of [[C - 1, C], [C + 1, C], [C, C - 1]]) s.set(x, 1, z, 'cobweb');
    s.set(C + 1, 1, C - 1, 'tripwire_hook[facing=west]').set(C + 2, 0, C + 2, 'mud').set(C - 2, 0, C + 2, 'mud');
    mob(s, C, 1, C, 'wuppy');
    return K.finish(s, { ground: 0 }).save('wuppy_thicket/1');
  }

  // Brain Leech (dripstone caves): a dead adventurer's last camp on the cave floor - a bedroll, a cold campfire, a chest,
  // bones, a lantern gone out - and the leech waiting on a moss-grown rock
  function leechLair() {
    const W = 11, D = 11, C = 5, s = new Struct(W, 8, D);
    ground(s, W, D, 'stone');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if ((x * 3 + z * 5) % 4 === 0) s.set(x, 0, z, 'tuff');
    for (let x = C - 2; x <= C + 2; x++) for (let z = C - 2; z <= C + 1; z++) if (Math.abs(x - C) + Math.abs(z - C) < 3) s.set(x, 0, z, 'moss_block');
    s.set(C, 1, C - 1, 'mossy_cobblestone').set(C - 1, 1, C - 1, 'moss_carpet').set(C + 1, 1, C - 1, 'moss_carpet');
    s.set(2, 1, C + 2, 'red_bed[facing=east,part=foot]').set(3, 1, C + 2, 'red_bed[facing=east,part=head]');
    s.set(C + 2, 1, C + 2, 'campfire[lit=false,facing=south]').set(C + 3, 1, C - 2, 'lantern[hanging=false]');
    s.chest(W - 2, 1, C, 'west', 'leech_lair');
    for (const [x, z] of [[1, 1], [W - 2, D - 2], [C - 3, C - 3]]) s.set(x, 1, z, 'bone_block[axis=z]');
    for (const [x, z] of [[1, D - 2], [W - 2, 1]]) s.set(x, 1, z, 'pointed_dripstone[vertical_direction=up,thickness=tip]');
    mob(s, C, 2, C - 1, 'brain_leech');
    return K.finish(s, { ground: 0 }).save('leech_lair/1');
  }

  loot('bugslayer_camp', [{ rolls: [3, 5], items: [['cooked_beef', 6, 1, 4], ['string', 6, 2, 6], ['spider_eye', 5, 1, 3], ['arrow', 4, 4, 12], ['iron_ingot', 3, 1, 3], ['emerald', 3, 1, 3], ['spirecraft:pebble', 3, 1, 3]] }]);
  loot('leech_lair', [{ rolls: [3, 5], items: [['bread', 6, 1, 3], ['torch', 6, 2, 8], ['iron_pickaxe', 2], ['map', 2], ['book', 4, 1, 2], ['emerald', 3, 2, 5], ['rotten_flesh', 4, 1, 4]] }]);

  const OPEN = { mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' };
  const sites = [
    ['training_yard', trainingYard, ['minecraft:plains', 'minecraft:savanna', 'minecraft:meadow'], 44, OPEN],
    ['courthouse', courthouse, ['minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:forest'], 48, OPEN],
    ['museum_of_torture', museum, ['minecraft:dark_forest', 'minecraft:old_growth_spruce_taiga'], 48, OPEN],
    ['bugslayer_camp', bugCamp, ['minecraft:jungle', 'minecraft:sparse_jungle', 'minecraft:bamboo_jungle', 'minecraft:swamp'], 40, OPEN],
    ['burnt_tree', burntTree, ['minecraft:savanna', 'minecraft:windswept_savanna', 'minecraft:sparse_jungle'], 40, OPEN],
    ['warlord_shrine', warlordShrine, ['minecraft:windswept_hills', 'minecraft:windswept_gravelly_hills', 'minecraft:stony_shore'], 44, OPEN],
    ['forgotten_grave', forgottenGrave, ['minecraft:soul_sand_valley'], 32, { mode: 'cave_floor', sink: 1, min_y: 31, max_y: 90, step: 'surface_structures' }],
    ['wisp_mound', wispMound, ['minecraft:desert', 'minecraft:badlands'], 40, OPEN],
    ['wuppy_thicket', wuppyThicket, ['minecraft:mangrove_swamp', 'minecraft:swamp', 'minecraft:beach'], 36, OPEN],
    ['leech_lair', leechLair, ['minecraft:dripstone_caves'], 32, { mode: 'cave_floor', sink: 1, min_y: -40, max_y: 40 }],
  ];
  const out = {};
  for (const [id, fn, biomes, spacing, opts] of sites) { out[id] = [fn()]; special(id, 'spirecraft:cave_template', biomes, spacing, Math.floor(spacing / 3), { templates: out[id], ...opts }); }
  return out;
};
