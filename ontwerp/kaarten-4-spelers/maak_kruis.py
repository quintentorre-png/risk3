import json,re
from maps import bfs,nb
from organisch import basis,organisch,TOT
m,_=basis();o=organisch(0);M=[m,o]
for q in M:
    assert len(q['tiles'])==33 and sum(t['t']=='F' for t in q['tiles'])==8 and not any(t['t']=='V' for t in q['tiles'])
    k=0
    for t in q['tiles']:
        if t['t']!='C': k+=1;t['num']=k
assert [t['n'] for t in m['tiles']]==[t['n'] for t in o['tiles']] and [t['h'] for t in m['tiles']]==[t['h'] for t in o['tiles']]
# mana (Q, 27-12 10:41): alleen de vier manavelden hebben een vaste bron, die zelf een slot vult; geen wisselende manaplekken meer
for q in M:
    for t in q['tiles']: t['mana']=t['t']=='3';t['slots']=TOT[t['t']];t['vrij']={'3':3,'2':2,'M':1,'F':1}.get(t['t'],0)
    # hoofdstad (Q, 27-12 13:25): een stad die het hele gebied vult, geen slots, met een kelk
    c=q['tiles'][0];assert c['t']=='C';c.update(slots=0,vrij=0,stad=True,kelk=True)
    if 'in' in c: c['in']=''
    assert sum(t['mana'] for t in q['tiles'])==4
    for t in q['tiles']:
        if t['mana']: t['bron']=0 # index in cel van de zeshoek met de manabron
    # begin (Q, 26-12 23:51 en 27-12 00:09): 2 stukjes van 2, de 3-slotvelden horen bij de start. Een ligt vast per kleur, het andere krijg je met een kaartje
    T=q['tiles'];N=nb(33,q['edges']);VAST=[(9,17),(10,18),(11,19),(12,20)];KAART=[(21,25),(22,26),(23,27),(24,28)]
    for t in T:
        t['h']=-1
        if t['st']!='barb': t['st']='leeg'
    for soort,L in(('h',VAST),('lot',KAART)):
        for k,p in enumerate(L):
            for i in p: assert T[i]['num']==i;T[i][soort]=k;T[i]['st']='start'
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    vorm=lambda t:Polygon([tuple(map(float,c.split(','))) for c in t['d'][1:-1].split('L')])
    def rand(p):
        u=unary_union([vorm(T[i]).buffer(.6) for i in p]);assert u.geom_type=='Polygon'
        return 'M'+'L'.join(f'{a:.1f},{b:.1f}' for a,b in u.exterior.coords[:-1])+'Z'
    q['hp']=[rand(p) for p in VAST];q['lp']=[rand(p) for p in KAART];q.pop('homes',None);q.pop('neutral',None)
    P=VAST+KAART;van={i:k for k,p in enumerate(P) for i in p}
    raak=sorted((van[a],van[b]) if van[a]<van[b] else (van[b],van[a]) for a,b in q['edges'] if a in van and b in van and van[a]!=van[b])
    print('stukjes die elkaar raken',raak);assert raak==[(k,k+4) for k in range(4)] # vast stukje raakt alleen het kaartje ernaast
    for G in(VAST,KAART):
        af=[sorted(min(bfs(N,i)[j] for i in p) for j in range(33) if T[j]['mana']) for p in G]
        cap={min(bfs(N,i)[0] for i in p) for p in G};nbn={tuple(sorted(T[j]['t']+T[j]['st'][0] for j in {j for i in p for j in N[i]}-set(p))) for p in G}
        assert all(x==af[0] for x in af) and len(cap)==1 and len(nbn)==1;print('gelijk per groep: hoofdstad',cap,'mana',af[0])
    assert [sum(t['st']==k for t in T) for k in('start','leeg','barb')]==[16,12,5]
json.dump(M,open('kruisvuur.json','w'),separators=(',',':'))
s=open('page-worm.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)>=1,a;s=s.replace(a,b)
r('<title>Top drie kaarten','<title>Kruisvuur')
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1De speelkaart Kruisvuur voor een veroveringsbordspel met vier spelers, in de geest van Risk: een strakke versie met zeshoeken en een organische versie met dezelfde grenzen. Met startvelden, barbaren, lege velden, mogelijke manaplekken en wormgaten. Tik op een veld om de buren te zien. Ook: hex map, organic board game map.',s,count=1)
r('<h1>Top drie kaarten voor 4 spelers</h1>','<h1>Kruisvuur voor 4 spelers</h1>')
r('repeat(3,minmax(0,1fr))','repeat(2,minmax(0,1fr))')
i=s.index('const INFO={');j=s.index('const IC=');s=s[:i]+'''const INFO={
kruis:['Strak','zeshoeken','De gekozen Kruisvuur, zonder vulkanen. Iedereen begint met twee stukjes land, waaronder een veld met 3 slots naast de hoofdstad.','De twee helften van de kaart zijn elkaars spiegelbeeld. Zo zie je snel welk veld bij welk hoort.'],
organisch:['Organisch','een grillig eiland','Hetzelfde spel op een eiland met baaien en kapen. Elk veldnummer is hetzelfde veld als op de strakke kaart.','Geen spiegeling meer: de kaart staat gedraaid en velden verschillen flink in grootte. Elk veld heeft wel precies dezelfde buren als op de strakke kaart.']};
'''+s[j:]
a=s.index("$('text').innerHTML=");b=s.index("\n",a)
s=s[:a]+"$('text').innerHTML=`<h2>${I[0]}</h2><p>${I[2]}</p><h3>De vorm</h3><p>${I[3]}</p><h3>Zo begin je</h3><p>Je hebt 2 stukjes van 2 velden. Het eerste hoort bij je kleur: een veld met 3 slots naast de hoofdstad, en een boerderij. Het tweede staat op een kaartje dat je pakt: dat zijn de velden met een vraagteken. Druk op Kaartjes uitdelen om te zien hoe het kan vallen.</p><h3>Waar mana kan verschijnen</h3><p>In de vier velden met 3 slots, de vier bergen, de vier wormgaten en de hoofdstad. In de woestijnen nooit.</p><h3>Het wormgat</h3><p>Barbaren bewaken elk wormgat. Aan elk wormgat grenzen twee startstukjes, dus meestal kunnen twee spelers het aanvallen.</p>`;"+s[b:]
r("badge('barb',t.x-13,t.y+42*s,s*1.05)+`<text x=\"${t.x+3}\"","badge('barb',t.x-26,t.y+42*s,s*1.05)+`<text x=\"${t.x-10}\"")
r('fill="#fff">6</text>`:\'\')','fill="#fff">6</text>`:\'\')+(t.mana&&opt.mana?badge(\'mana\',t.x+28,t.y+42*s,s*.95):\'\')')
r("12 velden: alle lege velden en alle barbarenvelden. Bij de start zijn er 3 actief, elke ronde komt er 1 bij.","13 plekken: de velden met 3 slots, de bergen, de wormgaten en de hoofdstad. Bij de start zijn er 3 actief, elke ronde komt er 1 bij.")
r("Dit is overal gelijk: 20 startvelden, 8 lege velden, 4 barbarenvelden en de hoofdstad. Per speler dus 5 startvelden.","Op beide kaarten: 16 startvelden, 12 lege velden, 4 barbarenvelden en de hoofdstad. Per speler dus 4 startvelden. Welke velden bij elkaar horen is een voorstel.")
r("Van een speler, met een gekleurde rand en pion. Iedereen heeft er 5.","Een gekleurde pion hoort bij die speler. Een vraagteken hoort bij wie het kaartje pakt. Iedereen heeft er 4.")
r("De woestijnen beginnen altijd leeg, plus nog 4 andere velden.","Dat zijn de woestijnen, de bergen en vier velden met 2 slots.")
r("Mana verschijnt nooit op een startveld, zodat niemand het cadeau krijgt. Voorstel voor de eerste 3 manaplekken: trek ze uit drie verschillende kwarten van het bord.","De hoofdstad geeft altijd 2 mana per ronde, en 3 als hij ook een manaplek wordt. Voorstel voor de start: trek de eerste 3 manaplekken alleen uit de bergen en wormgaten. Daarna schud je de velden met 3 slots en de hoofdstad erbij. Zo krijgt niemand bij de start al mana op een eigen veld.")
a=s.index('<section class="band" style="padding-top:0"><h2>Hoe verschillen ze?');b=s.index('</section>',a)+10
s=s[:a]+'''<section class="band" style="padding-top:0"><h2>Wat blijft gelijk?</h2>
<p>Beide kaarten hebben 33 vakken: 32 velden en de hoofdstad. Er zijn 8 boerderijen, 2 per speler, en precies 4 wormgaten.</p>
<p>Alle grenzen zijn op beide kaarten hetzelfde. Een veld heeft gemiddeld 4,9 buren, wormgaten meegeteld. Elke speler begint met 11 slots en raakt bij de start op 2 plekken een andere speler. De afstanden tot de hoofdstad en de manaplekken zijn voor iedereen gelijk.</p>
<p>Grootte telt niet mee in het spel. Een groot veld op de organische kaart heeft evenveel slots als hetzelfde veld op de strakke kaart.</p></section>'''+s[b:]
a=s.index("const rg=(m,k)");b=s.index("const go=",a);s=s[:a]+s[b:]
a=s.index(",['V','Groot veld");b=s.index("]].map",a);s=s[:a]+s[b:].replace(']]',']',1)
# --- een zeshoek per slot (Q, 26-12 18:47) ---
r("""return`<path transform="translate(${X} ${y}) scale(${s})" d="${d}" fill="none" stroke="#7ff0ff" stroke-width="3" stroke-linecap="round"/><circle cx="${x+15*s}" cy="${y}" r="${11.5*s}" fill="#fff" stroke="#7ff0ff" stroke-width="${2.6*s}"/>`}""",
  """return`<path transform="translate(${x} ${y}) scale(${s*1.15})" d="${d}" fill="none" stroke="#7ff0ff" stroke-width="3" stroke-linecap="round"/>`}""")
r("const SLUG=","""// strakke kaart: elk slot in zijn eigen zeshoek, het natuurlijke slot eerst
const inhex=t=>`<path d="${t.in}" fill="none" stroke="${t.t==='W'?'#fff':'#10262f'}" stroke-width="2" stroke-dasharray="7 7" opacity=".55"/>`+t.cel.map(([x,y],i)=>t.t==='W'?slots('W',x,y+14,1.25):i===0&&IC[t.t]?slots('D',x,y+14,1.3).replace(IC.D,IC[t.t]):`<circle cx="${x}" cy="${y+(i?0:14)}" r="${i?19:15.500}" fill="#fff" stroke="#10262f" stroke-width="3.200"/>`).join('');
const plek=t=>t.cel?[t.cel[0][0],t.cel[0][1]-9,1.25]:[t.x,t.y,t.s];
const SLUG=""")
r("T.forEach((t,i)=>{const s=t.s,b=t.t==='C'||t.t==='V';","T.forEach((t,i)=>{const [X,Y,s]=plek(t),b=t.t==='C'||t.t==='V';")
r("slots(t.t,t.x,t.y+(b?0:9*s),s)","(t.cel?inhex(t):slots(t.t,X,Y+(b?0:9*s),s))")
r("boven(t,t.x,t.y-14*s,s)","boven(t,X,Y-14*s,s)")
r("""<text x="${t.x}" y="${t.y-10*s}" text-anchor""","""<text x="${X}" y="${Y-10*s}" text-anchor""")
r("De twee helften van de kaart zijn elkaars spiegelbeeld. Zo zie je snel welk veld bij welk hoort.","Elke zeshoek is één slot. Een veld met 3 slots heeft dus 3 zeshoeken. Een zwart rondje of een spiraal is het natuurlijke slot, en in een wit rondje kun je bouwen. Alleen de woestijnen volgen deze regel niet.")
r("Geen spiegeling meer: de kaart staat gedraaid en velden verschillen flink in grootte.","Hoe meer slots, hoe groter het veld: elk veld met 3 slots is groter dan elk veld met 2, en de wormgaten zijn het kleinst.")
r("Verder 1 slot om zelf te bouwen. Er zijn er precies vier.","De tunnel vult het enige slot, dus je kunt er niet bouwen. Er zijn er precies vier.")
r("""Een gevuld rondje zit al in het veld, een open rondje is een slot waar een speler zelf iets bouwt. ""","""Een zwart rondje of een spiraal is het natuurlijke slot van het veld en is al gevuld. In een wit rondje bouwt een speler zelf iets.""")
i=s.index("<p>Grootte telt niet mee");j=s.index("</p>",i)+4;s=s[:i]+"<p>Op de strakke kaart is elke zeshoek één slot. Op de organische kaart loopt de grootte ongeveer mee. De woestijnen hebben 1 slot en mogen groter zijn.</p>"+s[j:]
r("Elke speler begint met 11 slots en raakt bij de start op 2 plekken een andere speler. De afstanden tot de hoofdstad en de manaplekken zijn voor iedereen gelijk.","Elke speler begint met 9 slots, waarvan 2 met een boerderij. Alle gekleurde stukjes liggen direct naast de hoofdstad en even ver van de manaplekken, en alle stukjes met een vraagteken zijn onderling ook gelijk. Een gekleurd stukje raakt alleen het vraagtekenstukje ernaast.")
r("let cur=0,","let deel=null;const own=t=>t.lot>=0?(deel?deel[t.lot]:-1):t.h;let cur=0,")
r("t.st==='start'&&opt.home?badge('pion',x-21*s,y,s*.85,t.h)","t.st==='start'&&opt.home?badge(own(t)<0?'vraag':'pion',x-21*s,y,s*.85,own(t))")
r("const badge=(k,x,y,s,h)=>","const badge=(k,x,y,s,h)=>k==='vraag'?`<g transform=\"translate(${x} ${y}) scale(${s})\"><circle r=\"10\" fill=\"#10262f\" stroke=\"#fff\" stroke-width=\"2\"/><text y=\"5.500\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" fill=\"#fff\">?</text></g>`:")
r("m.hp.map((d,i)=>`<clipPath","[...m.hp,...m.lp].map((d,i)=>`<clipPath")
i=s.index(" if(opt.home)o+=m.hp.map");j=s.index("\n",i)
s=s[:i]+""" if(opt.home)o+=[...m.hp,...m.lp].map((d,i)=>{const p=i<4?i:deel?deel[i-4]:-1,l=(c,x)=>`<path d="${d}" clip-path="url(#h${i})" fill="none" stroke="${c}" stroke-width="15" stroke-linejoin="round"${near?' opacity=".45"':''}${x}/>`;return p<0?l('#fff','')+l('#10262f',' stroke-dasharray="16 12"'):l(PC[p],'')}).join('');"""+s[j:]
r("T[sel].h>=0?'startveld van '+PN[T[sel].h]","T[sel].st==='start'?(own(T[sel])<0?'startveld van wie het kaartje pakt':'startveld van '+PN[own(T[sel])])")
r('<button id="o-num" aria-pressed="true">Nummers</button></div>','<button id="o-num" aria-pressed="true">Nummers</button></div><div class="opts"><button id="deel">Kaartjes uitdelen</button><button id="leg" hidden>Kaartjes terugleggen</button></div>')
r("const go=()=>","$('deel').onclick=()=>{const a=[0,1,2,3];for(let i=3;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}deel=a;opt.home=true;$('o-home').setAttribute('aria-pressed',true);$('leg').hidden=false;draw()};$('leg').onclick=()=>{deel=null;$('leg').hidden=true;draw()};\nconst go=()=>")
r("k==='pion'?PC.map((c,i)=>badge('pion',30+i*30,35,1.25,i)).join('')","k==='pion'?PC.map((c,i)=>badge('pion',19+i*28,35,1.15,i)).join('')+badge('vraag',131,35,1.15)")
r(".opts button{",".opts [hidden]{display:none}.opts button{")
# --- hoofdstad met 3 slots (Q, 27-12 00:09) ---
r(""" if(t==='C')return`<path transform="translate(${x} ${y}) scale(${s*1.9})\"""",""" if(t==='C')return[-1,0,1].map(i=>`<circle cx="${x+i*(w=w||30*s)}" cy="${y+10*s}" r="${w>60?19:11.5*s}" fill="#fff" stroke="#10262f" stroke-width="${2.6*s}"/>`).join('')+`<path transform="translate(${x} ${y-(w>60?23:18)*s}) scale(${s*(w>60?.85:.8)})\"""")
r("const slots=(t,x,y,s)=>{","const slots=(t,x,y,s,w)=>{")
r("(t.cel?inhex(t):slots(t.t,X,Y+(b?0:9*s),s))","(t.t==='C'?(t.in?`<path d=\"${t.in}\" fill=\"none\" stroke=\"#10262f\" stroke-width=\"2\" stroke-dasharray=\"7 7\" opacity=\".55\"/>`:'')+slots('C',X,Y,s,t.cel?97:0):t.cel?inhex(t):slots(t.t,X,Y+(b?0:9*s),s))")
r("const plek=t=>t.cel?","const plek=t=>t.t==='C'&&t.cel?[t.cel[0][0],t.cel[0][1],1.25]:t.cel?")
i=s.index("(t.t==='C'&&opt.barb?badge('barb'");j=s.index("):boven(t,X,Y",i)
s=s[:i]+"""(t.t==='C'?((d,h)=>(opt.barb?badge('barb',X-d-9*s,Y-h,s*.95)+`<text x="${X-d+4*s}" y="${Y-h+6*s}" font-size="${17*s}" font-weight="700" fill="#fff">6</text>`:'')+(t.mana&&opt.mana?badge('mana',X+d,Y-h,s*.9):''))(t.cel?97:32*s,(t.cel?22:19)*s):''"""+s[j:]
r("De speciale plek in het midden. Geen startveld van een speler.","De belangrijkste plek, in het midden. Je kunt er 3 keer bouwen. Hij begint met 6 barbaren.")
r("slots(t,75,t==='V'?38:35,t==='C'?.9:1.25)","slots(t,75,t==='V'?38:t==='C'?37:35,t==='C'?1.1:t==='3'?1.08:1.25)")
# --- vaste manabron (Q, 27-12 10:41) ---
r("'3':'Leeg, 3 slots'","'3':'Manaveld'")
r("const IC={","const IC={3:'M0-10L7-2L0 10L-7-2Z',")
r("{D:1,M:2,F:2,1:1,2:2,3:3}[t]","{D:1,M:2,F:2,1:1,2:2,3:4}[t]")
r("""d="${IC[t]}" fill="#fff"/>`""","""d="${IC[t]}" fill="${t==='3'?'#19e3d0':'#fff'}"/>`""")
r(".replace(IC.D,IC[t.t])",".replace(`${IC.D}\" fill=\"#fff\"`,`${IC[t.t]}\" fill=\"${t.t==='3'?'#19e3d0':'#fff'}\"`)")
r('<button id="o-mana" aria-pressed="true">Manaplekken</button>','')
r("for(const k of['home','barb','mana',","for(const k of['home','barb',")
r("mana:true,","mana:false,")
r("mogelijke manaplek'","1 mana per ronde'")
r("<h3>Waar mana kan verschijnen</h3><p>In de vier velden met 3 slots, de vier bergen, de vier wormgaten en de hoofdstad. In de woestijnen nooit.</p>","<h3>Mana</h3><p>Elk manaveld geeft zijn eigenaar elke ronde 1 mana. De bron vult zelf één slot, dus er blijven 3 slots over om te bouwen. Verder geeft elk zegel 2 mana. Andere gebieden geven geen mana.</p>")
r("een veld met 3 slots naast de hoofdstad, en een boerderij","een manaveld naast de hoofdstad, en een boerderij")
r("waaronder een veld met 3 slots naast de hoofdstad","waaronder een manaveld naast de hoofdstad")
r("Een veld met 3 slots heeft dus 3 zeshoeken. Een zwart rondje of een spiraal is het natuurlijke slot","Een manaveld heeft er dus 4: 1 voor de bron en 3 om te bouwen. Een zwart rondje of een spiraal is het natuurlijke slot")
r("elk veld met 3 slots is groter dan elk veld met 2","de manavelden met 4 slots zijn het grootst")
r("['mana','Mogelijke manaplek','13 plekken: de velden met 3 slots, de bergen, de wormgaten en de hoofdstad. Bij de start zijn er 3 actief, elke ronde komt er 1 bij.']","['mana','Manabron','Ligt vast in de 4 manavelden, 1 per speler bij de start. Geeft elke ronde 1 mana.']")
i=s.index(" De hoofdstad geeft altijd 2 mana");j=s.index("</p>",i);s=s[:i]+" Iedereen begint met 1 manaveld en dus met 1 mana per ronde."+s[j:]
r("['3','Drie keer zelf bouwen. Er zijn er weinig en ze hebben veel buren.']","['3','Geeft elke ronde 1 mana, plus 3 slots om te bouwen. Ligt naast de hoofdstad. Er zijn er vier.']")
r("Elke speler begint met 9 slots, waarvan 2 met een boerderij. Alle gekleurde stukjes liggen direct naast de hoofdstad en even ver van de manaplekken","Elke speler begint met 10 slots: 7 om te bouwen, 2 met een boerderij en 1 met een manabron. Alle gekleurde stukjes liggen direct naast de hoofdstad en even ver van de andere manavelden")
r("<b>${n}</b><p>${t}</p></div>`).join('');\n$('kinds')","<b>${n}</b><p>${t}</p></div>`).join('');\n$('kinds')")
# --- hoofdstad: 2 bouwslots en een eigen vesting (Q, 27-12 13:15) ---
i=s.index("return[-1,0,1].map(i=>`<circle");s=s[:i]+"return[-1,0,1].map(i=>i===0?`<circle cx=\"${x}\" cy=\"${y+10*s}\" r=\"${w>60?20:13*s}\" fill=\"#10262f\"/><path transform=\"translate(${x} ${y+10*s}) scale(${w>60?1.35:s*.9})\" d=\"M-9 8V-8h4v3h3v-3h4v3h3v-3h4V8h-6V3a3 3 0 0 0-6 0V8Z\" fill=\"#fff\"/>`:"+s[i+len("return[-1,0,1].map(i=>"):]
r("De belangrijkste plek, in het midden. Je kunt er 3 keer bouwen. Hij begint met 6 barbaren.","De belangrijkste plek, in het midden. Eén grote stad met muren die het hele gebied vult, dus je kunt er niet bouwen. De kelk geeft elke ronde 1 mana. Hij begint met 6 barbaren.")
r("Alleen de woestijnen volgen deze regel niet.","Alleen de woestijnen en de hoofdstad volgen deze regel niet.")
# --- hoofdstad als een getekende stad met kelk (Q, 27-12 13:25) ---
i=s.index(" if(t==='C')return");j=s.index("\n",i)
s=s[:i]+""" if(t==='C'){const u=w>60?1.6:s*.86;return`<g transform="translate(${x} ${y+(w>60?4:8)*u/1.6}) scale(${u})" stroke="#10262f" stroke-width="2" stroke-linejoin="round"><path d="M-24 20V-8l7-9 7 9V20ZM10 20V-8l7-9 7 9V20Z" fill="#f3dfc0"/><path d="M-10 20V-16h20V20Z" fill="#fff"/><path d="M-50 24V-2h5v4h5v-4h5v4h5v-4h5v10h50V-2h5v4h5v-4h5v4h5v-4h5V24Z" fill="#fff"/><path d="M-6 24V15a6 6 0 0 1 12 0V24Z" fill="#10262f"/><path d="M-9-36H9c0 8-3 12-7 13v4h5v3H-7v-3h5v-4c-4-1-7-5-7-13Z" fill="#ffd23f"/><path d="M-7-36a7 2.500 0 0 1 14 0Z" fill="#19e3d0" stroke-width="1.500"/></g>`}"""+s[j:]
i=s.index("(t.t==='C'?((d,h)=>");j=s.index("):boven(t,X,Y",i)
s=s[:i]+"""(t.t==='C'&&opt.barb?((d,h)=>badge('barb',X-d,Y+h,s*.95)+`<text x="${X-d+13*s}" y="${Y+h+6*s}" font-size="${17*s}" font-weight="700" fill="#fff">6</text>`)(t.cel?122:44*s,t.cel?-6:-20*s):''"""+s[j:]
r("t==='C'?37:35","t==='C'?41:35");r("t==='C'?1.1:t==='3'","t==='C'?1.05:t==='3'")
i=s.index(" Verder geeft elk zegel 2 mana. Andere");j=s.index("</p>",i);s=s[:i]+" De kelk in de hoofdstad geeft ook 1 mana per ronde. Andere gebieden geven geen mana. Hoeveel mana je met zegels krijgt, staat in de spelregels."+s[j:]
r(" Iedereen begint met 1 manaveld en dus met 1 mana per ronde."," Iedereen begint met 1 manaveld.")
assert 'ulkaan' not in re.sub(r"V:'Vulkaan'|'vulkaan'|zonder vulkanen",'',s.split('__DATA__')[0]+s.split('__DATA__')[1]),[s[x.start()-60:x.end()+40] for x in re.finditer('ulkaan',s)]
open('page-kruis.html','w').write(s);open('index-kruis.html','w').write(s.replace('__DATA__',json.dumps(M,separators=(',',':'))))
