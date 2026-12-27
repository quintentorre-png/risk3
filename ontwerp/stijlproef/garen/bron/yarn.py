import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
import contourpy
from font import cat
rng=np.random.default_rng(7)
def hx(c):
    c=c.lstrip('#'); return np.array([int(c[i:i+2],16) for i in (0,2,4)])/255.
_n1=nd.gaussian_filter1d(rng.normal(size=8192),1.0,mode='wrap');_n1/=_n1.std()
_fib=nd.gaussian_filter(rng.normal(size=(512,64)),(5,.55),mode='wrap');_fib/=_fib.std()
def n1(x): 
    i=np.floor(x).astype(int); f=x-i; f=f*f*(3-2*f); return _n1[i%8192]*(1-f)+_n1[(i+1)%8192]*f

class Doek:
    """W,H in css-maat, S = schaal. Vormen overschrijven elkaar; elke zichtbare vlek krijgt draden die zijn omtrek volgen."""
    def __init__(s,W,H,S=2):
        s.W,s.H,s.S=W,H,S; s.w=int(round(W*S)); s.h=int(round(H*S))
        s.L=np.zeros((s.h,s.w),np.int32); s.spec=[None]; s.cords=[]; s.wob=None
        s.T=np.eye(3)
    def st(s,w=2.6,edge=(),fill=('#888888',),jit=.05,zacht=0):
        s.spec.append(dict(w=w,edge=[hx(c) for c in edge],fill=[hx(c) for c in fill],jit=jit,zacht=zacht)); return len(s.spec)-1
    def tr(s,P):
        P=np.asarray(P,float); return P@s.T[:2,:2].T+s.T[:2,2]
    def at(s,x=0,y=0,k=1,flip=False,rot=0):
        d=s;c,q=np.cos(rot),np.sin(rot); M=np.array([[c*k*(-1 if flip else 1),-q*k,x],[q*k*(-1 if flip else 1),c*k,y],[0,0,1.]])
        class C:
            def __enter__(_): _.o=d.T; d.T=d.T@M
            def __exit__(_,*a): d.T=_.o
        return C()
    def mask(s,polys):
        im=Image.new('L',(s.w,s.h)); dr=ImageDraw.Draw(im)
        for P in polys:
            Q=s.tr(P)*s.S; dr.polygon([tuple(p) for p in Q],fill=255)
        return np.asarray(im)>0
    def shape(s,P,st,clip=None):
        """P: Nx2 of lijst ervan"""
        if not isinstance(P,list): P=[P]
        if isinstance(st,dict): st=s.st(**st)
        m=s.mask(P)
        if clip is not None: m&=clip
        s.L[m]=st; return m
    def cord(s,P,c,w=2.6): 
        s.cords.append((s.tr(P),hx(c),w*np.sqrt(abs(np.linalg.det(s.T[:2,:2])))))
    def text(s,T,c,w):
        for P in T: s.cord(P,c,w)
    # --- draden ---
    def _strands(s):
        L=s.L; b=np.zeros(L.shape,bool)
        e=L[:,1:]!=L[:,:-1]; b[:,1:]|=e; b[:,:-1]|=e
        e=L[1:]!=L[:-1]; b[1:]|=e; b[:-1]|=e
        b[0]=b[-1]=True; b[:,0]=b[:,-1]=True
        D=nd.distance_transform_edt(~b)+.5
        W=np.array([1.]+[sp['w']*s.S for sp in s.spec[1:]])[L]
        F=D/W
        if s.wob is not None: F=F+s.wob*np.clip((F-1.5)/3,0,1)
        F=nd.gaussian_filter(F,.9)
        F=np.where(L==0,0,F)
        X=[];TT=[];SS=[];C=[];WW=[]
        cg=contourpy.contour_generator(z=F.astype(np.float32),name='serial')
        mx=int(F.max())+1; sid=0
        fmax=nd.maximum_filter(F,3)
        for k in range(mx):
            for P in cg.lines(k+.5):
                if len(P)<4: continue
                sid+=1; X.append((P,k,sid))
        px=[];pt=[];ps=[];pc=[];pw=[]
        for P,k,i in X:
            r=s._res(P,.8)
            if r is None: continue
            Q,t,a=r
            m=Q[len(Q)//2]; 
            j=np.clip(np.round(Q[::max(1,len(Q)//9)]).astype(int),0,[s.w-1,s.h-1]); l=np.bincount(L[j[:,1],j[:,0]]).argmax()
            if l==0: continue
            sp=s.spec[l]; w=sp['w']*s.S; ne=len(sp['edge'])
            c=sp['edge'][k] if k<ne else sp['fill'][(k-ne)%len(sp['fill'])]
            jt=sp['jit']; c=c*(1+rng.normal()*jt)
            o=rng.uniform(0,8192); d=n1(a/(w*5)+o)*w*.07
            Q=Q+np.c_[-t[:,1],t[:,0]]*d[:,None]
            v=1+n1(a/(w*9)+o+99)*jt*.8
            px.append(Q);pt.append(t);ps.append(a+o);pc.append(c[None]*v[:,None]);pw.append(np.full(len(Q),w))
        # vuldraadje op de middenlijn waar een draad ontbreekt
        fr=(F+.5)%1.0; gy,gx=np.gradient(nd.gaussian_filter(F,1.2))
        gm=np.hypot(gx,gy)*W
        r=(fr>.56)&(gm<.62)&(L>0)&(F>=fmax-.10)
        # verdun
        ys,xs=np.nonzero(r)
        if len(ys):
            a=np.hypot; Hyy,Hyx=np.gradient(gy); Hxy,Hxx=np.gradient(gx)
            th=.5*np.arctan2(2*Hxy[ys,xs],Hxx[ys,xs]-Hyy[ys,xs]) # richting grootste kromming (abs)
            e1=np.c_[np.cos(th),np.sin(th)]
            q=lambda e:abs(Hxx[ys,xs]*e[:,0]**2+2*Hxy[ys,xs]*e[:,0]*e[:,1]+Hyy[ys,xs]*e[:,1]**2)
            e2=np.c_[-e1[:,1],e1[:,0]]; t=np.where((q(e1)>q(e2))[:,None],e2,e1)
            t*=np.where((t[:,:1]<0),-1,1)
            # alleen echte rug: F groter dan opzij
            n=np.c_[-t[:,1],t[:,0]]; g=lambda o:nd.map_coordinates(F,[ys+o*n[:,1],xs+o*n[:,0]],order=1,mode='nearest')
            ok=(F[ys,xs]>=g(1.5))&(F[ys,xs]>=g(-1.5)); ys,xs,t=ys[ok],xs[ok],t[ok]
            l=L[ys,xs]; k=np.floor(F[ys,xs]+.5).astype(int); c=np.zeros((len(ys),3))
            for u in np.unique(l):
                sp=s.spec[u]; ne=len(sp['edge']); tab=np.array(sp['edge']+[sp['fill'][i%len(sp['fill'])] for i in range(400)]); mm=l==u; c[mm]=tab[k[mm]]
            Q=np.c_[xs,ys].astype(float)
            px.append(Q);pt.append(t);ps.append((Q*t).sum(1)+4000);pc.append(c);pw.append(W[ys,xs])
        return [np.concatenate(v) for v in (px,pt,ps,pc,pw)]
    def _res(s,P,step):
        d=np.hypot(*np.diff(P,axis=0).T); a=np.r_[0,np.cumsum(d)]
        if a[-1]<.3: return None
        n=max(3,int(a[-1]/step)); u=np.linspace(0,a[-1],n); keep=np.r_[True,d>1e-9]
        Q=np.c_[np.interp(u,a[keep],P[keep,0]),np.interp(u,a[keep],P[keep,1])]
        t=np.gradient(Q,axis=0); t=nd.gaussian_filter1d(t,1.5,axis=0,mode='nearest'); t/=np.hypot(*t.T)[:,None]+1e-9
        return Q,t,u
    def _shade(s,smp,zac=None):
        Q,t,a,c,w=smp
        ix=np.clip(np.round(Q[:,0]).astype(int),0,s.w-1); iy=np.clip(np.round(Q[:,1]).astype(int),0,s.h-1)
        g=np.full((s.h,s.w),-1,np.int32); g[iy,ix]=np.arange(len(Q))
        (jy,jx)=nd.distance_transform_edt(g<0,return_distances=False,return_indices=True)
        j=g[jy,jx]; yy,xx=np.mgrid[0:s.h,0:s.w].astype(np.float32)
        dx=xx-Q[j,0]; dy=yy-Q[j,1]; tx,ty=t[j,0],t[j,1]
        off=-dx*ty+dy*tx; al=dx*tx+dy*ty; ww=w[j]
        dist=np.hypot(off,np.maximum(0,abs(al)-1))
        o=off/(ww*.5); A=a[j]+al
        pitch=ww*1.55
        ph=A/pitch+o*.52
        fr=_fib[(np.floor((A*.55+o*ww*.55)/s.S*3)).astype(int)%512,(np.floor(o*7+ph*0+ (A/pitch)*9)).astype(int)%64]
        o2=np.clip(o+fr*.05,-1.15,1.15); h=np.sqrt(np.clip(1-(o2*.93)**2,0.0,1))
        ply=abs(np.cos(np.pi*ph)); 
        nx=o2*-ty; ny=o2*tx
        # bolling van de losse streng: helling langs de draad
        sl=np.sin(2*np.pi*ph)*.26; nx=nx+sl*tx; ny=ny+sl*ty
        lam=np.clip((-.46*nx-.60*ny+.72*h),0,1.2)
        sh=.30+.86*lam; sh*=.60+.40*ply**.55; sh*=1+fr*.12
        sh*=.42+.58*np.clip((1.06-abs(o2))/.34,0,1)
        if zac is not None: sh=sh+(1.0-sh)*zac
        spc=np.clip(-.40*nx-.52*ny+.80*h,0,1)**9*ply*.085
        col=c[j]*sh[...,None]*1.24; g_=col.mean(-1,keepdims=True); col=g_+(col-g_)*1.06
        col=col+spc[...,None]*(.35+.65*c[j])+.012
        return col,dist/(ww*.5)
    def render(s):
        col,_=s._shade(s._strands(),np.array([0.]+[q['zacht'] for q in s.spec[1:]],np.float32)[s.L])
        if s.cords:
            v=[[],[],[],[],[]]
            for P,c,w in s.cords:
                r=s._res(P*s.S,.6)
                if r is None: continue
                Q,t,a=r; o=rng.uniform(0,4000); W=w*s.S
                Q=Q+np.c_[-t[:,1],t[:,0]]*(n1(a/(W*4)+o)*W*.05)[:,None]
                for q,z in zip(v,(Q,t,a+o,np.repeat(c[None],len(Q),0)*(1+n1(a/(W*6)+o)[:,None]*.03),np.full(len(Q),W))): q.append(z)
            c2,d=s._shade([np.concatenate(q) for q in v])
            sd=nd.shift(d,(1.2*s.S*.6,1.0*s.S*.6),order=1,mode='nearest')
            col=col*(1-.6*np.clip((1.62-sd)/.55,0,1))[...,None]
            a=np.clip((1.04-d)*3.2,0,1)[...,None]; col=col*(1-a)+c2*a
        return np.clip(col,0,1)
    def save(s,fn,q=80,alpha=False):
        c=(s.render()*255).astype(np.uint8)
        if alpha:
            m=s.L>0
            if s.cords: pass
            A=nd.gaussian_filter(m.astype(float),.7); c=np.dstack([c,(np.clip(A*1.6-.3,0,1)*255).astype(np.uint8)])
        im=Image.fromarray(c); im.save(fn,**({'quality':q,'method':5} if fn.endswith('webp') else {})); return im
# --- vormhulp ---
def ell(x,y,a,b=None,rot=0,n=72,p=(0,2*np.pi)):
    b=a if b is None else b; t=np.linspace(*p,n); q=np.c_[a*np.cos(t),b*np.sin(t)]; c,s=np.cos(rot),np.sin(rot)
    return q@np.array([[c,s],[-s,c]])+[x,y]
def pl(*P): return np.array(P,float).reshape(-1,2)
def bl(*P,n=9): return cat(pl(*P),True,n)
def cu(*P,n=9): return cat(pl(*P),False,n)
def star(x,y,r1,r2,n,rot=0):
    t=np.arange(2*n)*np.pi/n+rot-np.pi/2; r=np.where(np.arange(2*n)%2==0,r1,r2); return np.c_[x+r*np.cos(t),y+r*np.sin(t)]
def dik(P,w,w2=None,cap=True):
    """polylijn met (verlopende) dikte als vlak"""
    P=np.asarray(P,float); t=np.gradient(P,axis=0); t/=np.hypot(*t.T)[:,None]+1e-9; n=np.c_[-t[:,1],t[:,0]]
    W=np.linspace(w,w if w2 is None else w2,len(P))[:,None]/2
    out=[np.vstack([P+n*W,(P-n*W)[::-1]])]
    if cap: out+=[ell(*P[0],W[0,0],n=24),ell(*P[-1],max(.1,W[-1,0]),n=24)]
    return out
def mir(P,x=0): 
    if isinstance(P,list): return [mir(p,x) for p in P]
    q=np.array(P,float); q[:,0]=2*x-q[:,0]; return q
