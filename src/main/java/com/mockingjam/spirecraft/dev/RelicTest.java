package com.mockingjam.spirecraft.dev;

import static com.mockingjam.spirecraft.dev.SelfTest.check;
import static com.mockingjam.spirecraft.dev.SelfTest.items;
import static com.mockingjam.spirecraft.dev.SelfTest.lootRateAny;
import static com.mockingjam.spirecraft.dev.SelfTest.report;
import static com.mockingjam.spirecraft.dev.SelfTest.step;

import com.mockingjam.spirecraft.SpireCraft;
import com.mockingjam.spirecraft.effect.ModEffects;
import com.mockingjam.spirecraft.effect.SpireEffectEvents;
import com.mockingjam.spirecraft.item.RelicItem;
import com.mockingjam.spirecraft.item.RelicPouchItem;
import com.mockingjam.spirecraft.item.RelicPouchMenu;
import com.mockingjam.spirecraft.mob.ScriptedMonster;
import com.mockingjam.spirecraft.mob.SpireMerchant;
import com.mockingjam.spirecraft.registry.ModEntities;
import com.mockingjam.spirecraft.registry.ModItems;
import com.mockingjam.spirecraft.relic.RelicEvents;
import com.mockingjam.spirecraft.weapon.Abilities;
import com.mockingjam.spirecraft.weapon.projectile.OrbWisp;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceKey;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.util.ProblemReporter;
import net.minecraft.world.Difficulty;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.entity.monster.Enemy;
import net.minecraft.world.entity.projectile.Arrow;
import net.minecraft.world.inventory.ClickType;
import net.minecraft.world.item.DyeColor;
import net.minecraft.world.item.Instruments;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.alchemy.PotionContents;
import net.minecraft.world.item.alchemy.Potions;
import net.minecraft.world.item.component.Fireworks;
import net.minecraft.world.item.component.InstrumentComponent;
import net.minecraft.world.item.crafting.SmithingRecipe;
import net.minecraft.world.item.crafting.SmithingRecipeInput;
import net.minecraft.world.item.enchantment.Enchantment;
import net.minecraft.world.item.enchantment.Enchantments;
import net.minecraft.world.level.storage.TagValueInput;
import net.minecraft.world.level.storage.TagValueOutput;
import net.minecraft.world.level.storage.loot.BuiltInLootTables;
import net.minecraft.world.level.storage.loot.LootParams;
import net.minecraft.world.level.storage.loot.LootTable;
import net.minecraft.world.level.storage.loot.parameters.LootContextParamSets;
import net.minecraft.world.level.storage.loot.parameters.LootContextParams;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.registries.RegistryObject;

/**
 * The second batch of relics (#11, docs/design/relics.md) and what the Ancients' relics share with it, part of {@link SelfTest}. Every case plays a short fight of its
 * own within one server tick: {@link #pass} lets time run for the player and the relics only.
 */
final class RelicTest {
    private static final int HOUR = 100_000; // longer than anything a relic gives

    private static ServerPlayer player;
    private static Mob foe;
    private static Difficulty difficulty;

    private RelicTest() {}

    static void plan() {
        step(0, s -> {
            SelfTest.reset(s);
            player = SelfTest.mockPlayer(s);
            var spawn = s.getRespawnData().pos();
            player.teleportTo((spawn.getX() & ~15) + 8, spawn.getY() + 2, (spawn.getZ() & ~15) + 8);
            difficulty = s.getDifficulty();
            s.getServer().setDifficulty(Difficulty.NORMAL, true); // mobs hit for exactly what the test says
        });
        step(1, RelicTest::shields);
        step(1, RelicTest::shieldsUpToACeiling);
        step(1, RelicTest::firstAttacks);
        step(1, RelicTest::attackBonuses);
        step(1, RelicTest::attackStreaks);
        step(1, RelicTest::startOfCombat);
        step(1, RelicTest::endOfCombat);
        step(1, RelicTest::turns);
        step(1, RelicTest::defence);
        step(1, RelicTest::stacks);
        step(1, RelicTest::waitingPotions);
        step(1, RelicTest::ancients);
        step(1, RelicTest::beltBuckle);
        step(1, RelicTest::royalPoison);
        step(1, RelicTest::ticket);
        step(1, RelicTest::newBody);
        step(1, RelicTest::forging);
        step(1, RelicTest::loot);
        step(1, RelicTest::merchant);
        step(0, s -> {
            s.getServer().setDifficulty(difficulty, true);
            clearFoes(s);
            s.getServer().getPlayerList().remove(player);
        });
    }

    // ---------------------------------------------------------------- tools
    /** Before a fight: a rested player with only these relics, and one mob with plenty of health beside them. */
    @SafeVarargs
    private static void prepare(ServerLevel s, RegistryObject<Item>... relics) {
        player.getInventory().clearContent();
        for (EquipmentSlot slot : EquipmentSlot.values()) player.setItemSlot(slot, ItemStack.EMPTY);
        player.removeAllEffects();
        RelicEvents.skip(HOUR); // ends whatever was going on
        pass(1);
        player.setAbsorptionAmount(0);
        player.setHealth(20);
        player.getFoodData().setFoodLevel(10); // neither heals nor starves
        player.getFoodData().setSaturation(0);
        clearFoes(s);
        foe = spawn(s, EntityType.ZOMBIE);
        player.getInventory().setItem(9, SelfTest.pouchWith(items(List.of(relics))));
        pass(10); // the Belt Buckle looks twice a second
    }

    private static void clearFoes(ServerLevel s) {
        for (Mob mob : s.getEntitiesOfClass(Mob.class, player.getBoundingBox().inflate(32), m -> m instanceof Enemy)) mob.discard();
    }

    private static <T extends Mob> T spawn(ServerLevel s, EntityType<T> type) {
        T mob = type.spawn(s, player.blockPosition(), EntitySpawnReason.COMMAND);
        mob.setNoAi(true);
        mob.teleportTo(player.getX() + 2, player.getY(), player.getZ());
        for (EquipmentSlot slot : EquipmentSlot.values()) mob.setItemSlot(slot, ItemStack.EMPTY);
        mob.getAttribute(Attributes.ARMOR).setBaseValue(0);
        mob.getAttribute(Attributes.MAX_HEALTH).setBaseValue(500);
        mob.setHealth(500);
        return mob;
    }

    /** Time for the player (nothing else ticks them: their connection is a fake) and for the relics. */
    private static void pass(int ticks) {
        for (int i = 0; i < ticks; i++) {
            RelicEvents.skip(1);
            player.tickCount++;
            player.doTick();
        }
    }

    /** The player hits a mob in melee. Returns the HP it lost. */
    private static float hit(ServerLevel s, LivingEntity target, float damage) {
        return hurt(s, target, player.damageSources().playerAttack(player), damage);
    }

    private static float hit(ServerLevel s, float damage) {
        return hit(s, foe, damage);
    }

    /** The mob hits the player. Returns the HP lost. */
    private static float struck(ServerLevel s, float damage) {
        return hurt(s, player, player.damageSources().mobAttack(foe), damage);
    }

    private static float shot(ServerLevel s, ItemStack weapon, float damage) {
        var arrow = new Arrow(s, player, new ItemStack(Items.ARROW), weapon);
        return hurt(s, foe, player.damageSources().arrow(arrow, player), damage);
    }

    private static float hurt(ServerLevel s, LivingEntity target, net.minecraft.world.damagesource.DamageSource source, float damage) {
        target.invulnerableTime = 0;
        float before = target.getHealth();
        target.hurtServer(s, source, damage);
        return before - target.getHealth();
    }

    private static boolean asleep(Mob mob) {
        return mob instanceof ScriptedMonster monster && (monster.state() & ScriptedMonster.ASLEEP) != 0;
    }

    private static float absorption() {
        return player.getAbsorptionAmount();
    }

    private static int stacks(RegistryObject<MobEffect> effect) {
        return ModEffects.stacks(player, effect);
    }

    private static void effect(LivingEntity target, RegistryObject<MobEffect> effect, int stacks) {
        target.addEffect(new MobEffectInstance(ModEffects.holder(effect), 100_000, stacks - 1));
    }

    private static ItemStack enchanted(ServerLevel s, Item item, ResourceKey<Enchantment> enchantment) {
        ItemStack stack = new ItemStack(item);
        stack.enchant(s.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).getOrThrow(enchantment), 1);
        return stack;
    }

    // ---------------------------------------------------------------- absorption
    private static void shields(ServerLevel s) {
        prepare(s, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(59);
        check("horn cleat: nothing before 3 s", absorption(), 0);
        pass(1);
        check("horn cleat: 6 absorption after 3 s", absorption(), 6);
        pass(299);
        check("horn cleat: still there within 15 s", absorption(), 6);
        pass(1);
        check("horn cleat: gone after 15 s", absorption(), 0);
        check("horn cleat: leaves no room behind", player.getMaxAbsorption(), 0);

        prepare(s, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        check("absorption takes a hit of 4", struck(s, 4), 0);
        check("absorption: 6 - 4", absorption(), 2);
        check("absorption: 2 left of a hit of 5 -> 3 HP lost", struck(s, 5), 3);
        pass(300);
        check("used up absorption takes nothing more when it ends", absorption(), 0);
        check("... and no health", player.getHealth(), 17);

        prepare(s, ModItems.HORN_CLEAT, ModItems.CAPTAINS_WHEEL);
        hit(s, 1);
        pass(120);
        check("horn cleat + captain's wheel (6 s): 6 + 8", absorption(), 14);
        struck(s, 3);
        pass(240);
        check("the cleat ends first and has paid for the hit: 8 left", absorption(), 8);
        pass(60);
        check("captain's wheel: gone after 15 s", absorption(), 0);

        // next to the vanilla Absorption effect of the Anchor (15 s from the start)
        prepare(s, ModItems.ANCHOR, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        check("anchor + horn cleat: 4 + 6", absorption(), 10);
        struck(s, 5);
        check("anchor + horn cleat: 10 - 5", absorption(), 5);
        pass(245);
        check("the anchor ends: 1 point of the cleat left", absorption(), 1);
        pass(60);
        check("... and that ends too", absorption(), 0);

        prepare(s, ModItems.HORN_CLEAT, ModItems.ODDLY_SMOOTH_STONE);
        hit(s, 1);
        pass(60);
        check("horn cleat with 1 dexterity: 7", absorption(), 7);
        prepare(s, ModItems.HORN_CLEAT);
        effect(player, ModEffects.FRAIL, 1);
        hit(s, 1);
        pass(60);
        check("horn cleat while frail: floor(6 * 0.75)", absorption(), 4);

        prepare(s, ModItems.DIAMOND_DIADEM);
        hit(s, 1);
        check("diamond diadem: 8 absorption at once", absorption(), 8);
        for (int i = 0; i < 11; i++) {
            pass(100);
            hit(s, 1);
        }
        pass(99);
        check("diamond diadem: lasts through a long fight", absorption(), 8);
        pass(1);
        check("diamond diadem: 60 s at most", absorption(), 0);
        prepare(s, ModItems.DIAMOND_DIADEM);
        hit(s, 1);
        pass(RelicEvents.COMBAT_GAP);
        check("diamond diadem: there while the fight lasts", absorption(), 8);
        pass(1);
        check("diamond diadem: gone with the fight", absorption(), 0);
        prepare(s, ModItems.DIAMOND_DIADEM, ModItems.ANCHOR, ModItems.ODDLY_SMOOTH_STONE);
        hit(s, 1);
        pass(2);
        check("diamond diadem + anchor, each with 1 dexterity: 9 + 5", absorption(), 14);
        // the off-hand fan tops up to 6 and used to pull more than that down
        prepare(s, ModItems.DIAMOND_DIADEM);
        player.setItemInHand(InteractionHand.OFF_HAND, new ItemStack(ModItems.DANSE_MACABRE.get()));
        hit(s, 1);
        Abilities.danseMacabre(player);
        check("danse macabre leaves 8 absorption alone", absorption(), 8);

        // an Absorption effect that starts later adds to the relics' points, where vanilla only raises the sum to its level
        prepare(s, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        apple();
        check("horn cleat, then a golden apple: 6 + 4", absorption(), 10);
        pass(2);
        check("... room for exactly that", player.getMaxAbsorption(), 10);
        struck(s, 2);
        pass(298);
        check("... the cleat ends and has paid for the hit: the apple's 4 stay", absorption(), 4);
        report("... with its effect", player.hasEffect(MobEffects.ABSORPTION));
        apple();
        check("a second apple adds nothing to the first", absorption(), 4);
        prepare(s, ModItems.HORN_CLEAT, ModItems.ODDLY_SMOOTH_STONE);
        hit(s, 1);
        pass(60);
        apple();
        pass(2);
        check("... with 1 dexterity: 7 + 5", absorption(), 12);
        prepare(s, ModItems.SAI);
        hit(s, 1);
        pass(120);
        apple();
        pass(60);
        check("sai at its 4, then a golden apple: 4 + 4", absorption(), 8);
        prepare(s, ModItems.HORN_CLEAT, ModItems.ANCHOR);
        hit(s, 1);
        pass(201);
        hit(s, 1);
        check("a new fight while the cleat's 6 are up: the anchor still gives 4", absorption(), 10);

        prepare(s, ModItems.ANCHOR, ModItems.BELT_BUCKLE, ModItems.ODDLY_SMOOTH_STONE);
        check("a blow of 5 begins the fight: the anchor's 4 and 3 for dexterity take it", struck(s, 5), 0);
        check("... 2 are left", absorption(), 2);

        // blows through armor leave fractions, and fractions leave rounding errors
        prepare(s, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        struck(s, 1.6F);
        pass(1);
        effect(player, ModEffects.FRAIL, 1);
        apple();
        pass(2);
        check("4.4 points of the cleat, frail, a golden apple: + floor(4 * 0.75)", absorption(), 7.4F);
        prepare(s);
        effect(player, ModEffects.DEXTERITY, 1);
        player.setAbsorptionAmount(1E-6F);
        pass(1);
        report("a rounding error is not half a heart", absorption() == 0);
    }

    /** The effect of a golden apple. */
    private static void apple() {
        player.addEffect(new MobEffectInstance(MobEffects.ABSORPTION, 2400, 0));
    }

    private static void shieldsUpToACeiling(ServerLevel s) {
        prepare(s, ModItems.SAI);
        hit(s, 1);
        pass(60);
        check("sai: 2 after 3 s", absorption(), 2);
        pass(60);
        check("sai: 4 after 6 s", absorption(), 4);
        pass(60);
        check("sai: not more than 4", absorption(), 4);
        prepare(s, ModItems.SAI, ModItems.ANCHOR);
        hit(s, 1);
        pass(60);
        check("sai: the anchor's 4 count towards the 4", absorption(), 4);
        prepare(s, ModItems.SAI, ModItems.ODDLY_SMOOTH_STONE);
        hit(s, 1);
        pass(180);
        check("sai: with 1 dexterity up to 5", absorption(), 5);

        prepare(s, ModItems.RIPPLE_BASIN);
        hit(s, 1);
        pass(30);
        hit(s, 1);
        pass(59);
        check("ripple basin: an attack starts the 3 s again", absorption(), 0);
        pass(1);
        check("ripple basin: 2 after 3 s without an attack", absorption(), 2);
        struck(s, 1); // 1 left; being hit is no attack
        pass(60);
        check("ripple basin: being hit does not matter", absorption(), 3);
        for (int i = 0; i < 4; i++) {
            struck(s, 0.5F);
            pass(60);
        }
        check("ripple basin: not more than 6", absorption(), 6);

        prepare(s, ModItems.SELF_FORMING_CLAY);
        struck(s, 2);
        pass(59);
        check("self-forming clay: nothing before 3 s", absorption(), 0);
        pass(1);
        check("self-forming clay: 1 after 3 s", absorption(), 1);
        for (int i = 0; i < 6; i++) struck(s, 2);
        pass(60);
        check("self-forming clay: at most 4", absorption(), 4);
        prepare(s, ModItems.SELF_FORMING_CLAY, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        struck(s, 5);
        pass(60);
        check("self-forming clay: absorbed damage is no loss", absorption(), 1);

        prepare(s, ModItems.DAUGHTER_OF_THE_WIND);
        hit(s, 1);
        check("daughter of the wind: 1 per attack", absorption(), 1);
        hit(s, 1);
        check("daughter of the wind: once a second", absorption(), 1);
        for (int i = 0; i < 6; i++) {
            pass(20);
            hit(s, 1);
        }
        check("daughter of the wind: at most 4", absorption(), 4);
    }

    // ---------------------------------------------------------------- attacks
    private static void firstAttacks(ServerLevel s) {
        prepare(s, ModItems.AKABEKO);
        check("akabeko: first attack 4+3", hit(s, 4), 7);
        check("akabeko: second attack 4", hit(s, 4), 4);
        pass(RelicEvents.COMBAT_GAP + 1);
        check("akabeko: again in the next fight", hit(s, 4), 7);
        prepare(s, ModItems.AKABEKO);
        struck(s, 1);
        check("akabeko: also when the mob began the fight", hit(s, 4), 7);

        prepare(s, ModItems.THROWING_AXE);
        check("throwing axe: first attack doubled", hit(s, 4), 8);
        check("throwing axe: second attack 4", hit(s, 4), 4);
        prepare(s, ModItems.THROWING_AXE, ModItems.AKABEKO);
        check("throwing axe + akabeko: (4+3)*2", hit(s, 4), 14);

        // what is no attack, or none on a foe, leaves the first attack to come
        prepare(s, ModItems.AKABEKO, ModItems.THROWING_AXE);
        effect(player, ModEffects.STRENGTH, 1);
        check("a snowball with 1 strength: 1", hit(s, 0), 1);
        check("... is not the first attack: (4+1+3)*2", hit(s, 4), 16);
        prepare(s, ModItems.AKABEKO, ModItems.THROWING_AXE, ModItems.MINIATURE_CANNON);
        check("the strike of a lightning orb: 3", orbStrike(s, 3), 3);
        report("... starts the fight", RelicEvents.combat(player).active());
        check("... but is not the first attack", hit(s, 4), 14);
        prepare(s, ModItems.AKABEKO);
        var pig = spawn(s, EntityType.PIG);
        check("a pig is no foe: 4", hit(s, pig, 4), 4);
        report("... no fight", !RelicEvents.combat(player).active());
        check("... and not the first attack", hit(s, 4), 7);
        pig.discard();
    }

    /** What a lightning orb does by itself every 3 seconds. */
    private static float orbStrike(ServerLevel s, float damage) {
        var wisp = OrbWisp.launch(s, player, player.position(), foe, damage, false);
        wisp.discard();
        return hurt(s, foe, player.damageSources().indirectMagic(wisp, player), damage);
    }

    private static void attackBonuses(ServerLevel s) {
        ItemStack bow = new ItemStack(Items.BOW), sword = new ItemStack(Items.IRON_SWORD);

        prepare(s, ModItems.STRIKE_DUMMY);
        check("strike dummy: bare hands 4", hit(s, 4), 4);
        for (var strike : List.of(Items.IRON_SWORD, ModItems.REGENT_STRIKE.get(), ModItems.CLEAVER.get(), ModItems.ORICHALCUM_SWORD.get())) {
            player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(strike));
            check("strike dummy: " + strike + " 4+1", hit(s, 4), 5);
        }
        check("strike dummy: an arrow is no Strike", shot(s, bow, 4), 4);
        player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(Items.IRON_PICKAXE));
        check("strike dummy: nor is a pickaxe", hit(s, 4), 4);

        prepare(s, ModItems.MINIATURE_CANNON);
        check("miniature cannon: arrow 4+1", shot(s, bow, 4), 5);
        check("miniature cannon: melee 4", hit(s, 4), 4);

        prepare(s, ModItems.MYSTIC_LIGHTER);
        player.setItemInHand(InteractionHand.MAIN_HAND, sword);
        check("mystic lighter: plain sword 4", hit(s, 4), 4);
        report("mystic lighter: plain sword does not burn", foe.getRemainingFireTicks() <= 0);
        player.setItemInHand(InteractionHand.MAIN_HAND, enchanted(s, Items.IRON_SWORD, Enchantments.UNBREAKING));
        check("mystic lighter: enchanted sword 4+1", hit(s, 4), 5);
        check("mystic lighter: burns for 2 s", foe.getRemainingFireTicks(), 40);
        foe.clearFire();
        check("mystic lighter: arrow of a plain bow 4", shot(s, bow, 4), 4);
        check("mystic lighter: arrow of an enchanted bow 4+1", shot(s, enchanted(s, Items.BOW, Enchantments.UNBREAKING), 4), 5);

        prepare(s, ModItems.THE_BOOT);
        check("the boot: 1 -> 3", hit(s, 1), 3);
        check("the boot: 4 stays 4", hit(s, 4), 4);
        check("the boot: arrow 2 -> 3", shot(s, bow, 2), 3);
        check("the boot: nothing out of nothing", hit(s, 0), 0);
        hit(s, 1);
        float before = foe.getHealth();
        foe.invulnerableTime = 15;
        foe.hurtServer(s, player.damageSources().playerAttack(player), 1.5F);
        check("the boot: a click that only adds the difference stays small", before - foe.getHealth(), 0.5F);
        hit(s, 8);
        before = foe.getHealth();
        foe.hurtServer(s, player.damageSources().playerAttack(player), 10);
        check("the boot: nor is a second arrow raised that adds 2 in the same tick", before - foe.getHealth(), 2);
        effect(player, ModEffects.STRENGTH, 1);
        check("the boot: a snowball with 1 strength stays at 1", hit(s, 0), 1);
        player.removeAllEffects();
        effect(player, ModEffects.WEAK, 1);
        check("the boot: weak 3*0.75 -> 3", hit(s, 3), 3);

        prepare(s, ModItems.PAPER_PHROG);
        effect(foe, ModEffects.VULNERABLE, 1);
        check("paper phrog: vulnerable 4*1.75", hit(s, 4), 7);
        check("paper phrog: the strike of an orb is no attack: 3*1.5", orbStrike(s, 3), 4.5F);
        prepare(s);
        effect(foe, ModEffects.VULNERABLE, 1);
        check("without it: vulnerable 4*1.5", hit(s, 4), 6);

        prepare(s, ModItems.MIGHTY_WINGS);
        hit(s, 9);
        check("mighty wings: 9 damage is not enough", stacks(ModEffects.STRENGTH), 0);
        hit(s, 10);
        check("mighty wings: 10 damage -> 2 strength", stacks(ModEffects.STRENGTH), 2);
        hit(s, 10);
        hit(s, 10);
        check("mighty wings: at most 4", stacks(ModEffects.STRENGTH), 4);
        prepare(s, ModItems.MIGHTY_WINGS);
        foe.getAttribute(Attributes.ARMOR).setBaseValue(20);
        hit(s, 10);
        check("mighty wings: what armor stops does not count", stacks(ModEffects.STRENGTH), 0);
    }

    private static void attackStreaks(ServerLevel s) {
        prepare(s, ModItems.KUNAI, ModItems.SHURIKEN, ModItems.ORNAMENTAL_FAN, ModItems.KUSARIGAMA);
        hit(s, 1);
        hit(s, 1);
        check("two attacks: no dexterity yet", stacks(ModEffects.DEXTERITY), 0);
        hit(s, 1);
        check("kunai: third attack -> 1 dexterity", stacks(ModEffects.DEXTERITY), 1);
        check("shuriken: third attack -> 1 strength", stacks(ModEffects.STRENGTH), 1);
        check("ornamental fan: third attack -> 2 absorption (+1 dexterity)", absorption(), 3);
        float before = foe.getHealth();
        pass(1);
        check("kusarigama: 2 damage, no strength in it", before - foe.getHealth(), 2);
        pass(60);
        check("kusarigama: once per three attacks", before - foe.getHealth(), 2);

        prepare(s, ModItems.KUNAI);
        for (int i = 0; i < 12; i++) hit(s, 1);
        check("kunai: at most 3 dexterity", stacks(ModEffects.DEXTERITY), 3);
        prepare(s, ModItems.KUNAI);
        for (int i = 0; i < 6; i++) {
            hit(s, 1);
            pass(40);
        }
        check("kunai: slow attacks do not add up", stacks(ModEffects.DEXTERITY), 0);
        prepare(s, ModItems.KUNAI);
        for (int i = 0; i < 6; i++) {
            hit(s, 1);
            pass(22);
        }
        check("kunai: every third blow of a slow weapon (22 ticks each)", stacks(ModEffects.DEXTERITY), 2);
        prepare(s, ModItems.KUNAI);
        for (int gap : new int[] {50, 14, 14, 1}) {
            hit(s, 1);
            pass(gap);
        }
        check("kunai: the last three count, whatever came before", stacks(ModEffects.DEXTERITY), 1);
        prepare(s, ModItems.ORNAMENTAL_FAN);
        for (int i = 0; i < 12; i++) hit(s, 1);
        check("ornamental fan: at most 6", absorption(), 6);

        // more dexterity must not cost absorption that the old dexterity made room for
        prepare(s, ModItems.ANCHOR, ModItems.ODDLY_SMOOTH_STONE, ModItems.KUNAI);
        hit(s, 1);
        pass(2);
        check("anchor with 1 dexterity: 5", absorption(), 5);
        hit(s, 1);
        hit(s, 1);
        check("... kunai: 2 dexterity", stacks(ModEffects.DEXTERITY), 2);
        pass(2);
        check("... and still 5 absorption", absorption(), 5);
    }

    // ---------------------------------------------------------------- the course of a fight
    private static void startOfCombat(ServerLevel s) {
        prepare(s, ModItems.FESTIVE_POPPER, ModItems.VAJRA);
        var enderman = spawn(s, EntityType.ENDERMAN);
        var angry = spawn(s, EntityType.ZOMBIFIED_PIGLIN);
        angry.setTarget(player);
        var calm = spawn(s, EntityType.ZOMBIFIED_PIGLIN);
        calm.setTarget(null);
        var piglin = spawn(s, EntityType.PIGLIN);
        var pig = spawn(s, EntityType.PIG);
        player.setItemSlot(EquipmentSlot.HEAD, new ItemStack(Items.GOLDEN_HELMET));
        hit(s, 1);
        check("festive popper: not inside the attack itself", 500 - foe.getHealth(), 1);
        pass(1);
        check("festive popper: 3 damage, no strength in it", 500 - foe.getHealth(), 1 + 3);
        check("festive popper: leaves an enderman alone", 500 - enderman.getHealth(), 0);
        check("festive popper: leaves a calm zombified piglin alone", 500 - calm.getHealth(), 0);
        check("festive popper: hits one that is after the player", 500 - angry.getHealth(), 3);
        check("festive popper: leaves a piglin alone that sees gold", 500 - piglin.getHealth(), 0);
        check("festive popper: leaves a pig alone", 500 - pig.getHealth(), 0);
        pass(100);
        check("festive popper: once", 500 - foe.getHealth(), 1 + 3);
        pig.discard();
        prepare(s, ModItems.FESTIVE_POPPER);
        piglin = spawn(s, EntityType.PIGLIN);
        hit(s, 1);
        pass(1);
        check("festive popper: hits a piglin that sees no gold", 500 - piglin.getHealth(), 3);
        prepare(s, ModItems.FESTIVE_POPPER, ModItems.TWISTED_FUNNEL);
        enderman = spawn(s, EntityType.ENDERMAN);
        var far = spawn(s, EntityType.ZOMBIE);
        far.teleportTo(player.getX() + 10, player.getY(), player.getZ());
        var sleeper = spawn(s, ModEntities.SCRIPTED.get("mecha_knight").get());
        report("a monster that sleeps", asleep(sleeper));
        hit(s, enderman, 1);
        check("twisted funnel: poisons the enderman the player attacks", ModEffects.stacks(enderman, ModEffects.POISON), 2);
        pass(1);
        check("festive popper: hits the enderman the player attacks", 500 - enderman.getHealth(), 1 + 3);
        check("festive popper: 8 blocks and no further", 500 - far.getHealth(), 0);
        check("festive popper: lets sleepers sleep", 500 - sleeper.getHealth(), 0);
        report("... they do", asleep(sleeper));
        prepare(s, ModItems.FESTIVE_POPPER);
        sleeper = spawn(s, ModEntities.SCRIPTED.get("bygone_effigy").get());
        hit(s, sleeper, 1);
        report("festive popper: a sleeper the player attacks", asleep(sleeper));
        float left = sleeper.getHealth();
        pass(1);
        check("... is fair game", left - sleeper.getHealth(), 3);
        prepare(s, ModItems.FESTIVE_POPPER);
        sleeper = spawn(s, ModEntities.SCRIPTED.get("bygone_effigy").get());
        hit(s, sleeper, 1);
        hit(s, 1); // the sweep of the same sword
        left = sleeper.getHealth();
        pass(1);
        check("festive popper: ... also when others were hit after it", left - sleeper.getHealth(), 3);
        pass(RelicEvents.COMBAT_GAP);
        left = sleeper.getHealth();
        hit(s, 1);
        pass(1);
        check("... but not in the next fight", left - sleeper.getHealth(), 0);
        prepare(s, ModItems.FESTIVE_POPPER, ModItems.TWISTED_FUNNEL, ModItems.MR_STRUGGLES);
        foe = spawn(s, ModEntities.SCRIPTED.get("bygone_effigy").get());
        orbStrike(s, 3);
        left = foe.getHealth();
        pass(60);
        check("a sleeper that an orb has struck: relics still leave it alone", left - foe.getHealth(), 0);
        report("... and asleep", asleep(foe));
        for (var relic : List.of(ModItems.KUSARIGAMA, ModItems.PARRYING_SHIELD, ModItems.MR_STRUGGLES, ModItems.STONE_CALENDAR)) {
            prepare(s, relic);
            enderman = spawn(s, EntityType.ENDERMAN);
            sleeper = spawn(s, ModEntities.SCRIPTED.get("mecha_knight").get());
            apple(); // the absorption the shield asks for
            float byHand = 0;
            for (int i = 0; i < 30; i++) {
                byHand += hit(s, 1);
                pass(15);
            }
            String name = relic.getId().getPath();
            report(name + ": hits the foe", 500 - foe.getHealth() > byHand + 1);
            check(name + ": leaves an enderman and a sleeper alone", 1000 - enderman.getHealth() - sleeper.getHealth(), 0);
            report("... who sleeps on", asleep(sleeper));
        }

        // a relic's strike leaves the invulnerable time as it was
        prepare(s, ModItems.FESTIVE_POPPER);
        hit(s, 4);
        pass(1);
        left = foe.getHealth();
        foe.hurtServer(s, player.damageSources().playerAttack(player), 4);
        check("festive popper: the invulnerable time still stops the next blow", left - foe.getHealth(), 0);
        prepare(s, ModItems.ROYAL_POISON);
        struck(s, 5);
        pass(1);
        left = player.getHealth();
        player.hurtServer(s, player.damageSources().mobAttack(foe), 5);
        check("royal poison: ... also for the player", left - player.getHealth(), 0);

        prepare(s, ModItems.TWISTED_FUNNEL);
        enderman = spawn(s, EntityType.ENDERMAN);
        hit(s, 1);
        check("twisted funnel: 2 poison", ModEffects.stacks(foe, ModEffects.POISON), 2);
        check("twisted funnel: leaves an enderman alone", ModEffects.stacks(enderman, ModEffects.POISON), 0);

        prepare(s, ModItems.BATH_TOWEL, ModItems.SWORD_OF_JADE);
        player.setHealth(10);
        hit(s, 1);
        check("bath towel: heals 3", player.getHealth(), 13);
        check("sword of jade: 2 strength", stacks(ModEffects.STRENGTH), 2);
        hit(s, 1);
        check("bath towel: once per fight", player.getHealth(), 13);

        prepare(s, ModItems.WONGO_BADGE, ModItems.CIRCLET);
        check("wongo badge and circlet: nothing happens", hit(s, 4), 4);
    }

    private static void endOfCombat(ServerLevel s) {
        for (boolean both : new boolean[] {false, true}) {
            if (both) prepare(s, ModItems.BURNING_BLOOD, ModItems.BLACK_BLOOD);
            else prepare(s, ModItems.BLACK_BLOOD);
            hit(s, 1000);
            player.setHealth(5);
            pass(RelicEvents.COMBAT_GAP);
            check("black blood: not before the end", player.getHealth(), 5);
            pass(1);
            check("black blood" + (both ? " with burning blood" : "") + ": 5 -> 13 health", player.getHealth(), 13);
        }
        prepare(s, ModItems.BLACK_BLOOD);
        player.setHealth(5);
        hit(s, 1);
        pass(RelicEvents.COMBAT_GAP + 1);
        check("black blood: nothing without a kill", player.getHealth(), 5);

        // a relic's own damage is credited, but it does not keep the fight going
        prepare(s, ModItems.MR_STRUGGLES, ModItems.BLACK_BLOOD);
        var weak = spawn(s, EntityType.ZOMBIE);
        weak.setHealth(1);
        player.setHealth(5);
        hit(s, 1);
        pass(RelicEvents.COMBAT_GAP);
        report("relic damage: kills", !weak.isAlive());
        report("relic damage: the fight is still on after 10 s", RelicEvents.combat(player).active());
        pass(1);
        report("relic damage: does not keep the fight going", !RelicEvents.combat(player).active());
        check("relic damage: its kill counts for black blood", player.getHealth(), 13);
    }

    private static void turns(ServerLevel s) {
        prepare(s, ModItems.SPARKLING_ROUGE);
        hit(s, 1);
        pass(119);
        check("sparkling rouge: nothing before 6 s", stacks(ModEffects.STRENGTH) + stacks(ModEffects.DEXTERITY), 0);
        pass(1);
        check("sparkling rouge: 1 strength after 6 s", stacks(ModEffects.STRENGTH), 1);
        check("sparkling rouge: 1 dexterity after 6 s", stacks(ModEffects.DEXTERITY), 1);

        prepare(s, ModItems.STONE_CALENDAR);
        float dealt = 0;
        for (int i = 0; i < 4; i++) {
            dealt += hit(s, 1);
            pass(100);
        }
        dealt += hit(s, 1);
        pass(19);
        check("stone calendar: nothing before 21 s", 500 - foe.getHealth(), dealt);
        pass(1);
        check("stone calendar: 10 damage after 21 s", 500 - foe.getHealth(), dealt + 10);
        for (int i = 0; i < 5; i++) {
            pass(100);
            dealt += hit(s, 1);
        }
        check("stone calendar: once per fight", 500 - foe.getHealth(), dealt + 10);

        prepare(s, ModItems.MR_STRUGGLES);
        var far = spawn(s, EntityType.ZOMBIE);
        far.teleportTo(player.getX() + 8, player.getY(), player.getZ());
        hit(s, 1);
        pass(60);
        check("mr. struggles: 6 blocks and no further", 500 - far.getHealth(), 0);
        prepare(s, ModItems.MR_STRUGGLES);
        float[] perTurn = new float[17];
        hit(s, 1);
        for (int turn = 1; turn <= 16; turn++) {
            float before = foe.getHealth();
            pass(60);
            perTurn[turn] = before - foe.getHealth();
            hit(s, 1);
        }
        check("mr. struggles: 1 damage in turn 1", perTurn[1], 1);
        check("mr. struggles: 1 damage in turn 4", perTurn[4], 1);
        check("mr. struggles: 2 damage after 15 s", perTurn[5], 2);
        check("mr. struggles: 3 damage after 30 s", perTurn[10], 3);
        check("mr. struggles: not more than 3", perTurn[16], 3);

        prepare(s, ModItems.PARRYING_SHIELD);
        hit(s, 1);
        pass(60);
        check("parrying shield: nothing without absorption", 500 - foe.getHealth(), 1);
        player.addEffect(new MobEffectInstance(MobEffects.ABSORPTION, 1000, 0));
        pass(60);
        check("parrying shield: 2 damage with 4 absorption", 500 - foe.getHealth(), 1 + 2);
        struck(s, 1);
        pass(60);
        check("parrying shield: nothing with 3", 500 - foe.getHealth(), 1 + 2);
    }

    // ---------------------------------------------------------------- defence
    private static void defence(ServerLevel s) {
        prepare(s, ModItems.BEATING_REMNANT);
        check("beating remnant: a hit of 12 takes 5", struck(s, 12), 5);
        check("beating remnant: the next one nothing", struck(s, 3), 0);
        pass(59);
        check("beating remnant: ... for 3 s", struck(s, 3), 0);
        pass(1);
        check("beating remnant: then 3", struck(s, 3), 3);
        check("beating remnant: and what is left, 2", struck(s, 3), 2);
        check("beating remnant: no help against the void", hurt(s, player, player.damageSources().fellOutOfWorld(), 7), 7);

        prepare(s, ModItems.DEMON_TONGUE);
        struck(s, 3);
        check("demon tongue: the loss comes first", player.getHealth(), 17);
        pass(1);
        check("demon tongue: heals it", player.getHealth(), 20);
        struck(s, 6);
        pass(100);
        check("demon tongue: not again within 10 s", player.getHealth(), 14);
        pass(100);
        struck(s, 6);
        pass(1);
        check("demon tongue: heals 4 at most", player.getHealth(), 12);
        prepare(s, ModItems.DEMON_TONGUE);
        apple();
        struck(s, Math.nextUp(4F)); // all but a rounding error goes to the absorption
        struck(s, 3);
        pass(1);
        check("demon tongue: does not stir for a rounding error", player.getHealth(), 20);

        prepare(s, ModItems.PAPER_KRANE);
        effect(foe, ModEffects.WEAK, 1);
        check("paper krane: weak foe 10*0.6", struck(s, 10), 6);
        prepare(s);
        effect(foe, ModEffects.WEAK, 1);
        check("without it: weak foe 10*0.75", struck(s, 10), 7.5F);
    }

    /** Strength, Dexterity and Thorns: every relic has its own share, also over several fights. */
    private static void stacks(ServerLevel s) {
        prepare(s, ModItems.VAJRA, ModItems.SWORD_OF_JADE, ModItems.SPARKLING_ROUGE);
        effect(player, ModEffects.STRENGTH, 2);
        for (int fight = 1; fight <= 3; fight++) {
            hit(s, 1);
            pass(120);
            check("fight " + fight + ": potion 2 + vajra 1 + jade 2 + rouge 1 strength", stacks(ModEffects.STRENGTH), 6);
            pass(RelicEvents.COMBAT_GAP);
        }
        player.removeAllEffects();
        pass(1);
        hit(s, 1);
        check("effects gone: vajra and jade give theirs again", stacks(ModEffects.STRENGTH), 3);
        pass(120 + RelicEvents.BUFF_DURATION - 1);
        check("the rouge at 6 s renews the time of all", stacks(ModEffects.STRENGTH), 4);
        pass(2);
        check("strength of relics: gone 30 s after the last of it", stacks(ModEffects.STRENGTH), 0);

        // the potion comes later: vanilla would keep the higher of the two and lose the other
        prepare(s, ModItems.VAJRA, ModItems.SWORD_OF_JADE);
        hit(s, 1);
        potion(3600, 2);
        pass(1);
        check("vajra 1 + jade 2, then a potion of 2: 5 strength", stacks(ModEffects.STRENGTH), 5);
        pass(RelicEvents.COMBAT_GAP);
        hit(s, 1);
        check("... the next fight adds nothing to it", stacks(ModEffects.STRENGTH), 5);
        pass(RelicEvents.BUFF_DURATION - 1);
        check("... for 30 s", stacks(ModEffects.STRENGTH), 5);
        pass(2);
        check("... then the relics' 3 are over and the potion goes on", stacks(ModEffects.STRENGTH), 2);
        hit(s, 1);
        check("... a new fight: they give theirs again", stacks(ModEffects.STRENGTH), 5);
        pass(3600);
        check("... in the end nothing is left", stacks(ModEffects.STRENGTH), 0);

        // three sources: a long weak potion, a relic, a short strong potion
        prepare(s, ModItems.VAJRA);
        potion(3600, 2);
        hit(s, 1);
        check("a potion of 2 + vajra 1", stacks(ModEffects.STRENGTH), 3);
        potion(400, 5);
        pass(399);
        check("... then a short one of 5: 5 + 1", stacks(ModEffects.STRENGTH), 6);
        pass(2);
        check("... it runs out: 2 + 1 again", stacks(ModEffects.STRENGTH), 3);
        pass(200);
        check("... so does vajra: 2", stacks(ModEffects.STRENGTH), 2);
        hit(s, 1);
        check("... and it gives its 1 again", stacks(ModEffects.STRENGTH), 3);
        prepare(s, ModItems.VAJRA);
        potion(400, 5);
        hit(s, 1);
        potion(3600, 2);
        pass(401);
        check("the strong potion first, the long one last: the same 2 + 1", stacks(ModEffects.STRENGTH), 3);

        prepare(s, ModItems.SHURIKEN);
        potion(400, 5);
        for (int i = 0; i < 39; i++) {
            hit(s, 1);
            pass(10);
        }
        check("a potion of 5 for 20 s + shuriken 3", stacks(ModEffects.STRENGTH), 8);
        for (int i = 0; i < 2; i++) {
            hit(s, 1);
            pass(10);
        }
        check("... the shuriken does not keep the potion going", stacks(ModEffects.STRENGTH), 3);

        // what other code does to the effect
        prepare(s, ModItems.SHURIKEN);
        for (int i = 0; i < 9; i++) hit(s, 1);
        for (int i = 0; i < 5; i++) {
            ModEffects.addStacks(player, ModEffects.STRENGTH, 1, 300, 99); // the Bloodletting Dagger
            pass(1);
            for (int k = 0; k < 3; k++) hit(s, 1);
        }
        check("shuriken 3 + 5 times the dagger", stacks(ModEffects.STRENGTH), 8);
        prepare(s, ModItems.VAJRA);
        potion(3600, 2);
        hit(s, 1);
        ModEffects.addStacks(player, ModEffects.STRENGTH, 2, 600, 99); // Brimstone
        pass(1);
        check("a potion of 2 + vajra 1 + brimstone 2", stacks(ModEffects.STRENGTH), 5);
        pass(700);
        check("... and the long potion outlasts them", stacks(ModEffects.STRENGTH), 2);
        prepare(s, ModItems.VAJRA, ModItems.SWORD_OF_JADE);
        hit(s, 1);
        steal(s, "the_lost");
        pass(1);
        check("one of the relics' 3 strength stolen", stacks(ModEffects.STRENGTH), 2);
        potion(3600, 2);
        pass(1);
        steal(s, "the_lost");
        pass(1);
        check("... and one of a potion's 2", stacks(ModEffects.STRENGTH), 3);
        prepare(s, ModItems.VAJRA);
        effect(player, ModEffects.HEX, 1); // time runs twice as fast for buffs
        potion(3600, 2);
        hit(s, 1);
        pass(280);
        check("hexed: a potion of 2 + vajra 1", stacks(ModEffects.STRENGTH), 3);
        pass(40);
        check("... vajra's 30 s are over in 15", stacks(ModEffects.STRENGTH), 2);
        pass(1440);
        check("... the potion's 180 s are not yet", stacks(ModEffects.STRENGTH), 2);
        pass(80);
        check("... but are after 90", stacks(ModEffects.STRENGTH), 0);
        prepare(s, ModItems.SHURIKEN);
        apple();
        effect(player, ModEffects.GALVANIC, 1);
        player.invulnerableTime = 0;
        for (int i = 0; i < 3; i++) hit(s, 1);
        pass(1);
        check("galvanic: a new buff costs 2.5, also from a relic", absorption(), 1.5F);

        // dexterity, and the absorption it makes room for
        prepare(s, ModItems.ODDLY_SMOOTH_STONE, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        player.addEffect(new MobEffectInstance(ModEffects.holder(ModEffects.DEXTERITY), 3600, 1));
        pass(2);
        check("smooth stone 1, then a potion of 2: 3 dexterity", stacks(ModEffects.DEXTERITY), 3);
        check("... and the 7 absorption are still there", absorption(), 7);
    }

    /** The Lost takes a stack of Strength, The Forgotten one of Dexterity. They give it back when they die. */
    private static ScriptedMonster steal(ServerLevel s, String thief) {
        var monster = spawn(s, ModEntities.SCRIPTED.get(thief).get());
        monster.forceMove(s, monster.move(1), player);
        return monster;
    }

    /** Drinks a potion of so many stacks of Strength. */
    private static void potion(int ticks, int strength) {
        player.addEffect(new MobEffectInstance(ModEffects.holder(ModEffects.STRENGTH), ticks, strength - 1));
    }

    /** What waits behind a stronger step of the effect must be there when its turn comes, whatever becomes of that step. */
    private static void waitingPotions(ServerLevel s) {
        for (String then : List.of("the dagger again", "brimstone", "a thief", "hex")) {
            prepare(s, ModItems.VAJRA);
            potion(3600, 2);
            hit(s, 1);
            pass(400);
            ModEffects.addStacks(player, ModEffects.STRENGTH, 1, 300, 99); // the Bloodletting Dagger
            pass(230);
            check("a potion of 2 + the dagger, vajra's time is over", stacks(ModEffects.STRENGTH), 3);
            switch (then) {
                case "brimstone" -> ModEffects.addStacks(player, ModEffects.STRENGTH, 2, 600, 99);
                case "a thief" -> steal(s, "the_lost");
                case "hex" -> effect(player, ModEffects.HEX, 1);
                default -> ModEffects.addStacks(player, ModEffects.STRENGTH, 1, 300, 99);
            }
            pass(700);
            check("... then " + then + ": the potion goes on", stacks(ModEffects.STRENGTH), then.equals("a thief") ? 1 : 2);
        }

        prepare(s, ModItems.VAJRA);
        potion(3600, 256);
        hit(s, 1);
        check("as many stacks as an effect can have, and vajra", stacks(ModEffects.STRENGTH), 256);

        // Hex and the thieves take an effect off to put it on again: that costs no absorption and gives none
        prepare(s);
        effect(player, ModEffects.DEXTERITY, 3);
        apple();
        pass(2);
        effect(player, ModEffects.HEX, 1);
        pass(40);
        check("hexed: a golden apple's 4 + 3 absorption stay", absorption(), 7);
        struck(s, 5);
        pass(40);
        check("... and do not fill up again", absorption(), 2);
        prepare(s);
        player.addEffect(new MobEffectInstance(MobEffects.HEALTH_BOOST, 3600, 0));
        player.setHealth(24);
        effect(player, ModEffects.HEX, 1);
        pass(40);
        check("hexed: the health of a health boost stays too", player.getHealth(), 24);
        prepare(s);
        effect(player, ModEffects.DEXTERITY, 3);
        apple();
        pass(2);
        var thief = steal(s, "the_forgotten");
        pass(2);
        check("one of 3 dexterity stolen: 1 point of 7", absorption(), 6);
        struck(s, 1);
        thief.kill(s);
        pass(2);
        check("... and given back", stacks(ModEffects.DEXTERITY), 3);
        check("... which costs nothing", absorption(), 5);
    }

    private static void ancients(ServerLevel s) {
        prepare(s, ModItems.PHILOSOPHERS_STONE, ModItems.SOZU, ModItems.BLOOD_SOAKED_ROSE, ModItems.VAJRA);
        for (int fight = 1; fight <= 3; fight++) {
            hit(s, 1);
            check("fight " + fight + ": philosopher's stone 2 + sozu 1 + rose 1 + vajra 1 strength", stacks(ModEffects.STRENGTH), 5);
            check("fight " + fight + ": sozu 1 dexterity", stacks(ModEffects.DEXTERITY), 1);
            pass(RelicEvents.COMBAT_GAP + 1);
        }
        pass(RelicEvents.BUFF_DURATION);
        check("the ancients' strength is over after 30 s", stacks(ModEffects.STRENGTH), 0);

        prepare(s, ModItems.SOZU, ModItems.ANCHOR, ModItems.DIAMOND_DIADEM);
        hit(s, 1);
        check("sozu's dexterity counts for the anchor and the diadem: 5 + 9", absorption(), 14);

        prepare(s, ModItems.VERY_HOT_COCOA, ModItems.VAJRA);
        hit(s, 1);
        check("very hot cocoa 2 + vajra 1", stacks(ModEffects.STRENGTH), 3);
        pass(110);
        check("very hot cocoa: still there within 6 s", stacks(ModEffects.STRENGTH), 3);
        pass(20);
        check("very hot cocoa: gone after 6 s, vajra stays", stacks(ModEffects.STRENGTH), 1);
        prepare(s, ModItems.VERY_HOT_COCOA);
        effect(player, ModEffects.STRENGTH, 1);
        for (int fight = 1; fight <= 2; fight++) {
            hit(s, 1);
            check("fight " + fight + ": very hot cocoa 2 + a potion of 1", stacks(ModEffects.STRENGTH), 3);
            pass(RelicEvents.COMBAT_GAP + 1);
            check("fight " + fight + ": afterwards only the potion", stacks(ModEffects.STRENGTH), 1);
        }

        prepare(s, ModItems.PAELS_FLESH);
        effect(player, ModEffects.STRENGTH, 5);
        hit(s, 1);
        pass(119);
        check("pael's flesh: nothing before the third turn", stacks(ModEffects.STRENGTH), 5);
        pass(1);
        check("pael's flesh: 1 from the third turn on", stacks(ModEffects.STRENGTH), 6);
        hit(s, 1);
        pass(180);
        check("pael's flesh: 3 at most, and the potion of 5 stays whole", stacks(ModEffects.STRENGTH), 8);

        prepare(s, ModItems.PAELS_TEARS);
        check("pael's tears: the first attack is an ordinary one", hit(s, 4), 4);
        check("pael's tears: so is the next", hit(s, 4), 4);
        pass(60);
        check("pael's tears: +50% after a turn without attacking", hit(s, 4), 6);
        check("pael's tears: once", hit(s, 4), 4);
    }

    private static void beltBuckle(ServerLevel s) {
        prepare(s, ModItems.BELT_BUCKLE, ModItems.HORN_CLEAT, ModItems.ANCHOR);
        check("belt buckle: 2 dexterity", SpireEffectEvents.dexterity(player), 2);
        check("belt buckle: no effect icon", stacks(ModEffects.DEXTERITY), 0);
        hit(s, 1);
        pass(2);
        check("belt buckle: anchor 4+2", absorption(), 6);
        pass(58);
        check("belt buckle: horn cleat 6+2", absorption(), 14);
        player.getInventory().add(PotionContents.createItemStack(Items.POTION, Potions.WATER));
        pass(10);
        check("belt buckle: water is no potion", SpireEffectEvents.dexterity(player), 2);
        player.getInventory().add(PotionContents.createItemStack(Items.SPLASH_POTION, Potions.HEALING));
        pass(10);
        check("belt buckle: nothing with a potion", SpireEffectEvents.dexterity(player), 0);
        player.getInventory().clearContent();
        pass(10);
        check("belt buckle: nothing without the relic", SpireEffectEvents.dexterity(player), 0);
        prepare(s, ModItems.BELT_BUCKLE, ModItems.ANCHOR);
        hit(s, 1);
        pass(299);
        check("belt buckle: anchor 4+2 for 15 s", absorption(), 6);
        pass(2);
        check("... and nothing is left behind", absorption(), 0);
        apple();
        pass(2);
        check("belt buckle: golden apple 4+2", absorption(), 6);
    }

    // ---------------------------------------------------------------- the pouch
    private static void royalPoison(ServerLevel s) {
        prepare(s, ModItems.ROYAL_POISON, ModItems.ANCHOR);
        for (var armor : Map.of(EquipmentSlot.HEAD, Items.NETHERITE_HELMET, EquipmentSlot.CHEST, Items.NETHERITE_CHESTPLATE,
                EquipmentSlot.LEGS, Items.NETHERITE_LEGGINGS, EquipmentSlot.FEET, Items.NETHERITE_BOOTS).entrySet()) {
            ItemStack stack = new ItemStack(armor.getValue());
            stack.enchant(s.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).getOrThrow(Enchantments.PROTECTION), 4);
            player.setItemSlot(armor.getKey(), stack);
        }
        hit(s, 1);
        pass(2);
        check("royal poison: 2 HP, whatever the player wears", player.getHealth(), 18);
        check("royal poison: past the absorption", absorption(), 4);
        for (float health : new float[] {1.5F, 1}) {
            prepare(s, ModItems.ROYAL_POISON);
            player.setHealth(health);
            hit(s, 1);
            pass(2);
            check("royal poison: leaves the last point (from " + health + ")", player.getHealth(), 1);
        }

        prepare(s, ModItems.ROYAL_POISON, ModItems.ANCHOR);
        ItemStack pouch = player.getInventory().getItem(9);
        player.getInventory().setItem(9, ItemStack.EMPTY);
        player.setItemInHand(InteractionHand.MAIN_HAND, pouch);
        var menu = new RelicPouchMenu(1, player.getInventory(), InteractionHand.MAIN_HAND);
        for (ClickType click : List.of(ClickType.PICKUP, ClickType.QUICK_MOVE, ClickType.THROW, ClickType.SWAP)) menu.clicked(0, click == ClickType.SWAP ? 5 : 0, click, player);
        report("royal poison: cannot be taken out", menu.getCarried().isEmpty() && RelicPouchItem.holds(pouch, ModItems.ROYAL_POISON.get()));
        menu.clicked(1, 0, ClickType.QUICK_MOVE, player);
        report("... but the anchor beside it can", !RelicPouchItem.holds(pouch, ModItems.ANCHOR.get()) && player.getInventory().countItem(ModItems.ANCHOR.get()) == 1);

        var merchant = com.mockingjam.spirecraft.mob.MerchantSpawner.spawn(s);
        report("royal poison: a merchant to ask", merchant != null);
        if (merchant == null) return;
        player.getInventory().add(new ItemStack(Items.EMERALD, 12));
        report("royal poison: a pouch with it counts as cursed", SpireMerchant.cursed(pouch));
        player.containerMenu = new RelicPouchMenu(1, player.getInventory(), InteractionHand.MAIN_HAND);
        report("royal poison: the merchant removes it", merchant.purge(player, pouch) && !SpireMerchant.cursed(pouch));
        report("... and closes the pouch, which would write it back", player.containerMenu == player.inventoryMenu);
        check("royal poison: for 10 emeralds", player.getInventory().countItem(Items.EMERALD), 2);
        report("a pouch without it is not cursed", !SpireMerchant.cursed(SelfTest.pouchWith(ModItems.ANCHOR.get())));
        merchant.discard();
    }

    private static void ticket(ServerLevel s) {
        prepare(s, ModItems.WONGOS_MYSTERY_TICKET, ModItems.ANCHOR);
        ItemStack pouch = player.getInventory().getItem(9);
        for (int fight = 1; fight <= RelicEvents.TICKET_FIGHTS; fight++) {
            hit(s, 1); // a fight without a kill does not count
            pass(RelicEvents.COMBAT_GAP + 1);
            check("ticket: " + (fight - 1) + " fights won", RelicEvents.ticketFights(player), fight - 1);
            report("ticket: still in the pouch", RelicPouchItem.holds(pouch, ModItems.WONGOS_MYSTERY_TICKET.get()));
            hit(s, 1000);
            pass(RelicEvents.COMBAT_GAP + 1);
            foe = spawn(s, EntityType.ZOMBIE);
        }
        pass(1);
        report("ticket: used up after 5 fights", !RelicPouchItem.holds(pouch, ModItems.WONGOS_MYSTERY_TICKET.get()));
        report("ticket: the other relic stays", RelicPouchItem.holds(pouch, ModItems.ANCHOR.get()));
        check("ticket: the count starts again", RelicEvents.ticketFights(player), 0);
        pass(1);
        int prizes = 0;
        for (var drop : s.getEntitiesOfClass(ItemEntity.class, player.getBoundingBox().inflate(3), e -> e.getItem().getItem() instanceof RelicItem)) {
            prizes += drop.getItem().getCount();
            drop.discard();
        }
        for (int i = 0; i < player.getInventory().getContainerSize(); i++) if (player.getInventory().getItem(i).getItem() instanceof RelicItem) prizes++;
        check("ticket: three relics", prizes, 3);
        boolean fair = true;
        for (int i = 0; i < 200; i++) {
            var prize = RelicEvents.ticketPrize(s.getRandom());
            fair &= prize.size() == 3 && prize.get(0) != prize.get(1) && holds(RelicEvents.COMMON, prize.get(0)) && holds(RelicEvents.COMMON, prize.get(1))
                    && holds(RelicEvents.UNCOMMON, prize.get(2));
        }
        report("ticket: two different common relics and an uncommon one", fair);
    }

    private static boolean holds(List<RegistryObject<Item>> relics, Item relic) {
        return relics.stream().anyMatch(r -> r.get() == relic);
    }

    /** Log in again, die, come back from the End: what is kept and what is not. */
    private static void newBody(ServerLevel s) {
        prepare(s, ModItems.HORN_CLEAT);
        hit(s, 1);
        pass(60);
        var saved = TagValueOutput.createWithContext(ProblemReporter.DISCARDING, s.registryAccess());
        player.saveWithoutId(saved);
        var again = SelfTest.mockPlayer(s);
        again.load(TagValueInput.create(ProblemReporter.DISCARDING, s.registryAccess(), saved.buildResult()));
        RelicEvents.tick(again);
        check("after logging in again no relic absorption is left over", again.getAbsorptionAmount(), 0);
        s.getServer().getPlayerList().remove(again);

        for (boolean end : new boolean[] {false, true}) {
            prepare(s, ModItems.VAJRA);
            potion(3600, 2);
            hit(s, 1);
            var before = player;
            player = SelfTest.mockPlayer(s);
            if (end) player.restoreFrom(before, true);
            else {
                saved = TagValueOutput.createWithContext(ProblemReporter.DISCARDING, s.registryAccess());
                before.saveWithoutId(saved);
                player.load(TagValueInput.create(ProblemReporter.DISCARDING, s.registryAccess(), saved.buildResult()));
            }
            pass(1);
            check((end ? "back from the End" : "logged in again") + ": a potion of 2 + vajra 1", stacks(ModEffects.STRENGTH), 3);
            ModEffects.addStacks(player, ModEffects.STRENGTH, 1, 300, 99); // the Bloodletting Dagger
            pass(700);
            check("... the potion outlasts them, also with the dagger", stacks(ModEffects.STRENGTH), 2);
            s.getServer().getPlayerList().remove(player);
            player = before;
        }

        prepare(s, ModItems.WONGOS_MYSTERY_TICKET);
        hit(s, 1000);
        pass(RelicEvents.COMBAT_GAP + 1);
        check("ticket: 1 fight won", RelicEvents.ticketFights(player), 1);
        hit(s, spawn(s, EntityType.ZOMBIE), 1);
        report("a fight is on", RelicEvents.combat(player).active());
        var reborn = SelfTest.mockPlayer(s);
        reborn.restoreFrom(player, false);
        check("ticket: the count survives death", RelicEvents.ticketFights(reborn), 1);
        report("the fight does not", !RelicEvents.combat(player).active());
        s.getServer().getPlayerList().remove(reborn);
    }

    // ---------------------------------------------------------------- where they come from
    private static void forging(ServerLevel s) {
        ItemStack horn = new ItemStack(Items.GOAT_HORN), rocket = new ItemStack(Items.FIREWORK_ROCKET), shield = enchanted(s, Items.SHIELD, Enchantments.UNBREAKING);
        horn.set(DataComponents.INSTRUMENT, new InstrumentComponent(Instruments.PONDER_GOAT_HORN));
        rocket.set(DataComponents.FIREWORKS, new Fireworks(3, List.of()));
        shield.set(DataComponents.BASE_COLOR, DyeColor.RED);
        shield.setDamageValue(50);
        shield.set(DataComponents.CUSTOM_NAME, Component.literal("Old Faithful"));
        ItemStack hoe = enchanted(s, Items.IRON_HOE, Enchantments.EFFICIENCY), helmet = enchanted(s, Items.LEATHER_HELMET, Enchantments.PROTECTION);
        hoe.setDamageValue(50);
        hoe.set(DataComponents.REPAIR_COST, 3);
        forge(s, ModItems.BLACK_BLOOD, new ItemStack(ModItems.BURNING_BLOOD.get()), Items.WITHER_SKELETON_SKULL);
        forge(s, ModItems.FESTIVE_POPPER, rocket, Items.GUNPOWDER);
        forge(s, ModItems.STRIKE_DUMMY, new ItemStack(Items.ARMOR_STAND), Items.HAY_BLOCK);
        forge(s, ModItems.AKABEKO, new ItemStack(Items.RED_TERRACOTTA), Items.GOLD_NUGGET);
        forge(s, ModItems.HORN_CLEAT, horn, Items.COPPER_BLOCK);
        forge(s, ModItems.KUSARIGAMA, hoe, Items.IRON_CHAIN);
        forge(s, ModItems.MINIATURE_CANNON, new ItemStack(Items.DISPENSER), Items.IRON_BLOCK);
        forge(s, ModItems.ORNAMENTAL_FAN, new ItemStack(Items.PAPER), Items.BAMBOO);
        forge(s, ModItems.PARRYING_SHIELD, shield, Items.IRON_INGOT);
        forge(s, ModItems.RIPPLE_BASIN, new ItemStack(Items.CAULDRON), Items.PRISMARINE_SHARD);
        forge(s, ModItems.SPARKLING_ROUGE, new ItemStack(Items.RED_DYE), Items.GLOWSTONE_DUST);
        forge(s, ModItems.PAPER_PHROG, new ItemStack(Items.PAPER), Items.LILY_PAD);
        forge(s, ModItems.SELF_FORMING_CLAY, new ItemStack(Items.CLAY), Items.NETHER_WART);
        forge(s, ModItems.TWISTED_FUNNEL, new ItemStack(Items.HOPPER), Items.FERMENTED_SPIDER_EYE);
        forge(s, ModItems.RED_MASK, helmet, Items.RED_DYE); // first batch, the same rule
    }

    private static void forge(ServerLevel s, RegistryObject<Item> relic, ItemStack base, Item addition) {
        var input = new SmithingRecipeInput(new ItemStack(ModItems.RELIC_FRAGMENT.get()), base, new ItemStack(addition));
        var id = ResourceKey.create(Registries.RECIPE, relic.getId().withSuffix("_smithing"));
        var recipe = s.getServer().getRecipeManager().byKey(id).map(holder -> holder.value()).orElse(null);
        ItemStack made = recipe instanceof SmithingRecipe smithing && smithing.matches(input, s) ? smithing.assemble(input, s.registryAccess()) : ItemStack.EMPTY;
        report("forged: " + relic.getId().getPath() + ", clean (" + made + " " + made.getComponentsPatch() + ")", made.is(relic.get()) && made.getComponentsPatch().isEmpty());
    }

    private static void loot(ServerLevel s) {
        check("jungle temple: silent relic rate ~15% (x100)", 100 * lootRateAny(s, BuiltInLootTables.JUNGLE_TEMPLE, items(RelicEvents.SILENT)), 15, 7);
        check("bastion: uncommon relic rate ~10% (x100)", 100 * lootRateAny(s, BuiltInLootTables.BASTION_OTHER, items(RelicEvents.BASTION)), 10, 6);
        check("bastion treasure: demon tongue rate ~5% (x100)", 100 * lootRateAny(s, BuiltInLootTables.BASTION_TREASURE, ModItems.DEMON_TONGUE.get()), 5, 4.5F);
        check("bastion treasure: rare relic rate ~8% (x100)", 100 * lootRateAny(s, BuiltInLootTables.BASTION_TREASURE, items(RelicEvents.RARE)), 8, 5.5F);
        check("camp: the boot ~5% (x100)", 100 * lootRateAny(s, chest("camp"), ModItems.THE_BOOT.get()), 5, 4.5F);
        check("ruin: mr. struggles ~5% (x100)", 100 * lootRateAny(s, chest("ruin_pile"), ModItems.MR_STRUGGLES.get()), 5, 4.5F);
        check("lighthouse: daughter of the wind ~8% (x100)", 100 * lootRateAny(s, chest("lighthouse"), ModItems.DAUGHTER_OF_THE_WIND.get()), 8, 5.5F);
        check("sunken treasury: sword of jade ~6% (x100)", 100 * lootRateAny(s, chest("sunken_treasury"), ModItems.SWORD_OF_JADE.get()), 6, 5);
        check("royal tribute: always the sword", lootRateAny(s, chest("royal_tribute"), ModItems.SWORD_OF_JADE.get()), 1);
        check("royal tribute: always the poison with it", lootRateAny(s, chest("royal_tribute"), ModItems.ROYAL_POISON.get()), 1);
        check("ironclad camp: ironclad relic rate ~9% (x100)", 100 * lootRateAny(s, chest("ironclad_camp"), items(RelicEvents.IRONCLAD)), 9, 6);
        check("silent gathering: silent relic rate ~5% (x100)", 100 * lootRateAny(s, chest("silent_gathering"), items(RelicEvents.SILENT)), 5, 4.5F);
        // 1 in 241 per suspicious block: about 8 % for the 19 or so blocks of a spring
        float towels = 0;
        for (int i = 0; i < 20; i++) towels += lootRateAny(s, chest("wellspring"), ModItems.BATH_TOWEL.get()) * 400;
        check("wellspring: bath towels in 8000 blocks", towels, 8000 / 241F, 25);
        for (var pool : Map.of("relic_common", RelicEvents.COMMON, "relic_uncommon", RelicEvents.UNCOMMON, "relic_rare", RelicEvents.RARE).entrySet()) {
            boolean all = true;
            for (var relic : pool.getValue()) all &= lootRateAny(s, chest(pool.getKey()), relic.get()) > 0;
            report("structure chests: " + pool.getKey() + " has the whole pool", all);
        }

        // the bosses of this mod: a rare relic every time, an ancient one now and then; the bird has one of its own
        check("boss: a rare relic every time", dropRate(s, ModEntities.CEREMONIAL_BEAST.get(), RelicEvents.RARE, false), 100);
        check("boss: an ancient relic ~20% (x100)", dropRate(s, ModEntities.CEREMONIAL_BEAST.get(), RelicEvents.ANCIENT, false), 20, 8);
        check("byrdonis: mighty wings ~10% (x100)", dropRate(s, ModEntities.BYRDONIS.get(), List.of(ModItems.MIGHTY_WINGS), true), 10, 6);
        check("byrdonis: only when a player kills it", dropRate(s, ModEntities.BYRDONIS.get(), List.of(ModItems.MIGHTY_WINGS), false), 0);
    }

    /** How many of 100 such mobs drop one of the relics. */
    private static float dropRate(ServerLevel s, EntityType<? extends LivingEntity> type, List<RegistryObject<Item>> relics, boolean byPlayer) {
        var mob = type.create(s, EntitySpawnReason.COMMAND);
        var table = s.getServer().reloadableRegistries().getLootTable(mob.getLootTable().orElseThrow());
        var params = new LootParams.Builder(s).withParameter(LootContextParams.THIS_ENTITY, mob).withParameter(LootContextParams.ORIGIN, Vec3.ZERO)
                .withParameter(LootContextParams.DAMAGE_SOURCE, s.damageSources().generic());
        if (byPlayer) params.withParameter(LootContextParams.LAST_DAMAGE_PLAYER, player);
        int hits = 0;
        for (int i = 0; i < 400; i++) if (table.getRandomItems(params.create(LootContextParamSets.ENTITY)).stream().anyMatch(d -> holds(relics, d.getItem()))) hits++;
        return hits / 4F;
    }

    private static ResourceKey<LootTable> chest(String name) {
        return ResourceKey.create(Registries.LOOT_TABLE, SpireCraft.id("chests/" + name));
    }

    private static void merchant(ServerLevel s) {
        int shop = 0, ticket = 0, uncommon = 0;
        for (int i = 0; i < 1000; i++) {
            var stock = SpireMerchant.stock(s.getRandom()).stream().map(o -> o.getResult().getItem()).toList();
            if (stock.contains(ModItems.BELT_BUCKLE.get()) || stock.contains(ModItems.MYSTIC_LIGHTER.get())) shop++;
            if (stock.contains(ModItems.WONGOS_MYSTERY_TICKET.get())) ticket++;
            if (stock.stream().anyMatch(relic -> holds(RelicEvents.UNCOMMON, relic))) uncommon++;
        }
        check("merchant: a shop relic ~50% (x100)", shop / 10F, 50, 8);
        check("merchant: Wongo's ticket ~25% (x100)", ticket / 10F, 25, 7);
        check("merchant: an uncommon relic ~50% (x100)", uncommon / 10F, 50, 8);

        prepare(s);
        var merchant = com.mockingjam.spirecraft.mob.MerchantSpawner.spawn(s);
        report("wongo badge: a merchant to buy from", merchant != null);
        if (merchant == null) return;
        merchant.setTradingPlayer(player);
        int badges = 0, wrong = 0;
        var offers = SpireMerchant.stock(s.getRandom());
        for (int i = 0; i < 200; i++) {
            for (var offer : offers) {
                boolean relic = offer.getResult().getItem() instanceof RelicItem;
                if (!relic && i >= 20) continue;
                merchant.notifyTrade(offer);
                if (player.getInventory().countItem(ModItems.WONGO_BADGE.get()) > 0) {
                    if (relic) badges++;
                    else wrong++;
                    player.getInventory().clearContent();
                }
                if (relic) break;
            }
        }
        check("wongo badge: with ~10% of the relics sold", badges / 2F, 10, 8.5F);
        check("wongo badge: only with relics", wrong, 0);
        merchant.setTradingPlayer(null);
        for (Entity orb : s.getEntities((Entity) null, merchant.getBoundingBox().inflate(8), e -> e instanceof net.minecraft.world.entity.ExperienceOrb)) orb.discard();
        merchant.discard();
        report("every relic has a pouch slot to go to", Arrays.stream(items(ModItems.RELICS)).allMatch(relic -> RelicPouchItem.insert(new ItemStack(ModItems.RELIC_POUCH.get()), new ItemStack(relic))));
        check("relics in all: 14 + 35 + 29 more from the Ancients", ModItems.RELICS.size(), 78);
    }
}
