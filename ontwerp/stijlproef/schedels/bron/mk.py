import json
d=json.load(open('data.json'))
html=open('sjabloon.html').read().replace('/*DATA*/',json.dumps(d,separators=(',',':')))
open('uit/index.html','w').write(html)
