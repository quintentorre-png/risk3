# licht.py: maakt de lichtkaarten en alles wat 's nachts zelf licht geeft, uit de tekening van het bord
from basis import *
import sys
rng=np.random.default_rng(4)
w=1802;h=round(w*H/W);k=w/W
kaal=np.array(laad('kaal.webp',w).convert('RGB')).astype(np.float32)/255
hg=np.array(laad('hoog.webp',w)).astype(np.float32)/255; ha=hg[...,3]
art=kaal*(1-ha[...,None])+hg[...,:3]*ha[...,None]
V=veld(w); ty=np.array(TY+['']) ; T=lambda s:np.isin(V,[i for i,t in enumerate(TY) if t==s])
stad,water,berg,mijn,akker,woest=[T(s) for s in('Hoofdstad','Manaveld','Berg','Mijn','Boerderij','Woestijn')]
lum=art@np.array([.3,.59,.11],np.float32); mx=art.max(2);mn=art.min(2);sat=(mx-mn)/np.maximum(mx,.01)
R_,G_,B_=art[...,0],art[...,1],art[...,2]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def ruis(s,z):
    r=np.random.default_rng(z).random((int(h/s)+3,int(w/s)+3)).astype(np.float32); return nd.zoom(r,(s,s),order=3)[:h,:w] if s==int(s) else None
ribbel=(ruis(14,1)-.5)*.6+(ruis(6,2)-.5)*.4      # maakt de rand van een lichtkring ongelijk, zoals een houtsnede
# ---- ramen: kleine lichte geveltjes tussen de daken, en smalle donkere spleten in lichte muren
W2=2402;H2=1186;K2=W2/W
k2=np.array(laad('kaal.webp',W2).convert('RGB')).astype(np.float32)/255;h2=np.array(laad('hoog.webp',W2)).astype(np.float32)/255
a2=k2*(1-h2[...,3:])+h2[...,:3]*h2[...,3:]; V2=veld(W2); s2=np.isin(V2,[i for i,t in enumerate(TY) if t=='Hoofdstad'])
l2=a2@np.array([.3,.59,.11],np.float32)
cream=(a2[...,0]>.72)&(a2[...,1]>.58)&(a2[...,2]<a2[...,0]*.9)&s2
lab,n=nd.label(cream); gr=np.bincount(lab.ravel()); ob=nd.find_objects(lab)
ram=np.zeros((H2,W2),np.int32); nr=0; pl=[]
for i,o in enumerate(ob):
    g=gr[i+1]; dy,dx=o[0].stop-o[0].start,o[1].stop-o[1].start
    if 5<=g<=42 and dx<=10 and dy<=12 and g/(dx*dy)>.42 and rng.random()<.62:
        nr+=1; ram[o][lab[o]==i+1]=nr; pl.append((o[1].start+dx/2,o[0].start+dy/2,g))
dk=(l2<.2)&s2; lab,n=nd.label(dk); gr=np.bincount(lab.ravel()); ob=nd.find_objects(lab); cb=nd.uniform_filter(cream.astype(np.float32),9)
for i,o in enumerate(ob):
    g=gr[i+1]; dy,dx=o[0].stop-o[0].start,o[1].stop-o[1].start
    if 5<=g<=40 and 2<=dx<=6 and 3<=dy<=14 and dy>=dx*1.1 and cb[(o[0].start+o[0].stop)//2,(o[1].start+o[1].stop)//2]>.42 and rng.random()<.8:
        nr+=1; ram[o][lab[o]==i+1]=nr; pl.append((o[1].start+dx/2,o[0].start+dy/2,g))
print('ramen stad',nr)
# de huizen op de erven: donkere vakjes in de witte gevel rond elk punt in raam
HV=[(x,y) for s_,f,x,y,*_ in LE['voet'] if s_=='hoeve']
P0=l2[int(HV[1][1])-45:int(HV[1][1])+8,int(HV[1][0])-60:int(HV[1][0])+60]
SPIEGEL=[]
for x,y in HV:
    p=l2[int(y)-45:int(y)+8,int(x)-60:int(x)+60]
    if p.shape!=P0.shape: sp=1
    else: sp=1 if np.abs(p-P0).mean()<np.abs(p-P0[:,::-1]).mean() else -1
    SPIEGEL.append(sp)
    for dx,dy,bw,bh in ((-28,-16,4,5),(-6,-.5,4,5),(18,-15.5,4,5)):
        cx=x+dx*sp; cy=y+dy; q=slice(int(cy-bh),int(cy+bh+1)),slice(int(cx-bw),int(cx+bw+1)); lb,c=nd.label(l2[q]<.2)
        if not c: print('geen raam',x,y,dx); continue
        # het midden van het venster: niet de inktlijn eromheen
        m=np.zeros(l2.shape,bool); m[int(cy-3):int(cy+4),int(cx-2):int(cx+3)]=True; m&=l2<.35
        nr+=1; ram[m]=nr; pl.append((cx,cy,60))
print('spiegel',SPIEGEL)
print('ramen',nr); json.dump([[round(a,1),round(b,1)] for a,b,_ in pl],open('plek.json','w'))
def groep(n,z): return np.random.default_rng(z).integers(0,3,n+1)
g=groep(nr,5); kl=np.array([[255,214,107],[255,190,82],[255,232,150]])[np.random.default_rng(8).integers(0,3,nr+1)]
for q in range(3):
    m=(ram>0)&(g[ram]==q); o=np.zeros((H2,W2,4),np.uint8); o[...,:3]=kl[ram]; o[...,3]=m*255; Image.fromarray(o).save(f'stukken/ramen{q}.webp',quality=90,method=5,alpha_quality=90)
# ---- goud in de mijn (vroeger ook schuim en sterren in het water)
sch=np.isin(V2,[i for i,t in enumerate(TY) if t=='Manaveld'])&(a2.min(2)>.55)&(h2[...,3]<.5)
sch=nd.binary_erosion(np.isin(V2,[i for i,t in enumerate(TY) if t=='Manaveld']),iterations=9)&sch
rond=np.ones((H2,W2),bool)
for v in VE:
    for x,y in v['sl']+[q for q in LE['steen']]:
        x,y=int(x),int(y); yy,xx=np.ogrid[-30:30,-34:34]; rond[y-30:y+30,x-34:x+34]&=(xx**2/1.2+yy**2)>27**2
sch&=rond&False      # sinds het bloesembos (Q, 30-12) ligt er geen water meer op de manavelden: geen schuim en geen sterren in het water
vlak=nd.zoom(np.random.default_rng(3).random((H2//11+4,W2//30+4)),(11,30),order=3)[:H2,:W2]; vl=np.interp(vlak,np.sort(vlak[::7,::7].ravel()),np.linspace(0,.999,vlak[::7,::7].size))  # vloeiende vlekken, geen blokken
wa=rond&nd.binary_erosion(np.isin(V2,[i for i,t in enumerate(TY) if t=='Manaveld']),iterations=16)&(l2<.4)
ster=[np.zeros((H2,W2),bool) for _ in range(3)]
zet=[];yy,xx=np.nonzero(wa); r3=np.random.default_rng(11)
while len(zet)<0:
    i=r3.integers(len(yy)); x,y=xx[i],yy[i]
    if all((x-a)**2+(y-b)**2>22**2 for a,b in zet): zet.append((x,y))
for i,(x,y) in enumerate(zet):
    s=ster[i%3]; R=[1,1,2,3][i%4]
    for d in range(-R,R+1): s[y,x+d]=1; s[min(H2-1,y+d),x]=1
goud=np.isin(V2,[i for i,t in enumerate(TY) if t=='Mijn'])&(a2[...,0]>.6)&(a2[...,1]>.4)&(a2[...,2]<.35)
for q in range(3):
    o=np.zeros((H2,W2,4),np.uint8); m=sch&(vl*3//1==q); o[m]=[214,236,255,255]; o[ster[q]]=[255,250,226,255]; m=goud&(np.kron(np.random.default_rng(9).random((H2//14+2,W2//14+2)),np.ones((14,14)))[:H2,:W2]*3//1==q); o[m]=[255,206,84,255]
    Image.fromarray(o).save(f'stukken/glim{q}.webp',quality=90,method=5)
# ---- lichtkringen: een veld van 0 tot 1 per soort licht
Y,X=np.mgrid[0:h,0:w].astype(np.float32)
def kring(P,R,plat=.72):
    v=np.zeros((h,w),np.float32); R=R*k
    for x,y in P:
        x,y=x*k,y*k; a,b,c,d=max(0,int(x-R)),min(w,int(x+R)+1),max(0,int(y-R*plat)),min(h,int(y+R*plat)+1)
        if a>=b or c>=d: continue
        q=1-np.hypot(X[c:d,a:b]-x,(Y[c:d,a:b]-y)/plat)/R; v[c:d,a:b]=np.maximum(v[c:d,a:b],q)
    return np.clip(v,0,1)
def trap(v,n=4):                                   # vlakke treden met een ongelijke rand, geen gloed
    q=np.clip(v+ribbel*.16*(v>0),0,1)*n; f=np.floor(q); return np.clip((f+ss(.82,1,q-f))/n,0,1)
hoeve=[(x,y) for s,f,x,y,*_ in LE['voet'] if s=='hoeve']
warm=np.maximum.reduce([trap(kring([(x,y+4) for x,y in hoeve],112)),trap(kring([(x,y+4) for x,y in LE['mijn']],96))])
dicht=np.zeros((h,w),np.float32)
for a,b,g_ in pl[:-36]: dicht[min(h-1,int(b*k)),min(w-1,int(a*k))]+=1
dicht=nd.gaussian_filter(dicht,17*k); dicht/=np.percentile(dicht[dicht>dicht.max()*.05],80); dicht=np.clip(dicht,0,1)
warm=np.maximum(warm,trap(np.clip(dicht,0,1)*.85*ss(0,.1,nd.gaussian_filter(stad.astype(np.float32),2))))
blauw=trap(kring([(x,y+2) for x,y in LE['fakkel']],104)); kern=trap(kring([(x,y-24) for x,y in LE['fakkel']],50,1.25),2)
bl_kern=ss(.2,.6,kern)
# ---- slagschaduw van alles wat omhoog steekt
munt=np.zeros((h,w),bool)       # de bouwplekken liggen ook in de hoge laag, maar het zijn platte munten: geen slagschaduw, en in het donker vangen ze wat maanlicht, zodat je ze kunt blijven tellen
for v in VE:
    for x,y in v['sl']: munt|=np.hypot((X-x*k)/(28*k),(Y-(y+3)*k)/(24*k))<1
LB,NB=nd.label((ha>.5)&~munt); GR=np.bincount(LB.ravel()); OB=nd.find_objects(LB)
def slag(L,zak,groot):
    # elk los ding werpt een schaduw vanaf zijn eigen voet: hoe hoger een punt, hoe verder de schaduw. Steden schuiven alleen opzij
    o=np.zeros((h,w),np.float32); m=(ha>.5)
    for i,ob in enumerate(OB):
        if GR[i+1]<60: continue
        ys,xs=np.nonzero(LB[ob]==i+1); ys=ys+ob[0].start; xs=xs+ob[1].start
        if GR[i+1]>9000*k*k*2:
            for u in np.linspace(0,1,30): xx=np.clip((xs+groot*k*u).astype(int),0,w-1); o[np.clip((ys+groot*k*u*.3*np.sign(groot)).astype(int),0,h-1),xx]=1
            continue
        voet=ys.max()-5*k; z=np.maximum(0,voet-ys)
        for a in np.linspace(0,1,3):
            xx=np.clip((xs+z*L+a).astype(int),0,w-1); yy=np.clip((voet-z*zak+a).astype(int),0,h-1); o[yy,xx]=1
    o=nd.binary_closing(o>0,iterations=2).astype(np.float32); return np.clip(nd.gaussian_filter(o,.7)*(~m),0,1)
# bergen: de donkere kant wordt 's avonds dieper; kleur per uur: licht, schaduw
def kleur(l,s,a,b): u=ss(a,b,lum)[...,None]; return np.array(s,np.float32)*(1-u)+np.array(l,np.float32)*u
def bewaar(naam,D,Dh=None):
    L=np.clip(D/np.maximum(art,.012),0,1); L=np.where(art<.05,np.median(L,axis=(0,1)),L); 
    grond=nd.median_filter(L,(1,1,1)); q=(grond*255).astype(np.uint8)
    Image.fromarray(q).save(f'stukken/licht-{naam}.webp',quality=82,method=5)
    Image.fromarray((np.clip(art*L,0,1)*255).astype(np.uint8)).save(f'proef-{naam}.png')
def tint(a,s): g=a@np.array([.3,.59,.11],np.float32); return a*(1-s)+g[...,None]*s
maan=lambda c,s:np.where(munt[...,None],np.maximum(c,c*(1-s)+art*np.array([.86,.92,1])*s),c)
def maak():
    s=slag(-.9,.35,-30)[...,None]*.42
    bewaar('ochtend',art*kleur((1,.90,.80),(.80,.70,.86),.12,.6)*(1-s*np.array([.9,.8,.55])))
    s=slag(1.15,.4,50)[...,None]*.72
    bewaar('avond',art*kleur((1,.86,.60),(.84,.60,.72),.1,.55)*(1-s*np.array([.75,.85,.6])))
    s=slag(1.1,.3,40)[...,None]*.3; b=tint(art,.18); wm=(warm*.75)[...,None]
    c=b*kleur((.86,.60,.72),(.50,.40,.70),.1,.66)*(1-s); c=c*(1-wm)+art*np.array([1,.80,.52])*wm; bk=(blauw*.35+bl_kern*.65)[...,None]; c=c*(1-bk)+art*np.array([.8,.95,1])*bk
    c=maan(c,.5); bewaar('schemer',c)
    s=slag(-.7,.35,-24)[...,None]*.4; b=tint(art,.35); c=b*kleur((.60,.72,.98),(.34,.42,.74),.12,.72)*(1-s)
    sn=((mn>.6)&berg)[...,None]; c=np.where(sn,art*np.array([.84,.93,1]),c)
    wm=warm[...,None]; c=c*(1-wm)+art*np.array([1,.76,.44])*wm*.98+0
    bk=np.clip(blauw*.55,0,1)[...,None]; c=c*(1-bk)+art*np.array([.62,.90,1])*bk; bk=bl_kern[...,None]; c=c*(1-bk)+art*bk
    c=maan(c,.7); bewaar('nacht',c)
maak()
