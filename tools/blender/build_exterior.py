# ============================================================
# Audi A3 8L Facelift (2000-2001), 3-Tuer — AUSSENHAUT
# Blender 5.x headless. Parametrisch aus echten Maßen.
#
#   blender --background --python build_exterior.py -- --out <ziel.blend>
#
# Koordinaten:Meter, Z hoch, Fahrzeug laengs +X (Front nach +X),
# Ursprung auf dem Boden mittig zwischen den Achsen.
# Methode: geschlossene Querschnitte (Loft) entlang X + Subsurf,
# Radaeler per Boolean, Paneelen als separate Objekte.
# ============================================================
import bpy, bmesh, math, sys, os, json
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT_BLEND = arg("--out", os.path.join(os.path.dirname(__file__), "..", "..", "assets", "blender", "a3-exterior.blend"))

# ------------------------------------------------------------ echte Maße (A3 8L Facelift)
L = 4.152          # Laenge
W = 1.735          # Breite
H = 1.427          # Hoehe (Dach)
WB = 2.512         # Radstand
TRACK_F = 1.513    # Spur vorne
TRACK_R = 1.495    # Spur hinten
WHEEL_R = 0.311    # Reifenradius (195/65R15 ~ 621mm Durchmesser)
GROUND = 0.115     # Boedenfreiheit ( stilisiert, typisch ~110-130mm)
AXLE_F = WB / 2    # +1.256
AXLE_R = -WB / 2   # -1.256
X_FRONT = L / 2    # +2.076
X_REAR = -L / 2    # -2.076

# ------------------------------------------------------------ Scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.unit_settings.system = "METRIC"
scn.unit_settings.scale_length = 1.0

def coll(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        scn.collection.children.link(c)
    return c

C_BODY = coll("BODY")
C_GLASS = coll("GLASS")
C_WHEELS = coll("WHEELS")
C_LIGHTS = coll("LIGHTS")
C_TRIM = coll("TRIM")

# ------------------------------------------------------------ Helpers
def mesh_obj(name, verts, faces, c):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    ob = bpy.data.objects.new(name, me)
    c.objects.link(ob)
    return ob

def shade_smooth(ob):
    for p in ob.data.polygons: p.use_smooth = True

def add_subsurf(ob, levels=2):
    m = ob.modifiers.new("Subsurf", "SUBSURF")
    m.levels = levels; m.render_levels = levels + 1
    return m

def add_solidify(ob, t):
    m = ob.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = t; m.offset = -1.0
    return m

def set_crease(ob, edge_test, value=1.0):
    """Crease an Kanten, fuer die ein Pruefbarkeits-Flag true liefert."""
    bm = bmesh.new(); bm.from_mesh(ob.data)
    cl = bm.edges.layers.float.get("crease_edge") or bm.edges.layers.float.new("crease_edge")
    n = 0
    for e in bm.edges:
        if edge_test(e):
            e[cl] = value; n += 1
    bm.to_mesh(ob.data); bm.free()
    return n

# ------------------------------------------------------------ Querschnitt-Generator
# Ein geschlossener Querschnitt in der YZ-Ebene bei Laenge x.
# params: (hw_belt, z_belt, hw_roof, z_top, hw_sill, z_sill, round)
#   hw_belt/z_belt: breiteste Stelle (Schulter/Beltline)
#   hw_roof/z_top:  Dachbreite/Dachhoehe
#   hw_sill/z_sill: Schweller unten
# Gibt eine Liste von (y,z) zurueck (closed loop, gegen den Uhrzeigersinn).
def section(hw_belt, z_belt, hw_roof, z_top, hw_sill, z_sill, round=0.5, n=16):
    # Geschlossener Querschnitt: flache/vertikale Seiten, schulter->dach linear (kein Dom),
    # breites flaches Dach. Weniger Aufbauchung als der erste Entwurf.
    steps = 8
    half = []
    # Seite: von (hw_sill, z_sill) quase vertical zu (hw_belt, z_belt).
    # WICHTIG: Schweller naeher an Beltline (max. 4% Einengung), damit die
    # Raeder (Außenkante ~0.84) UNTER der Karosserie verschwinden statt seitlich
    # herauszuragen. Frueher: hw_sill bis 0.72 -> Raeder ragten raus ("Stuhl auf Raedern").
    sill_eff = max(hw_sill, hw_belt * 0.96)
    for i in range(steps + 1):
        t = i / steps
        y = sill_eff + (hw_belt - sill_eff) * (t ** 1.15)   #flache, leicht konvexe Seite
        z = z_sill + (z_belt - z_sill) * t
        half.append((y, z))
    # Schulter -> Dachkante: linear/taper. Dach naher an Beltline (max. 6% Einengung),
    # damit das Dachbuendig mit den Schultern sitzt (kein "schwimmendes" Dach).
    roof_eff = min(hw_roof, hw_belt * 0.94)
    for i in range(1, steps + 1):
        t = i / steps
        y = hw_belt + (roof_eff - hw_belt) * t             # linear nach innen
        z = z_belt + (z_top - z_belt) * (t ** 0.85)       # leicht nach oben beschleunigt
        half.append((y, z))
    loop = []
    for (y, z) in half[:-1]:
        loop.append((y, z))
    loop.append((0.0, z_top))
    for (y, z) in reversed(half[:-1]):
        loop.append((-y, z))
    loop.append((-hw_sill * 0.5, z_sill - 0.02))
    loop.append((0.0, z_sill - 0.03))
    loop.append((hw_sill * 0.5, z_sill - 0.02))
    return loop

# ------------------------------------------------------------ Loft zwischen Querschnitten
def loft(name, stations, c):
    """stations: Liste von (x, loop_pts). Baut guadriges Mesh zwischen aufeinanderfolgenden Loops."""
    verts = []
    for (x, loop) in stations:
        for (y, z) in loop:
            verts.append((x, y, z))
    n = len(stations[0][1])
    faces = []
    for s in range(len(stations) - 1):
        a = s * n; b = (s + 1) * n
        for i in range(n):
            j = (i + 1) % n
            faces.append((a + i, a + j, b + j, b + i))
    # Deckel vorne und hinten
    faces.append(tuple(range(n - 1, -1, -1)))                      # hinten (erste Station)
    faces.append(tuple(range((len(stations) - 1) * n, len(stations) * n)))  # vorne (letzte)
    ob = mesh_obj(name, verts, faces, c)
    shade_smooth(ob)
    return ob

# ------------------------------------------------------------ Karosserie-Hauptkoerper
# Stationen von hinten (-X) nach vorne (+X).
# (x, hw_belt, z_belt, hw_roof, z_top, hw_sill, z_sill, round)
# Der A3 8L ist kistenformig: Breite ueber die LaengeNAHE KONSTANT (~1.73 m).
# Frueher schmalte die Karosserie an Front/Heck ab (hw_belt 0.76-0.80) ->
# Rauederrader (Aussenkante 0.84) ragten seitlich heraus. Jetzt konstante Breite.
STATIONS = [
    # hinten: Stossfaenger/Heckbereich
    (X_REAR + 0.00, 0.855, 0.62, 0.80, 1.30, 0.84, 0.34, 0.6),
    (X_REAR + 0.18, 0.86, 0.78, 0.81, 1.40, 0.85, 0.30, 0.5),
    # C-Saeule / Heckfenster
    (-1.70, 0.862, 0.92, 0.80, 1.420, 0.85, 0.34, 0.4),
    (-1.20, 0.865, 0.98, 0.81, 1.427, 0.85, 0.36, 0.35),
    # Cabin-Mitte (Tuer/B-Pillar-Bereich)
    (-0.40, 0.865, 1.00, 0.81, 1.427, 0.85, 0.37, 0.3),
    (0.30, 0.865, 1.00, 0.81, 1.425, 0.85, 0.37, 0.3),
    # A-Saeule / Windschutzscheibe-Ansatz
    (0.70, 0.862, 0.98, 0.80, 1.38, 0.85, 0.36, 0.35),
    # Windschutzscheibe runter zur Haube
    (1.05, 0.858, 0.94, 0.80, 1.10, 0.85, 0.36, 0.5),
    # Haube (flach, leicht nach vorne abfallend)
    (1.45, 0.855, 0.92, 0.79, 0.95, 0.85, 0.36, 0.6),
    (1.80, 0.85, 0.90, 0.78, 0.92, 0.845, 0.36, 0.7),
    # Front / Stossfaenger (aufrechter Frontausblick)
    (X_FRONT - 0.10, 0.845, 0.86, 0.76, 0.88, 0.84, 0.34, 0.8),
    (X_FRONT, 0.83, 0.80, 0.72, 0.82, 0.83, 0.36, 0.9),
]

body_stations = []
for (x, hwb, zb, hwr, zt, hws, zs, rnd) in STATIONS:
    body_stations.append((x, section(hwb, zb, hwr, zt, hws, zs, rnd)))

body = loft("Karosserie", body_stations, C_BODY)
# Creases: Beltline, Tornado-Line (Schulterkante) und Schweller halten die Form
def beltline_crease(e):
    vs = e.verts
    return all(abs(v.co.z - 1.0) < 0.06 and abs(v.co.y) > 0.80 for v in vs)
set_crease(body, beltline_crease, 1.0)
# Tornado-Line: horizontale Kante auf halber Tuerhoehe (~z 0.62), aussen
def tornado_crease(e):
    vs = e.verts
    return all(abs(v.co.z - 0.62) < 0.05 and abs(v.co.y) > 0.83 for v in vs)
set_crease(body, tornado_crease, 0.85)
# Schweller-Kante (unten aussen)
def sill_crease(e):
    vs = e.verts
    return all(v.co.z < 0.34 and abs(v.co.y) > 0.80 for v in vs)
set_crease(body, sill_crease, 0.8)

# ------------------------------------------------------------ Radaeler ausbohren (Boolean VOR Subsurf)
def wheel_cutter(x, y_sign, track):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=WHEEL_R + 0.055, depth=0.5,
        location=(x, y_sign * (track / 2), WHEEL_R), rotation=(math.pi / 2, 0, 0))
    ob = bpy.context.active_object
    ob.name = "cut_wheel"
    return ob

cutters = []
for idx, (x, track) in enumerate([(AXLE_F, TRACK_F), (AXLE_R, TRACK_R)]):
    for ys in (1, -1):
        cut = wheel_cutter(x, ys, track)
        cut.name = f"cut_wheel_{idx}_{'L' if ys>0 else 'R'}"
        cutters.append(cut)
bpy.context.view_layer.objects.active = body
body.select_set(True)
for i, cut in enumerate(cutters):
    mname = f"bool_{i}"
    m = body.modifiers.new(mname, "BOOLEAN")
    m.operation = "DIFFERENCE"; m.object = cut; m.solver = "EXACT"
# Boolean-Modifier stehen schon ganz oben (als erste hinzugefuegt); jetzt anwenden
for i in range(len(cutters)):
    bpy.ops.object.modifier_apply(modifier=f"bool_{i}")
for cut in cutters:
    bpy.data.objects.remove(cut, do_unlink=True)

print(json.dumps({"status": "wheel-arches-cut", "verts": len(body.data.vertices)}))

# Jetzt erst Solidify (nach dem Ausbohren). KEIN Subsurf: Subsurf 2 laesst
# die Box-Karosserie-catmull-clark-maessig schrumpfen, waehrend Raeder/Stoesstangen
# (ohne Subsurf) in entworfenen Positionen bleiben -> Raeder schweben ausserhalb.
# Die Querschnitte sind mit n=16 Punkten + round-Profil bereits gekruemt;
# shade_smooth macht die Kanten weich ohne globale Schrumpfung.
add_solidify(body, 0.02)
shade_smooth(body)

# ------------------------------------------------------------ Materialien
mat_paint = None
def _bsdf(mat):
    """Gibt den Principled-BSDF-Knoten zurueck und legt ihn ggf. an (Blender-5.x-sicher)."""
    nt = mat.node_tree
    node = None
    for n in nt.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            node = n; break
    if node is None:
        node = nt.nodes.new('ShaderNodeBsdfPrincipled')
        out = None
        for n in nt.nodes:
            if n.type == 'OUTPUT_MATERIAL':
                out = n; break
        if out is None:
            out = nt.nodes.new('ShaderNodeOutputMaterial')
        nt.links.new(node.outputs['BSDF'], out.inputs['Surface'])
    return node

def get_paint():
    global mat_paint
    if mat_paint is None:
        m = bpy.data.materials.new("Lack")
        m.use_nodes = True
        bsdf = _bsdf(m)
        bsdf.inputs["Base Color"].default_value = (0.55, 0.57, 0.60, 1)  # hellgrau/silber (Referenz)
        bsdf.inputs["Metallic"].default_value = 0.9
        bsdf.inputs["Roughness"].default_value = 0.25
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 1.0
        mat_paint = m
    return mat_paint

def simple_mat(name, color, metallic=0.0, roughness=0.5, alpha=1.0, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = _bsdf(m)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        try: m.blend_method = 'BLEND'
        except: pass
    if emission > 0:
        try:
            b.inputs["Emission Color"].default_value = (*color, 1)
            b.inputs["Emission Strength"].default_value = emission
        except: pass
    return m

mat_glass = simple_mat("Glas", (0.008, 0.010, 0.014), metallic=0.1, roughness=0.03, alpha=0.72)
mat_rubber = simple_mat("Reifen", (0.015, 0.015, 0.016), roughness=0.85)
mat_rim = simple_mat("Felge", (0.62, 0.63, 0.66), metallic=0.55, roughness=0.30)
mat_disc = simple_mat("Bremsscheibe", (0.28, 0.28, 0.30), metallic=0.8, roughness=0.45)
mat_chrome = simple_mat("Chrome", (0.9, 0.9, 0.92), metallic=1.0, roughness=0.08)
mat_black = simple_mat("Schwarz", (0.01, 0.01, 0.012), roughness=0.6)
mat_light_clear = simple_mat("Scheinwerfer", (0.85, 0.88, 0.92), metallic=0.1, roughness=0.05, alpha=0.4)
mat_light_red = simple_mat("Schlussleuchte", (0.5, 0.02, 0.02), roughness=0.15, emission=0.4)
mat_lamp = simple_mat("Lampe", (1.0, 0.95, 0.8), roughness=0.1, emission=1.2)

def assign_mat(ob, mat):
    ob.data.materials.clear()
    ob.data.materials.append(mat)

# ------------------------------------------------------------ Raeder (4, verlinkte Duplikate)
# Aufbau im lokalen Frame: Achse = lokale Z. Danach Objekt um X+90° drehen (Achse -> Welt-Y).
def build_wheel():
    parts = []
    # Reifen: Torus (offene Mitte -> Felge sichtbar), abgerundete Flanke
    bpy.ops.mesh.primitive_torus_add(major_radius=WHEEL_R-0.085, minor_radius=0.085,
        major_segments=48, minor_segments=24, location=(0,0,0))
    tire = bpy.context.active_object; tire.name = "tire"
    assign_mat(tire, mat_rubber); shade_smooth(tire); parts.append(tire)
    # Felgen-Rohr (Verbindung), leicht hinter der Flaeche
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=WHEEL_R-0.085, depth=0.10, location=(0,0,-0.02))
    barrel = bpy.context.active_object; barrel.name = "barrel"
    assign_mat(barrel, mat_rim); shade_smooth(barrel); parts.append(barrel)
    # Felge: 5 Speichen als flache, verbreiterte Balken in der Radalebene (lokales XY)
    spokes = []
    for i in range(5):
        ang = i * (2*math.pi/5)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0,0,0))
        sp = bpy.context.active_object
        # Speiche: lang radial (lokal X), breit in lokal Y, dünn in lokal Z (Axial)
        sp.scale = ((WHEEL_R-0.085), 0.045, 0.030)
        # radial verschieben + um lokale Z drehen
        sp.location = (math.cos(ang)*(WHEEL_R-0.085)*0.5, math.sin(ang)*(WHEEL_R-0.085)*0.5, 0.035)
        sp.rotation_euler = (0, 0, ang)
        spokes.append(sp)
    # Mittelnabe
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.055, depth=0.05, location=(0,0,0.045))
    hub = bpy.context.active_object; hub.name="hub"; assign_mat(hub, mat_rim); shade_smooth(hub); parts.append(hub)
    # Bremsscheibe (hinter der Felge, axial versetzt)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=WHEEL_R-0.12, depth=0.022, location=(0,0,-0.03))
    disc = bpy.context.active_object; disc.name="disc"; assign_mat(disc, mat_disc); shade_smooth(disc); parts.append(disc)
    # Speichen joinen
    bpy.ops.object.select_all(action='DESELECT')
    for sp in spokes: sp.select_set(True)
    bpy.context.view_layer.objects.active = spokes[0]
    bpy.ops.object.join()
    spoke_obj = bpy.context.active_object; assign_mat(spoke_obj, mat_rim); shade_smooth(spoke_obj)
    parts.append(spoke_obj)
    # Alle joinen
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    wheel = bpy.context.active_object; wheel.name = "Rad_vorne_links"
    # Lokale Z-Achse -> Welt-Y (Fahrzeugbreite): um X um 90° drehnen
    wheel.rotation_euler = (math.pi/2, 0, 0)
    return wheel

wheel_proto = build_wheel()
# Positionen: (Name, x, y, seite). Felgen zeigen nach AUSSEN:
#   links (y>0): lokale +Z -> Welt +Y  => Rotation (-90°,0,0)
#   rechts (y<0): lokale +Z -> Welt -Y => Rotation (+90°,0,0)
wheel_positions = [
    ("Rad_vorne_links",  AXLE_F,  TRACK_F/2,  1),
    ("Rad_vorne_rechts", AXLE_F, -TRACK_F/2, -1),
    ("Rad_hinten_links", AXLE_R,  TRACK_R/2,  1),
    ("Rad_hinten_rechts",AXLE_R, -TRACK_R/2, -1),
]
wheel_proto.location = (wheel_positions[0][1], wheel_positions[0][2], WHEEL_R)
wheel_proto.rotation_euler = (-math.pi/2 if wheel_positions[0][3] > 0 else math.pi/2, 0, 0)
for name, x, y, side in wheel_positions[1:]:
    dup = wheel_proto.copy()  # verlinkte Mesh-Daten (Effizienz)
    dup.name = name
    dup.location = (x, y, WHEEL_R)
    dup.rotation_euler = (-math.pi/2 if side > 0 else math.pi/2, 0, 0)
    C_WHEELS.objects.link(dup)
if wheel_proto.name not in [o.name for o in C_WHEELS.objects]:
    C_WHEELS.objects.link(wheel_proto)

# ------------------------------------------------------------ Glas direkt auf der Karosserie (pro Flaeche)
# Ersetzt fruehere flache Glas-Flaechen: Glas folgt der Karosserie-Oberflaeche.
hw = W/2
def assign_body_glass(ob):
    """Weist der Karosserie Glas-Material auf Fensterflaechen zu (Seiten, Windschutz, Heck)."""
    paint = get_paint()
    glass = mat_glass
    ob.data.materials.clear()
    ob.data.materials.append(paint)   # Slot 0: Lack
    ob.data.materials.append(glass)   # Slot 1: Glas
    me = ob.data
    for poly in me.polygons:
        c = poly.center
        x, y, z = c.x, c.y, c.z
        is_glass = False
        # Seitenfenster: aussen, zwischen Beltline und Dach, im Cabin-X-Bereich
        if 1.02 < z < 1.38 and abs(y) > 0.74 and -1.55 < x < 0.55:
            is_glass = True
        # Windschutzscheibe: front-abwaerts geneigt vor dem Dach
        elif 0.95 < z < 1.40 and 0.55 < x < 0.95:
            is_glass = True
        # Heckfenster: hinten ueber der Heckklappe
        elif 1.00 < z < 1.38 and -1.92 < x < -1.55:
            is_glass = True
        poly.material_index = 1 if is_glass else 0

assign_body_glass(body)

# ------------------------------------------------------------ Scheinwerferschluessel + Schlussleuchten
def headlight(ys):
    # Flaches, buendig eingebautes Leuchtmodul an der Front-Ecke (Facelift: twin round, clear)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(X_FRONT-0.10, ys*(hw-0.30), 0.80))
    ob = bpy.context.active_object; ob.name = f"Scheinwerfer_{'L' if ys>0 else 'R'}"
    ob.scale = (0.06, 0.32, 0.13)   # flach (weniger X-Tiefe), breit
    assign_mat(ob, mat_light_clear)
    # zwei runde Lampen, buendig (kaum hervorstehend)
    for k, off in enumerate([-0.10, 0.10]):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.055, depth=0.012,
            location=(X_FRONT-0.055, ys*(hw-0.30)+off*ys, 0.80), rotation=(0, math.pi/2, 0))
        lamp = bpy.context.active_object; lamp.name=f"Lampe_{k}"; assign_mat(lamp, mat_lamp); shade_smooth(lamp)
        lamp.parent = ob; lamp.matrix_parent_inverse = ob.matrix_world.inverted()
    return ob
hl_l = headlight(1); hl_r = headlight(-1)
C_LIGHTS.objects.link(hl_l); C_LIGHTS.objects.link(hl_r)

# ------------------------------------------------------------ Grille + vier Ringe (Audi-Signatur)
def grille_and_rings():
    # Dunkles Grille-Feld, buendig in die Front eingebettet
    bpy.ops.mesh.primitive_cube_add(size=1, location=(X_FRONT-0.045, 0, 0.74))
    g = bpy.context.active_object; g.name = "Grille"
    g.scale = (0.03, 0.62, 0.10)
    assign_mat(g, mat_black)
    bev = g.modifiers.new("bev", "BEVEL"); bev.width = 0.02; bev.segments = 3
    C_TRIM.objects.link(g)
    # VierChrome-Ringe, horizontal Reihe, groesser + leicht hervorstehend (Audi-Signatur)
    rings = []
    for i in range(4):
        xoff = (i - 1.5) * 0.135   # weiter auseinander
        bpy.ops.mesh.primitive_torus_add(major_radius=0.075, minor_radius=0.013,
            major_segments=32, minor_segments=12,
            location=(X_FRONT-0.015, xoff, 0.75), rotation=(0, math.pi/2, 0))
        r = bpy.context.active_object; r.name = f"Ring_{i}"
        assign_mat(r, mat_chrome); shade_smooth(r)
        rings.append(r)
    bpy.ops.object.select_all(action='DESELECT')
    for r in rings: r.select_set(True)
    bpy.context.view_layer.objects.active = rings[0]
    bpy.ops.object.join()
    ring_obj = bpy.context.active_object; ring_obj.name = "Kuehlergrille_Ringe"
    C_TRIM.objects.link(ring_obj)
    return g, ring_obj
grille_obj, rings_obj = grille_and_rings()

def taillight(ys):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(X_REAR+0.05, ys*(hw-0.20), 0.95))
    ob = bpy.context.active_object; ob.name = f"Schlussleuchte_{'L' if ys>0 else 'R'}"
    ob.scale = (0.06, 0.16, 0.28)
    assign_mat(ob, mat_light_red)
    return ob
tl_l = taillight(1); tl_r = taillight(-1)
C_LIGHTS.objects.link(tl_l); C_LIGHTS.objects.link(tl_r)

# ------------------------------------------------------------ Spiegel
for ys, tag in [(1,"links"),(-1,"rechts")]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.62, ys*(hw+0.06), 1.02))
    mir = bpy.context.active_object; mir.name = f"Spiegel_{tag}"
    mir.scale = (0.10, 0.16, 0.09)
    assign_mat(mir, mat_paint); bev = mir.modifiers.new("bev","BEVEL"); bev.width=0.02; bev.segments=3
    C_TRIM.objects.link(mir)

# ------------------------------------------------------------ Stoufsaenger vorne/hinten (eingebettet, karosseriefarbig)
def bumper(name, x, front):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, 0.40))
    ob = bpy.context.active_object; ob.name = name
    ob.scale = (0.14, hw-0.01, 0.26)   # ueberdeckt die UnterKante, wirkt eingebettet
    assign_mat(ob, get_paint())        # karosseriefarbig (wie die meisten 8L)
    bev = ob.modifiers.new("bev","BEVEL"); bev.width=0.06; bev.segments=4
    return ob
bf = bumper("Stossfaenger_vorne", X_FRONT-0.06, True)
br = bumper("Stossfaenger_hinten", X_REAR+0.06, False)
C_TRIM.objects.link(bf); C_TRIM.objects.link(br)

# ------------------------------------------------------------ Karosserie-Material (Lack+Glas) bereits via assign_body_glass gesetzt

# ------------------------------------------------------------ Speichern
os.makedirs(os.path.dirname(os.path.abspath(OUT_BLEND)), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(OUT_BLEND))
print(json.dumps({"status": "saved", "file": os.path.abspath(OUT_BLEND)}))