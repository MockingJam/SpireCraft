package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.alchemy.ModPotions;
import com.mockingjam.spirecraft.relic.AncientRelics;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import net.minecraft.ChatFormatting;
import net.minecraft.core.component.DataComponents;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.RandomSource;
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
import net.minecraft.world.item.Items;
import net.minecraft.world.item.alchemy.PotionContents;

/**
 * The fortune teller's Crystal Sphere (docs/design/ancients.md §4.3), on a six-row chest screen: 54 covered cells with
 * prizes of several cells each lying under them. A click uncovers a cross of five; a prize is won only when all of its
 * cells are uncovered, and so is the curse. It settles when the last divination is spent or the screen is closed.
 */
public final class CrystalSphere extends ChestMenu {
    private static final int W = 9, H = 6;

    /** One prize on the board: its size, what it looks like, and what winning it does. */
    private record Prize(int w, int h, ItemStack icon, boolean curse) {}

    private final Entity host;
    private final List<Prize> prizes = new ArrayList<>();
    private final int[] cell = new int[W * H];
    private final boolean[] open = new boolean[W * H];
    private int left;
    private boolean settled;

    private CrystalSphere(int id, Inventory inv, Container board, Entity host, ServerPlayer player, int divinations) {
        super(MenuType.GENERIC_9x6, id, inv, board, H);
        this.host = host;
        this.left = divinations;
        Arrays.fill(cell, -1);
        ServerLevel level = player.level();
        RandomSource r = level.getRandom();
        place(r, new Prize(3, 3, EventRewards.relic(player, r), false));
        place(r, new Prize(2, 2, named(Items.WITHER_ROSE, "spirecraft.event.sphere.doubt"), true));
        place(r, new Prize(2, 2, PotionContents.createItemStack(Items.POTION, ModPotions.holder(ModPotions.GHOST_IN_A_JAR)), false));
        for (int i = 0; i < 2; i++) place(r, new Prize(2, 2, EventRewards.book(level, r, 15), false));
        for (int i = 0; i < 2; i++) place(r, new Prize(1, 2, EventRewards.potion(r), false));
        for (int i = 0; i < 2; i++) place(r, new Prize(2, 1, new ItemStack(Items.EMERALD, 3), false));
        for (int i = 0; i < 5; i++) place(r, new Prize(1, 1, new ItemStack(Items.EMERALD), false));
        draw();
    }

    static void open(ServerPlayer player, Entity host, int divinations) {
        player.openMenu(new SimpleMenuProvider((id, inv, p) -> new CrystalSphere(id, inv, new SimpleContainer(W * H), host, player, divinations),
                Component.translatable("spirecraft.event.fortune_teller.title")));
        player.level().playSound(null, host.blockPosition(), SoundEvents.AMETHYST_BLOCK_RESONATE, SoundSource.NEUTRAL, 1.0F, 0.7F);
    }

    private static ItemStack named(Item item, String key) {
        ItemStack s = new ItemStack(item);
        s.set(DataComponents.CUSTOM_NAME, Component.translatable(key).withStyle(st -> st.withItalic(false).withColor(ChatFormatting.DARK_PURPLE)));
        return s;
    }

    /** Lays a prize on free cells; on a crowded board a small one may find no room and is left out. */
    private void place(RandomSource r, Prize p) {
        for (int tries = 0; tries < 200; tries++) {
            int x0 = r.nextInt(W - p.w + 1), y0 = r.nextInt(H - p.h + 1);
            boolean free = true;
            for (int x = x0; x < x0 + p.w && free; x++) for (int y = y0; y < y0 + p.h && free; y++) free = cell[y * W + x] < 0;
            if (!free) continue;
            for (int x = x0; x < x0 + p.w; x++) for (int y = y0; y < y0 + p.h; y++) cell[y * W + x] = prizes.size();
            prizes.add(p);
            return;
        }
    }

    private int uncovered(int prize) {
        int n = 0;
        for (int i = 0; i < cell.length; i++) if (cell[i] == prize && open[i]) n++;
        return n;
    }

    private boolean won(int prize) {
        return uncovered(prize) == prizes.get(prize).w * prizes.get(prize).h;
    }

    private void draw() {
        for (int i = 0; i < cell.length; i++) {
            ItemStack s = ItemStack.EMPTY;
            if (!open[i]) {
                s = new ItemStack(left > 0 ? Items.PURPLE_STAINED_GLASS_PANE : Items.GRAY_STAINED_GLASS_PANE);
                s.set(DataComponents.CUSTOM_NAME, Component.translatable("spirecraft.event.sphere.hidden", left).withStyle(st -> st.withItalic(false)));
            } else if (cell[i] >= 0) {
                Prize p = prizes.get(cell[i]);
                s = p.icon.copy();
                boolean won = won(cell[i]);
                MutableComponent name = Component.empty().append(s.getHoverName());
                if (!won) name.append(Component.literal("  " + uncovered(cell[i]) + "/" + p.w * p.h).withStyle(ChatFormatting.GRAY));
                s.set(DataComponents.CUSTOM_NAME, name.withStyle(st -> st.withItalic(false)));
                s.set(DataComponents.ENCHANTMENT_GLINT_OVERRIDE, won);
            }
            getContainer().setItem(i, s);
        }
    }

    @Override
    public void clicked(int slotId, int button, ClickType type, Player player) {
        if (slotId >= 0 && slotId < W * H) {
            if (left > 0 && (type == ClickType.PICKUP || type == ClickType.QUICK_MOVE) && player instanceof ServerPlayer sp) divine(sp, slotId % W, slotId / W);
            return;
        }
        if (type == ClickType.QUICK_MOVE) return;   // nothing goes in
        super.clicked(slotId, button, type, player);
    }

    private void divine(ServerPlayer player, int cx, int cy) {
        boolean anything = false;
        for (int x = Math.max(0, cx - 1); x <= Math.min(W - 1, cx + 1); x++) for (int y = Math.max(0, cy - 1); y <= Math.min(H - 1, cy + 1); y++) {
            if (x != cx && y != cy) continue;   // three by three would lay the whole board open in six goes
            anything |= !open[y * W + x];
            open[y * W + x] = true;
        }
        if (!anything) return;   // the second half of a double click costs nothing
        left--;
        draw();
        player.level().playSound(null, player.blockPosition(), SoundEvents.AMETHYST_BLOCK_CHIME, SoundSource.PLAYERS, 1.0F, 1.0F + 0.1F * left);
        if (left == 0) settle(player);
    }

    /** Hands over what was uncovered whole. */
    private void settle(ServerPlayer player) {
        if (settled) return;
        settled = true;
        left = 0;
        MutableComponent list = Component.empty();
        for (int i = 0; i < prizes.size(); i++) {
            if (!won(i)) continue;
            Prize p = prizes.get(i);
            if (!list.getSiblings().isEmpty()) list.append(Component.literal(", "));
            list.append(p.icon.getHoverName());
            if (p.icon.getCount() > 1) list.append(Component.literal(" x" + p.icon.getCount()));
            if (p.curse) AncientRelics.curse(player, player.level(), 1);
            else EventRewards.give(player, p.icon.copy());
        }
        player.displayClientMessage(list.getSiblings().isEmpty() ? Component.translatable("spirecraft.event.sphere.nothing") : Component.translatable("spirecraft.event.sphere.found", list), false);
        draw();
    }

    @Override
    public void removed(Player player) {
        super.removed(player);
        if (player instanceof ServerPlayer sp) settle(sp);
    }

    @Override
    public ItemStack quickMoveStack(Player player, int index) {
        return ItemStack.EMPTY;
    }

    @Override
    public boolean canDragTo(Slot slot) {
        return slot.container != getContainer();
    }

    /** A double click gathers nothing off the board. */
    @Override
    public boolean canTakeItemForPickAll(ItemStack stack, Slot slot) {
        return slot.container != getContainer();
    }

    @Override
    public boolean stillValid(Player player) {
        return host.isAlive() && player.distanceToSqr(host) < 100;
    }
}
