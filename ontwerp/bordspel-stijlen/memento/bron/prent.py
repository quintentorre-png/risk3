import time; t0=time.time()
from grav import *
from kaart import *
from scipy.ndimage import distance_transform_edt as DT
z=np.load('/tmp/land.npz'); L_=z['L']; DB,DS,DZ,VY,DW,DR=[z[k] for k in('DB','DS','DZ','VY','DW','DR')]; src=z['src']; hg=z['hg']; nat,sl=plekken(L_)
land=L_>=0; ar=np.repeat(np.arange(W)[None],H,0); pr=lambda a:a[src,ar]; landz=pr(land)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/K; Y=yy/K
pap=np.ones((H,W,1),np.float32)*PAP.astype(np.float32)*(1+(noise(H,W,260,1)*.02+noise(H,W,50,2)*.010+noise(H,W,5,3)*.012)[...,None])
doek=pap.copy()
def verf(m,kl): 
    global doek; doek=doek*(1-m.clip(0,1)[...,None]*(1-np.array(kl,np.float32)))
def inkt(m,k=.92,kl=INK):
    global doek; a=np.clip(m,0,1)[...,None]*k; doek=doek*(1-a)+np.array(kl,np.float32)*a
wet=noise(H,W,90,11)*.10+noise(H,W,14,12)*.05
verf(.34+.55*np.exp(-DZ/20)+wet,(.55,.75,.76))
# zee: golflijnen langs de kust en rustige rimpels
lk=13+8*np.sin(Y*1.9)+5*np.sin(Y*.83+X/50); ph=(Y+.8*np.sin(X/9))/3.1; inkt(np.clip((.34-np.abs(ph%1-.5))*5,0,1)*np.clip((lk-DZ)/3,0,1)*~land,.7)
for k in (24,34,46): inkt(np.clip((1.0-np.abs(DZ+1.6*np.sin(X/14+Y/19+k)-k)*1.1),0,1)*(np.sin(X/21+Y/16+k)>-.35),.42)
g=np.clip((.2-np.abs((((Y+1.8*np.sin(X/6))/13)%1)-.5)*2)*4,0,1)*(np.sin(X/25+np.floor(Y/13)*2.4)>.45); inkt(g*(DZ>54),.42)
rl=np.zeros((H,W),np.float32)
for cx,cy in ((700,452),(60,560),(1340,560),(700,20),(700,880)):
    a=np.arctan2(Y-cy,X-cx); q=np.hypot(Y-cy,X-cx); k=np.pi/16; da=np.abs((a/k+.5)%1-.5)*k*q; rl=np.maximum(rl,np.clip(.85-da*2,0,1))
inkt(rl*(DZ>4),.2)
# het land
v=np.load('/tmp/verf.npy'); i_=np.load('/tmp/ink.npy'); gr=noise(H,W,3,9); m=landz[...,None]
d2=np.clip(v*(.90+wet[...,None]),0,1.02)*.86+pap*.14*v; k=np.clip(i_*(1-.18*np.clip(gr,-1,1)),0,1)[...,None]*.92
doek=np.where(m,d2*(1-k)+INK.astype(np.float32)*k,doek); print('land',time.time()-t0)
# kustlijn, dubbel
dk=np.where(landz,DT(landz),DT(~landz))/K; inkt(np.clip(2.1-dk*1.15,0,1),.96)
# grenzen: lichte strook met inktlijn, op de grond en dus soms achter een helling langs
nb=np.zeros((H,W),bool); nb[:,1:]|=(L_[:,1:]!=L_[:,:-1])&land[:,1:]&land[:,:-1]; nb[1:]|=(L_[1:]!=L_[:-1])&land[1:]&land[:-1]
def opgrond(b):   # punten op de grond naar de prent
    o=np.zeros((H,W),bool); y,x=np.where(b); o[np.clip(y-np.round(hg[y,x]*K*.94).astype(int),0,H-1),x]=1; return o
DG=DT(~opgrond(nb))/K; ri_=pr(DR)<4.6
h=np.clip(2.9-DG,0,1)*landz*~ri_; doek=doek*(1-h[...,None]*.9)+np.array([.985,.945,.82],np.float32)*h[...,None]*.9
inkt(np.clip((.75-np.abs(DG-2.9))*1.8,0,1)*landz*~ri_,.62); inkt(np.clip(1.25-DG*1.2,0,1)*landz*~ri_,.9)
# ---- prentjes in het land, op diepte gesorteerd
def alph(n):
    a=np.asarray(Image.open(f'src/{n}.png').convert('RGBA')).astype(np.float32)/255; return a[...,:3]*a[...,3:]+PAP.astype(np.float32)*(1-a[...,3:]),a[...,3]
def spr(n,w,pitch=3.,crop=None,sat=.7,g=.75,lo=.72,mix=.2,weg=None,**kw):
    a,al=alph(n); al=al.copy()
    if weg: weg(al)
    if crop: a=a[crop[1]:crop[3],crop[0]:crop[2]]; al=al[crop[1]:crop[3],crop[0]:crop[2]]
    w=int(w*K); h=int(w*a.shape[0]/a.shape[1]); r,_,_=grav(a,w,h,pitch,sat=sat,g=g,lo=lo,mix=mix,**kw); M=ss(.34,.62,up((al>.5).astype(np.float32),w,h,.8)); return r,M
def plak(sm,x,y,flip=False,k=1.,schaduw=True):
    "x,y = voet van het prentje"
    global doek; rgb,m=sm
    if flip: rgb,m=rgb[:,::-1],m[:,::-1]
    hh,ww=m.shape; u=np.linspace(-1,1,ww)[None]; voet_=(1-.16*u*u)*hh+1.2*np.sin(np.arange(ww)*.35)[None]; m=m*np.clip((voet_-np.arange(hh)[:,None])/3,0,1)
    h,w=m.shape; x0=int(x*K-w/2); y0=int(y*K-h); a0,b0=max(0,-y0),max(0,-x0); a1=min(h,H-y0); b1=min(w,W-x0); s=doek[y0+a0:y0+a1,x0+b0:x0+b1]; q=m[a0:a1,b0:b1,None]*k; s[:]=s*(1-q)+rgb[a0:a1,b0:b1]*q
def uitsn(x0,y0,x1,y1): 
    def f(al): al[y0:y1,x0:x1]=0
    return f
def ribw(al): al[:62,:78]=0; al[:62,186:]=0
S_={'eik':[spr('eik',w,2.7,sat=.6,mix=.14,sm=.9) for w in (40,34,29)],'cip':[spr('cipres',w,2.7,sat=.8,g=.72,lo=.72,sm=.9,floor=.10,crop=(16,18,142,142)) for w in (37,31)],
 'molen':spr('molen',60,2.7,sm=.9,weg=uitsn(0,45,52,72),crop=(12,8,152,136)),'kapel':spr('kapel',44,2.7,sm=.8,sat=.35,lo=.85,crop=(20,2,142,148)),'rib':spr('rib',64,2.8,sm=.8,weg=ribw,crop=(22,12,212,144)),
 'grot':spr('grot',74,2.7,crop=(2,6,190,158),sat=.55),'hof':spr('hof',124,2.6,crop=(0,0,256,176),sat=.9,sm=.7),'schedel':spr('woestijn',30,2.6,sat=.4,crop=(8,18,164,150)) if 0 else None}
dingen=[]; rg=np.random.default_rng(4); vol=[]
def zet(n,x,y,w,flip=False,v=0): dingen.append((y,n,v,x,flip)); vol.append((x,y-w*.3,w*.5))
for i,t in enumerate(T):
    if t['t']=='F': zet('molen',nat[i][0],nat[i][1]+18,56,nat[i][0]>700)
    if t['t']=='W': zet('grot',nat[i][0],nat[i][1]+24,74)
    if t['t']=='D':
        y,x=np.where(L_==i); zet('rib',x.mean()/K,y.mean()/K+16,58,x.mean()/K>700)
y,x=np.where(L_==0); hx,hy=nat[0]; zet('hof',hx+9,hy+36,124)
# boomgroepen: bij grenzen en in de vlaktes, nooit op plek, weg of water
kl=np.array(['CDMFW23'.index(t['t']) for t in T]); kk=np.where(land,kl[np.clip(L_,0,32)],-1)
pts=np.argwhere(np.isin(kk,[5,6])[::6,::6])*6; rg.shuffle(pts); n_=0; kap=0
for y,x in pts:
    if DB[y,x]<8 or DS[y,x]<35 or DW[y,x]<8 or DR[y,x]<11 or VY[y,x]<19 or DZ.shape is None: continue
    px,py=x/K,y/K
    if DB[y,x]>19 and rg.random()<.93: continue
    if any(np.hypot(px-a,(py-b)*1.3)<r+14 for a,b,r in vol): continue
    if any(L_[min(max(y+int(o*K),0),H-1),x]!=L_[y,x] for o in (9,-13)) and rg.random()<.8: continue
    u=rg.random(); 
    if u<.66: zet('eik',px,py+10,28,rg.random()<.5,rg.integers(3))
    elif u<.95 or kap>=5: zet('cip',px,py+11,26,rg.random()<.5,rg.integers(2))
    else: zet('kapel',px,py+15,36,rg.random()<.5); kap+=1
    n_+=1
def huis(D,x,y,s,f,rg):
    x*=K;y*=K;s*=K;w=s*(1 if f else .62);I=(46,33,27);mu=(238,222,184);dk=[(176,78,62),(158,66,56),(190,98,70)][rg.integers(3)]
    D.polygon([(x-w,y),(x-w,y-s*.62),(x+w,y-s*.62),(x+w,y)],fill=mu,outline=I); D.polygon([(x-w-2,y-s*.55),(x-w*.62,y-s*1.25),(x+w*.62,y-s*1.25),(x+w+2,y-s*.55)] if f else [(x-w-2,y-s*.55),(x,y-s*1.5),(x+w+2,y-s*.55)],fill=dk,outline=I,width=2)
    D.line([(x+w*.5,y-s*.55),(x+w*.5,y)],fill=I); D.rectangle([x-w*.2,y-s*.34,x+w*.12,y],fill=I)
    for k in range(3): D.line([(x+w*(.2+.25*k),y-s*1.1),(x+w*(.35+.25*k),y-s*.6)],fill=I)
def stad():
    global doek
    im=Image.fromarray((doek.clip(0,1)*255).astype(np.uint8)); D=ImageDraw.Draw(im); ps=PAD[0]; cx,cy=nat[0]; rg=np.random.default_rng(8)
    y0,y1=min(p[1] for p in ps),max(p[1] for p in ps); x0,x1=min(p[0] for p in ps),max(p[0] for p in ps); r=0; y=y0+15
    while y<y1-6:
        x=x0+(r%2)*8
        while x<x1:
            u,v=int((y-3)*K),int(x*K)
            if L_[u,v]==0 and DB[u,v]>11 and DS[u,v]>30 and DW[u,v]>5.5 and not(abs(x-cx-9)<62 and cy-48<y<cy+46): huis(D,x+rg.uniform(-2,2),y+rg.uniform(-1.5,1.5),rg.uniform(7,9),rg.random()<.6,rg)
            x+=16.5
        y+=14; r+=1
    # muur
    q=[(x*K,(y-1)*K) for x,y in ps]; q.append(q[0]); D.line(q,fill=(46,33,27),width=19,joint='curve'); D.line(q,fill=(233,216,176),width=14,joint='curve')
    s=np.array(q); d=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T))]; at=lambda t:(np.interp(t,d,s[:,0]),np.interp(t,d,s[:,1]))
    for t in np.arange(0,d[-1],9):
        (a,b),(c,e)=at(t),at(min(t+1,d[-1])); n=np.array([e-b,-(c-a)]); n=n/(np.hypot(*n)+1e-6)*7; D.line([(a-n[0],b-n[1]),(a+n[0]*.1,b+n[1]*.1)],fill=(46,33,27),width=2)
    D.line(q,fill=(46,33,27),width=2)
    n=int(d[-1]/(62*K)); I=(46,33,27)
    for a,b in sorted((at(d[-1]*k/n) for k in range(n)),key=lambda p:p[1]):
        D.rectangle([a-11,b-16,a+11,b+12],fill=(238,222,184),outline=I,width=2); [D.line([(a+k,b-14),(a+k,b+10)],fill=I) for k in (3,6,8)]; D.polygon([(a-15,b-15),(a,b-40),(a+15,b-15)],fill=(170,74,60),outline=I,width=2); D.line([(a+4,b-31),(a+8,b-17)],fill=I)
    doek=np.asarray(im).astype(np.float32)/255
stad()
def grond(x,y): return y-hg[min(H-1,int(y*K)),int(x*K)]*.94
for y,n,v,x,f in sorted(dingen,key=lambda q:q[0]): 
    s=S_[n]; plak(s[v] if isinstance(s,list) else s,x,grond(x,min(y,BH-2)) if n not in('hof','grot') else y,f)
print('bomen',n_,time.time()-t0)
def figuur(sm,x,y,sch=(4,4)):
    rgb,m=sm; h,w=m.shape; s=np.zeros((H,W),np.float32); x0,y0=int(x*K-w/2)+sch[0]*K,int(y*K-h/2)+sch[1]*K; a0,b0=max(0,-y0),max(0,-x0); a1=min(h,H-y0); b1=min(w,W-x0); s[y0+a0:y0+a1,x0+b0:x0+b1]=m[a0:a1,b0:b1]
    inkt(np.clip((.33-np.abs(((X-Y)*.707/3%1)-.5))*5,0,1)*s,.7); global doek; x0-=sch[0]*K; y0-=sch[1]*K; a0,b0=max(0,-y0),max(0,-x0); a1=min(h,H-y0); b1=min(w,W-x0); q=m[a0:a1,b0:b1,None]; d=doek[y0+a0:y0+a1,x0+b0:x0+b1]; d[:]=d*(1-q)+rgb[a0:a1,b0:b1]*q
def fig(n,w,pitch,rand,crop=None,mask=None,tol=.13,minhole=60,half=0,**kw):
    a=load(f'src/{n}.png'); a=a if not crop else a[crop[1]:crop[3],crop[0]:crop[2]]; m=mask(a) if mask else mask_bg(a,tol,minhole=minhole); w=int(w*K); h=int(w*a.shape[0]/a.shape[1]); r,_,_=grav(a,w,h,pitch,**kw); M=ss(*rand,up(m.astype(np.float32),w,h,.9))
    if half: c=int(w*half); n_=min(c,w-c); r=np.concatenate([r[:,c-n_:c],r[:,c-n_:c][:,::-1]],1); M=np.concatenate([M[:,c-n_:c],M[:,c-n_:c][:,::-1]],1)
    return r,M
sp_=lambda q:(q[0][:,::-1],q[1][:,::-1])
def skm(a):
    m=mask_bg(a,.10,minhole=25); y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]; return m|(((x-187)/23.5)**2+((y-34)/30)**2<1)|((np.abs(x-187)<16)&(y>40)&(y<78))
sk=fig('skelet2',205,3.7,(.52,.78),mask=skm,sat=.8,g=.62,lo=.8); figuur(sk,112,706); figuur(sp_(sk),1288,706)
wi=fig('wind',158,3.7,(.5,.75),crop=(30,10,226,226),sat=.75,g=.62,lo=.8); figuur(wi,96,98); figuur(sp_(wi),1304,98)
figuur(fig('uur',118,3.3,(.5,.75),crop=(314,46,610,350),tol=.10,sat=1.,g=.7,lo=.8,minhole=9999,half=.505),592,64)
figuur(spr('slang',150,3.3,crop=(28,10,206,150),sm=.8),1122,700,(2,2))
# lijst van het bord
e=np.minimum(np.minimum(X,BW-X),np.minimum(Y,BH-Y)); b_=e<11; doek[b_]=(pap*np.array([.93,.86,.72]))[b_]
t_=np.where((X<11)|(X>BW-11),Y,X); inkt(((t_/9)%2<1)*(e>3.6)*(e<7.4),.92); 
for o_,w_ in ((3.4,1.2),(7.7,1.2),(11,1.8)): inkt(np.clip((w_*.5+.35-np.abs(e-o_))*2,0,1),.95)
# ---- bouwplekken: ronde stenen fundering in de grond
import json
uitsl={}
for i,s in sl.items():
    o=[]
    for k,(x,y) in enumerate(s):
        gy=float(grond(x,y)); a0,a1,b0,b1=int((gy-24)*K),int((gy+24)*K),int((x-28)*K),int((x+28)*K); q=(slice(a0,a1),slice(b0,b1)); r=np.hypot(X[q]-x,(Y[q]-gy)*1.42); an=np.arctan2((Y[q]-gy)*1.42,X[q]-x)
        d=doek[q]; vl=np.clip((21-r)*2,0,1)[...,None]; ring=(r>15.5)&(r<20.5); st=np.clip(1.15-np.abs(((an/(2*np.pi)*18)%1)-.5)*2*3.4*r/20+1.4*0,0,1)
        kv=np.where(ring[...,None],np.array([.93,.90,.82]),np.array([.965,.915,.77])); kv=kv*(1-.10*(np.sin(X[q]*1.9+Y[q]*2.7)>.6)*(r<15))[...,None]; d=d*(1-vl)+kv*vl
        l=np.maximum(np.clip(1.5-np.abs(r-20.6)*1.6,0,1),np.clip(1.1-np.abs(r-15.4)*1.7,0,1)); sp=np.clip(1.2-np.abs(((an/(2*np.pi)*16)%1)-.5)*2*0-np.abs((((an/(2*np.pi)*16)%1)-.5)*2*np.pi*r/16)*1.6,0,1)*ring; l=np.maximum(l,sp)
        sch=np.clip(1-np.abs(np.hypot(X[q]-x-1.6,(Y[q]-gy-2)*1.42)-20.5)*.5,0,1)*(r>20.5)*.5; l=np.maximum(l,sch)[...,None]*.92; doek[q]=d*(1-l)+INK*l
        o.append([k,round(x,1),round(gy,1)])
    uitsl[i]=o
json.dump(dict(sl=uitsl,nat={i:list(map(float,p)) for i,p in nat.items()}),open('plek.json','w'))
np.save('/tmp/doek.npy',doek.astype(np.float32)); im=Image.fromarray((doek.clip(0,1)*255).astype(np.uint8)); im.save('uit/img/bord.webp',quality=82,method=2); im.reduce(2).save('/tmp/p2.jpg',quality=88); im.crop((900,300,2200,1300)).save('/tmp/pc.jpg',quality=88); print(time.time()-t0)
