# van losse vakken naar één schone puzzel: elke grens is precies één gladde boog, gedeeld door de twee vakken ernaast
import numpy as np
from scipy.ndimage import gaussian_filter as GF, gaussian_filter1d as G1, label
from shapely.geometry import LineString
from shapely.ops import polygonize, unary_union
from PIL import Image, ImageDraw
def buren(L):
    s=set()
    for a,c in ((L[:,1:],L[:,:-1]),(L[1:],L[:-1])):
        m=a!=c; s|={(min(x,y),max(x,y)) for x,y in zip(a[m].tolist(),c[m].tolist()) if min(x,y)>=0}
    return s
def maak(PAD,BW,BH,sig=5.):
    f=2; w,h=BW//f,BH//f; im=Image.new('I',(BW,BH),0); D=ImageDraw.Draw(im)
    for i,p in enumerate(PAD): D.polygon([tuple(q) for q in p],fill=i+1)
    L=np.array(im)[::f,::f]
    from scipy.ndimage import binary_closing, distance_transform_edt as DT
    gat=(L==0)&binary_closing(np.pad(L>0,20),iterations=9)[20:-20,20:-20]; ix=DT(L==0,return_distances=False,return_indices=True); L=np.where(gat,L[ix[0],ix[1]],L)
    oud=buren(L-1); S=np.stack([GF((L==k).astype(np.float32),sig) for k in range(34)]); M=S.argmax(0)
    for k in range(34):       # losse snippers bij het grootste stuk van hun buur
        lab,n=label(M==k)
        if n>1:
            gr=np.bincount(lab.ravel())[1:]; weg=(lab>0)&(lab!=gr.argmax()+1); S2=S.copy(); S2[k]=0; M=np.where(weg,S2.argmax(0),M)
    M=M-1; nieuw=buren(M); print('buren gelijk:',oud==nieuw,'weg',oud-nieuw,'erbij',nieuw-oud)
    N={}
    def lijn(a,c): N.setdefault(a,[]).append(c); N.setdefault(c,[]).append(a)
    for y,x in zip(*np.where(M[:,1:]!=M[:,:-1])): lijn((x+1,y),(x+1,y+1))
    for y,x in zip(*np.where(M[1:]!=M[:-1])): lijn((x,y+1),(x+1,y+1))
    knoop=[k for k,v in N.items() if len(v)!=2]; gez=set(); B=[]
    def loop(a,c):
        p=[a,c]; gez.add((a,c)); gez.add((c,a))
        while len(N[p[-1]])==2 and p[-1]!=a:
            n=[q for q in N[p[-1]] if q!=p[-2]][0]; gez.add((p[-1],n)); gez.add((n,p[-1])); p.append(n)
        return p
    for k in knoop:
        for c in N[k]:
            if (k,c) not in gez: B.append(loop(k,c))
    uit=[]
    for p in B:
        q=np.array(p,float)*f; m=len(q)//2; a,c=p[m-1],p[m]
        if a[0]==c[0]: y=min(a[1],c[1]); l=(M[y,a[0]-1],M[y,a[0]])
        else: x=min(a[0],c[0]); l=(M[a[1]-1,x],M[a[1],x])
        s=min(4.,len(q)/8)          # punt-gespiegeld gladstrijken: de uiteinden blijven precies op de knoop
        n=min(len(q)-1,20); e=np.r_[2*q[0]-q[n:0:-1],q,2*q[-1]-q[-2:-n-2:-1]]; g=np.stack([G1(e[:,j],s) for j in(0,1)],1)[n:n+len(q)]; g[0]=q[0]; g[-1]=q[-1]
        uit.append((g,int(min(l)),int(max(l))))
    vl=list(polygonize(unary_union([LineString(g) for g,_,_ in uit]))); P=[None]*33
    for v in vl:
        r=v.representative_point(); i=M[int(r.y/f),int(r.x/f)]
        if P[i] is None or v.area>P[i].area: P[i]=v
    print('vakken',len(vl)); return [[tuple(q) for q in v.exterior.coords[:-1]] for v in P],uit
