# De steden die je bouwt: grote schuur, witte vesting en doornentoren, uitgesneden karton zoals de mantels (Q koos ze op 28-12).
# python3 tools/steden.py   (pillow) leest ontwerp/steden/ en schrijft assets/stad/. Alle drie staan op hetzelfde kader, zodat ze op schaal zijn.
# Verander je het kader, pas dan ook STAAN.STAD in src/scherm/staan.js aan.
import os
from PIL import Image
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
P=5; KADER=(132,182.4); PLEK=(66,162)          # beeldpunten per bordeenheid, het kader, en waar in dat kader de bouwplek ligt
BREED={'boerderij':126,'vesting':90,'schutterstoren':77.5}; ONDER=4   # breedte in bordeenheden, en hoever de voet onder de plek zakt
for n,b in BREED.items():
    q=Image.open(f'{W}/ontwerp/steden/{n}.png').convert('RGBA'); q=q.resize((round(b*P),round(q.height*b*P/q.width)),Image.LANCZOS)
    k=Image.new('RGBA',(round(KADER[0]*P),round(KADER[1]*P))); k.paste(q,(round(PLEK[0]*P-q.width/2),round((PLEK[1]+ONDER)*P)-q.height)); k.save(f'{W}/assets/stad/{n}.webp',quality=88,method=6); print(n,q.size,k.size)
