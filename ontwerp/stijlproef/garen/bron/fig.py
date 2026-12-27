from yarn import *
from font import text,wrap,width
K='#0c0a10';CR='#fff1d2';WI='#ffffff';GO='#ffc91c';RO='#e0221f';OR='#f5780f';TU='#19b8b4';PA='#6a2bb0'
T=lambda w,edge,*fill,**k:dict(w=w,edge=list(edge),fill=list(fill),**k)
EIG=[dict(t='#8fd0ff',f=['#1746cf','#1a4edb','#143fc0','#1849d4'],n='blauw'),dict(t='#ffc0de',f=['#d9207c','#e2288a','#c91a70','#dd2482'],n='roze'),
 dict(t='#c4f56e',f=['#138a3c','#189443','#0f7c35','#158d40'],n='groen'),dict(t='#ffe79a',f=['#ee6a0a','#f57412','#e26005','#f06e0e'],n='oranje')]
LEEG=dict(t='#a58a63',f=['#2b211f','#332724','#251c1b','#2f2422']); BARB=dict(t='#fff6e0',f=['#e6d6b4','#dfcda8','#ecdfc2','#e2d1ae'])
def omlijn(d,b,st,since):
    """leg een band van b css-px om alles met label>=since"""
    m=d.L>=since; D=nd.distance_transform_edt(~m); r=(D<=b*d.S)&~m; d.L[r]=d.st(**st) if isinstance(st,dict) else st
def boog(x,y,w,h): # poortvorm, y=onder
    r=w/2; return np.vstack([ell(x,y-h+r,r,p=(np.pi,2*np.pi),n=40),pl(x+r,y,x-r,y)])
def berg(d,w=2.4):
    d.shape(pl(8,38,20,-2,27,-15,34,0,46,38),T(w,[CR],'#5b4f8f','#6a5da3'))
    d.shape(pl(-46,38,-36,8,-28,-4,-20,-26,-9,-44,4,-24,12,-4,22,14,30,38),T(w,[CR],'#7b6db8','#8c7ecb','#6f61aa'))
    d.shape(pl(-24,-17,-9,-44,8,-16,1,-10,-4,-17,-10,-7,-16,-16,-20,-10),T(w,[],WI,'#e8f2ff'))
    d.shape(pl(21,-3,27,-15,33,-2,27,2),T(w,[],WI))
    d.cord(cu(-24,8,-19,12,-14,8),K,2.6);d.cord(cu(-4,8,1,12,6,8),K,2.6);d.cord(cu(-19,24,-9,20,2,25),K,2.6)
def aar(d,x,y,h,w=2.4,k=1,c=(GO,'#ff9d0a')):
    d.shape(dik(pl(x,y,x,y-h*.6),4),T(w,[],'#d8a012'))
    for i in range(4):
        yy=y-h*.42-i*h*.145
        for s in(-1,1): d.shape(ell(x+s*5.2*k,yy,7.4*k,3.9*k,rot=-s*.75),T(w,[],c[i%2]))
    d.shape(ell(x,y-h,4*k,8*k),T(w,[],c[0]))
def boerderij(d,w=2.4):
    d.shape(np.vstack([cu(-44,24,-22,12,0,9,22,12,44,24),cu(38,34,18,41,0,43,-18,41,-38,34)]),T(w,[CR],'#7a3c14','#4b9b2a'))
    for x,h,y in((-25,54,22),(25,54,22),(0,64,26)): aar(d,x,y,h,w)
def tunnel(d,w=2.4):
    d.shape(boog(0,40,84,80),T(w,[K],K))
    for i in range(9):
        a=np.pi+i*np.pi/9; b=np.pi+(i+1)*np.pi/9-.05
        P=np.vstack([ell(0,2,40,p=(a+.05,b),n=9),ell(0,2,25,p=(b,a+.05),n=9)]); d.shape(P,T(w,[],['#b9b2a6',RO][i%2],['#8f887e','#b01717'][i%2]))
    for s in(-1,1):
        for i in range(2): d.shape(pl(s*40,5+i*18,s*25,5+i*18,s*25,21+i*18,s*40,21+i*18),T(w,[],[RO,'#b9b2a6'][i],['#b01717','#8f887e'][i]))
    d.shape(boog(0,40,48,61),T(w,[GO,'#8a3b10','#43200f','#1c100c'],'#050406'))
    for i,(y,b,c) in enumerate(((36,21,'#e9d9b5'),(29,17,'#b08d5a'),(23,13,'#6b4a2c'))): d.cord(pl(-b,y,b,y),c,3.6-i*.4)
    for s in(-1,1): d.cord(cu(s*7-2.5,2,s*7,0,s*7+2.5,2),GO,2.6)
def woestijn(d,w=2.4):
    d.shape(ell(26,-22,12),T(w,[RO],GO))
    d.shape(np.vstack([cu(-52,34,-34,12,-14,4,6,14,24,30),pl(24,36,-52,36)]),T(w,[CR],'#f2b632','#d98e14'))
    d.shape(np.vstack([cu(-14,38,10,20,30,14,46,24,56,38),pl(56,40,-14,40)]),T(w,[CR],'#e39a1c','#f7c64a'))
    c=T(w,[],'#0f9a7c','#0b7f68')
    m=d.st(**c); d.shape(dik(pl(-18,12,-18,-30),12),m); d.shape(dik(cu(-18,0,-31,-1,-34,-8,-34,-17),7),m); d.shape(dik(cu(-18,-6,-6,-7,-3,-13,-3,-21),7),m)
    d.shape(star(-18,-38,8,4,5),T(w,[],RO))
def mana(d,w=2.4):
    dr=lambda k,x,y:np.vstack([cu(0,-34,-9,-16,-18,-2,-20,12,-12,25,0,29,12,25,20,12,18,-2,9,-16,0,-34)])*k+[x,y]
    for s in(-1,1): d.shape(dr(.42,s*27,-6),T(w,[WI],'#36e6e0'))
    d.shape(dr(1.18,0,2),T(w,[WI,'#46f0ea','#12b8d8',PA],'#c65cff','#8a35dd'))
    d.shape(ell(0,14,8),T(w,[WI],'#36e6e0'))
def kroon(d,x,y,k,w=2.4):
    with d.at(x,y,k):
        d.shape(pl(-24,12,-28,-12,-13,0,0,-19,13,0,28,-12,24,12),T(w,[RO],GO,'#ffb000'))
        for a,b in((-28,-14),(0,-21),(28,-14)): d.shape(ell(a,b,4.5),T(w,[],RO))
def leger(d,n,barb,w=2.3):
    S=np.vstack([cu(-19,-19,0,-22,19,-19),cu(20,-4,14,13,0,24,-14,13,-20,-4)])
    d.shape(S,dict(w=w,edge=[hx_ for hx_ in ([K,GO] if barb else [K,WI])],fill=['#c81c22','#bd181e'] if barb else ['#fff3d8','#fdeecb'],jit=.015,zacht=.75))
    s=str(n); d.text(text(s,0,-10.5,19 if len(s)<2 else 16,'c'),WI if barb else K,4.7)
def stad(d,o,w=2.1):
    e=EIG[o]; a=len(d.spec); R=T(w,[e['t']],*e['f'][:2]); M=T(w,[],WI,'#f3ead6')
    for s in(-1,1):
        d.shape(pl(s*28,24,s*28,-4,s*13,-4,s*13,24),M); d.shape(pl(s*32,-4,s*20.5,-23,s*9,-4),R)
    d.shape(pl(-13,24,-13,-14,13,-14,13,24),M); d.shape(pl(-18,-13,0,-39,18,-13),R)
    d.shape(boog(0,25,13,19),T(w,[],K))
    for s in(-1,1): d.shape(ell(s*21,7,3.2),T(w,[],K))
    d.shape(ell(0,-4,3.4),T(w,[],RO))
    omlijn(d,2.0,T(2.0,[],GO),a); omlijn(d,2.6,T(2.6,[],K),a)
