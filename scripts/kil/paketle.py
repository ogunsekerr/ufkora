"""Blender çıktısını site görsellerine çevirir: kırpar, tabakalar, WebP yazar.
Kullanım: python paketle.py pide|panayir CIKTI_KLASORU HEDEF_KLASORU"""
import sys, os
from PIL import Image

oyun, kay, hedef = sys.argv[1:4]
os.makedirs(hedef, exist_ok=True)
ac = lambda a: Image.open(f'{kay}/{a}.png')


def yaz(im, ad, kalite=82):
    im.save(f'{hedef}/{ad}.webp', quality=kalite, method=6)
    print(ad, im.size, os.path.getsize(f'{hedef}/{ad}.webp'))


def kirp(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())


def tabaka(adlar, sutun, w, ad):
    k = [ac(a) for a in adlar]
    h = round(k[0].height * w / k[0].width)
    o = Image.new('RGBA', (w * sutun, h * -(-len(k) // sutun)))
    for i, m in enumerate(k):
        o.paste(m.resize((w, h), Image.LANCZOS), (i % sutun * w, i // sutun * h))
    yaz(o, ad)


def boy(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


if oyun == 'pide':
    yaz(ac('firin'), 'firin', 76)
    yaz(ac('masa'), 'masa', 74)
    yaz(boy(ac('makine'), 1160), 'makine')
    for a in ('kol', 'dis1', 'dis2', 'bicak'):
        yaz(boy(ac(a), ac(a).width * 3 // 4), a)
    yaz(boy(kirp(ac('pide')), 760), 'pide')
    for a in ('tabak1', 'tabak2'):
        yaz(boy(kirp(ac(a)), 460), a)
    tabaka([f'c{i}{y}' for y in 'mu' for i in range(8)], 8, 208, 'cocuk')
    tabaka(['sumrum', 'sumruu'], 2, 380, 'sumru')
else:
    yaz(ac('alan'), 'alan', 76)
    for a in ('tezgah0', 'tezgah1'):
        yaz(ac(a), a)
    tabaka([f'{r}{i:02d}' for r in ('bakir', 'gumus') for i in range(16)], 8, 200, 'para')
    tabaka([f'zar-{r}{i}' for r in ('kirmizi', 'mavi', 'mor') for i in range(1, 7)], 6, 200, 'zar')
    for a in ('disk', 'kasa', 'jeton', 'kiskac'):
        yaz(ac(a), a)
    tabaka([f's{i}{y}' for y in 'mu' for i in range(6)], 6, 230, 'satici')
