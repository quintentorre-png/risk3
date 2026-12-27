import cat
from cat import *
class Q2(X):
  def nieuw(s,rd):
    C=['missie','cont','terr','varia']
    if rd==1:
      al=['kroon','stad']+C
      if s.par['m']=='A':s.op=['kroon','stad']+s.r.sample(C,3)
      else:s.dicht=al[:];s.r.shuffle(s.dicht);s.op=[]
      if s.par['m']=='A':
        for k in s.op[2:]:s.ververs(k)
    if s.par['m']=='B' and s.dicht:
      k=s.dicht.pop();s.op.append(k)
      if k in C:s.ververs(k)
    if s.va=='karavaan' and rd>1:s.kar=RT[(RT.index(s.kar)+3)%20]
    if s.va=='draak' and rd>1:s.dr=s.r.choice([f for f in R if len(N[f])>=5 and f!=s.dr])
def run3(a):return Q2(a[0],random.Random(a[1])).play()
cat.run3=run3
import sys
for m,v in [('A',6),('B',6),('A',8),('B',8)]:
  b3({'m':m,'ms':2,'v':v},500)
