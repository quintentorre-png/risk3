# De grote speelstukken voor het gevecht: hetzelfde 3D-model als de kleine stukken op het bord, maar scherp genoeg voor een
# 4K-tv en in de huisstijl: vlakke kleuren, een inktlijn en arcering die om de vorm heen loopt.
# python3 tools/stukken_inkt.py   (numpy, scipy en pillow; ongeveer een halve minuut) schrijft naar assets/gevecht/
import os,sys,tempfile
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');sys.path.insert(0,os.path.join(W,'ontwerp/bordspel-stijlen/reus/bron'))
import stuk
from stuk import *
from scipy.ndimage import distance_transform_edt as E
DOEL=os.path.join(W,'assets/gevecht');os.makedirs(DOEL,exist_ok=True);TMP=tempfile.mkdtemp()
KADER={'leger':(50,66,370,586),'ruiter':(88,26,600,652)}
# de zeis krijgt hier een echt blad: plat, en smal naar de punt
def zeis(p,x,z,y0,y1):
    d=cap(p,(x,y0,z),(x+.03,y1,z),.032);q=(p-v(0,0,z))*v(1,1,1.6)
    pts=[(x+.0,y1),(x+.2,y1+.1),(x+.42,y1+.06),(x+.6,y1-.08),(x+.72,y1-.27)];r=[.075,.07,.055,.035,.01]
    for i in range(4):a,b=pts[i],pts[i+1];d=np.minimum(d,cap(q,(a[0],a[1],0),(b[0],b[1],0),r[i],r[i+1])/1.6)
    return d
stuk.zeis=zeis
def leger(p):return np.minimum(np.maximum(man(p),.03-p[...,1]),voet(p,.44))
def gbuf(f,naam,W,H,schaal,yaw,oog,pitch,SS=2):
    w,h=W*SS,H*SS;y,x=np.mgrid[0:h,0:w].astype(np.float32);u=(x-w/2)/w*schaal*W/H;t=-(y-h/2)/h*schaal
    cp,sp=np.cos(pitch),np.sin(pitch);cy,sy=np.cos(yaw),np.sin(yaw)
    fw=v(-sy*cp,-sp,-cy*cp);rt=v(cy,0,-sy);up=np.cross(rt,fw).astype(np.float32)
    p=(v(0,oog,0)-fw*4+u[...,None]*rt+t[...,None]*up).reshape(-1,3).astype(np.float32);dst=np.full(len(p),2.2,np.float32);act=np.arange(len(p));hit=np.zeros(len(p),bool)
    for _ in range(90):
        d=f(p[act]+fw*dst[act,None]).astype(np.float32);dst[act]+=d;hit[act]|=d<.0015;act=act[(d>=.0015)&(dst[act]<6)]
        if not len(act):break
    P=p[hit]+fw*dst[hit,None];e=.004;n=np.stack([f(P+v(*q)*e)-f(P-v(*q)*e) for q in((1,0,0),(0,1,0),(0,0,1))],-1);n/=L(n)[...,None]+1e-6
    l=v(*(rt*-.6+v(0,1,0)*.85-fw*.45));l/=L(l);sh=np.ones(len(P),np.float32);t_=np.full(len(P),.03,np.float32)
    for _ in range(24):d=f(P+n*.01+l*t_[:,None]);sh=np.minimum(sh,np.clip(9*d/t_,0,1));t_+=np.clip(d,.02,.12)
    ao=np.clip(1-sum((k*.05-f(P+n*k*.05))*(.9/k) for k in(1,2,4))*4,0,1)
    hv=l-fw;hv/=L(hv)
    def vol(a,leeg):
        o=np.full((h*w,)+a.shape[1:],leeg,np.float32);o[hit]=a;return o.reshape((h,w)+a.shape[1:])
    np.savez(os.path.join(TMP,naam),hit=hit.reshape(h,w),dst=vol(dst[hit],9),P=vol(P,0),n=vol(n,0),df=vol(np.clip(n@l,0,1)*sh,0),ao=vol(ao,1),sp=vol(np.clip(n@hv,0,1)**40*sh,0),SS=SS)
KL={'0':'#3f8fe0','1':'#e23a55','2':'#eebb2c','3':'#4a4358','b':'#5fae52'}
hx=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)/255
INK=hx('#18121e');BOT=hx('#f4ead0')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def inkt(naam,uit,rand=9,dicht=29.):
    z=np.load(os.path.join(TMP,naam+'.npz'));hit=z['hit'];SS=int(z['SS']);df=z['df'];ao=z['ao'];n=z['n'];P=z['P'];d=z['dst'];sp=z['sp'];h,w=hit.shape
    m=hit.astype(np.float32);lum=np.where(hit,(.30+.18*n[...,1])*ao+df*.75,0)
    lum=G(lum,2.2)/np.maximum(G(m,2.2),1e-3)
    # binnenlijnen: sprong in diepte of knik in de vorm
    gx=np.abs(np.diff(d,axis=1,prepend=d[:,:1]));gy=np.abs(np.diff(d,axis=0,prepend=d[:1]))
    e=(np.maximum(gx,gy)>.035)&hit
    kn=np.zeros((h,w),np.float32)
    for k in range(3):
        a=G(n[...,k],1.2);kn+=(np.roll(a,3,1)-np.roll(a,-3,1))**2+(np.roll(a,3,0)-np.roll(a,-3,0))**2
    e|=(kn>.42)&hit
    lijn=1-ss(1.6*SS*.8,2.2*SS*.8,E(~e))
    # arcering volgt de vorm: snedes door het beeld heen, dikker waar het donkerder is
    f1=(P@np.array([.35,1,.25],np.float32))*dicht;t1=np.abs(f1%1-.5)*2
    f2=(P@np.array([-.75,.75,.4],np.float32))*dicht;t2=np.abs(f2%1-.5)*2
    b1=ss(.50,.14,lum)*.5;b2=ss(.24,.08,lum)*.42
    aa=.10
    h1=ss(1-b1-aa,1-b1+aa,t1)*(b1>.03);h2=ss(1-b2-aa,1-b2+aa,t2)*(b2>.03)
    har=np.maximum(h1,h2)*m
    buiten=E(~hit)/SS;wob=G(np.random.default_rng(4).normal(size=(h,w)),14*SS/2);wob/=np.abs(wob).max()
    di=6+1.6*wob;om=1-ss(di-.5,di+.5,buiten);hal=1-ss(rand+3-.6,rand+3+.6,buiten)
    for k,c in KL.items():
        c=hx(c);don=c*np.array([.60,.56,.66]);li=1-(1-c)*.55;top=1-(1-c)*.12
        col=don+(c-don)*ss(.36,.42,lum)[...,None];col=col+(li-col)*ss(.80,.86,lum)[...,None];col=col+(top-col)*ss(.42,.55,G(sp,1.5))[...,None]
        ik=INK if k!='3' else hx('#120d18')
        q=np.maximum(har*.92,lijn*m)[...,None];col=col*(1-q)+ik*q
        rgb=BOT*(1-om[...,None])+ik*om[...,None];rgb=rgb*(1-m[...,None])+col*m[...,None];a=np.maximum(hal,m)
        H,W=h//SS,w//SS;ap=a.reshape(H,SS,W,SS).mean((1,3));r=(rgb*a[...,None]).reshape(H,SS,W,SS,3).mean((1,3))/np.maximum(ap,1e-4)[...,None]
        im=Image.fromarray((np.dstack([r,ap]).clip(0,1)*255).round().astype(np.uint8),'RGBA')
        im=im.crop(KADER[uit]);im.save(os.path.join(DOEL,f'{uit}{k}.webp'),quality=90,method=6)
    return hal
gbuf(leger,'g-leger',420,600,1.95,-.55,.72,.42);inkt('g-leger','leger')
gbuf(ruiter,'g-ruiter',640,680,2.35,-.35,.86,.42);inkt('g-ruiter','ruiter')
