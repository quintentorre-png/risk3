"""De kaarten van de facties klaarzetten: de prent van de gewone kaart met de naam en de tekst van de factie (src/regels/facties.js).
   python3 tools/kaart_factie.py [horde-3 pact-5 6 ...]   zonder lijst: allemaal. Alleen een nummer = de gewone kaart opnieuw met de tekst uit kaarten.js.
   Maakt assets/kaart/heel/<factie>-<nummer>-<0|1>.webp. Heeft een factiekaart een eigen prent, zet die dan als 448 bij 436 in tools/factieprent/<factie>-<nummer>.webp;
   het bewegende beeld (src/ani/speelkaarten-factie.js) pakt dan dezelfde tekening uit assets/doos/<factie>-<nummer>.webp."""
import json, os, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
W = Path(__file__).resolve().parent.parent; P = Path('/mnt/project-files/facties'); D = Path(tempfile.mkdtemp()); HEEL = W / 'assets/kaart/heel'
ID = {1: 'nc3-magier', 2: 'nb6-herinnering', 3: 'nb12-vrouw', 4: 'nc3-heer', 5: 'nc5-oogst', 6: 'nc2-bouwmeester', 7: 'nba-genade', 8: 'nc5-oordeel', 9: 'nc4-beloofd', 10: 'nc1-opmars'}  # zelfde lijst als kaart_tien.py
js = "const vm=require('vm'),fs=require('fs');vm.runInThisContext(['kaart-poorten','kaarten','facties'].map(f=>fs.readFileSync('src/regels/'+f+'.js','utf8')).join('\\n')+';globalThis.U=[...KAART.map((k,c)=>k&&[\"\",NR[c],k]),...Object.entries(FACTIE).flatMap(([f,F])=>Object.entries(F.kaart).map(([c,k])=>[f,NR[c],k]))].filter(Boolean)');console.log(JSON.stringify(U))"
kaarten = json.loads(subprocess.run(['node', '-e', js], cwd=W, check=True, capture_output=True, text=True).stdout)
for f in ('fell.ttf', 'cr.ttf', 'letters.css'): shutil.copy(P / 'de-horde/script' / f, D / f)
(D / 'kl').mkdir(); shutil.copy(P / 'beeld/k9/kl/ma.png', D / 'kl/ma.png')
onder = Image.open(P / 'beeld/k9/nc3-heer.png').convert('RGBA').resize((630, 1080)).crop((0, 580, 630, 1080)); L = []
for f, nr, k in kaarten:
    i = f'{f}-{nr}' if f else str(nr)
    if sys.argv[1:] and i not in sys.argv[1:] or not f and not sys.argv[1:]: continue
    im = Image.open(P / f'lab/b/n-{ID[nr]}-g.webp').convert('RGBA').resize((630, 1080), 3); eigen = W / f'tools/factieprent/{i}.webp'
    if i == 'spuwer-4': im = Image.open(P / 'beeld/k9/nc3-heer.png').convert('RGBA').resize((630, 1080), 3)  # zonder SNEL: in een gevecht doet hij niets
    if eigen.exists(): im.paste(Image.open(eigen).convert('RGBA').resize((560, 545), 3), (34, 34))
    im.paste(onder, (0, 580)); im.save(D / f'{i}.png'); x = k[5] if len(k) > 5 and k[5] else ''
    L += [[i, 'g', nr, k[0], '', k[3], x], [i, 'u', nr, k[0], '', k[4], x]]
s = (P / 'de-horde/script/schiet9.js').read_text().replace('file:///root/k9/', 'file://' + str(D) + '/'); (D / 's.js').write_text(s); (D / 'l.json').write_text(json.dumps(L))
subprocess.run(['node', 's.js', 'l.json'], cwd=D, check=True)
for i, z, *_ in L: Image.open(D / f'uit-{i}-{z}.png').convert('RGBA').resize((504, 864), Image.LANCZOS).save(HEEL / f'{i}-{int(z == "u")}.webp', quality=90, method=6)
if any(i == 'spuwer-4' for i, *_ in L):
    for k in '01': a, b = (Image.open(W / f'assets/kaart/lijst/{n}-{k}.webp').convert('RGBA') for n in (5, 4)); a.paste(b.crop((202, 19, 302, 101)), (202, 19)); a.save(W / f'assets/kaart/lijst/spuwer-4-{k}.webp', quality=90, method=6)
print(len(L), 'beelden'); shutil.rmtree(D)
