from kaart import *
L=vlak(); nat,sl=plekken(L)
rg=np.random.default_rng(1); c=rg.integers(90,220,(34,3)).astype(np.uint8); c[0]=20
im=Image.fromarray(c[L+1]); D=ImageDraw.Draw(im)
from PIL import ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',44)
for i,t in enumerate(T):
    x,y=np.argwhere(L==i).mean(0)[::-1]; D.text((x-40,y-20),f"{i}{t['t']}",fill=0,font=F)
    for a,b in sl[i]: D.ellipse([a*2-40,b*2-30,a*2+40,b*2+30],outline=0,width=4)
    if i in nat: a,b=nat[i]; D.rectangle([a*2-20,b*2-20,a*2+20,b*2+20],outline=(200,0,0),width=4)
im.reduce(2).save('/tmp/zie.png'); ys,xs=np.where(L>=0); print(xs.min()/2,xs.max()/2,ys.min()/2,ys.max()/2)
print(T[0].keys(),[(t['t'],t['n']) for t in T][:3], legers, [ (i,int((L==i).sum()/4)) for i in range(33)])
