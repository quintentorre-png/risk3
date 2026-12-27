# Maakt index.html uit pagina.html en kaarten.js
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
open('index.html','w').write(open('pagina.html').read().replace('__KAARTEN__',open('kaarten.js').read()))
