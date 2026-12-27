# Klap en dekking met verborgen stenen: je ziet alleen je eigen worp. Evenwicht per stand (regret matching per worp).
import numpy as np,sys
R=[(i,j) for i in range(1,7) for j in range(i,7)];P=np.array([(1 if i==j else 2)/36 for i,j in R]);n=len(R)
K=np.array([[r[1],r[0]] for r in R]);G=np.array([[r[0],r[1]] for r in R]) # actie 0 = hoogste is klap
def solve(dz=0,mz=0,MX=10,it=600):
    X=np.where(K.ravel()[:,None]+dz>=G.ravel()[None,:]+mz,3,1);Y=np.where(K.ravel()[None,:]>G.ravel()[:,None],3,1) # rij aanvaller (worp,actie), kolom verdediger
    V={};S={}
    def val(a,d):return (-max(1,d),0.,0.,0.) if a<=0 else (3+a,1.,0.,0.) if d<=0 else V[a,d]
    for a in range(1,MX+1):
        for d in range(1,MX+1):
            N={(x,y):val(a-min(a,y),d-min(d,x)) for x in (1,3) for y in (1,3)}
            f=lambda k,e=0:sum(np.where((X==x)&(Y==y),N[x,y][k]+e*min(a,y),0) for x in (1,3) for y in (1,3))
            M=f(0)
            ra=np.zeros((n,2));rd=np.zeros((n,2));A=np.zeros((n,2));D=np.zeros((n,2))
            nz=lambda r:np.where(r.sum(1,keepdims=True)>0,r/np.maximum(r.sum(1,keepdims=True),1e-12),.5)
            for t in range(1,it+1):
                x=nz(ra);u=(M@(P[:,None]*nz(rd)).ravel()).reshape(n,2);ra=np.maximum(0,ra+u-(x*u).sum(1,keepdims=True))
                y=nz(rd);w=((P[:,None]*nz(ra)).ravel()@M).reshape(n,2);rd=np.maximum(0,rd-w+(y*w).sum(1,keepdims=True));A+=t*x;D+=t*y
            A/=A.sum(1,keepdims=True);D/=D.sum(1,keepdims=True);x=(P[:,None]*A).ravel();y=(P[:,None]*D).ravel()
            v=x@M@y;S[a,d]=(A,D)
            V[a,d]=(a-d,0.,0.,0.) if v<a-d else (v,x@f(1)@y,1+x@f(2)@y,x@f(3,1)@y)
            S[a,d]+=((x@(Y==3)@y),)
            # winst als je altijd hoog aanvalt
            if (dz,mz)==(0,0):
                h=np.zeros((n,2));h[:,0]=P;l=h[:,::-1];S[a,d]+=(v-h.ravel()@M@y,v-l.ravel()@M@y)
    return V,S
if __name__=='__main__':
    for z in((0,0),(1,0),(0,1)):
        V,S=solve(*z);print(z,' '.join('%d-%d:%.0f%%/%.1f/-%.1f'%(a,d,100*q[1],q[2],q[3]) for a,d in [(3,3),(4,3),(6,6),(8,6),(10,10)] for q in [V[a,d]]))
        for s in [(8,8),(3,3),(5,3),(3,5)]:
            print(' ',s,'3 verlies %.2f'%S[s][2],'kosten altijd hoog/laag',[round(float(q),2) for q in S[s][3:]],'\n   aanv hoog:',' '.join('%d%d:%.0f'%(*r,100*p) for r,p in zip(R,S[s][0][:,0]) if r[0]!=r[1]),'\n   verd hoog:',' '.join('%d%d:%.0f'%(*r,100*p) for r,p in zip(R,S[s][1][:,0]) if r[0]!=r[1])) if z==(0,0) else 0
