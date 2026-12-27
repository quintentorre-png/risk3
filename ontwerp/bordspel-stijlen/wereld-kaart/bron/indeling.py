# plekken zo leggen dat de grote steden elkaar, de kelk en de boerderij zo min mogelijk afdekken
import numpy as np
from shapely.geometry import Polygon,Point
from shapely.prepared import prep
STAD=(-38,-78,38,25); KELK=(-27,-60,27,54); HOEVE=(-46,-74,58,9)
def over(a,p,c,q): return max(0,min(a[2]+p[0],c[2]+q[0])-max(a[0]+p[0],c[0]+q[0]))*max(0,min(a[3]+p[1],c[3]+q[1])-max(a[1]+p[1],c[1]+q[1]))
def zoek(P,t,seed):
    P=Polygon(P); r=np.random.default_rng(seed); x0,y0,x1,y1=P.bounds; k={'3':3,'2':2,'F':2}[t]
    from shapely import maximum_inscribed_circle as mic
    m=np.array(mic(P).coords[0])*.5+np.array(P.centroid.coords[0])*.5
    I=prep(P.buffer(-29)); H=prep(P); kand=[(x,y) for x in np.arange(x0,x1,7) for y in np.arange(y0,y1,7) if I.contains(Point(x,y))]
    best=(1e18,None)
    def kost(s):
        c=0
        dz=[STAD]*k
        if t=='F':
            dz=[HOEVE,STAD]; hx,hy=s[0]; c+=sum(900 for a in ((-46,2),(56,2),(-42,-58),(46,-58),(58,-30),(0,9)) if not H.contains(Point(hx+a[0],hy+a[1])))
        for a in range(k):
            for q in range(a): c+=over(dz[a],s[a],dz[q],s[q])+max(0,80-np.hypot(*(np.array(s[a])-s[q])))*60
            if t=='3': c+=over(dz[a],s[a],KELK,m)*3
            c+=np.hypot(*(np.array(s[a])-m))*(1.4 if t!='3' else .6)
            if not(t=='F' and a==0): c+=.35*sum(0 if H.contains(Point(s[a][0]+d,s[a][1]+e)) else 300 for d,e in ((-34,8),(34,8),(-30,-30),(30,-30)))
        return c
    for _ in range(14):
        s=[kand[r.integers(len(kand))] for _ in range(k)]; c=kost(s); beter=True
        while beter:
            beter=False
            for a in range(k):
                o=s[a]
                for q in kand if len(kand)<130 else [kand[j] for j in r.choice(len(kand),130,replace=False)]:
                    s2=s[:a]+[q]+s[a+1:]; e=kost(s2)
                    if e<c-1: s,c,beter=s2,e,True
        if c<best[0]: best=(c,s)
    s=[tuple(float(v) for v in p) for p in best[1]]
    return (tuple(float(v) for v in m),s,best[0]) if t=='3' else (None,s,best[0]) if t=='2' else (s[0],s[1:],best[0])
