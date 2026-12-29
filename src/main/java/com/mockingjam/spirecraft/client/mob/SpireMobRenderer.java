package com.mockingjam.spirecraft.client.mob;

import com.mockingjam.spirecraft.SpireCraft;
import com.mockingjam.spirecraft.mob.Decimillipede;
import com.mockingjam.spirecraft.mob.Osty;
import com.mockingjam.spirecraft.mob.SpireMonster;
import com.mockingjam.spirecraft.mob.SpireSlime;
import com.mockingjam.spirecraft.registry.ModEntities;
import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.MobRenderer;
import net.minecraft.client.renderer.entity.layers.EyesLayer;
import net.minecraft.client.renderer.state.CameraRenderState;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.phys.AABB;
import net.minecraftforge.client.event.EntityRenderersEvent;

/** The one renderer for all phase 8 mobs: model kind, texture, scale and render type per mob. */
public class SpireMobRenderer<T extends Mob> extends MobRenderer<T, SpireMobRenderState, SpireMobModel> {
    private final ResourceLocation texture;
    private final float scale;
    /** How high a floating monster is drawn off the ground, in blocks (0 for the ones that stand). */
    private final float lift;
    /** How far the model reaches from its middle, in blocks. */
    private final float reach;
    /** The Decimillipede: a model and a skin for each length of its body; null for everyone else. */
    private SpireMobModel[] lengths;
    private ResourceLocation[] skins;

    private static SpireMobModel model(MobModels.Geometry geometry, Spec spec, String def, boolean onlyGlow) {
        return new SpireMobModel(geometry.bake(onlyGlow), spec.kind, geometry.translucent() ? RenderType::entityTranslucent : RenderType::entityCutoutNoCull,
                spec.kind == SpireMobModel.Kind.SCRIPTED ? com.mockingjam.spirecraft.mob.ScriptedDefs.get(def) : null);
    }

    private SpireMobRenderer(EntityRendererProvider.Context ctx, Spec spec) {
        this(ctx, spec, MobModels.load(ctx.getResourceManager(), spec.name));
    }

    private SpireMobRenderer(EntityRendererProvider.Context ctx, Spec spec, MobModels.Geometry geometry) {
        super(ctx, model(geometry, spec, spec.name, false), spec.shadow);
        this.reach = com.mockingjam.spirecraft.mob.MobSizes.reach(spec.name);
        this.texture = SpireCraft.id("textures/entity/" + spec.name + ".png");
        this.scale = com.mockingjam.spirecraft.mob.MobSizes.scale(spec.name, spec.scale);   // sizes against the player (tools/mobs/sizes.js)
        this.lift = com.mockingjam.spirecraft.mob.MobSizes.lift(spec.name);
        this.shadowRadius = Math.min(3.0F, com.mockingjam.spirecraft.mob.MobSizes.width(spec.name, spec.shadow / 0.6F) * 0.6F);
        if (geometry.glows()) {
            RenderType glow = RenderType.eyes(SpireCraft.id("textures/entity/" + spec.name + "_glow.png"));
            SpireMobModel shining = model(geometry, spec, spec.name, true);
            addLayer(new EyesLayer<SpireMobRenderState, SpireMobModel>(this) {
                @Override
                public RenderType renderType() {
                    return glow;
                }

                /** Only the boxes that shine are drawn a second time. */
                @Override
                public SpireMobModel getParentModel() {
                    return shining;
                }
            });
        }
    }

    /** The Decimillipede's renderer: the front, middle and back length each have a model of their own. */
    private static <T extends Mob> SpireMobRenderer<T> joined(EntityRendererProvider.Context ctx, Spec whole, Spec... parts) {
        SpireMobRenderer<T> r = new SpireMobRenderer<>(ctx, whole);
        r.lengths = java.util.Arrays.stream(parts).map(p -> model(MobModels.load(ctx.getResourceManager(), p.name), p, whole.name, false)).toArray(SpireMobModel[]::new);
        r.skins = java.util.Arrays.stream(parts).map(p -> SpireCraft.id("textures/entity/" + p.name + ".png")).toArray(ResourceLocation[]::new);
        return r;
    }

    @Override
    public void submit(SpireMobRenderState state, PoseStack pose, SubmitNodeCollector out, CameraRenderState camera) {
        if (lengths != null) model = lengths[state.length];
        super.submit(state, pose, out, camera);
    }

    /** Tails, antlers and weapons stand out of the hitbox: a monster is left out only when all of its model is out of sight. */
    @Override
    protected AABB getBoundingBoxForCulling(T mob) {
        AABB box = super.getBoundingBoxForCulling(mob);
        double more = reach - mob.getBbWidth() / 2;
        return more > 0 ? box.inflate(more, Math.min(more, 1), more) : box;
    }

    @Override
    public SpireMobRenderState createRenderState() {
        return new SpireMobRenderState();
    }

    @Override
    public void extractRenderState(T mob, SpireMobRenderState state, float partialTick) {
        super.extractRenderState(mob, state, partialTick);
        if (mob instanceof SpireMonster m) {
            state.move = m.moveId();
            state.moveAge = m.tickCount - m.moveStartTick + partialTick;
        } else {
            state.move = 0;
            state.moveAge = 0;
        }
        state.small = mob instanceof SpireSlime slime && slime.isSmall();
        state.sitting = mob instanceof net.minecraft.world.entity.TamableAnimal tame && tame.isInSittingPose();
        state.riding = mob.isPassenger();
        state.attack = mob.getAttackAnim(partialTick);
        state.scriptedState = mob instanceof com.mockingjam.spirecraft.mob.ScriptedMonster sm ? sm.state() : 0;
        state.length = mob instanceof Decimillipede d ? d.length() : 0;
        state.crusherBroken = mob instanceof com.mockingjam.spirecraft.mob.KaiserCrab crab && crab.crusherBroken();
        state.rocketBroken = mob instanceof com.mockingjam.spirecraft.mob.KaiserCrab crab2 && crab2.rocketBroken();
    }

    @Override
    protected void scale(SpireMobRenderState state, PoseStack pose) {
        boolean settled = (state.scriptedState & (com.mockingjam.spirecraft.mob.ScriptedMonster.ASLEEP | com.mockingjam.spirecraft.mob.ScriptedMonster.DOWN)) != 0;
        if (lift > 0 && !settled) pose.translate(0, -lift, 0);   // y points down here; asleep or knocked down it rests on the ground
        float s = state.small ? scale * SpireSlime.SMALL_SCALE : scale;
        if (s != 1) pose.scale(s, s, s);
    }

    @Override
    public ResourceLocation getTextureLocation(SpireMobRenderState state) {
        return skins != null ? skins[state.length] : texture;
    }

    // ---------------------------------------------------------------------------------------------------------------

    /** Which animation a mob has; scale and shadow only count for a mob that is not in the size table (MobSizes). */
    private record Spec(String name, SpireMobModel.Kind kind, float scale, float shadow) {}

    private static final Spec LEAF_SLIME = new Spec("leaf_slime", SpireMobModel.Kind.SLIME, 2.0F, 0.6F);
    private static final Spec TWIG_SLIME = new Spec("twig_slime", SpireMobModel.Kind.SLIME, 2.0F, 0.6F);
    private static final Spec WURM = new Spec("fuzzy_wurm_crawler", SpireMobModel.Kind.WURM, 1, 0.45F);
    private static final Spec FLYCONID = new Spec("flyconid", SpireMobModel.Kind.FLYCONID, 1, 0.45F);
    private static final Spec NIBBIT = new Spec("nibbit", SpireMobModel.Kind.NIBBIT, 1, 0.45F);
    private static final Spec BEETLE = new Spec("shrinker_beetle", SpireMobModel.Kind.BEETLE, 1, 0.45F);
    private static final Spec BYRDONIS = new Spec("byrdonis", SpireMobModel.Kind.BYRDONIS, 1.4F, 0.85F);   // v5: taller than a man
    private static final Spec BEAST = new Spec("ceremonial_beast", SpireMobModel.Kind.BEAST, 1.4F, 1.4F);
    private static final Spec OSTY = new Spec("osty", SpireMobModel.Kind.OSTY, 1, 0.4F);
    private static final Spec SLUG = new Spec("corpse_slug", SpireMobModel.Kind.SLUG, 1, 0.45F);
    private static final Spec TOADPOLE = new Spec("toadpole", SpireMobModel.Kind.TOADPOLE, 1, 0.4F);
    private static final Spec RAT = new Spec("two_tailed_rat", SpireMobModel.Kind.RAT, 1, 0.4F);
    private static final Spec SEAPUNK = new Spec("seapunk", SpireMobModel.Kind.SEAPUNK, 1, 0.5F);
    private static final Spec EEL = new Spec("terror_eel", SpireMobModel.Kind.EEL, 1.6F, 0.85F);
    private static final Spec FYSH = new Spec("soul_fysh", SpireMobModel.Kind.FYSH, 1.8F, 1.6F);
    private static final Spec MERCHANT = new Spec("merchant", SpireMobModel.Kind.MERCHANT, 1, 0.9F);
    // batch 3: the Hive
    private static final Spec BOWLBUG_ROCK = new Spec("bowlbug_rock", SpireMobModel.Kind.BOWLBUG, 1, 0.6F);
    private static final Spec BOWLBUG_EGG = new Spec("bowlbug_egg", SpireMobModel.Kind.BOWLBUG, 0.6F, 0.35F);
    private static final Spec BOWLBUG_SILK = new Spec("bowlbug_silk", SpireMobModel.Kind.BOWLBUG, 0.9F, 0.55F);
    private static final Spec BOWLBUG_NECTAR = new Spec("bowlbug_nectar", SpireMobModel.Kind.BOWLBUG, 0.9F, 0.55F);
    private static final Spec EXOSKELETON = new Spec("exoskeleton", SpireMobModel.Kind.EXOSKELETON, 1, 0.4F);
    private static final Spec CHOMPER = new Spec("chomper", SpireMobModel.Kind.CHOMPER, 1, 0.55F);
    private static final Spec MYTE = new Spec("myte", SpireMobModel.Kind.MYTE, 1, 0.65F);
    private static final Spec ENTOMANCER = new Spec("entomancer", SpireMobModel.Kind.ENTOMANCER, 1.15F, 0.55F);
    private static final Spec KAISER_CRAB = new Spec("kaiser_crab", SpireMobModel.Kind.CRAB, 1.5F, 3.0F);
    private static final Spec KNOWLEDGE_DEMON = new Spec("knowledge_demon", SpireMobModel.Kind.DEMON, 1.4F, 1.2F);
    private static final Spec RHINO_BEETLE = new Spec("rhino_beetle", SpireMobModel.Kind.SCRIPTED, 1, 0.8F);
    /** The Ancients (docs/design/ancients.md, 2026-12-23): scripted animation by bone names, no definition. */
    private static Spec ancient(String name, float scale, float shadow) {
        return new Spec(name, SpireMobModel.Kind.SCRIPTED, scale, shadow);
    }
    private static final Spec NEOW = ancient("neow", 2.0F, 3.0F);
    private static final Spec DARV = ancient("darv", 1, 1.0F);
    private static final Spec OROBAS = ancient("orobas", 1, 0.6F);
    private static final Spec PAEL = ancient("pael", 1.5F, 1.8F);
    private static final Spec TEZCATARA = ancient("tezcatara", 1, 0.8F);
    private static final Spec NONUPEIPE = ancient("nonupeipe", 1.2F, 1.1F);
    private static final Spec TANX = ancient("tanx", 1.2F, 1.2F);
    private static final Spec VAKUU = ancient("vakuu", 1, 1.0F);
    private static final java.util.Map<com.mockingjam.spirecraft.mob.EventNpc.Kind, Spec> EVENT_NPC_SPECS = new java.util.EnumMap<>(com.mockingjam.spirecraft.mob.EventNpc.Kind.class);
    static {
        for (var kind : com.mockingjam.spirecraft.mob.EventNpc.Kind.values()) EVENT_NPC_SPECS.put(kind, ancient(kind.id(), 1, Math.min(0.6F, kind.width * 0.6F)));
    }

    /** §11: the data-driven monsters, one spec each (shadow from the hitbox, scale from the definition). */
    private static final java.util.List<Spec> SCRIPTED = com.mockingjam.spirecraft.mob.ScriptedDefs.ALL.values().stream()
            .map(d -> new Spec(d.name, SpireMobModel.Kind.SCRIPTED, d.scale, Math.min(2.5F, d.width * 0.6F))).toList();

    /** The three lengths of the Decimillipede, front to back; the middle one is also the entity's own spec. */
    private static final Spec[] DECIMILLIPEDE = java.util.Arrays.stream(Decimillipede.MODELS)
            .map(n -> new Spec(n, SpireMobModel.Kind.SCRIPTED, 1, 1)).toArray(Spec[]::new);

    public static void registerRenderers(EntityRenderersEvent.RegisterRenderers e) {
        register(e, ModEntities.LEAF_SLIME.get(), LEAF_SLIME);
        register(e, ModEntities.TWIG_SLIME.get(), TWIG_SLIME);
        register(e, ModEntities.FUZZY_WURM_CRAWLER.get(), WURM);
        register(e, ModEntities.FLYCONID.get(), FLYCONID);
        register(e, ModEntities.NIBBIT.get(), NIBBIT);
        register(e, ModEntities.SHRINKER_BEETLE.get(), BEETLE);
        register(e, ModEntities.BYRDONIS.get(), BYRDONIS);
        register(e, ModEntities.CEREMONIAL_BEAST.get(), BEAST);
        register(e, ModEntities.OSTY.get(), OSTY);
        register(e, ModEntities.CORPSE_SLUG.get(), SLUG);
        register(e, ModEntities.TOADPOLE.get(), TOADPOLE);
        register(e, ModEntities.TWO_TAILED_RAT.get(), RAT);
        register(e, ModEntities.SEAPUNK.get(), SEAPUNK);
        register(e, ModEntities.TERROR_EEL.get(), EEL);
        register(e, ModEntities.SOUL_FYSH.get(), FYSH);
        register(e, ModEntities.MERCHANT.get(), MERCHANT);
        register(e, ModEntities.RHINO_BEETLE.get(), RHINO_BEETLE);
        register(e, ModEntities.NEOW.get(), NEOW);
        register(e, ModEntities.DARV.get(), DARV);
        register(e, ModEntities.OROBAS.get(), OROBAS);
        register(e, ModEntities.PAEL.get(), PAEL);
        register(e, ModEntities.TEZCATARA.get(), TEZCATARA);
        register(e, ModEntities.NONUPEIPE.get(), NONUPEIPE);
        register(e, ModEntities.TANX.get(), TANX);
        register(e, ModEntities.VAKUU.get(), VAKUU);
        for (var npc : ModEntities.EVENT_NPCS.entrySet()) register(e, npc.getValue().get(), EVENT_NPC_SPECS.get(npc.getKey()));
        for (Spec spec : SCRIPTED) if (!spec.name.equals("decimillipede")) register(e, ModEntities.SCRIPTED.get(spec.name).get(), spec);
        e.registerEntityRenderer(ModEntities.SCRIPTED.get("decimillipede").get(), ctx -> joined(ctx, DECIMILLIPEDE[Decimillipede.MIDDLE], DECIMILLIPEDE));
        register(e, ModEntities.BOWLBUG_ROCK.get(), BOWLBUG_ROCK);
        register(e, ModEntities.BOWLBUG_EGG.get(), BOWLBUG_EGG);
        register(e, ModEntities.BOWLBUG_SILK.get(), BOWLBUG_SILK);
        register(e, ModEntities.BOWLBUG_NECTAR.get(), BOWLBUG_NECTAR);
        register(e, ModEntities.EXOSKELETON.get(), EXOSKELETON);
        register(e, ModEntities.CHOMPER.get(), CHOMPER);
        register(e, ModEntities.MYTE.get(), MYTE);
        register(e, ModEntities.ENTOMANCER.get(), ENTOMANCER);
        register(e, ModEntities.KAISER_CRAB.get(), KAISER_CRAB);
        register(e, ModEntities.KNOWLEDGE_DEMON.get(), KNOWLEDGE_DEMON);
    }

    private static <T extends Mob> void register(EntityRenderersEvent.RegisterRenderers e, EntityType<T> type, Spec spec) {
        e.registerEntityRenderer(type, ctx -> new SpireMobRenderer<T>(ctx, spec));
    }

}
