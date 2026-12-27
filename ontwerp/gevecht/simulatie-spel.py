# Hele potjes met elk gevechtssysteem. Gebruikt de computerspelers uit ../winsysteem (alleen lezen).
import sys,os,random,pickle,json,types
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));W=os.path.join(H,'..','winsysteem')
sys.path.insert(0,H);sys.path.insert(0,W)
import kansen as K
MXT=12;K.MX=MXT
def tab(sy,z):
    K.MX=MXT;out={}
    if sy=='inzet':
        for a in range(1,MXT+1):
            for d in range(1,MXT+1):
                S=K.inzet(a+1,d,*z)[4]  # a legers doen mee, achterblijver staat al apart
                out[a,d]={k:(v[0],v[1]) for k,v in S.items()}
        P={}
        for (a,d),S in out.items():
            w=e=0
            for (i,j),(x,y) in S.items():
                for X in range(len(x)):
                    for Y in range(len(y)):
                        if X<a+1 and i+z[0]+X+.5>j+z[1]+Y and X<=a-1:q=x[X]*y[Y]/36;w+=q;e+=q*(a-X)
            P[a,d]=(w,e/w if w else 0)
        return out,P
    T={'nu':K.nu,'klap':K.klap,'duel':K.duel,'vuur':K.vs}[sy](*z);R=3 if sy=='vuur' else 0
    if R:V,Wn,RD,LA,LD,ST=K.markov3(T);P={(a,d):(Wn[a,d,3],0) for a in range(1,MXT+1) for d in range(1,MXT+1)}
    else:V,Wn,RD,LA,ST=K.markov(T,sy);P={(a,d):(Wn[a,d],0) for a in range(1,MXT+1) for d in range(1,MXT+1)}
    D={}
    for (a,d) in P:
        for r in range(1,(R or 1)+1):
            k=(a,d,r) if R else (a,d);x,y=ST[k][:2];c={}
            for i,row in enumerate(T(a,d)):
                for j,cell in enumerate(row):
                    if x[i]*y[j]>1e-6:
                        for q,p in cell.items():c[q]=c.get(q,0)+p*x[i]*y[j]
            D[a,d,r]=(list(c),list(np.cumsum(list(c.values()))),V[k]>a-d+1e-9)
    # overlevenden bij winst, door te simuleren
    rg=random.Random(1)
    for (a,d),(w,_) in list(P.items()):
        s=n=0
        for _ in range(150):
            m=loop(D,R,a,d,rg)
            if m[1]==0 and m[0]>0:s+=m[0];n+=1
        P[a,d]=(w,s/n if n else 1)
    return D,P
def loop(D,R,a,d,rg):
    r=R or 1
    while a>0 and d>0:
        c,cu,go=D[min(a,MXT),min(d,MXT),r]
        if not go and (a<d*.4 or R):break
        u=rg.random()*cu[-1];i=next(i for i,x in enumerate(cu) if x>=u);a-=min(a,c[i][0]);d-=min(d,c[i][1])
        if R:
            r-=1
            if r==0:break
    return a,d
def run(arg):
    sy,seed,B=arg
    import importlib;Zm=importlib.import_module('simulatie-zegels');G=sys.modules['basis'];rg=random.Random(seed*7+1);n=dict(g=0,win=0)
    T=G.T
    def fight(a,d,x,y):
        if d<=0:return 1.,a
        if a<=0:return 0.,0
        e=max(0,a-MXT);return (lambda p:(p[0],p[1]+e))(B[int(x),int(y)][1][min(a,MXT),min(d,MXT)])
    G.G.beurt.__globals__['fight']=fight
    def combat(s,p,f,t):
        q=s.own[t];a=s.a[f]-1;d=s.a[t];z=(int(T[f]=='D'),int(T[t]=='M'));s.a[f]=1;D=B[z][0];n['g']+=1
        if sy=='inzet':
            i,j=rg.randint(1,6),rg.randint(1,6);x,y=D[min(a,MXT),min(d,MXT)][i,j]
            X=min(a-1,rg.choices(range(len(x)),x)[0]);Y=rg.choices(range(len(y)),y)[0]
            a,d=(a-X,0) if i+z[0]+X+.5>j+z[1]+Y else (0,d-Y)
        else:a,d=loop(D,3 if sy=='vuur' else 0,a,d,rg)
        if a>0 and d==0:
            n['win']+=1;s.take(p,t,a)
            if q==-1:s.mana[p]+=2
        else:s.a[f]+=a;s.a[t]=max(1,d)
    G.G.combat=combat
    import collections
    r=Zm.Z(PAR,random.Random(seed)).play();return r['rd'],r['w'],r['claims'],r['broken'],n['g'],n['win']
PAR=dict(set=['kroon','mana','poort','bouw','bloed'],v=6)
if __name__=='__main__':
    os.chdir('/tmp/simk');sy=sys.argv[1];N=int(sys.argv[2])
    B={z:tab(sy,z) for z in [(0,0),(1,0),(0,1),(1,1)]}
    L=[run((sy,i,B)) for i in range(N)];c=[sum(x[0]==k for x in L)*100//N for k in (6,7,8,9)]
    print(sy,'klaar in ronde 6/7/8/telling',c,'vlaggen',round(sum(x[2] for x in L)/N,1),'gebroken',round(sum(x[3] for x in L)/sum(x[2] for x in L),2),'gevechten/potje',round(sum(x[4] for x in L)/N,1),'aanval lukt',round(sum(x[5] for x in L)/sum(x[4] for x in L),2),'stoel',[sum(x[1]==p for x in L) for p in range(4)],flush=True)
