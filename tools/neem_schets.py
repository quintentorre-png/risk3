#!/usr/bin/env python3
"""Maakt src/ani/schets.js uit de schetsen van ronde 2 (ontwerp/animaties/ronde2).

De schetsen zijn tekenfuncties op een canvas: elke scène is een zuivere functie van de tijd.
Ze gebruiken korte namen (c, P, h, S, W) die met het spel zouden botsen. Daarom gaan ze samen in
één afgesloten blok, met een paar vaste aanpassingen:
  - het bord en de legers tekenen ze niet meer zelf: het echte bord ligt eronder
  - de camera van de schets stuurt de camera van het echte bord (HAAK.cam)
  - de speler, de boerderijen van de oogst en de zegels van de winnaar zijn in te stellen
Draaien: python3 tools/neem_schets.py
"""
import pathlib, re

WORTEL = pathlib.Path(__file__).resolve().parent.parent
BRON = WORTEL / 'ontwerp' / 'animaties' / 'ronde2'
lees = lambda n: (BRON / n).read_text(encoding='utf8')


def vervang(tekst, oud, nieuw, n=1, regex=False):
    """Vervangt precies n keer en stopt met een duidelijke fout als de schets veranderd is."""
    if regex:
        uit, k = re.subn(oud, lambda m: nieuw, tekst, flags=re.M)
    else:
        k = tekst.count(oud)
        uit = tekst.replace(oud, nieuw)
    if n is not None and k != n:
        raise SystemExit(f'verwacht {n} keer, gevonden {k} keer: {oud[:70]}')
    return uit


doek = lees('doek.js')
doek = vervang(doek, 'c.setTransform(1,0,0,1,0,0);c.globalAlpha=kl(a);c.fillStyle=kleur;c.fillRect(0,0,c.canvas.width,c.canvas.height)',
               'c.setTransform(BASIS);c.globalAlpha=kl(a);c.fillStyle=kleur;c.fillRect(0,0,W,H)')
doek = vervang(doek, 'camera(x,y,z,vrij);f();', 'camera(x,y,z,vrij);HAAK.cam&&HAAK.cam(x,y,z,vrij);f();')
doek = vervang(doek, r'^const tekenBord=.*$', 'const tekenBord=()=>{};', regex=True)
doek = vervang(doek, r'^const bezet=.*$', 'const bezet=()=>{};', regex=True)
doek = vervang(doek, 'const wereld=(f,[x,y,z,vrij]=[W/2,H/2,1],[k=0,t=0]=[])=>{c.save();', 'const wereld=(f,[x,y,z,vrij]=[W/2,H/2,1],[k=0,t=0]=[])=>{if(HAAK.vast){f();return}c.save();')
doek = vervang(doek, '=>{const b=ruiter?66:44;', '=>{if(HAAK.geenStuk)return;const b=ruiter?66:44;')
doek = vervang(doek, 'const stad=(k,x,y,b=88,o={})=>prent(', 'const stad=(k,x,y,b=88,o={})=>HAAK.geenStuk?0:prent(')
doek = vervang(doek, "f='Goudy'", "f='\"Grenze Gotisch\",serif'")
doek = vervang(doek, 'c.font=`${g}px ${f}`', 'c.font=`700 ${g}px ${f}`')

s1 = lees('s1.js')
s1 = vervang(s1, r'^const WIEKEN=.*$', 'const WIEKEN=()=>{};', regex=True)
s1 = vervang(s1, 'const OF=[18,26,25,17];', 'let OF=[18,26,25,17],OFM=[780,900],OST=.42;')
s1 = vervang(s1, 'bocht([[300,900],[430,905],[720,930],[1060,880],[1210,700]],10)', 'bocht(OFPAD(),10)')
s1 = vervang(s1, 'const s=1+k*.42,[lx,ly]=LP(f)', 'const s=1+k*OST,[lx,ly]=LP(f)')
s1 = vervang(s1, "nacht(.34*q*(1-na),780,900,900,'#3a1a08',.5)", "nacht(.34*q*(1-na),OFM[0],OFM[1],900,'#3a1a08',.5)")
s1 = vervang(s1, 'y=850+hz(i,2)*170', 'y=OFM[1]-50+hz(i,2)*170')
s1 = vervang(s1, 'y:760+h(i,2)*300', 'y:OFM[1]-140+h(i,2)*300')
for oud, nieuw in (('VP[24]', 'VP[DOEL]'), ('dood(24,', 'dood(DOEL,'), ('doemrand(24,', 'doemrand(DOEL,')):
    s1 = vervang(s1, oud, nieuw, n=None)
s1 = vervang(s1, 'const O24=LP(24);', 'let O24=LP(24);')
s1 = vervang(s1, r'^const doelGroep=.*$', 'const doelGroep=()=>{};', regex=True)
s1 = vervang(s1, 'c.setTransform(1,0,0,1,0,0)', 'c.setTransform(BASIS)', n=None)

s2 = lees('s2.js')
s2 = vervang(s2, "lint('Blauw wint',", "lint(WIE+' wint',", n=None)
s2 = vervang(s2, 'const MOND=[[530,942],[1212,732]];', 'let MOND=[[530,942],[1212,732]];')
s2 = vervang(s2, "prent('z-'+zegelR[i],x,y,s,{r:(1-vl)*0+sam*6})", "met(()=>zegelB(WZ[i],s/2),x,y,1,sam*6)")

s3, s4, s5, s6 = lees('s3.js'), lees('s4.js'), lees('s5.js'), lees('s6.js')
s4 = vervang(s4, 'const VOLK=', 'let VOLK=')
s5 = vervang(s5, 'const RINGV=', 'let RINGV=')
s5 = vervang(s5, "for(const [i_,s] of [[0,8.7],[1,9]]){const [x,y]=D.zeg[i_],u=P(t,s,s+.7);if(u>0){omdraai('A',i_?'boer':'hoofdstad',", "for(const [i_,s] of [[0,8.7],[1,9]]){const [x,y]=D.zeg[i_],u=P(t,s,s+.7);if(u>0){omdraai('B',WZ[i_],")
s6 = vervang(s6, 'P_.filter(p=>p[1]<=800).forEach(speer)', 'P_.filter(p=>p[1]<=RINGY).forEach(speer)')
s6 = vervang(s6, 'P_.filter(p=>p[1]>800).forEach(speer)', 'P_.filter(p=>p[1]>RINGY).forEach(speer)')
s3 = vervang(s3, "schrift('1',0,22,34,{b:0,k:INK})", "schrift(String(KOST),0,22,34,{b:0,k:INK})")
for naam, t in (('s2', s2), ('s3', s3), ('s4', s4), ('s5', s5), ('s6', s6)):
    if 'setTransform(1,0,0,1,0,0)' in t or 'c.canvas' in t:
        raise SystemExit(naam + ' tekent buiten het bord: eerst hier aanpassen')

kop = '''/* SCHETS · de tekenfuncties uit de schetsen van ronde 2
   GEMAAKT door tools/neem_schets.py uit ontwerp/animaties/ronde2. Niet met de hand wijzigen:
   pas de schets of het script aan en draai het script opnieuw.
   Elke scène is S.naam = { d: duur in tellen, f: t => teken }. src/ani/schetslaag.js speelt ze af. */
const SCHETS=(()=>{
const VELD=WERELD_VELD,D=WERELD_LEVEN;
let BASIS=new DOMMatrix,HAAK={},WIE='Blauw',WZ=['hoofdstad','holy','boer'],KOST=1,DOEL=24,RINGY=800;
'''
voet = '''
/* de weg van de camera langs de boerderijen van de oogst */
const OFPAD=()=>{const p=OF.map(f=>LP(f)).sort((a,b)=>a[0]-b[0]);return p.length>1?p:[p[0],[p[0][0]+1,p[0][1]]]};
return {S,B,KL,DK,W,H,VELD,D,
 zet(o){if(o.c)c=o.c;if(o.basis)BASIS=o.basis;if(o.haak)HAAK=o.haak;if(o.wie!=null)WIE=o.wie;if(o.wz)WZ=o.wz;if(o.mond)MOND=o.mond;if(o.kost!=null)KOST=o.kost;if(o.doel!=null){DOEL=o.doel;O24=LP(DOEL)}if(o.ring){RINGV=o.ring;RINGY=o.ringY}if(o.volk)VOLK=o.volk;if(o.alles!=null)ALLES=o.alles;
  if(o.of&&o.of.length){OF=o.of;const p=OF.map(f=>LP(f));OFM=[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];OST=Math.min(.42,1.5/Math.max(1,OF.length-1))}},
 h:{P,mix,io,sn,veer,uit,inn,kl,golf,env,met,gloed,stofring,lijn,inkt,omdraai,meld,zegelB,schrift,vol,ring,wereld,LP,prent,nacht,deel,vonken,kaart,cirkel,stuk,mars,boog,bocht,inMond,mondLicht,vlag,zwaard,laarsI,langs,doemrand,dood,donkerVlek,rand,TAU,zwaardH,zwSchaduw,portret,vloei,VP,hz,kelk,mDrup}};
})();
'''
uit = kop + '\n'.join(['// ===== doek.js', doek, '// ===== figuren.js', lees('figuren.js'), '// ===== s1.js', s1,
                       '// ===== s2.js', s2, '// ===== s3.js', s3, '// ===== s4.js', s4, '// ===== s5.js', s5, '// ===== s6.js', s6, '// ===== s7.js', lees('s7.js')]) + voet
(WORTEL / 'src' / 'ani' / 'schets.js').write_text(uit, encoding='utf8')
print('src/ani/schets.js', len(uit) // 1024, 'kB')
