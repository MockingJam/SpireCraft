package com.mockingjam.spirecraft.relic;

import com.mockingjam.spirecraft.SpireCraft;
import com.mockingjam.spirecraft.effect.ModEffects;
import com.mockingjam.spirecraft.effect.SpireEffectEvents;
import com.mockingjam.spirecraft.effect.Turns;
import com.mockingjam.spirecraft.item.RelicPouchMenu;
import com.mockingjam.spirecraft.mob.ScriptedMonster;
import com.mockingjam.spirecraft.registry.ModItems;
import com.mockingjam.spirecraft.registry.ModMaterials;
import com.mockingjam.spirecraft.weapon.projectile.OrbWisp;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.WeakHashMap;
import java.util.function.BiConsumer;
import java.util.function.Supplier;
import java.util.stream.Stream;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.tags.DamageTypeTags;
import net.minecraft.util.RandomSource;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.NeutralMob;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.entity.monster.Enemy;
import net.minecraft.world.entity.monster.piglin.Piglin;
import net.minecraft.world.entity.monster.piglin.PiglinAi;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.entity.projectile.Projectile;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.PotionItem;
import net.minecraft.world.item.alchemy.PotionContents;
import net.minecraft.world.level.storage.loot.LootPool;
import net.minecraft.world.level.storage.loot.entries.EmptyLootItem;
import net.minecraft.world.level.storage.loot.entries.LootItem;
import net.minecraft.world.level.storage.loot.providers.number.ConstantValue;
import net.minecraftforge.event.LootTableLoadEvent;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.event.entity.living.LivingAttackEvent;
import net.minecraftforge.event.entity.living.LivingDamageEvent;
import net.minecraftforge.event.entity.living.LivingDeathEvent;
import net.minecraftforge.event.entity.living.LivingHurtEvent;
import net.minecraftforge.event.entity.living.MobEffectEvent;
import net.minecraftforge.event.entity.player.PlayerEvent;
import net.minecraftforge.eventbus.api.listener.Priority;
import net.minecraftforge.fml.util.ObfuscationReflectionHelper;
import net.minecraftforge.registries.RegistryObject;

/**
 * Relic effects. "Combat" for a player = attacking or being attacked by a hostile mob (or another player); it starts
 * after {@link #COMBAT_GAP} ticks without fighting and ends after the same quiet time. Its turns ({@link Turns}) count from
 * its start. Design: docs/design/relics.md. Server thread only.
 */
public final class RelicEvents {
    public static final int COMBAT_GAP = 200;            // 10 s
    public static final int BUFF_DURATION = 600;         // 30 s
    public static final int DEBUFF_DURATION = Turns.ticks(2); // 2 turns = 6 s
    public static final double DEBUFF_RADIUS = 8.0;
    public static final float BURNING_BLOOD_HEAL = 4.0F;
    public static final float BLOOD_VIAL_HEAL = 2.0F;
    public static final int ANCHOR_DURATION = 300;       // vanilla Absorption I = 4 absorption, 15 s
    public static final int RED_SKULL_STRENGTH = 2;
    public static final int PEN_NIB_EVERY = 10;
    public static final int MERCURY_PERIOD = Turns.TICKS; // once per turn (3 s)
    public static final double MERCURY_RADIUS = 6.0;
    public static final float MERCURY_DAMAGE = 1.0F;
    public static final int STREAK_WINDOW = Turns.TICKS; // 3 attacks within one turn (3 s)
    public static final int SHURIKEN_MAX = 3;
    public static final long LIZARD_TAIL_REGROW = 24000; // one Minecraft day

    // ---- second batch (#11)
    public static final int SHIELD_DURATION = 300;       // 15 s, like the Anchor
    public static final double BLAST_RADIUS = 8.0, NEAR_RADIUS = 6.0;
    // start and end of a fight
    public static final float BLACK_BLOOD_HEAL = 8.0F, BATH_TOWEL_HEAL = 3.0F, ROYAL_POISON_LOSS = 2.0F, POPPER_DAMAGE = 3.0F, DIADEM_SHIELD = 8.0F;
    public static final int JADE_STRENGTH = 2, FUNNEL_POISON = 2, DIADEM_DURATION = 1200; // 60 s
    // turns of a fight: turn 1 begins after 3 s
    public static final int CLEAT_TURN = 1, WHEEL_TURN = 2, ROUGE_TURN = 2, CALENDAR_TURN = 7;
    public static final float CLEAT_SHIELD = 6.0F, WHEEL_SHIELD = 8.0F, CALENDAR_DAMAGE = 10.0F;
    public static final float SAI_SHIELD = 2.0F, SAI_CEILING = 4.0F;
    public static final float PARRY_NEEDS = 4.0F, PARRY_DAMAGE = 2.0F;
    public static final int STRUGGLES_GROWS = 5, STRUGGLES_MAX = 3; // +1 damage every 5 turns (15 s)
    // attacks
    public static final float STRIKE_DUMMY_BONUS = 1.0F, CANNON_BONUS = 1.0F, LIGHTER_BONUS = 1.0F, AKABEKO_BONUS = 3.0F, BOOT_MINIMUM = 3.0F;
    public static final float LIGHTER_FIRE = 2.0F;       // seconds
    public static final float KUSARIGAMA_DAMAGE = 2.0F;
    public static final float FAN_SHIELD = 2.0F, FAN_CEILING = 6.0F;
    public static final int KUNAI_MAX = 3;
    public static final float WIND_SHIELD = 1.0F, WIND_CEILING = 4.0F;
    public static final int WIND_COOLDOWN = 20;
    public static final float WINGS_DAMAGE = 10.0F;
    public static final int WINGS_STRENGTH = 2, WINGS_MAX = 4;
    public static final float PHROG_MULTIPLIER = 1.75F, KRANE_MULTIPLIER = 0.6F;
    // defence
    public static final int RIPPLE_QUIET = Turns.TICKS;
    public static final float RIPPLE_SHIELD = 2.0F, RIPPLE_CEILING = 6.0F;
    public static final int REMNANT_WINDOW = Turns.TICKS;
    public static final float REMNANT_SHARE = 0.25F;     // of max health
    public static final int CLAY_DELAY = Turns.TICKS;
    public static final float CLAY_SHIELD = 1.0F, CLAY_CEILING = 4.0F;
    public static final float TONGUE_MAX = 4.0F;
    public static final int TONGUE_COOLDOWN = 200;       // 10 s
    public static final int BUCKLE_DEXTERITY = 2;
    public static final int TICKET_FIGHTS = 5;

    private static final String PEN_NIB_KEY = "spirecraft.pen_nib";
    private static final String LIZARD_KEY = "spirecraft.lizard_tail_ready";
    private static final String TICKET_KEY = "spirecraft.ticket_fights";
    /** What a player's persistent data holds under this name survives death (Forge). */
    private static final String KEPT_DATA = "PlayerPersisted";
    private static final long NEVER = Long.MIN_VALUE / 2;
    /** While more than this is left of the invulnerable time, a stronger hit only adds the difference to the last one (vanilla). */
    private static final int PROTECTED = 10;
    private static final Field LAST_HURT = ObfuscationReflectionHelper.findField(LivingEntity.class, "lastHurt");

    private record Loss(long time, float amount) {}

    /** Per-player combat state. */
    public static final class Combat {
        long last = NEVER;
        boolean active;
        int kills;
        long start = NEVER;
        int turn;                                        // turns begun since the start
        boolean attacked;                                // the first attack of this fight has been made
        boolean harmless;                                // the hit being dealt had no damage of its own (snowballs, eggs)
        final Set<Integer> opponents = new HashSet<>();  // whom the player has attacked in this fight: ids, as the mobs themselves would keep the player in memory
        long lastHit = NEVER, hitBefore = NEVER;         // the attacks that may still become three within a turn
        long quietSince = NEVER;                         // Ripple Basin: the last attack, or the last time it filled
        long windReady = NEVER, tongueReady = NEVER;
        final List<Loss> losses = new ArrayList<>();     // Beating Remnant: HP lost in the last turn
        final List<Long> clay = new ArrayList<>();       // Self-Forming Clay: when the next points come
        float absorptionBeforeHit;
        boolean buckled;
        boolean ticketDue;
        final RelicShields shields = new RelicShields();
        final RelicStacks stacks = new RelicStacks();
        /** What a damage event has set off but must not do itself (more damage, healing): done on the next tick. */
        final List<BiConsumer<Player, ServerLevel>> later = new ArrayList<>();

        public boolean active() {
            return active;
        }
    }

    private static final Map<Player, Combat> COMBAT = new WeakHashMap<>();
    /** Mobs whose last hit from a player only added the difference to the one before. */
    private static final Set<LivingEntity> TOPPED_UP = Collections.newSetFromMap(new WeakHashMap<>());
    /** True while a relic deals damage: it is credited to the player, but it is no combat action of theirs. */
    private static boolean striking;
    private static long skipped;

    private RelicEvents() {}

    public static void register() {
        LivingAttackEvent.BUS.addListener(RelicEvents::onAttack);
        LivingHurtEvent.BUS.addListener(RelicEvents::onHurt);
        LivingHurtEvent.BUS.addListener(Priority.LOWEST, RelicEvents::onHurtDecided);
        LivingDamageEvent.BUS.addListener(Priority.LOWEST, RelicEvents::onHpLoss);
        LivingDeathEvent.BUS.addListener(RelicEvents::onDeath);
        MobEffectEvent.Added.BUS.addListener(RelicEvents::onEffectAdded);
        TickEvent.PlayerTickEvent.Post.BUS.addListener(e -> tick(e.player()));
        PlayerEvent.Clone.BUS.addListener(RelicEvents::onNewBody);
        LootTableLoadEvent.BUS.addListener(RelicEvents::onLootLoad);
        SpireEffectEvents.extraStrength = RelicEvents::redSkullStrength;
        SpireEffectEvents.extraDexterity = RelicEvents::beltBuckleDexterity;
        SpireEffectEvents.attackBonus = RelicEvents::attackBonus;
        SpireEffectEvents.weakMultiplier = (attacker, victim) -> victim instanceof Player player && Relics.has(player, ModItems.PAPER_KRANE)
                ? KRANE_MULTIPLIER : SpireEffectEvents.WEAK_MULTIPLIER;
        SpireEffectEvents.vulnerableMultiplier = (source, victim) -> source.getEntity() instanceof Player player && isFoe(victim) && isPlayersAttack(player, source)
                && Relics.has(player, ModItems.PAPER_PHROG) ? PHROG_MULTIPLIER : SpireEffectEvents.VULNERABLE_MULTIPLIER;
        AncientRelics.register();
    }

    public static Combat combat(Player player) {
        return COMBAT.computeIfAbsent(player, p -> new Combat());
    }

    private static long now(ServerLevel level) {
        return level.getGameTime() + skipped;
    }

    /** For the self-test: lets the clock of every fight run on by this many ticks. */
    public static void skip(int ticks) {
        skipped += ticks;
    }

    /** A hostile mob or another player: what counts as a fight. */
    public static boolean isFoe(LivingEntity entity) {
        return entity instanceof Enemy || entity instanceof Player;
    }

    /** After death or the End. The new body keeps the entity id, so it would go on with the old one's fight. */
    private static void onNewBody(PlayerEvent.Clone event) {
        COMBAT.remove(event.getOriginal());
        if (event.isWasDeath()) return;
        // out of the End vanilla takes the effects along, but not what waits behind them: behind relics' stacks that is often a potion
        for (var effect : event.getOriginal().getActiveEffects()) event.getEntity().forceAddEffect(effect, null);
    }

    // ---------------------------------------------------------------- the course of a fight
    /** Marks a combat action; runs the start-of-combat relics when this begins a new fight. */
    public static void enterCombat(Player player, ServerLevel level) {
        Combat c = combat(player);
        long now = now(level);
        if (!c.active) {
            c.active = true;
            c.kills = 0;
            c.turn = 0;
            c.attacked = false;
            c.start = c.quietSince = c.last = now;
            onCombatStart(player, level, c, now);
        }
        c.last = now;
    }

    private static void onCombatStart(Player player, ServerLevel level, Combat c, long now) {
        var relics = Relics.active(player);
        // dexterity first: it counts for the absorption that follows
        AncientRelics.combatStart(player, level, relics, c.stacks, now);
        if (relics.contains(ModItems.ODDLY_SMOOTH_STONE.get())) c.stacks.give(player, ModItems.ODDLY_SMOOTH_STONE, ModEffects.DEXTERITY, 1, 1);
        if (relics.contains(ModItems.ANCHOR.get())) {
            player.addEffect(new MobEffectInstance(MobEffects.ABSORPTION, ANCHOR_DURATION, 0));
            SpireEffectEvents.settleAbsorption(player); // now: the blow that has begun the fight is about to use it up
        }
        if (relics.contains(ModItems.DIAMOND_DIADEM.get())) c.shields.addForCombat(player, DIADEM_SHIELD, now + DIADEM_DURATION);
        if (relics.contains(ModItems.BLOOD_VIAL.get())) player.heal(BLOOD_VIAL_HEAL);
        if (relics.contains(ModItems.BATH_TOWEL.get())) player.heal(BATH_TOWEL_HEAL);
        if (relics.contains(ModItems.VAJRA.get())) c.stacks.give(player, ModItems.VAJRA, ModEffects.STRENGTH, 1, 1);
        if (relics.contains(ModItems.SWORD_OF_JADE.get())) c.stacks.give(player, ModItems.SWORD_OF_JADE, ModEffects.STRENGTH, JADE_STRENGTH, JADE_STRENGTH);
        if (relics.contains(ModItems.BRONZE_SCALES.get())) c.stacks.give(player, ModItems.BRONZE_SCALES, ModEffects.THORNS, 1, 1);
        boolean marbles = relics.contains(ModItems.BAG_OF_MARBLES.get()), mask = relics.contains(ModItems.RED_MASK.get());
        if (marbles || mask) {
            for (LivingEntity foe : foesNear(player, level, DEBUFF_RADIUS)) {
                if (marbles) foe.addEffect(new MobEffectInstance(ModEffects.holder(ModEffects.VULNERABLE), DEBUFF_DURATION, 0), player);
                if (mask) foe.addEffect(new MobEffectInstance(ModEffects.holder(ModEffects.WEAK), DEBUFF_DURATION, 0), player);
            }
        }
        if (relics.contains(ModItems.TWISTED_FUNNEL.get())) {
            for (LivingEntity foe : targets(player, level, BLAST_RADIUS)) ModEffects.addStacks(foe, ModEffects.POISON, FUNNEL_POISON, 1200, 30);
        }
        if (relics.contains(ModItems.FESTIVE_POPPER.get())) c.later.add(RelicEvents::pop);
        if (relics.contains(ModItems.ROYAL_POISON.get())) c.later.add(RelicEvents::sipPoison);
    }

    /** Turn {@code c.turn} of the fight begins (every 3 s; the first one 3 s after the start). */
    private static void onTurn(Player player, ServerLevel level, Combat c, long now) {
        var relics = Relics.active(player);
        if (relics.isEmpty()) return;
        long until = now + SHIELD_DURATION;
        if (c.turn == CLEAT_TURN && relics.contains(ModItems.HORN_CLEAT.get())) c.shields.add(player, CLEAT_SHIELD, until);
        if (c.turn == ROUGE_TURN && relics.contains(ModItems.SPARKLING_ROUGE.get())) {
            c.stacks.give(player, ModItems.SPARKLING_ROUGE, ModEffects.STRENGTH, 1, 1);
            c.stacks.give(player, ModItems.SPARKLING_ROUGE, ModEffects.DEXTERITY, 1, 1);
        }
        if (c.turn == WHEEL_TURN && relics.contains(ModItems.CAPTAINS_WHEEL.get())) c.shields.add(player, WHEEL_SHIELD, until);
        if (relics.contains(ModItems.SAI.get())) c.shields.topUp(player, SAI_SHIELD, SAI_CEILING, until);
        if (relics.contains(ModItems.PARRYING_SHIELD.get()) && player.getAbsorptionAmount() > PARRY_NEEDS - SpireEffectEvents.NOTHING) strikeRandom(player, level, PARRY_DAMAGE);
        if (relics.contains(ModItems.MR_STRUGGLES.get())) {
            float damage = Math.min(STRUGGLES_MAX, 1 + c.turn / STRUGGLES_GROWS);
            for (LivingEntity foe : targets(player, level, NEAR_RADIUS)) strike(player, level, foe, damage);
        }
        if (c.turn == CALENDAR_TURN && relics.contains(ModItems.STONE_CALENDAR.get())) {
            for (LivingEntity foe : targets(player, level, BLAST_RADIUS)) {
                level.sendParticles(ParticleTypes.EXPLOSION, foe.getX(), foe.getY(0.5), foe.getZ(), 1, 0, 0, 0, 0);
                strike(player, level, foe, CALENDAR_DAMAGE);
            }
            level.playSound(null, player.blockPosition(), SoundEvents.MACE_SMASH_GROUND_HEAVY, SoundSource.PLAYERS, 1.0F, 0.7F);
        }
        AncientRelics.turn(player, relics, c.turn, c.stacks);
    }

    private static void onCombatEnd(Player player, ServerLevel level, Combat c) {
        c.active = false;
        c.opponents.clear();
        c.shields.endCombat(player);
        if (c.kills == 0) return;
        var relics = Relics.active(player);
        if (relics.contains(ModItems.BLACK_BLOOD.get())) player.heal(BLACK_BLOOD_HEAL);
        else if (relics.contains(ModItems.BURNING_BLOOD.get())) player.heal(BURNING_BLOOD_HEAL);
        if (relics.contains(ModItems.WONGOS_MYSTERY_TICKET.get())) stampTicket(player, c);
    }

    /** Per-tick relic work: what is due, the turns of a fight and its end. Public so the self-test can drive a mock player. */
    public static void tick(Player player) {
        if (!(player.level() instanceof ServerLevel level) || !player.isAlive()) return;
        Combat c = combat(player);
        long now = now(level);
        c.stacks.tick(player);
        checkBuckle(player, c);
        c.shields.tick(player, now);
        if (!c.later.isEmpty()) {
            var due = List.copyOf(c.later);
            c.later.clear();
            for (var work : due) work.accept(player, level);
        }
        while (!c.clay.isEmpty() && c.clay.getFirst() <= now) {
            c.clay.removeFirst();
            c.shields.topUp(player, CLAY_SHIELD, CLAY_CEILING, now + SHIELD_DURATION);
        }
        if (c.ticketDue && !(player.containerMenu instanceof RelicPouchMenu)) redeemTicket(player, level, c);

        if (!c.active) return;
        if (now - c.last > COMBAT_GAP) {
            onCombatEnd(player, level, c);
            return;
        }
        while (c.turn < (now - c.start) / Turns.TICKS) {
            c.turn++;
            onTurn(player, level, c, now);
        }
        if (now - c.quietSince >= RIPPLE_QUIET) {
            c.quietSince = now;
            if (Relics.has(player, ModItems.RIPPLE_BASIN)) c.shields.topUp(player, RIPPLE_SHIELD, RIPPLE_CEILING, now + SHIELD_DURATION);
        }
        if (player.tickCount % MERCURY_PERIOD == 0 && Relics.has(player, ModItems.MERCURY_HOURGLASS)) {
            for (LivingEntity foe : foesNear(player, level, MERCURY_RADIUS)) {
                foe.hurtServer(level, player.damageSources().magic(), MERCURY_DAMAGE);
            }
        }
    }

    // ---------------------------------------------------------------- damage dealt by relics
    private static List<LivingEntity> foesNear(Player player, ServerLevel level, double radius) {
        return level.getEntitiesOfClass(LivingEntity.class, player.getBoundingBox().inflate(radius),
                e -> e instanceof Enemy && e.isAlive());
    }

    /** The hostile mobs nearby that a relic may harm: not those that would only become enemies through it. */
    private static List<LivingEntity> targets(Player player, ServerLevel level, double radius) {
        List<LivingEntity> foes = foesNear(player, level, radius);
        foes.removeIf(foe -> leavesAlone(foe, player, level));
        return foes;
    }

    /**
     * Sleeping monsters (some guard a room behind the next wall) until the player attacks them. Endermen, zombified piglins,
     * and piglins who see gold on the player until then or until they are after the player.
     */
    private static boolean leavesAlone(LivingEntity foe, Player player, ServerLevel level) {
        if (combat(player).opponents.contains(foe.getId())) return false;
        if (foe instanceof ScriptedMonster monster && (monster.state() & ScriptedMonster.ASLEEP) != 0) return true;
        if (foe instanceof Mob mob && mob.getTarget() == player) return false;
        return foe instanceof NeutralMob neutral ? !neutral.isAngryAt(player, level) : foe instanceof Piglin && PiglinAi.isWearingSafeArmor(player);
    }

    /** Magic damage in the player's name, whatever hit the target a moment ago. Never call it from inside a damage event. */
    private static void strike(Player player, ServerLevel level, LivingEntity foe, float damage) {
        striking = true;
        try {
            hurtNow(foe, level, player.damageSources().indirectMagic(null, player), damage);
        } finally {
            striking = false;
        }
    }

    private static void strikeRandom(Player player, ServerLevel level, float damage) {
        var foes = targets(player, level, NEAR_RADIUS);
        if (foes.isEmpty()) return;
        LivingEntity foe = foes.get(level.random.nextInt(foes.size()));
        level.sendParticles(ParticleTypes.CRIT, foe.getX(), foe.getY(0.6), foe.getZ(), 8, 0.2, 0.3, 0.2, 0.2);
        strike(player, level, foe, damage);
    }

    /** Hurts without waiting for the invulnerable time after the last hit, and leaves it as it was: it still stops what it would have stopped. */
    private static void hurtNow(LivingEntity target, ServerLevel level, DamageSource source, float amount) {
        try {
            int invulnerable = target.invulnerableTime;
            float lastHurt = LAST_HURT.getFloat(target);
            target.invulnerableTime = 0;
            target.hurtServer(level, source, amount);
            target.invulnerableTime = invulnerable;
            LAST_HURT.setFloat(target, lastHurt);
        } catch (IllegalAccessException e) {
            throw new IllegalStateException(e); // findField has opened it
        }
    }

    /** Festive Popper. */
    private static void pop(Player player, ServerLevel level) {
        level.sendParticles(ParticleTypes.FIREWORK, player.getX(), player.getY(1.1), player.getZ(), 60, 0.3, 0.3, 0.3, 0.25);
        level.playSound(null, player.blockPosition(), SoundEvents.FIREWORK_ROCKET_LARGE_BLAST, SoundSource.PLAYERS, 1.0F, 1.2F);
        for (LivingEntity foe : targets(player, level, BLAST_RADIUS)) strike(player, level, foe, POPPER_DAMAGE);
    }

    /** Royal Poison: HP straight off, past armor and absorption - but never the last point. */
    private static void sipPoison(Player player, ServerLevel level) {
        float loss = Math.min(ROYAL_POISON_LOSS, player.getHealth() - 1);
        if (loss <= 0) return;
        float absorption = player.getAbsorptionAmount();
        player.setAbsorptionAmount(0);
        hurtNow(player, level, player.damageSources().starve(), loss);
        player.setAbsorptionAmount(absorption);
    }

    // ---------------------------------------------------------------- hits
    /** The very start of a hit: later the invulnerable time looks the same for a full one. */
    private static void onAttack(LivingAttackEvent event) {
        LivingEntity victim = event.getEntity();
        if (victim.level().isClientSide() || !(event.getSource().getEntity() instanceof Player)) return;
        if (victim.invulnerableTime > PROTECTED && !event.getSource().is(DamageTypeTags.BYPASSES_COOLDOWN)) TOPPED_UP.add(victim);
        else TOPPED_UP.remove(victim);
    }

    private static void onHurt(LivingHurtEvent event) {
        LivingEntity victim = event.getEntity();
        if (striking || !(victim.level() instanceof ServerLevel level)) return;
        var source = event.getSource();

        if (victim instanceof Player hurtPlayer && source.getEntity() instanceof LivingEntity attacker
                && attacker != hurtPlayer && isFoe(attacker)) {
            enterCombat(hurtPlayer, level);
        }
        if (source.getEntity() instanceof Player player && victim != player && isFoe(victim)) {
            boolean attack = isPlayersAttack(player, source);
            if (attack) combat(player).opponents.add(victim.getId()); // first: the relics of the start want to know
            enterCombat(player, level);
            if (attack) onPlayerAttack(player, level, event);
        }
    }

    /** Whether relics take this hit for an attack: nothing without damage of its own, and not what orbs do by themselves. */
    private static boolean isPlayersAttack(Player player, DamageSource source) {
        return SpireEffectEvents.isAttack(source) && !(source.getDirectEntity() instanceof OrbWisp) && !combat(player).harmless;
    }

    /** Flat damage added together with Strength, so Weak and Vulnerable count it. The first to see an attack, before Strength. */
    private static double attackBonus(LivingHurtEvent event) {
        var source = event.getSource();
        if (!(source.getEntity() instanceof Player player) || event.getEntity() == player || !isFoe(event.getEntity())) return 0;
        Combat c = combat(player);
        c.harmless = event.getAmount() <= 0;
        if (!isPlayersAttack(player, source)) return 0;
        var relics = Relics.active(player);
        if (relics.isEmpty()) return 0;
        float bonus = 0;
        if (relics.contains(ModItems.AKABEKO.get()) && !(c.active && c.attacked)) bonus += AKABEKO_BONUS;
        if (relics.contains(ModItems.STRIKE_DUMMY.get()) && source.getDirectEntity() == player && player.getMainHandItem().is(ModMaterials.STRIKES)) bonus += STRIKE_DUMMY_BONUS;
        if (relics.contains(ModItems.MINIATURE_CANNON.get()) && source.getDirectEntity() instanceof Projectile) bonus += CANNON_BONUS;
        if (relics.contains(ModItems.MYSTIC_LIGHTER.get()) && withEnchantedWeapon(source)) bonus += LIGHTER_BONUS;
        return bonus;
    }

    /** The weapon in hand, or the bow, crossbow or trident a projectile came from. */
    private static boolean withEnchantedWeapon(DamageSource source) {
        ItemStack weapon = source.getWeaponItem();
        return weapon != null && weapon.isEnchanted();
    }

    private static void onPlayerAttack(Player player, ServerLevel level, LivingHurtEvent event) {
        if (event.getAmount() <= 0) return;
        Combat c = combat(player);
        long now = now(level);
        boolean first = !c.attacked;
        c.attacked = true;
        c.quietSince = now;
        var relics = Relics.active(player);
        if (first && relics.contains(ModItems.THROWING_AXE.get())) doubleDamage(player, level, event);
        AncientRelics.attack(player, level, event, relics, now);
        if (relics.contains(ModItems.PEN_NIB.get())) {
            var data = player.getPersistentData();
            int count = data.getIntOr(PEN_NIB_KEY, 0) + 1;
            if (count >= PEN_NIB_EVERY) {
                doubleDamage(player, level, event);
                count = 0;
            }
            data.putInt(PEN_NIB_KEY, count);
        }
        if (relics.contains(ModItems.MYSTIC_LIGHTER.get()) && withEnchantedWeapon(event.getSource())) event.getEntity().igniteForSeconds(LIGHTER_FIRE);
        if (relics.contains(ModItems.DAUGHTER_OF_THE_WIND.get()) && now >= c.windReady) {
            c.windReady = now + WIND_COOLDOWN;
            c.shields.topUp(player, WIND_SHIELD, WIND_CEILING, now + SHIELD_DURATION);
        }
        if (now - c.hitBefore <= STREAK_WINDOW) {
            c.hitBefore = c.lastHit = NEVER;
            onThirdHit(player, c, relics, now);
        } else {
            c.hitBefore = c.lastHit;
            c.lastHit = now;
        }
    }

    private static void doubleDamage(Player player, ServerLevel level, LivingHurtEvent event) {
        event.setAmount(event.getAmount() * 2);
        level.playSound(null, player.blockPosition(), SoundEvents.PLAYER_ATTACK_CRIT, SoundSource.PLAYERS, 1.0F, 1.2F);
    }

    /** Three attacks within a turn: these relics share one count and go off together. */
    private static void onThirdHit(Player player, Combat c, Set<Item> relics, long now) {
        if (relics.contains(ModItems.SHURIKEN.get())) c.stacks.give(player, ModItems.SHURIKEN, ModEffects.STRENGTH, 1, SHURIKEN_MAX);
        if (relics.contains(ModItems.KUNAI.get())) c.stacks.give(player, ModItems.KUNAI, ModEffects.DEXTERITY, 1, KUNAI_MAX);
        if (relics.contains(ModItems.ORNAMENTAL_FAN.get())) c.shields.topUp(player, FAN_SHIELD, FAN_CEILING, now + SHIELD_DURATION);
        if (relics.contains(ModItems.KUSARIGAMA.get())) c.later.add((p, level) -> strikeRandom(p, level, KUSARIGAMA_DAMAGE));
    }

    /** After every other bonus: the hit as it goes to armor. */
    private static void onHurtDecided(LivingHurtEvent event) {
        LivingEntity victim = event.getEntity();
        if (victim.level().isClientSide()) return;
        if (victim instanceof Player player) combat(player).absorptionBeforeHit = player.getAbsorptionAmount();
        if (event.getAmount() > 0 && event.getAmount() < BOOT_MINIMUM && event.getSource().getEntity() instanceof Player player && victim != player
                && isFoe(victim) && isPlayersAttack(player, event.getSource()) && !TOPPED_UP.contains(victim) && Relics.has(player, ModItems.THE_BOOT)) {
            event.setAmount(BOOT_MINIMUM);
        }
    }

    /** HP that is really lost: after armor, absorption, Intangible and tungsten. */
    private static void onHpLoss(LivingDamageEvent event) {
        LivingEntity victim = event.getEntity();
        if (!(victim.level() instanceof ServerLevel level)) return;
        if (victim instanceof Player player) onPlayerHpLoss(player, level, event);
        if (event.getAmount() >= WINGS_DAMAGE && event.getSource().getEntity() instanceof Player player && victim != player && isFoe(victim)
                && isPlayersAttack(player, event.getSource()) && Relics.has(player, ModItems.MIGHTY_WINGS)) {
            combat(player).stacks.give(player, ModItems.MIGHTY_WINGS, ModEffects.STRENGTH, WINGS_STRENGTH, WINGS_MAX);
        }
    }

    private static void onPlayerHpLoss(Player player, ServerLevel level, LivingDamageEvent event) {
        Combat c = combat(player);
        long now = now(level);
        float absorbed = c.absorptionBeforeHit - player.getAbsorptionAmount();
        if (absorbed > 0) c.shields.absorbed(player, absorbed);
        if (event.getAmount() < SpireEffectEvents.NOTHING) return;

        var relics = Relics.active(player);
        if (relics.contains(ModItems.BEATING_REMNANT.get()) && !event.getSource().is(DamageTypeTags.BYPASSES_INVULNERABILITY)) {
            c.losses.removeIf(loss -> now - loss.time() >= REMNANT_WINDOW);
            float left = player.getMaxHealth() * REMNANT_SHARE;
            for (Loss loss : c.losses) left -= loss.amount();
            if (event.getAmount() > left) event.setAmount(Math.max(0, left));
            if (event.getAmount() < SpireEffectEvents.NOTHING) return;
            c.losses.add(new Loss(now, event.getAmount()));
        }
        if (relics.contains(ModItems.SELF_FORMING_CLAY.get()) && c.clay.size() < CLAY_CEILING) c.clay.add(now + CLAY_DELAY);
        if (relics.contains(ModItems.DEMON_TONGUE.get()) && now >= c.tongueReady) {
            c.tongueReady = now + TONGUE_COOLDOWN;
            float heal = Math.min(event.getAmount(), TONGUE_MAX);
            c.later.add((p, l) -> p.heal(heal));
        }
    }

    /** A potion, a golden apple or the like is about to join what relics have given. */
    private static void onEffectAdded(MobEffectEvent.Added event) {
        if (!(event.getEntity() instanceof Player player) || player.level().isClientSide()) return;
        Combat c = COMBAT.get(player);
        if (c == null) return;
        var effect = event.getEffectInstance();
        if (effect.is(MobEffects.ABSORPTION)) {
            c.shields.beforeEffect(player, effect.getAmplifier());
            if (c.buckled) setBuckleRoom(player, true);
        }
        else c.stacks.beforeEffect(event.getOldEffectInstance(), effect);
    }

    // ---------------------------------------------------------------- Belt Buckle
    private static final ResourceLocation BUCKLE_MODIFIER = SpireCraft.id("relic_belt_buckle");

    /**
     * No potion with an effect on the player: +2 dexterity. The absorption it adds to a gain needs room, as the Dexterity
     * effect gives it - but only beside room from elsewhere (the Absorption effect, orichalcum, Frost orbs). By itself it
     * would keep 2 points of an effect that is over. What relics give brings its own room.
     */
    private static void checkBuckle(Player player, Combat c) {
        if (player.tickCount % 10 == 0) c.buckled = Relics.has(player, ModItems.BELT_BUCKLE) && !carriesPotion(player);
        var max = player.getAttribute(Attributes.MAX_ABSORPTION);
        if (max == null) return;
        double elsewhere = max.getValue() - c.shields.room() - ModEffects.stacks(player, ModEffects.DEXTERITY) - (max.hasModifier(BUCKLE_MODIFIER) ? BUCKLE_DEXTERITY : 0);
        setBuckleRoom(player, c.buckled && elsewhere > 0);
    }

    private static void setBuckleRoom(Player player, boolean room) {
        var max = player.getAttribute(Attributes.MAX_ABSORPTION);
        if (max == null || room == max.hasModifier(BUCKLE_MODIFIER)) return;
        if (room) max.addTransientModifier(new AttributeModifier(BUCKLE_MODIFIER, BUCKLE_DEXTERITY, AttributeModifier.Operation.ADD_VALUE));
        else max.removeModifier(BUCKLE_MODIFIER);
    }

    private static boolean carriesPotion(Player player) {
        return player.getInventory().contains(stack -> stack.getItem() instanceof PotionItem
                && stack.getOrDefault(DataComponents.POTION_CONTENTS, PotionContents.EMPTY).hasEffects());
    }

    private static int beltBuckleDexterity(LivingEntity entity) {
        Combat c = entity instanceof Player ? COMBAT.get(entity) : null;
        return c != null && c.buckled ? BUCKLE_DEXTERITY : 0;
    }

    // ---------------------------------------------------------------- Wongo's Mystery Ticket
    /** One more fight with the ticket in the pouch. Counted on the player, so it survives death. */
    private static void stampTicket(Player player, Combat c) {
        int fights = Math.min(TICKET_FIGHTS, ticketFights(player) + 1);
        setTicketFights(player, fights);
        player.displayClientMessage(Component.translatable("relic.spirecraft.ticket_progress", fights, TICKET_FIGHTS), true);
        c.ticketDue = fights == TICKET_FIGHTS;
    }

    /** The ticket goes and leaves its relics at the player's feet. Not while a pouch is open: the menu holds its contents. */
    private static void redeemTicket(Player player, ServerLevel level, Combat c) {
        c.ticketDue = false;
        if (!Relics.remove(player, ModItems.WONGOS_MYSTERY_TICKET.get())) return;
        setTicketFights(player, 0);
        for (Item relic : ticketPrize(level.random)) {
            level.addFreshEntity(new ItemEntity(level, player.getX(), player.getY() + 0.5, player.getZ(), new ItemStack(relic)));
        }
        level.sendParticles(ParticleTypes.HAPPY_VILLAGER, player.getX(), player.getY(0.5), player.getZ(), 20, 0.5, 0.6, 0.5, 0);
        level.playSound(null, player.blockPosition(), SoundEvents.PLAYER_LEVELUP, SoundSource.PLAYERS, 0.8F, 1.2F);
    }

    /** Two different common relics and an uncommon one. */
    public static List<Item> ticketPrize(RandomSource random) {
        var common = new ArrayList<>(COMMON);
        List<Item> prize = new ArrayList<>();
        for (int i = 0; i < 2; i++) prize.add(common.remove(random.nextInt(common.size())).get());
        prize.add(UNCOMMON.get(random.nextInt(UNCOMMON.size())).get());
        return prize;
    }

    public static int ticketFights(Player player) {
        return player.getPersistentData().getCompoundOrEmpty(KEPT_DATA).getIntOr(TICKET_KEY, 0);
    }

    private static void setTicketFights(Player player, int fights) {
        CompoundTag kept = player.getPersistentData().getCompoundOrEmpty(KEPT_DATA);
        kept.putInt(TICKET_KEY, fights);
        player.getPersistentData().put(KEPT_DATA, kept);
    }

    // ---------------------------------------------------------------- first batch: state of single relics
    /** Pen Nib progress (0–9), for tests and tooltips. */
    public static int penNibCount(Player player) {
        return player.getPersistentData().getIntOr(PEN_NIB_KEY, 0);
    }

    private static int redSkullStrength(LivingEntity entity) {
        return entity instanceof Player player && player.getHealth() <= player.getMaxHealth() / 2
                && Relics.has(player, ModItems.RED_SKULL) ? RED_SKULL_STRENGTH : 0;
    }

    // ---------------------------------------------------------------- deaths
    /** Returns true to cancel the death (Lizard Tail). */
    private static boolean onDeath(LivingDeathEvent event) {
        LivingEntity dead = event.getEntity();
        if (!(dead.level() instanceof ServerLevel level)) return false;

        if (dead instanceof Player player && lizardTailReady(player, level) && Relics.has(player, ModItems.LIZARD_TAIL)) {
            player.setHealth(player.getMaxHealth() / 2);
            player.getPersistentData().putLong(LIZARD_KEY, level.getGameTime() + LIZARD_TAIL_REGROW);
            level.playSound(null, player.blockPosition(), SoundEvents.TOTEM_USE, SoundSource.PLAYERS, 0.8F, 1.3F);
            level.sendParticles(ParticleTypes.TOTEM_OF_UNDYING, player.getX(), player.getY() + 1.0, player.getZ(), 30, 0.4, 0.6, 0.4, 0.3);
            return true;
        }
        if (event.getSource().getEntity() instanceof Player killer && dead != killer && isFoe(dead)) {
            if (!striking) enterCombat(killer, level);
            combat(killer).kills++;
            AncientRelics.kill(killer, level, dead);
        }
        return false;
    }

    public static boolean lizardTailReady(Player player, ServerLevel level) {
        return level.getGameTime() >= player.getPersistentData().getLongOr(LIZARD_KEY, Long.MIN_VALUE);
    }

    // ---------------------------------------------------------------- loot
    private record ChestRelics(String pool, List<Supplier<Item>> relics, float chance) {}

    private static ChestRelics chest(String pool, float chance, List<RegistryObject<Item>> relics) {
        return new ChestRelics(pool, relics.stream().<Supplier<Item>>map(o -> o::get).toList(), chance);
    }

    public static final List<RegistryObject<Item>> COMMON = List.of(ModItems.ANCHOR, ModItems.VAJRA, ModItems.ODDLY_SMOOTH_STONE,
            ModItems.BAG_OF_MARBLES, ModItems.RED_MASK, ModItems.BRONZE_SCALES, ModItems.BLOOD_VIAL, ModItems.FESTIVE_POPPER, ModItems.STRIKE_DUMMY);
    public static final List<RegistryObject<Item>> UNCOMMON = List.of(ModItems.PEN_NIB, ModItems.MERCURY_HOURGLASS, ModItems.AKABEKO,
            ModItems.HORN_CLEAT, ModItems.KUSARIGAMA, ModItems.MINIATURE_CANNON, ModItems.ORNAMENTAL_FAN, ModItems.PARRYING_SHIELD,
            ModItems.RIPPLE_BASIN, ModItems.SPARKLING_ROUGE);
    public static final List<RegistryObject<Item>> RARE = List.of(ModItems.SHURIKEN, ModItems.LIZARD_TAIL, ModItems.BEATING_REMNANT,
            ModItems.CAPTAINS_WHEEL, ModItems.KUNAI, ModItems.STONE_CALENDAR);
    /** Dropped by this mod's bosses, now and then, besides the rare relic. */
    public static final List<RegistryObject<Item>> ANCIENT = List.of(ModItems.DIAMOND_DIADEM, ModItems.SAI, ModItems.THROWING_AXE);
    /** Relics of one character, in the chests of a place that suits them. */
    public static final List<RegistryObject<Item>> IRONCLAD = List.of(ModItems.BURNING_BLOOD, ModItems.RED_SKULL, ModItems.PAPER_PHROG, ModItems.SELF_FORMING_CLAY);
    public static final List<RegistryObject<Item>> SILENT = List.of(ModItems.TWISTED_FUNNEL, ModItems.PAPER_KRANE);
    public static final List<RegistryObject<Item>> BASTION = Stream.concat(UNCOMMON.stream(), Stream.of(ModItems.RED_SKULL)).toList();

    private static final ChestRelics COMMON_CHEST = chest("spirecraft_relics", 0.12F, COMMON);
    private static final ChestRelics UNCOMMON_CHEST = chest("spirecraft_relics", 0.10F, UNCOMMON);
    private static final ChestRelics RARE_CHEST = chest("spirecraft_relics", 0.08F, RARE);
    private static final ChestRelics FORTRESS_CHEST = chest("spirecraft_relics", 0.15F, IRONCLAD);
    private static final ChestRelics JUNGLE_CHEST = chest("spirecraft_relics", 0.15F, SILENT);
    private static final ChestRelics BASTION_CHEST = chest("spirecraft_relics", 0.10F, BASTION);
    private static final ChestRelics TREASURE_CHEST = chest("spirecraft_demon_tongue", 0.05F, List.of(ModItems.DEMON_TONGUE));

    private static final Map<String, List<ChestRelics>> CHESTS = Map.ofEntries(
            Map.entry("chests/simple_dungeon", List.of(COMMON_CHEST)),
            Map.entry("chests/abandoned_mineshaft", List.of(COMMON_CHEST)),
            Map.entry("chests/desert_pyramid", List.of(COMMON_CHEST)),
            Map.entry("chests/jungle_temple", List.of(JUNGLE_CHEST)),
            Map.entry("chests/shipwreck_treasure", List.of(COMMON_CHEST)),
            Map.entry("chests/buried_treasure", List.of(COMMON_CHEST)),
            Map.entry("chests/ruined_portal", List.of(COMMON_CHEST)),
            Map.entry("chests/stronghold_corridor", List.of(UNCOMMON_CHEST)),
            Map.entry("chests/stronghold_library", List.of(UNCOMMON_CHEST)),
            Map.entry("chests/pillager_outpost", List.of(UNCOMMON_CHEST)),
            Map.entry("chests/woodland_mansion", List.of(UNCOMMON_CHEST)),
            Map.entry("chests/nether_bridge", List.of(FORTRESS_CHEST)),
            Map.entry("chests/bastion_other", List.of(BASTION_CHEST)),
            Map.entry("chests/ancient_city", List.of(RARE_CHEST)),
            Map.entry("chests/end_city_treasure", List.of(RARE_CHEST)),
            Map.entry("chests/bastion_treasure", List.of(RARE_CHEST, TREASURE_CHEST)));

    private static void onLootLoad(LootTableLoadEvent event) {
        if (!"minecraft".equals(event.getName().getNamespace()) || event.getTable() == null) return;
        for (ChestRelics loot : CHESTS.getOrDefault(event.getName().getPath(), List.of())) {
            int n = loot.relics().size();
            int empty = Math.round(n * (1 - loot.chance()) / loot.chance());
            var pool = LootPool.lootPool().name(loot.pool()).setRolls(ConstantValue.exactly(1));
            for (Supplier<Item> relic : loot.relics()) pool.add(LootItem.lootTableItem(relic.get()).setWeight(1));
            pool.add(EmptyLootItem.emptyItem().setWeight(empty));
            event.getTable().addPool(pool.build());
        }
    }
}
