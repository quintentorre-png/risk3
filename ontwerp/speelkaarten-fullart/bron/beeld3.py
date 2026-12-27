from glad2 import *
import sys
from concurrent.futures import ProcessPoolExecutor as P
def doe(n):
    a=np.asarray(Image.open('bron2/'+n+'.png').convert('RGB'))
    if n[:3]=='krt': q=glad_op(a,4,48,sig=.62,wob=.2)
    else: q=glad2(a,4,64,22 if n[:3]=='str' else 28,sig=.95 if n[:3]=='str' else .8,wob=.15)
    q=q.clip(0,255)
    if n=='krt-a': q=255*(q/255)**.70; q=palet(q.astype(np.float32),1.12)
    if n=='gld-a': q=255*(q/255)**.92
    q=korrel(q.astype(np.float32),.55); Image.fromarray(q.clip(0,255).astype(np.uint8)).save(f'k/img/{n}.webp',quality=91)
if __name__=='__main__':
    with P(3) as e: list(e.map(doe,sys.argv[1:] or ['krt-v','krt-a','gld-v','gld-a','str-v','str-a']))
