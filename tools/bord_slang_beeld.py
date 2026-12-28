"""Maakt het getekende bord De slang klaar voor het spel.

Leest de tekening en haar gegevens (van de thread die het bord tekent) en schrijft:
  assets/bord/slang/kaal.webp en hoog.webp   het bord en de laag met alles wat omhoog steekt
  src/scherm/wereld-data-slang.js            WERELD_BORD, WERELD_LEVEN en WERELD_VELD, net als wereld-data.js

Gebruik: python3 tools/bord_slang_beeld.py [map met kaal.png, hoog.png en data.json]
De tekening is nog niet door Q goedgekeurd: komt er een nieuwe, draai dit opnieuw en alles is vervangen.
Maten zijn die van de tekening zelf (2402 bij 1186); de land-id's zijn die van src/regels/kaart-slang.js.
"""
import json, re, sys
from pathlib import Path
from PIL import Image
from shapely.geometry import Polygon

BRON = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/bordspel-stijlen/de-slang/gekozen')  # de tekening die Q koos (28-12 17:29)
REPO = Path(__file__).resolve().parent.parent
D = json.loads((BRON / 'data.json').read_text())
B, H = D['maat']
SOORT = {'C': 'Hoofdstad', 'M': 'Berg', 'F': 'Boerderij', '3': 'Manaveld', 'W': 'Mijn', 'D': 'Woestijn'}
r1 = lambda v: round(v, 1)

# de buren komen uit de regels, zodat scherm en regels nooit uit elkaar lopen
regels = (REPO / 'src/regels/kaart-slang.js').read_text()
BUREN = [json.loads(m) for m in re.findall(r'"n":(\[[\d,]*\])', regels)]
assert len(BUREN) == len(D['pad']) == len(D['t']) == 31, (len(BUREN), len(D['pad']))

# beelden: anderhalf keer de kaartmaat is scherp genoeg voor een groot scherm en blijft klein
uit = REPO / 'assets/bord/slang'; uit.mkdir(parents=True, exist_ok=True)
for naam, kwal in (('kaal', 84), ('hoog', 88)):
    im = Image.open(BRON / f'{naam}.png'); assert im.size == (B * 2, H * 2), im.size
    im.resize((B * 3 // 2, H * 3 // 2), Image.LANCZOS).save(uit / f'{naam}.webp', quality=kwal, method=6)

voet = lambda soort: [v for v in D['voet'] if v['soort'] == soort]
velden = []
for f, pad in enumerate(D['pad']):
    p = Polygon(pad).buffer(0)
    lijn = p.simplify(.9)
    d = 'M' + 'L'.join(f'{r1(x):g} {r1(y):g}' for x, y in list(lijn.exterior.coords)[:-1]) + 'Z'
    c = p.centroid if p.contains(p.centroid) else p.representative_point()
    eigen = [v for v in D['voet'] if v['vak'] == f and v['soort'] != 'steen']
    veld = {'t': SOORT[D['t'][f]], 'n': BUREN[f], 'd': d, 'c': [r1(c.x), r1(c.y)], 'sl': [[r1(x), r1(y)] for x, y in D['sl'][str(f)]]}
    if eigen: veld['nat'] = [r1(eigen[0]['x']), r1(eigen[0]['y'])]
    velden.append(veld)

hoeven = [v for l in D['vw'].values() for v in l if v[0] == 'hoeve']  # hoeven met een molen; sinds 28-12 zijn het erven zonder molen en rook
leven = {
    'zeg': [], 'zee': [],
    # de grote kelk op de middelste hoofdstad; zonder kelk (Q, 28-12) is er geen top
    'top': [r1(D['steden']['0']['x']), r1(D['steden']['0']['y'])] if D['steden'].get('0') else None,
    'rook': [[r1(x + 14), r1(y - 44)] for _, x, y, *_ in hoeven],
    'wiek': [[r1(x + 23), r1(y - 40.5)] for _, x, y, *_ in hoeven],
    'kelk': [[r1(v['x']), r1(v['y'])] for v in voet('kelk')],
    # blauwe fakkels (Q, 28-12 19:39): midden en onderkant van elke vlam. De paal en het licht staan in de tekening, de vlam beweegt (wereld-leven.js)
    'fakkel': [[r1(x), r1(y)] for x, y in D.get('fakkel', [])],
    'steen': [[r1(v['x']), r1(v['y'])] for v in voet('steen')],
    'mijn': [[r1(v['x']), r1(v['y'])] for v in voet('mijn')],
    # de ramen die 's nachts branden (uren.js)
    'raam': [[r1(x), r1(y)] for x, y in D.get('raam', [])],
    # de voeten van alles wat op het bord staat, voor staan.js: soort, land, midden en halve maten
    'voet': [[v['soort'], v['vak'], r1(v['x']), r1(v['y']), v['rx'], v['ry']] for v in D['voet']],
}
x, y, w, h = D['zicht']
# Van het speelscherm (kaartrand "Hoeken"): waar een leger mag staan zodat het op laptop en telefoon in beeld is en niet onder
# een speler, de hand, de zegels of het menu ligt. De vier hoekhoofdsteden hebben een vaste plek.
VEILIG = {'x': [285, 2090], 'y': [100, 1090], 'dicht': [[885, 0, 1525, 186], [240, 793, 520, 900]]}
ANKER = {3: [516, 226], 9: [1867, 232], 18: [1880, 903], 24: [590, 899]}
bord = {'veilig': VEILIG, 'anker': ANKER, 'naam': 'slang', 'maat': [B, H], 'kaal': 'assets/bord/slang/kaal.webp', 'hoog': 'assets/bord/slang/hoog.webp',
        'opening': {'x': x, 'y': y, 'w': w, 'h': h}, 'steden': {k: {'x': r1(v['x']), 'y': r1(v['y']), 'z': v['z']} for k, v in D['steden'].items()}}
j = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False)
(REPO / 'src/scherm/wereld-data-slang.js').write_text(
    '/* De getekende kaart De slang, in kaartmaten %d bij %d. Zelfde vorm als wereld-data.js, plus WERELD_BORD met wat bij dit bord hoort.\n'
    '   Gemaakt door tools/bord_slang_beeld.py; niet met de hand bewerken. */\n' % (B, H)
    + f'const WERELD_BORD={j(bord)};\nconst WERELD_LEVEN={j(leven)};\nconst WERELD_VELD={j(velden)};\n')
print(len(velden), 'landen;', sum(len(v['sl']) for v in velden), 'bouwplekken;', len(voet('hoeve')), 'boerderijen')
for n in ('kaal', 'hoog'): print(n, (uit / f'{n}.webp').stat().st_size // 1024, 'kB')
