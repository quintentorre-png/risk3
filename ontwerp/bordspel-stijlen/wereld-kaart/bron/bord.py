import sys,time,json,os; t0=time.time(); import os; WEG=os.environ.get('WEG','0')=='1'
from pen import *
from scipy.ndimage import distance_transform_edt as DT, gaussian_filter1d as G1
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
L=vlak(); nat,sl=plekken(L); q4=L[::4,::4]; f=2.          # raster van 2 px
qy,qx=np.mgrid[0:q4.shape[0],0:q4.shape[1]].astype(np.float32)*f
qx_,qy_,q4_=qx,qy,q4; rg=np.random.default_rng(8); KK=float(os.environ.get('KK','2')); DRUK=KK>2; B_=Blad(BW,BH,KK); b=B_
KL=dict(C=(178,98,76),D=(222,186,68),M=(92,104,150),F=(188,152,70),W=(98,84,88),**{'2':(134,158,100),'3':(94,154,142)})
BEEN=(240,228,196); ROOD=(138,30,38); NACHT=(24,38,72); GROEN=(88,112,78); ZWAVEL=(236,196,62)
VP={i:Polygon(PAD[i]).buffer(0) for i in range(33)}
E={i:(DT(np.pad(q4==i,1))[1:-1,1:-1]-1.6*DT(q4!=i)).astype(np.float32)*f for i in range(33)}
bez=[]                                                     # bezette ellipsen x,y,rx,ry
for i,s in sl.items():
    for x,y in s: bez.append((x,y,25,20))
def vrij(x,y,r,extra=0): return min([np.hypot((x-a)/(rx+r+extra),(y-c)/(ry+r*.8+extra)) for a,c,rx,ry in bez]+[9])>=1
def zoek(i,w,h,voorkeur=None,wg=.02,zacht_=0):
    """beste plek voor een voorwerp w x h (voet = midden onder) binnen vak i"""
    x0,y0,x1,y1=VP[i].bounds; sn=(slice(max(0,int(y0/f)-50),int(y1/f)+50),slice(max(0,int(x0/f)-50),int(x1/f)+50)); e=E[i][sn]; qx,qy,q4=qx_[sn],qy_[sn],q4_[sn]
    k=[(-w/2,0),(w/2,0),(-w/2,-h),(w/2,-h),(0,-h/2),(0,-h),(0,0),(-w/2,-h/2),(w/2,-h/2)]
    s=np.full(q4.shape,99.,np.float32)
    for dx,dy in k:
        s=np.minimum(s,np.roll(e,(-int(round(dy/f)),-int(round(dx/f))),(0,1)))
        X,Y=qx+dx,qy+dy
        for nr,(a,c,rx,ry) in enumerate(bez):
            if x0-60<a<x1+60 and y0-60<c<y1+60: s=np.minimum(s,(np.hypot((X-a)/rx,(Y-c)/ry)-1)*((34 if nr<NP else 9) if zacht_ else 20))
    s=np.where(q4==i,np.minimum(s,14),-99)
    if voorkeur is not None: s=s-np.hypot(qx-voorkeur[0],qy-voorkeur[1])*wg
    j=np.unravel_index(s.argmax(),s.shape); return float(qx[j]),float(qy[j]),float(s[j])
NP=len(bez); vw={}                                                      # voorwerpen per vak
def zet(i,soort,w,h,vk=None,mn=4,wg=.02):
    x,y,s=zoek(i,w,h,vk,wg)
    if s<mn: return None
    vw.setdefault(i,[]).append((soort,x,y,w,h)); bez.append((x,y-h/2,w/2,h/2)); return x,y
import bouw,gebouw; BX,BY=nat[0][0],nat[0][1]+40; vw[0]=[('burcht',BX,BY,100,96)]; bez.append((BX,BY-44,50,46)); CX,CY=nat[0]; bez.append((CX,CY-130,62,95)); bez.append((CX+10,CY-70,165,62))
for i in range(33):
    t=T[i]['t']
    if t=='W': zet(i,'poort',62,46,(nat[i][0],nat[i][1]+10),-30,1.)
    if t=='3': x,y=nat[i]; vw[i]=[('mana',x,y+50,58,96)]; bez.append((x,y,32,56))
    if t=='F': x,y=nat[i]; vw[i]=[('hoeve',x,y,100,76)]; bez.append((x+6,y-30,52,40))
vast=list(bez)
for i,s in sl.items():       # ruimte boven een plek, zodat een hoge stad niets afdekt
    if T[i]['t'] in '23F': bez+=[(x,y+6,40,30) for x,y in s]
# legers: 5 = ruiter; kies een nette groep in de vrije ruimte
leg={}
ruim=[(x,y-28,42,52) for i,s in sl.items() for x,y in s]; bez+=ruim
for n_,l in DEEL.items():      # grenssteen met het cijfer van het werelddeel
    mm=np.mean([VP[i].centroid.coords[0] for i in l],0); (x,y,s),i=max(((zoek(i,32,31,tuple(mm),.012),i) for i in l if T[i]['t'] in '23F'),key=lambda z:z[0][2]); vw.setdefault(i,[]).append(('cijf%d'%n_,x,y,32,31)); bez.append((x,y-14,18,18))
for q in ruim: bez.remove(q)
bos=[]
for i in range(33):
    t=T[i]['t']
    if t=='F': zet(i,'schoof',17,22,None,0); zet(i,'schoof',17,22,None,0); zet(i,'schoof',17,22,None,0)
    if t=='2': [zet(i,'kaal',26,34,None,2) for _ in range(1+i%2)]
    if t=='3': [zet(i,'wilg',28,32,None,0) for _ in range(3)]
    if t=='D': zet(i,'cactus',16,28,None,0); zet(i,'cactus',13,22,None,0); zet(i,'bot',26,14,None,0); zet(i,'kaal',34,40,None,9)
print('zoek',time.time()-t0)
# ------------------------------------------------ achtergrond: nacht, zee, krans
b.vorm([(0,0),(BW,0),(BW,BH),(0,BH)],BEEN,0)
M=20; b.vorm([(M,M),(BW-M,M),(BW-M,BH-M),(M,BH-M)],NACHT,3.2)
land=unary_union([p.buffer(.05) for p in VP.values()])
if land.geom_type!='Polygon': land=max(land.geoms,key=lambda g:g.area)
land=Polygon(land.exterior)
from shapely.prepared import prep; pL=prep(land)
b.clip([(M+2,M+2),(BW-M-2,M+2),(BW-M-2,BH-M-2),(M+2,BH-M-2)])
b.vorm([(M,M),(BW-M,M),(BW-M,BH-M),(M,BH-M)],(36,66,100),0)
hoek=dict(zon=(98,96),maan=(1302,96),hand=(98,994),toren=(1302,994)) if V=='a' else {}
for d_,kl in ((30,(46,82,112)),(18,(66,108,130)),(8,(118,158,158))): b.vorm(np.array(land.buffer(d_).exterior.coords),kl,0)
for y in np.arange(30,BH-20,7.5):
    x=rg.uniform(20,70)
    while x<BW-24:
        l=rg.uniform(26,70); u=np.linspace(0,l,14)
        if not pL.contains(Point(x+l/2,y)) and all(np.hypot(x+l/2-p,y-q)>84 for p,q in hoek.values()): b.pen(np.stack([x+u,y+2.6*np.sin(u/6.5+y)],1),1.3,None if rg.random()<.55 else (150,186,180))
        x+=l+rg.uniform(4,22)
for d_,w in ((5,1.1),(10,.8)):
    e=np.array(land.buffer(d_).simplify(.8).exterior.coords); j=0
    while j<len(e)-8: k=int(rg.integers(8,26)); b.pen(e[j:j+k],w); j+=k+int(rg.integers(1,5))
# hoekfiguren
for n_,(x,y) in hoek.items():
    if n_=='toren': continue      # hier komt de minikaart
    im=Image.open(f'src/{n_}-g.png').resize((620,620),Image.LANCZOS); g={'zon':170,'maan':162,'hand':176,'toren':156}[n_]; b.beeld(im,x,y+g/2,g)
b.los()
print('rand',time.time()-t0)
# ------------------------------------------------ land
def heuvels(i,kl2,st=30,w=1.1,amp=5):
    x0,y0,x1,y1=VP[i].bounds
    for y in np.arange(y0+12,y1+20,st):
        ph=rg.uniform(0,6); x=np.arange(x0-4,x1+8,6.); yy=y-amp*np.abs(np.sin(x/rg.uniform(26,38)+ph))-amp*.5*np.sin(x/61+ph)
        b.vorm(np.r_[np.stack([x,yy],1),[(x1+9,y1+30),(x0-9,y1+30)]],kl2(y),0); b.pen(np.stack([x,yy],1),w)
def mix(a,c,t): return tuple(a[j]*(1-t)+c[j]*t for j in range(3))
def gras(x,y,s=1.):
    for d_ in (-3.4,-.8,1.6,4): b.pen([(x+d_*.5*s,y),(x+d_*s*.9,y-4*s),(x+d_*s*1.5,y-(7.5-abs(d_)*.7)*s)],1.05)
def strooi(i,n_,r,fn,mg=7,rand_=11,hg=0):
    x0,y0,x1,y1=VP[i].bounds; g=[]
    for _ in range(n_*14):
        x,y=rg.uniform(x0,x1),rg.uniform(y0,y1); ok=True
        for d_ in ((0,hg/2,hg) if hg else (0,)):
            if E[i][int(np.clip((y-d_)/f,0,q4.shape[0]-1)),min(int(x/f),q4.shape[1]-1)]<rand_ or not vrij(x,y-d_,mg): ok=False; break
        if not ok or any(np.hypot(x-a,(y-c)*1.3)<r for a,c in g): continue
        g.append((x,y)); bez.append((x,y-hg/2,8,hg/2+2)) if hg else 0
        if len(g)>=n_: break
    for x,y in sorted(g,key=lambda z:z[1]): fn(x,y)
def piek(x,y,h,w,kl=(92,104,150),li=(196,200,204),do=(42,48,92),top_=True):
    """een piek zoals op de kaarten: vlak, met zigzagkam, lichte en donkere kant"""
    r=rg; tx=x+r.uniform(-.1,.1)*w
    l=[(x-w/2,y+2),(x-w*.40+r.uniform(-1,1),y-h*.22),(x-w*.27,y-h*.42),(x-w*.21,y-h*.62),(tx-w*.08,y-h*.86),(tx,y-h)]
    k=[(tx,y-h),(tx+w*.10,y-h*.80),(x+w*.17,y-h*.66),(x+w*.26,y-h*.40),(x+w*.41,y-h*.2),(x+w/2,y)]
    kam=[(tx,y-h),(tx+w*.05,y-h*.78),(tx-w*.05,y-h*.62),(tx+w*.08,y-h*.42),(tx-w*.02,y-h*.24),(tx+w*.06,y+5)]
    li_=l[:]; b.vorm(l+k[1:]+[(x+w*.28,y+5),(x-w*.12,y-1),(x-w*.3,y+5)],kl,0); b.vorm(l+kam[1:]+[(x-w*.12,y-1),(x-w*.3,y+5)],li,0,.9 if top_ else .5,False); b.vorm(kam[:1]+k[1:]+[(x+w*.28,y+5)]+kam[:0:-1],do,0,.92,False)
    b.arceer(kam[:1]+k[1:]+kam[:0:-1],64,3.6,1.0,(150,160,196),.8); b.arceer(l[:]+kam[1:],112,5.4,.9)
    b.pen(l,1.9); b.pen(k,2.2); b.pen(kam,1.3)
def pentakel(x,y):
    b.vorm(blob(x,y+2.6,25,19.5,rg,30,.012),(40,30,34),0,.75); b.vorm(blob(x,y,24.5,18.6,rg,30,.012),BEEN,1.9)
    e=np.linspace(0,2*np.pi,30); b.pen(np.stack([x+20*np.cos(e),y+15*np.sin(e)],1),.9,spits=False)
    a=-np.pi/2+np.arange(6)*4*np.pi/5; b.pen(np.stack([x+18.5*np.cos(a),y+13.8*np.sin(a)],1),1.0,(138,30,38),spits=False)
def oog(x,y,s,iris=(214,170,48)):
    u=np.linspace(0,1,9); p=np.r_[np.stack([x-s+2*s*u,y-s*.55*np.sin(np.pi*u)],1),np.stack([x+s-2*s*u,y+s*.5*np.sin(np.pi*u)],1)]; b.vorm(p,BEEN,1.2); b.vorm(blob(x,y,s*.42,s*.42,rg,14,.0),iris,.9); b.vorm(blob(x,y,s*.18,s*.2,rg,10,0),(16,12,24),0)
def huis(x,y,w,h,dak=ROOD,muur=(222,206,170)):
    b.vorm([(x-w*.5,y),(x-w*.5,y-h*.5),(x+w*.1,y-h*.5),(x+w*.1,y)],muur,1.3); b.vorm([(x+w*.1,y),(x+w*.1,y-h*.5),(x+w*.3,y-h),(x+w*.5,y-h*.5),(x+w*.5,y)],mix(muur,(60,50,70),.42),1.3)
    b.vorm([(x-w*.56,y-h*.47),(x-w*.34,y-h),(x+w*.3,y-h),(x+w*.12,y-h*.47)],dak,1.3); b.arceer([(x-w*.56,y-h*.47),(x-w*.34,y-h),(x+w*.3,y-h),(x+w*.12,y-h*.47)],75,3.2,.8)
    b.vorm([(x-w*.28,y-h*.16),(x-w*.28,y-h*.36),(x-w*.14,y-h*.36),(x-w*.14,y-h*.16)],(26,20,30),0); b.vorm([(x+w*.23,y),(x+w*.23,y-h*.3),(x+w*.37,y-h*.3),(x+w*.37,y)],(26,20,30),0)
def cipres(x,y,w,h):
    b.vorm([(x-1.6,y),(x-1.3,y-5),(x+1.3,y-5),(x+1.6,y)],(112,78,50),1.1); u=np.linspace(0,1,9); l=np.stack([x-w*.5*np.sin(np.pi*u**.7)*(1+.12*np.sin(u*20)),y-3-u*(h-3)],1); k=np.stack([x+w*.5*np.sin(np.pi*u**.7)*(1+.12*np.cos(u*20)),y-3-u*(h-3)],1)[::-1]
    p=np.r_[l,k]; b.vorm(p,(52,82,66),1.5); b.arceer(np.r_[k,[(x,y-3)]],80,2.8,1.0)
def kaal(x,y,w,h):
    kl=(34,26,34); b.pen([(x,y),(x-1,y-h*.4),(x+1,y-h*.7),(x-1,y-h)],3.0)
    for a,c,d_,e in ((.38,-.5,.72,.55),(.5,.55,.86,.7),(.66,-.35,.98,.4),(.3,.45,.52,.6)): b.pen([(x,y-h*a),(x+w*c*.5,y-h*(a+d_)/2),(x+w*c,y-h*d_)],1.7); b.pen([(x+w*c*.5,y-h*(a+d_)/2),(x+w*c*.62,y-h*d_*1.06)],1.1)
def rots_(x,y,w,h):
    p=[(x-w/2,y+2),(x-w*.44,y-h*.6),(x-w*.16,y-h),(x+w*.2,y-h*.9),(x+w*.46,y-h*.5),(x+w/2,y+2)]; m_=(x+w*.06,y-h*.55); b.vorm(p,(122,104,104),0); b.vorm([p[2],p[3],p[4],m_],(164,146,136),0); b.vorm([m_,p[4],p[5],(x+w*.05,y+2)],(58,46,60),0); b.arceer([m_,p[4],p[5],(x+w*.05,y+2)],72,3.2,1,(120,104,116)); b.pen(p,1.8); b.pen([p[2],m_,p[4]],1.1); b.pen([m_,(x+w*.05,y+1)],1.1)
def hoeve_(x,y):
    from sprites import rgba
    k_=7 if DRUK else 4; w=Blad(130,110,k_); gebouw.grote_boerderij(w,60,86); b.beeld(gebouw.rand(rgba(w),k_*1.5),x+5*1.12,y+24*1.12,130*1.12)
NU=0
def eik(x,y):
    b.vorm([(x-2.4,y),(x-1.5,y-8),(x+1.7,y-8),(x+2.8,y)],(112,78,50),1.2)
    a=np.linspace(0,2*np.pi,36,endpoint=False); s=rg.uniform(.92,1.12); k=1+.10*np.abs(np.sin(a*3+rg.uniform(0,3))); p=np.stack([x+8.6*s*k*np.cos(a),y-13.5+7.6*s*k*np.sin(a)],1)
    b.vorm(p,(92,112,48),1.6); b.pen([(x-4.5,y-16),(x-1.5,y-18),(x+1.5,y-16.5)],1.0); b.pen([(x-3.5,y-11),(x-.5,y-12.6),(x+2.2,y-11.2)],1.0); b.arceer([(x+2,y-20),(x+8.4,y-17),(x+8.4,y-9),(x+3,y-7.4)],68,2.7,.8)
def bosje(x,y): cipres(x,y+1,10.5,23) if T[NU]['t']=='3' else eik(x,y)
def wilg(x,y,w,h):
    b.vorm([(x-3,y),(x-2,y-h*.5),(x+3,y-h*.5),(x+4,y)],(96,74,58),1.3)
    p=glad([(x-w*.5,y-h*.3),(x-w*.42,y-h*.7),(x-w*.1,y-h),(x+w*.3,y-h*.92),(x+w*.5,y-h*.6),(x+w*.46,y-h*.26),(x+w*.2,y-h*.42),(x-w*.16,y-h*.36)],4); b.vorm(p,(64,108,86),1.5)
    for u in np.linspace(-.36,.38,6): b.pen([(x+u*w*.4,y-h*.9),(x+u*w*.9,y-h*.66),(x+u*w,y-h*.4)],.95)
def schoof(x,y,w,h):
    b.vorm([(x-w*.42,y),(x-w*.16,y-h*.5),(x-w*.5,y-h),(x-w*.15,y-h*.92),(x,y-h*1.05),(x+w*.2,y-h*.9),(x+w*.5,y-h),(x+w*.16,y-h*.5),(x+w*.42,y)],(230,184,74),1.4)
    for u in (-.26,-.09,.09,.26): b.pen([(x+u*w,y-1),(x+u*w*.4,y-h*.5),(x+u*w*1.2,y-h*.9)],.9)
    b.pen([(x-w*.2,y-h*.5),(x+w*.2,y-h*.47)],2.6,ROOD); b.pen([(x-w*.2,y-h*.54),(x+w*.2,y-h*.54)],.9)
def piramide(x,y,w,h):
    t_=(x-w*.04,y-h); b.vorm([(x-w*.5,y),t_,(x+w*.14,y+4)],(246,222,132),1.8); b.vorm([(x+w*.14,y+4),t_,(x+w*.5,y-2)],(150,92,44),1.8); b.arceer([(x+w*.14,y+4),t_,(x+w*.5,y-2)],62,3.4,1.0)
    for k in (.3,.55,.78): b.pen([(x-w*.5+(t_[0]-x+w*.5)*k,y-h*k),(x+w*.14+(t_[0]-x-w*.14)*k,y+4-(h+4)*k)],.9)
    oog(x-w*.10,y-h*.40,7.5)
def poort(x,y,w,h):
    # rotsmond met boog, trap en twee ogen in het donker
    p=[(x-w*.62,y+2),(x-w*.56,y-h*.5),(x-w*.36,y-h*.86),(x-w*.1,y-h*1.12),(x+w*.2,y-h*1.02),(x+w*.46,y-h*.74),(x+w*.6,y-h*.3),(x+w*.64,y+2)]; b.vorm(p,(140,122,116),2.2); b.arceer([(x+w*.2,y-h*1.02),(x+w*.46,y-h*.74),(x+w*.6,y-h*.3),(x+w*.64,y+2),(x+w*.3,y)],70,3.5,1.1)
    u=np.linspace(np.pi,2*np.pi,11); bo=lambda r,s:np.r_[[(x-r,y)],np.stack([x+r*np.cos(u),y-h*.34+s*np.sin(u)],1),[(x+r,y)]]
    b.vorm(bo(w*.40,h*.52),(216,198,164),1.9); b.vorm(bo(w*.27,h*.38),(18,14,26),1.5)
    for a in u[1:-1]: b.pen([(x+w*.27*np.cos(a),y-h*.34+h*.38*np.sin(a)),(x+w*.40*np.cos(a),y-h*.34+h*.52*np.sin(a))],1.1)
    for k in (.12,.3): 
        for s in (-1,1): b.pen([(x+s*w*.27,y-h*k),(x+s*w*.4,y-h*k)],1.1)
    b.pen([(x-w*.27,y-h*.42),(x+w*.27,y-h*.42)],3.4,(120,84,52)); b.pen([(x-w*.27,y-h*.45),(x+w*.27,y-h*.45)],1.2)
    for s in (-1,1): b.pen([(x+s*w*.19,y),(x+s*w*.17,y-h*.42)],3,(120,84,52)); b.pen([(x+s*w*.22,y),(x+s*w*.2,y-h*.42)],1.1)
    b.vorm([(x-w*.27,y),(x+w*.27,y),(x+w*.36,y+6),(x-w*.36,y+6)],(190,172,142),1.3)
    for k in range(4): b.pen([(x-w*(.07+.03*k),y-8+k*4),(x+w*(.07+.03*k),y-8+k*4)],2.2,(132,96,60))
    for s in (-1,1): b.pen([(x+s*w*.045,y-11),(x+s*w*.16,y+6)],1.7)
def bron(x,y,w,h):
    cy=y-h/2; u=np.linspace(0,1,14); o=lambda s:np.r_[np.stack([x-w/2*s+w*s*u,cy-h*.5*s*np.sin(np.pi*u)**.9],1),np.stack([x+w/2*s-w*s*u,cy+h*.5*s*np.sin(np.pi*u)**.9],1)]
    b.vorm(o(1.12),(216,204,170),1.8)
    for k in range(26):
        a=k/26*2*np.pi; b.pen([(x+w*.5*np.cos(a)*1.0,cy+h*.46*np.sin(a)),(x+w*.55*np.cos(a),cy+h*.52*np.sin(a))],.9)
    b.vorm(o(1.),(30,60,98),1.8); r=h*.40
    for s,kl in ((1,(196,160,52)),(.72,(232,206,104)),(.38,(14,14,30))): b.vorm(blob(x,cy,r*1.12*s,r*s,rg,24,.015),kl,1.1)
    b.vorm(blob(x+4,cy-4,2.4,2,rg,8,0),BEEN,0)
    for s in (-1,1):
        for d_ in (-5,2,8): b.pen([(x+s*(w*.29),cy+d_*.8),(x+s*(w*.36),cy+d_*.8-1.5),(x+s*w*(.44-abs(d_)*.008),cy+d_*.7)],1.0,(130,170,184))
STER=(120,214,226)
def ster_(x,y,R,kl,rand=1.3,q=.42,pl=1.):
    a=np.arange(16)*np.pi/8-np.pi/2; r=np.where(np.arange(16)%2,R*q,np.where(np.arange(16)%4==0,R,R*.72)); p=np.stack([x+r*np.cos(a),y+r*np.sin(a)*pl],1); b.vorm(p,kl,rand); [b.pen([(x,y),p[k]],.7) for k in range(0,16,2)]
def mana(x,y,w,h):
    # gouden kelk die gewoon in het gras staat, met een ster van licht erboven
    G1_,G2_=(236,190,66),(168,112,40)
    with gebouw.schaal(b,x,y,1.2):
        b.vorm(blob(x+3,y-5,24,6.4,rg,26,.03),(40,48,50),0,.5,False)
        cy=y-9; b.vorm(glad([(x-16,cy+2),(x-11,cy-5),(x-3.4,cy-10),(x-3,cy-20),(x+3,cy-20),(x+3.4,cy-10),(x+11,cy-5),(x+16,cy+2),(x,cy+6)],4),G1_,1.8); b.vorm([(x+2,cy+4.6),(x+1.6,cy-19),(x+3,cy-19),(x+4,cy-9),(x+11,cy-4),(x+14,cy+2)],G2_,0); b.vorm(blob(x,cy-15,5,3.4,rg,12,0),ROOD,1.2)
        t_=cy-42; u=np.linspace(0,np.pi,13); kx,ky=x-19*np.cos(u),t_+24*np.clip(np.sin(u),0,1)**.75; b.vorm(np.stack([kx,ky],1),G1_,2.0); re=np.r_[[(x+4,t_)],np.stack([kx,ky],1)[7:]]; b.vorm(re,G2_,0,.7,False); b.arceer(re,64,3,.9)
        b.pen(np.stack([x+18*np.cos(u),t_+7+5*np.sin(u)],1),.9)
        b.vorm(blob(x,t_,19.5,6,rg,24,0),STER,1.8); b.vorm(blob(x-3,t_-.5,9,2.4,rg,14,0),(214,246,242),0)
        for sx in (-1,1): b.vorm([(x+sx*17,t_+1),(x+sx*21,t_+3),(x+sx*21.5,t_+17),(x+sx*19,t_+21),(x+sx*17.5,t_+15)],STER,1.2)
        stergloed(x,t_-19)
        for q in (-19,-13,14,20): gras(x+q,cy+6+abs(q)%3,.9)
def stergloed(x,y,R=15):
    ster_(x,y,R,(214,246,242),1.5)
    for a in np.arange(8)*np.pi/4+.39: b.pen([(x+R*1.13*np.cos(a),y+R*1.13*np.sin(a)),(x+R*1.47*np.cos(a),y+R*1.47*np.sin(a))],1.2)
def cijfer(x,y,s,n):
    let={'I':[[(0,0),(0,1)]],'V':[[(-.34,0),(0,1)],[(.34,0),(0,1)]]}; t='I II III IV V VI'.split()[n-1]; br=[{'I':.42,'V':.86}[c] for c in t]; X=-sum(br)/2
    for c,w_ in zip(t,br):
        for l in let[c]: b.pen([(x+(X+w_/2+a)*s,y+(q-.5)*s) for a,q in l],1.9,spits=False)
        X+=w_
    for q in (-.5,.5): b.pen([(x-sum(br)/2*s-1,y+q*s),(x+sum(br)/2*s+1,y+q*s)],1.2,spits=False)
def steen_(x,y,w,h,n_):
    b.vorm(glad([(x-14,y),(x-15,y-17),(x-8,y-28),(x+7,y-29),(x+15,y-18),(x+14,y)],4),(206,200,184),1.9); b.arceer([(x+8,y),(x+8,y-27),(x+15,y-18),(x+14,y)],70,2.8,.8); cijfer(x-.5,y-13.5,12,n_)
def cactus(x,y,w,h):
    kl=(96,124,72); b.vorm(glad([(x-3,y),(x-3.4,y-h*.6),(x,y-h),(x+3.4,y-h*.6),(x+3,y)],4),kl,1.4); [b.vorm(b.lint([(x+q*2.5,y-h*a),(x+q*6.6,y-h*a-1),(x+q*7,y-h*a-h*.28)],4.4,.1,False),kl,1.3) for q,a in ((-1,.36),(1,.26))]; b.pen([(x,y-3),(x,y-h*.8)],.9)
def bot(x,y,w,h):
    s=8; b.vorm(glad([(x-s,y-6),(x-s*.8,y-12),(x,y-14),(x+s*.8,y-12),(x+s,y-6),(x+s*.5,y-3),(x+s*.4,y),(x-s*.4,y),(x-s*.5,y-3)],4),BEEN,1.4)
    for d_ in (-3.3,3.3): b.vorm(blob(x+d_,y-7.5,2.1,2.4,rg,9,.05),(26,18,28),0)
    b.pen([(x,y-5),(x-1,y-3.4)],1); 
    for d_ in (-2,0,2): b.pen([(x+d_,y),(x+d_,y-2)],.8)
def steen(x,y,w,h): b.vorm(glad([(x-w*.5,y),(x-w*.45,y-h*.7),(x,y-h),(x+w*.45,y-h*.7),(x+w*.5,y)],4),(170,168,160),1.5); b.arceer([(x,y),(x,y-h),(x+w*.45,y-h*.7),(x+w*.5,y)],70,2.8,.9); b.pen([(x-1,y-h*.75),(x-1,y-h*.3)],1.1); b.pen([(x-4,y-h*.58),(x+2,y-h*.58)],1.1)
# ------------------------------------------------ één wegennet: elke weg begint en eindigt bij een plek, poort, hoeve of burcht
from skimage.graph import MCP_Geometric
from scipy.ndimage import gaussian_filter as GF
nb=np.zeros(q4.shape,bool); nb[:,1:]|=q4[:,1:]!=q4[:,:-1]; nb[1:]|=q4[1:]!=q4[:-1]; dn=DT(~nb)*f
h2=q4[::2,::2]; g=4.; hy_,hx_=np.mgrid[0:h2.shape[0],0:h2.shape[1]]*g; ty=np.array([T[i]['t'] for i in range(33)])[np.clip(h2,0,32)]
ko=np.where(h2<0,1e6,np.where(ty=='M',3.2,np.where(ty=='D',1.5,1.))); ko=np.where(DT(h2>=0)*g<12,ko+6,ko)+np.where(dn[::2,::2]<7,2.2,0)
for nr,(x,y,rx,ry) in enumerate(bez):
    d=np.hypot((hx_-x)/(rx+3),(hy_-y)/(ry+3)); ko=np.where((d<1)&(ko<1e5),ko+(9 if nr<NP else 7),ko)
for i in range(33):
    for so,x,y,w,h in vw.get(i,[]):
        if so=='poort': ko=np.where((abs(hx_-x)<w*.62+7)&(hy_<y+4)&(hy_>y-h-8)&(ko<1e5),70,ko)
ru=GF(np.random.default_rng(4).normal(size=h2.shape),7); ko=ko*(1+.28*np.clip(ru/ru.std(),-1.5,1.5))
knoop=[('burcht',0,BX,BY+5)]+[('p',i,x,y) for i,s in sl.items() for x,y in s]
for i in range(33):
    for so,x,y,w,h in vw.get(i,[]):
        if so in('poort','mana') and i: knoop.append((so,i,x,y+(9 if so=='poort' else 4)))
        if so=='hoeve': knoop.append((so,i,x+w*.12,y+3))
cel=lambda k:(int(round(knoop[k][3]/g)),int(round(knoop[k][2]/g))); los_=list(range(1,len(knoop))); bron_=[cel(0)]; wegen=[]; kk=ko.copy()
def leg_(p):
    global bron_
    wegen.append(np.array(p,float)[:,::-1]*g); bron_=bron_+[tuple(q) for q in p]
    for a,c in p: kk[a,c]=min(kk[a,c],.28)
while los_:       # steeds de goedkoopste nog losse plek aan het net knopen
    m_=MCP_Geometric(kk); C_,_=m_.find_costs(bron_); j=min(los_,key=lambda k:C_[cel(k)]); los_.remove(j); leg_(m_.traceback(cel(j)))
net=[]; tot=None        # gladstrijken en elke zijweg precies op de weg laten uitkomen waar hij begint
for p in wegen:
    q=np.stack([G1(p[:,j],3.,mode='nearest') for j in(0,1)],1); q[-1]=p[-1]
    if tot is not None and len(q)>1: e=tot[np.argmin(np.hypot(*(tot-q[0]).T))]; k=np.clip(1-np.arange(len(q))/8,0,1)[:,None]; q=q+(e-q[0])*k
    if len(q)<3: q=np.r_[q,q[-1:]+.1,q[-1:]+.2]
    net.append(q); u=np.linspace(0,len(q)-1,len(q)*4); d_=np.stack([np.interp(u,np.arange(len(q)),q[:,j]) for j in(0,1)],1); tot=d_ if tot is None else np.r_[tot,d_]
wegen=net
wl=[LineString(p) for p in wegen]; print('wegen',len(wegen),time.time()-t0)
over=[]            # waar een weg een grens oversteekt
for p in wegen:
    k=q4[np.clip((p[:,1]/f).astype(int),0,q4.shape[0]-1),np.clip((p[:,0]/f).astype(int),0,q4.shape[1]-1)]
    for a in np.where(k[1:]!=k[:-1])[0]:
        c=(p[a]+p[a+1])/2; t_=p[min(a+3,len(p)-1)]-p[max(a-2,0)]
        if k[a]>=0 and k[a+1]>=0 and all(np.hypot(*(c-o[0]))>16 for o in over): over.append((c,t_/np.hypot(*t_),k[a],k[a+1]))
INKT_='inkt'
from shapely.ops import linemerge
def weg_(i):
    g_=unary_union([l for l in wl if l.intersects(VP[i])]).intersection(VP[i].buffer(4))
    if g_.is_empty: return
    if T[i]['t']=='D':       # door het zand: een spoor van stippen
        for l in getattr(linemerge(g_) if g_.geom_type!='LineString' else g_,'geoms',[g_]):
            if l.geom_type!='LineString': continue
            for u in np.arange(4,l.length-3,12.): p=[l.interpolate(u+o_) for o_ in (0,3.5,7)]; b.pen([(q.x,q.y) for q in p],5.6,(132,84,44),spits=False)
        return
    for br,kl in ((5.1,INKT_),(3.5,(228,208,160) if T[i]['t']!='C' else (216,188,150))):
        v=g_.buffer(br)
        for q in getattr(v,'geoms',[v]):
            c=b.i if kl is INKT_ else b.c; c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
            for c in ((b.i,) if kl is INKT_ else (b.c,b.i)):
                c.new_path()
                for r_ in [q.exterior,*q.interiors]: e=np.array(r_.coords); e=e+.35*np.sin(e[:,::-1]/5.); c.move_to(*e[0]); [c.line_to(*k) for k in e[1:]]; c.close_path()
                c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
                if kl is INKT_: c.set_source_rgba(0,0,0,1); c.fill()
                elif c is b.i: c.set_operator(cairo.OPERATOR_CLEAR); c.fill(); c.set_operator(cairo.OPERATOR_OVER)
                else: c.set_source_rgba(*[k/255 for k in kl],1); c.fill()
                c.set_fill_rule(cairo.FILL_RULE_WINDING)
wegpunten=np.concatenate(wegen); _vrij=vrij
def vrij(x,y,r,extra=0): return _vrij(x,y,r,extra) and np.min(np.hypot(wegpunten[:,0]-x,wegpunten[:,1]-y))>r+5
burg=Image.open('src/burcht-g.png'); burg=burg.crop((30*3,0,268*3,268*3))
def burcht(x,y,w,h): b.beeld(burg,x,y+2,w)
TOON={0:(1,1,1),1:(.84,1.0,1.16),2:(1.17,1.02,.74),3:(1.06,1.1,.80),4:(1.20,.90,.78),5:(.90,1.04,.94),6:(1.0,.94,1.12)}
def toon_(q,i,s=1.): return tuple(np.clip(np.array(q)*(1+(np.array(TOON[6 if T[i]['t']=='3' else 3])-1)*s),0,255))
for i in range(33):
    rg=np.random.default_rng(300+i); b.r=np.random.default_rng(500+i); NU=i; t=T[i]['t']; K_=KL[t]; P_=PAD[i]; x0,y0,x1,y1=VP[i].bounds; b.clip(P_); b.vorm(P_,K_,0); dz=[]
    if t=='D':
        k=0
        for y in np.arange(y0-8,y1+24,15.5):
            ph=rg.uniform(0,6); la=rg.uniform(17,25); x=np.arange(x0-4,x1+8,4.); u=(x/la+ph)%(2*np.pi)/(2*np.pi); am=(5+2*np.sin(x/70+ph)); yy=y-am*np.where(u<.68,u/.68,(1-u)/.32)
            b.vorm(np.r_[np.stack([x,yy],1),[(x1+9,y1+30),(x0-9,y1+30)]],[(236,200,96),(226,186,82),(242,212,116)][k%3],0); b.pen(np.stack([x,yy],1),1.25); k+=1
            for xa in x[(u>.70)&(u<.95)][::2]: b.pen([(xa,y-2),(xa-5,y+8)],.95,(166,104,38))
        strooi(i,40,13,lambda x,y:(b.pen([(x,y),(x+1.6,y+.4)],1.6),b.pen([(x+5,y+3),(x+6.4,y+3.2)],1.4)),2,6)
    elif t=='M':
        b.vorm(P_,(74,84,128),0); 
        for y in np.arange(y0+6,y1,6): b.pen([(x0,y+rg.uniform(-3,3)),(x1,y+rg.uniform(-3,3))],.8,(56,62,104))
        g=[]
        for y in np.arange(y0+22,y1+10,11.):
            for x in np.arange(x0+rg.uniform(0,10),x1+4,11.):
                xx,yy=x+rg.uniform(-4,4),y+rg.uniform(-3,3); c=np.where(q4[:min(int(yy/f),q4.shape[0])+1,min(max(int(xx/f),0),q4.shape[1]-1)][::-1]!=i)[0]
                if not VP[i].buffer(3).contains(Point(xx,yy)): continue
                h_=min((c[0]*f if len(c) else 0)-3,rg.uniform(46,66)); 
                if h_<15: continue
                w_=max(20,h_*.92); ok=True
                for a,c_,rx,ry in ():
                    if abs(xx-a)>rx+w_*.5: continue
                    vr=2*(abs(xx-a)-rx)
                    if vr>15 and c_-ry<yy<c_+ry+14: h_=min(h_,vr*1.15); w_=max(15,h_*.92); continue
                    top_=c_-ry-1; bot_=c_+ry+1
                    if yy<=top_ : continue
                    # piek onder/over de plek: hoogte beperken tot net onder de plek
                    r_=yy-bot_
                    if r_<13: ok=False; break
                    h_=min(h_,r_+3)
                if ok and h_>13 and not any(np.hypot(xx-a,(yy-c_)*1.5)<17 for a,c_ in g): g.append((xx,yy)); dz.append((yy,lambda xx=xx,yy=yy,h_=h_:piek(xx,yy,h_,max(17,h_*.98))))
        for y in np.arange(y0+12,y1+8,9.):
            for x in np.arange(x0+rg.uniform(0,8),x1,13.):
                xx,yy=x+rg.uniform(-3,3),y+rg.uniform(-2,2); h_=rg.uniform(11,17)
                if VP[i].contains(Point(xx,yy-h_*.6)) and all(np.hypot(xx-a,yy-c_)>9 for a,c_ in g): dz.append((yy-3,lambda xx=xx,yy=yy,h_=h_:piek(xx,yy,h_,h_*1.25)))
    elif t=='W':
        b.vorm(P_,(92,78,84),0)
        for y in np.arange(y0+16,y1+16,9.):
            for x in np.arange(x0+rg.uniform(0,14),x1+8,20.):
                xx,yy=x+rg.uniform(-3,3),y+rg.uniform(-2,2); w_=rg.uniform(22,32); h_=rg.uniform(15,24)
                dz.append((yy,lambda x=xx,y=yy,w=w_,h=h_:rots_(x,y,w,h)))
    elif t=='F':
        n_=rg.uniform([x0,y0],[x1,y1],(80,2)); g=[]
        for p in n_:
            if all(np.hypot(*(p-o))>40 for o in g): g.append(p)
        kls=[toon_(q,i,.7) for q in ((222,182,78),(150,152,74),(166,104,58),(238,206,112),(118,136,72))]
        from scipy.spatial import Voronoi
        ver=[(x0-9000,y0-9000),(x1+9000,y0-9000),(x0-9000,y1+9000),(x1+9000,y1+9000)]; Vo=Voronoi(np.r_[g,ver])
        for j in range(len(g)):
            r=Vo.regions[Vo.point_region[j]]; p=Vo.vertices[r]
            if -1 in r or len(p)<3: continue
            p=Polygon(p[np.argsort(np.arctan2(*(p-p.mean(0)).T))]).intersection(VP[i].envelope.buffer(12)); p=np.array(p.exterior.coords)[:-1] if p.geom_type=='Polygon' and p.area>1 else []; pp=[]
            if len(p)<3: continue
            for a,c in zip(p,np.roll(p,-1,0)): pp+= [a+(c-a)*s for s in np.linspace(0,1,6,endpoint=False)]
            pp=np.array(pp); pp=pp+2.4*np.sin(pp[:,::-1]/13.); m_=j%5; b.vorm(pp,kls[m_],1.5); ho=[18,-32,74,-14,50][(j*2+i)%5]
            if m_ in (0,3):   # graan: rijen korte halmen
                b.clip(pp); h=math.radians(ho); mm=pp.mean(0)
                for u in np.arange(-96,96,6.):
                    for v in np.arange(-96,96,5.):
                        X_,Y_=mm[0]+u*np.cos(h)-v*np.sin(h),mm[1]+u*np.sin(h)*.7+v*np.cos(h); b.pen([(X_,Y_),(X_+1.2,Y_-4.4)],1.0,None if m_==0 else (150,100,36)) if rg.random()<.9 else 0
                b.los()
            else: b.arceer(pp,ho,5.4,1.15,None,1,.03,2.5)
    elif t in '23':
        k0,k1=((112,132,80),(150,162,96)) if t=='2' else (((84,122,92),(126,152,106)) if V=='a' else ((72,72,118),(112,108,150))); k0,k1=toon_(k0,i),toon_(k1,i); b.vorm(P_,k1,0); heuvels(i,lambda y:mix(k1,k0,np.clip((y-y0)/(y1-y0),0,1)*.8+rg.uniform(0,.2)),34)
        strooi(i,15 if t=='2' else 11,17,bosje,8,12,20)
        strooi(i,34 if t=='2' else 52,19,gras,5,10,5)
        if t=='3' and V=='b': strooi(i,46,11,lambda x,y:(b.vorm(blob(x,y-6,2.1,2.1,rg,8,.25),(150,220,226),.9),b.pen([(x,y-4),(x,y)],.9)),4,8)
    elif t=='C':
        b.vorm(P_,(190,120,88),0)
        for y in np.arange(y0,y1,6.): 
            x=x0+rg.uniform(0,8)
            while x<x1: l=rg.uniform(7,14); b.pen([(x,y),(x+l*.8,y)],.8,(140,72,60)); x+=l+2
    if t in 'MW': [fn() for _,fn in sorted(dz,key=lambda z:z[0])]; dz=[]
    if WEG: weg_(i)
    for so,x,y,w,h in vw.get(i,[]):
        if so=='burcht' or i==0: continue
        if so[:4]=='cijf': dz.append((y,lambda a=(x,y,w,h,int(so[4])):steen_(*a))); continue
        fn=dict(burcht=burcht,poort=poort,mana=mana,hoeve=lambda x,y,w,h:hoeve_(x,y),schoof=schoof,cipres=cipres,wilg=wilg,cactus=cactus,bot=bot,steen=steen,kaal=kaal)[so]; dz.append((y,lambda fn=fn,a=(x,y,w,h):fn(*a)))
    for x,y in sl[i]: dz.append((y-14 if t in 'MWC' else y+4,lambda x=x,y=y:pentakel(x,y)))
    for _,fn in sorted(dz,key=lambda z:z[0]): fn()
    b.los()
print('land',time.time()-t0)
# ------------------------------------------------ grenzen: elke boog één keer; werelddeel = dubbele lijn
gew=[LineString(g) for g,i,j in BOGEN if i>=0 and van[i]==van[j]]; wer=[LineString(g) for g,i,j in BOGEN if i>=0 and van[i]!=van[j]]
def vul(g,kl):
    for v in getattr(g,'geoms',[g]):
        for c in ((b.i,) if kl is None else (b.c,b.i)):
            c.new_path(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
            for r_ in [v.exterior,*v.interiors]: c.move_to(*r_.coords[0]); [c.line_to(*k) for k in r_.coords[1:]]; c.close_path()
            if kl is None: c.set_source_rgba(0,0,0,1)
            elif c is b.i: c.set_operator(cairo.OPERATOR_CLEAR)
            else: c.set_source_rgba(*[k/255 for k in kl],1)
            c.fill(); c.set_operator(cairo.OPERATOR_OVER); c.set_fill_rule(cairo.FILL_RULE_WINDING)
for l in gew: vul(l.buffer(1.5),None)
if WEG:
    for c,t_,i,j in over:       # de weg loopt zonder onderbreking over een gewone grens
        if van[i]==van[j] and 'D' not in (T[i]['t'],T[j]['t']): O=np.array([-t_[1],t_[0]]); vul(Polygon([c+O*3.5-t_*4,c+O*3.5+t_*4,c-O*3.5+t_*4,c-O*3.5-t_*4]),(228,208,160))
W_=unary_union(wer); vul(W_.buffer(5.),None); vul(W_.buffer(2.1).intersection(land.buffer(-3)),(248,238,210))
if WEG:
    for c,t_,i,j in over:
        if van[i]!=van[j]: O=np.array([-t_[1],t_[0]]); q=lambda B_,l:Polygon([c+O*B_-t_*l,c+O*B_+t_*l,c-O*B_+t_*l,c-O*B_-t_*l]); vul(q(5.1,6),None); vul(q(3.5,6.6),(228,208,160))
vul(land.exterior.buffer(2.3),None)
# bergtoppen en rotsen steken over de rand heen
rg=np.random.default_rng(77); b.r=np.random.default_rng(78); extra=[]
for i in range(33):
    if T[i]['t'] not in 'MW': continue
    l=VP[i].exterior; c0=VP[i].centroid; M_=T[i]['t']=='M'; d=0
    while d<l.length-6:
        p=l.interpolate(d); q=l.interpolate(d+2); d+=rg.uniform(11,17) if M_ else rg.uniform(12,20)
        n=np.array([q.y-p.y,-(q.x-p.x)]); n/=np.hypot(*n)+1e-6
        if VP[i].contains(Point(p.x+n[0]*4,p.y+n[1]*4)): n=-n
        if n[1]>.25 or W_.distance(p)<13: continue                      # alleen aan de bovenkant en opzij
        h_=rg.uniform(26,44) if M_ else rg.uniform(15,21); x,y=p.x-n[0]*h_*.42,p.y-n[1]*4+(h_*.42 if n[1]<-.3 else h_*.25)
        if not VP[i].contains(Point(x,y-1)): continue
        if any(np.hypot((x-a)/(rx+h_*.36),(y-h_*.55-c_)/(ry+h_*.62))<1 for a,c_,rx,ry in bez): continue
        extra.append((y,x,h_,M_)) if min(W_.distance(Point(x+s*h_*.45,y-h_*k)) for s in(-1,0,1) for k in(0,.5,1))>6 else 0
for y,x,h_,M_ in sorted(extra):
    if M_: piek(x,y,h_,h_*.92)
    else: rots_(x,y,h_*1.35,h_)
RAND=gebouw.hoofdstad(b,VP[0],CX,CY,lambda x,y:stergloed(x,y,22))
# minikaart rechtsonder: zes witte provincies met hun nummer, om voor te dobbelen
import shapely
from shapely import affinity
from shapely.ops import polylabel,linemerge as naai,polygonize as vlakken
def mini_cijfer(x,y,s,n):  # dik en zonder dwarsstrepen, leesbaar op klein formaat
    t='I II III IV V VI'.split()[n-1]; br=[{'I':.34,'V':.8}[c] for c in t]; X=x-sum(br)*s/2; c=b.i; c.save(); c.set_source_rgba(0,0,0,1); c.set_line_width(2.8)
    for l,w in zip(t,br):
        m=X+w*s/2; X+=w*s; d=.3*s if l=='V' else 0
        c.move_to(m-d,y-s/2); c.line_to(m,y+s/2)
        if d: c.line_to(m+d,y-s/2)
        c.stroke()
    c.restore()
def glad_net(gs):         # elke grens één keer rond maken, zodat de buren blijven passen
    m=naai(unary_union([g.boundary for g in gs])); li=[]
    for l in getattr(m,'geoms',[m]):
        p=np.array(l.coords)
        for _ in range(3):
            if len(p)>2: q=np.empty((2*len(p)-2,2)); q[0::2]=p[:-1]*.75+p[1:]*.25; q[1::2]=p[:-1]*.25+p[1:]*.75; q[0]=p[0]; q[-1]=p[-1]; p=q
        li.append(LineString(p))
    pl=list(vlakken(unary_union(li))); return [max(pl,key=lambda q:q.intersection(g).area) for g in gs]
MB=176; f=MB/(land.bounds[2]-land.bounds[0]); mh=(land.bounds[3]-land.bounds[1])*f
naar=lambda g:affinity.translate(affinity.scale(g,f,f,origin=(0,0)),EB-34-MB-land.bounds[0]*f,BH-34-mh-land.bounds[1]*f)
echt=[unary_union([VP[i].buffer(.4) for i in l]) for l in [[0]]+[DEEL[n] for n in range(1,7)]]
net=list(vlakken(naai(unary_union([LineString(g) for g,i,j in BOGEN if i<0 or j<0 or van[i]!=van[j]]))))
ruw=[max(net,key=lambda q:q.intersection(g).area) for g in echt]; rond=glad_net(shapely.coverage_simplify(np.array(ruw),75))
over_=[round(g.intersection(q).area/g.union(q).area,2) for g,q in zip(echt,rond)]; print('minikaart klopt voor',over_); assert min(over_[1:])>.75
mini=[naar(g) for g in rond]; heel=unary_union([g.buffer(.3) for g in mini])
vul(heel.buffer(9),(36,66,100)); vul(heel.buffer(3.4),None)
for n,g in enumerate(mini): vul(g.buffer(-.9,join_style=1),(250,248,240) if n else (24,18,30))
for n,g in enumerate(mini):
    if n: p=polylabel(affinity.scale(g,.72,1,origin=(0,0)),.5); mini_cijfer(p.x/.72,p.y,15 if n==4 else 17,n)
# rechterstrook: zes doorzichtige plekken voor de zegels (50 mm), elk met een plekje voor het leger van wie het zegel heeft
ZP=[(1465,107+175.2*k) for k in range(6)]
def rondje(x,y,r,a,w):
    e=np.linspace(0,2*np.pi,72,endpoint=False); p=np.stack([x+r*np.cos(e),y+r*np.sin(e)],1); b.vorm(p,(250,242,218),0,a,False); return p
for x,y in ZP:
    b.vorm(np.array([(x+50,y-7),(x+78,y-7),(x+78,y+7),(x+50,y+7)]),(250,242,218),0,.30,False)
    for X,r in ((x,57),(x+100,28)):
        p=rondje(X,y,r,.42,1.6); b.pen(np.r_[p,p[:2]],2.6 if r>40 else 2.2,spits=False,wob=.3); q=np.stack([X+(r-5)*np.cos(np.linspace(0,2*np.pi,72)),y+(r-5)*np.sin(np.linspace(0,2*np.pi,72))],1); b.pen(q,1.6,(250,242,218),spits=False,wob=.3)
    b.vorm([(x+93,y+15),(x+93,y-15),(x+95.4,y-15),(x+95.4,y+15)],(250,242,218),1.); b.vorm([(x+95.4,y-14.5),(x+113,y-10),(x+107,y-5.5),(x+112,y),(x+95.4,y-.5)],(250,242,218),1.2)
plekvrij=unary_union([Point(x,y).buffer(66) for x,y in ZP]+[Point(x+100,y).buffer(36) for x,y in ZP])
ZEE=[]; lb=land.buffer(13); rz=np.random.default_rng(5)
for _ in range(6000):
    x,y=rz.uniform(45,BW-75),rz.uniform(36,BH-36)
    if len(ZEE)<38 and not lb.intersects(LineString([(x,y),(x+44,y)])) and heel.distance(LineString([(x,y),(x+44,y)]))>14 and not plekvrij.intersects(LineString([(x,y),(x+44,y)])) and all(np.hypot(x+20-p,y-q)>112 for p,q in hoek.values()) and all(np.hypot(x-a,(y-c)*2)>62 for a,c in ZEE): ZEE.append([round(x),round(y)])
if DRUK: import druk; druk.bewaar(b,vw,gebouw); sys.exit()
if not WEG: json.dump(dict(zeg=[list(z) for z in ZP],pad=[[[round(x,1),round(y,1)] for x,y in p] for p in PAD],sl={i:[[round(x,1),round(y,1)] for x,y in s] for i,s in sl.items()},vw={i:[[o[0]]+[round(float(z),1) for z in o[1:]] for o in v] for i,v in vw.items()},t=[t['t'] for t in T],zee=ZEE,top=[float(CX),float(RAND)],poort=[[float(z) for z in o[0]] for o in over if 0 in o[2:]]),open('src/data.json','w'))
o=b.uit(1.); im=Image.fromarray((o*255).astype(np.uint8)); n_='met' if WEG else 'zonder'; kaal_=im.copy()
from sprites import rgba
w_=Blad(64,64,4); gebouw.wieken(w_,32,32); wiek=rgba(w_); wiek.save('steden/img/wiek.webp',quality=92); wiek.save('uit/img/wiek.webp',quality=92); w2=wiek.resize((int(128*1.12),)*2,Image.LANCZOS)
for v in vw.values():
    for o_ in v:
        if o_[0]=='hoeve': im.paste(w2,(int((o_[1]+25*1.12)*2-64*1.12),int((o_[2]-44*1.12)*2-64*1.12)),w2)
im.save(f'src/{n_}.png'); kaal_.save(f'uit/img/kaart-{n_}-wegen.webp',quality=88,method=4); im.reduce(2).convert('RGB').save(f'/tmp/{n_}.jpg',quality=90)
print(time.time()-t0)
