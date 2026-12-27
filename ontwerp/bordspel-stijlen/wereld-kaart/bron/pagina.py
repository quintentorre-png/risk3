import json,shutil
D=json.load(open('src/data.json')); V=[v for l in D['vw'].values() for v in l]; S=1.12
h=[v for v in V if v[0]=='hoeve']
L=dict(zeg=D['zeg'],zee=D['zee'],top=D['top'],rook=[[round(v[1]-8.4*S,1),round(v[2]-55*S,1)] for v in h],wiek=[[round(v[1]+25*S,1),round(v[2]-44*S,1)] for v in h],kelk=[[v[1],v[2]] for v in V if v[0]=='mana'],mijn=[[v[1],v[2]] for v in V if v[0]=='poort'])
B='boerderij';F='vesting';T='schutterstoren'
d=dict(**L,sl=D['sl'],begin={'10.0':B,'10.1':T,'11.0':F,'11.2':B,'22.0':F,'22.1':B,'16.0':F,'16.1':T,'13.0':B,'9.0':T,'9.2':F,'18.0':B,'7.0':F,'15.0':B,'24.1':T,'8.0':T,'14.1':F,'19.0':F})
j=lambda o:json.dumps(o,separators=(',',':'))
vul=lambda n,o:open(n).read().replace('/*CSS*/',open('leven.css').read()).replace('/*JS*/',open('leven.js').read()).replace('/*DATA*/',j(o))
open('steden/index.html','w').write(vul('pagina-steden.html',d)); open('uit/index.html','w').write(vul('pagina-kaart.html',L))
for m in ('steden','uit'): shutil.copy('uit/img/kaart-zonder-wegen.webp',m+'/img/kaart.webp')
import os; os.makedirs('zegels/img',exist_ok=True)
open('zegels/index.html','w').write(open('pagina-zegels.html').read().replace('/*DATA*/',j(D['zeg']))); __import__('PIL.Image').Image.open('src/zonder.png').convert('RGB').save('zegels/img/kaart.webp',quality=88)
