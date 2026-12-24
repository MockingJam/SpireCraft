package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.registry.ModEntities;
import com.mockingjam.spirecraft.relic.RelicEvents;
import com.mojang.serialization.Codec;
import com.mojang.serialization.codecs.RecordCodecBuilder;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.Mth;
import net.minecraft.util.RandomSource;
import net.minecraft.util.datafix.DataFixTypes;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.npc.WanderingTrader;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.trading.ItemCost;
import net.minecraft.world.item.trading.MerchantOffer;
import net.minecraft.world.item.trading.MerchantOffers;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.saveddata.SavedData;
import net.minecraft.world.level.saveddata.SavedDataType;
import net.minecraftforge.event.TickEvent;

/**
 * Darv the Hoarder (docs/design/ancients.md): an Ancient who travels on his big lizard with his whole collection
 * piled on its back. He turns up like the Merchant - in the overworld, the Nether and the End, each counted apart -
 * and stays two days. The first right-click is his gift (one of three of his relics); after that he trades pieces of
 * his collection for emeralds.
 */
public class Darv extends SpireMerchant {
    private final AncientGifts.Ledger ledger = new AncientGifts.Ledger();

    public Darv(EntityType<? extends WanderingTrader> type, Level level) {
        super(type, level);
    }

    @Override
    public InteractionResult mobInteract(Player player, InteractionHand hand) {
        if (hand == InteractionHand.MAIN_HAND && isAlive() && !isTrading() && !ledger.gifted.contains(player.getUUID())) {
            if (!level().isClientSide()) AncientGifts.interact(this, AncientKind.DARV, ledger, player);
            return InteractionResult.SUCCESS;
        }
        return super.mobInteract(player, hand);
    }

    @Override
    public boolean hurtServer(ServerLevel level, net.minecraft.world.damagesource.DamageSource source, float amount) {
        if (source.is(net.minecraft.tags.DamageTypeTags.BYPASSES_INVULNERABILITY)) return super.hurtServer(level, source, amount);
        if (source.getEntity() instanceof Player p && tickCount % 20 == 0) AncientGifts.say(p, getDisplayName(), AncientKind.DARV.key("hit"));
        return false;
    }

    private static MerchantOffer sell(int emeralds, ItemStack result, int uses) {
        return new MerchantOffer(new ItemCost(Items.EMERALD, emeralds), Optional.empty(), result, uses, 1, 0.05F);
    }

    /** His collection: one visit's pick of oddities, and one relic. */
    public static MerchantOffers collection(RandomSource r) {
        List<MerchantOffer> all = new ArrayList<>(List.of(
                sell(8, new ItemStack(Items.NAME_TAG), 2), sell(10, new ItemStack(Items.SADDLE), 1), sell(6, new ItemStack(Items.NAUTILUS_SHELL, 2), 2),
                sell(24, new ItemStack(Items.HEART_OF_THE_SEA), 1), sell(12, new ItemStack(Items.MUSIC_DISC_PIGSTEP), 1), sell(9, new ItemStack(Items.MUSIC_DISC_OTHERSIDE), 1),
                sell(30, new ItemStack(Items.TOTEM_OF_UNDYING), 1), sell(5, new ItemStack(Items.GOAT_HORN), 1), sell(7, new ItemStack(Items.ECHO_SHARD, 2), 2),
                sell(14, new ItemStack(Items.TRIDENT), 1), sell(4, new ItemStack(Items.SPYGLASS), 1), sell(6, new ItemStack(Items.ARMADILLO_SCUTE, 3), 2),
                sell(16, new ItemStack(Items.SNIFFER_EGG), 1), sell(20, new ItemStack(Items.ENCHANTED_GOLDEN_APPLE), 1), sell(5, new ItemStack(Items.SHULKER_SHELL), 2),
                sell(8, new ItemStack(Items.WITHER_SKELETON_SKULL), 1), sell(3, new ItemStack(Items.BUNDLE), 2)));
        MerchantOffers offers = new MerchantOffers();
        for (int i = 0; i < 6 && !all.isEmpty(); i++) offers.add(all.remove(r.nextInt(all.size())));
        var relics = new ArrayList<>(RelicEvents.UNCOMMON);
        relics.addAll(RelicEvents.RARE);
        offers.add(sell(26 + r.nextInt(10), new ItemStack(relics.get(r.nextInt(relics.size())).get()), 1));
        return offers;
    }

    @Override
    protected void updateTrades() {
        getOffers().addAll(collection(getRandom()));
    }

    @Override
    protected void addAdditionalSaveData(net.minecraft.world.level.storage.ValueOutput out) {
        super.addAdditionalSaveData(out);
        out.store("Gifted", Codec.STRING.listOf(), ledger.save());
    }

    @Override
    protected void readAdditionalSaveData(net.minecraft.world.level.storage.ValueInput in) {
        super.readAdditionalSaveData(in);
        ledger.load(in.read("Gifted", Codec.STRING.listOf()).orElse(List.of()));
    }

    // ---------------------------------------------------------------- his visits (like the Merchant, in every dimension)
    static final class Data extends SavedData {
        int spawnDelay = 24000, spawnChance = 25;

        static final Codec<Data> CODEC = RecordCodecBuilder.create(i -> i.group(
                Codec.INT.fieldOf("spawn_delay").forGetter(d -> d.spawnDelay),
                Codec.INT.fieldOf("spawn_chance").forGetter(d -> d.spawnChance)).apply(i, (a, b) -> { Data d = new Data(); d.spawnDelay = a; d.spawnChance = b; return d; }));
        static final SavedDataType<Data> TYPE = new SavedDataType<>("spirecraft_darv", Data::new, CODEC, DataFixTypes.SAVED_DATA_COMMAND_STORAGE);
    }

    public static void registerSpawner() {
        TickEvent.LevelTickEvent.Post.BUS.addListener(e -> {
            if (e.level() instanceof ServerLevel level && level.getGameTime() % 1200 == 0) tick(level);
        });
    }

    private static void tick(ServerLevel level) {
        if (!level.getGameRules().getBoolean(net.minecraft.world.level.GameRules.RULE_DO_TRADER_SPAWNING) || level.players().isEmpty()) return;
        Data d = level.getDataStorage().computeIfAbsent(Data.TYPE);   // per dimension: each level has its own storage
        d.spawnDelay -= 1200;
        d.setDirty();
        if (d.spawnDelay > 0) return;
        d.spawnDelay = 24000;
        int chance = d.spawnChance;
        d.spawnChance = Mth.clamp(d.spawnChance + 25, 25, 75);
        if (level.random.nextInt(100) <= chance && level.random.nextInt(10) == 0 && spawn(level) != null) d.spawnChance = 25;
    }

    /** Darv near a random player, standing on solid ground with room for his lizard; null if there was none. */
    public static Darv spawn(ServerLevel level) {
        Player player = level.getRandomPlayer();
        if (player == null) return null;
        for (int tries = 0; tries < 16; tries++) {
            int x = player.getBlockX() + level.random.nextInt(65) - 32, z = player.getBlockZ() + level.random.nextInt(65) - 32;
            for (int y = player.getBlockY() + 8; y > player.getBlockY() - 12; y--) {
                BlockPos p = new BlockPos(x, y, z);
                if (!level.getBlockState(p.below()).isSolid() || !level.isEmptyBlock(p) || !level.isEmptyBlock(p.above()) || !level.isEmptyBlock(p.above(2))) continue;
                if (!level.getFluidState(p).isEmpty()) continue;
                Darv darv = ModEntities.DARV.get().spawn(level, p, EntitySpawnReason.EVENT);
                if (darv == null) break;
                darv.setDespawnDelay(48000);
                return darv;
            }
        }
        return null;
    }
}
