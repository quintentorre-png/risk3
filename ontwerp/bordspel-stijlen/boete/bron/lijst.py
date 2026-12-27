# vergulde lijst, zuilen, prenten
from grav import *
import cv2, sys
exec(open('schilder.py').read().split('# ---- lucht')[0].split('def kuwa')[1].join(['def kuwa','']) if 0 else '')
src=open('schilder.py').read(); exec('def kuwa'+src.split('def kuwa')[1].split('def rgba')[0])
def rgba(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255
def sch(a,q,p): Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).save(p,quality=q,method=5)
def premul(a,s):
    a=a.copy(); a[...,:3]*=a[...,3:]; a=cv2.resize(cv2.GaussianBlur(a,(0,0),.75),None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC).clip(0,1); al=ss(.3,.7,a[...,3]); a[...,:3]/=np.maximum(a[...,3:],.05); a[...,:3]=kuwa(a[...,:3].clip(0,1),2); a[...,3]=al; return a
# kaartprenten
for n in ('bom','kolonisten','opmars','heer','oogst'):
    a=rgba(f'src/{n}.png')[...,:3]
    if n=='opmars': # teken op de vaan weg
        b=a[44:84,174:208]; m=(b.max(-1)>.2)[...,None]; b[:]=np.where(m,np.array([.085,.05,.055]),b)
    a=cv2.resize(cv2.GaussianBlur(a,(0,0),.75),(640,640),interpolation=cv2.INTER_CUBIC).clip(0,1); a=kuwa(a,3)*.8+a*.2
    H_,W_=640,640; rs=np.random.default_rng(1).random((H_,W_)).astype(np.float32); k=cv2.GaussianBlur(rs,(0,0),sigmaX=6,sigmaY=.9); k=(k-k.mean())/k.std(); a=a*(1+.03*k[...,None])**1; sch(a,82,f'uit/img/{n}.webp')
# goud uit een hoogtekaart
def goud(h,k=1.,al=None):
    gy,gx=np.gradient(h); nl=np.sqrt(1+gx**2+gy**2); l=np.array([-.55,-.62,.56]); d=np.clip((-gx*l[0]-gy*l[1]+l[2])/nl,0,1); H_,W_=h.shape
    d=d*(1+.10*noise(H_,W_,14,3)+.05*noise(H_,W_,3,4)); hv=l+np.array([0,0,1]); hv/=np.linalg.norm(hv); sp=np.clip((-gx*hv[0]-gy*hv[1]+hv[2])/nl,0,1)**26
    ho=np.clip((G(h,5)-h)*.35,0,.75)[...,None]; t=d[...,None]; c=np.where(t<.5,np.array([.10,.045,.02])*(1-t*2)+np.array([.56,.35,.10])*t*2,np.array([.56,.35,.10])*(2-2*t)+np.array([.98,.80,.40])*(2*t-1)); c=c*(1-ho)+np.array([.16,.05,.03])*ho
    return (c+sp[...,None]*np.array([.75,.65,.42])*.7)*k
K_=2
# lijst om het paneel: 1020x965 kaartpunten -> getekend op 860x814 css
W0,H0=860,814; h_,w_=H0*K_,W0*K_; y,x=np.mgrid[0:h_,0:w_].astype(np.float32); x/=K_; y/=K_
# boog: twee kwartcirkels met een inspringing (barok profiel), binnen = paneel
def vorm(x,y):
    u=np.abs(x-W0/2); r1=118.; cx=W0/2-12-r1
    kant=u-(W0/2-12); top=12-y; bod=y-(H0-12); d=np.maximum(np.maximum(kant,top),bod)
    hoek=np.hypot(u-(W0/2-6),y-6)-96         # uitgeholde hoek
    hoek=96-np.hypot(u-(W0/2+2),y+2)
    return np.maximum(d,hoek)
d=vorm(x,y)  # >0 is lijst
prof=np.where(d<0,0,0.); 
def rond(d,a,b): t=np.clip((d-a)/(b-a),0,1); return np.sqrt(np.clip(1-(2*t-1)**2,0,1))*(b-a)*.5
hgt=rond(d,0,4)*2.2+rond(d,5,12)*1.4
# parelrand in de lijst
u=np.arctan2(y-H0/2,x-W0/2); 
lengte=np.where(np.abs(x-W0/2)/W0>np.abs(y-H0/2)/H0,y,x)
hoekz=(np.hypot(np.abs(x-W0/2)-(W0/2+2),y+2)<97)&(y<100)
ah=np.arctan2(y+2,(W0/2+2)-np.abs(x-W0/2)); lengte=np.where(hoekz,ah*90,lengte)
par=np.clip(1-np.hypot((lengte%8)-4,(d-8.5)*1.05)/3.3,0,1)**.5*4.5; hgt=np.where((d>5)&(d<12),par,hgt)
# zwikken: gepunst goud met stralen
r=np.hypot(np.abs(x-W0/2)-(W0/2-8),y-8); stra=(np.cos(ah*26)*.5+.5)**2*2.*ss(10,30,96-d); z=(d>13); hgt=np.where(z,stra+rond(d,13,17)*1.6,hgt)
stip=np.clip(1-np.hypot((ah*180/np.pi)%7.5-3.75,((d-24)))/2.4,0,1)*2.; hgt=np.where(z,hgt+stip,hgt); ro=np.clip(1-r/22,0,1); hgt=np.where(z&(r<24),np.sqrt(ro)*8+np.cos(6*np.arctan2(y-8,np.abs(x-W0/2)-(W0/2-8)))*2.4*(r/22)*ss(24,18,r),hgt)
c=goud(G(hgt.astype(np.float32),.9)*K_*.8); al=np.clip(d*K_+.5,0,1); sd=np.clip(-d,0,99); scha=.72*np.exp(-sd/7)
A=np.where(d>0,1,scha); C=c*al[...,None]; o=np.dstack([np.where((d>0)[...,None],C,np.array([.02,.01,.015])),np.maximum(al,A)]); sch(o,86,'uit/img/lijst.webp')
# zuil
z=rgba('src/zuil.png'); kap=z[:72]; voet=z[582:]; sf=z[72:582]
best=min(range(330,500),key=lambda p:np.abs(sf[p-12:p+10,:,:3]-sf[:22,:,:3]).mean()); print('zuilperiode',best)
st=[kap]; m=sf[:best].copy(); lang=640*0+int(820/64*96)-72-len(voet); s2=np.concatenate([m]*4)[:lang]
zu=np.concatenate([kap,s2,voet]); zu[...,:3]=zu[...,:3]**.95*np.array([1.05,.96,.86]); sch(premul(zu,1.4),84,'uit/img/zuil.webp'); print(zu.shape)
kr=rgba('src/kroon.png'); q=kr[:,321:460]; kr=np.concatenate([q[:,::-1],q],1); sch(premul(kr,2),86,'uit/img/kroon.webp')
# kaartlijst als border-image, en paneel van rood gelakt hout met goud
def rand(s,b,naam,q=88):
    n=s*K_; y,x=np.mgrid[0:n,0:n].astype(np.float32)/K_; d=np.minimum(np.minimum(x,y),np.minimum(s-1/K_-x,s-1/K_-y)); h=rond(d,0,b*.42)*1.6+rond(d,b*.72,b)*1.8
    le=np.where(np.minimum(x,s-x)<np.minimum(y,s-y),y,x); h=np.where((d>b*.42)&(d<b*.72),np.clip(1-np.hypot(le%(b*.45)-b*.225,d-b*.57)/(b*.2),0,1)**.5*2.2,h); c=goud(G(h.astype(np.float32),.7)*K_*.8); sch(np.dstack([c,(d<b).astype(np.float32)]),q,naam)
rand(90,9,'uit/img/rand.webp'); rand(144,14,'uit/img/rand2.webp')
n=512; k=noise(n,n,120,1)*.0; y,x=np.mgrid[0:n,0:n].astype(np.float32); per=lambda a:a
hz=0*x; 
for cx,cy in ((128,128),(384,384),(128,640),(640,128),(384,-128),(-128,384)):
    dx,dy=np.abs(x-cx),np.abs(y-cy); r=np.hypot(dx,dy); a=np.arctan2(dy,dx); hz=np.maximum(hz,np.clip(1-np.abs(r-60-18*np.cos(4*a))/5,0,1)); hz=np.maximum(hz,np.clip(1-np.abs(r-22-9*np.cos(8*a))/4,0,1)); hz=np.maximum(hz,np.clip(1-np.abs(dx/1.+dy/1.-176)/3.5,0,1)*.7)
hz=G(hz,1.5); base=np.array([.135,.035,.04])*(1+.10*np.asarray(Image.fromarray(np.tile(noise(n//2,n//2,20,8),(2,2))).resize((n,n))))[...,None]; gy,gx=np.gradient(hz*4); li=1+(-gx-gy)*.55; g_=np.array([.42,.24,.09])*(li[...,None]); w=(hz*.42)[...,None]; sch(base*li[...,None]*(1-w)+g_*w,80,'uit/img/damast.webp')
# zegels
def rondje(im,cx,cy,r,naam,f=1.15,bg=None):
    a=im[...,:3] if bg is None else im[...,:3]*im[...,3:]+bg*(1-im[...,3:]); p=np.pad(a,((60,60),(60,60),(0,0)),mode='edge')[int(cy-r)+60:int(cy+r)+60,int(cx-r)+60:int(cx+r)+60]
    p=cv2.resize(cv2.GaussianBlur(p,(0,0),.6),(220,220),interpolation=cv2.INTER_CUBIC).clip(0,1); p=kuwa(p,3)*f; sch(p,84,f'uit/img/z_{naam}.webp')
def ach(n):
    y,x=np.mgrid[0:n,0:n].astype(np.float32)/n; g=np.exp(-((x-.5)**2+(y-.45)**2)/.09)[...,None]; return np.array([.16,.03,.04])*(1-g)+np.array([.80,.27,.12])*g
rondje(rgba('src/dom.png'),130,125,122,'hoofd',1.25,ach(256)); rondje(rgba('src/kolonisten.png'),215,95,88,'steden',1.25); rondje(rgba('src/opmars.png'),125,150,92,'meest',1.75); rondje(rgba('src/bron.png'),64,62,58,'holy',1.05,ach(128)); rondje(rgba('src/oogst.png'),235,150,88,'boer',1.05); rondje(rgba('src/ruine.png'),64,58,56,'rond',1.0,ach(128))
import glob,os
from PIL import ImageEnhance
for p in glob.glob('/home/claude/memento2/uit/img/*[0123b].webp'):
    b=os.path.basename(p)
    if b[:3] in('leg','rui','sta'):
        im=Image.open(p).convert('RGBA'); a=np.asarray(im).astype(np.float32)/255; f=1.55 if b[-6]!='b' else 1.5; c=a[...,:3]; c=1-(1-c)**f if b[-6]!='b' else (.30+.95*(c@np.array([.33,.34,.33]))[...,None]**.62)*np.array([.93,.88,.80]); Image.fromarray((np.dstack([c,a[...,3:]]).clip(0,1)*255).astype(np.uint8)).save('uit/img/'+b,quality=92)
