from PIL import Image
import sys
P=sys.argv[1]; S=[(s,o) for s in('neg','ink','reis') for o in 'va']; pg=[Image.new('RGB',(2480,3508),'white') for _ in 'va']; k=300/25.4
for s,o in S:
    im=Image.open(f'{s}-{o}.png').convert('RGB'); w,h=im.size; m=w*3/76; c=im.crop((round(m),round(m),round(w-m),round(h-m)))
    c.resize((840,1440),Image.LANCZOS).save(f'{P}/img/{s}-{o}.webp',quality=90)
    j=('neg','ink','reis').index(s); x=j if o=='v' else 2-j   # achterkant gespiegeld voor dubbelzijdig (lange kant)
    d=c.resize((round(70*k),round(120*k)),Image.LANCZOS); X=round((210-3*66)/2*k) if 0 else 0
    if s=='reis' and 0: pass
    # 2 boven, 1 onder: 70 mm past geen 3 keer op A4
    col,row={0:(0,0),1:(1,0),2:(0,1)}[j]; col=col if o=='v' else 1-col
    pg['va'.index(o)].paste(d,(round((30+col*80)*k),round((22+row*130)*k)))
pg[0].save(f'{P}/druk/opmars-proefdruk-A4.pdf',save_all=True,append_images=pg[1:],resolution=300)
W=Image.new('RGB',(1140,630)); 
for i,(s,o) in enumerate(S): W.paste(Image.open(f'{P}/img/{s}-{o}.webp').resize((186,319) if 1 else 0),(i*190,0))
z=Image.open(f'{P}/img/reis-a.webp').crop((0,560,560,860)); W.paste(z,(0,325)); W.paste(Image.open(f'{P}/img/ink-a.webp').crop((60,1050,780,1440)).resize((560,303)),(570,325)); W.save('/tmp/v.png')
