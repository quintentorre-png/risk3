# Klap en dekking: ieder 2 stenen, geheim 1 als klap en 1 als dekking. Klap hoger dan dekking = 3 doden, anders 1; gelijk = aanvaller.
import sys,math,itertools
from functools import lru_cache
from collections import Counter
R=[((i,j),(1 if i==j else 2)/36) for i in range(1,7) for j in range(i,7)]
def val(M): # 2x2 nulsom, rij max -> waarde,x,y
    (a,b),(c,d)=M;lo=max(min(a,b),min(c,d));hi=min(max(a,c),max(b,d))
    if lo>=hi-1e-12:
        i=0 if min(a,b)>=min(c,d) else 1;j=0 if max(a,c)<=max(b,d) else 1
        return (1-i,i),(1-j,j)
    D=a+d-b-c;x=(d-c)/D;y=(d-b)/D;return (x,1-x),(y,1-y)
def mk(hi,lo,dz=0,mz=0,tieA=1):
    # dmg aanvaller: hi als klap(+dz) > of = dekking(+mz)
    def dm(i1,g1,i2,g2):
        A=i1+dz;x=hi if (A>g2+mz or (tieA and A==g2+mz)) else lo
        y=hi if i2>g1 else lo
        return x,y
    @lru_cache(None)
    def g(a,d):
        if a==0:return -max(1,d),0.,0.,0.
        if d==0:return 3+a,1.,0.,0.
        v=w=n=l=mix=0
        for r,p in R:
            for s,q in R:
                O=[[dm(r[1-i],r[i],s[1-j],s[j]) for j in (0,1)] for i in (0,1)]
                N=[[g(a-min(a,y),d-min(d,x)) for x,y in row] for row in O]
                x,y=val([[z[0] for z in row] for row in N])
                for i in (0,1):
                    for j in (0,1):
                        k=p*q*x[i]*y[j]
                        if k:z=N[i][j];v+=k*z[0];w+=k*z[1];n+=k*z[2];l+=k*(z[3]+min(a,O[i][j][1]))
        return (a-d,0.,0.,0.) if v<a-d else (v,w,1+n,l)
    return g
def kleine(leger=0,dz=0,mz=0):
    # Kleine klap: ieder 1 steen, 1-2=1, 3-4=2, 5-6=3; gelijk = aanvaller +1. Nooit meer dan je zelf legers hebt. leger=1: +1 vanaf 5 legers, +2 vanaf 9
    T=lambda v:(min(6,v)+1)//2;f=lambda n:leger*((n-1)//4)
    @lru_cache(None)
    def g(a,d):
        if a==0:return -max(1,d),0.,0.,0.
        if d==0:return 3+a,1.,0.,0.
        r=[0]*4
        for i in range(1,7):
            for j in range(1,7):
                x=min(a,T(i+dz)+f(a)+(i+dz==j+mz));y=min(d,T(j+mz)+f(d));z=g(a-min(a,y),d-min(d,x))
                for k,q in enumerate((z[0],z[1],1+z[2],min(a,y)+z[3])):r[k]+=q/36
        return (a-d,0.,0.,0.) if r[0]<a-d else tuple(r)
    return g
if __name__=='__main__':
    for n,m in dict(dekking=lambda *z:mk(3,1,*z),kleine=lambda *z:kleine(0,*z),leger=lambda *z:kleine(1,*z)).items():
        for z in((0,0),(1,0),(0,1)):
            g=m(*z);print(n,z,' '.join('%d-%d:%.0f%%/%.1f/-%.1f'%(a,d,100*q[1],q[2],q[3]) for a,d in [(3,3),(4,3),(6,6),(8,6),(10,10)] for q in [g(a,d)]))
    # kans op 3 verlies in een worp, aanvaller bij 8-8
    g=mk(3,1);t=0
    for r,p in R:
        for s,q in R:
            O=[[(3 if r[1-i]>=s[j] else 1,3 if s[1-j]>r[i] else 1) for j in (0,1)] for i in (0,1)]
            x,y=val([[g(8-b,8-a)[0] for a,b in row] for row in O])
            t+=sum(p*q*x[i]*y[j]*(O[i][j][1]==3) for i in (0,1) for j in (0,1))
    print('kans op 3 doden bij aanvaller',t)
