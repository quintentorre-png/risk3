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
# de spelerskleuren van het spel (blauw, rood, wit, zwart) in plaats van die uit de schetsen
doek = doek.replace("const KL=['#4d92dd','#e8455f','#a263e0','#f39a2c'],DK=['#1d3f70','#6e1730','#44216b','#7a4308'];", "const KL=['#2f86f0','#d3202f','#f7f3ea','#1d1822'],DK=['#143c70','#5e0e15','#68625c','#0c0a0e'];")
assert "'#2f86f0'" in doek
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

# ----- de keuzes van Q van 17:14 UTC: s7 tot en met s10 -----
s7, s8, s9, s10 = lees('s7.js'), lees('s8.js'), lees('s9.js'), lees('s10.js')
# het echte bord, het echte perkament en de echte legers liggen er al
s7 = vervang(s7, "const bordN=(t,ex=[],hoek=true,r={})=>{tekenBord();const z=pl('zeehoek');if(hoek&&z)c.drawImage(z,1172,906,220,170);WIEKEN(t);rol(t,r);bez(ex)};", "const bordN=()=>{};")
# Kolonisten: de plek en de soort stad komen uit het spel; de legers plaatst het spel zelf
s8 = vervang(s8, "const KV=[640,868],kolo=", "let KV=[640,868],STADK='vesting',LB=[1048,762],OUD=[],KIES=0,MIJN8=[],ZI=1,OUDP=null,NWP=0,STEMPEL='boer';const kolo=")
s8 = vervang(s8, "bordN(t,[22]);[[752,806],[790,830],[752,850]].forEach(([x,y])=>stuk(0,x,y));f(t);hop8(t,1.15,KV[0]-66,KV[1]+22,0);hop8(t,1.28,KV[0]+66,KV[1]+26,0)},kamer(t,d,680,800,2.2,.28,.45)", "f(t)},kamer(t,d,KV[0],KV[1]-60,2.2,.28,.45)")
s8 = vervang(s8, "met(()=>stad('vesting',0,0,118),x,y+(1-uit(u))*110", "met(()=>stad(STADK,0,0,88),x,y+(1-uit(u))*110")
# Het Beloofde Land: alleen het licht en de stad; lopen doet het spel daarna
s8 = vervang(s8, "const LB=[1048,762],LPAD=", "const LPAD=")
s8 = vervang(s8, "bordN(t,[22]);voor(t);mars(0,LPAD(),t,.45,1.25,3,{gang:4});stadF(t)},kamer(t,d,900,760,1.75,.4,.5))", "voor(t);stadF(t)},kamer(t,d,LB[0],LB[1]-40,1.75,.4,.5))")
s8 = vervang(s8, "met(()=>stad('boerderij',0,0,122),LB[0],LB[1]-(1-u)*330,1,0,a)", "met(()=>stad(STADK,0,0,88),LB[0],LB[1]-(1-u)*330,1,0,a)")
# De Herinnering: de echte aflegstapel en de kaart die gekozen is
s8 = vervang(s8, "const OUD=['k5-1','k6-1','k3-1','k9-1','k7-1','k2-1','k8-1'];", "")
s8 = vervang(s8, "const PL_=OUD.map((k,i)=>[W/2+(i-3)*214,440+Math.abs(i-3)**2*9,(i-3)*.05]),kies=4,", "const MID=(OUD.length-1)/2,PL_=OUD.map((k,i)=>[W/2+(i-MID)*214,440+Math.abs(i-MID)**2*9,(i-MID)*.05]),kies=KIES,")
s8 = vervang(s8, "kaart('k11-1',0,0,128,{r:golf(t,.7)*.04})},lx,yy,1,0,la);wijzer(lx+30,yy+50,1.2)}", "kaart('k11-1',0,0,128,{r:golf(t,.7)*.04})},lx,yy,1,0,la)}")
# nieuwe ronde: het zegel dat opengaat wordt gestempeld; jouw beurt: jouw gebieden, je echte hand ligt er al
s8 = vervang(s8, "const raamAan=(i,t,s)=>stempelR(i,t,s+.3);", "const raamAan=(i,t,s)=>stempelR(ZI,t,s+.3);")
s8 = vervang(s8, "const MIJN8=[22,21];", "")
s8 = vervang(s8, "const handO=(q,n=5)=>HAND8.slice(0,n).forEach(", "const handO=()=>{},handOud=(q,n=5)=>HAND8.slice(0,n).forEach(")
s10 = vervang(s10, "met(()=>ZEGEL.B(zegelRij[i],45,t),x,y-(1-e)*150,", "met(()=>zegelB(STEMPEL,45),x,y-(1-e)*150,")
# een zegel wisselt: welke kring, wie eraf gaat (OUDP, kan niemand zijn) en wie erop komt (NWP)
s10 = vervang(s10, "S.wcD={d:2.6,f(t){const zy=ZR[1][1],", "S.wcD={d:2.6,f(t){const zy=ZR[ZI][1],")
s10 = vervang(s10, "bordN(t,[],true,{zonder:1});legerplekR(1,0,kl_,1);", "legerplekR(ZI,NWP,kl_,OUDP);")
s10 = vervang(s10, "const u=t-.95;if(u<0)stuk(1,nx,ny,", "const u=t-.95;if(OUDP===null);else if(u<0)stuk(1,nx,ny,")
for naam, t in (('s7', s7), ('s8', s8), ('s9', s9), ('s10', s10)):
    if 'setTransform(1,0,0,1,0,0)' in t or 'c.canvas' in t:
        print('LET OP', naam, 'tekent buiten het bord')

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
return {S,B,KL,DK,W,H,VELD,D,ZR,
 zet(o){if(o.c)c=o.c;if(o.basis)BASIS=o.basis;if(o.haak)HAAK=o.haak;if(o.wie!=null)WIE=o.wie;if(o.wz)WZ=o.wz;if(o.mond)MOND=o.mond;if(o.kost!=null)KOST=o.kost;if(o.doel!=null){DOEL=o.doel;O24=LP(DOEL)}if(o.ring){RINGV=o.ring;RINGY=o.ringY}if(o.volk)VOLK=o.volk;if(o.kv)KV=o.kv;if(o.stadk)STADK=o.stadk;if(o.lb)LB=o.lb;if(o.oud){OUD=o.oud;KIES=o.kies}if(o.mijn)MIJN8=o.mijn;if(o.zi!=null)ZI=o.zi;if(o.oudp!==undefined)OUDP=o.oudp;if(o.nwp!=null)NWP=o.nwp;if(o.stempel)STEMPEL=o.stempel;if(o.alles!=null)ALLES=o.alles;
  if(o.of&&o.of.length){OF=o.of;const p=OF.map(f=>LP(f));OFM=[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];OST=Math.min(.42,1.5/Math.max(1,OF.length-1))}},
 h:{P,mix,io,sn,veer,uit,inn,kl,golf,env,met,gloed,stofring,lijn,inkt,omdraai,meld,zegelB,schrift,vol,ring,wereld,LP,prent,nacht,deel,vonken,kaart,cirkel,stuk,mars,boog,bocht,inMond,mondLicht,vlag,zwaard,laarsI,langs,doemrand,dood,donkerVlek,rand,TAU,zwaardH,zwSchaduw,portret,vloei,VP,hz,kelk,mDrup}};
})();
'''
# een vlak over het hele bord loopt door tot buiten het bord, want het speelscherm laat ook de zee eromheen zien
VOL = lambda t: t.replace('fillRect(0,0,W,H)', 'fillRect(-900,-400,W+1800,H+800)')
uit = kop + '\n'.join(['// ===== doek.js', doek, '// ===== figuren.js', lees('figuren.js'), '// ===== s1.js', s1,
                       '// ===== s2.js', s2, '// ===== s3.js', s3, '// ===== s4.js', s4, '// ===== s5.js', s5, '// ===== s6.js', s6, '// ===== s7.js', s7, '// ===== s8.js', s8, '// ===== s9.js', s9, '// ===== s10.js', s10]) + voet
uit = VOL(uit)
(WORTEL / 'src' / 'ani' / 'schets.js').write_text(uit, encoding='utf8')
print('src/ani/schets.js', len(uit) // 1024, 'kB')
