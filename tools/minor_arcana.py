# De 56 minor arcana voor in het spel: de Rider-Waite-prenten van 1910 (rechtenvrij), verblauwd, met alleen hun naam.
# Sinds 1-1-2027 (Q, 18:29) plaatsen ze geen legers meer, dus er staat geen effect meer op. Gebruik: python3 tools/minor_arcana.py <map met scans>
from PIL import Image
import numpy as np,json,base64,io,subprocess,os,sys
H=os.path.dirname(os.path.abspath(__file__));R=sys.argv[1].rstrip('/')+'/';U=H+'/../nieuw/beeld/arcana/';TMP='/tmp/w/';os.makedirs(TMP,exist_ok=True);N='ace two three four five six seven eight nine ten page knight queen king'.split()
NL='Aas Twee Drie Vier Vijf Zes Zeven Acht Negen Tien Schildknaap Ridder Koningin Koning'.split();S=dict(z=('swords','Zwaarden'),s=('wands','Staven'),c=('cups','Kelken'),p=('pentacles','Pentakels'))
T=[(0,(10,20,56)),(.22,(20,58,122)),(.5,(64,138,200)),(.78,(150,208,238)),(1,(232,247,253))]
def kader(a):
    g=np.asarray(a.convert('L')).astype(float);h,w=g.shape;m=(g<95)
    def zoek(f,n,lo,hi,d):
        for i in range(lo,hi):
            if f(i)>.55:
                while f(i)>.3 and i<hi+6:i+=1
                return i+1
        return d
    x0=zoek(lambda i:m[h//5:4*h//5,i].mean(),w,4,40,19);x1=w-zoek(lambda i:m[h//5:4*h//5,w-1-i].mean(),w,4,40,19);y0=zoek(lambda i:m[i,w//5:4*w//5].mean(),h,4,44,22);y1=h-zoek(lambda i:m[h-1-i,w//5:4*w//5].mean(),h,4,44,22);return (x0 if x0<31 else 21),(y0 if y0<36 else 22),(x1 if w-x1<31 else w-23),(y1 if h-y1<56 else h-36)
def blauw(a):
    d=np.asarray(a.convert('RGB')).astype(float)/255;l=d[...,0]*.38+d[...,1]*.47+d[...,2]*.15;lo,hi=np.percentile(l,1.5),np.percentile(l,97);l=np.clip((l-lo)/(hi-lo),0,1)**1.12
    return Image.fromarray(np.stack([np.interp(l,[t[0] for t in T],[t[1][c] for t in T]) for c in range(3)],-1).astype('uint8'))
def uri(a,f='PNG',**k):b=io.BytesIO();a.save(b,f,**k);return f'data:image/{f.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
K=[]
for s,(en,nl) in S.items():
    for i,n in enumerate(N):
        a=Image.open(f'{R}{n}-of-{en}.webp').convert('RGB');b=kader(a)
        if i in(0,10,11,12,13):b=(b[0],b[1],b[2],b[3]-(72 if (s,i)==('z',0) else 36)) # daar staat de Engelse naam
        a=blauw(a.crop(b)).resize((446,round(446*(b[3]-b[1])/(b[2]-b[0]))),3);K.append([f'{s}{i+1}',uri(a,'JPEG',quality=94),f'{NL[i]} van {nl}' if i in(0,10,11,12,13) else f'{NL[i]} {nl}']);print(K[-1][0],b,a.height,end=' | ')
json.dump(K,open(TMP+'r.json','w'));subprocess.run(['node',H+'/minor_arcana.cjs'],check=True)
for i,_,_ in K:
    m=Image.open(f'{TMP}rk-{i}.png').convert('RGBA');m.save(U+f'{i}.webp',quality=86);m.resize((252,460),3).save(U+f'{i}-k.webp',quality=86)
