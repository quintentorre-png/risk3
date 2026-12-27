# leer.py uit.json epochs glob... : traint het netwerk; laatste 5% van de bestanden is de toets
import numpy as np,glob,sys,json,time
uit,ep,init=sys.argv[1],int(sys.argv[2]),sys.argv[3];rng=np.random.default_rng(1)
tr,te=[],[]
for g in sys.argv[4:]:
  fs=sorted(glob.glob(g));k=max(1,len(fs)//20);te+=fs[:k];tr+=fs[k:]
def lees(fs):return np.concatenate([np.fromfile(f,'f4') for f in fs])
import os
K=int(os.environ.get('K','103'));MX=float(os.environ.get('MX','1'));L=lambda fs:lees(fs).reshape(-1,K+2)
D,E=L(tr),L(te);print(D.shape,E.shape)
H1,H2=int(os.environ.get('H1','32')),16
if init!='-':
  j=json.load(open(init));W=[np.array(j['w1'],'f4').reshape(K,-1),np.array(j['b1'],'f4'),np.array(j['w2'],'f4').reshape(-1,H2),np.array(j['b2'],'f4'),np.array(j['w3'],'f4').reshape(-1,1),np.array([j['b3']],'f4')];H0=len(W[1])
  if H1>H0:W[0]=np.hstack([W[0],rng.normal(0,.05,(K,H1-H0)).astype('f4')]);W[1]=np.concatenate([W[1],np.zeros(H1-H0,'f4')]);W[2]=np.vstack([W[2],rng.normal(0,.02,(H1-H0,H2)).astype('f4')])
  H1=len(W[1])
else:W=[rng.normal(0,(2/40)**.5,(K,H1)),np.zeros(H1),rng.normal(0,(2/H1)**.5,(H1,H2)),np.zeros(H2),rng.normal(0,.1,(H2,1)),np.array([-1.1])];W=[w.astype('f4') for w in W]
def fw(x):
  a=x@W[0]+W[1];h=np.maximum(a,0);b=h@W[2]+W[3];g=np.maximum(b,0);return h,g,(g@W[4]+W[5])[:,0]
def loss(E):
  _,_,z=fw(E[:,:K]);y=E[:,K];return float(np.mean(np.logaddexp(0,z)-y*z))
m=[np.zeros_like(w) for w in W];v=[np.zeros_like(w) for w in W];t=0;B=1024;n=len(D);T=ep*(n//B);lr0=2e-3 if init=='-' else 1e-3;t0=time.time()
for e in range(ep):
  P=rng.permutation(n)
  for i in range(n//B):
    d=D[P[i*B:(i+1)*B]];x,y=d[:,:K],MX*d[:,K+1]+(1-MX)*d[:,K];h,g,z=fw(x);p=1/(1+np.exp(-z));dz=((p-y)/B)[:,None]
    g3=g.T@dz;d2=(dz@W[4].T)*(g>0);g2=h.T@d2;d1=(d2@W[2].T)*(h>0);G=[x.T@d1,d1.sum(0),g2,d2.sum(0),g3,dz.sum(0)]
    t+=1;lr=lr0*(1-t/T)+1e-5
    for k in range(6):
      if k%2==0:G[k]=G[k]+1e-5*W[k]
      m[k]=.9*m[k]+.1*G[k];v[k]=.999*v[k]+.001*G[k]**2;W[k]-=(lr*(m[k]/(1-.9**t))/(np.sqrt(v[k]/(1-.999**t))+1e-7)).astype('f4')
  print(e,round(loss(D[:100000]),4),round(loss(E),4),round(time.time()-t0),flush=True)
q=E[:,K].mean();print('basis',-(q*np.log(q)+(1-q)*np.log(1-q)))
r=lambda a:[float('%.4g'%x) for x in a.ravel()]
json.dump(dict(w1=r(W[0]),b1=r(W[1]),w2=r(W[2]),b2=r(W[3]),w3=r(W[4]),b3=r(W[5])[0]),open(uit,'w'))
