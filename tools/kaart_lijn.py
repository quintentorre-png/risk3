"""De zwarte inktlijn op elke speelkaart (Q, 28-12 22:28 UTC: "zorg dat dit echt zo is").
Trekt op alle beelden in assets/kaart/heel, sym en rug dezelfde lijnen: om de hele kaart, om de prent en het tekstvak, en boven en onder de naam.
Ze zijn dikker dan in de eerste tekening (9 van de 630 breed, was 4), zodat je ze ook op een kleine kaart ziet. Het bewegende venster
(src/ani/speelkaarten.css) ligt precies binnen deze lijnen: verander je hier een maat, pas die dan daar ook aan.
Draai dit na tools/kaart-stil.cjs of tools/kaart-sym.cjs. Nog een keer draaien mag, de lijnen komen steeds op dezelfde plek.
   python3 tools/kaart_lijn.py            alle kaarten
   python3 tools/kaart_lijn.py sym/5-1    alleen deze"""
import glob, math, os, random, sys
from PIL import Image, ImageDraw

INKT, LICHT, S = (24, 18, 30, 255), (232, 240, 238, 255), 3
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
NAAM = {1: 883, 2: 773, 3: 773, 4: 773, 5: 773, 6: 830, 7: 773, 8: 759, 9: 773, 10: 773, 11: 773, 12: 773, 13: 773}  # onderkant van het naamvak op de kaart met tekst


def golf(zaad):
    r = random.Random(zaad); d = [(r.uniform(.6, 1) * a, r.uniform(0, 6.3), t) for a, t in ((.8, 210), (.55, 83), (.4, 31))]
    return lambda p: sum(a * math.sin(p / t * 6.28 + f) for a, f, t in d)


def streep(d, a, b, dik, kleur, zaad, staand=False):
    """een lijn van a naar b, als met een pen: hij trilt een beetje en is niet overal even dik"""
    (x0, y0), (x1, _), g, h = a, b, golf(zaad), golf(zaad + 50); n0, n1 = (y0, b[1]) if staand else (x0, x1)
    een, twee = [], []
    for p in range(int(n0), int(n1) + 1, 3):
        o, w = g(p) * .8, dik / 2 + h(p) * .55; m = (x0 if staand else y0) + o
        een.append(((m - w) * S, p * S) if staand else (p * S, (m - w) * S)); twee.append(((m + w) * S, p * S) if staand else (p * S, (m + w) * S))
    d.polygon(een + twee[::-1], fill=kleur)


def kaart(f, l, r, t, o, dwars, neg):
    im = Image.open(f).convert('RGBA'); im = im if im.size == (630, 1080) else im.resize((630, 1080), Image.LANCZOS); B, H = im.size
    # staat de naam ergens anders dan in de lijst hierboven? Dan zou er een streep door de tekst lopen: liever stoppen
    for y in dwars[1:]:
        g = im.convert('L'); rij = [g.getpixel((x, y)) for x in range(40, 56)] + [g.getpixel((x, y)) for x in range(574, 590)]; m = sum(rij) / len(rij)
        if (m < 170) if neg else (m > 90): sys.exit(f'{f}: onder de naam ligt geen lijn op {y}, pas NAAM aan')
    laag = Image.new('RGBA', (B * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(laag); k = LICHT if neg else INKT
    for i, y in enumerate([t, o, *dwars]): streep(d, (l - 4, y), (r + 4, y), 9, k, 7 + i)
    for i, x in enumerate([l, r]): streep(d, (x, t - 4), (x, o + 4), 9, k, 20 + i, True)
    d.rounded_rectangle((0, 0, B * S - 1, H * S - 1), 38 * S, outline=INKT, width=10 * S)
    rond = Image.new('L', (B * S, H * S), 0); ImageDraw.Draw(rond).rounded_rectangle((0, 0, B * S - 1, H * S - 1), 38 * S, fill=255)
    vol = Image.new('RGBA', im.size, (20, 30, 42, 255) if neg else (239, 227, 207, 255)); vol.alpha_composite(im); vol.alpha_composite(laag.resize(im.size, Image.LANCZOS)); vol.putalpha(rond.resize(im.size, Image.LANCZOS)); vol.save(f, 'WEBP', quality=88, method=6)


def lijst(m): return [f for f in sorted(glob.glob(f'assets/kaart/{m}/*.webp')) if len(sys.argv) < 2 or f[13:-5] in sys.argv[1:]]


# alleen de lijn om de prent, doorzichtig: die ligt boven het bewegende venster (assets/kaart/lijst/, zie KAARTLEEF)
def los(naam, l, r, t, y):
    for neg in (0, 1):
        laag = Image.new('RGBA', (630 * S, 1080 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(laag); k = LICHT if neg else INKT
        streep(d, (l - 4, t), (r + 4, t), 9, k, 7); streep(d, (l - 4, y), (r + 4, y), 9, k, 9)
        for i, x in enumerate([l, r]):
            g = Image.new('RGBA', laag.size, (0, 0, 0, 0)); streep(ImageDraw.Draw(g), (x, t - 4), (x, 1026), 9, k, 20 + i, True); laag.alpha_composite(g.crop((0, 0, 630 * S, (y + 3) * S)))
        laag.resize((630, 1080), Image.LANCZOS).save(f'assets/kaart/lijst/{naam}-{neg}.webp', 'WEBP', lossless=True)


os.makedirs('assets/kaart/lijst', exist_ok=True); los('teken', 32, 598, 33, 672)
for n in sorted(set(NAAM.values())): los(f'tekst-{n}', 30, 599, 30, n - 84)
for f in lijst('heel'):
    nr, k = map(int, os.path.basename(f)[:-5].split('-')); y = NAAM[nr]; kaart(f, 30, 599, 30, 1022, [y - 84, y + 2], k)
for f in lijst('sym'):
    k = int(os.path.basename(f)[:-5].split('-')[1]); kaart(f, 32, 598, 33, 1024, [672, 758], k)
for f in lijst('rug'):
    kaart(f, 30, 599, 30, 1048, [], 0)
