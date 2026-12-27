from prent import *
import sys
a=np.asarray(Image.open('opmars.png').convert('RGB'))
o=glad_op(a,3,24,wob=.4); np.save('op.npy',o.astype(np.uint8))
f=o/255.
l=(f@[.3,.55,.15])
V={}
V['echt']=1-f
# negatief met vast palet: helder->donker via 4 inkten
def kaart(l,st): 
    x=[s[0] for s in st]; return np.stack([np.interp(l,x,[s[1][k]/255 for s in st]) for k in range(3)],-1)
V['goud']=kaart(l,[(0,(246,226,160)),(.12,(236,190,66)),(.3,(150,84,40)),(.6,(24,34,66)),(1,(10,12,30))])
V['cyaan']=kaart(l,[(0,(214,246,244)),(.12,(120,214,226)),(.3,(44,98,150)),(.6,(22,26,58)),(1,(8,8,22))])
n=1-f; ln=n@[.3,.55,.15]; V['mix']=np.clip(ln[...,None]+(n-ln[...,None])*1.5,0,1)**1.35
W=Image.new('RGB',(400*4+30,528))
for j,k in enumerate(V): W.paste(Image.fromarray((V[k]*255).astype(np.uint8)).resize((400,528)),(j*410,0))
W.save('/tmp/n.jpg')
