"""Maakt van de tekening van het bord een landschap (src/scherm/landschap.js): knipt wat erop staat in losse stukken die overeind kunnen.
Alles komt uit het bord dat in het spel ligt: src/scherm/wereld-data-slang.js, src/regels/kaart-slang.js en assets/bord/slang/. Niets is met de hand ingevuld,
dus verandert de tekening van het bord, dan is dit genoeg: python3 tools/landschap_stukken.py (heeft pillow, numpy en scipy nodig).
Schrijft assets/bord/rechtop.webp (alle stukken op één vel) en src/scherm/landschap-data.js."""
import json, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

data, regels = open('src/scherm/wereld-data-slang.js').read(), open('src/regels/kaart-slang.js').read()
def lees(tekst, naam): return json.JSONDecoder().raw_decode(tekst, re.search(naam + r'\s*=\s*', tekst).end())[0]
BORD, LEVEN, VELD, THUIS = lees(data, 'WERELD_BORD'), lees(data, 'WERELD_LEVEN'), lees(data, 'WERELD_VELD'), lees(regels, 'BORDDATA')['thuis']
B, H = BORD['maat']
im = Image.open(BORD['hoog']).convert('RGBA'); a = np.asarray(im); kaal = np.asarray(Image.open(BORD['kaal']).convert('RGB')); z = im.width / B

los, _ = nd.label(nd.binary_dilation(a[..., 3] > 100, iterations=3))
stuk, top, stad = [], [], []
for i, (vy, vx) in enumerate(nd.find_objects(los), 1):
    m = los[vy, vx] == i; b, h = (vx.stop - vx.start) / z, (vy.stop - vy.start) / z; x, y = vx.start / z, vy.start / z
    if b * h < 500: continue
    if b > 600: # een hele stad: de verre steden staan als één plaat achteraan, de voorste blijven liggen (anders staan ze voor de rest)
        if y + h > H * .7: print('blijft liggen', round(x), round(y), round(b), round(h)); continue
        m = nd.binary_fill_holes(nd.binary_closing(np.pad(m, 40), iterations=20))[40:-40, 40:-40] # met de straten erbij, zonder gaten
        # smalle slierten (een rand van rots die eraan vastzit) horen er niet bij
        kern = nd.binary_opening(np.pad(m, 60), iterations=32)[60:-60, 60:-60]; m &= nd.binary_dilation(kern, iterations=14)
        gy, gx = nd.find_objects(m.astype(int))[0]; m = m[gy, gx]; vy, vx = slice(vy.start + gy.start, vy.start + gy.stop), slice(vx.start + gx.start, vx.start + gx.stop)
        b, h, x, y = (vx.stop - vx.start) / z, (vy.stop - vy.start) / z, vx.start / z, vy.start / z
        p = np.dstack([kaal[vy, vx], m * 255]).astype(np.uint8); p[a[vy, vx, 3] > 200] = a[vy, vx][a[vy, vx, 3] > 200]; p[~m] = 0
        stuk.append((x, y, b, h, p)); stad.append(p); continue
    if x < 4 or x + b > B - 4 or b > h * 4 or h > b * 2.4: continue # randen van rots langs de kant
    p = a[vy, vx].copy(); p[~m] = 0; stuk.append((x, y, b, h, p))
    q = p[p[..., 3] > 200][:, :3].astype(int)
    # een losse bergtop: blauwgrijs, met sneeuw. Die gebruiken we ook om de bergketens te vullen
    if b > 45 and (q.min(1) > 200).mean() > .06 and (q[:, 2] >= q[:, 0]).mean() > .6 and h < b * 1.2: top.append((b, h, p))
print(len(top), 'bergtoppen')
stuk.sort(key=lambda s: -s[4].shape[0])
W, x, y, rij, plek = 1800, 0, 0, 0, []
for *_, p in stuk:
    h, b = p.shape[:2]
    if x + b > W: x, y, rij = 0, y + rij + 4, 0
    plek.append((x, y)); x += b + 4; rij = max(rij, h)
vel = np.zeros((y + rij, W, 4), np.uint8)
for (px, py), (*_, p) in zip(plek, stuk): vel[py:py + p.shape[0], px:px + p.shape[1]] = p
Image.fromarray(vel).save('assets/bord/rechtop.webp', quality=88, method=6)
uit = [[*(round(v, 1) for v in s[:4]), *q] for q, s in zip(plek, stuk)]
toppen = [next(r for r, s in zip(uit, stuk) if s[4] is p) for *_, p in top]
# een verre stad is diep: rechtop op volle hoogte staat hij voor de lucht, dus hij wordt lager getekend
VER = .6
for q, s in zip(uit, stuk):
    if any(s[4] is p for p in stad) and s[1] < 5: q[1] = round(q[1] + q[3] * (1 - VER), 1); q[3] = round(q[3] * VER, 1); q += [1, VER]
# en in repen: van een plaat die links buiten beeld begint, tekent de browser rechts evenveel te weinig (Chromium, gezien 28-12).
# Elke reep is daarom twee stappen breed en valt half over de volgende, dan is er nooit een kier
for q in [q for q in uit if q[2] > 300]:
    uit.remove(q); d = int(q[2] // 110) + 1; stap = round(q[2] * z / d)
    for i in range(d): uit.append([round(q[0] + i * stap / z, 1), q[1], round(min(stap * 2, q[2] * z - i * stap) / z, 1), q[3], q[4] + i * stap, *(q[5:] + [1, 1])[:3]])

voet = np.array([v[2:4] for v in LEVEN['voet']])
# elke bergketen krijgt toppen die overeind komen: dezelfde getekende toppen, in rijen over het gebied
r = np.random.default_rng(3); n = 0
for v in VELD if toppen else []:
    if v['t'] != 'Berg': continue
    g = Image.new('L', (B, H)); ImageDraw.Draw(g).polygon([tuple(map(float, q.split())) for q in re.findall(r'[\d.]+ [\d.]+', v['d'])], fill=1); g = np.asarray(g)
    for ry, yy in enumerate(range(40, H, 54)):
        for xx in range(30 + ry % 2 * 42, B - 30, 84):
            t = toppen[n % len(toppen)]; s = r.uniform(1.05, 1.4); tb, th = t[2] * s, t[3] * s; cx, cy = xx + r.uniform(-14, 14), yy + r.uniform(-10, 10)
            if not (0 < cy < H and all(0 <= int(cx + d) < B and g[int(cy), int(cx + d)] for d in (-tb * .42, 0, tb * .42))): continue
            if ((abs(voet[:, 0] - cx) < tb * .5 + 40) & (voet[:, 1] < cy) & (voet[:, 1] > cy - th * 1.35)).any(): continue # niet voor een molen of kelk
            uit.append([round(cx - tb / 2, 1), round(cy - th, 1), round(tb, 1), round(th, 1), t[4], t[5], round(s, 3)]); n += 1
uit.sort(key=lambda q: q[1] + q[3])

# de ruiters staan op hun beginlanden, zo ver mogelijk van wat er getekend is
vrij = lambda f: max([VELD[f]['c'], *VELD[f]['sl']], key=lambda q: np.hypot(*(voet - q).T).min())
s = BORD['steden']['0']
j = lambda o: json.dumps(o, separators=(',', ':'))
open('src/scherm/landschap-data.js', 'w').write('''/* gemaakt door tools/landschap_stukken.py, niet met de hand bewerken. LANDBORD: de maat van het bord, het plaatje, het hart (de hoofdstad), de molens en per speler zijn beginlanden.
   LANDSTUK: wat overeind kan, van achter naar voren: [x, y, breedte, hoogte] in bordmaten, dan de plek op assets/bord/rechtop.webp en eventueel hoeveel groter en hoeveel lager. */
''' + f"const LANDBORD = {j({'maat': [B, H], 'beeld': BORD['kaal'], 'hart': VELD[0]['c'], 'wiek': LEVEN['wiek'], 'thuis': [[vrij(f) for f in l] for l in THUIS]})},\n  LANDSTUK = {j(uit)}, LANDVEL = {j([W, vel.shape[0], z])};\n")
print(len(uit), 'stukken,', n, 'toppen erbij, vel', vel.shape)
