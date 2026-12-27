import json,sys
from fig import *
B=json.load(open('kruisvuur.json'))[0]['tiles']
OWN={0:[9,17,21,25,13,3,1,7,29],1:[10,18,22,26,14,5],2:[11,19,23,27,15,4],3:[12,20,24,28,16,8]}
E_={i:o for o,l in OWN.items() for i in l}
ARM={9:6,17:3,21:4,25:2,13:5,3:2,1:3,7:2,29:1,10:5,18:2,22:3,26:4,14:3,5:2,11:7,19:2,23:3,27:2,15:4,4:3,12:8,20:3,24:4,28:2,16:3,8:2,0:9,30:3,31:3,32:3}
CIT=[(9,1),(9,3),(17,1),(21,1),(13,1),(10,1),(22,1),(26,1),(11,2),(11,1),(15,1),(27,1),(12,3),(24,1)]
SC=.84;CX,CY=640,364
KA=[(16,545),(224,640),(540,704),(856,640),(1064,545)]
ZE=[(18,110+i*122) for i in range(3)]+[(1102,110+i*122) for i in range(3)]
def poly(t): return [pl(*map(float,s.replace('L',',').split(','))) for s in t['d'].replace('Z','').split('M') if s]
def dcel(i):
    # woestijn: middelpunten uit het rooster
    from itertools import product
    out=[]; P=poly(B[i])[0]
    from PIL import Image,ImageDraw
    im=Image.new('1',(1100,820)); ImageDraw.Draw(im).polygon([(x+550,y+410) for x,y in P],fill=1); A=np.asarray(im)
    for r in range(-4,5):
        for q in range(-12,13):
            x=q*48.5;y=r*84
            if (q+r)%2==0 and abs(x)<540 and abs(y)<400 and A[int(y+410),int(x+550)]: out.append((x,y))
    return out
def legerplek(i):
    t=B[i];k=t['t']
    if k=='C': return (-48.5,0)
    if k=='W': c=t['cel'][0]; return (c[0]+26,c[1]+24)
    c=t.get('cel') or dcel(i)
    if k=='D': m=np.mean(c,0); return (m[0]+52,m[1]+6) if len(c)==2 else (0,(1 if m[1]>0 else -1)*165)
    if k=='3': return tuple((np.array(c[0])+c[3])/2)
    return tuple((np.array(c[0])+c[1])/2+((np.array(c[1])-c[0])*(.06 if k in'MF' else 0)))
def maak(W,H,cx,cy,sc,S,mob):
    d=Doek(W,H,S); yy,xx=np.mgrid[0:H,0:W].astype(float)
    # grillige veldgrenzen
    r=np.random.default_rng(3); nz=lambda:(lambda g:g/g.std())(nd.gaussian_filter(r.normal(size=(1000,1280)),15))[:H,:W]
    ux=(xx-cx)/sc; uy=(yy-cy)/sc
    N=[(lambda g:g/g.std())(nd.gaussian_filter(r.normal(size=(1200,1600)),18)) for _ in(0,1)]
    q=[uy+600,ux+800]; ux,uy=[v+6.2*nd.map_coordinates(n,q,order=1,mode='reflect') for v,n in zip((ux,uy),N)]
    best=np.full((d.h,d.w),-1.,np.float32); lab=np.full((d.h,d.w),-1,np.int32); som=np.zeros((H,W))
    A=np.linspace(0,H-1,d.h),np.linspace(0,W-1,d.w); gg=None
    im={}
    def put(m,i):
        z=nd.zoom(nd.gaussian_filter(m,8.5*sc/.84),S,order=1); z=z[:d.h,:d.w]; b=z>best; best[b]=z[b]; lab[b]=i
    for i,t in enumerate(B):
        I=Image.new('L',(1200,900)); dr=ImageDraw.Draw(I)
        for P in poly(t): dr.polygon([(x+600,y+450) for x,y in P],fill=255)
        m=nd.map_coordinates(np.asarray(I)/255.,[uy+450,ux+600],order=1); som+=m; put(m,i)
    put(np.clip(1-som,0,1)*1.0,-1)
    zee=d.st(w=3.6,edge=['#0a0a18','#2ed0c8','#0f5a72'],fill=['#1b1450','#1e1758','#191249','#211a60','#1b1450','#1d1656','#2a3f8f'])
    rand=d.st(w=3.6,edge=[RO,GO],fill=[RO,K]); kust=d.st(w=3.4,edge=[GO,RO],fill=[GO])
    d.L[:]=zee
    D=nd.distance_transform_edt(lab<0); d.L[(lab<0)&(D<13.6*S*.84/.84)]=kust
    fam={}
    for i,t in enumerate(B):
        f=BARB if t['st']=='barb' and i not in E_ else EIG[E_[i]] if i in E_ else LEEG
        d.L[lab==i]=d.st(w=3.3,edge=[K,f['t']],fill=f['f'],jit=.035)
    if not mob: paden(lab,cx,cy,sc,S)
    m=lab==0; Di=nd.distance_transform_edt(m); mu=d.st(w=3.3,edge=[K,GO],fill=[RO]); d.L[m&(Di<10*S)]=mu
    if not mob:
        f=14; yb,xb=np.mgrid[0:d.h,0:d.w]; e=np.minimum(np.minimum(xb,d.w-xb),np.minimum(yb,d.h-yb)); d.L[e<f*S]=rand
        bed=d.st(w=3.2,edge=[K,GO],fill=['#17121f','#1f182a'])
        for x,y in KA: d.shape(pl(x+3,y+3,x+197,y+3,x+197,y+277,x+3,y+277),bed)
        for x,y in ZE: d.shape(ell(x+80,y+42,38),bed)
        monster(d,116,905); schip(d,1164,905)
    o=d.at(cx,cy,sc); o.__enter__()
    for i,t in list(enumerate(B))[::-1]:
        k=t['t'];c=t.get('cel') or dcel(i)
        sl=lambda x,y:d.shape(ell(x,y,18.5),T(2.7,[CR],'#08060a','#15101a'))
        if k in'MF':
            with d.at(c[0][0],c[0][1],.86,flip=False): (berg if k=='M' else boerderij)(d)
            sl(*c[1])
        elif k=='W':
            with d.at(c[0][0]-(5 if i in ARM else 0),c[0][1]-4,.84): tunnel(d)
        elif k=='D':
            m=np.mean(c,0); q=(m[0]-(24 if i in ARM else 0),2) if len(c)==2 else (0,np.sign(m[1])*(92 if m[1]>0 else 98))
            with d.at(q[0],q[1],1.0): woestijn(d)
        elif k=='3':
            v=(np.array(c[3])-c[0])/97*6
            with d.at(c[0][0]-v[0],c[0][1]-v[1],.80): mana(d)
            for q in c[1:]: sl(*q)
        else:
            for q in c: sl(*q)
        if k=='C': kroon(d,0,-37,.85)
    for i,n in ARM.items():
        with d.at(*legerplek(i),1.0): leger(d,n,i not in E_)
    o.__exit__()
    # golfslag in de zee
    yb,xb=np.mgrid[0:d.h,0:d.w]/np.float32(S)
    d.wob=np.where(d.L==zee,.62*np.sin(xb/9.5+2.1*np.sin(yb/31))+.45*np.sin(yb/11+1.7*np.sin(xb/37)),0)
    return d
def paden(lab,cx,cy,sc,S):
    import contourpy
    out=[]
    for i,t in enumerate(B):
        g=contourpy.contour_generator(z=nd.gaussian_filter((lab==i).astype(np.float32),3)); P=max(g.lines(.5),key=len)[::6]
        P=(P/S-[cx,cy])/sc; k=t['t']; c=t.get('cel') or dcel(i)
        vrij=[] if k in'DW' else [j for j in range(len(c)) if not((k in'MF' or k=='3') and j==0)]
        out.append(dict(t=k,o=E_.get(i,-1 if t['st']=='barb' else -2),n=ARM.get(i,0),p=[[round(float(a),1) for a in q] for q in P],m=[round(float(v),1) for v in (legerplek(i) if i in ARM else np.mean(c,0))],s=[[c[j][0],c[j][1],int((i,j) in CIT)] for j in vrij]))
    assert sum(len(o['s']) for o in out)==43
    from font import GL
    open('uit/data.js','w').write('window.DATA='+json.dumps(dict(v=out,g={k:[round(w,1),[[[round(float(a),1) for a in q] for q in p] for p in s]] for k,(w,s) in GL.items()}),separators=(',',':')))
def monster(d,x,y):
    with d.at(x,y,1):
        lij=cu(-78,30,-62,6,-40,14,-22,34,0,30,14,4,34,-16,56,-10)
        d.shape(dik(lij,10,30),T(2.6,[GO],TU,'#0d8f96','#3fe0c8'))
        d.shape(bl(40,-34,66,-36,88,-18,84,-6,62,-4,84,4,72,12,48,10,36,-10),T(2.6,[GO],TU,'#0d8f96'))
        for i in range(5): 
            p=lij[[8,16,28,38,46][i]]; d.shape(pl(p[0]-6,p[1]-9,p[0]+1,p[1]-24,p[0]+8,p[1]-9),T(2.4,[],[RO,OR][i%2]))
        d.shape(pl(-78,30,-92,10,-70,18,-64,4,-60,30),T(2.4,[],RO))
        d.shape(ell(60,-20,8),T(2.4,[WI],K)); d.cord(cu(86,-2,96,2,94,10,102,14),RO,2.6)
def schip(d,x,y):
    with d.at(x,y,1):
        d.shape(pl(-3,20,-3,-68,3,-68,3,20),T(2.6,[],'#a4602a'))
        d.shape(cu(8,-62,60,-44,66,-8,8,2,20,-30,8,-62),T(2.6,[RO],CR,'#f0dcae')); d.shape(cu(-8,-54,-50,-36,-54,-8,-8,0,-18,-26,-8,-54),T(2.6,[RO],CR,'#f0dcae'))
        d.shape(np.vstack([cu(-80,-6,-60,12,0,16,62,10,84,-16),cu(80,16,50,44,0,48,-48,44,-74,20)]),T(2.6,[GO,K],'#b5431a','#d95f1e'))
        for q in(-36,0,36): d.shape(ell(q,30,6),T(2.4,[],GO))
        d.shape(pl(2,-68,30,-76,2,-84),T(2.4,[],RO))
if __name__=='__main__':
    if 'mob' in sys.argv: maak(1000,730,500,365,.885,1.7,True).save('uit/bord-m.webp',70)
    else: maak(1280,1000,CX,CY,SC,2,False).save('uit/bord.png' if 'png' in sys.argv else 'uit/bord.webp',76)
