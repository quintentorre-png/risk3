import numpy as np, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
from state import *
S=300; X0,Y0=6.5,4.9; WW,HH=int(2*X0*S),int(2*Y0*S)
rng=np.random.RandomState(7)
def noise(h,w,s,seed=None):
    r=np.random.RandomState(seed); k=max(1,s/4)
    a=r.randn(int(h/k)+9,int(w/k)+9); a=nd.gaussian_filter(a,min(s,4)/1.0 if s<4 else 4); a/=a.std()
    im=Image.fromarray(a.astype('f4')).resize((int(a.shape[1]*k),int(a.shape[0]*k)),3)
    return np.asarray(im)[:h,:w]
def F(n,s): return ImageFont.truetype(f'tex/{n}.ttf',s)
def px(x,y): return ((x+X0)*S,(Y0-y)*S)
def stamp(m,s=0,thr=.0,wear=1):
    """inktstempel: rafelige rand en vlekkerige dekking"""
    h,w=m.shape; m=nd.gaussian_filter(m.astype('f4'),1.4)+.13*noise(h,w,3,s+1)*(m>0.01)
    a=np.clip((m-.5)*6+.5,0,1); hol=np.clip((noise(h,w,5,s+2)+.9*noise(h,w,40,s+3)-1.75)*2,0,1)*wear
    return a*(1-.75*hol)
def cloth():
    lab=Image.new('L',(WW,HH),0); d=ImageDraw.Draw(lab)
    for i in range(33): d.polygon([px(*p) for p in ring(i)],fill=i+1)
    L=np.asarray(lab)
    col={0:(52,100,168),1:(182,54,104),2:(82,126,52),3:(204,104,26),4:(64,55,50),-1:(178,154,112)}
    base=np.array([150,128,92],'f4')
    A=np.ones((HH,WW,3),'f4')*base*(1+.06*noise(HH,WW,120,1)+.05*noise(HH,WW,14,2))[...,None]
    n1,n2,n3=noise(HH,WW,60,3),noise(HH,WW,9,4),noise(HH,WW,180,5)
    dist=np.zeros((HH,WW),'f4')
    for i in range(33):
        ys,xs=np.where(L==i+1); y0,y1,x0,x1=max(ys.min()-4,0),ys.max()+5,max(xs.min()-4,0),xs.max()+5
        M=L[y0:y1,x0:x1]==i+1; ds=nd.distance_transform_edt(M); dist[y0:y1,x0:x1]+=ds
        c=np.array(col[own[i]],'f4')
        if T[i]['t']=='D' and own[i]==-1: c=np.array([198,166,104],'f4')
        c=c*(1+rng.uniform(-.09,.09))
        v=1+.19*n1[y0:y1,x0:x1]+.07*n2[y0:y1,x0:x1]
        v*=1-.42*np.exp(-ds/13)                       # verf trekt naar de naad
        P=c*v[...,None]
        sl=np.clip((n2[y0:y1,x0:x1]*.7+n1[y0:y1,x0:x1]+n3[y0:y1,x0:x1]*.6-2.0)*.6,0,.45)  # kale plekken
        P=P*(1-sl[...,None])+np.array([170,146,106])*sl[...,None]
        A[y0:y1,x0:x1]=np.where(M[...,None],P,A[y0:y1,x0:x1])
    # weefsel
    wv=nd.gaussian_filter(np.random.RandomState(8).randn(HH,WW),(0.6,9))+nd.gaussian_filter(np.random.RandomState(9).randn(HH,WW),(9,.6)); wv/=wv.std()
    A*=(1+.085*wv)[...,None]
    # vouwen
    H=np.zeros((HH,WW),'f4')
    yy,xx=np.mgrid[0:HH,0:WW].astype('f4')
    for q in (.2,.4,.6,.8):
        dd=np.abs(xx-WW*q+4*n3); H-=.028*np.exp(-dd/16)*(1 if q in(.2,.6) else -1); A*=(1-.20*np.exp(-(dd/5)**2)*(1+.4*n2.clip(-1,1)))[...,None]; A+=(14*np.exp(-((dd-9)/6)**2))[...,None]
    for q in (.333,.666):
        dd=np.abs(yy-HH*q+4*n1); H+=.026*np.exp(-dd/16); A*=(1-.20*np.exp(-(dd/5)**2)*(1+.4*n2.clip(-1,1)))[...,None]
    # vlekken: wijnkring, bloed, was, brandgat
    def ringv(x,y,r,w,k,c):
        X,Y=px(x,y); rr=np.hypot(xx-X,yy-Y)+3*n2; m=np.exp(-((rr-r*S)/w)**2)*k+(rr<r*S)*k*.25
        A[:]=A*(1-m[...,None])+np.array(c)*m[...,None]
    ringv(-2.0,.9,.52,9,.5,(60,18,14)); ringv(3.3,-1.75,.6,8,.38,(52,30,16)); ringv(5.6,3.6,.7,60,.55,(26,16,10)); ringv(-5.7,-3.7,.7,70,.5,(40,14,10))
    for x,y,r in ((-3.2,2.05,.10),(-3.0,1.95,.05),(-3.35,1.86,.035),(1.1,-.55,.06),(1.2,-.66,.03)): ringv(x,y,r,14,.7,(66,10,8))
    # inkt
    I=Image.new('L',(WW,HH),0); d=ImageDraw.Draw(I)
    def ln(p,w): d.line([px(*q) for q in p],fill=255,width=w,joint='curve')
    R=np.random.RandomState(3)
    ed=rawedges()
    for i,t in enumerate(T):
        # streepjes tussen de plekken binnen een veld
        for a,b,c,e in re.findall(r'M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)',t.get('in') or ''):
            a,b,c,e=[float(v)/100 for v in(a,b,c,e)]
            for u in np.linspace(.02,.9,5): 
                p=warp(a+(c-a)*u,-(b+(e-b)*u)); q=warp(a+(c-a)*(u+.09),-(b+(e-b)*(u+.09))); ln([p,q],4)
    st=set((a,b) for a,b in stad)
    for n,(i,k,x,y) in enumerate(slots):
        # open plek: ring met leeg huis
        r=.265; X,Y=px(x,y+.02)
        N=14
        for j in range(N):
            a0=360/N*j+R.uniform(-2,2); d.arc([X-r*S,Y-r*S,X+r*S,Y+r*S],a0,a0+18,fill=255,width=15)
        h=.125*S; pts=[(X-h,Y+h*.95),(X-h,Y-h*.15),(X-h*1.35,Y-h*.15),(X,Y-h*1.35),(X+h*1.35,Y-h*.15),(X+h,Y-h*.15),(X+h,Y+h*.95),(X-h,Y+h*.95)]
        pts=[(a+R.uniform(-1.5,1.5),b+R.uniform(-1.5,1.5)) for a,b in pts]; pts[-1]=pts[0]
        d.line(pts+[pts[1]],fill=255,width=15,joint='curve')
    for i,t in enumerate(T):
        c=[(a/100,-b/100) for a,b in t.get('cel',[])]
        if t['t']=='D':
            lx,ly=t['x']/100,-t['y']/100
            M=L==i+1; pts=0
            for _ in range(400):
                x=lx+R.uniform(-1,1);y=ly+R.uniform(-.9,.9); X,Y=px(x,y)
                if not(0<X<WW and 0<Y<HH) or not M[int(Y),int(X)] or dist[int(Y),int(X)]<62: continue
                if any(math.hypot(x-a,(y-b)*1.6)<.36 for a,b in done) if pts else False: continue
                if not pts: done=[]
                done.append((x,y)); pts+=1; w=R.uniform(.13,.2)
                ln([(x+u*w,y+.055*math.cos(u*1.9)) for u in np.linspace(-1,1,12)],7)
                ln([(x+u*w*.55+.03,y-.05+.03*math.cos(u*1.9)) for u in np.linspace(-1,1,8)],5)
        if t['t']=='F':
            x,y=c[0]
            for j in range(7):
                v=-.3+j*.1; w=.36*math.sqrt(max(0,1-(v/.42)**2)); ln([(x+u,y+v+.012*math.sin(u*20+j)) for u in np.linspace(-w,w,10)],5)
        if t['t']=='M':
            x,y=c[0]
            for j in range(34):
                a=j/34*6.283; r0=.36; ln([(x+math.cos(a)*r0,y+math.sin(a)*r0),(x+math.cos(a)*(r0+.05+.05*(j%2)),y+math.sin(a)*(r0+.05+.05*(j%2)))],6)
        if t['t']=='3':
            x,y=c[t['bron']]
            for j in range(22):
                a=j/22*6.283; ln([(x+math.cos(a)*.31,y+math.sin(a)*.31),(x+math.cos(a)*(.37+.05*(j%2)),y+math.sin(a)*(.37+.05*(j%2)))],7)
        if t['t']=='W':
            x,y=c[0]; X,Y=px(x,y+.06); d.ellipse([X-.3*S,Y-.2*S,X+.3*S,Y+.28*S],fill=255)
            for j in range(26):
                a=j/26*6.283; q=.40+.05*(j%3); ln([(x+math.cos(a)*.25,y+.04+math.sin(a)*.25),(x+math.cos(a)*q,y+.02+math.sin(a)*q*.98)],7)
    # kroon bij de hoofdstad
    for sx in(-1.02,1.02): pass
    ink=stamp(np.asarray(I)/255.,30,wear=.6)
    dk=(L==1)[...,None]; A=A*(1-.95*ink[...,None])+np.where(dk,np.array([196,172,128]),np.array([10,8,7]))*.95*ink[...,None]
    # rafelrand
    e=np.minimum(np.minimum(xx,WW-xx),np.minimum(yy-(Y0-4.40)*S,(Y0+4.27)*S-yy))-10+9*n1+4*n2+26*np.minimum(0,noise(HH,WW,90,77)+1.2)
    al=np.clip(e/2,0,1); A*=(1-.55*np.exp(-np.maximum(e,0)/45))[...,None]
    Image.fromarray(np.dstack([A.clip(0,255),al*255]).astype('u1')).save('tex/doek.png',compress_level=1)
    seam=np.where(L>0,np.exp(-dist/11),0)
    H+=.010*n3+.006*n1-.012*seam
    np.save('tex/H.npy',H[::4,::4].astype('f4'))
    b=(128+22*wv-60*seam+10*n2-10*ink).clip(0,255); Image.fromarray(b.astype('u1')).save('tex/doek_b.png',compress_level=1)

# ---------- speelkaarten
def paper(w,h,s,c=(186,142,84)):
    yy,xx=np.mgrid[0:h,0:w]; e=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))
    A=np.ones((h,w,3),'f4')*np.array(c)*(1+.07*noise(h,w,70,s)+.05*noise(h,w,7,s+1)+.03*noise(h,w,1.2,s+2))[...,None]
    fib=nd.gaussian_filter(np.random.RandomState(s).randn(h,w),(.7,7)); A*=(1+.05*fib/fib.std())[...,None]
    A*=(1-.55*np.exp(-e/14*(1+.3*noise(h,w,20,s+3)).clip(.3)))[...,None]
    for _ in range(5):   # krassen en kreuken
        r=np.random.RandomState(s+50+_); a=r.uniform(0,3.14); p=r.uniform(.1,.9)*w; q=r.uniform(.1,.9)*h
        dd=np.abs((xx-p)*math.sin(a)-(yy-q)*math.cos(a)+2*noise(h,w,30,s+60+_)); L=np.exp(-(((xx-p)*math.cos(a)+(yy-q)*math.sin(a))/(h*.25))**2)
        A*=(1-.22*np.exp(-(dd/1.6)**2)*L)[...,None]; A+=(16*np.exp(-((dd-4)/2)**2)*L)[...,None]
    return A
def ill(n):
    im=np.asarray(Image.open(f'ill_{n}.png').convert('L')).astype('f4'); return im
def lino(a,z):
    """pixelbeeld wordt een gutsafdruk: zacht vergroten en hard afknijpen"""
    im=Image.fromarray(a.clip(0,255).astype('u1')); im=im.resize((int(im.width*z),int(im.height*z)),1)
    b=nd.gaussian_filter(np.asarray(im).astype('f4')/255,z*.42); return np.clip((.5-b)*7+.5,0,1)
def wrap(d,t,f,w):
    out=[];l=''
    for q in t.split():
        if d.textlength((l+' '+q).strip(),font=f)>w: out.append(l);l=q
        else: l=(l+' '+q).strip()
    return out+[l]
KA=[('bom','De bom',1,'Na de beurt van de eigenaar gaat hier alles dood op 1 leger na.'),('kolonisten','Kolonisten',1,'Bouw een stad en plaats er 2 legers.'),('opmars','Opmars',0,'Plaats 3 legers en verplaats met 10 beweging.'),('heer','De Heer',1,'Val 2 keer achter elkaar aan.'),('oogst','Oogst',0,'Plaats 1 leger op elke boerderij die je hebt.')]
def cards():
    w,h=600,860
    for n,(id,naam,kost,tx) in enumerate(KA):
        A=paper(w,h,100+n*7); I=Image.new('L',(w,h),0); d=ImageDraw.Draw(I)
        # dubbele met de hand getrokken rand
        R=np.random.RandomState(n)
        for m,q in((22,9),(38,4)):
            p=[]; 
            for a,b in((m,m),(w-m,m),(w-m,h-m),(m,h-m)): p.append((a+R.uniform(-3,3),b+R.uniform(-3,3)))
            d.line(p+[p[0],p[1]],fill=255,width=q)
        f=F('londrina-solid-900',92 if len(naam)<9 else 82)
        t=naam.upper(); d.text((62,94),t,font=f,fill=255,anchor='lm')
        d.line([(38,152),(w-38,150)],fill=255,width=6)
        # plaatje
        P=np.zeros((h,w),'f4'); bx,by,bw,bh=44,158,w-88,400
        if id=='bom':
            a=lino(ill('bom')[22:202,66:226],1.72)
            v=lino(ill('dorp')[146:243,54:235],2.35)
            yy,xx=np.mgrid[0:bh,0:bw]; an=np.arctan2(yy-165,xx-252); rr=np.hypot(yy-165,xx-252)
            can=((np.sin(an*23+np.sin(an*5)*1.2)>.25)&(rr>150+16*np.sin(an*11))).astype('f4')
            def zet(im,x,y,vol):
                q=np.zeros((bh,bw)); H2=min(im.shape[0],bh-max(y,0)); W2=min(im.shape[1],bw-x); o=max(-y,0); H2=min(im.shape[0]-o,bh-max(y,0)); q[max(y,0):max(y,0)+H2,x:x+W2]=im[o:o+H2,:W2]
                if vol=='vol': m=nd.binary_fill_holes(nd.binary_dilation(q>.5,iterations=8))
                else: m=nd.binary_dilation(np.cumsum(q>.5,0)>0,iterations=7)
                return np.where(m,q,can)
            hw=v.shape[1]//2; vy=bh-v.shape[0]
            can=zet(v[:,:hw-18],0,vy,'k'); can=zet(v[:,hw+18:],bw-(v.shape[1]-hw-18),vy,'k')
            can=zet(a,112,2,'vol')
            for _ in range(16):
                x=R.uniform(150,360); y=R.uniform(345,395); l=R.uniform(15,50); yi=int(y); can[yi:yi+5,int(x):int(x+l)]=1
        else:
            cr={'kolonisten':(44,218,24,264),'opmars':(14,236,22,264),'heer':(0,206,37,251),'oogst':(8,246,26,262)}[id]
            a=ill(id)[cr[0]:cr[1],cr[2]:cr[3]]
            if id=='opmars': a=a*1.25
            z=min(bw/a.shape[1],bh/a.shape[0]) if id!='heer' else bw/a.shape[1]
            b=lino(a,z)[:bh,:bw]; can=np.zeros((bh,bw),'f4'); oy=(bh-b.shape[0])//2 if id!='heer' else bh-b.shape[0]; ox=(bw-b.shape[1])//2; can[oy:oy+b.shape[0],ox:ox+b.shape[1]]=b
            if id in('kolonisten','oogst'):   # gutsstreepjes in de lege lucht
                g=ImageDraw.Draw(gi:=Image.new('L',(bw,bh),0))
                for _ in range(90):
                    x,y=R.uniform(0,bw),R.uniform(0,bh*.98); l=R.uniform(20,70); g.line([(x,y),(x+l,y+R.uniform(-2,2))],fill=255,width=4)
                far=nd.distance_transform_edt(~nd.binary_fill_holes(nd.binary_closing(np.pad(can,40)>.5,iterations=12)))[40:-40,40:-40]
                can=np.maximum(can,np.asarray(gi)/255.*(far>16))
        P[by:by+bh,bx:bx+bw]=can
        d.line([(38,566),(w-38,568)],fill=255,width=6)
        ff=F('londrina-solid-400',53); L=wrap(d,tx,ff,w-120); y=584+(232-len(L)*55)/2
        if len(L)>4: ff=F('londrina-solid-400',47); L=wrap(d,tx,ff,w-110); y=580+(232-len(L)*49)/2
        for q in L: d.text((w/2,y),q,font=ff,fill=255,anchor='ma'); y+=ff.size*1.04
        ink=np.maximum(stamp(np.asarray(I)/255.,200+n*9,wear=.12),stamp(P,204+n*9,wear=.5))
        A=A*(1-.95*ink[...,None])+np.array([17,11,8])*.95*ink[...,None]
        # kosten: manasteen als blauwgroene stempel
        K=Image.new('L',(w,h),0); k=ImageDraw.Draw(K); cx,cy=w-96,94
        k.polygon([(cx,cy-52),(cx+38,cy-18),(cx+30,cy+34),(cx,cy+52),(cx-30,cy+34),(cx-38,cy-18)],fill=255)
        ks=stamp(np.asarray(K)/255.,7+n,wear=.4); c=np.array([18,104,96] if kost else [70,54,38]); A=A*(1-ks[...,None])+c*ks[...,None]
        K=Image.new('L',(w,h),0); ImageDraw.Draw(K).text((cx,cy+1),str(kost),font=F('londrina-solid-900',72),fill=255,anchor='mm')
        ks=stamp(np.asarray(K)/255.,9+n,wear=0); A=A*(1-ks[...,None])+np.array([236,214,168])*ks[...,None]
        al=Image.new('L',(w,h),0); ImageDraw.Draw(al).rounded_rectangle([5,5,w-6,h-6],26,fill=255); al=np.asarray(al)/255.+.12*noise(h,w,8,n); al=np.clip((nd.gaussian_filter(al,1.5)-.5)*4+.5,0,1)
        Image.fromarray(np.dstack([A.clip(0,255),al*255]).astype('u1')).save(f'tex/kaart_{id}.png')
# ---------- letters op losse stukjes
def label(name,w,h,lines,c,ink=(17,11,8),s=5,wear=.12):
    A=paper(w,h,s,c); I=Image.new('L',(w,h),0); d=ImageDraw.Draw(I)
    for (x,y,t,fn,sz,an) in lines: d.text((x,y),t,font=F(fn,sz),fill=255,anchor=an)
    k=stamp(np.asarray(I)/255.,s,wear=wear)[...,None]; A=A*(1-k)+np.array(ink)*k; Image.fromarray(A.clip(0,255).astype('u1')).save(f'tex/{name}.png')
def small():
    B,M='londrina-solid-900','londrina-solid-400'
    for n in range(1,10):
        label(f'n{n}',200,200,[(100,103,str(n),B,176,'mm')],(214,190,146),s=300+n)
    Z=[('hoofdstad','niemand'),('meeste steden','jij'),('missies','jij'),('continent','groen'),('terrein','oranje'),('varia','niemand')]
    L=[]
    w,h=900,1320
    for i,(a,b) in enumerate(Z):
        x=w*(.265+.47*(i%2)); y=h*(.318*(i//2)+.264); L+=[(x,y,a,B if b=='jij' else M,76,'mm'),(x,y+62,b,B if b=='jij' else M,64,'mm')]
    label('zegelstrook',w,h,L,(150,112,66),s=400)
    L=[]
    for i,(a,b) in enumerate(Z):
        x=1800*(i+.5)/6; f=B if b=='jij' else M; L+=[(x,300,a.replace('meeste ',''),f,64,'mm'),(x,362,b,f,56,'mm')]
    label('zegelrij',1800,430,L,(150,112,66),s=430)
    label('ronde',900,190,[(450,95,'RONDE 5 VAN 8',B,138,'mm')],(74,44,24),(226,196,142),s=410)
    label('mana',560,240,[(280,122,'4 MANA',B,150,'mm')],(196,160,104),s=420)
    # emblemen als hoogtebeeld (wit = hoog)
    def emb(n,f):
        I=Image.new('L',(256,256),0); f(ImageDraw.Draw(I)); a=nd.gaussian_filter(np.asarray(I)/255.,3); np.save(f'tex/e{n}.npy',a[::2,::2])
    emb(0,lambda d:(d.polygon([(50,180),(38,80),(88,124),(128,58),(168,124),(218,80),(206,180)],fill=255),d.rectangle([50,190,206,208],fill=255)))
    emb(1,lambda d:[(d.polygon([(x-w,190),(x-w,y),(x,y-w*1.1),(x+w,y),(x+w,190)],fill=255)) for x,w,y in((72,28,130),(130,34,96),(190,26,140))])
    emb(2,lambda d:(d.ellipse([52,52,204,204],outline=255,width=16),d.line([(128,30),(128,226)],fill=255,width=14),d.line([(30,128),(226,128)],fill=255,width=14)))
    emb(3,lambda d:(d.polygon([(60,70),(120,48),(150,80),(205,74),(214,130),(170,150),(180,205),(120,190),(96,214),(48,160),(74,120)],fill=255)))
    emb(4,lambda d:(d.polygon([(34,200),(104,70),(140,140),(164,104),(222,200)],fill=255)))
    emb(5,lambda d:[d.line([(128,128),(128+88*math.cos(a),128+88*math.sin(a))],fill=255,width=17) for a in np.arange(8)*math.pi/4])
if __name__=='__main__':
    import sys
    for f in sys.argv[1:]: globals()[f]()
