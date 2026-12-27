# Test: open zegels (instelbaar) + geheime missies, bovenop basis.py
import random,sys
from collections import Counter
from multiprocessing import Pool
import importlib; sys.modules["basis"]=importlib.import_module("simulatie-ronde6") # start vanuit een map met k.json = kruisvuur.json
from basis import G,R,N,T,F3,DES,MOUNT,FARM,WORM,FREE,comp,cnt
def best(s,h,L,mi):
  m=max(L)
  if h>=0 and L[h]==m and m>=mi:return h
  w=[p for p in range(4) if L[p]==m]
  if m>=mi and len(w)==1:return w[0]
  return h if h>=0 and L[h]==m and m>=mi else -1
per=lambda f:[f(p) for p in range(4)]
cities=lambda s,p:sum(s.c[f] for f in R if s.own[f]==p)
OPEN={
'kroon':lambda s,h:s.own[0],
'mana':lambda s,h:best(s,h,per(lambda p:cnt(s,p,s.ms)),2),
'poort':lambda s,h:best(s,h,per(lambda p:cnt(s,p,WORM)),2),
'bouw':lambda s,h:best(s,h,per(lambda p:cities(s,p)),2),
'bloed':lambda s,h:s.last,
'dwaal':lambda s,h:s.own[s.rest[-1]] if s.rest else -1,
'offer':lambda s,h:s.bidder,
'titaan':lambda s,h:best(s,h,per(lambda p:max([s.a[f] for f in R if f and s.own[f]==p] or [0])),s.par.get('tmin',6)),
'stilte':lambda s,h:s.still,
'vuur':lambda s,h:s.fire,
'keten':lambda s,h:best(s,h,per(lambda p:comp(s,p)),5),
'gast':lambda s,h:best(s,h,per(lambda p:sum(s.own[f]==p for q in range(4) if q!=p for f in F3[q])),2),
'arm':lambda s,h:best(s,h,per(lambda p:-sum(x==p for x in s.own)),-99),
'slapend':lambda s,h:s.peace}
def groups(s,p):
  g=[];seen=set()
  for f in R:
    if s.own[f]==p and f not in seen:
      Q=[f];seen.add(f)
      for x in Q:
        for n in N[x]:
          if n not in seen and s.own[n]==p:seen.add(n);Q.append(n)
      g.append(Q)
  return sorted(g,key=len,reverse=True)
def brug(s,p):
  if s.own[3]!=p and s.own[4]!=p:return .1*min(4,comp(s,p)/3)
  for g in groups(s,p):
    if 3 in g and 4 in g:return 1
  return .4*((s.own[3]==p)+(s.own[4]==p))+.02*comp(s,p)*.5
cap=lambda x:min(1,x)
MIS={
'poortwachter':lambda s,p:cnt(s,p,WORM)/3,
'woestijnvorst':lambda s,p:cnt(s,p,DES)/3,
'graanheer':lambda s,p:cnt(s,p,FARM)/s.par.get('graan',5),
'stedenbouwer':lambda s,p:cities(s,p)/s.par.get('stad',5),
'kettingsmid':lambda s,p:comp(s,p)/s.par.get('ket',11),
'aartsvijand':lambda s,p:max(cnt(s,p,F3[q]) for q in range(4) if q!=p)/3,
'gast':lambda s,p:sum(any(s.own[f]==p for f in F3[q]) for q in range(4) if q!=p)/s.par.get('gastn',3),
'bergkoning':lambda s,p:cnt(s,p,MOUNT)/3,
'manaheer':lambda s,p:cnt(s,p,s.ms)/s.par.get('mh',4),
'metropool':lambda s,p:max([s.c[f] for f in (9,10,11,12) if s.own[f]==p] or [0])/3,
'schat':lambda s,p:s.mana[p]/s.par.get('schat',12),
'wacht':lambda s,p:sum(s.own[f]==p and s.a[f]>=3 for f in R)/s.par.get('wn',7),
'tweeling':lambda s,p:(lambda g:(min(4,len(g[0])) if g else 0)+(min(4,len(g[1])) if len(g)>1 else 0))(groups(s,p))/8,
'brug':brug,
'kluizenaar':lambda s,p:(lambda n,a:.99*cap(5/max(n,1))*.5+.49*cap(a/18) if not(n<=s.par.get('kl',5) and a>=18) else 1)(sum(x==p for x in s.own),sum(s.a[f] for f in R if s.own[f]==p))}
class Z(G):
  def __init__(s,par,rng):
    s.bid=0;s.bidder=s.still=s.fire=s.peace=-1;s.hold={k:-1 for k in par['set']}
    super().__init__('zegels',{'n':3,**par},rng)
    ks=list(par.get('mis',[]));rng.shuffle(ks);s.mis=ks[:4] if ks else [None]*4;s.open_=[False]*4
    s.sw=Counter();s.brk=Counter()
  def upseal(s):
    for k in s.par['set']:s.hold[k]=OPEN[k](s,s.hold[k])
  def mdone(s,p):return s.mis[p] is not None and MIS[s.mis[p]](s,p)>=.9999
  def ns(s,p,own=True):
    n=sum(v==p for v in s.hold.values())
    return n+(1 if (own or s.open_[p]) and s.mdone(p) else 0)
  def met(s,p):s.upseal();return (s.ns(p)>=3,)
  def prog(s,p,own=True):
    s.upseal();x=s.ns(p,own)/3+.03*cnt(s,p,s.ms+WORM)
    if 'titaan' in s.par['set']:x+=.05*cap(max([s.a[f] for f in R if f and s.own[f]==p] or [0])/12)
    if own and s.mis[p]:x+=.22*cap(MIS[s.mis[p]](s,p))
    return x
  def V(s,p):
    v=0;o=s.own;a=s.a
    for f in R:
      if o[f]==p:
        v+=1+.35*(T[f]=='F')+.5*(f in s.ms)+.8*(f==0)+.5*s.c[f]
        th=max([a[n] for n in N[f] if o[n]>=0 and o[n]!=p] or [0])
        if th>2:v-=.5*max(0,min(1,(th-a[f])/4))
        v+=.03*min(a[f],10)
    v+=9*min(1.6,s.prog(p))+.12*min(s.mana[p],15)
    for q in range(4):
      if q!=p:
        v-=1.2*min(1.3,s.prog(q,False))
        if s.flag[q] and s.ns(q)>=3:v-=14
    if s.ns(p)>=3:v+=4
    return v
  def snap(s):return super().snap()+(dict(s.hold),s.bid,s.bidder,s.still,s.fire)
  def back(s,z):
    super().back(z);s.hold,s.bid,s.bidder,s.still,s.fire=dict(z[9]),z[10],z[11],z[12],z[13]
  def play(s):
    rng=s.r;s.seen=[0]*4;s.seenset=[set() for _ in range(4)];st1={}
    for rd in range(1,9):
      st=(rd-1)%4;order=[(st+i)%4 for i in range(4)]
      for p in order:
        s.mana[p]+=2+sum(s.own[f]==p for f in s.ms)+2*(s.own[0]==p)
        mine=[f for f in R if s.own[f]==p]
        if not mine:
          e=[f for f in R if s.own[f]==-1 and s.a[f]==0] or [min(range(1,33),key=lambda f:s.a[f])];f=rng.choice(e);s.take(p,f,5);mine=[f]
        n=2+sum(T[f]=='F' for f in mine);z=s.snap();bb=None
        for f in mine:
          s.a[f]+=n;v=s.V(p);s.back(z)
          if bb is None or v>bb[0]:bb=(v,f)
        s.a[bb[1]]+=n
        while len(s.hand[p])<5:
          if not s.deck[p]:s.deck[p]=s.disc[p];s.disc[p]=[];rng.shuffle(s.deck[p])
          s.hand[p].append(s.deck[p].pop())
      act=set(order);firstpass=True
      while act:
        for p in order:
          if p not in act:continue
          if not s.hand[p]:act.discard(p);firstpass=False;continue
          if s.flag[p]:
            if s.met(p)[0]:
              if s.seen[p]>=3:return s.res(rd,p,st1,0)
            else:s.broken+=1;s.flag[p]=None
          before=dict(s.hold)
          if 'offer' in s.par['set'] and s.bidder!=p and s.mana[p]>max(s.bid,s.par.get('bmin',2)-1):
            z=s.snap();v0=s.V(p);k=max(s.bid+1,s.par.get('bmin',2));s.mana[p]-=k;s.bid=k;s.bidder=p
            if s.V(p)-.13*k<=v0:s.back(z)
          stay=True
          if 'stilte' in s.par['set'] and firstpass and len(s.hand[p])>=2:
            z=s.snap();v0=s.V(p);s.still=p;s.upseal();v1=s.V(p)-.8*len(s.hand[p])
            if v1>v0+.4:stay=False;firstpass=False
            else:s.back(z)
          pre=sum(s.a)
          h=s.hand[p][:]
          if stay:
            ok=s.beurt(p)
            if not ok:act.discard(p);firstpass=False
            elif 4 in h and 4 not in s.hand[p] and pre-sum(s.a)>=3:s.fire=p
          else:act.discard(p)
          s.upseal()
          for k in s.hold:
            if s.hold[k]!=before[k]:
              s.sw[k]+=1
          for q in range(4):
            if q!=p and s.flag[q]:
              s.seenset[q].add(p);s.seen[q]=len(s.seenset[q])
              if s.ns(q)<3:
                s.broken+=1;s.flag[q]=None
                for k in s.hold:
                  if before[k]==q and s.hold[k]!=q:s.brk[k]+=1
          if s.ns(p)>=3 and not s.flag[p] and rd>=s.par.get('v',6):
            s.flag[p]=(True,);s.claims+=1;s.seen[p]=0;s.seenset[p]=set()
            if s.mdone(p) and s.ns(p)-1<3:s.open_[p]=True
          for q in range(4):
            if q not in st1 and s.mdone(q):st1[q]=rd
      for p in range(4):s.disc[p]+=s.hand[p];s.hand[p]=[]
      if s.rest:s.ms.append(s.rest.pop())
      s.bid=max(0,s.bid-s.par.get('zak',2))
      s.upseal()
    w=max(range(4),key=lambda p:(s.ns(p),s.own[0]==p,sum(x==p for x in s.own)))
    return s.res(9,w,st1,1)
  def res(s,rd,w,st1,_):
    return dict(rd=rd,w=w,mis=s.mis,st1=st1,done=[s.mdone(p) for p in range(4)],hold=dict(s.hold),claims=s.claims,broken=s.broken,sw=s.sw,brk=s.brk,used=s.mdone(w) and s.ns(w)<=3)
def run(a):return Z(a[0],random.Random(a[1])).play()
def batch(par,n=200,show=True,off=0):
  with Pool() as P:L=P.map(run,[(par,i+off) for i in range(n)],5)
  r=Counter(x['rd'] for x in L);print({k:v for k,v in par.items()});print(' ronde',[(k,round(100*r[k]/n)) for k in (6,7,8,9)],'vlag/spel',round(sum(x['claims'] for x in L)/n,1),'gebr',round(sum(x['broken'] for x in L)/max(1,sum(x['claims'] for x in L)),2),'stoel',[sum(x['w']==p for x in L) for p in range(4)])
  W=Counter(k for x in L for k in x['hold'] if x['hold'][k]==x['w']);print(' winnaar heeft',{k:round(W[k]/n,2) for k in par['set']},'wissels',{k:round(sum(x['sw'][k] for x in L)/n,1) for k in par['set']},'breekt',{k:sum(x['brk'][k] for x in L) for k in par['set']})
  if par.get('mis'):
    c=Counter();w=Counter();e=Counter();d=Counter()
    for x in L:
      for p,m in enumerate(x['mis']):
        c[m]+=1;w[m]+=x['w']==p;e[m]+=p in x['st1'];d[m]+=x['done'][p]
    print(' missie: win% / ooit% / eind%',{m:(round(100*w[m]/c[m]),round(100*e[m]/c[m]),round(100*d[m]/c[m])) for m in par['mis']},'winnaar had missie nodig',round(sum(x['used'] for x in L)/n,2))
  sys.stdout.flush();return L
