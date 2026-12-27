import cat,sys
from cat import *
VELD=[f for f in R if T[f] in('2','F')]
cat.sys3.SO.update(land=0,holy1=2,holy2=2,hs1=0,hs2=0,graan=2,ring=0)
class P(X):
  def __init__(s,par,rng):super().__init__(par,rng);s.hl=rng.sample(range(6),2);s.h2=rng.sample(VELD,2);s.ms=[9,10,11,12];s.rest=[]
  def mn(s,k):return {'kroon':1,'stad':s.par['ms'],'land':s.par.get('ml',8),'holy1':3,'holy2':3,'hs1':1,'hs2':1,'graan':3,'ring':3}[k]
  def cntall(s):
    f={'kroon':lambda p:int(s.own[0]==p),'stad':lambda p:cities(s,p),'land':lambda p:sum(x==p for x in s.own),'holy1':lambda p:cnt(s,p,CON[s.hl[0]]),'holy2':lambda p:cnt(s,p,CON[s.hl[1]]),'hs1':lambda p:int(s.own[s.h2[0]]==p),'hs2':lambda p:int(s.own[s.h2[1]]==p),'graan':lambda p:cnt(s,p,FARM),'ring':lambda p:cnt(s,p,HOF)}
    s.cv={k:[f[k](p) for p in range(4)] for k in s.op}
    if 'stad' in s.op:s.sc6=max(getattr(s,'sc6',0),max(s.cv['stad']))
  def nm(s,k):return k.rstrip('12') if k!='ring' else k
  def nieuw(s,rd):
    if rd==1:
      d=['kroon','stad','land','holy1','holy2','hs1','hs2','graan','ring'];s.r.shuffle(d)
      if s.par.get('kv',1):d.remove('kroon');d.append('kroon')
      s.dicht=d[-6:];s.op=[]
    for _ in range(s.par.get('st',2) if rd==1 else 1):
      if s.dicht:
        k=s.dicht.pop();s.op.append(k);s.cntall();s.stat[s.nm(k),'open']+=1;s.stat[s.nm(k),'cadeau']+=s.lead(k)>=0
  def play(s):
    e=super().play();mc=max(cities(s,p) for p in range(4));s.stat['x','m%d'%min(9,mc)]+=1;e['stat']=s.stat;return e
def run3(a):return P(a[0],random.Random(a[1])).play()
cat.run3=run3
C=[dict(ms=5),dict(ms=6),dict(ms=4),dict(ms=6,st=1),dict(ms=6,kv=0),dict(ms=6,ml=10)]
if __name__=='__main__':
  for i in sys.argv[2:]:b3(C[int(i)],int(sys.argv[1]))
