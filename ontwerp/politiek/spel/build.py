# Maakt index.html (proefversie met politiek) uit de losse bestanden
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('pagina.html').read()
for k,f in dict(KAART='kaart.js',ENGINE='engine.js',AI='ai-politiek.js',POLITIEK='politiek.js',SPANNING='spanning.js',SCHERM='scherm-politiek.js').items():s=s.replace('__%s__'%k,open(f).read())
open('index.html','w').write(s)
