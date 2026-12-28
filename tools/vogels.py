# De kartonnen vogels die af en toe overvliegen: knipt ontwerp/dieren/vogels.png (vel van PixelLab, vier bij twee) in losse stukken.
# python3 tools/vogels.py   schrijft assets/dier/v-<soort>0.webp (vleugels omhoog) en 1 (vleugels omlaag)
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); M=os.path.join(W,'tools/mantels.py')
s=open(M).read(); exec(s[:s.index('def main')].replace('__file__',repr(M)))   # groter(): vergroot de tekening met gladde lijnen
N_=lambda q:len(q.convert('RGB').quantize(28,method=Image.MEDIANCUT,dither=Image.Dither.NONE).getcolors())
im=Image.open(os.path.join(W,'ontwerp/dieren/vogels.png')).convert('RGBA'); a=np.array(im); a[a[...,3]<128]=0
l,n=nd.label(nd.binary_dilation(a[...,3]>40),np.ones((3,3))); o=nd.find_objects(l); g=np.bincount(l.ravel())[1:]
t=sorted([j for j in range(n) if g[j]>900],key=lambda j:(o[j][0].stop>215,o[j][1].start)); assert len(t)==8,len(t)
for j,naam in zip(t,['duif0','duif1','kraai0','kraai1','ooievaar0','ooievaar1','zwaluw0','zwaluw1']):
    b=a.copy(); b[l!=j+1]=0; q=Image.fromarray(b,'RGBA'); q=q.crop(q.getchannel('A').getbbox()); K=3
    u=groter(q,((q.width+4)*K,(q.height+4)*K),(2*K,2*K),K,N_(q)); u.save(os.path.join(W,'assets/dier','v-'+naam+'.webp'),quality=88,method=6); print(naam,u.size)
