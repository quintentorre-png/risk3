"""De tien kaarten met de nieuwe tekst (1-1-2027) klaarzetten voor het spel.
   python3 tools/kaart_tien.py [map met n-<id>-g.webp en -u.webp]
   Maakt assets/kaart/heel/<nummer>-<0|1>.webp (de hele kaart) en assets/kaart/lijst/<nummer>-<0|1>.webp: alleen de zwarte lijn, het nummervak en het woord SNEL,
   die boven het bewegende beeld liggen (src/ani/speelkaarten.js). Voor de vier kaarten met een nieuwe prent ook de prent zelf: assets/doos/k<nummer>.webp."""
import sys, numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from scipy import ndimage as nd
BRON = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/facties/lab/b'); A = Path(__file__).resolve().parent.parent / 'assets'
ID = {1: 'nc3-magier', 2: 'nb6-herinnering', 3: 'nb12-vrouw', 4: 'nc3-heer', 5: 'nc5-oogst', 6: 'nc2-bouwmeester', 7: 'nba-genade', 8: 'nc5-oordeel', 9: 'nc4-beloofd', 10: 'nc1-opmars'}
SNEL = (3, 4, 7, 10); X0, Y0, X1, Y1 = 19, 19, 486, 470  # het venster met zijn lijn
for map_ in ('heel', 'sym', 'lijst'):
    for f in (A / 'kaart' / map_).glob('[0-9]*.webp'): f.unlink()  # de kaarten van een factie (horde-...) blijven staan
for k, kant in enumerate('gu'):
    b = {n: Image.open(BRON / f'n-{i}-{kant}.webp').convert('RGBA') for n, i in ID.items()}
    st = np.stack([np.asarray(m.convert('RGB'), float) for m in b.values()]); gelijk = st.std(0).max(-1) < 16
    # wat op alle tien hetzelfde is en vastzit aan de rand van de kaart is lijst
    gelijk = nd.binary_opening(gelijk, iterations=1); lab, _ = nd.label(gelijk); lijst = lab == lab[21, 120]
    print(kant, 'lijst in het venster:', round(float(lijst[Y0:Y1, X0:X1].mean()), 3))
    for n, m in b.items():
        m.save(A / 'kaart/heel' / f'{n}-{k}.webp', quality=90, method=6)
        ma = np.zeros(lijst.shape, bool); ma[Y0:Y1, X0:X1] = lijst[Y0:Y1, X0:X1]; ma[19:101, 202:302] = True
        if n in SNEL: ma[420:470, 361:486] = True
        ma = nd.binary_fill_holes(nd.binary_dilation(ma, iterations=1)) if ma[300, 250] else nd.binary_dilation(ma, iterations=1)
        a = Image.fromarray((ma * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)); q = m.copy(); q.putalpha(a); q.save(A / 'kaart/lijst' / f'{n}-{k}.webp', quality=90, method=6)
        if not k and n in (1, 2, 6, 7): m.convert('RGB').crop((27, 27, 475, 463)).save(A / 'doos' / f'k{n}.webp', quality=90, method=6)
