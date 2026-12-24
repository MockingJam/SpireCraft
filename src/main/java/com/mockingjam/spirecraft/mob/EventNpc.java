package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.alchemy.ModPotions;
import com.mockingjam.spirecraft.registry.ModItems;
import com.mockingjam.spirecraft.relic.RelicEvents;
import com.mojang.serialization.Codec;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.tags.EnchantmentTags;
import net.minecraft.tags.TagKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.ContainerHelper;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.npc.WanderingTrader;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.alchemy.PotionContents;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.item.enchantment.EnchantmentHelper;
import net.minecraft.world.item.enchantment.ItemEnchantments;
import net.minecraft.world.item.trading.ItemCost;
import net.minecraft.world.item.trading.MerchantOffer;
import net.minecraft.world.item.trading.MerchantOffers;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.levelgen.structure.Structure;
import net.minecraftforge.registries.RegistryObject;

/**
 * The STS2 event NPCs (docs/design/ancients.md §4, 2026-12-23). First batch: the ones that trade or offer a service;
 * second batch: the combat and curse events, each a choice (see {@link #choose}).
 * Each lives in its small building (tools/structures/event_npcs.js), sits or stands there, turns its head and never
 * leaves or despawns. Trades use the vanilla trading screen; the services work by right-click:
 * <ul>
 * <li>Tea Master - teas (Spire potions under a tea's name).</li>
 * <li>Ranwid the Elder - a potion for a relic, emeralds for a better one, a relic and emeralds for a rarer one.</li>
 * <li>Relic Trader - swaps one relic for another.</li>
 * <li>Wongo - Wongo's Bargain Bin: a cheap common relic, a dear rare one.</li>
 * <li>Scribe (Waterlogged Scriptorium) - sneak + right-click with an item: it is kept on death (8 emeralds).</li>
 * <li>Fortune Teller (Crystal Sphere) - maps to the nearest Ancients' homes.</li>
 * <li>Chef (Endless Conveyor) - dish after dish, as many as you can pay for.</li>
 * <li>Doorman (Doors of Light and Dark) - right-click with a worn item: the light door mends it (6 emeralds);
 * sneak + right-click with a cursed one: the dark door takes a curse off (8 emeralds).</li>
 * <li>Repy, the war historian, locked in a cage - right-click to free him: he gives a relic (once per player).</li>
 * <li>Tinker (Tinker Time) - enchanted books with two random enchantments.</li>
 * </ul>
 */
public class EventNpc extends WanderingTrader {
    public enum Kind {
        TEA_MASTER(true), RANWID(true), RELIC_TRADER(true), WONGO(true), SCRIBE(true), FORTUNE_TELLER(true), CHEF(true, 0.7F, 2.2F, 0),
        DOORMAN(false), REPY(false), TINKER(true),
        // the second batch (combat and curse events): a choice each - right-click for one, sneak + right-click for the other
        DUMMY(false, 0.9F, 2.2F, 0), JUDGE(false), CURATOR(false), BUGSLAYER(false, 0.8F, 2.1F, 0), SPIRIT_GRAFTER(false, 1.0F, 1.6F, GLOW | FLOATS),
        WARLORD(false, 0.9F, 2.4F, GLOW | GHOST), FORGOTTEN(false, 0.8F, 2.0F, GLOW | GHOST), WISP(false, 0.6F, 0.8F, GLOW | GHOST | FLOATS),
        WUPPY(false, 0.7F, 0.7F, 0), BRAIN_LEECH(false, 0.8F, 0.6F, 0);

        private final boolean trades;
        public final float width, height;
        private final int flags;

        Kind(boolean trades) {
            this(trades, 0.7F, 1.9F, 0);
        }

        Kind(boolean trades, float width, float height, int flags) {
            this.trades = trades;
            this.width = width;
            this.height = height;
            this.flags = flags;
        }

        public boolean glows() {
            return (flags & GLOW) != 0;
        }

        /** See-through (ghosts and spirits). */
        public boolean ghost() {
            return (flags & GHOST) != 0;
        }

        public boolean floats() {
            return (flags & FLOATS) != 0;
        }

        public String id() {
            return name().toLowerCase(java.util.Locale.ROOT);
        }

        public String key(String what) {
            return "spirecraft.event_npc." + id() + "." + what;
        }

        /** Whether right-clicking opens the trading screen (the others offer a service). */
        public boolean trades() {
            return trades;
        }
    }

    private static final int GLOW = 1, GHOST = 2, FLOATS = 4;

    public static final int RETAIN_PRICE = 8, MEND_PRICE = 6, UNCURSE_PRICE = 8;
    public static final String RETAIN_TAG = "spirecraft_retained";
    public static final TagKey<Structure> ANCIENT_HOMES = TagKey.create(Registries.STRUCTURE, com.mockingjam.spirecraft.SpireCraft.id("ancient_homes"));

    public final Kind kind;
    private final Set<UUID> helped = new HashSet<>();

    public EventNpc(EntityType<? extends WanderingTrader> type, Level level, Kind kind) {
        super(type, level);
        this.kind = kind;
        setPersistenceRequired();
        if (kind.floats()) setNoGravity(true);
    }

    @Override
    protected void registerGoals() {
        goalSelector.addGoal(0, new net.minecraft.world.entity.ai.goal.FloatGoal(this));
        goalSelector.addGoal(1, new net.minecraft.world.entity.ai.goal.TradeWithPlayerGoal(this));
        goalSelector.addGoal(1, new net.minecraft.world.entity.ai.goal.LookAtTradingPlayerGoal(this));
        goalSelector.addGoal(2, new net.minecraft.world.entity.ai.goal.LookAtPlayerGoal(this, Player.class, 8.0F));
        goalSelector.addGoal(3, new net.minecraft.world.entity.ai.goal.RandomLookAroundGoal(this));
    }

    @Override
    protected net.minecraft.world.entity.ai.control.BodyRotationControl createBodyControl() {
        return new net.minecraft.world.entity.ai.control.BodyRotationControl(this) {
            @Override
            public void clientTick() {
            }
        };
    }

    @Override
    public boolean isPushable() {
        return false;
    }

    @Override
    public boolean removeWhenFarAway(double distance) {
        return false;
    }

    /** They live in their buildings: hurt by players they only complain (like the Ancients); the world can't hurt them. */
    @Override
    public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
        if (source.is(net.minecraft.tags.DamageTypeTags.BYPASSES_INVULNERABILITY)) return super.hurtServer(level, source, amount);
        if (kind == Kind.DUMMY && source.getEntity() instanceof Player p && p.getUUID().equals(trainee)) {   // the training counts
            dealt += amount;
            playSound(SoundEvents.ARMOR_STAND_HIT, 1.0F, 1.0F);
            level.sendParticles(net.minecraft.core.particles.ParticleTypes.DAMAGE_INDICATOR, getX(), getY(0.6), getZ(), (int) Math.min(8, amount / 2 + 1), 0.3, 0.3, 0.3, 0.1);
            return false;
        }
        if (source.getEntity() instanceof Player p && tickCount % 20 < 10) say(p, "hit");
        return false;
    }

    private void say(Player player, String what) {
        player.displayClientMessage(Component.translatable("spirecraft.ancient.says", getDisplayName(), Component.translatable(kind.key(what))), false);
    }

    private static boolean pay(Player player, int emeralds) {
        if (player.getAbilities().instabuild) return true;
        var inv = player.getInventory();
        if (ContainerHelper.clearOrCountMatchingItems(inv, i -> i.is(Items.EMERALD), emeralds, true) < emeralds) return false;
        ContainerHelper.clearOrCountMatchingItems(inv, i -> i.is(Items.EMERALD), emeralds, false);
        return true;
    }

    @Override
    public InteractionResult mobInteract(Player player, InteractionHand hand) {
        if (hand != InteractionHand.MAIN_HAND || !isAlive() || isTrading()) return super.mobInteract(player, hand);
        ItemStack held = player.getItemInHand(hand);
        boolean server = !level().isClientSide();
        switch (kind) {
            case SCRIBE -> {
                if (player.isSecondaryUseActive() && !held.isEmpty()) {
                    if (server) retain(player, held);
                    return InteractionResult.SUCCESS;
                }
            }
            case DOORMAN -> {
                if (server) doors(player, held);
                return InteractionResult.SUCCESS;
            }
            case REPY -> {
                if (server) free(player);
                return InteractionResult.SUCCESS;
            }
            default -> {
                if (!kind.trades()) {
                    if (server) choose(player, player.isSecondaryUseActive());
                    return InteractionResult.SUCCESS;
                }
            }
        }
        if (server) say(player, "greet");
        return super.mobInteract(player, hand);
    }

    /** The scribe's ink: the item stays with you when you die (RetainEvents). */
    public static boolean retained(ItemStack stack) {
        CustomData data = stack.get(net.minecraft.core.component.DataComponents.CUSTOM_DATA);
        return data != null && data.copyTag().getBooleanOr(RETAIN_TAG, false);
    }

    public boolean retain(Player player, ItemStack held) {
        if (retained(held)) { say(player, "already"); return false; }
        if (!pay(player, RETAIN_PRICE)) { player.displayClientMessage(Component.translatable("spirecraft.event_npc.poor", RETAIN_PRICE), true); return false; }
        CustomData.update(net.minecraft.core.component.DataComponents.CUSTOM_DATA, held, tag -> tag.putBoolean(RETAIN_TAG, true));
        playSound(SoundEvents.BOOK_PAGE_TURN, 1.0F, 1.0F);
        say(player, "done");
        return true;
    }

    /** The Doors of Light and Dark: light mends the held item, dark takes a curse off it. */
    public boolean doors(Player player, ItemStack held) {
        if (player.isSecondaryUseActive()) {
            var curse = EnchantmentHelper.getEnchantmentsForCrafting(held).keySet().stream().filter(h -> h.is(EnchantmentTags.CURSE)).findFirst();
            if (curse.isEmpty()) { say(player, "dark_hint"); return false; }
            if (!pay(player, UNCURSE_PRICE)) { player.displayClientMessage(Component.translatable("spirecraft.event_npc.poor", UNCURSE_PRICE), true); return false; }
            EnchantmentHelper.updateEnchantments(held, m -> m.removeIf(h -> h.equals(curse.get())));
            playSound(SoundEvents.WITHER_AMBIENT, 0.4F, 1.6F);
            say(player, "dark");
            return true;
        }
        if (!held.isDamaged()) { say(player, "greet"); return false; }
        if (!pay(player, MEND_PRICE)) { player.displayClientMessage(Component.translatable("spirecraft.event_npc.poor", MEND_PRICE), true); return false; }
        held.setDamageValue(0);
        playSound(SoundEvents.BEACON_POWER_SELECT, 0.6F, 1.4F);
        say(player, "light");
        return true;
    }

    /** Repy in his cage: freeing him earns a relic and his thanks, once per player. */
    public boolean free(Player player) {
        if (!helped.add(player.getUUID())) { say(player, "after"); return false; }
        var pool = new ArrayList<>(RelicEvents.UNCOMMON);
        ItemStack relic = new ItemStack(pool.get(getRandom().nextInt(pool.size())).get());
        if (!player.getInventory().add(relic)) player.drop(relic, false);
        ItemStack book = new ItemStack(Items.WRITABLE_BOOK);
        book.set(net.minecraft.core.component.DataComponents.CUSTOM_NAME, Component.translatable(kind.key("book")));
        if (!player.getInventory().add(book)) player.drop(book, false);
        playSound(SoundEvents.IRON_DOOR_OPEN, 1.0F, 1.0F);
        say(player, "freed");
        return true;
    }

    // ---------------------------------------------------------------- the second batch: a choice each
    /** Players who have heard this NPC out (the first right-click explains the choice; the next one makes it). */
    private final Set<UUID> heard = new HashSet<>();
    /** The Trial's case (0 merchant, 1 noble, 2 nondescript), drawn once. */
    private int trialCase = -1;
    /** Battleworn Dummy: the setting each player picked, and the training under way. */
    private final java.util.Map<UUID, Integer> setting = new java.util.HashMap<>();
    private UUID trainee;
    private float dealt;
    private long trainingEnds;

    public static final int[] DUMMY_TARGET = {20, 40, 70};
    public static final int DUMMY_TICKS = com.mockingjam.spirecraft.effect.Turns.ticks(3);

    public int trialCase() {
        if (trialCase < 0) trialCase = getRandom().nextInt(3);
        return trialCase;
    }

    /**
     * The second batch's events: the first right-click tells the story and the choice, the next one makes it
     * (plain = the first option, sneaking = the second). Once per player, except the dummy, which can be tried again.
     * Returns whether something was given.
     */
    public boolean choose(Player player, boolean second) {
        if (!(level() instanceof ServerLevel level)) return false;
        if (helped.contains(player.getUUID())) { say(player, "after"); return false; }
        if (heard.add(player.getUUID())) {
            say(player, kind == Kind.JUDGE ? "case_" + trialCase() : "greet");
            return false;
        }
        boolean done = switch (kind) {
            case DUMMY -> dummy(player, level, second);
            case JUDGE -> verdict(player, level, second);
            case CURATOR -> {
                if (second) { say(player, "leave"); heard.remove(player.getUUID()); yield false; }
                give(player, new ItemStack(any(getRandom().nextInt(3) == 0 ? RelicEvents.RARE : RelicEvents.UNCOMMON, getRandom())));
                com.mockingjam.spirecraft.relic.AncientRelics.curse(player, level, 1);
                yield true;
            }
            case BUGSLAYER -> {
                give(player, book(level, second ? net.minecraft.world.item.enchantment.Enchantments.BANE_OF_ARTHROPODS : net.minecraft.world.item.enchantment.Enchantments.SWEEPING_EDGE));
                yield true;
            }
            case SPIRIT_GRAFTER -> {
                if (second) {
                    player.hurtServer(level, damageSources().magic(), 4);
                    upgrade(level, player.getMainHandItem(), 1);
                } else {
                    player.heal(player.getMaxHealth());
                    player.addEffect(new net.minecraft.world.effect.MobEffectInstance(net.minecraft.world.effect.MobEffects.REGENERATION, 400, 1));
                    player.addEffect(new net.minecraft.world.effect.MobEffectInstance(net.minecraft.world.effect.MobEffects.FIRE_RESISTANCE, 3600, 0));
                }
                yield true;
            }
            case WARLORD -> {
                ItemStack gift = second ? new ItemStack(Items.SHIELD) : new ItemStack(Items.IRON_AXE);
                var e = level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT);
                EnchantmentHelper.updateEnchantments(gift, m -> {
                    if (second) m.set(e.getOrThrow(net.minecraft.world.item.enchantment.Enchantments.UNBREAKING), 3);
                    else { m.set(e.getOrThrow(net.minecraft.world.item.enchantment.Enchantments.SHARPNESS), 5); m.set(e.getOrThrow(net.minecraft.world.item.enchantment.Enchantments.KNOCKBACK), 2); }
                    m.set(e.getOrThrow(net.minecraft.world.item.enchantment.Enchantments.VANISHING_CURSE), 1);   // STS2's Dazed
                });
                gift.set(net.minecraft.core.component.DataComponents.CUSTOM_NAME, Component.translatable(kind.key(second ? "shield" : "weapon")));
                give(player, gift);
                yield true;
            }
            case FORGOTTEN -> {
                if (second) {   // confront it with the truth: a curse, and the held item never wears out (Soul's Power)
                    ItemStack held = player.getMainHandItem();
                    if (!held.isDamageableItem()) { say(player, "hint"); yield false; }
                    held.set(net.minecraft.core.component.DataComponents.UNBREAKABLE, net.minecraft.util.Unit.INSTANCE);
                    held.setDamageValue(0);
                    com.mockingjam.spirecraft.relic.AncientRelics.curse(player, level, 1);
                } else give(player, new ItemStack(any(RelicEvents.UNCOMMON, getRandom())));
                yield true;
            }
            case WISP -> {
                if (second) give(player, new ItemStack(Items.EMERALD, 8 + getRandom().nextInt(7)));
                else {
                    give(player, new ItemStack(any(RelicEvents.RARE, getRandom())));
                    com.mockingjam.spirecraft.relic.AncientRelics.curse(player, level, 1);
                }
                yield true;
            }
            case WUPPY -> {
                if (second) {   // careful: a scratch, a smaller thanks
                    player.hurtServer(level, damageSources().mobAttack(this), 2);
                    give(player, new ItemStack(any(RelicEvents.COMMON, getRandom())));
                } else {
                    give(player, new ItemStack(any(RelicEvents.UNCOMMON, getRandom())));
                    player.addEffect(new net.minecraft.world.effect.MobEffectInstance(net.minecraft.world.effect.MobEffects.ABSORPTION, 2400, 3));
                    com.mockingjam.spirecraft.relic.AncientRelics.curse(player, level, 1);
                }
                yield true;
            }
            case BRAIN_LEECH -> {
                if (second) {   // rip it off
                    player.hurtServer(level, damageSources().magic(), 5);
                    give(player, EnchantmentHelper.enchantItem(level.getRandom(), new ItemStack(Items.BOOK), 10, level.registryAccess(), Optional.empty()));
                } else {
                    if (player.experienceLevel < LEECH_LEVELS && !player.getAbilities().instabuild) { say(player, "hint"); yield false; }
                    player.giveExperienceLevels(-LEECH_LEVELS);
                    give(player, EnchantmentHelper.enchantItem(level.getRandom(), new ItemStack(Items.BOOK), 30, level.registryAccess(), Optional.empty()));
                }
                yield true;
            }
            default -> false;
        };
        if (done && kind != Kind.DUMMY) {
            helped.add(player.getUUID());
            say(player, second ? "second" : "first");
            playSound(kind.ghost() ? SoundEvents.SOUL_ESCAPE.value() : SoundEvents.PLAYER_LEVELUP, 0.8F, 1.2F);
            level.sendParticles(kind.ghost() ? net.minecraft.core.particles.ParticleTypes.SOUL : net.minecraft.core.particles.ParticleTypes.HAPPY_VILLAGER, getX(), getY(0.7), getZ(), 12, 0.4, 0.4, 0.4, 0.02);
        }
        return done;
    }

    public static final int LEECH_LEVELS = 5;

    private static void give(Player player, ItemStack stack) {
        if (!stack.isEmpty() && !player.getInventory().add(stack)) player.drop(stack, false);
    }

    private static ItemStack book(ServerLevel level, net.minecraft.resources.ResourceKey<net.minecraft.world.item.enchantment.Enchantment> key) {
        var e = level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).getOrThrow(key);
        ItemStack book = new ItemStack(Items.ENCHANTED_BOOK);
        ItemEnchantments.Mutable m = new ItemEnchantments.Mutable(ItemEnchantments.EMPTY);
        m.set(e, e.value().getMaxLevel());
        book.set(net.minecraft.core.component.DataComponents.STORED_ENCHANTMENTS, m.toImmutable());
        return book;
    }

    /** STS2's card upgrade: n of the item's enchantments go up a level (to their maximum); a plain item gets enchanted. */
    public static boolean upgrade(ServerLevel level, ItemStack stack, int n) {
        if (stack.isEmpty() || !stack.isEnchantable() && !stack.isEnchanted()) return false;
        var have = EnchantmentHelper.getEnchantmentsForCrafting(stack);
        List<net.minecraft.core.Holder<net.minecraft.world.item.enchantment.Enchantment>> up = new ArrayList<>();
        for (var h : have.keySet()) if (!h.is(EnchantmentTags.CURSE) && have.getLevel(h) < h.value().getMaxLevel()) up.add(h);
        if (up.isEmpty()) {
            if (stack.isEnchanted()) return false;
            ItemStack done = EnchantmentHelper.enchantItem(level.getRandom(), stack.copy(), 10 + 5 * n, level.registryAccess(), Optional.empty());
            EnchantmentHelper.setEnchantments(stack, EnchantmentHelper.getEnchantmentsForCrafting(done));
            return stack.isEnchanted();
        }
        java.util.Collections.shuffle(up, new java.util.Random(level.getRandom().nextLong()));
        var picked = up.subList(0, Math.min(n, up.size()));
        EnchantmentHelper.updateEnchantments(stack, m -> { for (var h : picked) m.set(h, m.getLevel(h) + 1); });
        return true;
    }

    private boolean verdict(Player player, ServerLevel level, boolean guilty) {
        switch (trialCase()) {
            case 0 -> {   // the merchant
                if (guilty) { give(player, new ItemStack(any(RelicEvents.COMMON, getRandom()))); give(player, new ItemStack(any(RelicEvents.COMMON, getRandom()))); }
                else upgrade(level, player.getMainHandItem(), 2);
            }
            case 1 -> {   // the noble
                if (guilty) give(player, new ItemStack(Items.EMERALD, 20));
                else { ItemStack held = player.getMainHandItem(); if (held.isDamageableItem()) held.setDamageValue(0); upgrade(level, held, 1); }
            }
            default -> {   // the nondescript one
                if (guilty) give(player, new ItemStack(any(RelicEvents.UNCOMMON, getRandom())));
                else player.giveExperienceLevels(10);
            }
        }
        com.mockingjam.spirecraft.relic.AncientRelics.curse(player, level, 1);   // Regret, Shame or Doubt either way
        return true;
    }

    /** Battleworn Dummy: right-click picks the setting, sneak + right-click starts 3 turns to deal its damage. */
    private boolean dummy(Player player, ServerLevel level, boolean start) {
        int s = setting.getOrDefault(player.getUUID(), 0);
        if (!start) {
            s = (s + 1) % 3;
            setting.put(player.getUUID(), s);
            say(player, "setting_" + s);
            playSound(SoundEvents.NOTE_BLOCK_BIT.value(), 1.0F, 0.8F + 0.3F * s);
            return false;
        }
        if (trainee != null) { say(player, "busy"); return false; }
        trainee = player.getUUID();
        dealt = 0;
        trainingEnds = level.getGameTime() + DUMMY_TICKS;
        say(player, "start");
        playSound(SoundEvents.BEACON_ACTIVATE, 1.0F, 1.5F);
        return false;
    }

    /** The dummy's training ends: rewards by setting (a potion, two upgrades, a relic) or humiliation. */
    public boolean finishTraining(ServerLevel level) {
        Player player = trainee == null ? null : level.getPlayerByUUID(trainee);
        int s = trainee == null ? 0 : setting.getOrDefault(trainee, 0);
        boolean pass = player != null && dealt >= DUMMY_TARGET[s];
        trainee = null;
        if (player == null) return false;
        if (!pass) { say(player, "fail"); playSound(SoundEvents.VILLAGER_NO, 1.0F, 0.6F); return false; }
        switch (s) {
            case 0 -> give(player, PotionContents.createItemStack(Items.POTION, ModPotions.holder(List.of(ModPotions.STRENGTH, ModPotions.DEXTERITY, ModPotions.BLOCK, ModPotions.LIQUID_BRONZE, ModPotions.FLEX).get(getRandom().nextInt(5)))));
            case 1 -> upgrade(level, player.getMainHandItem(), 2);
            default -> give(player, new ItemStack(any(getRandom().nextBoolean() ? RelicEvents.COMMON : RelicEvents.UNCOMMON, getRandom())));
        }
        helped.add(player.getUUID());
        say(player, "pass");
        playSound(SoundEvents.PLAYER_LEVELUP, 1.0F, 1.0F);
        return true;
    }

    /** For the self-test: what the current training has counted. */
    public float dealt() {
        return dealt;
    }

    @Override
    protected void customServerAiStep(ServerLevel level) {
        super.customServerAiStep(level);
        if (trainee != null && level.getGameTime() >= trainingEnds) finishTraining(level);
    }

    // ---------------------------------------------------------------- the scribe's ink: retained items stay on death
    private static final java.util.Map<UUID, List<ItemStack>> KEPT = new java.util.HashMap<>();

    public static void registerRetain() {
        net.minecraftforge.event.entity.living.LivingDropsEvent.BUS.addListener(e -> {
            if (!(e.getEntity() instanceof net.minecraft.server.level.ServerPlayer player)) return;
            List<ItemStack> kept = new ArrayList<>();
            e.getDrops().removeIf(drop -> {
                if (!retained(drop.getItem())) return false;
                kept.add(drop.getItem().copy());
                return true;
            });
            if (!kept.isEmpty()) KEPT.computeIfAbsent(player.getUUID(), u -> new ArrayList<>()).addAll(kept);
        });
        net.minecraftforge.event.entity.player.PlayerEvent.Clone.BUS.addListener(e -> {
            if (!e.isWasDeath()) return;
            List<ItemStack> kept = KEPT.remove(e.getEntity().getUUID());
            if (kept != null) for (ItemStack s : kept) if (!e.getEntity().getInventory().add(s)) e.getEntity().drop(s, false);
        });
    }

    // ---------------------------------------------------------------- the goods
    private static MerchantOffer sell(int emeralds, ItemStack result, int uses) {
        return new MerchantOffer(new ItemCost(Items.EMERALD, emeralds), Optional.empty(), result, uses, 1, 0.05F);
    }

    private static MerchantOffer swap(Item cost, int emeralds, ItemStack result) {
        return new MerchantOffer(new ItemCost(cost, 1), emeralds > 0 ? Optional.of(new ItemCost(Items.EMERALD, emeralds)) : Optional.empty(), result, 1, 1, 0.05F);
    }

    private static Item any(List<RegistryObject<Item>> pool, RandomSource r) {
        return pool.get(r.nextInt(pool.size())).get();
    }

    private static ItemStack tea(RegistryObject<net.minecraft.world.item.alchemy.Potion> potion, String name) {
        ItemStack s = PotionContents.createItemStack(Items.POTION, ModPotions.holder(potion));
        s.set(net.minecraft.core.component.DataComponents.CUSTOM_NAME, Component.translatable("item.spirecraft.tea." + name));
        return s;
    }

    /** One stock of goods for a kind (static so the self-test can check it); level may be null (no maps then). */
    public static MerchantOffers goods(Kind kind, RandomSource r, ServerLevel level, BlockPos at) {
        MerchantOffers o = new MerchantOffers();
        var common = RelicEvents.COMMON;
        var better = new ArrayList<>(RelicEvents.UNCOMMON);
        switch (kind) {
            case TEA_MASTER -> {
                o.add(sell(4, tea(ModPotions.STRENGTH, "ember"), 3));
                o.add(sell(4, tea(ModPotions.DEXTERITY, "jasmine"), 3));
                o.add(sell(5, tea(ModPotions.BLOCK, "bone"), 3));
                o.add(sell(6, tea(ModPotions.LUCKY_TONIC, "golden"), 2));
            }
            case RANWID -> {
                o.add(new MerchantOffer(new ItemCost(Items.POTION, 1), Optional.empty(), new ItemStack(any(common, r)), 1, 1, 0.05F));
                o.add(sell(20, new ItemStack(any(better, r)), 1));
                o.add(swap(any(common, r), 6, new ItemStack(any(RelicEvents.RARE, r))));
            }
            case RELIC_TRADER -> {
                for (int i = 0; i < 3; i++) o.add(swap(any(common, r), 0, new ItemStack(any(i == 2 ? RelicEvents.RARE : better, r))));
            }
            case WONGO -> {
                o.add(sell(9, new ItemStack(any(common, r)), 1));
                o.add(sell(9, new ItemStack(any(common, r)), 1));
                o.add(sell(34, new ItemStack(any(RelicEvents.RARE, r)), 1));
                o.add(sell(1, new ItemStack(Items.COOKIE, 3), 8));
            }
            case SCRIBE -> {
                o.add(sell(1, new ItemStack(Items.PAPER, 6), 8));
                o.add(sell(2, new ItemStack(Items.INK_SAC, 3), 6));
                o.add(sell(4, new ItemStack(Items.WRITABLE_BOOK), 3));
                o.add(sell(6, new ItemStack(Items.BOOKSHELF), 2));
            }
            case FORTUNE_TELLER -> {
                if (level != null) {
                    ItemStack map = ancientMap(level, at);
                    if (!map.isEmpty()) o.add(sell(8, map, 1));
                }
                o.add(sell(3, new ItemStack(Items.AMETHYST_SHARD, 4), 4));
                o.add(sell(5, new ItemStack(Items.SPYGLASS), 1));
                o.add(sell(10, new ItemStack(Items.ENDER_EYE), 2));
            }
            case CHEF -> {
                o.add(sell(1, new ItemStack(Items.COOKED_BEEF, 2), 64));
                o.add(sell(1, new ItemStack(Items.BAKED_POTATO, 4), 64));
                o.add(sell(2, new ItemStack(Items.RABBIT_STEW), 64));
                o.add(sell(2, new ItemStack(Items.PUMPKIN_PIE, 2), 64));
                o.add(sell(3, new ItemStack(ModItems.MEAT_ON_THE_BONE.get()), 64));
                o.add(sell(6, new ItemStack(Items.CAKE), 16));
            }
            case TINKER -> {
                if (level != null) for (int i = 0; i < 3; i++) {
                    ItemStack book = tinkered(level, r);
                    if (!book.isEmpty()) o.add(new MerchantOffer(new ItemCost(Items.EMERALD, 14 + r.nextInt(9)), Optional.of(new ItemCost(Items.BOOK, 1)), book, 1, 1, 0.05F));
                }
                o.add(sell(3, new ItemStack(Items.REDSTONE, 8), 4));
                o.add(sell(4, new ItemStack(Items.COPPER_INGOT, 6), 4));
            }
            default -> { }
        }
        return o;
    }

    /** Tinker Time: a book with two random tradable enchantments (a card built of two parts). */
    private static ItemStack tinkered(ServerLevel level, RandomSource r) {
        var tradeable = level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).get(EnchantmentTags.TRADEABLE);
        if (tradeable.isEmpty()) return ItemStack.EMPTY;
        List<net.minecraft.core.Holder<net.minecraft.world.item.enchantment.Enchantment>> all = new ArrayList<>(tradeable.get().stream().toList());
        if (all.size() < 2) return ItemStack.EMPTY;
        ItemEnchantments.Mutable m = new ItemEnchantments.Mutable(ItemEnchantments.EMPTY);
        var a = all.remove(r.nextInt(all.size()));
        m.set(a, 1 + r.nextInt(a.value().getMaxLevel()));
        for (int tries = 0; tries < 8 && !all.isEmpty(); tries++) {
            var b = all.remove(r.nextInt(all.size()));
            if (!net.minecraft.world.item.enchantment.Enchantment.areCompatible(a, b)) continue;
            m.set(b, 1 + r.nextInt(b.value().getMaxLevel()));
            break;
        }
        ItemStack book = new ItemStack(Items.ENCHANTED_BOOK);
        book.set(net.minecraft.core.component.DataComponents.STORED_ENCHANTMENTS, m.toImmutable());
        return book;
    }

    /** The Crystal Sphere: an explorer map to the nearest Ancient's home. */
    private static ItemStack ancientMap(ServerLevel level, BlockPos at) {
        BlockPos found = level.findNearestMapStructure(ANCIENT_HOMES, at, 100, true);
        if (found == null) return ItemStack.EMPTY;
        ItemStack map = net.minecraft.world.item.MapItem.create(level, found.getX(), found.getZ(), (byte) 2, true, true);
        net.minecraft.world.item.MapItem.renderBiomePreviewMap(level, map);
        net.minecraft.world.level.saveddata.maps.MapItemSavedData.addTargetDecoration(map, found, "+", net.minecraft.world.level.saveddata.maps.MapDecorationTypes.RED_X);
        map.set(net.minecraft.core.component.DataComponents.ITEM_NAME, Component.translatable("item.spirecraft.ancient_map"));
        return map;
    }

    @Override
    protected void updateTrades() {
        getOffers().addAll(goods(kind, getRandom(), level() instanceof ServerLevel s ? s : null, blockPosition()));
    }

    @Override
    protected void addAdditionalSaveData(net.minecraft.world.level.storage.ValueOutput out) {
        super.addAdditionalSaveData(out);
        out.store("Helped", Codec.STRING.listOf(), helped.stream().map(UUID::toString).toList());
        out.putInt("Case", trialCase);
    }

    @Override
    protected void readAdditionalSaveData(net.minecraft.world.level.storage.ValueInput in) {
        super.readAdditionalSaveData(in);
        helped.clear();
        for (String s : in.read("Helped", Codec.STRING.listOf()).orElse(List.of())) try { helped.add(UUID.fromString(s)); } catch (IllegalArgumentException ignored) {}
        trialCase = in.getIntOr("Case", -1);
    }
}
