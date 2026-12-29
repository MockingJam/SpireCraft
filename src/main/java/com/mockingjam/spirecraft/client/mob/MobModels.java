package com.mockingjam.spirecraft.client.mob;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.mockingjam.spirecraft.SpireCraft;
import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import it.unimi.dsi.fastutil.floats.FloatArrayList;
import java.io.IOException;
import java.io.Reader;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.core.Direction;
import net.minecraft.server.packs.resources.ResourceManager;
import org.joml.Matrix3f;
import org.joml.Matrix4f;
import org.joml.Vector3f;

/**
 * The geometry of the mob models: {@code assets/spirecraft/mob_models/<mob>.json}, written by tools/mobs/build_mobs.js (see
 * tools/mobs/geometry.js for the format). Only the joints that an animation moves become {@link ModelPart}s. The boxes that
 * hang rigidly on a joint - often hundreds - are turned into place once, when the model is loaded, and drawn as one list of quads.
 */
public final class MobModels {
    private MobModels() {}

    /** A box carries one bit for each {@link Direction} it is drawn on, and this one if it shines (the glow layer draws only those). */
    private static final int GLOWS = 1 << 6;
    /** From this column on the row of a free-form box has x, y, z for each of its eight corners: how far it lies from the plain box's (tools/mobs/tidy.js corners). */
    private static final int SHAPE = 14;
    private static final float PIXELS = 16;

    /** A bone the animation can move: its parent (-1: none) and its pose at rest. */
    private record Joint(String name, int parent, PartPose pose) {}

    /** One model as it stands in its file. */
    public record Geometry(float texWidth, float texHeight, boolean translucent, boolean glows, List<Joint> joints, List<float[]> boxes) {
        /** Builds the model; {@code onlyGlow}: just the boxes that shine, on the same joints. */
        public ModelPart bake(boolean onlyGlow) {
            List<FloatArrayList> quads = new ArrayList<>();
            List<Map<String, ModelPart>> children = new ArrayList<>();
            for (int i = 0; i < joints.size(); i++) {
                quads.add(new FloatArrayList());
                children.add(new LinkedHashMap<>());
            }
            for (float[] box : boxes) if (!onlyGlow || ((int) at(box, 9) & GLOWS) != 0) addQuads(quads.get((int) box[0]), box);
            Map<String, ModelPart> roots = new LinkedHashMap<>();
            for (int i = joints.size() - 1; i >= 0; i--) {   // a joint stands after its parent in the file: children first
                Joint joint = joints.get(i);
                ModelPart part = new ModelPart(quads.get(i).isEmpty() ? List.of() : List.of(new Mesh(quads.get(i).toFloatArray())), children.get(i));
                part.setInitialPose(joint.pose);
                part.loadPose(joint.pose);
                (joint.parent < 0 ? roots : children.get(joint.parent)).put(joint.name, part);
            }
            return new ModelPart(List.of(), roots);
        }

        /** The sides of one box, as vanilla cuts them out of the texture, turned and moved to their place on the joint. */
        private void addQuads(FloatArrayList out, float[] box) {
            float w = box[4], h = box[5], d = box[6], grow = at(box, 10);
            Set<Direction> sides = EnumSet.noneOf(Direction.class);
            for (Direction side : Direction.values()) if (((int) at(box, 9) >> side.ordinal() & 1) != 0) sides.add(side);
            var cube = new ModelPart.Cube((int) at(box, 7), (int) at(box, 8), -w / 2, -h / 2, -d / 2, w, h, d, grow, grow, grow, false, texWidth, texHeight, sides);
            Matrix3f turn = new Matrix3f().rotationZYX(at(box, 13), at(box, 12), at(box, 11));
            for (var quad : cube.polygons) {
                Vector3f[] plain = new Vector3f[4], corners = new Vector3f[4];
                for (int i = 0; i < 4; i++) {
                    var corner = quad.vertices()[i];
                    plain[i] = new Vector3f(corner.x(), corner.y(), corner.z());
                    int c = SHAPE + 3 * ((corner.x() > 0 ? 1 : 0) + (corner.y() > 0 ? 2 : 0) + (corner.z() > 0 ? 4 : 0));
                    corners[i] = new Vector3f(plain[i]).add(at(box, c), at(box, c + 1), at(box, c + 2));
                }
                Vector3f normal = new Vector3f(quad.normal());
                if (box.length > SHAPE) {   // the way round the corners tells which way is out, however far the side has been turned
                    boolean outward = across(plain).dot(normal) > 0;
                    normal = across(corners).normalize(outward ? 1 : -1);
                }
                turn.transform(normal);
                out.add(normal.x);
                out.add(normal.y);
                out.add(normal.z);
                for (int i = 0; i < 4; i++) {
                    Vector3f v = turn.transform(corners[i]).add(box[1], box[2], box[3]).div(PIXELS);
                    out.add(v.x);
                    out.add(v.y);
                    out.add(v.z);
                    out.add(quad.vertices()[i].u());
                    out.add(quad.vertices()[i].v());
                }
            }
        }
    }

    /** Square to a side: the product of its two diagonals. */
    private static Vector3f across(Vector3f[] corners) {
        return corners[2].sub(corners[0], new Vector3f()).cross(corners[3].sub(corners[1], new Vector3f()));
    }

    /** The file leaves out zeros at the end of a row. */
    private static float at(float[] row, int i) {
        return i < row.length ? row[i] : 0;
    }

    public static Geometry load(ResourceManager resources, String mob) {
        try (Reader reader = resources.openAsReader(SpireCraft.id("mob_models/" + mob + ".json"))) {
            JsonObject file = JsonParser.parseReader(reader).getAsJsonObject();
            JsonArray texture = file.getAsJsonArray("texture");
            List<Joint> joints = new ArrayList<>();
            for (var row : file.getAsJsonArray("joints")) {
                JsonArray j = row.getAsJsonArray();
                float[] n = numbers(j, 2);
                joints.add(new Joint(j.get(0).getAsString(), j.get(1).getAsInt(), PartPose.offsetAndRotation(n[0], n[1], n[2], at(n, 3), at(n, 4), at(n, 5))));
            }
            List<float[]> boxes = new ArrayList<>();
            boolean glows = false;
            for (var row : file.getAsJsonArray("boxes")) {
                float[] box = numbers(row.getAsJsonArray(), 0);
                glows |= ((int) at(box, 9) & GLOWS) != 0;
                boxes.add(box);
            }
            return new Geometry(texture.get(0).getAsFloat(), texture.get(1).getAsFloat(), file.get("translucent").getAsBoolean(), glows, joints, boxes);
        } catch (IOException e) {
            throw new IllegalStateException("No model for " + mob + " (tools/mobs/build_mobs.js writes them)", e);
        }
    }

    private static float[] numbers(JsonArray row, int from) {
        float[] n = new float[row.size() - from];
        for (int i = 0; i < n.length; i++) n[i] = row.get(from + i).getAsFloat();
        return n;
    }

    /** All quads of a joint: for each its normal, then x, y, z, u, v of its four corners, in blocks. */
    private static final class Mesh extends ModelPart.Cube {
        private static final int CORNER = 5, QUAD = 3 + 4 * CORNER;
        private final float[] quads;

        private Mesh(float[] quads) {
            super(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, false, 1, 1, Set.of());
            this.quads = quads;
        }

        @Override
        public void compile(PoseStack.Pose pose, VertexConsumer out, int light, int overlay, int color) {
            Matrix4f place = pose.pose();
            Vector3f normal = new Vector3f(), corner = new Vector3f();
            for (int q = 0; q < quads.length; q += QUAD) {
                pose.transformNormal(quads[q], quads[q + 1], quads[q + 2], normal);
                for (int i = q + 3; i < q + QUAD; i += CORNER) {
                    place.transformPosition(quads[i], quads[i + 1], quads[i + 2], corner);
                    out.addVertex(corner.x, corner.y, corner.z, color, quads[i + 3], quads[i + 4], overlay, light, normal.x, normal.y, normal.z);
                }
            }
        }
    }
}
