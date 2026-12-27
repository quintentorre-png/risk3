"""De kelk van de hoofdstad steekt boven de stadsrand uit, de woestijn in. Voor aanwijzen en oplichten hoort
de kelk bij de hoofdstad en niet bij de woestijn (Q, 27-12-2026). Dit script telt de omtrek van de kelk bij
veld 0 op, haalt hem van veld 6 af en schrijft src/scherm/wereld-kelk.js. Draai het opnieuw als het bord verandert.
Nodig: pip install shapely (gratis)."""
import json, re, subprocess
from shapely.geometry import Polygon

# omtrek van kelk, ster en watervallen op het bord (bordeenheden, 1635 bij 1090), met een paar eenheden marge
KELK = [(621, 500), (621, 415), (625, 404), (648, 398), (646, 390), (662, 384), (672, 362), (682, 384),
        (698, 390), (696, 398), (720, 404), (724, 415), (724, 500)]
HOOFDSTAD, WOESTIJN = 0, 6

velden = json.loads(subprocess.check_output(['node', '-e',
    "const fs=require('fs');console.log(JSON.stringify(new Function(fs.readFileSync('src/scherm/wereld-data.js','utf8')+';return WERELD_VELD')().map(t=>t.d)))"]))
def veelhoek(d): return Polygon([(float(a), float(b)) for a, b in re.findall(r'(-?[\d.]+)[ ,](-?[\d.]+)', d)])
def pad(p):
    assert p.geom_type == 'Polygon', p.geom_type
    return 'M' + 'L'.join(f'{round(x)} {round(y)}' for x, y in list(p.exterior.coords)[:-1]) + 'Z'
kelk = Polygon(KELK)
stad = veelhoek(velden[HOOFDSTAD]).union(kelk)
zand = veelhoek(velden[WOESTIJN]).difference(kelk.buffer(1.5))
open('src/scherm/wereld-kelk.js', 'w').write(
    '/* Gemaakt door tools/kelk_vorm.py: de kelk hoort bij de hoofdstad, niet bij de woestijn erboven. */\n'
    '/* .lijn is de grens zoals hij op het bord getekend staat: die loopt achter de kelk door (Q, 27-12 18:38 UTC). .d is de vorm om aan te tikken, met de kelk erbij. */\n'
    f'WERELD_VELD[{HOOFDSTAD}].lijn = WERELD_VELD[{HOOFDSTAD}].d; WERELD_VELD[{WOESTIJN}].lijn = WERELD_VELD[{WOESTIJN}].d;\n'
    f'WERELD_VELD[{HOOFDSTAD}].d = "{pad(stad)}";\nWERELD_VELD[{WOESTIJN}].d = "{pad(zand)}";\n')
print('klaar', round(stad.area), round(zand.area))
