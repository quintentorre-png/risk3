# papier, houtnerf en ongelijke inkt over de prent
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
a=np.asarray(Image.open('/tmp/b.png').convert('RGB')).astype(np.float32)/255; h,w=a.shape[:2]; r=np.random.default_rng(2); n=lambda s:(lambda q:q/q.std())(G(r.normal(size=(h,w)).astype(np.float32),s))
nerf=n((.9,90))*.6+n((2.6,160))*.5; vlek=n(38); vez=n(.8); lang=np.clip(n((.7,9))-2.1,0,2)+np.clip(n((8,.7))-2.2,0,2)
l=a.mean(-1,keepdims=True); vlak=1-np.exp(-l*5)
m=1+(.019*nerf+.018*vlek+.013*vez)[...,None]*vlak
o=a*m; o=o+(np.array([1,.94,.8])*.10*(lang[...,None]))*(.35+.65*vlak)*.6
o+=np.clip(nerf*.5+vez*.35,0,3)[...,None]*.012*np.array([.8,.95,1.2])*(l<.25)
o=o*np.array([1.0,.975,.92])+np.array([.012,.010,.012])
Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save('uit/img/bord.webp',quality=82,method=5)
