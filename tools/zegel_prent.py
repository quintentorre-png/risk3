#!/usr/bin/env python3
"""Maakt de zegels (ronde tarotprenten, met de Volle maan als achterkant; Q 28-12-2026 21:16 en 22:16 UTC) uit de PixelLab-vellen
in ontwerp/zegels-prent/. Knipt ze los, vergroot ze met scherpe lijnen en maakt de prent groter en de rand smaller, zodat je hem ook klein herkent.
Gebruik: python3 tools/zegel_prent.py   (numpy, scipy, pillow; ongeveer een halve minuut)
Een nieuw zegel: laat PixelLab een ronde prent tekenen met een van deze vellen als stijlbeeld, zet hem in VEL, en gebruik
geen spelerskleur (blauw, rood, geel, zwart)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = W + '/ontwerp/zegels-prent/'; U = W + '/assets/zegel/'
# per vel de vier vakken (linksboven, rechtsboven, linksonder, rechtsonder); None gebruiken we niet
VEL = {'vel1.png': ['kroon', 'stad', 'land', 'holy'], 'vel2.png': ['graan', 'ring', 'arend', None], 'mana.png': ['mana', None, None, None], 'achter.png': ['achter', None, None, None]}
M, UIT = 520, 320                  # maat waarin getekend wordt, en van het bestand
# waar de prent ophoudt (deel van de straal): in het vel, en straks. Bij de achterkant eerst de rand van de maan: die wordt groter, dan past het cijfer erop
MIDDEN = {'vel1.png': ((.775,), (.82,)), 'vel2.png': ((.70,), (.82,)), 'mana.png': ((.775,), (.82,)), 'achter.png': ((.455, .775), (.56, .82))}
VUL = {'stad': (228, 146, 84)}     # de lucht kwam doorzichtig terug
PAPIER = (248, 241, 224)

def glad(a, k, n=44):
    """vergroot vlakke kleuren k keer met ronde, scherpe lijnen"""
    a = np.pad(a, ((4, 4), (4, 4), (0, 0))); al = a[..., 3] > 110
    q = Image.fromarray(a[..., :3]).quantize(n, method=Image.MEDIANCUT, dither=Image.Dither.NONE); pal = np.array(q.getpalette()).reshape(-1, 3)
    ix = np.array(q).astype(int); n = ix.max() + 1; ix = np.where(al, ix, n); h, w = al.shape; s = 2; hh, ww = int(h * k) * s, int(w * k) * s
    y, x = np.mgrid[0:hh, 0:ww]; yy = (y + .5) / s / k - .5; xx = (x + .5) / s / k - .5; best = np.full((hh, ww), -1.); wie = np.full((hh, ww), n)
    for i in range(n + 1):
        z = nd.map_coordinates(nd.gaussian_filter((ix == i).astype(np.float32), .58), [yy, xx], order=1, mode='nearest'); g = z > best; best[g] = z[g]; wie[g] = i
    o = np.dstack([np.vstack([pal[:n], [(24, 18, 30)]])[wie].astype(float), np.where(wie == n, 0, 255.)]); o[..., :3] *= o[..., 3:] / 255
    o = o.reshape(hh // s, s, ww // s, s, 4).mean((1, 3)); o[..., :3] /= np.maximum(o[..., 3:], 1) / 255
    im = Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA'); return im.crop(im.getchannel('A').getbbox())

def rond(im, vak, naam, midden):
    a = np.array(im); l, k = nd.label(a[..., 3] > 60, np.ones((3, 3))); t = np.bincount(l[vak[1]:vak[3], vak[0]:vak[2]].ravel(), minlength=k + 1); t[0] = 0
    m = nd.binary_fill_holes(l == t.argmax()); b = a.copy(); b[m & (a[..., 3] <= 110), :3] = VUL.get(naam, PAPIER); b[~m] = 0; b[m, 3] = 255
    y, x = np.where(m); b = b[y.min():y.max() + 1, x.min():x.max() + 1]; g = glad(b, 2.3).resize((M, M), Image.LANCZOS)
    van, naar = midden; h = (M - 1) / 2; y, x = np.mgrid[0:M, 0:M]; y = (y - h) / (M / 2); x = (x - h) / (M / 2); r = np.hypot(x, y) + 1e-9
    q = np.interp(r, [0, *naar, 1, 2], [0, *van, 1, 2]) / r * (M / 2); a = np.array(g).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    a = np.dstack([nd.map_coordinates(a[..., j], [y * q + h, x * q + h], order=1) for j in range(4)]); a[..., :3] /= np.maximum(a[..., 3:], 1) / 255
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')

def bewaar(im, naam): im.resize((UIT, UIT), Image.LANCZOS).save(U + naam + '.webp', quality=88, method=6)

for vel, namen in VEL.items():
    im = Image.open(B + vel).convert('RGBA')
    for i, naam in enumerate(namen):
        if not naam: continue
        g = rond(im, (i % 2 * 256, i // 2 * 256, i % 2 * 256 + 256, i // 2 * 256 + 256), naam, MIDDEN[vel]); bewaar(g, naam)
        if naam == 'holy':         # het cijfer van de provincie op de steen, zoals op het bord
            for j, c in enumerate(['I', 'II', 'III', 'IV', 'V', 'VI'], 1):
                f = ImageFont.truetype(B + 'kaartletter.ttf', 92); b = f.getlength(c)
                if b > 54: f = ImageFont.truetype(B + 'kaartletter.ttf', int(92 * 54 / b))
                o = g.copy(); ImageDraw.Draw(o).text((254, 262), c, font=f, fill=(24, 18, 30, 255), anchor='mm'); bewaar(o, f'holy{j}')
