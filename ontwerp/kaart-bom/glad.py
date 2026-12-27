# Maakt de pixeltekening glad: 3x groter, traptreden wegwerken, gelijke achtergrond, zachte gloed.
import sys
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
import numpy as np
def scale2x(a):
    p=np.pad(a,((1,1),(1,1),(0,0)),'edge').astype(int)
    P=p[1:-1,1:-1];A=p[:-2,1:-1];B=p[1:-1,2:];C=p[1:-1,:-2];D=p[2:,1:-1]
    eq=lambda x,y:(abs(x-y).sum(2)<70)[...,None]
    o=np.empty((a.shape[0]*2,a.shape[1]*2,3),int)
    o[::2,::2]=np.where(eq(C,A)&~eq(C,D)&~eq(A,B),A,P); o[::2,1::2]=np.where(eq(A,B)&~eq(A,C)&~eq(B,D),B,P)
    o[1::2,::2]=np.where(eq(D,C)&~eq(D,B)&~eq(C,A),C,P); o[1::2,1::2]=np.where(eq(B,D)&~eq(B,A)&~eq(D,C),D,P)
    return o.astype('uint8')
for n in sys.argv[1:]:
    im=Image.open(f'img/{n}.png').convert('RGB'); a=np.array(im)
    bg=np.median(a[:30].reshape(-1,3),0); a=np.clip(a.astype(int)-bg.astype(int)+[17,15,17],0,255).astype('uint8')
    b=Image.fromarray(scale2x(scale2x(a))).filter(ImageFilter.GaussianBlur(2.8))
    b=b.resize((1272,1896),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.4,170,2))
    s=b.resize((318,474)); m=s.convert('L').point(lambda v:0 if v<90 else min(255,(v-90)*2))
    g=Image.composite(s,Image.new('RGB',s.size),m)
    g=ImageChops.add(g.filter(ImageFilter.GaussianBlur(3)),ImageEnhance.Brightness(g.filter(ImageFilter.GaussianBlur(12))).enhance(.8))
    b=ImageChops.screen(b,ImageEnhance.Brightness(g.resize(b.size,Image.BICUBIC)).enhance(.55))
    b.save(f'img/{n}.jpg',quality=88)
