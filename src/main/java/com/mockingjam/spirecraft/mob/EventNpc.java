package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.alchemy.ModPotions;
import com.mockingjam.spirecraft.registry.ModItems;
import com.mojang.serialization.Codec;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Holder;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.NbtOps;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.tags.EnchantmentTags;
import net.minecraft.tags.TagKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.npc.WanderingTrader;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.item.enchantment.Enchantment;
import net.minecraft.world.item.enchantment.EnchantmentHelper;
import net.minecraft.world.item.enchantment.ItemEnchantments;
import net.minecraft.world.item.trading.ItemCost;
import net.minecraft.world.item.trading.MerchantOffer;
import net.minecraft.world.item.trading.MerchantOffers;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.levelgen.structure.Structure;
import net.minecraft.world.phys.Vec3;

/**
 * The figures of the STS2 events (docs/design/ancients.md §4): each stands in its own site (tools/structures/event_npcs.js,
 * event_npcs2.js), turns its head and never leaves, moves or dies. A right-click opens its event ({@link EventPages}, shown
 * by {@link EventDialog}); some also keep a shop, on the vanilla trading screen. This class holds the body: what it has
 * already done for whom, its goods, the scribe's mark on items, and the dummy's training.
 */
public class EventNpc extends WanderingTrader {
    public enum Kind {
        TEA_MASTER(true), RANWID(false), RELIC_TRADER(false), WONGO(false), SCRIBE(true), FORTUNE_TELLER(true), CHEF(true, 0.7F, 2.2F, 0),
        DOORMAN(false), REPY(false), TINKER(true),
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

        /** Whether it also keeps a shop on the trading screen. */
        public boolean trades() {
            return trades;
        }

        /** What it sounds like when idle and when spoken to; null: nothing. */
        SoundEvent voice() {
            return switch (this) {
                case DUMMY -> null;
                case RELIC_TRADER, CURATOR -> SoundEvents.WITCH_AMBIENT;   // "Hehehe... heh..."
                case SPIRIT_GRAFTER -> SoundEvents.BLAZE_AMBIENT;
                case WARLORD, FORGOTTEN -> SoundEvents.SOUL_ESCAPE.value();
                case WISP -> SoundEvents.BLAZE_BURN;
                case WUPPY -> SoundEvents.ALLAY_AMBIENT_WITHOUT_ITEM;
                case BRAIN_LEECH -> SoundEvents.SLIME_SQUISH_SMALL;
                default -> SoundEvents.WANDERING_TRADER_AMBIENT;
            };
        }
    }

    private static final int GLOW = 1, GHOST = 2, FLOATS = 4;

    public static final int RETAIN_PRICE = 8, MEND_PRICE = 6, UNCURSE_PRICE = 8;
    public static final String RETAIN_TAG = "spirecraft_retained";
    public static final TagKey<Structure> ANCIENT_HOMES = TagKey.create(Registries.STRUCTURE, com.mockingjam.spirecraft.SpireCraft.id("ancient_homes"));

    public final Kind kind;
    /** What each player has had here: a word for the thing ("done": the whole event) and who. */
    private final Map<String, Set<UUID>> used = new HashMap<>();
    /** The Endless Conveyor: how many plates each player has had, and the last one (not saved: a new visit, a new belt). */
    final Map<UUID, int[]> belt = new HashMap<>();
    private boolean mapped;

    public EventNpc(EntityType<? extends WanderingTrader> type, Level level, Kind kind) {
        super(type, level);
        this.kind = kind;
        setPersistenceRequired();
        if (kind.floats()) setNoGravity(true);
    }

    // ---------------------------------------------------------------- a figure that stays where it was put
    @Override
    protected void registerGoals() {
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

    /** Nothing moves it: not a blast, a fishing rod, a piston, a boat or a current. It only settles if its floor is taken away. */
    @Override
    public void setDeltaMovement(Vec3 motion) {
        super.setDeltaMovement(new Vec3(0, kind == null || kind.floats() ? 0 : Math.min(0, motion.y), 0));
    }

    @Override
    public boolean isPushable() {
        return false;
    }

    @Override
    public net.minecraft.world.level.material.PushReaction getPistonPushReaction() {
        return net.minecraft.world.level.material.PushReaction.IGNORE;
    }

    @Override
    protected boolean canRide(net.minecraft.world.entity.Entity vehicle) {
        return false;
    }

    @Override
    public boolean isPushedByFluid() {
        return false;
    }

    @Override
    public boolean removeWhenFarAway(double distance) {
        return false;
    }

    @Override
    protected SoundEvent getAmbientSound() {
        return kind.voice();
    }

    @Override
    public int getAmbientSoundInterval() {
        return 400;
    }

    /** Hurt by players they only complain (like the Ancients); the world can't hurt them. */
    @Override
    public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
        if (source.is(net.minecraft.tags.DamageTypeTags.BYPASSES_INVULNERABILITY)) return super.hurtServer(level, source, amount);
        if (kind == Kind.DUMMY && source.getEntity() instanceof Player p && p.getUUID().equals(trainee)) {   // the training counts, Strength and all
            float real = net.minecraftforge.common.ForgeHooks.onLivingHurt(this, source, amount);
            dealt += real;
            playSound(SoundEvents.ARMOR_STAND_HIT, 1.0F, 1.0F);
            level.sendParticles(ParticleTypes.DAMAGE_INDICATOR, getX(), getY(0.6), getZ(), (int) Math.min(8, real / 2 + 1), 0.3, 0.3, 0.3, 0.1);
            return false;
        }
        if (source.getEntity() instanceof Player p && tickCount % 20 < 10) say(p, "hit");
        return false;
    }

    private void say(Player player, String what, Object... args) {
        player.displayClientMessage(Component.translatable("spirecraft.ancient.says", getDisplayName(), Component.translatable("spirecraft.event." + kind.id() + "." + what, args)), false);
    }

    // ---------------------------------------------------------------- the event
    @Override
    public InteractionResult mobInteract(Player player, InteractionHand hand) {
        if (hand != InteractionHand.MAIN_HAND || !isAlive()) return InteractionResult.PASS;
        if (player instanceof ServerPlayer p) {
            open(p);
            SoundEvent voice = kind.voice();
            if (voice != null) playSound(voice, 0.8F, 1.0F);
        }
        return InteractionResult.SUCCESS;
    }

    private void open(ServerPlayer player) {
        EventDialog.show(player, this, EventPages.of(this, player));
    }

    /**
     * Goes through the event without its screen (dev/SelfTest): the first call opens it, the next takes the first or the
     * second option. Returns whether an option was carried out.
     */
    public boolean choose(Player player, boolean second) {
        if (!(player instanceof ServerPlayer p)) return false;
        if (EventDialog.isOpen(p, this)) return EventDialog.pick(p, second ? 1 : 0);
        open(p);
        return false;
    }

    boolean used(Player player, String what) {
        return used.getOrDefault(what, Set.of()).contains(player.getUUID());
    }

    void use(Player player, String what) {
        used.computeIfAbsent(what, w -> new HashSet<>()).add(player.getUUID());
    }

    /** Luck that stays the same for one player at this one NPC, however often they ask. */
    RandomSource seeded(Player player, int salt) {
        return RandomSource.create(getUUID().getMostSignificantBits() ^ Long.rotateLeft(player.getUUID().getLeastSignificantBits(), 17) ^ salt * 0x9E3779B97F4A7C15L);
    }

    void celebrate() {
        if (!(level() instanceof ServerLevel level)) return;
        playSound(kind.ghost() ? SoundEvents.SOUL_ESCAPE.value() : SoundEvents.PLAYER_LEVELUP, 0.8F, 1.2F);
        level.sendParticles(kind.ghost() ? ParticleTypes.SOUL : ParticleTypes.HAPPY_VILLAGER, getX(), getY(0.7), getZ(), 12, 0.4, 0.4, 0.4, 0.02);
    }

    // ---------------------------------------------------------------- services
    /** The Light Door: the item as good as new. */
    boolean mend(Player player, ItemStack held, int price) {
        if (!held.isDamaged() || !EventRewards.pay(player, price)) return false;
        held.setDamageValue(0);
        playSound(SoundEvents.BEACON_POWER_SELECT, 0.6F, 1.4F);
        return true;
    }

    static Holder<Enchantment> curseOf(ItemStack stack) {
        return EnchantmentHelper.getEnchantmentsForCrafting(stack).keySet().stream().filter(h -> h.is(EnchantmentTags.CURSE)).findFirst().orElse(null);
    }

    /** The Dark Door: one curse off the item. */
    boolean uncurse(Player player, ItemStack held, int price) {
        Holder<Enchantment> curse = curseOf(held);
        if (curse == null || !EventRewards.pay(player, price)) return false;
        EnchantmentHelper.updateEnchantments(held, m -> m.removeIf(h -> h.equals(curse)));
        playSound(SoundEvents.WITHER_AMBIENT, 0.4F, 1.6F);
        return true;
    }

    /** Both doors at their price: the light one, or the dark one while sneaking. */
    public boolean doors(Player player, ItemStack held) {
        return player.isSecondaryUseActive() ? uncurse(player, held, UNCURSE_PRICE) : mend(player, held, MEND_PRICE);
    }

    /** Repy let out of his cage: a relic and his notes, once per player. */
    public boolean free(Player player) {
        if (used(player, "cage") || used(player, "chest")) return false;
        use(player, "cage");
        EventRewards.give(player, EventRewards.relic(player, getRandom(), com.mockingjam.spirecraft.relic.RelicEvents.UNCOMMON));
        EventRewards.give(player, EventPages.warNotes());
        playSound(SoundEvents.IRON_DOOR_OPEN, 1.0F, 1.0F);
        celebrate();
        return true;
    }

    /** STS2's card upgrade (see {@link EventRewards#upgrade}). */
    public static boolean upgrade(ServerLevel level, ItemStack stack, int n) {
        return EventRewards.upgrade(level, stack, n);
    }

    // ---------------------------------------------------------------- the scribe's mark: the item stays with you when you die
    public static boolean retained(ItemStack stack) {
        CustomData data = stack.get(DataComponents.CUSTOM_DATA);
        return data != null && data.copyTag().getBooleanOr(RETAIN_TAG, false);
    }

    static void mark(ItemStack stack) {
        CustomData.update(DataComponents.CUSTOM_DATA, stack, tag -> tag.putBoolean(RETAIN_TAG, true));
    }

    public boolean retain(Player player, ItemStack held) {
        if (held.isEmpty() || retained(held) || !EventRewards.pay(player, RETAIN_PRICE)) return false;
        mark(held);
        return true;
    }

    private static final String KEPT = "spirecraft.kept_items";

    /** Marked items leave the drops and wait in the dead player's own data - saved with it, so a restart before the respawn loses nothing. */
    public static void registerRetain() {
        net.minecraftforge.event.entity.living.LivingDropsEvent.BUS.addListener(e -> {
            if (!(e.getEntity() instanceof ServerPlayer player)) return;
            var ops = player.registryAccess().createSerializationContext(NbtOps.INSTANCE);
            List<ItemStack> kept = new ArrayList<>(player.getPersistentData().read(KEPT, ItemStack.CODEC.listOf(), ops).orElse(List.of()));
            int before = kept.size();
            e.getDrops().removeIf(drop -> retained(drop.getItem()) && kept.add(drop.getItem().copy()));
            if (kept.size() > before) player.getPersistentData().store(KEPT, ItemStack.CODEC.listOf(), ops, kept);
        });
        net.minecraftforge.event.entity.player.PlayerEvent.Clone.BUS.addListener(e -> {
            if (!e.isWasDeath()) return;
            var ops = e.getEntity().registryAccess().createSerializationContext(NbtOps.INSTANCE);
            for (ItemStack s : e.getOriginal().getPersistentData().read(KEPT, ItemStack.CODEC.listOf(), ops).orElse(List.of())) EventRewards.give(e.getEntity(), s.copy());
        });
    }

    // ---------------------------------------------------------------- Battleworn Dummy: three turns to deal the damage
    public static final int[] DUMMY_TARGET = {20, 40, 70};
    public static final int DUMMY_TICKS = com.mockingjam.spirecraft.effect.Turns.ticks(3);

    private UUID trainee;
    private int setting;
    private float dealt;
    private long trainingEnds;

    boolean training() {
        return trainee != null;
    }

    void train(ServerPlayer player, int setting) {
        trainee = player.getUUID();
        this.setting = setting;
        dealt = 0;
        trainingEnds = level().getGameTime() + DUMMY_TICKS;
        say(player, "start");
        playSound(SoundEvents.BEACON_ACTIVATE, 1.0F, 1.5F);
    }

    /** The training ends: the reward of the setting (a potion, two upgrades, a relic) or humiliation; a failure can be tried again. */
    public boolean finishTraining(ServerLevel level) {
        Player player = trainee == null ? null : level.getPlayerByUUID(trainee);
        boolean pass = player != null && dealt >= DUMMY_TARGET[setting];
        trainee = null;
        if (player == null) return false;
        if (!pass) {
            say(player, "fail");
            playSound(SoundEvents.VILLAGER_NO, 1.0F, 0.6F);
            return false;
        }
        switch (setting) {
            case 0 -> EventRewards.give(player, EventRewards.potion(getRandom()));
            case 1 -> {
                // the weapon that did it; a book for bare hands and for what cannot get any better
                if (!EventRewards.upgrade(level, player.getMainHandItem(), 2)) EventRewards.give(player, EventRewards.book(level, getRandom(), 20));
            }
            default -> EventRewards.give(player, EventRewards.relic(player, getRandom()));
        }
        use(player, "done");
        say(player, "pass");
        celebrate();
        return true;
    }

    /** What the current training has counted. */
    public float dealt() {
        return dealt;
    }

    @Override
    protected void customServerAiStep(ServerLevel level) {
        super.customServerAiStep(level);
        if (trainee == null) return;
        long rest = trainingEnds - level.getGameTime();
        if (rest <= 0) { finishTraining(level); return; }
        if (rest % 2 == 0 && level.getPlayerByUUID(trainee) instanceof ServerPlayer p)
            p.displayClientMessage(Component.translatable("spirecraft.event.dummy.progress", String.format(java.util.Locale.ROOT, "%.0f", Math.floor(dealt)), DUMMY_TARGET[setting],
                    String.format(java.util.Locale.ROOT, "%.1f", rest / 20.0)), true);
    }

    // ---------------------------------------------------------------- the shops
    void trade(ServerPlayer player) {
        if (isTrading() || !(level() instanceof ServerLevel level)) return;
        if (kind == Kind.FORTUNE_TELLER && !mapped) {   // looked up when somebody asks, not whenever her chunk is saved
            mapped = true;
            boolean has = getOffers().stream().anyMatch(o -> o.getResult().is(Items.FILLED_MAP));   // worlds from before 2026-12-28
            ItemStack map = has ? ItemStack.EMPTY : ancientMap(level, blockPosition());
            if (!map.isEmpty()) getOffers().addFirst(sell(8, map, 1));
        }
        if (getOffers().isEmpty()) return;
        setTradingPlayer(player);
        openTradingScreen(player, getDisplayName(), 1);
    }

    private static MerchantOffer sell(int emeralds, ItemStack result, int uses) {
        return new MerchantOffer(new ItemCost(Items.EMERALD, emeralds), Optional.empty(), result, uses, 1, 0.05F);
    }

    /** One stock of goods for a kind (static so it can be looked at without an NPC); level may be null (no enchanted books then). */
    public static MerchantOffers goods(Kind kind, RandomSource r, ServerLevel level, BlockPos at) {
        MerchantOffers o = new MerchantOffers();
        switch (kind) {
            case TEA_MASTER -> {
                o.add(sell(4, EventRewards.potion(ModPotions.STRENGTH, "item.spirecraft.tea.ember"), 3));
                o.add(sell(5, EventRewards.potion(ModPotions.BLOCK, "item.spirecraft.tea.bone"), 3));
                o.add(sell(4, EventRewards.potion(ModPotions.DEXTERITY, "item.spirecraft.tea.jasmine"), 3));
                o.add(sell(6, EventRewards.potion(ModPotions.LUCKY_TONIC, "item.spirecraft.tea.golden"), 2));
            }
            case SCRIBE -> {
                o.add(sell(1, new ItemStack(Items.PAPER, 6), 8));
                o.add(sell(2, new ItemStack(Items.INK_SAC, 3), 6));
                o.add(sell(4, new ItemStack(Items.WRITABLE_BOOK), 3));
                o.add(sell(6, new ItemStack(Items.BOOKSHELF), 2));
            }
            case FORTUNE_TELLER -> {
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

    /** One of the scientist's finished pieces: a book with two random tradable enchantments that go together. */
    private static ItemStack tinkered(ServerLevel level, RandomSource r) {
        var tradeable = level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).get(EnchantmentTags.TRADEABLE);
        if (tradeable.isEmpty()) return ItemStack.EMPTY;
        List<Holder<Enchantment>> all = new ArrayList<>(tradeable.get().stream().filter(h -> !h.is(EnchantmentTags.CURSE)).toList());
        if (all.size() < 2) return ItemStack.EMPTY;
        ItemEnchantments.Mutable m = new ItemEnchantments.Mutable(ItemEnchantments.EMPTY);
        var a = all.remove(r.nextInt(all.size()));
        m.set(a, 1 + r.nextInt(a.value().getMaxLevel()));
        for (int tries = 0; tries < 8 && !all.isEmpty(); tries++) {
            var b = all.remove(r.nextInt(all.size()));
            if (!Enchantment.areCompatible(a, b)) continue;
            m.set(b, 1 + r.nextInt(b.value().getMaxLevel()));
            break;
        }
        ItemStack book = new ItemStack(Items.ENCHANTED_BOOK);
        book.set(DataComponents.STORED_ENCHANTMENTS, m.toImmutable());
        return book;
    }

    /** An explorer map to the nearest Ancient's home. */
    private static ItemStack ancientMap(ServerLevel level, BlockPos at) {
        BlockPos found = level.findNearestMapStructure(ANCIENT_HOMES, at, 100, true);
        if (found == null) return ItemStack.EMPTY;
        ItemStack map = net.minecraft.world.item.MapItem.create(level, found.getX(), found.getZ(), (byte) 2, true, true);
        net.minecraft.world.item.MapItem.renderBiomePreviewMap(level, map);
        net.minecraft.world.level.saveddata.maps.MapItemSavedData.addTargetDecoration(map, found, "+", net.minecraft.world.level.saveddata.maps.MapDecorationTypes.RED_X);
        map.set(DataComponents.ITEM_NAME, Component.translatable("item.spirecraft.ancient_map"));
        return map;
    }

    @Override
    protected void updateTrades() {
        getOffers().addAll(goods(kind, getRandom(), level() instanceof ServerLevel s ? s : null, blockPosition()));
    }

    // ---------------------------------------------------------------- saving
    @Override
    protected void addAdditionalSaveData(net.minecraft.world.level.storage.ValueOutput out) {
        super.addAdditionalSaveData(out);
        List<String> marks = new ArrayList<>();
        used.forEach((what, who) -> who.forEach(u -> marks.add(what + " " + u)));
        out.store("Used", Codec.STRING.listOf(), marks);
        out.putBoolean("Mapped", mapped);
    }

    @Override
    protected void readAdditionalSaveData(net.minecraft.world.level.storage.ValueInput in) {
        super.readAdditionalSaveData(in);
        used.clear();
        for (String s : in.read("Used", Codec.STRING.listOf()).orElse(List.of())) mark(s.substring(0, Math.max(0, s.indexOf(' '))), s.substring(s.indexOf(' ') + 1));
        for (String s : in.read("Helped", Codec.STRING.listOf()).orElse(List.of())) mark("done", s);   // worlds from before 2026-12-28
        mapped = in.getBooleanOr("Mapped", false);
    }

    private void mark(String what, String who) {
        try {
            used.computeIfAbsent(what, w -> new HashSet<>()).add(UUID.fromString(who));
        } catch (IllegalArgumentException ignored) { }
    }
}
