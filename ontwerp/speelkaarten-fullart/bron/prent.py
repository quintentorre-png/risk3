# pixelbron -> gladde getekende vlakken: elke kleur als masker vergroten en opnieuw kiezen, met licht bevende rand
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as MC
def glad_op(a,F=3,n=20,sig=.75,wob=.55,seed=1,donker=.10):
    h,w=a.shape[:2]; q=Image.fromarray(a[...,:3]).quantize(n,method=Image.MEDIANCUT,kmeans=3); pal=np.array(q.getpalette()[:n*3]).reshape(-1,3).astype(np.float32); ix=np.asarray(q); n=len(pal)
    H,W=h*F,w*F; r=np.random.default_rng(seed); f=lambda s:G(r.normal(size=(H,W)).astype(np.float32),s)
    u,v=f(5),f(5); u*=wob/u.std(); v*=wob/v.std(); y,x=np.mgrid[0:H,0:W].astype(np.float32); y=(y+.5)/F-.5+u; x=(x+.5)/F-.5+v
    lum=pal@[.3,.55,.15]; best=np.full((H,W),-1,np.float32); o=np.zeros((H,W,3),np.float32)
    for j in range(n):
        m=G((ix==j).astype(np.float32),sig); z=MC(m,[y,x],order=1,mode='nearest')*(1+donker*2*(lum[j]<45)); k=z>best; best[k]=z[k]; o[k]=pal[j]
    return o
def palet(o,sat=1.0,gam=1.0):
    l=o@np.array([.3,.55,.15],np.float32); return np.clip(l[...,None]+(o-l[...,None])*sat,0,255)
def korrel(o,s=1.,seed=4):
    h,w=o.shape[:2]; r=np.random.default_rng(seed); n=G(r.normal(size=(h,w)).astype(np.float32),.9); n/=n.std()
    l=np.clip(n-1.2,0,1)[...,None]*.18*s; d=np.clip(-n-1.3,0,1)[...,None]*.18*s; lm=(o.mean(-1,keepdims=True)>28)
    return np.clip(o*(1-l*lm)+np.array([237,224,190])*l*lm,0,255)*(1-d)
