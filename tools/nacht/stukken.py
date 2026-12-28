# stukken.py: elk stuk van het bord in de kleren van elk uur, kant en klaar als één plaatje (geen lagen meer op het scherm, dat scheelt veel tekenwerk).
# Uit: assets/nacht/<avond|schemer|nacht>/<stuk>.webp, <stuk>-l en -r (vuurlicht van links of rechts), <stuk>-f (met de fakkel in de hand), en assets/nacht/schaduw/<stuk>.webp
# Draaien: python3 tools/nacht/stukken.py ontwerp/nacht/stukken   (daar staan mf-*, mg-*, vlam*, sl-*, vleer*, licht-*, uit mantelfakkel.py, knip.py en licht.py; die drie draai je in ontwerp/nacht)
import sys,os,glob,json,shutil,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../'); BR=sys.argv[1]; UIT=R+'assets/nacht/'
A=lambda *v:np.array(v,np.float32)
rand=lambda al,dx,dy,d:np.clip(al-nd.shift(al,(dy*d,dx*d),order=1),0,1)   # het stuk van de rand dat naar het licht kijkt
def lees(p): return np.array(Image.open(p).convert('RGBA')).astype(np.float32)
def schrijf(a,p,q=84):
    os.makedirs(os.path.dirname(p),exist_ok=True); Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA').save(p,'WEBP',quality=q,method=6,alpha_quality=92)
def meng(o,c,k):  # laag c met sterkte k over o, dezelfde vorm
    r=o.copy(); r[...,:3]=o[...,:3]*(1-k)+c*k; return r
def kleed(a,naam,soort):
    al=a[...,3]/255; c=a[...,:3]; H,W=al.shape; d=max(1.5,W/60); lum=c@A(.3,.59,.11)
    def uit(c2,l,kl,re=None):
        c2=c2*(1-l[...,None])+A(*kl)*l[...,None]
        return c2 if re is None else c2*(1-re[...,None])+A(255,190,104)*re[...,None]
    li=rand(al,1,.5,d)*(lum>120); av=uit(c*A(1,.83,.64),li*.8,(255,232,170)); na=c*(A(.8,.8,.95) if soort=='stuk' else A(.6,.66,.93)); heet=None
    if naam=='schutterstoren': heet=(c[...,0]>185)&(c[...,2]<95)
    if naam=='boerderij': f=W/660; heet=np.zeros(al.shape,bool); heet[int(634*f):int(800*f),int(196*f):int(392*f)]=True
    if naam=='vesting':
        w=Image.new('L',(660,912)); q=ImageDraw.Draw(w)
        for x,y,b,h in ((327,450,15,24),(222,650,11,19),(442,650,11,19),(327,752,17,30)): q.rectangle((x-b,y-h+b,x+b,y+h),fill=255); q.ellipse((x-b,y-h,x+b,y-h+2*b),fill=255)
        q=np.array(w.resize((W,H),Image.LANCZOS))/255.; r=nd.maximum_filter(q,3); na=na*(1-r[...,None])+A(24,18,30)*r[...,None]; na=na*(1-q[...,None])+A(255,206,92)*q[...,None]
    if heet is not None: na[heet]=np.minimum(255,c[heet]*1.08)
    na=uit(na,li*.75,(226,238,255),rand(al,-1,0,d*1.2)*(lum>120)*.8 if soort=='stuk' else None)
    o={'avond':meng(a,av,1),'nacht':meng(a,na,1),'schemer':meng(meng(a,av,.55),na,.55)}
    Y,X=np.mgrid[0:H,0:W]; rr=nd.zoom(np.random.default_rng(3).random((H//9+3,W//9+3)),9,order=3)[:H,:W]-.5; vuur={}
    for z,x0 in (('l',.12*W),('r',.88*W)):   # verlicht door een fakkel ernaast, in vlakke treden
        q=1-np.hypot((X-x0)/W,(Y-.45*H)/H*.8)/.95+rr*.08; vuur[z]=np.select([q>.62,q>.42,q>.24],[1,.68,.34],0)[...,None]
    return o,vuur,np.clip(c*A(1.12,1,.8),0,255)
def stuk(pad,naam,soort,mx=9999):
    im=Image.open(pad).convert('RGBA')
    if im.width>mx: im=im.resize((mx,round(im.height*mx/im.width)),Image.LANCZOS)
    a=np.array(im).astype(np.float32); o,vuur,warm=kleed(a,naam,soort)
    for u,b in o.items():
        if u!='nacht' and naam.startswith('sl-') and u=='avond': continue
        if naam=='schutterstoren' and u!='avond': b=meng(b,warm,np.maximum(vuur['l'],vuur['r'])*.7)
        elif soort in('stuk','stad') and u!='avond':
            for z in 'lr': schrijf(meng(b,warm,vuur[z]*.85),f'{UIT}{u}/{naam}-{z}.webp')
        schrijf(b,f'{UIT}{u}/{naam}.webp')
    if soort=='vleugel': return
    s=im.resize((max(1,im.width//3),max(1,im.height//3))); b=np.array(s).astype(np.float32); b[...,:3]=[24,18,30]; schrijf(b,f'{UIT}schaduw/{naam}.webp',60)
shutil.rmtree(UIT,ignore_errors=True) if '--schoon' in sys.argv else None
for f in sorted(glob.glob(R+'assets/stuk/*.webp')):
    n=os.path.basename(f)[:-5]
    if not n.startswith(('leger','ruiter')): continue
    stuk(f,n,'stuk'); d,k=lees(f'{BR}/mf-{n}d.webp'),lees(f'{BR}/mf-{n}n.webp')
    schrijf(k,f'{UIT}nacht/{n}-f.webp'); m=meng(d,k[...,:3],.55); m[...,3]=np.maximum(d[...,3],k[...,3]); schrijf(m,f'{UIT}schemer/{n}-f.webp'); shutil.copy(f'{BR}/mg-{n}.webp',UIT+f'groot-{n}.webp')
for n in('vesting','boerderij','schutterstoren'): stuk(R+f'assets/stad/{n}.webp',n,'stad',440)
for n in('haas','das','schaap','graas','geit','kat'): stuk(R+f'assets/dier/{n}.webp',n,'dier')
stuk(R+'assets/bord/arend-staat.webp','arend-staat','dier')
for n in('haas','schaap','geit'): stuk(f'{BR}/sl-{n}.webp','sl-'+n,'dier')
for i in(0,1):
    a=lees(f'{BR}/vleer{i}.webp'); schrijf(kleed(a,'vleer','dier')[0]['nacht'],f'{UIT}vleer{i}.webp')
for i in range(4): shutil.copy(f'{BR}/vlam{i}.webp',UIT)
for u in('ochtend','avond','schemer','nacht'): shutil.copy(f'{BR}/licht-{u}.webp',UIT)
for i in range(3): shutil.copy(f'{BR}/ramen{i}.webp',UIT)
shutil.copy(f'{BR}/grond.webp',UIT)
g=np.zeros((1186,2402,4),np.float32)
for i in range(3):
    b=lees(f'{BR}/glim{i}.webp'); m=b[...,3]>g[...,3]; g[m]=b[m]
schrijf(g,UIT+'glim.webp')
