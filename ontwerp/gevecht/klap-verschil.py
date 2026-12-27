# Klap en dekking, regel van Q (2026-12-27): doden = klap - dekking van de ander (minstens 0), nooit meer dan je zelf legers hebt.
# Dichte stenen. dz = woestijn, mz = berg. vijf = voorstel: +1 klap vanaf 5 legers. top = maximum per worp.
import numpy as np,sys,json
R=[(i,j) for i in range(1,7) for j in range(i,7)];P=np.array([(1 if i==j else 2)/36 for i,j in R]);n=len(R)
K=np.array([[r[1],r[0]] for r in R]).ravel();G=np.array([[r[0],r[1]] for r in R]).ravel() # actie 0 = hoogste steen is klap
nz=lambda r:np.where(r.sum(1,keepdims=True)>0,r/np.maximum(r.sum(1,keepdims=True),1e-12),.5)
def solve(dz=0,mz=0,MX=10,it=250,top=9,vijf=0):
    b=lambda n:vijf*(n>=5)
    T=np.zeros((4,MX+1,MX+1));S={} # waarde, winst, worpen, verlies
    for d in range(MX+1):T[0,0,d]=-max(1,d)
    for a in range(1,MX+1):T[0,a,0]=3+a;T[1,a,0]=1
    for s in range(2,2*MX+1):
        for a in range(max(1,s-MX),min(MX,s-1)+1):
            d=s-a;X0=np.clip(K[:,None]+dz+b(a)-G[None,:]-mz,0,top);Y0=np.clip(K[None,:]+b(d)-G[:,None],0,top);X=np.minimum(np.minimum(X0,a),d);Y=np.minimum(np.minimum(Y0,d),a);st=(X==0)&(Y==0);N=T[:,a-Y,d-X];N[:,st]=0
            v=float(a-d)
            for o in range(12):
                M=N[0]+st*v;ra=np.zeros((n,2));rd=np.zeros((n,2));A=np.zeros((n,2));D=np.zeros((n,2))
                for t in range(1,it+1):
                    x=nz(ra);u=(M@(P[:,None]*nz(rd)).ravel()).reshape(n,2);ra=np.maximum(0,ra+u-(x*u).sum(1,keepdims=True))
                    y=nz(rd);w=((P[:,None]*nz(ra)).ravel()@M).reshape(n,2);rd=np.maximum(0,rd-w+(y*w).sum(1,keepdims=True));A+=t*x;D+=t*y
                A/=A.sum(1,keepdims=True);D/=D.sum(1,keepdims=True);x=(P[:,None]*A).ravel();y=(P[:,None]*D).ravel()
                z=x@st@y;q=max(a-d,(x@N[0]@y)/(1-z))
                if abs(q-v)<.004:break
                v=q
            S[a,d]=(A,D,x,y,z,X,Y)
            T[:,a,d]=(a-d,0,0,0) if q<=a-d+1e-6 else (q,(x@N[1]@y)/(1-z),(1+x@N[2]@y)/(1-z),(x@(N[3]+Y)@y)/(1-z))
    return T,S
if __name__=='__main__':
    for z in((0,0),(1,0),(0,1)):
        T,S=solve(*z);print(z,' '.join('%d-%d:%.0f%%/%.1f/-%.1f'%(a,d,*(T[1:,a,d]*(100,1,1))) for a,d in [(3,3),(4,3),(6,6),(8,6),(10,10),(5,6)]))
        for s in [(8,8),(4,3),(3,5)]:
            A,D,x,y,q,X,Y=S[s];print('  ',s,'niets %.2f'%q,'verlies aanv',[round(100*float(x@(Y==k)@y)) for k in range(7)],'\n    aanv hoog',' '.join('%d%d:%.0f'%(*r,100*p) for r,p in zip(R,A[:,0]) if r[0]!=r[1]),'\n    verd hoog',' '.join('%d%d:%.0f'%(*r,100*p) for r,p in zip(R,D[:,0]) if r[0]!=r[1]))
