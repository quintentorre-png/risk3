from kaart import *
from PIL import ImageFont
L=vlak(); nat,sl=plekken(L)
p=np.argwhere(L>=0); print(p.min(0)/2,p.max(0)/2)
C={'C':(200,60,60),'D':(230,190,60),'M':(120,120,160),'F':(190,160,60),'W':(90,80,90),'2':(120,160,100),'3':(80,160,160)}
im=np.zeros((H,W,3),np.uint8)+30
for i,t in enumerate(T): im[L==i]=C[t['t']]
im=Image.fromarray(im); D=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26)
for i,t in enumerate(T):
    D.line([(x*2,y*2) for x,y in PAD[i]]+[(PAD[i][0][0]*2,PAD[i][0][1]*2)],fill=(0,0,0),width=4)
    if i in nat: x,y=nat[i]; D.text((x*2,y*2),f"{i}{t['t']}",fill=(255,255,255),font=f,anchor='mm')
    for k,(x,y) in enumerate(sl[i]): D.ellipse((x*2-26,y*2-20,x*2+26,y*2+20),outline=(0,0,0),width=3); D.text((x*2,y*2),f'{i}.{k}',fill=0,font=f,anchor='mm')
im.reduce(2).save('src/kijk.png')
