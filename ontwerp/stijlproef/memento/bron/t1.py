from grav import *
import time;t=time.time()
def tb(H,W):
    y=np.linspace(0,1,H)[:,None,None]; sky=np.array([.86,.94,1.]);gr=np.array([1.,.93,.78]); k=ss(.6,.75,y); return sky*(1-k)+gr*k
a=load('src/bom.png'); r,_,_=grav(a,690,887,4.6,tint=tb); save(r,'/tmp/m1.png')
a=load('src/heer.png'); r2,_,_=grav(a,690,887,4.6,g=.62,lo=.62); save(r2,'/tmp/m2.png')
save(np.concatenate([r,r2],1),'/tmp/m.png');print(time.time()-t)
