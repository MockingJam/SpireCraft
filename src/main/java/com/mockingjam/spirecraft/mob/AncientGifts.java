package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.item.RelicPouchItem;
import com.mockingjam.spirecraft.relic.AncientRelics;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.Container;
import net.minecraft.world.SimpleContainer;
import net.minecraft.world.SimpleMenuProvider;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.ChestMenu;
import net.minecraft.world.inventory.ClickType;
import net.minecraft.world.inventory.MenuType;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;

/**
 * An Ancient's gift (docs/design/ancients.md §1): one row of nine slots, three relics in the middle; taking one ends
 * the gift and the other two are gone. Each Ancient (entity) gives each player once. Shared by {@link Ancient} and
 * {@link Darv}, which keep their own {@link Ledger}.
 */
public final class AncientGifts {
    private AncientGifts() {}

    public static final int[] SLOTS = { 2, 4, 6 };

    /** Who has had their gift, and the three on offer to whoever opened the screen and closed it again. */
    public static final class Ledger {
        public final Set<UUID> gifted = new HashSet<>();
        final Map<UUID, List<Item>> offered = new HashMap<>();

        public List<String> save() {
            return gifted.stream().map(UUID::toString).toList();
        }

        public void load(List<String> ids) {
            gifted.clear();
            for (String s : ids) try { gifted.add(UUID.fromString(s)); } catch (IllegalArgumentException ignored) {}
        }
    }

    /** Whether the player already has this relic (loose in the inventory or in a relic pouch). */
    public static boolean owns(Player player, Item relic) {
        var inv = player.getInventory();
        for (int i = 0; i < inv.getContainerSize(); i++) {
            ItemStack s = inv.getItem(i);
            if (s.is(relic)) return true;
            if (s.getItem() instanceof RelicPouchItem) for (ItemStack in : RelicPouchItem.load(s)) if (in.is(relic)) return true;
        }
        return false;
    }

    /** Up to three relics of the Ancient's pool that the player does not own yet (random order). */
    public static List<Item> draw(Player player, AncientKind kind, net.minecraft.util.RandomSource random) {
        List<Item> left = new ArrayList<>();
        for (var r : kind.pool) if (!owns(player, r.get())) left.add(r.get());
        List<Item> out = new ArrayList<>();
        while (out.size() < 3 && !left.isEmpty()) out.add(left.remove(random.nextInt(left.size())));
        return out;
    }

    /** Right-click on an Ancient: greet, then open the gift (or say there is nothing more). Server side. */
    public static void interact(Entity ancient, AncientKind kind, Ledger ledger, Player player) {
        if (!(player.level() instanceof ServerLevel)) return;
        Component name = ancient.getDisplayName();
        if (ledger.gifted.contains(player.getUUID())) {
            say(player, name, kind.key("after"));
            return;
        }
        List<Item> offer = ledger.offered.computeIfAbsent(player.getUUID(), u -> draw(player, kind, ancient.getRandom()));
        offer.removeIf(i -> owns(player, i));
        if (offer.isEmpty()) {
            ledger.offered.remove(player.getUUID());
            say(player, name, kind.key("nothing"));
            return;
        }
        say(player, name, kind.key("greet"));
        SimpleContainer box = new SimpleContainer(9);
        for (int i = 0; i < offer.size(); i++) box.setItem(SLOTS[i], new ItemStack(offer.get(i)));
        player.openMenu(new SimpleMenuProvider((id, inv, p) -> new Menu(id, inv, box, ancient, ledger), Component.translatable(kind.key("title"))));
    }

    public static void say(Player player, Component name, String key) {
        player.displayClientMessage(Component.translatable("spirecraft.ancient.says", name, Component.translatable(key)), false);
    }

    /** The gift screen: a 9x1 chest that only lets you take one of its items, and nothing in. */
    public static final class Menu extends ChestMenu {
        private final Entity ancient;
        private final Ledger ledger;
        private boolean taken;

        Menu(int id, Inventory inv, Container box, Entity ancient, Ledger ledger) {
            super(MenuType.GENERIC_9x1, id, inv, box, 1);
            this.ancient = ancient;
            this.ledger = ledger;
        }

        @Override
        public void clicked(int slotId, int button, ClickType type, Player player) {
            if (slotId >= 0 && slotId < 9) {
                if (!taken && !player.level().isClientSide() && !getContainer().getItem(slotId).isEmpty()) take(player, getContainer().getItem(slotId).copy());
                return;
            }
            if (type == ClickType.QUICK_MOVE) return;   // nothing goes in
            super.clicked(slotId, button, type, player);
        }

        @Override
        public ItemStack quickMoveStack(Player player, int index) {
            return ItemStack.EMPTY;
        }

        @Override
        public boolean canDragTo(Slot slot) {
            return slot.container != getContainer();
        }

        @Override
        public boolean stillValid(Player player) {
            return ancient.isAlive() && player.distanceToSqr(ancient) < 100;
        }

        private void take(Player player, ItemStack relic) {
            taken = true;
            getContainer().clearContent();
            ledger.gifted.add(player.getUUID());
            ledger.offered.remove(player.getUUID());
            if (!player.getInventory().add(relic.copy())) player.drop(relic.copy(), false);
            AncientRelics.onPickup(player, relic.getItem());
            player.level().playSound(null, ancient.blockPosition(), SoundEvents.AMETHYST_BLOCK_RESONATE, SoundSource.NEUTRAL, 1.0F, 0.8F);
            if (player.level() instanceof ServerLevel level)
                level.sendParticles(net.minecraft.core.particles.ParticleTypes.END_ROD, player.getX(), player.getY() + 1, player.getZ(), 20, 0.4, 0.6, 0.4, 0.05);
            player.closeContainer();
        }
    }
}
