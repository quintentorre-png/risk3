"""Maakt van een getekend bord (data.json uit /mnt/project-files/bordspel-stijlen/<naam>/) een bordbestand voor de testversie in nieuw/.
   python3 tools/nieuw_bord.py <map met data.json> <naam>      -> nieuw/borden/<naam>/bord.js
   Zet daarna bord.webp en hoog.webp ernaast en voeg het bord toe aan nieuw/index.html (lijst BORDLIJST)."""
import json, math, sys
bron, naam = sys.argv[1], sys.argv[2]
d = json.load(open(bron + '/data.json')); ids = d['ids']; nr = {v: k for k, v in enumerate(ids)}
W, H = d['maat']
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
def rand(x, y, i): return min(math.dist((x, y), q) for q in pad[i])
def steden(i):
    """drie plekken voor gebouwen: boerderij, vesting, toren. Ver van de rand, de legers en wat er al getekend staat"""
    p = pad[i]; L = d['plek'][str(i)][0]; xs = [q[0] for q in p]; ys = [q[1] for q in p]; kan = []
    for x in range(int(min(xs)) + 20, int(max(xs)) - 19, 14):
        for y in range(int(min(ys)) + 50, int(max(ys)) - 9, 12):
            if not binnen(x, y, p) or not binnen(x, y - 30, p): continue
            r = rand(x, y - 12, i)
            if r < 20 or x < 50 or x > W - 50 or y < 90: continue
            botst = max([0] + [70 - math.hypot((x - a) * .8, (y - b + 8) * 1.1) for v, a, b, _ in voet if v == i])
            leg = max(0, 105 - math.hypot((x - L[0]) * .85, (y - L[1] - 10) * 1.35))
            kan.append([min(r, 45) - botst * .8 - leg * 1.1, x, y])
    uit = []
    while len(uit) < 3 and kan:
        b = max(kan, key=lambda k: k[0] - sum(max(0, 84 - math.hypot(k[1] - u[0], (k[2] - u[1]) * 1.3)) * 1.3 for u in uit)); uit.append([b[1], b[2]]); kan.remove(b)
    return sorted(uit, key=lambda q: q[0])
def svg(l, dicht=False): return 'M' + 'L'.join(f'{x:g} {y:g}' for x, y in l) + ('Z' if dicht else '')
L = []
for i in ids:
    s = soort[i]; t = s[0] if s[0] in 'SZDV' else 'L'
    L.append(dict(naam=noem(i, t), t=t, boer=s.count('F'), mijn=int('W' in s), d=svg(pad[i], True), plek=d['plek'][str(i)][0][:2], stad=steden(i) if t == 'L' else [], ingang=next(([v['x'], v['y']] for v in d['voet'] if v['soort'] == 'mijn' and v['vak'] == i), None)))
G = {}
for a, b in paren: G[f'{min(nr[a], nr[b])},{max(nr[a], nr[b])}'] = [svg(q) for q in grens(a, b)]
start = {}
for i, p in d['start'].items(): start.setdefault(p, []).append(nr[int(i)])
start = [sorted(start[p], key=lambda k: L[k]['t'] != 'Z') for p in sorted(start)]
B = dict(naam=d['naam'], maat=d['maat'], land=L, grens=G, buren=[[nr[a], nr[b]] for a, b in paren] , start=start, muurplek=[sorted(nr[x] for x in m['landen']) for m in d['muurplekken']])
open(f'nieuw/borden/{naam}/bord.js', 'w').write('/* gemaakt door tools/nieuw_bord.py, niet met de hand wijzigen */\n(window.BORDEN=window.BORDEN||{})' + f'[{json.dumps(naam)}]=' + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(L), 'landen', len(G), 'grenzen; zonder lijn:', [k for k, v in G.items() if not v], 'start', start)
for k, l in enumerate(L): print(k, l['naam'], l['t'], l['boer'], l['mijn'], l['stad'])
