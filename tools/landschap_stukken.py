"""Maakt het landschap achter het beginscherm en "Wie ben jij?" (src/scherm/landschap.js; door Q goedgekeurd in het animatielab, 28-12, code titel-2).
Het bord komt uit het spel zelf: src/scherm/wereld-data-slang.js, src/regels/kaart-slang.js en assets/. Verandert daar iets aan (bord, legers, gebouwen, dieren),
dan is dit genoeg: python3 tools/landschap_stukken.py (heeft pillow, numpy en scipy nodig). De getekende bergen en het erf staan in ontwerp/landschap/.
Schrijft assets/bord/rechtop.webp (alles wat overeind staat, op een vel), assets/bord/verland.webp (het land achter en naast het bord) en src/scherm/landschap-data.js."""
import json, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; BRON = R / 'ontwerp/landschap'
lees = lambda f, naam: (lambda t: json.JSONDecoder().raw_decode(t, re.search(naam + r'\s*=\s*', t).end())[0])((R / f).read_text())
BORD, LEVEN, VELD = (lees('src/scherm/wereld-data-slang.js', n) for n in ('WERELD_BORD', 'WERELD_LEVEN', 'WERELD_VELD'))
ERF = [tuple(q) for q in json.loads((BRON / 'erf.json').read_text())['erf']]
B, H = BORD['maat']; F = 2.4  # beeldpunten per bordmaat op het vel

def epx(a):
    v = np.ascontiguousarray(a).view(np.uint32)[..., 0]; p = np.pad(v, 1, mode='edge'); A, D, C, E = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    o = np.repeat(np.repeat(v, 2, 0), 2, 1).copy()
    o[::2, ::2] = np.where((C == A) & (C != D) & (A != E), A, v); o[::2, 1::2] = np.where((A == E) & (A != C) & (E != D), E, v)
    o[1::2, ::2] = np.where((D == C) & (D != E) & (C != A), C, v); o[1::2, 1::2] = np.where((E == D) & (E != A) & (D != C), D, v)
    return np.ascontiguousarray(o).view(np.uint8).reshape(*o.shape, 4)
def glad(im, f):  # pixeltekening naar gladde inktlijnen, f keer zo groot
    a = np.ascontiguousarray(np.array(im)); a[a[..., 3] == 0] = 0
    return Image.fromarray(epx(epx(a))).convert('RGBa').filter(ImageFilter.GaussianBlur(1.3)).resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).convert('RGBA').filter(ImageFilter.UnsharpMask(1.2, 60, 2))
def los(f, n):  # de losse tekeningen van een vel, van boven naar onder en links naar rechts
    im = Image.open(BRON / f).convert('RGBA'); a = np.array(im); l, _ = nd.label(nd.binary_dilation(a[..., 3] > 0, iterations=2)); ob = nd.find_objects(l)
    groot = sorted(range(len(ob)), key=lambda i: -(l[ob[i]] == i + 1).sum())[:n]; uit = []
    for i in sorted(groot, key=lambda i: (ob[i][0].start // 60, ob[i][1].start)): b = a.copy(); b[l != i + 1] = 0; q = Image.fromarray(b); uit.append(q.crop(q.getbbox()))
    return uit
def voetzacht(im, deel=.14, zij=0):  # de voet loopt weg in het land: geen rechte onderkant
    a = np.array(im); h, b = a.shape[:2]; r = np.random.default_rng(1); golf = nd.gaussian_filter1d(r.uniform(-1, 1, b), 9 * F / 2.4); golf = golf / abs(golf).max() * h * deel * .45
    y = np.arange(h)[:, None]; k = np.clip((h - y - h * deel * .3 + golf) / (h * deel), 0, 1)
    if zij: x = np.arange(b); k = k * np.clip(np.minimum(x, b - 1 - x) / (b * zij), 0, 1)
    a[..., 3] = a[..., 3] * k; return Image.fromarray(a)

SPEL = R / 'assets'; stuk = {}   # naam -> [tekening, breedte in bordmaten]
def erbij(naam, im, breed): stuk[naam] = [im.resize((round(breed * F), round(im.height * breed * F / im.width)), Image.LANCZOS), breed]
knip = lambda im: im.crop(im.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox())
for i, q in enumerate(los('bergen.png', 4)): erbij(f'berg{i}', voetzacht(glad(q, 2)), 150)
for i, q in enumerate(los('ketens.png', 3)): erbij(f'keten{i}', voetzacht(glad(q, 2), .1), 270)
# de bloesembomen van de manavelden: roze op de vier grote, een witte op de twee kleine (Q, 30-12). Vel en plekken komen uit ontwerp/bloesembos/bos.py
BOS = json.loads((BRON / 'bomen.json').read_text()); _vel = Image.open(BRON / 'bomen.png').convert('RGBA'); BOOM = [q for q in BOS['bomen'] if q[0] in (0, 1, 4)]  # struiken blijven weg
for i in (0, 1, 4): x, y, b, h = BOS['vak'][i]; erbij(f'boom{i}', _vel.crop((x, y, x + b, y + h)), 124 if i == 4 else 62)
e = knip(Image.open(BRON / 'erf.png').convert('RGBA')); erbij('erf', voetzacht(e.crop((0, 0, e.width, round(e.height * .6))), .2, .05), 192)  # alleen huis en bomen staan; het pad en de heggen liggen op het bord
for n, b in (('schutterstoren', 62), ('vesting', 92), ('boerderij', 104)): erbij(n, knip(Image.open(SPEL / f'stad/{n}.webp').convert('RGBA')), b)
for p in '0123b': erbij('man' + p, knip(Image.open(SPEL / f'stuk/leger{p}.webp').convert('RGBA')), 42); erbij('ros' + p, knip(Image.open(SPEL / f'stuk/ruiter{p}.webp').convert('RGBA')), 68)
MAAT = {'schaap': 40, 'graas': 43, 'geit': 42, 'haan': 26, 'varken': 42, 'gans': 27, 'haas': 23, 'ezel': 45, 'hond': 36}
for n, b in MAAT.items(): erbij(n, knip(Image.open(SPEL / f'dier/{n}.webp').convert('RGBA')), b)
# de blauwe vlam, zestien beelden naast elkaar
v = Image.open(SPEL / 'bord/vlam0.webp'); rij = Image.new('RGBA', (88 * v.n_frames, 119))
for i in range(v.n_frames): v.seek(i); rij.paste(v.convert('RGBA'), (88 * i, 0))
VLAM = v.n_frames; stuk['vlam'] = [rij, 88 * v.n_frames / F]
# mijnen en stenen komen van het bord zelf, uit de hoge laag zonder het bloesembos (anders zit een mijn aan een boom vast). Verandert een mijn of steen, vernieuw dan ook dit beeld
hoog = np.asarray(Image.open(BRON / 'hoog-zonder-bomen.webp').convert('RGBA')); z = hoog.shape[1] / B; l, _ = nd.label(nd.binary_dilation(hoog[..., 3] > 100, iterations=3)); LOS = []
for i, (vy, vx) in enumerate(nd.find_objects(l), 1):
    b, h = (vx.stop - vx.start) / z, (vy.stop - vy.start) / z; p = hoog[vy, vx].copy(); p[l[vy, vx] != i] = 0; q = p[p[..., 3] > 200][:, :3].astype(int)
    if not len(q) or not 1000 < b * h < 30000 or b > 220 or 45 < b < 100: continue
    grijs = (abs(q - q.mean(1, keepdims=True)).max(1) < 14).mean()
    if grijs > .5: LOS.append([Image.fromarray(p), vx.start / z, vy.start / z, b, h])
print(len(LOS), 'mijnen en stenen', [(round(x), round(y), round(b), round(h)) for _, x, y, b, h in LOS])

uit = []  # [naam, midden, voet, breedte, spiegel, soort] soort: '' vast, 'k' karton, speler of dier
def zet(n, x, y, b=None, om=0, soort=''): uit.append([n, round(x, 1), round(y, 1), round(b or stuk[n][1], 1), om, soort])
for i, (im, x, y, b, h) in enumerate(LOS): stuk[f'los{i}'] = [voetzacht(im.resize((round(b * F), round(h * F)), Image.LANCZOS), .08), b]; zet(f'los{i}', x + b / 2, y + h)
for _, x, y, om in ERF: zet('erf', x + 96, y + 98, om=om)
for i, x, y, b, om in BOOM: zet(f'boom{i}', x, y, b, om=om)
def vlak(v):
    g = Image.new('L', (B, H)); ImageDraw.Draw(g).polygon([tuple(map(float, q.split())) for q in re.findall(r'[\d.]+ [\d.]+', v['d'])], fill=1); return np.asarray(g)
voet = [(x + 96 + d, y + e) for _, x, y, _ in ERF for d in (-60, 0, 60) for e in (50, 98)] + [(x + b / 2, y + h) for _, x, y, b, h in LOS] + [(x, y) for _, x, y, *_ in BOOM] + [tuple(q) for q in LEVEN.get('fakkel', [])]
# per kleur twee thuislanden in het zichtbare stuk
RUW = {int(k) for k in lees('src/regels/kaart-slang.js', 'BORDDATA')['barbaren']}; THUIS = []
for q in ((.55, .3), (.68, .55), (.42, .68), (.24, .42)):
    vrije = [f for f, v in enumerate(VELD) if v['t'] not in ('Berg', 'Hoofdstad') and f not in RUW and not any(f in l for l in THUIS)]
    l = sorted(vrije, key=lambda f: np.hypot(VELD[f]['c'][0] - q[0] * B, VELD[f]['c'][1] - q[1] * H)); THUIS.append([l[0], next(f for f in l[1:] if np.hypot(*np.subtract(VELD[f]['c'], VELD[l[0]]['c'])) > 250)])
r = np.random.default_rng(8)
def plek(g, ruim, n=1200):  # de vrijste plek in een gebied
    ys, xs = np.nonzero(nd.distance_transform_edt(np.pad(g, 1))[1:-1, 1:-1] > ruim); 
    if not len(ys): return None, 0
    k = r.integers(0, len(ys), n); V = np.array(voet); d = np.hypot((xs[k][:, None] - V[:, 0]) * .75, (ys[k][:, None] - V[:, 1]) * 1.3).min(1); i = d.argmax(); return (float(xs[k][i]), float(ys[k][i])), d[i]
# weinig gebouwen: een per kleur, elk anders, en nooit naast elkaar
for p, l in enumerate(THUIS):
    for j, f in enumerate(l):
        g = vlak(VELD[f]); (x, y), _ = plek(g, 34); voet += [(x - 60, y), (x, y - 20), (x, y + 25), (x + 60, y)]
        for k, (dx, dy) in enumerate(((-32, 4), (4, -14), (40, 6))[:3 if j else 2]): zet(('ros' if k == 1 else 'man') + str(p), x + dx, y + dy, om=int(r.integers(2)), soort=p)
for p, n in ((0, 'vesting'), (1, 'schutterstoren'), (2, 'boerderij')):
    q, d = plek(vlak(VELD[THUIS[p][p % 2]]), 26)
    if q and d > 60: zet(n, *q, soort='k'); voet.append(q)
for f in sorted(RUW):
    if VELD[f]['t'] in ('Berg', 'Hoofdstad'): continue
    q, d = plek(vlak(VELD[f]), 30)
    if q and d > 80: zet('manb', q[0] - 20, q[1], soort=4); zet('manb', q[0] + 22, q[1] + 8, om=1, soort=4); voet.append(q)
# dieren op de vrije plekken
dier = ['schaap', 'graas', 'gans', 'varken', 'schaap', 'haan', 'graas', 'ezel', 'haas', 'schaap', 'hond', 'geit']; nr = 0
for f, v in enumerate(VELD):
    if v['t'] != 'Boerderij': continue
    for _ in range(3):
        q, d = plek(vlak(v), 22)
        if q and d > 52: zet(dier[nr % len(dier)], *q, om=nr % 2, soort='d'); voet.append(q); nr += 1
# de bergen: ketens en losse toppen in rijen over de berggebieden, en een rij op de naad achter het bord
V = np.array([[q[1], q[2]] for q in uit]); nr = 0
for v in VELD:
    if v['t'] != 'Berg': continue
    g = vlak(v)
    for ry, yy in enumerate(range(52, H + 30, 50)):
        for xx in range(20 + ry % 2 * 58, B, 116):
            b = r.uniform(120, 170); cx, cy = xx + r.uniform(-16, 16), yy + r.uniform(-8, 8); iy = min(H - 2, int(cy))
            if not all(0 <= int(cx + d) < B and g[iy, int(cx + d)] for d in (-b * .36, 0, b * .36)): continue
            if ((abs(V[:, 0] - cx) < b * .5 + 20) & (V[:, 1] < cy) & (V[:, 1] > cy - b * .62)).any(): continue
            zet(f'berg{nr % 4}', cx, cy + 6, b, om=nr // 4 % 2); nr += 1
ACHTER, ZIJ = 560, 760
for y, stap, br in ((6, 205, 270), (-150, 330, 250), (-330, 300, 260), (-ACHTER + 40, 190, 300)):
    for i, x in enumerate(range(-ZIJ + 60, B + ZIJ - 60, stap)):
        if y in (-150, -330) and r.random() < .35: continue
        n = f'keten{(i + abs(y)) % 3}' if i % 3 != 1 else f'berg{(i + abs(y)) % 4}'; zet(n, x + r.uniform(-30, 30), y + r.uniform(-14, 14), br * r.uniform(.8, 1.15) * (1 if n[0] == 'k' else .62), om=i % 2)
for x, y in ((-40, 110), (B + 60, 120), (-160, 250), (B + 190, 260), (-50, 420), (B + 60, 430)): zet('berg%d' % (abs(int(x)) % 4), x, y, 190, om=int(x > 0))
for i in range(15): zet('erf', -ZIJ + 160 + i * (B + 2 * ZIJ - 320) / 14 + r.uniform(-50, 50), r.uniform(-ACHTER + 190, -70), r.uniform(105, 125), om=i % 2)
# het land achter het bord: akkers, meren en bos van het bord zelf, steeds gespiegeld naast elkaar
kaal = Image.open(R / BORD['kaal']).convert('RGB'); K = kaal.width / B; S = .72
def lap(x0, y0, b, h): return kaal.crop([round(v * K) for v in (x0, y0, x0 + b, y0 + h)]).resize((round(b * S), round(h * S)), Image.LANCZOS)
tegel = lap(505, 335, 445, 265); br, ho = tegel.size; W, HT = round((B + 2 * ZIJ) * S), round((ACHTER + 480) * S); ver = Image.new('RGB', (W, HT))
for j in range(HT // ho + 1):
    for i in range(W // br + 1):
        t = tegel.transpose(0) if i % 2 else tegel; t = t.transpose(1) if j % 2 else t; ver.paste(t, (i * br, j * ho))
a = np.dstack([np.asarray(ver).astype(float), np.zeros((HT, W))]); yy, xx = np.mgrid[0:HT, 0:W] / S; yy -= ACHTER; xx -= ZIJ
# over de rand van het bord heen, met een zachte, golvende overgang
golf = nd.gaussian_filter(r.uniform(-1, 1, (HT, W)), 14); golf = golf / abs(golf).max() * 26
binnen = np.minimum(np.minimum(xx, B - xx), yy) + golf; a[..., 3] = 255 * np.clip((34 - binnen) / 16, 0, 1); a[..., 3] *= np.clip((480 - 20 - yy) / 60, 0, 1)
Image.fromarray(a.clip(0, 255).astype('uint8')).save(SPEL / 'bord/verland.webp', quality=76, method=6)

# alles op een vel
W, x, y, rij, waar = 2048, 0, 0, 0, {}
for n, (im, _) in sorted(stuk.items(), key=lambda s: -s[1][0].height):
    if x + im.width > W: x, y, rij = 0, y + rij + 4, 0
    waar[n] = [x, y, im.width, im.height]; x += im.width + 4; rij = max(rij, im.height)
vel = Image.new('RGBA', (W, y + rij))
for n, (im, _) in stuk.items(): vel.paste(im, tuple(waar[n][:2]))
vel.save(SPEL / 'bord/rechtop.webp', quality=88, method=6)
uit.sort(key=lambda q: q[2]); j = lambda o: json.dumps(o, separators=(',', ':'))
(R / 'src/scherm/landschap-data.js').write_text('''/* gemaakt door tools/landschap_stukken.py, niet met de hand bewerken. LANDBORD: maat = het bord in bordmaten, beeld = de tekening ervan, hart = de hoofdstad,
   achter en zij = hoe ver het land achter en naast het bord doorloopt, vlam = de blauwe vlammen (vlammen = aantal beeldjes), vel = de plek van elke tekening op rechtop.webp,
   stuk = wat overeind staat: [tekening, midden, voet, breedte, gespiegeld, soort]. soort: '' = vast, 'k' = gebouw, 'd' = dier, 0 tot 3 = leger van die speler, 4 = barbaren */
const LANDBORD = ''' + j({'maat': [B, H], 'beeld': BORD['kaal'], 'hart': VELD[0]['c'], 'achter': ACHTER, 'zij': ZIJ, 'vlam': LEVEN.get('fakkel', []), 'vlammen': VLAM, 'vel': waar, 'stuk': uit}) + ';\n')
print(len(uit), 'stukken, vel', vel.size, 'ver', ver.size, {k: sum(q[5] == k for q in uit) for k in ('', 'k', 'd', 0, 1, 2, 3, 4)})
