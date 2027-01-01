"""De Middenstad in inkt, voor de grote aankondiging "De hoofdstad is van ..." (src/ani/scenes/groot.js).
   python3 tools/burcht.py        opnieuw draaien als het bordbeeld verandert"""
from PIL import Image
import numpy as np
VAK = (925, 385, 1475, 630)  # waar de Middenstad staat, in de maat van het bord (2402 breed)
h = Image.open('assets/bord/poorten/hoog.webp').convert('RGBA'); s = h.size[0] / 2402
a = np.asarray(h.crop(tuple(int(v * s) for v in VAK))).astype(float); licht = a[..., :3] @ [.3, .59, .11]
uit = np.zeros(a.shape, 'uint8'); uit[..., 3] = a[..., 3] * (licht < 105)
im = Image.fromarray(uit); im = im.crop(im.getbbox()); im = im.resize((1388, round(1388 * im.size[1] / im.size[0])), Image.LANCZOS)
im.save('assets/groot/burcht.webp', quality=90); print('zet in src/ani/groot.css bij .gr-burcht: aspect-ratio', '%d/%d' % im.size)
