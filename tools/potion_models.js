// SpireCraft potions get their own bottles (2026-12-21, user: "redo the potion models, after the Slay the Spire 2 art").
// Each mod potion keeps the vanilla potion items (so splash / lingering / tipped arrows keep working); this writes the
// vanilla item model definitions for potion, splash_potion and lingering_potion so that they pick the bottle by the
// item's potion_contents component, and fall back to the vanilla tinted bottle for every other potion.
//   textures: assets/spirecraft/textures/item/potion/<bottle>.png, splash_<bottle>.png, lingering_<bottle>.png
//   models:   assets/spirecraft/models/item/potion/<same names>.json
// Usage: node tools/potion_models.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', 'src', 'main', 'resources', 'assets');

// bottle -> the mod potions drawn with it (long / strong variants share their base bottle)
const BOTTLES = {
  strength: ['strength', 'long_strength', 'strong_strength'],
  flex: ['flex'],
  dexterity: ['dexterity', 'long_dexterity', 'strong_dexterity'],
  fysh_oil: ['fysh_oil'],
  weak: ['weak', 'long_weak'],
  vulnerable: ['vulnerable', 'long_vulnerable'],
  poison: ['poison', 'strong_poison'],
  doom: ['doom'],
  block: ['block'],
  liquid_bronze: ['liquid_bronze'],
  lucky_tonic: ['lucky_tonic'],
  blood: ['blood'],
  capacity: ['capacity'],
  ghost_in_a_jar: ['ghost_in_a_jar'],
};

const VANILLA = {   // the vanilla definitions, kept as the fallback
  potion: { type: 'minecraft:model', model: 'minecraft:item/potion', tints: [{ type: 'minecraft:potion', default: -13083194 }] },
  splash_potion: { type: 'minecraft:model', model: 'minecraft:item/splash_potion', tints: [{ type: 'minecraft:potion', default: -13083194 }] },
  lingering_potion: { type: 'minecraft:model', model: 'minecraft:item/lingering_potion', tints: [{ type: 'minecraft:potion', default: -13083194 }] },
};
const PREFIX = { potion: '', splash_potion: 'splash_', lingering_potion: 'lingering_' };

const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };
for (const item of Object.keys(VANILLA)) {
  const cases = [];
  for (const [bottle, potions] of Object.entries(BOTTLES)) {
    const name = PREFIX[item] + bottle;
    write(path.join(R, 'spirecraft', 'models', 'item', 'potion', name + '.json'),
      { parent: 'minecraft:item/generated', textures: { layer0: 'spirecraft:item/potion/' + name } });
    for (const p of potions) cases.push({ when: { potion: 'spirecraft:' + p }, model: { type: 'minecraft:model', model: 'spirecraft:item/potion/' + name } });
  }
  write(path.join(R, 'minecraft', 'items', item + '.json'),
    { model: { type: 'minecraft:select', property: 'minecraft:component', component: 'minecraft:potion_contents', cases, fallback: VANILLA[item] } });
}
console.log('wrote', Object.keys(BOTTLES).length * 3, 'models and 3 item definitions');
