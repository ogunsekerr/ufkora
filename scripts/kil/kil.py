"""Ufkora kil parçaları: oyun sahnelerinin 3B modellerinde kullanılan ortak malzeme, şekil ve kişiler.
Yalnız görsel üretirken çalışır (Python 3.11, pip install bpy); site bu dosyaya bağlı değildir."""
import bpy, math, random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

RENK = dict(mavi='#2F6FD0', koyumavi='#1F4F9E', sari='#F4BC24', kirmizi='#E2513F', mor='#8453C6', yesil='#4FA357',
            koyuyesil='#1F6A4C', krem='#FBEBCB', ahsap='#B0703A', koyuahsap='#7C4726', metal='#C3C9CC', siyah='#2A211C')


def lin(h):
    h = h.lstrip('#')
    return [((c / 255 + .055) / 1.055) ** 2.4 if c / 255 > .04045 else c / 255 / 12.92 for c in (int(h[i:i + 2], 16) for i in (0, 2, 4))] + [1]


def sahne(w, h, saydam=True, ornek=48, gunes=1.0, ortam='#FFF1DD', ortam_guc=.55):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = ornek
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 5
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.film_transparent = saydam
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA' if saydam else 'RGB'
    s.render.image_settings.compression = 15
    dunya = bpy.data.worlds.new('d')
    s.world = dunya
    dunya.use_nodes = True
    b = dunya.node_tree.nodes['Background']
    b.inputs[0].default_value, b.inputs[1].default_value = lin(ortam), ortam_guc
    isik((-5, -7, 9), 6, 980 * gunes, '#FFF0D8')
    isik((7, -6, 4), 7, 170 * gunes, '#DCE9FF')
    return s


def isik(yer, boy, guc, renk, hedef=(0, 0, 0)):
    d = bpy.data.lights.new('i', 'AREA')
    d.size, d.energy, d.color = boy, guc, lin(renk)[:3]
    o = bpy.data.objects.new('i', d)
    o.location = yer
    o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def gun_isigi(guc, renk='#FFF0D8'):
    d = bpy.data.lights.new('g', 'SUN')
    d.energy, d.angle, d.color = guc, math.radians(12), lin(renk)[:3]
    o = bpy.data.objects.new('g', d)
    o.rotation_euler = (math.radians(48), 0, math.radians(-32))
    bpy.context.collection.objects.link(o)


def kamera(olcek, egim=12, hedef=(0, 0, 0)):
    """Dik izdüşüm: olcek görüntünün uzun kenarının dünya birimi, egim yukarıdan bakış açısı."""
    c = bpy.data.cameras.new('k')
    c.type, c.ortho_scale, c.clip_end = 'ORTHO', olcek, 200
    o = bpy.data.objects.new('k', c)
    e = math.radians(egim)
    o.location = Vector(hedef) + Vector((0, -math.cos(e), math.sin(e))) * 40
    o.rotation_euler = (math.radians(90) - e, 0, 0)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def yer_oran(n):
    """Dünya noktasının görüntüdeki yeri: soldan ve üstten 0–1."""
    bpy.context.view_layer.update()
    v = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, Vector(n))
    return round(v.x, 4), round(1 - v.y, 4)


def ciz(yol):
    bpy.context.scene.render.filepath = yol
    bpy.ops.render.render(write_still=True)


_m = {}


def kil(renk, mat=.62, doku=.35, metal=0, isik_ver=0):
    """Mat kil: ince parmak dokusu, hafif renk dalgası, yumuşak parıltı."""
    renk = RENK.get(renk, renk)
    k = (renk, mat, doku, metal, isik_ver)
    if k in _m:
        try:
            _m[k].name
            return _m[k]
        except ReferenceError:
            pass
    m = bpy.data.materials.new('kil')
    m.use_nodes = True
    t = m.node_tree
    p = t.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = mat
    p.inputs['Metallic'].default_value = metal
    if not metal:
        p.inputs['Subsurface Weight'].default_value = .12
        p.inputs['Subsurface Radius'].default_value = (.12, .06, .04)
        p.inputs['Coat Weight'].default_value = .08
        p.inputs['Coat Roughness'].default_value = .35
    if isik_ver:
        p.inputs['Emission Color'].default_value = lin(renk)
        p.inputs['Emission Strength'].default_value = isik_ver
    kor = t.nodes.new('ShaderNodeTexCoord')
    g = t.nodes.new('ShaderNodeTexNoise')
    g.inputs['Scale'].default_value, g.inputs['Detail'].default_value = 2.2, 3
    t.links.new(kor.outputs['Object'], g.inputs['Vector'])
    r = t.nodes.new('ShaderNodeHueSaturation')
    r.inputs['Color'].default_value = lin(renk)
    a = t.nodes.new('ShaderNodeMapRange')
    a.inputs['To Min'].default_value, a.inputs['To Max'].default_value = .84, 1.16
    t.links.new(g.outputs['Fac'], a.inputs['Value'])
    t.links.new(a.outputs['Result'], r.inputs['Value'])
    t.links.new(r.outputs['Color'], p.inputs['Base Color'])
    n = t.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 9, 6
    t.links.new(kor.outputs['Object'], n.inputs['Vector'])
    b = t.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = doku, .06
    t.links.new(n.outputs['Fac'], b.inputs['Height'])
    t.links.new(b.outputs['Normal'], p.inputs['Normal'])
    _m[k] = m
    return m


def _bitir(o, renk, yumru=0, kivrim=.12, bol=0, **kw):
    o.data.materials.append(renk if isinstance(renk, bpy.types.Material) else kil(renk, **kw))
    if kivrim:
        b = o.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method, b.angle_limit = kivrim, 5, 'ANGLE', math.radians(40)
    if yumru:
        s = o.modifiers.new('s', 'SUBSURF')
        s.subdivision_type, s.levels, s.render_levels = 'SIMPLE', bol, bol or 2
        x = bpy.data.textures.new('y', 'CLOUDS')
        x.noise_scale = .55
        d = o.modifiers.new('d', 'DISPLACE')
        d.texture, d.strength, d.texture_coords = x, yumru, 'GLOBAL'
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def kutu(boy, yer, renk, kivrim=.12, don=(0, 0, 0), yumru=.03, **kw):
    bpy.ops.mesh.primitive_cube_add(size=1, location=yer, rotation=[math.radians(a) for a in don])
    o = bpy.context.object
    o.scale = boy
    bpy.ops.object.transform_apply(location=False, rotation=False)
    return _bitir(o, renk, yumru, min(kivrim, min(boy) * .49), 3, **kw)


def top(r, yer, renk, olcek=(1, 1, 1), don=(0, 0, 0), yumru=0, **kw):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, radius=r, location=yer, rotation=[math.radians(a) for a in don])
    o = bpy.context.object
    o.scale = olcek
    return _bitir(o, renk, yumru, 0, 1, **kw)


def silindir(r, boy, yer, renk, don=(0, 0, 0), kivrim=.08, r2=None, kenar=64, yumru=0, **kw):
    bpy.ops.mesh.primitive_cone_add(vertices=kenar, radius1=r, radius2=r if r2 is None else r2, depth=boy, location=yer, rotation=[math.radians(a) for a in don])
    return _bitir(bpy.context.object, renk, yumru, min(kivrim, boy * .49), 1, **kw)


def halka(r, kalin, yer, renk, don=(0, 0, 0), olcek=(1, 1, 1), **kw):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=kalin, major_segments=72, minor_segments=20, location=yer, rotation=[math.radians(a) for a in don])
    o = bpy.context.object
    o.scale = olcek
    return _bitir(o, renk, 0, 0, **kw)


def boru(noktalar, kalin, renk, **kw):
    c = bpy.data.curves.new('c', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps, c.resolution_u = '3D', kalin, 6, True, 16
    s = c.splines.new('NURBS')
    s.points.add(len(noktalar) - 1)
    for p, n in zip(s.points, noktalar):
        p.co = (*n, 1)
    s.use_endpoint_u, s.order_u = True, min(4, len(noktalar))
    o = bpy.data.objects.new('c', c)
    bpy.context.collection.objects.link(o)
    c.materials.append(kil(renk, **kw))
    for u in (noktalar[0], noktalar[-1]):
        top(kalin, u, renk, **kw)
    return o


def levha(noktalar, kalin, yer, renk, don=(90, 0, 0), kivrim=.05, **kw):
    """Düz çokgeni kalınlaştırır; varsayılan duruş öne bakan levha."""
    me = bpy.data.meshes.new('l')
    n = len(noktalar)
    v = [(x, y, -kalin / 2) for x, y in noktalar] + [(x, y, kalin / 2) for x, y in noktalar]
    me.from_pydata(v, [], [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)])
    o = bpy.data.objects.new('l', me)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = yer, [math.radians(a) for a in don]
    o.data.materials.append(kil(renk, **kw))
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method = kivrim, 4, 'ANGLE'
    return o


def disli(r, yer, renk, dis=9, kalin=.3, delik='koyuahsap'):
    n = []
    for i in range(dis):
        for a, q in ((-.30, .80), (-.17, 1), (.17, 1), (.30, .80)):
            t = (i + a) / dis * math.tau
            n.append((math.cos(t) * r * q, math.sin(t) * r * q))
    levha(n, kalin, yer, renk, kivrim=r * .06)
    halka(r * .34, r * .1, (yer[0], yer[1] - kalin / 2, yer[2]), renk, don=(90, 0, 0))
    silindir(r * .3, .05, (yer[0], yer[1] - kalin / 2 - .02, yer[2]), delik, don=(90, 0, 0), kivrim=.01)


def cali(yer, r, renk='#3F8F4A', tohum=1):
    g = random.Random(tohum)
    top(r * .8, yer, renk, yumru=.12)
    for _ in range(16):
        a, b = g.uniform(0, math.tau), g.uniform(-.1, 1)
        top(r * g.uniform(.3, .45), (yer[0] + math.cos(a) * r * .75 * (1 - b * .4), yer[1] - abs(math.sin(a)) * r * .5, yer[2] + b * r * .7), renk, yumru=.08)


def kisi(ten='#E9B184', sac='#4A2C1B', giysi='mavi', model='kisa', yuz='mutlu', sapka=None, biyik=False, gozluk=False, onluk=None):
    """Kil büst. Baş merkezi (0,0,0), yarıçapı 1; gövde aşağı doğru uzar."""
    y = -.93
    top(1, (0, 0, 0), ten, (1, .95, 1.04), doku=.18)
    for s in (-1, 1):
        top(.2, (s * .99, .05, -.06), ten, (.6, .8, 1), doku=.18)
        top(.095, (s * .34, y + .03, .07), 'siyah', (1, .6, 1.25), mat=.25, doku=0)
        top(.03, (s * .34 - .03, y - .035, .13), '#FFFFFF', doku=0, isik_ver=.4)
        top(.15, (s * .56, y + .17, -.25), '#E58E70', (1, .22, .72), doku=.1)
        k = .42 if yuz == 'mutlu' else .38
        boru([(s * .20, y + .01, k + (0 if yuz == 'mutlu' else .12)), (s * .34, y, k + .06), (s * .49, y + .08, k)], .035, sac if model != 'yok' else '#6B4A33')
    top(.12, (0, y - .04, -.12), ten, (1, .9, .85), doku=.18)
    if yuz == 'mutlu':
        boru([(-.26, y + .06, -.34), (-.13, y - .02, -.47), (.13, y - .02, -.47), (.26, y + .06, -.34)], .04, '#8E2F27')
    else:
        boru([(-.2, y + .08, -.52), (-.1, y + .0, -.41), (.1, y + .0, -.41), (.2, y + .08, -.52)], .04, '#8E2F27')
    if biyik:
        for s in (-1, 1):
            top(.2, (s * .17, y - .03, -.27), sac, (1.15, .4, .5), don=(0, s * 14, 0))
    if gozluk:
        for s in (-1, 1):
            halka(.23, .03, (s * .34, y - .06, .07), '#7A2E24', don=(90, 0, 0), mat=.35)
        boru([(-.11, y - .07, .1), (0, y - .1, .13), (.11, y - .07, .1)], .028, '#7A2E24')
    if model != 'yok':
        top(1.06, (0, .2, .14), sac, (1.02, .95, 1.03), yumru=.05)
    if model == 'kisa':
        for i, x in enumerate((-.62, -.32, 0, .33, .62)):
            top(.3, (x, -.62 + abs(x) * .28, .78 - abs(x) * .22), sac, (1.05, .8, .62), don=(0, 18, 0), yumru=.03)
    elif model == 'uzun':
        for s in (-1, 1):
            top(.4, (s * .92, .1, -.55), sac, (.62, .8, 1.75), yumru=.05)
            top(.5, (s * .42, -.52, .74), sac, (1.05, .6, .5), don=(0, s * 28, 0), yumru=.03)
    elif model == 'topuz':
        top(.44, (0, .15, 1.36), sac, yumru=.05)
        for s in (-1, 1):
            top(.5, (s * .4, -.5, .76), sac, (1.1, .6, .46), don=(0, s * 26, 0), yumru=.03)
    elif model == 'kivircik':
        g = random.Random(4)
        for i in range(46):
            a, b = g.uniform(0, math.tau), g.uniform(.25, 1.35)
            x, yy, z = math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b)
            if yy < -.55 and z < .62:
                continue
            top(.27, (x * 1.08, yy * 1.0 + .08, z * 1.08 + .1), sac)
    elif model == 'kuyruk':
        for s in (-1, 1):
            top(.36, (s * 1.18, .15, .2), sac, (.85, .85, 1.25), don=(0, -s * 25, 0), yumru=.05)
            top(.12, (s * .98, .05, .5), 'sari')
            top(.5, (s * .4, -.5, .76), sac, (1.1, .6, .46), don=(0, s * 26, 0), yumru=.03)
    if sapka == 'asci':
        silindir(.86, .42, (0, .05, .92), '#FFF8EA', yumru=.02)
        for a in range(7):
            t = a / 7 * math.tau
            top(.5, (math.cos(t) * .52, math.sin(t) * .5 + .05, 1.42), '#FFF8EA', yumru=.03)
        top(.62, (0, .05, 1.55), '#FFF8EA')
    elif sapka == 'hasir':
        silindir(1.5, .1, (0, .05, .66), '#E8C478', don=(-6, 0, 0), kivrim=.05, yumru=.02)
        silindir(.86, .62, (0, .1, .98), '#E8C478', don=(-6, 0, 0), kivrim=.14)
        silindir(.89, .18, (0, .1, .8), 'kirmizi', don=(-6, 0, 0), kivrim=.03)
    elif sapka == 'kasket':
        top(1.12, (0, .12, .52), '#5B6B78', (1.02, 1.02, .62), yumru=.03)
        top(.72, (0, -.82, .56), '#4C5A66', (1, .62, .13), don=(10, 0, 0))
    elif sapka == 'fular':
        top(1.13, (0, .16, .2), 'mor', (1.02, .96, 1.02), yumru=.04)
        for x in (-.5, 0, .5):
            top(.1, (x, -.72 + abs(x) * .3, .86 - abs(x) * .2), 'krem')
    silindir(.34, .5, (0, .08, -1.12), ten, doku=.18)
    top(1, (0, .12, -2.1), giysi, (1.18, .66, 1), yumru=.03)
    for s in (-1, 1):
        top(.42, (s * 1.02, .02, -1.95), giysi, (.8, .85, 1.5), don=(0, -s * 14, 0), yumru=.03)
    halka(.4, .11, (0, -.02, -1.24), giysi, olcek=(1, .9, .8))
    if onluk:
        top(.9, (0, -.12, -2.2), onluk, (.8, .62, 1), yumru=.02)


def cerceve(w, h, iw, ih, r, ri, kalin, yer, renk, kay=0, **kw):
    """İçi boş yuvarlak köşeli çerçeve; kay iç boşluğu düşeyde kaydırır."""
    def yuvarlak(w, h, r, dy):
        return [(sx * (w / 2 - r) + math.cos(a) * r, sz * (h / 2 - r) + math.sin(a) * r + dy)
                for sx, sz, b in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in (math.radians(b + 90 * i / 10) for i in range(11))]
    d, i = yuvarlak(w, h, r, 0), yuvarlak(iw, ih, ri, kay)
    n = len(d)
    v = [(x, y, z) for y in (-kalin / 2, kalin / 2) for halka_ in (d, i) for x, z in halka_]
    f = []
    for k in range(n):
        m = (k + 1) % n
        f += [[k, m, n + m, n + k], [2 * n + m, 2 * n + k, 3 * n + k, 3 * n + m], [m, k, 2 * n + k, 2 * n + m], [n + k, n + m, 3 * n + m, 3 * n + k]]
    me = bpy.data.meshes.new('c')
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new('c', me)
    bpy.context.collection.objects.link(o)
    o.location = yer
    o.data.materials.append(kil(renk, **kw))
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method, b.angle_limit = .16, 5, 'ANGLE', math.radians(50)
    for p in me.polygons:
        p.use_smooth = True
    return o


def pide(yer=(0, 0, 0), w=9, d=2, tohum=3):
    g = random.Random(tohum)
    x, y, z = yer
    kutu((w, d, .55), (x, y, z), '#C97A2C', .27, yumru=.03)
    kutu((w - .28, d - .28, .5), (x, y, z + .12), '#E09A44', .24, yumru=.04)
    nx = round((w - .5) / .56)
    for i in range(nx):
        for j in range(3):
            px, py = x - (w - .5) / 2 + (i + .5) * (w - .5) / nx, y + (j - 1) * (d - .7) / 2
            top(.4, (px + g.uniform(-.05, .05), py * .97, z + .25), g.choice(('#F0B052', '#EBA647', '#E89C3C')), (1.05, 1.02, .42), doku=.5)
    for _ in range(int(w * 9)):
        top(.05, (x + g.uniform(-w / 2 + .3, w / 2 - .3), y + g.uniform(-d / 2 + .3, d / 2 - .3), z + .47), '#FFF3D0', (1.5, .8, .6), don=(0, 0, g.uniform(0, 180)), doku=0)

