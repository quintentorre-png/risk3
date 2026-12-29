# LETTERS · maakt lib/letters/letters.css: alle lettertypes van het spel, IN het stijlblad zelf (Q, 29-12: "dat het in het spel zelf zit").
# Zo zijn ze er altijd tegelijk met de rest en zie je nooit eerst een letter van de computer. Draai dit opnieuw als een .woff2 in lib/letters/ verandert
# (dus ook na tools/kopletter.py). Vanuit de repo: python3 tools/letters.py
# Vraagt fonttools en brotli.
import base64
KOP = '''/* GEMAAKT door tools/letters.py: niet met de hand wijzigen. De lettertypes van het spel zitten hier helemaal in, zodat elke computer dezelfde letters toont
   en er nooit eerst een andere letter staat. Licenties: Alegreya Sans, Caudex en Kopletter/Kaartletter onder de SIL Open Font License; de losse tekens (vinkje, kruis,
   pijlen, ster) komen uit DejaVu Sans (LICENSE-tekens).
   Alegreya Sans: gewone tekst, met erbij de letters voor namen als Şebnem en Łukasz. Kaartletter: overgetrokken van de Rider-Waite-kaarten van 1909, alleen A tot en
   met Z, punt en vraagteken. Caudex: de cijfers daarbij. Kopletter: de Kaartletter met cijfers en leestekens, voor koppen en knoppen (tools/kopletter.py).
   Zet in elke lijst met lettertypes "Alegreya Sans" voor serif: die vangt een teken op dat de andere niet hebben. test/letters.js bewaakt dat. */
'''
from fontTools.ttLib import TTFont
def tekens(bestand): return set(TTFont(f'lib/letters/{bestand}.woff2').getBestCmap())
def bereik(codes):
    r = []
    for c in sorted(codes):
        if r and r[-1][1] == c - 1: r[-1][1] = c
        else: r.append([c, c])
    return 'unicode-range:' + ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in r) + ';'
uit = [KOP]
def letter(naam, bestand, gewicht='', extra=''):
    d = base64.b64encode(open(f'lib/letters/{bestand}.woff2', 'rb').read()).decode()
    uit.append(f'@font-face{{font-family:{naam};{gewicht and "font-weight:" + gewicht + ";"}font-display:block;{extra}src:url(data:font/woff2;base64,{d}) format("woff2")}}\n')
for w in (400, 500, 700, 800):
    al = set()
    for b in (f'alegreya-sans-latin-{w}-normal', f'alegreya-sans-latin-ext-{w}-normal', 'tekens'):   # wie een teken als eerste heeft, tekent het
        eigen = tekens(b) - al; al |= eigen; letter('"Alegreya Sans"', b, str(w), bereik(eigen))
letter('Kaartletter', 'kaartletter')
letter('Caudex', 'caudex', '700')
# iets verkleind en rechtgezet, zodat hij in een regel van gewone hoogte in het midden staat
letter('Kopletter', 'kopletter', '400 900', 'size-adjust:75%;ascent-override:112%;descent-override:46%;line-gap-override:0%;')
open('lib/letters/letters.css', 'w').write(''.join(uit))
