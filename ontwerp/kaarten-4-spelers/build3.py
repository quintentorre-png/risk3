import json
M=json.load(open('klassiek.json'));assert len(M)==4
for m in M:
    k=0
    for t in m['tiles']:
        if t['t'] not in 'CV': k+=1;t['num']=k
open('index3.html','w').write(open('page3.html').read().replace('__DATA__',json.dumps(M,separators=(',',':'))))
