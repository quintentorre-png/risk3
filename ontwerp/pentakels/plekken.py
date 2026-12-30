# de vaste regel voor de bouwplekken (Q, 30-12): in een land altijd op een rechte rij, 80 uit elkaar, op een vaste afstand van wat er al staat
import json
S=80
D=json.load(open('data.json'));L={f:[(v['x'],v['y'],v['soort']) for v in D['voet'] if v['vak']==f and v['soort'] in('hoeve','mijn','fakkel')] for f in range(31)}
def maak():
    sl={str(f):[] for f in range(31)}
    rij=lambda f,cx,y,n:sl.__setitem__(str(f),[[round(cx+(i-(n-1)/2)*S,1),round(y,1)] for i in range(n)])
    for f,(dx,dy) in ENKEL.items():rij(f,L[f][0][0]+dx,L[f][0][1]+dy,1)
    for f,(dx,dy) in DUBBEL.items():rij(f,L[f][0][0]+dx,L[f][0][1]+dy,2)
    for f,(dx,dy) in MANA.items():rij(f,L[f][0][0]+dx,L[f][0][1]+dy,3)
    return sl
ENKEL={2:(-112,-2),8:(-122,16),17:(-110,-22),23:(-110,18),5:(-66,28),15:(66,28),20:(-66,28),30:(-66,28)}
DUBBEL={7:(166,2),22:(-166,-18),11:(0,66),26:(0,66)}
MANA={4:(40,-56),13:(-40,-56),19:(-40,-56),28:(40,-56)}
if __name__=='__main__':
    from shapely.geometry import Polygon,Point
    P=[Polygon(p).buffer(0) for p in D['pad']]
    for f,l in maak().items():
        if l:print(f,l,[round(P[int(f)].exterior.distance(Point(q))*(1 if P[int(f)].contains(Point(q)) else -1)) for q in l])
