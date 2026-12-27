# Test van vier zegelsystemen: verdien (rondje houden = voor altijd), laden (stenen), belofte (geheim kiezen), los (wisselen, elke ronde 1 erbij)
from zeg import *
HOF=[1,2,5,6,9,10,11,12]
SE={ # naam: (telling, minimum)
'kroon':(lambda s,p:int(s.own[0]==p),1),
'poort':(lambda s,p:cnt(s,p,WORM),2),
'berg':(lambda s,p:cnt(s,p,MOUNT),2),
'zand':(lambda s,p:cnt(s,p,DES),2),
'graan':(lambda s,p:cnt(s,p,FARM),3),
'mana':(lambda s,p:cnt(s,p,s.ms),2),
'bouw':(lambda s,p:cities(s,p),3),
'metro':(lambda s,p:max([s.c[f] for f in R if s.own[f]==p] or [0]),2),
'keten':(lambda s,p:comp(s,p),6),
'reis':(lambda s,p:sum(any(s.own[f]==p for f in F3[q]) for q in range(4)),3),
'hof':(lambda s,p:cnt(s,p,HOF),3),
'dorp':(lambda s,p:sum(s.own[f]==p and s.c[f]>0 for f in R),2)}
ST=[['kroon','hof','reis'],['bouw','metro','dorp'],['graan','berg','zand'],['mana','poort','keten']]
SO={k:i for i,l in enumerate(ST) for k in l}
def stapel(rng):
  l=[rng.sample(x,3) for x in ST];o=[]
  for i in range(3):
    q=[0,1,2,3];rng.shuffle(q);o+=[l[j][i] for j in q]
  return o[::-1]
D=[]
for i in R:
  d={i:0};Q=[i]
  for x in Q:
    for n in N[x]:
      if n not in d:d[n]=d[x]+1;Q.append(n)
  D.append([d[j] for j in R])
class Y(Z):
  def __init__(s,par,rng):
    super().__init__({'set':[],**par},rng)
    s.pool=list(par.get('pool',SE));rng.shuffle(s.pool);s.pool=stapel(rng) if not par.get('pool') else s.pool;s.sty=rng.sample(range(4),4) if par.get('stijl') else None;s.ct=[0]*4;s.op=[];s.got=[0]*4;s.cl={};s.st={};s.potm={};s.hold2={};s.done2=set();s.pick=[None]*4;s.first=None;s.log=[];s.pos=0;s.lastmv=False
    s.S=par['sys'];s.zf=[];s.kv={};s.kn=0;s.lk={};s.pv={};s.eh={};s.goal=[[] for _ in range(4)];s.zs={};s.W=par.get('win',3);s.K=par.get('k',5)
  def cntall(s):
    s.cv={k:[SE[k][0](s,p) for p in range(4)] for k in s.op}
  def mn(s,k):return SE[k][1]
  def nieuw(s,rd):pass
  def lead(s,k,h=None):
    if k in s.lk:return s.lk[k]
    L=s.cv[k];m=max(L)
    if m<s.mn(k):return -1
    if h is not None and h>=0 and L[h]==m:return h
    w=[p for p in range(4) if L[p]==m];return w[0] if len(w)==1 else -1
  def upseal(s):pass
  def met(s,p):return (False,)
  def ns(s,p,own=True):return 0
  def cur(s,k):
    if s.S=='check':return s.lead(k)
    return s.lead(k,s.cl[k] if k in s.cl else s.hold2.get(k))
  def V(s,p):
    v=0;o=s.own;a=s.a;s.cntall()
    for f in R:
      if o[f]==p:
        v+=1+.35*(T[f]=='F')+.5*(f in s.ms)+.8*(f==0)+.5*s.c[f]
        th=max([a[n] for n in N[f] if o[n]>=0 and o[n]!=p] or [0])
        if th>2:v-=.5*max(0,min(1,(th-a[f])/4))
        v+=.03*min(a[f],10)
    v+=.12*min(s.mana[p],15)
    if s.par.get('kroning'):
      for q in range(4):
        if s.won(q) and o[0]==q:v+=(9+.15*a[0]) if q==p else -9-(6 if s.kv.get(q) else 0)
    if s.S=='kaart':
      for i,f in enumerate(s.zf):
        if f is None:continue
        q=o[f]
        if q==p:v+=5-.8*D[f][F3[p][2]]+(5 if s.got[p]==s.W-1 else 0)
        elif q>=0:v-=.6+(6 if s.got[q]==s.W-1 and f==F3[q][2] else 2 if f==F3[q][2] else 0)
        else:v+=.0
      return v
    if s.S=='draft':
      for k in s.goal[p]:
        x=s.cv[k][p]/s.th(k);v+=(2.5*min(1,x)+(4 if x>=1 else 0))*(1 if not s.sty else 1.6 if SO[k]==s.sty[p] else .8)
      for q in range(4):
        if q!=p:
          for k in s.goal[q]:
            if s.cv[k][q]>=s.th(k):v-=1.5+(12 if s.got[q]==s.W-1 else 0)
      return v
    if s.S=='bod':
      k=s.op[-1];w=1 if not s.sty else 1.6 if SO[k]==s.sty[p] else .5
      return v+w*2.2*min(4,s.cv[k][p])-.5*max(s.cv[k][q] for q in range(4) if q!=p)
    if s.S=='belofte':
      k=s.pick[p]
      if k:
        x=s.cv[k][p]/s.th(k);v+=4*min(1,x)+(5 if x>=1 else 0)
      for k in s.op:v+=.6*min(1,s.cv[k][p]/s.th(k))
      for q in range(4):
        if q!=p:
          for k in s.op:
            if (q,k) not in s.done2 and s.cv[k][q]>=s.th(k):v-=1.2+(5 if s.got[q]==s.W-1 else 0)
      return v
    for k in s.op:
      if k in s.done2:continue
      h=s.cur(k);m=max(s.cv[k]);w=1 if not s.sty else 1.6 if SO[k]==s.sty[p] else .5;v+=w*min(1,s.cv[k][p]/max(m,s.mn(k)))
      if s.S=='laden':
        st=s.st.get(k,[0]*4)
        if h==p:v+=w*(3+.6*st[p])+(5 if s.got[p]==s.W-1 else 0)
        elif h>=0:v-=.8+.5*st[h]+(4+st[h] if s.got[h]==s.W-1 else 0)
      elif s.S=='verdien':
        if h==p:v+=w*4+(5 if s.got[p]==s.W-1 else 0)+.5*s.potm.get(k,0)*(s.par.get('mana')=='pot')
        elif h>=0:v-=.8+(2 if s.cl.get(k)==h else 0)+(12 if s.got[h]==s.W-1 and s.cl.get(k)==h else 3 if s.got[h]==s.W-1 else 0)
      else:
        v+=3*w if h==p else 0
    if s.S=='check':
      n=[sum(s.lead(k)==q for k in s.op) for q in range(4)];dr=s.rd+1>=s.v0 or (s.rd>=s.v0 and not s.par.get('eind'))
      v+=min(n[p],s.W)*.8+(6+4*dr if n[p]>=s.W else 0)
      for q in range(4):
        if q!=p:v-=.5*min(n[q],s.W)+(3+11*dr if n[q]>=s.W else 2*dr if n[q]==s.W-1 else 0)
      return v
    if s.S=='los':
      n=[sum(s.cur(k)==q for k in s.op) for q in range(4)]
      if n[p]>=s.W:v+=6
      for q in range(4):
        if q!=p:v-=.5*min(n[q],s.W)+(14 if s.flag[q] and n[q]>=s.W else 0)
    return v
  def th(s,k):return SE[k][1]+(k in('poort','berg','zand','graan','mana','bouw','reis','hof','dorp'))+2*(k=='keten')
  def snap(s):return super().snap()
  def earn(s,p,k,rd):
    s.done2.add(k);s.got[p]+=1;s.log.append((rd,p,k,s.clp.get(k,-1),s.cll.get(k,False)))
    if s.first is None:s.first=p
    if s.par.get('mana')=='pot':s.mana[p]+=s.potm.get(k,0)
    s.sc=getattr(s,'sc',[[0]*4 for _ in range(4)]);s.sc[p][SO.get(k,0)]+=1
    return s.won(p) and not s.par.get('kroning')
  def won(s,p):
    if s.par.get('set34'):c=getattr(s,'sc',[[0]*4]*4)[p];return max(c)>=3 or sum(x>0 for x in c)>=3
    return s.got[p]>=s.W
  def end(s,rd,w):
    return dict(rd=rd,w=w,got=s.got,first=s.first,log=s.log,brk=s.broken,claims=s.claims,pos=s.order.index(w),open=len(s.op),takes=s.takes,lastw=s.lastactor==w,cst=s.cst,lt=s.lt,nb=s.nb,sty=s.sty and s.sty[w],stl=s.sty and [s.sty[l[1]]==SO.get(l[2],-1) for l in s.log],early=s.early,weak=getattr(s,'weak',None),strong=getattr(s,'strong',None),ch=getattr(s,'ch',[0]*4),hist=getattr(s,'hist',[]))
  def checkp(s,p,rd,o):
    s.cntall();n=sum(s.lead(k)==p for k in s.op);s.ch=getattr(s,'ch',[0]*4)
    if o:s.ch[o.index(p)]+=n
    if s.par.get('vast'):
      for k in s.op:
        if k in s.lk:continue
        if s.lead(k)==p:
          if s.pv.get(k)==p:s.lk[k]=p
          s.pv[k]=p
        elif s.pv.get(k)==p:del s.pv[k]
    al=[sum(s.lead(k)==q for k in s.op) for q in range(4)];b=s.par.get('bonus');s.hist=getattr(s,'hist',[]);s.hist.append((rd,p,n))
    if s.first is None and n:s.first=p
    if b=='mana':s.mana[p]+=n
    if b=='leger' and n:
      m=[f for f in R if s.own[f]==p]
      if m:s.a[max(m,key=lambda f:sum(s.own[x] not in(p,-1) for x in N[f]))]+=n
    ex=(b=='kaart' and n>0)+(s.par.get('hulp')=='kaart' and n==min(al) and n<max(al))
    if s.par.get('hulp')=='mana' and n==min(al) and n<max(al):s.mana[p]+=2
    for _ in range(ex):
      if not s.deck[p]:s.deck[p]=s.disc[p];s.disc[p]=[];s.r.shuffle(s.deck[p])
      if s.deck[p]:s.hand[p].append(s.deck[p].pop())
    if s.par.get('twee'):
      s.p3=getattr(s,'p3',{});ok=n>=s.W and s.p3.get(p)==rd-1
      if n>=s.W:s.p3[p]=rd
      return ok and rd>=s.par.get('v',6)
    return n>=s.W and rd>=s.par.get('v',6)
  def play(s):
    rng=s.r;s.seenset={};s.clp={};s.cll={};s.takes=[0]*4;s.cst=[0,0,0,0];s.lt=[0,0,0,0];s.lastactor=-1;s.early=None;seen={}
    for rd in range(1,9):
      prev=getattr(s,'order',None);s.order=order=[(rd-1+i)%4 for i in range(4)];s.rd=rd;s.v0=s.par.get('v',6);chk=set()
      if rd==4:
        q=[sum(f==p for f in s.own)+sum(s.a[i] for i in R if s.own[i]==p)/3+s.mana[p]/3 for p in range(4)];s.weak=q.index(min(q));s.strong=q.index(max(q))
      for _ in range(s.par.get('start',1) if rd==1 else 1):
        if s.S=='draft':
          if rd==1:s.op=s.pool[:];s.cntall()
          for p in sorted(order,key=lambda q:(s.got[q],order.index(q))):
            fr=[k for k in s.op if k not in s.done2 and not any(k in g for g in s.goal)]
            if fr and len(s.goal[p])<2:s.goal[p].append(max(rng.sample(fr,min(4,len(fr))),key=lambda k:s.cv[k][p]/s.th(k)*(1 if not s.sty else 1.6 if SO[k]==s.sty[p] else .7)))
        elif s.S=='kaart':
          c=[f for f in range(0,33) if T[f] in('C','W','M','D') and f not in s.zf];s.zf.append(rng.choice(c))
        elif s.par.get('cat'):s.nieuw(rd)
        elif s.pool:s.op.append(s.pool.pop())
      if s.S=='check' and s.par.get('rij') and len(s.op)>s.par['rij']:s.op=s.op[-s.par['rij']:]
      for k in s.op:
        if k not in s.done2:s.potm[k]=s.potm.get(k,0)+1
      if rd==5:
        s.cntall();b=s.got[:] if s.S not in('los','check') else [sum(s.cur(k)==q for k in s.op) for q in range(4)];m=max(b);s.early=b.index(m) if b.count(m)==1 else None
      s.cntall()
      for p in order:
        s.mana[p]+=2+sum(s.own[f]==p for f in s.ms)+2*(s.own[0]==p)
        if s.par.get('mana')=='loon':s.mana[p]+=s.got[p] if s.S!='los' else sum(s.cur(k)==p for k in s.op)
        mine=[f for f in R if s.own[f]==p]
        if not mine:
          e=[f for f in R if s.own[f]==-1 and s.a[f]==0] or [min(range(1,33),key=lambda f:s.a[f])];f=rng.choice(e);s.take(p,f,5);mine=[f]
        if s.S=='belofte':
          s.cntall();c=[k for k in s.op if (p,k) not in s.done2];s.pick[p]=max(c,key=lambda k:s.cv[k][p]/s.th(k)*(1 if not s.sty else 1.6 if SO[k]==s.sty[p] else .6)+rng.random()*.15) if c else None
        n=2+sum(T[f]=='F' for f in mine);z=s.snap();bb=None
        for f in mine:
          s.a[f]+=n;v=s.V(p);s.back(z)
          if bb is None or v>bb[0]:bb=(v,f)
        s.a[bb[1]]+=n
        while len(s.hand[p])<5:
          if not s.deck[p]:s.deck[p]=s.disc[p];s.disc[p]=[];rng.shuffle(s.deck[p])
          s.hand[p].append(s.deck[p].pop())
      act=set(order)
      while act:
        for p in order:
          if p not in act:continue
          if not s.hand[p]:act.discard(p);continue
          s.cntall()
          if s.par.get('kroning') and p in s.kv and s.own[0]==p and len(s.kv[p])>=3:return s.end(rd,p)
          if s.S=='check' and not s.par.get('eind') and p not in chk:
            tn=s.tn=getattr(s,'tn',{});tn[p,rd]=tn.get((p,rd),0)+1
            if tn[p,rd]==s.par.get('bt',2):chk.add(p)
            if p in chk and s.checkp(p,rd,order):return s.end(rd,p)
          if s.S=='verdien':
            for k in list(s.cl):
              if s.cl[k]==p and s.lead(k,p)==p and len(seen[k])>=3:
                del s.cl[k];s.cst[2*s.cll[k]+1]+=1
                if s.earn(p,k,rd):return s.end(rd,p)
          if s.S=='laden':
            for k in s.op:
              if k not in s.done2 and s.hold2.get(k)==p and s.lead(k,p)==p:
                s.st.setdefault(k,[0]*4)[p]+=1
                if s.st[k][p]>=s.K:
                  s.clp[k]=order.index(p)
                  if s.earn(p,k,rd):return s.end(rd,p)
          if s.S=='draft':
            for k in list(s.goal[p]):
              if (p,k) in seen and s.cv[k][p]>=s.th(k) and len(seen[p,k])>=3:
                s.goal[p].remove(k);s.clp[k]=s.zs[p,k][0];s.cll[k]=s.zs[p,k][1];s.cst[2*s.cll[k]+1]+=1
                if s.earn(p,k,rd):return s.end(rd,p)
          if s.S=='kaart':
            h=F3[p][2]
            for i,f in enumerate(s.zf):
              if f==h and s.own[h]==p and (p,i) in seen and len(seen[p,i])>=3:
                s.zf[i]=None;s.clp[i]=s.zs[p,i][0];s.cll[i]=s.zs[p,i][1];s.cst[2*s.cll[i]+1]+=1
                if s.earn(p,i,rd):return s.end(rd,p)
            mv=[i for i,f in enumerate(s.zf) if f is not None and f!=h and s.own[f]==p]
            if mv and s.own[h]==p and rng.random()<.75:
              i=min(mv,key=lambda i:D[s.zf[i]][h]);f=s.zf[i];best_=f
              for a1 in [f]+[n for n in N[f] if s.own[n]==p]:
                for b1 in [a1]+[n for n in N[a1] if s.own[n]==p]:
                  if D[b1][h]<D[best_][h]:best_=b1
              if best_!=f and s.a[f]>1:
                s.zf[i]=best_;s.a[f]-=1;s.a[best_]+=1;c=s.hand[p].pop();s.disc[p].append(c)
                if best_==h:seen[p,i]=set();s.zs[p,i]=(order.index(p),False);s.claims+=1
                for (q,j) in list(seen):
                  if q!=p and s.zf[j]==F3[q][2]:seen[q,j].add(p)
                s.nb=getattr(s,'nb',[0,0]);s.nb[0]+=1;continue
          if s.S=='los' and s.flag[p]:
            if sum(s.cur(k)==p for k in s.op)>=s.W and len(seen[p])>=3:return s.end(rd,p)
          ok=s.beurt(p);L_=not any(len(s.hand[q]) and q in act for q in range(4) if q!=p);s.nb=getattr(s,'nb',[0,0]);s.nb[L_]+=1
          if not ok:act.discard(p)
          s.lastactor=p;s.nb=getattr(s,'nb',[0,0]);s.cntall();s.ct[order.index(p)]+=1;last=not any(len(s.hand[q]) and q in act for q in range(4) if q!=p)
          if s.par.get('kroning'):
            for q in list(s.kv):
              if s.own[0]!=q:del s.kv[q]
              elif q!=p:s.kv[q].add(p)
            if s.won(p) and s.own[0]==p and p not in s.kv:s.kv[p]=set();s.kn+=1
          for k in list(s.cl):
            if s.lead(k,s.cl[k])!=s.cl[k]:s.broken+=1;s.cst[2*s.cll[k]]+=1;del s.cl[k]
            elif s.cl[k]!=p:seen[k].add(p)
          for k in s.op:
            if k in s.done2:continue
            h=s.lead(k,s.hold2.get(k));s.lt[2+last]+=.0
            if h!=s.hold2.get(k,-1):
              if h==p:s.takes[order.index(p)]+=1;s.lt[last]+=1
              s.hold2[k]=h
            if s.S=='verdien' and h==p and (rd>=s.par.get('v',1)) and k not in s.cl:
              s.cl[k]=p;seen[k]=set();s.claims+=1;s.clp[k]=order.index(p);s.cll[k]=last
          if s.S in('draft','kaart'):
            for key in list(seen):
              q,k=key
              okk=(k in s.goal[q] and s.cv[k][q]>=s.th(k)) if s.S=='draft' else (s.zf[k]==F3[q][2] and s.own[F3[q][2]]==q)
              if s.S=='draft' and (q,k) in s.done2 or s.S=='kaart' and s.zf[k] is None:continue
              if not okk:
                if s.S=='kaart' or k in s.goal[q]:s.broken+=1;s.cst[2*s.zs[key][1]]+=1
                del seen[key]
              elif q!=p:seen[key].add(p)
            for k in (s.goal[p] if s.S=='draft' else [i for i,f in enumerate(s.zf) if f==F3[p][2] and s.own[f]==p]):
              if (p,k) not in seen and (s.S=='kaart' or s.cv[k][p]>=s.th(k)):seen[p,k]=set();s.zs[p,k]=(order.index(p),last);s.claims+=1
          if s.S=='los':
            for q in range(4):
              c=sum(s.cur(k)==q for k in s.op)
              if s.flag[q]:
                if c<s.W:s.flag[q]=None;s.broken+=1
                elif q!=p:seen[q].add(p)
              elif q==p and c>=s.W and rd>=s.par.get('v',5):s.flag[q]=(True,);seen[q]=set();s.claims+=1
      s.cntall()
      if s.S=='check' and s.par.get('eind'):
        w=[p for p in order if s.checkp(p,rd,order)]
        if w:return s.end(rd,max(w,key=lambda p:(sum(s.lead(k)==p for k in s.op),s.own[0]==p)))
      if s.S=='los':
        for k in s.op:
          h=s.cur(k)
          if h>=0 and h!=s.eh.get(k):s.log.append((rd,h,k,order.index(h),False))
          s.eh[k]=h
      if s.S=='belofte':
        for p in order:
          k=s.pick[p]
          if k and s.cv[k][p]>=s.th(k):
            s.done2.add((p,k));s.got[p]+=1;s.log.append((rd,p,k,order.index(p),False))
            if s.first is None:s.first=p
        m=max(s.got)
        if m>=s.W:
          c=[p for p in range(4) if s.got[p]==m];s.tie=len(c)>1
          return s.end(rd,max(c,key=lambda p:(s.own[0]==p,sum(x==p for x in s.own))))
      if s.S=='bod':
        k=s.op[-1];B=[0]*4
        for p in range(4):
          c=s.cv[k][p]
          if c>0:
            wt=(1.2 if s.got[p]==s.W-1 else .8)*(1 if not s.sty else 1.3 if SO[k]==s.sty[p] else .7);B[p]=min(s.mana[p],int(s.mana[p]*wt*rng.uniform(.3,.9)))
        X=[2*s.cv[k][p]+B[p] if s.cv[k][p]>0 else -1 for p in range(4)];m=max(X);w=[p for p in range(4) if X[p]==m]
        if len(w)>1:mm=max(s.cv[k][p] for p in w);w=[p for p in w if s.cv[k][p]==mm]
        for p in range(4):s.mana[p]-=B[p] if p in w else (B[p]+1)//2
        if m>0 and len(w)==1:
          s.clp[k]=order.index(w[0]);s.most=getattr(s,'most',0)+(s.cv[k][w[0]]==max(s.cv[k]));
          if s.earn(w[0],k,rd):return s.end(rd,w[0])
      for p in range(4):s.disc[p]+=s.hand[p];s.hand[p]=[]
      if s.rest:s.ms.append(s.rest.pop())
    if s.S in('los','check'):s.got=[sum(s.cur(k)==q for k in s.op) for q in range(4)]
    if s.S=='laden':x=[sum(v[q] for k,v in s.st.items() if k not in s.done2) for q in range(4)]
    else:x=[sum(s.cur(k)==q for k in s.op if k not in s.done2) if s.S in('verdien','los') else 0 for q in range(4)]
    w=max(range(4),key=lambda p:(s.got[p],x[p] if s.S=='laden' else 0,s.own[0]==p,sum(f==p for f in s.own)))
    return s.end(9,w)
def run2(a):return Y(a[0],random.Random(a[1])).play()
def b2(par,n=160):
  with Pool() as P:L=P.map(run2,[(par,i) for i in range(n)],5)
  r=Counter(x['rd'] for x in L);pct=lambda c:[round(100*c[i]/max(1,sum(c.values() if isinstance(c,dict) else c))) for i in range(4)]
  print(par);print(' ronde',{k:round(100*r[k]/n) for k in range(2,10)},'gem.',round(sum(x['rd'] for x in L)/n,1),'claims',round(sum(x['claims'] for x in L)/n,1),'gebr',round(sum(x['brk'] for x in L)/max(1,sum(x['claims'] for x in L)),2),'verdiend/spel',round(sum(sum(x['got']) for x in L)/n,1))
  C=[sum(x['cst'][i] for x in L) for i in range(4)];l=[sum(x['lt'][i] for x in L) for i in range(2)];nb=[sum(x['nb'][i] for x in L) for i in range(2)]
  print('  claim lukt gewone beurt/laatste beurt',[round(C[i+1]/max(1,C[i]+C[i+1]),2) for i in (0,2)],'n',C,'zegel gepakt per beurt gewoon/laatste',[round(l[i]/max(1,nb[i]),2) for i in range(2)],'stijl winnaar',pct(Counter(x['sty'] for x in L if x['sty'] is not None)),'telling-winnaar was laatste',round(sum(x['lastw'] for x in L if x['rd']==9)/max(1,r[9]),2))
  G=[x for x in L if x['weak'] is not None];ch=[sum(x['ch'][i] for x in L) for i in range(4)]
  print('  ZWAKSTE bord na r3 wint',round(100*sum(x['weak']==x['w'] for x in G)/len(G)),'STERKSTE',round(100*sum(x['strong']==x['w'] for x in G)/len(G)),'check per plek',[round(100*c/max(1,sum(ch))) for c in ch],'pakt per ronde',round(sum(sum(x['takes']) for x in L)/sum(min(8,x['rd']) for x in L),1))
  z=[]
  for x in L:
    h={p:n for rd,p,n in x['hist'] if rd==5}
    if len(h)==4 and x['rd']>5:z.append(h[x['w']]==min(h.values()) and min(h.values())<max(h.values()))
  if z:print('  winnaar had bij r5 de minste zegels',round(100*sum(z)/len(z)),'zegels bij r5 check',round(sum(n for x in L for rd,p,n in x['hist'] if rd==5)/n,1))
  tk=[sum(x['takes'][i] for x in L) for i in range(4)];ep=Counter(l[3] for x in L for l in x['log'])
  e=[x for x in L if x['early'] is not None and x['rd']>5]
  print(' winnaar plek in ronde',pct(Counter(x['pos'] for x in L)),'gepakt per plek',[round(100*t/max(1,sum(tk))) for t in tk],'verdiend per plek',pct(ep),'eerste zegel wint',round(sum(x['first']==x['w'] for x in L)/n,2),'koploper r5 wint',round(sum(x['early']==x['w'] for x in e)/max(1,len(e)),2),len(e),'per zegel',Counter(l[2] for x in L for l in x['log']).most_common(),flush=True)
  sys.stdout.flush();return L
