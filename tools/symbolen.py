# SYMBOLEN · snijdt de losse symbolen uit een vel van PixelLab, in de vaste kleuren en met de vaste lijn van de pictogramkaarten.
# Vel 5 (deals, seinen en uitleg) ligt in ontwerp/symbolen/. Elk symbool komt twee keer in assets/sym/: gewoon, en met -r erachter als
# uitgesneden karton met een lichte rand, voor op een donkere achtergrond. Vraagt numpy, pillow en scipy. Draaien vanuit de repo.
import os
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import label,binary_dilation
PAL=[(24,18,30),(243,234,214),(142,31,58),(201,143,43),(141,154,160),(95,163,173),(47,58,102)]
WIT=(255,252,244);SPIK=4;S=8;UIT=6   # tekenen op 8x, bewaren op 6x
def glad(a):
    "kleurvlakken groter maken met vloeiende, licht onregelmatige randen: geen blokjes, geen waas"
    a=np.pad(a,((3,3),(3,3),(0,0)));op=a[...,3]>127
    d=np.stack([((a[...,:3].astype(int)-p)**2).sum(-1) for p in PAL],-1).argmin(-1)+1;d[~op]=0
    for k in range(1,len(PAL)+1):   # losse spikkels weg: die worden de kleur eromheen
        lb,n=label(d==k)
        for i in range(1,n+1):
            m=lb==i
            if m.sum()<=SPIK: r=binary_dilation(m)&~m;v=np.bincount(d[r],minlength=8);d[m]=v.argmax()
    H,W=d.shape
    m=np.stack([np.asarray(Image.fromarray(((d==k)*255).astype('uint8')).resize((W*S,H*S),0).filter(ImageFilter.GaussianBlur(S*.86)),dtype=np.uint8) for k in range(len(PAL)+1)])
    # inkt een tikje voordeel, zodat dunne lijnen niet verdwijnen
    q=m.astype(np.uint16);q[1]=q[1]*23//20
    r=q.argmax(0);o=np.zeros((H*S,W*S,4),'uint8');o[...,:3]=PAL[0]
    for k,p in enumerate(PAL,1): o[r==k]=(*(WIT if k==2 else p),255)
    al=Image.fromarray(o[...,3]);rgb=Image.fromarray(o[...,:3])
    f=(W*UIT,H*UIT);z=rgb.resize(f,Image.LANCZOS).convert('RGBA');z.putalpha(al.resize(f,Image.LANCZOS));return z
def cellen(pad,rijen,kol):
    im=Image.open(pad).convert('RGBA');im=im.crop(im.getbbox());a=np.array(im);H,W=a.shape[:2]
    lab,n=label(a[...,3]>127,np.ones((3,3)));C={}
    for i in range(1,n+1):
        y,x=np.where(lab==i)
        if len(y)<4: continue
        C.setdefault((min(rijen-1,int((y.min()+y.max())/2/H*rijen)),min(kol-1,int((x.min()+x.max())/2/W*kol))),[]).append(i)
    uit={}
    for c,ids in C.items():
        m=np.isin(lab,ids);b=a.copy();b[~m]=0;y,x=np.where(m);uit[c]=b[y.min():y.max()+1,x.min():x.max()+1]
    return uit
def rand(g,d=9,ink=4):   # een kartonnen rand om het symbool, met een dunne inktlijn eromheen
    n=d+ink+2;g=g.copy();b=Image.new('RGBA',(g.width+2*n,g.height+2*n));b.alpha_composite(g,(n,n));a=b.getchannel('A')
    dik=lambda r:Image.fromarray((np.asarray(a.point(lambda v:255*(v>127)).filter(ImageFilter.GaussianBlur(r*.6)))>18).astype('uint8')*255).filter(ImageFilter.GaussianBlur(1.1))
    o=Image.new('RGBA',b.size);o.paste(PAL[0]+(255,),(0,0),dik(d+ink));o.paste((246,236,210,255),(0,0),dik(d));o.alpha_composite(b);return o
def bewaar(g,n):
    z=(round(g.width*2/3),round(g.height*2/3));g.resize(z,Image.LANCZOS).save(f'assets/sym/{n}.webp',quality=92,method=6)
    r=rand(g);r.resize((round(r.width*2/3),round(r.height*2/3)),Image.LANCZOS).save(f'assets/sym/{n}-r.webp',quality=92,method=6)
if __name__=='__main__':
    N='duif handdruk fakkel vlag wijs gebroken zandloper hoorn berg mijn toren vest contract ruil schild'.split()
    for (r,c),a in cellen('ontwerp/symbolen/vel5.png',3,5).items(): bewaar(glad(a),N[r*5+c])
    for n in 'zwaarden kaart oordeel schuif stad boerderij laars helm druppel hoop'.split():   # deze zijn al op maat, alleen de rand erbij
        g=Image.open(f'assets/sym/{n}.webp').convert('RGBA');rand(g,6,3).save(f'assets/sym/{n}-r.webp',quality=92,method=6)
