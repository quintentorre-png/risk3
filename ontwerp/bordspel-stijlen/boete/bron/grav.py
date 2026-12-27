import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, label, binary_dilation, binary_erosion, zoom
INK=np.array([46,33,27.])/255
PAP=np.array([236,221,186.])/255
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
def up(a,W,H,s=.55):
    a=np.stack([G(a[...,i],s) for i in range(3)],-1) if a.ndim==3 else G(a,s)
    f=lambda c:np.asarray(Image.fromarray(c.astype(np.float32),'F').resize((W,H),Image.BICUBIC))
    return np.stack([f(a[...,i]) for i in range(3)],-1) if a.ndim==3 else f(a)
def lum(a): return a@np.array([.3,.55,.15],np.float32)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def noise(H,W,s,seed=0,sym=False):
    r=np.random.default_rng(seed); h=max(4,int(H/s)+3); w=max(4,int(W/s)+3)
    n=np.asarray(Image.fromarray(r.normal(size=(h,w)).astype(np.float32),'F').resize((W,H),Image.BICUBIC))
    if sym: n=(n+n[:,::-1])/1.4
    return n
def lines(T,pitch,ang=20,bend=2.2,seed=0,cross=True,wob=.25):
    """T = toon 0 donker..1 licht -> inkt 0..1: evenwijdige lijnen die dikker worden in het donker en om de vorm heen buigen"""
    H,W=T.shape; y,x=np.mgrid[0:H,0:W].astype(np.float32)
    rel=G(T,pitch*2.2)*bend*2.2 + noise(H,W,pitch*14,seed)*wob
    d=1-T; ink=np.zeros_like(T)
    def lay(a,lo,hi,mx,p):
        a=np.deg2rad(a); ph=(x*np.sin(a)+y*np.cos(a))/p+rel
        tri=np.abs((ph%1)-.5)*2       # 0 midden van lijn
        w=np.clip((d-lo)/(hi-lo),0,1)*mx
        return np.clip((w-tri)*p*.55+ .5*(w>.02),0,1)*(w>.02)
    ink=np.maximum(ink,lay(ang,.12,.85,.62,pitch))
    if cross:
        ink=np.maximum(ink,lay(ang+62,.46,1.,.55,pitch*1.04))
        ink=np.maximum(ink,lay(ang-48,.74,1.05,.6,pitch*1.1))
    return ink
def contour(L,s=1.1,gain=9,th=.012):
    d=G(L,s*1.7)-G(L,s); return np.clip((d-th)*gain,0,1)
def wash(a,sig,lo=.62,sat=1.0,mix=.35):
    """waterverf: vlakke, lichte kleur onder de lijnen"""
    b=np.stack([G(a[...,i],sig) for i in range(3)],-1); L=lum(b)[...,None]+1e-3
    c=b/L; c=1+(c-1)*sat*ss(.02,.36,L)
    v=lo+(1-lo)*ss(.05,.75,L); H,W=L.shape[:2]
    v=v+noise(H,W,60,5)[...,None]*.02
    c=np.clip(c*v,0,1.05); return c*(1-mix)+PAP*mix
def tonal(L,g=1.0,lo=2,hi=97):
    a,b=np.percentile(L,[lo,hi]); return np.clip((L-a)/(b-a),0,1)**g
def grav(a,W,H,pitch=4.6,ang=18,g=.75,sat=.9,lo=.7,mix=.3,tint=None,sm=.55,cs=None,cg=9,bend=2.2,edge=1.0,floor=0.):
    u=up(a,W,H,sm); L=lum(u); T=tonal(L,g); T=floor+(1-floor)*T
    ink=lines(G(T,.8),pitch,ang,bend)
    c=contour(L,cs or max(1.0,W/a.shape[1]*.55),cg)*edge
    ink=np.maximum(ink,c); ink=np.maximum(ink, ss(.10,.0,T)*.80)
    w=wash(u,pitch*.9,lo,sat,mix)
    if tint is not None: w=w*tint(H,W)
    n=1-.18*np.clip(noise(H,W,3,9),-1,1)   # ongelijke afdruk
    k=np.clip(ink*n,0,1)[...,None]*.93
    return np.clip(w*(1-k)+INK*k,0,1),ink,w
def mask_bg(a,tol=.13,grow=0,holes=True,minhole=60):
    """achtergrond weg: alles wat op perkament lijkt en aan de rand vastzit (plus grote gaten)"""
    H,W,_=a.shape; bg=np.median(np.concatenate([a[:4].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)]),0)
    m=np.abs(G(a,(.6,.6,0))-bg).max(-1)<tol; lb,n=label(m)
    e=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}
    keep=np.isin(lb,list(e))
    if holes:
        sz=np.bincount(lb.ravel()); big=[i for i in range(1,n+1) if sz[i]>minhole]; keep|=np.isin(lb,big)
    return ~keep
def save(a,p,q=88): Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(p,quality=q)
