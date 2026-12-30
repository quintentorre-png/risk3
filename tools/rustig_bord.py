# python3 tools/rustig_bord.py: het bord met minder inkt, voor de schakelaar Rustig land (BORDKEUS). Opnieuw draaien als kaal.webp of hoog.webp verandert.
# Dunne lijntjes en arcering weg, grote vormen en vlakke kleur blijven.
# Per soort land wordt het verschil tussen licht en donker kleiner; vlak bij een gebouw blijft de tekening staan, zodat er geen naad is.
import numpy as np,sys,re,json
from PIL import Image,ImageFilter as F,ImageDraw as D
import pathlib
R=str(pathlib.Path(__file__).resolve().parent.parent)+'/'; B=R+'assets/bord/slang/'; W=int(sys.argv[1]) if len(sys.argv)>1 else 3200
V=json.loads(re.search(r'const WERELD_VELD=(\[.*\]);',open(R+'src/scherm/wereld-data-slang.js').read()).group(1))
PAPIER=np.array((236,220,182),np.float32); RUST={'Berg':.4,'Mijn':.4,'Hoofdstad':.5,'Woestijn':.62,'Manaveld':.62,'Boerderij':.72}
k=Image.open(B+'kaal.webp').convert('RGB'); h=Image.open(B+'hoog.webp').convert('RGBA'); H=round(W*k.height/k.width); f=W/2402
k=k.resize((W,H),Image.LANCZOS); h=h.resize((W,H),Image.LANCZOS); A=lambda i:np.asarray(i).astype(np.float32); af=lambda a,m=None:Image.fromarray(a.clip(0,255).astype(np.uint8),m)
def schoon(i,s):
    for q in (F.MaxFilter(s),F.MinFilter(s),F.MinFilter(s),F.MaxFilter(s),F.MedianFilter(s)): i=i.filter(q)
    return A(i)
def tint(c,m,sat):
    g=c.mean(-1,keepdims=True); return (g+(c-g)*sat)*(1-m)+PAPIER*m
odd=lambda x:int(round(x*f))|1
a=A(h)[...,3]; dicht=A(af(a).filter(F.MaxFilter(odd(5))).filter(F.GaussianBlur(20*f)))[...,None]/255
c=schoon(k,odd(9)); c=c*.8+A(k)*.2
hc=A(h)[...,:3]; hs=schoon(h.convert('RGB'),odd(3)); hs=hs*.5+hc*.5
for v in V:
    m=Image.new('L',(W,H)); p=[(float(x)*f,float(y)*f) for x,y in re.findall(r'(-?[\d.]+) (-?[\d.]+)',v['d'])]; D.Draw(m).polygon(p,fill=255)
    b=np.asarray(m)>0; r=RUST[v['t']]; g=c[b].mean(0); c[b]=g+(c[b]-g)*r
    if v['t']=='Hoofdstad' and V.index(v): q=b&(a>8); g=hs[q].mean(0); hs[q]=g+(hs[q]-g)*.6
c=tint(c,.2,.88); n=np.clip(dicht*1.15,0,1); c=c*(1-n*.7)+tint(A(k),.2,.88)*n*.7
af(c).save(B+'rustig-kaal.webp',quality=84,method=4)
hs=tint(hs,.13,.88)
_z=A(Image.open(R+'ontwerp/landschap/hoog-zonder-bomen.webp').convert('RGBA').resize((W,H),Image.LANCZOS)); BOS=np.asarray(af((abs(_z-A(h)).max(-1)>40)*255.).filter(F.MedianFilter(5)))>0  # waar het bloesembos staat
# de onderrand van een boerderij loopt zacht uit: anders zie je een rechte naad zodra de grond een andere kleur krijgt
L=json.loads(re.search(r'const WERELD_LEVEN=(\{.*?\});',open(R+'src/scherm/wereld-data-slang.js').read()).group(1)); a=a.copy()
for s_,_,x,y,_,_ in L['voet']:
    if s_!='hoeve': continue
    x0,x1,y0,y1=[int(v*f) for v in (x-112,x+112,y-34,y+10)]; a[y0:y1,x0:x1]*=np.linspace(1.15,-.15,y1-y0).clip(0,1)[:,None]
a=np.where(BOS,A(h)[...,3],a)      # maar de bloesembomen ernaast blijven heel
af(np.dstack([hc,a]),'RGBA').save(B+'hoog-zacht.webp',quality=84,method=4)
af(np.dstack([hs,a]),'RGBA').save(B+'rustig-hoog.webp',quality=84,method=4)
