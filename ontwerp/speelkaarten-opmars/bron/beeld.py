from prent import *
from scipy.ndimage import label, binary_closing, binary_opening, binary_fill_holes, binary_dilation
import subprocess
S=lambda a,n,q=90:Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'k/img/{n}.webp',quality=q)
def kaart(l,st):
    x=[s[0] for s in st]; return np.stack([np.interp(l,x,[s[1][k] for s in st]) for k in range(3)],-1)
# 1 negatief
a=np.asarray(Image.open('opmars.png').convert('RGB')); o=glad_op(a,4,24,sig=.95,wob=.25); S(korrel(o,.8),'neg-voor')
l=o/255@np.array([.3,.55,.15]); S(korrel(kaart(l,[(0,(214,246,244)),(.12,(120,214,226)),(.3,(44,98,150)),(.6,(22,26,58)),(1,(8,8,22))]),.6),'neg-achter')
# 2 gravure / kleur met goud
a=np.asarray(Image.open('rit.png').convert('RGB'))[13:619,12:411]; F=4; o=glad_op(a,F,22,sig=.95,wob=.25)
f=o/255.; l=f@np.array([.3,.55,.15]); H,W=l.shape; y,x=np.mgrid[0:H,0:W].astype(np.float32)
r=np.random.default_rng(2); n=G(r.normal(size=(H,W)).astype(np.float32),14); n/=n.std(); m=G(r.normal(size=(H,W)).astype(np.float32),2); m/=m.std()
def lijnen(h,p,d): t=np.deg2rad(h); u=(x*np.sin(t)+y*np.cos(t)+n*2.2)/p; z=np.abs((u%1)-.5)*2; return np.clip((d+m*.05-z)*p*.5+.5,0,1)
rood=(f[...,0]-f[...,2]>.2)&(l<.35); blauw=(l<.33)&~rood; geel=(f[...,0]-f[...,2]>.35)&(l>.45); wit=(l>.75)&~geel
ink=np.clip((.135-l)*30,0,1); ink=np.maximum(ink,blauw*lijnen(35,11,.52)); ink=np.maximum(ink,rood*lijnen(0,13,.36))
g=np.hypot(*np.gradient(G(o.astype(np.float32).mean(-1),1.6))); ink=np.maximum(ink,np.clip((g-9)/9,0,1))
# achtergrond = geel, rode wolken en de zonneschijf boven de heuvel
zx,zy=int(W*.31+W*.19),int(H*.40); lb,_=label(wit); zon=np.zeros_like(wit)
R=W*.215; cx,cy=W*.497,H*.405
schijf=np.hypot(x-cx,y-cy)<R*1.12
for k in np.unique(lb[schijf]):
    if k:
        c=lb==k; 
        if c.sum()>4000 and (c&schijf).sum()/c.sum()>.97: zon|=c
lr,_=label(rood); groot=np.zeros_like(rood)
sz=np.bincount(lr.ravel()); groot=(sz>6000)[lr]&rood
bg=geel|zon|groot; fig=~binary_dilation(bg,iterations=2); fig=binary_opening(fig,iterations=2)
fig[int(H*.905):]=0; lb,_=label(fig); sz=np.bincount(lb.ravel()); sz[0]=0; print(sorted(sz)[-5:],zon.sum())
fig=lb==sz.argmax(); np.save('fig.npy',fig)
Image.fromarray(np.dstack([o.astype(np.uint8),(fig*255).astype(np.uint8)]),'RGBA').save('fig.png')
np.savez('rit.npz',o=o.astype(np.uint8),ink=(ink*255).astype(np.uint8),zon=zon,geel=geel,fig=fig)
W_=Image.new('RGB',(1330,1000),(0,160,0)); im=Image.open('fig.png').resize((660,1000)); W_.paste(im,(0,0),im); W_.paste(Image.fromarray(((1-ink)*255).astype(np.uint8)).resize((660,1000)),(670,0)); W_.save('/tmp/n.jpg')
