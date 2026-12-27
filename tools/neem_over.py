#!/usr/bin/env python3
"""Neemt het spel over uit de gedeelde projectmap (/mnt/project-files/spel) zolang andere taken daar nog aan werken.
Knipt pagina.html in index.html en src/stijl.css, kopieert de losse bestanden en zet de haken voor de animaties
in scherm.js. Klopt een haak niet meer met de bron, dan stopt het met een fout in plaats van iets half te doen.
Gebruik: python3 tools/neem_over.py [bronmap]"""
import re, shutil, sys, os
bron = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/spel'
hier = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(hier)
PLEK = {'kaart.js': 'src/regels', 'engine.js': 'src/regels', 'brein.js': 'src/bots', 'ai.js': 'src/bots', 'politiek.js': 'src/bots', 'praat.js': 'src/scherm'}
for f, d in PLEK.items():
    os.makedirs(d, exist_ok=True); shutil.copy(f'{bron}/{f}', f'{d}/{f}')

# de pagina: stijl eruit, losse scripts erin
s = open(f'{bron}/pagina.html').read()
m = re.search(r'<style>\n(.*?)</style>', s, re.S); assert m, 'geen <style> in pagina.html'
open('src/stijl.css', 'w').write(m.group(1))
s = s.replace(m.group(0), '<link rel="stylesheet" href="src/stijl.css">\n<link rel="stylesheet" href="src/scherm/wereld.css">\n<link rel="stylesheet" href="src/ani/ani.css">')
m = re.search(r'<script>\n__KAART__.*?</script>', s, re.S); assert m, 'geen scriptblok in pagina.html'
s = s.replace(m.group(0), '<script src="src/laad.js"></script>')
open('index.html', 'w').write(s)

# scherm.js met de haken voor de animaties
s = open(f'{bron}/scherm.js').read()
def haak(oud, nieuw):
    global s
    assert s.count(oud) == 1, f'haak past niet meer ({s.count(oud)} keer gevonden): {oud[:70]}'
    s = s.replace(oud, nieuw)
# 0. het getekende bord: de plekken van alles, en het tekenen van de kaart
haak("t.t==='F'||t.t==='M'?{leg:m,k:uit(c[0]),s:[uit(c[1])]}:{leg:m,s:c.map(uit)}});", "t.t==='F'||t.t==='M'?{leg:m,k:uit(c[0]),s:[uit(c[1])]}:{leg:m,s:c.map(uit)}});WERELD.plekken(PL,PC);")
haak("const tekenKaart=()=>{", "const tekenKaart=()=>{if(WERELD.aan)return WERELD.teken();")
# 1. voor elk antwoord de oude stand onthouden, erna de animaties spelen en dan pas verder
haak("const zeg=a=>{const v=S.vraag,mensen=mens(v.p);", "const zeg=a=>{const v=S.vraag,mensen=mens(v.p),oud=vlug||typeof REGIE==='undefined'||!ANI.aan()?null:JSON.parse(JSON.stringify(S));")
haak("if(mensen)logVan=Math.min(logVan,S.log.length);bewaar();verder()};", "if(mensen)logVan=Math.min(logVan,S.log.length);bewaar();naAni(oud,v,a)};\n"
     "// ANI: eerst de nieuwe stand tekenen, dan laten zien wat er gebeurde, dan pas verder. Een nieuw antwoord breekt de animatie af.\n"
     "let aniNr=0,aniMs=0;const naAni=(O,v,a)=>{if(!O){verder();return}clearTimeout(klok);teken();const n=++aniNr;REGIE.speel(O,S,v,a,{snel:900/tempo*(mens(v.p)?1:1.3)*(v.t==='opzet'||v.t==='kaartje'?1.8:1)}).then(ms=>{if(n!==aniNr||!S)return;aniMs=ms||0;try{verder()}finally{aniMs=0}})};")
# 2. een computerspeler wacht niet nog eens zo lang als de animatie al duurde
haak("vlug&&!met?12:v.t==='zien'&&met?Math.max(1700,w):w)}", "vlug&&!met?12:Math.max(Math.min(w,tempo*.3),(v.t==='zien'&&met?Math.max(1700,w):w)-aniMs))}")
# 3. na elke keer tekenen: wat blijft staan (aanvalsleger, stenen) volgt de stand
haak("zichtbaar();$('log').innerHTML=S.log.slice(-60).reverse().map(regel).join('')};", "zichtbaar();$('log').innerHTML=S.log.slice(-60).reverse().map(regel).join('');if(typeof REGIE!=='undefined')REGIE.sync(S)};")
# 4. terug en opnieuw beginnen breken een lopende animatie af
haak("const terug=()=>{const x=stapelTerug.pop();if(!x)return;", "const terug=()=>{const x=stapelTerug.pop();if(!x)return;aniNr++;if(typeof REGIE!=='undefined')REGIE.stop();")
haak("const naarBegin=()=>{clearTimeout(klok);", "const naarBegin=()=>{clearTimeout(klok);aniNr++;if(typeof REGIE!=='undefined'){REGIE.stop();REGIE.sync(null)}")
os.makedirs('src/scherm', exist_ok=True); open('src/scherm/scherm.js', 'w').write(s)
t = open(f'{bron}/test.js').read()
oud = "['kaart.js','engine.js','brein.js','ai.js','politiek.js'].map(f=>fs.readFileSync(d+f,'utf8'))"
assert t.count(oud) == 1, 'test.js laadt zijn bestanden anders dan verwacht'
os.makedirs('test', exist_ok=True)
open('test/potjes.js', 'w').write(t.replace(oud, "['regels/kaart.js','regels/engine.js','bots/brein.js','bots/ai.js','bots/politiek.js'].map(f=>fs.readFileSync(d+'../src/'+f,'utf8'))"))
print('overgenomen uit', bron)
