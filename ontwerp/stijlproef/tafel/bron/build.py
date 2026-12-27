import numpy as np,json,sys
from PIL import Image
from scipy import ndimage as nd
from state import *
U='/home/claude/proef-tafel/uit/'
W,HH=2400,1350
yy,xx=np.mgrid[0:HH,0:W].astype('f4'); vg=np.clip(np.hypot((xx-1200)/1250,(yy-640)/800)-.62,0,1); vig=1-.85*np.clip(vg*1.7,0,1)**1.4
vig*=np.clip(np.minimum(xx,W-xx)/170,0,1)**.6
def grade(a,off=(0,0),v=True):
    a=a.astype('f4')/255; l=a.mean(2,keepdims=True)
    a=l+(a-l)*.93; a=a*np.array([1.03,1.0,.93])+np.array([.0,.010,.008])*(1-l)**4
    a=np.clip(a,0,1)*1.06; 
    if v: a*=vig[off[1]:off[1]+a.shape[0],off[0]:off[0]+a.shape[1],None]
    a+=np.random.RandomState(1).randn(*a.shape[:2],1)*.006
    return (a.clip(0,1)*255).astype('u1')
L=lambda f:np.asarray(Image.open(f).convert('RGB'))
A=L('out_a.png'); g=json.load(open('geo.json')); print(A.shape)
Image.fromarray(grade(A)).save(U+'tafel.webp',quality=84,method=6)
E=L('out_leeg.png'); print(E.shape); y0=HH-E.shape[0]
Image.fromarray(grade(E,(0,y0))[:, 480:1920]).save(U+'leeg.webp',quality=82,method=6)
M=L('out_mob.png'); Image.fromarray(grade(M,v=False)).save(U+'mobiel.webp',quality=82,method=6); print(M.shape)
B=L('out_b.png'); print(B.shape); bx,by=240,round(HH*.03); D=A[by:by+B.shape[0],bx:bx+B.shape[1]].astype('f4'); d=np.abs(B-D).max(2); GB=grade(B,(bx,by))
bw,bh=170,190; op=[s for s in g['slot'] if not s['stad']]; at=np.zeros((bh*5,bw*6,4),'u1')
for n,s in enumerate(op):
    cx,cy=int((s['p'][0]+160)*1.5)-bx,int(s['p'][1]*1.5)-by; X,Y=cx-bw//2,cy-bh+58
    q=d[Y:Y+bh,X:X+bw]; m=nd.binary_opening(nd.gaussian_filter(q,1.2)>14,iterations=2); 
    jj,ii=np.mgrid[0:bh,0:bw]; m&=(((ii-bw/2)/74)**2+((jj-(bh-85))/92)**2)<1
    m=nd.binary_fill_holes(nd.binary_dilation(m,iterations=4)); al=nd.gaussian_filter(m.astype('f4'),2)
    at[(n//6)*bh:(n//6+1)*bh,(n%6)*bw:(n%6+1)*bw]=np.dstack([GB[Y:Y+bh,X:X+bw],(al*255).astype('u1')]); s['s']=[n%6,n//6]
Image.fromarray(at).save(U+'steden.webp',quality=84,method=6)
for id in('bom','kolonisten','opmars','heer','oogst'): Image.open(f'tex/kaart_{id}.png').resize((500,717),1).save(U+f'kaart-{id}.webp',quality=80,method=6)
data={'veld':[{'p':g['veld'][i],'t':T[i]['t'],'e':own[i],'l':leg.get(i,0)} for i in range(33)],'plek':[{k:s[k] for k in('v','p','stad') }|({'s':s['s']} if 's' in s else {}) for s in g['slot']],'kaart':g['kaart'],'vlam':[[round(v,1) for v in f] for f in g['vlam']]}
open(U+'data.js','w').write('const D='+json.dumps(data,separators=(',',':'))+';')
