from bord import *
import json
zee(); golven(); reus(); golf(60,908,1.5); golf(185,905,1.1); golf(1225,905,1.2,-1); golf(690,905,.9); golf(1090,900,.8,-1); eiland(); handen()
open('/tmp/b.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{BW}" height="{BH}" viewBox="0 0 {BW} {BH}"><defs>{"".join(defs)}</defs>{"".join(o)}</svg>')
# legers zetten
vg=[]  # vingertoppen
def zet(i):
    n=legers.get(i,0); st=['r']*(n//5)+['l']*(n%5); ys,xs=np.where((L==i)[::8,::8]); c=[(x*8/K,y*8/K) for x,y in zip(xs,ys) if DB[y*8,x*8]>7]
    def kost(x,y):
        k=0
        for j,(a,b) in enumerate(sl[i]):
            dx,dy=abs(x-a),y-b
            if f'{i}.{j}' in steden and dx<36 and -36<dy<=2: k+=60*min(1,(36-dx)/12)
            if dx<33 and -13<dy<45: k+=60*min(1,(33-dx)/14)*min(1,min(dy+13,45-dy)/8+.1)
        if i in nat and T[i]['t'] in '3FWC':
            a,b=nat[i]; dx,dy=abs(x-a),y-b
            br=25 if T[i]['t']=='W' else 34
            if dx<br and -12<dy<48: k+=(26 if T[i]['t']!='C' else 60)*min(1,(br-dx)/12)
        k+=max(0,16-DB[int(y*K),int(x*K)])*1.2+.0*y
        for ex in (-9,9):
            for ey in (12,26):
                if not (0<=int((y-ey)*K)<H and L[int((y-ey)*K),min(W-1,int((x+ex)*K))]==i): k+=9
        return k
    ks=np.array([kost(*z) for z in c]); C=np.array(c); best=None
    for q in np.argsort(ks)[:60]:
        tot=0; g=[]
        for s in st:
            v=ks+np.hypot(C[:,0]-C[q,0],(C[:,1]-C[q,1])*1.3)*.45
            for a,b,t in g:
                w=30 if 'r' in (s,t) else 21; v=v+300*((np.abs(C[:,0]-a)<w)&(np.abs(C[:,1]-b)<(15)))+40*((np.abs(C[:,0]-a)<w*.45)&(np.abs(C[:,1]-b)<24))
            m=v.argmin(); tot+=v[m]; g.append((*C[m],s))
        if best is None or tot<best[0]: best=(tot,g)
    return sorted([[round(float(x),1),round(float(y),1),s] for x,y,s in best[1]],key=lambda z:z[1])
D={'v':[dict(d='M'+'L'.join(f'{x:.0f},{y:.0f}' for x,y in PAD[i])+'Z',s=SOORT[T[i]['t']],e=eig[i],n=legers.get(i,0),p=[[round(float(a),1),round(float(b),1)] for a,b in sl[i]],l=zet(i) if legers.get(i) else []) for i in range(33)],'st':steden}
json.dump(D,open('/tmp/d.json','w'),separators=(',',':')); print(len(json.dumps(D)))
