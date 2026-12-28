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
BORD, LEVEN, VELD = lees(data, 'WERELD_BORD'), lees(data, 'WERELD_LEVEN'), lees(data, 'WERELD_VELD'); RUW = {int(k) for k in lees(regels, 'BORDDATA')['barbaren']}
B, H = BORD['maat']
im = Image.open(BORD['hoog']).convert('RGBA'); a = np.asarray(im); kaal = np.asarray(Image.open(BORD['kaal']).convert('RGB')); z = im.width / B

# de rotsrand van een hoofdstad hoort bij de stad en blijft plat liggen; een erf of boom die eroverheen steekt niet. stad.png zegt wat bij de stad hoort
STAD = '/mnt/project-files/bordspel-stijlen/de-slang/gekozen/stad.png'
a = a.copy(); a[np.asarray(Image.open(STAD).convert('L').resize((a.shape[1], a.shape[0]))) > 100] = 0
los, _ = nd.label(nd.binary_dilation(a[..., 3] > 100, iterations=3))
stuk, top = [], []
for i, (vy, vx) in enumerate(nd.find_objects(los), 1):
    m = los[vy, vx] == i; b, h = (vx.stop - vx.start) / z, (vy.stop - vy.start) / z; x, y = vx.start / z, vy.start / z
    if b * h < 500: continue
    if b > 300: print('stad blijft plat liggen', round(x), round(y), round(b), round(h)); continue # Q, 28-12: de hoofdstad hoort bij de kaart
    if x < 4 or x + b > B - 4 or b > h * 4 or h > b * 2.4: continue # randen van rots langs de kant
    p = a[vy, vx].copy(); p[~m] = 0; stuk.append((x, y, b, h, p))
    q = p[p[..., 3] > 200][:, :3].astype(int)
    # een losse bergtop: blauwgrijs, met sneeuw. Die gebruiken we ook om de bergketens te vullen
    if b > 45 and (q.min(1) > 200).mean() > .06 and (q[:, 2] >= q[:, 0]).mean() > .6 and h < b * 1.2: top.append((b, h, p))
print(len(top), 'bergtoppen')
# de blauwe vlammen op de fakkels
VLAM = Image.open('assets/bord/vlam-stil.webp').convert('RGBA'); VLAM = np.asarray(VLAM.resize((round(44 * z), round(59.5 * z)), Image.LANCZOS))
for x, y in LEVEN.get('fakkel', []): stuk.append((x - 22, y - 59.5, 44, 59.5, VLAM))

# de kartonnen stukken van het spel: gebouwen, en legers per kleur (4 = barbaren) in twee rijen, zodat er diepte in een leger zit
FIJN = 1.8 # zoveel scherper dan het bord, want ze staan vooraan
def karton(naam, breed):
    q = Image.open(f'assets/{naam}.webp').convert('RGBA'); q = q.crop(q.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); f = breed * z * FIJN / q.width
    return q.resize((round(breed * z * FIJN), round(q.height * f)), Image.LANCZOS)
def rij_van(delen, breed): # delen: [plaatje, midden x in bordmaten]
    v = Image.new('RGBA', (round(breed * z * FIJN), max(q.height for q, _ in delen)))
    for q, x in delen: v.alpha_composite(q, (round(x * z * FIJN - q.width / 2), v.height - q.height))
    return v
def erin(q): p = np.asarray(q); stuk.append((0, 0, p.shape[1] / z / FIJN, p.shape[0] / z / FIJN, p)); return p
GEBOUW = [erin(karton('stad/' + n, b)) for n, b in (('schutterstoren', 62), ('vesting', 92), ('boerderij', 104))]
LEGER = []
for p in '0123b':
    man, ros = karton(f'stuk/leger{p}', 42), karton(f'stuk/ruiter{p}', 68)
    LEGER.append([erin(rij_van(l, b)) for l, b in (([(ros, 36)], 72), ([(man, 22), (man, 66)], 88), ([(man, 22)], 44), ([(man, 22), (man, 64), (man, 106)], 128))]) # ruiter, twee, een, drie
los_karton = [*GEBOUW, *(q for l in LEGER for q in l)]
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
van = lambda p: next(r for r, s in zip(uit, stuk) if s[4] is p)
toppen = [van(p) for *_, p in top]; gebouw = [van(p) for p in GEBOUW]; leger = [[van(p) for p in l] for l in LEGER]
uit = [q for q, s in zip(uit, stuk) if not any(s[4] is p for p in los_karton)]
voet = [tuple(v[2:4]) for v in LEVEN['voet']]
def vlak(v):
    g = Image.new('L', (B, H)); ImageDraw.Draw(g).polygon([tuple(map(float, q.split())) for q in re.findall(r'[\d.]+ [\d.]+', v['d'])], fill=1); return np.asarray(g)
def zet(t, x, y, p=-1): # een kartonnen stuk met het midden van zijn voet op x, y; p = van wie
    uit.append([round(x - t[2] / 2, 1), round(y - t[3], 1), round(t[2], 1), round(t[3], 1), t[4], t[5], round(1 / FIJN, 4), p])
# de ruiters van wie je kiest landen op zijn twee landen, zo ver mogelijk van wat er getekend is
vrij = lambda f: max([VELD[f]['c'], *VELD[f]['sl']], key=lambda q: np.hypot(*(np.array(voet) - q).T).min())
# elke kleur woont in het stuk dat je bij "Wie ben jij?" ziet (de echte beginlanden worden elk potje geloot): blauw rechtsachter, rood rechts, geel vooraan, zwart links
THUIS = []
for q in ((.52, .3), (.68, .55), (.42, .68), (.24, .42)):
    vrije = [f for f, v in enumerate(VELD) if v['t'] not in ('Berg', 'Hoofdstad') and f not in RUW and not any(f in l for l in THUIS)]
    THUIS.append(sorted(vrije, key=lambda f: np.hypot(VELD[f]['c'][0] - q[0] * B, VELD[f]['c'][1] - q[1] * H))[:2])
thuis = [[vrij(f) for f in l] for l in THUIS]; voet += [tuple(q) for l in thuis for q in l]
# gebouwen op de bouwplekken, en hier en daar een leger, niet overal: van de speler die er het dichtst bij woont, of barbaren
r = np.random.default_rng(5); nr = 0
for f, v in enumerate(VELD):
    g = vlak(v); berg, stad = v['t'] == 'Berg', v['t'] == 'Hoofdstad'
    for x, y in v['sl']:
        nr += 1
        if (x, y) in voet or nr % 4 == 0: continue
        zet(gebouw[nr % 3], x, y + 14); voet.append((x, y + 14))
    diep = nd.distance_transform_edt(np.pad(g, 1))[1:-1, 1:-1]
    van_wie = 4 if berg or stad or f in RUW else min(range(4), key=lambda p: min(np.hypot(*np.subtract(q, v['c'])) for q in thuis[p]))
    for k in range(0 if f == 0 else 2 if berg or stad else 1):
        ys, xs = np.nonzero(diep > 30); kies = r.integers(0, len(ys), 400) if len(ys) else []
        plek2 = [(min([np.hypot((x - a) * .8, (y - b) * 1.25) for a, b in voet]), x, y) for x, y in zip(xs[kies], ys[kies]) if 150 < y < H - 20] if len(kies) else []
        if not plek2 or max(plek2)[0] < 88: break
        _, x, y = map(float, max(plek2)); nr += 1
        if berg and nr % 2: zet(gebouw[nr // 2 % 2], x, y); voet.append((x, y)); continue
        if van_wie == 4 and nr % 3: continue # barbaren staan er minder
        l = leger[van_wie]
        for soort, dx, dy in (((0, 14, -16), (1, -10, 12)), ((0, -20, 0), (2, 36, 14)), ((1, 6, -16), (3, 0, 12)))[nr % 3]: zet(l[soort], x + dx, y + dy, van_wie)
        voet += [(x - 40, y), (x + 40, y)]
voet = np.array(voet)
# elke bergketen krijgt toppen die overeind komen: dezelfde getekende toppen, in rijen over het gebied
r = np.random.default_rng(3); n = 0
for v in VELD if toppen else []:
    if v['t'] != 'Berg': continue
    g = vlak(v)
    for ry, yy in enumerate(range(40, H, 54)):
        for xx in range(30 + ry % 2 * 42, B - 30, 84):
            t = toppen[n % len(toppen)]; s = r.uniform(1.05, 1.4); tb, th = t[2] * s, t[3] * s; cx, cy = xx + r.uniform(-14, 14), yy + r.uniform(-10, 10)
            if not (0 < cy < H and all(0 <= int(cx + d) < B and g[int(cy), int(cx + d)] for d in (-tb * .42, 0, tb * .42))): continue
            if ((abs(voet[:, 0] - cx) < tb * .5 + 34) & (voet[:, 1] < cy) & (voet[:, 1] > cy - th * 1.35)).any(): continue # niet voor een molen of kelk
            uit.append([round(cx - tb / 2, 1), round(cy - th, 1), round(tb, 1), round(th, 1), t[4], t[5], round(s, 3)]); n += 1
uit.sort(key=lambda q: q[1] + q[3])

j = lambda f: max([VELD[f]['c'], *VELD[f]['sl']], key=lambda q: np.hypot(*(voet - q).T).min())
j = lambda o: json.dumps(o, separators=(',', ':'))
open('src/scherm/landschap-data.js', 'w').write('''/* gemaakt door tools/landschap_stukken.py, niet met de hand bewerken. LANDBORD: de maat van het bord, het plaatje, het hart (de hoofdstad), de molens en per speler zijn beginlanden.
   LANDSTUK: wat overeind kan, van achter naar voren: [x, y, breedte, hoogte] in bordmaten, dan de plek op assets/bord/rechtop.webp eventueel hoeveel groter, en voor karton van wie (-1 = een gebouw, 4 = barbaren). */
''' + f"const LANDBORD = {j({'maat': [B, H], 'beeld': BORD['kaal'], 'hart': VELD[0]['c'], 'wiek': LEVEN['wiek'], 'vlam': LEVEN.get('fakkel', []), 'thuis': thuis})},\n  LANDSTUK = {j(uit)}, LANDVEL = {j([W, vel.shape[0], z])};\n")
print(len(uit), 'stukken,', n, 'toppen erbij, vel', vel.shape)
