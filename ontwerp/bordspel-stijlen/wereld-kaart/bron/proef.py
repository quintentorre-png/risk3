import gebouw as G; from pen import *; from sprites import rgba
L=Image.new('RGB',(1880,760),(140,164,76)); x=0
for n in ('boerderij','vesting','schutterstoren'): b=Blad(110,140,4); getattr(G,n)(b,55,112); s=rgba(b); L.paste(s,(x,100),s); x+=450
b=Blad(120,120,4); G.grote_boerderij(b,56,100,True); s=rgba(b); L.paste(s,(1370,150),s); L.save('/tmp/g.png')
