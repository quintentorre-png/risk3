"""Tien varianten op Honingraat (4 spelers). Uitvoer: honing.json. Hulpfuncties uit maps.py.
Vulkanen liggen als grote velden buiten de rand en verbinden alleen door er zelf aan te grenzen (geen tunnels).
Cel = (x,y): oneven rijen hebben halve x. Kwadrant/speler: 0=(+,+) 1=(-,+) 2=(-,-) 3=(+,-)."""
import json,math,random,sys
from collections import deque
from shapely.geometry import Polygon
from shapely.ops import unary_union
from maps import SL,label,bfs,nb
R=56;W=R*math.sqrt(3);Q=[(1,1),(-1,1),(-1,-1),(1,-1)]
XY=lambda c:(c[0]*W,c[1]*1.5*R)
NB=lambda c:[(c[0]+a,c[1]+b) for a,b in((1,0),(-1,0),(.5,1),(-.5,1),(.5,-1),(-.5,-1))]
mir=lambda c,q:(c[0]*Q[q][0]+0.,c[1]*Q[q][1])
FL=[(0,0)]+NB((0,0))
def rows(w,k): return {(x-(w-abs(y)-1)/2,y) for y in range(-k,k+1) for x in range(w-abs(y))}
def conn(S):
    S=set(S);q=[next(iter(S))];s=set(q)
    while q:
        for v in NB(q.pop()):
            if v in S and v not in s: s.add(v);q.append(v)
    return len(s)==len(S)
hoek=lambda c:math.degrees(math.atan2(*XY(c)[::-1]))%360
def boog(F,a0,a1,gracht=True,dik=.22,eind=1):
    """vulkaan langs de rand van hoek a0 tot a1. Met gracht: alleen de uiteinden raken land.
    dik = deel van de boog dat een tweede laag krijgt (sikkelvorm)"""
    L=[set(F)];alles=set(F)
    for _ in range(4): n={v for c in L[-1] for v in NB(c)}-alles;L.append(n);alles|=n
    m=(a0+a1)/2;h=(a1-a0)/2+1e-6;d=lambda c:abs((hoek(c)-m+180)%360-180)
    seg=lambda k,f:{c for c in L[k] if d(c)<=h*f}
    if not gracht: V=seg(1,1)|seg(2,dik)
    else:
        V=seg(2,1)|seg(3,dik)
        for z in(-1,1): # haken: de buitenste cellen van de binnenlaag aan elk uiteinde
            e=[c for c in seg(1,1) if ((hoek(c)-m+180)%360-180)*z>0];V|=set(sorted(e,key=lambda c:-round(d(c),3))[:eind])
    assert conn(V),(a0,a1,'vulkaan los');return sorted(V)
def part(C,k,rng,mx=4):
    """verdeel cellen C in k samenhangende velden van verschillende grootte"""
    C=set(C)
    for _ in range(400):
        P=[[c] for c in rng.sample(sorted(C),k)];free=C-{p[0] for p in P};w=[rng.uniform(.6,1.8) for _ in P]
        while free:
            o=[i for i in range(k) if len(P[i])<mx and any(v in free for c in P[i] for v in NB(c))]
            if not o: break
            i=min(o,key=lambda i:len(P[i])/w[i]);f={v for c in P[i] for v in NB(c) if v in free}
            c=max(sorted(f),key=lambda v:sum(u in P[i] for u in NB(v))+rng.random()*.9);P[i].append(c);free.discard(c)
        if not free: return P
    return None
def edges(P):
    at={c:i for i,p in enumerate(P) for c in p}
    return {tuple(sorted((i,at[v]))) for c,i in at.items() for v in NB(c) if v in at and at[v]!=i}
def compact(P): # inwendige randen per cel: hoger is ronder
    return sum(sum(v in p for c in p for v in NB(c))/2-(len(p)-1) for p in map(set,P))
def place(N,H,T,groups,size,rng,it=2500):
    """groups: per thuisgebied een lijst orbits (velden die samen hetzelfde type krijgen)"""
    n=len(N);cap=T.index('C');med=sum(size)/n
    fr=[len({j for j in N[i] if H[j]!=H[i] and T[j] not in('C','V')}) for i in range(n)]
    def score():
        s=0
        for i in range(n):
            t=T[i];g=len(N[i]);a=size[i]/med;same=sum(T[j]==t for j in N[i])
            if t=='F': s+=-1.2*g-1.2*fr[i]-1.5*same
            elif t=='M': s+=1.6*min(fr[i],3)-1.5*same
            elif t=='D': s+=1.5*min(same,2)+1.5*(cap in N[i])+.5*min(fr[i],2)-1.5*a
            elif t=='3': s+=.8*g+2.5*a-5*same-3*(cap in N[i])
            elif t=='2': s+=.8*a-.3*same
            elif t=='1': s+=-2.5*a-1*same
        return s
    cur=score();best=(cur,T[:]);G=[g for g in groups if len(g)>1]
    for k in range(it):
        g=rng.choice(G);a,b=rng.sample(g,2)
        if T[a[0]]==T[b[0]]: continue
        ta,tb=T[a[0]],T[b[0]]
        for i in a:T[i]=tb
        for i in b:T[i]=ta
        c=score()
        if c>=cur or rng.random()<math.exp((c-cur)/(4*(1-k/it)+.02)):
            cur=c
            if c>best[0]: best=(c,T[:])
        else:
            for i in a:T[i]=ta
            for i in b:T[i]=tb
    return best
def poly(cells):
    hx=lambda c:Polygon([(XY(c)[0]+R*1.0005*math.cos(math.radians(60*k+30)),XY(c)[1]+R*1.0005*math.sin(math.radians(60*k+30))) for k in range(6)])
    u=unary_union([hx(c) for c in cells]).buffer(.3,join_style=2).buffer(-.3,join_style=2);assert u.geom_type=='Polygon',cells
    return u.simplify(.4)
def pack(id,P,T,H,links=(),split=False,dicht=()):
    """dicht: celparen (kwadrant 0) waarvan de velden door een klif gescheiden zijn"""
    n=len(P);A=edges(P);at={c:i for i,p in enumerate(P) for c in p}
    muur={tuple(sorted((at[mir(a,q)],at[mir(b,q)]))) for a,b in dicht for q in range(4)};assert muur<=A;A-=muur
    hk=lambda c:{(round(XY(c)[0]+R*math.cos(math.radians(60*k+30))),round(XY(c)[1]+R*math.sin(math.radians(60*k+30)))) for k in range(6)}
    near=lambda a,b:[(p,q) for p in hk(a) for q in hk(b) if math.dist(p,q)<4]
    # wormgaten (W) tellen onderling als aangrenzend, waar ze ook liggen
    los=set(A);ww=[i for i in range(n) if T[i]=='W'];A|={(a,b) for a in ww for b in ww if a<b}
    klif=[[list(p) for p,_ in near(a,b)] for i,j in sorted(muur) for a in P[i] for b in NB(a) if b in P[j]]
    E=sorted(A|{tuple(sorted(l[:2])) for l in links});N=nb(n,E);cap=T.index('C')
    dc=bfs(N,cap);assert len(dc)==n,(id,'los veld')
    V={i for i in range(n) if T[i]=='V'};land=set(range(n))-V;NA=nb(n,A)
    far=lambda N,ok:max(max(d for v,d in bfs(N,s,ok).items() if v in land) for s in land)
    assert all(len(bfs(NA,s,land))==len(land) for s in [cap]),(id,'zonder vulkaan niet verbonden')
    # hoeveel stappen tussen twee thuisgebieden (gemiddeld over alle veldparen van verschillende spelers)
    def mean(N,ok):
        s=c=0
        for i in land:
            if H[i]<0: continue
            for v,d in bfs(N,i,ok).items():
                if v in land and H[v]>=0 and H[v]!=H[i]: s+=d;c+=1
        return round(s/c,2)
    homes=[]
    for h in range(4):
        m=[i for i in range(n) if H[i]==h];con=len(bfs(NA,m[0],set(m)))==len(m)
        assert con or split,(id,'thuisgebied los',h)
        homes.append(dict(n=len(m),slots=sum(SL[T[i]] for i in m),types=''.join(sorted(T[i] for i in m)),
          front=sum(H[j] not in(h,-1) for i in m for j in NA[i]),neutral=sum(H[j]==-1 and T[j] not in 'CV' for i in m for j in NA[i]),
          cap=min(dc[i] for i in m),avg=round(sum(dc[i] for i in m)/len(m),2)))
    G=[poly(p) for p in P];tiles=[]
    for i,p in enumerate(G):
        x,y,s=label(p,3 if T[i]=='C' else 1 if T[i]=='V' else 2 if T[i]=='W' else SL[T[i]])
        if T[i]=='V':
            mx=sum(XY(c)[0] for c in P[i])/len(P[i]);my=sum(XY(c)[1] for c in P[i])/len(P[i])
            o=sorted((round(math.dist(XY(c),(mx,my)),1),c) for c in P[i]);z=[XY(c) for q,c in o if q<o[0][0]+1]
            x,y=sum(a for a,_ in z)/len(z),sum(b for _,b in z)/len(z);s=1.5
            if not p.buffer(-20).contains(Polygon([(x-1,y),(x,y+1),(x+1,y)])): x,y=XY(min(P[i],key=lambda c:(round(min(abs(XY(c)[0]),abs(XY(c)[1]))),round(math.dist(XY(c),(mx,my))),abs(c[0]))))
        tiles.append(dict(t=T[i],h=H[i],d='M'+'L'.join(f'{a:.1f},{b:.1f}' for a,b in p.exterior.coords[:-1])+'Z',x=round(x,1),y=round(y,1),s=s,n=sorted(N[i])))
    hp=[]
    for h in range(4):
        u=unary_union([G[i].buffer(.6) for i in range(n) if H[i]==h])
        hp.append(''.join('M'+'L'.join(f'{a:.1f},{b:.1f}' for a,b in r.coords[:-1])+'Z' for g in getattr(u,'geoms',[u]) for r in [g.exterior,*g.interiors]))
    b=list(unary_union(G).bounds)
    for l in links:
        for x,y in l[2]: b=[min(b[0],x-10),min(b[1],y-10),max(b[2],x+10),max(b[3],y+10)]
    # grootste sprong: twee velden bij dezelfde (groep) vulkanen, stappen zonder en met vulkaan
    J=(0,0)
    for v in V:
        g=bfs(N,v,V);nx=sorted({j for u in g for j in N[u] if j in land and T[j]!='C'})
        for a in nx:
            d0,d1=bfs(NA,a,land),bfs(N,a)
            J=max([J]+[(d0[b],d1[b]) for b in nx],key=lambda q:(q[0]-q[1],q[0]))
    raak=[[sorted({H[j] for j in NA[v] if j in land}),len([j for j in NA[v] if j in land]),len(P[v])] for v in sorted(V)]
    print('   vulkanen (raakt, velden, cellen)',raak,'per speler',[len({(i,v) for v in V for i in N[v] if H[i]==h}) for h in range(4)],'V-V',sum(a in V and b in V for a,b in A))
    dg=[len(NA[i]) for i in land if T[i]!='C']
    worm=None
    if ww:
        NL=nb(n,los);worm=dict(zonder=mean(NL,land),met=mean(NA,land),uiteen=min(bfs(NL,a,land)[b] for a in ww for b in ww if a<b),ver=max(bfs(NL,a,land)[b] for a in ww for b in ww))
        print('   wormgaten',worm,'raakt vulkaan',[bool(N[w]&V) for w in ww])
    st=dict(gem=round(sum(dg)/len(dg),1),max=max(dg),hoofd=len(NA[cap]),jump=J,mean0=mean(NA,land),mean1=mean(N,None))
    print(id,'velden',n-1-len(V),'V',len(V),'graad',min(len(N[i]) for i in land),max(map(len,N)),'schaal',min(t['s'] for t in tiles),st)
    for h in (homes if len({json.dumps(h) for h in homes})>1 else homes[:1]): print('  ',h)
    return dict(id=id,tiles=tiles,homes=homes,hp=hp,edges=E,box=[round(v) for v in b],stat=st,neutral=sum(H[i]==-1 and T[i] not in'CV' for i in range(n)),klif=klif,worm=worm,
        links=[dict(a=a,b=b_,p=[[round(x),round(y)] for x,y in p]) for a,b_,p in links])
O1=dict(E=0,N=1,W=2,S=3);O2=dict(E=3,N=0,W=1,S=2)
def d2(id,F,E,Nn,fixed=(),dom=None,cap=FL,water=(),link=None,islands=(),split=False,tries=700,dicht=(),dun=0):
    """spiegelsymmetrisch. E/Nn: velden op de assen [(cellen,type,eigenaren of None)];
    fixed: velden in kwadrant 0 [(cellen,type,neutraal?)]; dom: [(cellen of None, k, types, eigenaar-offset)]"""
    P=[list(cap)];T=['C'];H=[-1];S={'C':1}
    for a,L in(('E',E),('N',Nn)):
        for c,t,o in L:
            for s,f in((a,1),({'E':'W','N':'S'}[a],-1)):
                P.append([(x*f+0.,y*f) for x,y in c]);T.append(t);H.append(-1 if o is None else o[s])
    for c,t,own in fixed:
        for q in range(4): P.append([mir(v,q) for v in c]);T.append(t);H.append(-1 if own is None else (q+own)%4)
    used={c for p in P for c in p}|{mir(w,q) for w in water for q in range(4)}
    assert sum(map(len,P))==len({c for p in P for c in p}),id
    rest={c for c in F if c not in used and c[0]>0 and c[1]>0};ax=[c for c in F if c not in used and (c[0]==0 or c[1]==0)]
    assert not ax,(id,'as niet gevuld',ax)
    dom=[(sorted(rest) if c is None else c,k,m,o) for c,k,m,o in dom or []]
    assert sum(len(d[0]) for d in dom)==len(rest),(id,rest-{c for d in dom for c in d[0]})
    best=None
    for s in range(tries if dom else 1):
        rng=random.Random(s);P2=[p[:] for p in P];T2=T[:];H2=H[:];G=[];ok=True;cp=0
        for C,k,m,o in dom:
            pt=part(C,k,rng)
            if not pt: ok=False;break
            cp+=compact(pt);g=[]
            for p,t in zip(pt,m):
                ix=[]
                for q in range(4): ix.append(len(P2));P2.append([mir(c,q) for c in p]);T2.append(t);H2.append((q+o)%4)
                g.append(ix)
            G.append(g)
        if not ok: continue
        N=nb(len(P2),edges(P2));dg=[len(x) for x in N]
        if not split and any(len(bfs(N,m[0],set(m)))!=len(m) for m in [[i for i in range(len(P2)) if H2[i]==h] for h in range(4)]): continue
        if G:
            sz=[len(p) for p in P2];fv=[sum(H2[j] not in(h,-1) for i in range(len(P2)) if H2[i]==h for j in N[i]) for h in range(4)];sc=-4*(max(fv)-min(fv))+.9*cp-1.2*max(0,max(dg[1:])-7)-1.5*sum(d<3 for d in dg)/4
            sc-=dun*sum(dg)/8
            if best and sc<best[-1]-6: continue
            v,T2=place(N,H2,T2,G,sz,rng,350);sc+=v/14
        else: sc=0
        if best is None or sc>best[-1]: best=(P2,T2,H2,G,sc)
    P,T,H,G,_=best
    if G: N=nb(len(P),edges(P));T=max((place(N,H,T[:],G,[len(p) for p in P],random.Random(k),3000) for k in range(3)),key=lambda r:r[0])[1]
    for c,t in islands: P.append(c);T.append(t);H.append(-1)
    at={c:i for i,p in enumerate(P) for c in p};L=[];seen=set()
    for l in (link or []):
        i,j=at[l[0]],at[l[-1]];k=tuple(sorted((i,j)))
        if k in seen: continue
        seen.add(k);L.append((i,j,[XY(c) for c in l]))
    return pack(id,P,T,H,L,split,dicht)
sym=lambda l:[[mir(c,q) for c in l] for q in range(4)]
def curve(a,b,c,n=12): return [a]+[((1-t)**2*a[0]+2*t*(1-t)*c[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*c[1]+t*t*b[1]) for t in [i/n for i in range(1,n)]]+[b]
DN=[(0,2),(1,2),(-1,2)];MN=[(0,4),(.5,3),(-.5,3)]
def vier(F,a0,a1,**k): # boog in kwadrant 0 en zijn spiegelbeelden
    V=boog(F,a0,a1,**k);return [([mir(c,q) for c in V],'V') for q in range(4)]
def paar(F,a0,a1,**k): # boog en dezelfde boog 180 graden gedraaid
    V=boog(F,a0,a1,**k);return [(V,'V'),([(-x+0.,-y) for x,y in V],'V')]
def klassiek():
    F=rows(11,4)
    fx=[([(1.5,1)],'1',0),([(2.5,1),(2,2),(3,2)],'3',0),([(3.5,1),(4.5,1)],'2',0),([(4,2),(3.5,3)],'F',0),([(1.5,3),(2.5,3)],'2',0),([(1,4),(2,4),(3,4)],'F',0)]
    return d2('klassiek',F,[([(2,0),(3,0)],'D',O1),([(4,0),(5,0)],'M',O2)],[(DN,'D',O1),(MN,'M',O2)],fx,islands=paar(F,-44,44)+paar(F,53,127))
# ---- drie versies van Klassiek met minder verbindingen (klassiek.json)
KV=lambda F:paar(F,-44,44)+paar(F,53,127)
def water():
    F=rows(11,4)
    fx=[([(1.5,1)],'1',0),([(2.5,1),(3,2)],'3',0),([(3.5,1),(4.5,1)],'2',0),([(4,2),(3.5,3)],'F',0),([(1.5,3),(2.5,3)],'2',0),([(1,4),(2,4),(3,4)],'F',0)]
    return d2('water',F,[([(2,0)],'D',O1),([(4,0),(5,0)],'M',O2)],[(DN,'D',O1),([(0,4)],'M',O2)],fx,water=[(2,2),(3,0),(.5,3)],islands=KV(F))
def kliffen():
    F=rows(11,4)
    fx=[([(1.5,1)],'1',0),([(2.5,1),(2,2),(3,2)],'3',0),([(3.5,1),(4.5,1)],'2',0),([(4,2),(3.5,3)],'F',0),([(1.5,3),(2.5,3)],'2',0),([(1,4),(2,4),(3,4)],'F',0)]
    return d2('kliffen',F,[([(2,0),(3,0)],'D',O1),([(4,0),(5,0)],'M',O2)],[(DN,'D',O1),(MN,'M',O2)],fx,islands=KV(F),
      dicht=[((2,0),(2.5,1)),((3,0),(3.5,1)),((1,2),(2,2)),((1,2),(1.5,3))])
def kanalen():
    F=rows(13,5)
    fx=[([(2,2)],'1',0),([(3,2),(2.5,3),(3.5,3)],'3',0),([(4,2),(5,2)],'2',0),([(4.5,3),(4,4)],'F',0),([(2,4),(3,4)],'2',0),([(1.5,5),(2.5,5),(3.5,5)],'F',0)]
    return d2('kanalen',F,[([(2,0),(1.5,1),(1.5,-1)],'D',O1),([(5,0),(4.5,1),(4.5,-1)],'M',O2)],[(DN,'D',O1),([(0,4),(1,4),(-1,4),(.5,5),(-.5,5)],'M',O2)],fx,
      water=[(3,0),(4,0),(6,0),(2.5,1),(3.5,1),(5.5,1),(.5,3),(1.5,3)],islands=paar(F,-38,38)+paar(F,47,133))
# ---- Klassiek met hoogstens 36 velden (compact.json); de 1-slotvelden vormen een ring om de hoofdstad
def ring(id,kw,V,assen=None,split=False):
    """kw: [(cellen,type[,eigenaar-offset of None])] per kwadrant; assen: [(cellen,type,(eigenaar,eigenaar 180 graden))]"""
    P=[list(FL)];T=['C'];H=[-1]
    def add(c,t,h): P.append(c);T.append(t);H.append(h)
    draai=lambda L:[(-x+0.,-y) for x,y in L]
    a0=[(2,0),(1.5,1),(1,2)];a1=[(0,2),(-1,2),(-1.5,1)]
    for h,c in enumerate([a0,a1,draai(a0),draai(a1)]): add(c,'1',h)
    for c,t,o in assen or [([(3,0)],'D',(0,2)),([(4,0),(5,0)],'M',(3,1)),([(.5,3),(-.5,3)],'D',(1,3)),([(0,4)],'M',(0,2))]:
        add(c,t,o[0]);add(draai(c),t,o[1])
    for c,t,*o in kw:
        o=o[0] if o else 0
        for q in range(4): add([mir(v,q) for v in c],t,-1 if o is None else (q+o)%4)
    land={c for p in P for c in p};assert land==rows(11,4) and sum(map(len,P))==len(land)
    for c,t in V: add(c,t,-1)
    assert len(P)<=36 and T.count('F')>=6
    return pack(id,P,T,H,(),split)
def acht_pp():
    F=rows(11,4)
    return ring('acht_pp',[([(2.5,1),(2,2),(3,2)],'3'),([(3.5,1),(4.5,1)],'2'),([(4,2),(3.5,3)],'F'),([(1.5,3),(2.5,3)],'2'),([(1,4),(2,4),(3,4)],'F')],paar(F,-44,44))
def zeven_pp():
    return ring('zeven_pp',[([(2.5,1),(2,2),(3,2),(1.5,3)],'3'),([(3.5,1),(4.5,1)],'2'),([(4,2),(3.5,3),(2.5,3)],'F'),([(1,4),(2,4),(3,4)],'F')],KV(rows(11,4)))
def acht_sectoren():
    F=rows(11,4);N=(-1,-1)
    return ring('acht_sectoren',[([(2.5,1),(2,2)],'M'),([(3.5,1),(4,2)],'F'),([(3,2),(3.5,3)],'2'),([(1.5,3),(2.5,3)],'2'),([(2,4),(3,4)],'F')],paar(F,-72,72),
      assen=[([(3,0)],'D',N),([(4,0),(5,0),(4.5,1),(4.5,-1)],'3',N),([(.5,3),(-.5,3)],'D',N),([(0,4),(1,4),(-1,4)],'3',N)])
def kruisvuur35(ED=(0,2),EM=(3,1),ND=(3,1),NM=(2,0)):
    F=rows(11,4)
    return ring('kruisvuur35',[([(2.5,1),(3.5,1),(3,2)],'3'),([(4.5,1),(4,2),(3.5,3)],'F'),([(2,2),(1.5,3)],'2',2),([(1,4),(2,4)],'F',2),([(2.5,3),(3,4)],'2',2)],
      paar(F,30,150),assen=[([(3,0)],'D',ED),([(4,0),(5,0)],'M',EM),([(.5,3),(-.5,3)],'D',ND),([(0,4)],'M',NM)],split=True)
# ---- top drie met wormgaten (worm.json): 4 velden met 1 slot, ver uit elkaar, onderling buren
def worm(id,kw,assen,V,leeg,barb,ruil=(),zee=(),hoofd=None):
    """leeg/barb: types zonder startspeler; ruil: celen (kwadrant 0) die als enclave naar de spiegelbuur links/rechts gaan.
    Alle velden zonder startspeler zijn mogelijke manaplekken: precies 12."""
    P=[list(hoofd or FL)];T=['C'];H=[-1]
    def add(c,t,h): P.append(c);T.append(t);H.append(h)
    for c,t,o in assen: add(c,t,o[0]);add([(-x+0.,-y) for x,y in c],t,o[1])
    for c,t,*o in kw:
        for q in range(4): add([mir(v,q) for v in c],t,(q+(o[0] if o else 0))%4)
    land={c for p in P for c in p};vol=rows(11,4)-{mir(c,q) for c in zee for q in range(4)};assert land==vol and sum(map(len,P))==len(land),land^vol
    for c,t in V: add(c,t,-1)
    assert len(P)<=36 and T.count('F')>=6 and T.count('W')==4 and '1' not in T
    ST=['barb' if t in barb+'C' else 'leeg' if t in leeg+'V' else 'start' for t in T]
    for i,p in enumerate(P):
        if ST[i]!='start': H[i]=-1
        elif any(mir(c,q) in p for c in ruil for q in range(4)): H[i]={0:1,1:0,2:3,3:2}[H[i]]
    m=pack(id,P,T,H,(),True)
    for t,st in zip(m['tiles'],ST): t['st']=st;t['mana']=st!='start' and t['t'] not in 'CV'
    assert sum(t['mana'] for t in m['tiles'])==12 and all(h['n']==5 for h in m['homes'])
    return m
DE=[(2,0),(3,0)];ME=[(4,0),(5,0)];NIET=(-1,-1)
def w_acht():
    return worm('w_acht',[([(1.5,1),(2.5,1)],'M'),([(2,2),(3,2)],'2'),([(3.5,1),(4,2)],'F'),([(1.5,3),(2.5,3)],'2'),([(2,4)],'F'),([(3.5,3),(3,4)],'W')],
      [(DE,'D',NIET),(ME+[(4.5,1),(4.5,-1)],'3',NIET),(DN,'D',NIET),(MN+[(1,4),(-1,4)],'3',NIET)],paar(rows(11,4),-72,72),leeg='DW',barb='3')
def w_klassiek():
    return worm('w_klassiek',[([(1.5,1),(2.5,1),(2,2),(3,2)],'3'),([(3.5,1),(4.5,1)],'2'),([(4,2),(3.5,3)],'F'),([(1.5,3),(2.5,3)],'2'),([(1,4),(2,4)],'F'),([(3,4)],'W')],
      [(DE,'D',(0,2)),(ME,'M',(3,1)),(DN,'D',(1,3)),(MN,'M',(0,2))],paar(rows(11,4),-33,33),leeg='DM',barb='W',ruil=[(1,4)])
def w_kruis(ED=(0,2),EM=(3,1),ND=(3,1),NM=(2,0)):
    return worm('w_kruis',[([(1.5,1),(2.5,1),(3,2)],'3'),([(3.5,1),(4.5,1)],'2'),([(4,2),(3.5,3)],'F'),([(2,2),(1.5,3)],'2',2),([(1,4),(2,4)],'F',2),([(2.5,3),(3,4)],'W',2)],
      [(DE,'D',ED),(ME,'M',EM),(DN,'D',ND),(MN,'M',NM)],paar(rows(11,4),30,150),leeg='DM',barb='W')
def w_kruis_slots():
    """Kruisvuur zonder vulkanen, elk veld evenveel zeshoeken als slots (alleen de woestijnen uitgezonderd); hoofdstad 3 slots.
    De velden '3' hebben 3 vrije slots plus een vaste manabron: 4 zeshoeken."""
    return worm('kruis',[([(2.5,1),(1.5,1),(3,2),(2,2)],'3'),([(3.5,1),(4.5,1)],'2'),([(4,2),(3.5,3)],'F'),([(1.5,3),(1,2)],'2',2),([(2,4),(1,4)],'F',2),([(2.5,3)],'W',2)],
      [(DE,'D',(0,2)),([(5,0),(4,0)],'M',(3,1)),([(.5,1),(-.5,1),(0,2)],'D',(3,1)),([(.5,3),(-.5,3)],'M',(2,0))],[],leeg='DM',barb='W',
      zee=[(3,4),(0,4)],hoofd=[(0,0),(-1,0),(1,0)])
def klein():
    F=rows(7,3)
    return d2('klein',F,[([(1,0)],'D',O1),([(2,0),(3,0)],'M',O2)],[([(.5,1),(-.5,1)],'D',O1),([(0,2),(.5,3),(-.5,3)],'M',O2)],
      dom=[(None,4,'3F21',0)],cap=[(0,0)],islands=paar(F,-66,66))
def groot():
    F=rows(13,5)
    return d2('groot',F,[([(2,0),(3,0)],'D',O1),([(4,0)],'M',O2),([(5,0),(6,0)],'2',O1)],[(DN,'D',O1),(MN,'M',O2),([(.5,5),(-.5,5)],'2',O1)],
      dom=[(None,9,'33FFM2111',0)],islands=paar(F,-38,38)+paar(F,47,133))
def acht():
    F=rows(13,5)
    E=[([(2,0)],'D',None),([(3,0),(4,0)],'3',None),([(5,0),(6,0)],'M',None)]
    N=[([(0,2)],'D',None),([(0,4),(.5,3),(-.5,3)],'3',None),([(.5,5),(-.5,5)],'M',None)]
    return d2('acht',F,E,N,[([(4.5,1),(5.5,1)],'1',None),([(1,4),(1.5,5)],'1',None)],dom=[(None,8,'3FFM2211',0)],islands=vier(F,8,75))
def kruisvuur():
    F=rows(11,4)
    X=[(1.5,1),(2.5,1),(3.5,1),(4.5,1),(3,2),(4,2),(3.5,3)];Y=[(2,2),(1.5,3),(2.5,3),(1,4),(2,4),(3,4)]
    return d2('kruisvuur',F,[([(2,0),(3,0)],'D',dict(E=0,W=2)),([(4,0),(5,0)],'M',dict(E=3,W=1))],
      [(DN,'D',dict(N=3,S=1)),(MN,'M',dict(N=2,S=0))],dom=[(X,3,'F31',0),(Y,3,'F22',2)],islands=paar(F,30,150),split=True)
def zes():
    F=rows(11,5);OA=dict(N=1,S=3);OB=dict(N=0,S=2)
    return d2('zes',F,[([(2,0)],'D',None),([(3,0),(4,0),(5,0)],'3',None)],[([(0,2)],'M',OA),([(0,4)],'M',OB)],
      [([(2.5,1),(3.5,1)],'2',None),([(4.5,1),(4,2)],'F',None)],dom=[(None,7,'D3F2211',0)],islands=paar(F,20,160))
def vuurring():
    F=rows(11,4);v=lambda a,b:boog(F,a,b,gracht=False,dik=.3)
    A=set(v(-38,38));B={c for c in v(38.01,141.99)}-A;neg=lambda S:[(-x+0.,-y) for x,y in S]
    return d2('vuurring',F,[([(2,0)],'D',O1),([(3,0),(4,0),(5,0)],'M',O2)],[(DN,'D',O1),(MN,'M',O2)],
      dom=[(None,6,'3F2211',0)],islands=[(sorted(A),'V'),(neg(sorted(A)),'V'),(sorted(B),'V'),(neg(sorted(B)),'V')])
def baaien():
    return d2('baaien',rows(13,6),[([(2,0)],'D',O1)],[([(0,2)],'D',O1)],
      water=[(3,0),(4,0),(5,0),(6,0),(3.5,1),(4.5,1),(0,4),(0,6),(1,4),(.5,3),(.5,5)],dom=[(None,8,'3FFM2211',0)],
      islands=[([(f*x,y) for x,y in [(5,0),(6,0),(7,0),(6.5,1),(6.5,-1),(7.5,1),(7.5,-1)]],'V') for f in(1,-1)]+
              [([(x,f*y) for x,y in [(.5,5),(-.5,5),(0,6),(.5,7),(-.5,7),(1.5,7),(-1.5,7)]],'V') for f in(1,-1)])
def free(id,F,mixes,isl,cap,tw,c2,tries,lakes=()):
    """zonder spiegeling: thuisgebieden via gedraaide hoek, eerlijkheid via zoeken"""
    vs=();cc=XY(cap[0]);L=[c for c in F if c not in cap and c not in lakes];n=len(L);best=None
    def ang(c):
        x,y=XY(c);x-=cc[0];y-=cc[1];return (math.degrees(math.atan2(y,x))+tw*math.hypot(x,y)/W)%360
    A=sorted(L,key=ang)
    for s in range(tries):
        rng=random.Random(s);o=rng.randrange(n);B=A[o:]+A[:o];D=[]
        if c2: # helft kiezen, andere helft is 180 graden gedraaid
            h=B[:n//2]
            if {(-x+0.,-y) for x,y in h}&set(h): continue
            k=n//4+rng.choice((-1,0,0,1));D=[h[:k],h[k:]]
        else:
            z=[n//4+rng.choice((-1,0,1)) for _ in range(3)];i=0
            for q in z: D.append(B[i:i+q]);i+=q
            D.append(B[i:])
        if any(not conn(d) for d in D): continue
        P=[cap[:]]+[[v] for v in vs];T=['C']+['V']*len(vs);H=[-1]*len(P);G=[];ok=True;cp=0
        mm=mixes[:]
        if not c2: rng.shuffle(mm)
        for h,(d,m) in enumerate(zip(D,mm)):
            pt=part(d,len(m),rng)
            if not pt: ok=False;break
            cp+=compact(pt);g=[]
            for p,t in zip(pt,m):
                ix=[len(P)];P.append(p);T.append(t);H.append(h)
                if c2: ix.append(len(P));P.append([(-x+0.,-y) for x,y in p]);T.append(t);H.append(h+2)
                g.append(ix)
            G.append(g)
        if not ok: continue
        N=nb(len(P),edges(P));dc=bfs(N,0);v=[]
        for h in range(4):
            m=[i for i in range(len(P)) if H[i]==h];v.append((sum(H[j] not in(h,-1) for i in m for j in N[i]),min(dc[i] for i in m),sum(dc[i] for i in m)/len(m),sum(0<k<=len(vs) for i in m for k in N[i])))
        sp=[max(c)-min(c) for c in zip(*v)]
        f=2*sp[0]+8*sp[1]+4*sp[2]+1.5*sp[3]-.25*cp+2*max(0,max(map(len,N[1:]))-7)+sum(len(x)<3 for x in N)
        if best is None or f<best[0]: best=(f,P,T,H,G,N,sp)
    f,P,T,H,G,N,sp=best;print('  ',id,'spreiding',sp)
    T=max((place(N,H,T[:],G,[len(p) for p in P],random.Random(k),5000) for k in range(4)),key=lambda r:r[0])[1]
    for v in isl: P.append(v);T.append('V');H.append(-1)
    return pack(id,P,T,H)
def scheef():
    F={(x+y/2,y) for y in range(-4,5) for x in range(-4,5)}
    F={(a+0.,b) for a,b in F}
    return free('scheef',F,['DF3F2211','DMMF3211'],[c for c,_ in paar(F,-22,100)],FL,14,True,3500)
def wild():
    rng=random.Random(11);F=rows(12+1,5)
    F={c for c in F if not(c[0]>4.4 and c[1]<-1) and not(c[0]<-4 and c[1]>2) and c not in {(-6,0),(6,0),(-3.5,-5),(0.5,5),(1.5,5),(5.5,1)}}
    F|={(-1.5,-5),(4,4),(4.5,3)};lakes={(-2.5,-1),(-3,-2),(2,2)}
    cap=[(c[0]+.5,c[1]-1) for c in FL];cap=[(a+0.,b) for a,b in cap]
    dicht=F|set(cap)
    isl=[boog(dicht,95,170),boog(dicht,-62,8),boog(dicht,190,246)]
    return free('wild',F,['DDMF3221','MMDF3211','FFDM3211','DMF33111'],isl,cap,0,False,7000,lakes)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    KL=[klassiek,water,kliffen,kanalen]
    KC=[acht_pp,zeven_pp,klassiek]
    K3=[acht_sectoren,acht_pp,kruisvuur35]
    KW=[w_acht,w_klassiek,w_kruis]
    F=KW if 'worm' in sys.argv else K3 if 'top3' in sys.argv else KL if 'klassiek' in sys.argv else KC if 'compact' in sys.argv else [klassiek,klein,groot,acht,kruisvuur,zes,vuurring,baaien,scheef,wild];out=[];bad=0
    with ProcessPoolExecutor() as ex:
        for f,r in [(f,ex.submit(f)) for f in F]:
            try: out.append(r.result())
            except Exception as e: bad=1;print(f.__name__,'MISLUKT',repr(e))
    json.dump(out,open('worm.json' if F is KW else 'top3.json' if F is K3 else 'klassiek.json' if F is KL else 'compact.json' if F is KC else 'honing.json','w'),separators=(',',':'))
