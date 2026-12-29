# ============================================================
# QC-Render: laedt ein .blend und rendert fixe Pruefansichten.
#   blender --background assets/blender/a3-exterior.blend --python render_qc.py -- --out <dir>
# Nutzt modelkit.studio/render_final aus dem installierten Skill.
# ============================================================
import bpy, sys, os, json, math
from mathutils import Vector

SKILL = r"C:\Users\hknsway\.config\opencode\skills\blender-modeler\scripts"
if SKILL not in sys.path:
    sys.path.insert(0, SKILL)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
_proj = os.path.abspath(os.path.join(os.path.dirname(bpy.data.filepath), "..", ".."))
OUT = os.path.abspath(arg("--out", os.path.join(_proj, "tests", "blender-qc")))
RES = int(arg("--res", 900))
SAMPLES = int(arg("--samples", 64))

import modelkit as mk

scn = bpy.context.scene
# Alle Licht-Objekte entfernen (eigenes Rig unten)
for o in list(bpy.data.objects):
    if o.type in ("LIGHT",):
        bpy.data.objects.remove(o, do_unlink=True)

# ---- Eigenes Studio-Rig (robust fuer Blender 5.x) ----
def _area(name, az, el, power, size):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = power; ld.size = size
    lo = bpy.data.objects.new(name, ld)
    scn.collection.objects.link(lo)
    a, e = math.radians(az), math.radians(el)
    d = Vector((math.cos(e) * math.sin(a), -math.cos(e) * math.cos(a), math.sin(e)))
    lo.location = d * 8 + Vector((0, 0, 2))
    lo.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    return lo

# Fahrzeug-Mittelpunkt (fuer Kamera-Ziel + Licht) berechnen
objs = [o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith("cut_")]
corners = []
dg = bpy.context.evaluated_depsgraph_get()
for o in objs:
    eo = o.evaluated_get(dg)
    for c in eo.bound_box:
        corners.append(eo.matrix_world @ Vector(c))
center = (sum(corners, Vector()) / len(corners)) if corners else Vector((0, 0, 0.7))

_area("_Key", -50, 45, 900, 3.0)
_area("_Fill", 65, 20, 250, 5.0)
_area("_Rim", 165, 55, 600, 2.0)

# Boden
bpy.ops.mesh.primitive_plane_add(size=60, location=(center.x, center.y, 0))
floor_ob = bpy.context.active_object; floor_ob.name = "_Floor"
fmat = bpy.data.materials.new("_FloorMat"); fmat.use_nodes = True
fb = fmat.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
fb.inputs["Base Color"].default_value = (0.35, 0.35, 0.38, 1); fb.inputs["Roughness"].default_value = 0.8
_fout = fmat.node_tree.nodes.new('ShaderNodeOutputMaterial')
fmat.node_tree.links.new(fb.outputs['BSDF'], _fout.inputs['Surface'])
floor_ob.data.materials.append(fmat)

# Welt (Hintergrund)
w = bpy.data.worlds.new("_World"); w.use_nodes = True
wnt = w.node_tree
bg = None
for n in wnt.nodes:
    if n.type == 'BACKGROUND': bg = n; break
if bg is None:
    bg = wnt.nodes.new('ShaderNodeBackground')
    out = wnt.nodes.new('ShaderNodeOutputWorld')
    wnt.links.new(bg.outputs['Background'], out.inputs['Surface'])
bg.inputs["Color"].default_value = (0.6, 0.62, 0.65, 1)
bg.inputs["Strength"].default_value = 0.3
scn.world = w

# Kameras: fixe Ansichten um das Fahrzeug (Ursprung Bodenmitte, Front +X)
# (name, azimuth_grad, elevation_grad, distance, lens_mm)
VIEWS = [
    ("front",        0,   8, 9.5, 60),
    ("rear",       180,   8, 9.5, 60),
    ("side",       90,   6, 9.5, 60),
    ("front34",    35,  14, 9.0, 60),
    ("rear34",    215,  14, 9.0, 60),
    ("top",        90,  70, 9.0, 50),
]

os.makedirs(OUT, exist_ok=True)

cam_data = bpy.data.cameras.new("QC")
cam = bpy.data.objects.new("QC", cam_data)
scn.collection.objects.link(cam)
scn.camera = cam

for (name, az, el, dist, lens) in VIEWS:
    a = math.radians(az); e = math.radians(el)
    # Kugelkoordinaten um center (az von +X nach +Y)
    pos = Vector((
        center.x + dist * math.cos(e) * math.cos(a),
        center.y + dist * math.cos(e) * math.sin(a),
        center.z + dist * math.sin(e) + 0.3,
    ))
    cam.location = pos
    direction = center - pos
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    cam_data.lens = lens
    out_path = os.path.join(OUT, f"{name}.png")
    mk.render_final(out_path, engine="CYCLES", samples=SAMPLES, res=(RES, int(RES*0.66)), denoise=True)
    exists = os.path.exists(out_path)
    size = os.path.getsize(out_path) if exists else 0
    print(json.dumps({"rendered": name, "exists": exists, "bytes": size}))

print(json.dumps({"status": "qc-done", "out": OUT}))