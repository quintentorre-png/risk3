# drukbestand: 20 bij 30 inch op 300 dpi, met 1/8 inch snijrand rondom
import numpy as np, sys
from PIL import Image
def bewaar(b,vw,gebouw):
    from pen import Blad
    from sprites import rgba
    o=(b.uit(1.)*255).astype(np.uint8); im=Image.fromarray(o); k=b.k
    w_=Blad(64,64,7); gebouw.wieken(w_,32,32); s=round(64*1.12*k); w=rgba(w_).resize((s,s),Image.LANCZOS)
    for v in vw.values():
        for q in v:
            if q[0]=='hoeve': im.paste(w,(round((q[1]+25*1.12)*k-s/2),round((q[2]-44*1.12)*k-s/2)),w)
    im=im.resize((9000,6000),Image.LANCZOS) if im.size!=(9000,6000) else im; r=38
    a=np.pad(np.asarray(im),((r,r),(r,r),(0,0)),mode='reflect'); im=Image.fromarray(a); im.save('druk-bord.jpg',quality=93,subsampling=0,dpi=(300,300)); im.save('druk-bord.pdf',resolution=300.,quality=93); print('druk',im.size)
