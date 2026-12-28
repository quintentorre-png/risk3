# mantelfakkel.py · de mantels met een brandende fakkel in de hand (mantel-fakkel.png, getekend door PixelLab naar ontwerp/mantels/mantel.png).
# Zelfde maten en voet als assets/stuk/ en assets/gevecht/. Schrijft uit/mf-<naam>d.webp (dagkleur, zonder vlam), uit/mf-<naam>n.webp (nacht, verlicht door
# de eigen vlam), uit/mg-<naam>.webp (groot, voor het gevecht, met vlam), uit/vlam0..3.webp en uit/fakkel.json (waar de vlam zit, in bordmaten).
import sys,json,types,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
R='/home/claude/risk3/'
s=open(R+'tools/mantels.py').read().rsplit('main()',1)[0]; M=types.ModuleType('m'); M.__file__=R+'tools/mantels.py'; exec(compile(s,'mantels','exec'),M.__dict__)
def G(im,maat,pl,k,N):
    n=len(set(im.convert('RGB').quantize(N,method=Image.MEDIANCUT,dither=Image.Dither.NONE).tobytes()))
    while True:
        try: return M.groter(im,maat,pl,k,n)
        except IndexError: n-=1
BORD=[(66,90),(101,105.6)]
S=M.los(Image.open('mantel-fakkel.png').convert('RGBA')); hoog=[max(q.height for q in S[g*5:g*5+5]) for g in (0,1)]
def vlam(q,geel):       # de vlam: fel oranje en geel rechtsboven, met de inktlijn eromheen
    a=np.array(q).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; H,W=r.shape; f=(a[...,3]>0)&(r>200)&(g>60)&(b<110)&(r-b>110)
    f&=np.arange(W)[None]>W*(.72 if geel else .55); f&=np.arange(H)[:,None]<H*.34; l,n=nd.label(nd.binary_dilation(f)); gr=np.bincount(l.ravel()); gr[0]=0; m=(l==gr.argmax())
    m=nd.binary_dilation(m)&(a[...,3]>0)&~((r>225)&(g>215)&(b>190)); ys,xs=np.nonzero(m); return m,(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
NACHT=np.array([.62,.66,.90]); WARM=np.array([1.10,1.0,.86]); uit={}; rng=np.random.default_rng(2)
def nacht(o,vx,vy,R_):
    a=np.array(o).astype(np.float32); H,W=a.shape[:2]; Y,X=np.mgrid[0:H,0:W]; r=nd.zoom(rng.random((H//10+2,W//10+2)),10,order=3)[:H,:W]-.5
    d=1-np.hypot(X-vx,(Y-vy)*.8)/R_+r*.07; t=np.select([d>.62,d>.40,d>.2],[1,.72,.36],0)[...,None]; c=a[...,:3]; a[...,:3]=np.clip(c*NACHT*(1-t)+c*WARM*t,0,255); return Image.fromarray(a.astype('uint8'),'RGBA')
los_=None
for i,q in enumerate(S):
    p,g=i%5,i//5; m,bb=vlam(q,i==2); ink=M.inkt(q,p); A=np.array(ink); B=np.array(q); A[m]=B[m]; vol=Image.fromarray(A); kaal=A.copy(); kaal[m]=[248,240,220,255]; kaal=Image.fromarray(kaal)
    fl=np.array(q); fl[~m]=0; fl=Image.fromarray(fl)
    kw,kh=M.KADER[g]; eigen=(hoog[g]/q.height)**.5; a=np.array(q.getchannel('A'))>60; vx=np.where(a[int(q.height*.95):].any(0))[0]; vx=(vx.min()+vx.max()+1)/2
    eigen*=min(1,(kh*M.VOET-2)/(q.height*eigen),(kw/2-2)/(max(vx,q.width-vx)*eigen)); n=('ruiter' if g else 'leger')+M.NAAM[p]
    for soort,(w,h) in (('stuk',M.STUK[g]),('gevecht',M.GEVECHT[g])):
        k=h/kh*eigen; pl=(w/2-vx*k,h*M.VOET-q.height*k); fx,fy=pl[0]+(bb[0]+bb[2])/2*k,pl[1]+(bb[1]+bb[3])/2*k; o=G(vol if soort=='gevecht' else kaal,(w,h),pl,k,48)
        if soort=='gevecht': nn=np.array(nacht(o,fx,fy,h*.95))
        if soort=='gevecht':
            mk=np.zeros((h,w)); Y,X=np.mgrid[0:h,0:w]; yy=((Y+.5-pl[1])/k-.5); xx=((X+.5-pl[0])/k-.5); mk=np.clip(nd.map_coordinates(nd.gaussian_filter(m.astype(float),.5),[yy,xx],order=1)*2-.5,0,1)[...,None]
            d=np.array(o).astype(float); nn=nn*(1-mk)+d*mk; Image.fromarray(nn.astype('uint8'),'RGBA').save(f'stukken/mg-{n}.webp',quality=88,method=5)
        else:
            o.save(f'stukken/mf-{n}d.webp',quality=88,method=5); nacht(o,fx,fy,h*.95).save(f'stukken/mf-{n}n.webp',quality=88,method=5)
            u=BORD[g][0]/w; uit[n]=[round((fx-w/2)*u,1),round((fy-h*M.VOET)*u,1),round((bb[2]-bb[0])*k*u,1),round((bb[3]-bb[1])*k*u,1)]
            if i==0:       # vier standen van de vlam: de top zwiept, de voet blijft staan
                K=8.; W,H=bb[2]-bb[0],bb[3]-bb[1]; big=np.array(G(fl.crop(bb),(int(W*K)+80,int(H*K)+80),(40,60),K,14)).astype(np.float32); hh,ww=big.shape[:2]; Y,X=np.mgrid[0:hh,0:ww].astype(np.float32)
                for j,(z,sy) in enumerate(((0,1),(1,1.09),(-.6,.94),(-1.1,1.05))):
                    u_=np.clip((hh-20-Y)/hh,0,1); sx=z*u_**1.6*26+np.sin(u_*7+j*1.7)*u_*7; yy=hh-20-(hh-20-Y)/sy; al=big[...,3:]/255; pr=np.dstack([big[...,:3]*al,big[...,3]]); r=np.dstack([nd.map_coordinates(pr[...,c],[yy,X-sx],order=1) for c in range(4)]); r[...,:3]/=np.maximum(r[...,3:]/255,.01)
                    Image.fromarray(np.clip(r,0,255).astype('uint8'),'RGBA').resize((ww//2,hh//2),Image.LANCZOS).save(f'stukken/vlam{j}.webp',quality=90,method=5)
                uit['vlam']=[ww/K/W,hh/K/H,(60+H*K/2)/hh]
    print(n,bb,uit[n])
json.dump(uit,open('stukken/fakkel.json','w'),default=float); print(json.dumps(uit,default=float))
P=[Image.open(f'stukken/{f}-{n}.webp').convert('RGBA') for f,sf in (('mf','d'),('mf','n')) for n in [x+sf for x in ('leger0','leger1','leger2','leger3','legerb')]]+[Image.open(f'stukken/mf-ruiter{x}n.webp').convert('RGBA') for x in '0123b']
o=Image.new('RGBA',(1500,1100),(52,60,80,255))
for i,q in enumerate(P): q=q.resize((q.width*340//q.height,340)) ; o.alpha_composite(q,((i%5)*290,(i//5)*350))
for j in range(4): o.alpha_composite(Image.open(f'stukken/vlam{j}.webp').convert('RGBA').resize((60,100)),(1430,j*110))
o.convert('RGB').save('../f/mf.png')
