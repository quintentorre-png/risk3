import sys,time; t0=time.time()
from grav import *
from kaart import *
from scipy.ndimage import distance_transform_edt as DT, map_coordinates
L_=vlak(); nat,sl=plekken(L_); land=L_>=0
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/K; Y=yy/K
kl=np.full((H,W),-1,np.int8); namen='CDMFW23'
for i,t in enumerate(T): kl[L_==i]=namen.index(t['t'])
# afstand tot de vakgrens en tot de kust
nb=np.zeros((H,W),bool); a=L_; nb[:,1:]|=a[:,1:]!=a[:,:-1]; nb[1:]|=a[1:]!=a[:-1]
DB=DT(~nb).astype(np.float32)/K; DZ=DT(~land).astype(np.float32)/K; DL=DT(land).astype(np.float32)/K
ni=np.zeros((H,W),bool); ni[:,1:]|=(a[:,1:]!=a[:,:-1])&(a[:,1:]>=0)&(a[:,:-1]>=0); ni[1:]|=(a[1:]!=a[:-1])&(a[1:]>=0)&(a[:-1]>=0); DBi=DT(~ni).astype(np.float32)/K
alle=[(i,k,x,y) for i,s in sl.items() for k,(x,y) in enumerate(s)]
DS=np.full((H,W),999,np.float32)              # afstand tot de dichtstbijzijnde bouwplek (ellips)
for _,_,x,y in alle: DS=np.minimum(DS,np.hypot(X-x,(Y-y)*1.35))
rg=np.random.default_rng(12)
# ---------------- hoogte
hg=2.2*noise(H,W,70,1)+1.0*noise(H,W,26,2); hg=np.maximum(hg+3.5,0)*ss(0,14,DL)
def top(i,x,y):   # hoeveel ruimte is er boven deze plek binnen het vak
    c=L_[:int(y*K)+1,int(x*K)][::-1]; w=np.where(c!=i)[0]; return (w[0] if len(w) else len(c))/K
bergen=[]
for i,t in enumerate(T):
    if t['t'] not in 'MW': continue
    m=(L_==i)[::4,::4]; pts=np.argwhere(m)[:,::-1]*4./K; rg.shuffle(pts); gez=[]
    groot=t['t']=='M'
    for x,y in pts:
        d=DB[int(y*K),int(x*K)]; s=min(np.hypot(x-a,(y-b)*1.2) for _,_,a,b in alle)
        if d<(6 if groot else 5) or s<33: continue
        if not groot and np.hypot(x-nat[i][0],y-nat[i][1])<27: continue
        if any(np.hypot(x-a,(y-b)*1.5)<(21 if groot else 15) for a,b,_ in gez): continue
        r=top(i,x,y); h=min(r+2,(40 if groot else 17)*rg.uniform(.7,1.15)); 
        if h<7: continue
        gez.append((x,y,h))
    bergen+= [(i,*g) for g in gez]
rots=np.zeros((H,W),np.float32)
for n_,(i,x,y,h) in enumerate(bergen):
    R=max(15,h*.86); u=int(R*1.5*K); a0,a1=max(0,int(y*K)-u),min(H,int(y*K)+u); b0,b1=max(0,int(x*K)-u),min(W,int(x*K)+u); q=(slice(a0,a1),slice(b0,b1))
    dx,dy=X[q]-x,(Y[q]-y)*1.25; r=np.hypot(dx,dy)/R; an=np.arctan2(dy,dx); f=n_*1.7
    rib=np.abs(np.sin(an*3.5+f+1.3*r))*.55+np.abs(np.sin(an*8+f*2+3*r))*.25
    c=np.clip(1-r*(1+.38*rib),0,1); c=c**1.12
    rots[q]=np.maximum(rots[q],h*c*(L_[q]==i))
bm=np.isin(kl,[2,4]); hg=hg+rots*ss(0,5,DB)*ss(20,34,DS)+bm*3*ss(0,8,DB)
z=kl==1; uw=Y+7*np.sin(X/27+Y/31)+3*np.sin(X/11)+noise(H,W,40,31)*3
duin=((uw/19)%1); duin=np.where(duin<.72,duin/.72,(1-duin)/.28); hg+=z*duin*6.5*ss(2,12,DB)*(.6+.4*np.sin(X/33+np.floor(uw/19)*2))
f=kl==3 
# akkers: lappen met voren in verschillende richtingen
ak=np.zeros((H,W),np.float32); lap=np.zeros((H,W),np.int16); lb=np.full((H,W),99,np.float32); ri=np.zeros((H,W),np.float32)
for i,t in enumerate(T):
    if t['t']!='F': continue
    ys,xs=np.where(L_==i); q=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); m=L_[q]==i
    pts=np.array([(x,y) for x,y in zip(rg.uniform(xs.min(),xs.max(),60)/K,rg.uniform(ys.min(),ys.max(),60)/K)]); k=[]
    for p in pts:
        if all(np.hypot(*(p-o))>30 for o in k): k.append(p)
    k=np.array(k); wx=X[q]+3*np.sin(Y[q]/13); wy=Y[q]+3*np.sin(X[q]/17)
    d=np.stack([np.abs(wx-a)*.85+np.abs(wy-b)*1.15 for a,b in k]); j=d.argmin(0); s=np.sort(d,0)
    lap[q]=np.where(m,j%4+1,lap[q]); lb[q]=np.where(m,(s[1]-s[0])*.5,lb[q]); th=np.array([.3,1.15,-.35,-1.0,.75])[(j*3+i)%5]
    ri[q]=np.where(m,wx*np.sin(th)+wy*np.cos(th),ri[q])
hg+=f*np.clip(np.sin(ri*2*np.pi/6.2),-1,1)*.0
# bronvakken: vijver rond de bron, rivier naar zee langs de grenzen
hof=kl==0
# rivieren
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
q=4; kl4=L_[::q,::q]; DB4=DB[::q,::q]; DS4=DS[::q,::q]; ld4=kl4>=0; h4,w4=kl4.shape
def pad(kost,A,B):
    m=np.isfinite(kost); ids=-np.ones(m.shape,int); ids[m]=np.arange(m.sum()); r=[];c=[];v=[]
    for dy,dx,w in((0,1,1),(1,0,1),(1,1,1.41),(1,-1,1.41)):
        a=ids[:h4-dy,max(0,-dx):w4-max(0,dx)]; b=ids[dy:,max(0,-dx)+dx:w4-max(0,dx)+dx]; k=(a>=0)&(b>=0); ka=kost[:h4-dy,max(0,-dx):w4-max(0,dx)]; kb=kost[dy:,max(0,-dx)+dx:w4-max(0,dx)+dx]
        r.append(a[k]);c.append(b[k]);v.append(w*(ka[k]+kb[k])/2)
    M=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(m.sum(),)*2).tocsr(); pts=np.argwhere(m)
    near=lambda p:np.argmin(((pts-np.array([p[1]*K/q,p[0]*K/q]))**2).sum(1)); s=near(A); D,pr=dijkstra(M,directed=False,indices=s,return_predecessors=True); k=near(B); l=[]
    while k>=0 and k!=s: l.append(pts[k]); k=pr[k]
    l.append(pts[s]); p=np.array(l,float)[::-1,::-1]*q/K
    if len(p)>12: p=np.stack([N.gaussian_filter1d(p[:,j],2.6,mode='nearest') for j in(0,1)],1)
    return p
ruis4=noise(h4,w4,12,41)*.5
kr=np.where(ld4,1.+16*ss(2,9,DBi[::q,::q])+30*(DS4<30)+np.abs(ruis4),np.inf); kr[ld4&(DL[::q,::q]<6)&(DBi[::q,::q]>6)]+=30; kr[np.isin(kl[::q,::q],[2,4])&(DBi[::q,::q]>4)]+=14
def kustpunt(dx,dy): 
    p=np.argwhere(ld4&(DL[::q,::q]<4)&(DBi[::q,::q]<4))[:,::-1]*q/K; return p[np.argmax((p[:,0]-700)*dx+(p[:,1]-452)*dy)]
riv=[]
for i,(dx,dy) in {9:(1,.25),10:(-.75,1),11:(-1,-.25),12:(.55,-1)}.items():
    # zee waar dit bronvak via de grenzen het dichtst bij is
    p=pad(kr,nat[i],kustpunt(dx,dy)); e=[k for k,(x,y) in enumerate(p) if DL[min(H-1,int(y*K)),min(W-1,int(x*K))]<3]; riv.append(p[:(e[0]+1 if e else len(p))])
def streep(ps,wf):
    d=np.full((H,W),99,np.float32); im=Image.new('L',(W,H),0); D=ImageDraw.Draw(im)
    for p in ps: D.line([(x*K,y*K) for x,y in p],fill=255,width=2)
    return DT(np.asarray(im)==0).astype(np.float32)/K
DR=streep(riv,0)+noise(H,W,14,6)*.5
VY=np.full((H,W),99,np.float32)
for i in (9,10,11,12): VY=np.minimum(VY,np.hypot(X-nat[i][0],(Y-nat[i][1])*1.45)-19-1.6*np.sin(3*np.arctan2(Y-nat[i][1],X-nat[i][0])+i))
water=((DR<3.7)|(VY<0))&land
# wegen: van plek naar plek, ook over de grens heen
kw=np.where(ld4,1.+np.abs(ruis4)*1.6+3*(np.isin(kl[::q,::q],[2]))+25*(DR[::q,::q]<4)*0,np.inf); kw+=8*(VY[::q,::q]<5)+5*(rots[::q,::q]>6)
ank={i:(sl[i][0] if sl[i] else nat[i]) for i in range(33)}; ank[0]=nat[0]
wg=[]
for i in range(33):
    for a,b in zip(sl[i],sl[i][1:]): wg.append(pad(kw,a,b))
for a,b in [(0,9),(0,10),(0,11),(0,12),(9,13),(13,3),(9,17),(9,21),(21,25),(17,29),(10,22),(22,26),(10,14),(14,4),(18,14),(11,15),(15,19),(11,23),(23,27),(12,24),(24,28),(12,16),(16,20),(22,7),(24,8),(11,31),(12,32),(10,30),(0,5),(0,6),(0,2),(0,1)]:
    A=min(sl[a] or [nat[a]],key=lambda p:np.hypot(p[0]-ank[b][0],p[1]-ank[b][1])) if a else nat[0]; Bq=min(sl[b] or [nat[b]],key=lambda p:np.hypot(p[0]-A[0],p[1]-A[1])); wg.append(pad(kw,A,Bq))
DW=streep(wg,0)+noise(H,W,10,61)*.25
weg=(DW<2.6)&land&(DS>19)&(VY>1)
hg=hg*(1-.8*np.exp(-(DR/7)**2))*ss(14,26,DS).clip(.12,1); hg[water]=0; hg[~land]=0; hg=G(hg,1.2)
print('hoogte',len(bergen),time.time()-t0)
# ---------------- schuin aanzicht: elke grondrij schuift omhoog met de hoogte
h2=np.round(hg*K*.94).astype(int); src=np.repeat(np.arange(H)[:,None],W,1).astype(np.int32); mx=h2.max(1); ar=np.arange(W)
for y in range(H):
    for d in range(1,mx[y]+1):
        k=h2[y]>=d; 
        if y-d>=0: src[y-d][k]=y
col=np.repeat(ar[None],H,0); pr=lambda a:a[src,col]
gy,gx=np.gradient(G(hg,1.6)*K); 
licht=np.clip(.62-.36*gx/np.sqrt(1+gx**2+gy**2)*1.35-.20*gy/np.sqrt(1+gx**2+gy**2),0,1)   # licht van linksboven
licht=np.clip(licht+.0,0,1)
steil=np.hypot(gx,gy)
# ---------------- kleur (waterverf)
kleur={'C':(.86,.70,.58),'D':(.955,.83,.55),'M':(.70,.68,.70),'F':(.90,.80,.44),'W':(.50,.45,.47),'2':(.70,.77,.52),'3':(.63,.76,.56)}
c=np.zeros((H,W,3),np.float32); c[:]=(.62,.77,.75)
for i,n in enumerate(namen): c[kl==i]=kleur[n]
lk=np.array([(1,1,1),(1.0,.97,.88),(.86,.97,.92),(1.04,1.0,1.1),(.93,.90,.80)],np.float32); c*=lk[lap]
# zachte overgang tussen soorten zodat het één land is
cz=np.stack([G(c[...,j],9) for j in range(3)],-1); mz=G(land.astype(np.float32),9)
bg=np.array([.62,.77,.75],np.float32); cz=(cz-bg*(1-mz[...,None]))/np.maximum(mz,.05)[...,None]
w_=np.exp(-DB/6)[...,None]*.75*land[...,None]; c=c*(1-w_)+cz*w_
c*=1+(noise(H,W,110,51)*.05+noise(H,W,24,52)*.03)[...,None]
rand=np.clip(np.exp(-DB/4.5),0,1)*land; c*=1-rand[...,None]*np.array([.10,.13,.16],np.float32)
nat_=np.clip(np.exp(-np.maximum(VY,0)/7),0,1)*land; c=c*(1-nat_[...,None]*.35)+np.array([.45,.70,.58])*nat_[...,None]*.35
c[weg]=np.array([.93,.86,.69]); c[water]=np.array([.42,.66,.74])
vv=VY<0; c[vv]=(np.array([.30,.62,.80])*(1-np.clip(-VY/19,0,1)[...,None])+np.array([.72,.93,.98])*np.clip(-VY/19,0,1)[...,None])[vv]
sn=(ss(27,40,rots)*.8*(kl==2))[...,None]; c=c*(1-sn)+np.array([.95,.94,.92])*sn
# ---------------- inkt
Tn=np.clip(licht+.34,0,1); Tn=np.where(bm,np.clip(licht*1.25-.02,0,1),Tn)
Tn=np.where(kl==4,Tn*.80,Tn); Tn[water]=1; Tn[~land]=1
rel=pr(hg)*K; T2=pr(Tn.astype(np.float32)); bm2=pr(bm)
i1=lines(G(T2,1.),4.6,64,1.4,cross=True)            # algemeen, schuin
# berghelling: lijnen volgen de helling omlaag
an=np.arctan2(G(gy,2),G(gx,2)+1e-4); ph=pr(((xx*np.cos(.35)+yy*np.sin(.35)*.55)/5.2+hg*K/21).astype(np.float32)); tri=np.abs(ph%1-.5)*2; wd=np.clip((.92-T2)*.85,0,.72)
i2=np.clip((wd-tri)*5.2*.6+.4*(wd>.04),0,1)*(wd>.04)
ink=np.where(bm2,np.maximum(i2,i1*(T2<.42)),i1*.75)
# omtreklijn van elke bergrug
spr=np.zeros((H,W),np.float32); ds=src[:-1]-src[1:]; spr[1:]=np.where(ds<-0,0,0); sprong=np.abs(src[1:].astype(int)-src[:-1]-1); spr[1:]=np.clip((sprong-3)/5,0,1); spr=np.clip(G(spr,.75)*2.4,0,1); ink=np.maximum(ink,spr)
# akkervoren
fv=pr(f&(DS>21)&(lb>1.6)&(DB>3)&~weg); rr=pr(ri); per=np.array([6,4.6,5.4,4.,6.4])[pr(lap)]
fu=np.clip((.24-np.abs((rr/per)%1-.5))*4,0,1); st=np.clip((.30-np.abs((pr(xx/K*1.0+yy/K*.6)/3.1)%1-.5))*5,0,1)
fi=np.where(pr(lap)%2==1,fu,fu*st*1.2)*fv*.72; ink=np.maximum(ink,fi); ink=np.maximum(ink,pr(np.clip(1.2-np.abs(lb-1.0)*1.6,0,1)*f*(DS>21)*(DB>3)*.7))
# zandstippels
rs=np.random.default_rng(5); stp=np.zeros((H,W),np.float32); m=(rs.random((H,W))<.013*(.3+1.2*(1-duin)))&z&(DB>4); stp[m]=1; ink=np.maximum(ink,np.clip(pr(G(stp,.8)*4.2),0,.85))
kam=np.clip(1.3-np.abs(duin-.98)*14,0,1)*z*(DB>7)*(np.sin(X/33+np.floor(uw/19)*2)>-.35); ink=np.maximum(ink,pr(kam)*.62)
# gras
gs=np.zeros((H,W),np.float32); vl=np.isin(kl,[5,6])&(DB>5)&(DS>25)&~weg&~water&(DW>4)&(noise(H,W,42,71)>-.1)
p=np.argwhere(vl&(rs.random((H,W))<.0011)); gi=Image.new('L',(W,H),0); D=ImageDraw.Draw(gi)
for y,x in p:
    y-=h2[y,x]
    for a in (-4,-1,2,5): D.line([(x+a*.7,y),(x+a*1.4,y-7+abs(a))],fill=190,width=1)
ink=np.maximum(ink,np.asarray(gi)/255*.8)
# water en wegranden
ink=np.maximum(ink,np.clip(1.25-np.abs(np.minimum(np.where(land,DR-3.7,99),VY))*1.7,0,1)*land*.95)
rg_=np.clip((.2-np.abs((np.maximum(-VY,0)/4.6)%1-.5))*4,0,1)*(VY<-3)*.55; ink=np.maximum(ink,rg_)
we=np.clip(1-np.abs(DW-2.6)*2.0,0,1)*land*(DS>21)*(VY>1)*(DR>3.7)*((np.sin((X+Y)/3.4)>-.55)); ink=np.maximum(ink,pr(we)*.6)
np.savez('/tmp/land.npz',rots=rots,weg=weg,water=water,DB=DB,DS=DS,DZ=DZ,VY=VY,DW=DW,DR=DR,L=L_,src=src,hg=hg.astype(np.float32),kl=kl)
c2=pr(c)*(.80+.30*pr(licht)*1.0)[...,None]; np.save('/tmp/verf.npy',c2.astype(np.float32)); np.save('/tmp/ink.npy',ink.astype(np.float32))
print('land',time.time()-t0)
o=np.clip(c2,0,1.03)*(1-ink[...,None]*.9)+INK*ink[...,None]*.9; Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save('/tmp/l.jpg',quality=88)
Image.open('/tmp/l.jpg').reduce(2).save('/tmp/l2.jpg',quality=85)
