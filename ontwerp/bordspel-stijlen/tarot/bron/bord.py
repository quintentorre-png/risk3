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
vw[0]=[('burcht',772,562,88,86)]; bez.append((772,520,44,44))
for i in range(33):
    t=T[i]['t']
    if t=='W': zet(i,'poort',62,46,(nat[i][0],nat[i][1]+8),-30,2.)
    if t=='3': zet(i,'bron',78,46,nat[i],-20)
    if t=='D': zet(i,'piramide',62,42,(422,636) if i==2 else nat[i],-20,.5 if i==2 else .02)
vast=list(bez)
# legers: 5 = ruiter; kies een nette groep in de vrije ruimte
leg={}
for i,n in legers.items():
    st=['r']*(n//5)+['l']*(n%5); m=len(st); best=None
    vast_=None
    if T[i]['t']=='W': g_=vw[i][0]; vast_=[(g_[1]+(k-(m-1)/2)*24,g_[2]+17+(k%2)*2) for k in range(m)]
    if i==0: vast_=[(588,561),(616,559),(638,557),(660,553)]
    if i==2: vast_=[(468,628),(490,626),(512,624),(534,621)]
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
bos=[]
for i in range(33):
    t=T[i]['t']
    if t=='F': zet(i,'hoeve',42,34,None,0); zet(i,'schoof',17,22,None,0); zet(i,'schoof',17,22,None,0); zet(i,'schoof',17,22,None,0)
    if t=='2': [zet(i,'kaal',26,34,None,0) for _ in range(1+i%2)]; zet(i,'steen',14,20,None,0) if i%3==0 else 0
    if t=='3': [zet(i,'wilg',28,32,None,0) for _ in range(2)]; zet(i,'kaal',26,34,None,0)
    if t=='D': zet(i,'cactus',14,24,None,0); zet(i,'bot',26,12,None,0)
print('zoek',time.time()-t0)
# ------------------------------------------------ achtergrond: nacht, zee, krans
b.vorm([(0,0),(BW,0),(BW,BH),(0,BH)],BEEN,0)
M=20; b.vorm([(M,M),(BW-M,M),(BW-M,BH-M),(M,BH-M)],NACHT,3.2)
land=unary_union([p.buffer(.6) for p in VP.values()]).buffer(3).buffer(-3); 
if land.geom_type!='Polygon': land=max(land.geoms,key=lambda g:g.area)
land=Polygon(land.exterior)
h=np.array(land.buffer(75).buffer(-31).exterior.coords)[:-1]; d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[h,h[:1]],axis=0).T))]; n=900; t=np.linspace(0,d[-1],n,endpoint=False); hh=np.r_[h,h[:1]]
kr=np.stack([np.interp(t,d,hh[:,j]) for j in(0,1)],1); kr=np.stack([G1(kr[:,j],15,mode='wrap') for j in(0,1)],1); KR=Polygon(kr); omtrek=KR.length
from shapely.prepared import prep; pK,pL=prep(KR),prep(land)
b.clip([(M+2,M+2),(BW-M-2,M+2),(BW-M-2,BH-M-2),(M+2,BH-M-2)])
# stralen van de zon en sterren in de nacht
hoek=dict(zon=(138,146),maan=(1262,146),hand=(136,930),toren=(1268,930))
zx,zy=hoek['zon']
for a in np.linspace(0,2*np.pi,72,endpoint=False): b.pen([(zx+128*np.cos(a),zy+128*np.sin(a)),(zx+(330 if int(a*12)%2 else 250)*np.cos(a),zy+(330 if int(a*12)%2 else 250)*np.sin(a))],1.7,(74,84,112))
for _ in range(700):
    x,y=rg.uniform(30,BW-30),rg.uniform(30,BH-30); P_=Point(x,y)
    if KR.contains(P_) or KR.exterior.distance(P_)<34 or min(np.hypot(x-u,y-v) for u,v in hoek.values())<118: continue
    if any(np.hypot(x-u,y-v)<26 for u,v in bos): continue
    bos.append((x,y)); r=rg.choice([3,4,6.5]); a=np.arange(16)*np.pi/8+rg.uniform(0,1); b.vorm(np.stack([x+np.where(np.arange(16)%2,r*.36,r)*np.cos(a),y+np.where(np.arange(16)%2,r*.36,r)*np.sin(a)],1),ZWAVEL if r>3.5 else BEEN,.8)
# zee binnen de krans
b.vorm(kr,(44,82,112),0)
b.clip(kr)
for d_,kl in ((26,(58,102,128)),(13,(82,130,146)),(6,(126,166,164))):
    z=land.buffer(d_); b.vorm(np.array(z.exterior.coords),kl,0)
for y in np.arange(60,BH-40,7.5):
    x=rg.uniform(60,110)
    while x<BW-60:
        l=rg.uniform(26,70); u=np.linspace(0,l,14); P_=Point(x+l/2,y)
        if pK.contains(P_) and not pL.contains(P_): b.pen(np.stack([x+u,y+2.6*np.sin(u/6.5+y)],1),1.35,None if rg.random()<.62 else (150,186,180))
        x+=l+rg.uniform(4,22)
b.los()
for d_,w in ((5,1.1),(10,.8)):
    e=np.array(land.buffer(d_).simplify(.8).exterior.coords); j=0
    while j<len(e)-8: k=int(rg.integers(8,26)); b.pen(e[j:j+k],w); j+=k+int(rg.integers(1,5))
# hoekfiguren
for n_,(x,y) in hoek.items():
    im=Image.open(f'src/{n_}-g.png').resize((620,620),Image.LANCZOS); g={'zon':262,'maan':250,'hand':290,'toren':250}[n_]; b.beeld(im,x,y+g/2,g)
    if n_=='hand': u=np.linspace(0,1,9); oog_=(142,914)
# krans: laurier met hier en daar een oog
nm=np.roll(kr,-3,0)-np.roll(kr,3,0); nm/=np.hypot(*nm.T)[:,None]; no=np.stack([-nm[:,1],nm[:,0]],1)
def blad(x,y,a,l,w,kl,oog=False):
    u=np.linspace(0,1,10); br=w*np.sin(np.pi*u**.8); c,s=np.cos(a),np.sin(a); g=np.r_[np.stack([u*l,br/2],1),np.stack([u*l,-br/2],1)[::-1]]; p=np.stack([x+g[:,0]*c-g[:,1]*s,y+g[:,0]*s+g[:,1]*c],1)
    b.vorm(p,BEEN if oog else kl,1.3)
    mx,my=x+l*.5*c,y+l*.5*s
    if oog: b.vorm(blob(mx,my,w*.33,w*.33,rg,14,.02),(150,120,40),1.0); b.vorm(blob(mx,my,w*.15,w*.15,rg,10,0),(20,16,28),0)
    else: b.pen([(x+2*c,y+2*s),(x+l*.86*c,y+l*.86*s)],1.0); b.vorm(np.r_[p[9:10],p[10:20],p[:1]],tuple(int(v*.72) for v in kl),0,.55,False)
b.pen(np.r_[kr,kr[:1]],5,spits=False)
ogen=set(rg.choice(np.arange(6,130),9,replace=False).tolist()); N_=int(omtrek/17)
mid=kr.mean(0); start=int(np.argmax(kr[:,1])); eind=int(np.argmin(kr[:,1]))
def rond(j): return kr[j%n]
for k in range(N_):
    j=int(k*n/N_); ri=1 if ((j-start)%n)<((eind-start)%n) else -1; x,y=kr[j]; T_=nm[j]*ri; O=no[j]
    kl=[(92,122,82),(74,102,78),(118,134,78)][k%3]
    for zd in (-1,1):
        v=T_*.8+O*zd*.75; a=math.atan2(v[1],v[0]); blad(x,y,a,25+rg.uniform(-2,3),12.5,kl,oog=(k in ogen and zd==1))
# rode linten
def lint_(j,br=26):
    x,y=kr[j%n]; T_=nm[j%n]; O=no[j%n]
    for s in (-14,0,14):
        c=np.array([x,y])+T_*s; p=[c+T_*-7+O*br*.8,c+T_*6+O*br*.75,c+T_*13-O*br*.8,c-T_*1-O*br*.8]; b.vorm(p,ROOD,1.5); b.pen([c+O*br*.5,c+T_*5-O*br*.5],.9)
for u in (.125,.375,.625,.875,): lint_(int((start+u*n)%n))
lint_(start); lint_(eind)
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
def bosje(x,y): cipres(x,y,9.5,19)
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
    for s in (-1,1): b.vorm(glad([(x+s*5.6-4,y-h*.34),(x+s*5.6,y-h*.34-2.6),(x+s*5.6+4,y-h*.34),(x+s*5.6,y-h*.34+2)],4),ZWAVEL,0); b.vorm(blob(x+s*5.6,y-h*.34,1.1,1.8,rg,8,0),(18,14,26),0)
    b.vorm([(x-w*.27,y),(x+w*.27,y),(x+w*.36,y+6),(x-w*.36,y+6)],(190,172,142),1.3)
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
def cactus(x,y,w,h):
    kl=(96,124,72); b.vorm(glad([(x-3,y),(x-3.4,y-h*.6),(x,y-h),(x+3.4,y-h*.6),(x+3,y)],4),kl,1.4); b.pen([(x-3,y-h*.35),(x-7,y-h*.4),(x-7,y-h*.7)],3); b.pen([(x+3,y-h*.25),(x+7,y-h*.3),(x+7,y-h*.6)],3); b.pen([(x,y-3),(x,y-h*.8)],.9)
def bot(x,y,w,h):
    s=8; b.vorm(glad([(x-s,y-6),(x-s*.8,y-12),(x,y-14),(x+s*.8,y-12),(x+s,y-6),(x+s*.5,y-3),(x+s*.4,y),(x-s*.4,y),(x-s*.5,y-3)],4),BEEN,1.4)
    for d_ in (-3.3,3.3): b.vorm(blob(x+d_,y-7.5,2.1,2.4,rg,9,.05),(26,18,28),0)
    b.pen([(x,y-5),(x-1,y-3.4)],1); 
    for d_ in (-2,0,2): b.pen([(x+d_,y),(x+d_,y-2)],.8)
def steen(x,y,w,h): b.vorm(glad([(x-w*.5,y),(x-w*.45,y-h*.7),(x,y-h),(x+w*.45,y-h*.7),(x+w*.5,y)],4),(170,168,160),1.5); b.arceer([(x,y),(x,y-h),(x+w*.45,y-h*.7),(x+w*.5,y)],70,2.8,.9); b.pen([(x-1,y-h*.75),(x-1,y-h*.3)],1.1); b.pen([(x-4,y-h*.58),(x+2,y-h*.58)],1.1)
burg=Image.open('src/burcht-g.png'); burg=burg.crop((30*3,0,268*3,268*3))
def burcht(x,y,w,h): b.beeld(burg,x,y+2,w)
for i in range(33):
    t=T[i]['t']; K_=KL[t]; P_=PAD[i]; x0,y0,x1,y1=VP[i].bounds; b.clip(P_); b.vorm(P_,K_,0); dz=[]
    if t=='D':
        k=0
        for y in np.arange(y0+4,y1+24,15.5):
            ph=rg.uniform(0,6); la=rg.uniform(17,25); x=np.arange(x0-4,x1+8,4.); u=(x/la+ph)%(2*np.pi)/(2*np.pi); am=(5+2*np.sin(x/70+ph)); yy=y-am*np.where(u<.68,u/.68,(1-u)/.32)
            b.vorm(np.r_[np.stack([x,yy],1),[(x1+9,y1+30),(x0-9,y1+30)]],[(236,196,70),(226,180,56),(242,208,92)][k%3],0); b.pen(np.stack([x,yy],1),1.25); k+=1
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
        kls=[(222,182,78),(150,152,74),(166,104,58),(238,206,112),(118,136,72)]
        from scipy.spatial import Voronoi
        ver=[(x0-900,y0-900),(x1+900,y0-900),(x0-900,y1+900),(x1+900,y1+900)]; V=Voronoi(np.r_[g,ver])
        for j in range(len(g)):
            r=V.regions[V.point_region[j]]; p=V.vertices[r]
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
        k0,k1=((112,132,80),(148,160,94)) if t=='2' else ((62,116,108),(104,150,126)); heuvels(i,lambda y:mix(k1,k0,np.clip((y-y0)/(y1-y0),0,1)*.8+rg.uniform(0,.2)),34)
        strooi(i,34 if t=='2' else 60,19,gras,5)
        strooi(i,13 if t=='2' else 9,10,bosje,3,9)
        if t=='3': strooi(i,9,30,lambda x,y:(b.vorm(blob(x,y-8,2.6,2.6,rg,8,.2),ZWAVEL,1),b.pen([(x,y-5),(x+.6,y)],1.1)),5)
    elif t=='C':
        b.vorm(P_,(190,120,88),0)
        for y in np.arange(y0,y1,6.): 
            x=x0+rg.uniform(0,8)
            while x<x1: l=rg.uniform(7,14); b.pen([(x,y),(x+l*.8,y)],.8,(140,72,60)); x+=l+2
        for y in np.arange(y0+16,y1+2,11.):
            for x in np.arange(x0+rg.uniform(4,12),x1,18.):
                if VP[i].buffer(-7).contains(Point(x,y)) and VP[i].buffer(-2).contains(Point(x,y-15)) and all(np.hypot((x-a)/(rx+8),(y-9-c_)/(ry+8))>1 for a,c_,rx,ry in bez): dz.append((y,lambda x=x,y=y,k=rg.random():huis(x,y,18,16+5*k,ROOD if k<.7 else (52,58,98))))
    # paadjes van de plekken naar de rand, over het land heen
    if t in '23FC':
        ps=[]
        for a,c in zip(sl[i],sl[i][1:]): ps.append((a,c))
        for a in sl[i][:1]+(sl[i][-1:] if t in '3C' else []):
            q=VP[i].exterior.interpolate(VP[i].exterior.project(Point(*a))); ps.append((a,(q.x,q.y)))
        q=VP[i].exterior; z=min((q.interpolate(k*q.length/24) for k in range(24)),key=lambda p:np.hypot(p.x-700,p.y-560)); ps.append((sl[i][-1] if t!='3' else min(sl[i],key=lambda v:np.hypot(v[0]-z.x,v[1]-z.y)),(z.x,z.y)))
        for a,c in ps:
            u=np.linspace(0,1,14); d_=np.array(c)-np.array(a); lg=np.hypot(*d_); nn=np.array([-d_[1],d_[0]])/(lg+1e-6); p=np.array(a)+u[:,None]*d_+nn*(np.sin(u*np.pi*2)*min(6,lg*.07))[:,None]
            b.pen(p,7.6,spits=False); l_=b.lint(p,5.2,.4,False); b.vorm(l_,(222,204,160),0)
    for so,x,y,w,h in vw.get(i,[]):
        if so=='burcht': continue
        fn=dict(burcht=burcht,poort=poort,bron=bron,piramide=piramide,hoeve=lambda x,y,w,h:huis(x,y,w*.9,h),schoof=schoof,cipres=cipres,wilg=wilg,cactus=cactus,bot=bot,steen=steen,kaal=kaal)[so]; dz.append((y,lambda fn=fn,a=(x,y,w,h):fn(*a)))
    for x,y in sl[i]: dz.append((y-14 if t in 'MWC' else y+4,lambda x=x,y=y:pentakel(x,y)))
    for _,fn in sorted(dz,key=lambda z:z[0]): fn()
    b.los()
print('land',time.time()-t0)
# ------------------------------------------------ grenzen: bleke zandpaden met pennenrand, en vier beken naar zee
from collections import defaultdict
bin_=unary_union([p.exterior for p in VP.values()]); 
rand_=land.exterior; gr=[]
for i in range(33):
    for j in range(i):
        g=VP[i].buffer(1.6).intersection(VP[j].buffer(1.6))
        if g.area>12: 
            c=VP[i].exterior.intersection(VP[j].buffer(1.8)); c=[c] if c.geom_type=='LineString' else list(getattr(c,'geoms',[])); from shapely.ops import linemerge; c=linemerge([k for k in c if k.geom_type=='LineString' and k.length>.5]) if len(c)>1 else c[0]
            for k in ([c] if c.geom_type=='LineString' else c.geoms): 
                if k.length>4: gr.append(np.array(k.coords))
kust=np.array(rand_.coords)
def zacht(p):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n_=max(4,int(d[-1]/3)); t=np.linspace(0,d[-1],n_); return np.stack([G1(np.interp(t,d,p[:,j]),1.3,mode='nearest') for j in(0,1)],1)
gr=[zacht(p) for p in gr]
def streep(p,w,kl,laag):
    l=b.lint(p,w,.5,False)
    c=b.c if laag=='k' else b.i; b.pad(c,l)
    c.set_operator(cairo.OPERATOR_CLEAR if laag=='w' else cairo.OPERATOR_OVER); c.set_source_rgba(*[v/255 for v in kl],1); c.fill(); c.set_operator(cairo.OPERATOR_OVER)
for p in gr: b.pen(p,9.6,spits=False)
b.pen(kust,4.6,spits=False)
for p in gr: streep(p,5.0,BEEN,'k'); streep(p,5.0,BEEN,'w')
for p in gr:       # losse steentjes in het pad
    for k in range(2,len(p)-2,3): b.pen([p[k]+rg.uniform(-1,1,2),p[k]+rg.uniform(-1,1,2)],1.3)
# beken: van elke bron langs de grenzen naar zee
from skimage.graph import route_through_array
nb=np.zeros(q4.shape,bool); nb[:,1:]|=q4[:,1:]!=q4[:,:-1]; nb[1:]|=q4[1:]!=q4[:-1]; dn=DT(~nb)*f; ds=np.full(q4.shape,99.)
for s in sl.values():
    for x,y in s: ds=np.minimum(ds,np.hypot(qx-x,(qy-y)*1.3))
ko=1+np.clip(dn-1,0,12)*1.2+60*(ds<27)+200*(q4<0); ko[q4==0]+=60
for i in (9,10,11,12):
    ko[E[i]>0]+=0
kq=np.argwhere((q4>=0)&(DT(q4>=0)*f<3))
for i in (9,10,11,12):
    so=[v for v in vw[i] if v[0]=='bron'][0]; a=(int((so[2]-so[4]/2)/f),int(so[1]/f)); best=None
    m=kq[np.argsort(np.hypot(kq[:,0]-a[0],kq[:,1]-a[1]))][::25][:26]
    for e in m:
        p,c=route_through_array(ko,a,tuple(e),fully_connected=True,geometric=True)
        if best is None or c<best[0]: best=(c,p)
    p=np.array(best[1],float)[:,::-1]*f; p=np.stack([G1(p[:,j],5,mode='nearest') for j in(0,1)],1); k=np.where(np.hypot((p[:,0]-so[1])/(so[3]*.56),(p[:,1]-so[2]+so[4]/2)/(so[4]*.56))>1)[0][0]; p=np.r_[p[k:],[p[-1]+(p[-1]-p[-6])*.9]]
    b.pen(p,13.5,spits=False); streep(p,9.6,(58,108,136),'k'); streep(p,9.6,(0,0,0),'w')
    for o_ in (-1.8,1.8):
        k=3
        while k<len(p)-8: l=int(rg.integers(5,12)); b.pen(p[k:k+l]+o_,1.0,(150,190,186)); k+=l+int(rg.integers(3,8))
    for u in (.35,.75):
        k=int(len(p)*u); T_=p[min(k+3,len(p)-1)]-p[k-3]; T_=T_/np.hypot(*T_); O=np.array([-T_[1],T_[0]]); c=p[k]
        b.vorm([c+O*9-T_*5,c+O*9+T_*5,c-O*9+T_*5,c-O*9-T_*5],(214,196,156),1.8); [b.pen([c+O*v-T_*5,c+O*v+T_*5],.9) for v in (-5,-1.5,2,5.5)]
oog(*oog_,11); so=[v for v in vw[0] if v[0]=='burcht'][0]; burcht(so[1],so[2]+3,94,0)
o=b.uit(1.); im=Image.fromarray((o*255).astype(np.uint8)); im.save('src/bord.png'); im.save('uit/img/bord.webp',quality=80,method=5); im.reduce(2).save('src/bord-klein.png')
json.dump(dict(bw=BW,bh=BH,pad=[[[round(x,1),round(y,1)] for x,y in p] for p in PAD],soort=[SOORT[t['t']] for t in T],eig=[eig[i] for i in range(33)],leg=leg,n=legers,sl={i:[[round(x,1),round(y,1)] for x,y in s] for i,s in sl.items()},st=steden),open('src/data.json','w'))
import os; print(os.path.getsize('uit/img/bord.webp')//1024,'kB',time.time()-t0)
