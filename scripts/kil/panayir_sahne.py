"""Panayır Müfettişi görselleri. Kullanım: python panayir_sahne.py CIKTI_KLASORU [parça ...]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kil import *

CIK, SEC = sys.argv[1], sys.argv[2:]
YER = {}


def cadir(x, y, r, h, a='kirmizi', b='krem', n=12):
    """Konik panayır çadırı."""
    for i in range(n):
        t0, t1 = i / n * math.tau, (i + 1) / n * math.tau
        me = bpy.data.meshes.new('d')
        p = [(math.cos(t) * r, math.sin(t) * r) for t in (t0, t1)]
        me.from_pydata([(0, 0, h), (*p[0], h * .52), (*p[1], h * .52), (p[1][0] * .9, p[1][1] * .9, 0), (p[0][0] * .9, p[0][1] * .9, 0)], [], [[0, 1, 2], [1, 4, 3, 2]])
        o = bpy.data.objects.new('d', me)
        bpy.context.collection.objects.link(o)
        o.location = (x, y, 0)
        o.data.materials.append(kil(a if i % 2 else b))
        q = ((t0 + t1) / 2)
        top(r * .27, (x + math.cos(q) * r * .97, y + math.sin(q) * r * .97, h * .52), a if i % 2 else b, (1, 1, .7))
    top(r * .1, (x, y, h * 1.02), 'sari')
    boru([(x, y, h), (x, y, h * 1.25)], .04, 'ahsap')
    levha([(0, 0), (.75, .22), (0, .45)], .06, (x, y, h * 1.12), 'sari', kivrim=.02)


def bayraklar(x0, x1, z, sark, y, n, bas=0):
    p = lambda t: (x0 + (x1 - x0) * t, y, z - sark * 4 * t * (1 - t))
    boru([p(i / 8) for i in range(9)], .035, 'krem')
    for i in range(n):
        a, _, c = p((i + .5) / n)
        levha([(-.34, 0), (.34, 0), (0, -.78)], .07, (a, y, c), ('kirmizi', 'sari', 'mavi', 'mor', 'yesil')[(i + bas) % 5], kivrim=.03)


def alan():
    sahne(1360, 620, False, 24, .35, '#EAF6FF', .75)
    gun_isigi(2.6)
    kamera(24, 7, (0, 0, 3.2))
    kutu((60, .2, 40), (0, 22, 5), '#9ED6E0', .01, yumru=0, doku=.12, isik_ver=.35)
    kutu((60, 60, 1), (0, -8, -.5), '#7DB65A', .02, yumru=0)
    for x, r, c in ((-9, 6, '#4E9A6B'), (0, 7.5, '#5DAA72'), (9, 6.4, '#458C63')):
        top(r, (x, 14, -2.6), c, (1.35, .5, 1), yumru=.08)
    for x, z, s in ((-7, 8.4, 1), (4.5, 9, .85), (9.6, 7.6, .9)):
        for dx, r in ((-.9, .6), (0, .85), (.95, .55)):
            top(r * s, (x + dx * s, 16, z), '#FFF6E4', (1, .6, .85), yumru=.04)
    cadir(-8.4, 7, 2.3, 5.2)
    cadir(8.6, 7.5, 2.5, 5.4, 'mavi', 'krem')
    cadir(4.7, 10, 1.6, 3.9, 'mor', 'sari')
    # dönme dolap
    dx, dz = -3.9, 5.2
    halka(2.5, .13, (dx, 11, dz), 'kirmizi', don=(90, 0, 0))
    for i in range(8):
        t = i / 8 * math.tau
        x, z = dx + math.cos(t) * 2.5, dz + math.sin(t) * 2.5
        boru([(dx, 11, dz), (x, 11, z)], .07, 'krem')
        top(.42, (x, 10.7, z - .25), ('sari', 'mavi', 'mor', 'yesil')[i % 4], (1, .8, .85))
    for s in (-1, 1):
        boru([(dx, 11.2, dz), (dx + s * 1.5, 11.2, 0)], .15, 'ahsap')
    top(.35, (dx, 10.7, dz), 'sari')
    # çit ve çalı
    for i in range(23):
        kutu((.42, .16, 1.15), (-13.2 + i * 1.2, 4.6, .55), 'ahsap', .08)
    kutu((30, .12, .2), (0, 4.75, .78), 'koyuahsap', .05)
    for x, r, t in ((-11, 1.1, 1), (11.2, 1.2, 2), (-6.3, .7, 3), (6.6, .75, 4)):
        cali((x, 3.4, .3), r, tohum=t)
    for x in (-11.3, 11.4):
        silindir(.16, 9, (x, 2.5, 4.2), 'ahsap', kivrim=.05)
    bayraklar(-11.3, 0, 8.2, 1.0, 2.5, 11)
    bayraklar(0, 11.4, 8.2, 1.0, 2.5, 11, 3)
    YER['zemin'] = yer_oran((0, 3, 0))[1]
    ciz(f'{CIK}/alan.png')


# Tezgâh iki katman: satıcı arka ile ön arasında durur.
def tezgah():
    for on in (0, 1):
        sahne(1100, 640, True, 40)
        kamera(12.4, 8, (0, 0, 3.45))
        if not on:
            kutu((10.3, .3, 5.6), (0, 1.6, 3.2), '#174C3D', .05, yumru=0)
            for i in range(17):
                silindir(.32, 5.5, (-4.9 + i * .61, 1.35, 3.2), '#1F6350', kivrim=.02)
            for x in (-5.05, 5.05):
                silindir(.2, 6, (x, 1.2, 3), 'ahsap', kivrim=.05)
        else:
            for x in (-5.35, 5.35):
                silindir(.24, 5.2, (x, -1, 2.6), 'ahsap', kivrim=.06, yumru=.02)
            kutu((11.6, 2, .34), (0, -.7, 1.9), '#C98A4E', .13, yumru=.03)
            for i in range(11):
                kutu((1.02, .3, 1.75), (-5.1 + i * 1.02, -1.35, .87), 'kirmizi' if i % 2 == 0 else 'krem', .1)
            kutu((5.4, .3, 1.15), (0, -1.65, .95), 'ahsap', .2)
            kutu((5, .2, .82), (0, -1.78, .95), '#FFF1D4', .14)
            n = 11
            for i in range(n):
                x, c = -5.35 + (i + .5) * 10.7 / n, 'kirmizi' if i % 2 == 0 else 'krem'
                kutu((10.7 / n + .01, 3.1, .22), (x, -.6, 5.9), c, .06, don=(24, 0, 0))
                top(.5, (x, -2.0, 5.22), c, (.97, .3, .95))
            for i in range(12):
                top(.13, (-5.35 + i * 10.7 / 11, -2.35, 5.5), '#FFE08A', isik_ver=1.2, doku=0)
            YER.update(levha=[*yer_oran((-2.4, -1.9, 1.32)), *yer_oran((2.4, -1.9, .58))], ustu=yer_oran((0, -.9, 2.08))[1], tente=yer_oran((0, -2.1, 4.8))[1])
        ciz(f'{CIK}/tezgah{on}.png')


def paralar():
    for ad, a, b, m in (('bakir', '#D98841', '#8A4A1E', .15), ('gumus', '#D5DBE0', '#66717B', .15)):
        for i in range(16):
            sahne(220, 220, True, 24)
            kamera(2.5, 0)
            silindir(1.08, .24, (0, 0, 0), a, don=(90, 0, 0), kivrim=.08, metal=m, mat=.42)
            for s in (-1, 1):
                halka(.88, .05, (0, s * .12, 0), a, don=(90, 0, 0), metal=m, mat=.42)
            levha([(-.42, .5), (.42, .5), (.42, .26), (.14, .26), (.14, -.5), (-.14, -.5), (-.14, .26), (-.42, .26)], .14, (0, -.13, 0), b, kivrim=.03)
            levha([(-.46, .5), (-.17, .5), (0, .16), (.17, .5), (.46, .5), (.14, -.06), (.14, -.5), (-.14, -.5), (-.14, -.06)], .14, (0, .13, 0), b, don=(-90, 0, 0), kivrim=.03)
            kok = bpy.data.objects.new('k', None)
            bpy.context.collection.objects.link(kok)
            for o in list(bpy.data.objects):
                if o.type in ('MESH', 'FONT', 'CURVE'):
                    o.parent = kok
            kok.rotation_euler = (math.radians(i * 22.5), 0, 0)
            ciz(f'{CIK}/{ad}{i:02d}.png')


NOKTA = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)],
         5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}


def zarlar():
    for ad, c in (('kirmizi', 'kirmizi'), ('mavi', 'mavi'), ('mor', 'mor')):
        for v in range(1, 7):
            sahne(240, 240, True, 24)
            kamera(2.75, 77)
            kutu((2, 2, 2), (0, 0, 0), c, .34, yumru=.01, mat=.45)
            on = {1: 2, 2: 4, 3: 5, 4: 1, 5: 6, 6: 3}[v]
            for x, y in NOKTA[v]:
                top(.19, (x * .52, y * .52, .98), '#FFF8EA', (1, 1, .35), doku=.05)
            for x, z in NOKTA[on]:
                top(.19, (x * .52, -.98, z * .52), '#FFF8EA', (1, .35, 1), doku=.05)
            ciz(f'{CIK}/zar-{ad}{v}.png')


def cark():
    # disk: beyaz kil, renkler oyunda çarpılarak boyanır. kasa: halka, ayak, ibre.
    sahne(440, 440, True, 32)
    kamera(4.1, 0)
    silindir(2.02, .2, (0, 0, 0), '#FFFFFF', don=(90, 0, 0), kivrim=.03, doku=.6)
    ciz(f'{CIK}/disk.png')
    sahne(560, 640, True, 40)
    kamera(6.2, 0, (0, 0, -.35))
    halka(2.12, .23, (0, 0, 0), 'ahsap', don=(90, 0, 0))
    for i in range(12):
        t = i / 12 * math.tau
        top(.09, (math.cos(t) * 2.12, -.2, math.sin(t) * 2.12), 'krem')
    top(.24, (0, -.3, 0), 'krem', (1, .7, 1))
    for s in (-1, 1):
        kutu((.42, .5, 1.5), (s * 1.62, .35, -2.45), 'koyuahsap', .12, don=(0, -s * 24, 0))
    kutu((4.5, .9, .36), (0, .2, -3.18), 'ahsap', .13)
    levha([(-.34, .5), (.34, .5), (.34, .1), (0, -.55), (-.34, .1)], .2, (0, -.4, 2.35), 'kirmizi', kivrim=.08)
    top(.11, (0, -.55, 2.62), 'sari')
    YER['mil'] = yer_oran((0, 0, 0))
    YER['yaricap'] = 2 / 6.2
    ciz(f'{CIK}/kasa.png')


def jeton():
    sahne(120, 120, True, 32)
    kamera(2.5, 0)
    silindir(1.05, .3, (0, 0, 0), 'sari', don=(90, 0, 0), kivrim=.1)
    halka(.78, .07, (0, -.15, 0), '#FFD95A', don=(90, 0, 0))
    levha([(math.cos(math.pi / 2 + i * math.pi / 5) * (.5 if i % 2 == 0 else .22), math.sin(math.pi / 2 + i * math.pi / 5) * (.5 if i % 2 == 0 else .22)) for i in range(10)], .12, (0, -.17, 0), '#C98A12', kivrim=.03)
    ciz(f'{CIK}/jeton.png')
    sahne(240, 110, True, 32)
    kamera(2.6, 30)
    kutu((2.3, .7, .22), (0, 0, 0), 'metal', .09, metal=.3, mat=.4)
    halka(.34, .08, (0, .25, .12), 'metal', don=(60, 0, 0), metal=.3, mat=.4)
    ciz(f'{CIK}/kiskac.png')


SATICI = [dict(model='kisa', giysi='yesil', sac='#5B3A22', sapka='kasket', biyik=True), dict(model='uzun', giysi='sari', sac='#3A2117', ten='#D79B6C', sapka='fular'),
          dict(model='kivircik', giysi='mavi', sac='#2A1A12', ten='#A9683F', gozluk=True), dict(model='kisa', giysi='mor', sac='#C9C2B8', sapka='hasir', biyik=True, ten='#F1C29A'),
          dict(model='topuz', giysi='#35A7A0', sac='#8A4A22', ten='#F3CBA6'), dict(model='kisa', giysi='koyuyesil', sac='#241712', biyik=True, gozluk=True, ten='#C98A5B')]


def saticilar():
    for i, k in enumerate(SATICI):
        for y in ('mutlu', 'uzgun'):
            sahne(270, 320, True, 28)
            kamera(4.5, 6, (0, 0, -.32))
            kisi(**k, yuz=y)
            ciz(f'{CIK}/s{i}{y[0]}.png')


for f in (alan, tezgah, paralar, zarlar, cark, jeton, saticilar):
    if not SEC or f.__name__ in SEC:
        f()
print('YER', json.dumps(YER))
