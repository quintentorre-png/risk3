from lib import *
import json,random
from skimage import measure
B=json.load(open('kruisvuur.json'))[0]; T=B['tiles']
M=22; X0,Y0=-533-M,-392-M; UW,UH=1066+2*M,784+2*M
W=4                      # werkpixels per eenheid
H_,W_=UH*W,UW*W
# ---------- partij
EIG={9:0,17:0,21:0,25:0,13:0,1:0,29:0, 10:1,18:1,22:1,26:1,14:1,7:1, 11:2,19:2,23:2,27:2,15:2,8:2, 12:3,20:3,24:3,28:3,16:3,3:3}
STEDEN=[(9,1),(9,3),(21,1),(17,1),(25,1),(10,1),(22,0),(26,1),(11,2),(11,3),(19,1),(12,1),(12,2),(24,0)]
LEGER={9:7,17:3,21:4,25:2,13:5,1:1,29:2,10:6,18:2,22:3,26:4,14:1,7:2,11:8,19:3,23:2,27:1,15:4,8:3,12:5,20:2,24:6,28:1,16:3,3:2,0:9,30:3,31:3,32:3}
KL=[np.array(c,float) for c in ([92,151,196],[232,122,160],[124,172,92],[238,158,58])]
def soort(i): return T[i]['t']
def grond(i):
    if soort(i) in 'CW' and i not in (EIG if soort(i)=='C' else ()) : return 'zwart'
    return EIG.get(i,'leeg')
# ---------- velden, golvend gemaakt
L2=2; lh,lw=UH*L2,UW*L2
lab=np.zeros((lh,lw),np.uint8)
for i,t in enumerate(T):
    for s in t['d'].split('M')[1:]:
        p=np.array([[float(v) for v in q.split(',')] for q in s.rstrip('Z').split('L')])
        cv2.fillPoly(lab,[np.round((p-[X0,Y0])*L2*16).astype(np.int32)],i+1,shift=4)
yy,xx=np.mgrid[0:lh,0:lw].astype(np.float32)
dx=noise(lh,lw,62*L2,1)*4.6*L2+noise(lh,lw,15*L2,3)*1.5*L2; dy=noise(lh,lw,62*L2,2)*4.6*L2+noise(lh,lw,15*L2,4)*1.5*L2
lab=cv2.remap(lab,xx+dx,yy+dy,cv2.INTER_NEAREST)
best=np.full((lh,lw),-1,np.float32); L=np.zeros_like(lab)
for i in range(len(T)+1):
    b=cv2.GaussianBlur((lab==i).astype(np.float32),(0,0),7.5*L2); m=b>best; best[m]=b[m]; L[m]=i
e=np.zeros((lh,lw),np.uint8)
e[:,1:]|=L[:,1:]!=L[:,:-1]; e[1:]|=L[1:]!=L[:-1]
dist=cv2.distanceTransform((1-e).astype(np.uint8),cv2.DIST_L2,5)/L2
up=lambda a:cv2.resize(a.astype(np.float32),(W_,H_),interpolation=cv2.INTER_LINEAR)
D=up(dist)
LW=cv2.resize(L,(W_,H_),interpolation=cv2.INTER_NEAREST)
paden=[]; cont=[]
for i in range(len(T)):
    c=max(measure.find_contours(np.pad((L==i+1).astype(float),1),.5),key=len)[:,::-1]-1
    cont.append(c/L2+[X0,Y0]); a=cv2.approxPolyDP((c/L2).astype(np.float32),.7,True)[:,0]+[X0,Y0]
    paden.append('M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in a)+'Z')
# ---------- platen
K=np.zeros((H_,W_),np.float32)
Y,X=np.mgrid[0:H_,0:W_].astype(np.float32); Xu=X/W+X0; Yu=Y/W+Y0
C=np.ones((H_,W_,3),np.float32)*PAPER.astype(np.float32)
def px(x,y): return int(round((x-X0)*W)),int(round((y-Y0)*W))
print('velden klaar')
# zee: zwart met schedels
sk=Image.open('src/schedels.png'); si,_=grave(sk,2.1,period=11,seed=77,gamma=1.9,zwart=.3,wit=.9)
sh,sw=si.shape; ry,rx=-(-H_//sh)+1,-(-W_//sw)+1
rows=[np.hstack([np.roll(si if (a+b)%2==0 else si[:,::-1],a*190+b*260,0) for b in range(rx)]) for a in range(ry)]
zee=np.vstack(rows)[:H_,:W_]
buiten=(LW==0)
db=cv2.distanceTransform((L==0).astype(np.uint8),cv2.DIST_L2,5)/L2; DB=up(db)
rafel=noise(H_,W_,9*W,31)*2.4
# schedelzee begint na een zwarte strook, met gutsen erin
vaag=np.abs(((Xu*.35+Yu*.94)/3.2+noise(H_,W_,30*W,32)*.3)%1*2-1)
z=np.maximum(zee,(vaag<.2).astype(np.float32))
z=np.where(DB+rafel<15,1,z)
K[buiten]=z[buiten]
# ---------- grond per veld
n1=noise(H_,W_,26*W,41); n2=noise(H_,W_,5*W,42); n3=noise(H_,W_,70*W,43)
def lijn(u,p,w): return np.abs((u/p)%1*2-1)<w
brok=n1+n2*.35
cut=[ lijn(Yu+np.sin(Xu/7+n1*.5)*2.2,9.5,.17+.10*np.clip(brok,-1.2,1.2)),
      lijn(Xu*.7+Yu*.72+n1*1.2,9,.17+.10*np.clip(brok,-1.2,1.2)),
      lijn(Xu+n1*1.0+3*((np.floor((Yu+n1)/11))%2),6.5,.20)&(((Yu+n1)%11)<6.5+n2),
      (lijn(Xu+Yu+n1,13,.17)|lijn(Xu-Yu+n1,13,.17))&(n2+n1*.6>-.9)]
korrel=np.clip(noise(H_,W_,1.0*W,51)+n3*.6-1.7,0,1)
kleurmask=np.zeros((H_,W_),np.float32)
OFF=np.float32([[1,0,3.0*W],[0,1,2.4*W]])
for i in range(len(T)):
    m=LW==i+1; g=grond(i)
    if g=='zwart':
        gut=lijn((np.arctan2(Yu-0,Xu-0) if i==0 else Yu*.05)*36+0*Xu,1.0,.0)
        if i==0:
            r=np.hypot(Xu,Yu*2.2); th=np.arctan2(Yu*2.2,Xu)
            gut=(np.abs((th/(2*np.pi)*64)%1*2-1)<(.16+r/300*.55))&(n2>-1.6)
        else: gut=lijn(Yu+n1*2+Xu*.12,7,.13)&(n1+n2*.5>-.2)
        K[m]=np.where((D>5)&gut,0,1)[m]
        if i==0: C[m]=np.array([205,62,40],np.float32)
    elif g=='leeg':
        pass
    else:
        inn=(m&(D>2.2)).astype(np.float32); inn=cv2.warpAffine(inn,OFF,(W_,H_))
        a=inn*(1-korrel*.75)*(1-cut[g]*.62); a=a*(~buiten)
        C[:]=C*(1-a[...,None])+KL[g].astype(np.float32)*a[...,None]
print('grond klaar')
# lege velden: losse streepjes, woestijn: stippels
rr=random.Random(4)
def strook(x,y,x2,y2,d0,d1,ink,n=7):
    """toelopende guts"""
    dx_,dy_=x2-x,y2-y; l=max(.01,(dx_*dx_+dy_*dy_)**.5); nx,ny=-dy_/l,dx_/l; bx,by=rr.uniform(-1,1)*l*.05,rr.uniform(-1,1)*l*.05
    P=[];Q=[]
    for k in range(n+1):
        t=k/n; wd=(d0*(1-t)+d1*t)/2; bb=4*t*(1-t); cx,cy=x+dx_*t+bx*bb,y+dy_*t+by*bb
        P.append(((cx+nx*wd-X0)*W,(cy+ny*wd-Y0)*W)); Q.append(((cx-nx*wd-X0)*W,(cy-ny*wd-Y0)*W))
    cv2.fillPoly(K,[np.array(P+Q[::-1],np.int32)],float(ink),cv2.LINE_AA)
def veldop(x,y):
    a,b=int((x-X0)*L2),int((y-Y0)*L2)
    return (int(L[b,a])-1,dist[b,a]) if 0<=a<lw and 0<=b<lh else (-1,0)
for _ in range(9000):
    x,y=rr.uniform(X0,-X0),rr.uniform(Y0,-Y0); i,d=veldop(x,y)
    if i<0 or grond(i)!='leeg' or d<9: continue
    if soort(i)=='D':
        if rr.random()<.55: cv2.circle(K,px(x,y),int(W*rr.uniform(.5,1.05)),1,-1,cv2.LINE_AA)
        elif rr.random()<.12: strook(x-9,y,x+9,y+rr.uniform(-1,1),1.6,.3,1)
    elif rr.random()<.35: strook(x,y,x+rr.uniform(5,10),y-1,1.5,.3,1)
# ---------- grenzen: witte guts, zwarte lijn, arcering naar binnen, palissade waar vijanden staan
wob=noise(H_,W_,7*W,61)*.45+noise(H_,W_,2*W,62)*.18
binnen=~buiten
wit=(D+wob<4.3)&binnen; K[wit]=0; C[wit&(D+wob<3.6)]=PAPER
kust=(DB+wob<3.2)&buiten; K[kust]=0
zw=(D+wob<1.75); K[zw]=1
print('grenzen')
for i in range(len(T)):
    c=cont[i]; g=grond(i); seg=np.diff(c,axis=0); s=np.r_[0,np.cumsum(np.hypot(*seg.T))]
    t=0
    while t<s[-1]:
        k=min(np.searchsorted(s,t),len(c)-1); x,y=c[k]; x2,y2=c[(k+8)%len(c)]; x1,y1=c[k-8]
        nx,ny=-(y2-y1),(x2-x1); l=max(.01,(nx*nx+ny*ny)**.5); nx/=l;ny/=l
        if veldop(x+nx*5,y+ny*5)[0]!=i: nx,ny=-nx,-ny
        # licht van linksboven: arcering zwaarder rechtsonder
        sch=max(0,(-nx*.6-ny*.8)); ln=rr.uniform(3.5,7)+sch*9
        if g=='zwart': strook(x+nx*3.5,y+ny*3.5,x+nx*(3.5+ln),y+ny*(3.5+ln),1.7,.3,0)
        elif sch>.15 or rr.random()<.5: strook(x+nx*.5,y+ny*.5,x+nx*(2+ln),y+ny*(2+ln),1.9,.3,1)
        j,_=veldop(x-nx*5,y-ny*5)
        t+=rr.uniform(3.6,5.2)
# palen op fronten
gedaan=set()
for i in range(len(T)):
    if i not in EIG: continue
    c=cont[i]; seg=np.diff(c,axis=0); s=np.r_[0,np.cumsum(np.hypot(*seg.T))]; t=4
    while t<s[-1]:
        k=min(np.searchsorted(s,t),len(c)-1); x,y=c[k]; x2,y2=c[(k+8)%len(c)]; x1,y1=c[k-8]
        nx,ny=-(y2-y1),(x2-x1); l=max(.01,(nx*nx+ny*ny)**.5); nx/=l;ny/=l
        if veldop(x+nx*5,y+ny*5)[0]!=i: nx,ny=-nx,-ny
        j,_=veldop(x-nx*6,y-ny*6)
        if j in EIG and EIG[j]!=EIG[i] and j>i:
            # paal staat rechtop, met punt
            h=rr.uniform(11,14); b=2.5
            P=np.array([[x-b,y+4],[x-b,y-h+3],[x,y-h-1.5],[x+b,y-h+3],[x+b,y+4]])+[rr.uniform(-.6,.6),0]
            Pp=((P-[X0,Y0])*W).astype(np.int32)
            cv2.polylines(K,[Pp],True,1.0,int(2.6*W),cv2.LINE_AA); cv2.fillPoly(K,[Pp],0.,cv2.LINE_AA); 
            m0=Pp.min(0)-2*W; m1=Pp.max(0)+2*W; tmp=np.zeros((m1[1]-m0[1],m1[0]-m0[0]),np.uint8); cv2.fillPoly(tmp,[Pp-m0],1)
            C[m0[1]:m1[1],m0[0]:m1[0]][tmp>0]=PAPER
            strook(x+1,y+2,x+1,y-h+4,.9,.4,1); t+=8.6
        else: t+=4
print('hekken')
# ---------- plaatjes
def zet(ink,a,cx,cy,masker=None):
    h,w=ink.shape; x0=int((cx-X0)*W-w/2); y0=int((cy-Y0)*W-h/2)
    xa,ya=max(0,x0),max(0,y0); xb,yb=min(W_,x0+w),min(H_,y0+h)
    i=ink[ya-y0:yb-y0,xa-x0:xb-x0]; al=a[ya-y0:yb-y0,xa-x0:xb-x0]
    if masker is not None: al=al*masker[ya:yb,xa:xb]
    K[ya:yb,xa:xb]=K[ya:yb,xa:xb]*(1-al)+i*al
    C[ya:yb,xa:xb]=C[ya:yb,xa:xb]*(1-al[...,None])+PAPER.astype(np.float32)*al[...,None]
def plaat(im,breed,seed=1,halo=1.5,flip=False,period=2.3,gamma=.9,sluit=0,wit=.8,zwart=.24):
    if isinstance(im,str): im=Image.open(f'src/{im}.png')
    im=im.convert('RGBA')
    if sluit:
        al=np.array(im); m=(al[...,3]>90).astype(np.uint8); q=cv2.morphologyEx(np.pad(m,30),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(sluit,sluit)))[30:-30,30:-30]
        al[...,:3][al[...,3]<90]=250; al[...,3]=np.maximum(al[...,3],q*255); im=Image.fromarray(al)
    im=im.crop(im.getchannel('A').point(lambda v:255*(v>90)).getbbox())
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    ink,a=grave(im,breed*W/im.width,period=period*W,seed=seed,gamma=gamma,wit=wit,zwart=zwart); return rand(ink,a,halo*W)
# stoet in losse figuren
st=Image.open('src/stoet.png').convert('RGB'); sa=np.array(st).astype(np.float32)@np.array([.3,.59,.11])/255
licht=(sa>.88).astype(np.uint8); ff=np.pad(licht,1,constant_values=1); n,lb=cv2.connectedComponents(ff,connectivity=4)
grond_=(lb==lb[0,0])[1:-1,1:-1]; al=(~grond_).astype(np.uint8)*255
STR=Image.fromarray(np.dstack([np.array(st),al]).astype(np.uint8),'RGBA')
def los(im):
    a=np.array(im); n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>90).astype(np.uint8)); k=1+np.argmax(st[1:,4]); a[...,3]=np.where(l==k,a[...,3],0); return Image.fromarray(a)
FIG={n:los(STR.crop((a,0,b,144))) for n,(a,b) in dict(trompet=(0,56),trommel=(50,120),dame=(120,206),drinker=(208,290),danser=(290,352),trom2=(352,446),dame2=(444,517),fiets=(518,614),gitaar=(614,688),koning=(688,768)).items()}
def voet(a,v0=.62,seed=3):
    h,w=a.shape; v,u=np.mgrid[0:h,0:w]; u=(u/w-.5)*2; v=np.clip((v/h-v0)/(1-v0),0,1)
    return a*np.clip((1.0-(np.abs(u)**2.6*.9+v**2.2*.75)-(v>0)*.0+(v<=0)*2+noise(h,w,16,seed)*.05)*14,0,1)
def veldmasker(i,rand_=3): return ((LW==i+1)&(D>rand_)).astype(np.float32)
for i,t in enumerate(T):
    ty=t['t']
    if ty=='M':
        c=t['cel'][0]; naar=t['cel'][1]; f=naar[0]<c[0]
        ink,a=plaat('berg2',104,seed=i,flip=f,halo=1.2,period=2.8); zet(ink,a,c[0],c[1]+3,veldmasker(i,2.6))
        pop=Image.open('src/berg.png').crop((92,16,166,64)); ink,a=plaat(pop,30,seed=i,flip=f,halo=1.2,sluit=5); zet(ink,a,c[0]+(-4 if f else 4),c[1]-52)
    if ty=='F':
        c=t['cel'][0]; ink,a=plaat('boer',99,seed=i,flip=c[0]<0,halo=1,period=2.6,sluit=17,gamma=.9,wit=.6,zwart=.42); a=voet(a,.6,i); zet(ink,a,c[0],c[1]-2,veldmasker(i,3.2))
    if ty=='W':
        c=t['cel'][0]; ink,a=plaat('tunnel',108,seed=i,flip=c[0]<0,halo=.1,period=2.6); zet(ink,a,c[0],c[1]-1,veldmasker(i,3.4))
    if ty=='3':
        c=t['cel'][t['bron']]; ink,a=plaat('bron',74,seed=i,flip=c[0]<0); zet(ink,a,c[0]-np.sign(c[0])*3,c[1]-np.sign(c[1])*-4)
def P(n,b,x,y,veld=None,**k):
    ink,a=plaat(n if isinstance(n,str) and n not in FIG else FIG[n],b,**k); mm=None
    if n=='cactus': a=voet(a)
    zet(ink,a,x,y,mm)
P('cactus',88,196,-4,seed=3); P('ezel',72,284,-1,seed=4,flip=True)
P('ezel',76,-292,-1,seed=5); P('cactus',86,-196,-2,seed=6,flip=True)
P('cactus',92,-50,86,seed=7,flip=True); P('ezel',74,46,92,seed=8); P('dame',50,0,158,seed=9)
P('cactus',92,50,-88,seed=17); P('ezel',74,-48,-80,seed=18,flip=True); P('drinker',44,0,-160,seed=19)
# ---------- open bouwplekken: afgezette witte kavel met schop
def kavel(x,y,seed,f=1.0):
    r=random.Random(seed); w,h=31*f,23*f; rot=r.uniform(-.16,.16); n=14
    pts=[]
    for k in range(n):
        th=2*np.pi*k/n+r.uniform(-.08,.08); q=1+r.uniform(-.07,.07); a,b=np.sign(np.cos(th))*abs(np.cos(th))**.8*w*q,np.sign(np.sin(th))*abs(np.sin(th))**.8*h*q
        pts.append((x+a*np.cos(rot)-b*np.sin(rot),y+a*np.sin(rot)+b*np.cos(rot)))
    pp=np.array([px(*q) for q in pts],np.int32)
    q=np.zeros((H_,W_),np.uint8); cv2.fillPoly(q,[pp],1); cv2.polylines(q,[pp],True,1,int(4.5*W))
    s=np.s_[max(0,pp[:,1].min()-20):pp[:,1].max()+20,max(0,pp[:,0].min()-20):pp[:,0].max()+20]
    K[s][q[s]>0]=0; C[s][q[s]>0]=[250,245,230]
    # rand van de kuil: korte steken naar buiten, dikker rechtsonder
    for k in range(n):
        a,b=pts[k],pts[(k+1)%n]; strook(*a,*b,2.3,1.6,1)
        for t in (0,.33,.66):
            u,v=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t; dx,dy=u-x,v-y; l=(dx*dx+dy*dy)**.5; e=2+3.5*max(0,(dx*.5+dy)/l)
            strook(u,v,u-dx/l*e*1.4,v-dy/l*e*1.4,1.5,.3,1)
    cx,cy=x+r.uniform(-3,3),y+6*f; m=r.choice((-1,1))
    g=lambda u,v:(cx+m*u*f,cy+v*f)
    e=np.array([px(*g(*q)) for q in [(-17,9),(-11,1),(-3,-4),(6,-1),(12,3),(18,9)]],np.int32); cv2.fillPoly(K,[e],1.,cv2.LINE_AA)
    for a in (-9,-4,2,7,11): strook(*g(a,7.5),*g(a*.6,1),1.3,.4,0)
    strook(*g(1,0),*g(8,-23),3.6*f,3*f,1); strook(*g(2.5,-24.5),*g(14,-21.5),3.6*f,3.4*f,1)
KAV=[]
for i,t in enumerate(T):
    if 'cel' not in t: continue
    for k,c in enumerate(t['cel']):
        if t['t'] in 'MF' and k==0 or t['t']=='W' or (t['t']=='3' and k==t['bron']): continue
        KAV.append((i,k,c[0],c[1]))
assert len(KAV)==43,len(KAV)
for i,k,x,y in KAV:
    if (i,k) not in STEDEN: kavel(x,y+(0 if i else -3),i*7+k,1 if i else .8)
P('barb1',60,-49,-5,seed=10,halo=2.4,gamma=1,wit=.56,zwart=.48); P('barb2',58,50,-4,seed=14,flip=True,halo=2.4,gamma=1,wit=.56,zwart=.46)
# groot volk in de hoeken
for n,b,x,y,f in [('dame',112,-468,-312,0),('trommel',58,-376,-350,1),('fiets',128,462,-316,1),('drinker',62,375,-352,0),('gitaar',92,-470,308,0),('dame2',62,-384,350,0),('koning',88,470,306,1),('trom2',72,380,350,0)]:
    ink,a=plaat(FIG[n],b,seed=len(n),flip=bool(f),halo=2.4,period=2.8,wit=.7)
    q=np.pad(a,60); q=np.clip(cv2.GaussianBlur(cv2.dilate(q,np.ones((40,40))),(0,0),9)*3-1+noise(*q.shape,20,4)*.2,0,1); zet(np.ones_like(q),q,x,y,((LW==0)&(DB>4)).astype(np.float32)); zet(ink,a,x,y)
# figuren die op eigen grond feesten
FEEST=[('trompet',27,436-0,46+0)] and []
for n,b,x,y,f in [('gitaar',27,-436,-122,0),]: pass
print('plaatjes')
K=slijt(K,9,W*.8)
rgb=C*(1-K[...,None])+INK.astype(np.float32)*K[...,None]
out=cv2.resize(rgb,(UW*2,UH*2),interpolation=cv2.INTER_AREA)
Image.fromarray(out.clip(0,255).astype(np.uint8)).save('uit/bord.webp',quality=78,method=5)
# ---------- losse stukken
for n in range(3):
    ink,a=plaat(f'stad{n}',84,seed=60+n,halo=2.4,gamma=.8,period=2.2); 
    ink=cv2.resize(ink,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA);a=cv2.resize(a,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA)
    save_rgba(ink,a,f'uit/stad{n}.webp',papier=np.array([250,245,230.]))
for n in range(6):
    im=Image.open(f'src/z{n}.png'); ink,a=plaat(im,84,seed=80+n,halo=.5,gamma=.8); save_rgba(ink,a,f'uit/z{n}.webp',papier=np.array([246,240,222.]))
h=144; ink,a=grave(STR,2.2,period=5.5,seed=5); save_rgba(ink,a,'uit/stoet.webp')
ink,a=plaat(STR.crop((444,0,768,144)),300,seed=3,halo=1,period=2); save_rgba(ink,a,'uit/stoet2.webp')
# legerschedel
def schedel(naam,doek,donker):
    s=8; w,h=56*s,62*s; im=np.zeros((h,w),np.float32); a=np.zeros((h,w),np.float32); kl=np.zeros((h,w),np.float32)
    v=lambda *p:[np.array([(x*s,y*s) for x,y in p],np.int32)]
    ell=lambda I,c,r,val,ang=0,th=-1:cv2.ellipse(I,(int(c[0]*s),int(c[1]*s)),(int(r[0]*s),int(r[1]*s)),ang,0,360,val,th if th<0 else int(th*s),cv2.LINE_AA)
    if donker:   # horens
        for m in (0,1):
            f=(lambda x:56-x) if m else (lambda x:x)
            q=v(*[(f(x),y) for x,y in [(13,20),(3,13),(1,1),(8,7),(19,10)]])
            cv2.fillPoly(a,q,1.); cv2.fillPoly(im,q,0.); cv2.polylines(im,q,True,1.,2*s)
    ell(a,(28,23),(22,20),1); cv2.fillPoly(a,v((15,38),(41,38),(39,56),(17,56)),1.)
    bas=1. if donker else 0.; tek=1-bas
    b=im.copy(); 
    head=np.zeros_like(a); ell(head,(28,23),(22,20),1); cv2.fillPoly(head,v((15,36),(41,36),(39,55),(17,55)),1.)
    im=np.where(head>.5,bas,im)
    ell(im,(19.5,37),(5.6,5),tek,-12); ell(im,(36.5,37),(5.6,5),tek,12)
    cv2.fillPoly(im,v((28,39.5),(25.4,45),(30.6,45)),tek)
    cv2.rectangle(im,(18*s,47*s),(38*s,int(47.9*s)),tek,-1); cv2.rectangle(im,(18*s,51*s),(38*s,int(51.8*s)),tek,-1)
    for x in range(20,38,3): cv2.rectangle(im,(int(x*s),47*s),(int((x+.75)*s),55*s),tek,-1)
    for k in range(6): cv2.line(im,(int((45.5+.4*k)*s),int((33-k*3.4)*s)),(int((49.4-.1*k)*s),int((29-k*3.4)*s)),tek,int(1.*s),cv2.LINE_AA)
    if not donker: 
        rim=cv2.dilate(head,np.ones((int(2.6*s),)*2))-head; im=np.maximum(im*(head>.5),rim); a=np.maximum(a,cv2.dilate(head,np.ones((int(2.6*s),)*2)))
        kn=np.zeros_like(a); cv2.fillPoly(kn,v((11,52),(45,52),(48,57),(31,60),(28,61.5),(25,60),(8,57)),1.); 
        e=cv2.dilate(kn,np.ones((int(1.8*s),)*2)); a=np.maximum(a,e); im=np.maximum(im*(1-e),e-kn); kl=kn
    n=noise(h,w,3*s,3)*.12; im=cv2.GaussianBlur(im,(0,0),s*.35); im=np.clip((im+n-.5)*5+.5,0,1)
    a2=cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(3*s),)*2)); a2=cv2.GaussianBlur(a2,(0,0),s*.3)
    pap=np.ones((h,w,3))*np.array([252,248,235.]); 
    if doek is not None: kl=np.roll(kl,(5,6),(0,1)); pap=pap*(1-kl[...,None])+doek*kl[...,None]
    rgb=pap*(1-im[...,None])+INK*im[...,None]
    o=np.dstack([rgb,a2*255]).astype(np.float32); o=cv2.resize(o,(w//3,h//3),interpolation=cv2.INTER_AREA)
    Image.fromarray(o.clip(0,255).astype(np.uint8),'RGBA').save(f'uit/{naam}.webp',quality=90)
for n in range(4): schedel(f'leger{n}',KL[n]*.92,False)
schedel('legerb',None,True)
# papier
p=noise(400,400,1.3,1)*2.0+noise(400,400,3,2)*1.6; p=(p+np.roll(p,200,0)+np.roll(p,200,1))/2
Image.fromarray((np.array([233,225,204])+p[...,None]*np.array([1,1,1.1])).clip(0,255).astype(np.uint8)).save('uit/papier.webp',quality=70)
json.dump(dict(x0=X0,y0=Y0,w=UW,h=UH,velden=[dict(t=t['t'],d=paden[i],e=EIG.get(i,-2 if t['st']=='barb' else -1),l=LEGER.get(i,0),c=t.get('cel')) for i,t in enumerate(T)],kavels=[dict(v=i,x=x,y=y,s=1 if (i,k) in STEDEN else 0) for i,k,x,y in KAV]),open('data.json','w'))
