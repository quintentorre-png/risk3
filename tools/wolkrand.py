# de platte snijranden van een wolk rond maken: bolle schulpen met een inktlijn
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion
def doe(bron, uit, zijden, weg=(0,0,0,0), r=17):
    im=Image.open(bron).convert('RGBA'); w,h=im.size; im=im.crop((weg[0],weg[1],w-weg[2],h-weg[3])); w,h=im.size; S=4
    rs=np.random.RandomState(3); M=np.full((h,w),255,'uint8')
    for z in zijden:
        m=Image.new('L',(w*S,h*S),255); d=ImageDraw.Draw(m); L=h if z in 'lr' else w; band=r*1.25
        d.rectangle([v*S for v in {'l':(0,0,band,h),'r':(w-band,0,w,h),'t':(0,0,w,band),'b':(0,h-band,w,h)}[z]],fill=0); p=-r*.3
        while p<L+r:
            q=r*(.85+.5*rs.rand()); i=rs.rand()*r*.45; c={'l':(q+i,p),'r':(w-q-i,p),'t':(p,q+i),'b':(p,h-q-i)}[z]; d.ellipse([(c[0]-q)*S,(c[1]-q)*S,(c[0]+q)*S,(c[1]+q)*S],fill=255); p+=q*1.45
        M=np.minimum(M,np.array(m.resize((w,h),Image.LANCZOS)))
    m=M
    a=np.array(im); al=a[...,3]; n=np.minimum(al,m); vol=n>110
    rand=vol&~binary_erosion(vol,iterations=2,border_value=0)
    buiten=al>110; oud=buiten&~binary_erosion(buiten,iterations=2,border_value=1); lijn=rand&~oud
    a[...,3]=n; a[lijn]=[24,18,30,255]
    Image.fromarray(a).save(uit,quality=92,method=6)
B='ontwerp/handen/'; U='assets/hand/' # draaien vanuit de map van het spel
doe(B+'hand.webp',U+'deal.webp','lrb',(0,0,3,0)); doe(B+'zwaard.webp',U+'zwaard.webp','l',(0,0,0,0),14); doe(B+'palm.webp',U+'palm.webp','l'); doe(B+'wijs.webp',U+'wijs.webp','t')
