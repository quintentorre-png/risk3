# kleurplaat -> gravure: zwarte vlakken blijven, middentonen worden arceerlijnen
from prent import *
a=np.asarray(Image.open('rit.png').convert('RGB'))[13:619,12:411]
print(a.shape)
F=4; o=glad_op(a,F,22,wob=.4); np.save('rit.npy',o.astype(np.uint8)); Image.fromarray(o.astype(np.uint8)).save('rit4.png')
f=o/255.; l=f@[.3,.55,.15]; H,W=l.shape; y,x=np.mgrid[0:H,0:W].astype(np.float32)
r=np.random.default_rng(2); n=G(r.normal(size=(H,W)).astype(np.float32),14); n/=n.std(); m=G(r.normal(size=(H,W)).astype(np.float32),2); m/=m.std()
def lijnen(h,p,d):   # d = dikte 0..1
    t=np.deg2rad(h); u=(x*np.sin(t)+y*np.cos(t)+n*2.2)/p; z=np.abs((u%1)-.5)*2; return np.clip((d+m*.05-z)*p*.5+.5,0,1)
ls=G(l,2.)
ink=np.clip((.135-l)*30,0,1)                                    # diep zwart
rood=(f[...,0]-f[...,2]>.2)&(l<.35); blauw=(l<.33)&~rood; geel=(f[...,0]-f[...,2]>.3)&(l>.45)
ink=np.maximum(ink, blauw*lijnen(35,11,.52)); ink=np.maximum(ink, rood*lijnen(0,13,.36))
# randen tussen kleurvlakken
g=np.hypot(*np.gradient(G(o.astype(np.float32).mean(-1),1.6))); ink=np.maximum(ink,np.clip((g-9)/9,0,1))
Image.fromarray(((1-ink)*255).astype(np.uint8)).save('ink.png')
