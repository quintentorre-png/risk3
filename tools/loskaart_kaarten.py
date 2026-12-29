# LOSKAART-KAARTEN · maakt de drie tarotkaarten waar je een kaart op loslaat (src/scherm/loskaart.js), groot en klein.
# Echte kaarten uit de Rider-Waite van 1909. Er mag geen kaart tussen staan die ook een speelkaart in het spel is (29-12: De Dwaas en De Magiër eruit),
# en ze hebben elk een eigen kleur (Q, 29-12). Bij Bewegen (Ridder van Staven) is de lucht geel gemaakt, bij Spelen (Twee Munten, de jongleur) paars.
# Vraagt numpy, pillow en opencv, en de scans uit het npm-pakket tarot-elements. Draaien vanuit de repo: python3 tools/loskaart_kaarten.py <map met de scans>
import sys, cv2, numpy as np
from PIL import Image, ImageDraw
D, U = sys.argv[1] + '/', 'assets/tafel/'
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def kaart(n, u, lucht, kleur, wind, boven, ver=.687):
    a = cv2.cvtColor(cv2.imread(D + n + '.webp'), cv2.COLOR_BGR2RGB); h, w = a.shape[:2]
    g = a.astype(int).sum(2) < 240; k = g[80:560].mean(0); x0 = max(i for i in range(w // 8) if k[i] > .4) + 3; x1 = min(i for i in range(w * 7 // 8, w) if k[i] > .4) - 2
    q = g[:, 60:340].mean(1); y0 = max(i for i in range(h // 10) if q[i] > .45) + 3 + boven; y1 = y0 + round((x1 - x0) / ver)
    p = a[y0:y1, x0:x1]; h, w = p.shape[:2]; Y, X = np.mgrid[:h, :w].astype(np.float32)
    lab = cv2.cvtColor(cv2.medianBlur(p, 5), cv2.COLOR_RGB2LAB).astype(np.float32); B = np.zeros((h, w), np.uint8)
    # de lucht: elk stuk van de juiste kleur dat aan een van de aangewezen punten vastzit
    x, y = int(lucht[0][0] * w), int(lucht[0][1] * h); c = np.median(lab[y - 6:y + 6, x - 6:x + 6].reshape(-1, 3), 0)
    M = (np.sqrt((((lab - c) * [.6, 1.6, 1.6]) ** 2).sum(2)) < 23).astype(np.uint8); _, vlek, st, _ = cv2.connectedComponentsWithStats(M, connectivity=4)
    for fx, fy in lucht:   # het grootste stuk vlak bij het punt
        x, y = int(fx * w), int(fy * h); r = [i for i in np.unique(vlek[max(0, y - 9):y + 9, max(0, x - 9):x + 9]) if i]
        if r: B |= (vlek == max(r, key=lambda i: st[i][4])).astype(np.uint8)
        else: print(n, 'geen lucht bij', fx, fy)
    # masker voor de levende kaart (kijkdoos): rood = wat waait, groen = de figuur
    f = cv2.morphologyEx(1 - B, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); T = G(cv2.dilate(f, np.ones((7, 7), np.uint8)).astype(np.float32), 5); W = np.zeros((h, w), np.float32)
    for x, y, rx, ry, s in wind: W = np.maximum(W, ((((X - x * w) / (rx * w)) ** 2 + ((Y - y * h) / (ry * h)) ** 2) < 1) * np.float32(s))
    Image.fromarray((np.dstack([G(W, 7), T, 0 * T]) * 255).clip(0, 255).astype(np.uint8)).save(U + u + '-m.png')
    z = cv2.resize(cv2.bilateralFilter(p, 5, 22, 2), (w * 2, h * 2), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    l = z.mean(2, keepdims=True); m = cv2.resize(cv2.dilate(B, np.ones((5, 5), np.uint8)).astype(np.float32), (w * 2, h * 2))[..., None]
    z = z * (1 - m) + l / np.median(l[m > .5]) * np.array(kleur, np.float32) * m
    z = z * 1.6 - G(z, 2) * .6; l = z.mean(2, keepdims=True); z = l + (z - l) * 1.12; z = ((z - 14) * 1.03).clip(0, 255); Image.fromarray(z.astype(np.uint8)).save(U + u + '.webp', quality=88, method=5)
kaart('knight-of-wands', 'los-loop', [(.1, .1), (.88, .45), (.62, .1), (.08, .92), (.27, .88), (.72, .97), (.035, .755), (.11, .705)], (240, 208, 84), [(.83, .13, .14, .1, .8), (.3, .33, .2, .12, .3)], 0)
kaart('two-of-pentacles', 'los-speel', [(.1, .1), (.9, .3), (.12, .6), (.28, .3), (.22, .35), (.67, .42), (.11, .39), (.76, .605), (.69, .85), (.57, .8), (.78, .47)], (147, 110, 178), [(.45, .88, .5, .05, .5)], 54)
for naam in ('aanval', 'speel', 'loop'):   # klein, met hun rand: voor de knoppen naast een gekozen kaart en voor de telefoon
    p = Image.open(f'{U}los-{naam}.webp').convert('RGB').resize((640, 930), 1); k = Image.new('RGBA', (740, 1030)); d = ImageDraw.Draw(k)
    d.rounded_rectangle((0, 0, 739, 1029), 60, fill=(24, 18, 30, 255)); d.rounded_rectangle((14, 14, 725, 1015), 48, fill=(239, 229, 210, 255)); d.rectangle((40, 40, 699, 989), fill=(24, 18, 30, 255)); k.paste(p, (50, 50))
    k.resize((222, 309), 1).save(f'{U}los-{naam}-klein.webp', quality=88, method=5)
