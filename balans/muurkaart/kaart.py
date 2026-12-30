# De Muur op proef: maakt 13-0 en 13-1 (tekst en pictogrammen) en het pictogram uit beeld dat al in het spel zit. python3 kaart.py
from PIL import Image,ImageOps,ImageChops
import subprocess,os
R='/home/claude/risk3/assets/';A=R+'doos/';W,H=571,660
o=lambda n:Image.open(A+n+'.webp').convert('RGBA')
v=o('n8-voor')
muur=Image.new('RGBA',(400,300));muur.paste(v.crop((0,0,246,300)),(0,0));r=v.crop((766,0,920,300));muur.alpha_composite(r,(246,0))
daken=v.crop((236,90,684,300))
def bg(n,y):
    a=o(n);s=max(W/a.width,H/a.height);a=a.resize((round(a.width*s+1),round(a.height*s+1)),3);l=(a.width-W)//2;t=int((a.height-H)*y);return a.crop((l,t,l+W,t+H))
def zet(im,a,w,x,y):
    a=a.resize((int(w),int(a.height*w/a.width)),3);c=Image.new('RGBA',im.size);c.paste(a,(int(x),int(y)),a);im.alpha_composite(c)
im=bg('p-dal',.3);zet(im,o('p-dal-land'),W+20,-10,250) if os.path.exists(A+'p-dal-land.webp') else 0
zet(im,daken,560,6,150);zet(im,muur,W+16,-8,196);zet(im,o('n5-voor'),W+60,-20,470)
im.save('prent.png')
# pictogram: een stuk muur met toren op paars
p=Image.new('RGBA',(300,300),'#5a4a78');zet(p,muur.crop((60,30,340,300)),310,-5,22);p.convert('RGB').resize((194,194),3).save('picto.png')
subprocess.run(['node','kaart.cjs'],check=True)
lijn=Image.open(R+'kaart/heel/10-1.webp').convert('RGBA')
for d in ('heel','sym'):
    for k in (0,1):
        a=Image.open(f'uit-{d}-{k}.png').convert('RGBA');q=Image.open(R+f'kaart/{d}/10-{k}.webp').convert('RGBA');a.putalpha(q.getchannel('A'))
        # de buitenste zwarte lijn komt van een kaart die er al is
        import numpy as np
        x,y=np.array(a),np.array(q);yy,xx=np.mgrid[0:1080,0:630];rand=(xx<11)|(xx>618)|(yy<11)|(yy>1068)|(((np.minimum(xx,629-xx)<40)&(np.minimum(yy,1079-yy)<40)));x[rand]=y[rand]
        Image.fromarray(x).save(R+f'kaart/{d}/13-{k}.webp',quality=88)
Image.open('picto.png').resize(Image.open(R+'sym/vest-r.webp').size,3).save(R+'sym/muur-r.webp',quality=90)
