"""Sculpts the landing page's clay parts. Runs headless in Blender 5.

  blender -b --factory-startup -P sculpt.py -- OUT_DIR [render]

Writes clay-parts.bin.gz (meshes for src/scene/parts.ts) and, with "render", a Cycles still.
Parts use the web scene's axes: x right, y up, z towards the viewer.
"""
import gzip, json, math, os, sys
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector, noise
from mathutils.kdtree import KDTree

args = sys.argv[sys.argv.index('--') + 1:]
OUT = args[0]
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = {}


def link(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def apply(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear()
    ob.data = me


def outline(points, corner):
    """Cuts each corner with a short curve."""
    at = [Vector(p) for p in points]
    out = []
    for i, p in enumerate(at):
        a, b = at[i - 1], at[(i + 1) % len(at)]
        r = corner[i] if isinstance(corner, (list, tuple)) else corner
        ca = min(r, (a - p).length / 2.1)
        cb = min(r, (b - p).length / 2.1)
        s, e = p + (a - p).normalized() * ca, p + (b - p).normalized() * cb
        for k in range(7):
            t = k / 6
            out.append((1 - t) ** 2 * s + 2 * t * (1 - t) * p + t * t * e)
    return out


def slab(name, points, corner, depth, roll):
    """A cut sheet: flat front, upright sides, small rolled edge. Back at z = 0."""
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((p.x, p.y, 0)) for p in outline(points, corner)])
    if face.normal.z > 0:
        face.normal_flip()
    top = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, vec=(0, 0, depth), verts=[v for v in top['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = link(name, bm)
    m = ob.modifiers.new('roll', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit = roll, 4, 'ANGLE', math.radians(60)
    apply(ob)
    return ob


def box(w, h):
    return [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]


def balls(name, chains):
    """Rolls of clay: overlapping balls along each path, fused later by the remesh."""
    bm = bmesh.new()
    for chain in chains:
        for (p, r), (q, s) in zip(chain, chain[1:]):
            p, q = Vector(p), Vector(q)
            steps = max(2, int((q - p).length / (min(r, s) * 0.18)))
            for k in range(steps + 1):
                t = k / steps
                rad = r + (s - r) * t
                bmesh.ops.create_icosphere(bm, subdivisions=3, radius=rad, matrix=Matrix.Translation(p.lerp(q, t)))
    return link(name, bm)


def finish(ob, voxel, faces, lump=0.012, scale=1.0, smooth=3, seed=0, carve=None):
    m = ob.modifiers.new('fuse', 'REMESH')
    m.mode, m.voxel_size = 'VOXEL', voxel
    m = ob.modifiers.new('soften', 'SMOOTH')
    m.factor, m.iterations = 0.5, smooth
    apply(ob)
    me = ob.data
    off = Vector((seed * 7.3, seed * 3.1, seed * 5.7))
    normals = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, normals):
        p = v.co / scale + off
        # Broad pushes of the palm, then thumb marks that only press in, then a dragged smear.
        push = noise.noise(p * 1.3) * 1.0
        thumb = noise.noise(p * 3.4 + Vector((9, 2, 4)))
        smear = noise.noise(Vector((p.x * 3 + p.y * 2, p.y * 11, p.z * 9)))
        d = lump * scale * (push + min(0.0, thumb + 0.12) * 1.5 + smear * 0.22)
        if carve:
            d += carve(v.co)
        v.co += n * d
    me.update()
    high = [(v.co.copy(), v.normal.copy()) for v in me.vertices]
    tree = KDTree(len(high))
    for i, (co, _) in enumerate(high):
        tree.insert(co, i)
    tree.balance()
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    if tris > faces:
        m = ob.modifiers.new('fewer', 'DECIMATE')
        m.ratio, m.use_collapse_triangulate = faces / tris, True
        apply(ob)
    ob.data.shade_smooth()
    # Low-poly surface, high-poly shading.
    soft = []
    for v in ob.data.vertices:
        n = Vector()
        for _, i, dist in tree.find_n(v.co, 6):
            n += high[i][1] / (dist + 1e-4)
        soft.append(n.normalized())
    parts[ob.name] = (ob, soft)
    return ob


# --- Email blocks. Resized in the browser, so corners stay within 0.2 of the edge.
for i, (name, w, h, d, f) in enumerate([
    ('strip', 3.0, 0.62, 0.3, 2600), ('strip2', 3.0, 0.5, 0.3, 2600), ('panel', 3.0, 1.35, 0.3, 3200),
    ('panel2', 3.0, 1.12, 0.3, 3200), ('pill', 1.9, 0.5, 0.3, 2000), ('sheet', 3.3, 4.75, 0.34, 3600),
]):
    k = 0.012
    pts = [(x + noise.noise(Vector((x, y, i))) * k * 3, y + noise.noise(Vector((y, x, i + 9))) * k * 3) for x, y in box(w, h)]
    ob = slab(name, pts, [0.15, 0.19, 0.14, 0.18], d, 0.055)
    finish(ob, 0.016 if name != 'sheet' else 0.022, f, lump=0.013, seed=i + 1, smooth=2)

# --- Picture relief.
finish(slab('hills', [(-1.05, 0), (1.05, 0), (0.5, 0.56), (0.2, 0.33), (-0.42, 0.92)], [0.16, 0.14, 0.15, 0.1, 0.17], 0.17, 0.04), 0.014, 2000, lump=0.012, seed=8, smooth=2)
disc = [(math.cos(a) * 0.23, math.sin(a) * 0.23) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)]
finish(slab('disc', disc, 0.02, 0.13, 0.035), 0.012, 900, lump=0.012, seed=9, smooth=2)

# --- Envelope.
X, Y = 1.65, 1.075
finish(slab('pocket', [(-X, -Y), (X, -Y), (X, Y), (0, -0.16), (-X, Y)], [0.16, 0.19, 0.09, 0.2, 0.09], 0.3, 0.06), 0.018, 3200, lump=0.014, seed=11, smooth=2)
finish(slab('flap', [(-X, 0.03), (0, -1.5), (X, 0.03)], [0.12, 0.26, 0.12], 0.24, 0.055), 0.018, 2200, lump=0.014, seed=12, smooth=2)

# --- Props. Each stands on y = 0.
def cube(name, sx, sy, sz, roll, cy):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((0, cy, 0)) @ Matrix.Diagonal((sx, sy, sz, 1)))
    ob = link(name, bm)
    m = ob.modifiers.new('roll', 'BEVEL')
    m.width, m.segments = roll, 5
    apply(ob)
    return ob


finish(cube('block', 1.12, 0.86, 0.98, 0.12, 0.43), 0.018, 2600, lump=0.02, seed=20)
finish(balls('ball', [[((0, 0.3, 0), 0.3), ((0, 0.301, 0), 0.3)]]), 0.016, 1400, lump=0.009, seed=21)

arch = [((-0.62, -0.3, 0), 0.29), ((-0.62, 0.5, 0), 0.285)]
arch += [((math.cos(a) * 0.62, 0.5 + math.sin(a) * 0.64, 0), 0.28) for a in np.linspace(math.pi, 0, 17)[1:-1]]
arch += [((0.62, 0.5, 0), 0.285), ((0.62, -0.3, 0), 0.29)]
ob = balls('arch', [arch])
cut = cube('cut', 4, 2, 4, 0.0001, -1.0)
m = ob.modifiers.new('fuse', 'REMESH'); m.mode, m.voxel_size = 'VOXEL', 0.02
m = ob.modifiers.new('foot', 'BOOLEAN'); m.operation, m.object, m.solver = 'DIFFERENCE', cut, 'EXACT'
apply(ob)
finish(ob, 0.018, 3200, lump=0.017, seed=22)
bpy.data.objects.remove(cut)


def stadium(w, h, n=14):
    r = h / 2
    right = [(w / 2 - r + math.cos(a) * r, math.sin(a) * r) for a in np.linspace(-math.pi / 2, math.pi / 2, n)]
    return right + [(-x, -y) for x, y in right]


ob = slab('toggle', stadium(1.72, 0.82), 0.01, 0.42, 0.07)
hole = slab('hole', stadium(1.36, 0.5), 0.01, 0.5, 0.02)
hole.location.z = 0.23
bpy.context.view_layer.update()
m = ob.modifiers.new('dish', 'BOOLEAN'); m.operation, m.object, m.solver = 'DIFFERENCE', hole, 'EXACT'
apply(ob)
bpy.data.objects.remove(hole)
finish(ob, 0.013, 3400, lump=0.013, seed=23, smooth=4)
knob = [(math.cos(a) * 0.285, math.sin(a) * 0.285) for a in np.linspace(0, 2 * math.pi, 32, endpoint=False)]
finish(slab('knob', knob, 0.02, 0.25, 0.045), 0.013, 1200, lump=0.013, seed=24)


def leaf(name, seed):
    """A flattened teardrop with a pressed midrib."""
    bm = bmesh.new()
    rows, ring = 40, 32
    grid = []
    for i in range(1, rows):
        t = (1 - math.cos(i / rows * math.pi)) / 2
        w = 0.05 + 0.2 * math.sin(min(1, t / 0.7) * math.pi / 2) ** 1.8
        w *= math.sqrt(max(0, 1 - ((t - 0.7) / 0.3) ** 2)) if t > 0.7 else 1
        grid.append([bm.verts.new((math.cos(a) * w, t * 1.2, math.sin(a) * (0.05 + w * 0.42))) for a in np.linspace(0, 2 * math.pi, ring, endpoint=False)])
    for a, b in zip(grid, grid[1:]):
        for k in range(ring):
            bm.faces.new((a[k], a[(k + 1) % ring], b[(k + 1) % ring], b[k]))
    bm.faces.new(grid[0]); bm.faces.new(grid[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    rib = lambda c: -0.02 * math.exp(-(c.x / 0.022) ** 2) * (1 if c.z > 0 else 0) * min(1, max(0, (0.98 - c.y) * 3))
    return finish(link(name, bm), 0.012, 1500, lump=0.013, seed=seed, carve=rib)


leaf('leaf', 25)

# One continuous body, as if pinched from a single lump. Hips rest at y = 0, on the block's front edge.
body = [[((0, 0.12, 0), 0.19), ((0, 0.3, 0), 0.175), ((0, 0.47, 0), 0.125), ((0, 0.55, 0), 0.075)]]
for s in (-1, 1):
    body.append([((s * 0.1, 0.47, 0), 0.085), ((s * 0.215, 0.33, 0.0), 0.08), ((s * 0.27, 0.16, 0.05), 0.075), ((s * 0.28, 0.06, 0.08), 0.078)])
    body.append([((s * 0.09, 0.1, 0.05), 0.12), ((s * 0.125, 0.115, 0.3), 0.105), ((s * 0.13, 0.03, 0.42), 0.1), ((s * 0.14, -0.27, 0.45), 0.085), ((s * 0.145, -0.31, 0.5), 0.088), ((s * 0.145, -0.325, 0.55), 0.08)])
finish(balls('body', body), 0.012, 4200, lump=0.009, seed=30, smooth=5)
finish(balls('head', [[((0, 0, 0), 0.175), ((0, 0.004, 0), 0.175)]]), 0.012, 900, lump=0.007, seed=31)

# --- Pack: 4-byte header size, JSON header, then int16 positions, int8 normals, uint16 indices per part.
header, blob = {}, bytearray()
for name, (ob, soft) in parts.items():
    me = ob.data
    me.calc_loop_triangles()
    co = np.array([v.co[:] for v in me.vertices], dtype=np.float32)
    size = float(np.abs(co).max())
    normal = np.zeros((len(co), 4), dtype=np.int8)
    normal[:, :3] = np.round(np.array([n[:] for n in soft]) * 127)
    pos = np.zeros((len(co), 4), dtype=np.int16)
    pos[:, :3] = np.round(co / size * 32767)
    index = np.array([t.vertices[:] for t in me.loop_triangles], dtype=np.uint16).ravel()
    header[name] = {'at': len(blob), 'verts': len(co), 'index': len(index), 'size': round(size, 6), 'min': [round(float(x), 4) for x in co.min(0)], 'max': [round(float(x), 4) for x in co.max(0)]}
    blob += pos.tobytes() + normal.tobytes() + index.tobytes()
    blob += b'\0' * (-len(blob) % 4)
    print('TRIANGLES', name, len(index) // 3, 'verts', len(co))
head = json.dumps(header, separators=(',', ':')).encode()
head += b' ' * (-len(head) % 4)
with open(os.path.join(OUT, 'clay-parts.bin.gz'), 'wb') as f:
    f.write(gzip.compress(len(head).to_bytes(4, 'little') + head + blob, 9))
print('TRIANGLES bytes', len(blob))

if 'render' not in args:
    sys.exit(0)

# --- Still, arranged like the reference picture.
def rgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c < 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v]


def clay(name, h):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*rgb(h), 1)
    b.inputs['Roughness'].default_value = 0.82
    b.inputs['Specular IOR Level'].default_value = 0.25
    b.inputs['Subsurface Weight'].default_value = 0.08
    b.inputs['Subsurface Scale'].default_value = 0.04
    co = n.new('ShaderNodeTexCoord')
    last = None
    for sc, st, di in ((7, 0.25, 0.05), (55, 0.12, 0.012)):
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = 5
        l.new(co.outputs['Object'], t.inputs['Vector'])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = st; bu.inputs['Distance'].default_value = di
        l.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0], bu.inputs['Height'])
        if last: l.new(last.outputs['Normal'], bu.inputs['Normal'])
        last = bu
    l.new(last.outputs['Normal'], b.inputs['Normal'])
    return m


mats = {k: clay(k, v) for k, v in dict(yellow='E6B93F', blue='6076BE', green='7C9E78', coral='CB6245', orange='E07B40', cream='EBDCC4', peach='F0BC93').items()}
UP = Matrix.Rotation(math.pi / 2, 4, 'X')
for ob, _ in parts.values():
    ob.hide_render = True


def put(name, mat, x, y, z, turn=0.0, size=1.0, tip=None):
    ob = parts[name][0].copy()
    ob.data = ob.data.copy()
    ob.data.materials.clear(); ob.data.materials.append(mats[mat])
    ob.hide_render = False
    bpy.context.collection.objects.link(ob)
    ob.matrix_world = UP @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, 'Y') @ (tip or Matrix()) @ Matrix.Scale(size, 4)


T, R = Matrix.Translation, Matrix.Rotation
put('block', 'green', -2.3, 0, 0.4, 0.3)
for lean, size, z in ((1.0, 0.95, -0.1), (0.5, 1.2, -0.18), (-0.1, 1.35, -0.25)):
    put('leaf', 'green', -2.6, 0.5, z, 0, size, R(lean, 4, 'Z'))
put('body', 'coral', -2.05, 0.84, 0.55, 0.35)
put('head', 'orange', -2.05, 1.55, 0.56)
put('panel', 'yellow', 0, 1.0, -0.4, 0, 1, Matrix.Diagonal((0.8, 1.55, 1.5, 1)))
put('hills', 'blue', -0.1, 0.5, 0.02, 0, 0.86)
put('disc', 'coral', 0.6, 1.5, 0.02, 0, 1.15)
put('arch', 'green', 2.3, 0, -0.3, -0.15)
put('ball', 'orange', 3.15, 0, 0.35)
put('toggle', 'coral', 2.0, 0.42, 1.2, -0.1)
put('knob', 'cream', 2.36, 0.42, 1.44, -0.1)
put('pill', 'blue', -0.1, 0.0, 1.75, 0, 1, T((0, 0.0, 0)) @ R(-math.pi / 2, 4, 'X'))

bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=200)
floor = link('floor', bm)
floor.data.materials.append(mats['peach'])
sc = bpy.context.scene
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (*rgb('F6CDAA'), 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
for loc, size, power in (((-5, -5, 6.5), 3.5, 620), ((5, -6, 4), 6, 120)):
    ld = bpy.data.lights.new('l', 'AREA'); ld.size, ld.energy, ld.color = size, power, (1, 0.94, 0.86)
    lo = bpy.data.objects.new('l', ld); bpy.context.collection.objects.link(lo)
    lo.location = loc; lo.rotation_euler = (Vector((0, 0, 0.5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
cd = bpy.data.cameras.new('c'); cd.lens = 62
cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam)
cam.location = (0, -11.5, 3.6); cam.rotation_euler = (Vector((0.15, 0, 0.85)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.camera = cam
sc.render.engine = 'CYCLES'
pref = bpy.context.preferences.addons['cycles'].preferences
pref.compute_device_type = 'OPTIX'; pref.get_devices()
for dev in pref.devices: dev.use = dev.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.samples = 160; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x, sc.render.resolution_y = 1400, 934
sc.render.filepath = os.path.join(OUT, 'still.png')
bpy.ops.render.render(write_still=True)
