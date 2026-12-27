import sys,math,random,numpy as np
from kaart import *
from scipy.ndimage import distance_transform_edt as DT, gaussian_filter1d as G1, gaussian_filter as G
R=random.Random(7)
L=vlak(); nat,sl=plekken(L); land=L>=0
A=np.array([p for q in PAD for p in q]); print('eiland',A.min(0),A.max(0))
nb=np.zeros((H,W),bool); nb[:,1:]|=L[:,1:]!=L[:,:-1]; nb[1:]|=L[1:]!=L[:-1]
DB=DT(~nb)/K; DL=DT(land)/K; DZ=DT(~land)/K
INKT='#14131a'; CR='#efe3c4'
C=dict(ink=INKT,cr=CR)
o=[]; defs=[]
def add(s): o.append(s)
f1=lambda v:f'{v:.1f}'
def pad(p,z=False): return 'M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in p)+('Z' if z else '')
def gl(p):  # gladde lijn door punten
    p=[tuple(q) for q in p]; s=f'M{p[0][0]:.1f},{p[0][1]:.1f}'
    for i in range(len(p)-1):
        a=p[max(i-1,0)];b=p[i];c=p[i+1];d=p[min(i+2,len(p)-1)]
        s+=f'C{b[0]+(c[0]-a[0])/6:.1f},{b[1]+(c[1]-a[1])/6:.1f} {c[0]-(d[0]-b[0])/6:.1f},{c[1]-(d[1]-b[1])/6:.1f} {c[0]:.1f},{c[1]:.1f}'
    return s
def bez(p,n=16):
    p=np.array(p,float); P=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); r=[]
    for i in range(1,len(P)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=P[i-1:i+3]
        r.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(r+[p[-1:]])
def kwast(p,w,vorm='m',kl=INKT,extra=''):
    """penseellijn: zwelt aan en loopt spits uit. m=midden dik, b=begin dik, e=eind dik"""
    q=bez(p,8) if len(p)<12 else np.array(p,float); d=np.gradient(q,axis=0); n=np.stack([-d[:,1],d[:,0]],1)/(np.hypot(*d.T)[:,None]+1e-6)
    t=np.linspace(0,1,len(q)); g={'m':np.sin(np.pi*t)**.6,'b':(1-t)**.7,'e':t**.7}[vorm][:,None]*w/2+.18
    add(f'<path d="{pad(np.vstack([q+n*g,(q-n*g)[::-1]]),1)}" fill="{kl}" {extra}/>')
def binnen(i,x,y): 
    a,b=int(y*K),int(x*K); return 0<=a<H and 0<=b<W and L[a,b]==i
def ds(i,x,y): return min([99]+[math.hypot(x-a,(y-b)*1.35) for a,b in sl[i]])
def strooi(i,n,marge,plek,ond,rek=1.3,seed=0,tot=999):
    ys,xs=np.where((L==i)[::2,::2]); r=random.Random(seed*97+i); ix=list(range(len(xs))); r.shuffle(ix); g=[]
    for j in ix[:n]:
        x,y=xs[j]*2/K,ys[j]*2/K
        if DB[int(y*K),int(x*K)]<marge or ds(i,x,y)<plek: continue
        if any(math.hypot(x-a,(y-b)*rek)<ond for a,b in g): continue
        g.append((x,y)); 
        if len(g)>=tot: break
    return sorted(g,key=lambda z:z[1])
def den(x,y,s=1.,kl=('#2f4b3a','#4f6e48')):   # Japanse den: kromme stam, platte wolkjes naalden
    r=R.uniform(-1,1); kwast([(x,y),(x+2*s*r,y-6*s),(x-1.5*s*r,y-11*s),(x+1*r*s,y-17*s)],3.4*s,'b')
    for dx,dy,w in ((-5,-8,6),(5,-10.5,6),(-3,-14,6),(1,-18,5.5)):
        X,Y=x+dx*s,y+dy*s; w*=s
        add(f'<path d="M{X-w:.1f},{Y+1.6*s:.1f}C{X-w*1.1:.1f},{Y-2.4*s:.1f} {X-w*.4:.1f},{Y-3.6*s:.1f} {X:.1f},{Y-3.2*s:.1f}C{X+w*.5:.1f},{Y-3.8*s:.1f} {X+w*1.15:.1f},{Y-2*s:.1f} {X+w:.1f},{Y+1.6*s:.1f}Q{X:.1f},{Y+.2*s:.1f} {X-w:.1f},{Y+1.6*s:.1f}Z" fill="{kl[0]}" stroke="{INKT}" stroke-width="{.9*s:.2f}"/><path d="M{X-w*.6:.1f},{Y-1*s:.1f}Q{X:.1f},{Y-3*s:.1f} {X+w*.5:.1f},{Y-1.2*s:.1f}" stroke="{kl[1]}" stroke-width="{1.3*s:.2f}" fill="none"/>')
def berg(x,y,h,w,g='mb',sneeuw=True):
    k=R.uniform(-.12,.12)*w; T_=(x+k,y-h)
    l=[(x-w/2,y),(x-w*.30+k*.3,y-h*.34),(x-w*.13+k*.8,y-h*.74),(T_[0]-w*.035,T_[1]+1)]; r=[(T_[0]+w*.045,T_[1]+1.5),(x+w*.15+k*.8,y-h*.72),(x+w*.27+k*.3,y-h*.38),(x+w/2,y)]
    LL,RR=bez(l,8),bez(r,8); add(f'<path d="{pad(np.vstack([LL,RR]),1)}" fill="url(#{g})"/>')
    zij=np.vstack([RR,[[x+w*.10,y]],bez([(x+w*.10,y),(x+w*.02+k*.5,y-h*.4),(x+w*.06+k*.7,y-h*.65),T_],8)]); add(f'<path d="{pad(zij,1)}" fill="#14203a" opacity=".42"/>')
    if sneeuw:
        n=6; pz=[]
        for j in range(n+1):
            t=j/n; a=LL[int(len(LL)*.62)]; b=RR[int(len(RR)*.40)]; px=a[0]+(b[0]-a[0])*t; py=a[1]+(b[1]-a[1])*t+(h*.13 if j%2 else -h*.05)*(0 if j in(0,n) else 1); pz.append((px,py))
        add(f'<path d="{pad(np.vstack([LL[int(len(LL)*.62):],RR[:int(len(RR)*.40)+1],np.array(pz)[::-1]]),1)}" fill="{CR}" stroke="{INKT}" stroke-width=".7"/>')
    for t in (-.30,-.16,.2,.33):
        a=.30+.1*R.random(); kwast([(x+k*(1-a)+t*w*a*.8,y-h*(1-a)),(x+k*.3+t*w*.62,y-h*.32),(x+t*w*.95,y-h*.06)],1.5,'b')
    kwast(np.vstack([LL,RR]),2.6,'m')
def huis(x,y,s=1,kl='#2f4a6b'):  # huisje met gebogen dak
    add(f'<g transform="translate({x:.1f},{y:.1f}) scale({s})" stroke="{INKT}" stroke-width="1" stroke-linejoin="round"><path d="M-6,0V-5H6V0Z" fill="{CR}"/><path d="M-2,0V-4H1V0Z" fill="{INKT}"/><path d="M-9,-4.500Q-5,-6 -4,-11H4Q5,-6 9,-4.500Z" fill="{kl}"/><path d="M-3,-10L-5,-5.500M0,-10V-5.500M3,-10L5,-5.500" stroke-width=".6"/></g>')
def rietdak(x,y,s=1):
    add(f'<g transform="translate({x:.1f},{y:.1f}) scale({s})" stroke="{INKT}" stroke-width="1.1" stroke-linejoin="round"><path d="M-9,0V-7H9V0Z" fill="{CR}"/><path d="M-3,0V-6H2V0Z" fill="{INKT}"/><path d="M-14,-5C-10,-7 -8,-14 -5,-18H5C8,-14 10,-7 14,-5C6,-7.500 -6,-7.500 -14,-5Z" fill="#8a5a2c"/><path d="M-6,-18H6" stroke-width="2.6"/><path d="M-7,-15L-10,-7M-3,-16L-4.500,-7.500M1,-16V-8M5,-15.500L8,-7.500" stroke-width=".7"/></g>')
def grad(id,st,a='0,0,0,1',u='objectBoundingBox'):
    x1,y1,x2,y2=a.split(','); defs.append(f'<linearGradient id="{id}" gradientUnits="{u}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{p}" stop-color="{c}" stop-opacity="{q}"/>' for p,c,q in st)+'</linearGradient>')
grad('mb',[(0,'#22395f',1),(.55,'#4a6d92',1),(1,'#a9b9bd',1)]); grad('rb',[(0,'#3a2a2c',1),(1,'#8a5140',1)])
# per terrein: bokashi, van vol naar licht
bok={'C':('#8f3a2b','#c9805a'),'D':('#d99a62','#f0d6a4'),'M':('#5d7f9d','#b7c4c0'),'F':('#c98f1f','#ecc75c'),'W':('#4a3536','#7d5145'),'2':('#54794d','#a5b56f'),'3':('#3f8a8c','#a3cdb4')}
for k,(a,b) in bok.items(): grad('b'+k,[(0,a,1),(.38,b,1),(1,b,1)])
# ---------- zee
grad('zee',[(0,'#0e0d13',1),(.45,'#111a2b',1),(1,'#1b456c',1)],f'0,0,{BW},{BH}','userSpaceOnUse')
def zee():
    add(f'<rect width="{BW}" height="{BH}" fill="url(#zee)"/>')
def golven():
    for y in range(20,BH+10,13):
        x=-30-R.random()*60
        while x<BW:
            l=R.uniform(50,150); xm,ym=x+l/2,y
            d=DZ[min(H-1,max(0,int(ym*K))),min(W-1,max(0,int(xm*K)))]
            dons=min(1,max(0,((xm/BW)*.75+(ym/BH)*.75-.42)*1.7))
            if d>26 and not (y<96 and xm+l/2>455) and R.random()<.25+.75*dons:
                kwast([(x+l*j/8,y+3.2*math.sin(j*1.57+y)+2*math.sin(x/90)) for j in range(9)],1.5+1.6*dons,'m','#4f86a8' if R.random()<.7 else '#c9d4c4',f'opacity="{.25+.55*dons:.2f}"')
            x+=l*R.uniform(.9,1.5)
def kustrand():
    d=''.join(pad(p,1) for p in PAD); j='stroke-linejoin="round" fill="none"'
    # schuim en branding, als gekleurde banden met dunne lijnen ertussen
    import contourpy
    rg=np.random.default_rng(8); z=DZ[::4,::4]; n=lambda s:(lambda a:a/a.std())(G(rg.normal(size=z.shape),s)); n1,n2=n(7),n(3); hoek=np.abs(np.sin(xx_[::4,::4]/9+n1*1.3)*np.cos(yy_[::4,::4]/8+n1))
    for lv,am,c,ink in ((34,7,'#17406a',0),(22,5,'#2a6a93',1.1),(12.5,3.2,'#86b3b4',1.3),(6.5,2.2,CR,1.5)):
        f=z+n1*am*.45+n2*am*.12-hoek*am*.9; f[[0,-1]]=99; f[:,[0,-1]]=99
        g=contourpy.contour_generator(np.arange(z.shape[1])*4/K,np.arange(z.shape[0])*4/K,f)
        dd=''.join(pad(l,1) for l in g.lines(lv) if len(l)>14); add(f'<path d="{dd}" fill="{c}" fill-rule="nonzero" stroke="{INKT}" stroke-width="{ink}"/>')
    add(f'<path d="{d}" {j} stroke="{INKT}" stroke-width="9"/>')
def golf(x,y,s,f=1,kl='#234f7a'):
    """brekende golf met schuimklauwen"""
    X=lambda u,v:(x+f*s*u,y-s*v)
    rug=bez([X(-62,-6),X(-36,6),X(-14,30),X(12,42),X(34,34),X(42,18)],10); buik=bez([X(42,18),X(28,22),X(17,14),X(20,0),X(40,-8),X(66,-8)],8)
    add(f'<path d="{pad(np.vstack([rug,buik]),1)}" fill="{kl}" stroke="{INKT}" stroke-width="{2.2*s**.5:.1f}" stroke-linejoin="round"/>')
    for t in (.25,.48,.7): 
        kwast([X(-50+t*26,-4),X(-28+t*24,6+t*4),X(-9+t*20,24-t*2),X(12+t*9,34-t*7)],3.4*s,'m','#7fb1b9')
    q=rug[int(len(rug)*.38):]; pts=[]
    for j,(a,b) in enumerate(q[::3]): 
        r=s*(3.4+2.6*abs(math.sin(j*1.9)))*(1+.4*j/len(q[::3])); pts.append((a,b,r))
    for j in range(6): a,b=X(42-j*4.4+3*math.sin(j*2),16+3.4*math.sin(j*2.1)+j*.6); pts.append((a,b,s*(3.4+1.3*(j%2))))
    for a,b,r in pts: add(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="{r+1.5*s**.5:.1f}" fill="{INKT}"/>')
    for a,b,r in pts: add(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="{r:.1f}" fill="{CR}"/>')
    for j,(a,b,r) in enumerate(pts[-9:]): kwast([(a,b),(a+f*r*1.1,b+r*.9),(a+f*r*.9,b+r*2.1)],r*.95,'b',CR)
    for j in range(7): u,v=X(38+R.uniform(0,34),20+R.uniform(-8,30)); add(f'<circle cx="{u:.1f}" cy="{v:.1f}" r="{s*R.uniform(.9,2):.1f}" fill="{CR}"/>')
# ---------- terreinen
def veld(i,p):
    t=T[i]['t']; defs.append(f'<clipPath id="k{i}"><path d="{pad(p,1)}"/></clipPath>')
    P_=np.array(p); x0,y0=P_.min(0);x1,y1=P_.max(0)
    add(f'<g clip-path="url(#k{i})"><path d="{pad(p,1)}" fill="url(#b{t})"/>'); rr=random.Random(i*13+1)
    if t=='D':
        n=0; y=y0-10
        while y<y1+20:
            fase=rr.uniform(0,6); amp=rr.uniform(5,9); lam=rr.uniform(38,58)
            kam=lambda x,q:y+(x-x0)*-.12+amp*abs(math.sin(x/lam+fase))**.8*-1.5+q
            xs=np.arange(x0-5,x1+8,4)
            add(f'<path d="{pad([(x,kam(x,0)) for x in xs]+[(x1+9,y1+60),(x0-9,y1+60)],1)}" fill="{["#eccb93","#f3dcae","#e3b478"][n%3]}"/>')
            for q in (5,10,15): add(f'<path d="{pad([(x,kam(x,q)+q*.15*math.sin(x/lam+fase)) for x in xs])}" fill="none" stroke="#a8643a" stroke-width="{1.15 if q==5 else .85}" opacity="{.8-q*.025}" stroke-dasharray="{60+rr.random()*60:.0f} {6+q} 30 {5+q}"/>')
            kwast([(x,kam(x,0)) for x in xs],2.4,'m'); y+=23; n+=1
    elif t=='F':
        pts=strooi(i,900,-1,0,27,1.35,5); q=np.array(pts); yy,xx=np.mgrid[int(y0*K):int(y1*K)+1:2,int(x0*K):int(x1*K)+1:2]/K
        d=np.stack([np.hypot(xx+4*np.sin(yy/9)-a,(yy+4*np.sin(xx/11)-b)*1.35) for a,b in q]); j=d.argmin(0)
        import contourpy
        kls=['#e6b93f','#f0d070','#d8a02c','#b9b04a','#efc85a']; stro=[]
        for m in range(len(q)):
            cg=contourpy.contour_generator(xx[0],yy[:,0],G((j==m).astype(float),1.0)); 
            for l in cg.lines(.5):
                if len(l)<8: continue
                add(f'<path d="{pad(l,1)}" fill="{kls[(m*2+i)%5]}" stroke="{INKT}" stroke-width="1.7"/><path d="{pad(l,1)}" fill="none" stroke="{CR}" stroke-width=".6" opacity=".9"/>')
            ms=(j==m)&(DT(j==m)>2.6)
            hoek=(-.35,.25,.1,-.15)[m%4]
            yv=0
            for u in np.arange(-60,60,5.2):
                for v in np.arange(-60,60,4.6):
                    a=q[m][0]+v*math.cos(hoek)-u*math.sin(hoek); b=q[m][1]+v*math.sin(hoek)+u*math.cos(hoek)*.85
                    r,c=int((b-y0)*K/2),int((a-x0)*K/2)
                    if 0<=r<ms.shape[0] and 0<=c<ms.shape[1] and ms[r,c] and ds(i,a,b)>20: stro.append(f'M{a:.1f},{b+1.4:.1f}l-1.300,-3.200M{a:.1f},{b+1.4:.1f}l.2,-3.800M{a:.1f},{b+1.4:.1f}l1.500,-3')
        add(f'<path d="{"".join(stro)}" stroke="#8a5a1c" stroke-width=".8" fill="none" opacity=".8"/>')
        x,y=nat[i]; rietdak(x,y+7,1.0); den(x+15,y+8,.75)
    elif t=='M':
        for x,y in strooi(i,1500,-1,0,21,1.75,3):
            bo=0
            while binnen(i,x,y-bo) and bo<90: bo+=2
            h=min(bo+6,R.uniform(44,66)); 
            if h<16: continue
            if any(abs(x-a)<16 and y-h<b+12 and y>b+4 for a,b in sl[i]): 
                h=min(h,max(0,y-(sl[i][0][1]+14)));
                if h<13: continue
            berg(x,y+8,h,h*1.25+14,sneeuw=h>30)
    elif t=='W':
        for x,y in strooi(i,900,-1,0,13,1.5,3):
            s=R.uniform(10,17); sp=[(-s,4),(-s*.8,-s*.7),(-s*.25,-s*1.3),(s*.35,-s*1.05),(s*.9,-s*.4),(s,4)]
            sp=[(x+a+R.uniform(-2,2),y+b+R.uniform(-2,2)+4) for a,b in sp]
            add(f'<path d="{pad(sp,1)}" fill="{R.choice(["#7b4b40","#93604c","#5e403f","#6d4a47"])}" stroke="{INKT}" stroke-width="1.7" stroke-linejoin="round"/><path d="{pad([sp[2],(x+s*.1,y+1),(x+s*.4,y+8),sp[5],sp[4],sp[3]],1)}" fill="{INKT}" opacity=".38"/>')
            for q in (-.6,-.3): kwast([(x+q*s,y-s*.7),(x+q*s*1.1,y+2)],1.2,'b')
        x,y=nat[i]; y+=6
        add(f'<path d="M{x-25},{y+12}C{x-28},{y-14} {x-15},{y-27} {x},{y-27}C{x+15},{y-27} {x+28},{y-14} {x+25},{y+12}Z" fill="#a58a72" stroke="{INKT}" stroke-width="2.4"/><path d="M{x-16},{y+12}V{y-4}C{x-16},{y-20} {x+16},{y-20} {x+16},{y-4}V{y+12}Z" fill="#07070b" stroke="{INKT}" stroke-width="1.6"/>')
        for a in np.linspace(math.pi*1.02,math.pi*1.98,8): add(f'<path d="M{x+16.5*math.cos(a):.1f},{y-4+13*math.sin(a):.1f}L{x+26*math.cos(a):.1f},{y-4+22.5*math.sin(a):.1f}" stroke="{INKT}" stroke-width="1.4"/>')
        add(f'<path d="M{x-7},{y+12}L{x-2},{y-1}M{x+7},{y+12}L{x+2},{y-1}M{x-6},{y+9}H{x+6}M{x-4},{y+4}H{x+4}" stroke="#8a6a4c" stroke-width="1.5"/>')
    elif t in '23':
        for x,y in strooi(i,500,2,0,30,1.6,2):
            w=R.uniform(18,32); 
            add(f'<path d="M{x-w:.1f},{y+7:.1f}Q{x:.1f},{y-13:.1f} {x+w:.1f},{y+7:.1f}Z" fill="{"#7f9c5a" if t=="2" else "#74b0a0"}" opacity=".75"/>'); kwast([(x-w,y+7),(x-w*.4,y-1),(x+w*.3,y-2),(x+w,y+6)],1.9,'m')
        s=''
        for x,y in strooi(i,2600,3,21,8,1.2,4):
            if R.random()<.55: s+=f'M{x:.1f},{y:.1f}l-2.600,-4.200M{x:.1f},{y:.1f}l-.3,-5.400M{x:.1f},{y:.1f}l2.400,-4.400'
        add(f'<path d="{s}" stroke="{"#24402f" if t=="2" else "#174a50"}" stroke-width="1" fill="none"/>')
        if t=='3':
            x,y=nat[i]
            for r,c in ((27,INKT),(25,CR),(22.5,'#2a78a0'),(17.5,INKT),(16.6,'#64b4c4'),(11.5,INKT),(10.6,'#bfe6dc'),(5.4,INKT),(4.5,'#fbf6de')): add(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r}" ry="{r*.72:.1f}" fill="{c}"/>')
            for a in range(7):
                a0=a*.898; q=[(x+(24-m*5)*math.cos(a0+m*.55),y+(24-m*5)*.72*math.sin(a0+m*.55)) for m in range(5)]; kwast(q,2.2,'m',CR)
    elif t=='C':
        r_=[]
        for x,y in strooi(i,5000,6,21,14.5,1.45,2):
            if abs(x-nat[i][0])<34 and -46<y-nat[i][1]<18: continue
            r_.append((x,y+4))
        for x,y in r_: huis(x,y,.86,['#34517a','#2a4060','#8f3a2b','#34517a'][R.randrange(4)])
    add('</g>')
def bomen():
    b=[]
    for i in range(33):
        t=T[i]['t']
        if t=='2': b+=[(x,y,1.0) for x,y in strooi(i,1500,12,27,21,1.0,9,8)]
        if t=='3': b+=[(x,y,.95) for x,y in strooi(i,1500,11,29,30,1.0,9,6) if math.hypot(x-nat[i][0],y-nat[i][1])>38]
    for x,y,s in sorted(b,key=lambda z:z[1]): den(x,y+4,s*R.uniform(.85,1.1))
# ---------- rivieren en wegen
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
q=4; L4=L[::q,::q]; D4=DB[::q,::q]; Dl4=DL[::q,::q]; h4,w4=L4.shape; ok=L4>=0; ids=-np.ones(L4.shape,int); ids[ok]=np.arange(ok.sum()); PT=np.argwhere(ok)
def route(kost,A,B):
    r=[];c=[];v=[]
    for dy,dx,w in((0,1,1),(1,0,1),(1,1,1.41),(1,-1,1.41)):
        a0,a1=max(0,-dx),w4-max(0,dx); a=ids[:h4-dy,a0:a1]; b=ids[dy:,a0+dx:a1+dx]; k=(a>=0)&(b>=0); r.append(a[k]);c.append(b[k]);v.append(w*(kost[:h4-dy,a0:a1][k]+kost[dy:,a0+dx:a1+dx][k])/2)
    M=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(len(PT),)*2).tocsr(); near=lambda p:np.argmin(((PT-np.array([p[1]*K/q,p[0]*K/q]))**2).sum(1)); s=near(A)
    _,pr=dijkstra(M,directed=False,indices=s,return_predecessors=True); k=near(B); l=[]
    while k>=0 and k!=s: l.append(PT[k]); k=pr[k]
    p=np.array(l+[PT[s]],float)[::-1,::-1]*q/K
    return np.stack([G1(p[:,j],2.2,mode='nearest') for j in(0,1)],1) if len(p)>8 else p
kr=1+9*np.clip(D4/7,0,1); kr=kr.copy()
def kust(dx,dy): p=np.argwhere(ok&(Dl4<3))[:,::-1]*q/K; return p[np.argmax((p[:,0]-846)*dx+(p[:,1]-488)*dy)]
riv=[route(kr,nat[i],kust(*d)) for i,d in {9:(1,.12),10:(-.6,1),11:(-1,.05),12:(.62,-1)}.items()]
riv=[p[(np.hypot(p[:,0]-nat[i][0],(p[:,1]-nat[i][1])*1.35)>23)] for p,i in zip(riv,(9,10,11,12))]
rm=Image.new('L',(W,H),0); D_=ImageDraw.Draw(rm)
for p in riv: D_.line([(x*K,y*K) for x,y in p],fill=255,width=6)
DR=DT(np.asarray(rm)==0)/K
SLm=np.full((H,W),99.)
yy_,xx_=np.mgrid[0:H,0:W]/K
for i in sl:
    for a,b in sl[i]: SLm=np.minimum(SLm,np.hypot(xx_-a,(yy_-b)*1.35))
NTm=np.full((H,W),99.)
for i,(a,b) in nat.items(): 
    if T[i]['t'] in '3FW': NTm=np.minimum(NTm,np.hypot(xx_-a,(yy_-b+3)*1.2))
rs=G(np.random.default_rng(4).normal(size=L4.shape),4)*9
kw=1.2+np.abs(rs)+6*(NTm[::q,::q]<28)+3*(D4<3)
for i in range(33):
    if T[i]['t']=='M': kw+=2.5*(L4==i)
wegen=[]
def dicht(a,b): 
    p,q_=sl[a] or [nat[a]],sl[b] or [nat[b]]; return min(((u,v) for u in p for v in q_),key=lambda z:math.dist(*z))
for i in range(33):
    for a,b in zip(sl[i],sl[i][1:]): wegen.append(route(kw,a,b))
bk=set()
for i in range(33):
    # elk vak met bouwplek hangt met twee wegen aan de buren
    for j in sorted((j for j in T[i]['n'] if sl[j] and sl[i]),key=lambda j:math.dist(*dicht(i,j)))[:2]:
        if (j,i) not in bk and (i,j) not in bk: bk.add((i,j)); wegen.append(route(kw,*dicht(i,j)))
for j in (9,10,11,12): 
    if (0,j) not in bk and (j,0) not in bk: wegen.append(route(kw,*dicht(0,j)))
def lijn(p,w,c,extra=''): add(f'<path d="{pad(p)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')
def grenzen():
    d=''.join(pad(p,1) for p in PAD); j='fill="none" stroke-linejoin="round"'
    add(f'<path d="{d}" {j} stroke="{INKT}" stroke-width="7.4"/><path d="{d}" {j} stroke="{CR}" stroke-width="2.9"/>')
    # stadsmuur
    p=PAD[0]; add(f'<path d="{pad(p,1)}" {j} stroke="{INKT}" stroke-width="10"/><path d="{pad(p,1)}" {j} stroke="#cdbfa2" stroke-width="7"/><path d="{pad(p,1)}" {j} stroke="{INKT}" stroke-width="7" stroke-dasharray="1.300 6"/><path d="{pad(p,1)}" {j} stroke="{INKT}" stroke-width="1"/>')
    for a in riv: lijn(a,10.5,INKT)
    for a in riv: lijn(a,7.6,'#2a78a0')
    for a in riv:
        for k,(j0,j1) in enumerate(zip(range(0,len(a)-9,9),range(12,len(a)+12,9))):
            b=a[j0:j1]
            if len(b)>5: kwast(b+np.array([[.9,.9]])*(1 if k%2 else -1),1.8,'m',CR)
def plek():
    for i in sl:
        for x,y in sl[i]:
            add(f'<g transform="translate({x:.1f},{y:.1f})"><ellipse cx="0" cy="2.600" rx="19" ry="14" fill="{INKT}"/><ellipse rx="18.500" ry="13.300" fill="{CR}" stroke="{INKT}" stroke-width="2"/><ellipse rx="14.600" ry="9.800" fill="none" stroke="#a83a26" stroke-width="1.700"/><path d="M-4.500,0H4.500M0,-3.400V3.400" stroke="#a83a26" stroke-width="1.700"/></g>')
BEEN,GRIJS='#efe6cd','#a9a68f'
def bot(a,b,w,kop=1.75):
    a,b=np.array(a,float),np.array(b,float); d=b-a; l=np.hypot(*d); d/=l; n=np.array([-d[1],d[0]]); t=np.linspace(0,1,41)
    k=w/2*(1+(kop-1)*(np.exp(-((t-.06)/.10)**2)+np.exp(-((t-.94)/.10)**2)))*np.sqrt(np.clip(np.minimum(t,1-t)/.035,0,1))
    P1=a+d*l*t[:,None]+n*k[:,None]; P2=a+d*l*t[:,None]-n*k[:,None]
    # deuk in het kopje, zoals een echt kootje
    v=pad(np.vstack([P1,P2[::-1]]),1); s=1 if n[1]+n[0]*.6>0 else -1; Q=P1 if s>0 else P2; M=a+d*l*t[:,None]+n*s*(k*.28)[:,None]
    add(f'<path d="{v}" fill="{BEEN}" stroke="{INKT}" stroke-width="3.6" stroke-linejoin="round"/><path d="{pad(np.vstack([Q,M[::-1]]),1)}" fill="{GRIJS}"/>')
    kwast([a+d*l*.16-n*s*w*.12,a+d*l*.30-n*s*w*.22,a+d*l*.46-n*s*w*.26],1.5,'b'); kwast([b-d*l*.13-n*s*w*.05,b-d*l*.24-n*s*w*.18],1.5,'b')
def nagel(a,b,w):
    a,b=np.array(a,float),np.array(b,float); d=b-a; n=np.array([-d[1],d[0]])/np.hypot(*d); q=np.vstack([bez([a+n*w*.62,a+d*.45+n*w*.36,b],8),bez([b,a+d*.5-n*w*.34,a-n*w*.62],8)])
    add(f'<path d="{pad(q,1)}" fill="{BEEN}" stroke="{INKT}" stroke-width="2.8" stroke-linejoin="round"/>'); kwast([a+d*.2,a+d*.7],1.3,'b')
def hand(pols,vingers,arm,w=20,duim=True):
    pols=np.array(pols,float); km=np.mean([v[0] for v in vingers[1:]],0); u=km-pols; Lh=np.hypot(*u); u/=Lh; n=np.array([-u[1],u[0]]); 
    if np.dot(n,np.array(vingers[-1][0])-np.array(vingers[0][0]))<0: n=-n
    for s_ in (-.62,.62): 
        e=pols-u*w*.55+n*s_*w; bot(np.array(arm)+n*s_*w*1.1,e,w*1.25,1.5)
    N_=len(vingers); st=[]
    for j,v in enumerate(vingers):   # middenhand
        k=np.array(v[0],float); s=pols+u*w*1.25+n*((j-(N_-1)/2)*w*.70); st.append(s); bot(s,k,w*.88,1.6)
    for r,(af,m) in enumerate(((.05,3),(.78,4))):   # handwortel, twee rijen
        for j in range(m):
            c=pols+u*w*af+n*((j-(m-1)/2)*w*.80); hk=math.degrees(math.atan2(n[1],n[0]))+(j*37%30-15)
            add(f'<g transform="translate({c[0]:.1f},{c[1]:.1f}) rotate({hk:.0f})"><ellipse rx="{w*.46:.1f}" ry="{w*.38:.1f}" fill="{BEEN}" stroke="{INKT}" stroke-width="3"/><path d="M{-w*.3:.1f},{w*.12:.1f}Q0,{w*.36:.1f} {w*.32:.1f},{w*.08:.1f}" fill="none" stroke="{GRIJS}" stroke-width="3"/></g>')
    for v in vingers:
        for m,(a,b) in enumerate(zip(v,v[1:])):
            if m==len(v)-2: nagel(a,b,w*.56)
            else: bot(a,b,w*(.80-.09*m),1.65)
def reus():
    add('<radialGradient id="don" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#0d0c12"/><stop offset="1" stop-color="#0d0c12" stop-opacity="0"/></radialGradient><ellipse cx="150" cy="380" rx="520" ry="620" fill="url(#don)"/>')
    add('<image href="/tmp/ribben.png" x="-104" y="404" width="448" height="576" transform="rotate(-4 120 420)"/>')
    add('<image href="/tmp/schedel.png" x="0" y="-22" width="486" height="486" transform="rotate(11 240 230)"/>')
def handen():
    hand((330,770),[[(372,694),(416,648),(452,633)],[(414,692),(462,650),(500,645),(517,658),(521,675)],[(430,722),(484,694),(526,696),(545,712),(548,730)],[(432,754),(488,740),(532,748),(552,766),(554,784)],[(422,784),(470,784),(508,795),(526,811),(528,826)]],(246,900),21)
    hand((1262,752),[[(1236,676),(1212,632),(1186,612)],[(1200,692),(1172,655),(1144,646),(1130,656),(1127,671)],[(1190,720),(1158,695),(1128,692),(1112,704),(1109,719)],[(1192,748),(1156,732),(1126,734),(1110,747),(1108,762)],[(1204,776),(1170,772),(1142,778),(1129,791),(1128,805)]],(1360,800),17)
def burcht():
    x,y=nat[0]; add(f'<image href="/tmp/kasteel.png" x="{x-37:.1f}" y="{y-53:.1f}" width="88" height="88"/>')
def eiland():
    kustrand()
    for i in sorted(range(33),key=lambda i:np.array(PAD[i])[:,1].mean()): veld(i,PAD[i])
    for p in wegen: lijn(p,5.2,INKT,'opacity=".85"')
    for p in wegen: lijn(p,3.1,'#ead7a8')
    grenzen(); bomen(); burcht(); plek()
