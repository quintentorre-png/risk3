# De legerstukken: uitgesneden kartonnen figuren in een mantel in de spelerskleur (Q koos ze op 28-12).
# python3 tools/mantels.py   (numpy, scipy en pillow) leest ontwerp/mantels/mantel.png, het vel van PixelLab, en schrijft
# assets/stuk/ (op het bord) en assets/gevecht/ (groot, voor het gevecht). De tekening bestaat uit vlakke kleuren: elke kleur wordt
# apart vergroot, zodat de lijnen ook groot scherp en rond zijn, zonder blokjes.
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); BRON=os.path.join(W,'ontwerp/mantels/mantel.png')
DRUK=['#2f66ae','#b9283a','#e3ab2b','#1f1a26','#2f8a4a']; NAAM=['0','1','2','3','b']   # drukinkt, past bij het bord
VOET=.892            # de onderkant van de voet, als deel van de hoogte
KADER=[(147,200),(191,200)]   # te voet en te paard, in punten van de tekening: zelfde verhouding als de stukken altijd hadden
STUK=[(232,316),(352,368)]; GEVECHT=[(440,599),(574,601)]
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def los(im):
    a=np.array(im); l,n=nd.label(a[...,3]>40,np.ones((3,3))); o=nd.find_objects(l); gr=np.bincount(l.ravel())[1:]
    top=sorted(range(n),key=lambda i:-gr[i])[:10]; mid=lambda i:((o[i][0].start+o[i][0].stop)/2,(o[i][1].start+o[i][1].stop)/2)
    top.sort(key=lambda i:mid(i)[0]); top=sorted(top[:5],key=lambda i:mid(i)[1])+sorted(top[5:],key=lambda i:mid(i)[1]); uit=[[t] for t in top]
    for i in range(n):   # het voetje zit er soms los onder
        if i in top or gr[i]<6: continue
        y,x=mid(i); k=min(range(10),key=lambda k:max(0,o[top[k]][1].start-x,x-o[top[k]][1].stop)*2+max(0,o[top[k]][0].start-y,y-o[top[k]][0].stop)); uit[k].append(i)
    r=[]
    for u in uit:
        b=a.copy(); b[~np.isin(l,[i+1 for i in u])]=0; q=Image.fromarray(b,'RGBA'); r.append(q.crop(q.getchannel('A').getbbox()))
    return r
def inkt(im,p):
    a=np.array(im).astype(float); c=a[...,:3]; v=c.max(2); s=(v-c.min(2))/np.maximum(v,1); f=(s>.62)&(v>60)
    q=[c[...,2]>c[...,0]*1.5,c[...,0]>c[...,1]*3,(c[...,0]>150)&(c[...,1]>c[...,0]*.55)&(c[...,2]<90),f&False,c[...,1]>c[...,0]*1.25][p]&f
    if q.any(): top=np.percentile(v[q],70); a[...,:3][q]=np.clip(v[q]/top,0,1.12)[:,None]*rgb(DRUK[p])
    if p==3: k=v<26; a[...,:3][k]=rgb(DRUK[3])*.8+c[k]*.2
    return Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA')
def groter(im,maat,plek,k,N=22):
    # im op een leeg vel van maat; plek = waar de linkerbovenhoek komt, k = hoeveel keer zo groot
    a=np.array(im); al=a[...,3]>127; q=im.convert('RGB').quantize(N,method=Image.MEDIANCUT,dither=Image.Dither.NONE); ix=np.array(q).astype(int); pal=np.array(q.getpalette()[:N*3]).reshape(-1,3)
    ix=np.pad(np.where(al,ix,N),4,constant_values=N); w,h=maat; Y,X=np.mgrid[0:h*2,0:w*2]; yy=(Y/2+.25-plek[1])/k-.5+4; xx=(X/2+.25-plek[0])/k-.5+4
    best=np.full(yy.shape,-1.); wie=np.full(yy.shape,N)
    for i in range(N+1):
        m=(ix==i)
        if not m.any(): continue
        z=nd.map_coordinates(nd.gaussian_filter(m.astype(np.float32),.62),[yy,xx],order=1,mode='constant',cval=1. if i==N else 0.); g=z>best; best[g]=z[g]; wie[g]=i
    P=np.vstack([pal[:N],[[24,18,30]]]).astype(float); o=np.dstack([P[wie],np.where(wie==N,0,255.)])
    # dunne donkere rand om het karton, zodat het ook op lichte grond loskomt
    r=max(1.4,k*.9)*2; d=nd.distance_transform_edt(wie==N); rand=(wie==N)&(d<r); o[rand]=[24,18,30,255]
    f=Image.fromarray(o.astype('uint8'),'RGBA'); b=np.array(f).astype(float); b[...,:3]*=b[...,3:]/255; s=b.reshape(h,2,w,2,4).mean((1,3)); s[...,:3]=s[...,:3]/np.maximum(s[...,3:],1)*255
    return Image.fromarray(np.clip(s,0,255).astype('uint8'),'RGBA')
def main():
    S=los(Image.open(BRON).convert('RGBA')); hoog=[max(q.height for q in S[g*5:g*5+5]) for g in (0,1)]
    for i,q in enumerate(S):
        p,g=i%5,i//5; q=inkt(q,p); kw,kh=KADER[g]; eigen=(hoog[g]/q.height)**.5   # de kleine figuren iets groter, anders lijken twee spelers zwakker
        a=np.array(q.getchannel('A'))>60; vx=np.where(a[int(q.height*.95):].any(0))[0]; vx=(vx.min()+vx.max()+1)/2
        eigen*=min(1,(kh*VOET-2)/(q.height*eigen),(kw/2-2)/(max(vx,q.width-vx)*eigen))
        for map_,(w,h) in (('stuk',STUK[g]),('gevecht',GEVECHT[g])):
            k=h/kh*eigen; o=groter(q,(w,h),(w/2-vx*k,h*VOET-q.height*k),k); d=os.path.join(W,'assets',map_,('ruiter' if g else 'leger')+NAAM[p]+'.webp'); o.save(d,quality=90,method=6)
main()
