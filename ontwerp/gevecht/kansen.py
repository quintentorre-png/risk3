# Rekent de gevechtssystemen door. Waarde voor de aanvaller: LAND (als hij wint) + eigen overlevenden - overlevenden verdediger.
import numpy as np, itertools, sys
from collections import Counter
from functools import lru_cache
LAND=3; MX=12
def nash(M,it=1500):
    # regret matching+, rij maximaliseert
    m,n=M.shape
    if m==1 or n==1:
        if m==1: j=M[0].argmin();y=np.zeros(n);y[j]=1;return np.ones(1),y
        i=M[:,0].argmax();x=np.zeros(m);x[i]=1;return x,np.ones(1)
    rx=np.zeros(m);ry=np.zeros(n);X=np.zeros(m);Y=np.zeros(n)
    for t in range(1,it+1):
        x=rx/rx.sum() if rx.sum()>0 else np.full(m,1/m)
        u=M@(y0:=(ry/ry.sum() if ry.sum()>0 else np.full(n,1/n)))
        rx=np.maximum(0,rx+u-x@u); v=x@M; ry=np.maximum(0,ry+(v@y0)-v)
        X+=t*x;Y+=t*y0
    return X/X.sum(),Y/Y.sum()
def conv(ds,n0=None):
    out=Counter({(0,0,0):1.})
    for d in ds:
        o=Counter()
        for a,p in out.items():
            for b,q in d.items():o[tuple(i+j for i,j in zip(a,b))]+=p*q
        out=o
    return out
def markov(trans,name,choice=False):
    """trans(a,d)-> lijst rijen x kolommen van {(la,ld):p}. Geeft V, winkans, rondes, verlies, strategie"""
    V={};W={};RD={};ST={};LA={}
    for a in range(0,MX+1):
        for d in range(0,MX+1):
            if a==0:V[a,d]=-max(1,d);W[a,d]=0.;RD[a,d]=0;LA[a,d]=0.
            elif d==0:V[a,d]=LAND+a;W[a,d]=1.;RD[a,d]=0;LA[a,d]=0.
    for s in range(2,2*MX+1):
        for a in range(max(1,s-MX),min(MX,s-1)+1):
            d=s-a;T=trans(a,d);R=len(T);C=len(T[0]);v=a-d
            stay=np.array([[c.get((0,0),0) for c in r] for r in T])
            def rest(D):return np.array([[sum(p*D[max(0,a-x),max(0,d-y)] for (x,y),p in c.items() if (x,y)!=(0,0)) for c in r] for r in T])
            B=rest(V)
            for _ in range(8 if R*C>1 else 60):
                M=B+stay*v;x,y=nash(M,400);nv=x@M@y;
                if abs(nv-v)<1e-4:break
                v=nv
            x,y=nash(B+stay*v,1500);v=max(x@(B+stay*v)@y,a-d);V[a,d]=v
            z=x@stay@y
            W[a,d]=(x@rest(W)@y)/(1-z);RD[a,d]=1/(1-z)+(x@rest(RD)@y)/(1-z)
            E=np.array([[sum(p*min(a,k[0]) for k,p in c.items()) for c in r] for r in T])
            LA[a,d]=(x@(rest(LA)+E)@y)/(1-z)
            ST[a,d]=(x,y,x@(B+stay*v)@y>a-d)
    return V,W,RD,LA,ST
P=[(3,3),(4,3),(5,3),(6,6),(8,6),(10,10),(3,6)]
def markov3(trans,R=3):
    """zelfde, maar na R worpen moet de aanvaller terug. ST[a,d,r] met r worpen over."""
    V={};W={};RD={};LA={};LD={};ST={}
    for r in range(R+1):
        for a in range(MX+1):
            for d in range(MX+1):
                k=(a,d,r)
                if a==0:V[k]=-max(1,d);W[k]=0.;RD[k]=0;LA[k]=0.;LD[k]=0.
                elif d==0:V[k]=LAND+a;W[k]=1.;RD[k]=0;LA[k]=0.;LD[k]=0.
                elif r==0:V[k]=a-d;W[k]=0.;RD[k]=0;LA[k]=0.;LD[k]=0.
                else:
                    T=trans(a,d);n=lambda D,f=lambda c:0:np.array([[sum(p*(D[a-min(a,x),d-min(d,y),r-1]+f((min(a,x),min(d,y)))) for (x,y),p in c.items()) for c in q] for q in T])
                    M=n(V);x,y=nash(M,500);g=x@M@y;ST[k]=(x,y);go=g>a-d-1e-9;V[k]=max(g,a-d)
                    W[k]=x@n(W)@y;RD[k]=1+x@n(RD)@y;LA[k]=x@n(LA,lambda c:c[0])@y;LD[k]=x@n(LD,lambda c:c[1])@y
    return V,W,RD,LA,LD,ST
def show(n,r):
    print(n);V,W,RD,LA,ST=r
    for p in P:
        if p not in ST:continue
        print('  %d-%d win %3.0f%% rondes %.1f verlies %.1f'%(*p,100*W[p],RD[p],LA[p]),*(np.round(z,2) for z in ST[p][:2] if len(z)>1))
def losses(A,D,a,d):
    # A,D: verdeling (treffers,blok,eigen)
    c=Counter()
    for (h,b,e),p in A.items():
        for (h2,b2,e2),q in D.items():
            c[min(a,max(0,h2-b)+e),min(d,max(0,h-b2)+e2)]+=p*q
    return c
hit={(1,0,0):1/3,(0,0,0):2/3} # raak op 5 en 6 (Q, 2026-12-26)
def nu(des=0,mt=0): # gekozen door Q (2026-12-27): allebei hooguit 5 stenen, ook met bonus
    def t(a,d):return [[losses(conv([hit]*min(a+des,5)),conv([hit]*min(d+mt,5)),a,d)]]
    return t
def vs(des=0,mt=0,red={(0,0,1):1/6,(0,0,0):1/6,(1,0,0):3/6,(2,0,0):1/6},blu={(1,0,0):2/6,(0,1,0):2/6,(0,0,0):2/6},ca=5,cd=4):
    @lru_cache(None)
    def dist(n,r,xr,xb):return conv([red]*(r+xr)+[blu]*(n-r+xb))
    def t(a,d):
        x=min(a,ca);y=min(d,cd)
        return [[losses(dist(x,r,des,0),dist(y,k,0,mt),a,d) for k in range(y+1)] for r in range(x+1)]
    return t
def klap(des=0,mt=0):
    def t(a,d):
        c=Counter()
        for i in range(1,7):
            for j in range(1,7):
                hi,lo=max(i,j),min(i,j);x,y=hi,lo
                c[min(a,min(y,d)+mt),min(d,min(x,a)+des)]+=1/36
        return [[c]]
    return t
def duel_best(at,df):
    # aanvaller legt 1 steen tegen elke verdedigende steen, hoger wint; maximaal aantal gewonnen duels
    at=sorted(at);k=0
    for x in sorted(df):
        while at and at[0]<=x:at.pop(0)
        if at:at.pop(0);k+=1
    return k
def duel(des=0,mt=0,ca=5,cd=4):
    """verdediger mag eerst 1 steen opnieuw gooien (laagste of hoogste maakt niet uit: hij kiest de laagste). Elk duel kost 1 leger."""
    g=lru_cache(None)(duel_best)
    @lru_cache(None)
    def base(x,y):
        c=Counter();md=lambda n:Counter(tuple(sorted(t)) for t in itertools.product(range(1,7),repeat=n));tot=6**(x+y)
        for a,p in md(x).items():
            for d,q in md(y).items():
                w=g(a,d);o=[g(a,tuple(sorted((*d[1:],k)))) for k in range(1,7)]
                if sum(o)/6<w:
                    for k in o:c[y-k,k]+=p*q/tot/6
                else:c[y-w,w]+=p*q/tot
        return c
    return lambda a,d:[[base(min(a,ca)+des,min(d,cd)+mt)]]
def inzet(a,d,des=0,mt=0,cap=6,deel=1.0,tie=1):
    """Beide gooien 1 steen open, dan geheim inzetten. Steen+inzet; gelijk = aanvaller (tie=1). Winnaar verliest inzet, verliezer verliest inzet + deel van de rest."""
    import math
    w=v=la=ld=0;S={}
    X=np.arange(0,min(a-1,cap)+1);Y=np.arange(0,min(d,cap)+1)
    lx=np.array([x+math.ceil(deel*(a-x)) for x in X]);ly=np.array([y+math.ceil(deel*(d-y)) for y in Y])
    for i in range(1,7):
        for j in range(1,7):
            win=(i+des+X[:,None]+.5*tie>j+mt+Y[None,:]).astype(float)
            A=np.where(win>0,X[:,None],lx[:,None]);D=np.where(win>0,ly[None,:],Y[None,:]);M=LAND*win+D-A
            x,y=nash(M,1500);S[i,j]=(x,y);w+=x@win@y/36;v+=x@M@y/36;la+=x@A@y/36;ld+=x@D@y/36
    return w,v,la,ld,S
if __name__=='__main__':
    k=sys.argv[1];F=dict(nu=nu,klap=klap,duel=duel,vuur=vs)
    for z in [(0,0),(1,0),(0,1)]:
        if k=='inzet':
            for deel in (1,.5):
                print('inzet',deel,z)
                for p in P:print('  %d-%d win %.0f%% waarde %.2f verlies %.1f/%.1f'%(*p,*(lambda r:(100*r[0],*r[1:4]))(inzet(*p,*z,deel=deel))))
        elif k=='vuur':
            r=markov3(vs(*z));print(k,z)
            for p in P:q=(*p,3);print('  %d-%d win %.0f%% worpen %.1f verlies %.1f/%.1f'%(*p,100*r[1][q],r[2][q],r[3][q],r[4][q]))
        else:show(f'{k} woestijn/berg {z}',markov(F[k](*z),k))
