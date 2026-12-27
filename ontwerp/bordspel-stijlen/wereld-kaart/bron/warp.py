# het eiland zo vervormen dat het de rechthoek van het bord vult; wie aan wie grenst verandert niet
import re,numpy as np
from scipy.ndimage import gaussian_filter1d as G1, maximum_filter1d as MX
from shapely.geometry import Polygon
from shapely.ops import unary_union
def verdicht(p,st=3.):
    p=np.asarray(p,float); q=np.r_[p,p[:1]]; o=[]
    for a,b in zip(q[:-1],q[1:]): n=max(1,int(np.hypot(*(b-a))/st)); o+= [a+(b-a)*k/n for k in range(n)]
    return np.array(o)
def maak(T,cx,cy,a,b,n,ruw,seed=3):
    R=[verdicht([(float(x),float(y)) for x,y in re.findall(r'(-?[\d.]+),(-?[\d.]+)',t['d'])]) for t in T]
    U=unary_union([Polygon(p).buffer(1.2) for p in R]); U=max(U.geoms,key=lambda g:g.area) if U.geom_type!='Polygon' else U
    h=np.array(U.exterior.segmentize(1.).coords); mx,my=(h.min(0)+h.max(0))/2; mx,my=T[0]['x']*.5+mx*.5,T[0]['y']*.5+my*.5
    sx,sy=np.ptp(h[:,0])/2,np.ptp(h[:,1])/2; M=1440
    def pol(p): x,y=(p[:,0]-mx)/sx,(p[:,1]-my)/sy; return np.arctan2(y,x),np.hypot(x,y)
    th,r=pol(h); rho=np.zeros(M); k=((th+np.pi)/(2*np.pi)*M).astype(int)%M; np.maximum.at(rho,k,r); g=rho>0; rho=np.interp(np.arange(M),np.where(g)[0],rho[g],period=M)
    gl=G1(rho,17,mode='wrap')                       # gladde straal; het verschil blijft als kustlijn over
    t=(np.arange(M)+.5)/M*2*np.pi-np.pi; doel=(np.abs(np.cos(t))**n+np.abs(np.sin(t))**n)**(-1/n)
    rg=np.random.default_rng(seed); gr=sum(rg.normal()*np.cos(k*t+rg.uniform(0,6))/k**.6 for k in range(5,34)); gr=gr/np.abs(gr).max()
    doel=doel*(1-ruw*(.5+.5*gr))
    def W(p):
        th,r=pol(np.asarray(p,float)); u=(th+np.pi)/(2*np.pi)*M-.5; g_=np.interp(u,np.arange(M),gl**.3*G1(rho,3,mode='wrap')**.7,period=M); d_=np.interp(u,np.arange(M),doel,period=M)
        q=r/g_; f=d_*(1-.0) ; s=np.clip(q,0,1.4)
        # binnenin gewoon schalen, naar de kust toe steeds meer de vorm van het bord aannemen
        w=np.clip(s,0,1)**1.5; rr=s*(w*f+(1-w)*(.93+.07*f)); return np.stack([cx+a*rr*np.cos(th),cy+b*rr*np.sin(th)],1)
    out=[W(p) for p in R]; return [[tuple(q) for q in p] for p in out]
