import sys,time,json; t0=time.time()
from pen import *
from scipy.ndimage import distance_transform_edt as DT, gaussian_filter1d as G1
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
L=vlak(); nat,sl=plekken(L); q4=L[::4,::4]; f=2.          # raster van 2 px
qy,qx=np.mgrid[0:q4.shape[0],0:q4.shape[1]].astype(np.float32)*f
qx_,qy_,q4_=qx,qy,q4; rg=np.random.default_rng(8); B_=Blad(BW,BH,2); b=B_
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
            if x0-60<a<x1+60 and y0-60<c<y1+60: s=np.minimum(s,(np.hypot((X-a)/rx,(Y-c)/ry)-1)*((34 if nr<43 else 9) if zacht_ else 20))
    s=np.where(q4==i,np.minimum(s,14),-99)
    if voorkeur is not None: s=s-np.hypot(qx-voorkeur[0],qy-voorkeur[1])*wg
    j=np.unravel_index(s.argmax(),s.shape); return float(qx[j]),float(qy[j]),float(s[j])
vw={}                                                      # voorwerpen per vak
def zet(i,soort,w,h,vk=None,mn=-6,wg=.02):
    x,y,s=zoek(i,w,h,vk,wg)
    if s<mn: return None
    vw.setdefault(i,[]).append((soort,x,y,w,h)); bez.append((x,y-h/2,w/2,h/2)); return x,y
BX,BY=nat[0][0],nat[0][1]+34; vw[0]=[('burcht',BX,BY,100,96)]; bez.append((BX,BY-44,50,46))
for i in range(33):
    t=T[i]['t']
    if t=='W': zet(i,'poort',62,46,(nat[i][0],nat[i][1]+10),-30,1.)
    if t=='3': zet(i,'mana',*((58,86) if V=='a' else (92,74)),(nat[i][0],nat[i][1]+30),-20)
vast=list(bez)
# legers: 5 = ruiter; kies een nette groep in de vrije ruimte
leg={}
for i,n in legers.items():
    st=['r']*(n//5)+['l']*(n%5); m=len(st); best=None
    vast_=None
    if T[i]['t']=='W': g_=vw[i][0]; vast_=[(g_[1]+(k-(m-1)/2)*24,g_[2]+17+(k%2)*2) for k in range(m)]
    if vast_: leg[i]=[(st[k],round(x,1),round(y,1)) for k,(x,y) in enumerate(vast_)]; bez+=[(x,y-12,13,15) for x,y in vast_]; continue
    for vorm in ([m],[m-m//2,m//2] if m>2 else [m],[1]*m if m==2 else [1,2] if m==3 else [m]):
        pl=[]
        for r_,k in enumerate(vorm):
            br=[30 if st[len(pl)+j]=='r' else 22 for j in range(k)]; x=-sum(br)/2+(5 if r_%2 else 0)
            for v in br: pl.append((x+v/2,(r_-(len(vorm)-1)/2)*21)); x+=v
        w=max(p[0] for p in pl)-min(p[0] for p in pl)+24; h=max(p[1] for p in pl)-min(p[1] for p in pl)+37
        x,y,s=zoek(i,w,h,None,0,1); s-=.5*(vorm!=[m])
        if best is None or s>best[0]: best=(s,x,y-(max(p[1] for p in pl)),pl,w,h)
    if best[0]<-1.6:        # past niet als groep: stuk voor stuk een vrije plek, dicht bij elkaar
        leg[i]=[]; vk=None
        for k in st:
            x,y,s=zoek(i,30 if k=='r' else 21,34,vk,.09,1); vk=vk or (x,y); leg[i].append((k,round(x,1),round(y-1,1))); bez.append((x,y-14,12 if k=='l' else 17,15))
            if s<-3: print('krap stuk',i,round(s,1))
        continue
    s,x,y,pl,w,h=best; leg[i]=[(st[j],round(x+p[0],1),round(y+p[1]-2,1)) for j,p in enumerate(pl)]
    bez.append((x,y,w/2,h/2)); 
    if s<0: print('krap leger',i,n,round(s,1))
for n_,l in DEEL.items():      # grenssteen met het cijfer van het werelddeel
    mm=np.mean([VP[i].centroid.coords[0] for i in l],0); (x,y,s),i=max(((zoek(i,32,31,tuple(mm),.012),i) for i in l if T[i]['t'] in '23F'),key=lambda z:z[0][2]); vw.setdefault(i,[]).append(('cijf%d'%n_,x,y,32,31)); bez.append((x,y-14,18,18))
bos=[]
for i in range(33):
    t=T[i]['t']
    if t=='F': zet(i,'hoeve',42,34,None,0); zet(i,'schoof',17,22,None,0); zet(i,'schoof',17,22,None,0); zet(i,'schoof',17,22,None,0)
    if t=='2': [zet(i,'kaal',26,34,None,0) for _ in range(1+i%2)]; zet(i,'steen',14,20,None,0) if i%3==0 else 0
    if t=='3': [zet(i,'wilg',28,32,None,0) for _ in range(2)]; zet(i,'kaal',26,34,None,0)
    if t=='D': zet(i,'cactus',16,28,None,0); zet(i,'cactus',13,22,None,0); zet(i,'bot',26,14,None,0); zet(i,'kaal',30,38,None,2)
print('zoek',time.time()-t0)
# ------------------------------------------------ achtergrond: nacht, zee, krans
b.vorm([(0,0),(BW,0),(BW,BH),(0,BH)],BEEN,0)
M=20; b.vorm([(M,M),(BW-M,M),(BW-M,BH-M),(M,BH-M)],NACHT,3.2)
land=unary_union([p.buffer(.6) for p in VP.values()]).buffer(3).buffer(-3); 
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
def strooi(i,n_,r,fn,mg=7,rand_=11):
    x0,y0,x1,y1=VP[i].bounds; g=[]
    for _ in range(n_*8):
        x,y=rg.uniform(x0,x1),rg.uniform(y0,y1); 
        if E[i][min(int(y/f),q4.shape[0]-1),min(int(x/f),q4.shape[1]-1)]<rand_ or not vrij(x,y,mg) or any(np.hypot(x-a,(y-c)*1.3)<r for a,c in g): continue
        g.append((x,y)); 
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
    b.pen([(x,y),(x,y-5)],2.4); u=np.linspace(0,1,9); l=np.stack([x-w*.5*np.sin(np.pi*u**.7)*(1+.12*np.sin(u*20)),y-3-u*(h-3)],1); k=np.stack([x+w*.5*np.sin(np.pi*u**.7)*(1+.12*np.cos(u*20)),y-3-u*(h-3)],1)[::-1]
    p=np.r_[l,k]; b.vorm(p,(52,82,66),1.5); b.arceer(np.r_[k,[(x,y-3)]],80,2.8,1.0)
def kaal(x,y,w,h):
    kl=(34,26,34); b.pen([(x,y),(x-1,y-h*.4),(x+1,y-h*.7),(x-1,y-h)],3.0)
    for a,c,d_,e in ((.38,-.5,.72,.55),(.5,.55,.86,.7),(.66,-.35,.98,.4),(.3,.45,.52,.6)): b.pen([(x,y-h*a),(x+w*c*.5,y-h*(a+d_)/2),(x+w*c,y-h*d_)],1.7); b.pen([(x+w*c*.5,y-h*(a+d_)/2),(x+w*c*.62,y-h*d_*1.06)],1.1)
NU=0
def eik(x,y,w=17,h=18,kl=(108,120,54)):
    b.pen([(x,y),(x,y-h*.4)],2.6); p=blob(x,y-h*.66,w*.5,h*.38,rg,18,.13); b.vorm(p,kl,1.5); b.pen([(x-w*.2,y-h*.6),(x,y-h*.52),(x+w*.22,y-h*.62)],.9); b.arceer([(x,y-h),(x+w*.5,y-h*.8),(x+w*.5,y-h*.4),(x,y-h*.3)],70,3,.9)
def den(x,y,w=13,h=22):
    b.pen([(x,y),(x,y-4)],2.2)
    for k in (0,.28,.54): b.vorm([(x-w*(.5-k*.45),y-3-h*k),(x,y-h*(k+.46)),(x+w*(.5-k*.45),y-3-h*k)],(58,94,104),1.3)
def berk(x,y): 
    b.pen([(x,y),(x+.5,y-9)],2.6); b.pen([(x,y-1),(x+.5,y-8)],1.3,BEEN); b.vorm(blob(x,y-14,6,7,rg,14,.14),(196,150,58),1.4); b.pen([(x-2,y-14),(x+2,y-15)],.9)
def bosje(x,y):
    d=van[NU] if V=='a' else 0
    if d==1: den(x,y)
    elif d==2: berk(x,y)
    elif d==3: eik(x,y)
    elif d==4: eik(x,y,15,17,(140,84,50))
    elif d: cipres(x,y,9.5,20)
    else: cipres(x,y,9.5,20) if (x*7+y)%3<1.7 else eik(x,y,16,17,(92,118,68))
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
    if V=='a':     # gouden kelk op een stenen voet, met een ster van licht erboven
        G1_,G2_=(236,190,66),(168,112,40)
        b.vorm(blob(x,y-6,w*.56,11,rg,26,.03),(206,192,160),1.8); b.vorm(blob(x,y-9,w*.43,8,rg,26,.03),(228,216,184),1.2)
        for k in range(12): c_=k/12*2*np.pi; b.pen([(x+w*.43*np.cos(c_),y-8+8*np.sin(c_)),(x+w*.55*np.cos(c_),y-6+10.5*np.sin(c_))],.9)
        cy=y-9; b.vorm(glad([(x-13,cy),(x-9,cy-6),(x-3,cy-10),(x-3,cy-20),(x+3,cy-20),(x+3,cy-10),(x+9,cy-6),(x+13,cy),(x,cy+3)],4),G1_,1.8); b.vorm(blob(x,cy-15,5,3.4,rg,12,0),ROOD,1.2)
        t_=cy-42; u=np.linspace(0,np.pi,13); kx,ky=x-19*np.cos(u),t_+24*np.clip(np.sin(u),0,1)**.75; b.vorm(np.stack([kx,ky],1),G1_,2.0); re=np.r_[[(x+4,t_)],np.stack([kx,ky],1)[7:]]; b.vorm(re,G2_,0,.7,False); b.arceer(re,64,3,.9)
        b.vorm(blob(x,t_,19.5,6,rg,24,0),STER,1.8); b.vorm(blob(x-3,t_-.5,9,2.4,rg,14,0),(214,246,242),0)
        for sx in (-1,1): b.vorm([(x+sx*17,t_+1),(x+sx*21,t_+3),(x+sx*21.5,t_+17),(x+sx*19,t_+21),(x+sx*17.5,t_+15)],STER,1.2)
        ster_(x,t_-19,15,(214,246,242),1.5)
        for a in np.arange(8)*np.pi/4+.39: b.pen([(x+17*np.cos(a),t_-19+17*np.sin(a)),(x+22*np.cos(a),t_-19+22*np.sin(a))],1.2)
        return
    # gevallen ster in een kring van staande stenen
    cy=y-h*.42; rx,ry=w*.42,h*.33; b.vorm(blob(x,cy,rx*1.12,ry*1.14,rg,30,.03),(46,50,104),1.6)
    for q,kl in ((.92,(66,86,146)),(.7,(86,140,178)),(.46,(126,206,218))): b.vorm(blob(x,cy,rx*q,ry*q,rg,26,.03),kl,0)
    def st(a):
        X,Y=x+rx*1.08*np.cos(a),cy+ry*1.12*np.sin(a); hh=(23 if np.sin(a)<.3 else 15)+3*np.sin(a*5); ww=10; s_=[(X+1,Y+4),(X+1.5,Y-hh*.92),(X+ww*.36,Y-hh*.86),(X+ww*.5,Y+4)]
        b.vorm([(X-ww*.5,Y+4),(X-ww*.42,Y-hh*.8),(X-ww*.1,Y-hh),(X+ww*.36,Y-hh*.86),(X+ww*.5,Y+4)],(176,172,170),1.7); b.vorm(s_,(96,92,112),0,.9,False); b.arceer(s_,70,2.8,.9)
    A=np.arange(9)*2*np.pi/9-np.pi/2; [st(a) for a in A if np.sin(a)<.1]
    ster_(x,cy-1,24,(232,250,244),1.8,.4,.78); ster_(x,cy-1,10,ZWAVEL,1.1,.45,.78); [st(a) for a in A if np.sin(a)>=.1]
def cijfer(x,y,s,n):
    let={'I':[[(0,0),(0,1)]],'V':[[(-.34,0),(0,1)],[(.34,0),(0,1)]]}; t='I II III IV V VI'.split()[n-1]; br=[{'I':.42,'V':.86}[c] for c in t]; X=-sum(br)/2
    for c,w_ in zip(t,br):
        for l in let[c]: b.pen([(x+(X+w_/2+a)*s,y+(q-.5)*s) for a,q in l],1.9,spits=False)
        X+=w_
    for q in (-.5,.5): b.pen([(x-sum(br)/2*s-1,y+q*s),(x+sum(br)/2*s+1,y+q*s)],1.2,spits=False)
def steen_(x,y,w,h,n_):
    b.vorm(glad([(x-14,y),(x-15,y-17),(x-8,y-28),(x+7,y-29),(x+15,y-18),(x+14,y)],4),(206,200,184),1.9); b.arceer([(x+8,y),(x+8,y-27),(x+15,y-18),(x+14,y)],70,2.8,.8); cijfer(x-.5,y-13.5,12,n_)
def cactus(x,y,w,h):
    kl=(96,124,72); b.vorm(glad([(x-3,y),(x-3.4,y-h*.6),(x,y-h),(x+3.4,y-h*.6),(x+3,y)],4),kl,1.4); b.pen([(x-3,y-h*.35),(x-7,y-h*.4),(x-7,y-h*.7)],3); b.pen([(x+3,y-h*.25),(x+7,y-h*.3),(x+7,y-h*.6)],3); b.pen([(x,y-3),(x,y-h*.8)],.9)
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
    d=np.hypot((hx_-x)/(rx+3),(hy_-y)/(ry+3)); ko=np.where((d<1)&(ko<1e5),ko+(9 if nr<43 else 7),ko)
ru=GF(np.random.default_rng(4).normal(size=h2.shape),7); ko=ko*(1+.28*np.clip(ru/ru.std(),-1.5,1.5))
knoop=[('burcht',0,BX,BY+5)]+[('p',i,x,y) for i,s in sl.items() for x,y in s]
for i in range(33):
    for so,x,y,w,h in vw.get(i,[]):
        if so in('poort','mana'): knoop.append((so,i,x,y+(9 if so=='poort' else 4)))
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
def toon_(q,i,s=1.): return tuple(np.clip(np.array(q)*(1+(np.array(TOON[van[i]])-1)*s),0,255)) if V=='a' else q
for i in range(33):
    NU=i; t=T[i]['t']; K_=KL[t]; P_=PAD[i]; x0,y0,x1,y1=VP[i].bounds; b.clip(P_); b.vorm(P_,K_,0); dz=[]
    if t=='D':
        k=0
        for y in np.arange(y0+4,y1+24,15.5):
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
                for a,c_,rx,ry in vast:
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
                if VP[i].contains(Point(xx,yy-h_*.6)) and all(np.hypot((xx-a)/(rx+7),(yy-5-c_)/(ry+8))>1 for a,c_,rx,ry in vast) and all(np.hypot(xx-a,yy-c_)>9 for a,c_ in g): dz.append((yy-3,lambda xx=xx,yy=yy,h_=h_:piek(xx,yy,h_,h_*1.25)))
    elif t=='W':
        b.vorm(P_,(92,78,84),0)
        for y in np.arange(y0+16,y1+16,9.):
            for x in np.arange(x0+rg.uniform(0,14),x1+8,20.):
                xx,yy=x+rg.uniform(-3,3),y+rg.uniform(-2,2); w_=rg.uniform(22,32); h_=rg.uniform(15,24)
                if any(abs(xx-a)<rx+w_*.45 and c_-ry-1<yy and yy-h_<c_+ry+1 for a,c_,rx,ry in vast): continue
                def rots(x=xx,y=yy,w=w_,h=h_):
                    p=[(x-w/2,y+2),(x-w*.44,y-h*.6),(x-w*.16,y-h),(x+w*.2,y-h*.9),(x+w*.46,y-h*.5),(x+w/2,y+2)]; m_=(x+w*.06,y-h*.55); b.vorm(p,(122,104,104),0); b.vorm([p[2],p[3],p[4],m_],(164,146,136),0); b.vorm([m_,p[4],p[5],(x+w*.05,y+2)],(58,46,60),0); b.arceer([m_,p[4],p[5],(x+w*.05,y+2)],72,3.2,1,(120,104,116)); b.pen(p,1.8); b.pen([p[2],m_,p[4]],1.1); b.pen([m_,(x+w*.05,y+1)],1.1)
                dz.append((yy,rots))
    elif t=='F':
        n_=rg.uniform([x0,y0],[x1,y1],(80,2)); g=[]
        for p in n_:
            if all(np.hypot(*(p-o))>40 for o in g): g.append(p)
        kls=[toon_(q,i,.7) for q in ((222,182,78),(150,152,74),(166,104,58),(238,206,112),(118,136,72))]
        from scipy.spatial import Voronoi
        ver=[(x0-900,y0-900),(x1+900,y0-900),(x0-900,y1+900),(x1+900,y1+900)]; Vo=Voronoi(np.r_[g,ver])
        for j in range(len(g)):
            r=Vo.regions[Vo.point_region[j]]; p=Vo.vertices[r]
            if -1 in r or len(p)<3: continue
            p=np.clip(p,[x0-40,y0-40],[x1+40,y1+40]); pp=[]
            for a,c in zip(p,np.roll(p,-1,0)): pp+= [a+(c-a)*s for s in np.linspace(0,1,6,endpoint=False)]
            pp=np.array(pp); pp=pp+2.4*np.sin(pp[:,::-1]/13.); m_=(j+i)%5; b.vorm(pp,kls[m_],1.5); ho=[18,-32,74,-14,50][(j*2+i)%5]
            if m_ in (0,3):   # graan: rijen korte halmen
                b.clip(pp); h=math.radians(ho); mm=pp.mean(0)
                for u in np.arange(-60,60,6.):
                    for v in np.arange(-60,60,5.):
                        X_,Y_=mm[0]+u*np.cos(h)-v*np.sin(h),mm[1]+u*np.sin(h)*.7+v*np.cos(h); b.pen([(X_,Y_),(X_+1.2,Y_-4.4)],1.0,None if m_==0 else (150,100,36)) if rg.random()<.9 else 0
                b.los()
            else: b.arceer(pp,ho,5.4,1.15,None,1,.03,2.5)
    elif t in '23':
        k0,k1=((112,132,80),(150,162,96)) if t=='2' else (((84,122,92),(126,152,106)) if V=='a' else ((72,72,118),(112,108,150))); k0,k1=toon_(k0,i),toon_(k1,i); heuvels(i,lambda y:mix(k1,k0,np.clip((y-y0)/(y1-y0),0,1)*.8+rg.uniform(0,.2)),34)
        strooi(i,34 if t=='2' else 60,19,gras,5)
        strooi(i,13 if t=='2' else 9,10,bosje,3,9)
        if t=='3' and V=='b': strooi(i,46,11,lambda x,y:(b.vorm(blob(x,y-6,2.1,2.1,rg,8,.25),(150,220,226),.9),b.pen([(x,y-4),(x,y)],.9)),4,8)
        if t=='3' and V=='a': strooi(i,9,30,lambda x,y:(b.vorm(blob(x,y-8,2.6,2.6,rg,8,.2),ZWAVEL,1),b.pen([(x,y-5),(x+.6,y)],1.1)),5)
    elif t=='C':
        b.vorm(P_,(190,120,88),0)
        for y in np.arange(y0,y1,6.): 
            x=x0+rg.uniform(0,8)
            while x<x1: l=rg.uniform(7,14); b.pen([(x,y),(x+l*.8,y)],.8,(140,72,60)); x+=l+2
        for y in np.arange(y0+16,y1+2,11.):
            for x in np.arange(x0+rg.uniform(4,12),x1,18.):
                if VP[i].buffer(-7).contains(Point(x,y)) and VP[i].buffer(-2).contains(Point(x,y-15)) and all(np.hypot((x-a)/(rx+8),(y-9-c_)/(ry+8))>1 for a,c_,rx,ry in bez): dz.append((y,lambda x=x,y=y,k=rg.random():huis(x,y,18,16+5*k,ROOD if k<.7 else (52,58,98))))
    if t in 'MW': [fn() for _,fn in sorted(dz,key=lambda z:z[0])]; dz=[]
    weg_(i)
    for so,x,y,w,h in vw.get(i,[]):
        if so=='burcht': continue
        if so[:4]=='cijf': dz.append((y,lambda a=(x,y,w,h,int(so[4])):steen_(*a))); continue
        fn=dict(burcht=burcht,poort=poort,mana=mana,hoeve=lambda x,y,w,h:huis(x,y,w*.9,h),schoof=schoof,cipres=cipres,wilg=wilg,cactus=cactus,bot=bot,steen=steen,kaal=kaal)[so]; dz.append((y,lambda fn=fn,a=(x,y,w,h):fn(*a)))
    for x,y in sl[i]: dz.append((y-14 if t in 'MWC' else y+4,lambda x=x,y=y:pentakel(x,y)))
    for _,fn in sorted(dz,key=lambda z:z[0]): fn()
    b.los()
print('land',time.time()-t0)
# ------------------------------------------------ grenzen: bleke zandpaden met pennenrand, en vier beken naar zee
from collections import defaultdict
bin_=unary_union([p.exterior for p in VP.values()]); 
rand_=land.exterior; gr=[]; gd=[]
for i in range(33):
    for j in range(i):
        g=VP[i].buffer(1.6).intersection(VP[j].buffer(1.6))
        if g.area>12: 
            c=VP[i].exterior.intersection(VP[j].buffer(1.8)); c=[c] if c.geom_type=='LineString' else list(getattr(c,'geoms',[])); from shapely.ops import linemerge; c=linemerge([k for k in c if k.geom_type=='LineString' and k.length>.5]) if len(c)>1 else c[0]
            for k in ([c] if c.geom_type=='LineString' else c.geoms): 
                if k.length>4: gr.append(np.array(k.coords)); gd.append(van[i]!=van[j])
kust=np.array(rand_.coords)
def zacht(p):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n_=max(4,int(d[-1]/3)); t=np.linspace(0,d[-1],n_); return np.stack([G1(np.interp(t,d,p[:,j]),1.3,mode='nearest') for j in(0,1)],1)
gr=[zacht(p) for p in gr]
def streep(p,w,kl,laag):
    l=b.lint(p,w,.5,False)
    c=b.c if laag=='k' else b.i; b.pad(c,l)
    c.set_operator(cairo.OPERATOR_CLEAR if laag=='w' else cairo.OPERATOR_OVER); c.set_source_rgba(*[v/255 for v in kl],1); c.fill(); c.set_operator(cairo.OPERATOR_OVER)
b.pen(kust,4.6,spits=False)
if V=='a':
    # gewone grens: één stevige penlijn met een smalle lichte rand; tussen twee werelddelen een rood koord
    for p,d_ in zip(gr,gd):
        if not d_: streep(p,5.4,(236,224,190),'k'); streep(p,5.4,BEEN,'w'); b.pen(p,2.9,spits=False)
    for p,d_ in zip(gr,gd):
        if d_: b.pen(p,9.4,spits=False)
    for p,d_ in zip(gr,gd):
        if d_: streep(p,6.2,ROOD,'k'); streep(p,6.2,ROOD,'w')
    for p,d_ in zip(gr,gd):
        if d_:
            for k in range(1,len(p)-2,3):
                t_=p[k+1]-p[k]; t_=t_/(np.hypot(*t_)+1e-6); o_=np.array([-t_[1],t_[0]]); b.pen([p[k]-o_*2.2-t_*1.2,p[k]+o_*2.2+t_*1.2],1.4,(226,176,120)); b.pen([p[k]-o_*2.6+t_*1.6,p[k]+o_*2.6+t_*4.4],.8)
else:
    # gewone grens: laag stenen muurtje; tussen twee werelddelen stroomt een rivier
    for p,d_ in zip(gr,gd):
        if not d_: b.pen(p,8.4,spits=False)
    for p,d_ in zip(gr,gd):
        if not d_:
            streep(p,5.2,(228,218,192),'k'); streep(p,5.2,BEEN,'w')
            for k in range(1,len(p)-1,3): t_=p[k+1]-p[k-1]; o_=np.array([-t_[1],t_[0]])/(np.hypot(*t_)+1e-6); b.pen([p[k]-o_*2.8,p[k]+o_*2.8],1.1)
    R_=[p for p,d_ in zip(gr,gd) if d_]
    # doortrekken tot in zee waar de grens de kust raakt
    for n_,p in enumerate(R_):
        for e_ in (0,-1):
            q=p[e_]
            if land.exterior.distance(Point(*q))<7: t_=(p[0]-p[4]) if e_==0 else (p[-1]-p[-5]); t_=t_/np.hypot(*t_); z=q+t_*9; p=np.r_[[z],p] if e_==0 else np.r_[p,[z]]
        R_[n_]=p
    for p in R_: b.pen(p,14.5,spits=False)
    for p in R_: streep(p,11,(66,118,146),'k'); streep(p,11,(0,0,0),'w')
    for p in R_:
        for o_ in (-2.4,1.8):
            k=2
            while k<len(p)-5: l=int(rg.integers(4,10)); b.pen(p[k:k+l]+o_,1.0,(164,204,198)); k+=l+int(rg.integers(3,8))
# waar een weg oversteekt: brug over de rivier, anders een doorgang in de grens
for c,t_,i,j in over:
    O=np.array([-t_[1],t_[0]]); dl=van[i]!=van[j]; l=12 if dl and V=='b' else 6.5; B_=7.5 if dl and V=='b' else 3.6
    if T[i]['t']=='D' and T[j]['t']=='D': continue
    b.vorm([c+O*B_-t_*l,c+O*B_+t_*l,c-O*B_+t_*l,c-O*B_-t_*l],(228,208,160) if l<10 else (216,196,152),0)
    if l>10:
        for s in (-1,1): b.pen([c+O*s*B_-t_*l,c+O*s*B_*1.12,c+O*s*B_+t_*l],2.6,spits=False)
        for v in (-8,-4,0,4,8): b.pen([c-O*B_+t_*v,c+O*B_+t_*v],.9)
    else:
        for s in (-1,1): b.vorm(blob(*(c+O*s*(B_+2.2)),3.3,3.3,rg,10,.1),ROOD if dl else (200,190,170),1.5)
for so in vw[0]:
    if so[0]=='burcht': burcht(so[1],so[2]+3,104,0)
# werelddeel: een klein cijfer in steen, hetzelfde als op de dobbelsteen voor Holy Land
o=b.uit(1.); im=Image.fromarray((o*255).astype(np.uint8)); im.save(f'src/bord-{V}.png'); im.save(f'uit-{V}/img/bord.webp',quality=80,method=5); im.reduce(2).save(f'src/klein-{V}.png')
json.dump(dict(bw=BW,bh=BH,pad=[[[round(x,1),round(y,1)] for x,y in p] for p in PAD],soort=[SOORT[t['t']] for t in T],eig=[eig[i] for i in range(33)],leg=leg,n=legers,sl={i:[[round(x,1),round(y,1)] for x,y in s] for i,s in sl.items()},st=steden),open(f'src/data-{V}.json','w'))
import os; print(os.path.getsize(f'uit-{V}/img/bord.webp')//1024,'kB',time.time()-t0)
