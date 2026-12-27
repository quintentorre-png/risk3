import kaart as M,numpy as np
from PIL import Image,ImageDraw
im=Image.new('RGB',(1400,1060),'white');D=ImageDraw.Draw(im)
A=np.array([p for q in M.PAD for p in q]);print(A.min(0),A.max(0))
nat,sl=M.plekken(M.vlak())
C=dict(C='red',D='khaki',M='gray',F='orange',W='brown',**{'2':'lightgreen','3':'cyan'})
for i,p in enumerate(M.PAD):
    D.polygon([tuple(z) for z in p],fill=C[M.T[i]['t']],outline='black')
    for x,y in sl[i]: D.ellipse([x-22,y-16,x+22,y+16],outline='blue',width=2)
    if i in nat: x,y=nat[i];D.text((x,y),f"{i}{M.T[i]['t']}",fill='black',font_size=22)
im.save('/tmp/k.png'); print(sum(map(len,sl.values())), M.T[0].keys(), len(M.PAD[0]))
print([round(((np.roll(np.array(p),-1,0)-np.array(p))**2).sum(1).max()**.5) for p in M.PAD[:5]])
