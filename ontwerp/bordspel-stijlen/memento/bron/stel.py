# legers een plek geven en gegevens voor de pagina
from kaart import *
z=np.load('/tmp/land.npz'); L=z['L']; DB=z['DB']; pl=json.load(open('plek.json')); f=[]
sl={int(k):v for k,v in pl['sl'].items()}; nat={int(k):v for k,v in pl['nat'].items()}
for i,t in enumerate(T):
    n=legers.get(i,0); st=['r']*(n//5)+['l']*(n%5); pos=[]
    if n:
        ys,xs=np.mgrid[0:BH:4,0:BW:4]; m=(L[::8,::8]==i)&(DB[::8,::8]>(20 if i==0 else 13)); c=np.stack([xs[m],ys[m]],1).astype(float)
        k=np.zeros(len(c))
        for _,x,y in sl[i]: d=np.hypot(c[:,0]-x,(c[:,1]-y)*1.1); k+=np.where(d<38,(38-d)*9,0)+np.where((np.abs(c[:,0]-x)<24)&(c[:,1]-y>0)&(c[:,1]-y<48),130,0)
        if i in nat:
            w=dict(F=24,W=22,M=0,D=30,C=62)
            x,y=nat[i]; x+=9*(t['t']=='C'); R={'F':28,'W':24,'M':0,'D':34,'C':58,'3':26}.get(t['t'],0); 
            if t['t']=='D': yy,xx=np.where(L[::8,::8]==i); x,y=xx.mean()*4,yy.mean()*4
            d=np.hypot(c[:,0]-x,(c[:,1]-y)*1.2); k+=np.where(d<R,(R-d)*4,0)
        top=np.array([L[max(0,int((y-30)*K)),int(x*K)]!=i for x,y in c]); k+=top*45          # hoofd liever niet over de grens
        best=None
        for ci in range(0,len(c),3):
            kk=k.copy(); q=[]; tot=0; o=c[ci]
            for s in st:
                r=26 if s=='r' else 0
                e=kk+np.hypot(c[:,0]-o[0],(c[:,1]-o[1])*1.5)*.9; j=e.argmin(); q.append((s,*c[j])); tot+=e[j]
                d=np.hypot(c[:,0]-c[j,0],(c[:,1]-c[j,1])*1.35); R=27 if s=='r' else 20; kk+=np.where(d<R,(R-d)*30,0)
            if best is None or tot<best[0]: best=(tot,q)
        pos=[[s,round(x),round(y)] for s,x,y in best[1]]
    d='M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in PAD[i][::3])+'Z'; e=eig[i]
    f.append(dict(i=i,s=SOORT[t['t']],o=e,l=n,d=d,b=sl[i],a=pos,n=t['n']))
assert sum(len(x['b']) for x in f)==43 and set(steden)<={f"{x['i']}.{b[0]}" for x in f for b in x['b']}
# zegels narekenen
from collections import Counter
C=lambda q:Counter(eig[i] for i in q if eig[i] in (0,1,2,3)); print('gebieden',C(range(33)),'boerderij',C([i for i,t in enumerate(T) if t['t']=='F']),'rond',C(T[0]['n']),'noord',C([6,8,23,24,27,28]),'steden',Counter(eig[int(s.split('.')[0])] for s in steden))
open('uit/velden.js','w').write('const VELDEN='+json.dumps(f,separators=(',',':'))+';const STEDEN='+json.dumps(steden)+';')
