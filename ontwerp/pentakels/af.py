from PIL import Image
import plekken
K=Image.open('werk/k6.png').convert('RGB');m=Image.open('munt.png');sl=plekken.maak()
for l in sl.values():
    for x,y in l:K.paste(m,(round(x*2)-64,round(y*2)-64),m)
K.save('klaar/kaal.png');H=Image.open('werk/h6.png').convert('RGBA')
# de munten ook in de hooglaag, onder de bomen: zo ligt de kleur van een speler er niet overheen
h0=Image.new('RGBA',H.size)
for l in sl.values():
    for x,y in l:h0.paste(m,(round(x*2)-64,round(y*2)-64),m)
h0.alpha_composite(H);h0.save('klaar/hoog.png')
import numpy as np
h=np.asarray(H)[...,3]>60;mm=np.asarray(m)[...,3]>0
for f,l in sl.items():
    for x,y in l:
        x,y=round(x*2),round(y*2);n=(h[y-64:y+64,x-64:x+64]&mm).sum()
        if n:print('hooglaag over munt',f,x,y,n)
b=K.convert('RGBA');b.alpha_composite(H);b=b.convert('RGB');b.crop((480,120,4324,2252)).resize((2000,1109),1).save('v.png')
o=Image.new('RGB',(2000,2250))
for n,c in enumerate([(480,560,1480,1310),(2650,480,3650,1230),(0,1000,1000,1750),(3250,1200,4250,1950),(1500,1500,2500,2250),(1300,1180,2300,1930)]):
    q=b.crop(c);q.thumbnail((1000,750));o.paste(q,((n%2)*1000,n//2*750))
o.save('v2.png')
