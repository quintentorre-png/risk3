# gladder dan glad_op: eerst dithering wegmiddelen waar geen lijn loopt, dan grote kleurvlakken
from prent import *
from scipy.ndimage import median_filter
def ontdither(a,t=26,s=1.1):
    a=a.astype(np.float32); m=np.stack([G(a[...,k],s) for k in range(3)],-1); med=np.stack([median_filter(a[...,k],5) for k in range(3)],-1)
    d=np.abs(med-m).max(-1); e=G(np.abs(a-m).max(-1),2.6)*1.25; w=np.clip((e-t)/t,0,1)[...,None]; return a*w+m*(1-w)
def glad2(a,F=4,n=48,dit=26,sig=.9,wob=.2):
    b=ontdither(a,dit) if dit else a.astype(np.float32); return glad_op(b.clip(0,255).astype(np.uint8),F,n,sig=sig,wob=wob)
