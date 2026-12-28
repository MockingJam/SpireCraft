// Registers the event sites (docs/design/ancients.md §4.6, 2026-12-28). The overworld ones share one structure set: a grid
// of spots, each taking a site that suits its biome, so two of them never stand on top of each other (the first version gave
// every site a grid of its own) and none is built into a village. Those in caves keep their own grid.
const fs = require('fs');
const path = require('path');
const { writeJson, DATA } = require('./lib');

module.exports = function eventSites({ Struct, rng, loot, special }) {
  const shared = [];
  /** o: sink, wet, mode, min_y, max_y, step ... go into the structure; alone: [spacing, separation] for a grid of its own. */
  const site = (id, templates, biomes, { alone, ...rest } = {}) => {
    const extra = { templates, mode: 'open_ground', sink: 1, step: 'top_layer_modification', ...rest };
    if (alone) { special(id, 'spirecraft:cave_template', biomes, alone[0], alone[1], extra); return; }
    writeJson(`tags/worldgen/biome/has_structure/${id}.json`, { values: biomes });
    writeJson(`worldgen/structure/${id}.json`, { type: 'spirecraft:cave_template', biomes: `#spirecraft:has_structure/${id}`, spawn_overrides: {}, terrain_adaptation: 'none', ...extra });
    fs.rmSync(path.join(DATA, `worldgen/structure_set/${id}.json`), { force: true });
    shared.push(id);
  };
  require('./event_npcs')({ Struct, rng, loot, site });
  require('./event_npcs2')({ Struct, rng, loot, site });
  writeJson('worldgen/structure_set/event_sites.json', {
    structures: shared.map(id => ({ structure: `spirecraft:${id}`, weight: 1 })),
    placement: {
      type: 'minecraft:random_spread', spacing: 26, separation: 10, salt: 712280311,
      exclusion_zone: { other_set: 'minecraft:villages', chunk_count: 6 },
    },
  });
};
