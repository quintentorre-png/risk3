# het bloesembos (Q koos dit 30-12), bomen over de grens; de twee kleine landen anders: bos.py 4 = oude boom, 5 = vuurtempel
import json,sys,math,numpy as np
from PIL import Image,ImageDraw as D
from scipy import ndimage as N
V=int(sys.argv[1]);R=np.random.default_rng(7)
d=json.load(open('data.json'));K=np.asarray(Image.open('kaal.png').convert('RGB')).copy();H=np.asarray(Image.open('hoog.png').convert('RGBA'))
ZONDER=K.copy();INK=np.array([20,14,26]);HH=H.copy()
def ruis(h,w,s,z):
    r=np.random.default_rng(z);return N.zoom(r.random((h//s+3,w//s+3)),s,order=1)[:h,:w]
def verf(l,trap):   # helderheid -> vlakke kleuren; donker blijft inkt
    o=np.zeros(l.shape+(3,));
    for g,k in trap:o[l>=g]=k
    return o
def tegel(naam,h,w,ox,oy,s=1.):
    t=Image.open(f'bron/px/{naam}.png').convert('RGB');t=t.resize((int(t.width*s),)*2,1);t=np.asarray(t)
    t=np.concatenate([t,t[:,::-1]],1);t=np.concatenate([t,t[::-1]],0);return np.take(np.take(t,np.arange(oy,oy+h),0,mode='wrap'),np.arange(ox,ox+w),1,mode='wrap')
def sprite(b,poly):
    c=H[b[1]:b[3],b[0]:b[2]].copy();m=Image.new('L',(b[2]-b[0],b[3]-b[1]));D.Draw(m).polygon(poly,fill=255);c[...,3]=np.minimum(c[...,3],np.asarray(m));return c
# bomen uit het erf van het bord zelf (oorsprong 3790,826; punten /4)
q4=lambda P:[(x/4,y/4) for x,y in P]
B0=(3790,826,4180,1006)
BOOM=sprite(B0,q4([(1070,130),(1190,60),(1320,30),(1450,70),(1540,230),(1540,390),(1440,440),(1370,420),(1335,470),(1345,640),(1270,650),(1290,560),(1285,430),(1230,360),(1160,345),(1100,330),(1115,270),(1070,220)]))[8:164,266:386]
KRUIN=sprite(B0,q4([(395,320),(470,190),(500,95),(650,60),(790,85),(890,180),(890,250),(760,232),(700,300),(665,345),(640,410),(560,430),(450,350)]))[14:110,98:224]
def bloei(s,tr,stam):
    s=s.copy();c=s[...,:3].astype(float);l=c@[.3,.59,.11];br=(c[...,0]>c[...,1]+6)&(l>30);o=verf(l,tr);s[...,:3]=np.where(br[...,None],np.clip(c*stam,0,255),o);return s
def plak(o,s,x,y,schaal,flip,m):
    im=Image.fromarray(s);im=im.resize((round(im.width*schaal),round(im.height*schaal)),1)
    if flip:im=im.transpose(0)
    a=np.asarray(im).astype(float);h,w=a.shape[:2];X,Y=round(x-w/2),round(y-h);hh,ww=o.shape[:2]
    x0,y0,x1,y1=max(X,0),max(Y,0),min(X+w,ww),min(Y+h,hh)
    if x1<=x0 or y1<=y0:return
    a=a[y0-Y:y1-Y,x0-X:x1-X];A=a[...,3:]/255;o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-A)+a[...,:3]*A
velden=[4,13,14,19,28,29];KLEIN=(14,29);VV=V;BOMEN=[];BIJ=[];ZUIL={14:[(-98,-112,122,0),(-10,-160,108,1),(88,-116,122,0),(112,-14,84,1)],29:[(-138,-122,122,0),(-52,-164,108,1),(40,-142,122,0),(112,-46,84,1)]}
BK=np.array([(150,52,98),(196,78,122),(226,116,150),(246,164,182),(253,208,212)]);ALLE=np.zeros(K.shape[:2],bool)
for z,i in enumerate(velden):
    V=2 if i not in KLEIN else {4:6,5:3,6:6}[VV]
    P=np.array(d['pad'][i])*2;x0,y0=P.min(0).astype(int)-30;x1,y1=P.max(0).astype(int)+30;h,w=y1-y0,x1-x0
    m=Image.new('L',(w,h));D.Draw(m).polygon([(a-x0,b-y0) for a,b in P],fill=1);m=np.asarray(m)>0
    diep=N.distance_transform_edt(m);yy,xx=np.mgrid[:h,:w].astype(float)
    SL=[(a*2-x0,b*2-y0) for a,b in d['sl'][str(i)]];fx,fy=min(((a*2-x0,b*2-y0) for a,b in d['fakkel']),key=lambda q:0 if 0<q[0]<w and 0<q[1]<h and m[int(q[1]),int(q[0])] else 9e9)
    fy+=40       # voet van de paal
    e=np.hypot(xx-fx,(yy-fy)/.6)
    rn=ruis(h,w,14,i);r2=ruis(h,w,5,i+50)
    vrij=lambda x,y,a,b:all(abs(x-p)>a or not -b*.55<y-q<b for p,q in SL) and not(abs(x-fx)<a*.95 and -b*.5<y-fy<b*1.0)
    if V==1:     # vuurbloemen: paarse heuvels met blauwe vlambloemen
        t=tegel('weide-g',h,w,0,[330,250,60,0,420,560][z],1.32).astype(float);l=t@[.3,.59,.11]
        o=verf(l,[(0,INK),(38,(74,42,104)),(72,(112,66,146)),(104,(146,92,178)),(132,(178,124,200)),(160,(214,170,222))])
        plek=ruis(h,w,85,i+31);g=D.Draw(im:=Image.fromarray(o.astype(np.uint8)));pl=[]
        for _ in range(int(m.sum()/38)):
            x,y=R.uniform(0,w),R.uniform(0,h)
            dicht=plek[int(y),int(x)]+rn[int(y),int(x)]*.12+max(0,1-e[int(y),int(x)]/240)*.2
            if dicht<.62 or diep[int(y),int(x)]<20 or not vrij(x,y,54,58) or any(abs(x-a)<17 and abs(y-b)<11 for a,b in pl):continue
            pl.append((x,y))
        for x,y in sorted(pl,key=lambda q:q[1]):
            s=R.uniform(1.15,1.75);k=R.uniform(-2,2)
            g.line([(x,y),(x,y+9*s)],fill=tuple(INK),width=3);g.line([(x-6*s,y+4*s),(x,y+9*s),(x+6*s,y+4*s)],fill=(36,92,92),width=3)
            v=lambda q:[(x+(a+k*(-b/14))*s,y+b*s) for a,b in q]
            g.polygon(v([(-7,-2),(-5,-9),(-3,-7),(0,-17),(3,-8),(6,-10),(7,-2),(3,3),(-3,3)]),fill=tuple(INK));
            g.polygon(v([(-4.6,-2),(-3.6,-6),(-2,-4.5),(0,-12.5),(2,-5),(4,-7),(4.6,-2),(2,1),(-2,1)]),fill=(86,206,240));g.polygon(v([(-1.8,-1),(0,-7),(1.8,-1)]),fill=(232,252,255))
        o=np.asarray(im).astype(float)
    if V in(2,6):     # toverbos: dicht bos in bloei, met een open plek voor vuur en bouwplekken
        t=tegel('weide-g',h,w,0,[330,250,60,0,420,560][z],1.32).astype(float);l=t@[.3,.59,.11];l=np.where((l>45)&(VV==6)&(V==6),l*.62+62,l)
        o=verf(l,[(0,INK),(38,(120,52,92)),(72,(166,84,122)),(110,(198,116,146)),(140,(222,150,170))])
        tr=[[(0,INK),(34,(150,52,98)),(92,(196,78,122)),(116,(226,116,150)),(138,(246,164,182)),(152,(253,208,212))],[(0,INK),(34,(132,42,92)),(92,(178,64,114)),(116,(208,96,138)),(138,(232,138,166)),(152,(246,184,196))]]
        if V==6 and VV==4:o=verf(l,[(0,INK),(38,(58,38,104)),(72,(84,58,142)),(110,(112,80,172)),(140,(140,104,194))])
        if V==2:
            for gy in np.arange(34,h+10,41):
                for gx in np.arange(0,w+20,66):
                    x=gx+(33 if int(gy/41)%2 else 0)+R.uniform(-14,14);y=gy+R.uniform(-9,9)
                    if not(0<x<w and 0<y<h) or diep[int(y),int(x)]<17:continue
                    if abs(x-fx)<96 and -60<y-fy<165:continue
                    BOMEN.append((x+x0,y+y0,i))
        g=D.Draw(im:=Image.fromarray(o.astype(np.uint8)))      # gevallen bloesem
        for _ in range(int(m.sum()/(900 if V==2 else 330 if VV==4 else 520))):
            x,y=R.uniform(0,w),R.uniform(0,h);c=BK[R.integers(2,5)] if V==2 or (VV==6 and R.random()<.5) else np.array([(206,196,234),(238,234,250),(255,255,255)])[R.integers(3)];q=R.uniform(3,5.5);g.ellipse([x-q-1.5,y-q*.6-1.5,x+q+1.5,y+q*.6+1.5],fill=(120,46,86) if V==2 or VV==6 else (60,40,100));g.ellipse([x-q,y-q*.6,x+q,y+q*.6],fill=tuple(int(v) for v in c))
        o=np.asarray(im).astype(float)
        if V==6:BIJ.append(('boom',fx+x0+(-66 if i==14 else -92),fy+y0+(-8 if i==14 else -34),i==29,2.15 if i==14 else 1.85))
    if V==3:     # vuurplein: stenen in kringen om het vuur
        e=np.hypot(xx-fx,(yy-fy)/.62)+(rn-.5)*5;th=np.arctan2((yy-fy)/.62,xx-fx);br=46;ring=((e-52)//br).astype(int)
        o=np.zeros((h,w,3));KL=np.array([(242,232,232),(230,216,220),(216,198,208),(236,222,218)]);BIJ.append(('zuilen',fx+x0,fy+y0,i,0))
        for r in range(-1,int(e.max()//br)+1):
            q=ring==r
            if not q.any():continue
            rm=52+br*(r+.5);n=max(8,round(2*math.pi*rm/86));a=((th/(2*math.pi)+(r*.382)%1)*n+(rn-.5)*.06*n/12);k=np.floor(a).astype(int)%n;u=a-np.floor(a);kk=np.random.default_rng(r*9+i+90).integers(0,4,n)
            c=KL[kk[k]].astype(float)
            if r>=0 and r%3==1:c=np.where((k%2==0)[...,None],np.array([176,72,116.]),np.array([206,106,144.]))
            bl=2*math.pi*rm/n;rand=np.minimum(np.minimum(u,1-u)*bl,np.minimum((e-52)%br,br-(e-52)%br)*(.62+.38*abs(np.cos(th))));rand=rand+(r2-.5)*3
            sch=(rand<8)&(yy>0)&(((e-52)%br>br/2)==(yy>fy));c=np.where(sch[...,None],c*.80,c);c=np.where((rand<3.0)[...,None],INK,c)
            o[q]=c[q]
        o[(e<52)]=(244,240,246);o[abs(e-52)<3]=INK
        scheur=(abs(ruis(h,w,46,i+9)-.5)<.006)&(rn>.62);o[scheur]=INK*2
        stip=np.random.default_rng(i).random((h,w))>.985;o[stip]*=.86
    # licht van het vuur in drie vlakke trappen, inkt blijft inkt
    l=o.mean(2);e=np.hypot((xx-fx)/74,(yy-fy)/44)+(rn-.5)*.3
    for gr,q in ((1.9,.14),(1.3,.26),(.8,.42)):
        t=(e<gr)&(l>44);k=o*(1-q)+np.array([120,214,255])*q*(.45+l[...,None]/260);o[t]=np.clip(k,0,255)[t]
    # inktrand met korte streepjes, zoals bij de buurvelden
    im=Image.fromarray(np.clip(o,0,255).astype(np.uint8));g=D.Draw(im);Q=P-[x0,y0];seg=np.roll(Q,-1,0)-Q;ln=np.hypot(*seg.T);c=np.r_[0,np.cumsum(ln)];s_=0
    while s_<c[-1]:
        k=min(np.searchsorted(c,s_,'right')-1,len(Q)-1);a_=Q[k]+seg[k]*((s_-c[k])/max(ln[k],1e-6));n_=np.array([-seg[k][1],seg[k][0]])/max(ln[k],1e-6);t_=a_+n_*20
        if not(0<=t_[1]<h and 0<=t_[0]<w and m[int(t_[1]),int(t_[0])]):n_=-n_
        L1=R.uniform(18,38);p_=a_+n_*L1+[R.uniform(-3,3),0];g.line([tuple(a_),tuple(p_)],fill=tuple(int(q) for q in INK),width=2 if L1>26 else 3);s_+=R.uniform(4,9)
    o=np.asarray(im).astype(float);o[(diep+(r2-.5)*4)<15]=INK
    bl=K[y0:y1,x0:x1].astype(int);cr=(bl[...,0]>bl[...,2]+18)&(bl[...,0]>90);uit=(diep>14)|((diep>2)&~N.binary_dilation(cr,iterations=1)&(diep<=14));sub=K[y0:y1,x0:x1]
    # bouwplekken blijven precies zoals ze zijn
    _heel=uit.copy();_oo=o.copy()
    goed=[q for q in SL if bl[int(q[1])+14,int(q[0])-22].min()>150 and bl[int(q[1])+14,int(q[0])-22,0]>bl[int(q[1])+14,int(q[0])-22,2]+18]
    for a,b in SL:
        if (a,b) not in goed:
            ga,gb=goed[0];q=((np.arange(-60,61)[None]/51)**2+((np.arange(-60,61)[:,None]-4)/43)**2)<1;u0=[int(gb)-60,int(ga)-60];u1=[int(b)-60,int(a)-60];sub[u1[0]:u1[0]+121,u1[1]:u1[1]+121][q]=sub[u0[0]:u0[0]+121,u0[1]:u0[1]+121][q];print('derde plek getekend',i)
    for a,b in SL:
        pl=((xx-a)/52)**2+((yy-b-5)/45)**2<1;uit=uit&~pl
        sch=(((xx-a)/57)**2+((yy-b-7)/49)**2<1)&~pl;o[sch]=INK
    _t=sub.astype(int);_g=(_t[...,2]>_t[...,0]+8);
    for a,b in SL:sub[_g&(((xx-a)/52)**2+((yy-b-5)/45)**2<1)]=(34,26,40)
    _q=ZONDER[y0:y1,x0:x1];_q[_heel]=np.clip(_oo,0,255).astype(np.uint8)[_heel]
    sub[uit]=np.clip(o,0,255).astype(np.uint8)[uit];ALLE[y0:y1,x0:x1]|=uit
    # grond onder de fakkel in kleur van het nieuwe land
    hs=HH[y0:y1,x0:x1];L_,_n=N.label(H[y0:y1,x0:x1,3]>30);id_=L_[max(0,int(fy-26)),int(fx)]
    if id_:
        t=L_==id_;poot=t&(abs(xx-fx)>7)&(yy>fy-14);hs[poot,3]=0;hs[t&(yy>fy-14)&(abs(xx-fx)<=7),:3]=(30,24,32)
V=VV
# ---- alles wat omhoog steekt, in de laag die boven de grenslijn ligt
tr=[[(0,INK),(34,(150,52,98)),(92,(196,78,122)),(116,(226,116,150)),(138,(246,164,182)),(152,(253,208,212))],[(0,INK),(34,(132,42,92)),(92,(178,64,114)),(116,(208,96,138)),(138,(232,138,166)),(152,(246,184,196))]]
S=[bloei(q,t_,(1.0,.8,.95)) for q in (BOOM,KRUIN) for t_ in tr]
LH,_=N.label(H[...,3]>30);ob=N.find_objects(LH);ONDER=np.array([0]+[q[0].stop for q in ob])
BOS=np.zeros(H.shape,np.uint8);VOET=np.zeros(H.shape[:2],np.int32)
def zet(a,x,y,vy=None):
    a=np.asarray(a);h,w=a.shape[:2];X,Y=round(x-w/2),round(y-h);c=(slice(Y,Y+h),slice(X,X+w));o=BOS[c].astype(float);A=a[...,3:]/255.;B=o[...,3:]/255.;u=A+B*(1-A)
    o[...,:3]=np.where(u>0,(a[...,:3]*A+o[...,:3]*B*(1-A))/np.maximum(u,1e-6),0);o[...,3:]=u*255;BOS[c]=o.round().astype(np.uint8);VOET[c][a[...,3]>40]=int(vy or y)
def maat(s_,k,flip):
    im=Image.fromarray(s_);im=im.resize((round(im.width*k),round(im.height*k)),1);return im.transpose(0) if flip else im
# wat vrij moet blijven: bouwplekken, vlammen, windstenen
VRIJ=[(a*2-50,b*2-42,a*2+50,b*2+48) for v in d['sl'].values() for a,b in v]+[(a*2-34,b*2-112,a*2+34,b*2+8) for a,b in d['fakkel']]+[(q['x']*2-36,q['y']*2-64,q['x']*2+36,q['y']*2+12) for q in d['voet'] if q['soort']=='steen']
landen=Image.new('I',(4804,2372),0);g_=D.Draw(landen)
for n,p in enumerate(d['pad']):g_.polygon([(a*2,b*2) for a,b in p],fill=n+1)
landen=np.asarray(landen);schaduw=np.zeros(K.shape[:2],bool);TA=[]
R=np.random.default_rng(23)
BOMEN=[]
for i in velden:      # eigen toeval, zodat het bos in beide ontwerpen gelijk is
    if i in KLEIN:continue
    q=(landen==i+1);t0=N.distance_transform_edt(q[::2,::2])*2;ys,xs=np.where(q);fx,fy=min(((a*2,b*2+40) for a,b in d['fakkel']),key=lambda c:0 if q[int(c[1])-40,int(c[0])] else 1)
    for j,gy in enumerate(np.arange(ys.min()+4,ys.max(),41)):
        for gx in np.arange(xs.min(),xs.max()+20,66):
            x=gx+33*(j%2)+R.uniform(-14,14);y=gy+R.uniform(-9,9)
            if not q[int(y),int(x)] or t0[int(y)//2,int(x)//2]<17 or (abs(x-fx)<96 and -60<y-fy<165):continue
            BOMEN.append((x,y,i))
for x,y,i in BOMEN:
    kies=[(0,R.uniform(.98,1.16)),(1,R.uniform(.98,1.16)),(2,R.uniform(.86,1.05)),(3,R.uniform(.86,1.05))];k,f=kies[R.integers(2) if R.random()<.6 else R.integers(2,4)];fl=R.random()<.5
    for poging in range(3):
        b,h_=S[k].shape[1]*f,S[k].shape[0]*f
        vak=(x-b*.46,y-h_,x+b*.46,y)
        if not any(vak[0]<q[2] and vak[2]>q[0] and vak[1]<q[3] and vak[3]>q[1] for q in VRIJ):break
        k,f=(2+k%2),[.8,.62][min(poging,1)]     # past hij niet, dan een struik
    else:continue
    rij=max(q[1]*2 for q in d['sl'][str(i)])
    if y>rij+60 and k>1 and R.random()<.5:continue        # minder struiken voor de bouwplekken
    over=landen[max(0,int(y-h_*.8)),int(x)]!=i+1
    if VV==6 and any((landen[int(max(0,vak[1])):int(y),int(max(0,vak[0])):int(vak[2])]==n+1).any() for n in KLEIN):continue      # het kleine land blijft vrij
    if over and R.random()<.24:continue        # laat hier en daar de grens zien
    TA.append((y,x,k,f,fl))
yy,xx=np.mgrid[:200,:200]
for y,x,k,f,fl in sorted(TA):
    Y,X=int(y),int(x);c=(slice(Y-14,Y+14),slice(X-46,X+58));e=((np.mgrid[-14:14,-46:58][0])/11.)**2+((np.mgrid[-14:14,-46:58][1]-8)/46.)**2<1
    v=K[c];e&=(landen[c]==landen[Y,X])&(v.mean(2)>60);v[e]=(v[e]*.62).astype(np.uint8);zet(maat(S[k],f,fl),x,y)
def oude_boom(x,y,flip,k):      # een boom van het erf, veel groter en daarna weer scherp gemaakt
    q=Image.fromarray(BOOM);w_,h_=round(q.width*k),round(q.height*k);q=np.asarray(q.resize((w_,h_),3)).copy()
    q[...,3]=np.where(N.gaussian_filter(q[...,3].astype(float),1.4)>120,255,0);r=np.random.default_rng(5)
    c=q[...,:3].astype(float);l=N.gaussian_filter(c@[.3,.59,.11],.8)*1.03;br=N.gaussian_filter(((c[...,0]>c[...,1]+4)&(l>26)).astype(float),1)>.5
    gy,gx=np.mgrid[:h_,:w_];l2=l+(N.zoom(r.random((h_//5+3,w_//5+3)),5,order=1)[:h_,:w_]-.5)*16+(.42-gy/h_)*26-(gx/w_-.5)*16*(-1 if flip else 1)
    o=verf(np.where(l<44,0,l2),[(0,INK),(34,(112,92,170)),(84,(158,142,206)),(106,(200,190,232)),(128,(234,230,248)),(148,(255,255,255))])
    st=verf(l,[(0,INK),(30,(92,52,52)),(62,(134,82,72)),(92,(172,114,92))]);o=np.where(br[...,None],st,o)
    # wat streepjes blad, zodat grote vlakken niet leeg zijn
    im=Image.fromarray(np.dstack([o,q[...,3]]).astype(np.uint8));g=D.Draw(im)
    for _ in range(230):
        X,Y=r.integers(8,w_-8),r.integers(8,int(h_*.62))
        if q[Y,X,3] and not br[Y,X] and l[Y,X]>60:g.arc([X-5,Y-4,X+5,Y+4],r.integers(150,210),r.integers(300,360),fill=tuple(int(v) for v in INK)+(255,),width=2)
    if flip:im=im.transpose(0)
    e=(np.mgrid[-24:28,-60:130][0]/17.)**2+((np.mgrid[-24:28,-60:130][1]-34)/90.)**2<1;c=(slice(int(y)-24,int(y)+28),slice(int(x)-60,int(x)+130));v=K[c];e&=landen[c]==landen[int(y)-4,int(x)];v[e]=(v[e]*.62).astype(np.uint8)
    zet(im,x,y)
def zuil(x,y,h,kapot):
    W_=74;im=Image.new('RGBA',(W_,h+34),(0,0,0,0));g=D.Draw(im);I_=tuple(int(q) for q in INK)+(255,);cx=W_/2;b=h+24;r_=18
    g.rounded_rectangle([cx-31,b-13,cx+31,b+8],5,fill=I_);g.rounded_rectangle([cx-27,b-9,cx+27,b+4],3,fill=(216,198,208,255));g.rectangle([cx-27,b-9,cx+6,b-4],fill=(246,238,236,255))
    top=20 if kapot else 16
    pol=[(cx-r_,b-10),(cx-r_,top+(16 if kapot else 0)),(cx-8,top+4 if kapot else top),(cx+2,top+(18 if kapot else 0)),(cx+r_,top-2 if kapot else top),(cx+r_,b-10)]
    g.polygon(pol,fill=(232,218,222,255));g.polygon([(cx+4,b-10),(cx+4,top+(16 if kapot else 0)),(cx+r_,top),(cx+r_,b-10)],fill=(180,152,176,255));g.rectangle([cx-r_,top+20,cx-10,b-10],fill=(252,246,242,255))
    for q in (-9,0,9):g.line([(cx+q,top+22),(cx+q,b-14)],fill=(112,82,112,255),width=2)
    g.line(pol+[pol[0]],fill=I_,width=5,joint='curve')
    if not kapot:g.rounded_rectangle([cx-29,2,cx+29,22],4,fill=I_);g.rounded_rectangle([cx-25,6,cx+25,18],2,fill=(216,198,208,255));g.rectangle([cx-25,6,cx+4,11],fill=(252,246,242,255))
    e=(np.mgrid[-14:14,-40:70][0]/11.)**2+((np.mgrid[-14:14,-40:70][1]-14)/48.)**2<1;c=(slice(int(y)-14,int(y)+14),slice(int(x)-40,int(x)+70));v=K[c];e&=landen[c]==landen[int(y),int(x)];v[e]=(v[e]*.6).astype(np.uint8)
    a=np.asarray(im);h_,w_=a.shape[:2];sc=np.random.default_rng(int(x*7+y)).random((2,h_//7+3,w_//7+3));dv=[N.zoom(q,7,order=1)[:h_,:w_]*5-2.5 for q in sc];gy,gx=np.mgrid[:h_,:w_];a=np.stack([N.map_coordinates(a[...,k],[gy+dv[0],gx+dv[1]],order=1) for k in range(4)],-1)
    im=Image.fromarray(a).resize((round(w_*.86),round(h_*.86)),1);zet(im,x,y+10)
for q in BIJ:
    if q[0]=='boom':oude_boom(*q[1:])
    else:
        X,Y,i=q[1:4]
        for dx,dy,h_,kp in ZUIL[i]:zuil(X+dx,Y+dy,h_,kp)
voor=(BOS[...,3]>0)&((LH==0)|(ONDER[LH]<VOET));A=BOS[...,3:]/255.;B=HH[...,3:]/255.
boven=np.where(voor[...,None],BOS,HH).astype(float);onder=np.where(voor[...,None],HH,BOS).astype(float);A=boven[...,3:]/255;B=onder[...,3:]/255;u=A+B*(1-A)
HH=np.concatenate([np.where(u>0,(boven[...,:3]*A+onder[...,:3]*B*(1-A))/np.maximum(u,1e-6),0),u*255],-1).round().astype(np.uint8)
# net als de erven staan de bomen ook in de grond zelf: het beginscherm toont alleen die laag
_a=np.where(voor[...,None],BOS[...,3:],0)/255.;K=(K*(1-_a)+BOS[...,:3]*_a).round().astype(np.uint8);ZONDER=(ZONDER*(1-_a)+BOS[...,:3]*_a).round().astype(np.uint8)
Image.fromarray(K).save(f'k{V}.png');Image.fromarray(HH).save(f'h{V}.png')
z=Image.fromarray(K).convert('RGBA');z.alpha_composite(Image.fromarray(HH));z.convert('RGB').save(f'b{V}.png',compress_level=1)
Image.fromarray(ZONDER).save(f'zonder{V}.png')
za=HH.astype(float)
for q in d['voet']:
    if q['soort']!='hoeve':continue
    x0,x1,y0,y1=[int(v*2) for v in (q['x']-112,q['x']+112,q['y']-34,q['y']+10)];c=za[y0:y1,x0:x1];c[...,3]*=np.linspace(1.15,-.15,y1-y0).clip(0,1)[:,None]
Image.fromarray(za.clip(0,255).astype(np.uint8)).resize((3200,1580),1).save(f'z{V}.webp',quality=86)
def vlam(z):
    for n,(x,y) in enumerate(d['fakkel']):z.alpha_composite(Image.open(f'vlam/vlam{n%4}.webp').convert('RGBA'),(round((x-22)*2),round((y-59.5)*2)))
vlam(z);z=z.convert('RGB');z.save(f'v{V}.png',compress_level=1);z.crop((1500,440,2700,1140)).save(f'd{V}.png');Image.fromarray(K).resize((3603,1779),1).save(f'k{V}.webp',quality=90);Image.fromarray(HH).resize((3603,1779),1).save(f'h{V}.webp',quality=90);z.crop((480,120,4324,2252)).resize((2600,1442),1).save(f'pagina/bord-{V}.webp',quality=86);z.resize((1900,938),1).save(f'o{V}.jpg',quality=88)

if V==6:        # wat het spel verder nodig heeft: de voeten van de witte bomen en elke boom los (voor het beginscherm)
    dd=json.load(open('data.json'));dd['voet']=[q for q in dd['voet'] if q['soort']!='boom'];dd['bomen']=[]
    for n,q in enumerate(BIJ):
        x,y,fl,k=q[1:];dd['voet'].append(dict(soort='boom',vak=14 if x>2400 else 29,x=round(x/2,1),y=round(y/2-3,1),rx=15,ry=6))
        dd['bomen'].append([4,round(x/2,1),round(y/2,1),round(BOOM.shape[1]*k/2,1),int(fl)])
    for y,x,k,f,fl in sorted(TA):dd['bomen'].append([int(k),round(float(x)/2,1),round(float(y)/2,1),round(S[k].shape[1]*f/2,1),int(fl)])
    json.dump(dd,open('data-nieuw.json','w'))
    BOS[:]=0;VOET[:]=0;x,y,fl,k=BIJ[0][1:];oude_boom(400,500,False,2.15);w=Image.fromarray(BOS[:520,:800]);w=w.crop(w.getbbox())
    los=[Image.fromarray(q).crop(Image.fromarray(q).getbbox()) for q in S]+[w];vel=Image.new('RGBA',(sum(q.width+6 for q in los),max(q.height for q in los)));X=0;maten=[]
    for q in los:vel.paste(q,(X,0));maten.append([X,0,q.width,q.height]);X+=q.width+6
    vel.save('bomen.png');json.dump(maten,open('bomen.json','w'));print(len(dd['bomen']),'bomen',maten)
