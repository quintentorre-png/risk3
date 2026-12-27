import time,pickle,cv2; t0=time.time()
from grav import *
from kaart import *
Z=np.load('/tmp/bo_land.npz'); C,La,Lb,DB,DS,DA,DN,DW,VY,kl,hg,L_=[Z[k] for k in 'C La Lb DB DS DA DN DW VY kl hg L'.split()]; g=pickle.load(open('/tmp/bo.pkl','rb')); nat,sl,wg=g['nat'],g['sl'],g['wg']
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/K; Y=yy/K; BO=8*.94; rg=np.random.default_rng(4)
def kuwa(a,r=3,q=6.):
    """olieverfstreken: neem per punt de rustigste van acht buurtjes"""
    a=a.astype(np.float32); L=a@np.array([.3,.55,.15],np.float32); num=0; den=0; k=2*r+1
    m=cv2.GaussianBlur(a,(0,0),r*.55); m2=cv2.GaussianBlur(L*L,(0,0),r*.55); v=np.maximum(m2-cv2.GaussianBlur(L,(0,0),r*.55)**2,0)
    for i in range(8):
        dx,dy=r*.9*np.cos(i*np.pi/4),r*.9*np.sin(i*np.pi/4); M=np.float32([[1,0,dx],[0,1,dy]]); w=1/(1+(np.sqrt(cv2.warpAffine(v,M,a.shape[1::-1],borderMode=cv2.BORDER_REPLICATE))*255/2.)**q)
        num=num+cv2.warpAffine(m,M,a.shape[1::-1],borderMode=cv2.BORDER_REPLICATE)*w[...,None]; den=den+w
    return num/den[...,None]
def rgba(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255
def groot(a,s): return cv2.resize(cv2.GaussianBlur(a,(0,0),.7),None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC).clip(0,1)
# ---- lucht en zee
HZ=236; s=1.25*K; lu=rgba('src/lucht.png')[:,::-1,:3]; lu=kuwa(groot(lu,s),5); lw=lu.shape[1]; x0=int(194*K); y0=int(HZ*K-205*s)
vol=np.pad(lu,((0,0),(x0,W-x0-lw),(0,0)),mode='reflect') if x0<lw else lu
B=np.zeros((H,W,3),np.float32); a=max(0,-y0); n=min(H-max(y0,0),lu.shape[0]-a); B[max(y0,0):max(y0,0)+n]=vol[a:a+n]; B[:max(y0,0)]=vol[0]
B=B**.9*np.array([1.08,.95,.92]); 
d=np.clip((Y-HZ-6)/800,0,1); go=noise(H,W,60,3); zv=(Y-HZ)
fr=np.maximum(26/(1+zv.clip(0)/70),4.5); golf=np.sin(zv.clip(1)**.72*2.1+1.4*np.sin(X/31+zv/23)+go*1.5)*.5+.5
zee=np.array([.20,.075,.085])*(1-d[...,None])**1.5+np.array([.055,.045,.075])
zee=zee*(.72+.6*golf[...,None]**2); spg=np.exp(-((X-446)/(30+zv.clip(0)*.35))**2)*np.exp(-zv.clip(0)/240); zee=zee+(spg*golf**3)[...,None]*np.array([.85,.36,.16])
DO=N.distance_transform_edt(~La).astype(np.float32)/K; br_=(np.exp(-DO/16)*(.5+.5*np.sin(DO*1.05-go)))*np.exp(-DO/14); zee=zee+br_[...,None]*np.array([.42,.25,.20]); zee*=(1-.55*np.exp(-DO/3))[...,None]
w=ss(HZ-2,HZ+22,Y+go*3)[...,None]; B=B*(1-w)+zee*w
mist=np.exp(-((Y-HZ-10)/16)**2)[...,None]*.30; B=B*(1-mist)+np.array([.55,.22,.17])*mist
C=np.where(La[...,None],C,B)
print('grond',round(time.time()-t0,1))
# ---- losse beelden
def leg(a,x,y,schaduw=True,licht=1.):   # x midden, y onderkant in css
    global C; h,w=a.shape[:2]; x1=int(x*K-w/2); y1=int(y*K-h)
    X0,Y0=max(0,x1),max(0,y1); X1,Y1=min(W,x1+w),min(H,y1+h)
    if X1<=X0 or Y1<=Y0: return
    p=a[Y0-y1:Y1-y1,X0-x1:X1-x1]; al=p[...,3:]; C[Y0:Y1,X0:X1]=C[Y0:Y1,X0:X1]*(1-al)+p[...,:3]*licht*al
def scha(x,y,rx,ry,k=.5,dx=0):
    b=(slice(int((y-3*ry)*K),int((y+3*ry)*K)),slice(int((x-3*rx)*K),int((x+3*rx)*K))); C[b]*=(1-k*np.exp(-((X[b]-x-dx)/rx)**2-((Y[b]-y)/ry)**2))[...,None]
def beeld(n,b,f=None,toon=(1,1,1),don=1.):
    a=rgba(f'src/{n}.png')
    if f is not None: a=f(a)
    ys,xs=np.where(a[...,3]>.1); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; a[...,:3]*=a[...,3:]; s=b*K/a.shape[1]
    if s<1: im=[Image.fromarray(a[...,i]).resize((round(a.shape[1]*s),round(a.shape[0]*s)),Image.LANCZOS) for i in range(4)]; a=np.stack([np.asarray(q) for q in im],-1)
    else: a=groot(a,s)
    a=a.clip(0,1); a[...,:3]=a[...,:3]/np.maximum(a[...,3:],.02)*np.array(toon)*don; return a.clip(0,1).astype(np.float32)
def molenf(a):
    r,g_,b,_=[a[...,i] for i in range(4)]; yy_,xx_=np.mgrid[0:128,0:128]
    gr=(g_>r*1.02)&(g_>b*1.25); vloer=(yy_>70+np.abs(xx_-64)*.0)&((yy_>100+ (0*xx_)-np.abs(xx_-60)*.30)); a=a.copy(); a[gr|vloer,3]=0
    lb_,n=label(a[...,3]>.1); z_=np.bincount(lb_.ravel()); a[...,3]*=(z_[lb_]>60); return a
def ruinef(a):
    a=a.copy(); yy_,xx_=np.mgrid[0:128,0:128]; vl=(yy_>92-np.abs(xx_-62)*.47)&(yy_<200); ds=np.abs(a[...,:3]-np.array([.93,.76,.47])).max(-1)<.13; bin_=(yy_>52)&(yy_>100-np.abs(xx_-62)*.55)
    a[...,3]*=~(yy_>123-np.abs(xx_-62)*.52-9); m=ds&(yy_>45)&(np.abs(xx_-62)<44); a[...,3]*=~(m&(yy_>58)); return a
def tunnelf(a): a=a.copy(); a[106:,:,3]=0; a[:,:19,3]=0; a[:,111:,3]=0; return a
def bronf(a): return a
dom=beeld('dom',100,toon=(1.35,1.18,1.12)); dom=np.where(dom[...,:1]*0+dom[...,3:]>0,np.dstack([dom[...,:3]**.82,dom[...,3]]),dom).astype(np.float32)
molen=beeld('molen',46,molenf,(.92,.82,.72)); ruine=beeld('ruine',46,ruinef,(.92,.80,.68)); tun=beeld('tunnel',38,tunnelf,(1.05,.95,.9)); bron=beeld('bron',40,None,(.88,.86,.86))
Image.fromarray((np.dstack([np.pad(q,((0,240-q.shape[0]),(0,210-q.shape[1]),(0,0)))[...,:3]*np.pad(q,((0,240-q.shape[0]),(0,210-q.shape[1]),(0,0)))[...,3:]+.3*(1-np.pad(q,((0,240-q.shape[0]),(0,210-q.shape[1]),(0,0)))[...,3:]) for q in (dom,)]).clip(0,1)*255).astype(np.uint8)).save('/tmp/q.png')
def tek(w,h,f):    # klein sprietje, viervoudig getekend
    im=Image.new('RGBA',(w*4,h*4)); f(ImageDraw.Draw(im),4); a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255; return a
def cipres(k):
    r=np.random.default_rng(k); h=int(r.uniform(30,44)); w=14; v,u=np.mgrid[0:h,0:w].astype(np.float32); t=v/h; b=np.clip(np.sin(np.clip(t,0,1)**.62*np.pi*.93),0,1)*5.2+.4; q_=(u-w/2+.5)/b; al=np.clip((1-np.abs(q_))*b*.9,0,1)*(t<.96)
    n=noise(h,w,2.2,k)*.22; li=np.clip(.55-q_*.55+n,0,1.2)[...,None]; return np.dstack([np.array([.045,.075,.06])*(1-li)+np.array([.36,.38,.17])*li,al]).astype(np.float32)
def olijf(k):
    h,w=20,24; v,u=np.mgrid[0:h,0:w].astype(np.float32); n=noise(h,w,4,k); q_=np.hypot((u-12)/9.5,(v-8.5)/7.2)+n*.12; al=np.clip((1-q_)*6,0,1); st=(np.abs(u-12)<1.3)&(v>12)&(v<19); li=np.clip(.62-(u-12)/16-(v-8)/12+noise(h,w,2.5,k+9)*.22,0,1.1)[...,None]
    c=np.array([.07,.09,.06])*(1-li)+np.array([.50,.50,.27])*li; c[st&(al<.5)]=(.14,.09,.06); return np.dstack([c,np.maximum(al,st)]).astype(np.float32)
def huis(k):
    r=np.random.default_rng(k); w=int(r.uniform(21,28)); m=r.uniform(10,15); dk=np.array([(150,58,44),(126,44,40),(168,82,50)][k%3])*r.uniform(.85,1.1); mu=np.array([214,186,150])*r.uniform(.75,1.0)
    def f(D,s):
        c=lambda q:tuple(int(max(0,min(255,z))) for z in q)+(255,)
        t=9; W_=w*s; e=5*s
        D.polygon([(0,t*s),(W_-e,t*s),(W_-e,(t+m)*s),(0,(t+m)*s)],fill=c(mu)); D.polygon([(W_-e,t*s),(W_,(t-2)*s),(W_,(t+m-2.5)*s),(W_-e,(t+m)*s)],fill=c(mu*.45))
        D.polygon([(-s,(t+1)*s),(3*s,1*s),(W_-3*s,1*s),(W_-e+s,(t+1)*s)],fill=c(dk*1.12)); D.polygon([(W_-3*s,1*s),(W_-e+s,(t+1)*s),(W_,(t-1)*s)],fill=c(dk*.5)); D.line([(3*s,s),(W_-3*s,s)],fill=c(dk*1.6),width=s)
        for q in range(int(w/6)-1): x=(3+q*6)*s; D.rectangle([x,(t+3)*s,x+2*s,(t+6)*s],fill=(255,190,80,255) if r.random()<.6 else (60,34,30,255))
    return tek(w,int(10+m),f)
def kruis(k):
    def f(D,s): D.line([(4*s,1*s),(4*s,15*s)],fill=(62,44,36,255),width=2*s); D.line([(1*s,5*s),(7*s,5*s)],fill=(62,44,36,255),width=2*s); D.line([(3.3*s,1*s),(3.3*s,14*s)],fill=(190,150,110,255),width=s//2)
    return tek(8,16,f)
def zerk(k):
    def f(D,s): D.rounded_rectangle([s,2*s,7*s,11*s],3*s,fill=(80,70,72,255)); D.rounded_rectangle([s,2*s,5.6*s,10*s],3*s,fill=(168,156,150,255))
    return tek(9,11,f)
ci=[cipres(k) for k in range(8)]; ol=[olijf(k) for k in range(8)]; hu=[huis(k) for k in range(24)]; kz=[kruis(0)]; ze=[zerk(0)]
lijst=[]; vrij=lambda x,y,u=0:(DS[int(y*K),int(x*K)]>22+u) and (DS[int((y-10)*K),int(x*K)]>20+u) and (DS[int((y-19)*K),int(x*K)]>19+u) and DA[int(y*K),int(x*K)]>15 and DA[int((y-9)*K),int(x*K)]>14 and DW[int(y*K),int(x*K)]>4.5 and DN[int(y*K),int(x*K)]>8+u and VY[int(y*K),int(x*K)]>4
def strooi(soort,afst,rand,kans,maker,n=9000,cl=None,pad=0):
    z=[]
    for x,y in zip(rg.uniform(205,1195,n),rg.uniform(155,1015,n)):
        a=(int(y*K),int(x*K))
        if kl[a]!=soort or DB[a]<rand or not vrij(x,y,pad) or any(np.hypot(x-p,(y-q)*1.4)<afst for p,q in z): continue
        if cl is not None and cl[a]<.0: continue
        if rg.random()>kans: continue
        z.append((x,y)); lijst.append((y,x,maker(),0))
nc=noise(H,W,34,55)
R=lambda l:(lambda:l[rg.integers(len(l))])
strooi(5,9,7,1,R(ci+ol+ol),cl=nc-.15); strooi(5,34,9,.7,R(kz+ze+ci)); strooi(6,15,7,.8,R(ci+ci+ol+ze),cl=nc+.05); strooi(3,40,9,.8,R(ci+ol)); strooi(1,46,10,.7,R(kz+ze)); strooi(4,40,10,.7,R(kz+ze))
# huizen van de hoofdstad in rijen
for r_ in range(-14,15):
    for q_ in range(-14,15):
        x=690+q_*13.5+r_*3.5+rg.uniform(-1.5,1.5); y=590+r_*10-q_*3.8+rg.uniform(-1,1)
        a=(int(y*K),int(x*K))
        if kl[a]==0 and DB[a]>5 and DS[a]>24 and DS[(int((y-9)*K),int(x*K))]>21 and DA[a]>14 and DA[(int((y-10)*K),int(x*K))]>13 and np.hypot(x-nat[0][0],(y-nat[0][1]-6)*1.6)>46: lijst.append((y,x,hu[rg.integers(24)],0))
for i,(x,y) in nat.items():
    t=T[i]['t']
    if t=='C': lijst.append((y+26,x,dom,1))
    if t=='F': lijst.append((y+19,x,molen,1))
    if t=='W': lijst.append((y+17,x,tun,1))
    if t=='3': lijst.append((y+17,x,bron,1))
    if t=='D': lijst.append((y+17,x,ruine,1))
# ---- doornhagen op de grenzen
inkt=np.zeros((H,W),np.float32); lijn=[]
for i,p in enumerate(PAD):
    p=np.array(p+[p[0]]); sg=np.hypot(*np.diff(p,axis=0).T); cs=np.r_[0,np.cumsum(sg)]; s_=np.arange(0,cs[-1],1.); q_=np.stack([np.interp(s_,cs,p[:,j]) for j in(0,1)],1)
    dr=np.roll(q_,-2,0)-np.roll(q_,2,0); nr=np.stack([dr[:,1],-dr[:,0]],1)/np.maximum(np.hypot(*dr.T),1e-3)[:,None]; bu=np.full(len(q_),-1)
    for sg_ in (1,-1):
        o=(q_+nr*4*sg_); v=L_[np.clip(o[:,1]*K,0,H-1).astype(int),np.clip(o[:,0]*K,0,W-1).astype(int)]; bu=np.where((v!=i)&(v>=0),v,bu)
    st=np.where(np.diff(np.r_[-9,bu])!=0)[0]; st=np.r_[st,len(q_)]
    for a,b in zip(st[:-1],st[1:]):
        if bu[a]>i and b-a>5: lijn.append((q_[a:b],nr[a:b]))
S8=16
def pl(im,p,k,w): cv2.polylines(im,[np.round((p*K+[0,-BO*K])*S8).astype(np.int32)],False,k,w,cv2.LINE_AA,4)
H1=np.zeros((H,W),np.uint8); H2=H1.copy(); H3=H1.copy(); roos=[]
for p,n in lijn:
    p=np.stack([N.gaussian_filter1d(p[:,j],2.5,mode='nearest') for j in(0,1)],1); s_=np.arange(len(p)); f=rg.uniform(0,6)
    A=p+n*(1.9*np.sin(s_/4.6+f))[:,None]; B2=p-n*(1.9*np.sin(s_/4.6+f))[:,None]
    pl(H1,p,255,13)
    for Q,im in ((A,H2),(B2,H3)):
        pl(im,Q,255,4)
        for k in range(int(rg.integers(2,6)),len(Q)-3,8):
            z=1 if (k//8)%2 else -1; e=Q[k]+n[k]*z*4.6+(Q[min(k+3,len(Q)-1)]-Q[k])*.5; pl(im,np.array([Q[k],e]),255,2); pl(H1,np.array([Q[k],e]),200,5)
    for k in range(int(rg.integers(8,30)),len(p)-4,int(rg.integers(38,58))): roos.append(p[k])
h1=H1/255.; C*=(1-.86*cv2.GaussianBlur(h1,(0,0),.8)*1.0)[...,None]; C*=(1-.30*np.roll(cv2.GaussianBlur(h1,(0,0),4),(5,4),(0,1)))[...,None]
for im,k in ((H3,(.60,.40,.17)),(H2,(.92,.68,.31))):
    m=im/255.; rl=(np.clip(m-np.roll(m,(2,2),(0,1)),0,1)*.45+.72+noise(H,W,9,77)*.10)[...,None]; C=C*(1-m[...,None])+np.array(k)*rl*m[...,None]
for x,y in roos:
    y=y-BO; b=(slice(int((y-6)*K),int((y+6)*K)),slice(int((x-6)*K),int((x+6)*K))); d=np.hypot(X[b]-x,Y[b]-y); a_=np.arctan2(Y[b]-y,X[b]-x); rr=2.9+.35*np.cos(5*a_); C[b]*=(1-.7*np.clip(rr+1-d,0,1))[...,None]; m=np.clip((rr-d)*2,0,1)[...,None]
    C[b]=C[b]*(1-m)+np.array([.72,.09,.10])*(1.05+.35*np.sin(d*4.5+a_)-.10*(X[b]-x)-.10*(Y[b]-y))[...,None]*m
# beelden van achter naar voren
for y,x,a,gr in sorted(lijst,key=lambda q:q[0]):
    h=hg[int(y*K),int(x*K)]*.94 if not gr else BO
    if gr and a is tun: h=BO+1
    w=a.shape[1]/K; scha(x+w*.22,y-h-1,w*.55,max(2.5,w*.16),.62); leg(a,x,y-h)
# kaarsjes van de processie langs de wegen
licht=np.zeros((H,W),np.float32); kern=licht.copy()
for p in wg:
    for k in range(6,len(p)-4,7):
        x,y=p[k]; a=(int(y*K),int(x*K))
        if DS[a]<21 or DA[a]<13 or kl[a]==0 or DN[a]<4 or VY[a]<3: continue
        y=y-hg[a]*.94-2; cv2.circle(kern,(int(x*K),int(y*K)),2,1.,-1,cv2.LINE_AA); C[int(y*K)+2:int(y*K)+6,int(x*K)-1:int(x*K)+1]=(.85,.78,.62)
gl=cv2.GaussianBlur(kern,(0,0),6)*9; C=C+C*gl[...,None].clip(0,1.3)*np.array([1.1,.6,.15]); C=C*(1-kern[...,None])+np.array([1.,.86,.45])*kern[...,None]
print('beelden',len(lijst),round(time.time()-t0,1))
# ---- verf en vernis
o=C.clip(0,1); v=kuwa(o,3); o=v*.72+o*.28; det=o-cv2.GaussianBlur(o,(0,0),2.2); o=o+det*.55
rs=rg.random((H,W)).astype(np.float32); kw=cv2.GaussianBlur(rs,(0,0),sigmaX=7,sigmaY=.8); kw=(kw-kw.mean())/kw.std(); o=o*(1+.018*kw[...,None]); do=.5*np.sin(xx*2.1)*np.sin(yy*2.1); o=o*(1+.012*do[...,None])
lu_=lum(o)[...,None]; o=lu_+(o-lu_)*.93; o=o*np.array([1.03,.99,.93]); o=o.clip(0,1); o=o*.86+.14*(o*o*(3-2*o))
Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save('/tmp/bo_vol.png',compress_level=1)
U=[190,70,1210,1035]; bd=Image.open('/tmp/bo_vol.png').crop([q*K for q in U]); bd.save('uit/img/bord.webp',quality=84,method=5); bd.reduce(2).save('/tmp/b2.jpg',quality=90)
# gegevens voor de pagina
def pt(q): return round(q[0]-U[0],1),round(q[1]-U[1]-BO,1)
J=dict(w=U[2]-U[0],h=U[3]-U[1],v=[dict(p='M'+'L'.join('%s,%s'%pt(q) for q in PAD[i][::2])+'Z',s=SOORT[t['t']],e=eig[i],l=legers.get(i,0),b=[pt(q) for q in sl[i]],t=[(k,round(x-U[0],1),round(y-U[1],1)) for k,x,y in g['pos'].get(i,[])]) for i,t in enumerate(T)],st=steden)
open('uit/bord.js','w').write('const BORD='+json.dumps(J,separators=(',',':'))+';'); print('klaar',round(time.time()-t0,1))
