"""Knipt assets/bord/hoog.webp in losse stukken die rechtop kunnen staan (src/scherm/landschap.js): elk stuk krijgt alleen zijn eigen beeldpunten.
Schrijft assets/bord/rechtop.webp (alle stukken op één vel), assets/bord/kelkwater.webp (het stromende water zonder zand eromheen) en src/scherm/landschap-data.js.
Draai dit opnieuw als de tekening van het bord verandert: python3 tools/landschap_stukken.py (heeft pillow, numpy en scipy nodig)."""
import json
import numpy as np
from PIL import Image, ImageSequence
from scipy import ndimage as nd
B, KELK = 1400, (610.6, 385.5, 132)  # breedte van hoog.webp in bordmaten; waar het water van de grote kelk ligt
im = Image.open('assets/bord/hoog.webp').convert('RGBA'); a = np.asarray(im); z = im.width / B
los, _ = nd.label(nd.binary_dilation(a[..., 3] > 100, iterations=3))
stuk = []
for i, (vy, vx) in enumerate(nd.find_objects(los), 1):
    m = los[vy, vx] == i; b, h = (vx.stop - vx.start) / z, (vy.stop - vy.start) / z
    if b * h < 500: continue
    # een lange bergrug ligt schuin over het land en kan niet als één plaat overeind: die blijft liggen
    q = a[vy, vx][m & (a[vy, vx, 3] > 200)][:, :3].astype(int); grijs = np.mean(q.max(1) - q.min(1) < 60) > .8
    if b * h > 2000 and grijs and (m.mean() < .62 or h > b * 1.5): print('blijft liggen', round(vx.start / z), round(vy.start / z), round(b), round(h), round(m.mean(), 2)); continue
    p = a[vy, vx].copy(); p[~m] = 0; stuk.append((vx.start / z, vy.start / z, b, h, p))
stuk.sort(key=lambda s: -s[4].shape[0])
W, x, y, rij, plek = 1400, 0, 0, 0, []
for *_, p in stuk:
    h, b = p.shape[:2]
    if x + b > W: x, y, rij = 0, y + rij + 4, 0
    plek.append((x, y)); x += b + 4; rij = max(rij, h)
vel = np.zeros((y + rij, W, 4), np.uint8)
for (px, py), (*_, p) in zip(plek, stuk): vel[py:py + p.shape[0], px:px + p.shape[1]] = p
Image.fromarray(vel).save('assets/bord/rechtop.webp', quality=88, method=6)
uit = sorted(([*(round(v, 1) for v in s[:4]), *q] for q, s in zip(plek, stuk)), key=lambda r: r[1] + r[3])
# de molens en beginlanden (LANDWIEK, LANDTHUIS) zijn met de hand ingevuld en blijven staan
oud = open('src/scherm/landschap-data.js').read(); vast = oud[oud.index('/* Van de tekening'):]
open('src/scherm/landschap-data.js', 'w').write('/* gemaakt door tools/landschap_stukken.py: wat op het bord overeind kan, van achter naar voren: [x, y, breedte, hoogte] in bordmaten en dan de plek op assets/bord/rechtop.webp */\n'
    + f'const LANDSTUK = {json.dumps(uit, separators=(",", ":"))}, LANDVEL = {json.dumps([W, vel.shape[0], z])};\n' + vast)
k = Image.open('assets/bord/kelkloop.webp'); fr, duur = [], []
x0, y0 = KELK[0] * z, KELK[1] * z; m = im.getchannel('A').crop((round(x0), round(y0), round(x0 + KELK[2] * z), round(y0 + KELK[2] * z * k.height / k.width))).resize(k.size)
for f in ImageSequence.Iterator(k):
    f = f.convert('RGBA'); f.putalpha(Image.fromarray(np.minimum(np.asarray(f)[..., 3], np.asarray(m)))); fr.append(f); duur.append(f.info.get('duration') or k.info.get('duration') or 90)
fr[0].save('assets/bord/kelkwater.webp', save_all=True, append_images=fr[1:], duration=duur, loop=0, quality=86, method=5)
print(len(uit), 'stukken', vel.shape, len(fr), 'beelden water')
