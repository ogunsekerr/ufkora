"""Paylaşım Makinesi görselleri. Kullanım: python pide_sahne.py CIKTI_KLASORU [parça ...]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kil import *

CIK, SEC = sys.argv[1], sys.argv[2:]
YER = {}


def firin():
    sahne(1360, 850, False, 24, 1.05)
    kamera(20, 9, (0, 0, 0))
    gun_isigi(.9)
    kutu((26, .5, 16), (0, 3, 0), '#7FB29A', .05, yumru=0)
    # çini kuşak
    for i in range(20):
        for j in range(3):
            kutu((1.12, .16, 1.12), (-11.4 + i * 1.2, 2.7, .75 + j * 1.2), '#CFD9BC' if (i + j) % 2 else '#6BA890', .08, yumru=.02)
    kutu((26, .5, .22), (0, 2.6, 3.95), 'ahsap', .08)
    # raf ve ekmekler
    for s, x in ((1, -7.6), (2, 7.6)):
        kutu((4.6, 1.3, .26), (x, 2.1, 4.35), 'ahsap', .09)
        if s == 1:
            for i in range(3):
                top(.62, (x - 1.4 + i * 1.35, 1.9, 4.85), '#D98F3E', (1, .8, .72), yumru=.04)
                boru([(x - 1.7 + i * 1.35, 1.42, 5.02), (x - 1.4 + i * 1.35, 1.32, 5.15), (x - 1.1 + i * 1.35, 1.42, 5.02)], .05, '#FBE3B0')
        else:
            for i, c in enumerate(('kirmizi', 'sari', 'mavi')):
                silindir(.46, .95, (x - 1.4 + i * 1.35, 1.9, 4.95), c, kivrim=.14)
                silindir(.4, .24, (x - 1.4 + i * 1.35, 1.9, 5.52), 'krem', kivrim=.09)
    # tezgâh
    kutu((26, 4.4, .55), (0, 1, -.35), '#C98A4E', .16, yumru=.04)
    kutu((26, 3.6, 9), (0, 1.2, -5.2), '#8A5230', .05)
    for i in range(9):
        kutu((2.3, .2, 5), (-10.4 + i * 2.6, -.68, -3.6), '#A0653A', .16)
    # un çuvalı, oklava
    top(1.05, (7.3, 1, .75), '#EBDDBE', (1, .8, 1.05), yumru=.12)
    silindir(.42, .5, (7.3, 1, 1.85), '#EBDDBE', r2=.6, kivrim=.1, yumru=.05)
    halka(.42, .08, (7.3, 1, 1.66), 'kirmizi')
    silindir(.24, 3, (8.2, -.6, .18), 'ahsap', don=(0, 90, 8), kivrim=.1)
    YER['ufuk'] = yer_oran((0, -1.2, -.08))[1]
    ciz(f'{CIK}/firin.png')


def makine():
    sahne(1320, 800, True, 48)
    kamera(14.2, 9, (0, 0, 0))
    z0 = -3.6
    for x in (-4, 4):
        silindir(.62, .6, (x, -.4, z0), 'kirmizi', kivrim=.2)
    kutu((10.6, 3, .5), (0, 0, z0 + .5), 'kirmizi', .22)
    kutu((10.1, 2.7, 1.7), (0, 0, z0 + 1.45), 'mavi', .32)
    for x in (-3, 0, 3):
        cerceve(1.9, 1.15, 1.25, .62, .4, .25, .5, (x, -1.45, z0 + 1.35), 'kirmizi', kay=-.08)
        kutu((1.5, .1, .8), (x, -1.38, z0 + 1.3), '#1A2F52', .04)
    # pencere: sarı kemer, sıcak iç
    zc = .72
    kutu((8.4, 1.6, 4.3), (0, .5, zc), 'mavi', .4)
    cerceve(9, 5, 7.6, 3.7, 1.1, .45, 1, (0, -.7, zc), 'sari', kay=-.05)
    kutu((7.7, .1, 3.8), (0, -.32, zc - .05), '#5B2A1E', .03, doku=.2)
    isik((0, -.9, zc + 1.9), 3, 26, '#FFB45C', (0, -.3, zc - 1))
    for x in (-4.15, 4.15):
        for z in (-1.9, 1.9):
            top(.17, (x, -1.2, zc + z), 'kirmizi')
    # ekran
    kutu((5.4, .9, 1.02), (0, -.5, 3.62), 'kirmizi', .3)
    kutu((4.9, .2, .66), (0, -.98, 3.62), '#0B3B2F', .12, doku=.1, mat=.4)
    # baca ve kol yuvası
    silindir(.4, 1, (-3.6, .3, 3.5), 'mor', kivrim=.12)
    silindir(.58, .3, (-3.6, .3, 4), 'mor', kivrim=.12)
    top(.8, (5.2, -.2, -1.7), 'kirmizi', (1, 1, 1))
    silindir(.4, .3, (5.2, -1.05, -1.7), 'sari', don=(90, 0, 0), kivrim=.1)
    a, b = yer_oran((-3.72, -.4, zc + 1.75)), yer_oran((3.72, -.4, zc - 1.85))
    c, d = yer_oran((-2.4, -1.1, 3.93)), yer_oran((2.4, -1.1, 3.31))
    YER.update(pencere=[*a, *b], ekran=[*c, *d], kol=yer_oran((5.2, -1.1, -1.7)), dis1=yer_oran((-5.45, -1.4, -.75)), dis2=yer_oran((-5.75, -1.4, -2.2)), taban=yer_oran((0, -.4, z0 - .3))[1], birim=1 / 14.2)
    ciz(f'{CIK}/makine.png')


def kol():
    sahne(200, 420)
    kamera(4.2, 4, (0, 0, 1.5))
    silindir(.17, 2.6, (0, 0, 1.2), 'metal', mat=.4, kivrim=.05)
    top(.62, (0, 0, 2.75), 'kirmizi', mat=.45)
    YER['kolmil'] = yer_oran((0, 0, 0))
    ciz(f'{CIK}/kol.png')


def disliler():
    for ad, r, c, n in (('dis1', 1.05, 'sari', 9), ('dis2', .72, 'yesil', 8)):
        sahne(240, 240)
        kamera(2.3 * r, 2)
        disli(r, (0, 0, 0), c, n)
        ciz(f'{CIK}/{ad}.png')


def bicak():
    sahne(220, 420, True, 32)
    kamera(4.2, 3, (0, 0, .85))
    silindir(1, .1, (0, 0, 0), 'metal', don=(90, 0, 0), kivrim=.04, mat=.3, metal=.35, doku=.1)
    halka(.62, .03, (0, -.06, 0), '#9AA3A8', don=(90, 0, 0))
    kutu((.36, .3, 2.2), (0, -.2, 1.05), 'kirmizi', .14)
    silindir(.3, .3, (0, -.3, 0), 'sari', don=(90, 0, 0), kivrim=.1)
    kutu((1.1, .5, .5), (0, -.1, 2.4), 'kirmizi', .2)
    YER['bicakmil'] = yer_oran((0, 0, 0))
    ciz(f'{CIK}/bicak.png')


def pideler():
    sahne(1000, 230)
    kamera(9.4, 66, (0, 0, .15))
    pide()
    ciz(f'{CIK}/pide.png')


def tabaklar():
    for ad, d, h in (('tabak1', 2.7, 300), ('tabak2', 4.8, 480)):
        sahne(640, h, True, 32)
        kamera(6.7, 62)
        for w, k, z, r in ((6.2, 5.3, 0, 1.1), (6.4, 5.5, .28, 1.1)):
            o = cerceve(w, d + w - 6.2, k, d - .75, min(r, d * .4), min(.8, d * .28), .4, (0, 0, z), 'mor')
            o.rotation_euler = (math.radians(90), 0, 0)
        kutu((5.7, d - .5, .2), (0, 0, .05), '#6B3FA8', .1)
        ciz(f'{CIK}/{ad}.png')


def masa():
    sahne(1200, 420, False, 20)
    kamera(18, 52, (0, 0, 0))
    g = random.Random(2)
    kutu((30, 14, .3), (0, 0, -.4), '#8A5230', .02)
    for i in range(7):
        x = 0
        kutu((30, 1.45, .4), (x, 3.45 - i * 1.5, 0), g.choice(('#D39A5C', '#CB9052', '#D9A468')), .1, yumru=.05)
    kutu((30, .5, .7), (0, 4.4, .05), '#B97B41', .2)
    YER['masaust'] = yer_oran((0, 4.65, .4))[1]
    ciz(f'{CIK}/masa.png')


COCUK = [dict(model='kisa', giysi='mavi'), dict(model='uzun', giysi='yesil', sac='#7A4524', ten='#F1C29A'),
         dict(model='kivircik', giysi='sari', ten='#A9683F', sac='#2A1A12'), dict(model='kuyruk', giysi='kirmizi', sac='#3A2117'),
         dict(model='kisa', giysi='#35A7A0', sac='#B9713A', ten='#F3CBA6', gozluk=True), dict(model='topuz', giysi='#E77FA8', sac='#2D1D16', ten='#D79B6C'),
         dict(model='kivircik', giysi='mor', sac='#8A4A22', ten='#F0C096'), dict(model='uzun', giysi='#F08A3C', sac='#241712', ten='#C98A5B')]


def cocuklar(hangi=range(8)):
    for i in hangi:
        for y in ('mutlu', 'uzgun'):
            sahne(260, 300, True, 32)
            kamera(4.15, 6, (0, 0, -.52))
            kisi(**COCUK[i], yuz=y)
            ciz(f'{CIK}/c{i}{y[0]}.png')


def sumru():
    for y in ('mutlu', 'uzgun'):
        sahne(420, 580, True, 40)
        kamera(5.3, 6, (0, 0, -.35))
        kisi(model='topuz', giysi='krem', onluk='kirmizi', sapka='asci', sac='#5A3220', yuz=y)
        ciz(f'{CIK}/sumru{y[0]}.png')


for f in (firin, makine, kol, disliler, bicak, pideler, tabaklar, masa, cocuklar, sumru):
    if not SEC or f.__name__ in SEC:
        f()
json.dump(YER, open(f'{CIK}/yer-{"-".join(SEC) or "hepsi"}.json', 'w'))
print('YER', json.dumps(YER))
