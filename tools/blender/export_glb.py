# Exportiert die gesamte Szene als GLB (Basis, unkomprimiert).
#   blender --background a3-exterior.blend --python export_glb.py -- --out ziel.glb
import bpy, sys, os, json
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = arg("--out", os.path.join(os.path.dirname(bpy.data.filepath), "..", "..", "public", "assets", "models", "a3-exterior.glb"))
OUT = os.path.abspath(OUT)
os.makedirs(os.path.dirname(OUT), exist_ok=True)

# Alles selektieren (Szene ohne Lichter/Kameras/Boden exportieren)
bpy.ops.object.select_all(action="DESELECT")
n = 0
for o in bpy.data.objects:
    if o.type == "MESH" and not o.name.startswith("_") and not o.name.startswith("cut_"):
        o.hide_set(False); o.select_set(True); n += 1
bpy.context.view_layer.objects.active = bpy.data.objects.get("Karosserie") or next((o for o in bpy.data.objects if o.type=="MESH"), None)

bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", use_selection=True,
    export_apply=True,               # Modifier (Subsurf/Bevel/Solidify) einbacken
    export_animations=False, export_cameras=False, export_lights=False,
    export_extras=True,               # benutzerdefinierte Props als extras mitnehmen
    export_image_format="AUTO",
    export_draco_mesh_compression_enable=False,
    export_yup=True,                  # Three.js-Konvention (Y up)
)
print(json.dumps({"status": "exported", "file": OUT, "meshes": n, "bytes": os.path.getsize(OUT)}))