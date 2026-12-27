import sys
from fig import *
def rh(x,y,w,h,r=8): return np.vstack([ell(x+w-r,y+r,r,p=(-np.pi/2,0),n=9),ell(x+w-r,y+h-r,r,p=(0,np.pi/2),n=9),ell(x+r,y+h-r,r,p=(np.pi/2,np.pi),n=9),ell(x+r,y+r,r,p=(np.pi,1.5*np.pi),n=9)])
Z=2.0
def bom(d,w=Z):
    d.shape(pl(0,0,200,0,200,200,0,200),T(w,[],'#3b0b4a','#4a0f58'),clip=d.kader)
    o=d.at(8,14,.92);o.__enter__()
    c=(100,88)
    for r1,r2,n,ro,e,f in((150,96,16,0,[K],['#3b0b4a','#4a0f58']),(104,66,16,.2,[K,GO],['#c41a1a','#d6231c']),(80,50,16,0,[K],[OR,'#ff8f1a']),(64,44,16,.2,[],[GO,'#ffdf5a'])):
        d.shape(star(*c,r1,r2,n,ro),T(w,e,*f),clip=d.kader)
    # lont: slang
    sl=cu(100,50,102,36,112,28,124,34,134,42,146,38,150,26,146,16)
    st=d.st(**T(w,[K],'#28b04a','#c4f56e')); d.shape(dik(sl,9),st)
    d.shape(bl(138,20,137,8,146,2,155,8,155,20,147,24),T(w,[K],'#28b04a','#1f9a3c'))
    for s in(-1,1): d.shape(ell(146+s*4.5,11,2.6),T(1.6,[],GO))
    d.shape(star(146,-1,9,4,7),T(1.7,[],WI)) if 0 else None
    d.cord(cu(146,3,144,-2,140,-5),RO,1.8);d.cord(cu(146,3,148,-2,152,-5),RO,1.8)
    # romp met grijns
    d.shape(pl(87,42,113,42,115,56,85,56),T(w,[K],'#a7a0b8','#7d7693'))
    d.shape(ell(100,92,43),T(w,[K,'#7a5cff'],'#191426','#221b33','#191426','#2c2342'))
    for s in(-1,1):
        d.shape(ell(100+s*16,82,11.5,12.5),T(w,[WI,WI],RO)); d.shape(ell(100+s*15,83,4),T(w,[],K))
        d.cord(pl(100+s*28,65,100+s*8,71),GO,3)
    d.shape(np.vstack([cu(72,100,86,108,100,110,114,108,128,100),cu(122,116,100,125,78,116)]),T(w,[WI],WI,'#efe6d2'))
    for x in(82,91,100,109,118): d.cord(pl(x,103+min(6,abs(18-abs(x-100))*.35),x,121-abs(x-100)*.12),K,1.7)
    o.__exit__()
    # de laatste
    d.shape(np.vstack([cu(4,176,40,160,100,154,160,160,198,176),pl(200,200,0,200)]),T(w,[K,CR],'#5a2412','#6e2d15'),clip=d.kader)
    mannetje(d,160,152,.66,'#1a4edb','#8fd0ff',vlag=True)
    for x,y in((34,157),(56,153),(130,152)):  # graven
        d.shape(boog(x,y+5,9,15),T(1.7,[],CR,'#b9b2a6')); d.cord(pl(x,y-7,x,y+1),K,1.4);d.cord(pl(x-2.5,y-4.5,x+2.5,y-4.5),K,1.4)
def mannetje(d,x,y,k,c,l,vlag=False,stap=0,pluim=RO,speer=False,schild=None,w=Z):
    with d.at(x,y,k):
        w=w if k>.8 else 1.7
        for s in(-1,1): d.shape(dik(pl(s*4,0,s*(6+stap*5),20,s*(6+stap*5)+7,20),6),T(w,[],K if s<0 else '#3a2030'))
        if vlag: d.shape(dik(pl(17,22,17,-46),2.6),T(w,[],GO)); d.shape(pl(18,-46,42,-38,18,-28),T(w,[],l,c))
        if speer: d.shape(dik(pl(18,20,18,-50),2.8),T(w,[],'#c98a3c')); d.shape(pl(12,-48,18,-66,24,-48),T(w,[],WI))
        d.shape(pl(-9,-16,9,-16,13,6,-13,6),T(w,[l],c)); d.shape(dik(pl(8,-12,18,-6),5),T(w,[],CR)); d.shape(dik(pl(-8,-12,-16,-3),5),T(w,[],CR))
        d.shape(ell(0,-25,9,9.5),T(w,[],CR,'#f6ddae')); d.shape(np.vstack([ell(0,-27,10.5,10,p=(np.pi,2*np.pi)),pl(10.5,-26,-10.5,-26)]),T(w,[l],c))
        if pluim: d.shape(cu(0,-35,-4,-46,-16,-50,-20,-40,-14,-34,-6,-33,0,-35),T(w,[],pluim,GO))
        d.cord(pl(1,-21.5,1,-20.6),K,2.3/k*.8);d.cord(pl(6,-21.5,6,-20.6),K,2.3/k*.8)
        if schild: d.shape(ell(-13,0,11),T(w,[K,l],schild,WI,RO))
def kolonisten(d,w=Z):
    k=d.kader
    d.shape(pl(0,0,200,0,200,200,0,200),T(w,[],'#0f8f95','#119aa0','#0c8389'),clip=k)
    d.shape(star(163,30,19,12,12),T(w,[K],GO,OR)); 
    d.shape(np.vstack([cu(0,140,40,130,90,134,150,130,200,138),pl(200,200,0,200)]),T(w,[K,CR],'#1f7a2e','#278c38'),clip=k)
    # slak
    d.shape(np.vstack([cu(28,146,60,132,110,130,140,118,146,92,158,78,174,86,176,108,166,136,146,150),pl(30,152)]),T(w,[K,WI],'#f0a35a','#f7b974'))
    for a,b in((154,58),(174,60)): d.shape(dik(pl(162,88,a,b),4),T(w,[],'#f0a35a')); d.shape(ell(a,b,5),T(w,[WI],K))
    d.shape(ell(92,98,41),T(w,[K,GO],RO,'#c91a1a'))
    th=np.linspace(0,4.6*np.pi,150); rr=4+th*2.15; d.shape(dik(np.c_[90+rr*np.cos(th),99+rr*np.sin(th)],3,8.5),T(w,[],GO))
    d.cord(cu(161,112,167,116,173,111),K,2.2)
    # stadje op de rug
    o=d.at(18,14,.80);o.__enter__(); a=len(d.spec); M=T(w,[],WI,'#f3ead6')
    for x,h,b,c in((66,30,9,'#1a4edb'),(118,28,9,'#1a4edb'),(92,44,12,RO)):
        d.shape(pl(x-b,64,x-b,62-h,x+b,62-h,x+b,64),M); d.shape(pl(x-b-5,62-h,x,62-h-(24 if b>9 else 18),x+b+5,62-h),T(w,[],c))
        d.shape(boog(x,56 if b>9 else 54,7,12),T(w,[],K))
    d.shape(pl(92,-6,92,-7,112,-1,92,6),T(w,[],GO)); omlijn(d,2,T(2,[],K),a); o.__exit__()
    mannetje(d,30,146,.72,'#1a4edb','#8fd0ff',vlag=True,pluim=None); mannetje(d,168,158,.66,'#1a4edb','#8fd0ff',pluim=RO)
def opmars(d,w=Z):
    k=d.kader
    d.shape(pl(0,0,200,0,200,200,0,200),T(w,[],'#e2520c','#ee6410','#d64808'),clip=k)
    d.shape(ell(100,96,72),T(w,[K,RO],GO,'#ffd544',GO,'#ffb81c'),clip=k)
    d.shape(np.vstack([cu(0,150,50,143,100,147,150,142,200,150),pl(200,200,0,200)]),T(w,[K,GO],'#5c1a5e','#6d2270'),clip=k)
    for x,c,l,p,s in((36,'#138a3c','#c4f56e',WI,RO),(93,'#d9207c','#ffc0de',TU,'#1a4edb'),(150,'#1746cf','#8fd0ff',RO,GO)):
        mannetje(d,x,124 if x==93 else 128,1.32,c,l,stap=1.2,pluim=p,speer=True,schild=s)
    for x in(16,60,104,148): d.cord(cu(x,164,x+8,160,x+18,164,x+28,160),OR,2.4)
def heer(d,w=Z):
    k=d.kader
    d.shape(pl(0,0,200,0,200,200,0,200),T(w,[],'#5b1d8c','#672399','#52197f'),clip=k)
    d.shape(pl(100,86,146,104,172,190,28,190,54,104),T(w,[K,GO],'#c4161c','#d6231f','#b01217'),clip=k)
    d.shape(pl(82,100,118,100,126,190,74,190),T(w,[K,GO],'#1a4edb','#1746cf'),clip=k)
    for y in(122,140,158): d.shape(ell(100,y,4.6),T(w,[],GO))
    for s in(-1,1):
        with d.at(100+s*66,96,1,rot=s*.16):
            d.shape(pl(-7,34,-8,-62,0,-82,8,-62,7,34),T(w,[K,WI],'#b8d4ee','#8fb4d8')); d.shape(dik(pl(-20,36,20,36),8),T(w,[K],GO)); d.shape(dik(pl(0,40,0,60),7),T(w,[K],RO)); d.shape(ell(0,66,7),T(w,[K],GO))
    for s in(-1,1): d.shape(dik(pl(100+s*38,122,100+s*56,146),17),T(w,[K,GO],'#c4161c')); d.shape(ell(100+s*59,146,9.5),T(w,[K],CR,'#f6ddae'))
    d.shape(pl(58,96,72,86,128,86,142,96,130,110,100,103,70,110),T(w,[K],WI,WI,'#e9e0cf'))
    for x in(72,86,114,128): d.cord(pl(x,97,x-1,101),K,2.2)
    d.shape(ell(100,64,25,29),T(w,[K],'#f6cf96','#f2c080'))
    d.shape(np.vstack([cu(74,68,86,78,100,76,114,78,126,68),cu(124,92,110,112,100,122,90,112,76,92)]),T(w,[K],'#2a1a12',OR,'#2a1a12',OR))
    d.shape(ell(100,86,8,3.6),T(w,[],RO))
    for s in(-1,1): d.shape(ell(100+s*10,60,5.4,4.2),T(1.8,[WI],K)); d.cord(cu(100+s*4,52,100+s*11,48,100+s*18,52),'#2a1a12',2.8)
    d.cord(cu(100,60,97,70,102,71),'#a5562a',2)
    d.shape(pl(70,44,62,10,82,26,100,0,118,26,138,10,130,44),T(w,[K,RO],GO,'#ffb000'))
    for x,y in((62,9),(100,3),(138,9)): d.shape(ell(x,y,5),T(w,[K],TU))
    d.shape(ell(100,31,6),T(w,[],RO))
def oogst(d,w=Z):
    k=d.kader
    d.shape(pl(0,0,200,0,200,200,0,200),T(w,[],'#1446b4','#184fc4','#123fa6'),clip=k)
    d.shape(star(100,34,40,25,18),T(w,[K,RO],GO,OR),clip=k); d.shape(ell(100,34,20),T(w,[K],GO,'#ffd95a'))
    d.cord(cu(90,32,94,29,97,32),K,2.4);d.cord(cu(103,32,106,29,110,32),K,2.4);d.cord(cu(91,40,100,46,109,40),RO,2.6)
    for i,(y,c,e) in enumerate(((116,'#2f9a34','#3aa83e'),(154,'#7a3c14','#8e4a1b'))):
        d.shape(np.vstack([cu(0,y+6,50,y-3,100,y-6,150,y-3,200,y+6),pl(200,200,0,200)]),T(w,[K,GO if i%2 else '#c4f56e'],c,e),clip=k)
    for x,h,y in((20,64,136),(180,64,136),(66,58,124),(134,58,124)): aar(d,x,y,h,w,1.1)
    # legers groeien uit de grond
    for x,y in((43,140),(100,128),(157,140)):
        with d.at(x,y,1.25):
            for s in(-1,1): d.shape(bl(0,8,s*10,2,s*20,-4,s*15,8,s*6,12),T(w,[],'#c4f56e','#45c23c'))
            d.shape(pl(-9,-14,9,-14,11,8,-11,8),T(w,['#8fd0ff'],'#1a4edb')); d.shape(ell(0,-23,9,9),T(w,[],CR,'#f6ddae'))
            d.shape(np.vstack([ell(0,-25,10.5,10,p=(np.pi,2*np.pi)),pl(10.5,-24,-10.5,-24)]),T(w,['#8fd0ff'],'#1746cf')); d.shape(bl(0,-34,-6,-42,0,-50,6,-42),T(w,[],GO,RO))
            d.shape(dik(pl(15,10,15,-34),2.6),T(w,[],'#c98a3c')); d.shape(pl(10,-32,15,-46,20,-32),T(w,[],WI))
            for s in(-1,1): d.cord(pl(s*3.4,-20.4,s*3.4,-19.4),K,2)
KAART=[('bom','De bom',1,'Na de beurt van de eigenaar gaat hier alles dood op 1 leger na.',bom,RO),('kolonisten','Kolonisten',1,'Bouw een stad en plaats er 2 legers.',kolonisten,TU),
('opmars','Opmars',0,'Plaats 3 legers en verplaats met 10 beweging.',opmars,OR),('heer','De Heer',1,'Val 2 keer achter elkaar aan.',heer,'#a14be0'),('oogst','Oogst',0,'Plaats 1 leger op elke boerderij die je hebt.',oogst,'#3aa83e')]
def kaart(i,S=3):
    fn,naam,m,tx,f,kl=KAART[i]; d=Doek(200,280,S)
    d.shape(rh(0,0,200,280,11),T(2.4,[K,kl,GO,kl],K))
    d.shape(rh(8,184,184,88,6),T(2.2,[K],'#1a1424','#1e1729',jit=.02,zacht=.35))
    r=rh(9,9,182,172,6); d.shape(r,T(Z,[],'#1a1020','#24142c')); d.kader=d.mask([r])
    n0=d.L.copy(); f(d); buiten=~d.kader&(d.L!=n0); d.L[buiten]=n0[buiten]
    rand=nd.distance_transform_edt(d.kader); d.L[d.kader&(rand<2.2*S)]=d.st(**T(2.2,[],GO))
    # mana
    if 1:
        d.shape(ell(24,188,16.5),T(2.2,[K,WI if m else '#8f88a0'],*(['#8a35dd','#7c2ccc'] if m else ['#3a3346','#332c40']),jit=.02,zacht=.5)); d.text(text(str(m),24,179.6,16.5,'c'),WI,3.6)
    d.text(text(naam,100,191,16,'c'),GO,3.1)
    R=wrap(tx,9.4,168); y=238.5-len(R)*7.5+(2 if len(R)<3 else 0)
    for l in R: d.text(text(l,100,y,9.4,'c'),CR,1.75); y+=15.4
    d.save(f'uit/k-{fn}.webp',80,alpha=True)
ZEGEL=[('hoofdstad','Hoofdstad',None),('steden','Meeste steden',0),('terrein','Terrein',0),('missie','Missiegebieden',1),('continent','Continent',None),('varia','Varia',2)]
def zegel(i,S=2):
    fn,naam,o=ZEGEL[i]; d=Doek(160,120,S); e=EIG[o] if o is not None else dict(t='#a58a63',f=['#3a2d2a','#332724'],n='niemand')
    t=np.linspace(0,2*np.pi,181); r=38+1.9*np.cos(14*t); P=np.c_[80+r*np.cos(t),42+r*np.sin(t)]
    d.shape(P,T(2.4,[K]+[e['t']]+[e['f'][0]]*2*2,*(e['f'][:2])))
    d.shape(rh(2,80,156,39,6),T(2.2,[K,e['t']],'#17121f','#1b1524',jit=.02,zacht=.35))
    with d.at(80,42,1):
        if i==0: kroon(d,0,4,.78)
        if i==1:
            with d.at(80-80,1,.72): stad(d,0,2)
        if i==2:
            with d.at(-5,-1,.5): berg(d,2)
            aar(d,14,19,28,1.8,.75)
        if i==3:
            d.shape(ell(-3,6,17,13),T(2.2,[WI,RO],WI,RO)); d.shape(dik(pl(-3,6,-3,-24),3),T(2,[],GO)); d.shape(pl(-2,-24,20,-16,-2,-7),T(2.1,[K],GO,OR))
        if i==4:
            a=len(d.spec)
            d.shape(bl(-22,-2,-14,-16,0,-13,2,-2,-6,6,-16,8),T(2.1,[],'#4bb03a','#3a9a2c')); d.shape(bl(3,-15,12,-18,23,-8,20,4,8,3,4,-4),T(2.1,[],GO,OR)); d.shape(bl(-4,9,5,5,18,8,14,18,2,21,-8,16),T(2.1,[],TU,'#0d8f96'))
            omlijn(d,2.2,T(2.2,[],K),a); omlijn(d,2.2,T(2.2,[],WI),a)
        if i==5:
          with d.at(0,-1,1.2):
            d.shape(ell(-10,8,9),T(2.1,[K],RO,WI)); d.shape(pl(10,-2,20,16,0,16),T(2.1,[K],TU)) ; d.shape(star(0,-11,12,5.5,5),T(2.1,[K],GO))
    h=11 if width(naam,11)<142 else 10
    d.text(text(naam,80,85,h,'c'),CR,1.95); d.text(text({None:'niemand',0:'jij'}.get(o,e['n']),80,101.5,10,'c'),e['t'] if o is not None else '#c9b48c',1.9)
    d.save(f'uit/z-{fn}.webp',82,alpha=True)
def stadje(d):
    d.shape(pl(-22,24,-22,-6,22,-6,22,24),T(2,[K],WI)); d.shape(pl(-30,-6,0,-34,30,-6),T(2,[K],GO)); d.shape(boog(0,25,13,18),T(2,[],K))
def ronde(S=2):
    d=Doek(330,62,S); d.shape(rh(0,0,330,62,9),T(2.6,[K,GO],'#17121f','#1b1524',jit=.02,zacht=.3)); d.text(text('Ronde 5 van 8',14,13,15),CR,2.8)
    for i in range(8):
        d.shape(ell(22+i*16,46,5.6),T(2,[],*([GO,OR] if i<4 else [WI,RO] if i==4 else ['#5a4d6c'])))
    d.text(text('Jij hebt 2 zegels',180,14,11),EIG[0]['t'],1.95)
    d.text(text('3 is genoeg om',180,31,9.4),CR,1.7);d.text(text('te winnen',180,45,9.4),CR,1.7)
    d.save('uit/ronde.webp',82,alpha=True)
def manab(S=2):
    d=Doek(250,62,S); d.shape(rh(0,0,250,62,9),T(2.6,[K,'#c65cff'],'#17121f','#1b1524',jit=.02,zacht=.3)); d.text(text('Mana 4',16,22,18),CR,3.2)
    for i in range(4):
        with d.at(140+i*27,31,.40): mana(d,1.9)
    d.save('uit/mana.webp',82,alpha=True)
if __name__=='__main__':
    a=sys.argv[1]
    if a[0]=='k': kaart(int(a[1]))
    if a=='z': [zegel(i) for i in range(6)]
    if a=='r': ronde(); manab()
    if a=='b':
        d=Doek(230,96,2); d.shape(rh(0,0,230,96,9),T(2.8,[K,K],'#17121f','#1b1524',jit=.02,zacht=.3)); d.save('uit/bordje.webp',82,alpha=True)
        d=Doek(192,192,1.5); d.shape(pl(0,0,192,0,192,192,0,192),T(3.6,['#0a0a18'],'#151038','#18123f','#130e33')); d.shape(pl(96,60,132,96,96,132,60,96),T(3.6,['#0a0a18'],'#22195c','#1c1450')); d.save('uit/wol.webp',70)
    if a=='s':
        for o in range(4):
            d=Doek(66,66,3)
            with d.at(33,37,.86): stad(d,o)
            d.save(f'uit/stad{o}.webp',84,alpha=True)
