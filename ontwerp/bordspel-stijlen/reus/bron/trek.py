# maakt van een klein pixelbeeld een strakke prent met vlakke kleuren (houtsnede), zonder pixels
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G, label, median_filter, zoom
def ramp(c):
    l=float(c.mean()); x=[0,45,110,165,200,225,255]; R=np.array([(20,19,26),(20,19,26),(118,112,98),(170,163,142),(214,204,176),(240,230,204),(250,243,224)]); return np.array([np.interp(l,x,R[:,j]) for j in range(3)])
def trek(naam,schaal,kl=8,uit=None,glad=.75,los=False,dikte=0):
    im=Image.open(f'src/{naam}.png').convert('RGBA'); a=np.asarray(im).astype(np.float32); al=a[...,3]>128; rgb=a[...,:3]*al[...,None]
    q=Image.fromarray(rgb.astype(np.uint8)).quantize(kl,method=Image.MEDIANCUT,kmeans=3,dither=0); ix=np.asarray(q); pal=np.array(q.getpalette()[:kl*3],np.float32).reshape(-1,3)[:kl]
    if los:
        d=rgb.sum(-1)<60
        if naam=='schedel':
            yy,xx=np.mgrid[:512,:512]; rgb[(yy>468)&((xx<88)|((xx>206)&(xx<262)))]=0; rgb[(yy>455)&(xx>206)&(xx<262)]=0; rgb[(yy>479)&(xx<124)]=0; ix=np.array(ix); ix[rgb.sum(-1)==0]=int(np.argmin(pal.sum(1))); d=rgb.sum(-1)<60
        lb,n=label(d); e=set(np.unique(np.concatenate([lb[0],lb[:,0],lb[:,-1],lb[-1]])))-{0}
        sz=np.bincount(lb.ravel()); 
        buiten=np.isin(lb,list(e)); al=~buiten
    dk=[k for k in range(len(pal)) if pal[k].sum()<130]; nd=~np.isin(ix,dk)
    st=np.stack([G(((ix==k)&nd).astype(np.float32),.9 if los else .5)*(0 if k in dk else 1) for k in range(len(pal))]); ix=np.where(nd,st.argmax(0),ix)
    SS=2; h,w=ix.shape; W,H=int(w*schaal)*SS,int(h*schaal)*SS
    up=lambda m:np.asarray(Image.fromarray(G(m.astype(np.float32),glad)).resize((W,H),Image.BICUBIC))
    best=np.full((H,W),-1,np.float32); out=np.zeros((H,W,3),np.float32)
    for k in range(len(pal)):
        donker=pal[k].sum()<130; m=up(ix==k)*(1.18+dikte if donker else 1); b=m>best; best[b]=m[b]; out[b]=pal[k]
    ll=np.zeros((H,W),np.int16); best[:]=-1
    for k in range(len(pal)):
        m=up(ix==k)*(1.18+dikte if k in dk else 1); b=m>best; best[b]=m[b]; ll[b]=k
    best[:]=-1; r2=SS*schaal*(.62 if los else .42)
    for k in range(len(pal)):
        m=G((ll==k).astype(np.float32),r2)*(1.12 if k in dk else 1); b=m>best; best[b]=m[b]; out[b]=ramp(pal[k]) if los else pal[k]
    A=(G(up(al),2)>.5).astype(np.float32)
    if los:  # eigen contour eromheen
        from scipy.ndimage import distance_transform_edt as DT
        d=DT(A<.5); out[A<.5]=(20,19,26); A=(d<2.2*SS).astype(np.float32)
    o=np.dstack([out,A*255]).reshape(H//SS,SS,W//SS,SS,4); al_=o[...,3:]/255; c=(o[...,:3]*al_).sum((1,3))/np.maximum(al_.sum((1,3)),1e-3)
    r=Image.fromarray(np.dstack([c,al_.mean((1,3))*255]).clip(0,255).astype(np.uint8),'RGBA')
    if uit: r.save(uit)
    return r
if __name__=='__main__':
    trek('schedel',1.9,7,'/tmp/schedel.png',.8,True); trek('ribben',2,6,'/tmp/ribben.png',.8,True); trek('kasteel',1.2,9,'/tmp/kasteel.png',.55,dikte=.1)
    for n in ('bom','kolonisten','opmars','heer','oogst'):
        r=trek(n,1.5,18,None,.62).convert('RGB'); a=np.asarray(r).astype(np.float32); h,w=a.shape[:2]; rg=np.random.default_rng(3)
        nerf=G(rg.normal(size=(h,w)),(.6,40))*6+G(rg.normal(size=(h,w)),.7)*1.0
        a=(a*.93+np.array([18,13,10]))*(1+.022*nerf[...,None])*np.array([1,.975,.90]); Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'uit/img/{n}.webp',quality=84)
