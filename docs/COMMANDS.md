# 测试指令 Commands

由 `tools/gen_commands_doc.js` 根据模组数据生成（77 个结构、11 个群系）。新增或删除结构、群系后重新运行即可，列表里不会有已删除的内容。

在游戏里需要作弊权限（创造模式世界或 `/op`）。

## 结构 Structures

- `/locate structure <id>`：找最近的一座（稀有结构可能要等十几秒到几分钟）。
- `/place structure <id>`：在脚下按正常规则生成一座（地形不合适时会失败，例如营地要平地、陨石坑要干燥平地）。
- `/place template <模板>`：不管地形，直接把模板放在脚下（只适用于“模板”类结构；“雕刻”类是直接挖地形，没有模板）。

| 结构 | 中文名 | 群系 | 类型 | locate |
|---|---|---|---|---|
| `spirecraft:aeon_spire` | 永世沙漏尖塔（荣耀 Boss：永世沙漏，末地） | end_highlands、end_midlands | 模板 | `/locate structure spirecraft:aeon_spire` |
| `spirecraft:ancient_tree` | 先古之树 | overgrowth、misty_overgrowth、mushroom_overgrowth、forest、flower_forest、birch_forest、old_growth_birch_forest、dark_forest、taiga、old_growth_pine_taiga、old_growth_spruce_taiga、jungle | 模板 | `/locate structure spirecraft:ancient_tree` |
| `spirecraft:automaton_factory` | 机器人生产厂（故障机器人） | #is_overworld | 模板 | `/locate structure spirecraft:automaton_factory` |
| `spirecraft:axebot_foundry` | 斧头机器人工厂（荣耀，下界） | nether_wastes | 模板 | `/locate structure spirecraft:axebot_foundry` |
| `spirecraft:beekeeper` | 养蜂人窑洞 | hive_caves、egg_hive_caves | 模板 | `/locate structure spirecraft:beekeeper` |
| `spirecraft:beekeeper_hollow` | 养蜂人树洞 | hive_caves、egg_hive_caves | 雕刻 | `/locate structure spirecraft:beekeeper_hollow` |
| `spirecraft:beetle_grounds` | 甲虫训练场（荣耀：青蛙训练师、犀角甲虫） | savanna、plains、sunflower_plains、meadow | 模板 | `/locate structure spirecraft:beetle_grounds` |
| `spirecraft:bowlbug_nest` | 盛碗虫巢 | hive_caves、egg_hive_caves | 模板 | `/locate structure spirecraft:bowlbug_nest` |
| `spirecraft:brass_works` | 黄铜工坊（荣耀：制造车间、炮塔堡垒、机甲车间） | plains、sunflower_plains、meadow、forest、birch_forest、taiga | 模板 | `/locate structure spirecraft:brass_works` |
| `spirecraft:bugslayer_camp` | 甲虫旁的营地（害虫杀手） | jungle、sparse_jungle、bamboo_jungle、swamp | 模板 | `/locate structure spirecraft:bugslayer_camp` |
| `spirecraft:burnt_tree` | 雷击焦树（灵魂嫁接者） | savanna、savanna_plateau、windswept_savanna、sparse_jungle | 模板 | `/locate structure spirecraft:burnt_tree` |
| `spirecraft:byrdonis_nest` | 多尼斯异鸟巢 | overgrowth、misty_overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:byrdonis_nest` |
| `spirecraft:camp_desert` | 营地（沙漠） | desert | 拼图 | `/locate structure spirecraft:camp_desert` |
| `spirecraft:camp_plains` | 营地（平原） | plains、sunflower_plains、meadow、forest、birch_forest、flower_forest | 拼图 | `/locate structure spirecraft:camp_plains` |
| `spirecraft:camp_savanna` | 营地（稀树草原） | savanna、savanna_plateau、badlands、wooded_badlands | 拼图 | `/locate structure spirecraft:camp_savanna` |
| `spirecraft:camp_snowy` | 营地（雪原） | snowy_plains、snowy_taiga、grove | 拼图 | `/locate structure spirecraft:camp_snowy` |
| `spirecraft:camp_taiga` | 营地（针叶林） | taiga、old_growth_pine_taiga、old_growth_spruce_taiga、windswept_forest | 拼图 | `/locate structure spirecraft:camp_taiga` |
| `spirecraft:ceremonial_ruins` | 仪式遗迹 | overgrowth、misty_overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:ceremonial_ruins` |
| `spirecraft:conveyor_kitchen` | 无尽传送带（大厨） | plains、savanna、forest、beach、beach_docks | 模板 | `/locate structure spirecraft:conveyor_kitchen` |
| `spirecraft:courthouse` | 审判庭（总仲裁官） | plains、sunflower_plains、forest | 模板 | `/locate structure spirecraft:courthouse` |
| `spirecraft:dock_house` | 暗港小屋 | stone_forest_docks、beach_docks | 拼图 | `/locate structure spirecraft:dock_house` |
| `spirecraft:dock_pier` | 暗港码头 | stone_forest_docks、beach_docks | 模板 | `/locate structure spirecraft:dock_pier` |
| `spirecraft:doors_of_light_and_dark` | 光与暗的门扉（看门人） | meadow、plains、windswept_hills、snowy_plains | 模板 | `/locate structure spirecraft:doors_of_light_and_dark` |
| `spirecraft:em_laboratory` | 电磁实验室（荣耀：球头） | snowy_plains、ice_spikes、snowy_taiga | 模板 | `/locate structure spirecraft:em_laboratory` |
| `spirecraft:forbidden_library` | 禁书库（亡灵契约师，末地） | end_highlands、end_midlands | 模板 | `/locate structure spirecraft:forbidden_library` |
| `spirecraft:forgotten_crypt` | 遗忘地穴（荣耀：迷失者或遗忘者） | #is_overworld | 模板 | `/locate structure spirecraft:forgotten_crypt` |
| `spirecraft:forgotten_grave` | 遗忘之墓（遗忘之魂，下界） | soul_sand_valley | 模板 | `/locate structure spirecraft:forgotten_grave` |
| `spirecraft:forgotten_ruins` | 遗忘遗迹（荣耀：迷失者或遗忘者） | forest、flower_forest、birch_forest、old_growth_birch_forest、plains | 模板 | `/locate structure spirecraft:forgotten_ruins` |
| `spirecraft:fortune_tent` | 圆帐篷（占卜师，水晶球） | forest、birch_forest、flower_forest、overgrowth、misty_overgrowth、mushroom_overgrowth | 模板 | `/locate structure spirecraft:fortune_tent` |
| `spirecraft:ironclad_camp` | 铁甲军团营地（铁甲战士） | badlands、eroded_badlands、wooded_badlands、savanna、savanna_plateau | 模板 | `/locate structure spirecraft:ironclad_camp` |
| `spirecraft:ironclad_ruin` | 铁甲军团营地遗迹（铁甲战士） | badlands、eroded_badlands、wooded_badlands、savanna、savanna_plateau、windswept_savanna | 模板 | `/locate structure spirecraft:ironclad_ruin` |
| `spirecraft:jungle_tribe` | 丛林部落（静默猎手） | jungle、bamboo_jungle | 模板 | `/locate structure spirecraft:jungle_tribe` |
| `spirecraft:kaiser_crab_cave` | 帝王蟹洞 | hive_caves、egg_hive_caves、sparse_hive_caves | 雕刻 | `/locate structure spirecraft:kaiser_crab_cave` |
| `spirecraft:kin_village` | 同族村落 | overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:kin_village` |
| `spirecraft:knights_keep` | 骑士城堡（荣耀：骑士团） | windswept_hills、windswept_forest、windswept_gravelly_hills、meadow | 模板 | `/locate structure spirecraft:knights_keep` |
| `spirecraft:leech_lair` | 脑蛭洞（脑蛭，溶洞） | dripstone_caves | 模板 | `/locate structure spirecraft:leech_lair` |
| `spirecraft:lighthouse` | 灯塔 | stone_forest_docks、beach_docks | 拼图 | `/locate structure spirecraft:lighthouse` |
| `spirecraft:man_sized_holes` | 人形坑洞 | hive_caves、egg_hive_caves、sparse_hive_caves | 模板 | `/locate structure spirecraft:man_sized_holes` |
| `spirecraft:museum_of_torture` | 酷刑博物馆（馆长） | old_growth_spruce_taiga、pale_garden、overgrowth、misty_overgrowth、mushroom_overgrowth | 模板 | `/locate structure spirecraft:museum_of_torture` |
| `spirecraft:mycelium_shrine` | 盘根冥想室 | sparse_hive_caves、hive_caves | 雕刻 | `/locate structure spirecraft:mycelium_shrine` |
| `spirecraft:necrobinder_giant` | 巨人遗骸（亡灵契约师） | pale_garden、old_growth_spruce_taiga、old_growth_pine_taiga | 模板 | `/locate structure spirecraft:necrobinder_giant` |
| `spirecraft:nonupeipe_thermae` | 大理石浴场（诺奴佩普） | meadow、cherry_grove | 模板 | `/locate structure spirecraft:nonupeipe_thermae` |
| `spirecraft:orobas_grotto` | 青色石窟（欧洛巴斯） | lush_caves | 模板 | `/locate structure spirecraft:orobas_grotto` |
| `spirecraft:overgrowth_camp` | 密林营地 | overgrowth、misty_overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:overgrowth_camp` |
| `spirecraft:overgrowth_ruin_pile` | 密林遗迹堆 | overgrowth、misty_overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:overgrowth_ruin_pile` |
| `spirecraft:owl_court` | 枭之法庭（荣耀：枭法官） | dark_forest、forest、old_growth_birch_forest、birch_forest、flower_forest | 模板 | `/locate structure spirecraft:owl_court` |
| `spirecraft:pael_greenhouse` | 温室厅堂（佩尔） | overgrowth、misty_overgrowth、mushroom_overgrowth、dark_forest | 模板 | `/locate structure spirecraft:pael_greenhouse` |
| `spirecraft:prison_lab` | 监狱实验室（荣耀 Boss：实验体，下界） | nether_wastes、crimson_forest | 模板 | `/locate structure spirecraft:prison_lab` |
| `spirecraft:queens_castle` | 女王城堡（荣耀 Boss：女王） | snowy_plains、snowy_taiga、grove | 模板 | `/locate structure spirecraft:queens_castle` |
| `spirecraft:ranwid_hut` | 兰伟德的老屋（长者兰伟德） | taiga、snowy_taiga、old_growth_spruce_taiga、old_growth_pine_taiga、snowy_plains | 模板 | `/locate structure spirecraft:ranwid_hut` |
| `spirecraft:regent_crater` | 陨石坑（储君） | desert、meadow | 雕刻 | `/locate structure spirecraft:regent_crater` |
| `spirecraft:regent_starship` | 坠落的飞碟（储君） | plains | 模板 | `/locate structure spirecraft:regent_starship` |
| `spirecraft:relic_trader_tent` | 篷车营（遗物交换商） | desert、savanna、savanna_plateau、badlands、wooded_badlands | 模板 | `/locate structure spirecraft:relic_trader_tent` |
| `spirecraft:repy_cage` | 付袭的吊笼（战史学家付袭） | forest、old_growth_birch_forest、taiga、snowy_taiga、overgrowth、misty_overgrowth、mushroom_overgrowth | 模板 | `/locate structure spirecraft:repy_cage` |
| `spirecraft:ruin_pile` | 遗迹堆 | plains、forest、birch_forest、taiga、savanna、desert、meadow | 拼图 | `/locate structure spirecraft:ruin_pile` |
| `spirecraft:sailboat` | 帆船 | polluted_sea | 拼图 | `/locate structure spirecraft:sailboat` |
| `spirecraft:sand_pit` | 流沙坑（无厌沙虫） | desert | 雕刻 | `/locate structure spirecraft:sand_pit` |
| `spirecraft:scrap_pile` | 废弃机械堆 | hive_caves、egg_hive_caves | 模板 | `/locate structure spirecraft:scrap_pile` |
| `spirecraft:scriptorium` | 水漫缮写室（抄写员） | swamp、mangrove_swamp、beach_docks、stone_forest_docks | 模板 | `/locate structure spirecraft:scriptorium` |
| `spirecraft:sea_ruins` | 海底遗迹 | polluted_sea | 拼图 | `/locate structure spirecraft:sea_ruins` |
| `spirecraft:silent_gathering` | 猎人的聚集地（静默猎手，红树林） | mangrove_swamp | 模板 | `/locate structure spirecraft:silent_gathering` |
| `spirecraft:slime_jail` | 黏液牢房（荣耀：黏液狂战士） | swamp、forest、dark_forest、birch_forest | 模板 | `/locate structure spirecraft:slime_jail` |
| `spirecraft:statuary` | 雕像群（荣耀：虔诚的雕刻师） | badlands、wooded_badlands、eroded_badlands | 模板 | `/locate structure spirecraft:statuary` |
| `spirecraft:sunken_statue` | 沉没雕像 | polluted_sea | 拼图 | `/locate structure spirecraft:sunken_statue` |
| `spirecraft:tanx_arena` | 火山竞技场遗迹（坦克斯） | badlands、eroded_badlands、wooded_badlands | 模板 | `/locate structure spirecraft:tanx_arena` |
| `spirecraft:tea_house` | 茶庵（茶艺大师） | cherry_grove、meadow、flower_forest、overgrowth、misty_overgrowth、mushroom_overgrowth | 模板 | `/locate structure spirecraft:tea_house` |
| `spirecraft:tezcatara_cottage` | 南瓜田小屋（特兹卡塔拉） | taiga、snowy_taiga、plains、sunflower_plains | 模板 | `/locate structure spirecraft:tezcatara_cottage` |
| `spirecraft:tinker_workshop` | 工坊（疯狂科学家，打造时间） | plains、savanna_plateau、windswept_savanna、meadow、badlands | 模板 | `/locate structure spirecraft:tinker_workshop` |
| `spirecraft:training_yard` | 训练场（训练假人） | plains、sunflower_plains、savanna、meadow | 模板 | `/locate structure spirecraft:training_yard` |
| `spirecraft:vakuu_hall` | 契约大厅（瓦库，下界） | crimson_forest | 模板 | `/locate structure spirecraft:vakuu_hall` |
| `spirecraft:warlord_shrine` | 战将神龛（战将之影） | windswept_hills、windswept_gravelly_hills、stony_shore、meadow | 模板 | `/locate structure spirecraft:warlord_shrine` |
| `spirecraft:web_nest` | 盘丝巢穴 | hive_caves、egg_hive_caves、sparse_hive_caves | 雕刻 | `/locate structure spirecraft:web_nest` |
| `spirecraft:wellspring` | 泉源 | overgrowth、misty_overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:wellspring` |
| `spirecraft:wisp_mound` | 虫尸冢（迷失鬼火） | desert、badlands、eroded_badlands | 模板 | `/locate structure spirecraft:wisp_mound` |
| `spirecraft:wongo_stall` | 旺购百货（旺购店员） | plains、sunflower_plains、savanna、snowy_plains | 模板 | `/locate structure spirecraft:wongo_stall` |
| `spirecraft:wood_carvings` | 木雕 | overgrowth、misty_overgrowth、mushroom_overgrowth | 拼图 | `/locate structure spirecraft:wood_carvings` |
| `spirecraft:wuppy_thicket` | 带电的珊瑚丛（瓦皮） | beach、beach_docks、mangrove_swamp、swamp | 模板 | `/locate structure spirecraft:wuppy_thicket` |

### 模板（/place template）

- 永世沙漏尖塔（荣耀 Boss：永世沙漏，末地）：`/place template spirecraft:aeon_spire/1`
- 先古之树：`/place template spirecraft:ancient_tree/1`
- 机器人生产厂（故障机器人）：`/place template spirecraft:automaton_factory/1`
- 斧头机器人工厂（荣耀，下界）：`/place template spirecraft:axebot_foundry/1`
- 养蜂人窑洞：`/place template spirecraft:hive/beekeeper_1`、`/place template spirecraft:hive/beekeeper_2`
- 甲虫训练场（荣耀：青蛙训练师、犀角甲虫）：`/place template spirecraft:beetle_grounds/1`
- 盛碗虫巢：`/place template spirecraft:hive/bowlbug_nest_1`、`/place template spirecraft:hive/bowlbug_nest_2`、`/place template spirecraft:hive/bowlbug_nest_3`
- 黄铜工坊（荣耀：制造车间、炮塔堡垒、机甲车间）：`/place template spirecraft:brass_works/fabrication_1`、`/place template spirecraft:brass_works/turret_bastion_1`、`/place template spirecraft:brass_works/mecha_hangar_1`
- 甲虫旁的营地（害虫杀手）：`/place template spirecraft:bugslayer_camp/1`
- 雷击焦树（灵魂嫁接者）：`/place template spirecraft:burnt_tree/1`
- 无尽传送带（大厨）：`/place template spirecraft:conveyor_kitchen/1`
- 审判庭（总仲裁官）：`/place template spirecraft:courthouse/1`
- 暗港码头：`/place template spirecraft:dock_pier/1`、`/place template spirecraft:dock_pier/2`、`/place template spirecraft:dock_pier/3`
- 光与暗的门扉（看门人）：`/place template spirecraft:doors_of_light_and_dark/1`
- 电磁实验室（荣耀：球头）：`/place template spirecraft:em_laboratory/1`
- 禁书库（亡灵契约师，末地）：`/place template spirecraft:forbidden_library/1`
- 遗忘地穴（荣耀：迷失者或遗忘者）：`/place template spirecraft:forgotten_ruins/crypt_lost`、`/place template spirecraft:forgotten_ruins/crypt_forgotten`
- 遗忘之墓（遗忘之魂，下界）：`/place template spirecraft:forgotten_grave/1`
- 遗忘遗迹（荣耀：迷失者或遗忘者）：`/place template spirecraft:forgotten_ruins/surface_lost`、`/place template spirecraft:forgotten_ruins/surface_forgotten`
- 圆帐篷（占卜师，水晶球）：`/place template spirecraft:fortune_tent/1`
- 铁甲军团营地（铁甲战士）：`/place template spirecraft:ironclad_camp/1`
- 铁甲军团营地遗迹（铁甲战士）：`/place template spirecraft:ironclad_ruin/1`
- 丛林部落（静默猎手）：`/place template spirecraft:jungle_tribe/1`
- 骑士城堡（荣耀：骑士团）：`/place template spirecraft:knights_keep/1`
- 脑蛭洞（脑蛭，溶洞）：`/place template spirecraft:leech_lair/1`
- 人形坑洞：`/place template spirecraft:hive/holes_1`、`/place template spirecraft:hive/holes_2`
- 酷刑博物馆（馆长）：`/place template spirecraft:museum_of_torture/1`
- 巨人遗骸（亡灵契约师）：`/place template spirecraft:necrobinder_giant/1`
- 大理石浴场（诺奴佩普）：`/place template spirecraft:nonupeipe_thermae/1`
- 青色石窟（欧洛巴斯）：`/place template spirecraft:orobas_grotto/1`
- 枭之法庭（荣耀：枭法官）：`/place template spirecraft:owl_court/1`
- 温室厅堂（佩尔）：`/place template spirecraft:pael_greenhouse/1`
- 监狱实验室（荣耀 Boss：实验体，下界）：`/place template spirecraft:prison_lab/1`
- 女王城堡（荣耀 Boss：女王）：`/place template spirecraft:queens_castle/1`
- 兰伟德的老屋（长者兰伟德）：`/place template spirecraft:ranwid_hut/1`
- 坠落的飞碟（储君）：`/place template spirecraft:regent_starship/1`、`/place template spirecraft:regent_starship/2`、`/place template spirecraft:regent_starship/3`
- 篷车营（遗物交换商）：`/place template spirecraft:relic_trader_tent/1`
- 付袭的吊笼（战史学家付袭）：`/place template spirecraft:repy_cage/1`
- 废弃机械堆：`/place template spirecraft:hive/scrap_pile_1`、`/place template spirecraft:hive/scrap_pile_2`
- 水漫缮写室（抄写员）：`/place template spirecraft:scriptorium/1`
- 猎人的聚集地（静默猎手，红树林）：`/place template spirecraft:silent_gathering/1`
- 黏液牢房（荣耀：黏液狂战士）：`/place template spirecraft:slime_jail/1`
- 雕像群（荣耀：虔诚的雕刻师）：`/place template spirecraft:statuary/1`
- 火山竞技场遗迹（坦克斯）：`/place template spirecraft:tanx_arena/1`
- 茶庵（茶艺大师）：`/place template spirecraft:tea_house/1`
- 南瓜田小屋（特兹卡塔拉）：`/place template spirecraft:tezcatara_cottage/1`
- 工坊（疯狂科学家，打造时间）：`/place template spirecraft:tinker_workshop/1`
- 训练场（训练假人）：`/place template spirecraft:training_yard/1`
- 契约大厅（瓦库，下界）：`/place template spirecraft:vakuu_hall/1`
- 战将神龛（战将之影）：`/place template spirecraft:warlord_shrine/1`
- 虫尸冢（迷失鬼火）：`/place template spirecraft:wisp_mound/1`
- 旺购百货（旺购店员）：`/place template spirecraft:wongo_stall/1`
- 带电的珊瑚丛（瓦皮）：`/place template spirecraft:wuppy_thicket/1`

## 事件人物 Event NPCs

不用去找建筑：把人物叫到面前，右键就能玩对应的事件（内容见 [design/ancients.md](design/ancients.md) 第四节）。每个玩家在每个人物那里只能选一次，再叫一个新的就能重新选。

| 事件 | 人物 | 召唤 |
|---|---|---|
| 脑蛭 | 脑蛭 | `/summon spirecraft:brain_leech` |
| 害虫杀手 | 害虫杀手 | `/summon spirecraft:bugslayer` |
| 无尽传送带 | 大厨 | `/summon spirecraft:chef` |
| 酷刑博物馆 | 馆长 | `/summon spirecraft:curator` |
| 光与暗的门扉 | 看门人 | `/summon spirecraft:doorman` |
| 战痕累累的训练假人 | 战痕累累的训练假人 | `/summon spirecraft:dummy` |
| 遗忘之墓 | 遗忘之魂 | `/summon spirecraft:forgotten` |
| 水晶球 | 占卜师 | `/summon spirecraft:fortune_teller` |
| 审判 | 总仲裁官 | `/summon spirecraft:judge` |
| 长者兰伟德 | 长者兰伟德 | `/summon spirecraft:ranwid` |
| 遗物交换商 | 遗物交换商 | `/summon spirecraft:relic_trader` |
| 战史学家 付袭 | 战史学家付袭 | `/summon spirecraft:repy` |
| 水漫缮写室 | 抄写员 | `/summon spirecraft:scribe` |
| 灵魂嫁接者 | 灵魂嫁接者 | `/summon spirecraft:spirit_grafter` |
| 茶艺大师 | 茶艺大师 | `/summon spirecraft:tea_master` |
| 打造时间 | 疯狂科学家 | `/summon spirecraft:tinker` |
| 战将神龛 | 战将之影 | `/summon spirecraft:warlord` |
| 迷失鬼火 | 迷失鬼火 | `/summon spirecraft:wisp` |
| 欢迎来到旺购百货 | 旺购店员 | `/summon spirecraft:wongo` |
| 落难瓦皮 | 瓦皮 | `/summon spirecraft:wuppy` |
| 诺奴佩普的浴场 | 诺奴佩普（先拿走馈赠，再右键一次） | `/summon spirecraft:nonupeipe` |

## 群系 Biomes

| 群系 | 中文名 | locate |
|---|---|---|
| `spirecraft:beach_docks` | 暗港海滩 | `/locate biome spirecraft:beach_docks` |
| `spirecraft:egg_hive_caves` | 虫卵巢穴洞穴 | `/locate biome spirecraft:egg_hive_caves` |
| `spirecraft:hive_caves` | 巢穴洞穴 | `/locate biome spirecraft:hive_caves` |
| `spirecraft:ink_spring_caves` | 墨泉洞穴 | `/locate biome spirecraft:ink_spring_caves` |
| `spirecraft:misty_overgrowth` | 雾密林 | `/locate biome spirecraft:misty_overgrowth` |
| `spirecraft:mushroom_overgrowth` | 蘑菇密林 | `/locate biome spirecraft:mushroom_overgrowth` |
| `spirecraft:overgrowth` | 密林 | `/locate biome spirecraft:overgrowth` |
| `spirecraft:polluted_sea` | 污染海域 | `/locate biome spirecraft:polluted_sea` |
| `spirecraft:sparse_hive_caves` | 稀疏巢穴洞穴 | `/locate biome spirecraft:sparse_hive_caves` |
| `spirecraft:stone_forest_docks` | 石林暗港 | `/locate biome spirecraft:stone_forest_docks` |
| `spirecraft:waterfalls` | 瀑布 | `/locate biome spirecraft:waterfalls` |

## 开发用

- 自测：`powershell -File tools/selftest.ps1`（开一个测试世界跑全部自动检查，日志里 `[SelfTest] DONE`）。
- 截图：`powershell -File tools/shots.ps1 <脚本>`（见 `dev/ClientShots.java` 的脚本命令），图片在 `run/screenshots/`。
- 重新生成结构模板与战利品表：`node tools/structures/build.js`；重新生成本文件：`node tools/gen_commands_doc.js`。
