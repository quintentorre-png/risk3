#!/usr/bin/env python3
"""Bouwplekken voor een bord: waar de steden van een land staan (sl in wereld-data-*.js).
   python3 tools/bouwplekken.py src/scherm/wereld-data-poorten.js tools/bord/poorten-maten.json
Het maten-bestand: leg = per land waar de legers staan, vak = het deel van de tekening dat altijd in beeld is [x0, y0, x1, y1],
bordje = de getekende bordjes met huisjes, die zichtbaar blijven,
dicht = rechthoeken waar iets van het scherm ligt (portretten, knoppen, je hand), s = hoeveel steden er in een land passen.
Elke stad staat op zijn eigen land, helemaal in beeld, niet over de legers of het bordje en niet onder een kaart. De eerste plekken liggen het ruimst."""
import json, re, sys
from PIL import Image, ImageDraw, ImageFilter
pad, maten = sys.argv[1], json.load(open(sys.argv[2]))
s = open(pad).read(); i = s.index('WERELD_VELD=') + 12
veld, eind = json.JSONDecoder().raw_decode(s[i:])
B, H = json.JSONDecoder().raw_decode(s[s.index('WERELD_BORD=') + 12:])[0]['maat']
x0, y0, x1, y1 = maten['vak']; RAND = 22  # de papieren rand van het scherm
HALF, HOOG = 60, 84  # zo breed en hoog is een stad op het bord, vanaf zijn voet
snij = lambda a, b: a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
mist = []
for f, v in enumerate(veld):
    n = maten['s'][f]
    if not n: continue
    m = Image.new('L', (B, H)); d = ImageDraw.Draw(m)
    for deel in v['d'].split('M')[1:]:
        p = [tuple(map(float, q)) for q in re.findall(r'(-?[\d.]+) (-?[\d.]+)', deel)]
        if len(p) > 2: d.polygon(p, fill=255)
    lx, ly = maten['leg'][f]; leger = (lx - 62, ly - 62, lx + 82, ly + 18)
    def kan(krimp, hand, bordje=1):  # krimp 0: de voet mag half over de grens steken
        q = m.resize((B // 4, H // 4)).filter(ImageFilter.MinFilter(max(3, krimp))).load(); uit = []; om = (38, 20) if krimp else (12, 4)
        for y in range(40, H - 4, 8):
            for x in range(40, B - 40, 8):
                if not all(0 <= a // 4 < B // 4 and 0 <= b // 4 < H // 4 and q[a // 4, b // 4] > 127 for a, b in ((x - om[0], y), (x, y + 8), (x + om[0], y), (x, y - om[1]))): continue
                vak = (x - HALF, y - HOOG, x + HALF, y + 12)
                if vak[0] < x0 + RAND or vak[2] > x1 - RAND or vak[1] < y0 + 4 or vak[3] > y1 - RAND or snij(vak, leger) or bordje and any(snij(vak, r) for r in maten.get('bordje', [])): continue
                if any(snij(vak, r) for r in (maten['dicht'] if hand else maten['dicht'][:-1])): continue
                uit.append((x, y))
        return uit
    los = lambda a, b: max(abs(a[0] - b[0]) / 104, abs(a[1] - b[1]) / 66)
    ruim = [kan(5, 1), kan(3, 1), kan(0, 1), kan(3, 1, 0), kan(0, 0, 0)]
    duur = lambda p: abs(p[0] - lx) + 1.4 * abs(p[1] - ly)
    def rij(begin, k, grens, tot):
        r = list(begin)
        while len(r) < tot:
            over = [p for p in k if all(los(p, q) >= grens for q in r)]
            if not over: break
            r.append(min(over, key=duur))  # dicht bij de legers, zodat het land bij elkaar blijft
        return r
    # de eerste vier plekken: probeer elk begin en neem de rij waar de meeste steden los van elkaar staan
    kies = []
    for grens in (1, .8):
        for k in ruim:
            proef = [rij([p], k, grens, 4) for p in k[::3]] if len(kies) < 3 else []
            beste = min(proef, key=lambda r: (-len(r), sum(map(duur, r))), default=[])
            if len(beste) > len(kies): kies = sorted(beste, key=duur)
    for grens in (1, .8, .62, .4, .2):
        for k in ruim: kies = rij(kies, k, grens, n)
    if len(kies) < n: mist.append((f, len(kies)))
    while kies and len(kies) < n: kies.append([kies[len(kies) % max(1, len(kies) // 2)][0] + 10, kies[-1][1]])
    if kies: v['sl'] = [list(p) for p in kies]
    print(f, [tuple(p) for p in kies[:5]])
open(pad, 'w').write(s[:i] + json.dumps(veld, ensure_ascii=False, separators=(',', ':')) + s[i + eind:])
print('te weinig eigen plekken:', mist)
