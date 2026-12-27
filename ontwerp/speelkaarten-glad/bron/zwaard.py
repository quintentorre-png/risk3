from PIL import Image,ImageDraw,ImageFilter
import math
im=Image.open('glad/door.png').convert('RGB')
im.paste(im.crop((454,1065,464,1150)),(467,1065))
K=4;box=(420,930,570,1190);t=im.crop(box);w,h=t.size
L=Image.new('RGBA',(w*K,h*K),(0,0,0,0));d=ImageDraw.Draw(L)
a=(479-420,1166-930);b=(527-420,958-930);l=math.hypot(b[0]-a[0],b[1]-a[1]);u=((b[0]-a[0])/l,(b[1]-a[1])/l);n=(-u[1],u[0])
P=lambda s,q:((a[0]+u[0]*s+n[0]*q)*K,(a[1]+u[1]*s+n[1]*q)*K)
bl=[P(4,-9),P(l-26,-7),P(l,0),P(l-26,7),P(4,9)]
g=Image.new('L',L.size,0);ImageDraw.Draw(g).polygon(bl,fill=255)
g=g.resize((w,h)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(6))
t.paste((70,215,215),mask=g)
d.polygon(bl,fill=(172,244,238,255));d.polygon([P(4,0),P(l,0),P(l-26,7),P(4,9)],fill=(116,214,212,255))
d.line(bl+[bl[0]],fill=(6,14,22,255),width=3*K,joint='curve');d.line([P(8,0),P(l-30,0)],fill=(20,60,70,255),width=K+2)
gd=[P(-3,-19),P(5,-19),P(5,19),P(-3,19)];d.polygon(gd,fill=(172,244,238,255));d.line(gd+[gd[0]],fill=(6,14,22,255),width=3*K,joint='curve')
L=L.resize((w,h),Image.LANCZOS);t.paste(L,mask=L);im.paste(t,box[:2]);im.save('glad/door2.png')
im.crop((330,900,730,1300)).save('/tmp/c.png')
for s,o in(('weg','opm-v'),('door2','opm-a'),('strv','str-v'),('stra','str-a')): Image.open(f'glad/{s}.png').save(f'k/img/{o}.webp',quality=94)
