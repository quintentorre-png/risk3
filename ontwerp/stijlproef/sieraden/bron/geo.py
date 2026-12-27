import json,re,math,random
b=json.load(open('kruisvuur.json'))[0];T=b['tiles'];random.seed(4)
key=lambda x,y:(round(x),round(y))
def near(d,k):
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            if (k[0]+dx,k[1]+dy) in d:return (k[0]+dx,k[1]+dy)
    return k
P={};polys=[];E={}
for i,t in enumerate(T):
    assert t['d'].count('M')==1
    n=list(map(float,re.findall(r'-?\d+\.?\d*',t['d'])))
    pts=[]
    for x,y in zip(n[::2],n[1::2]):
        k=near(P,key(x,y));P.setdefault(k,(x,y))
        if not pts or pts[-1]!=k:pts.append(k)
    if pts[0]==pts[-1]:pts.pop()
    polys.append(pts)
# collinear long edges? split check
L=[math.dist(P[a],P[c]) for p in polys for a,c in zip(p,p[1:]+p[:1])]
assert max(L)<57.5 and min(L)>54,(min(L),max(L))
for i,p in enumerate(polys):
    for a,c in zip(p,p[1:]+p[:1]):E.setdefault(frozenset((a,c)),[]).append(i)
adj={}
for e in E:
    a,c=tuple(e);adj.setdefault(a,[]).append(c);adj.setdefault(c,[]).append(a)
Q=dict(P)
for _ in range(3):
    N=dict(Q)
    for k,v in adj.items():
        if len(v)==2:
            m=[(Q[v[0]][j]+Q[v[1]][j])/2 for j in(0,1)];f=.36
            N[k]=(Q[k][0]*(1-f)+m[0]*f,Q[k][1]*(1-f)+m[1]*f)
    Q=N
for k in Q:
    a=random.random()*6.28;r=6 if len(adj[k])==3 else 4
    Q[k]=(Q[k][0]+r*math.cos(a),Q[k][1]+r*math.sin(a))
def W(x,y):return (x*(1+.05*y/392),y+20*(x/533)**2-6+4*math.sin(x/90))
# chains
deg3={k for k,v in adj.items() if len(v)!=2}
seen=set();chains=[]
def cr(p,closed=False,n=12):
    out=[];m=len(p)
    g=(lambda i:p[i%m]) if closed else (lambda i:p[max(0,min(m-1,i))])
    for i in range(m if closed else m-1):
        a,b_,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for s in range(n):
            t=s/n
            out.append(tuple(.5*(2*b_[j]+(c[j]-a[j])*t+(2*a[j]-5*b_[j]+4*c[j]-d[j])*t*t+(3*b_[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    if not closed:out.append(p[-1])
    return out
C=[];edgeDense={}
def walk(s,n):
    c=[s,n];
    while c[-1] not in deg3 and c[-1]!=c[0]:
        v=adj[c[-1]];c.append(v[0] if v[0]!=c[-2] else v[1])
    return c
for s in deg3:
    for n in adj[s]:
        if frozenset((s,n)) in seen:continue
        c=walk(s,n)
        for a,d in zip(c,c[1:]):seen.add(frozenset((a,d)))
        dense=[W(*q) for q in cr([Q[k] for k in c])]
        for i,(a,d) in enumerate(zip(c,c[1:])):edgeDense[(a,d)]=dense[i*12:i*12+13]
        C.append(dict(own=E[frozenset(c[:2])],p=[[round(u,1) for u in q] for q in dense]))
assert len(seen)==len(E)
tiles=[]
for i,(t,p) in enumerate(zip(T,polys)):
    out=[]
    for a,c in zip(p,p[1:]+p[:1]):
        out+= edgeDense[(a,c)][:-1] if (a,c) in edgeDense else edgeDense[(c,a)][::-1][:-1]
    cel=[[round(u,1) for u in W(*q)] for q in t.get('cel',[])]
    cx=sum(q[0] for q in out)/len(out);cy=sum(q[1] for q in out)/len(out)
    tiles.append(dict(t=t['t'],p=[[round(u,1) for u in q] for q in out],cel=cel,bron=t.get('bron'),n=t['n'],c=[round(cx,1),round(cy,1)]))
# outer loop
o={}
for c in C:
    if len(c['own'])==1:
        pass
outE=[e for e,v in E.items() if len(v)==1];oa={}
for e in outE:
    a,c=tuple(e);oa.setdefault(a,[]).append(c);oa.setdefault(c,[]).append(a)
s=min(oa,key=lambda k:k[1]*1000+k[0]);l=[s,max(oa[s])]
while True:
    v=oa[l[-1]];n=v[0] if v[0]!=l[-2] else v[1]
    if n==s:break
    l.append(n)
out=[]
for a,c in zip(l,l[1:]+l[:1]):
    out+= edgeDense[(a,c)][:-1] if (a,c) in edgeDense else edgeDense[(c,a)][::-1][:-1]
xs=[q[0] for q in out];ys=[q[1] for q in out];print(min(xs),max(xs),min(ys),max(ys),len(C),len(l),len(outE))
S=json.load(open('stand.json'))
for i,t in enumerate(tiles):t.update(S[str(i)])
json.dump(dict(tiles=tiles,chains=C,outer=[[round(u,1) for u in q] for q in out]),open('geo.json','w'),separators=(',',':'))
