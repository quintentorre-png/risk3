# bouwsels in de stijl van de kaart: muren om een gebied en de drie steden. Alles krijgt een Blad mee.
import numpy as np, math
from pen import blob, glad
from shapely.geometry import Polygon, LineString, Point
from shapely.affinity import translate
from shapely.ops import unary_union
import cairo
S1,S2,S3=(214,206,186),(172,164,156),(112,104,112); DAK=(138,30,38); MUUR=(236,224,192); HOUT=(150,100,58); DONKER=(26,20,30); GOUD=(236,190,66)
def vul(b,g,kl,rand=0):
    for v in getattr(g,'geoms',[g]):
        if v.is_empty or v.geom_type!='Polygon': continue
        for c in (b.c,b.i):
            c.new_path(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
            for r_ in [v.exterior,*v.interiors]: c.move_to(*r_.coords[0]); [c.line_to(*k) for k in r_.coords[1:]]; c.close_path()
            c.set_operator(cairo.OPERATOR_CLEAR if c is b.i else cairo.OPERATOR_OVER); c.set_source_rgba(*[k/255 for k in kl],1); c.fill(); c.set_operator(cairo.OPERATOR_OVER); c.set_fill_rule(cairo.FILL_RULE_WINDING)
        if rand: vul_inkt(b,v.boundary.buffer(rand/2))
def vul_inkt(b,g):
    c=b.i
    for v in getattr(g,'geoms',[g]):
        c.new_path(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        for r_ in [v.exterior,*v.interiors]: c.move_to(*r_.coords[0]); [c.line_to(*k) for k in r_.coords[1:]]; c.close_path()
        c.set_source_rgba(0,0,0,1); c.fill(); c.set_fill_rule(cairo.FILL_RULE_WINDING)
def torentje(b,x,y,w,h):
    """ronde muurtoren met kantelen; y = voet"""
    u=np.linspace(0,np.pi,9); v=np.r_[[(x-w/2,y-h)],np.stack([x-w/2*np.cos(u),y+w*.18*np.sin(u)],1),[(x+w/2,y-h)]]; b.vorm(v,S1,1.5)
    b.vorm([(x+w*.12,y-h),(x+w/2,y-h),(x+w/2,y),(x+w*.12,y+w*.16)],S2,0); b.pen([(x+w/2,y-h),(x+w/2,y)],1.5,spits=False)
    k=w*.62; b.vorm([(x-k,y-h-1),(x-k,y-h-w*.55),(x+k,y-h-w*.55),(x+k,y-h-1)],S1,1.4)
    for q in (-1,0,1): b.vorm([(x+q*k*.72-k*.26,y-h-w*.5),(x+q*k*.72-k*.26,y-h-w*.92),(x+q*k*.72+k*.26,y-h-w*.92),(x+q*k*.72+k*.26,y-h-w*.5)],S1 if q<1 else S2,1.2)
    b.vorm([(x-w*.09,y-h*.3),(x-w*.09,y-h*.68),(x+w*.09,y-h*.68),(x+w*.09,y-h*.3)],DONKER,0)
def muur(b,vlak,inzet,h=8,dik=4.4,tor=95,poort=(),tw=9,th=13,om=(),nb=5):
    """gekanteelde muur vlak binnen de rand van het gebied"""
    vlak=vlak.intersection(translate(vlak,0,nb)); vlak=max(vlak.geoms,key=lambda g:g.area) if vlak.geom_type!='Polygon' else vlak
    if om: vlak=vlak.buffer(-inzet).union(unary_union(om)).buffer(9).buffer(-9).intersection(vlak.buffer(-7)); inzet=0
    P=vlak.buffer(-inzet-7).buffer(7).simplify(.6); P=max(P.geoms,key=lambda g:g.area) if P.geom_type!='Polygon' else P
    r=P.exterior; r=LineString(r.coords); L=r.length; ring=r.buffer(dik/2,join_style=1)
    romp=unary_union([translate(ring,0,-d) for d in np.linspace(0,h,max(3,int(h/1.6)))]); vul(b,romp,S2,1.5)
    # voegen op de wand
    for d in np.arange(2,L,7.5): p=r.interpolate(d); b.pen([(p.x,p.y+dik*.3),(p.x,p.y-h*.45)],.8,spits=False)
    top=translate(ring,0,-h); vul(b,top,S1,1.2)
    n=int(L/8); st=[]
    for k in range(n): p=r.interpolate((k+.5)*L/n); st.append((p.y,p.x))
    for y,x in sorted(st): b.vorm([(x-2.1,y-h+1),(x-2.1,y-h-3.6),(x+2.1,y-h-3.6),(x+2.1,y-h+1)],S1,1.0)
    m=max(4,int(round(L/tor))); T_=[]
    for k in range(m): p=r.interpolate((k+.35)*L/m); T_.append((p.y+1.5,p.x,0))
    for x,y in poort:
        d=r.project(Point(x,y)); p=r.interpolate(d); T_=[t for t in T_ if math.hypot(t[1]-p.x,t[0]-p.y)>24]; T_.append((p.y+3,p.x,1))
    for y,x,g in sorted(T_):
        if not g: torentje(b,x,y,tw,th)
        else:
            torentje(b,x-11,y-1,tw,th+2); torentje(b,x+11,y-1,tw,th+2); b.vorm([(x-8,y),(x-8,y-th-1),(x+8,y-th-1),(x+8,y)],S1,1.4); u=np.linspace(np.pi,2*np.pi,8); b.vorm(np.r_[[(x-4.6,y)],np.stack([x+4.6*np.cos(u),y-5.5+4.6*np.sin(u)],1),[(x+4.6,y)]],DONKER,1.1)
# ---- de drie steden: allemaal op dezelfde ronde voet met gouden rand
def voet(b,x,y):
    e=lambda dy,rx,ry:Polygon([(x+rx*math.cos(a),y+dy+ry*math.sin(a)) for a in np.linspace(0,2*np.pi,72,endpoint=False)])
    vul(b,unary_union([e(0,25.5,19),e(4,25.5,19),Polygon([(x-25.5,y),(x+25.5,y),(x+25.5,y+4),(x-25.5,y+4)])]),(84,60,44),1.8); vul(b,e(0,25.5,19),GOUD,1.6); vul(b,e(-.2,22,16),(222,206,166),1.1)
def huisje(b,x,y,w,h):
    b.vorm([(x-w*.5,y),(x-w*.5,y-h*.5),(x+w*.1,y-h*.5),(x+w*.1,y)],MUUR,1.4); b.vorm([(x+w*.1,y),(x+w*.1,y-h*.5),(x+w*.3,y-h),(x+w*.5,y-h*.5),(x+w*.5,y)],(168,152,140),1.4)
    d=[(x-w*.56,y-h*.47),(x-w*.34,y-h),(x+w*.3,y-h),(x+w*.12,y-h*.47)]; b.vorm(d,DAK,1.4); b.arceer(d,75,3.2,.8)
    b.vorm([(x-w*.3,y-h*.14),(x-w*.3,y-h*.36),(x-w*.12,y-h*.36),(x-w*.12,y-h*.14)],DONKER,0); b.vorm([(x+w*.23,y),(x+w*.23,y-h*.3),(x+w*.37,y-h*.3),(x+w*.37,y)],DONKER,0)
def schoofje(b,x,y,w,h):
    b.vorm([(x-w*.42,y),(x-w*.16,y-h*.5),(x-w*.5,y-h),(x-w*.15,y-h*.92),(x,y-h*1.05),(x+w*.2,y-h*.9),(x+w*.5,y-h),(x+w*.16,y-h*.5),(x+w*.42,y)],(230,184,74),1.3)
    for u in (-.2,0,.2): b.pen([(x+u*w,y-1),(x+u*w*.4,y-h*.5),(x+u*w*1.2,y-h*.9)],.8)
    b.pen([(x-w*.2,y-h*.5),(x+w*.2,y-h*.47)],2.2,DAK); b.pen([(x-w*.2,y-h*.54),(x+w*.2,y-h*.54)],.8)
def boerderij(b,x,y): voet(b,x,y); b.vorm([(x+.5,y-14),(x+.5,y-25),(x+5,y-25),(x+5,y-14)],S2,1.3); huisje(b,x-3,y+6,27,25); schoofje(b,x+15,y+7,9,13)
def kanteel(b,x0,x1,y,n,s=4,kl=S1):
    w=(x1-x0)/(2*n-1)
    for k in range(n): b.vorm([(x0+2*k*w,y+1),(x0+2*k*w,y-s),(x0+(2*k+1)*w,y-s),(x0+(2*k+1)*w,y+1)],kl,1.2)
def vesting(b,x,y):
    voet(b,x,y); kanteel(b,x-13,x+13,y-20,4); b.vorm([(x-14,y+7),(x-14,y-20),(x+14,y-20),(x+14,y+7)],S1,1.6); b.vorm([(x+5,y+7),(x+5,y-19),(x+14,y-19),(x+14,y+7)],S2,0)
    for q in ((-10,-13),(-2,-13),(-10,-2),(9,-6),(3,-16)): b.pen([(x+q[0]-2.5,y+q[1]),(x+q[0]+2.5,y+q[1])],.9)
    for s in (-1,1):
        X=x+s*14; b.vorm([(X-5.5,y+9),(X-5.5,y-24),(X+5.5,y-24),(X+5.5,y+9)],S1,1.6); b.vorm([(X+1.5,y+9),(X+1.5,y-23),(X+5.5,y-23),(X+5.5,y+9)],S2,0); b.pen([(X+5.5,y-24),(X+5.5,y+9)],1.6,spits=False); b.vorm([(X-7,y-23),(X-7,y-28),(X+7,y-28),(X+7,y-23)],S1,1.4); kanteel(b,X-7,X+7,y-28,3); b.vorm([(X-1,y-11),(X-1,y-17),(X+1,y-17),(X+1,y-11)],DONKER,0)
    u=np.linspace(np.pi,2*np.pi,9); b.vorm(np.r_[[(x-5.6,y+8)],np.stack([x+5.6*np.cos(u),y-3+6*np.sin(u)],1),[(x+5.6,y+8)]],DONKER,1.3)
    for d in (-2.6,0,2.6): b.pen([(x+d,y+7.5),(x+d,y-7)],1.1,HOUT)
def pijl(b,p,q,w=1.8):
    p,q=np.array(p,float),np.array(q,float); t=(q-p)/np.hypot(*(q-p)); n=np.array([-t[1],t[0]]); b.pen([p,q],w,spits=False); b.vorm([q+t*5,q+n*2.8,q-n*2.8],S1,1.2)
    for k in (0,2.6): b.pen([p+t*k,p-t*3+t*k+n*3],1.1); b.pen([p+t*k,p-t*3+t*k-n*3],1.1)
def schutterstoren(b,x,y):
    voet(b,x,y); b.vorm([(x-9,y+8),(x-7,y-22),(x+7,y-22),(x+9,y+8)],S1,1.6); b.vorm([(x+2.5,y+8),(x+2.5,y-22),(x+7,y-22),(x+9,y+8)],S2,0); b.pen([(x+7,y-22),(x+9,y+8)],1.6,spits=False)
    b.vorm([(x-3.4,y+8),(x-3.4,y+1),(x,y-2.4),(x+3.4,y+1),(x+3.4,y+8)],DONKER,1.1); b.vorm([(x-1.1,y-8),(x-1.1,y-16),(x+1.1,y-16),(x+1.1,y-8)],DONKER,0)
    for s in (-1,1): b.pen([(x+s*7,y-15),(x+s*13,y-23)],2.4,HOUT); b.pen([(x+s*7,y-13.6),(x+s*13.6,y-22.4)],1.0)
    for s in (-1,1): b.vorm([(x+s*11-1,y-28),(x+s*11-1,y-40),(x+s*11+1,y-40),(x+s*11+1,y-28)],HOUT,1.0)
    b.vorm([(x-10,y-29),(x-10,y-39),(x+10,y-39),(x+10,y-29)],DONKER,0)
    b.vorm([(x-15,y-22),(x-15,y-31),(x+15,y-31),(x+15,y-22)],HOUT,1.5); [b.pen([(x+d,y-22.5),(x+d,y-30.5)],.9) for d in (-10,-5,0,5,10)]
    d=[(x-16,y-38),(x,y-53),(x+16,y-38)]; b.vorm(d,DAK,1.6); b.arceer(d,80,3.4,.8)
def kazerne(b,x,y):
    voet(b,x,y); 
    for dx,dy,w,h in ((-9,1,20,19),(9,3,20,19)):
        X,Y=x+dx,y+dy; b.vorm([(X-w/2,Y+5),(X,Y-h),(X+w/2,Y+5)],MUUR,1.6); b.vorm([(X+1,Y+5),(X,Y-h),(X+w/2,Y+5)],(190,168,140),0); b.pen([(X,Y-h),(X+w/2,Y+5)],1.6,spits=False); b.vorm([(X-3,Y+5),(X,Y-7),(X+3,Y+5)],DONKER,1.0); b.pen([(X,Y-h),(X,Y-h-5)],1.4)
    for a in (-1,1): b.pen([(x-a*9,y+11),(x+a*7,y-8)],3.2,S1); b.pen([(x-a*9,y+11),(x+a*7,y-8)],1.2,spits=False); b.pen([(x-a*9.5,y+6),(x-a*4,y+10)],2.2)
def katapult(b,x,y):
    voet(b,x,y); X=x
    b.pen([(X-13,y-2),(X+17,y-25)],4.6,spits=False); b.vorm(b.lint([(X-13,y-2),(X+17,y-25)],3.2,.1,False),HOUT,.6)
    for s in (0,1): b.vorm([(X-3+s*3,y+7),(X+3+s*1,y-17),(X+6+s*1,y-17),(X+2+s*3,y+7)],HOUT,1.2)
    b.vorm([(X-17,y+3),(X-17,y+8),(X+15,y+8),(X+15,y+3)],HOUT,1.5)
    for q in (-11,9): b.vorm(blob(X+q,y+9,5.2,5.2,np.random.default_rng(2),16,0),(176,124,74),1.6); b.vorm(blob(X+q,y+9,1.4,1.4,np.random.default_rng(2),8,0),DONKER,0)
    b.vorm(blob(X+18,y-28,6,5.6,np.random.default_rng(4),12,.05),S2,1.6); b.vorm([(X-18,y-3),(X-13,y-7),(X-9,y-2),(X-12,y+3),(X-17,y+3)],S3,1.4)
# ---- de hoofdstad: één stad op een heuvel, de kelk is de top
BLAUW=(52,58,98)
def woning(b,x,y,w,h,dak):
    b.vorm([(x-w*.5,y),(x-w*.5,y-h*.55),(x+w*.12,y-h*.55),(x+w*.12,y)],MUUR,1.2); b.vorm([(x+w*.12,y),(x+w*.12,y-h*.55),(x+w*.31,y-h),(x+w*.5,y-h*.55),(x+w*.5,y)],(164,146,134),1.2)
    d=[(x-w*.56,y-h*.52),(x-w*.36,y-h),(x+w*.31,y-h),(x+w*.13,y-h*.52)]; b.vorm(d,dak,1.2); b.arceer(d,75,3.,.7)
    for q in ((-.32,),(-.08,)): b.vorm([(x+q[0]*w-1.2,y-h*.18),(x+q[0]*w-1.2,y-h*.38),(x+q[0]*w+1.2,y-h*.38),(x+q[0]*w+1.2,y-h*.18)],DONKER,0)
def spits(b,x,y,w,h,dak,k=1.5,vaan=False):
    """ronde toren met spits dak"""
    b.vorm([(x-w/2,y),(x-w/2,y-h),(x+w/2,y-h),(x+w/2,y)],S1,1.4); b.vorm([(x+w*.12,y),(x+w*.12,y-h),(x+w/2,y-h),(x+w/2,y)],S2,0); b.pen([(x+w/2,y-h),(x+w/2,y)],1.4,spits=False)
    for q in (.35,.72): b.vorm([(x-w*.12,y-h*q),(x-w*.12,y-h*q-4),(x+w*.06,y-h*q-4),(x+w*.06,y-h*q)],DONKER,0)
    b.vorm([(x-w*.62,y-h+1),(x-w*.62,y-h-2.4),(x+w*.62,y-h-2.4),(x+w*.62,y-h+1)],S1,1.2); d=[(x-w*.72,y-h-2),(x,y-h-2-w*k),(x+w*.72,y-h-2)]; b.vorm(d,dak,1.4); b.vorm([(x+w*.1,y-h-2),(x,y-h-2-w*k),(x+w*.72,y-h-2)],tuple(v*.68 for v in dak),0); b.pen([(x,y-h-2-w*k),(x+w*.72,y-h-2)],1.4,spits=False)
    if vaan: t=y-h-2-w*k; b.pen([(x,t+1),(x,t-8)],1.3,spits=False); b.vorm([(x,t-8),(x+8,t-6),(x,t-3.6)],GOUD,1.)
def hoofdstad(b,vlak,poort,cx,cy,kelk):
    """huizen in rijen de heuvel op; geeft de voet van de kelk terug"""
    r=np.random.default_rng(11); vul(b,vlak.buffer(-5),(176,108,82)); muur(b,vlak,8,9,5,100,poort,10,16,nb=13)
    x0,y0,x1,y1=vlak.bounds; Z=68
    ys={}
    def zuid(x):
        k=int(x)
        if k not in ys: g=vlak.intersection(LineString([(k,y0-9),(k,y1+9)])); ys[k]=g.bounds[3] if not g.is_empty else y1
        return ys[k]-22
    def hoog(x,y): s=np.clip((zuid(x)-y)/max(zuid(x)-cy,20),0,1) if y>cy else 1-.75*np.clip((cy-y)/(cy-y0),0,1); return Z*math.exp(-((x-cx)/92)**2)*s**1.15
    # heuvelflank als donkere ondergrond, zodat er nooit een gat tussen de rijen valt
    xs=np.linspace(cx-150,cx+150,40); L=[]
    bin_=vlak.buffer(-15); st=[]
    for n,y in enumerate(np.arange(y0+16,y1-12,8.)):
        x=x0+r.uniform(6,12)+(n%2)*7
        while x<x1-6:
            w=r.uniform(14,19); X,Y=x+w/2,y+r.uniform(-1.4,1.4)
            if bin_.contains(LineString([(X-w*.5,Y),(X+w*.5,Y)])) and bin_.contains(Point(X,Y+1)) and all(math.hypot(X-p[0],Y-p[1])>27 for p in poort):
                u=r.random(); dak=DAK if u<.6 else BLAUW if u<.88 else (186,128,62)
                Yh=Y-hoog(X,Y)
                if r.random()<.075 and abs(X-cx)>30: st.append((Y,lambda X=X,Yh=Yh,d=dak,h=r.uniform(24,34):spits(b,X,Yh,10,h,d,1.7,r.random()<.4)))
                else: st.append((Y,lambda X=X,Yh=Yh,w=w,h=r.uniform(15,22),d=dak:woning(b,X,Yh,w,h,d)))
            x+=w*.93
    top=cy-Z
    def burcht():
        # ringmuur om de top, vier torens en in het midden het hoge voetstuk van de kelk
        for s,d in ((-1,30),(1,30)): spits(b,cx+s*d,top+2,14,40,BLAUW,1.7,True)
        b.vorm([(cx-21,top+14),(cx-19,top-24),(cx+19,top-24),(cx+21,top+14)],S1,1.7); b.vorm([(cx+7,top+14),(cx+7,top-24),(cx+19,top-24),(cx+21,top+14)],S2,0); b.pen([(cx+19,top-24),(cx+21,top+14)],1.6,spits=False)
        for q in (-9,0): b.vorm([(cx+q-1.6,top-7),(cx+q-1.6,top-14),(cx+q,top-17),(cx+q+1.6,top-14),(cx+q+1.6,top-7)],DONKER,0)
        b.vorm([(cx-24,top-23),(cx-24,top-29),(cx+24,top-29),(cx+24,top-23)],S1,1.5); kelk(cx,top-24)
        for s in (-1,1): spits(b,cx+s*46,top+14,13,30,DAK,1.6); 
        b.vorm([(cx-48,top+24),(cx-48,top+6),(cx+48,top+6),(cx+48,top+24)],S1,1.6); kanteel(b,cx-48,cx+48,top+6,11,4)
        for k in range(12): X=cx-42+k*7.6; b.pen([(X,top+12+(k%3)*3.4),(X+4.4,top+12+(k%3)*3.4)],.9)
        for s in (-1,1): spits(b,cx+s*24,top+26,13,26,DAK,1.6)
        u=np.linspace(np.pi,2*np.pi,9); b.vorm(np.r_[[(cx-7,top+25)],np.stack([cx+7*np.cos(u),top+14+7*np.sin(u)],1),[(cx+7,top+25)]],DONKER,1.4)
    st.append((cy+3,burcht))
    for _,f in sorted(st,key=lambda z:z[0]): f()
    return top-24
