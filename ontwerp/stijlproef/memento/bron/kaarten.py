from grav import *
from PIL import ImageDraw
def grad(*st):
    def f(H,W):
        y=np.linspace(0,1,H); c=np.stack([np.interp(y,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)],-1); return c[:,None,:].astype(np.float32)
    return f
W,H=640,900
def crop(a,x0,y0,x1,y1): return a[y0:y1,x0:x1]
def paint(a,spots):
    h,w,_=a.shape; y,x=np.mgrid[0:h,0:w]
    for cx,cy,rx,ry,gain,col in spots:
        m=np.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)**2)[...,None]; a=a*(1-m)+np.clip(a*gain*np.array(col),0,1)*m
    return a.astype(np.float32)
C={}
# de bom: middelste uitsnede, de ene overlevende licht en rood gemaakt
a=load('src/bom.png'); a=paint(a,[(246,488,34,62,2.3,(1.25,.92,.80)),(400,60,60,60,1.05,(1,1,1))]); C['bom']=(crop(a,20,0,430,576),dict(g=.72,sat=.55,mix=.12,tint=grad((0,(.72,.84,.93)),(.42,(1,.97,.88)),(.66,(1,.93,.78)),(1,(.90,.86,.68)))))
a=load('src/kolonisten.png'); C['kolonisten']=(crop(a,20,0,430,576),dict(g=.58,sat=.6,lo=.84,mix=.12,tint=grad((0,(.86,.95,1)),(.5,(1,.97,.9)),(1,(1,.96,.84)))))
a=load('src/opmars.png'); C['opmars']=(crop(a,0,0,410,576),dict(g=.62,sat=.62,lo=.84,mix=.12,tint=grad((0,(.95,.98,1)),(1,(1,.96,.86)))))
a=load('src/heer.png'); C['heer']=(crop(a,40,0,448,576),dict(g=.60,sat=.52,lo=.66,mix=.1,tint=grad((0,(1,.94,.88)),(1,(1,.93,.84)))))
a=load('src/oogst.png'); a=a[46:562,128:296]; a=np.concatenate([a,a[:,::-1]],1); a=np.pad(a,((0,0),(14,14),(0,0)),mode='reflect')
C['oogst']=(a,dict(g=.80,sat=.35,lo=.9,mix=.1,tint=grad((0,(.76,.87,.95)),(.4,(1,.96,.84)),(.6,(1,.88,.60)),(.78,(.98,.86,.60)),(1,(.82,.88,.68)))))
P=[]
for n,(a,k) in C.items():
    h=int(W*a.shape[0]/a.shape[1]); r,_,_=grav(a,W,max(h,H),5.0,**k); t=(r.shape[0]-H)//2 if n!='bom' else r.shape[0]-H; t=max(0,t); r=r[t:t+H]
    L=lum(r)[...,None]; q=.45+.33*ss(.15,.6,L); r=(L*(1-q)+r*q)*np.array([1.,.955,.84]); r=r.clip(0,1)
    Image.fromarray((r*255).astype(np.uint8)).save(f'uit/img/{n}.webp',quality=80); P.append(r)
im=Image.fromarray((np.concatenate(P,1).clip(0,1)*255).astype(np.uint8)); im.resize((2000,562),Image.LANCZOS).save('/tmp/k.png')
