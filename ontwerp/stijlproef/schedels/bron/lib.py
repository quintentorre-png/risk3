import numpy as np, cv2
from PIL import Image
INK=np.array([24,19,16],float); PAPER=np.array([236,228,208],float)
rng=np.random.default_rng(7)
def noise(h,w,cell,seed=0,octaves=1):
    r=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); a=1;tot=0
    for o in range(octaves):
        c=max(1,cell/2**o); g=r.normal(size=(int(h/c)+4,int(w/c)+4)).astype(np.float32)
        out+=a*cv2.resize(g,(w+int(3*c),h+int(3*c)),interpolation=cv2.INTER_CUBIC)[:h,:w]; tot+=a*a; a*=.5
    out/= (out.std()+1e-6); return out
def grave(im,scale,outscale=1,period=5.5,seed=1,bg=None,gamma=1.0,wit=.80,zwart=.24):
    """grijs beeld -> houtsnede: tonen worden gutslijnen. period in eindpixels. geeft (ink 0..1, alpha 0..1)"""
    a=np.array(im.convert('RGBA')).astype(np.float32)/255
    g=a[...,:3]@np.array([.3,.59,.11],np.float32); al=a[...,3]
    g=g*al+(1-al)*1.0
    S=scale*3; h,w=g.shape; H,W=int(h*S),int(w*S)
    g=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); al=cv2.resize(al,(W,H),interpolation=cv2.INTER_CUBIC)
    # ruwe hand: kleine vervorming
    dx=noise(H,W,9*S/2,seed)*S*.33; dy=noise(H,W,9*S/2,seed+1)*S*.33
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    g=cv2.remap(g,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    al=cv2.remap(al,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    sg=S*.42; g=cv2.GaussianBlur(g,(0,0),sg)
    al=cv2.GaussianBlur(al,(0,0),sg)
    g=np.clip(g,0,1)**gamma
    p=period*3
    ph=(xx*.42+yy*.91)/p+noise(H,W,40*S/2,seed+2)*.35
    tri=np.abs((ph%1)*2-1)            # 0..1
    T=zwart+(wit-zwart)*tri
    T=T+noise(H,W,2.2*S,seed+3)*.03
    ink=1/(1+np.exp(-(T-g)*26))
    ink[g<zwart-.02]=1
    a2=(al>.5).astype(np.float32)
    ink=cv2.resize(ink,(W//3,H//3),interpolation=cv2.INTER_AREA); a2=cv2.resize(a2,(W//3,H//3),interpolation=cv2.INTER_AREA)
    return np.clip(ink,0,1),np.clip(a2,0,1)
def rand(ink,a,px):
    """witte gutsrand om een los plaatje"""
    p=int(px+3); ink=np.pad(ink,p);a=np.pad(a,p)
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(px)+1,)*2)
    d=cv2.GaussianBlur(cv2.dilate(a,k),(0,0),max(.6,px*.3)); d=np.clip((d-.5)*3+.5,0,1)
    return ink*a,d
def slijt(ink,seed=5,s=1.0):
    """versleten inkt: witte spikkels in zwart"""
    h,w=ink.shape
    n=noise(h,w,2.2*s,seed)+noise(h,w,60*s,seed+1)*.5
    f=np.clip((n-2.75)*2.5,0,1); return ink*(1-f*.85)
def save_rgba(ink,a,fn,kleur=None,papier=PAPER):
    rgb=papier*(1-ink[...,None])+INK*ink[...,None]
    Image.fromarray(np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8),'RGBA').save(fn,quality=86,method=5)
