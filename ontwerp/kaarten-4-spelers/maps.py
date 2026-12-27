"""Genereert zes 4-spelerskaarten (32 velden + hoofdstad). Uitvoer: maps.json
Types: D woestijn, M berg, F boerderij, 1/2/3 leeg met n slots, C hoofdstad, V vulkaan."""
import json, math, random
import numpy as np
from collections import deque
from scipy.spatial import Voronoi
from shapely.geometry import Polygon, Point, LineString, box, MultiPolygon
from shapely.ops import unary_union, polygonize, nearest_points
from shapely import affinity
SL={'D':1,'M':2,'F':2,'1':1,'2':2,'3':3,'C':0,'V':0,'W':1}
MINB=20  # kortste grens die als verbinding telt

# ---------- gedeeld ----------
def adjacency(P):
    A,amb=set(),[]
    for i in range(len(P)):
        for j in range(i+1,len(P)):
            if P[i].distance(P[j])<.5:
                L=P[i].buffer(1.5).intersection(P[j]).area/1.5
                if L>=MINB: A.add((i,j))
                elif L>4: amb.append((i,j,round(L)))
    return A,amb
def nb(n,E):
    N=[set() for _ in range(n)]
    for a,b in E: N[a].add(b);N[b].add(a)
    return N
def bfs(N,s,ok=None):
    d={s:0};q=deque([s])
    while q:
        u=q.popleft()
        for v in N[u]:
            if v not in d and (ok is None or v in ok): d[v]=d[u]+1;q.append(v)
    return d
def label(p,n):
    """plek + schaal waar n slotrondjes met een nummer erboven passen"""
    w,h=max(n,1)*30+2,44
    x0,y0,x1,y1=p.bounds;best=(0,0,0);c=p.centroid
    st=max(4,min(x1-x0,y1-y0)/22)
    for x in np.arange(x0,x1,st):
        for y in np.arange(y0,y1,st):
            if not p.contains(Point(x,y)): continue
            s=0
            for t in (.5,.6,.7,.8,.9,1,1.1,1.2,1.3):
                if p.contains(box(x-w*t/2,y-h*t/2,x+w*t/2,y+h*t/2)): s=t
                else: break
            k=s-.0009*math.hypot(x-c.x,y-c.y)
            if s and k>best[0]-(0 if best[2] else 9): best=(k,(x,y),s)
    if not best[2]:
        q=p.representative_point();return q.x,q.y,.5
    return best[1][0],best[1][1],best[2]
def pack(id,P,T,H,links=(),lands=None,**meta):
    A,amb=adjacency(P);n=len(P)
    E=sorted(A|{tuple(sorted((l[0],l[1]))) for l in links})
    N=nb(n,E);cap=T.index('C');dc=bfs(N,cap)
    assert n==(37 if 'V' in T else 33) and len(dc)==n,(id,n,len(dc))
    homes=[]
    for h in range(4):
        m=[i for i in range(n) if H[i]==h];assert len(m)==8,(id,h,len(m))
        assert len(bfs(N,m[0],set(m)))==8,(id,'thuisgebied los',h)
        fe=[(i,j) for i in m for j in N[i] if H[j] not in(h,-1)]
        homes.append(dict(slots=sum(SL[T[i]] for i in m),types=''.join(sorted(T[i] for i in m)),
            front=len(fe),frontTiles=len({i for i,_ in fe}),cap=min(dc[i] for i in m),
            avg=round(sum(dc[i] for i in m)/8,2),
            nbrs=len({H[j] for _,j in fe})))
    tiles=[]
    for i,p in enumerate(P):
        x,y,s=label(p,3 if T[i]=='C' else 2 if T[i]=='V' else SL[T[i]])
        tiles.append(dict(t=T[i],h=H[i],d='M'+'L'.join(f'{a:.1f},{b:.1f}' for a,b in p.exterior.coords[:-1])+'Z',
            x=round(x,1),y=round(y,1),s=s,n=sorted(N[i]),a=round(p.area)))
    b=unary_union(P).bounds
    print(id,'E',len(E),'amb',amb,'deg',min(map(len,N)),max(map(len,N)),'minscale',min(t['s'] for t in tiles))
    for h in homes: print('  ',h)
    homesOut=[]
    for h in range(4):
        u=unary_union([P[i].buffer(.6) for i in range(n) if H[i]==h])
        homesOut.append(''.join('M'+'L'.join(f'{a:.1f},{b_:.1f}' for a,b_ in g.exterior.simplify(.3).coords[:-1])+'Z' for g in (u.geoms if u.geom_type=='MultiPolygon' else [u])))
    return dict(id=id,tiles=tiles,homes=homes,hp=homesOut,edges=E,box=[round(v) for v in b],
        links=[dict(a=l[0],b=l[1],p=[round(v,1) for v in l[2]]) for l in links],**meta)

# ---------- 1 & 2: polair ----------
def sector(r0,r1,a0,a1,tw=lambda r:0):
    pt=lambda r,a:(r*math.cos(math.radians(a+tw(r))),r*math.sin(math.radians(a+tw(r))))
    A=list(range(a0,a1+1));R=list(np.arange(r0,r1+.1,5))
    return Polygon([pt(r0,a) for a in A]+[pt(r,a1) for r in R]+[pt(r1,a) for a in A[::-1]]+[pt(r,a0) for r in R[::-1]]).buffer(0)
def kompas():
    """ringen met vier stompe punten (N/O/Z/W) en vier vulkaaneilanden op de diagonalen"""
    P=[Polygon([(84*math.cos(math.radians(a)),84*math.sin(math.radians(a))) for a in range(360)])];T=['C'];H=[-1]
    for h in range(4):
        o=h*90-90
        for r0,r1,a0,a1,t in [(84,175,0,90,'D'),(175,300,-45,-21,'1'),(175,300,-21,21,'3'),(175,300,21,45,'1'),
                              (300,405,-45,-16,'2'),(300,405,-16,16,'M'),(300,405,16,45,'2'),(405,520,-16,16,'F')]:
            P.append(sector(r0,r1,a0+o,a1+o));T.append(t);H.append(h)
    K=[]
    for h in range(4):
        P.append(sector(440,520,29+h*90-90,61+h*90-90).buffer(-14).buffer(14));T.append('V');H.append(-1);v=len(P)-1
        for g,s in ((h,1),((h+1)%4,-1)):
            f=1+g*8+7;a=[math.radians(x) for x in ((14.5,30.5) if s>0 else (75.5,59.5))]
            K.append((f,v,[c for q in a for c in (480*math.cos(q+math.radians(h*90-90)),480*math.sin(q+math.radians(h*90-90)))]))
    R=pack('kompas',P,T,H,K,kind='route')
    for h in range(4):
        q=math.radians(h*90-45);R['tiles'][33+h].update(x=round(480*math.cos(q),1),y=round(480*math.sin(q),1),s=1)
    return R
def draaikolk():
    tw=lambda r:(r-88)*.23
    P=[Polygon([(88*math.cos(math.radians(a)),88*math.sin(math.radians(a))) for a in range(360)])];T=['C'];H=[-1]
    for h in range(4):
        o=h*90
        for r0,r1,a0,a1,t in [(88,300,0,28,'D'),(300,500,0,22,'D'),(88,188,28,90,'1'),(188,300,28,90,'3'),
                              (300,405,22,54,'2'),(300,405,54,90,'M'),(405,500,22,60,'F'),(405,500,60,90,'1')]:
            P.append(sector(r0,r1,a0+o,a1+o,tw));T.append(t);H.append(h)
    return pack('draaikolk',P,T,H)

# ---------- 3: honingraat, gespiegeld over twee assen ----------
def honing():
    R=56;W=R*math.sqrt(3)
    hx=lambda x,y:Polygon([(x*W+R*1.0005*math.cos(math.radians(60*k+30)),y*1.5*R+R*1.0005*math.sin(math.radians(60*k+30))) for k in range(6)])
    def merge(c):
        u=unary_union([hx(*q) for q in c]).buffer(.3,join_style=2).buffer(-.3,join_style=2)
        assert u.geom_type=='Polygon';return u.simplify(.4)
    P=[merge([(0,0),(1,0),(-1,0),(.5,1),(-.5,1),(.5,-1),(-.5,-1)])];T=['C'];H=[-1]
    q={(1,1):0,(-1,1):1,(-1,-1):2,(1,-1):3}
    for (sx,sy),h in q.items():
        for c,t in [([(1.5,1)],'1'),([(2.5,1),(2,2),(3,2)],'3'),([(3.5,1),(4.5,1)],'2'),([(4,2),(3.5,3)],'F'),
                    ([(1.5,3),(2.5,3)],'2'),([(1,4),(2,4),(3,4)],'F')]:
            P.append(merge([(x*sx,y*sy) for x,y in c]));T.append(t);H.append(h)
    # velden op de assen: elke speler krijgt er twee (een woestijn en een berg)
    for c,t,h in [([(2,0),(3,0)],'D',0),([(4,0),(5,0)],'M',3),([(-2,0),(-3,0)],'D',2),([(-4,0),(-5,0)],'M',1),
                  ([(0,2),(1,2),(-1,2)],'D',1),([(0,4),(.5,3),(-.5,3)],'M',0),([(0,-2),(1,-2),(-1,-2)],'D',3),([(0,-4),(.5,-3),(-.5,-3)],'M',2)]:
        P.append(merge(c));T.append(t);H.append(h)
    return pack('honingraat',P,T,H)

# ---------- 4-6: organisch ----------
def blob(pts,rng,am=.09,it=4,sm=1):
    """grillige kustlijn door een handmatig gekozen omtrek"""
    P=[np.array(p,float) for p in pts]
    for _ in range(sm): # Chaikin
        P=[q for a,b in zip(P,P[1:]+P[:1]) for q in (a*.75+b*.25,a*.25+b*.75)]
    return Polygon(rough(P+[P[0]],rng,am,it)).buffer(0)
def rough(L,rng,am,it):
    L=[np.array(p,float) for p in L]
    for k in range(it):
        O=[L[0]]
        for a,b in zip(L,L[1:]):
            d=b-a;O+=[(a+b)/2+np.array([-d[1],d[0]])*rng.uniform(-am,am)*1.6,b]
        L=O
    return L
def cells(land,seeds,rng):
    S=np.array(seeds+[(-3000,-3000),(4000,-3000),(4000,4000),(-3000,4000)]);V=Voronoi(S)
    lines=[LineString(land.exterior.coords)]
    for (a,b),rv in zip(V.ridge_points,V.ridge_vertices):
        if -1 in rv: continue
        p,q=V.vertices[rv[0]],V.vertices[rv[1]]
        if np.hypot(*(p-q))>1500: # inkorten, anders wordt de grens te wild
            pass
        s=LineString([p,q]).intersection(land.buffer(60))
        if s.is_empty: continue
        for g in getattr(s,'geoms',[s]):
            if g.length>1: lines.append(LineString(rough(list(g.coords),rng,.1,4)))
    F=[f for f in polygonize(unary_union(lines)) if land.contains(f.representative_point())]
    n=len(seeds);G=[[] for _ in range(n)];rest=[]
    done=set()
    for i in range(n):
        for k,f in enumerate(F):
            if f.contains(Point(seeds[i])):
                if k in done: return None
                done.add(k);G[i].append(f)
    if any(not g for g in G): return None
    rest=[f for k,f in enumerate(F) if k not in done]
    while rest:
        rest.sort(key=lambda f:f.area);f=rest.pop()
        L=[max(f.buffer(.5).intersection(g).area for g in G[i]) for i in range(n)]
        if max(L)<=0: return None
        G[int(np.argmax(L))].append(f)
    out=[unary_union([f.buffer(.05) for f in g]).buffer(-.05) for g in G]
    return out if all(p.geom_type=='Polygon' for p in out) else None
def scatter(land,n,rng,keep=()):
    x0,y0,x1,y1=land.bounds
    pts=list(keep);r=.95*math.sqrt(land.area/(n+len(keep)));tries=0
    inner=land.buffer(-r*.22)
    while len(pts)<n+len(keep):
        p=(rng.uniform(x0,x1),rng.uniform(y0,y1));tries+=1
        if tries>300: r*=.96;tries=0
        if inner.contains(Point(p)) and all(math.dist(p,q)>r*rng.uniform(.75,1.2) for q in pts): pts.append(p)
    return pts
def place(N,H,mix,area,cap,rng,fixed={}):
    """verdeel de types binnen elk thuisgebied volgens de ontwerpregels"""
    n=len(N);T=[None]*n;T[cap]='C'
    for i,t in fixed.items(): T[i]=t
    for h in range(4):
        m=[i for i in range(n) if H[i]==h and i not in fixed];x=list(mix[h]);rng.shuffle(x)
        for i,t in zip(m,x): T[i]=t
    med=np.median([area[i] for i in range(n) if i!=cap])
    fr=[sum(H[j] not in(H[i],-1) for j in N[i]) for i in range(n)]
    def score():
        s=0
        for i in range(n):
            t=T[i];g=len(N[i]);a=min(area[i]/med,1.7);same=sum(T[j]==t for j in N[i])
            if t=='F': s+=-1.0*g-1.5*fr[i]-2*same
            elif t=='M': s+=2.2*min(fr[i],2)-1.2*same+(1 if cap in N[i] else 0)
            elif t=='D': s+=2.6*min(same,2)+1.2*(cap in N[i])+.6*min(fr[i],2)-2*(a-1)
            elif t=='3': s+=1.0*g+3.5*a-5*same-3*(cap in N[i])
            elif t=='2': s+=1.0*a
            elif t=='1': s+=-3.2*a-.6*same
        return s
    free=[i for i in range(n) if i!=cap and i not in fixed];cur=score();best=(cur,T[:])
    for k in range(9000):
        i=rng.choice(free);j=rng.choice([x for x in free if H[x]==H[i]])
        if T[i]==T[j]: continue
        T[i],T[j]=T[j],T[i];c=score()
        if c>=cur or rng.random()<math.exp((c-cur)/(3*(1-k/9000)+.02)):
            cur=c
            if c>best[0]: best=(c,T[:])
        else: T[i],T[j]=T[j],T[i]
    return best[1]
def fairness(N,H,cap):
    dc=bfs(N,cap)
    if len(dc)<len(N): return None
    v=[]
    for h in range(4):
        m=[i for i in range(len(N)) if H[i]==h]
        if len(m)!=8 or len(bfs(N,m[0],set(m)))!=8: return None
        fe=[i for i in m for j in N[i] if H[j] not in(h,-1)]
        v.append((len(fe),len(set(fe)),min(dc[i] for i in m),sum(dc[i] for i in m)/8))
    v=np.array(v);sp=v.max(0)-v.min(0)
    return sp[0]*1+sp[1]*1.5+sp[2]*8+sp[3]*5
def search(tries,make,seed0=0):
    best=None;ok=0
    for s in range(seed0,seed0+tries):
        r=make(random.Random(s))
        if r and (best is None or r[0]<best[0]): best=r+(s,)
        ok+=bool(r)
    print('   ',WHY,flush=True)
    print('   kandidaten',ok,'beste',best[0],'seed',best[-1]);return best
def okshape(P,smin):
    return all(p.area>smin and p.buffer(-17).area>0 for p in P)
WHY={}
def why(*a): WHY[a]=WHY.get(a,0)+1
def check(P,smin):
    if not P or not okshape(P,smin): return
    A,amb=adjacency(P);return None if amb else (P,A)
def pool(make,k):
    out=[];s=0
    while len(out)<k and s<900:
        r=make(random.Random(s));s+=1
        if r: out.append(r)
    print('   pool',len(out),'uit',s,flush=True);assert out;return out
def links_between(P,A,B,k,used,gap=110):
    C=[]
    for a in A:
        for b in B:
            p,q=nearest_points(P[a],P[b]);C.append((p.distance(q),a,b,(p.x,p.y,q.x,q.y)))
    out=[]
    for d,a,b,l in sorted(C):
        if len(out)==k: break
        if any(a==u[0] or b==u[1] for u in out): continue
        m=((l[0]+l[2])/2,(l[1]+l[3])/2)
        if any(math.dist(m,((u[2][0]+u[2][2])/2,(u[2][1]+u[2][3])/2))<gap for u in out+used): continue
        out.append((a,b,l))
    return out

def continent():
    mix=['DDMF3221','MMDF3211','FFDM3211','DMF33111']
    def make(rng):
        land=blob([(60,250),(210,70),(420,130),(560,40),(800,60),(960,210),(900,380),(1010,540),(900,760),(690,800),(560,720),(400,830),(180,790),(110,600),(30,460)],rng,.07,3,2)
        c0=(515,430)
        for l in ([(300,430),(355,400),(385,440),(350,490),(295,480)],[(700,330),(745,345),(740,430),(690,450),(668,390)]): # twee meren
            lk=blob(l,rng,.08,3,1);land=land.difference(lk)
        # meren zijn gaten: knip ze open voor de celbouwer
        holes=[Polygon(r) for r in land.interiors];solid=Polygon(land.exterior)
        seeds=scatter(solid,32,rng,[c0]);
        P=cells(solid,seeds,rng)
        if not P: return
        P=[p.difference(unary_union(holes)) for p in P]
        if any(p.geom_type!='Polygon' or p.interiors for p in P) or not okshape(P,7000): return
        if not 9000<P[0].area<24000: return
        A,amb=adjacency(P)
        if amb: return
        N=nb(33,A);b=None
        an=sorted(range(1,33),key=lambda i:math.atan2(P[i].centroid.y-c0[1],P[i].centroid.x-c0[0]))
        for o in range(8):
            H=[-1]*33
            for k,i in enumerate(an): H[i]=((k-o)%32)//8
            f=fairness(N,H,0)
            if f is not None and (b is None or f<b[0]): b=(f,P,H,N)
        return b
    f,P,H,N,s=search(8,make,160)
    b=None
    for k in range(24): # welk volk waar?
        rng=random.Random(k);m=mix[:];rng.shuffle(m);T=place(N,H,m,[p.area for p in P],0,rng)
        D=[i for i in range(33) if T[i]=='D'];c=max(len(bfs(N,i,set(D))) for i in D)
        if b is None or c>b[0]: b=(c,T)
    print('   woestijn aaneen',b[0]);return pack('continent',P,b[1],H)

def archipel():
    # vier eilanden met elk een eigen vorm, in het midden het woestijneiland
    isl=[[(30,60),(200,20),(420,50),(440,170),(350,230),(330,330),(170,370),(40,300)],
         [(560,40),(760,10),(960,60),(1000,250),(930,370),(760,340),(700,230),(560,200)],
         [(680,570),(800,440),(980,450),(1010,640),(960,830),(740,850),(580,810),(560,690)],
         [(40,450),(190,450),(330,560),(440,680),(430,830),(220,850),(50,800),(0,620)]]
    def eiland(o):
        def f(rng):
            L=blob(o,rng,.07,3,1);Q=cells(L,scatter(L,7,rng),rng)
            return check(Q,8500)
        return f
    c=(515,440)
    def midden(rng):
        M=blob([(400,400),(470,305),(590,300),(660,390),(640,500),(560,590),(440,570),(370,490)],rng,.06,3,1);a=rng.uniform(-12,12)
        S=[c]+[(c[0]+97*math.cos(math.radians(w+a+rng.uniform(-10,10))),c[1]+97*math.sin(math.radians(w+a+rng.uniform(-10,10)))) for w in(-135,-45,45,135)]
        return check(cells(M,S,rng),6500)
    pools=[pool(eiland(o),14) for o in isl]+[pool(midden,14)]
    def make(rng):
        ch=[rng.choice(p) for p in pools];P=[];A=set();H=[]
        for h,(Q,E) in enumerate(ch):
            A|={(a+len(P),b+len(P)) for a,b in E};P=P+Q;H+=[h]*7 if h<4 else [-1,0,1,2,3]
        U=[unary_union(Q) for Q,_ in ch]
        if any(U[i].distance(U[j])<22 for i in range(5) for j in range(i)): return why('te dicht')
        I=lambda h:list(range(h*7,h*7+7));K=[]
        for h in range(4):
            l=links_between(P,I(h),[29+h],1,K,40)
            if len(l)<1: return why('haven')
            K+=l
        for h in range(4):
            g=(h+1)%4;l=links_between(P,I(h),I(g),2,K,60)
            if len(l)<2 or max(math.dist(x[2][:2],x[2][2:]) for x in l)>250: return why('route',len(l))
            K+=l
        # route mag geen ander land kruisen
        for a_,b_,l in K:
            if any(LineString([l[:2],l[2:]]).intersection(P[i]).length>3 for i in range(33) if i not in(a_,b_)): return why('kruist')
        N=nb(33,A|{(x[0],x[1]) for x in K});f=fairness(N,H,28)
        return None if f is None else (f+sum(math.dist(x[2][:2],x[2][2:]) for x in K)/300,P,H,N,K)
    f,P,H,N,K,s=search(500,make)
    T=place(N,H,['MMF3211']*4,[p.area for p in P],28,random.Random(3),{29+h:'D' for h in range(4)})
    return pack('archipel',P,T,H,K,kind='zeeroute')

def rivier():
    mid=[(-60,560),(80,520),(210,430),(350,400),(470,455),(560,450),(690,380),(820,430),(930,380),(1090,300)]
    rng=random.Random(5)
    land=blob([(20,180),(180,50),(400,90),(620,20),(860,60),(1000,230),(1010,480),(1000,680),(840,830),(600,790),(420,860),(190,810),(40,700),(10,450)],rng,.06,3,2)
    ri=LineString(rough(mid,rng,.09,3)).buffer(15).union(blob([(385,450),(440,350),(560,335),(650,420),(610,540),(500,575),(410,540)],rng,.05,2,2))
    cap=blob([(425,450),(470,385),(550,378),(605,430),(580,510),(500,530),(440,505)],rng,.05,2,2)
    G=[Polygon(g.exterior) for g in sorted([g for g in land.difference(ri).geoms if g.area>20000],key=lambda g:g.centroid.y)]
    assert len(G)==2
    pools=[pool(lambda r,g=g:check(cells(g,scatter(g,16,r),r),8000),14) for g in G]
    def make(rng):
        P=[cap];H=[-1];A=set()
        for k in (0,1):
            Q,E=rng.choice(pools[k]);o=sorted(range(16),key=lambda i:Q[i].centroid.x);ix={i:len(P)+z for z,i in enumerate(o)}
            A|={tuple(sorted((ix[a],ix[b]))) for a,b in E}
            for z,i in enumerate(o): P.append(Q[i]);H.append((0 if z<8 else 1) if k==0 else (3 if z<8 else 2))
        I=lambda h:[i for i in range(33) if H[i]==h];K=[]
        for h in range(4):
            l=links_between(P,I(h),[0],1,K,60)
            if not l: return
            K+=l
        for a,b in((0,3),(1,2)):
            l=links_between(P,I(a),I(b),2,K,130)
            if len(l)<2 or max(math.dist(x[2][:2],x[2][2:]) for x in l)>60: return
            K+=l
        N=nb(33,A|{tuple(sorted(x[:2])) for x in K});f=fairness(N,H,0)
        return None if f is None else (f,P,H,N,K)
    f,P,H,N,K,s=search(500,make)
    b=None
    for k in range(12):
        T=place(N,H,['DDMFF321']*4,[p.area for p in P],0,random.Random(k))
        D=[i for i in range(33) if T[i]=='D'];c=max(len(bfs(N,i,set(D))) for i in D)
        if b is None or c>b[0]: b=(c,T)
    print('   woestijn aaneen',b[0])
    K2=[]
    for a,b_,l in K: # brug iets laten overlappen met beide oevers
        d=math.dist(l[:2],l[2:]) or 1;ux,uy=(l[2]-l[0])/d,(l[3]-l[1])/d
        K2.append((a,b_,(l[0]-ux*9,l[1]-uy*9,l[2]+ux*9,l[3]+uy*9)))
    return pack('rivier',P,b[1],H,K2,kind='brug')
if __name__=='__main__':
    # python3 maps.py [naam ...] bouwt losse kaarten; daarna wordt alles samengevoegd
    import sys,os
    from concurrent.futures import ProcessPoolExecutor
    F=dict(kompas=kompas,draaikolk=draaikolk,honingraat=honing,continent=continent,archipel=archipel,rivier=rivier)
    with ProcessPoolExecutor() as ex:
        for k,f in [(k,ex.submit(F[k])) for k in (sys.argv[1:] or F)]:
            try: json.dump(f.result(),open(f'kaart-{k}.json','w'),separators=(',',':'))
            except Exception as e: print(k,'MISLUKT',repr(e))
    json.dump([json.load(open(f'kaart-{k}.json')) for k in F if os.path.exists(f'kaart-{k}.json')],open('maps.json','w'),separators=(',',':'))
