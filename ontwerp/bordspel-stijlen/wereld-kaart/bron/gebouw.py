# de drie steden (geel, blauw, rood), de grote boerderij van de kaart en de hoofdstad. (x,y) = midden van de plek op de kaart
import numpy as np, math
from pen import blob, glad
from bouw import vul, vul_inkt, woning, DAK, BLAUW, DONKER, GOUD, MUUR
from shapely.geometry import Polygon, LineString, Point
from shapely.affinity import translate
from shapely.ops import unary_union
DK=[(142,84,178),(92,50,126)]   # paars dak: die kleur zit in geen enkele ondergrond
ERF=(222,204,160)
STRO,STRO2=(232,182,72),(184,126,46); HOUT,HOUT2=(134,88,54),(92,58,42); KALK,KALK2=(242,230,198),(198,176,146)
BL,BL2=(64,108,172),(38,66,118); ST,ST2=(218,220,220),(152,160,174); RO,RO2=(178,36,42),(116,20,34); DS,DS2=(150,136,134),(96,84,92); G2=(176,116,40); WATER=(120,214,226); WIT=(214,246,242)
def R_(n): return np.random.default_rng(n)
def lijn(b,p,q,w=1.): b.pen([p,q],w,spits=False)
def grond(b,x,y,rx,ry,kl,n=1,ruw=.05): b.vorm(blob(x+1,y+3.4,rx,ry,R_(n),44,ruw),(40,30,34),0,.55,False); b.vorm(blob(x,y,rx,ry,R_(n),44,ruw),kl,1.7)
def kant(b,x0,x1,y,n,s,kl,ink=1.1):
    w=(x1-x0)/(2*n-1)
    for k in range(n): b.vorm([(x0+2*k*w,y+.6),(x0+2*k*w,y-s),(x0+(2*k+1)*w,y-s),(x0+(2*k+1)*w,y+.6)],kl,ink)
def raam(b,x,y,w=2.6,h=4.4,licht=(250,206,96),boog=False):
    b.vorm([(x-w/2,y),(x-w/2,y-h),(x,y-h-(1.6 if boog else 0)),(x+w/2,y-h),(x+w/2,y)],licht,1.1); lijn(b,(x,y),(x,y-h),.7)
def spleet(b,x,y,h=5): b.vorm([(x-.9,y),(x-.9,y-h),(x+.9,y-h),(x+.9,y)],DONKER,0)
def stenen(b,x0,x1,y0,y1,n,seed=1):
    r=R_(seed)
    for _ in range(n): X,Y=r.uniform(x0+1,x1-5),r.uniform(y0+2,y1-2); lijn(b,(X,Y),(X+r.uniform(2.4,4),Y),.75)
def rond(b,x,y,w,h,kl,kl2,dak=None,dk=1.6,krans=True,dak2=None,seed=1,vaan=None):
    """ronde toren; met spits dak of met kantelen"""
    u=np.linspace(0,np.pi,9); b.vorm(np.r_[[(x-w/2,y-h)],np.stack([x-w/2*np.cos(u),y+w*.14*np.sin(u)],1),[(x+w/2,y-h)]],kl,1.5); b.vorm([(x+w*.14,y-h),(x+w*.5,y-h),(x+w*.5,y),(x+w*.14,y+w*.12)],kl2,0); lijn(b,(x+w/2,y-h),(x+w/2,y),1.5); b.arceer([(x+w*.22,y-h),(x+w*.5,y-h),(x+w*.5,y),(x+w*.22,y)],64,3.,.7); stenen(b,x-w/2,x+w*.2,y-h,y,int(h/7)+1,seed)
    k=w*.62; t=y-h; b.vorm([(x-k,t+.5),(x-k,t-4),(x+k,t-4),(x+k,t+.5)],kl,1.3); lijn(b,(x-k+1.5,t-.8),(x+k-1.5,t-.8),.7)
    if dak is None: kant(b,x-k,x+k,t-4,4,4,kl); return t-8
    D=w*dk; e=[(x-k*1.14,t-3.4),(x-k*.42,t-3.4-D*.52),(x,t-3.4-D),(x+k*.42,t-3.4-D*.52),(x+k*1.14,t-3.4)]; b.vorm(e,dak,1.5); b.vorm([(x+k*.12,t-3.4),(x,t-3.4-D),(x+k*.42,t-3.4-D*.52),(x+k*1.14,t-3.4)],dak2,0); lijn(b,(x,t-3.4-D),(x+k*.42,t-3.4-D*.52),1.4); lijn(b,(x+k*.42,t-3.4-D*.52),(x+k*1.14,t-3.4),1.4)
    for q in (.3,.58): lijn(b,(x-k*1.14*(1-q*.95),t-3.4-D*q*.72),(x+k*1.1*(1-q*.95),t-3.4-D*q*.72),.7)
    T=t-3.4-D
    if vaan: lijn(b,(x,T+1),(x,T-9),1.3); b.vorm([(x,T-9),(x+9,T-7.4),(x+6,T-6),(x+9,T-4),(x,T-3.6)],vaan,1.)
    return T
def riet(b,p,st=3.,kl=STRO2):
    """rietdak: korte halen omlaag"""
    p=np.array(p,float); b.clip(p); x0,y0=p.min(0); x1,y1=p.max(0); r=R_(5)
    for y in np.arange(y0+3,y1+3,4.2):
        for x in np.arange(x0+r.uniform(0,3),x1,st): b.pen([(x,y),(x-.7,y-3.4)],.85)
    b.los()
def vakwerk(b,x0,x1,y0,y1,n):
    for k in range(n+1): X=x0+(x1-x0)*k/n; b.vorm([(X-.9,y1),(X-.9,y0),(X+.9,y0),(X+.9,y1)],HOUT,.7)
    b.vorm([(x0,y0+1),(x0,y0-1),(x1,y0-1),(x1,y0+1)],HOUT,.7)
def boerenhuis(b,x,y,w,h):
    """langhuis met rieten dak; (x,y) = linksonder van de voorgevel"""
    m=y-h*.42; g=x+w*.7; e=x+w
    b.vorm([(x+w*.5,m-h*.1),(x+w*.5,y-h*1.17),(x+w*.6,y-h*1.17),(x+w*.6,m-h*.1)],(176,120,96),1.3); b.vorm([(x+w*.48,y-h*1.15),(x+w*.48,y-h*1.22),(x+w*.62,y-h*1.22),(x+w*.62,y-h*1.15)],DS,1.1)
    b.vorm([(x,y),(x,m),(g,m),(g,y)],KALK,1.5); b.vorm([(g,y),(g,m),((g+e)/2,y-h),(e,m),(e,y)],KALK2,1.5)
    b.vorm([(x,y),(x,y-2.6),(g,y-2.6),(g,y)],DS,1.); vakwerk(b,x+.6,g-.6,m+1,y-2.4,4); lijn(b,(x+w*.02,y-3),(x+w*.17,m+2),1.2); lijn(b,(x+w*.68,y-3),(x+w*.54,m+2),1.2)
    X=x+w*.26; b.vorm([(X-3,y),(X-3,y-h*.3),(X+3,y-h*.3),(X+3,y)],HOUT2,1.2); raam(b,x+w*.44,y-h*.1); raam(b,x+w*.6,y-h*.1) if w>38 else 0
    c=(g+e)/2; b.vorm([(c-w*.07,y),(c-w*.07,y-h*.28),(c,y-h*.36),(c+w*.07,y-h*.28),(c+w*.07,y)],DONKER,1.1); raam(b,c,y-h*.52,2.4,3)
    d=[(x-w*.07,m+h*.05),(x+w*.03,y-h*.8),(x+w*.1,y-h*1.04),((g+e)/2,y-h*1.06),(g+w*.02,m-h*.12),(g-w*.02,m+h*.06)]; b.vorm(d,DK[0],1.6); riet(b,d); b.pen([(x+w*.07,y-h*1.),((g+e)/2,y-h*1.03)],2.4)
    b.vorm([((g+e)/2-1.4,y-h*1.08),((g+e)/2+1.6,y-h*1.06),(e+w*.05,m+h*.03),(e-w*.01,m+h*.07)],DK[1],1.4)
def hooiberg(b,x,y,s=1.):
    b.vorm(glad([(x-7*s,y),(x-7.4*s,y-7*s),(x-3.4*s,y-13*s),(x,y-15.4*s),(x+3.4*s,y-13*s),(x+7.4*s,y-7*s),(x+7*s,y)],4),STRO,1.4)
    for q in (-4,-1,2,5): b.pen([(x+q*s,y-1),(x+q*.6*s,y-11*s)],.85)
    b.pen([(x-6.6*s,y-6*s),(x+6.6*s,y-5.4*s)],1.1)
def hek(b,P,n=1.):
    P=np.array(P,float); l=LineString(P); 
    for h in (3.,5.8): b.vorm(b.lint([(l.interpolate(t).x,l.interpolate(t).y-h) for t in np.linspace(0,l.length,14)],1.7,.2,False),HOUT,.7)
    for t in np.linspace(0,l.length,max(3,int(l.length/7))): p=l.interpolate(t); b.vorm([(p.x-1.2,p.y+.6),(p.x-1.2,p.y-7),(p.x,p.y-8.4),(p.x+1.2,p.y-7),(p.x+1.2,p.y+.6)],HOUT,.9)
def boerderij(b,x,y):
    grond(b,x,y+1,38,23.5,ERF); 
    for k in range(5): a=x-29+k*2.6; b.pen([(a+5,y+9-k*1.),(a+16,y+16-k*.4)],1.)
    hooiberg(b,x-26,y+2,1.05); boerenhuis(b,x-19,y+7,48,41); hek(b,[(x-34,y+10),(x-20,y+20),(x-3,y+24)]); hek(b,[(x+11,y+23.4),(x+27,y+18),(x+36,y+8)])
    for q in ((-9,14),(-2,13),(5,15)): # kippen
        X,Y=x+q[0],y+q[1]; b.vorm(glad([(X-2.4,Y-1),(X-2.8,Y-3.6),(X,Y-2.6),(X+1.6,Y-4.6),(X+2.6,Y-3.4),(X+1.8,Y-.6),(X,Y)],3),KALK,.9)
def vesting(b,x,y):
    grond(b,x,y+2,34,23,(150,150,152),3,.03)
    rond(b,x-23,y-4,13,30,ST,ST2,BL,1.7,dak2=BL2,seed=2); rond(b,x+23,y-4,13,30,ST,ST2,BL,1.7,dak2=BL2,seed=3)
    # donjon
    b.vorm([(x-14,y+4),(x-14,y-46),(x+14,y-46),(x+14,y+4)],ST,1.7); b.vorm([(x+5,y+4),(x+5,y-46),(x+14,y-46),(x+14,y+4)],ST2,0); lijn(b,(x+14,y-46),(x+14,y+4),1.7); stenen(b,x-14,x+5,y-46,y-14,8,4); b.arceer([(x+7,y+4),(x+7,y-46),(x+14,y-46),(x+14,y+4)],64,3,.7)
    b.vorm([(x-17,y-45),(x-17,y-51),(x+17,y-51),(x+17,y-45)],ST,1.5); kant(b,x-17,x+17,y-51,5,4.4,ST)
    for q in (-6,3): raam(b,x+q,y-31,3,5,boog=True)
    b.vorm([(x-11,y-54),(x-6,y-66),(x+6,y-66),(x+11,y-54)],BL,1.5); b.vorm([(x+2,y-54),(x+2,y-66),(x+6,y-66),(x+11,y-54)],BL2,0); lijn(b,(x+6,y-66),(x+11,y-54),1.5); lijn(b,(x,y-66),(x,y-80),1.5); 0
    b.vorm([(x-4.4,y-42),(x-4.4,y-39)],ST,0) if 0 else 0
    # voorste muur met poort
    b.vorm([(x-30,y+16),(x-30,y-5),(x+30,y-5),(x+30,y+16)],ST,1.7); stenen(b,x-28,x+28,y-5,y+15,16,7); kant(b,x-30,x+30,y-5,10,4,ST); b.vorm([(x-30,y+16),(x-30,y+11.6),(x+30,y+11.6),(x+30,y+16)],ST2,1.)
    u=np.linspace(np.pi,2*np.pi,11); b.vorm(np.r_[[(x-10,y+17)],np.stack([x+10*np.cos(u),y+4+10*np.sin(u)],1),[(x+10,y+17)]],ST2,1.5); b.vorm(np.r_[[(x-7,y+17)],np.stack([x+7*np.cos(u),y+4+7*np.sin(u)],1),[(x+7,y+17)]],DONKER,1.3)
    for q in (-4.4,-1.5,1.5,4.4): b.pen([(x+q,y+11),(x+q,y-1.6)],1.2,(150,150,152))
    for q in (0,4.6,9): b.pen([(x-6,y+1+q),(x+6,y+1+q)],1.,(150,150,152))
    for s in (-1,1): X=x+s*18; b.vorm([(X-3.4,y-2),(X-3.4,y+8),(X,y+5.6),(X+3.4,y+8),(X+3.4,y-2)],BL,1.2); lijn(b,(X-1.7,y+1.6),(X+1.7,y+1.6),.9)
    rond(b,x-33,y+17,14,31,ST,ST2,BL,1.8,dak2=BL2,seed=5); rond(b,x+33,y+17,14,31,ST,ST2,BL,1.8,dak2=BL2,seed=6); spleet(b,x-34,y+3); spleet(b,x+32,y+3)
def schutterstoren(b,x,y):
    grond(b,x,y+2,37,23,(126,100,84),4,.07)
    def paal(X,Y,h=13): b.vorm([(X-2.1,Y),(X-2.1,Y-h),(X,Y-h-4),(X+2.1,Y-h),(X+2.1,Y)],HOUT,1.1); lijn(b,(X+.6,Y-1),(X+.6,Y-h),.6)
    for a in np.linspace(np.pi*1.06,np.pi*1.94,13): paal(x+33*np.cos(a),y+4+17*np.sin(a))
    # toren, taps, met steunberen
    b.vorm([(x-17,y+13),(x-12,y-42),(x+12,y-42),(x+17,y+13)],DS,1.8); b.vorm([(x+4,y+13),(x+3.4,y-42),(x+12,y-42),(x+17,y+13)],DS2,0); lijn(b,(x+12,y-42),(x+17,y+13),1.8); b.arceer([(x+7,y+13),(x+6,y-42),(x+12,y-42),(x+17,y+13)],66,3.,.8); stenen(b,x-13,x+4,y-42,y+11,15,8)
    for s in (-1,1): b.vorm([(x+s*13,y+14),(x+s*12,y-10),(x+s*16,y-6),(x+s*21,y+14)],DS if s<0 else DS2,1.4)
    b.vorm([(x-5.4,y+14),(x-5.4,y+4),(x,y-1.4),(x+5.4,y+4),(x+5.4,y+14)],HOUT2,1.4); [lijn(b,(x+q,y+13.6),(x+q,y+3),.8) for q in (-2,1.4)]
    spleet(b,x-6,y-9,7); spleet(b,x+1.6,y-24,7)
    # rode banieren
    for X,l in ((x-8.6,17),(x+7.4,14)): b.vorm([(X-3.4,y-37),(X-3.4,y-37+l),(X,y-37+l-3),(X+3.4,y-37+l),(X+3.4,y-37)],RO,1.2); lijn(b,(X-1.7,y-37+l*.42),(X+1.7,y-37+l*.42),1.); lijn(b,(X,y-37+l*.2),(X,y-37+l*.68),1.)
    # houten weergang
    for s in (-1,1): b.vorm([(x+s*11.4,y-30),(x+s*20,y-43),(x+s*17,y-43),(x+s*11.6,y-34.6)],HOUT2,1.1)
    b.vorm([(x-19,y-54),(x-19,y-69),(x+19,y-69),(x+19,y-54)],DONKER,1.)
    for s,X in ((-1,x-10),(1,x+10)):      # schutters
        b.vorm(blob(X,y-62,2.5,2.7,R_(3),12,0),(232,196,156),1.); b.vorm([(X-3.6,y-53),(X-3,y-59.6),(X+3,y-59.6),(X+3.6,y-53)],RO,1.); b.vorm([(X-3,y-62.4),(X,y-67),(X+3,y-62.4)],RO2,.9)
    for X in (x-18.6,x-.8,x+17): b.vorm([(X,y-54),(X,y-70),(X+1.8,y-70),(X+1.8,y-54)],HOUT,1.)
    b.vorm([(x-22,y-42),(x-22,y-55),(x+22,y-55),(x+22,y-42)],HOUT,1.6); [lijn(b,(x+q,y-42.6),(x+q,y-54.4),.8) for q in range(-18,20,4)]; b.vorm([(x-23,y-54),(x-23,y-56.6),(x+23,y-56.6),(x+23,y-54)],HOUT2,1.1)
    d=[(x-25,y-67),(x-13,y-78),(x-4,y-96),(x,y-101),(x+4,y-96),(x+13,y-78),(x+25,y-67)]; b.vorm(d,RO,1.7); b.vorm([(x+3,y-67),(x,y-101),(x+4,y-96),(x+13,y-78),(x+25,y-67)],RO2,0); lijn(b,(x+4,y-96),(x+13,y-78),1.6); lijn(b,(x+13,y-78),(x+25,y-67),1.6)
    for q,w in ((-72,17),(-78,12),(-84,8.6),(-90,5.6)): b.pen([(x-w,y+q),(x-w*.4,y+q+1.6),(x+w*.3,y+q+1.4),(x+w,y+q)],.9)
    lijn(b,(x,y-100),(x,y-109),1.4)
    for a in np.linspace(np.pi*.96,np.pi*.70,5): paal(x+34*np.cos(a),y+4+18*np.sin(a),11)
    for a in np.linspace(np.pi*.30,np.pi*.04,5): paal(x+34*np.cos(a),y+4+18*np.sin(a),11)
def molen(b,x,y,wiek=False):
    b.vorm([(x-11,y),(x-7,y-34),(x+7,y-34),(x+11,y)],KALK,1.7); b.vorm([(x+2.6,y),(x+2,y-34),(x+7,y-34),(x+11,y)],KALK2,0); lijn(b,(x+7,y-34),(x+11,y),1.6); b.arceer([(x+5,y),(x+4,y-34),(x+7,y-34),(x+11,y)],70,3,.7); b.vorm([(x-11,y),(x-10.6,y-4),(x+10.6,y-4),(x+11,y)],DS,1.1)
    b.vorm([(x-3,y),(x-3,y-8),(x,y-10.6),(x+3,y-8),(x+3,y)],HOUT2,1.2); raam(b,x-2,y-17); raam(b,x-1,y-26,2.2,3)
    b.vorm(glad([(x-9,y-33),(x-7.6,y-41),(x-1,y-47),(x+6,y-42),(x+9,y-33)],4),DK[0],1.6); b.vorm([(x+2,y-33.6),(x+3,y-44),(x+6.4,y-40.6),(x+8.8,y-33.6)],DK[1],0)
    if wiek: wieken(b,x,y-37)
def wieken(b,x,y,R=25,a0=.35):
    for k in range(4):
        a=a0+k*np.pi/2; t=np.array([math.cos(a),math.sin(a)]); n=np.array([-t[1],t[0]]); c=np.array([x,y])
        b.vorm([c+t*5,c+t*R,c+t*R+n*7,c+t*7+n*6],KALK,1.1); [b.pen([c+t*q,c+t*q+n*6.6],.7) for q in np.arange(9,R,4)]; b.pen([c+t*6+n*3.3,c+t*R+n*3.3],.7); b.vorm([c-n*.9,c+t*R-n*.9,c+t*R+n*.9,c+n*.9],HOUT,.9)
    b.vorm(blob(x,y,2.6,2.6,R_(1),12,0),GOUD,1.1)
def grote_boerderij(b,x,y,wiek=False):
    """hoort bij de kaart: open erf met molen; (x,y) = midden onder"""
    grond(b,x+3,y-1,49,14,ERF,6,.04)
    molen(b,x+25,y-7,wiek); boerenhuis(b,x-37,y,52,44); hooiberg(b,x+17,y+5,.95); hooiberg(b,x+30,y+6,.75)
# ------------------------------------------------ hoofdstad
ZS,ZS2,PA,PA2=(236,214,166),(188,156,116),(96,62,132),(62,38,92)
def stadsmuur(b,vlak,voor,xp):
    """zandstenen muur met gouden band en torens met paarse kappen; voor = het deel dat vóór de stad staat"""
    P=vlak.intersection(translate(vlak,0,20)).buffer(-15).buffer(8).simplify(.5); P=max(P.geoms,key=lambda g:g.area) if P.geom_type!='Polygon' else P
    r=P.exterior; L=r.length; N=int(L/3); pt=np.array([[r.interpolate(k*L/N).x,r.interpolate(k*L/N).y] for k in range(N)]); t=np.roll(pt,-3,0)-np.roll(pt,3,0); nm=np.stack([t[:,1],-t[:,0]],1)
    if not P.contains(Point(*(pt[0]-nm[0]*.3))): nm=-nm
    zu=nm[:,1]>-.12*np.hypot(*nm.T); kies=zu if voor else ~zu; s0=int(np.where(~kies)[0][0]) if (~kies).any() else 0; runs=[]; cur=[]
    for k in range(N+1):
        j=(s0+k)%N
        if kies[j] and k<N: cur.append(j)
        elif cur: runs.append(cur); cur=[]
    H=17; D=6; tor=[]
    for c in runs:
        if len(c)<4: continue
        l=LineString(pt[c+[(c[-1]+1)%N]]); ring=l.buffer(D/2,cap_style=2,join_style=1); vul(b,unary_union([translate(ring,0,-d) for d in np.linspace(0,H,12)]),ZS2,1.7)
        q=np.array(l.coords); lo=lambda h:[(a,c_+D/2-h) for a,c_ in q]
        for h,w,kl in ((8.6,2.6,GOUD),): b.vorm(b.lint(lo(h),w,.1,False),kl,.8)
        for d in np.arange(3,l.length,8.5): p=l.interpolate(d); lijn(b,(p.x,p.y+D/2-1),(p.x,p.y+D/2-6.6),.8); lijn(b,(p.x+4,p.y+D/2-11),(p.x+4,p.y+D/2-15.4),.8)
        vul(b,translate(ring,0,-H),ZS,1.2)
        for d in sorted(np.arange(4,l.length-2,8.6),key=lambda d:l.interpolate(d).y):
            p=l.interpolate(d); X,Y=p.x,p.y-H; b.vorm([(X-2.7,Y+1),(X-2.7,Y-5.6),(X-1,Y-3.4),(X+1,Y-3.4),(X+2.7,Y-5.6),(X+2.7,Y+1)],ZS,1.)   # zwaluwstaarten
        n=max(1,int(round(l.length/62)))
        tor+=[l.interpolate((k+.5)*l.length/n) for k in range(n)]
    pg=None
    if voor: k=min(np.where(zu)[0],key=lambda k:abs(pt[k][0]-xp)-pt[k][1]*.2); pg=pt[k]; tor=[p for p in tor if abs(p.x-pg[0])>34]
    for p in sorted(tor,key=lambda p:p.y): rond(b,p.x,p.y+3,14,27,ZS,ZS2,PA,1.35,dak2=PA2,seed=int(p.x)); b.vorm(b.lint([(p.x-7,p.y-8),(p.x+7,p.y-8)],2.4,.1,False),GOUD,.8)
    if voor:
        X,Y=pg; b.vorm([(X-13,Y+6),(X-13,Y-27),(X+13,Y-27),(X+13,Y+6)],ZS,1.7); kant(b,X-13,X+13,Y-27,5,4.4,ZS); u=np.linspace(np.pi,2*np.pi,11)
        b.vorm(np.r_[[(X-9.6,Y+7)],np.stack([X+9.6*np.cos(u),Y-6+9.6*np.sin(u)],1),[(X+9.6,Y+7)]],GOUD,1.4); b.vorm(np.r_[[(X-7,Y+7)],np.stack([X+7*np.cos(u),Y-6+7*np.sin(u)],1),[(X+7,Y+7)]],DONKER,1.2)
        for q in (-3.4,0,3.4): b.pen([(X+q,Y+5),(X+q,Y-11)],1.1,GOUD)
        b.vorm([(X-4,Y-24),(X-4,Y-18.6),(X+4,Y-18.6),(X+4,Y-24)],PA,1.)
        for s in (-1,1): T=rond(b,X+s*19,Y+7,17,40,ZS,ZS2,PA,1.5,dak2=PA2,seed=9,vaan=GOUD); b.vorm(b.lint([(X+s*19-8.5,Y-10),(X+s*19+8.5,Y-10)],2.6,.1,False),GOUD,.8); spleet(b,X+s*19-1,Y-18,6)
    return pg
def kelktoren(b,x,y):
    """de kelk is zelf de hoogste toren: voet met poorten, steel met ramen, schaal van gemetseld goud met kantelen, water stroomt over de rand"""
    G1_=GOUD; u=np.linspace(np.pi,2*np.pi,11)
    # voet: trap van drie ringen
    for w,h,dy in ((46,13,12),(35,12,1)):
        t=np.linspace(0,np.pi,15); b.vorm(np.r_[[(x-w,y+dy-h)],np.stack([x-w*np.cos(t),y+dy+w*.17*np.sin(t)],1),[(x+w,y+dy-h)]],ZS,1.7); b.vorm(np.r_[[(x+w*.3,y+dy-h)],np.stack([x-w*np.cos(t[9:]),y+dy+w*.17*np.sin(t[9:])],1),[(x+w,y+dy-h)]],ZS2,0); lijn(b,(x+w,y+dy-h),(x+w,y+dy),1.6)
        for q in np.linspace(-.8,.8,9 if w>40 else 7): X=x+w*q; Y=y+dy+w*.17*math.sqrt(1-q*q)-1; b.vorm(np.r_[[(X-1.9,Y)],np.stack([X+1.9*np.cos(u),Y-h*.5+1.9*np.sin(u)],1),[(X+1.9,Y)]],DONKER,.9)
        kant(b,x-w,x+w,y+dy-h+1,13 if w>40 else 10,3.6,ZS,1.)
    # steel
    st_=[(x-24,y-9),(x-13,y-15),(x-9,y-24),(x-8,y-46),(x-11,y-54),(x+11,y-54),(x+8,y-46),(x+9,y-24),(x+13,y-15),(x+24,y-9)]; b.vorm(st_,G1_,1.8); b.vorm([(x+3,y-9),(x+3,y-54),(x+11,y-54),(x+8,y-46),(x+9,y-24),(x+13,y-15),(x+24,y-9)],G2,0); b.pen(st_[5:],1.7,spits=False)
    raam(b,x-2.4,y-20,3.2,5.6,boog=True); raam(b,x-2,y-41,3,5,boog=True)
    b.vorm(blob(x,y-32,14.5,5.2,R_(2),24,0),G1_,1.7); [b.vorm(blob(x+q,y-31.6,2.5,2.7,R_(2),12,0),RO if q%2==0 else WATER,1.) for q in (-8,0,8)]
    # schaal
    t_=y-88; W=42; a=np.linspace(0,np.pi,25); kx,ky=x-W*np.cos(a),t_+37*np.clip(np.sin(a),0,1)**.7; k=np.stack([kx,ky],1); b.vorm(k,G1_,2.); b.vorm(np.r_[[(x+12,t_)],[(x+9,t_+37*.985)],k[14:]],G2,0); b.pen(k[12:],1.9,spits=False)
    b.clip(k)
    for j,h in enumerate((9,17,25)):                                   # metselwerk
        b.pen(np.stack([x+W*np.linspace(-1,1,15),t_+h+5*np.sqrt(1-np.linspace(-1,1,15)**2)],1),.9,spits=False)
        for q in np.linspace(-.92,.92,12): X=x+W*(q+(j%2)*.07); Y=t_+h+5*math.sqrt(max(0,1-q*q)); lijn(b,(X,Y),(X*.97+x*.03,Y+7.4),.75)
    b.arceer(np.r_[[(x+22,t_)],[(x+16,t_+36)],k[15:]],62,3.4,.9); b.los()
    for q in (-24,-12,0,12,24): X=x+q; Y=t_+17+4*math.sqrt(1-(q/W)**2); b.vorm(np.r_[[(X-2.2,Y)],np.stack([X+2.2*np.cos(u),Y-4.6+2.4*np.sin(u)],1),[(X+2.2,Y)]],(255,226,130) if q%24 else DONKER,1.1)
    # rand met water en kantelen
    b.vorm(blob(x,t_,W+2,10.6,R_(2),40,0),ZS,1.8); b.vorm(blob(x,t_-.4,W-4,7.4,R_(2),40,0),WATER,1.5); b.vorm(blob(x-6,t_-1,W*.5,3,R_(2),24,0),WIT,0); b.pen([(x+12,t_+2.4),(x+26,t_+1.2)],1.); b.pen([(x-30,t_-1.4),(x-20,t_-2.6)],1.)
    for A in np.linspace(.12,np.pi-.12,15):
        if abs(math.cos(A))>.74: continue
        X,Y=x+(W+.4)*math.cos(A),t_+9.6*math.sin(A); b.vorm([(X-2.3,Y+1.6),(X-2.3,Y-4.4),(X+2.3,Y-4.4),(X+2.3,Y+1.6)],ZS,1.)
    # watervallen aan beide kanten
    for s in (-1,1):
        f=[(x+s*33,t_+4.4),(x+s*42,t_+1.6),(x+s*46,t_+7),(x+s*46.6,t_+44),(x+s*48,y+1),(x+s*37.6,y+1),(x+s*38.4,t_+44),(x+s*37,t_+13)]; b.vorm(f,WATER,1.5); b.pen([(x+s*41,t_+7),(x+s*42.6,t_+46),(x+s*43,y-6)],1.6,WIT); b.pen([(x+s*44.4,t_+16),(x+s*44.8,t_+38)],.8); b.pen([(x+s*39.6,t_+26),(x+s*40.6,t_+56)],.8)
        b.vorm(blob(x+s*43,y+3,10,4.4,R_(2),20,.08),WIT,1.3)
    return t_
def hoofdstad(b,vlak,cx,cy,ster):
    r=R_(11); vul(b,vlak.buffer(-6),(186,122,92)); x0,y0,x1,y1=vlak.bounds; Z=56
    ys={}
    def zuid(x):
        k=int(x)
        if k not in ys: g=vlak.intersection(LineString([(k,y0-9),(k,y1+9)])); ys[k]=g.bounds[3] if not g.is_empty else y1
        return ys[k]-24
    def hoog(x,y): s=np.clip((zuid(x)-y)/max(zuid(x)-cy,20),0,1) if y>cy else 1-.75*np.clip((cy-y)/(cy-y0),0,1); return Z*math.exp(-((x-cx)/92)**2)*s**1.15
    stadsmuur(b,vlak,False,cx); bin_=vlak.buffer(-13); st=[]
    # brede trap van de poort naar de kelk
    L=[(cx,y-hoog(cx,y)) for y in np.arange(zuid(cx)+6,cy,-3.)]
    def trap():
        b.vorm([(a-8,c) for a,c in L]+[(a+8,c) for a,c in L[::-1]],(240,226,190),1.4); [lijn(b,(cx-7,c),(cx+7,c),.8) for c in np.arange(L[-1][1],L[0][1],3.4)]
    for n,y in enumerate(np.arange(y0+16,y1-10,8.)):
        x=x0+r.uniform(6,12)+(n%2)*7
        while x<x1-6:
            w=r.uniform(14,19); X,Y=x+w/2,y+r.uniform(-1.4,1.4); x+=w*.93
            if not bin_.contains(LineString([(X-w*.5,Y),(X+w*.5,Y)])) or (Y>cy-4 and abs(X-cx)<w*.5+7): continue
            u=r.random(); dak=DAK if u<.55 else BLAUW if u<.82 else (214,160,62); Yh=Y-hoog(X,Y)
            if r.random()<.06 and abs(X-cx)>56: st.append((Y,lambda X=X,Yh=Yh,d=(dak,tuple(v*.66 for v in dak)),h=r.uniform(20,29),s=n:rond(b,X,Yh,10,h,ZS,ZS2,d[0],1.7,dak2=d[1],seed=s)))
            else: st.append((Y,lambda X=X,Yh=Yh,w=w,h=r.uniform(15,22),d=dak:woning(b,X,Yh,w,h,d)))
    uit={}
    def top(): t=kelktoren(b,cx,cy-Z); ster(cx,t-22); uit.update(rand=t)
    st.append((cy+4,top)); st.append((cy-40,trap))
    for _,f in sorted(st,key=lambda z:z[0]): f()
    stadsmuur(b,vlak,True,cx); return uit['rand']
class schaal:
    """alles daarbinnen s keer zo groot, rond (x,y)"""
    def __init__(z,b,x,y,s): z.b,z.a=b,(x,y,s)
    def __enter__(z):
        x,y,s=z.a
        for c in (z.b.c,z.b.i): c.save(); c.translate(x,y); c.scale(s,s); c.translate(-x,-y)
    def __exit__(z,*_): [c.restore() for c in (z.b.c,z.b.i)]
def rand(im,px,kl=(250,242,218)):
    """lichte rand om de hele tekening, met een zachte schaduw eronder"""
    from PIL import Image,ImageFilter
    from scipy.ndimage import distance_transform_edt as DT, gaussian_filter as GF
    a=np.asarray(im).astype(np.float32)/255; A=a[...,3]; d=DT(A<.35); h=np.clip(px+.5-d,0,1); sch=np.roll(GF(h,px*1.1),int(px*1.5),0)*.55; sch[:int(px*1.5)]=0
    K=np.zeros(a.shape,np.float32); K[...,:3]=np.array((18,14,28),np.float32)/255; K[...,3]=sch
    def op(o,kl_,m): n=m+o[...,3]*(1-m); c=(kl_*m[...,None]+o[...,:3]*o[...,3:]*(1-m[...,None]))/np.maximum(n,1e-4)[...,None]; return np.dstack([c,n])
    K=op(K,np.array(kl,np.float32)/255,h); K=op(K,a[...,:3],A); return Image.fromarray((K.clip(0,1)*255).astype(np.uint8))
