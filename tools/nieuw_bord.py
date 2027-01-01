"""Maakt van een getekend bord (data.json uit /mnt/project-files/bordspel-stijlen/<naam>/) een bordbestand voor de testversie in nieuw/.
   python3 tools/nieuw_bord.py <map met data.json> <naam> [map met ander beeld]     -> nieuw/borden/<naam>/bord.js
   Maakt ook bord.webp en hoog.webp uit kaal.png (of .jpg) en hoog.png. Zonder hoog.png ligt er niets over de bezitslijnen.
   Een map met ander beeld heeft dezelfde landen, met plek.json: {bordje: {land: [x, y]}, ingang: {land: [x, y]}, vulkaan: {land: [x, y, rx]}}. Zet daarna de naam in nieuw/index.html."""
import json, math, os, sys
from PIL import Image
bron, naam = sys.argv[1], sys.argv[2]
beeld = sys.argv[3] if len(sys.argv) > 3 else bron
d = json.load(open(bron + '/data.json')); ids = d['ids']; nr = {v: k for k, v in enumerate(ids)}
W, H = d['maat']
ander = json.load(open(beeld + '/plek.json')) if beeld != bron else None
if ander: d['voet'] = [dict(soort='mijn', vak=int(i), x=q[0], y=q[1], rx=40) for i, q in ander['ingang'].items()] + [dict(soort='vulkaan', vak=int(i), x=q[0], y=q[1], rx=q[2]) for i, q in ander['vulkaan'].items()]
# het bordje met de huisjes: midden en halve breedte; daar komt niets overheen
bordje = {int(i): (q[0], q[1], 30 if d['boerderijen'][i] == 1 else 52) for i, q in ander['bordje'].items()} if ander else {}
def opBordje(i, x0, y0, x1, y1):
    if i not in bordje: return 0
    x, y, b = bordje[i]; return max(0, min(x1, x + b) - max(x0, x - b)) * max(0, min(y1, y + 24) - max(y0, y - 24)) / (b * 96)
def binnen(x, y, p):
    u = False; j = len(p) - 1
    for i in range(len(p)):
        a, b = p[i], p[j]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: u = not u
        j = i
    return u
pad = {i: d['pad'][str(i)] for i in ids}
def midden(p):
    A = x = y = 0
    for a, b in zip(p, p[1:] + p[:1]):
        k = a[0] * b[1] - b[0] * a[1]; A += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k
    return x / (3 * A), y / (3 * A)
def grens(a, b):
    """stukken rand van a die tegen b aan liggen; tegen de rand van het doek telt niet"""
    vak = {}
    for q in pad[b]: vak.setdefault((int(q[0] // 8), int(q[1] // 8)), []).append(q)
    def bij(q):
        cx, cy = int(q[0] // 8), int(q[1] // 8)
        return any(math.dist(q, r) < 7 for i in (-1, 0, 1) for j in (-1, 0, 1) for r in vak.get((cx + i, cy + j), []))
    p = pad[a]; ok = [bij(q) for q in p]
    if all(ok): return [p]
    s = next(i for i in range(len(p)) if not ok[i]); uit = []; nu = []
    for k in range(len(p) + 1):
        i = (s + k) % len(p)
        if ok[i] and k < len(p): nu.append(p[i])
        else:
            if len(nu) > 3: uit.append(nu)
            nu = []
    return uit
soort = {i: d['soort'][str(i)] for i in ids}
mijn = [i for i in ids if 'W' in soort[i]]
# een land dat helemaal binnen een ander ligt (een eiland) is een gat in dat andere land
gat = {i: [j for j in ids if j != i and all(binnen(x, y, pad[i]) for x, y in pad[j][::9])] for i in ids}
paren = [tuple(sorted(b)) for b in d['buren']]
cx, cy = midden(pad[ids[0]])
def kant(x, y):
    w = lambda v, m: 0 if abs(v) < m else (1 if v > 0 else -1)
    h, v = w(x - W / 2, W * .13), w(y - H / 2, H * .17)
    return {(0, 0): 'in het midden', (0, -1): 'in het noorden', (0, 1): 'in het zuiden', (1, 0): 'in het oosten', (-1, 0): 'in het westen',
            (1, -1): 'in het noordoosten', (1, 1): 'in het zuidoosten', (-1, -1): 'in het noordwesten', (-1, 1): 'in het zuidwesten'}[(h, v)]
def noem(i, t):
    s = soort[i]
    if t == 'S': return 'De Middenstad'
    b = s.count('F')
    k = {'Z': 'de hoofdstad', 'D': 'de woestijn', 'V': 'de vulkaan'}.get(t) or ('de mijn met boerderij' if b and 'W' in s else 'de mijn' if 'W' in s else {1: 'de boerderij', 2: 'de dubbele boerderij', 3: 'de drie boerderijen'}[b])
    return k + ' ' + kant(*midden(pad[i]))
voet = [(v['vak'], v['x'], v['y'], v['rx']) for v in d['voet']]
def rand(x, y, i): return min(math.dist((x, y), q) for j in [i, *gat[i]] for q in pad[j])
def steden(i):
    """drie plekken voor gebouwen: boerderij, vesting, toren. Ver van de rand, de legers en wat er al getekend staat"""
    p = pad[i]; L = leger(i); xs = [q[0] for q in p]; ys = [q[1] for q in p]; kan = []
    for x in range(int(min(xs)) + 20, int(max(xs)) - 19, 14):
        for y in range(int(min(ys)) + 50, int(max(ys)) - 9, 12):
            if not binnen(x, y, p) or not binnen(x, y - 30, p) or any(binnen(x, y - h, pad[j]) for j in gat[i] for h in (0, 30)): continue
            r = rand(x, y - 12, i)
            if r < 20 or x < 50 or x > W - 50 or y < 90: continue
            botst = max([0] + [70 - math.hypot((x - a) * .8, (y - b + 8) * 1.1) for v, a, b, _ in voet if v == i])
            leg = max(0, 105 - math.hypot((x - L[0]) * .85, (y - L[1] - 10) * 1.35))
            kan.append([min(r, 45) - botst * .8 - leg * 1.1 - opBordje(i, x - 42, y - 66, x + 42, y + 16) * 160, x, y])
    uit = []
    while len(uit) < 3 and kan:
        b = max(kan, key=lambda k: k[0] - sum(max(0, 84 - math.hypot(k[1] - u[0], (k[2] - u[1]) * 1.3)) * 1.3 for u in uit)); uit.append([b[1], b[2]]); kan.remove(b)
    return sorted(uit, key=lambda q: q[0])
def leger(i):
    """waar de legers staan: de plek uit de gegevens, of een betere als hoofden of getal daar over de rand vallen"""
    def ruim(x, y):
        pt = [(x - 62, y - 30), (x + 62, y - 30), (x, y - 62), (x - 30, y + 48), (x + 30, y + 48)]
        return min((rand(*q, i) if binnen(*q, pad[i]) and 0 < q[1] < H else -rand(*q, i)) for q in pt)
    a, b = d['plek'][str(i)][0][:2]
    vol = lambda x, y: opBordje(i, x - 68, y - 72, x + 68, y + 54)
    if (soort[i][0] != 'V' and 'W' not in soort[i] or ruim(a, b) > 0) and not vol(a, b): return [a, b]
    p = pad[i]; gaten = [v for v in d['voet'] if v['vak'] == i and v['soort'] in ('mijn', 'vulkaan')]; kan = []
    for x in range(int(min(q[0] for q in p)), int(max(q[0] for q in p)), 10):
        for y in range(int(min(q[1] for q in p)), int(max(q[1] for q in p)), 10):
            if binnen(x, y, p): kan.append((min(ruim(x, y), 12) - vol(x, y) * 90 - sum(max(0, 110 - math.hypot(x - v['x'], (y - v['y']) * 1.6)) * .12 for v in gaten), -math.dist((x, y), (a, b)), x, y))
    return list(max(kan)[2:])
def svg(l, dicht=False): return 'M' + 'L'.join(f'{x:g} {y:g}' for x, y in l) + ('Z' if dicht else '')
L = []
for i in ids:
    s = soort[i]; t = s[0] if s[0] in 'SZDV' else 'L'
    L.append(dict(naam=noem(i, t), t=t, boer=s.count('F'), mijn=int('W' in s), d=svg(pad[i], True) + ''.join(svg(pad[j], True) for j in gat[i]), plek=leger(i), stad=steden(i) if t in 'LV' else [], ingang=next(([v['x'], v['y']] for v in d['voet'] if v['soort'] == 'mijn' and v['vak'] == i), None)))
G = {}
for a, b in paren: G[f'{min(nr[a], nr[b])},{max(nr[a], nr[b])}'] = [svg(q, q is pad[a] or q is pad[b]) for q in grens(a, b) or grens(b, a)]
start = {}
for i, p in d['start'].items(): start.setdefault(p, []).append(nr[int(i)])
start = [sorted(start[p], key=lambda k: L[k]['t'] != 'Z') for p in sorted(start)]
B = dict(naam=d['naam'], maat=d['maat'], land=L, grens=G, buren=[[nr[a], nr[b]] for a, b in paren] , start=start, muurplek=[sorted(nr[x] for x in m['landen']) for m in d['muurplekken']])
os.makedirs(f'nieuw/borden/{naam}', exist_ok=True)
for van, naar in (('kaal', 'bord'), ('hoog', 'hoog')):
    pad_ = next((q for q in (f'{beeld}/{van}.png', f'{beeld}/{van}.jpg') if os.path.exists(q)), None)
    if not pad_: im = Image.new('RGBA', (8, 4)); im.save(f'nieuw/borden/{naam}/{naar}.webp'); continue
    im = Image.open(pad_); im.resize((int(W * 1.5), int(H * 1.5)), Image.LANCZOS).save(f'nieuw/borden/{naam}/{naar}.webp', quality=82, method=6)
open(f'nieuw/borden/{naam}/bord.js', 'w').write('/* gemaakt door tools/nieuw_bord.py, niet met de hand wijzigen */\n(window.BORDEN=window.BORDEN||{})' + f'[{json.dumps(naam)}]=' + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(L), 'landen', len(G), 'grenzen; zonder lijn:', [k for k, v in G.items() if not v], 'start', start)
for k, l in enumerate(L): print(k, l['naam'], l['t'], l['boer'], l['mijn'], l['stad'])
