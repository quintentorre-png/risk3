from grav import *
from kaart import *
from PIL import ImageDraw
import time,sys,os
t0=time.time()
K=2; W,H=1280*K,1040*K; HT=1530*K
KL={0:(.45,.62,.76),1:(.86,.50,.53),2:(.50,.66,.45),3:(.90,.62,.27),'barb':(.55,.30,.30),'leeg':(.93,.85,.68)}
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/K; Y=yy/K
# ---- papier (hele vel)
def papier(H,W):
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    p=np.ones((H,W,1),np.float32)*PAP.astype(np.float32)
    n=noise(H,W,260,1)*.018+noise(H,W,50,2)*.010+noise(H,W,5,3)*.012+np.random.default_rng(4).normal(size=(H,W)).astype(np.float32)*.008
    n+=.006*np.sin(y*1.05)+.012*(np.abs(((x/K)%46)-23)<.5)
    p=p*(1+n[...,None])
    e=np.minimum(np.minimum(x,W-x),np.minimum(y,HT-y))/K
    p*=1-.22*np.exp(-e/16)[...,None]*np.array([.5,.9,1.5],np.float32)
    f=np.clip(noise(H,W,34,8)-2.1,0,1)*.25
    return p*(1-f[...,None]*np.array([.3,.7,1.2],np.float32))
vel=papier(HT,W); doek=vel[:H].copy()
def verf(m,kl,k=1.): # waterverf vermenigvuldigen
    global doek
    c=np.array(kl,np.float32); doek*=1-(m*k)[...,None]*(1-c)
def inkt(m,k=.9):
    global doek
    a=np.clip(m,0,1)[...,None]*k; doek=doek*(1-a)+INK.astype(np.float32)*a
def poly(subs):
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
    for s in subs: d.polygon([(x*K,y*K) for x,y in s],fill=255)
    return np.asarray(im)>0
from scipy.ndimage import distance_transform_edt as DT
r=np.sqrt(((X-CX)/538)**2+((Y-CY)/407)**2); r2=np.sqrt(((X-CX)/506)**2+((Y-CY)/375)**2)
buiten=r>1; zee=r2<1
wet=noise(H,W,90,11,True)*.12+noise(H,W,14,12,True)*.05
# ---- lucht boven, purperen doek onder
zoom_y=478+26*np.cos((X-CX)/CX*np.pi*1.0)*0+ 34*np.sin(np.pi*np.clip(np.minimum(X,1280-X)/190,0,1))
gordijn=buiten&(Y>zoom_y)&(X>9)&(X<1271)
lucht=buiten&~gordijn&(X>9)&(X<1271)&(Y>9)
hor=noise(H,W,3,20)*.05
v=np.clip(1-(Y-10)/330,0,1)
verf(lucht*(v*.75+.12+wet*.6).clip(0,1),(.62,.76,.84))
verf(lucht*(1-v)*.5,(.97,.80,.62))
# wolkenlijnen in de lucht
wolk=noise(H,W,150,21,True)*.6+noise(H,W,60,22,True)*.35
TL=np.clip(.62+.30*wolk+.32*(1-v),0,1); inkt(lines(TL,5,0,1.2,cross=False)*lucht,.62)
# gordijn: plooien
hx=np.minimum(X,1280-X); pl=np.sin(hx/11.5+np.sin(Y/90+hx/60)*1.7)+.5*np.sin(hx/5.3+Y/70)
TG=np.clip(.40+.17*pl-.10*np.clip((Y-520)/400,0,1),0.08,.9)
verf(gordijn.astype(np.float32)*(.90+wet*.25),(.66,.27,.28)); inkt(lines(TG,4.8,38,1.5)*gordijn,.82)
# zoom van het doek, zeegroen
zb=buiten&(Y>zoom_y-3)&(Y<zoom_y+20+3*np.sin(hx/7))&(X>9)&(X<1271)
doek[zb]=(vel[:H]*np.array([.52,.74,.64],np.float32))[zb]; inkt(lines(np.clip(.55+.3*np.sin(hx/6),0,1),4,80,1)*zb,.75)
for o in (zoom_y-3,zoom_y+20+3*np.sin(hx/7)): inkt(np.clip(1.3-np.abs(Y-o)*2,0,1)*buiten*(X>9)*(X<1271))
# ---- zee
idk=np.full((H,W),-1,np.int16); ms=[]
for i,t in enumerate(T):
    m=poly(omtrek(t['d'])); ms.append(m); idk[m]=i
land=idk>=0; land=binary_erosion(binary_dilation(land,iterations=3),iterations=3)
# spleetjes tussen velden dichten
hole=land&(idk<0); 
if hole.any():
    ix=DT(idk<0,return_distances=False,return_indices=True); idk=np.where(hole,idk[ix[0],ix[1]],idk)
dz=DT(~land)/K
verf(zee*~land*(.30+.55*np.exp(-dz/16)+wet*.7).clip(0,1),(.60,.77,.76))
# windroos-lijnen (rumbos) vanuit vier hoeken en het midden
rl=np.zeros((H,W),np.float32)
for cx,cy in ((CX,CY),(CX-486,CY),(CX+486,CY),(CX,CY-355),(CX,CY+355)):
    a=np.arctan2(Y-cy,X-cx); q=np.hypot(Y-cy,X-cx); k=np.pi/16; da=np.abs((a/k+.5)%1-.5)*k*q
    rl=np.maximum(rl,np.clip(.9-da*2,0,1))
inkt(rl*zee*~land,.28)
lk=11+7*np.sin(Y*1.9)+5*np.sin(Y*.83+X/50); ph=(Y+.8*np.sin(X/9))/3.0
zl=np.clip((.34-np.abs((ph%1)-.5))*5,0,1)*np.clip((lk-dz)/3,0,1); inkt(zl*zee*~land,.72)
# rustige golfjes op zee
g=np.clip((.2-np.abs((((Y+1.6*np.sin(X/5.5))/11)%1)-.5)*2)*4,0,1)*(np.sin(X/23+np.floor(Y/11)*2.4)>.35); inkt(g*zee*(dz>19),.4)
# ---- land
for i in range(33):
    ys,xs=np.where(idk==i); sl=(slice(ys.min()-3,ys.max()+4),slice(xs.min()-3,xs.max()+4))
    m=idk[sl]==i; o=eig.get(i,'leeg'); d=DT(m)/K; k=np.array(KL[o],np.float32); XX,YY,ww=X[sl],Y[sl],wet[sl]
    a=(.50+.42*np.exp(-d/7)+ww*.6)*m
    if o=='leeg': a=(.3+.5*np.exp(-d/6)+ww)*m
    a+=.18*np.exp(-((d-2.2)/1.2)**2)*m
    q={0:YY,1:XX,2:(XX+YY)*.707,3:(XX-YY)*.707,'barb':(XX+YY)*.707,'leeg':YY}[o]
    D=doek[sl]*(1-a.clip(0,1)[...,None]*(1-k))
    if o!='leeg':
        rand=np.clip((13-d)/7,0,1)*m; l=np.clip((.27-np.abs((q/3.6%1)-.5))*5,0,1)
        if o=='barb': l=np.maximum(l,np.clip((.27-np.abs(((XX-YY)*.707/3.6%1)-.5))*5,0,1)); rand=np.clip((26-d)/12,0,1)*m
        v_=(l*rand*.56)[...,None]; D=D*(1-v_)+INK.astype(np.float32)*v_
    doek[sl]=D
# grenzen: fijne inktlijn met witte adem ernaast
nb=np.zeros((H,W),bool); nb[:,1:]|=idk[:,1:]!=idk[:,:-1]; nb[1:]|=idk[1:]!=idk[:-1]
db=DT(~nb)/K
licht=np.exp(-((db-1.9)/.9)**2)*land*.55; doek=doek*(1-licht[...,None])+np.array([.97,.92,.80],np.float32)*licht[...,None]
kust=nb&binary_dilation(~land,iterations=3); dk=DT(~kust)/K
inkt(np.clip(1.5-db*1.25,0,1),.96); inkt(np.clip(1.9-dk*1.2,0,1),.96)
# ---- prentjes op de kaart
def alph(n):
    im=Image.open(f'src/{n}.png').convert('RGBA'); a=np.asarray(im).astype(np.float32)/255; return a[...,:3]*a[...,3:]+PAP.astype(np.float32)*(1-a[...,3:]),a[...,3]
def plak(rgb,m,x,y,lift=.55,k=1.):
    """rgb (gegraveerd), masker m; middelpunt x,y in css"""
    global doek
    h,w=m.shape; x0=int(x*K-w/2); y0=int(y*K-h/2)
    a0,b0=max(0,-y0),max(0,-x0); a1=min(h,H-y0); b1=min(w,W-x0)
    s=doek[y0+a0:y0+a1,x0+b0:x0+b1]; q=m[a0:a1,b0:b1,None]; s[:]=s*(1-q)+rgb[a0:a1,b0:b1]*q
def spr(n,w,pitch=3.2,crop=None,tol=.13,flip=False,mask=None,sat=.75,g=.7,rand=(.38,.62),tint=None,lo=.7,minhole=60,**kw):
    a,al=alph(n)
    if crop: a=a[crop[1]:crop[3],crop[0]:crop[2]]; al=al[crop[1]:crop[3],crop[0]:crop[2]]
    if mask is None: m=(al>.5) if al.min()<.5 else mask_bg(a,tol,minhole=minhole)
    else: m=mask(a)
    h=int(w*a.shape[0]/a.shape[1]); rgb,_,_=grav(a,w,h,pitch,sat=sat,g=g,lo=lo,tint=tint,**kw)
    M=ss(rand[0],rand[1],up(m.astype(np.float32),w,h,.9))
    if flip: rgb=rgb[:,::-1]; M=M[:,::-1]
    return rgb,M
def driehoek(a):
    h,w,_=a.shape; im=Image.new('L',(w,h),0); ImageDraw.Draw(im).polygon([(10,178),(22,128),(40,72),(56,42),(66,46),(82,30),(98,16),(108,18),(122,40),(136,66),(146,58),(154,60),(168,94),(180,130),(184,178),(150,172),(100,182),(50,172)],fill=255); return np.asarray(im)>0
def boog(a):
    h,w,_=a.shape; im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im); d.polygon([(13,160),(18,110),(30,66),(50,36),(80,16),(112,14),(142,30),(162,60),(174,104),(179,160),(150,170),(96,166),(42,170)],fill=255); return np.asarray(im)>0
berg=spr('berg',150,3.3,mask=driehoek,sat=.6); boer=spr('boer',146,3.2,crop=(4,26,192,166)); bron=spr('bron',150,3.2)
tunnel=spr('tunnel',158,3.1,mask=boog,sat=.6,g=.85)
schedel=spr('woestijn',210,3.3,mask=lambda a:np.abs(G(a,(.6,.6,0))-np.array(a[60,130])).max(-1)>.0) 
def sm(crop,poly_):
    def f(a):
        h,w,_=a.shape; im=Image.new('L',(w,h),0); ImageDraw.Draw(im).polygon(poly_,fill=255); return np.asarray(im)>0
    return f
sch=spr('woestijn',150,3.2,crop=(0,20,164,150),mask=sm(None,[(8,28),(14,14),(26,10),(30,40),(56,50),(98,40),(112,20),(108,4),(124,6),(128,28),(118,48),(110,56),(140,84),(160,108),(158,122),(130,122),(98,128),(52,122),(30,110),(28,80),(34,66),(14,50)]),sat=.5)
def sp(b,flip): return (b[0][:,::-1],b[1][:,::-1]) if flip else b
for i,t in enumerate(T):
    c=t.get('cel') or []
    if t['t']=='M': plak(*sp(berg,c[0][0]>0),*P(c[0][0],c[0][1]-2))
    if t['t']=='F': plak(*sp(boer,c[0][0]>0),*P(*c[0]))
    if t['t']=='3': plak(*bron,*P(c[t['bron']][0],c[t['bron']][1]-3))
    if t['t']=='W': plak(*sp(tunnel,c[0][0]>0),*P(c[0][0],c[0][1]-2))
# woestijn: duinen en een schedel
for i,(qx,qy) in {1:(203,2),2:(-203,2),5:(0,112),6:(0,-104)}.items():
    m=(idk==i); d=DT(m)/K; u=Y+4*np.sin(X/16+Y/9)+2*np.sin(hx/6.5)
    l=np.clip((.13-np.abs((u/13%1)-.5))*7,0,1)*(np.sin(X/14+np.floor(u/13)*2.1)>-.2)
    st=(np.random.default_rng(i).random((H//3+1,W//3+1))>.93).repeat(3,0).repeat(3,1)[:H,:W]
    inkt(l*m*np.clip((d-7)/5,0,1),.5); inkt(G(st.astype(np.float32),.7)*1.4*m*(np.sin(u/13*6.283)>.2)*(d>6),.6)
    plak(*sp(sch,qx>0),*P(qx,qy))
dom=spr('hoofd',78,2.9,crop=(58,2,152,112),mask=sm(None,[(0,110),(0,60),(2,40),(8,14),(14,40),(22,50),(30,36),(40,24),(43,2),(48,2),(52,24),(64,38),(68,50),(76,62),(80,52),(86,62),(94,70),(94,110)]),sat=.6)
for q in (-48.5,48.5): plak(*sp(dom,q>0),*P(q,-3))
# ---- vectorlaag (ring, ranken, adem)
vec=np.asarray(Image.open('vec.png').convert('RGBA')).astype(np.float32)/255
a=vec[:H,:,3:]*(1-.12*np.clip(noise(H,W,3,33),-1,1))[...,None]
doek=doek*(1-a.clip(0,1))+vec[:H,:,:3]*a.clip(0,1)
# ---- grote figuren
def figuur(rgb,m,x,y,sch=(5,4)):
    # slagschaduw als arcering
    global doek
    h,w=m.shape; s=np.zeros((H,W),np.float32); x0,y0=int(x*K-w/2)+sch[0]*K,int(y*K-h/2)+sch[1]*K
    a0=max(0,-y0); b0=max(0,-x0); a1=min(h,H-y0); b1=min(w,W-x0); s[y0+a0:y0+a1,x0+b0:x0+b1]=m[a0:a1,b0:b1]
    inkt(np.clip((.33-np.abs(((X-Y)*.707/3%1)-.5))*5,0,1)*s,.75); plak(rgb,m,x,y)
sk=load('src/skelet.png'); bgk=np.median(sk[:,150:170].reshape(-1,3)[:9000],0)*0+sk[5,300]
def splits():
    o=np.empty((565,320,3),np.float32); o[:]=bgk
    o[270:]=sk[473:]; o[:270]=sk[:270]
    f=lambda r:np.where(np.abs(sk[r,:100]-bgk).max(-1)>.13)[0].mean()
    dx=int(round(f(269)-f(474))); lo=sk[473:,:100].copy(); o[270:,:100]=np.roll(lo,dx,1)
    o[270:345,246:]=sk[270:345,246:]        # rechterhand boven houden
    o[345:,246:]=bgk; o[305:345,244:264]=bgk
    return o
S0=splits(); Image.fromarray((S0*255).astype(np.uint8)).save('src/skelet2.png')
b=.86
def skm(a):
    m=mask_bg(a,.10,minhole=25); y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]
    return m|(((x-187)/23.5)**2+((y-34)/30)**2<1)|((np.abs(x-187)<16)&(y>40)&(y<78))
rg,m=spr('skelet2',int(320*b*K),4.4,rand=(.52,.78),mask=skm,sat=.8,g=.62,lo=.8)
figuur(rg,m,8+160*b,985-282*b,(5,3)); figuur(rg[:,::-1],m[:,::-1],1272-160*b,985-282*b,(5,3))
bl,m=spr('bloem',int(74*K*1.02),3.6,rand=(.45,.7),sat=.95,tol=.10,g=.7); figuur(bl,m,54,326,(2,2)); figuur(bl[:,::-1],m[:,::-1],1226,326,(2,2))
wi,m=spr('wind',int(178*K),4.0,rand=(.5,.75),crop=(30,10,226,226),sat=.75,g=.62,lo=.8)
wm=m*(1-ss(.0,1,0)); 
figuur(wi,m,104,104,(3,3)); figuur(wi[:,::-1],m[:,::-1],1176,104,(3,3))
u=spr('uur',int(196*K*.98),4.2,rand=(.5,.75),crop=(314,46,610,350),tol=.10,sat=1.,g=.7,lo=.8,minhole=9999,
  tint=lambda h,w:np.where(np.linspace(0,1,h)[:,None,None]>.80,np.array([.98,.95,.80]),np.array([.93,.98,1.0])).astype(np.float32))
ur,m=u; ur=ur.copy()
# symmetrisch maken: linkerhelft spiegelen
w=ur.shape[1]; c=int(w*.505); n=min(c,w-c); L=ur[:,c-n:c]; ur=np.concatenate([L,L[:,::-1]],1); mm=m[:,c-n:c]; m=np.concatenate([mm,mm[:,::-1]],1)
figuur(ur,m,640,104,(3,3))
# ---- lijst
def kader(D,hh):
    for o,w_ in ((5,1.6),(8.5,.7),(10.5,.7)):
        pass
uit=vel.copy(); uit[:H]=doek
yy,xx=np.mgrid[0:HT,0:W].astype(np.float32); e=np.minimum(np.minimum(xx,W-1-xx),np.minimum(yy,HT-1-yy))/K
ln=np.maximum(np.clip(1.6-np.abs(e-6)*1.6,0,1),np.clip(1.1-np.abs(e-9.5)*1.8,0,1))
uit=uit*(1-ln[...,None]*.9)+INK.astype(np.float32)*ln[...,None]*.9
im=Image.fromarray((uit.clip(0,1)*255).astype(np.uint8)); bo=im.crop((0,0,W,H)); bo.save('uit/img/boven.webp',quality=80,method=2); im.crop((0,H,W,HT)).save('uit/img/voet.webp',quality=74,method=2); bo.reduce(2).save('/tmp/m.png')
# ---- steden als losse prentjes (dak in kleur van eigenaar)
a,_=alph('stad')
for o in range(4):
    r,M=spr('stad',148,3.1,crop=(4,4,190,162),tol=.16,sat=.3,lo=.92,g=.6)
    s=up(a[4:162,4:190],r.shape[1],r.shape[0]); dak=ss(.62,.45,G(lum(s),2.5))*M
    yk=np.linspace(0,1,r.shape[0])[:,None]; dak=dak*ss(.82,.55,yk)
    k=np.array(KL[o],np.float32); r=r*(1-dak[...,None]*.85*(1-k**1.7))
    M2=np.clip(G(M,1.5)*1.6,0,1); r=r*M[...,None]+np.array([.97,.92,.80])*(1-M[...,None])
    Image.fromarray((np.dstack([r,M2]).clip(0,1)*255).astype(np.uint8),'RGBA').save(f'uit/img/stad{o}.webp',quality=88)
# ---- fries met slangen
q=load('src/fries.png')[8:118,182:558]; f=np.concatenate([q,q[:,::-1],q,q[:,::-1]],1)   # van schedel naar schedel, gespiegeld
w=2524; h=int(w*f.shape[0]/f.shape[1]); r,_,_=grav(f,w,h,4.4,sat=.5,g=.7,lo=.78,mix=.12); r=r*vel[H+20:H+20+h,20:20+w]/r[:4].mean((0,1))
Image.fromarray((r.clip(0,1)*255).astype(np.uint8)).save('uit/img/fries.webp',quality=78); print('fries',w,h)
print(time.time()-t0,os.path.getsize('uit/img/boven.webp')/1e3)
