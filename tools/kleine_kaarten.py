"""Maakt nieuw/beeld/b-<id>.webp: de kleine kaarten met op elke kaart "Plaats 2 legers." en het lint SNEL.
Knipt en plakt uit de bestaande kaarten a-<id>.webp: de zin van Aas van Kelken, de 2 en het lint van Aas van Zwaarden."""
import os
from PIL import Image
MAP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nieuw', 'beeld')
kaart = lambda i: Image.open(f'{MAP}/a-{i}.webp').convert('RGBA')
donker = lambda im: im.convert('L').point(lambda v: 255 if v < 110 else 0)
def tekens(im, vak):
    """de losse tekens in een regel, als [x0, x1] per teken"""
    d = donker(im.crop(vak)); uit = []; b = None
    for x in range(d.width):
        vol = d.crop((x, 0, x + 1, d.height)).getbbox() is not None
        if vol and b is None: b = x
        if not vol and b is not None: uit.append((b + vak[0], x + vak[0])); b = None
    return uit
c1, z1 = kaart('c1'), kaart('z1')
VAK = (30, 472, 474, 664)                               # het tekstvlak binnen de lijn
drie = next(t for t in tekens(c1, (40, 535, 464, 600)) if t[0] > 232)   # de 3 in "Plaats 3 legers."
twee = tekens(z1, (40, 570, 464, 608))[0]               # de 2 in "2 stenen extra."
def hoogte(im, t, y0, y1): a = donker(im.crop((t[0], y0, t[1], y1))).getbbox(); return y0 + a[1], y0 + a[3]
h3, h2 = hoogte(c1, drie, 535, 600), hoogte(z1, twee, 570, 608)
tekst = c1.copy()
leeg = c1.crop((drie[0] - 3, 610, drie[1] + 3, 610 + h3[1] - h3[0] + 12)); tekst.paste(leeg, (drie[0] - 3, h3[0] - 6))
cijfer = z1.crop((twee[0] - 2, h2[0] - 3, twee[1] + 2, h2[1] + 3)); boven = h3[1] - (h2[1] - h2[0]) if h3[1] - h3[0] <= h2[1] - h2[0] else h3[0]
tekst.paste(cijfer, ((drie[0] + drie[1] - twee[1] + twee[0]) // 2 - 2, boven - 3))
LINT = (358, 361, 478, 408)
if __name__ == '__main__':
    for n in [s + str(i) for s in 'zscp' for i in range(1, 6)] + ['h1', 'h2', 'h3', 'h4']:
        k = kaart(n); k.paste(tekst.crop(VAK), VAK[:2]); k.paste(z1.crop(LINT), LINT[:2]); k.save(f'{MAP}/b-{n}.webp', quality=86, method=6)
