import json,bouw,numpy as np
from sprites import rgba
from pen import Blad
from shapely.geometry import Polygon,Point,box
from shapely.affinity import scale,translate
D=json.load(open('src/data.json'))
def een(i):
    P=Polygon(D['pad'][i]); x0,y0,x1,y1=[int(v) for v in P.bounds]; x0-=6; y0-=26; w,h=x1-x0+12,y1-y0+12; uit=[x0,y0,w,h]
    om=[scale(Point(x,y+1).buffer(1),35,30) for x,y in D['sl'][str(i)]]
    for v in D['vw'].get(str(i),[]):
        if v[0] in('hoeve','mana') or v[0][:4]=='cijf': _,x,y,a,c=v; om.append(box(x-a/2-8,y-c+4,x+a/2+8,y+10))
    # 1 = eerste muur (buitenste), 2 = tweede muur erbinnen
    for n,inz in ((1,8),(2,23)):
        b=Blad(w,h,2); Q=translate(P,-x0,-y0); o=[translate(g,-x0,-y0) for g in om]
        if i==0 and n==1: bouw.muur(b,Q,22,8,4.6,100,[(x-x0,y-y0) for x,y in D['poort']],9,13)
        elif i==0: continue
        else:
            c=Q.bounds; bouw.muur(b,Q,inz,8,4.6,92,[(Q.centroid.x,c[3])],9,13,o)
        rgba(b).save(f'steden/img/m{i}-{n}.webp',quality=84)
    return i,uit
