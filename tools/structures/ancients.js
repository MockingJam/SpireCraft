// The Ancients' homes (docs/design/ancients.md, 2026-12-23). User: "the Ancients that have no fixed building (Darv) can
// be merchant NPCs that turn up everywhere; Nonupeipe and the others get structures after the backgrounds of the STS2
// art; Vakuu and his building in the Nether; Neow in the ocean as a great whale." Neow and Darv spawn on their own
// (mob/Neow, mob/Darv); the six below each hold their Ancient (PersistenceRequired, facing the door on +z).
// Convention as in build.js / glory_kit: y = 0 is the ground layer; open_ground turns +z to the lowest side.
const K = require('./glory_kit');
const E = require('./event_kit');
const { box, walls, mob, dome, hangLantern, banner } = K;
/** Bark-all-round `_wood` for plain logs: worldgen fells natural `_log` blocks round a site (SpireStructures). */
const remap = st => (/^(?!stripped_)[a-z_]+_log\b/.test(st) ? st.replace(/_log\b/, '_wood') : st);
const BYTE = v => ({ t: 1, v });

module.exports = function ancients({ Struct, rng, loot, special }) {
  const frame = (s, x, y, z, facing, item) => s.entity(x, y, z, { id: 'minecraft:item_frame', Facing: BYTE({ down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 }[facing]), Fixed: BYTE(1), Item: { id: item, count: 1 } });
  const disc = (s, cx, cz, r0, r1, y0, y1, st) => {
    for (let x = Math.floor(cx - r1 - 1); x <= Math.ceil(cx + r1 + 1); x++) for (let z = Math.floor(cz - r1 - 1); z <= Math.ceil(cz + r1 + 1); z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > r0 && d <= r1) for (let y = y0; y <= y1; y++) s.set(x, y, z, typeof st === 'function' ? st(x, y, z, d) : st);
    }
  };

  // ---------------------------------------------------------------- Pael: an overgrown glass rotunda in the dark forest
  // STS2 background: a dim greenhouse hall, vines over everything, hanging lamps and a glowing lava lamp, the dragon asleep
  // on a stepped dais under a glass roof.
  function paelGreenhouse(seed) {
    const r = rng(seed), W = 25, C = 12, s = new Struct(W, 20, W);   // 20 high: at 18 the crown of the dome was cut off
    box(s, 0, 0, 0, W - 1, 0, W - 1, 'grass_block');
    disc(s, C, C, -1, 10.5, 0, 0, (x, y, z) => (r.chance(0.3) ? 'mossy_stone_bricks' : r.chance(0.2) ? 'moss_block' : 'polished_andesite'));
    // round wall: two courses of stone brick, then glass between dark oak ribs, under a glass dome
    disc(s, C, C, 9.5, 10.5, 1, 2, (x, y, z) => (r.chance(0.25) ? 'mossy_stone_bricks' : 'stone_bricks'));
    disc(s, C, C, 9.5, 10.5, 3, 7, (x, y, z) => {
      const a = Math.atan2(z - C, x - C), k = Math.round(a / (Math.PI / 6)) * (Math.PI / 6);
      return Math.abs(a - k) * 10 < 0.6 ? 'dark_oak_log[axis=y]' : 'glass';
    });
    disc(s, C, C, 9.5, 10.5, 8, 8, 'dark_oak_planks');
    disc(s, C, C, 10.5, 11.5, 1, 1, 'mossy_stone_bricks');   // a plinth course round the foot
    // buttresses: a log column standing proud at every rib, a slab cap
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = Math.round(C + Math.cos(a) * 11), z = Math.round(C + Math.sin(a) * 11);
      if (z > C + 9 && Math.abs(x - C) <= 2) continue;   // the door
      for (let y = 1; y <= 7; y++) s.set(x, y, z, y <= 2 ? 'mossy_stone_bricks' : 'dark_oak_log[axis=y]');
      s.set(x, 8, z, 'dark_oak_slab[type=bottom]');
    }
    dome(s, C, 8, C, 10, (x, y, z, el, az) => (Math.abs(((az + Math.PI) / (Math.PI / 6)) % 1 - 0.5) > 0.42 || el > 1.35 ? 'dark_oak_planks' : 'glass'));
    // the door on +z: a three-wide arch with a little porch
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 4; y++) for (let z = C + 9; z <= C + 11; z++) s.set(x, y, z, 'air');
    for (const x of [C - 2, C + 2]) for (let y = 1; y <= 5; y++) s.set(x, y, C + 11, y <= 4 ? 'stone_bricks' : 'stone_brick_slab[type=bottom]');
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 5, C + 11, 'stone_bricks').set(x, 4, C + 11, x === C ? 'air' : `stone_brick_stairs[facing=${x < C ? 'east' : 'west'},half=top]`);
    // the stepped dais, Pael asleep on it (her length along z)
    box(s, C - 6, 1, C - 7, C + 6, 1, C + 3, 'polished_andesite');
    box(s, C - 5, 2, C - 6, C + 5, 2, C + 2, 'smooth_stone');
    box(s, C - 4, 3, C - 5, C + 4, 3, C + 1, 'pink_wool');
    for (let x = C - 6; x <= C + 6; x++) s.set(x, 1, C + 4, 'polished_andesite_stairs[facing=north,half=bottom]');
    for (let x = C - 5; x <= C + 5; x++) s.set(x, 2, C + 3, 'smooth_stone_slab[type=bottom]');
    for (let x = C - 4; x <= C + 4; x++) s.set(x, 3, C + 2, 'pink_carpet');
    for (const x of [C - 5, C + 5]) for (const z of [C - 6, C + 2]) s.set(x, 3, z, 'pink_candle[candles=3,lit=true]');
    mob(s, C, 4, C - 2, 'pael');
    // the lava lamps either side, hanging lamps from the ribs, a red carpet to the door
    for (const x of [C - 8, C + 8]) {
      s.set(x, 1, C - 2, 'polished_blackstone').set(x, 2, C - 2, 'orange_stained_glass').set(x, 3, C - 2, 'shroomlight').set(x, 4, C - 2, 'orange_stained_glass').set(x, 5, C - 2, 'polished_blackstone_slab[type=bottom]');
    }
    for (const [x, z] of [[C - 5, C - 5], [C + 5, C - 5], [C - 5, C + 5], [C + 5, C + 5], [C, C - 8]]) { for (let y = 14; y >= 11; y--) s.set(x, y, z, 'iron_chain[axis=y,waterlogged=false]'); hangLantern(s, x, 10, z); }
    for (let z = C + 5; z <= C + 10; z++) s.set(C, 1, z, 'red_carpet');
    // overgrowth: vines down the inside of the glass, moss carpet, azaleas and ferns in pots
    disc(s, C, C, 8.5, 9.5, 2, 7, (x, y, z) => (r.chance(0.18) && !s.get(x, y, z) ? null : undefined));
    for (let i = 0; i < 60; i++) {
      const a = r() * Math.PI * 2, d = 9.2, x = Math.round(C + Math.cos(a) * d), z = Math.round(C + Math.sin(a) * d), top = r.int(4, 7);
      if (z > C + 7 && Math.abs(x - C) <= 2) continue;
      const face = Math.abs(x - C) > Math.abs(z - C) ? (x > C ? 'east' : 'west') : (z > C ? 'south' : 'north');
      for (let y = top; y >= Math.max(1, top - r.int(1, 4)); y--) if (!s.get(x, y, z) || s.get(x, y, z) === 'air') s.set(x, y, z, `vine[${face}=true]`);
    }
    for (let i = 0; i < 40; i++) { const x = r.int(C - 8, C + 8), z = r.int(C - 8, C + 8); if (Math.hypot(x - C, z - C) < 9 && (s.get(x, 1, z) || 'air') === 'air' && Math.hypot(x - C, z - C) > 7) s.set(x, 1, z, r.pick(['moss_carpet', 'moss_carpet', 'fern', 'azalea', 'flowering_azalea', 'potted_fern'])); }
    return E.finish(s, { base: 'grass_block', remap }).save('pael_greenhouse/' + seed);
  }

  // ---------------------------------------------------------------- Tezcatara: a pumpkin-field cottage
  // STS2 background: a harvest night, pumpkin fields and a little cottage with a warm window, little ghosts, an orange
  // moon; the scarecrow witch stands in her field with her long spoon.
  function tezcataraCottage(seed) {
    const r = rng(seed), W = 25, D = 27, s = new Struct(W, 14, D);
    box(s, 0, 0, 0, W - 1, 0, D - 1, 'grass_block');
    // the cottage at the back: cobblestone footing, spruce frame, plank walls, a steep gable and a chimney
    const x0 = 6, x1 = 18, z0 = 2, z1 = 9;
    box(s, x0, 0, z0, x1, 0, z1, 'spruce_planks');
    walls(s, x0, z0, x1, z1, 1, 1, 'cobblestone');
    walls(s, x0, z0, x1, z1, 2, 4, 'spruce_planks');
    for (const x of [x0, x0 + 4, x1 - 4, x1]) for (const z of [z0, z1]) for (let y = 1; y <= 4; y++) s.set(x, y, z, 'spruce_log[axis=y]');
    for (const z of [z0 + 3, z0 + 4]) for (const x of [x0, x1]) for (let y = 1; y <= 4; y++) if (y === 1) s.set(x, y, z, 'cobblestone');
    for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) s.set(x, 5, z, 'stripped_spruce_log[axis=x]');
    for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) s.set(x, 5, z, 'stripped_spruce_log[axis=z]');
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 5, z1 - 1, 'air');
    E.gableRoof(s, x0, z0, x1, z1, 6, { axis: 'x', stair: 'spruce_stairs', slab: 'spruce_slab', wall: 'spruce_planks', trim: 'dark_oak_stairs', eaves: 2, verge: 1, ridge: 'dark_oak_slab[type=bottom]' });
    // windows: two on the front either side of the door, one on each end; window boxes of pumpkins under them
    for (const x of [x0 + 2, x1 - 2]) { s.set(x, 3, z1, 'glass_pane').set(x, 2, z1 + 1, 'spruce_trapdoor[facing=south,half=top,open=false]'); s.set(x, 3, z1 + 1, 'potted_red_mushroom'); }
    for (const x of [x0, x1]) s.set(x, 3, z0 + 3, 'glass_pane').set(x, 3, z0 + 4, 'glass_pane');
    s.set(12, 1, z1, 'spruce_door[facing=south,half=lower,hinge=left]').set(12, 2, z1, 'spruce_door[facing=south,half=upper,hinge=left]');
    s.set(12, 4, z1 + 1, 'lantern[hanging=true]');   // under the eave over the door
    // inside: the hearth with the soup pot, barrels and sacks, a table, a bed in the corner
    box(s, 11, 1, z0, 13, 1, z0, 'cobblestone'); s.set(12, 1, z0 + 1, 'campfire[lit=true,facing=south]').set(12, 2, z0 + 1, 'water_cauldron[level=3]');   // the soup pot over the fire
    for (let y = 2; y <= 10; y++) for (let x = 11; x <= 13; x++) s.set(x, y, z0, 'cobblestone');   // the chimney
    s.set(12, 11, z0, 'campfire[lit=true,signal_fire=false,facing=north]');
    s.set(x0 + 1, 1, z0 + 1, 'barrel[facing=up]').set(x0 + 2, 1, z0 + 1, 'barrel[facing=up]').set(x0 + 1, 2, z0 + 1, 'barrel[facing=up]').set(x0 + 1, 1, z0 + 2, 'hay_block');
    s.chest(x0 + 3, 1, z0 + 1, 'south', 'tezcatara_pantry');
    s.set(x1 - 1, 1, z0 + 1, 'orange_bed[facing=south,part=head]').set(x1 - 1, 1, z0 + 2, 'orange_bed[facing=south,part=foot]');
    s.set(x1 - 3, 1, z0 + 4, 'spruce_fence').set(x1 - 3, 2, z0 + 4, 'spruce_pressure_plate').set(x1 - 3, 1, z0 + 5, 'spruce_stairs[facing=north,half=bottom]');
    s.set(x1 - 2, 1, z0 + 1, 'composter[level=5]');
    // the field in front: farmland rows of pumpkins (some carved, some lit), hay piles, a fence round it
    const fz0 = 12, fz1 = D - 2;
    for (let x = 1; x < W - 1; x++) for (let z = fz0; z <= fz1; z++) {
      const edge = x === 1 || x === W - 2 || z === fz1;
      if (edge) { s.set(x, 1, z, x === 12 && z === fz1 ? 'spruce_fence_gate[facing=south]' : 'spruce_fence'); continue; }
      if (x % 3 === 0) { s.set(x, 0, z, 'farmland[moisture=7]'); s.set(x, 1, z, r.chance(0.3) ? 'attached_pumpkin_stem[facing=east]' : 'pumpkin_stem[age=7]'); continue; }
      if (x % 3 === 1 && r.chance(0.45)) s.set(x, 1, z, r.pick(['pumpkin', 'pumpkin', 'carved_pumpkin[facing=south]', 'jack_o_lantern[facing=south]']));
    }
    s.forEach((x, y, z, st) => { if (/attached_pumpkin_stem/.test(st)) { if (s.get(x + 1, 1, z) !== 'pumpkin') s.set(x, y, z, 'pumpkin_stem[age=7]'); } });
    for (let z = fz0; z < fz1; z++) { s.set(12, 0, z, 'dirt_path'); s.set(12, 1, z, 'air'); }
    for (const z of [fz0 - 1, fz0 - 2]) s.set(12, 0, z, 'dirt_path');
    for (const [x, z] of [[3, fz0 + 1], [W - 4, fz0 + 2]]) { s.set(x, 1, z, 'hay_block').set(x + 1, 1, z, 'hay_block').set(x, 2, z, 'hay_block'); }
    // little ghosts: white banners on the fence posts
    for (const [x, z] of [[1, fz0 + 3], [W - 2, fz0 + 6], [1, fz1 - 3], [W - 2, fz1 - 2]]) s.set(x, 2, z, 'white_banner[rotation=' + r.int(0, 15) + ']');
    mob(s, 12, 1, fz0 + 6, 'tezcatara');
    return E.finish(s, { base: 'grass_block', remap }).save('tezcatara_cottage/' + seed);
  }

  // ---------------------------------------------------------------- Nonupeipe: a marble bath temple in the mountains
  // STS2 background: white marble columns and arches, silk drapes in soft colours, a starry sky; the goddess on her coil
  // at the head of a warm pool, hooded attendants with jewels. Also STS2's "Thermae Nonupeipe" event.
  function nonupeipeThermae(seed) {
    const r = rng(seed), W = 25, D = 29, s = new Struct(W, 18, D), C = 12;
    box(s, 0, 0, 0, W - 1, 0, D - 1, 'grass_block');
    // the stylobate: two steps of smooth quartz all round
    box(s, 1, 0, 1, W - 2, 0, D - 2, 'smooth_quartz');
    box(s, 2, 1, 2, W - 3, 1, D - 3, 'quartz_bricks');
    for (let x = 2; x <= W - 3; x++) { s.set(x, 1, D - 2, 'smooth_quartz_stairs[facing=north,half=bottom]'); s.set(x, 1, 1, 'smooth_quartz_stairs[facing=south,half=bottom]'); }
    for (let z = 2; z <= D - 3; z++) { s.set(1, 1, z, 'smooth_quartz_stairs[facing=east,half=bottom]'); s.set(W - 2, 1, z, 'smooth_quartz_stairs[facing=west,half=bottom]'); }
    // the colonnade: quartz pillars every four blocks with chiselled capitals and bases, an architrave on top
    const cols = [];
    for (let x = 3; x <= W - 4; x += 3) cols.push([x, 3], [x, D - 4]);
    for (let z = 7; z <= D - 8; z += 4) cols.push([3, z], [W - 4, z]);
    for (const [x, z] of cols) { s.set(x, 2, z, 'chiseled_quartz_block'); for (let y = 3; y <= 7; y++) s.set(x, y, z, 'quartz_pillar[axis=y]'); s.set(x, 8, z, 'chiseled_quartz_block'); }
    for (let x = 3; x <= W - 4; x++) for (const z of [3, D - 4]) s.set(x, 9, z, 'smooth_quartz');
    for (let z = 3; z <= D - 4; z++) for (const x of [3, W - 4]) s.set(x, 9, z, 'smooth_quartz');
    for (let x = 2; x <= W - 3; x++) { s.set(x, 9, 2, 'quartz_stairs[facing=north,half=top]'); s.set(x, 9, D - 3, 'quartz_stairs[facing=south,half=top]'); }
    for (let z = 3; z <= D - 4; z++) { s.set(2, 9, z, 'quartz_stairs[facing=west,half=top]'); s.set(W - 3, 9, z, 'quartz_stairs[facing=east,half=top]'); }
    // the shrine at the back: a roofed apse behind the pool, a dais of three steps
    box(s, 4, 10, 3, W - 5, 10, 9, 'smooth_quartz');
    E.gableRoof(s, 3, 3, W - 4, 9, 11, { axis: 'x', stair: 'smooth_quartz_stairs', slab: 'smooth_quartz_slab', wall: 'quartz_bricks', plate: 'smooth_quartz', eaves: 1, verge: 1, ridge: 'smooth_quartz' });
    walls(s, 4, 3, W - 5, 3, 2, 8, 'quartz_bricks');
    for (let x = 5; x <= W - 6; x += 3) for (let y = 3; y <= 7; y++) s.set(x, y, 2, 'quartz_pillar[axis=y]');   // pilasters on the back wall's outside
    box(s, C - 4, 2, 4, C + 4, 2, 7, 'polished_diorite');
    box(s, C - 3, 3, 4, C + 3, 3, 6, 'polished_diorite');
    for (let x = C - 4; x <= C + 4; x++) s.set(x, 2, 8, 'polished_diorite_stairs[facing=north,half=bottom]');
    for (let x = C - 3; x <= C + 3; x++) s.set(x, 3, 7, 'polished_diorite_stairs[facing=north,half=bottom]');
    mob(s, C, 4, 5, 'nonupeipe');
    // jewels for the attendants: gold pedestals with amethyst and a lit candle either side of the dais
    for (const x of [C - 6, C + 6]) { s.set(x, 2, 5, 'gold_block').set(x, 3, 5, 'amethyst_cluster[facing=up]'); s.set(x, 2, 7, 'quartz_pillar[axis=y]').set(x, 3, 7, 'purple_candle[candles=4,lit=true]'); }
    // silk drapes: banners hanging from the architrave between the columns, soft colours
    const silk = ['pink', 'light_blue', 'purple', 'white', 'magenta', 'cyan'];
    for (let x = 4; x <= W - 5; x += 3) { banner(s, x, 8, D - 5, silk[(x / 3) % silk.length | 0], 'north'); banner(s, x, 8, 4, silk[(x / 3 + 2) % silk.length | 0], 'south'); }
    // the bath: a sunken pool with a rim of quartz stairs, sea lanterns glowing on the bottom
    const pz0 = 11, pz1 = D - 7, px0 = 6, px1 = W - 7;
    box(s, px0, 1, pz0, px1, 1, pz1, 'water');
    for (let x = px0; x <= px1; x++) for (let z = pz0; z <= pz1; z++) s.set(x, 0, z, (x + z) % 5 === 0 ? 'sea_lantern' : 'water');
    for (let x = px0 - 1; x <= px1 + 1; x++) { s.set(x, 2, pz0 - 1, 'quartz_slab[type=bottom]'); s.set(x, 2, pz1 + 1, 'quartz_slab[type=bottom]'); }
    for (let z = pz0; z <= pz1; z++) { s.set(px0 - 1, 2, z, 'quartz_slab[type=bottom]'); s.set(px1 + 1, 2, z, 'quartz_slab[type=bottom]'); }
    for (const [x, z] of [[px0 - 1, pz0 - 1], [px1 + 1, pz0 - 1], [px0 - 1, pz1 + 1], [px1 + 1, pz1 + 1]]) s.set(x, 2, z, 'quartz_pillar[axis=y]').set(x, 3, z, 'lantern[hanging=false]');
    for (const x of [C - 1, C, C + 1]) s.set(x, 2, pz1 + 1, 'air');   // the steps down into the bath
    for (const x of [C - 1, C, C + 1]) s.set(x, 1, pz1, 'quartz_stairs[facing=south,half=bottom,waterlogged=true]');
    return E.finish(s, { base: 'grass_block' }).save('nonupeipe_thermae/' + seed);
  }

  // ---------------------------------------------------------------- Tanx: a volcanic arena ruin in the badlands
  // STS2 background: red volcanic ruins, broken arches, glowing cracks; the chimera proud in the middle. Also STS2's
  // "Shrine of the Warlord": weapons hung on the gate pillars, an altar with a chest.
  function tanxArena(seed) {
    const r = rng(seed), W = 29, C = 14, s = new Struct(W, 12, W);
    box(s, 0, 0, 0, W - 1, 0, W - 1, 'red_sand');
    disc(s, C, C, -1, 10.5, 0, 0, () => r.pick(['red_sand', 'red_sand', 'coarse_dirt', 'terracotta', 'red_sandstone']));
    // the stands: three rising rings of red sandstone seats facing in, broken in places
    for (let k = 0; k < 3; k++) {
      disc(s, C, C, 10.5 + k, 11.5 + k, 1, 1 + k, (x, y, z) => (y < 1 + k ? 'red_sandstone' : null));
      disc(s, C, C, 10.5 + k, 11.5 + k, 1 + k, 1 + k, (x, y, z) => {
        const f = Math.abs(x - C) > Math.abs(z - C) ? (x > C ? 'west' : 'east') : (z > C ? 'north' : 'south');
        return `red_sandstone_stairs[facing=${f},half=bottom]`;
      });
    }
    disc(s, C, C, 13.5, 14.2, 1, 5, (x, y, z) => (y <= 2 + ((x * 7 + z * 3) % 4) ? 'cut_red_sandstone' : null));   // the outer wall, broken off at random heights
    s.forEach((x, y, z, st) => { if (st && /red_sandstone|cut_red/.test(st) && y >= 1 && r.chance(0.08)) s.set(x, y, z, y === 1 ? 'red_sand' : 'air'); });
    // four gates: the +z one open (the way in), the others arches; weapons hang on the gate pillars
    const gate = (dx, dz, open) => {
      for (let i = 9; i <= 14; i++) for (let w = -1; w <= 1; w++) for (let y = 1; y <= 4; y++) { const x = C + dx * i + dz * w, z = C + dz * i + dx * w; s.set(x, y, z, open || y <= 3 ? 'air' : 'cut_red_sandstone'); }
      for (const w of [-2, 2]) for (let y = 1; y <= 6; y++) {
        const x = C + dx * 14 + dz * w, z = C + dz * 14 + dx * w;
        s.set(x, y, z, y === 6 ? 'chiseled_red_sandstone' : 'cut_red_sandstone');
      }
      for (let w = -2; w <= 2; w++) { const x = C + dx * 14 + dz * w, z = C + dz * 14 + dx * w; s.set(x, 6, z, 'chiseled_red_sandstone'); s.set(x, 7, z, w % 2 === 0 ? 'red_sandstone_slab[type=bottom]' : 'air'); }
      const face = dz === 1 ? 'north' : dz === -1 ? 'south' : dx === 1 ? 'west' : 'east';
      for (const w of [-2, 2]) { const x = C + dx * 13 + dz * w, z = C + dz * 13 + dx * w; frame(s, x, 3, z, face, r.pick(['minecraft:iron_sword', 'minecraft:iron_axe', 'minecraft:golden_sword', 'minecraft:stone_axe', 'minecraft:trident'])); s.set(x - dx, 3, z - dz, 'air'); }
    };
    gate(0, 1, true); gate(0, -1, false); gate(1, 0, false); gate(-1, 0, false);
    // glowing cracks across the floor, a few lava pits ringed with blackstone
    for (let i = 0; i < 5; i++) {
      let x = C + r.int(-8, 8), z = C + r.int(-8, 8);
      for (let k = 0; k < 7; k++) { if (Math.hypot(x - C, z - C) < 9.5 && Math.hypot(x - C, z - C) > 3) s.set(x, 0, z, 'magma_block'); x += r.int(-1, 1); z += r.int(-1, 1); }
    }
    for (const [x, z] of [[C - 6, C + 5], [C + 6, C - 4], [C + 5, C + 6]]) { s.set(x, 0, z, 'lava'); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.set(x + dx, 0, z + dz, 'blackstone').set(x + dx, 1, z + dz, r.chance(0.5) ? 'blackstone_slab[type=bottom]' : 'air'); }
    // broken columns inside the ring
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5, x = Math.round(C + Math.cos(a) * 8), z = Math.round(C + Math.sin(a) * 8); if (z > C + 6 && Math.abs(x - C) < 3) continue; const h = r.int(1, 4); for (let y = 1; y <= h; y++) s.set(x, y, z, 'red_sandstone_wall'); if (h < 4) s.set(x + r.int(-1, 1), 1, z + 1, 'red_sandstone_slab[type=bottom]'); }
    // the warlord's altar at the back
    box(s, C - 2, 1, C - 8, C + 2, 1, C - 7, 'polished_blackstone_bricks');
    s.set(C, 2, C - 8, 'polished_blackstone_bricks'); s.chest(C, 2, C - 7, 'south', 'tanx_shrine');
    for (const x of [C - 2, C + 2]) s.set(x, 2, C - 8, 'red_candle[candles=3,lit=true]');
    for (let x = C - 2; x <= C + 2; x++) s.set(x, 1, C - 6, 'polished_blackstone_brick_stairs[facing=north,half=bottom]');
    mob(s, C, 1, C, 'tanx');
    return E.finish(s, { base: 'red_sand', keep: (x, z) => Math.hypot(x - C, z - C) < 11, reach: 1 }).save('tanx_arena/' + seed);   // reach 1: no wall top left hanging by a corner
  }

  // ---------------------------------------------------------------- Vakuu: the contract hall in the crimson forest
  // STS2 background: a lounging devil on his giant contract scroll, piles of gold coins, a pink-red sky. A hall of red
  // nether brick and crimson wood, gold heaped round his throne, a lectern with the contract. Nether blocks only, no iron.
  function vakuuHall(seed) {
    const r = rng(seed), W = 21, D = 25, C = 10, s = new Struct(W, 22, D);
    box(s, 0, 0, 0, W - 1, 0, D - 1, 'crimson_nylium');
    const x0 = 2, x1 = W - 3, z0 = 2, z1 = D - 4;
    box(s, x0, 0, z0, x1, 0, z1, 'crimson_planks');
    walls(s, x0, z0, x1, z1, 1, 7, 'red_nether_bricks');
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 9, z1 - 1, 'air');
    // relief: nether-brick pilasters every three blocks standing proud, a string course of stairs, tall windows between
    for (let z = z0; z <= z1; z += 3) for (const [x, out] of [[x0 - 1, 'west'], [x1 + 1, 'east']]) for (let y = 1; y <= 8; y++) s.set(x, y, z, y === 8 ? `nether_brick_stairs[facing=${out === 'west' ? 'east' : 'west'},half=top]` : 'nether_bricks');
    for (let z = z0 + 1; z < z1; z++) for (const x of [x0, x1]) if ((z - z0) % 3 !== 0 && z % 3 === 1) for (let y = 3; y <= 5; y++) s.set(x, y, z, 'red_stained_glass_pane');
    for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) s.set(x, 7, z, 'nether_bricks');
    for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) s.set(x, 7, z, 'nether_bricks');
    box(s, x0, 8, z0, x1, 8, z1, 'crimson_planks');
    E.gableRoof(s, x0, z0, x1, z1, 9, { axis: 'z', stair: 'nether_brick_stairs', slab: 'nether_brick_slab', wall: 'red_nether_bricks', plate: 'nether_bricks', trim: 'red_nether_brick_stairs', eaves: 1, verge: 1, ridge: 'nether_bricks' });
    // beams under the ceiling with shroomlight lamps
    for (let z = z0 + 3; z < z1; z += 4) { for (let x = x0 + 1; x < x1; x++) s.set(x, 7, z, 'stripped_crimson_hyphae[axis=x]'); s.set(C, 6, z, 'shroomlight'); }
    // the door: double crimson doors in an arch on +z, a lit approach
    for (const x of [C - 1, C + 1]) s.set(x, 1, z1, `crimson_door[facing=south,half=lower,hinge=${x < C ? 'left' : 'right'}]`).set(x, 2, z1, `crimson_door[facing=south,half=upper,hinge=${x < C ? 'left' : 'right'}]`);
    s.set(C, 1, z1, 'air').set(C, 2, z1, 'air').set(C, 3, z1, 'air');
    for (const x of [C - 1, C + 1]) s.set(x, 3, z1, `nether_brick_stairs[facing=${x < C ? 'east' : 'west'},half=top]`);
    for (const x of [C - 3, C + 3]) { s.set(x, 1, z1 + 1, 'nether_brick_fence').set(x, 2, z1 + 1, 'nether_brick_fence').set(x, 3, z1 + 1, 'lantern[hanging=false]'); }
    // the throne at the back: a dais of gold and red nether brick, heaps of gold round it
    box(s, C - 4, 1, z0 + 1, C + 4, 1, z0 + 4, 'red_nether_bricks');
    box(s, C - 3, 2, z0 + 1, C + 3, 2, z0 + 3, 'gold_block');
    for (let x = C - 4; x <= C + 4; x++) s.set(x, 1, z0 + 5, 'red_nether_brick_stairs[facing=north,half=bottom]');
    for (let x = C - 3; x <= C + 3; x++) s.set(x, 2, z0 + 4, 'red_nether_brick_slab[type=bottom]');
    mob(s, C, 3, z0 + 2, 'vakuu');
    for (let i = 0; i < 26; i++) {
      const x = r.int(x0 + 1, x1 - 1), z = r.int(z0 + 1, z0 + 9);
      if (Math.abs(x - C) <= 4 && z <= z0 + 5) continue;
      const y = (s.get(x, 1, z) || 'air') === 'air' ? 1 : (s.get(x, 2, z) || 'air') === 'air' && s.get(x, 1, z) === 'gold_block' ? 2 : 0;
      if (y) s.set(x, y, z, r.chance(0.7) ? 'gold_block' : 'raw_gold_block');
    }
    // the contract: a lectern with a book, and bookshelves of older deals; banners of his colours
    s.set(C + 5, 1, z0 + 6, 'lectern[facing=west,has_book=true]', { id: 'minecraft:lectern', Book: { id: 'minecraft:written_book', count: 1, components: { 'minecraft:written_book_content': { title: { raw: 'Contract' }, author: 'Vakuu', pages: [{ raw: '"The undersigned agrees to everything."' }] } } }, Page: 0 });
    for (let z = z0 + 9; z <= z1 - 3; z++) for (const x of [x0 + 1, x1 - 1]) for (let y = 1; y <= 3; y++) s.set(x, y, z, z % 3 === 0 ? 'stripped_crimson_hyphae[axis=y]' : 'bookshelf');
    for (const x of [C - 2, C + 2]) banner(s, x, 5, z0 + 1, 'red', 'south');
    for (let z = z0 + 6; z < z1; z++) s.set(C, 1, z, 'red_carpet');
    return E.finish(s, { base: 'crimson_nylium' }).save('vakuu_hall/' + seed);
  }

  // ---------------------------------------------------------------- Orobas: a flooded teal grotto in the lush caves
  // STS2 background: an underwater cave of teal stone and soft light, sea glass, driftwood, a little sand castle; the
  // rainbow axolotl floats above a pool, watching with his one great eye.
  function orobasGrotto(seed) {
    const r = rng(seed), W = 19, C = 9, s = new Struct(W, 12, W);
    box(s, 0, 0, 0, W - 1, 0, W - 1, 'moss_block');
    dome(s, C, 0, C, 8, (x, y, z) => (r.chance(0.12) ? 'sea_lantern' : r.chance(0.35) ? 'dark_prismarine' : 'prismarine'));
    disc(s, C, C, -1, 7.5, 0, 0, () => (r.chance(0.2) ? 'gravel' : 'sand'));
    // the pool in the middle, coral and sea pickles in it, sea-glass panes standing round it
    disc(s, C, C, -1, 4.2, 0, 0, 'water');
    // (2026-12-28: in the water, not on it - corals are waterlogged by default and spilled over the floor)
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = 1 + r() * 2.6, x = Math.round(C + Math.cos(a) * d), z = Math.round(C + Math.sin(a) * d); s.set(x, 0, z, r.pick(['tube_coral_block', 'brain_coral_block', 'tube_coral[waterlogged=true]', 'brain_coral_fan[waterlogged=true]', 'bubble_coral[waterlogged=true]', 'sea_pickle[pickles=3,waterlogged=true]'])); }
    disc(s, C, C, 4.2, 5.2, 1, 1, (x, y, z) => (r.chance(0.5) ? 'light_blue_stained_glass_pane' : r.chance(0.3) ? 'cyan_stained_glass_pane' : null));
    // driftwood and a sand castle
    for (let x = 3; x <= 6; x++) s.set(x, 1, C + 5, 'stripped_oak_log[axis=x]');
    s.set(C + 4, 1, C + 4, 'sandstone').set(C + 5, 1, C + 4, 'sandstone_wall').set(C + 4, 1, C + 5, 'sandstone_wall').set(C + 4, 2, C + 4, 'sandstone_wall').set(C + 5, 1, C + 5, 'sandstone_slab[type=bottom]');
    for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, x = Math.round(C + Math.cos(a) * 7.2), z = Math.round(C + Math.sin(a) * 7.2), y = r.int(1, 4); if ((s.get(x, y, z) || 'air') === 'air') s.set(x, y, z, 'glow_lichen[' + (x > C ? 'east' : 'west') + '=true]'); }
    // the way in on +z
    for (let z = C + 6; z <= W - 1; z++) for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z, 'air');
    mob(s, C, 3, C, 'orobas');
    return E.finish(s, { base: 'moss_block' }).save('orobas_grotto/' + seed);
  }

  loot('tezcatara_pantry', [{ rolls: [3, 5], items: [['pumpkin_pie', 8, 1, 3], ['bread', 6, 1, 3], ['pumpkin_seeds', 6, 2, 6], ['wheat', 6, 2, 6], ['cookie', 5, 2, 6], ['mushroom_stew', 3], ['honey_bottle', 2]] }]);
  loot('tanx_shrine', [
    { rolls: [2, 4], items: [['iron_ingot', 6, 1, 4], ['gold_ingot', 4, 1, 3], ['arrow', 5, 4, 12], ['blaze_powder', 3, 1, 3], ['magma_cream', 2, 1, 2]] },
    { rolls: 1, items: [['empty', 20], ['iron_sword', 6], ['iron_axe', 6], ['crossbow', 4], ['spirecraft:bludgeon', 3], ['spirecraft:cleaver', 3]] },
  ]);
  const pael = [paelGreenhouse(1)], tez = [tezcataraCottage(1)], non = [nonupeipeThermae(1)], tanx = [tanxArena(1)], vak = [vakuuHall(1)], oro = [orobasGrotto(1)];
  const OPEN = { mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' };
  // (2026-12-28: our worlds hold no dark forest - WorldPresetProvider turns every one into Overgrowth - so she lives there)
  special('pael_greenhouse', 'spirecraft:cave_template', ['spirecraft:overgrowth', 'spirecraft:misty_overgrowth', 'spirecraft:mushroom_overgrowth', 'minecraft:dark_forest'], 48, 18, { templates: pael, ...OPEN, footprint: 12 });
  special('tezcatara_cottage', 'spirecraft:cave_template', ['minecraft:taiga', 'minecraft:snowy_taiga', 'minecraft:plains', 'minecraft:sunflower_plains'], 48, 18, { templates: tez, ...OPEN });
  special('nonupeipe_thermae', 'spirecraft:cave_template', ['minecraft:meadow', 'minecraft:cherry_grove'], 44, 16, { templates: non, ...OPEN });
  special('tanx_arena', 'spirecraft:cave_template', ['minecraft:badlands', 'minecraft:eroded_badlands', 'minecraft:wooded_badlands'], 48, 18, { templates: tanx, ...OPEN, footprint: 14 });
  special('vakuu_hall', 'spirecraft:cave_template', ['minecraft:crimson_forest'], 40, 14, { templates: vak, mode: 'cave_floor', sink: 1, min_y: 31, max_y: 80, step: 'top_layer_modification' });   // after the huge fungi, or one grows up in his hall
  special('orobas_grotto', 'spirecraft:cave_template', ['minecraft:lush_caves'], 32, 12, { templates: oro, mode: 'cave_floor', sink: 1, min_y: -40, max_y: 30 });
  // the Crystal Sphere's maps lead to these (mob/EventNpc.ANCIENT_HOMES)
  require('./lib').writeJson('tags/worldgen/structure/ancient_homes.json', { values: ['pael_greenhouse', 'tezcatara_cottage', 'nonupeipe_thermae', 'tanx_arena', 'orobas_grotto'].map(id => 'spirecraft:' + id) });
  return { pael, tez, non, tanx, vak, oro };
};
