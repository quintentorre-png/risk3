# alle pentakels met dezelfde diepte, op de vaste plekken van plekken.py; daarna bos.py 6 voor de manalanden
import json,os,shutil,subprocess,numpy as np
from PIL import Image,ImageDraw as D,ImageFilter as F
import plekken
sl=plekken.maak();oud=json.load(open('oud-data.json'));nieuw=json.load(open('data.json'))
# de munt: uit de nieuwe manalanden geknipt, met zijn donkere rand
g=np.asarray(Image.open('kaal.png').convert('RGB'));a,b=[round(v*2) for v in nieuw['sl']['19'][1]];r=64
yy,xx=np.mgrid[-r:r,-r:r];m=((xx/57)**2+((yy-7)/49)**2<1)|((xx/52)**2+((yy-5)/45)**2<1);munt=np.dstack([g[b-r:b+r,a-r:a+r],(m*255).astype(np.uint8)])
Image.fromarray(munt).save('munt.png');munt=Image.open('munt.png')
K=np.asarray(Image.open('oud-kaal.png').convert('RGB')).astype(float);U=K.copy();H=np.asarray(Image.open('oud-hoog.png').convert('RGBA'))[...,3]>40
alle=[(x*2,y*2) for l in oud['sl'].values() for x,y in l];R=62
from scipy import ndimage as N
def vlak(f):
    i=Image.new('L',(K.shape[1],K.shape[0]));D.Draw(i).polygon([(x*2,y*2) for x,y in oud['pad'][f]],fill=255);return i
# bron voor een lapje: ergens in een land van dezelfde soort, rondom vrij van randen, huizen, stenen en oude bouwplekken; de rand van het lapje moet zo goed mogelijk passen
mag={}
for f,l in oud['sl'].items():
    s=oud['t'][int(f)]
    if not l or s=='3':continue
    if s not in mag:
        q=np.zeros(K.shape[:2],bool)
        for g_,_ in oud['sl'].items():
            if oud['t'][int(g_)]==s:q|=np.asarray(vlak(int(g_)).filter(F.MinFilter(15)))>0
        q&=~H
        for px,py in alle:q[int(py)-50:int(py)+56,int(px)-58:int(px)+58]=0
        for h in oud['voet']:
            if h['soort']=='hoeve':X,Y=int(h['x']*2),int(h['y']*2);q[max(0,Y-60):Y+190,max(0,X-190):X+190]=0
        d=N.distance_transform_edt(q);mag[s]=np.argwhere(d[::8,::8]>61)*8;print('soort',s,len(mag[s]))
    binnen=np.asarray(vlak(int(f)))>0;yy,xx=np.mgrid[-R:R,-R:R];rr=np.hypot(xx,yy-4);w0=np.clip((1-rr/60)/.12,0,1);ring=(rr>50)&(rr<60)
    klein=N.gaussian_filter(K,(3,3,0))
    for x,y in l:
        x,y=int(x*2),int(y*2);doel=klein[y-R:y+R,x-R:x+R];rg=ring&binnen[y-R:y+R,x-R:x+R]&~H[y-R:y+R,x-R:x+R]
        k=[(np.abs(klein[Y-R:Y+R,X-R:X+R][rg]-doel[rg]).mean()+np.hypot(X-x,Y-y)*.004,X,Y) for Y,X in mag[s] if R<Y<K.shape[0]-R and R<X<K.shape[1]-R]
        c,X,Y=min(k);w=(w0*binnen[y-R:y+R,x-R:x+R])[...,None]
        U[y-R:y+R,x-R:x+R]=U[y-R:y+R,x-R:x+R]*(1-w)+K[Y-R:Y+R,X-R:X+R]*w;print(f,s,len(k),round(c),X-x,Y-y)
schoon=Image.fromarray(U.astype(np.uint8))
def leg(im):
    for l in sl.values():
        for x,y in l:im.paste(munt,(round(x*2)-r,round(y*2)-r),munt)
    return im
def steen(W):
    from scipy import ndimage as N
    h=np.asarray(Image.open('oud-hoog.png').convert('RGBA')).copy();L,_=N.label(h[...,3]>10);n=L[1706,2984];q=L==n;ys,xs=np.where(q);print('steen',n,q.sum(),xs.min(),xs.max(),ys.min(),ys.max())
    dx,dy=2*STEEN[0],2*STEEN[1];s=h[q].copy();h[q]=0;h[ys+dy,xs+dx]=s;Image.fromarray(h).save(W+'/hoog.png')
STEEN=(58,16)
for v in oud['voet']:
    if v['soort']=='steen' and v['vak']==19:v['x']+=STEEN[0];v['y']+=STEEN[1]
W='werk';os.makedirs(W+'/bron/px',exist_ok=True);os.makedirs(W+'/pagina',exist_ok=True)
leg(schoon.copy()).save(W+'/kaal.png',compress_level=1);steen(W);json.dump({**oud,'sl':sl},open(W+'/data.json','w'))
