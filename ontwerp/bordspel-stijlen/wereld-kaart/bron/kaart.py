# bordgegevens, organische Kruisvuur
import json,re,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
BW,BH=1635,1090   # 3:2, zoals een Riskbord van 20 bij 30 inch; het eiland zelf ligt in de eerste 1400
K=2; EB=1400; W,H=BW*K,BH*K; S=.98; OX,OY=700-27.5*S,562-96.5*S
B=json.load(open('kruisvuur.json'))[1]; T=B['tiles']
import os,warp
V=os.environ.get('V','a')
PAD=warp.maak(T,700,545,642,486,3.15,.05) if V=='a' else warp.maak(T,700,546,655,497,6.5,.045)
import bogen; PAD,BOGEN=bogen.maak(PAD,BW,BH)
def vlak():
    im=Image.new('I',(W,H),0); D=ImageDraw.Draw(im)
    for i,p in enumerate(PAD): D.polygon([(x*K,y*K) for x,y in p],fill=i+1)
    L=np.array(im).astype(np.int16)-1; gat=(L<0)&N.binary_closing(L>=0,iterations=4)
    ix=N.distance_transform_edt(L<0,return_distances=False,return_indices=True); L[gat]=L[ix[0],ix[1]][gat]; return L
SOORT={'C':'Hoofdstad','D':'Woestijn','M':'Berg','F':'Boerderij','W':'Tunnel','2':'Vlakte','3':'Manabron'}
def plekken(L):
    nat,sl={},{}
    q=L[::K*2,::K*2]; f=2.
    for i,t in enumerate(T):
        m=q==i; e=N.distance_transform_edt(np.pad(m,1))[1:-1,1:-1]*f; k={'C':3,'D':1,'M':2,'F':2,'W':1,'2':2,'3':4}[t['t']]
        pts=np.argwhere(e>min(24,e.max()*.6))[:,::-1]*f; mid=pts.mean(0)
        c=pts[np.linspace(0,len(pts)-1,k).astype(int)].astype(float)
        for _ in range(60):
            a=((pts[:,None]-c[None])**2).sum(2).argmin(1); c=np.array([pts[a==j].mean(0) if (a==j).any() else c[j] for j in range(k)])
        c=[tuple(z) for z in c]
        if t['t'] in 'MF': c.sort(key=lambda z:z[1]-abs(z[0]-700)*.35)
        if t['t']=='3': c.sort(key=lambda z:z[1])
        if t['t']=='C': c.sort(key=lambda z:z[0]); c=[c[1],c[0],c[2]]
        if t['t']!='2': nat[i]=c[0]; c=c[1:]
        sl[i]=c
    import indeling,pickle,os
    if not os.path.exists('src/indeling.pkl'):
        from concurrent.futures import ProcessPoolExecutor
        ids=[i for i in range(33) if T[i]['t'] in '23F']
        with ProcessPoolExecutor(4) as ex: uit=list(ex.map(indeling.zoek,[PAD[i] for i in ids],[T[i]['t'] for i in ids],ids))
        pickle.dump(dict(zip(ids,uit)),open('src/indeling.pkl','wb'))
    for i,(n,p,c) in pickle.load(open('src/indeling.pkl','rb')).items():
        sl[i]=p
        if n: nat[i]=n
    nat[0]=(672.,556.); sl[0]=[]     # hoofdstad: geen plekken, alleen de stad met de kelk
    return nat,sl
eig={i:None for i in range(33)}
for o,l in {0:[9,17,21,25,13,1,7,5],1:[10,22,26,14,30],2:[11,19,23,27,15,2,18],3:[12,20,24,28,16,8,3]}.items():
    for i in l: eig[i]=o
for i in (0,29,31,32): eig[i]='b'
legers={0:8,29:3,31:3,32:3,9:6,17:2,21:3,25:2,13:4,1:5,7:2,5:3,10:6,22:3,26:2,14:4,30:2,11:7,19:2,23:2,27:1,15:3,2:4,18:1,12:5,20:3,24:4,28:1,16:2,8:6,3:1}
steden=['9.1','9.2','17.0','21.1','10.0','10.2','26.0','11.0','11.2','15.1','12.0','12.1','24.1','8.0']

DEEL={1:[6,8,23,24,27,28],2:[5,7,21,22,25,26],3:[3,13,16,17,20],4:[4,14,15,18,19],5:[1,9,12,29,32],6:[2,10,11,30,31]}
van={i:d for d,l in DEEL.items() for i in l}; van[0]=0
