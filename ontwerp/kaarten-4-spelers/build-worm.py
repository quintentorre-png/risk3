import json
M=json.load(open('worm.json'));assert len(M)==3
for m in M:
    k=0
    for t in m['tiles']:
        if t['t'] not in 'CV': k+=1;t['num']=k
open('index-worm.html','w').write(open('page-worm.html').read().replace('__DATA__',json.dumps(M,separators=(',',':'))))
