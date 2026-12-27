from prent import *
def S(a,n,q=90): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'k/img/{n}.webp',quality=q)
z=np.load('rit.npz'); o=z['o'].astype(np.float32); ink=z['ink']/255.; H,W=ink.shape
# inktlaag als doorzichtige PNG
Image.fromarray(np.dstack([np.full((H,W,3),(28,20,30),np.uint8),(ink*255).astype(np.uint8)]),'RGBA').save('k/img/inkt.webp',quality=90)
y,x=np.mgrid[0:H,0:W].astype(np.float32); cx,cy=W*.497,H*.405
a=np.arctan2(y-cy,x-cx); d=np.hypot(x-cx,y-cy); s=np.clip((np.abs(((a/(2*np.pi)*36)%1)-.5)-.25)*d*.18+.5,0,1)[...,None]
goud=np.array([248,212,104],np.float32)*s+np.array([226,164,44],np.float32)*(1-s)
goud=goud+(np.array([255,240,190])-goud)*np.clip(1-(d-W*.2)/(W*.45),0,1)[...,None]*.55
g=G(z['geel'].astype(np.float32),1.2)[...,None]; k=o*(1-g)+goud*g
f=k/255; rd=(f[...,0]-f[...,2]>.2)&(f@[.3,.55,.15]<.35); k[rd]=k[rd]*[1.22,.95,1.0]   # rood iets voller
k=korrel(k,.7); S(k,'kleur')
fg=G(z['fig'].astype(np.float32),1.2); fg[int(H*.865):]=0
Image.fromarray(np.dstack([k,fg*255]).clip(0,255).astype(np.uint8),'RGBA').save('k/img/figuur.webp',quality=90)
for n,u,c in (('weg','reis-voor',1),('door','reis-achter',1.18)):
    a=np.asarray(Image.open(n+'.png').convert('RGB')); q=glad_op(a,4,32,sig=.9,wob=.25); q=np.clip(q*c,0,255); S(korrel(q,.6),u)
