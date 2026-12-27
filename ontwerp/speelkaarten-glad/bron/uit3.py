from PIL import Image
import sys
P=sys.argv[1];k=300/25.4;pg=[Image.new('RGB',(2480,3508),'white') for _ in 'va']
for j,s in enumerate(('opm','str')):
  for i,o in enumerate('va'):
    c=Image.open(f'{s}-{o}.png').convert('RGB').crop((36,36,876,1476))
    c.save(f'{P}/img/{s}-{o}.webp',quality=92)
    pg[i].paste(c.resize((round(70*k),round(120*k)),Image.LANCZOS),(round((30+(j if i==0 else 1-j)*80)*k),round(40*k)))
pg[0].save(f'{P}/druk/twee-kaarten-A4.pdf',save_all=True,append_images=pg[1:],resolution=300)
w=Image.new('RGB',(1000,720));[w.paste(p.resize((500,707)),(x*500,0)) for x,p in enumerate(pg)];w.save('/tmp/a4.png')
