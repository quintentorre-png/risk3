# penlijn en litho-vlakken: twee lagen (kleur, inkt); een vorm dekt de inkt eronder af
import cairo, numpy as np, math
from kaart import *
class Blad:
    def __init__(s,w,h,k=2):
        s.w,s.h,s.k=w,h,k; s.KS=cairo.ImageSurface(cairo.FORMAT_ARGB32,round(w*k),round(h*k)); s.IS=cairo.ImageSurface(cairo.FORMAT_ARGB32,round(w*k),round(h*k))
        s.c=cairo.Context(s.KS); s.i=cairo.Context(s.IS); s.r=np.random.default_rng(21)
        for q in (s.c,s.i): q.scale(k,k); q.set_line_join(cairo.LINE_JOIN_ROUND); q.set_line_cap(cairo.LINE_CAP_ROUND)
    def pad(s,c,p,dicht=True):
        c.new_path(); c.move_to(*p[0]); [c.line_to(*q) for q in p[1:]]
        if dicht: c.close_path()
    def clip(s,p):
        for c in (s.c,s.i): c.save(); s.pad(c,p); c.clip()
    def los(s):
        for c in (s.c,s.i): c.restore()
    def vorm(s,p,kl,rand=1.4,a=1.,wis=True):
        s.pad(s.c,p); s.c.set_source_rgba(*[v/255 for v in kl],a); s.c.fill()
        if wis: s.i.set_operator(cairo.OPERATOR_CLEAR); s.pad(s.i,p); s.i.fill(); s.i.set_operator(cairo.OPERATOR_OVER)
        if rand: s.pen(list(p)+[p[0],p[1]],rand,spits=False)
    def lint(s,p,w,wob=.6,spits=True,stap=2.2):
        p=np.asarray(p,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        if d[-1]<.5: return None
        n=max(4,int(d[-1]/stap)+1); t=np.linspace(0,d[-1],n); q=np.stack([np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])],1)
        def ruis(l):
            m=max(3,int(d[-1]/l)+3); return np.interp(np.linspace(0,m-1,n),np.arange(m),s.r.normal(size=m))
        tn=np.gradient(q,axis=0); tn/=np.hypot(*tn.T)[:,None]+1e-6; nm=np.stack([-tn[:,1],tn[:,0]],1)
        q=q+nm*(ruis(9)*.35*wob)[:,None]
        b=w*np.clip(.78+.30*ruis(16)+.1*ruis(5),.35,1.5)
        if spits: u=np.linspace(0,1,n); b=b*np.clip(np.minimum(u*5+.25,(1-u)*2.6+.08),0,1)
        return np.r_[q+nm*b[:,None]/2,(q-nm*b[:,None]/2)[::-1]]
    def pen(s,p,w=1.3,kl=None,a=1.,wob=.6,spits=True):
        """kl None = inkt, anders een kleurlijn op de kleurlaag"""
        l=s.lint(p,w,wob,spits)
        if l is None: return
        c=s.i if kl is None else s.c; c.set_source_rgba(*([0,0,0] if kl is None else [v/255 for v in kl]),a); s.pad(c,l); c.fill()
    def arceer(s,p,hoek,st,w=.9,kl=None,a=1.,los_=.15,buig=0):
        p=np.asarray(p,float); m=p.mean(0); R=np.hypot(*(p-m).T).max()+2; h=math.radians(hoek); u=np.array([math.cos(h),math.sin(h)]); v=np.array([-u[1],u[0]])
        s.clip(p); d=-R
        while d<R:
            e=s.r.uniform(-.25,.25)*st; A,B=-R,R
            if s.r.random()<los_: A+=R*s.r.uniform(.2,.9)
            t=np.linspace(A,B,7)[:,None]; q=m+u*t+v*(d+e+buig*np.sin(t/R*2.2+d*.05)); s.pen(q,w,kl,a,wob=.5); d+=st*s.r.uniform(.85,1.15)
        s.los()
    def beeld(s,im,x,y,b):
        """RGBA-beeld (PIL) gecentreerd op x, met onderkant y en breedte b"""
        a=np.asarray(im).astype(np.float32); al=a[...,3:]/255; o=np.dstack([a[...,2::-1]*al,a[...,3:]]).astype(np.uint8).copy(); h,w=o.shape[:2]
        f=cairo.ImageSurface.create_for_data(o,cairo.FORMAT_ARGB32,w,h); z=b/w
        for c,op in ((s.c,cairo.OPERATOR_OVER),(s.i,cairo.OPERATOR_DEST_OUT)):
            c.save(); c.translate(x-b/2,y-h*z); c.scale(z,z); c.set_operator(op); c.set_source_surface(f,0,0); c.get_source().set_filter(cairo.FILTER_BEST); c.paint(); c.restore()
    def uit(s,korrel=1.,inkt=(24,18,30),scheef=(1,1)):
        g=lambda q:np.ndarray((round(s.h*s.k),round(s.w*s.k),4),np.uint8,q.get_data()).astype(np.float32)/255
        s.KS.flush(); s.IS.flush(); K_=g(s.KS)[...,2::-1]; I=g(s.IS)[...,3]; h,w=I.shape
        from scipy.ndimage import gaussian_filter as G
        r=np.random.default_rng(3); h_,w_=(h,w) if s.k<=2 or s.w<400 else (s.h*2,s.w*2); n=G(r.normal(size=(h_,w_)).astype(np.float32),.9); n/=n.std(); gr=G(r.normal(size=(h_//8+2,w_//8+2)).astype(np.float32),3); gr/=gr.std()
        gr=np.asarray(Image.fromarray(gr).resize((w,h),Image.BICUBIC)); K_=np.roll(K_,scheef,(0,1)); n=n if n.shape==(h,w) else np.asarray(Image.fromarray(n).resize((w,h),Image.BICUBIC))
        # grove litho: witte spikkels waar de steen niet pakte, donkere waar het vet zit
        l=np.clip((n-1.15-gr*.25)*1.1,0,1)*.17*korrel; d=np.clip((-n-1.25+gr*.25)*1.1,0,1)*.17*korrel
        K_=K_*(1-l[...,None])+np.array([.93,.88,.75],np.float32)*l[...,None]; K_=K_*(1-d[...,None])*(1+gr[...,None]*.018)
        I=np.clip(I*(1-.35*np.clip(n-1.4,0,1)),0,1)[...,None]
        return np.clip(K_*(1-I)+np.array(inkt,np.float32)/255*I,0,1)
def blob(x,y,rx,ry,r,n=22,ruw=.1):
    a=np.linspace(0,2*np.pi,n,endpoint=False); k=1+ruw*np.sin(a*3+r.uniform(0,6))+ruw*.6*np.sin(a*5+r.uniform(0,6)); return np.stack([x+rx*k*np.cos(a),y+ry*k*np.sin(a)],1)
def glad(p,n=6):
    """gladde gesloten kromme door punten"""
    p=np.asarray(p,float); m=len(p); o=[]
    for j in range(m):
        a,b,c,d=p[j-1],p[j],p[(j+1)%m],p[(j+2)%m]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
