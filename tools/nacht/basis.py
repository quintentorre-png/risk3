import json,re,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R='/home/claude/risk3/'
def js(n):
    s=open(R+'src/scherm/wereld-data-slang.js').read(); i=s.index('const '+n+'=')+len(n)+7; return json.JSONDecoder().raw_decode(s[i:])[0]
LE,VE=js('WERELD_LEVEN'),js('WERELD_VELD')
W,H=2402,1186
def laad(f,w): 
    a=Image.open(R+'assets/bord/slang/'+f).convert('RGBA'); return a.resize((w,round(w*H/W)),Image.LANCZOS)
def veld(w):
    m=Image.new('I',(w,round(w*H/W)),-1);d=ImageDraw.Draw(m);k=w/W
    for i,v in enumerate(VE):
        g=[float(x)*k for x in re.findall(r'-?[\d.]+',v['d'])]; d.polygon(list(zip(g[::2],g[1::2])),fill=i)
    return np.array(m)
TY=[v['t'] for v in VE]
