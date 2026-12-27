import json,random,sys,copy
from functools import lru_cache
from multiprocessing import Pool
M=json.load(open('k.json'))[0]['tiles'];N=[t['n'] for t in M];T=[t['t'] for t in M];R=range(33)
MOUNT=[i for i in R if T[i]=='M'];DES=[i for i in R if T[i]=='D'];FARM=[i for i in R if T[i]=='F'];WORM=[i for i in R if T[i]=='W']
CAND=[0,9,10,11,12]+MOUNT+WORM
FREE={'C':3,'D':0,'M':1,'F':1,'2':2,'3':3,'W':0}
F3=[[9,13,17],[10,14,18],[11,15,19],[12,16,20]]
import math
def B(n,k):return math.comb(n,k)*2**(n-k)/3**n
@lru_cache(None)
def fight(a,d,da,dd): # -> pwin, exp remaining if win ; a=attackers
    if d<=0:return (1.,a) if a>0 else (0.,0)
    if a<=0:return (0.,0)
    x=min(a,5)+da;y=min(d,4)+dd;p=r=0;z=B(x,0)*B(y,0)
    for i in range(x+1):
        for j in range(y+1):
            if i==j==0:continue
            q,e=fight(max(0,a-j),max(0,d-i),da,dd);w=B(x,i)*B(y,j)/(1-z);p+=w*q;r+=w*q*e
    return p,(r/p if p else 0)
class G:
  def __init__(s,sys_,par,rng):
    s.sys=sys_;s.par=par;s.r=rng;s.own=[-1]*33;s.a=[0]*33;s.c=[0]*33
    A=[21,22,23,24];rng.shuffle(A);Bq=[x+4 for x in A];s.near=[A[p]==21+p for p in range(4)]
    for p in range(4):
      for f in [F3[p][0],F3[p][2]]+[A[p],Bq[p]]:s.own[f]=p;s.a[f]=3
    for w in WORM:s.a[w]=3
    s.a[0]=6
    s.ms=rng.sample(MOUNT+WORM,3);s.rest=[c for c in CAND if c not in s.ms];rng.shuffle(s.rest)
    s.mana=[2]*4;s.deck=[];s.disc=[[] for _ in range(4)]
    for p in range(4):
      d=list(range(1,12));rng.shuffle(d);s.deck.append(d)
    s.hand=[[] for _ in range(4)]
    s.rit=[None]*4 # [field,steps]
    s.heart=[F3[p][2] for p in range(4)];s.hh=[p for p in range(4)];s.sealed=[0]*4;s.hs={}
    s.last=-1;s.flag=[None]*4;s.claims=0;s.broken=0;s.pact=None;s.seal=[-1]*5
    s.oath=None
    if sys_=='eed':
      ks=list(OATH);s.oath=rng.sample(ks,4) if not par.get('one') else [par['one']]+rng.sample([k for k in ks if k!=par['one']],3)
    s.route=[rng.choice(['land','stad','mana']) for _ in range(4)]
  def upseal(s):
    if s.sys!='zegels':return
    L=[[int(s.own[0]==p) for p in range(4)],[sum(s.own[f]==p for f in s.ms) for p in range(4)],[sum(s.own[f]==p for f in WORM) for p in range(4)],[sum(s.c[f] for f in R if s.own[f]==p) for p in range(4)]]
    for i,l in enumerate(L):
      mi=[1,2,2,2][i];b=max(l);h=s.seal[i]
      if h>=0 and l[h]==b and b>=mi:continue
      w=[p for p in range(4) if l[p]==b]
      s.seal[i]=w[0] if b>=mi and len(w)==1 else (-1 if h<0 or b<mi or l[h]<b else h)
    s.seal[4]=s.last
  def met(s,p):
    P=s.par;o=s.own
    if s.sys=='wegen':
      return (sum(x==p for x in o)>=P['land'],sum(s.c[f] for f in R if o[f]==p)>=P['stad'],o[0]==p and s.mana[p]>=P['mana'])
    if s.sys=='zegels':s.upseal();return (s.seal.count(p)>=P['n'],)
    if s.sys=='harten':return (False,)
    if s.sys=='eed':return (OATH[s.oath[p]](s,p)>=1,)
    if s.sys=='pact':
      v=lambda q:sum(o[f]==q for f in s.ms)+(o[0]==q)
      if s.pact and p in s.pact:
        return (v(p)>=P['solo'],v(s.pact[0])+v(s.pact[1])>=P['duo'])
      return (v(p)>=P['solo'],)
    return (False,)
  def prog(s,p):
    P=s.par;o=s.own;S=s.sys
    if S=='wegen':
      L={'land':sum(x==p for x in o)/P['land'],'stad':sum(s.c[f] for f in R if o[f]==p)/P['stad'],'mana':min(1,s.mana[p]/P['mana'])*.6+.4*(o[0]==p)}
      return max(L.values())+.5*L[s.route[p]]
    if S=='zegels':s.upseal();return s.seal.count(p)/P['n']+.1*sum(o[f]==p for f in s.ms+WORM)
    if S=='ritueel':
      r=s.rit[p];b=.08*sum(o[f]==p for f in s.ms)
      return b+(0 if not r else .3+r[1]/P['n'])
    if S=='harten':
      x=0
      for q in range(4):
        if q!=p and s.hh[q]==p:x+=.8-.1*DIST[s.heart[q]][F3[p][2]]
      return x+(.25 if s.hh[p]==p else 0)
    if S=='eed':return OATH[s.oath[p]](s,p)
    if S=='pact':
      v=lambda q:sum(o[f]==q for f in s.ms)+(o[0]==q)
      if s.pact and p in s.pact:return max(v(p)/P['solo'],(v(s.pact[0])+v(s.pact[1]))/P['duo'])
      return v(p)/P['solo']
  def V(s,p):
    v=0;o=s.own;a=s.a
    for f in R:
      if o[f]==p:
        v+=1+.35*(T[f]=='F')+.5*(f in s.ms)+.8*(f==0)+.5*s.c[f]
        th=max([a[n] for n in N[f] if o[n]>=0 and o[n]!=p and not s.ally(p,o[n])] or [0])
        if th>2:v-=.5*max(0,min(1,(th-a[f])/4))
        v+=.03*min(a[f],10)
    v+=9*min(1.6,s.prog(p))
    for q in range(4):
      if q!=p and not s.ally(p,q):
        g=min(1.3,s.prog(q));v-=1.2*g
        if s.flag[q]:
          if any(x and y for x,y in zip(s.flag[q],s.met(q))):v-=14
        if s.sys=='ritueel' and s.rit[q]:v-=9*(s.rit[q][1]/s.par['n'])**2
        if s.sys=='harten':v-=3*(sum(s.hh[z]==q for z in range(4) if z!=q)>=s.par['n'])
    if any(s.met(p)):v+=4
    return v
  def ally(s,p,q):return bool(s.pact and p in s.pact and q in s.pact)
  def take(s,p,f,n):
    old=s.own[f];s.own[f]=p;s.a[f]=n
    if old>=0:s.last=p
    for q in range(4):
      if s.rit[q] and s.rit[q][0]==f and q!=p:
        st=s.rit[q][1];s.rit[q]=None
        if s.rit[p] is None or s.rit[p][1]<st//2:s.rit[p]=[f,st//2]
      if s.heart[q]==f and not s.sealed[q]:s.hh[q]=p;s.hs.pop(q,None)
  def snap(s):return (s.own[:],s.a[:],s.c[:],s.mana[:],[r and r[:] for r in s.rit],s.heart[:],s.hh[:],s.last,s.seal[:])
  def back(s,z):
    s.own,s.a,s.c,s.mana=z[0][:],z[1][:],z[2][:],z[3][:];s.rit=[r and r[:] for r in z[4]];s.heart=z[5][:];s.hh=z[6][:];s.last=z[7];s.seal=z[8][:]
  def gather(s,p,f,pts):
    # haal overschot naar f
    dist={f:0};Q=[f]
    for x in Q:
      for n in N[x]:
        if n not in dist and s.own[n]==p:dist[n]=dist[x]+1;Q.append(n)
    for x in Q[1:]:
      k=min(s.a[x]-1,pts//dist[x])
      thr=any(s.own[n]>=0 and s.own[n]!=p for n in N[x]);
      if thr:k=min(k,s.a[x]-2)
      if k>0:s.a[x]-=k;s.a[f]+=k;pts-=k*dist[x]
  def beurt(s,p):
    H=s.hand[p];z=s.snap();best=[-1e9,None]
    def tryv(act,cost=0):
      v=s.V(p)-cost
      if v>best[0]:best[0]=v;best[1]=act
      s.back(z)
    v0=s.V(p);best=[v0-.4,('pas',)]
    mine=[f for f in R if s.own[f]==p]
    cards=set(H);low=min(H,key=lambda c:{1:0,2:-1,8:-2}.get(c,c))
    for f in mine:
      for n in N[f]:
        if s.own[n]==p or s.ally(p,s.own[n]):continue
        if s.own[n]==-1 and s.a[n]==0:
          if s.a[f]>1:
            k=max(1,s.a[f]-2) if s.a[f]>3 else 1
            s.a[f]-=k;s.take(p,n,k);s.gather(p,n,10-k);tryv(('snap',low,f,n))
          continue
        if s.a[f]<4:continue
        att=s.a[f]-1;q,e=fight(min(att,20),min(s.a[n],20),T[f]=='D',T[n]=='M')
        hc=s.own[n]>=0 and len(s.hand[s.own[n]])>0
        if hc:q*=.8
        if q<.2:continue
        s.a[f]=1;s.take(p,n,max(1,round(e)));vw=s.V(p);s.back(z)
        s.a[f]=1;s.a[n]=max(1,s.a[n]//2);vl=s.V(p);s.back(z)
        v=q*vw+(1-q)*vl+(.6 if 10 in cards else 0)
        if v>best[0]:best[0]=v;best[1]=('att',10 if 10 in cards else low,f,n)
    for f in mine:
      m=min(3,s.mana[p]) if not(s.sys=='wegen' and s.route[p]=='mana') else 0
      s.gather(p,f,10);tryv(('snap2',low,f,'g'))
      if 9 in cards:
        s.mana[p]-=min(m,2);s.a[f]+=3+min(m,2);s.gather(p,f,10);tryv(('do',9,f))
      if 5 in cards:s.a[f]+=2;tryv(('do',5,f))
      for c in(6,7):
        if c in cards and s.mana[p]>=1 and s.c[f]<FREE[T[f]]:
          s.mana[p]-=1;s.c[f]+=1
          if c==6:s.a[f]+=2+0
          else:s.gather(p,f,10)
          tryv(('do',c,f))
    if 11 in cards:
      for f in mine:
        if T[f]=='F':s.a[f]+=1
      tryv(('do',11))
    if 3 in cards:
      s.mana[p]+=4;tryv(('do',3),-.9 if not(s.sys=='wegen' and s.route[p]=='mana') else -3)
    if 4 in cards and s.mana[p]>=2:
      for f in R:
        if s.own[f]>=0 and s.own[f]!=p and s.a[f]>4 and not s.ally(p,s.own[f]):
          s.mana[p]-=2;s.a[f]=1+(s.a[f]-1)//2;s.c[f]=max(0,s.c[f]-1);tryv(('do',4,f))
    if s.sys=='ritueel' and not s.rit[p]:
      for f in mine:
        if f in s.ms or f==0:s.rit[p]=[f,0];tryv(('rit',low,f),-1)
    if s.sys=='harten':
      for q in range(4):
        if s.hh[q]==p and q!=p and not s.sealed[q] and s.heart[q]!=F3[p][2]:
          h=s.heart[q];st=[(h,())]
          for a1 in N[h]:
            if s.own[a1]==p or(s.own[a1]==-1 and s.a[a1]==0 and s.a[h]>1):
              L=[a1]+[b for b in N[a1] if s.own[b]==p]
              for d in L:s.heart[q]=d;tryv(('hart',low,q,a1,d),-1)
    act=best[1];k=act[0]
    if k=='pas':return False
    c=act[1];H.remove(c);s.disc[p].append(c)
    if k=='snap':
      f,n=act[2:];kk=max(1,s.a[f]-2) if s.a[f]>3 else 1;s.a[f]-=kk;s.take(p,n,kk);s.gather(p,n,10-kk)
    elif k=='snap2':s.gather(p,act[2],10)
    elif k=='rit':s.rit[p]=[act[2],0]
    elif k=='hart':
      q,a1,d=act[2:]
      if s.own[a1]!=p:s.a[s.heart[q]]-=1;s.take(p,a1,1)
      s.heart[q]=d
    elif k=='att':
      s.combat(p,act[2],act[3])
      if c==10:
        # tweede aanval: beste
        bb=None
        for f in R:
          if s.own[f]==p and s.a[f]>=5:
            for n in N[f]:
              if s.own[n]!=p and s.a[n]>0 and not s.ally(p,s.own[n]):
                q,e=fight(min(s.a[f]-1,20),min(s.a[n],20),T[f]=='D',T[n]=='M')
                if q>.6 and(bb is None or q>bb[0]):bb=(q,f,n)
        if bb:s.combat(p,bb[1],bb[2])
    elif c==9:
      m=min(2,s.mana[p]) if not(s.sys=='wegen' and s.route[p]=='mana') else 0
      s.mana[p]-=m;s.a[act[2]]+=3+m;s.gather(p,act[2],10)
    elif c==5:s.a[act[2]]+=2
    elif c in(6,7):
      f=act[2];s.mana[p]-=1;s.c[f]+=1
      if c==6:s.a[f]+=2
      else:s.gather(p,f,10)
    elif c==11:
      for f in R:
        if s.own[f]==p and T[f]=='F':s.a[f]+=1
    elif c==3:s.mana[p]+=4
    elif c==4:
      f=act[2];s.mana[p]-=2;q=s.own[f]
      if s.r.random()<.5:s.a[f]=1
      else:
        sv=s.a[f]-1;s.a[f]=1
        ns=[n for n in N[f] if s.own[n]==q]
        if ns:s.a[s.r.choice(ns)]+=sv # weggelopen, kost kaart
        if s.hand[q]:s.disc[q].append(s.hand[q].pop())
      s.c[f]=max(0,s.c[f]-1)
    return True
  def combat(s,p,f,n):
    q=s.own[n];att=s.a[f]-1;d=s.a[n];s.a[f]=1;neg=1 if q>=0 and s.hand[q] else 0;na=1 if len(s.hand[p])>2 else 0
    while att>0 and d>0:
      x=sum(s.r.random()<1/3 for _ in range(min(att,5)+(T[f]=='D')));y=sum(s.r.random()<1/3 for _ in range(min(d,4)+(T[n]=='M')))
      if neg and x>=2:x=0;neg=0;s.disc[q].append(s.hand[q].pop(0))
      elif na and y>=2:y=0;na=0;s.disc[p].append(s.hand[p].pop(0))
      att-=y;d-=x
      if att<d*.4 and att>0 and d>0:s.a[f]+=att;att=0;s.a[n]=d;return
    if att>0:s.take(p,n,att); 
    else:s.a[n]=max(1,d)
    if q==-1 and att>0:s.mana[p]+=2
  def play(s):
    for rd in range(1,20):
      st=(rd-1)%4;order=[(st+i)%4 for i in range(4)]
      for p in order:
        s.mana[p]+=2+sum(s.own[f]==p for f in s.ms)+2*(s.own[0]==p)
        mine=[f for f in R if s.own[f]==p]
        if not mine:
          e=[f for f in R if s.own[f]==-1 and s.a[f]==0] or [min(range(1,33),key=lambda f:s.a[f])];f=s.r.choice(e);s.take(p,f,5);mine=[f]
        n=2+sum(T[f]=='F' for f in mine)
        z=s.snap();b=None
        for f in mine:
          s.a[f]+=n;v=s.V(p);s.back(z)
          if b is None or v>b[0]:b=(v,f)
        s.a[b[1]]+=n
        while len(s.hand[p])<5:
          if not s.deck[p]:s.deck[p]=s.disc[p];s.disc[p]=[];s.r.shuffle(s.deck[p])
          s.hand[p].append(s.deck[p].pop())
      act=set(order)
      if s.sys=='pact' and rd==4 and not s.pact and s.par.get('ally'):
        o=sorted(range(4),key=lambda p:s.prog(p));s.pact=(o[0],o[1]);s.flag=[None]*4
      while act:
        for p in order:
          if p not in act:continue
          if not s.hand[p]:act.discard(p);continue
          # begin beurt: rondje rond?
          if s.flag[p]:
            m=s.met(p);w=[i for i,(x,y) in enumerate(zip(s.flag[p],m)) if x and y]
            if w and s.seen[p]>=3-(1 if s.sys=='pact' and s.pact and p in s.pact else 0):return rd,p,w[0]
            if not w:s.broken+=1;s.flag[p]=None
          if s.sys=='harten':
            for q in range(4):
              if q!=p and s.hh[q]==p and s.heart[q]==F3[p][2] and s.own[F3[p][2]]==p and not s.sealed[q]:
                if len(s.hs.get(q,()))>=3:
                  s.sealed[q]=1
                  if sum(s.sealed[z] and s.hh[z]==p for z in range(4))>=s.par['n']:return rd,p,0
          if s.sys=='ritueel' and s.rit[p]:
            if s.own[s.rit[p][0]]!=p:s.rit[p]=None
            else:
              s.rit[p][1]+=1
              if s.rit[p][1]>=s.par['n']:return rd,p,0
          if not s.beurt(p):act.discard(p)
          if s.sys=='harten':
            for q in range(4):
              if s.hh[q]==p and q!=p and s.heart[q]==F3[p][2]:s.hs.setdefault(q,set())
              elif q in s.hs and s.hh[q]!=p:s.hs[q].add(p)
              if s.hh[q]!=q and s.heart[q]!=F3[s.hh[q]][2]:s.hs.pop(q,None)
          # gezien door p: telt als kans
          for q in range(4):
            if q!=p and s.flag[q]:
              s.seenset[q].add(p);s.seen[q]=len(s.seenset[q])
          m=s.met(p)
          if any(m) and not s.flag[p] and rd>=s.par.get('v',1):
            s.flag[p]=m;s.claims+=1
            if not hasattr(s,'seen'):s.seen=[0]*4;s.seenset=[set() for _ in range(4)]
            s.seen[p]=0;s.seenset[p]=set()
      for p in range(4):s.disc[p]+=s.hand[p];s.hand[p]=[]
      if s.rest:s.ms.append(s.rest.pop())
    return 99,-1,0
DIST=[]
for i in R:
  d={i:0};Q=[i]
  for x in Q:
    for n in N[x]:
      if n not in d:d[n]=d[x]+1;Q.append(n)
  DIST.append([d[j] for j in R])
def comp(s,p):
  b=0;seen=set()
  for f in R:
    if s.own[f]==p and f not in seen:
      Q=[f];seen.add(f)
      for x in Q:
        for n in N[x]:
          if n not in seen and s.own[n]==p:seen.add(n);Q.append(n)
      b=max(b,len(Q))
  return b
cnt=lambda s,p,L:sum(s.own[f]==p for f in L)
OATH={'kroon':lambda s,p:(2*(s.own[0]==p)+min(s.par.get('kr',3),cnt(s,p,N[0])))/(2+s.par.get('kr',3)),
'poort':lambda s,p:cnt(s,p,WORM)/s.par.get('poort',3),'zand':lambda s,p:cnt(s,p,DES)/s.par.get('zand',4),'berg':lambda s,p:cnt(s,p,MOUNT)/s.par.get('berg',4),
'boer':lambda s,p:cnt(s,p,FARM)/s.par.get('boer',5),'bouw':lambda s,p:sum(s.c[f] for f in R if s.own[f]==p)/s.par.get('bouw',5),
'mana':lambda s,p:cnt(s,p,s.ms)/s.par.get('manan',5),'keten':lambda s,p:comp(s,p)/s.par.get('keten',12),
'wraak':lambda s,p:max(cnt(s,p,F3[q]) for q in range(4) if q!=p)/3*s.par.get('wr',1)}
def run(a):
  g=G(a[0],a[1],random.Random(a[2]));r=g.play();return r+(g.claims,g.broken,g.near)
def batch(name,par,n=200):
  with Pool() as P:L=P.map(run,[(name,par,i) for i in range(n)],4)
  rs=sorted(x[0] for x in L);d=[sum(r==k for r in rs) for k in range(1,13)]
  w=[sum(x[1]==p for x in L) for p in range(4)]
  print(name,par,'med',rs[n//2],'ronde1..12',d,'later',sum(r>12 for r in rs),'winp',w,'weg',[sum(x[2]==i for x in L) for i in range(3)],'claims/spel',round(sum(x[3] for x in L)/n,1),'gebroken',round(sum(x[4] for x in L)/max(1,sum(x[3] for x in L)),2),flush=True)
  return L
