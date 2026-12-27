import numpy as np
from PIL import Image
from scipy import ndimage as N
def load(n): return np.array(Image.open(f'src/{n}.png').convert('RGBA'))
def peel(a,y0,steps=60,green=True,brown=True):
    a=a.copy();h,w=a.shape[:2];Y=np.arange(h)[:,None]
    r,g,b=[a[...,i].astype(int) for i in range(3)]
    G=(g>r+12)&(g>b+12)&(g>50) if green else np.zeros((h,w),bool)
    B=(r>g*1.35)&(r>b*1.35)&(r<190)&(r>45)&(g<110) if brown else np.zeros((h,w),bool)
    dark=(r+g+b<130)
    ok=(G|B)&(Y>=y0)
    op=a[...,3]>99
    # donkere buitenrand van de grondtegel
    rand=op&dark&(Y>=y0)&N.binary_dilation(~op)&N.binary_dilation(ok,iterations=2)
    op&=~rand
    for _ in range(steps):
        e=op&(ok|(dark&(Y>=y0)&(N.convolve((~op).astype(int),np.ones((3,3)))>=5)))&N.binary_dilation(~op)
        if not e.any():break
        op&=~e
    lab,n=N.label(op,np.ones((3,3)));s=N.sum(op,lab,range(1,n+1))
    for i,v in enumerate(s):
        if v<14: op[lab==i+1]=False
    a[...,3]=op*255;return a
def crop(a):
    ys,xs=np.where(a[...,3]>0);return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
def snij(a,l,m,r):
    "haal de zijkant van de grondtegel weg: alles onder de lijn l-m-r"
    a=a.copy()
    for x in range(a.shape[1]):
        y=np.interp(x,[l[0],m[0],r[0]],[l[1],m[1],r[1]])
        a[int(round(y)):,x,3]=0
    return a
S={}
S['berg']=crop(peel(snij(load('berg'),(2,40),(38,60),(77,40)),30))
k=load('kasteel');op=k[...,3]>99
r,g,b=[k[...,i].astype(int) for i in range(3)]
op&=~((g>r+12)&(g>b+5)&(r<70))
Y,X=np.mgrid[:112,:128];X=X-19;Y=Y-2
op&=~((X>91)|((X>67)&(Y<16))|((X>74)&(Y<33))|((X>69)&(Y>70)&(r>g+40))|(X<0)|((X<4)&(Y<44)))
lab,n=N.label(op);s=N.sum(op,lab,range(1,n+1));k[...,3]=(lab==np.argmax(s)+1)*255
S['kasteel']=crop(k)
S['boerderij']=crop(peel(snij(load('boerderij'),(2,33),(36,49),(70,33)),18,brown=False))
S['stad']=crop(peel(snij(load('stad'),(1,28),(27,40),(54,28)),20))
S['bos']=crop(peel(load('bos'),26,green=False))
S['poort']=crop(peel(load('poort'),8))
S['ruine']=crop(snij(load('ruine'),(2,29),(35,45),(69,29)))
S['huisjes']=crop(peel(snij(load('huisjes'),(1,25),(26,37),(51,25)),18,brown=False))
S['bergen']=crop(peel(load('bergen'),20))
S['dennen']=crop(peel(load('dennen'),20,green=False))
S['bron']=crop(load('bron'))
S['tunnel']=crop(load('tunnel'))
if __name__=='__main__':
    W=Image.new('RGB',(1900,900),(110,170,80));x=y=0
    for n,v in S.items():
        i=Image.fromarray(v);i=i.resize((i.width*5,i.height*5),0)
        if x+i.width>1900:x=0;y+=460
        print(n,v.shape);W.paste(i,(x,y),i);x+=i.width+10
    W.save('v.png')
