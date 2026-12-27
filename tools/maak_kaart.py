# Zet kruisvuur.json om naar de velden die het spel nodig heeft
import json,re
m=json.load(open('/mnt/project-files/kaarten-4-spelers/kruisvuur.json'))[0]
r=lambda s:re.sub(r'-?\d+\.\d+',lambda q:str(round(float(q[0]))),s)
print('const T='+json.dumps([dict(t=x['t'],x=0 if i==0 else round(x['x']),y=round(x['y']),n=x['n'],c=[[round(a),round(b)] for a,b in x.get('cel',[])],d=r(x['d']),l=r(x.get('in',''))) for i,x in enumerate(m['tiles'])],separators=(',',':'))+';')
