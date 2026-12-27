from lib import *
from PIL import ImageFont,ImageDraw
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from skimage import measure
TX=''.join(chr(c) for c in range(32,127))+'éëïöüá×·†☠'
def bouw(src,naam,sx,dik,ruw,var=None,eps=.5):
    P=300; f=ImageFont.truetype(src,P)
    if var: f.set_variation_by_name(var)
    asc,desc=f.getmetrics(); ups=1000; k=ups/P
    gl={'.notdef':TTGlyphPen(None).glyph()}; adv={'.notdef':(500,0)}; cm={}
    for ci,c in enumerate(TX):
        w=f.getlength(c); n=f'g{ord(c)}'; pen=TTGlyphPen(None); pad=60
        W=int(w*sx)+2*pad; im=Image.new('L',(int(w)+2*pad+40,asc+desc+2*pad)); ImageDraw.Draw(im).text((pad,pad),c,font=f,fill=255)
        a=np.array(im).astype(np.float32)/255
        a=cv2.warpAffine(a,np.float32([[sx,0,pad-pad*sx],[0,1,0]]),(W+20,a.shape[0]))
        if a.max()>.4:
            if dik: a=cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(dik*2+1,dik+1)))
            a=cv2.GaussianBlur(a,(0,0),3.2 if ruw else 1.2)
            h,q=a.shape; a=a+(noise(h,q,14,ci*3)*.07+noise(h,q,5,ci*3+1)*.05)*ruw
            if ruw>=1: sp=noise(h,q,5,ci*3+2)+noise(h,q,50,ci*7)*.5; a=np.where((sp>2.75)&(a>.5),.2,a)
            for ct in measure.find_contours(np.pad(a,1),.5):
                ct=cv2.approxPolyDP(ct[:-1].astype(np.float32),eps,True)[:,0]
                if len(ct)<4 or cv2.contourArea(ct)<14: continue
                pts=[(int(round((x-1-pad)*k)),int(round((asc+pad-(y-1))*k))) for y,x in ct]
                pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath()
        gl[n]=pen.glyph(); adv[n]=(int(w*sx*k+dik*2*k*.6),0); cm[ord(c)]=n
    fb=FontBuilder(ups,isTTF=True); fb.setupGlyphOrder(list(gl)); fb.setupCharacterMap(cm); fb.setupGlyf(gl)
    g=fb.font['glyf']; fb.setupHorizontalMetrics({n:(adv[n][0],getattr(g[n],'xMin',0) or 0) for n in gl})
    fb.setupHorizontalHeader(ascent=int(asc*k),descent=-int(desc*k)); fb.setupNameTable(dict(familyName=naam,styleName='Regular')); fb.setupOS2(sTypoAscender=int(asc*k),sTypoDescender=-int(desc*k),usWinAscent=int(asc*k),usWinDescent=int(desc*k)); fb.setupPost()
    fb.font.flavor='woff2'; fb.font.save(f'uit/{naam}.woff2')
D='/usr/share/fonts/truetype/'
import subprocess
inter=subprocess.run("fc-list 'Inter:style=Black' file | head -1",shell=True,capture_output=True,text=True).stdout.strip().rstrip(':'); print(inter)
bouw(D+'dejavu/DejaVuSerif-Bold.ttf','Houtblok',.62,4,1.)
bouw(D+'freefont/FreeSerifBold.ttf','Vetdruk',.86,5,.8)
bouw(D+'crosextra/Caladea-Regular.ttf','Krant',1.0,1,.35,eps=.35)
bouw(D+'crosextra/Caladea-BoldItalic.ttf','Schuin',1.0,1,.4,eps=.35)
