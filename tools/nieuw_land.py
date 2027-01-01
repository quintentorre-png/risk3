"""Maakt het landschap achter het beginscherm van het nieuwe spel (src/scherm/landschap.js) uit een bord met losse stukken.
   python3 tools/nieuw_land.py <map met grond.png, stuk/ en stukken.json> <map van hetzelfde bord met kaal.png> <naam>
   Bijvoorbeeld: .../landen-nieuw/los-goud .../landen-nieuw/spel-goud twee-poorten   (heeft pillow, numpy en scipy nodig)
   Schrijft in ontwerp/borden/<naam>/: grond.webp (het bord zonder losse stukken), rechtop.webp (alles wat overeind staat, op een vel),
   verland.webp (het land achter en naast het bord) en land.js (LANDBORD). Poppetjes, dieren, schuren en verre bergen komen van het oude vel
   assets/bord/rechtop.webp, zodat het beginscherm dezelfde figuren houdt. Draai eerst tools/nieuw_bord.py, want de landvormen komen uit bord.js."""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; LOS, SPEL, NAAM = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]; UIT = R / 'ontwerp/borden' / NAAM
tekst = (UIT / 'bord.js').read_text(); BORD = json.JSONDecoder().raw_decode(tekst, tekst.index('=', tekst.index(f'"{NAAM}"')) + 1)[0]
B, H = BORD['maat']; LAND = BORD['land']; d = json.loads((LOS / 'stukken.json').read_text()); Z = d['maat'][0] / B  # Z = beeldpunten per bordmaat
oudtekst = (R / 'src/scherm/landschap-data.js').read_text(); OUD = json.JSONDecoder().raw_decode(oudtekst, oudtekst.index('LANDBORD = ') + 11)[0]
ACHTER, ZIJ = 560, 760; r = np.random.default_rng(8)

grond = Image.open(LOS / 'grond.png').convert('RGB'); stuk, uit, voet = {}, [], []  # stuk: naam -> tekening; uit: [naam, midden, voet, breedte, spiegel, soort]
def zet(n, x, y, b, om=0, soort=''): uit.append([n, round(x, 1), round(y, 1), round(b, 1), int(om), soort])
# 1. de stukken van het bord zelf (soort 'p'). Ze liggen plat op het beginscherm en klappen overeind. De Middenstad blijft op de grond liggen (Q, 28-12: hoofdstad plat)
for nr, land, x, y, b, h in d['stukken']:
    im = Image.open(LOS / f'stuk/{nr}.png').convert('RGBA')
    if LAND[land - 1]['t'] == 'S': grond.paste(im.resize((round(b), round(h))), (round(x - b / 2), round(y - h)), im.resize((round(b), round(h)))); continue
    stuk[f's{nr}'] = im; zet(f's{nr}', x / Z, y / Z, b / Z, soort='p'); voet.append((x / Z, y / Z))
# de bordjes met de huisjes staan alleen op het hele bord: wat daar anders is dan op de kale grond is het bordje
kaal = np.asarray(Image.open(SPEL / 'kaal.png').convert('RGB')).astype(int); g0 = np.asarray(grond).astype(int)
for i, q in enumerate(d['bordjes']):
    x0, y0, x1, y1 = (round(v) for v in (q['x'] - q['breed'] / 2 - 4, q['y'] - q['hoog'] / 2 - 4, q['x'] + q['breed'] / 2 + 4, q['y'] + q['hoog'] / 2 + 4)); y0 = max(0, y0); x0 = max(0, x0)
    a = kaal[y0:y1, x0:x1]; m = nd.binary_fill_holes(nd.binary_opening(abs(a - g0[y0:y1, x0:x1]).max(2) > 26, iterations=2)); l, n = nd.label(m)
    if not n: continue
    m = l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))); ys, xs = np.nonzero(m); im = Image.fromarray(np.dstack([a, m * 255]).astype('uint8')).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    stuk[f'b{i}'] = im; x, y = (x0 + (xs.min() + xs.max()) / 2) / Z, (y0 + ys.max()) / Z; zet(f'b{i}', x, y, im.width / Z, soort='p'); voet.append((x, y))
bordstuk = list(uit)

# 2. figuren van het oude vel
vel0 = Image.open(R / 'assets/bord/rechtop.webp').convert('RGBA'); NODIG = [n for n in OUD['vel'] if re.match(r'(man|ros|berg|keten)', n)] + ['ezel', 'geit', 'schaap', 'haas', 'graas', 'gans', 'hond', 'haan', 'varken']
for n in NODIG: x, y, b, h = OUD['vel'][n]; stuk[n] = vel0.crop((x, y, x + b, y + h))
MAAT = {'schaap': 40, 'graas': 43, 'geit': 42, 'haan': 26, 'varken': 42, 'gans': 27, 'haas': 23, 'ezel': 45, 'hond': 36, 'man': 42, 'ros': 68}
def vlak(f):
    g = Image.new('L', (B, H)); p = [tuple(map(float, q.split())) for q in re.findall(r'-?[\d.]+ -?[\d.]+', LAND[f]['d'].split('Z')[0])]; ImageDraw.Draw(g).polygon(p, fill=1); return np.asarray(g)
def plek(f, ruim, n=1500):  # de vrijste plek in een land
    ys, xs = np.nonzero(nd.distance_transform_edt(np.pad(vlak(f), 1))[1:-1, 1:-1] > ruim)
    if not len(ys): return None, 0
    k = r.integers(0, len(ys), n); V = np.array(voet); a = np.hypot((xs[k][:, None] - V[:, 0]) * .75, (ys[k][:, None] - V[:, 1]) * 1.3).min(1); i = a.argmax(); return (float(xs[k][i]), float(ys[k][i])), a[i]
# per kleur twee landen in het zichtbare stuk, met een klein leger erop
vrij = [f for f, t in enumerate(LAND) if t['t'] in 'LD' and not t['mijn']]; bezet = []
for p, (qx, qy) in enumerate(((.36, .2), (.67, .33), (.33, .58), (.56, .6))):
    for j, f in enumerate(sorted((f for f in vrij if f not in bezet), key=lambda f: np.hypot(LAND[f]['plek'][0] - qx * B, LAND[f]['plek'][1] - qy * H))[:2]):
        bezet.append(f); (x, y), _ = plek(f, 34); voet += [(x - 60, y), (x, y - 20), (x, y + 25), (x + 60, y)]
        for k, (dx, dy) in enumerate(((-32, 4), (4, -14), (40, 6))[:3 if j else 2]): s = 'ros' if k == 1 else 'man'; zet(s + str(p), x + dx, y + dy, MAAT[s], r.integers(2), p)
for f in vrij:  # barbaren op een paar van de andere landen
    q, a = plek(f, 30)
    if f not in bezet and q and a > 80 and f % 2: zet('manb', q[0] - 20, q[1], 42, 0, 4); zet('manb', q[0] + 22, q[1] + 8, 42, 1, 4); voet.append(q)
dier = ['schaap', 'graas', 'gans', 'varken', 'schaap', 'haan', 'graas', 'ezel', 'haas', 'schaap', 'hond', 'geit']; nr = 0
for f in vrij:
    if LAND[f]['t'] != 'L': continue
    for _ in range(2):
        q, a = plek(f, 22)
        if q and a > 46: n = dier[nr % len(dier)]; zet(n, *q, MAAT[n], nr % 2, 'd'); voet.append(q); nr += 1

# 3. het land ernaast is het bord in spiegelbeeld, dus alle grenzen lopen door. Wat daar staat ook
for n, x, y, b, *_ in bordstuk:
    if n[0] == 'b' or b < 20: continue
    for sx in (-x, 2 * B - x):
        if -ZIJ + 40 < sx < -20 or B + 20 < sx < B + ZIJ - 40: zet(n, sx, y, b)
# 4. achter het bord begint het opnieuw, ook met wat er staat. Op de naad en aan de horizon staan bergen
for n, x, y, b, _, soort in list(uit):
    if n[0] == 's' and soort in ('p', '') and y > H - ACHTER + 90 and y < H - 60 and b >= 20: zet(n, x, y - H, b)
for y, stap, br in ((4, 205, 250), (-250, 420, 220), (-ACHTER + 40, 190, 300)):
    for i, x in enumerate(range(-ZIJ + 60, B + ZIJ - 60, stap)):
        n = f'keten{(i + abs(y)) % 3}' if i % 3 != 1 else f'berg{(i + abs(y)) % 4}'; zet(n, x + r.uniform(-30, 30), y + r.uniform(-14, 14), br * r.uniform(.8, 1.15) * (1 if n[0] == 'k' else .62), i % 2)
S = .72; klein = grond.resize((round(B * S), round(H * S)), Image.LANCZOS); W, HT = round((B + 2 * ZIJ) * S), round((ACHTER + H) * S); ver = Image.new('RGB', (W, HT)); om = klein.transpose(0); ax, ay = round(ZIJ * S), round(ACHTER * S)
breed = np.hstack([np.asarray(q) for q in (om, klein, om)]); x0 = om.width - ax; breed = breed[:, x0:x0 + W]; a = np.asarray(ver).copy(); n = breed.shape[0]
a[ay:ay + n] = breed[:HT - ay]; a[:ay] = breed[n - ay:n]   # erachter begint hetzelfde bord opnieuw; op de naad staan bergen
yy, xx = np.mgrid[0:HT, 0:W] / S; yy -= ACHTER; xx -= ZIJ; golf = nd.gaussian_filter(r.uniform(-1, 1, (HT, W)), 14); golf = golf / abs(golf).max() * 22
alfa = np.where((xx < .5) | (xx > B - .5), 1, np.clip((16 - yy - golf) / 12, 0, 1))
Image.fromarray(np.dstack([a, alfa * 255]).clip(0, 255).astype('uint8')).save(UIT / 'verland.webp', quality=74, method=6); grond.save(UIT / 'grond.webp', quality=76, method=6)

# 5. alles op een vel
W, x, y, rij, waar = 2048, 0, 0, 0, {}
for n, im in sorted(stuk.items(), key=lambda s: -s[1].height):
    if x + im.width > W: x, y, rij = 0, y + rij + 4, 0
    waar[n] = [x, y, im.width, im.height]; x += im.width + 4; rij = max(rij, im.height)
vel = Image.new('RGBA', (W, y + rij))
for n, im in stuk.items(): vel.paste(im, tuple(waar[n][:2]))
vel.save(UIT / 'rechtop.webp', quality=86, method=6); uit.sort(key=lambda q: q[2]); m = f'ontwerp/borden/{NAAM}/'
# wie al op het beginscherm staat, en waar: [tekening, x in stuk, plek op het beginscherm]. Daar liggen geen tarotkaarten overheen
def wie(n, k=0): return [q for q in uit if q[0] == n][k]
VROEG = [('ros0', 0, 1318, 318), ('man0', 0, 1274, 327), ('man0', 1, 1360, 327), ('ros1', 0, 905, 322), ('man1', 0, 861, 330), ('varken', 0, 1432, 322), ('schaap', 0, 1585, 400), ('geit', 0, 1700, 640), ('graas', 0, 690, 452), ('hond', 0, 705, 640), ('gans', 0, 1640, 470)]
j = lambda o: json.dumps(o, separators=(',', ':'), default=float)
(UIT / 'land.js').write_text('''/* gemaakt door tools/nieuw_land.py, niet met de hand bewerken. Uitleg staat in src/scherm/landschap-data.js; hier ook: ver en vast = de beelden,
   soort 'p' = een stuk van het bord zelf, dat op het beginscherm plat ligt, en vroeg = wie daar al staat en waar */
const LANDBORD = ''' + j({'maat': [B, H], 'beeld': m + 'grond.webp', 'ver': m + 'verland.webp', 'vast': m + 'rechtop.webp', 'hart': [B / 2, H * .435], 'achter': ACHTER, 'zij': ZIJ, 'vlam': [], 'vlammen': 16,
    'vroeg': [[n, wie(n, k)[1], x, y] for n, k, x, y in VROEG if len([q for q in uit if q[0] == n]) > k], 'vel': waar, 'stuk': uit}) + ';\n')
print(len(uit), 'stukken, vel', vel.size, 'ver', ver.size, {k: sum(q[5] == k for q in uit) for k in ('', 'p', 'd', 0, 1, 2, 3, 4)})
