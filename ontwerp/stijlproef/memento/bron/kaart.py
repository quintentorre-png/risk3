# kaartgegevens: velden met golvende omtrek, partij halverwege
import json,re,numpy as np
S=.84; CX,CY=640,535
B=json.load(open('kruisvuur.json'))[0]; T=B['tiles']
def warp(x,y):
    # spiegelsymmetrische golving (oneven in x voor dx, even voor dy)
    X=np.abs(x); s=np.sign(x)
    dx=s*(3.2*np.sin(y/17+X/41)+2.0*np.sin(y/7.3+X/19+1))*np.minimum(1,X/30)
    dy=3.0*np.sin(X/15+y/37+.6)+2.0*np.sin(X/6.9-y/23)
    return x+dx,y+dy
def P(x,y): return CX+S*x,CY+S*y
def omtrek(d,n=9):
    subs=[]
    for sp in re.findall(r'M[^M]+',d):
        q=[tuple(map(float,m)) for m in re.findall(r'(-?[\d.]+),(-?[\d.]+)',sp)]
        o=[]
        for a,b in zip(q,q[1:]+q[:1]):
            for k in range(n): t=k/n; o.append(P(*warp(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)))
        subs.append(o)
    return subs
eig={}
for o,l in {0:[9,17,21,25,13,1],1:[10,18,22,26,7,14],2:[11,19,23,27,15,2],3:[12,20,24,28,16,8]}.items():
    for i in l: eig[i]=o
for i in (0,29,30,31,32): eig[i]='barb'
legers={0:8,29:3,30:3,31:3,32:3,9:6,17:2,21:3,25:2,13:4,1:5,10:4,18:1,22:3,26:2,7:4,14:5,11:7,19:2,23:2,27:1,15:3,2:4,12:5,20:3,24:4,28:1,16:2,8:6}
steden=['9.1','9.3','17.1','13.0','21.1','10.1','10.2','26.1','11.1','11.3','15.1','12.2','12.3','24.1']
SOORT={'C':'Hoofdstad','D':'Woestijn','M':'Berg','F':'Boerderij','W':'Tunnel','2':'Vlakte','3':'Manabron'}
