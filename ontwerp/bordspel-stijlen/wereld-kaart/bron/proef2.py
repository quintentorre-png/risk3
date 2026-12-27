import gebouw as G; from pen import *; from sprites import rgba
k=Image.open('uit/img/kaart.webp').convert('RGB')
import json; D=json.load(open('src/data.json'))
pl=[D['sl'][i][0] for i in ('25','13','9','3','26')]
kand=dict(oud=((232,182,72),(184,126,46)),paars=((142,84,178),(92,50,126)),oranje=((238,112,40),(176,66,26)),wit=((250,246,236),(196,192,196)),roze=((222,92,132),(158,48,90)))
L=Image.new('RGB',(5*260,6*230)); L2=Image.new('RGB',(5*90,5*80))
for r,(n,(a,c)) in enumerate(kand.items()):
    G.DK[:2]=[a,c]; G.ERF=(196,154,88) if n=='oud' else (222,204,160)
    b=Blad(110,146,2); G.boerderij(b,55,112); s=rgba(b); s=s if n=='oud' else G.rand(s,3)
    for q,(x,y) in enumerate(pl):
        im=k.copy(); im.paste(s,(int(x*2-110),int(y*2-224)),s); c_=im.crop((int(x*2-130),int(y*2-160),int(x*2+130),int(y*2+70))); L.paste(c_,(q*260,r*230)); L2.paste(c_.resize((90,80),Image.LANCZOS),(q*90,r*80))
L.crop((0,0,1300,1150)).save('/tmp/p.png'); L2.save('/tmp/p2.png')
