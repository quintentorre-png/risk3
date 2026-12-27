# Zes zegels in categorieen: kroon, steden, missiegebieden, continent, terrein, varia
from sys3 import *
import sys3
CON=[[8,23,24,27,28,6],[7,21,22,25,26,5],[3,13,16,17,20],[4,14,15,18,19],[1,9,12,29,32],[2,10,11,30,31]]
CO={f:i for i,c in enumerate(CON) for f in c}
RT=[13,17,29,25,7,26,30,18,14,4,15,19,31,27,8,28,32,20,16,3]
assert all(b in N[a] for a,b in zip(RT,RT[1:]+RT[:1])) and len(CO)==32
TER={'graan':(FARM,3),'berg':(MOUNT,2),'ring':(HOF,3)}
def binnen(s,p):return sum(s.own[f]==p and all(s.own[n] in(p,-1) for n in N[f]) for f in R)
def brug(s,p):
  for g in groups(s,p):
    if any(f in CON[2] for f in g) and any(f in CON[3] for f in g) or any(f in CON[0] for f in g) and any(f in CON[1] for f in g):return len(g) 
  return 0
VAR={'reiziger':(lambda s,p:len({CO[f] for f in CO if s.own[f]==p}),4),'keten':(lambda s,p:comp(s,p),6),'binnenland':(binnen,2),'brug':(brug,1),
'vol':(lambda s,p:sum(s.own[f]==p and FREE[T[f]]>0 and s.c[f]>=FREE[T[f]] for f in R),2),'poort':(lambda s,p:cnt(s,p,WORM),2),
'karavaan':(lambda s,p:int(s.own[s.kar]==p),1),'draak':(lambda s,p:cnt(s,p,N[s.dr]),2),'wonder':(lambda s,p:int(s.wo is not None and s.own[s.wo]==p),1),
'toren':(lambda s,p:max([s.c[f] for f in R if s.own[f]==p] or [0]),2)}
TS={'graan':3,'berg':2,'ring':3}
sys3.SO.update(missie=0,cont=2,terr=2,varia=3,kroon=0,stad=1)
class X(Y):
  def __init__(s,par,rng):
    super().__init__({'sys':'check','cat':1,**par},rng);s.op=[];s.kar=RT[0];s.dr=0;s.wo=None;s.tr='graan';s.va='keten';s.mi=[];s.ct_=0;s.stat=Counter();s.vd=[];s.lh={}
  def mn(s,k):return {'kroon':1,'stad':s.par.get('ms',3),'missie':2,'cont':3}.get(k) or (TER[s.tr][1] if k=='terr' else VAR[s.va][1])
  def cntall(s):
    f={'kroon':lambda p:int(s.own[0]==p),'stad':lambda p:cities(s,p),'missie':lambda p:cnt(s,p,s.mi),'cont':lambda p:cnt(s,p,CON[s.ct_]),'terr':lambda p:cnt(s,p,TER[s.tr][0]),'varia':lambda p:VAR[s.va][0](s,p)}
    s.cv={k:[f[k](p) for p in range(4)] for k in s.op}
  def lead(s,k,h=None):return super().lead(k,s.hold2.get(k) if s.par.get('blijft',1) and h is None else h)
  def nm(s,k):return {'terr':s.tr,'varia':s.va}.get(k,k)
  def ververs(s,k):
    r=s.r;s.hold2.pop(k,None)
    if k=='missie':
      for _ in range(20):
        s.mi=[r.choice(CON[c]) for c in r.sample(range(6),3)]
        if all(cnt(s,p,s.mi)<2 for p in range(4)):break
    if k=='cont':s.ct_=r.choice([c for c in range(6) if c!=s.ct_])
    if k=='terr':s.tr=r.choice([t for t in TER if t!=s.tr])
    if k=='varia':
      if not s.vd:s.vd=list(s.par.get('va',VAR));r.shuffle(s.vd)
      s.va=s.vd.pop();s.wo=None;s.dr=r.randrange(33)
      if s.va=='draak':s.dr=r.choice([f for f in R if len(N[f])>=5])
      if s.va=='karavaan':s.kar=r.choice(RT)
    s.cntall();h=s.lead(k);n=s.nm(k);s.stat[n,'open']+=1;s.stat[n,'cadeau']+=h>=0
  def nieuw(s,rd):
    C=['missie','cont','terr','varia'];s.op=['kroon','stad']+C
    if s.va=='karavaan' and rd>1:s.kar=RT[(RT.index(s.kar)+3)%20]
    if s.va=='draak' and rd>1:s.dr=s.r.choice([f for f in R if len(N[f])>=5 and f!=s.dr])
    m=s.par.get('rot',1);todo=C if rd==1 or m==4 else [C[(rd-2)%4]] if m==1 else [C[(rd*2-4+i)%4] for i in range(2)]
    for k in todo:s.ververs(k)
  def checkp(s,p,rd,o):
    s.cntall()
    for k in s.op:
      n=s.nm(k)
      if p==0 or s.par.get('eind') is None:s.stat[n,'kijk']+=1
      if s.lead(k)==p:
        s.stat[n,'heeft']+=1;s.stat[n,'wissel']+=s.lh.get((n,'w'),p)!=p;s.lh[n,'w']=p
        if s.sty:s.stat[n,'st%d'%s.sty[p]]+=1
    return super().checkp(p,rd,o)
  def beurt(s,p):
    if s.va=='wonder' and s.wo is None and s.mana[p]>=4 and 'varia' in s.op and s.r.random()<.6:
      m=[f for f in R if s.own[f]==p and f]
      if m:s.mana[p]-=4;s.wo=max(m,key=lambda f:s.a[f]-sum(s.a[n] for n in N[f] if s.own[n] not in(p,-1)))
    return super().beurt(p)
  def end(s,rd,w):
    s.cntall();e=super().end(rd,w);e['stat']=s.stat;e['wz']=[s.nm(k) for k in s.op if s.lead(k)==w] if rd<9 else [];return e
def run3(a):return X(a[0],random.Random(a[1])).play()
def b3(par,n=200):
  with Pool() as P:L=P.map(run3,[({'win':3,'v':6,'bonus':'mana','stijl':1,**par},i) for i in range(n)],5)
  r=Counter(x['rd'] for x in L);pc=lambda c:[round(100*c[i]/n) for i in range(4)];e=[x for x in L if x['early'] is not None and x['rd']>5];q=sum((x['stat'] for x in L),Counter());wz=Counter(k for x in L for k in x['wz']);W=sum(x['rd']<9 for x in L)
  print(par,'\n ronde',{k:round(100*r[k]/n) for k in range(4,10)},'plek',pc(Counter(x['pos'] for x in L)),'stijl',pc(Counter(x['sty'] for x in L)),'koploper r5',round(sum(x['early']==x['w'] for x in e)/max(1,len(e)),2),'pakt/ronde',round(sum(sum(x['takes']) for x in L)/sum(min(8,x['rd']) for x in L),1))
  print('  meeste steden aan het eind',{k[1]:round(100*v/n) for k,v in sorted(q.items()) if k[0]=='x'})
  for k in sorted({k for k,_ in q}):
    print('  %-10s'%k,'in bezit bij check %d%%'%(100*q[k,'heeft']/max(1,q[k,'kijk']/4)),'cadeau %d%%'%(100*q[k,'cadeau']/max(1,q[k,'open'])),'andere eigenaar dan vorige check %d%%'%(100*q[k,'wissel']/max(1,q[k,'heeft'])),'stijl',[round(100*q[k,'st%d'%i]/max(1,q[k,'heeft'])) for i in range(4)],'n',q[k,'kijk']//4,'winst%',round(100*wz[k]/max(1,W)),'open',q[k,'open'])
  sys.stdout.flush()
if __name__=='__main__':
  C=[dict(rot=1),dict(rot=2),dict(rot=4),dict(rot=1,eind=1),dict(rot=2,eind=1),dict(rot=1,ms=2),dict(rot=2,ms=2),dict(rot=1,ms=2,v=5),dict(rot=2,ms=2,v=5),dict(rot=2,ms=2,eind=1),dict(rot=2,ms=2,v=5,win=4)]
  for i in sys.argv[2:]:b3(C[int(i)],int(sys.argv[1]))
