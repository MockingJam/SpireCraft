package com.mockingjam.spirecraft.relic;

import static com.mockingjam.spirecraft.registry.ModItems.*;

import com.mockingjam.spirecraft.SpireCraft;
import com.mockingjam.spirecraft.effect.ModEffects;
import com.mockingjam.spirecraft.effect.Turns;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.WeakHashMap;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.animal.Animal;
import net.minecraft.world.entity.monster.Enemy;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.enchantment.EnchantmentHelper;
import net.minecraft.world.item.enchantment.Enchantments;
import net.minecraftforge.event.entity.living.LivingDropsEvent;
import net.minecraftforge.event.entity.living.LivingEntityUseItemEvent;
import net.minecraftforge.event.entity.living.LivingEvent;
import net.minecraftforge.event.entity.living.LivingHurtEvent;
import net.minecraftforge.registries.RegistryObject;

/**
 * The 32 Ancient relics (docs/design/ancients.md §3): the "on pickup" ones fire when taken from an Ancient's gift
 * screen; the rest hook into the combat tracking of {@link RelicEvents}. Server thread only.
 */
public final class AncientRelics {
    private AncientRelics() {}

    public static final int GOLDEN_PEARL_EMERALDS = 10, CURSED_PEARL_EMERALDS = 22, SIGNET_RING_EMERALDS = 40;
    public static final double OYSTER_HEALTH = 4, LOOMING_FRUIT_HEALTH = 6, SERE_TALON_HEALTH = -4;
    public static final int BUFF = RelicEvents.BUFF_DURATION;   // 30 s
    public static final int DIADEM_ABSORPTION = 8, SAI_ABSORPTION = 2, SAI_MAX = 4;
    public static final float SHRYMP_CHANCE = 0.25F, SHRYMP_DAMAGE = 2.0F, TEARS_BONUS = 1.5F, COOKIE_HEAL = 2.0F;

    /** Per-player combat state for these relics. */
    static final class State {
        long start, lastAttack;
        boolean firstAttackDone;
        int turnsDone;
    }

    private static final Map<Player, State> STATE = new WeakHashMap<>();

    static State state(Player player) {
        return STATE.computeIfAbsent(player, p -> new State());
    }

    public static void register() {
        LivingDropsEvent.BUS.addListener(AncientRelics::onDrops);
        LivingEntityUseItemEvent.Start.BUS.addListener((LivingEntityUseItemEvent.Start e) ->
                // Sozu: no more potions
                e.getEntity() instanceof Player p && !p.level().isClientSide() && isPotion(e.getItem()) && Relics.has(p, SOZU) && refuse(p));
        LivingEntityUseItemEvent.Finish.BUS.addListener((LivingEntityUseItemEvent.Finish e) -> {
            if (e.getEntity() instanceof Player p && !p.level().isClientSide() && e.getItem().has(DataComponents.FOOD) && Relics.has(p, YUMMY_COOKIE))
                p.heal(COOKIE_HEAL);
        });
        LivingEvent.LivingTickEvent.BUS.addListener(e -> { if (e.getEntity() instanceof Player p && !p.level().isClientSide()) passiveTick(p); });
    }

    private static boolean isPotion(ItemStack stack) {
        return stack.is(Items.POTION) || stack.has(DataComponents.POTION_CONTENTS) && !stack.is(Items.TIPPED_ARROW);
    }

    private static boolean refuse(Player p) {
        p.displayClientMessage(Component.translatable("item.spirecraft.sozu.refuse"), true);
        return true;
    }

    // ---------------------------------------------------------------- on pickup (taken from the gift screen)
    /** Runs a relic's one-time effect when a player takes it from an Ancient. */
    public static void onPickup(Player player, Item relic) {
        if (!(player.level() instanceof ServerLevel level)) return;
        if (relic == GOLDEN_PEARL.get()) give(player, new ItemStack(Items.EMERALD, GOLDEN_PEARL_EMERALDS));
        else if (relic == CURSED_PEARL.get()) { give(player, new ItemStack(Items.EMERALD, CURSED_PEARL_EMERALDS)); curse(player, level, 1); }
        else if (relic == SIGNET_RING.get()) give(player, new ItemStack(Items.EMERALD, SIGNET_RING_EMERALDS));
        else if (relic == NUTRITIOUS_OYSTER.get()) maxHealth(player, relic, OYSTER_HEALTH);
        else if (relic == LOOMING_FRUIT.get()) maxHealth(player, relic, LOOMING_FRUIT_HEALTH);
        else if (relic == SMALL_CAPSULE.get()) randomRelics(player, level, RelicEvents.COMMON, 1);
        else if (relic == CALLING_BELL.get()) { randomRelics(player, level, RelicEvents.COMMON, 3); curse(player, level, 1); }
        else if (relic == SERE_TALON.get()) {
            maxHealth(player, relic, SERE_TALON_HEALTH);
            List<RegistryObject<Item>> better = new ArrayList<>(RelicEvents.UNCOMMON);
            better.addAll(RelicEvents.RARE);
            randomRelics(player, level, better, 2);
        }
        else if (relic == BLOOD_SOAKED_ROSE.get()) curse(player, level, 1);
        else if (relic == DISTINGUISHED_CAPE.get()) curse(player, level, 2);
    }

    public static ResourceLocation healthId(Item relic) {
        return SpireCraft.id("ancient_bonus." + net.minecraftforge.registries.ForgeRegistries.ITEMS.getKey(relic).getPath());
    }

    /** The permanent max-health changes, kept through death by FoodEvents.copyFruitBonuses. */
    public static final List<RegistryObject<Item>> HEALTH_RELICS = List.of(NUTRITIOUS_OYSTER, LOOMING_FRUIT, SERE_TALON);

    private static void maxHealth(Player player, Item relic, double amount) {
        var attr = player.getAttribute(Attributes.MAX_HEALTH);
        ResourceLocation id = healthId(relic);
        if (attr == null || attr.hasModifier(id)) return;
        attr.addPermanentModifier(new AttributeModifier(id, amount, AttributeModifier.Operation.ADD_VALUE));
        if (amount > 0) player.heal((float) amount);
        else if (player.getHealth() > player.getMaxHealth()) player.setHealth(player.getMaxHealth());
    }

    private static void give(Player player, ItemStack stack) {
        if (!player.getInventory().add(stack)) player.drop(stack, false);
    }

    private static void randomRelics(Player player, ServerLevel level, List<RegistryObject<Item>> pool, int n) {
        List<RegistryObject<Item>> left = new ArrayList<>(pool);
        for (int i = 0; i < n && !left.isEmpty(); i++) give(player, new ItemStack(left.remove(level.random.nextInt(left.size())).get()));
    }

    /**
     * STS2's curse cards: a random curse-free piece of gear the player carries gets Curse of Vanishing (or Binding
     * for wearables, half the time). Returns how many items were cursed.
     */
    public static int curse(Player player, ServerLevel level, int count) {
        var enchants = level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT);
        List<ItemStack> gear = new ArrayList<>();
        var inv = player.getInventory();
        for (int i = 0; i < inv.getContainerSize(); i++) {
            ItemStack s = inv.getItem(i);
            if (!s.isEmpty() && s.isDamageableItem() && !com.mockingjam.spirecraft.mob.SpireMerchant.cursed(s)) gear.add(s);
        }
        int done = 0;
        for (; done < count && !gear.isEmpty(); done++) {
            ItemStack s = gear.remove(level.random.nextInt(gear.size()));
            boolean wearable = s.has(DataComponents.EQUIPPABLE);
            var curse = enchants.getOrThrow(wearable && level.random.nextBoolean() ? Enchantments.BINDING_CURSE : Enchantments.VANISHING_CURSE);
            EnchantmentHelper.updateEnchantments(s, m -> m.upgrade(curse, 1));
            player.displayClientMessage(Component.translatable("spirecraft.ancient.cursed", s.getHoverName()), false);
        }
        if (done > 0) level.playSound(null, player.blockPosition(), SoundEvents.WITHER_AMBIENT, SoundSource.PLAYERS, 0.4F, 1.4F);
        return done;
    }

    // ---------------------------------------------------------------- combat (called from RelicEvents)
    static void combatStart(Player player, ServerLevel level, Set<Item> relics) {
        State st = state(player);
        st.start = level.getGameTime();
        st.lastAttack = st.start;
        st.firstAttackDone = false;
        st.turnsDone = 0;
        if (relics.contains(PHILOSOPHERS_STONE.get())) {
            ModEffects.addStacks(player, ModEffects.STRENGTH, 2, BUFF, 99);
            for (LivingEntity foe : foes(player, level, 8)) ModEffects.addStacks(foe, ModEffects.STRENGTH, 1, BUFF, 99);
        }
        if (relics.contains(SOZU.get())) {
            ModEffects.addStacks(player, ModEffects.STRENGTH, 1, BUFF, 99);
            ModEffects.addStacks(player, ModEffects.DEXTERITY, 1, BUFF, 99);
        }
        if (relics.contains(PRISMATIC_GEM.get())) {
            var pool = List.of(MobEffects.SPEED, MobEffects.HASTE, MobEffects.JUMP_BOOST, MobEffects.REGENERATION, MobEffects.RESISTANCE);
            player.addEffect(new MobEffectInstance(pool.get(level.random.nextInt(pool.size())), 300, 0));
        }
        if (relics.contains(RADIANT_PEARL.get())) {
            for (LivingEntity foe : foes(player, level, 12)) foe.addEffect(new MobEffectInstance(MobEffects.GLOWING, 200, 0), player);
            player.addEffect(new MobEffectInstance(MobEffects.NIGHT_VISION, BUFF, 0));
        }
        if (relics.contains(VERY_HOT_COCOA.get())) ModEffects.addStacks(player, ModEffects.STRENGTH, 2, Turns.ticks(2), 99);
        if (relics.contains(DIAMOND_DIADEM.get())) {
            player.setAbsorptionAmount(Math.max(player.getAbsorptionAmount(), DIADEM_ABSORPTION));
        }
        if (relics.contains(DELICATE_FROND.get())) {
            var spire = List.of(ModEffects.STRENGTH, ModEffects.DEXTERITY, ModEffects.BUFFER, ModEffects.ARTIFACT, ModEffects.THORNS);
            if (level.random.nextInt(6) == 0) player.addEffect(new MobEffectInstance(MobEffects.REGENERATION, 200, 0));
            else ModEffects.addStacks(player, spire.get(level.random.nextInt(spire.size())), 1, BUFF, 99);
        }
        if (relics.contains(BLOOD_SOAKED_ROSE.get())) {
            ModEffects.addStacks(player, ModEffects.STRENGTH, 1, BUFF, 99);
            player.addEffect(new MobEffectInstance(MobEffects.HASTE, BUFF, 0));
        }
        if (relics.contains(DISTINGUISHED_CAPE.get())) player.addEffect(new MobEffectInstance(MobEffects.INVISIBILITY, 60, 0));
    }

    /** Every tick of a fight: per-turn relics (a turn = 3 s from the start of combat). */
    static void combatTick(Player player, ServerLevel level) {
        State st = state(player);
        long now = level.getGameTime();
        int turn = (int) ((now - st.start) / Turns.TICKS);   // 0 = first turn
        if (turn <= st.turnsDone) return;
        st.turnsDone = turn;
        var relics = Relics.active(player);
        if (relics.contains(PAELS_FLESH.get()) && turn >= 2) ModEffects.addStacks(player, ModEffects.STRENGTH, 1, BUFF, 3);
        if (relics.contains(PAELS_BLOOD.get())) player.heal(1.0F);
        if (relics.contains(SAI.get()) && player.getAbsorptionAmount() < SAI_MAX)
            player.setAbsorptionAmount(Math.min(SAI_MAX, player.getAbsorptionAmount() + SAI_ABSORPTION));
        if (relics.contains(TOASTY_MITTENS.get())) {
            player.causeFoodExhaustion(2.0F);
            ModEffects.addStacks(player, ModEffects.STRENGTH, 1, BUFF, 3);
        }
    }

    static void combatEnd(Player player) {
        if (Relics.has(player, DIAMOND_DIADEM) && player.getAbsorptionAmount() > 0) player.setAbsorptionAmount(0);
    }

    /** A player's attack on a foe (melee or projectile). */
    static void attack(Player player, ServerLevel level, LivingHurtEvent event, Set<Item> relics) {
        State st = state(player);
        LivingEntity target = event.getEntity();
        long now = level.getGameTime();
        if (relics.contains(THROWING_AXE.get()) && !st.firstAttackDone) {
            event.setAmount(event.getAmount() * 2);
            level.playSound(null, player.blockPosition(), SoundEvents.TRIDENT_THROW.value(), SoundSource.PLAYERS, 0.8F, 1.2F);
        }
        if (relics.contains(PAELS_TEARS.get()) && now - st.lastAttack >= Turns.TICKS && st.firstAttackDone)
            event.setAmount(event.getAmount() * TEARS_BONUS);
        st.firstAttackDone = true;
        st.lastAttack = now;
        boolean melee = event.getSource().getDirectEntity() == player;
        if (melee && relics.contains(NUTRITIOUS_SOUP.get())) target.igniteForSeconds(2);
        if (melee && relics.contains(ELECTRIC_SHRYMP.get()) && level.random.nextFloat() < SHRYMP_CHANCE) {
            for (LivingEntity other : foes(player, level, 6)) {
                if (other == target || other.distanceToSqr(target) > 16) continue;
                other.hurtServer(level, player.damageSources().magic(), SHRYMP_DAMAGE);
                level.sendParticles(ParticleTypes.ELECTRIC_SPARK, other.getX(), other.getY(0.6), other.getZ(), 12, 0.3, 0.4, 0.3, 0.1);
                break;
            }
        }
    }

    /** A foe the player killed (after RelicEvents' own bookkeeping). */
    static void kill(Player killer, ServerLevel level, LivingEntity dead) {
        if (!isEliteOrBoss(dead)) return;
        var relics = Relics.active(killer);
        if (relics.contains(BLACK_STAR.get()) && level.random.nextBoolean()) {
            var pool = new ArrayList<>(RelicEvents.COMMON);
            pool.addAll(RelicEvents.UNCOMMON);
            dead.spawnAtLocation(level, new ItemStack(pool.get(level.random.nextInt(pool.size())).get()));
        }
        if (relics.contains(WAR_HAMMER.get())) {
            ItemStack weapon = killer.getMainHandItem();
            if (weapon.isDamageableItem() && weapon.isDamaged()) {
                weapon.setDamageValue(0);
                level.playSound(null, killer.blockPosition(), SoundEvents.ANVIL_USE, SoundSource.PLAYERS, 0.6F, 1.3F);
            }
        }
    }

    public static boolean isEliteOrBoss(LivingEntity e) {
        if (e instanceof com.mockingjam.spirecraft.mob.ScriptedMonster m) return m.def.elite || m.def.boss;
        return e instanceof com.mockingjam.spirecraft.mob.CeremonialBeast || e instanceof com.mockingjam.spirecraft.mob.KaiserCrab
                || e instanceof com.mockingjam.spirecraft.mob.KnowledgeDemon || e instanceof com.mockingjam.spirecraft.mob.SoulFysh
                || e instanceof net.minecraft.world.entity.boss.wither.WitherBoss || e instanceof net.minecraft.world.entity.boss.enderdragon.EnderDragon
                || e instanceof net.minecraft.world.entity.monster.ElderGuardian || e instanceof net.minecraft.world.entity.monster.warden.Warden;
    }

    private static List<LivingEntity> foes(Player player, ServerLevel level, double r) {
        return level.getEntitiesOfClass(LivingEntity.class, player.getBoundingBox().inflate(r), e -> e instanceof Enemy && e.isAlive());
    }

    // ---------------------------------------------------------------- outside combat
    private static void passiveTick(Player p) {
        if (p.tickCount % 10 != 0) return;
        var relics = Relics.active(p);
        if (relics.isEmpty()) return;
        if (relics.contains(SEA_GLASS.get()) && p.isInWater()) p.addEffect(new MobEffectInstance(MobEffects.CONDUIT_POWER, 220, 0, true, true));
        if (relics.contains(TOASTY_MITTENS.get()) && p.getTicksFrozen() > 0) p.setTicksFrozen(0);
        if (relics.contains(PAELS_WING.get()) && p.isShiftKeyDown() && !p.onGround() && !p.isInWater() && p.getDeltaMovement().y < -0.2)
            p.addEffect(new MobEffectInstance(MobEffects.SLOW_FALLING, 20, 0, true, false));
    }

    /** Meat Cleaver: animals you kill drop their meat cooked, plus one more. */
    private static void onDrops(LivingDropsEvent event) {
        if (!(event.getEntity() instanceof Animal) || !(event.getSource().getEntity() instanceof Player killer)) return;
        if (!(killer.level() instanceof ServerLevel level) || !Relics.has(killer, MEAT_CLEAVER)) return;
        boolean extra = false;
        for (var drop : event.getDrops()) {
            ItemStack cooked = cooked(level, drop.getItem());
            if (cooked.isEmpty()) continue;
            cooked.setCount(drop.getItem().getCount() + (extra ? 0 : 1));
            extra = true;
            drop.setItem(cooked);
        }
    }

    private static ItemStack cooked(ServerLevel level, ItemStack raw) {
        var input = new net.minecraft.world.item.crafting.SingleRecipeInput(raw);
        return level.recipeAccess().getRecipeFor(net.minecraft.world.item.crafting.RecipeType.SMOKING, input, level)
                .map(r -> r.value().assemble(input, level.registryAccess())).orElse(ItemStack.EMPTY);
    }
}
