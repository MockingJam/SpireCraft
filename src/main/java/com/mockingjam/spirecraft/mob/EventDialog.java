package com.mockingjam.spirecraft.mob;

import com.mojang.brigadier.arguments.IntegerArgumentType;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.WeakHashMap;
import java.util.function.Function;
import java.util.stream.Stream;
import net.minecraft.ChatFormatting;
import net.minecraft.commands.Commands;
import net.minecraft.core.Holder;
import net.minecraft.network.chat.ClickEvent;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.server.dialog.ActionButton;
import net.minecraft.server.dialog.CommonButtonData;
import net.minecraft.server.dialog.CommonDialogData;
import net.minecraft.server.dialog.Dialog;
import net.minecraft.server.dialog.DialogAction;
import net.minecraft.server.dialog.MultiActionDialog;
import net.minecraft.server.dialog.NoticeDialog;
import net.minecraft.server.dialog.action.StaticAction;
import net.minecraft.server.dialog.body.DialogBody;
import net.minecraft.server.dialog.body.PlainMessage;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.Entity;
import net.minecraftforge.event.RegisterCommandsEvent;

/**
 * An STS2 event on screen (docs/design/ancients.md §4.1): a title, the story, and a button per option that says what it
 * costs and gives. Uses the game's own dialog screen, sent by the server, so the client needs no code of ours. A button
 * runs {@code /spirecraft event <page> <option>}, open to every player but good only for the page that player was last
 * shown, once, and only while they still stand by whoever showed it.
 */
public final class EventDialog {
    private EventDialog() {}

    private static final int WIDTH = 320;
    private static final double REACH = 8;

    /**
     * One option. {@code check} gives the reason it cannot be taken (null: it can); it is asked when the page is drawn and
     * again when the button is pressed. {@code act} carries it out and gives the page to show next (null: close).
     */
    public record Option(Component label, Component effect, Function<ServerPlayer, Component> check, Function<ServerPlayer, Page> act) {}

    public record Page(Component title, List<Component> text, List<Option> options) {
        static Page of(Component title, List<Component> text, Option... options) {
            return new Page(title, text, Stream.of(options).filter(Objects::nonNull).toList());
        }

        /** The same page with a line on top. */
        Page with(Component notice) {
            List<Component> lines = new ArrayList<>(List.of(notice));
            lines.addAll(text);
            return new Page(title, lines, options);
        }
    }

    private record Open(Entity host, int serial, Page page, Page plain) {}

    private static final Map<ServerPlayer, Open> OPEN = new WeakHashMap<>();
    private static int serials;

    public static void show(ServerPlayer player, Entity host, Page page) {
        show(player, host, page, page);
    }

    /** {@code plain}: the page without a notice, so that notices do not pile up. */
    private static void show(ServerPlayer player, Entity host, Page page, Page plain) {
        int serial = ++serials;
        OPEN.put(player, new Open(host, serial, page, plain));
        player.openDialog(Holder.direct(dialog(player, page, serial)));
    }

    static boolean isOpen(ServerPlayer player, Entity host) {
        Open open = OPEN.get(player);
        return open != null && open.host == host;
    }

    private static Dialog dialog(ServerPlayer player, Page page, int serial) {
        List<DialogBody> body = new ArrayList<>();
        for (Component line : page.text) body.add(new PlainMessage(line, WIDTH));
        var data = new CommonDialogData(page.title, Optional.empty(), true, false, DialogAction.CLOSE, body, List.of());
        ActionButton leave = new ActionButton(new CommonButtonData(Component.translatable(page.options.isEmpty() ? "spirecraft.event.continue" : "spirecraft.event.leave"), 150), Optional.empty());
        if (page.options.isEmpty()) return new NoticeDialog(data, leave);
        List<ActionButton> buttons = new ArrayList<>();
        for (int i = 0; i < page.options.size(); i++) {
            Option o = page.options.get(i);
            Component blocked = o.check.apply(player);
            MutableComponent text = Component.empty().append(o.label.copy().withStyle(blocked == null ? ChatFormatting.GOLD : ChatFormatting.DARK_GRAY));
            if (o.effect != null) text.append(Component.literal("  ")).append(o.effect.copy().withStyle(blocked == null ? ChatFormatting.WHITE : ChatFormatting.DARK_GRAY));
            Optional<Component> why = blocked == null ? Optional.empty() : Optional.of(blocked.copy().withStyle(ChatFormatting.RED));
            buttons.add(new ActionButton(new CommonButtonData(text, why, WIDTH),
                    Optional.of(new StaticAction(new ClickEvent.RunCommand("/spirecraft event " + serial + " " + i)))));
        }
        return new MultiActionDialog(data, buttons, Optional.of(leave), 1);
    }

    /** Takes an option of the page the player has open. Returns whether it was carried out. */
    static boolean pick(ServerPlayer player, int index) {
        Open open = OPEN.get(player);
        if (open == null || index < 0 || index >= open.page.options.size()) return false;
        if (!open.host.isAlive() || player.isSpectator() || !player.isAlive() || open.host.level() != player.level() || player.distanceToSqr(open.host) > REACH * REACH) {
            OPEN.remove(player);
            return false;
        }
        Option option = open.page.options.get(index);
        Component blocked = option.check.apply(player);
        if (blocked != null) {   // nothing is used up: the page again, with the reason on top
            show(player, open.host, open.plain.with(blocked.copy().withStyle(ChatFormatting.RED)), open.plain);
            return false;
        }
        OPEN.remove(player);
        Page next = option.act.apply(player);
        if (next != null) show(player, open.host, next);
        return true;
    }

    public static void registerCommand() {
        RegisterCommandsEvent.BUS.addListener(e -> e.getDispatcher().register(Commands.literal("spirecraft").then(Commands.literal("event")
                .then(Commands.argument("page", IntegerArgumentType.integer(1)).then(Commands.argument("option", IntegerArgumentType.integer(0, 15)).executes(c -> {
                    ServerPlayer player = c.getSource().getPlayerOrException();
                    Open open = OPEN.get(player);
                    if (open == null || open.serial != IntegerArgumentType.getInteger(c, "page")) return 0;   // an old screen
                    return pick(player, IntegerArgumentType.getInteger(c, "option")) ? 1 : 0;
                }))))));
    }
}
