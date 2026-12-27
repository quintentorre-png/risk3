import json,re,math,numpy as np
D=json.load(open('/home/claude/proef-tafel/w/kruisvuur.json'))[0]; T=D['tiles']
own={}
for i,t in enumerate(T): own[i]=(t['h'] if t['h']>=0 else t.get('lot',-1)) if t['st']=='start' else (4 if t['st']=='barb' else -1)
own.update({13:0,14:1,15:2,16:3,3:0,7:1,8:3,5:1,29:0,2:2})
leg={9:5,17:2,21:4,25:1,13:3,3:1,29:2, 10:4,18:3,22:6,26:2,14:1,7:2,5:3, 11:7,19:2,23:3,27:1,15:4,2:2, 12:5,20:1,24:6,28:2,16:3,8:2, 0:8,30:3,31:3,32:3}
stad={(9,1),(9,3),(21,0),(25,1),(13,0),(10,1),(10,2),(22,1),(11,1),(11,3),(19,1),(12,1),(20,1),(24,0)}
def special(t):
    return {'M':0,'F':0,'W':0}.get(t['t'], t.get('bron',-1) if t['t']=='3' else -1)
slots=[(i,k,c[0]/100,-c[1]/100) for i,t in enumerate(T) for k,c in enumerate(t.get('cel',[])) if k!=special(t)]
def apos(i):
    t=T[i]; c=[(a/100,-b/100) for a,b in t.get('cel',[])]
    if t['t']=='D': return t['x']/100,-t['y']/100-.05
    if t['t']=='C': return .485,-.16
    if t['t']=='W': return c[0][0]+(-.27 if i==31 else .27),c[0][1]-.26
    if len(c)==4: return (c[2][0]+c[3][0])/2, c[2][1]+(.14 if c[2][1]<0 else -.08)
    mx,my=(c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2
    if abs(c[0][1]-c[1][1])<.1: return mx,my-.03
    v=min(range(2),key=lambda k:c[k][1])      # voorste plek: de schijf wijkt opzij uit
    if special(t)==v: return mx,my
    s=1 if c[v][0]<mx else -1
    return mx+s*.13,my-.075
# vloeiende verstoring van de grenzen, gelijk voor alle buren
rng=np.random.RandomState(4); W=[(rng.uniform(-1,1,2),rng.uniform(0,6.28,2),a,f) for a,f in [(.045,2.2)]*4+[(.022,6)]*4+[(.010,14)]*4]
def warp(x,y):
    dx=dy=0
    for d,p,a,f in W:
        d=d/np.hypot(*d); s=(x*d[0]+y*d[1])*f
        dx+=a*math.sin(s+p[0]); dy+=a*math.sin(s*1.1+p[1]+1.7)
    return x+dx,y+dy
def ring(i,step=.04):
    P=[(float(a)/100,-float(b)/100) for a,b in re.findall(r'(-?[\d.]+),(-?[\d.]+)',T[i]['d'])]
    out=[]
    for a,b in zip(P,P[1:]+P[:1]):
        n=max(1,round(math.dist(a,b)/step))
        out+=[warp(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n) for j in range(n)]
    return out
def rawedges():
    E={}
    for i,t in enumerate(T):
        P=[(float(a)/100,-float(b)/100) for a,b in re.findall(r'(-?[\d.]+),(-?[\d.]+)',t['d'])]
        for a,b in zip(P,P[1:]+P[:1]):
            k=tuple(sorted([(round(a[0],1),round(a[1],1)),(round(b[0],1),round(b[1],1))]))
            E.setdefault(k,[(a,b),[]])[1].append(i)
    return E
if __name__=='__main__':
    E=rawedges(); print(len(slots),len(stad),len(E)); L=[math.dist(*e[0]) for e in E.values()]; print(min(L),max(L)); print([ (k,e[1]) for k,e in E.items() if len(e[1])>2])
