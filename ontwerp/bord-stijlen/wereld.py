import json,re,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from knip import S
rng=np.random.default_rng(7)
K=.84;V=sys.argv[1] if len(sys.argv)>1 else 'grillig';STRAK=V!='grillig'
from stijlconf import C as SC,sprite
c_=SC.get(V)
if c_:
    from knip import crop
    for k,q in dict(kasteel='kasteel',tunnel='tunnel',bron='bron',bergen='berg',stad='stad',huisjes='stad',boerderij='boer',ruine='zand',bos='boom',dennen='boom').items():S[k]=crop(sprite(V,q))
W,H=1000,864;OX,OY=469*K+80,337*K+66
if STRAK:K=.9;W,H=1080,840;OX,OY=W/2,H/2-6
d=json.load(open('kruisvuur.json'))[0 if STRAK else 1];T=d['tiles'];n=len(T)
P=[[(float(a)*K+OX,float(b)*K+OY) for a,b in re.findall(r'(-?[\d.]+),(-?[\d.]+)',t['d'])] for t in T]
im=Image.new('I',(W,H),0);D=ImageDraw.Draw(im)
for i,p in enumerate(P):D.polygon(p,fill=i+1)
L=np.array(im).astype(int)-1
# naden tussen vakken dichten
gat=(L<0)&N.binary_closing(L>=0,iterations=2)
idx=N.distance_transform_edt(L<0,return_distances=False,return_indices=True)
L[gat]=L[idx[0],idx[1]][gat]
land=L>=0;Y,X=np.mgrid[:H,:W]
def ruis(s,z=0):
    a=N.gaussian_filter(np.random.default_rng(z).normal(size=(H,W)),s);return a/a.std()
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
dit=np.tile(B4,(H//4,W//4))
hx=lambda s:np.array([[int(c[i:i+2],16) for i in(0,2,4)] for c in s.split()])
# --- terrein: elk type loopt met ruis over in het volgende
G=dict(gras=hx('4f9a3c 62ad45 76bd4f 8bcb5c'),akker=hx('6aa53c 86b944 9fc84f b9d65e'),zand=hx('e0a04a efb85a fbcb6a ffd985'),
 rots=hx('6d7d5a 84926a 98a47b aab58c'),hei=hx('3f7d5c 4d8f6b 6a9a86 8a8fb8'),hof=hx('6fae4c 86c057 9ccc63 b4d977'))
if c_:G={k:hx(c_[k]) for k in G}
srt={'C':'hof','D':'zand','M':'rots','F':'akker','W':'hei','2':'gras','3':'gras'}
namen=list(G);cls=np.full((H,W),-1)
for i,t in enumerate(T):cls[L==i]=namen.index(srt[t['t']])
full=cls[tuple(idx)]
w=np.stack([N.gaussian_filter((full==k).astype(float),7)+.13*ruis(5,k+10)+.05*dit*(k%2*2-1) for k in range(6)])
bio=w.argmax(0)
toon=np.clip(np.floor(1.5+.75*ruis(9,3)+.35*ruis(2,4)+.9*dit),0,3).astype(int)
img=np.zeros((H,W,3),np.uint8)
for k,m in enumerate(namen):
    q=bio==k;img[q]=G[m][toon[q]]
# losse grassprietjes en steentjes
sp=(rng.random((H,W))<.012)
for k,m in enumerate(namen):
    q=sp&(bio==k);img[q]=(G[m][0]*.86).astype(np.uint8);q2=np.roll(q,1,1);img[q2]=G[m][3]
# --- zee
af=N.distance_transform_edt(~land)
diep=af+3.2*ruis(12,8)+7*dit
zee=hx(c_['zee'] if c_ else '5fd0d8 3fb4d2 2c93c4 2375b0 1d5f9c')
kies=lambda k,v:hx(c_[k] if c_ else v);lv=np.digitize(diep,[9,20,38,70])
img[~land]=zee[lv][~land]
golf=(np.sin(Y*.9+ruis(6,9)*2.2)>.93)&(ruis(3,12)>.75)&(af>14);img[golf&~land]=(hx(c_['golf'])[0] if c_ else np.minimum(255,zee[np.maximum(lv-1,0)]+18)[golf&~land])
klif=np.zeros((H,W),bool)
for k in range(1,8):klif|=np.roll(land,k,0)
klif&=~land
hoog=np.zeros((H,W),int)
for k in range(7,0,-1):hoog[np.roll(land,k,0)&~land]=k
kk=kies('klif','8d6b45 a57f52 7b5a3d 6b4c36 573d30 4a3430 3d2c30')
img[klif]=kk[np.clip(hoog-1+((X+ (ruis(1.5,5)*2).astype(int))%5==0),0,6)][klif]
ak=N.distance_transform_edt(land==klif) if 0 else N.distance_transform_edt(~(land|klif))
schuim=(ak>0)&(ak<=1.5);img[schuim]=kies('schuim','ecfaf6')[0]
sch2=(ak>4)&(ak<=5.2)&(ruis(4,21)>-.1);img[sch2]=kies('schuim2','a8e8e6')[0]
rand=land&(N.distance_transform_edt(land)<=2.2);img[rand]=kies('strand','f0d58a')[0]
r2=land&(N.distance_transform_edt(land)>2.2)&(N.distance_transform_edt(land)<=3.4)&(dit>0);img[r2]=kies('strand2','d9c070')[0]
# --- grenzen
g=np.zeros((H,W),bool)
for a in(0,1):
    q=(L!=np.roll(L,-1,a))&land&np.roll(land,-1,a);g|=q
def pad(kost,A,Bs):
    "goedkoopste route over het raster"
    m=np.isfinite(kost);ids=-np.ones((H,W),int);ids[m]=np.arange(m.sum());r=[];c=[];v=[]
    for dy,dx,f in((0,1,1),(1,0,1),(1,1,1.41),(1,-1,1.41)):
        y0,y1=0,H-dy;x0,x1=max(0,-dx),W-max(0,dx)
        a=ids[y0:y1,x0:x1];b=ids[y0+dy:y1+dy,x0+dx:x1+dx];q=(a>=0)&(b>=0)
        r.append(a[q]);c.append(b[q]);v.append(f*(kost[y0:y1,x0:x1][q]+kost[y0+dy:y1+dy,x0+dx:x1+dx][q])/2)
    M=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(m.sum(),)*2).tocsr()
    pts=np.argwhere(m);near=lambda p:np.argmin(((pts-np.array([p[1],p[0]]))**2).sum(1))
    dis,pr=dijkstra(M,directed=False,indices=near(A),return_predecessors=True);out=[]
    for b in Bs:
        k=near(b);l=[]
        while k>=0 and pr[k]!=-9999:l.append(pts[k]);k=pr[k]
        l.append(pts[near(A)]);out.append(np.array(l))
    return out
sc=lambda x,y:((x-505+0)*K+OX,(y-360)*K+OY)
gk=np.where(N.binary_dilation(g,iterations=1)&land,1.,np.inf)
riv=np.zeros((H,W),bool)
RIV=[((566,374),(648,104)),((372,473),(68,362)),((453,542),(610,777)),((600,490),(965,418))]
if STRAK:RIV=[((602,304),(747,52)),((400,332),(69,220)),((408,416),(262,668)),((650,388),(942,500))]
for a,b in RIV:
    for r in pad(gk,sc(*a),[sc(*b)]):
        lijn=np.zeros((H,W),bool);lijn[r[:,0],r[:,1]]=1;riv|=lijn
hof=L==0
if STRAK:  # dunne lijn tussen de zeshoeken binnen één vak
    q=Image.new('L',(W,H));z=ImageDraw.Draw(q)
    for t in T:
        for l in re.findall(r'M([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)',t.get('in','')):
            u=[float(v)*K for v in l];z.line((u[0]+OX,u[1]+OY,u[2]+OX,u[3]+OY),fill=255)
    q=(np.array(q)>0)&land;q&=((X+Y)%6<4);img[q]=(img*.74).astype(np.uint8)[q]
gracht=g&N.binary_dilation(hof,iterations=2)
rd=np.minimum(N.distance_transform_edt(~riv)-0,N.distance_transform_edt(~gracht)-.6)+.5*ruis(4,30)
rivier=(rd<3.6)&(land|klif);oever=(rd<5.2)&~rivier&land
# --- plekken per vak
slots={}
aantal={'C':3,'D':0,'M':1,'F':1,'W':0,'2':2,'3':3};nat={}
rdv=N.distance_transform_edt(~rivier)
for i,t in enumerate(T):
    if STRAK:
        ce=[(x*K+OX,y*K+OY) for x,y in t.get('cel',[])]
        if t['t']=='C':nat[i]=(ce[0][0],ce[0][1]+12);slots[i]=[(ce[0][0],ce[0][1]+30),ce[1],ce[2]]
        elif t['t']=='D':cy,cx=N.center_of_mass(L==i);nat[i]=(cx,cy);slots[i]=[]
        elif t['t'] in 'MFW3':b=t.get('bron',0);nat[i]=ce.pop(b);slots[i]=ce
        else:slots[i]=ce
        continue
    m=(L==i);e=N.distance_transform_edt(m);pts=np.argwhere(e>min(17,e.max()*.55))[:,::-1].astype(float)
    k=aantal[t['t']]+(t['t'] in 'DMFW3')
    if t['t']=='C':
        cy,cx=N.center_of_mass(m);nat[i]=(cx,cy+30);slots[i]=[(cx-73,cy+27),(cx+93,cy-31),(cx+63,cy+3)];slots[i][2]=(cx-55,cy-22) if 0 else slots[i][2];continue
    c=pts[np.linspace(0,len(pts)-1,k).astype(int)]
    for _ in range(40):
        a=((pts[:,None]-c[None]*1)**2).sum(2).argmin(1);c=np.array([pts[a==j].mean(0) if (a==j).any() else c[j] for j in range(k)])
    c=[tuple(q) for q in c]
    if t['t'] in 'MF':  # het natuurlijke deel het verst van de hoofdstad
        c.sort(key=lambda q:-np.hypot(q[0]-sc(520,440)[0],q[1]-sc(520,440)[1]))
    if t['t']=='3':  # manabron: de plek het dichtst bij het midden van het vak
        mx,my=pts.mean(0);c.sort(key=lambda q:np.hypot(q[0]-mx,q[1]-my))
    if t['t'] in 'DMFW3':nat[i]=c[0];c=c[1:]
    slots[i]=c
anker={i:(slots[i][0] if slots[i] else nat[i]) for i in range(n)}
anker[0]=(nat[0][0],nat[0][1]+4)
# --- wegen
kost=np.where(land,1+.5*np.abs(ruis(8,40)),np.inf);kost[rand]+=8;kost[rdv<5]+=6
for i,p in nat.items():
    if T[i]['t'] in 'MW3':kost[((X-p[0])/30)**2+((Y-p[1]+6)/18)**2<1]+=12
    if T[i]['t']=='C':kost[((X-p[0])/46)**2+((Y-p[1]+18)/28)**2<1]+=5
weg=np.zeros((H,W),bool)
def leg(A,Bs):
    for r in pad(kost,A,Bs):weg[r[:,0],r[:,1]]=1
leg(anker[0],[anker[j] for j in T[0]['n']]);klaar={0,*T[0]['n']};rij=list(T[0]['n'])
kind={}
for j in range(n):
    if j in klaar:continue
    b=[q for q in T[j]['n'] if q in T[0]['n']] or T[j]['n']
    b=min(b,key=lambda q:np.hypot(anker[q][0]-anker[j][0],anker[q][1]-anker[j][1]));kind.setdefault(b,[]).append(j)
for b,js in kind.items():kost2=kost;leg(anker[b],[anker[j] for j in js])
for i in range(n):
    if len(slots[i])>1:leg(slots[i][0],slots[i][1:])
wd=N.distance_transform_edt(~weg)+.35*ruis(2,41)
pd=(wd<1.9)&land
img[(wd<2.9)&land&~pd&(dit>-.1)]=(img*.88).astype(np.uint8)[(wd<2.9)&land&~pd&(dit>-.1)]
img[pd]=kies('weg','d8b377 c79f63')[(dit>.15).astype(int)][pd]
# rivier over de weg, brug eroverheen
img[oever]=kies('oever','3f8040 579a45')[(dit>0).astype(int)][oever]
rk=kies('rivier','2f8fc8 47a9d8 96dcf0')[np.clip((1.2-.45*(3.6-rd)+dit).astype(int),0,1)]
img[rivier]=rk[rivier];gl=rivier&(ruis(1.6,33)>1.5);img[gl]=kies('rivier','2f8fc8 47a9d8 96dcf0')[2]
brug=(wd<3.4)&(rd<5.4)&land&(rd<5.4)
img[brug]=kies('brug','9a6a3c b98350')[((X+Y)%3==0).astype(int)][brug];br=brug&~N.binary_erosion(brug);img[br&(wd>2.3)]=(kies('brug','9a6a3c b98350')[0]*.55).astype(np.uint8)
# --- grens als heg / stenen rij
gd=N.distance_transform_edt(~g);nr=rdv>4.5;np_=wd>3.4
heg=(gd<1.9)&nr&np_&land
dk=(img*.5).astype(np.uint8);img[heg]=hx(c_['heg'])[0] if c_ else dk[heg]
bes=(np.arange(H)[:,None]+np.arange(W)[None]*2)%5<2
hl=np.roll(heg,-1,0)&~heg&land&np_
zd=(bio==namen.index('zand'))|(bio==namen.index('rots'))
if c_:img[hl&bes]=hx(c_['top'])[0]
else:
  img[hl&~zd]=hx('8fd45a')[0];img[hl&~zd&bes]=hx('4f9a3c')[0];img[hl&zd]=hx('f3e3b0')[0];img[hl&zd&bes]=hx('b08a5a')[0]
on=np.roll(heg,2,0)&~heg&land&np_&~np.roll(heg,1,0);img[on]=(img*.8).astype(np.uint8)[on]
base=img.copy()
# --- losse dingen, van achter naar voren getekend
def boom(kleur,h=9):
    a=np.zeros((h+2,9,4),np.uint8);yy,xx=np.mgrid[:h+2,:9];r=((xx-4)/4.3)**2+((yy-3.6)/4.2)**2
    k=hx(kleur);a[r<1]=[*k[0],255];a[((xx-4)/3.3)**2+((yy-3.6)/3.2)**2<1]=[*k[1],255];a[((xx-3)/2)**2+((yy-2.6)/1.8)**2<1]=[*k[2],255]
    a[8:10,4]=[92,58,40,255];a[8:10,3]=[60,38,34,255];return a[:10]
def den():
    a=np.zeros((12,7,4),np.uint8)
    for y,b in enumerate([0,1,1,2,1,2,3,2,3,3]):
        a[y,3-b:4+b]=[33,78,62,255];a[y,3-b]=[20,46,48,255];a[y,3+b]=[20,46,48,255]
        if b:a[y,3-b+1]=[62,122,74,255]
    a[10:12,3]=[82,52,40,255];return a
def steen():
    a=np.zeros((5,7,4),np.uint8);a[1:5,0:7]=[60,60,78,255];a[0,2:5]=[60,60,78,255];a[1:4,1:6]=[132,138,142,255];a[1:3,2:4]=[182,188,186,255];a[4,0]=a[4,6]=a[1,0]=0;return a
def cactus():
    a=np.zeros((9,7,4),np.uint8);q=[45,122,72,255];a[0:9,3]=q;a[2:5,1]=q;a[4,1:4]=q;a[1:4,5]=q;a[3,3:6]=q;a[0:9,4]=[28,80,60,255];a[3:4,4]=q;return a
bm=[boom('1f5d4a 3f8f45 86c95a'),boom('1c5548 357f42 6fb850'),boom('24604a 4c9a44 9ad35f')]
herfst=[boom('8a3f2c d07a35 f2b04c'),boom('3f8f45 86c95a c5e070')]
if c_:
    bm=([boom(k) for k in c_['boom']]*3)[:3];herfst=[bm[0],bm[1]]
    cactus=steen;dn=den();dk_=hx(c_['den']);m_=dn[...,3]>0;l_=dn[...,:3].sum(2)
    dn[m_&(l_<130),:3]=dk_[0];dn[m_&(l_>=130)&(l_<250),:3]=dk_[1];dn[m_&(l_>=250),:3]=dk_[2];den=lambda:dn
def plaat(op,p,a,sch=True):
    h,w=a.shape[:2];x0=int(round(p[0]-w/2));y0=int(round(p[1]-h))
    op.append((p[1],x0,y0,a,sch))
def teken(b,op):
    b=b.copy()
    for y,x0,y0,a,sch in sorted(op,key=lambda q:q[0]):
        h,w=a.shape[:2]
        if x0<0 or y0<0 or x0+w>W or y0+h>H:continue
        if sch:
            yy,xx=np.mgrid[:h+4,:w+4];e=((xx-w*.55)/(w*.5))**2+((yy-h+max(1,w*.1))/max(1.6,w*.17))**2<1
            z=b[y0:y0+h+4,x0:x0+w+4];e=e[:z.shape[0],:z.shape[1]];z[e]=(z[e]*.68).astype(np.uint8)
        m=a[...,3]>99;b[y0:y0+h,x0:x0+w][m]=a[...,:3][m]
    return b
vast=[]
druk=np.zeros((H,W),bool)
def bezet(p,rx,ry):druk[((X-p[0])/rx)**2+((Y-p[1])/ry)**2<1]=1
def tegel(k1,k2,k3):  # akkertje
    a=np.zeros((17,32,4),np.uint8);yy,xx=np.mgrid[:17,:32];u=(xx-15.5)/16;v=(yy-8)/8;m=np.abs(u)+np.abs(v)<1
    s=((xx+2*yy)//3)%2;k=hx(' '.join([k1,k2,k3]));a[m]=[*k[0],255];q=m&(s==1);a[q]=[*k[1],255];r=m&~N.binary_erosion(m);a[r]=[*k[2],255];return a
if c_:velden=[tegel(*q.split()) for q in c_['percelen']]
else:velden=[tegel('e8b83c','c98f2c','8a6a30'),tegel('7fb93f','5d9a38','3f7436'),tegel('b98350','9a6a3c','6e4a30'),tegel('d6d458','b3b944','7a8a38')]
for i,p in nat.items():
    t=T[i]['t']
    if t=='C':plaat(vast,p,S['kasteel']);bezet((p[0],p[1]-14),54,30)
    if t=='M':
        plaat(vast,(p[0],p[1]+(28 if c_ else 18)),S['bergen']);bezet((p[0],p[1]),48,26)
    if t=='F':
        plaat(vast,(p[0],p[1]+16),S['boerderij']);bezet((p[0],p[1]+2),38,24)
        m=(L==i)
        c=[(p[0]+dx*17,p[1]+dy*9+8) for dx in range(-5,6) for dy in range(-6,7) if (dx+dy)%2==0]
        rng.shuffle(c)
        for q in c:
            xx,yy=int(q[0]),int(q[1]-8)
            z=lambda A,o=0:A[max(0,yy-8):yy+9,max(0,xx-16):xx+17]
            if z(druk).any() or not z(m).all() or z(pd).any() or z(rivier|rand).any() or np.hypot(q[0]-slots[i][0][0],(q[1]-slots[i][0][1]-6)*1.4)<34:continue
            if rng.random()<.8:
                a=velden[rng.integers(len(velden))];x0=xx-16;b=base[yy-8:yy+9,x0:x0+32];mm=a[...,3]>0;b[mm]=a[...,:3][mm];druk[yy-6:yy+7,xx-12:xx+13]=1
    if t=='3':plaat(vast,(p[0],p[1]+16),S['bron'],False);bezet(p,32,24)
    if t=='W':plaat(vast,(p[0],p[1]+20),S['tunnel'],False);bezet((p[0],p[1]),34,26)
    if t=='D':plaat(vast,(p[0],p[1]+18),S['ruine'],False);bezet(p,38,26)
for i,s in slots.items():
    for p in s:bezet((p[0],p[1]-4),32,24)
vrij=land&~druk&(wd>6)&(rdv>7)&(N.distance_transform_edt(land)>7)
# extra bergtoppen rond de bergvakken, over de grens heen
for i in(() if c_ else (3,4,7,8)):
    pt=np.argwhere(vrij&(L==i)&(N.distance_transform_edt(~druk)>9));rng.shuffle(pt);gez=[]
    for y,x in pt:
        if len(gez)<4 and not any(abs(x-u)<44 and -6<y+12-v<56 for u,v in slots[i]) and all(np.hypot(x-a,(y-b)*1.5)>34 for a,b in gez):gez.append((x,y))
    for q in gez:plaat(vast,(q[0],q[1]+12),S['berg']);bezet(q,28,16)
vrij&=~druk
bos=ruis(16,50)+1.1*np.exp(-gd/7)
pt=np.argwhere(vrij);rng.shuffle(pt);clust=[];los=[]
buf=np.zeros((H,W),bool)
for y,x in pt[:26000]:
    t=T[L[y,x]]['t'];b=bos[y,x]
    if t in '23FCMW' and b>1.25 and not buf[y,x] and len(clust)<62 and not druk[max(0,y-30):y+8,x-19:x+20].any() and wd[y-4:y+4,x-16:x+17].min()>5 and rdv[y,x-16:x+17].min()>7:
        plaat(vast,(x,y+8),S['dennen'] if t in 'MW' or ruis_d[y,x]>.4 else S['bos']) if 'ruis_d' in globals() else plaat(vast,(x,y+8),S['dennen'] if t in 'MW' or rng.random()<.35 else S['bos'])
        clust.append(1);buf[max(0,y-17):y+18,max(0,x-27):x+28]=1;continue
for y,x in pt[:26000]:
    t=T[L[y,x]]['t'];b=bos[y,x]
    if buf[max(0,y-5):y+5,max(0,x-7):x+7].any() and rng.random()<.8:continue
    if buf[y,x]:pass
    kans={'D':.012,'M':.05,'W':.05}.get(t,.10 if b>.9 else .02 if b>.2 else .005)
    if rng.random()<kans*2.2 and not any(abs(x-a)<6 and abs(y-c)<4 for a,c in los):
        los.append((x,y));a=(cactus() if rng.random()<.5 else steen()) if t=='D' else (steen() if rng.random()<.45 else den()) if t=='M' else den() if t=='W' else (bm+herfst[1:])[rng.integers(4)]
        plaat(vast,(x,y+3),a)
# bouwplaatsen
def plek():
    a=np.zeros((23,42,4),np.uint8);yy,xx=np.mgrid[:23,:42];e=((xx-20.5)/19)**2+((yy-11.5)/9.5)**2
    a[e<1]=[*kies('plek','d6b076 be945c b08654')[0],255];a[(e<1)&((xx*3+yy*5)%11==0)]=[*kies('plek','d6b076 be945c b08654')[1],255];a[(e<1)&(e>.8)]=[*kies('plek','d6b076 be945c b08654')[2],255]
    for h in range(0,360,30):
        x=int(20.5+19*np.cos(np.radians(h)));y=int(11.5+9.5*np.sin(np.radians(h)));a[max(0,y-3):y+2,x]=[96,60,40,255];a[max(0,y-3),x]=[232,206,150,255]
    return a
leeg=list(vast);vol=list(vast)
grond=base.copy()
for i,s in slots.items():
    for j,p in enumerate(s):
        a=plek();x0=int(p[0]-21);y0=int(p[1]-11);b=grond[y0:y0+23,x0:x0+42];mm=a[...,3]>0;b[mm]=a[...,:3][mm]
        plaat(vol,(p[0],p[1]+15),S['stad'] if (i+j)%3!=1 else S['huisjes'])
a=teken(grond,leeg);b=teken(grond,vol)
Image.fromarray(a).save(V+'-leeg.png');Image.fromarray(b).save(V+'-vol.png')
json.dump(dict(W=W,H=H,pol=['M'+'L'.join(f'{x:.0f},{y:.0f}' for x,y in (p if STRAK else p[::2]))+'Z' for p in P],lab=[[round(t['x']*K+OX),round(t['y']*K+OY)] for t in T],
  t=[t['t'] for t in T],h=[t['h'] for t in T],lot=[t.get('lot',-1) for t in T],st=[t['st'] for t in T],slots=[[[round(x),round(y)] for x,y in slots[i]] for i in range(n)],nat={i:[round(p[0]),round(p[1])] for i,p in nat.items()}),open(V+'.json','w'))
print(len(clust),len(los))

# atlas: per bouwplaats alleen de pixels die de stad toevoegt
ps=[(i,x,y) for i in range(n) for x,y in slots[i]];q=(a!=b).any(2);C=64
dd=np.stack([np.hypot(X-x,(Y-y+4)*1.1) for _,x,y in ps]).argmin(0)
A=np.zeros((C*8,C*8,4),np.uint8);out=[]
for k,(i,x,y) in enumerate(ps):
    x0=int(x)-32;y0=int(y)-38;m=(q&(dd==k))[y0:y0+C,x0:x0+C];z=np.zeros((C,C,4),np.uint8);z[...,:3]=b[y0:y0+C,x0:x0+C];z[...,3]=m*255
    A[k//8*C:k//8*C+C,k%8*C:k%8*C+C]=z;out.append([i,x0,y0])
    assert (q&(dd==k)).sum()==m.sum(),k
O='/mnt/project-files/bord-wereld/' if not c_ else '/mnt/project-files/bord-stijlen/'
import os;os.makedirs(O+'img/',exist_ok=True)
up=lambda z:Image.fromarray(z.repeat(2,0).repeat(2,1))
up(a).quantize(256,dither=0).save(O+'img/'+V+'.png');up(A).save(O+'img/steden-'+V+'.png')
D2=json.load(open(V+'.json'));D2['ps']=out;open(O+f'data-{V}.js','w').write('(window.DATA??={}).'+V+'='+json.dumps(D2,separators=(',',':')))
print(len(ps))
