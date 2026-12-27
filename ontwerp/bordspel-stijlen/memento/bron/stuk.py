# plastic speelstukken, met de hand gemodelleerd en doorgerekend
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
v=lambda *a:np.array(a,np.float32)
L=lambda p:np.sqrt((p*p).sum(-1))
def cap(p,a,b,r1,r2=None):
    a,b=v(*a),v(*b); r2=r1 if r2 is None else r2; d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return L(p-a-t[...,None]*d)-(r1+(r2-r1)*t)
def ell(p,c,r):
    r=v(*r); q=(p-v(*c))/r; k=L(q); return (k-1)*r.min()
def cyl(p,c,r,h,rr=.02):
    q=p-v(*c); d=np.stack([np.hypot(q[...,0],q[...,2])-r+rr,np.abs(q[...,1])-h+rr],-1); return np.minimum(d.max(-1),0)+L(np.maximum(d,0))-rr
def box(p,c,b,rr=.02,rot=0):
    q=p-v(*c); 
    if rot: s,k=np.sin(rot),np.cos(rot); q=np.stack([k*q[...,0]+s*q[...,2],q[...,1],-s*q[...,0]+k*q[...,2]],-1)
    d=np.abs(q)-v(*b)+rr; return np.minimum(d.max(-1),0)+L(np.maximum(d,0))-rr
def kegel(p,c,r,h):
    q=p-v(*c); w=np.hypot(q[...,0],q[...,2]); return np.maximum((w-r*(1-q[...,1]/h))*h/np.hypot(r,h),-q[...,1])
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def zeis(p,x,z,y0,y1):
    d=cap(p,(x,y0,z),(x+.03,y1,z),.035)
    pts=[(x+.03,y1),(x+.22,y1+.09),(x+.42,y1+.03),(x+.56,y1-.14)]
    for i in range(3): a,b=pts[i],pts[i+1]; d=np.minimum(d,cap(p,(a[0],a[1],z),(b[0],b[1],z),.055-.016*i,.039-.016*i+.005))
    return d
def man(p,o=(0,0,0),s=1.):
    p=(p-v(*o))/s
    w=np.hypot(p[...,0],p[...,2]); an=np.arctan2(p[...,2],p[...,0])
    rok=cap(p,(0,.14,0),(0,.86,0),.33,.17)+.018*np.cos(an*9)*np.clip(1-p[...,1],0,1)
    d=su(rok,ell(p,(0,1.08,.0),(.19,.23,.2)),.08); d=su(d,ell(p,(0,1.25,-.09),(.09,.13,.1)),.08)
    d=np.maximum(d,-ell(p,(0,1.05,.17),(.115,.15,.12)))           # kap
    d=np.minimum(d,ell(p,(0,1.06,.075),(.095,.115,.09)))
    for x in (-.04,.04): d=np.maximum(d,-ell(p,(x,1.075,.165),(.027,.03,.04)))
    d=su(d,cap(p,(-.17,.82,0),(-.31,.62,.2),.075,.06),.04); d=su(d,cap(p,(.17,.82,0),(.2,.58,.24),.075,.06),.04)
    d=np.minimum(d,zeis(p,-.34,.2,.06,1.42)); return d*s*.9
def voet(p,r): return cyl(p,(0,.04,0),r,.05,.03)
def leger(p): return np.minimum(man(p),voet(p,.44))
def ruiter(p):
    d=ell(p,(0,.78,0),(.5,.25,.23)); d=su(d,cap(p,(.36,.86,0),(.62,1.26,0),.17,.11),.1); d=su(d,cap(p,(.62,1.27,0),(.86,1.08,0),.115,.07),.05)
    for x,z,k in ((.34,.12,.12),(.34,-.12,-.05),(-.36,.12,-.1),(-.36,-.12,.08)):
        d=su(d,cap(p,(x,.68,z),(x+k,.38,z),.1,.06),.05); d=np.minimum(d,cap(p,(x+k,.38,z),(x+k*.4,.08,z),.055,.06))
    d=su(d,cap(p,(-.46,.88,0),(-.72,.42,0),.08,.05),.05); d=np.minimum(d,cap(p,(.62,1.42,.05),(.6,1.3,.05),.035))
    q=man(p,(-.04,.72,0),.86); d=np.minimum(d,q)
    b=p/v(1.5,1,1); return np.minimum(d,cyl(b,(0,.04,0),.5,.05,.03))*.85
def stad(p):
    d=box(p,(0,.05,0),(.72,.06,.72)); d=np.minimum(d,np.maximum(box(p,(0,.28,0),(.6,.26,.6)),-box(p,(0,.5,0),(.5,.3,.5))))
    # kantelen
    m=np.maximum(box(p,(0,.58,0),(.6,.06,.6),.0),-box(p,(0,.58,0),(.5,.2,.5),0)); u=np.where(np.abs(p[...,0])>np.abs(p[...,2]),p[...,2],p[...,0]); m=np.maximum(m,(.045-np.abs((u/.17%1)-.5)*.17)); d=np.minimum(d,m)
    for x in (-.6,.6):
        for z in (-.6,.6): d=np.minimum(d,cyl(p,(x,.4,z),.15,.4)); d=np.minimum(d,kegel(p,(x,.8,z),.21,.36))
    d=np.minimum(d,box(p,(0,.5,0),(.24,.5,.24))); d=np.minimum(d,box(p,(0,.98,0),(.28,.05,.28)))
    q=p-v(0,1.02,0); d=np.minimum(d,np.maximum((np.maximum(np.abs(q[...,0]),np.abs(q[...,2]))-.27*(1-q[...,1]/.62))*.9,-q[...,1]))
    d=np.minimum(d,box(p,(-.33,.3,.1),(.12,.22,.18),.03)); d=np.minimum(d,box(p,(.33,.34,-.1),(.12,.26,.18),.03))
    poort=np.maximum(box(p,(0,.16,.62),(.12,.16,.1)),-1); d=np.maximum(d,-poort); d=np.maximum(d,-box(p,(0,.75,.25),(.05,.1,.05)));
    return d*.85
KL={'0':(38,88,140),'1':(188,52,74),'2':(58,118,52),'3':(214,120,22),'b':(206,196,178)}
def maak(f,naam,W,H,schaal,yaw,oog,kl,pitch=.62,SS=3):
    w,h=W*SS,H*SS; y,x=np.mgrid[0:h,0:w].astype(np.float32); u=(x-w/2)/w*schaal*W/H; t=-(y-h/2)/h*schaal
    cp,sp=np.cos(pitch),np.sin(pitch); cy,sy=np.cos(yaw),np.sin(yaw)
    fw=v(-sy*cp,-sp,-cy*cp); rt=v(cy,0,-sy); up=np.cross(rt,fw).astype(np.float32)
    p=v(0,oog,0)-fw*4+u[...,None]*rt+t[...,None]*up; p=p.reshape(-1,3); dst=np.zeros(len(p),np.float32); act=np.arange(len(p)); hit=np.zeros(len(p),bool)
    for _ in range(110):
        d=f(p[act]+fw*dst[act,None]); dst[act]+=d; hit[act]|=d<.002; act=act[(d>=.002)&(dst[act]<8)]
        if not len(act): break
    P=p[hit]+fw*dst[hit,None]; e=.004; n=np.stack([f(P+v(*q)*e)-f(P-v(*q)*e) for q in ((1,0,0),(0,1,0),(0,0,1))],-1); n/=L(n)[...,None]+1e-6
    l=v(*(rt*-.55+v(0,1,0)*.95-fw*.35)); l/=L(l); hv=l-fw; hv/=L(hv)
    sh=np.ones(len(P),np.float32); t_=np.full(len(P),.03,np.float32)
    for _ in range(28): d=f(P+n*.01+l*t_[:,None]); sh=np.minimum(sh,np.clip(9*d/t_,0,1)); t_+=np.clip(d,.02,.12)
    ao=np.clip(1-sum((k*.05-f(P+n*k*.05))*(.9/k) for k in (1,2,4))*4,.25,1)
    df=np.clip(n@l,0,1)*sh; am=(.34+.2*n[:,1])*ao; sp_=np.clip(n@hv,0,1)**55*sh; rim=(1-np.clip(-(n@fw),0,1))**3*ao
    for k in kl:
        c=(np.array(KL[k])/255)**2.2; col=c*(am+df*1.05)[:,None]+(sp_*.55+rim*.10)[:,None]+c*.0
        im=np.zeros((h*w,4),np.float32); im[hit,:3]=np.clip(col,0,1)**(1/2.2); im[hit,3]=1
        im=im.reshape(h,w,4); a=im[...,3:]; 
        # slagschaduw op het bord
        s=np.roll(a[...,0],(int(.0*h),0),(0,1)); im[...,:3]*=a
        im=im.reshape(H,SS,W,SS,4).mean((1,3)); a=im[...,3:]; rgb=im[...,:3]/np.maximum(a,1e-4)
        Image.fromarray((np.dstack([rgb,a]).clip(0,1)*255).astype(np.uint8),'RGBA').save(f'uit/img/{naam}{k}.webp',quality=92)
if __name__=='__main__':
    maak(leger,'leger',108,150,2.1,.25,.72,'0123b'); maak(ruiter,'ruiter',168,176,2.45,.3,.82,'0123b'); maak(stad,'stad',176,186,2.7,.62,.62,'0123')
    W=Image.new('RGB',(1000,560),(210,195,160))
    for j,(n,q) in enumerate((('leger','0123b'),('ruiter','0123b'),('stad','0123'))):
        for i,k in enumerate(q): im=Image.open(f'uit/img/{n}{k}.webp'); W.paste(im,(i*190,j*185),im)
    W.save('/tmp/st.png')
