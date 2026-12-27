# Welke terreinbonus is eerlijk bij Klap en dekking? Aanvaller vecht door tot het einde (geen terugtrekken), zodat bonussen vergelijkbaar zijn.
# (ak, vk, vd) = +klap aanvaller, +klap verdediger, +dekking verdediger. eerste=True: bonus alleen in de eerste worp.
import importlib.util,os,sys,numpy as np
from multiprocessing import Pool
sys.dont_write_bytecode=True
s=importlib.util.spec_from_file_location('kv',os.path.join(os.path.dirname(os.path.abspath(__file__)),'klap-verschil.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
K,G,P,n,nz=m.K,m.G,m.P,m.n,m.nz
def nash(M,it=250):
    ra=np.zeros((n,2));rd=np.zeros((n,2));A=np.zeros((n,2));D=np.zeros((n,2))
    for t in range(1,it+1):
        x=nz(ra);u=(M@(P[:,None]*nz(rd)).ravel()).reshape(n,2);ra=np.maximum(0,ra+u-(x*u).sum(1,keepdims=True))
        y=nz(rd);w=((P[:,None]*nz(ra)).ravel()@M).reshape(n,2);rd=np.maximum(0,rd-w+(y*w).sum(1,keepdims=True));A+=t*x;D+=t*y
    return (P[:,None]*A/A.sum(1,keepdims=True)).ravel(),(P[:,None]*D/D.sum(1,keepdims=True)).ravel()
def solve(arg,MX=11):
    (ak,vk,vd),vijf,eerste=arg
    b=lambda k:vijf*(k>=5)
    def tab(bon,cont):
        ak,vk,vd=bon;T=np.zeros((3,MX+1,MX+1))
        for d in range(MX+1):T[0,0,d]=-max(1,d)
        for a in range(1,MX+1):T[0,a,0]=3+a;T[1,a,0]=1
        for s in range(2,2*MX+1):
            for a in range(max(1,s-MX),min(MX,s-1)+1):
                d=s-a;X=np.minimum(np.clip(K[:,None]+ak+b(a)-G[None,:]-vd,0,9),min(a,d));Y=np.minimum(np.clip(K[None,:]+vk+b(d)-G[:,None],0,9),min(a,d))
                st=(X==0)&(Y==0)
                if cont is not None:
                    N=cont[:,a-Y,d-X];x,y=nash(N[0]);T[:,a,d]=(x@N[0]@y,x@N[1]@y,1+x@N[2]@y);continue
                N=T[:,a-Y,d-X];N[:,st]=0;v=float(a-d)
                for o in range(12):
                    x,y=nash(N[0]+st*v);z=x@st@y;q=(x@N[0]@y)/(1-z)
                    if abs(q-v)<.004:break
                    v=q
                T[:,a,d]=(q,(x@N[1]@y)/(1-z),(1+x@N[2]@y)/(1-z))
        return T
    if eerste:return tab((ak,vk,vd),tab((0,0,0),None))
    return tab((ak,vk,vd),None)
OPT={'geen':((0,0,0),0),'woestijn +1 klap':((1,0,0),0),'berg +1 dekking':((0,0,1),0),'berg +1 klap':((0,1,0),0),'woestijn +1 klap, 1e worp':((1,0,0),1),'berg +1 dekking, 1e worp':((0,0,1),1),'berg +1 klap, 1e worp':((0,1,0),1),'woest+berg(dek) elke worp':((1,0,1),0),'woest+berg(klap) elke worp':((1,1,0),0)}
if __name__=='__main__':
    J=[(b,v,e) for v in(0,1) for b,e in OPT.values()]
    with Pool(4) as p:L=p.map(solve,J,1)
    st=[(3,3),(4,3),(6,6),(8,6),(10,10)]
    for k,(nm,T) in enumerate(zip(list(OPT)*2,L)):
        if k%len(OPT)==0:B=T;print('\n+1 vanaf 5 legers:',bool(k),'\n  winst / verschil met geen bonus / worpen')
        print('  %-28s'%nm,'  '.join('%d-%d %2.0f %+3.0f %.1f'%(*s,100*T[1][s],100*(T[1][s]-B[1][s]),T[2][s]) for s in st))
        if k%len(OPT)==0:
            for w,(i,j) in {'1 leger meer aanval':(1,0),'1 leger meer verdediging':(0,1)}.items():print('  %-28s'%w,'  '.join('%d-%d %2.0f %+3.0f %.1f'%(*s,100*T[1][s[0]+i,s[1]+j],100*(T[1][s[0]+i,s[1]+j]-T[1][s]),T[2][s[0]+i,s[1]+j]) for s in st))
