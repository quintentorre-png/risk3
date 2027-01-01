"""Zet het bord De twee poorten (33 landen) klaar voor het spel, in dezelfde vorm als De slang.
   In:  ontwerp/borden/twee-poorten/bord.js, bord.webp, hoog.webp, land.js (gemaakt door tools/nieuw_bord.py en tools/nieuw_land.py)
   Uit: src/regels/kaart-poorten.js (landen, buren, begin), src/scherm/wereld-data-poorten.js (omtrek, plekken, beelden),
        src/scherm/landschap-data-poorten.js (beginscherm) en assets/bord/poorten/ (beelden en het licht van elk uur)
   Gebruik: python3 tools/bord_poorten.py [map van het bord]"""
import json, re, shutil, os, sys
import numpy as np
from PIL import Image, ImageFilter
M = (sys.argv[1] if len(sys.argv) > 1 else 'ontwerp/borden/twee-poorten').rstrip('/') + '/'; A = 'assets/bord/poorten/'; os.makedirs(A, exist_ok=True)
t = open(M + 'bord.js').read(); b = json.JSONDecoder().raw_decode(t[t.index('{"naam"'):])[0]; L = b['land']; N = len(L); W, H = b['maat']
SOORT = {'S': 'C', 'Z': 'C', 'D': 'D', 'V': 'V'}; NAAM = {'C': 'Hoofdstad', 'D': 'Woestijn', 'V': 'Vulkaan', 'F': 'Boerderij', 'W': 'Mijn'}
soort = [SOORT.get(l['t']) or ('W' if l['mijn'] else 'F') for l in L]
buur = [set() for _ in L]
for x, y in b['buren']: buur[x].add(y); buur[y].add(x)
mijn = [i for i, l in enumerate(L) if l['mijn']]
for x in mijn:                                                   # alle mijnen grenzen aan elkaar (Q, 1-1-2027 14:39)
    for y in mijn:
        if x != y: buur[x].add(y)
# legers die anders onder het bordje met de ronde of onder een speler staan
PLEK = {2: [2080, 84], 20: [716, 112], 29: [1216, 158]}
plek = [PLEK.get(i, l['plek']) for i, l in enumerate(L)]
ver = lambda p: (0 if p[1] < H / 2 else 2) if abs(p[0] - W / 2) < abs(p[1] - H / 2) * W / H else (1 if p[0] > W / 2 else 3)
con = [[i for i in range(1, N) if ver(plek[i]) == k] for k in range(4)]
T = [dict(t=soort[i], x=plek[i][0], y=plek[i][1], n=sorted(buur[i]), c=[], d='', l='', s=0 if soort[i] in 'CD' else 12, b=l['boer'], m={'S': 2, 'Z': 1}.get(l['t'], 0), naam=l['naam']) for i, l in enumerate(L)]
j = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
D = dict(naam='poorten', thuis=b['start'], con=con, cn=['het noorden', 'het oosten', 'het zuiden', 'het westen'], muurplek=b['muurplek'])
open('src/regels/kaart-poorten.js', 'w').write(f'''/* Het bord De twee poorten (Q, 1-1-2027): 33 landen, 9 hoofdsteden. Gemaakt door tools/bord_poorten.py, niet met de hand bewerken.
   t = soort (C hoofdstad, D woestijn, V vulkaan, F boerderij, W mijn), n = buren, s = hoeveel steden er passen, b = legers per ronde, m = minor arcana per ronde.
   Land 0 is De Middenstad. thuis = per startplek [eigen hoofdstad, tweede land]; muurplek = waar bij het begin een muur kan staan. */
const T={j(T)};
const BORDDATA={j(D)};
''')
# elk deel van een omtrek eindigt op zijn eigen beginpunt: dan klopt een land met een gat erin ook als je alle punten achter elkaar leest
def dicht(d):
    uit = ''
    for deel in re.findall(r'M[^M]+', d):
        p = re.findall(r'(-?[\d.]+)[ ,](-?[\d.]+)', deel); p = [(x, y) for x, y in p]
        if p[0] != p[-1]: p.append(p[0])
        uit += 'M' + 'L'.join(f'{x} {y}' for x, y in p) + 'Z'
    return uit
# bouwplekken: eerst de drie getekende plekken, daarna steeds iets ernaast
def plekken(l):
    s = l['stad']
    return [[x + dx, y + dy] for dx, dy in ((0, 0), (40, 16), (-38, 20), (4, 34)) for x, y in s]
V = [dict(t=NAAM[soort[i]], n=sorted(buur[i]), d=dicht(l['d']), c=plek[i], sl=plekken(l), **({'nat': l['ingang'] or plek[i]} if soort[i] in 'FWC' else {})) for i, l in enumerate(L)]
R = dict(naam='poorten', maat=[W, H], kaal=A + 'kaal.webp', hoog=A + 'hoog.webp', opening=dict(x=0, y=0, w=W, h=H, vol=1), anker={i: p for i, p in enumerate(plek)}, nacht=dict(map=A + 'nacht/', ramen=1, glim=0), steden={})
LEVEN = dict(zeg=[], zee=[], top=None, rook=[], wiek=[], kelk=[], fakkel=[], steen=[], mijn=[L[i]['ingang'] for i in mijn], raam=[], voet=[['mijn', i, L[i]['ingang'][0], L[i]['ingang'][1], 38, 11] for i in mijn])
open('src/scherm/wereld-data-poorten.js', 'w').write(f'''/* De getekende kaart De twee poorten, in kaartmaten {W} bij {H}. Zelfde vorm als wereld-data-slang.js. Gemaakt door tools/bord_poorten.py; niet met de hand bewerken.
   opening.vol = het hele bord moet in beeld en vult het scherm (bordmaat.js rekt het landschap daarvoor een klein beetje). nacht = waar het licht van dit bord staat. */
const WERELD_BORD={j(R)};
const WERELD_LEVEN={j(LEVEN)};
const WERELD_VELD={j(V)};
''')
shutil.copy(M + 'bord.webp', A + 'kaal.webp'); shutil.copy(M + 'hoog.webp', A + 'hoog.webp')
land = open(M + 'land.js').read()
for n in ('grond', 'verland', 'rechtop'): shutil.copy(M + n + '.webp', A + n + '.webp'); land = land.replace(M + n, A + n)
open('src/scherm/landschap-data-poorten.js', 'w').write(land)

# ---------- het licht van elk uur: nachtlicht.js vermenigvuldigt het bord hiermee. Steden en boerderijen geven licht, lava gloeit ----------
os.makedirs(A + 'nacht', exist_ok=True)
im = Image.open(M + 'bord.webp').convert('RGB'); a = np.asarray(im.resize((1201, 593), Image.LANCZOS)).astype(np.float32) / 255; r, g, bl = a[..., 0], a[..., 1], a[..., 2]; h, w = r.shape; s = w / W
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); vlek = lambda p, R, k: k * np.exp(-(((xx - p[0] * s) ** 2) + ((yy - p[1] * s) * 1.25) ** 2) / (2 * (R * s) ** 2))
vulk = sum(vlek(l['plek'], 200, 1) for l in L if l['t'] == 'V'); lava = ((r > .72) & (g > .18) & (g < .6) & (bl < .32) & (r - g > .22) & (vulk > .25)).astype(np.float32)
zacht = lambda m, R: np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(R * s))).astype(np.float32) / 255
stad = np.clip(sum(vlek(l['plek'], 105 if l['t'] == 'Z' else 150, 1) for l in L if l['t'] in 'SZ'), 0, 1); boer = np.clip(sum(vlek(l['plek'], 62, .6) for l in L if l['boer']), 0, 1); gloed = np.clip(zacht(lava, 16) * 3 + zacht(lava, 60) * 3, 0, 1)
for uur, (grond, sterk) in dict(ochtend=((228, 205, 214), 0), avond=((235, 186, 166), .3), schemer=((180, 140, 182), .62), nacht=((122, 142, 198), .8)).items():
    k = np.ones((h, w, 3), np.float32) * np.array(grond, np.float32); l = np.clip(stad + boer, 0, 1)[..., None] * sterk; k = k * (1 - l) + np.array((255, 218, 158), np.float32) * l
    v = gloed[..., None] * sterk; k = k * (1 - v) + np.array((255, 196, 140), np.float32) * v; Image.fromarray(k.clip(0, 255).astype(np.uint8)).save(f'{A}nacht/licht-{uur}.webp', quality=82, method=6)
vol = np.asarray(im.resize((2402, 1186), Image.LANCZOS)).astype(np.float32) / 255; m = np.asarray(Image.fromarray((zacht(lava, 3) * 255).astype(np.uint8)).resize((2402, 1186), Image.BICUBIC)).astype(np.float32)
Image.fromarray(np.dstack([(np.minimum(vol * 1.06, 1) * 255), np.clip(m * 1.3, 0, 235)]).astype(np.uint8), 'RGBA').save(A + 'nacht/ramen0.webp', quality=80, method=6)
print(N, 'landen', {k: soort.count(k) for k in 'CDVFW'}, 'con', [len(c) for c in con])
