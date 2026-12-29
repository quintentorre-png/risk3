# MAGIER PAARS · geeft de gele lucht van De Magiër (assets/titel/opties.webp) een paarse kleur, voor de kaart Spelen bij het loslaten van een kaart.
# Q, 29-12: "twee van de drie zijn geel, dus één van de twee moet echt een andere kleur hebben". De inkt, de korrel en de figuur blijven zoals ze zijn.
# Vraagt numpy, pillow en opencv. Draaien vanuit de repo: python3 tools/magier_paars.py
import cv2, numpy as np
from PIL import Image
a = np.asarray(Image.open('assets/titel/opties.webp').convert('RGB')).astype(np.float32); h, w = a.shape[:2]
lab = cv2.cvtColor(cv2.medianBlur(a.astype(np.uint8), 5), cv2.COLOR_RGB2LAB).astype(np.float32)
geel = lab[int(.45 * h):int(.55 * h), int(.86 * w):int(.95 * w)].reshape(-1, 3).mean(0); toon = a[int(.45 * h):int(.55 * h), int(.86 * w):int(.95 * w)].reshape(-1, 3).mean(0)
m = (np.sqrt((((lab - geel) * [.55, 1.3, 1.3]) ** 2).sum(2)) < 27).astype(np.uint8)
# alleen de lucht: wat op tafel ligt (de munt, de beker, de staf) is door zijn inktlijn een los vlekje en houdt zijn eigen geel
n, vlek, st, mid = cv2.connectedComponentsWithStats(m, connectivity=4)
for i in range(1, n):
    x, y = mid[i][0] / w, mid[i][1] / h; b0, h0 = st[i][2] / w, st[i][3] / h
    if (x < .27 and .45 < y < .72 and b0 < .2 and h0 < .24 and st[i][4] < .03 * h * w and not (b0 < .04 and h0 < .03 and y < .5)) or (x < .6 and .69 < y < .76): m[vlek == i] = 0
m = cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), 1)[..., None]
paars = a.mean(2, keepdims=True) / toon.mean() * np.array([141, 104, 172], np.float32)
beeld = Image.fromarray((a * (1 - m) + paars * m).clip(0, 255).astype(np.uint8)); beeld.save('assets/tafel/los-speel.webp', quality=88, method=5)
# de drie kaarten klein, met hun rand: voor de knoppen naast een gekozen kaart en voor de telefoon
from PIL import ImageDraw
for naam, src in [('aanval', 'assets/tafel/los-aanval.webp'), ('speel', 'assets/tafel/los-speel.webp'), ('loop', 'assets/titel/nieuw.webp')]:
    p = Image.open(src).convert('RGB').resize((640, 930), 1); k = Image.new('RGBA', (740, 1030)); d = ImageDraw.Draw(k)
    d.rounded_rectangle((0, 0, 739, 1029), 60, fill=(24, 18, 30, 255)); d.rounded_rectangle((14, 14, 725, 1015), 48, fill=(239, 229, 210, 255)); d.rectangle((40, 40, 699, 989), fill=(24, 18, 30, 255)); k.paste(p, (50, 50))
    k.resize((222, 309), 1).save(f'assets/tafel/los-{naam}-klein.webp', quality=88, method=5)
