"""Maakt van bord.webp en hoog.webp van een bord in ontwerp/borden/ het avond- en nachtbord: avond.webp, nacht.webp, avond-hoog.webp en nacht-hoog.webp.
   Vuur geeft echt licht: lava, gouden koepels, verlichte steden en boerderijen stralen hun eigen kleur terug. Draai dit opnieuw als het bord een nieuw beeld krijgt.
   Gebruik: python3 tools/nieuw_nacht.py twee-poorten"""
import sys, json, re
import numpy as np
from PIL import Image, ImageFilter
M = f'ontwerp/borden/{sys.argv[1]}/'; im = Image.open(M + 'bord.webp').convert('RGB'); hoog = Image.open(M + 'hoog.webp').convert('RGBA'); W, H = im.size
t = open(M + 'bord.js').read(); bord = json.loads(re.search(r'\]=(\{.*\});?\s*(?:const|window|$)', t, re.S).group(1)) if 0 else json.JSONDecoder().raw_decode(t[t.index('={"naam"') + 1:])[0]
s = W / bord['maat'][0]; a = np.asarray(im).astype(np.float32) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
K = 6; w, h = W // K, H // K; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); punt = lambda p: (p[0] * s / K, p[1] * s / K)
vlek = lambda p, straal, k: k * np.exp(-((xx - punt(p)[0]) ** 2 + (yy - punt(p)[1]) ** 2) / (2 * (straal * s / K) ** 2))
def zacht(m, straal): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BOX).filter(ImageFilter.GaussianBlur(straal * s / K))).astype(np.float32) / 255
def groot(m): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32)[..., None] / 255
soort = {}; [soort.setdefault(l['t'], []).append(l['plek']) for l in bord['land']]; print({k: len(v) for k, v in soort.items()}, [l['naam'] for l in bord['land'] if 'vulkaan' in l['naam']][:3])
vulk = sum(vlek(l['plek'], 190, 1) for l in bord['land'] if 'vulkaan' in l['naam'])
lava = ((r > .75) & (g > .2) & (g < .56) & (b < .3) & (r - g > .25)).astype(np.float32) * (groot(vulk)[..., 0] > .3)
stad = sum(vlek(l['plek'], 105, .8) for l in bord['land'] if l['t'] in 'SZK' or 'stad' in l['naam'].lower()); boer = sum(vlek(l['plek'], 60, .42) for l in bord['land'] if l['boer'])
gloed = np.clip(zacht(lava, 26) * 5, 0, 1) + np.clip(zacht(lava, 70) * 4, 0, .5)
def uur(a, grond, warm, sterk, vuur):
    L = groot(np.clip(stad + boer, 0, 1) * sterk); G = groot(np.clip(gloed, 0, 1) * vuur); lum = (a @ np.array([.3, .59, .11], np.float32))[..., None]
    uit = (a * .78 + lum * .22) * np.array(grond, np.float32); uit = uit + a * np.array(warm, np.float32) * L * .8 + a * np.array([1., .5, .25], np.float32) * G
    v = lava[..., None] * vuur; return np.clip(uit * (1 - v) + np.minimum(a * 1.08, 1) * v, 0, 1)
bew = lambda x, n: Image.fromarray((x * 255).astype(np.uint8)).save(M + n, quality=76, method=6)
for n, d in {'avond': dict(grond=(.98, .74, .62), warm=(.5, .34, .1), sterk=.4, vuur=.5), 'nacht': dict(grond=(.36, .42, .72), warm=(1.05, .68, .24), sterk=.95, vuur=1)}.items():
    bew(uur(a, **d), n + '.webp'); ha = np.asarray(hoog).astype(np.float32) / 255; x = uur(ha[..., :3], **d); Image.fromarray((np.dstack([x, ha[..., 3]]) * 255).astype(np.uint8), 'RGBA').save(M + n + '-hoog.webp', quality=76, method=4)
