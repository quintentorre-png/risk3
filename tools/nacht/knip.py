import numpy as np
from PIL import Image,ImageOps
from scipy import ndimage as nd
s=open('/home/claude/risk3/tools/mantels.py').read(); exec(s[:s.index('def main')].replace('__file__',"'/home/claude/risk3/tools/mantels.py'"))
_g=groter
def groter(im,maat,plek,k,N=30):
    n=len(set(im.convert('RGB').quantize(N,method=Image.MEDIANCUT,dither=Image.Dither.NONE).get_flattened_data())); return _g(im,maat,plek,k,n)
def vak(f,i):   # i = 0..7, het vel in vier bij twee vakken rond de dingen
    im=Image.open(f'{f}.png').convert('RGBA'); a=np.array(im); l,n=nd.label(nd.binary_dilation(a[...,3]>40,iterations=1 if f=='nacht' else 3),np.ones((3,3)))
    o=nd.find_objects(l); g=np.bincount(l.ravel())[1:]; t=[j for j in range(n) if g[j]>900]
    t.sort(key=lambda j:((o[j][0].stop)>215,o[j][1].start)); j=t[i]; b=a.copy()
    cx0,cx1=o[j][1].start,o[j][1].stop; m=(l==j+1)
    for q in range(n):
        if q!=j and g[q]<=900 and cx0-12<=(o[q][1].start+o[q][1].stop)/2<=cx1+12 and abs(o[q][0].stop-o[j][0].start)<40: m|=(l==q+1)
    b[~m]=0; return Image.fromarray(b,'RGBA')
def zet(naam,f,i,k=2):
    q=vak(f,i); q=q.crop(q.getchannel('A').getbbox()); o=groter(q,((q.width+4)*k,(q.height+4)*k),(2*k,2*k),k,30); o.save(f'stukken/{naam}.webp',quality=88,method=6); print(naam,o.size)
for i,n in enumerate(['uil','wolf','vos','egel','uilv0','uilv1','vleer0','vleer1']): zet(n,'nacht',i)
for i,n in enumerate(['schaap','varken','hond','ezel','gans','geit','haan','haas']): zet('sl-'+n,'slaap',i)
for n,b in(('fakkel',0),('kamp',4)):
    F=[vak('vuur',b+i) for i in range(4)]; B=[f.getchannel('A').getbbox() for f in F]
    # elk beeld uitgelijnd op de onderkant en het midden van de steel of het hout
    W_,H_=(56,140) if n=='fakkel' else (88,130); uit=[]
    for f,b_ in zip(F,B):
        a=np.array(f)[...,3]>40; ys=slice(b_[3]-8,b_[3]); xs=np.nonzero(a[ys].any(0))[0]; cx=round((xs.min()+xs.max()+1)/2)
        q=f.crop((cx-W_//2,b_[3]-H_+3,cx+W_//2,b_[3]+3)); uit.append(groter(q,(W_*2,H_*2),(0,0),2,24))
    for v in range(3):
        r=[uit[j] for j in ([0,1,3,2],[2,0,1,3],[1,2,3,0])[v]]; r[0].save(f'stukken/{n}{v}.webp',save_all=True,append_images=r[1:],duration=[150,130,170,140],loop=0,quality=85,method=5)
    uit[1].save(f'stukken/{n}-stil.webp',quality=88); print(n,uit[0].size)
for n in('zon','maan'):
    im=Image.open(f'/home/claude/risk3/ontwerp/animaties/img/{n}.webp').convert('RGBA')
    if n=='maan':
        a=np.array(im); Y,X=np.mgrid[0:420,0:420]; im=im
        a[np.hypot(X-199,Y-160)>147,3]=0; Image.fromarray(a).save('/tmp/maan.png')
        im=Image.fromarray(a); im=im.crop(im.getchannel('A').getbbox())
    im.thumbnail((300,300)); im.save(f'stukken/{n}.webp',quality=88)
