import json
M=json.load(open('maps.json'))
for m in M:
    k=0
    for t in m['tiles']:
        if t['t'] not in 'CV': k+=1;t['num']=k
    T=m['tiles'];D={i for i,t in enumerate(T) if t['t']=='D'};best=0;seen=set()
    for i in D:
        q=[i];c=set()
        while q:
            u=q.pop()
            if u in c: continue
            c.add(u);q+=[v for v in T[u]['n'] if v in D]
        best=max(best,len(c))
    top=sorted(range(len(T)),key=lambda i:-len(T[i]['n']))[:5]
    # symmetrisch contact en wie met wie
    pair={}
    for a,b in m['edges']:
        k=tuple(sorted((T[a]['h'],T[b]['h'])))
        if k[0]!=k[1] and k[0]>=0: pair[k]=pair.get(k,0)+1
    print(m['id'],'woestijn',len(D),'aaneen',best,'top',[(T[i]['t'],len(T[i]['n'])) for i in top],pair,'minschaal',[ (i,t['s']) for i,t in enumerate(T) if t['s']<1],{h['slots'] for h in m['homes']},{h['front'] for h in m['homes']})
open('index.html','w').write(open('page.html').read().replace('__DATA__',json.dumps(M,separators=(',',':'))))
