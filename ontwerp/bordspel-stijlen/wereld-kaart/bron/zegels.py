# negen zegels (zeven ontwerpen) en één achterkant, in de stijl van de kaart. Rond, 50 mm in druk
import os; os.environ.setdefault('V','a')
import numpy as np, math, cairo, sys
from pen import Blad, blob, glad
from PIL import Image
import gebouw
from gebouw import schaal, lijn, rond, kant, hooiberg, R_, ZS, ZS2, STRO, STRO2, HOUT, HOUT2, RO, RO2, BL, BL2, WATER, WIT, DK, ST, ST2
from bouw import GOUD, DONKER, woning, DAK, BLAUW
from sprites import rgba
G2=(176,116,40); BEEN=(242,230,198); NACHT=(24,34,66); C=120.; RB=88
def cirkel(r,x=C,y=C,n=120): a=np.linspace(0,2*np.pi,n,endpoint=False); return np.stack([x+r*np.cos(a),y+r*np.sin(a)],1)
def ster(b,x,y,R,kl=WIT,rand=1.4,q=.4,n=8):
    a=np.arange(2*n)*np.pi/n-np.pi/2; r=np.where(np.arange(2*n)%2,R*q,np.where(np.arange(2*n)%4==0,R,R*.7)); p=np.stack([x+r*np.cos(a),y+r*np.sin(a)],1); b.vorm(p,kl,rand); [lijn(b,(x,y),p[k],.7) for k in range(0,2*n,2)]
def stralen(b,x,y,k1,k2,n=24,R=230):
    b.vorm(cirkel(RB+2),k1,0)
    for j in range(n):
        a=(j+.25)*2*np.pi/n; d=np.pi/n*.5; b.vorm([(x,y),(x+R*math.cos(a-d),y+R*math.sin(a-d)),(x+R*math.cos(a+d),y+R*math.sin(a+d))],k2,0)
        lijn(b,(x+30*math.cos(a+2*d),y+30*math.sin(a+2*d)),(x+R*math.cos(a+2*d),y+R*math.sin(a+2*d)),.8)
def heuvel(b,y,kl,amp=6,ph=0.,st=9,w=1.7,n=6,kl2=None):
    x=np.arange(20,222,4.); f=lambda y,a:y-a*np.cos((x-C)/88*1.4+ph); b.vorm(np.r_[np.stack([x,f(y,amp)],1),[(222,222),(20,222)]],kl,w)
    for k in range(1,n): b.pen(np.stack([x,f(y+k*st,amp*.8)+1.4*np.sin(x/9+k*2)],1)[(k*3)%7:-((k*5)%8+1)],.9)
def boog(b,t,r,mid,gr,kl,onder=False,sp=1.4):
    """tekst langs de rand"""
    c=b.c; c.select_font_face(LET,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(gr); w=[c.text_extents(z).x_advance+sp for z in t]; a=-sum(w)/2/r
    for z,b_ in zip(t,w):
        h=a+b_/2/r; a+=b_/r; A=mid+(-h if onder else h); x,y=C+r*math.cos(A),C+r*math.sin(A); c.save(); c.translate(x,y); c.rotate(A+(-np.pi/2 if onder else np.pi/2)); c.move_to(-(b_-sp)/2,gr*.35); c.set_source_rgb(*[v/255 for v in kl]); c.show_text(z); c.restore()
    return sum(w)/r
LET='Liberation Serif'
def lijst(b,naam,kl,kl2):
    """rand van het zegel: gekleurde band met de naam en een gouden bies"""
    for c in (b.c,b.i): c.save(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    from bouw import vul; from shapely.geometry import Polygon
    vul(b,Polygon(cirkel(112.6)).difference(Polygon(cirkel(RB))),kl,0)
    for c in (b.c,b.i): c.restore()
    for r,w,k in ((112,3.6,None),(108,2.2,GOUD),(106.4,.9,None),(91.4,2.6,GOUD),(93.2,.9,None),(89.2,2.4,None)): p=cirkel(r); b.pen(np.r_[p,p[:3]],w,k,spits=False,wob=.25)
    if naam:
        gr=15.5 if len(naam)<14 else 13.5; h=boog(b,naam,99.6,-np.pi/2,gr,BEEN)/2+.13
        for j,a in enumerate(np.linspace(-np.pi/2+h,1.5*np.pi-h,int((2*np.pi-2*h)/.2)|1)):
            x,y=C+99.8*math.cos(a),C+99.8*math.sin(a)
            if j%2: b.vorm(blob(x,y,1.9,1.9,R_(1),12,0),kl2,.9)
            else: ster(b,x,y,5.4,GOUD,1.,.38,4)
    else:
        for j in range(24):
            a=j*np.pi/12; x,y=C+99.8*math.cos(a),C+99.8*math.sin(a); (ster(b,x,y,5.8,GOUD,1.,.38,4) if j%2 else b.vorm(blob(x,y,3,3,R_(1),14,0),kl2,1.))
def kroon(b,x,y,s=1.):
    """gouden kroon waarvan de punten torens zijn"""
    P=lambda q:[(x+a*s,y+c*s) for a,c in q]
    t=np.linspace(0,np.pi,17); 
    for X,h in ((-44,34),(44,34),(-23,45),(23,45),(0,58)):   # torens
        w=15; Y=y+4*s*math.sqrt(max(0,1-(X/50)**2)); d=[(X-w/2,0),(X-w/2,-h),(X+w/2,-h),(X+w/2,0)]; q=[(x+a*s,Y+c*s) for a,c in d]; b.vorm(q,GOUD,1.9); b.vorm([(x+(X+2)*s,Y),(x+(X+2)*s,Y-h*s),(x+(X+w/2)*s,Y-h*s),(x+(X+w/2)*s,Y)],G2,0); lijn(b,(x+(X+w/2)*s,Y),(x+(X+w/2)*s,Y-h*s),1.9)
        T=Y-h*s; k=w*.66*s; b.vorm([(x+X*s-k,T+1),(x+X*s-k,T-4*s),(x+X*s+k,T-4*s),(x+X*s+k,T+1)],GOUD,1.6); D=17*s; b.vorm([(x+X*s-k*1.1,T-3.6*s),(x+X*s,T-3.6*s-D),(x+X*s+k*1.1,T-3.6*s)],DK[0],1.8); b.vorm([(x+X*s+1,T-3.6*s),(x+X*s,T-3.6*s-D),(x+X*s+k*1.1,T-3.6*s)],DK[1],0); lijn(b,(x+X*s,T-3.6*s-D),(x+X*s+k*1.1,T-3.6*s),1.7)
        b.vorm(blob(x+X*s,T-3.6*s-D-2.4*s,2.9*s,2.9*s,R_(1),14,0),WIT,1.2); b.vorm([(x+(X-2.4)*s,T+17*s),(x+(X-2.4)*s,T+9*s),(x+X*s,T+6*s),(x+(X+2.4)*s,T+9*s),(x+(X+2.4)*s,T+17*s)],DONKER,1.2)
    # band
    bo=np.stack([x-54*s*np.cos(t),y+9*s*np.sin(t)-6*s],1); on=np.stack([x-50*s*np.cos(t),y+9*s*np.sin(t)+17*s],1); b.vorm(np.r_[bo,on[::-1]],GOUD,2.4); b.vorm(np.r_[bo[11:],on[11:][::-1]],G2,0); b.pen(np.r_[bo[11:],on[11:][::-1]],2.2,spits=False)
    b.pen(bo+[0,4.6*s],1.1); b.pen(on-[0,4.6*s],1.1)
    for k,q in enumerate(np.linspace(-.8,.8,7)): X=x+50*s*q; Y=y+5.6*s+9*s*math.sqrt(1-q*q); b.vorm([(X-4.4*s,Y),(X,Y-5.4*s),(X+4.4*s,Y),(X,Y+5.4*s)],RO if k%2==0 else WATER,1.4)
def schoof(b,x,y,w,h):
    b.vorm([(x-w*.40,y),(x-w*.14,y-h*.45),(x-w*.5,y-h*.96),(x-w*.2,y-h*.93),(x,y-h*1.06),(x+w*.2,y-h*.93),(x+w*.5,y-h*.96),(x+w*.14,y-h*.45),(x+w*.40,y)],STRO,1.9)
    for u in np.linspace(-.34,.34,9): b.pen([(x+u*w,y-1),(x+u*w*.34,y-h*.45),(x+u*w*1.25,y-h*.92)],1.)
    for u in np.linspace(-.42,.42,6):
        X,Y=x+u*w*1.06,y-h*(1.0-abs(u)*.12)
        for k in range(3): b.vorm(blob(X+u*2.4*k,Y-k*w*.07,w*.045,w*.06,R_(k),9,0),(250,212,104),.9)
    b.vorm([(x-w*.17,y-h*.41),(x-w*.17,y-h*.50),(x+w*.17,y-h*.50),(x+w*.17,y-h*.41)],RO,1.4)
# ---------------- de zeven ontwerpen
def z_hoofdstad(b):
    stralen(b,C,66,(150,34,42),(178,48,48)); heuvel(b,176,(222,186,98),5)
    r=R_(4)
    for y,n,w in ((160,8,19),(169,9,19),(178,9,19)):
        for k in range(n):
            X=C+(k-(n-1)/2)*w*.96
            if abs(X-C)<40 and y<165: continue
            woning(b,X,y,w,r.uniform(17,23),(DAK,BLAUW,(214,160,62))[k*7%3])
    with schaal(b,C,170,1.12): gebouw.kelktoren(b,C,166)
    ster(b,C,51,15); 
    n=11; b.vorm([(24,212),(24,184),(216,184),(216,212)],ZS,1.9); kant(b,30,210,184,n,6,ZS); b.pen([(30,192),(210,192)],2.6,GOUD); b.pen([(30,194),(210,194)],.8)
    for q in (-1,1): rond(b,C+q*23,202,21,30,ZS,ZS2,DK[0],1.1,dak2=DK[1],seed=4)
    u=np.linspace(np.pi,2*np.pi,11); b.vorm(np.r_[[(C-11,208)],np.stack([C+11*np.cos(u),194+11*np.sin(u)],1),[(C+11,208)]],DONKER,1.6); [b.pen([(C+q,208),(C+q,186)],1.2,GOUD) for q in (-5,0,5)]
def z_steden(b):
    stralen(b,C,122,(226,206,160),(242,228,190)); heuvel(b,146,(120,156,66),7); 
    with schaal(b,C,130,1.12): gebouw.vesting(b,C,118)
    with schaal(b,C-43,160,1.18): gebouw.boerderij(b,C-41,158)
    with schaal(b,C+43,160,1.02): gebouw.schutterstoren(b,C+45,160)
def z_gebieden(b):
    from shapely.geometry import Polygon,Point; from shapely.ops import voronoi_diagram,unary_union; from shapely.geometry import MultiPoint
    stralen(b,C,122,(38,98,96),(52,120,112))
    x,y,R=C,135,59; o=Polygon(cirkel(R,x,y)); b.vorm(cirkel(R,x+1,y+2),(30,24,34),0)
    b.vorm(cirkel(R,x,y),(70,130,160),0); r=R_(12); pt=[]
    while len(pt)<15:
        q=np.array([r.uniform(-R,R),r.uniform(-R,R)])
        if np.hypot(*q)<R*1.02 and all(np.hypot(*(q-p))>22 for p in pt): pt.append(q)
        elif r.random()<.0004: break
    KL=[(150,180,70),(236,198,82),(92,104,150),(94,140,116),(186,112,52),(150,180,70),(236,198,82)]
    for k,g in enumerate(voronoi_diagram(MultiPoint([(x+p[0],y+p[1]) for p in pt]),envelope=o.buffer(9)).geoms):
        g=g.intersection(o)
        if g.is_empty or g.geom_type!='Polygon': continue
        p=np.array(g.exterior.coords)[:-1]; b.vorm(p,KL[k%7],2.); b.arceer(p,(20,70,-30,45)[k%4],6,.8) 
    from bouw import vul; vul(b,o.difference(Point(x-9,y-9).buffer(R+2)),(24,20,34),0) if 0 else None
    for w,k in ((4.2,None),): b.pen(np.r_[cirkel(R,x,y),cirkel(R,x,y)[:3]],w,k,spits=False,wob=.3)
    # gouden band en kruis: de rijksappel
    a=np.linspace(0,np.pi,21); e=np.stack([x-R*1.02*np.cos(a),y+3+10*np.sin(a)],1); b.vorm(np.r_[e-[0,5.5],(e+[0,5.5])[::-1]],GOUD,1.9)
    a=np.linspace(np.pi,2*np.pi,2); b.vorm([(x-5.5,y+7),(x-5.5,y-R),(x+5.5,y-R),(x+5.5,y+7)],GOUD,1.9)
    for q in np.linspace(-.82,.82,7): X,Y=x+R*q,y+3+10*math.sqrt(1-q*q); b.vorm(blob(X,Y,3,3,R_(1),14,0),RO if abs(q)>.1 else WATER,1.2)
    b.vorm(blob(x,y-R-2,13,6,R_(1),24,0),GOUD,1.9); T=y-R-7
    b.vorm([(x-3,T+1),(x-3,T-6),(x+3,T-6),(x+3,T+1)],GOUD,1.6); ster(b,x,T-19,17)
    r=R_(3)
    for X,Y,k in ((-38,-22,RO),(-22,-43,BL),(24,-40,RO),(41,-14,DK[0]),(-20,-14,GOUD),(22,-12,BL),(-34,34,DK[0]),(2,45,RO),(33,31,GOUD)):   # overal een vlag
        X+=x; Y+=y; b.vorm(blob(X,Y,4.4,1.9,R_(1),14,0),(30,24,34),0,.6); lijn(b,(X,Y),(X,Y-17),2.); b.vorm([(X,Y-17),(X+13,Y-14),(X+8.5,Y-11.5),(X+12,Y-8),(X,Y-8.6)],k,1.5)
def z_holy(b):
    stralen(b,C,96,(44,84,140),(66,112,166),28); 
    b.vorm(cirkel(44,C,92),GOUD,2.); b.vorm(cirkel(38,C,92),(250,232,158),1.4)
    for j in range(24): a=j*np.pi/12; lijn(b,(C+39*math.cos(a),92+39*math.sin(a)),(C+43*math.cos(a),92+43*math.sin(a)),1.)
    heuvel(b,168,(136,168,72),12)
    b.vorm(blob(C+4,160,46,9,R_(3),40,.03),(60,84,40),0)
    p=[(C-30,160),(C-34,112),(C-26,78),(C-9,66),(C+13,67),(C+28,80),(C+33,114),(C+30,160)]; q=glad(p,5); b.vorm(q,(218,212,196),2.4)
    s=[(C+15,161),(C+17,112),(C+14,72),(C+28,80),(C+33,114),(C+30,160)]; b.vorm(s,(170,162,156),0); b.arceer(s,66,4,1.); b.pen(q[-24:],2.4,spits=False) if 0 else b.pen(np.r_[q,q[:2]],2.2,spits=False)
    # dobbelsteen in de steen: die wijst de provincie aan
    b.vorm(glad([(C-19,137),(C-19,103),(C+15,103),(C+15,137)],1),BEEN,2.2)
    for a in (-1,1):
        for k in (-1,0,1): b.vorm(blob(C-2+a*8.4,120+k*10.4,3.3,3.3,R_(1),14,0),RO,1.)
    for X,Y in ((-27,150),(-22,154),(20,155),(26,150)): [b.pen([(C+X+d*.5,Y+9),(C+X+d,Y+3),(C+X+d*1.7,Y-1)],1.4) for d in (-4,-1,2,5)]
    for s in (-1,1):       # kaarsen
        for X,h in ((50,30),(64,20)): 
            x=C+s*X; Y=172-abs(X-50)*-.2; b.vorm([(x-4.6,Y),(x-4.6,Y-h),(x+4.6,Y-h),(x+4.6,Y)],BEEN,1.7); b.pen([(x-4.4,Y-h+3),(x-1,Y-h+8),(x+2,Y-h+3),(x+4,Y-h+6)],1.); b.vorm(glad([(x,Y-h-2),(x-4,Y-h-8),(x,Y-h-18),(x+4,Y-h-8)],4),(250,190,70),1.6)
def z_tweede(b):
    stralen(b,C,100,(66,40,92),(88,56,116)); heuvel(b,170,(150,180,76),9)
    for X,Y,r in ((58,84,5),(182,84,5),(76,58,4),(164,58,4)): ster(b,X,Y,r+3,(250,226,150),1.1,.36,4)
    r=R_(2)
    for y,n,w in ((172,5,19),(184,6,19)):
        for k in range(n): woning(b,C+(k-(n-1)/2)*w*1.05,y,w,r.uniform(16,21),(DAK,BLAUW,(214,160,62))[(k*5+int(y))%3])
    kroon(b,C,134,1.22)
def z_boerderijen(b):
    stralen(b,C,92,(238,176,70),(250,204,104)); b.vorm(cirkel(30,C-6,82),(214,84,44),2.); 
    heuvel(b,134,(150,176,64),8,.5); heuvel(b,154,(236,198,82),6,-.4,8)
    with schaal(b,C,150,1.42): gebouw.grote_boerderij(b,C-2,146,True)
    schoof(b,C-50,196,44,58); schoof(b,C+50,196,44,58); schoof(b,C,206,40,46)
def z_ring(b):
    from bouw import vul; from shapely.geometry import Polygon,LineString; from shapely import affinity
    stralen(b,C,C,(196,104,50),(216,130,66)); 
    # zeven velden rond de stad, van bovenaf
    KL=[(150,180,70),(236,198,82),(94,140,116),(236,198,82),(150,180,70),(94,140,116),(236,198,82),(94,140,116)]
    for k in range(8):
        a=np.linspace(k*np.pi/4+.03,(k+1)*np.pi/4-.03,9)-np.pi/8; p=np.r_[np.stack([C+56*np.cos(a),C+56*np.sin(a)],1),np.stack([C+27*np.cos(a),C+27*np.sin(a)],1)[::-1]]; b.vorm(p,KL[k],2.); b.arceer(p,k*45+90,6.5,.8)
    b.vorm(cirkel(29),(186,122,92),2.2)
    r=R_(5)
    for y,n in ((108,2),(118,3),(128,4),(138,3)):
        for k in range(n): woning(b,C+(k-(n-1)/2)*13.4,y,13,r.uniform(13,17),(DAK,BLAUW,(214,160,62))[(k+int(y/9))%3])
    with schaal(b,C,132,.42): gebouw.kelktoren(b,C,128)
    # slang die in zijn staart bijt
    A0=-np.pi/2+.30; a=np.linspace(A0,A0+2*np.pi-.36,150); R=71; w=np.interp(np.linspace(0,1,150),[0,.06,.5,.9,1],[8.6,9.2,9.6,5.5,1.2]); n=np.stack([np.cos(a),np.sin(a)],1); c=np.array([C,C]); lijf=np.r_[c+n*(R+w)[:,None],(c+n*(R-w)[:,None])[::-1]]
    b.vorm(lijf,(60,132,84),2.4); buik=np.r_[c+n*(R-w*.35)[:,None],(c+n*(R-w)[:,None])[::-1]]; b.vorm(buik,(226,212,140),1.)
    for k in range(4,146,3): lijn(b,c+n[k]*(R-w[k]*.4),c+n[k]*(R-w[k]*.96),.8)
    for k in range(6,138,6): W=w[k]; m=c+n[k]*(R+W*.32); t=np.array([-n[k][1],n[k][0]]); b.vorm([m+n[k]*W*.42,m+t*4.4,m-n[k]*W*.42,m-t*4.4],GOUD if k%12 else RO,1.)
    h=c+R*n[0]; t=np.array([n[0][1],-n[0][0]]); N=n[0]   # kop, wijst tegen de lijfrichting in
    kop=glad([h-t*3+N*9,h+t*7+N*13,h+t*17+N*10,h+t*27+N*4,h+t*27-N*4,h+t*17-N*11,h+t*7-N*13,h-t*3-N*9],4); b.vorm(kop,(60,132,84),2.4); 
    for s in (-1,1): e=h+t*14+N*s*6.4; b.vorm(blob(*e,3.4,3.4,R_(1),14,0),GOUD,1.4); b.vorm(blob(*e,1.3,2,R_(1),10,0),DONKER,0)
    b.pen([h+t*26+N*2.4,h+t*19+N*.6],1.6); b.pen([h+t*26-N*2.4,h+t*19-N*.6],1.6)
def achter(b):
    stralen(b,C,C,(24,34,66),(34,50,90),32)
    b.pen(np.r_[cirkel(80),cirkel(80)[:3]],1.8,GOUD,spits=False)
    for j in range(16): a=j*np.pi/8+np.pi/16; ster(b,C+71*math.cos(a),C+71*math.sin(a),6 if j%2 else 4.4,(250,226,150),1.,.36,4)
    # maansikkels rondom, gelijk van alle kanten
    for j in range(8):
        a=j*np.pi/4; x,y=C+53*math.cos(a),C+53*math.sin(a); u=np.linspace(-2.2,2.2,17)+a; v=np.linspace(1.9,-1.9,17)+a; b.vorm(np.r_[np.stack([x+9.6*np.cos(u),y+9.6*np.sin(u)],1),np.stack([x-4.4*math.cos(a)+8.6*np.cos(v),y-4.4*math.sin(a)+8.6*np.sin(v)],1)],BEEN,1.5)
    ster(b,C,C,44,GOUD,2.4,.46); ster(b,C,C,25,WIT,1.8,.46); b.vorm(cirkel(7),RO,1.8)
SOORT=dict(hoofdstad=(z_hoofdstad,'HOOFDSTAD',(92,18,30),RO),steden=(z_steden,'MEESTE STEDEN',(44,58,92),BL),gebieden=(z_gebieden,'MEESTE GEBIEDEN',(20,60,62),WATER),holy=(z_holy,'DE HEILIGE GROND',(26,48,92),WIT),tweede=(z_tweede,'TWEEDE HOOFDSTAD',(48,26,70),DK[0]),boerderijen=(z_boerderijen,'BOERDERIJEN',(110,58,24),(150,180,70)),rond=(z_ring,'ROND DE HOOFDSTAD',(34,66,44),RO),achter=(achter,'',(18,24,48),RO))
def maak(n,k=6):
    f,naam,kl,kl2=SOORT[n]; b=Blad(240,240,k); b.vorm(cirkel(112.6),kl,0); b.clip(cirkel(RB+1)); f(b); b.los(); lijst(b,naam,kl,kl2); return rgba(b)
def doe(n):
    im=maak(n); os.makedirs('zegels/druk',exist_ok=True); os.makedirs('zegels/img',exist_ok=True); im.save(f'zegels/druk/{n}.png'); im.resize((720,720),Image.LANCZOS).save(f'zegels/img/{n}.webp',quality=88)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor as P
    ns=sys.argv[1:] or list(SOORT)
    with P(4) as e: list(e.map(doe,ns))
    o=Image.new('RGB',(4*480,2*480),(36,66,100))
    for j,n in enumerate(SOORT): im=Image.open(f'zegels/img/{n}.webp').resize((470,470)); o.paste(im,(j%4*480+5,j//4*480+5),im)
    o.save('/tmp/z.png'); s=o.resize((480,240),Image.LANCZOS); s.save('/tmp/zk.png')
