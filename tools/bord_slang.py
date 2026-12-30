"""Maakt src/regels/kaart-slang.js uit de gegevens van het bord De slang (Q koos het 28-12-2026).

Bron: de-slang.json van de thread die het bord ontwierp. Geef het pad mee:
    python3 tools/bord_slang.py /mnt/project-files/bordvoorstellen/de-slang/de-slang.json
Het bestand heeft dezelfde vorm als kaart.js (T en BORD), zodat de regels niet weten welk bord er ligt.
De omtrek van een land (d) is de rand van zijn zeshoeken; heeft shapely nodig.
"""
import json, math, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union

bron = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/bordvoorstellen/de-slang/de-slang.json'
D = json.load(open(bron))
L = D['landen']
assert [l['id'] for l in L] == list(range(len(L)))

# dezelfde maat als Kruisvuur: zeshoek met de punt omhoog, 97 breed, rijen 84 uit elkaar
BX, RY, R = 48.5, 84, 56
LETTER = {'hoofdstad': 'C', 'berg': 'M', 'boerderij': 'F', 'dubbele boerderij': 'F', 'mijn': 'W', 'woestijn': 'D', 'manaveld': '3'}
midden = lambda c: (c['x'] * BX, c['r'] * RY)
hoek = lambda x, y: [(x + R * math.sin(math.radians(60 * i)), y - R * math.cos(math.radians(60 * i))) for i in range(6)]

T = []
for l in L:
    pt = [midden(c) for c in l['cellen']]
    vorm = unary_union([Polygon(hoek(*p)).buffer(.6, join_style=2) for p in pt]).buffer(-.6, join_style=2)
    rand = []
    for x, y in list(vorm.exterior.coords)[:-1]:
        q = (round(x), round(y))
        if not rand or (abs(q[0] - rand[-1][0]) > 2 or abs(q[1] - rand[-1][1]) > 2): rand.append(q)
    if abs(rand[0][0] - rand[-1][0]) <= 2 and abs(rand[0][1] - rand[-1][1]) <= 2: rand.pop()
    d = 'M' + 'L'.join(f'{x},{y}' for x, y in rand) + 'Z'
    plek = [[round(x), round(y)] for c, (x, y) in zip(l['cellen'], pt) if 'bouwplek' in c['inhoud']]
    assert len(plek) == l['bouwplekken'], l['id']
    T.append({'t': LETTER[l['soort']], 'x': round(sum(p[0] for p in pt) / len(pt)), 'y': round(sum(p[1] for p in pt) / len(pt)),
              'n': sorted(l['buren'] + l['buren_via_mijn']), 'c': plek, 'd': d, 'l': '',
              's': l['bouwplekken'], 'b': l['legers_per_ronde'], 'm': l['mana_per_ronde']})

for i, t in enumerate(T):
    for n in t['n']:
        assert i in T[n]['n'], (i, n)

prov = [D['provincies'][str(i)] for i in range(1, len(D['provincies']) + 1)]  # Q, 30-12 08:55: vier provincies, twee met twee hoofdsteden en twee zonder
bord = {
    'naam': 'slang',
    # het vaste paar van elke speler en de losse landen op de kaartjes A-D
    'thuis': [s['landen'] for s in D['spelers']],
    'stuk': [[D['kaartjes'][k]] for k in 'ABCD'],
    # Q 28-12 15:19: naast je paar krijg je twee losse landen, een boerderij en een mijn. Elke regel bij boerderijen is een geldige
    # verdeling over de vier plekken: nooit in je eigen kwart of naast je paar. Q 28-12 21:25: dat geldt niet voor de mijnen, die
    # worden helemaal willekeurig verdeeld.
    'loting': {'boerderijen': sorted({tuple(p[0] for p in l) for l in D['lotingen']}), 'mijnen': sorted(p[1] for p in D['lotingen'][0])},
    'con': prov,
    'cn': ['Noord', 'Oost', 'Zuid', 'West'],
    'barbaren': {str(l['id']): l['barbaren'] for l in L if l['barbaren']},
    'hoofdsteden': 3,  # zoveel hoofdsteden moet je hebben voor het zegel (Q, 28-12 13:09)
    'zegels': ['kroon', 'stad', 'land', 'holy1', 'graan', 'ring', 'arend', 'mana', 'berg', 'kluis', 'thuis'],
    'veelGroepen': True,  # de groepen van 4, 3, 2 en 1 gaan over drie landen: op een land mogen er meer staan
}
# waar ligt een provincie echt? De namen hierboven zijn alleen goed als dit klopt
for naam, l in zip(bord['cn'], prov):
    x = sum(T[f]['x'] for f in l) / len(l); y = sum(T[f]['y'] for f in l) / len(l)
    print(naam, round(x), round(y), [L[f]['soort'] for f in l])

uit = ('/* Het bord De slang (Q, 28-12-2026): 31 landen, vijf hoofdsteden. Gemaakt door tools/bord_slang.py, niet met de hand bewerken.\n'
       '   Per land ook s = bouwplekken, b = legers per ronde, m = mana per ronde. */\n'
       'const T=' + json.dumps(T, separators=(',', ':')) + ';\n'
       'const BORDDATA=' + json.dumps(bord, separators=(',', ':')) + ';\n')
open(__file__.rsplit('/tools/', 1)[0] + '/src/regels/kaart-slang.js', 'w').write(uit)
print(len(T), 'landen, barbaren', sum(l['barbaren'] for l in L))
