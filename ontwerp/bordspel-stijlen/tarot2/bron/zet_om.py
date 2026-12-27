CIJ='''def cijfer(x,y,s,n):
    let={'I':[[(0,0),(0,1)]],'V':[[(-.34,0),(0,1)],[(.34,0),(0,1)]]}; t='I II III IV V VI'.split()[n-1]; br=[{'I':.42,'V':.86}[c] for c in t]; X=-sum(br)/2
    for c,w_ in zip(t,br):
        for l in let[c]: b.pen([(x+(X+w_/2+a)*s,y+(q-.5)*s) for a,q in l],1.9,spits=False)
        X+=w_
    for q in (-.5,.5): b.pen([(x-sum(br)/2*s-1,y+q*s),(x+sum(br)/2*s+1,y+q*s)],1.2,spits=False)
'''
b=open('../proef-tarot/bord.py').read()
def r(a,c,n=1):
    global b
    assert a in b,a[:70]; b=b.replace(a,c,n)
r("vw[0]=[('burcht',772,562,88,86)]; bez.append((772,520,44,44))","BX,BY=nat[0][0],nat[0][1]+34; vw[0]=[('burcht',BX,BY,100,96)]; bez.append((BX,BY-44,50,46))")
r("(nat[i][0],nat[i][1]+8),-30,2.)","(nat[i][0],nat[i][1]+10),-30,1.)")
r("zet(i,'bron',78,46,nat[i],-20)","zet(i,'mana',*((58,86) if V=='a' else (92,74)),(nat[i][0],nat[i][1]+30),-20)")
r("    if t=='D': zet(i,'piramide',62,42,(422,636) if i==2 else nat[i],-20,.5 if i==2 else .02)\n","")
r("    if i==0: vast_=[(588,561),(616,559),(638,557),(660,553)]\n    if i==2: vast_=[(468,628),(490,626),(512,624),(534,621)]\n","")
r("if t=='D': zet(i,'cactus',14,24,None,0); zet(i,'bot',26,12,None,0)","if t=='D': zet(i,'cactus',16,28,None,0); zet(i,'cactus',13,22,None,0); zet(i,'bot',26,14,None,0); zet(i,'kaal',30,38,None,2)")
i0=b.index("h=np.array(land.buffer(75)"); i1=b.index("b.clip([(M+2,M+2)"); b=b[:i0]+"from shapely.prepared import prep; pL=prep(land)\n"+b[i1:]
i0=b.index("# stralen van de zon"); i1=b.index("# hoekfiguren")
b=b[:i0]+'''b.vorm([(M,M),(BW-M,M),(BW-M,BH-M),(M,BH-M)],(36,66,100),0)
hoek=dict(zon=(98,96),maan=(1302,96),hand=(98,994),toren=(1302,994)) if V=='a' else {}
for d_,kl in ((30,(46,82,112)),(18,(66,108,130)),(8,(118,158,158))): b.vorm(np.array(land.buffer(d_).exterior.coords),kl,0)
for y in np.arange(30,BH-20,7.5):
    x=rg.uniform(20,70)
    while x<BW-24:
        l=rg.uniform(26,70); u=np.linspace(0,l,14)
        if not pL.contains(Point(x+l/2,y)) and all(np.hypot(x+l/2-p,y-q)>84 for p,q in hoek.values()): b.pen(np.stack([x+u,y+2.6*np.sin(u/6.5+y)],1),1.3,None if rg.random()<.55 else (150,186,180))
        x+=l+rg.uniform(4,22)
for d_,w in ((5,1.1),(10,.8)):
    e=np.array(land.buffer(d_).simplify(.8).exterior.coords); j=0
    while j<len(e)-8: k=int(rg.integers(8,26)); b.pen(e[j:j+k],w); j+=k+int(rg.integers(1,5))
'''+b[i1:]
r("g={'zon':262,'maan':250,'hand':290,'toren':250}[n_]","g={'zon':170,'maan':162,'hand':176,'toren':156}[n_]")
r("    if n_=='hand': u=np.linspace(0,1,9); oog_=(142,914)\n","")
i0=b.index("# krans: laurier"); i1=b.index("b.los()\nprint('rand'"); b=b[:i0]+b[i1:]
r("def bosje(x,y): cipres(x,y,9.5,19)",'''NU=0
def eik(x,y,w=17,h=18,kl=(108,120,54)):
    b.pen([(x,y),(x,y-h*.4)],2.6); p=blob(x,y-h*.66,w*.5,h*.38,rg,18,.13); b.vorm(p,kl,1.5); b.pen([(x-w*.2,y-h*.6),(x,y-h*.52),(x+w*.22,y-h*.62)],.9); b.arceer([(x,y-h),(x+w*.5,y-h*.8),(x+w*.5,y-h*.4),(x,y-h*.3)],70,3,.9)
def den(x,y,w=13,h=22):
    b.pen([(x,y),(x,y-4)],2.2)
    for k in (0,.28,.54): b.vorm([(x-w*(.5-k*.45),y-3-h*k),(x,y-h*(k+.46)),(x+w*(.5-k*.45),y-3-h*k)],(58,94,104),1.3)
def berk(x,y): 
    b.pen([(x,y),(x+.5,y-9)],2.6); b.pen([(x,y-1),(x+.5,y-8)],1.3,BEEN); b.vorm(blob(x,y-14,6,7,rg,14,.14),(196,150,58),1.4); b.pen([(x-2,y-14),(x+2,y-15)],.9)
def bosje(x,y):
    d=van[NU] if V=='a' else 0
    if d==1: den(x,y)
    elif d==2: berk(x,y)
    elif d==3: eik(x,y)
    elif d==4: eik(x,y,15,17,(140,84,50))
    elif d: cipres(x,y,9.5,20)
    else: cipres(x,y,9.5,20) if (x*7+y)%3<1.7 else eik(x,y,16,17,(92,118,68))''')
r("for i in range(33):\n    t=T[i]['t']; K_=KL[t]",'''TOON={0:(1,1,1),1:(.84,1.0,1.16),2:(1.17,1.02,.74),3:(1.06,1.1,.80),4:(1.20,.90,.78),5:(.90,1.04,.94),6:(1.0,.94,1.12)}
def toon_(q,i,s=1.): return tuple(np.clip(np.array(q)*(1+(np.array(TOON[van[i]])-1)*s),0,255)) if V=='a' else q
for i in range(33):
    NU=i; t=T[i]['t']; K_=KL[t]''')
r("k0,k1=((112,132,80),(148,160,94)) if t=='2' else ((62,116,108),(104,150,126));","k0,k1=((112,132,80),(150,162,96)) if t=='2' else (((84,122,92),(126,152,106)) if V=='a' else ((72,72,118),(112,108,150))); k0,k1=toon_(k0,i),toon_(k1,i);")
r("kls=[(222,182,78),(150,152,74),(166,104,58),(238,206,112),(118,136,72)]","kls=[toon_(q,i,.7) for q in ((222,182,78),(150,152,74),(166,104,58),(238,206,112),(118,136,72))]")
r("[(236,196,70),(226,180,56),(242,208,92)][k%3],0)","[(236,200,96),(226,186,82),(242,212,116)][k%3],0)")
i0=b.index("    for s in (-1,1): b.vorm(glad([(x+s*5.6-4,y-h*.34)"); i1=b.index("    b.vorm([(x-w*.27,y),(x+w*.27,y),(x+w*.36,y+6)")
b=b[:i0]+'''    b.pen([(x-w*.27,y-h*.42),(x+w*.27,y-h*.42)],3.4,(120,84,52)); b.pen([(x-w*.27,y-h*.45),(x+w*.27,y-h*.45)],1.2)
    for s in (-1,1): b.pen([(x+s*w*.19,y),(x+s*w*.17,y-h*.42)],3,(120,84,52)); b.pen([(x+s*w*.22,y),(x+s*w*.2,y-h*.42)],1.1)
'''+b[i1:]
r("b.vorm([(x-w*.27,y),(x+w*.27,y),(x+w*.36,y+6),(x-w*.36,y+6)],(190,172,142),1.3)",'''b.vorm([(x-w*.27,y),(x+w*.27,y),(x+w*.36,y+6),(x-w*.36,y+6)],(190,172,142),1.3)
    for k in range(4): b.pen([(x-w*(.07+.03*k),y-8+k*4),(x+w*(.07+.03*k),y-8+k*4)],2.2,(132,96,60))
    for s in (-1,1): b.pen([(x+s*w*.045,y-11),(x+s*w*.16,y+6)],1.7)''')
r("def cactus(x,y,w,h):",'''STER=(120,214,226)
def ster_(x,y,R,kl,rand=1.3,q=.42,pl=1.):
    a=np.arange(16)*np.pi/8-np.pi/2; r=np.where(np.arange(16)%2,R*q,np.where(np.arange(16)%4==0,R,R*.72)); p=np.stack([x+r*np.cos(a),y+r*np.sin(a)*pl],1); b.vorm(p,kl,rand); [b.pen([(x,y),p[k]],.7) for k in range(0,16,2)]
def mana(x,y,w,h):
    if V=='a':     # gouden kelk op een stenen voet, met een ster van licht erboven
        G1_,G2_=(236,190,66),(168,112,40)
        b.vorm(blob(x,y-6,w*.56,11,rg,26,.03),(206,192,160),1.8); b.vorm(blob(x,y-9,w*.43,8,rg,26,.03),(228,216,184),1.2)
        for k in range(12): c_=k/12*2*np.pi; b.pen([(x+w*.43*np.cos(c_),y-8+8*np.sin(c_)),(x+w*.55*np.cos(c_),y-6+10.5*np.sin(c_))],.9)
        cy=y-9; b.vorm(glad([(x-13,cy),(x-9,cy-6),(x-3,cy-10),(x-3,cy-20),(x+3,cy-20),(x+3,cy-10),(x+9,cy-6),(x+13,cy),(x,cy+3)],4),G1_,1.8); b.vorm(blob(x,cy-15,5,3.4,rg,12,0),ROOD,1.2)
        t_=cy-42; u=np.linspace(0,np.pi,13); kx,ky=x-19*np.cos(u),t_+24*np.clip(np.sin(u),0,1)**.75; b.vorm(np.stack([kx,ky],1),G1_,2.0); re=np.r_[[(x+4,t_)],np.stack([kx,ky],1)[7:]]; b.vorm(re,G2_,0,.7,False); b.arceer(re,64,3,.9)
        b.vorm(blob(x,t_,19.5,6,rg,24,0),STER,1.8); b.vorm(blob(x-3,t_-.5,9,2.4,rg,14,0),(214,246,242),0)
        for sx in (-1,1): b.vorm([(x+sx*17,t_+1),(x+sx*21,t_+3),(x+sx*21.5,t_+17),(x+sx*19,t_+21),(x+sx*17.5,t_+15)],STER,1.2)
        ster_(x,t_-19,15,(214,246,242),1.5)
        for a in np.arange(8)*np.pi/4+.39: b.pen([(x+17*np.cos(a),t_-19+17*np.sin(a)),(x+22*np.cos(a),t_-19+22*np.sin(a))],1.2)
        return
    # gevallen ster in een kring van staande stenen
    cy=y-h*.42; rx,ry=w*.42,h*.33; b.vorm(blob(x,cy,rx*1.12,ry*1.14,rg,30,.03),(46,50,104),1.6)
    for q,kl in ((.92,(66,86,146)),(.7,(86,140,178)),(.46,(126,206,218))): b.vorm(blob(x,cy,rx*q,ry*q,rg,26,.03),kl,0)
    def st(a):
        X,Y=x+rx*1.08*np.cos(a),cy+ry*1.12*np.sin(a); hh=(23 if np.sin(a)<.3 else 15)+3*np.sin(a*5); ww=10; s_=[(X+1,Y+4),(X+1.5,Y-hh*.92),(X+ww*.36,Y-hh*.86),(X+ww*.5,Y+4)]
        b.vorm([(X-ww*.5,Y+4),(X-ww*.42,Y-hh*.8),(X-ww*.1,Y-hh),(X+ww*.36,Y-hh*.86),(X+ww*.5,Y+4)],(176,172,170),1.7); b.vorm(s_,(96,92,112),0,.9,False); b.arceer(s_,70,2.8,.9)
    A=np.arange(9)*2*np.pi/9-np.pi/2; [st(a) for a in A if np.sin(a)<.1]
    ster_(x,cy-1,24,(232,250,244),1.8,.4,.78); ster_(x,cy-1,10,ZWAVEL,1.1,.45,.78); [st(a) for a in A if np.sin(a)>=.1]
__CIJ__def steen_(x,y,w,h,n_):
    b.vorm(glad([(x-14,y),(x-15,y-17),(x-8,y-28),(x+7,y-29),(x+15,y-18),(x+14,y)],4),(206,200,184),1.9); b.arceer([(x+8,y),(x+8,y-27),(x+15,y-18),(x+14,y)],70,2.8,.8); cijfer(x-.5,y-13.5,12,n_)
def cactus(x,y,w,h):'''.replace('__CIJ__',CIJ))
r("poort=poort,bron=bron,piramide=piramide","poort=poort,mana=mana")
r("        if t=='3': strooi(i,9,30,","        if t=='3' and V=='b': strooi(i,46,11,lambda x,y:(b.vorm(blob(x,y-6,2.1,2.1,rg,8,.25),(150,220,226),.9),b.pen([(x,y-4),(x,y)],.9)),4,8)\n        if t=='3' and V=='a': strooi(i,9,30,")
i0=b.index("    # paadjes van de plekken naar de rand"); i1=b.index("    for so,x,y,w,h in vw.get(i,[]):"); b=b[:i0]+"    weg_(i)\n"+b[i1:]
r("burg=Image.open(",open('wegen.txt').read()+"burg=Image.open(")
i0=b.index("for p in gr: b.pen(p,9.6"); i1=b.index("o=b.uit(1.)"); b=b[:i0]+open('grens.txt').read()+b[i1:]
r("gr=[]\n","gr=[]; gd=[]\n"); r("if k.length>4: gr.append(np.array(k.coords))","if k.length>4: gr.append(np.array(k.coords)); gd.append(van[i]!=van[j])")
r("'src/bord.png'","f'src/bord-{V}.png'"); r("'uit/img/bord.webp',quality=80","f'uit-{V}/img/bord.webp',quality=80"); r("'src/bord-klein.png'","f'src/klein-{V}.png'"); r("open('src/data.json','w')","open(f'src/data-{V}.json','w')"); r("os.path.getsize('uit/img/bord.webp')","os.path.getsize(f'uit-{V}/img/bord.webp')")
open('bord.py','w').write(b)
b=open('bord.py').read(); b=b.replace("V=Voronoi(","Vo=Voronoi(").replace("V.regions[V.point_region[j]]; p=V.vertices[r]","Vo.regions[Vo.point_region[j]]; p=Vo.vertices[r]"); open('bord.py','w').write(b)

b=open('bord.py').read()
def q(a,c):
    global b
    assert a in b,a; b=b.replace(a,c,1)
q("bos=[]\nfor i in range(33):","""for n_,l in DEEL.items():      # grenssteen met het cijfer van het werelddeel
    mm=np.mean([VP[i].centroid.coords[0] for i in l],0); (x,y,s),i=max(((zoek(i,32,31,tuple(mm),.012),i) for i in l if T[i]['t'] in '23F'),key=lambda z:z[0][2]); vw.setdefault(i,[]).append(('cijf%d'%n_,x,y,32,31)); bez.append((x,y-14,18,18))
bos=[]
for i in range(33):""")
q("    weg_(i)\n","    if t in 'MW': [fn() for _,fn in sorted(dz,key=lambda z:z[0])]; dz=[]\n    weg_(i)\n")
q("        fn=dict(burcht","        if so[:4]=='cijf': dz.append((y,lambda a=(x,y,w,h,int(so[4])):steen_(*a))); continue\n        fn=dict(burcht")
open('bord.py','w').write(b)
