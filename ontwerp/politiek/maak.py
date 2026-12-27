# Maakt de voorstelpagina. Tekens, kaart en stand komen uit de proefversie, zodat ze gelijk blijven.
import re,os
d=os.path.dirname(os.path.abspath(__file__))+'/../'
d=d if os.path.exists(d+'scherm-politiek.js') else os.path.dirname(os.path.abspath(__file__))+'/spel/'
sch=open(d+'scherm-politiek.js').read()
ic=sch[sch.index("const LN="):sch.index("const mix=")]
zin=sch[sch.index("const ic=(k"):sch.index("const inWoorden=")]
pl=sch[sch.index("const PL="):sch.index("let S=null")]
eng=open(d+'engine.js').read();naam=re.search(r"const naam=.*",eng)[0]
p=open(os.path.dirname(os.path.abspath(__file__))+'/voorstel-bron.html').read()
p=p.replace('__CODE__',"\n".join([open(d+'kaart.js').read(),"const PN=['Blauw','Roze','Groen','Oranje'],PC=['#58a4f0','#ec7fb4','#5cc27f','#f79a50'];",naam,ic,pl,zin,open(d+'spanning.js').read()]))
open(os.path.dirname(os.path.abspath(__file__))+'/voorstel.html','w').write(p)
