# Terreinbeelden van PixelLab bijsnijden, gladmaken en vrijstaand maken; kaartdata van Kruisvuur klaarzetten.
import sys,json
sys.path.insert(0,'/mnt/project-files/bord-stijl')
import numpy as np
from PIL import Image,ImageFilter
B={'berg':((28,14,294,304),(1.0,.92,1.28)),'boerderij':((50,24,270,294),(1,1.2,1)),'woestijn':((14,14,306,306),(1.22,.95,.6)),'wormgat':((24,28,296,296),(1.12,.8,1.2)),'hoofdstad':((54,16,268,304),(1.2,1.06,.72)),'stad':((44,52,278,264),(1.05,1,.95))}
for n,(box,k) in B.items():
    im=Image.open(f'img/{n}-bron.png').convert('RGB').crop(box); w,h=im.size
    im=im.resize((w*3,h*3),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5)).filter(ImageFilter.UnsharpMask(2,130,2)).resize((w*2,h*2),Image.LANCZOS)
    a=np.array(im).astype(float)*np.array(k); lum=a.max(2)
    al=np.clip((lum-14)*6,0,255)
    m=Image.fromarray(al.astype('uint8')).filter(ImageFilter.GaussianBlur(.8))
    o=Image.fromarray(np.clip(a*1.12,0,255).astype('uint8')); o.putalpha(m); o.save(f'img/{n}.png')
d=json.load(open('/mnt/project-files/kaarten-4-spelers/kruisvuur.json'))[0]
T=[{k:t[k] for k in('t','h','x','y','st','d','cel','num','lot','in') if k in t} for t in d['tiles']]
open('kaart.js','w').write('const KAART='+json.dumps(T))
