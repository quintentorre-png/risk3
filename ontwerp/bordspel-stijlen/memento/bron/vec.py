import math
CX,CY=640,535; I='#2e211b'; o=[]
def E(a,b,w,extra=''): o.append(f'<ellipse cx="{CX}" cy="{CY}" rx="{a}" ry="{b}" fill="none" stroke="{I}" stroke-width="{w}" {extra}/>')
# band
o.append(f'<path fill-rule="evenodd" fill="#e9d9ad" d="M{CX-538},{CY}a538,407 0 1 0 1076,0a538,407 0 1 0 -1076,0zM{CX-506},{CY}a506,375 0 1 0 1012,0a506,375 0 1 0 -1012,0z"/>')
E(538,407,2);E(535,404,.7);E(526.5,395.5,.8);E(509,378,.7);E(506,375,1.6)
def pt(a,rx,ry): return CX+rx*math.cos(a),CY+ry*math.sin(a)
# gelijke booglengte voor de graden
N=7200; L=[0]; pr=pt(0,530,399)
for k in range(1,N+1):
    q=pt(2*math.pi*k/N,530,399); L.append(L[-1]+math.dist(pr,q)); pr=q
def at(s):
    import bisect
    s%=L[-1]; return 2*math.pi*bisect.bisect_left(L,s)/N
n=240
for k in range(n):
    a=at(L[-1]*k/n);b=at(L[-1]*(k+1)/n) or 2*math.pi
    if k%2==0:
        p=[pt(a,535,404),pt((a+b)/2,535,404),pt(b,535,404),pt(b,526.5,395.5),pt(a,526.5,395.5)]
        o.append(f'<path fill="{I}" d="M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in p)+'Z"/>')
# tekst op de band
o.append(f'<path id="bo" fill="none" d="M{CX-514.5},{CY}a514.5,383.5 0 0 1 1029,0"/><path id="on" fill="none" d="M{CX-521.5},{CY}a521.5,390.5 0 0 0 1043,0"/>')
f='font-family="Fell SC" font-size="14.5" fill="%s" letter-spacing="2.4"'%I
z=lambda s:f'<tspan font-family="FreeSerif,DejaVu Sans" font-size="15" fill="#8d2f2c">{s}\ufe0e</tspan>'
def T(p,off,s,anc='middle'): o.append(f'<text {f} text-anchor="{anc}"><textPath href="#{p}" startOffset="{off}%">{s}</textPath></text>')
T('bo',19,'Eén wordt koning'); T('bo',81,'de rest wordt aarde')
T('on',27,'Heden ik'); T('on',50,'Gedenk te sterven'); T('on',73,'morgen gij')
for s,p,q in (('♈','bo',3.5),('♉','bo',8.5),('♊','bo',31),('♋','bo',69),('♌','bo',91.5),('♍','bo',96.5),('♓','on',3.5),('♒','on',8.5),('♑','on',38),('♐','on',62),('♏','on',91.5),('♎','on',96.5)): T(p,q,z(s))
# stadsmuur om de hoofdstad
import kaart
q=kaart.omtrek(kaart.T[0]['d'])[0]; d='M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in q)+'Z'
o.append(f'<path d="{d}" fill="none" stroke="{I}" stroke-width="8"/><path d="{d}" fill="none" stroke="#efe0b8" stroke-width="6"/><path d="{d}" fill="none" stroke="{I}" stroke-width="6" stroke-dasharray="1 4"/><path d="{d}" fill="none" stroke="{I}" stroke-width=".7"/>')
for x,y in q[::9]:
    o.append(f'<g transform="translate({x:.1f},{y:.1f})" stroke="{I}" stroke-width=".9"><path d="M-5,6V-4H5V6Z" fill="#efe0b8"/><path d="M1,6V-4M2.4,6V-4M3.8,6V-4" stroke-width=".6"/><path d="M-6.4,-4L0,-13L6.4,-4Z" fill="#a4473f"/><path d="M1,-10L2,-4M2.4,-8.500L4,-4" stroke-width=".6"/></g>')
# krans: blaadjes langs de bovenboog, met lint
import random; random.seed(3)
def blad(x,y,r,l,c,m):
    r0=math.degrees(r)
    return f'<g transform="translate({x:.1f},{y:.1f}) rotate({r0:.1f}) scale(1,{m})"><path d="M0,0C{l*.3},{-l*.32} {l*.75},{-l*.28} {l},0C{l*.7},{l*.2} {l*.3},{l*.2} 0,0Z" fill="{c}" stroke="{I}" stroke-width=".9"/><path d="M0,0L{l*.9},0M{l*.25},{l*.02}l{l*.16},{l*.1}M{l*.45},0l{l*.14},{l*.1}M{l*.62},0l{l*.1},{l*.07}M{l*.2},-1l{l*.2},{-l*.12}M{l*.42},-1l{l*.16},{-l*.11}" stroke="{I}" stroke-width=".5" fill="none"/></g>'
for sd in (-1,1):
    for k in range(31):
        th=math.radians(101+k*1.62); x=CX+sd*564*math.cos(math.pi-th); 
        x=CX-sd*564*math.cos(math.radians(79-k*1.62)); y=CY-436*math.sin(math.radians(79-k*1.62))
        tang=math.atan2(436*math.cos(math.radians(79-k*1.62)),-sd*564*math.sin(math.radians(79-k*1.62))*-1)
        tang=math.atan2(436*math.cos(math.radians(79-k*1.62)),-sd*564*math.sin(math.radians(79-k*1.62))) if False else tang
        base=math.pi-abs(math.atan2(436*math.cos(math.radians(79-k*1.62)),564*math.sin(math.radians(79-k*1.62)))) if sd==1 else abs(math.atan2(436*math.cos(math.radians(79-k*1.62)),564*math.sin(math.radians(79-k*1.62))))
        if sd==1: d0=math.pi+0; tt=(-1,1)
        # richting van het blad: langs de boog naar buiten
        gx,gy=(-1 if sd==1 else 1),math.tan(math.atan2(436*math.cos(math.radians(79-k*1.62)),564*math.sin(math.radians(79-k*1.62))))
        ang=math.atan2(gy,gx)
        for j,(da,l) in enumerate(((.55,21),(-.55,21),(0,17))):
            c=['#8fa479','#a3b083','#7d9670'][(k+j)%3]
            o.append(blad(x,y,ang+da,l+(k%3),c,1 if da<=0 else -1))
        if k%4==2: o.append(f'<circle cx="{x:.1f}" cy="{y-7:.1f}" r="3.6" fill="#b5564c" stroke="{I}" stroke-width=".8"/><circle cx="{x+5:.1f}" cy="{y-3:.1f}" r="3.2" fill="#c4695c" stroke="{I}" stroke-width=".8"/>')
# adem van de winden
for sd in (-1,1):
    x0=CX+sd*(640-176); y0=122
    for k in range(9):
        a=.42+(k-4)*.075; l=70+ (k%3)*22
        x1=x0-sd*l*math.cos(a);y1=y0+l*math.sin(a)
        o.append(f'<path d="M{x0-sd*6:.1f},{y0+k*.8-3:.1f}Q{(x0+x1)/2:.1f},{(y0+y1)/2-3+k*.8:.1f} {x1:.1f},{y1:.1f}" fill="none" stroke="{I}" stroke-width=".8" stroke-dasharray="{14+k} 3 {30-k} 4"/>')
open('vec.html','w').write('''<meta charset=utf8><style>@font-face{font-family:"Fell SC";src:url(uit/font/im-fell-english-sc-latin-400-normal.woff2)}body{margin:0;background:transparent}</style><svg width=1280 height=1040 viewBox="0 0 1280 1040">'''+''.join(o)+'</svg>')
