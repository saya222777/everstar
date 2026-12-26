"""Build the editable white hart and its portable animated GLB from the live game mesh.

blender -b --factory-startup --python-exit-code 1 -P tools/hart-studio.py
The display stage and lighting stay in the .blend. The GLB contains just the hart.
"""
import base64
import json
import math
from pathlib import Path
import struct

import bpy
from mathutils import Quaternion, Vector
from mathutils.kdtree import KDTree

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "checks" / "hart-studio"
NAME = "霧庭守月"
FPS, LOOP = 30, 240


def xyz(x, y, z):
    # Three.js has +Y up and this animal faces +Z. The equivalent Blender
    # axes retain handedness, leaving triangle order and normals intact.
    return Vector((x, -z, y))


def read_model():
    text = (ROOT / "src" / "hart-data.js").read_text("utf-8")
    src = json.loads(text.split("const hartData=", 1)[1].rstrip(";\r\n "))
    rows = struct.iter_unpack("<hhhbbbBBBBBBB", base64.b64decode(src["vertices"]))
    faces = list(struct.iter_unpack("<HHH", base64.b64decode(src["triangles"])))
    bones = [(name, parent, xyz(*p)) for name, parent, *p in src["bones"]]
    return bones, list(rows), faces


def link(collection, name, data):
    item = bpy.data.objects.new(name, data)
    collection.objects.link(item)
    return item


def finish(name, rgb, metal, rough, glow=(0, 0, 0), attribute=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    tree = mat.node_tree
    p = tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*rgb, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if attribute and metal < .08:
        # The pupil, iris and catchlights are sculpted separately. Keep them
        # legible in the studio by muting the broad specular fill reflection.
        p.inputs["Specular IOR Level"].default_value = .11
    p.inputs["Emission Color"].default_value = (*glow, 1)
    p.inputs["Emission Strength"].default_value = 1
    if attribute:
        ink = tree.nodes.new("ShaderNodeVertexColor")
        ink.location = (-540, 300)
        ink.layer_name = attribute
        tree.links.new(ink.outputs["Color"], p.inputs["Base Color"])
    return mat


def make_body(herd, rows, faces):
    mesh = bpy.data.meshes.new("Hart · sculpt")
    mesh.from_pydata([xyz(*v[:3]) / 4096 for v in rows], [], faces)
    mesh.update()
    obj = link(herd, "白鹿", mesh)
    colors = mesh.color_attributes.new("Coat", "BYTE_COLOR", "POINT")
    for entry, v in zip(colors.data, rows):
        entry.color_srgb = (*(k / 255 for k in v[6:9]), 1)
    for name, metal, rough, glow in [
        ("月白 · Ivory", 0, .69, (.014, .011, .009)),
        ("流金 · Gold", .54, .32, (.26, .096, .008)),
        ("琥珀 · Amber", .04, .32, (0, 0, 0)),
        ("薄荷 · Jade", .08, .22, (.04, .25, .17)),
        ("星芒 · Starlight", 0, .25, (.82, .68, .39))
    ]:
        mesh.materials.append(finish(name, (1, 1, 1), metal, rough, glow, colors.name))
    for face in mesh.polygons:
        face.use_smooth = True
        face.material_index = rows[face.vertices[0]][9]
    mesh.normals_split_custom_set_from_vertices([xyz(*v[3:6]).normalized() for v in rows])
    return obj


def make_rig(herd, obj, bones, rows):
    arm = bpy.data.armatures.new("Hart · anatomy")
    rig = link(herd, "守月 · Rig", arm)
    rig.show_in_front = True
    arm.display_type = "STICK"
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    anchors = {name: p for name, _, p in bones}
    for name, parent, p in bones:
        joint = arm.edit_bones.new(name)
        joint.head = p
        end = {"Withers": "Neck", "Neck": "Head"}.get(name)
        if end:
            joint.tail = anchors[end]
        elif name.startswith("Ear."):
            joint.tail = p + xyz(math.copysign(.5, p.x), .27, -.18)
        elif name.startswith("Drop.") or name == "Pendant":
            joint.tail = p + xyz(0, -.49, 0)
        elif name == "Tail":
            joint.tail = p + xyz(0, -.31, -.22)
        elif name == "Head":
            joint.tail = p + xyz(0, -.22, .71)
        else:
            joint.tail = p + xyz(0, .15 if name.startswith("Eye.") else .65, 0)
        if parent >= 0:
            joint.parent = arm.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode="OBJECT")
    groups = [obj.vertex_groups.new(name=name) for name, _, _ in bones]
    for i, v in enumerate(rows):
        a, b, weight = v[10:13]
        if a == b:
            weight = 255
        if weight:
            groups[a].add([i], weight / 255, "REPLACE")
        if weight < 255:
            groups[b].add([i], (255 - weight) / 255, "REPLACE")
    obj.modifiers.new("骨架 · Skin", "ARMATURE").object = rig
    obj.parent = rig
    return rig


def animate(scene, rig, bones):
    # 3.6-second bow surrounded by two idle beats. All input rotations use
    # rest-space Three axes. Conjugate them into each editable Blender bone.
    def pitch(a):
        return Quaternion(xyz(1, 0, 0), a)

    def yaw(a):
        return Quaternion(xyz(0, 1, 0), a)

    def roll(a):
        return Quaternion(xyz(0, 0, 1), a)

    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, LOOP
    for name, frame in [("守候", 1), ("俯身", 67), ("輕撫", 121), ("抬頭", 175)]:
        scene.timeline_markers.new(name, frame=frame)
    basis = {b.name: b.matrix_local.to_quaternion() for b in rig.data.bones}
    for f in range(0, LOOP + 1, 2):
        phase = math.tau * f / LOOP
        dip = .5 - .5 * math.cos(math.tau * min(1, max(0, (f - 66) / 108)))
        breath = math.sin(phase * 2)
        blink = min(1, abs(f - 48) / 4, abs(f - 200) / 4)
        # The guardian closes its eyes under the player's hand.
        rest = min(1, max(0, (dip - .727) / (.969 - .727)))
        blink *= 1 - rest * rest * (3 - 2 * rest)
        turn = -1.21 + .70 * dip + .04 * math.sin(phase)
        tilt = .253 + .723 * dip + .035 * math.sin(phase)
        gaze = yaw(turn) @ pitch(tilt) @ roll(-.046 * math.sin(phase))
        delta = {
            "Withers": yaw(.081 * turn) @ pitch(.56 * dip + .015 * breath),
            "Neck": yaw(.246 * turn) @ pitch(.61 * dip + .0126 * breath),
            "Tail": pitch(.041 * breath) @ yaw(.103 * math.sin(2 * phase))
                    @ roll(.19 * max(0, math.cos(phase * 2)) ** 10),
        }
        world = []
        for name, parent, p in bones:
            pb = rig.pose.bones[name]
            before = world[parent] if parent >= 0 else Quaternion()
            q = delta.get(name, Quaternion())
            if name == "Head":
                q = before.inverted() @ gaze
            if name.startswith("Ear."):
                side = math.copysign(1, p.x)
                i = int(side > 0)
                twitch = max(0, math.sin(phase * 2 + i * 1.76)) ** 24
                q = (pitch(.058 * math.sin(phase * 5 + i) + .324 * twitch)
                     @ yaw(side * (.085 + .27 * twitch)) @ roll(.034 * math.sin(3 * phase + i)))
            if name.startswith("Drop."):
                i = int(name.split(".")[1])
                swing = .043 * math.sin(phase * 4 + i * .9) + .083 * dip * math.cos(phase * 8)
                q = before.inverted() @ pitch(swing) @ roll(.067 * math.cos(phase * 3 + i * .81))
            if name == "Pendant":
                q = pitch(-.74 * dip - .017 * breath) @ roll(.036 * math.sin(phase * 3))
            world.append(before @ q)
            pb.rotation_quaternion = basis[name].inverted() @ q @ basis[name]
            pb.keyframe_insert("rotation_quaternion", frame=f + 1, group=name)
            if name.startswith("Eye.") or name == "Chest":
                pb.scale = (1, .073 + .927 * blink, 1) if name.startswith("Eye.") else (
                    1 + .018 * breath, 1 + .012 * breath, 1)
                pb.keyframe_insert("scale", frame=f + 1, group=name)
    rig.animation_data.action.name = "守月 · Evening greeting"
    scene.frame_set(1)


def evaluated_points(scene, obj, frame):
    scene.frame_set(frame)
    inst = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return [inst.matrix_world @ v.co for v in inst.data.vertices]


def bounds(points):
    return [min(axis) for axis in zip(*points)] + [max(axis) for axis in zip(*points)]


def set_studio(scene, studio, obj):
    # Local presentation only. None of these lights, the ground or the camera
    # are packed into the downloadable GLB or the web game's mesh.
    def disk(name, material, radius, z, depth):
        bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=radius, depth=depth,
                                            location=(0, 0, z - depth * .5))
        item = bpy.context.object
        for col in list(item.users_collection):
            col.objects.unlink(item)
        studio.objects.link(item)
        item.name = name
        item.data.materials.append(material)
        bevel = item.modifiers.new("Rounded edge", "BEVEL")
        bevel.width = min(depth * .27, .034)
        bevel.segments = 3

    slate = finish("苔石 · Slate", (.027, .105, .097), .14, .62)
    brass = finish("黃銅 · Brass", (.61, .29, .054), .64, .35)
    ink = finish("暮色 · Twilight", (.008, .044, .058), 0, .85)
    disk("林水", ink, 150, -.235, .1)
    disk("基座", slate, 2.41, -.11, .125)
    disk("金邊", brass, 2.415, -.081, .029)
    disk("圓臺", slate, 2.41, -.006, .075)
    disk("金線", brass, 2.26, -.004, .004)
    disk("石面", slate, 2.245, -.002, .002)

    scene.world = bpy.data.worlds.new("霧鹿森庭")
    if bpy.app.version < (5, 0, 0):
        scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes["Background"]
    sky.inputs["Color"].default_value = (.064, .16, .23, 1)
    sky.inputs["Strength"].default_value = .66
    for label, origin, focus, color, power, width in [
        ("晨光 · Key", (-3, -5, 8), (0, -1, 3), (1, .81, .58), 920, 4.2),
        ("水光 · Fill", (-4, 2.5, 4.5), (0, 0, 2), (.43, .79, 1), 520, 4),
        ("夕照 · Rim", (3, 1, 7.4), (0, 0, 3), (1, .63, .34), 1260, 2.8),
        ("林霧 · Backdrop", (6, 3, 3.8), (6, 3, 0), (.22, .79, .73), 820, 5.8),
    ]:
        light = bpy.data.lights.new(label, "AREA")
        light.color, light.energy, light.size, light.shape = color, power, width, "DISK"
        item = link(studio, label, light)
        item.location = origin
        item.rotation_euler = (Vector(focus) - item.location).to_track_quat("-Z", "Y").to_euler()

    scene.render.engine = "CYCLES"
    scene.cycles.samples = 24
    scene.cycles.max_bounces = 3
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 1440, 1300
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    camera = bpy.data.cameras.new("Moonlit clearing")
    cam = link(studio, "肖像 · Portrait", camera)
    camera.type = "ORTHO"
    scene.camera = cam
    out = Vector((-.934, -.354, .145)).normalized()
    view = (-out).to_track_quat("-Z", "Y")
    silhouettes = []
    for frame in (1, 48, 89, 121, 156, 210):
        silhouettes.extend(view.inverted() @ p for p in evaluated_points(scene, obj, frame))
    x0, y0, z0, x1, y1, z1 = bounds(silhouettes)
    # Account for the turntable lip in the framing as the antlers sweep out.
    center = view @ Vector(((min(x0, -2.415) + x1) * .5, (min(y0, -.59) + y1) * .5, (z0 + z1) * .5))
    camera.ortho_scale = 1.19 * max(x1 - x0, (y1 - y0) * scene.render.resolution_x / scene.render.resolution_y)
    cam.location, cam.rotation_euler = center + 18 * out, view.to_euler()
    scene.frame_set(1)
    for item in studio.objects:
        item.hide_set(True)
    for area in bpy.context.screen.areas:
        if area.type != "VIEW_3D":
            continue
        space = area.spaces.active
        space.overlay.show_overlays = False
        space.shading.type = "SOLID"
        space.shading.light = "STUDIO"
        space.shading.studio_light = "paint.sl"
        space.shading.color_type = "VERTEX"
        space.shading.background_type = "VIEWPORT"
        space.shading.background_color = (.028, .077, .088)
        space.region_3d.view_perspective = "ORTHO"
        space.region_3d.view_location = center
        space.region_3d.view_rotation = view
        space.region_3d.view_distance = camera.ortho_scale * .92


def export_glb(mesh, rig, path):
    bpy.ops.object.select_all(action="DESELECT")
    mesh.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=True,
        export_cameras=False, export_lights=False, export_yup=True,
        export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_normals=True, export_skins=True, export_animations=True,
        export_frame_range=False, export_animation_mode="ACTIONS",
    )
    with path.open("rb") as file:
        magic, version, length, size, kind = struct.unpack("<4sIII4s", file.read(20))
        assert (magic, version, length, kind) == (b"glTF", 2, path.stat().st_size, b"JSON")
        data = json.loads(file.read(size))
    assert len(data["meshes"]) == 1 and len(data["skins"]) == 1
    assert len(data["animations"]) == 1 and not data.get("cameras")
    groups = data["meshes"][0]["primitives"]
    for part in groups:
        assert {"COLOR_0", "NORMAL", "WEIGHTS_0", "JOINTS_0"} <= part["attributes"].keys()
    assert sum(data["accessors"][part["indices"]]["count"] for part in groups) == 3 * len(mesh.data.polygons)


def check_pose(refs):
    scene = bpy.context.scene
    mesh, = (item for item in scene.objects if item.type == "MESH" and item.find_armature())
    assert len(mesh.data.color_attributes) >= 1
    # glTF material seams split and reorder vertices. Compare the posed
    # geometry spatially after re-import instead of comparing vertex indices.
    for frame, expected in refs.items():
        actual = evaluated_points(scene, mesh, frame)
        tree = KDTree(len(actual))
        for i, point in enumerate(actual):
            tree.insert(point, i)
        tree.balance()
        error = max(tree.find(point)[2] for point in expected)
        assert error < .002, (frame, error)


def main():
    assert bpy.app.background, "Run with --background in a dedicated Blender process"
    OUT.mkdir(parents=True, exist_ok=True)
    output = OUT / NAME
    bones, rows, faces = read_model()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.name = NAME
    herd = bpy.data.collections.new("01　霧庭守月")
    studio = bpy.data.collections.new("02　攝影棚")
    scene.collection.children.link(herd)
    scene.collection.children.link(studio)
    body = make_body(herd, rows, faces)
    rig = make_rig(herd, body, bones, rows)
    animate(scene, rig, bones)
    refs = {frame: evaluated_points(scene, body, frame) for frame in (1, 48, 121, 209)}
    set_studio(scene, studio, body)
    export_glb(body, rig, output.with_suffix(".glb"))
    scene.frame_set(1)
    scene.render.filepath = "//" + NAME + ".png"
    bpy.ops.wm.save_as_mainfile(filepath=str(output.with_suffix(".blend")), compress=True)
    bpy.ops.wm.open_mainfile(filepath=str(output.with_suffix(".blend")))
    check_pose(refs)
    bpy.context.scene.frame_set(1)
    bpy.ops.render.render(write_still=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS
    bpy.ops.import_scene.gltf(filepath=str(output.with_suffix(".glb")))
    check_pose(refs)
    print(f"Verified {len(rows)} vertices, {len(faces)} triangles, {len(bones)} bones on BLEND and GLB.")


if __name__ == "__main__":
    main()
