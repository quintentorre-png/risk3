import sys,time,json; t0=time.time()
from grav import *
from kaart import *
import cv2
from skimage.graph import MCP_Geometric
from scipy.ndimage import distance_transform_edt as DT
L_=vlak(); nat,sl=plekken(L_)
for i in (29,30,31,32): nat[i]=(nat[i][0],nat[i][1]-8)
nat[0]=(nat[0][0]+7,nat[0][1]-3)
land=L_>=0
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/K; Y=yy/K
namen='CDMFW23'; kl=np.full((H,W),-1,np.int8)
for i,t in enumerate(T): kl[L_==i]=namen.index(t['t'])
nb=np.zeros((H,W),bool); a=L_; nb[:,1:]|=a[:,1:]!=a[:,:-1]; nb[1:]|=a[1:]!=a[:-1]
DB=DT(~nb).astype(np.float32)/K; DL=DT(land).astype(np.float32)/K; DZ=DT(~land).astype(np.float32)/K
alle=[(x,y) for s in sl.values() for x,y in s]
DS=np.full((H,W),999,np.float32)
for x,y in alle: DS=np.minimum(DS,np.hypot(X-x,(Y-y)*1.4))
DN=np.full((H,W),999,np.float32)
for i,(x,y) in nat.items():
    if T[i]['t'] in 'CDFW3': DN=np.minimum(DN,np.hypot(X-x,(Y-y+10)*1.0)-{'C':30,'D':10,'F':17,'W':15,'3':10}[T[i]['t']])
rg=np.random.default_rng(7); BASE=8.
# ---- legers: vrije plek per vak
def rijen(n):
    s=['ruiter']*(n//5)+['leger']*(n%5); return s
br={'ruiter':31,'leger':21}
pos={}; DA=np.full((H,W),999,np.float32)
q=8; gy_,gx_=np.mgrid[0:H:q,0:W:q]
for i,n in legers.items():
    st=rijen(n); opt=[]
    for nr in ((1,) if len(st)<3 else (1,2)):
        r=[st] if nr==1 else [st[:len(st)//2],st[len(st)//2:]]
        w=max(sum(br[k] for k in z) for z in r); h=(nr-1)*21
        m=(L_[::q,::q]==i); p=np.argwhere(m)*q
        best=None; sc=np.full(len(p),99.)
        for dx in np.linspace(-w/2+7,w/2-7,5):
            for dy in ((0,-24) if nr==1 else (0,-22,-44)):
                a=np.clip(p[:,0]+dy*K,0,H-1).astype(int); b=np.clip(p[:,1]+int(dx*K),0,W-1).astype(int)
                bi=np.where(L_[a,b]==i,DB[a,b],-DB[a,b]); vrij=np.minimum(DS[a,b]-21,DN[a,b]-6)*1.0
                if dy: sc=np.minimum(sc,np.minimum(bi+6,vrij+7))
                else: sc=np.minimum(sc,np.minimum(bi-3,vrij))
        j=sc.argmax(); opt.append((sc[j]-(3 if nr==2 else 0),p[j][1]/K,p[j][0]/K,r))
    s,x,y,r=max(opt,key=lambda o:o[0]); u=[]
    for ri,z in enumerate(r):
        w=sum(br[k] for k in z); cx=x-w/2; yb=y-(len(r)-1-ri)*21
        for k in z: u.append((k,round(cx+br[k]/2,1),round(yb-BASE*.94,1))); DA=np.minimum(DA,np.hypot(X-cx-br[k]/2,(Y-yb+8))); cx+=br[k]
    pos[i]=u; print(i,T[i]['t'],n,'ruimte',round(float(s),1))
# ---- wegen
ld4=land[::4,::4]; ko=np.where(ld4,1+np.abs(noise(H//4,W//4,10,41))*1.2+4*(kl[::4,::4]==2)+3*(DA[::4,::4]<16)+5*(DN[::4,::4]<8),-1)
def weg(A,Bq):
    m=MCP_Geometric(ko); m.find_costs([(int(A[1]*K/4),int(A[0]*K/4))]); p=np.array(m.traceback((int(Bq[1]*K/4),int(Bq[0]*K/4))),float)[:,::-1]*4/K
    return np.stack([N.gaussian_filter1d(p[:,j],3,mode='nearest') for j in (0,1)],1) if len(p)>8 else p
an={i:(sl[i][0] if sl[i] else nat[i]) for i in range(33)}
wg=[weg(a,b) for i in range(33) for a,b in zip(sl[i],sl[i][1:])]
hoofdweg=[]
for a,b in [(0,9),(0,10),(0,11),(0,12),(9,13),(13,3),(9,17),(9,21),(21,25),(21,29),(10,22),(22,26),(10,14),(14,4),(18,14),(11,15),(15,19),(11,23),(23,27),(12,24),(24,28),(12,16),(16,20),(22,7),(24,8),(11,31),(24,32),(10,30),(0,5),(0,6),(0,2),(9,1)]:
    A=min(sl[a] or [nat[a]],key=lambda p:np.hypot(p[0]-an[b][0],p[1]-an[b][1])); Bq=min(sl[b] or [nat[b]],key=lambda p:np.hypot(p[0]-A[0],p[1]-A[1])); wg.append(weg(A,Bq))
im=Image.new('L',(W,H),0); D=ImageDraw.Draw(im)
for p in wg: D.line([(x*K,y*K) for x,y in p],fill=255,width=2)
DW=DT(np.asarray(im)==0).astype(np.float32)/K+noise(H,W,12,61)*.35
# ---- vijvers bij de bron
VY=np.full((H,W),99,np.float32)
for i in (9,10,11,12):
    x,y=nat[i]; t_=np.arctan2((Y-y)*1.5,X-x); VY=np.minimum(VY,np.hypot(X-x,(Y-y)*1.5)-32-4*np.sin(3*t_+i)-2.4*np.sin(5*t_+2*i))
VY=np.maximum(VY,24-DS); water=(VY<0)&land; weg_=(DW<2.7)&land&(DS>18)&(VY>1)&(kl!=0)
# ---- hoogte
def ridge(s,sd,o=5):
    wx=noise(H,W,s*1.1,sd+50)*s*.35; wy=noise(H,W,s*1.1,sd+51)*s*.35; r=np.zeros((H,W),np.float32); g=1.; amp=.55
    for k in range(o):
        n=noise(H,W,s/1.95**k,sd+k); n=cv2.remap(n,xx+wx,yy+wy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        v=np.clip(1-np.abs(n)*1.25,0,1)**1.8*g; r+=v*amp; g=np.clip(v*1.7,0,1); amp*=.55
    return r
r1=ridge(92,3); r2=ridge(50,23)
hg=(1.6*noise(H,W,60,1)+.8*noise(H,W,22,2))*ss(3,16,DB)
# afstand naar de bovenrand van het vak, zodat bergen niet over andere vakken vallen
up_=np.zeros((H,W),np.float32); run=np.zeros(W,np.float32)
for y in range(H):
    s=(L_[y]==L_[y-1])&land[y] if y else np.zeros(W,bool); run=np.where(s,run+1,0); up_[y]=run/K
vr=ss(17,40,DS)*ss(8,24,DA)
kop=np.zeros((H,W),np.float32)
for i,t in enumerate(T):
    if t['t']!='M': continue
    p=np.argwhere(L_[::8,::8]==i)*4.; gez=[]
    for y,x in p[rg.permutation(len(p))]:
        a=(int(y*K),int(x*K)); h=min(up_[a]*.95+4,54*rg.uniform(.7,1.1),DB[a]*2.1)
        if h<15 or DS[a]<27 or DA[a]<13 or any(np.hypot(x-u,(y-v)*1.4)<21 for u,v in gez): continue
        if any(abs(x-u)<17+h*.5 and 0<y-v<h+13 for u,v in alle): h=min(h,16)
        gez.append((x,y)); R=max(16,h*.72); dx,dy=X-x,(Y-y)*1.25; q_=np.hypot(dx,dy)/R; an_=np.arctan2(dy,dx)
        rib=np.abs(np.sin(an_*2.5+x+1.5*q_))*.5+np.abs(np.sin(an_*5.5+y+3*q_))*.28; kop=np.maximum(kop,h*np.clip(1-q_*(1+.42*rib),0,1)**1.1*(L_==i))
berg=np.maximum(kop,(7+20*r1)*ss(0,20,DB)*vr)+7*r2*ss(5,20,DB)*vr; berg=np.minimum(np.minimum(berg,np.maximum(up_*.80,0)),np.maximum(DS-18,0)*.85); hg+=(kl==2)*berg
rot=(6+30*r2)*ss(0,12,DB)*(.25+.75*vr)
for i,t in enumerate(T):
    if t['t']=='W': x,y=nat[i]; rot=np.maximum(rot,(L_==i)*(34*np.exp(-(((X-x)/27)**4+((Y-y+4)/15)**4))+8*r2)*ss(0,10,DB))
rot=np.minimum(rot,up_*.8); hg+=(kl==4)*rot
z=kl==1; uw=.72*Y+.25*X+12*np.sin(X/38+Y/45)+4*np.sin(X/15)+noise(H,W,60,31)*6; per=15+0*X
du=(uw/21)%1; du=np.where(du<.7,du/.7,(1-du)/.3); hg+=z*du*5.2*ss(2,14,DB)*(.35+.65*vr)*(DN>4)
hg+=(kl==5)*np.maximum(noise(H,W,46,77),0)*7*ss(3,18,DB)*vr
hg=hg*(DS>18)+0; hg*=(1-.85*np.exp(-(DW/5)**2)); hg[water]=-1.5; hg=np.where(land,np.maximum(hg,-1.5)+BASE,0)
hg=np.where(land,G(hg,1.),0)
hg=np.where(land&(DL>1.5),hg,np.where(land,BASE,0))
print('hoogte',round(time.time()-t0,1))
# ---- akkers
ri=np.zeros((H,W),np.float32); lap=np.zeros((H,W),np.int16); lb=np.full((H,W),99,np.float32)
for i,t in enumerate(T):
    if t['t']!='F': continue
    ys,xs=np.where(L_==i); s=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); m=L_[s]==i; k=[]
    for p in zip(rg.uniform(xs.min(),xs.max(),90)/K,rg.uniform(ys.min(),ys.max(),90)/K):
        if all(np.hypot(p[0]-o[0],(p[1]-o[1])*1.3)>31 for o in k): k.append(p)
    wx=X[s]+4*np.sin(Y[s]/15); wy=Y[s]+4*np.sin(X[s]/19); d=np.stack([np.hypot(wx-a,(wy-b)*1.3) for a,b in k]); j=d.argmin(0); o=np.sort(d,0)
    lap[s]=np.where(m,j%4+1,lap[s]); lb[s]=np.where(m,(o[1]-o[0])*.5,lb[s]); th=np.array([.5,1.2,-.4,-1.05,.05])[(j*3+i)%5]; ri[s]=np.where(m,wx*np.sin(th)+wy*np.cos(th),ri[s])
# ---- kleur
kleur={'C':(.42,.27,.24),'D':(.73,.55,.385),'M':(.47,.46,.56),'F':(.70,.52,.19),'W':(.255,.235,.275),'2':(.33,.37,.17),'3':(.17,.275,.215)}
c=np.zeros((H,W,3),np.float32)
for i,n in enumerate(namen): c[kl==i]=kleur[n]
lk=np.array([(1,1,1),(1.08,1.02,.9),(.80,.86,.80),(.74,.68,.66),(1.12,1.12,1.25)],np.float32); c*=lk[lap]
fv=(kl==3)&(DS>20)&(DB>3)
voor=np.sin(ri*2*np.pi/5.)*.5+.5; c*=1-(fv*(1-voor)*.38)[...,None]; hg+=fv*voor*1.1
c*=1-(fv*np.clip(1.6-lb,0,1)*.55)[...,None]
c*=(1+noise(H,W,90,51)*.06+noise(H,W,20,52)*.055+noise(H,W,6,53)*.04)[...,None]
gr=np.clip(noise(H,W,34,55),-1,1)[...,None]*(kl==5)[...,None]; c=c*(1+gr*.16)+gr*np.array([.035,.012,-.01])
sn=ss(34,50,hg+noise(H,W,8,58)*3)*(kl==2); c=c*(1-sn[...,None])+np.array([.93,.84,.82])*sn[...,None]
voetb=np.exp(-np.maximum(VY,0)/9)*(kl==6); c=c*(1-.45*voetb[...,None])+np.array([.10,.55,.58])*.45*voetb[...,None]
c[weg_]=np.array([.60,.46,.32])*(1+.1*noise(H,W,5,91)[weg_][:,None])
rn=np.clip(1-np.abs(DW-3.1)/.8,0,1)*land*(DS>18)*(kl!=0)*(VY>1); c*=1-.35*rn[...,None]
if True: # straten in de hoofdstad
    m=kl==0; sx=np.abs(((X*.92+Y*.4)/13)%1-.5); sy_=np.abs(((Y*.92-X*.4)/9)%1-.5); st=np.maximum(sx,sy_); c[m]*=(1-.35*ss(.44,.49,st)[m])[:,None]
d=np.clip(-VY/26,0,1)[...,None]; wk=np.array([.05,.27,.42])*(1-d)+np.array([.16,.56,.70])*d; wk=wk*(1+.12*np.sin(Y*1.5+2*np.sin(X/7))[...,None]); c=np.where(water[...,None],wk,c)
c*=1-(np.clip(1-np.abs(VY-.6)/1.3,0,1)*land*.55)[...,None]
# bouwplekken: vloer van lichte steen met een vergulde krans
pl=DS<17.5; ang=np.zeros((H,W),np.float32)
for x,y in alle:
    m=np.hypot(X-x,(Y-y)*1.4)<24; ang[m]=np.arctan2((Y-y)*1.4,X-x)[m]
ring=np.where(DS<9,np.abs((ang/(2*np.pi)*8)%1-.5),np.abs((ang/(2*np.pi)*14+.5)%1-.5)); voeg=np.maximum(ss(.45,.49,ring),np.maximum(1-np.abs(DS-9)/.6,0)).clip(0,1)*(DS>2.5)
st=np.array([.64,.565,.49])*(1+noise(H,W,9,95)*.05-.32*voeg)[...,None]; st=st*.80+c*.0+st*c/np.maximum(c.mean(-1,keepdims=True),.1)*.20
c=np.where(pl[...,None],st,c)
kr=(DS>=15.2)&(DS<18.8)
# ---- licht, vanuit rechtsboven
hz=hg.copy(); hz+=np.where(kr,1.6*np.clip(1-np.abs(DS-17)/1.4,0,1),0)
gy,gx=np.gradient(G(hz,1.2)*K); nl=np.sqrt(1+gx**2+gy**2); l=np.array([-.62,-.40,.67]); l/=np.linalg.norm(l)
sh=np.clip((-gx*l[0]-gy*l[1]+l[2])/nl,0,1)/l[2]
kst=np.ones((H,W),np.float32); lxy=np.hypot(l[0],l[1])
for s in range(3,90,4):
    dx=int(round(l[0]/lxy*s)); dy=int(round(l[1]/lxy*s)); o=np.full((H,W),0,np.float32)
    o[-dy:,-dx:]=hg[:H+dy,:W+dx]; kst=np.minimum(kst,np.clip(1-(o*K-hg*K-s*l[2]/lxy)/5,0,1))
kst=G(kst,1.5)
dag=1-.22*np.clip(np.hypot((X-720)/560,(Y-570)/470),0,1.2)**2
warm=np.array([1.06,.94,.78]); koel=np.array([.36,.33,.45])*np.where(kl==2,1.35,1.)[...,None]
lic=(sh*(.25+.75*kst))[...,None]*warm*.72+koel*(.75+.25*kst[...,None])
c=c*lic*dag[...,None]*1.12
gl=np.exp(-(np.hypot(X-nat[0][0],(Y-nat[0][1])*1.2)/75)**2)[...,None]*(land)[...,None]; c=c+c*gl*np.array([.7,.42,.1])
for i in (9,10,11,12): c+=c*np.exp(-(np.hypot(X-nat[i][0],(Y-nat[i][1])*1.3)/40)**2)[...,None]*np.array([.0,.35,.6])
# vergulde krans
g=(.55+.75*np.clip((sh-.75)*1.6,-.6,1))[...,None]; c=np.where(kr[...,None],np.array([1.1,.80,.27])*g,c); c*=1-(np.clip(1-np.abs(DS-19.6)/1.6,0,1)*.55)[...,None]
# ---- schuin aanzicht
h2=np.round(hg*K*.94).astype(int); src=np.repeat(np.arange(H)[:,None],W,1).astype(np.int32); mx=h2.max(1)
for y in range(H):
    for d in range(1,mx[y]+1):
        k=h2[y]>=d
        if y-d>=0: src[y-d][k]=y
col=np.repeat(np.arange(W)[None],H,0); pr=lambda a:a[src,col]
C=pr(c); La=pr(land); Lb=pr(L_)
# klif aan de zuidkust
rep=np.zeros((H,W),np.float32); r=np.zeros(W,np.float32)
for y in range(H-1,-1,-1): r=np.where(src[y]==(src[y+1] if y<H-1 else -1),r+1,0); rep[y]=r
klif=La&(rep>0)&(pr(DL)<1.2); C=np.where(klif[...,None],np.array([.20,.135,.13])*(1.25+.5*noise(H,W,5,120)[...,None])*(1.2-.05*rep[...,None]).clip(.4,1.2),C)
np.savez('/tmp/bo_land.npz',C=C.astype(np.float32),La=La,Lb=Lb,src=src,DB=DB,DS=DS,DA=DA,DN=DN,DW=DW,VY=VY,kl=kl,hg=hg.astype(np.float32),L=L_,sh=(sh*kst).astype(np.float32))
import pickle; pickle.dump(dict(nat=nat,sl=sl,pos=pos,wg=wg),open('/tmp/bo.pkl','wb'))
Image.fromarray((np.clip(C,0,1)**(1/1.0)*255).astype(np.uint8)).reduce(2).save('/tmp/bl.jpg',quality=88); print('klaar',round(time.time()-t0,1))
