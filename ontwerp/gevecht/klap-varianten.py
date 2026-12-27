# Varianten op "Eén klap". Elke worp: lijst van (kans, [opties (schade door aanvaller, schade door verdediger)]); de verdediger kiest de optie.
import itertools
from functools import lru_cache
from collections import Counter
LAND=3
T3=lambda v:(v+1)//2
def roll(n):
    c=Counter(tuple(sorted(t)) for t in itertools.product(range(1,7),repeat=n))
    return [(k,v/6**n) for k,v in c.items()]
R={n:roll(n) for n in (2,3,4,5)}
import math
def klap(a,d):return [(p,[(r[1],r[0])]) for r,p in R[2]]
def halve(a,d):return [(p,[(T3(r[1]),T3(r[0]))]) for r,p in R[2]]
def midden(a,d):return [(p,[(r[2],r[1])]) for r,p in R[4]]
def middenh(a,d):return [(p,[(T3(r[2]),T3(r[1]))]) for r,p in R[4]]
def streep(a,d):return [(p,[(r[2],r[1]),(r[2],r[0]),(r[1],r[0])]) for r,p in R[3]]
def streeph(a,d):return [(p,[(T3(x),T3(y)) for x,y in ((r[2],r[1]),(r[2],r[0]),(r[1],r[0]))]) for r,p in R[3]]
def leger(k,m):
    f=lambda n:math.ceil(min(n,m)/k)
    return lambda a,d:[(1/36,[(f(a)+T3(i)-1,f(d)+T3(j)-1)]) for i in range(1,7) for j in range(1,7)]
def solve(rule,des=0,mt=0,cap=True):
    @lru_cache(None)
    def g(a,d): # waarde, winkans, worpen, verdeling verlies aanvaller
        if a==0:return -max(1,d),0.,0.,{0:1.}
        if d==0:return LAND+a,1.,0.,{0:1.}
        v=w=n=0;L=Counter()
        for p,o in rule(a,d):
            b=None
            for x,y in o:
                x=min(d,(min(x,a) if cap else x)+des);y=min(a,(min(y,d) if cap else y)+mt)
                if x==y==0:x=y=1
                z=g(a-y,d-x)
                if b is None or z[0]<b[0][0]:b=(z,y)
            z,y=b;v+=p*z[0];w+=p*z[1];n+=p*z[2]
            for k,q in z[3].items():L[k+y]+=p*q
        if v<a-d:return a-d,0.,0.,{0:1.}
        return v,w,1+n,dict(L)
    return g
def een(rule): # een worp bij 8 tegen 8: gemiddelde en spreiding verlies aanvaller, kans op 4+
    g=solve(rule);D=Counter()
    for p,o in rule(8,8):
        x,y=min(o,key=lambda q:g(8-min(8,q[1]),8-min(8,q[0]))[0]);D[y]+=p
    m=sum(k*p for k,p in D.items());return m,math.sqrt(sum((k-m)**2*p for k,p in D.items())),sum(p for k,p in D.items() if k>=4),max(D)
V=dict(klap=klap,halve=halve,midden=midden,middenh=middenh,streep=streep,streeph=streeph,leger2=leger(2,99),leger3=leger(3,99),leger4=leger(4,99))
if __name__=='__main__':
    for n,r in V.items():
        print(n,'1 worp: gem %.1f spreiding %.1f 4+ %.0f%% max %d'%(lambda t:(t[0],t[1],100*t[2],t[3]))(een(r)))
        for z in [(0,0),(1,0),(0,1)]:
            g=solve(r,*z);print('  ',z,' '.join('%d-%d:%.0f%%/%.1f/-%.1f'%(a,d,100*q[1],q[2],sum(k*p for k,p in q[3].items())) for a,d in [(3,3),(4,3),(5,3),(6,6),(8,6),(10,10),(5,6),(3,6)] for q in [g(a,d)]))
