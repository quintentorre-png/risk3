# A4-vel met negen zegels op ware grootte (50 mm), bladzijde 2 is de achterkant
from PIL import Image,ImageDraw
import os
mm=300/25.4; d=round(53.6*mm); A=(2480,3508); X=[A[0]/2+q*62*mm for q in (-1,0,1)]; Y=[A[1]/2+q*62*mm for q in (-1,0,1)]
v=['hoofdstad','steden','gebieden','holy','holy','tweede','tweede','boerderijen','rond']; bl=[]
for ns in (v,['achter']*9):
    p=Image.new('RGB',A,'white')
    for k,n in enumerate(ns): im=Image.open(f'zegels/druk/{n}.png').resize((d,d),Image.LANCZOS); p.paste(im,(round(X[k%3]-d/2),round(Y[k//3]-d/2)),im)
    bl.append(p)
bl[0].save('druk-zegels-A4.pdf',save_all=True,append_images=bl[1:],resolution=300,quality=95); bl[0].resize((620,877)).save('/tmp/vel.png')
