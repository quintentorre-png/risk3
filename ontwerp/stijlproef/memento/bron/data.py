from kaart import *
v=[]
for i,t in enumerate(T):
    c=t.get('cel',[]) if t['t'] not in 'D' else []
    dicht={'C':[], 'M':[0],'F':[0],'W':[0],'2':[],'3':[t.get('bron',0)]}.get(t['t'],[])
    sl=[]
    for k,q in enumerate(c):
        if k in dicht: continue
        x,y=P(*q); y+= -5 if t['t']=='C' and k==0 else 0
        sl.append([k,round(x,1),round(y,1)])
    # schildplek: midden tussen de vakken
    if t['t']=='C': s=P(0,40)
    elif t['t']=='D': s=P(t['x'],t['y']+ (0 if abs(t['x'])>5 else 6*(1 if t['y']<0 else -1)))
    elif t['t']=='W': s=P(c[0][0],c[0][1]+30)
    elif t['t']=='3':
        m=np.mean(c,0); s=P(*m)
    else: m=np.mean(c,0); s=P(*m)
    if t['t']=='D': 
        a=np.array(omtrek(t['d'])[0]); s=((a[:,0].min()+a[:,0].max())/2,(a[:,1].min()+a[:,1].max())/2)
    d=''.join('M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in o)+'Z' for o in omtrek(t['d'],6))
    v.append(dict(i=i,s=SOORT[t['t']],o=eig.get(i,'leeg'),l=legers.get(i,0),d=d,p=[round(float(s[0]),1),round(float(s[1]),1)],b=sl,n=t['n']))
assert sum(len(x['b']) for x in v)==43
for i,t in enumerate(T): assert all(i in T[n]['n'] for n in t['n'])
open('uit/velden.js','w').write('const VELDEN='+json.dumps(v,separators=(',',':'))+';const STEDEN='+json.dumps(steden)+';')
print(sum(len(x['b']) for x in v),[ (x['i'],x['s'],x['p']) for x in v if x['s'] in('Woestijn','Hoofdstad')])
