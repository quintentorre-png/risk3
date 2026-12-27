"""Kruisvuur zonder vulkanen (zeshoeken) en een organische versie met exact dezelfde grenzen.
Organisch: de grenslijnen gedragen zich als schuim (elk veld een eigen doelgrootte), daarna een grillige rand.
Uitvoer: kruisvuur.json"""
import json,math,random,sys
import numpy as np
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from shapely.geometry import Polygon
from shapely.ops import unary_union
import honing
TOT=dict(D=1,M=2,F=2,W=1,C=3); TOT.update({'2':2,'3':4}) # slots per veld, met het natuurlijke slot erbij
from honing import *
from maps import adjacency
def basis():
    # vakken zelf ook bewaren, zodat de organische versie dezelfde grenzen krijgt
    keep={};oud=honing.pack
    def vang(id,P,T,H,*a,**k): keep['P']=P;return oud(id,P,T,H,*a,**k)
    honing.pack=vang
    try: m=honing.w_kruis_slots()
    finally: honing.pack=oud
    for t,p in zip(m['tiles'],keep['P']):
        if t['t']=='D': continue
        assert len(p)==TOT[t['t']],(t['t'],p) # een zeshoek per slot
        t['cel']=[[round(v,1) for v in XY(c)] for c in p] # eerste = natuurlijke slot
        # lijnen tussen de zeshoeken binnen een veld
        naad=[[u for u in hoeken(c) if any(math.dist(u,v)<4 for v in hoeken(d))] for i,c in enumerate(p) for d in p[:i]]
        t['in']=''.join('M%.1f,%.1fL%.1f,%.1f'%(*z[0],*z[1]) for z in naad if len(z)==2)
    return m,keep['P']
def hoeken(c):
    return [(XY(c)[0]+R*math.cos(math.radians(60*k+30)),XY(c)[1]+R*math.sin(math.radians(60*k+30))) for k in range(6)]
def organisch(seed,stil=False):
    m,P=basis();rng=random.Random(seed);nr=np.random.default_rng(seed);n=len(P)
    pts=[];idx={}
    def vid(p):
        k=(round(p[0]),round(p[1]))
        for a in(-1,0,1):
            for b in(-1,0,1):
                if (k[0]+a,k[1]+b) in idx: return idx[k[0]+a,k[1]+b]
        idx[k]=len(pts);pts.append(p);return idx[k]
    D={} # gerichte rand -> veld links ervan
    for i,p in enumerate(P):
        for c in p:
            h=[vid(q) for q in hoeken(c)]
            for a,b in zip(h,h[1:]+h[:1]): D[a,b]=i
    own=lambda a,b:D.get((a,b),-1)
    B=[(a,b) for a,b in D if D[a,b]!=own(b,a)]
    # elke hexrand in 3 stukjes
    sub={}
    def split(a,b):
        if (a,b) in sub: return sub[a,b]
        k=[]
        for t in(1/3,2/3): k.append(len(pts));pts.append(tuple(np.array(pts[a])*(1-t)+np.array(pts[b])*t))
        sub[a,b]=k;sub[b,a]=k[::-1];return k
    nxt=defaultdict(dict)
    for a,b in B:
        s=[a]+split(a,b)+[b]
        for u,v in zip(s,s[1:]): nxt[D[a,b]][u]=v
    ring=[]
    for i in range(n):
        s=u=next(iter(nxt[i]));r=[]
        while 1:
            r.append(u);u=nxt[i][u]
            if u==s: break
        assert len(r)==len(nxt[i]);ring.append(r)
    X=np.array(pts,float);E0={tuple(sorted(e)) for r in ring for e in zip(r,r[1:]+r[:1])}
    E=np.array(sorted(E0));deg=np.bincount(E.ravel(),minlength=len(X));zij=defaultdict(int)
    for r in ring:
        for e in zip(r,r[1:]+r[:1]): zij[tuple(sorted(e))]+=1
    kust=np.zeros(len(X),bool)
    for e,k in zij.items():
        if k==1: kust[list(e)]=True
    # grote vervorming: ongelijke landmassa
    Y=X.copy()
    for _ in range(9):
        c=nr.uniform(-430,430,2);v=nr.normal(0,1,2);v*=nr.uniform(35,85)/np.linalg.norm(v)
        X+=v*np.exp(-((Y-c)**2).sum(1)/(2*190**2))[:,None]
    cel=Polygon(Y[ring[1]]).area/len(P[1])
    # doelgrootte loopt mee met het aantal slots; woestijn en hoofdstad zijn vrij
    doel=cel*np.array([rng.uniform(1.4,2.6) if t['t']=='D' else {1:1.15,2:2.05,3:3.15,4:4.3}[TOT[t['t']]]*rng.uniform(.9,1.1) for t in m['tiles']])
    rl=[np.array(r) for r in ring]
    def schuim(X,n_it):
        for it in range(n_it):
            F=np.zeros_like(X);d=X[E[:,1]]-X[E[:,0]]
            k=np.where(kust[E[:,0]]&kust[E[:,1]],.10,.16)[:,None]
            np.add.at(F,E[:,0],d*k);np.add.at(F,E[:,1],-d*k)
            for i,r in enumerate(rl):
                q=X[r];s=(np.dot(q[:,0],np.roll(q[:,1],-1))-np.dot(q[:,1],np.roll(q[:,0],-1)))/2
                pr=np.clip((doel[i]-s*np.sign(s))/doel[i],-.6,.6)*np.sign(s)*.42
                t=np.roll(q,-1,0)-np.roll(q,1,0);F[r]+=pr*np.c_[t[:,1],-t[:,0]]
            X+=np.clip(F,-3,3)
        return X
    X=schuim(X,1500)
    # daarna trekken aan het land: baaien bij de kust, een gedraaide as en kronkels, zodat het geen schildpadschild wordt
    c0=X.mean(0);kk=[i for i in range(len(X)) if deg[i]==3 and kust[i]]
    rng.shuffle(kk);baai=[]
    for i in kk:
        if len(baai)<6 and all(np.hypot(*(X[i]-X[j]))>210 for j in baai): baai.append(i)
    Y=X.copy()
    for i in baai:
        v=c0-Y[i];v/=np.linalg.norm(v);sg=rng.uniform(50,75)
        X+=v*rng.uniform(.75,1.15)*sg*np.exp(-((Y-Y[i])**2).sum(1)/(2*sg**2))[:,None]
    for _ in range(16):
        Y=X.copy();c=nr.uniform(-480,480,2);sg=nr.uniform(85,170);v=nr.normal(0,1,2);v*=nr.uniform(.3,.62)*sg/np.linalg.norm(v)
        X+=v*np.exp(-((Y-c)**2).sum(1)/(2*sg**2))[:,None]
    X=schuim(X,130)
    w=math.radians(rng.choice((-1,1))*rng.uniform(14,28));X=X@np.array([[math.cos(w),-math.sin(w)],[math.sin(w),math.cos(w)]])
    # grillige lijnen: per grensstuk twee keer middelpuntverplaatsing
    fr={}
    def ruw(a,b,am,it):
        if it==0: return []
        d=b-a;M=(a+b)/2+np.array([-d[1],d[0]])*rng.uniform(-am,am);return ruw(a,M,am,it-1)+[M]+ruw(M,b,am,it-1)
    dun=lambda r:r
    # eerst per boog (tussen knooppunten) uitdunnen, anders geeft fijne ruis alleen rafels
    adj=defaultdict(list)
    for a,b in E: adj[a].append(b);adj[b].append(a)
    bogen={}
    for s in [i for i in range(len(X)) if deg[i]==3]:
        for u in adj[s]:
            w=[s,u]
            while deg[w[-1]]==2: w.append(next(z for z in adj[w[-1]] if z!=w[-2]))
            if (w[-1],w[-2]) in bogen: continue
            q=X[w];L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];zee=all(kust[w]) and zij[tuple(sorted(w[:2]))]==1
            k=max(1,round(L[-1]/(30 if zee else 27)));l=np.linspace(0,L[-1],k+1)
            z=np.c_[np.interp(l,L,q[:,0]),np.interp(l,L,q[:,1])]
            if zee: # inhammen en kapen
                g=np.gradient(z,axis=0) if k>1 else np.zeros_like(z);g/=np.maximum(np.hypot(*g.T),1e-6)[:,None]
                h=np.array([rng.uniform(-15,15) for _ in z]);h[0]=h[-1]=0;z=z+np.c_[-g[:,1],g[:,0]]*h[:,None]
            else: z[1:-1]+=nr.uniform(-4.5,4.5,(max(0,k-1),2))
            o=[z[0]]
            for a,b in zip(z,z[1:]): o+=ruw(a,b,.17 if zee else .12,2)+[b]
            bogen[w[0],w[1]]=(w[-1],w[-2],o);bogen[w[-1],w[-2]]=(w[0],w[1],o[::-1])
    G=[]
    for r in ring:
        j=[i for i,v in enumerate(r) if deg[v]==3];r=r[j[0]:]+r[:j[0]]
        L=[];i=0;rr=r+[r[0]]
        while i<len(r):
            e,_,o=bogen[rr[i],rr[i+1]];L+=o[:-1];i+=1
            while i<len(r) and deg[rr[i]]!=3: i+=1
        G.append(Polygon(L))
    if not all(g.is_valid for g in G): return None
    U=unary_union(G)
    if U.geom_type!='Polygon' or U.interiors and max(Polygon(q).area for q in U.interiors)>1: return None
    A,amb=adjacency(G);T=[t['t'] for t in m['tiles']]
    W={(a,b) for a in range(n) for b in range(a+1,n) if T[a]==T[b]=='W'}
    los={tuple(e) for e in m['edges']}-W
    kort=min(G[a].buffer(1.5).intersection(G[b]).area/1.5 for a,b in los)
    if A!=los or amb: return None
    if kort<24: return None
    q=[label(g,2 if T[i]=='W' else TOT[T[i]]) for i,g in enumerate(G)]
    sm=min(z[2] for z in q);ar=[g.area for g in G[1:]]
    if sm<.8: return None
    kl={k:[g.area for g,t in zip(G,T) if t!='D' and TOT[t]==k] for k in(1,2,3,4)}
    marge=min(min(kl[2])/max(kl[1]),min(kl[3])/max(kl[2]),min(kl[4])/max(kl[3])) # elk 3-veld groter dan elk 2-veld, enzovoort
    if marge<1.08: return None
    o=json.loads(json.dumps(m));o['id']='organisch';[t.pop(k,None) for t in o['tiles'] for k in('cel','in')]
    for t,g,(x,y,s) in zip(o['tiles'],G,q):
        t.update(d='M'+'L'.join(f'{a:.1f},{b:.1f}' for a,b in g.exterior.coords[:-1])+'Z',x=round(x,1),y=round(y,1),s=s)
    o['hp']=[]
    for h in range(4):
        u=unary_union([G[i].buffer(.6) for i in range(n) if T[i]!='C' and m['tiles'][i]['h']==h])
        o['hp'].append(''.join('M'+'L'.join(f'{a:.1f},{b:.1f}' for a,b in r.coords[:-1])+'Z' for g in getattr(u,'geoms',[u]) for r in [g.exterior,*g.interiors]))
    o['box']=[round(v) for v in U.bounds]
    hull=U.area/U.convex_hull.area
    o['kwal']=dict(seed=seed,label=sm,kort=round(kort),groot=round(max(ar)/min(ar),2),hull=round(hull,3),marge=round(marge,2))
    return o
if __name__=='__main__':
    import contextlib,io
    m,_=basis()
    with ProcessPoolExecutor() as ex: R_=[r for r in ex.map(organisch,range(int(sys.argv[1]),int(sys.argv[2]))) if r]
    R_.sort(key=lambda r:-(r['kwal']['label']*2+r['kwal']['kort']/60-4*r['kwal']['hull']))
    for r in R_[:12]: print('KW',r['kwal'])
    print('KW geldig',len(R_));json.dump([m]+R_[:11],open('kandidaten.json','w'))
