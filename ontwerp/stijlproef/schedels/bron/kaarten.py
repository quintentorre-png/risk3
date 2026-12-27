from lib import *
import sys
ROOD=np.array([205,62,40],float)
def vlak(h,w,polys,seed):
    m=np.zeros((h,w),np.uint8)
    for p in polys:
        if len(p)==3: cv2.circle(m,(int(p[0]*w),int(p[1]*h)),int(p[2]*w),255,-1)
        else: cv2.fillPoly(m,[np.array([(x*w,y*h) for x,y in p],np.int32)],255)
    m=cv2.GaussianBlur(m/255.,(0,0),3); m=(m+noise(h,w,14,seed)*.12>.5).astype(np.float32)
    korrel=np.clip(1-np.clip(noise(h,w,2,seed+2)+noise(h,w,40,seed+3)*.6-1.4,0,1)*.8,0,1)
    return cv2.GaussianBlur(m,(0,0),.8)*korrel
def stralen(g,mask,cx,cy,n=46,seed=3):
    h,w=g.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    th=np.arctan2(yy-cy,xx-cx); r=np.hypot(yy-cy,xx-cx)
    f=np.abs(((th/(2*np.pi)*n)%1)*2-1); th2=(r/ r.max())*.75
    g[mask]=np.where(f<th2*.8,.05,1)[mask]; return g
def maak(naam,box,polys,seed,bg=None,gamma=1):
    im=Image.open(f'src/{naam}.png').convert('RGB').crop(box)
    a=np.array(im).astype(np.float32)/255
    achter=None
    if bg:
        g=a@np.array([.3,.59,.11],np.float32)
        lap=(np.abs(g-bg)<.035).astype(np.uint8)
        n,l,st,_=cv2.connectedComponentsWithStats(lap,connectivity=4)
        keep=np.zeros_like(lap,bool)
        for i in range(1,n):
            if st[i,4]>70: keep|=l==i
        keep=cv2.dilate(keep.astype(np.uint8),np.ones((3,3)))>0
        keep&=g>.2; keep&=g<.62
        g=stralen(g,keep,g.shape[1]*.42,g.shape[0]*.55); a=np.repeat(g[...,None],3,2); achter=keep; im=Image.fromarray((a*255).clip(0,255).astype(np.uint8))
    ink,_=grave(im,2.0,period=6.5,seed=seed,gamma=gamma)
    h,w=ink.shape; m=vlak(h,w,polys,seed+9)
    if achter is not None: m=m*cv2.resize(achter.astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)
    m=cv2.warpAffine(m.astype(np.float32),np.float32([[1,0,9],[0,1,7]]),(w,h))
    # ruwe rand van het blok
    yy,xx=np.mgrid[0:h,0:w]; d=np.minimum.reduce([yy,xx,h-1-yy,w-1-xx])+noise(h,w,22,seed)*2.2
    blok=np.clip(d-5,0,1); ink=ink*blok
    ink=slijt(ink,seed)
    rgb=np.ones((h,w,3))*np.array([241,234,215])
    rgb=rgb*(1-m[...,None])+m[...,None]*rgb*ROOD/255*1.03
    rgb=rgb*(1-ink[...,None])+INK*ink[...,None]
    Image.fromarray(rgb.clip(0,255).astype(np.uint8)).save(f'uit/k-{naam}.webp',quality=80,method=5)
if __name__=='__main__':
    # vlam: ruwe rode vlek
    maak('bom',(268,0,632,400),[(.70,.13,.17),(.50,.86,.0),[(.05,.93),(.3,.84),(.7,.84),(.97,.93),(.8,1),(.2,1)]],11)
    maak('kolonisten',(0,8,432,384),[(.44,.46,.40)],21,bg=.405)
    maak('opmars',(0,0,432,384),[[(.12,.06),(.31,.06),(.31,.22),(.14,.24)],[(.38,.13),(.53,.1),(.53,.24),(.39,.25)],[(.6,.04),(.8,.02),(.8,.18),(.63,.2)],[(.77,.12),(.91,.07),(.91,.22),(.77,.24)],[(.52,.6),(.73,.6),(.73,.82),(.52,.8)]],31,gamma=.8)
    maak('heer',(0,0,432,384),[[(.1,.4),(.3,.2),(.38,.2),(.4,.45),(.3,.5),(.16,.45)],(.53,.07,.055),(.88,.16,.13)],41,gamma=.9)
    maak('oogst',(6,16,424,374),[(.09,.89,.085),(.89,.89,.085),[(.55,.25),(.65,.25),(.65,.38),(.55,.38)],[(.38,.51),(.49,.51),(.49,.63),(.39,.63)],[(.29,.33),(.38,.32),(.4,.46),(.3,.46)]],51,gamma=.8)
    ims=[Image.open(f'uit/k-{n}.webp').resize((430,380)) for n in ['bom','kolonisten','opmars','heer','oogst']]
    s=Image.new('RGB',(1290,760))
    for i,m in enumerate(ims): s.paste(m,(i%3*430,i//3*380))
    s.save('k.png')
