import os; os.environ['V']='a'
import numpy as np, bouw, json, cairo
from pen import *
from kaart import *
from scipy.ndimage import gaussian_filter as G
def rgba(b):
    g=lambda q:np.ndarray((b.h*b.k,b.w*b.k,4),np.uint8,q.get_data()).astype(np.float32)/255
    b.KS.flush(); b.IS.flush(); K_=g(b.KS); I=g(b.IS)[...,3:]; n=G(np.random.default_rng(3).normal(size=I.shape[:2]).astype(np.float32),.9); n/=n.std(); m=(1-np.clip(-n-1.25,0,1)*.17)[...,None]
    P=K_[...,2::-1]*m*(1-I)+np.array([24,18,30],np.float32)/255*I; A=K_[...,3:]*(1-I)+I; return Image.fromarray((np.dstack([np.where(A>0,P/np.maximum(A,1e-4),0),A]).clip(0,1)*255).astype(np.uint8))
if __name__=='__main__':
    import gebouw
    for n in ('boerderij','vesting','schutterstoren'):
        for k,q in ((8,'g'),(4,'')): b=Blad(110,152,k); getattr(gebouw,n)(b,55,112); gebouw.rand(rgba(b),k*1.5).save(f'steden/img/{n}{q}.webp',quality=90)
