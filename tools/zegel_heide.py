# het zegel Heide (Q 27-12 20:29 UTC): meeste velden met twee lege bouwplekken. Zelfde tekenwijze als de andere zegels.
import sys, os, math
B='/mnt/project-files/bordspel-stijlen/wereld-kaart/bron/'; sys.path.insert(0,B)
import numpy as np
import zegels as Z
from zegels import *
def plek(b,x,y,r):
    b.vorm(blob(x,y+r*.18,r*1.08,r*.62,R_(3),14,0),(96,70,60),0)
    e=np.linspace(0,2*np.pi,40,endpoint=False); b.vorm(np.stack([x+r*np.cos(e),y+r*.6*np.sin(e)],1),(240,226,196),1.8)
    a=np.arange(5)*4*np.pi/5-np.pi/2; p=np.stack([x+r*.62*np.cos(a),y+r*.37*np.sin(a)],1); b.pen(np.r_[p,p[:1]],1.2,(176,52,44))
def pol(b,x,y,s,kl):
    for k,(dx,h) in enumerate(((-.9,.7),(-.35,1.05),(.25,1.2),(.8,.8))):
        b.pen([(x+dx*s*.5,y),(x+dx*s*.8,y-h*s*.55),(x+dx*s,y-h*s)],1.1,(60,84,48))
        for j in range(3): b.vorm(blob(x+dx*s*(.8+.07*j),y-h*s*(.55+.2*j),s*.17,s*.2,R_(k*3+j),8,0),kl,.8)
def z_heide(b):
    stralen(b,C,96,(236,170,150),(248,200,170)); b.vorm(cirkel(22,C+40,74),(252,232,170),1.8)
    heuvel(b,120,(150,96,150),10,.9,9,1.7,4); heuvel(b,146,(176,112,170),8,-.5,9,1.7,5); heuvel(b,176,(132,150,84),7,.3,9,1.7,4)
    r=R_(11)
    for k in range(26):
        x=r.uniform(36,204); y=r.uniform(128,206); pol(b,x,y,r.uniform(9,14),((206,120,196),(232,150,214),(170,96,176))[k%3])
    plek(b,C-36,160,25); plek(b,C+38,168,25)
Z.SOORT['heide']=(z_heide,'HEIDE',(84,44,96),(206,120,196))
im=Z.maak('heide'); im.resize((300,300),Image.LANCZOS).save('/home/claude/heide/heide.webp',quality=90); im.resize((600,600),Image.LANCZOS).convert('RGB').save('/home/claude/heide/heide.png'); print('ok')
