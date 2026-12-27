import json,re
m=json.load(open('../kaarten-4-spelers/kruisvuur.json'))[0]
t=[dict(t=x['t'],x=0 if i==0 else round(x['x']),y=round(x['y']),n=x['n'],d=re.sub(r'-?\d+\.\d+',lambda q:str(round(float(q[0]))),x['d'])) for i,x in enumerate(m['tiles'])]
open('systemen.html','w').write(open('page-systemen.html').read().replace('__TILES__',json.dumps(t,separators=(',',':'))))
