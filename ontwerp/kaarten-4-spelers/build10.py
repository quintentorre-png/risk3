import json
M=json.load(open('honing.json'));assert len(M)==10
for m in M:
    k=0
    for t in m['tiles']:
        if t['t'] not in 'CV': k+=1;t['num']=k
open('index10.html','w').write(open('page10.html').read().replace('__DATA__',json.dumps(M,separators=(',',':'))))
