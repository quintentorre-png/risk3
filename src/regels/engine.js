// Spelregels van Risk 3, zonder scherm. Stand S is gewone JSON. Elke keuze is een vraag in S.vraag, beantwoord met antwoord(S, a).
const REGELS={muren:3,murenVast:1,murenVastUp:2,muurBouw:0,bouwMuur:0, /* De Vrouw */
 doorMana:3,doorUpgrade:2,rondes:7,vanafRonde:1,winZegels:3,zegelMana:0,hoofdMana:2,negeerMana:2,basisMana:0,basisLegers:0,bronMana:1,startMana:3,startGroepen:[4,3,2,1],startMin:2,kaarten:5,
 loop:10,loopUpgrade:10,leegPerLoop:1,gevechtLoop:10,
 dankMana:3,dwaasSteel:3,oordeel2:3,dankUpgrade:1,reeks:2,stenenMax:5,raak:5,muren:3,opmarsStrijd:0 /* proef: zoveel legers erbij als je De Opmars in een gevecht speelt */,steunVoor:0 /* proef: versterken vóór de eerste worp, 1 = met elke kaart, 2 = alleen met De Opmars */,kelk:3,kelkUp:7,kelkSteen:0,kelkHoofd:2,legerKoop:0 /* proef: zoveel legers mag je bij De Oogst kopen */,legerPrijs:1,upgradePrijs:3,stadPrijs:3,terugNiet:0,kostPlus:0,heerDubbel:1,heerNieuw:1 /* Q, 30-12 12:52: 1 aanval met bonus, daarna voor 3 mana nog een; met de upgrade die ook met bonus */,opmarsN:3,nestMin:2,nesten:3,oogstThuis:1,oogstThuisUp:3,murenVast:1,murenVastUp:2,muurBouw:0,bouwMuur:0,blijf:0,koop:0,buit:0 /* Q, 30-12 08:46: barbaren verslaan geeft geen mana meer */,stadMin:4,landMin:8,deelMin:4,graanMin:5,bergMin:3,kluisKaarten:3,thuisMin:2,ringMin:4,heideMin:4,manaMin:4,startOpen:3,zegels:6,barbaren:3,barbarenHoofdstad:6,terugLegers:5};
// [naam, kost, extra kost, gewone kant, upgrade, wat de extra kost geeft]. Een upgrade krijg je alleen met De Magiër, voor de rest van het spel.
const KAART=[null,
["De Herinnering",0,null,"Pak 1 kaart uit je aflegstapel op hand.","Je mag de kaart ook uit je trekstapel kiezen."],
["De Magiër",0,3,"Plaats 2 legers in een van je gebieden. Upgrade daarna 1 kaart uit je hand, voor de rest van het spel.",null,"Upgrade nog een kaart uit je hand."],
["De Volle Kelk",0,null,"Krijg 2 mana, en 2 mana voor elke hoofdstad die je hebt.","Krijg 7 mana."], /* op de reservebank (Q, 30-12 12:37): zit niet in het deck, tekst is 2 plus 2 per hoofdstad. De upgrade is nog de oude */
["Het Oordeel",0,null,"Leg een oordeel in een gebied. Aan het einde van de ronde gaat daar alles kapot: alle legers en alle steden. Ligt er een vesting, dan sterft maar de helft van de legers, naar beneden afgerond. De steden gaan dan wel allemaal kapot, ook de vesting. Een hoofdstad gaat nooit kapot. Je mag deze kaart niet als je laatste kaart spelen.","Betaal 2 mana en leg een tweede oordeel in een ander gebied."],
["De Wending",0,null,"Plaats 4 legers in een gebied naar keuze. Of plaats er 2 en stuur één oordeel één gebied verder. Is het gebied van een ander, dan zijn de legers van die speler.","Plaats 4 legers en stuur alle oordelen één gebied verder."],
["De Bouwmeester",0,2,"Bouw een stad en plaats er 2 legers.","Je plaatst 4 legers in plaats van 2.","Bouw nog een stad."],
["Het Beloofde Land",0,null,"Verplaats met 10 beweging. Daarna kies je: val aan, of bouw een stad. Bouwen mag ook in een gebied dat je net hebt ingenomen. Leg je hem af in een gevecht, dan krijg je ook 10 beweging.","Na het verplaatsen doe je allebei: eerst aanvallen, daarna een stad bouwen."],
["De Geliefden",0,null,"Kies een andere speler. Die trekt 1 kaart. Betaalt die speler daarna 3 mana, dan trek jij ook 1 kaart. Dat hoeft niet.","De ander betaalt daarvoor maar 1 mana in plaats van 3."],
["De Opmars",0,null,"Plaats 3 legers en verplaats met 10 beweging. Leg je hem af in een gevecht, dan krijg je ook 10 beweging.","Na het verplaatsen mag je als laatste nog aanvallen."],
["De Heer",0,null,"Kies: val 1 keer aan en raak dat hele gevecht op 4, 5 en 6, of val 2 keer gewoon aan. Je mag hem ook spelen in een gevecht dat al loopt, als aanvaller of als verdediger: dan raak je de rest van dat gevecht op 4, 5 en 6.","Val 2 keer aan en raak in beide gevechten op 4, 5 en 6."],
["De Oogst",0,null,"Plaats 1 leger op elke boerderij en 1 leger bij elke thuissteen die je hebt.","Plaats 1 leger op elke boerderij en 3 legers bij elke thuissteen die je hebt."]];
/* De naam van kaart 13 staat alleen hier (Q, 29-12 00:46: niet De Toren maar iets met tegenhouden, voorlopig De Toren; kan nog één keer veranderen). Elders: KAART[13][0]. Het gebouw heet overal schutterstoren. */
KAART[13]=["De Toren",0,null,"Speel dit buiten je beurt, als een ander een kaart gebruikt: voor het effect, een aanval, een beweging of in een gevecht. Dat gaat niet door. De ander is de kaart en de betaalde mana kwijt. Ook deze kaart kan zo worden tegengehouden.","Betaal 3 mana en neem de tegengehouden kaart op hand. Je speelt hem in je eigen beurt; daarna, of aan het einde van de ronde, gaat hij terug naar de aflegstapel van de eigenaar."]; // Q, 29-12 00:23 en 00:33
/* DE VROUW, de muurkaart (Q, 30-12 08:36 en 08:39 UTC; naam van Q, 09:35): in het spel sinds 30-12 11:55 UTC (Q). Kies een gebied, van wie dan ook, en zet muren op 3 van zijn grenzen.
   Een muur is helemaal dicht, voor iedereen, ook voor wie hem zette: niet aanvallen, niet lopen, niet terugtrekken en geen versterking. Een oordeel gaat er wel overheen.
   Een oordeel sloopt alle muren om het gebied waar het valt, ook de blijvende (Q, 30-12 09:05). sterk in de vraag = hoeveel er blijven staan.
   Op proef, uit: muurBouw = de kaart zet 1 blijvende muur en bouwt 1 gebouw, met upgrade 2. bouwMuur = hetzelfde, maar dan als De Bouwmeester (Q, 30-12 09:09).
   Aan het einde van de ronde, na de oordelen, gaan ze weg. Er blijft er 1 het hele potje staan, met de upgrade 2 (Q, 30-12 10:23). S.muur = [{a, b, vast, p}], bestaat pas als er een muur staat. */
KAART[14]=["De Vrouw",0,null,"Kies een gebied, ook van een ander, en sluit 3 van zijn grenzen af. Niemand kan daar aanvallen of lopen, ook jij niet. 2 doornhagen gaan aan het einde van de ronde weg, 1 witte muur blijft staan.","1 doornhaag en 2 witte muren."];
const NR=[0,3,12,1,8,2,11,4,9,5,7,6,7,10,13]; // nummer dat op de kaart staat (van Q, 27-12), per plek in KAART
KAART[12]=KAART[10]; // de tweede Heer in elk deck is een eigen kaart, dus een upgrade geldt voor één van de twee
const DECK=[1,2,3,4,5,6,7,8,9,10,11,14], /* De Volle Kelk (3) staat op de reservebank (Q, 30-12 12:37). De Toren (13) is uit het deck (Q, 30-12 12:18); de kaart bestaat nog voor potjes die al liepen. Eén Heer per deck (Q, 28-12 22:51); kaart 12 was de tweede en bestaat nog voor oude potjes */soortKaart=c=>c===12?10:c;
const PN=['Blauw','Roze','Groen','Oranje'],THUIS=BORDDATA.thuis,STUK=BORDDATA.stuk,NV=T.length; // het bord (kaart.js of kaart-slang.js) zegt waar je begint
/* Hoeveel spelers? Dat zegt het bord (BORDDATA.spelers, anders 4). De stand heeft altijd vier stoelen, want daar rekenen het scherm en de computerspelers op.
   Met 3 spelers is de vierde stoel leeg: geen land, geen kaarten, altijd gepast, en achteraan in elke volgorde. Dat is dezelfde stand als iemand die is uitgeschakeld (ligtUit).
   Een bord mag ook eigen getallen voor REGELS meegeven (BORDDATA.regels). */
const SPELERS=BORDDATA.spelers||4,STOELEN=[0,1,2,3].slice(0,SPELERS),LEEG=[0,1,2,3].slice(SPELERS);Object.assign(REGELS,BORDDATA.regels);
const volgorde=van=>[...STOELEN.map(i=>(van+i)%SPELERS),...LEEG];
const CON=BORDDATA.con,CN=BORDDATA.cn;
const COF={};CON.forEach((c,i)=>c.forEach(f=>COF[f]=i));
// Welk kaartje mag wie trekken? Kruisvuur: nooit het paar in je eigen kwart. De slang: nooit een land dat aan je eigen paar grenst.
const lotMag=(p,k)=>BORDDATA.naam==='kruisvuur'?k!==p:!STUK[k].some(f=>THUIS[p].some(h=>T[h].n.includes(f)));
const LOTEN=(()=>{const r=[],ga=(l,over)=>{if(!over.length){r.push(l);return}for(const k of over)if(lotMag(l.length,k))ga([...l,k],over.filter(x=>x!==k))};ga([],STOELEN);return r.length?r:[STOELEN]})();
const SLOTS={C:0,D:0,M:1,F:1,2:2,3:3,W:0},soort=t=>T.flatMap((x,i)=>x.t===t?[i]:[]);
const DUBBEL=[2,6]; // hier kun je extra mana betalen voor meer: zie KAART[c][5]
const GRATIS2=[]; // met de upgrade is dat extra gratis
const VERLOOP=[7,9]; // afgelegd in een gevecht geven deze kaarten evenveel beweging als daarbuiten, en werkt hun upgrade ook
const BERG=soort('M'),POORT=soort('W'),BOER=soort('F'),STEDEN=soort('C'),RING=T[0].n,DRIE=soort('3'),KELK=[...STEDEN,...DRIE],HEIDE=soort('2'); // KELK: geeft mana
// Negen zegels (Manavelden erbij: Q, 28-12 20:45 UTC). Een potje gebruikt er zes: de hoofdstad en vijf andere. CAT is de hele voorraad, S.zs zijn de zes van dit potje, S.open ervan liggen open.
const CAT=BORDDATA.zegels; // Q 28-12 13:09 UTC: Tweede hoofdstad en Heide zijn uit het spel. Een oud bewaard potje kent ze nog (zegel() hieronder)
const HS=BORDDATA.naam==='kruisvuur'?[25,26,27,28]:[]; // hier kan de tweede hoofdstad komen: de boerderijen aan de buitenrand (lezing: niet de boerderijen waar een speler begint)
const hoofd=(S,f)=>T[f].t==='C'||!!(S.z&&S.z.hs&&S.z.hs.includes(f)); // de hoofdstad in het midden, of een boerderij die een hoofdstad is geworden
const plekken=(S,f)=>hoofd(S,f)?0:T[f].s??SLOTS[T[f].t]; // een hoofdstad heeft geen bouwplekken. Op De slang staat het aantal bij het land zelf (s)
const isBoer=(S,f)=>hoofd(S,f)?0:T[f].b??+(T[f].t==='F'); // hoeveel legers het land zelf per ronde geeft: een dubbele boerderij 2
// mana die een land per ronde geeft. Op De slang staat het bij het land (m): het midden 3, de andere hoofdsteden 2, een manaveld 1
const manaVan=(S,f)=>T[f].m??(hoofd(S,f)?REGELS.hoofdMana:T[f].t==='3'?REGELS.bronMana:0);
const STAD={boer:['Boerderij','+1 leger per ronde'],vest:['Vesting','+1 steen bij verdedigen, een aanvaller raakt 1 hoger, en hij vangt een oordeel op'],toren:['Schutterstoren','+1 steen en je raakt 1 lager als je vanuit hier aanvalt']};
const heeft=(S,f,s)=>{let n=hoofd(S,f)&&s==='vest'?1:0;for(const x of S.c[f])if(x===s)n++;return n}; // de hoofdstad is uit zichzelf een vesting
/* Hoe een gebied heet in een zin (Q 27-12 20:39 UTC: geen veldnummers, die zegt niemand iets). Soort plus provincie, zoals
   "de berg van Zuid". Liggen er meer van die soort in de provincie, dan komt de windrichting erbij: "de westelijke heide van Noord". */
const VELDNAAM=(()=>{const W={C:'de hoofdstad',D:'de woestijn',M:'de berg',F:'de boerderij',W:'de mijn',2:'de heide',3:'het manaveld'};
 /* liggen er drie of meer van een soort in een provincie (sinds de vier provincies, Q 30-12), dan krijgt elk een eigen richting, gemeten vanaf hun midden */
 const kant={};CON.forEach(l=>{const soort={};l.forEach(f=>(soort[T[f].t]=soort[T[f].t]||[]).push(f));for(const g of Object.values(soort)){if(g.length<2)continue;const mx=g.reduce((a,f)=>a+T[f].x,0)/g.length,my=g.reduce((a,f)=>a+T[f].y,0)/g.length,bezet=new Set();
   g.map(f=>{const dx=T[f].x-mx,dy=T[f].y-my,h=dx<0?'westelijke':'oostelijke',v=dy<0?'noordelijke':'zuidelijke';return {f,w:Math.abs(Math.abs(dx)-Math.abs(dy)),k:Math.abs(dx)>Math.abs(dy)?[h,v]:[v,h]}}).sort((a,b)=>b.w-a.w||a.f-b.f).forEach(x=>{const k=x.k.find(k=>!bezet.has(k))||'middelste';bezet.add(k);kant[x.f]=k})}});
 return T.map((t,i)=>{if(t.naam)return t.naam;if(i===0)return 'de hoofdstad';const c=COF[i],[lid,...rest]=W[t.t].split(' ');return kant[i]?`${lid} ${kant[i]} ${rest.join(' ')} van ${CN[c]}`:`${W[t.t]} van ${CN[c]}`})})();
const naam=i=>VELDNAAM[i];

// Toeval uit de stand zelf, zodat een bewaard potje precies zo verdergaat
// muren: staat er een tussen a en b, en bij welke buren van f kun je komen?
const muurOp=(S,a,b)=>S.muur&&S.muur.find(m=>m.a===a&&m.b===b||m.a===b&&m.b===a);
const buren=(S,f)=>S.muur&&S.muur.length?T[f].n.filter(n=>!muurOp(S,f,n)):T[f].n;
const muurVrij=buren; // op deze grenzen van f kan nog een muur
const rnd=S=>{S.toeval=(S.toeval||0)+1;let t=S.zaad=(S.zaad+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const tot=(S,n)=>Math.floor(rnd(S)*n),kies=(S,l)=>l[tot(S,l.length)];
const schud=(S,l)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=tot(S,i+1);[l[i],l[j]]=[l[j],l[i]]}return l};

const van=(S,p)=>S.o.flatMap((q,i)=>q===p?[i]:[]);
const ligtUit=(S,p)=>S.rd>0&&!S.o.includes(p); // uitgeschakeld: na de opzet geen enkel gebied meer
const tel=(S,p,l)=>{let n=0;for(const f of l)if(S.o[f]===p)n++;return n};
const boerderijen=(S,p)=>van(S,p).reduce((n,f)=>n+isBoer(S,f)+heeft(S,f,'boer'),0);
// Q 28-12 11:29: zegels geven geen mana meer. Elke hoofdstad (het midden en een tweede door een zegel) geeft 2 mana per ronde, een manaveld 1.
const manaPlus=(S,p)=>van(S,p).reduce((n,f)=>n+manaVan(S,f),REGELS.basisMana);
const legerPlus=(S,p)=>REGELS.basisLegers+boerderijen(S,p);
// Eén zegel: [titel, uitleg, minimum, telling per speler, gebieden]
const zegel=(S,k)=>({
 kroon:()=>BORDDATA.hoofdsteden>1?['Hoofdsteden',`Heb ${BORDDATA.hoofdsteden} hoofdsteden.`,BORDDATA.hoofdsteden,p=>tel(S,p,STEDEN),STEDEN]:['Hoofdstad','Bezit de hoofdstad.',1,p=>+(S.o[0]===p),[0]],
 stad:()=>['Meeste steden',`Heb de meeste zelfgebouwde steden, minstens ${REGELS.stadMin}. De stad van de opzet telt mee, en ook een stad die je van een ander overneemt. Voorgedrukte boerderijen en hoofdsteden tellen niet.`,REGELS.stadMin,p=>{let n=0;for(let f=0;f<NV;f++)if(S.o[f]===p)n+=S.c[f].length;return n},S.c.flatMap((c,f)=>c.length?[f]:[])],
 land:()=>['Meeste gebieden',`Heb de meeste gebieden op de hele kaart, minstens ${REGELS.landMin}.`,REGELS.landMin,p=>van(S,p).length,[]],
 holy1:()=>holy(S,0),holy2:()=>holy(S,1),hs1:()=>extraStad(S,0),hs2:()=>extraStad(S,1),
 graan:()=>['Boerderijen',`Heb de meeste boerderijen van de kaart, minstens ${REGELS.graanMin}. Zelfgebouwde boerderijen tellen mee.`,REGELS.graanMin,p=>boerderijen(S,p),S.c.flatMap((c,f)=>isBoer(S,f)||c.includes('boer')?[f]:[])],
 mana:()=>['Manavelden',`Heb de meeste manavelden, minstens ${REGELS.manaMin}. Het zijn er ${DRIE.length}. De hoofdsteden tellen niet mee.`,REGELS.manaMin,p=>tel(S,p,DRIE),DRIE],
 heide:()=>['Heide',`Heb de meeste heidevelden, minstens ${REGELS.heideMin}. Heide is een veld met 2 bouwplekken en verder niets.`,REGELS.heideMin,p=>tel(S,p,HEIDE),HEIDE],
 arend:()=>["Eagle’s Flight",`Bezit ${naam(S.z.arend)}, waar de adelaar deze ronde zit. Elke ronde vliegt hij naar een ander gebied: eerst naar barbaren, dan naar lege gebieden, dan naar het gebied met de minste legers.`,1,p=>+(S.o[S.z.arend]===p),[S.z.arend]],
 /* drie nieuwe zegels (Q, 30-12, Zegellab) */
 berg:()=>['De Heilige Bergen',`Heb ${REGELS.bergMin} van de ${BERG.length} bergen.`,REGELS.bergMin,p=>tel(S,p,BERG),BERG],
 kluis:()=>['De Kluizenaar',`Pas als eerste van de ronde, met minstens ${REGELS.kluisKaarten} kaarten in je hand. Elke ronde ligt dit zegel weer open. Je kaarten mag je daarna nog in gevechten gebruiken.`,1,p=>+(S.z.kluis===p),[]],
 thuis:()=>['De Thuislanden',(THUIS3?'Heb je eigen thuissteen en die van 1 andere speler.':`Heb de thuisstenen van ${REGELS.thuisMin} andere spelers.`)+' Je thuisland is het gebied waar je bij de opzet je stad zette, daar ligt je thuissteen. Wie een thuisland verovert, neemt de steen mee.',THUIS3?1:REGELS.thuisMin,p=>thuisTel(S,p),(S.thuis||[]).filter(f=>f>=0)],
 /* De Drie Nesten (Q, 30-12 11:11) vervangt Eagle’s Flight: de adelaar vliegt niet meer */
 nest:()=>['De Drie Nesten',`Heb ${REGELS.nestMin} van de ${(S.z.nest||[]).length||3} nesten. De nesten blijven het hele potje op hun plek liggen.`,REGELS.nestMin,p=>tel(S,p,S.z.nest||[]),S.z.nest||[]],
 ring:()=>['Rond de hoofdstad',`Heb de meeste gebieden die aan de hoofdstad grenzen, minstens ${REGELS.ringMin}.`,REGELS.ringMin,p=>tel(S,p,RING),RING]}[k]());
const holy=(S,i)=>{const c=S.z.holy[i];return [`${i?'Tweede ':'De '}Heilige Grond: ${CN[c]}`,`Heb de meeste gebieden in ${CN[c]}, minstens ${REGELS.deelMin}.`,REGELS.deelMin,p=>tel(S,p,CON[c]),CON[c]]};
const extraStad=(S,i)=>{const f=S.z.hs[i];return [`${i?'Derde':'Tweede'} hoofdstad`,`Bezit de ${i?'derde':'tweede'} hoofdstad. Dat was ${naam(f)}: het is nu een hoofdstad zoals die in het midden, met muren, 1 mana per ronde en geen bouwplekken.`,1,p=>+(S.o[f]===p),[f]]};
/* Tekst in de stand mag geen rechte ' of " en geen < > & ` hebben: online haalt kamer.js die weg, en dan verschilt de stand per scherm. Daarom Eagle’s met een krul. test/potjes.js let hierop. */
/* Eagle's Flight (Q, 28-12 13:11 UTC): elke ronde verhuist de adelaar. Hij kiest willekeurig een gebied met barbaren; zijn die er niet, een leeg gebied;
   zijn die er ook niet, een van de gebieden met de minste legers. Hij blijft nooit zitten waar hij zit. */
const arendPlekken=S=>{const l=T.map((_,f)=>f).filter(f=>f!==S.z.arend),b=l.filter(f=>S.o[f]<0&&S.a[f]>0),leeg=l.filter(f=>leegVeld(S,f)),m=Math.min(...l.map(f=>S.a[f]));return b.length?b:leeg.length?leeg:l.filter(f=>S.a[f]===m)};
const vliegArend=S=>{S.z.arend=kies(S,arendPlekken(S));meld(S,-1,`De adelaar vliegt naar ${naam(S.z.arend)}`)};
/* De Thuislanden: S.thuis[p] = het gebied waar speler p bij de opzet zijn stad zette, S.steen[p] = wie de thuissteen van p nu heeft.
   Wie het gebied verovert, neemt de steen mee; laat hij het gebied daarna leeg achter, dan houdt hij de steen tot een ander het pakt (lezing van Claude).
   Met drie spelers telt het zegel alleen als je ook je eigen steen nog hebt. */
const THUIS3=SPELERS<4;
const thuisStenen=S=>{if(!S.thuis)return;S.steen=S.steen||[-1,-1,-1,-1];S.thuis.forEach((f,q)=>{if(f>=0&&S.o[f]>=0)S.steen[q]=S.o[f]})};
const thuisTel=(S,p)=>{const st=S.steen||[],n=STOELEN.filter(q=>q!==p&&st[q]===p).length;return THUIS3&&st[p]!==p?0:n};
/* De Kluizenaar: S.z.kluis = null zolang deze ronde niemand heeft gepast, daarna de speler die als eerste paste, of -1 als die te weinig kaarten had (lezing van Claude: dan krijgt niemand hem deze ronde) */
const eerstePas=(S,p)=>{if(S.z.kluis==null)S.z.kluis=S.hand[p].length>=REGELS.kluisKaarten?p:-1};
const openZ=S=>S.zs.slice(0,S.open);
/* in welke ronde gaat zegel i open? De eerste drie na de opzet, vlak voor ronde 1 (Q, 28-12 19:26): bij het neerzetten kent nog niemand de zegels. Daarna elke ronde een */
const zegelRonde=i=>Math.max(1,i-REGELS.startOpen+2);
const houder=(S,k)=>{const i=zegel(S,k),n=[0,1,2,3].map(i[3]),m=Math.max(...n),h=S.h[k];if(m<i[2])return -1;if(h>=0&&n[h]===m)return h;return n.filter(x=>x===m).length===1?n.indexOf(m):-1};
const aantalZegels=(S,p)=>openZ(S).filter(k=>S.h[k]===p).length;
const hertel=S=>{thuisStenen(S);for(const k of openZ(S)){const w=houder(S,k);if(w!==S.h[k]){if(S.fase==='ronde'&&w>=0)meld(S,w,`pakt het zegel ${zegel(S,k)[0]}`);S.h[k]=w}}};

const meld=(S,p,t)=>{S.log.push([S.rd,p,t]);if(S.log.length>2000)S.log.shift()};
const doe=(S,...l)=>S.todo.push(...l.reverse());
const plus=(S,p,c)=>S.up[p].includes(c);
// Alleen om te meten: S.pr[p][kaart] = andere prijs voor het extra effect van speler p, S.nx[p] = kaarten waarvan p het extra effect niet mag kopen
const extraPrijs=(S,p,c,gewoon)=>S.pr&&S.pr[p]&&S.pr[p][c]!==undefined?S.pr[p][c]:gewoon,geenExtra=(S,p,c)=>!!(S.nx&&S.nx[p]&&S.nx[p].includes(c));
// proef met thuisstenen: hoeveel stenen heeft p (ook die van zichzelf), en op welke thuislanden kan p er legers bij zetten
const stenenVan=(S,p)=>(S.thuis||[]).reduce((n,f,q)=>n+(f>=0&&(S.o[f]>=0?S.o[f]:(S.steen||[])[q])===p?1:0),0),steenLand=(S,p)=>(S.thuis||[]).filter(f=>f>=0&&S.o[f]===p);
const kost=(S,p,c,dubbel)=>KAART[c][1]+(REGELS.kostPlus?REGELS.kostPlus[c]||0:0)+(dubbel?extraPrijs(S,p,c,c===2?REGELS.upgradePrijs:c===6?REGELS.stadPrijs:KAART[c][2]||0):0); // alleen De Herinnering wordt gratis met de upgrade (Q, 27-12)
// S.leen: kaarten die iemand met de upgrade van De Toren van een ander op hand nam, als {c, van, bij}. Afgelegd gaan ze terug naar de aflegstapel van de eigenaar.
const leg=(S,p,c)=>{S.hand[p].splice(S.hand[p].indexOf(c),1);const L=S.leen||[],i=L.findIndex(l=>l.bij===p&&l.c===c);if(i>=0)S.af[L.splice(i,1)[0].van].push(c);else S.af[p].push(c)};
const trek=(S,p,n)=>{let k=0;while(n-->0){if(!S.stapel[p].length){if(!S.af[p].length)break;S.stapel[p]=schud(S,S.af[p]);S.af[p]=[]}S.hand[p].push(S.stapel[p].pop());k++}S.toeval=(S.toeval||0)+1;return k};
const neem=(S,p,f,n)=>{S.o[f]=p;S.a[f]=n;for(const b of S.bom)if(b.f===f)b.t=S.beurt};

// Wat mag er?
// door: je mag door gebieden van andere spelers lopen, maar er niet stoppen
const bereik=(S,p,f,door)=>{const d={[f]:0},q=[f],ander=n=>S.o[n]>=0&&S.o[n]!==p;for(const x of q){if(x!==f&&S.o[x]!==p&&!(door&&ander(x)))continue;for(const n of buren(S,x))if(!(n in d)&&(S.o[n]===p||S.o[n]<0&&!S.a[n]||door&&ander(n))){d[n]=d[x]+1;q.push(n)}}delete d[f];if(door)for(const n in d)if(ander(n))delete d[n];return d};
const leegVeld=(S,f)=>S.o[f]<0&&!S.a[f];
// Een leeg gebied mag je ook aanvallen: dan neem je het over zonder te dobbelen (Q, 27-12)
const doelen=(S,p,f)=>buren(S,f).filter(n=>S.o[n]!==p);
const aanvallers=(S,p)=>van(S,p).filter(f=>S.a[f]>REGELS.blijf&&doelen(S,p,f).length);
/* Q 28-12 22:18: je valt aan met al je legers en kiest pas na de winst hoeveel er overgaan. Dat mogen ze allemaal zijn: dan blijft het oude gebied leeg achter.
   Een leeg achtergelaten gebied is van niemand; wat er gebouwd is blijft staan en een oordeel dat er ligt blijft liggen (keuze van Claude). */
const verlaat=(S,f)=>{if(S.o[f]>=0&&S.a[f]<=0){meld(S,S.o[f],`laat ${naam(f)} leeg achter`);S.a[f]=0;S.o[f]=-1}};
// Is een gebied vol, dan mag je er ook bouwen, maar dan vernietig je een stad die er al staat
const bouwbaar=(S,p)=>van(S,p).filter(f=>plekken(S,f));
// waar je bij deze vraag mag bouwen: in de opzet op elke vrije plek die je hebt, bij `alleen` (een ouder potje) alleen daar
const bouwVelden=(S,v)=>v.opzet&&v.alleen===undefined?van(S,v.p).filter(f=>plekken(S,f)>S.c[f].length):v.alleen!==undefined?[v.alleen].filter(f=>plekken(S,f)>S.c[f].length):bouwbaar(S,v.p);
const vol=(S,f)=>S.c[f].length>=plekken(S,f);
// Bewegen gaat per grens: elk leger dat een grens over gaat kost 1 beweging, door aaneengesloten eigen gebied (Q, 30-12; daarvoor telden alleen de legers).
// Wat kost het om n legers van gebied a naar gebied b te brengen? Altijd langs de kortste weg.
const loopKost=(S,p,van,naar,n,door)=>n*bereik(S,p,van,door)[naar];
const lopers=(S,p,v)=>{ // zetten die nu mogen: {van:{naar:max}}
 const u={};const blijf=v.strijd&&v.uit!==undefined?0:1; // de verdediger mag een gevecht helemaal verlaten
 for(const f of van(S,p)){if(S.a[f]<=blijf||v.naar===f||v.uit!==undefined&&v.uit!==f)continue;const d=bereik(S,p,f,v.door);
  for(const n in d){if(v.naar!==undefined&&+n!==v.naar||S.o[n]!==p&&(v.nieuw||0)>=REGELS.leegPerLoop)continue;const m=Math.min(S.a[f]-blijf,Math.floor(v.over/d[n]));if(m>0)(u[f]=u[f]||{})[n]=m}}return u};
// De Wending: waar mag een oordeel uit gebied f heen? ver: 1 gebied, of 2 met de upgrade. Er blijft niets liggen voor later in de ronde (Q, 28-12 20:18 UTC)
const wendDoel=(S,f,ver=1)=>ver>1?[...new Set(T[f].n.flatMap(n=>[n,...T[n].n]))].filter(n=>n!==f):T[f].n;
const bouwplekken=(S,p)=>bouwbaar(S,p).reduce((n,f)=>n+plekken(S,f),0),vrijePlek=(S,p)=>bouwbaar(S,p).some(f=>!vol(S,f));
const kanEffect=(S,p,c,sterk)=>{if(sterk&&geenExtra(S,p,c))return false;if(S.mana[p]<kost(S,p,c,sterk)||sterk&&(!DUBBEL.includes(c)||GRATIS2.includes(c)&&plus(S,p,c)))return false;const v=van(S,p).length;
 return {14:()=>true,13:()=>false, /* De Toren speel je alleen buiten je beurt */1:()=>kaartKeus(S,{p,wat:'terug'}).length>0,4:()=>S.hand[p].length>1, /* Het Oordeel nooit als laatste kaart */2:()=>v&&(!sterk||kaartKeus(S,{p}).length>1),5:()=>S.o.some(q=>q>=0),6:()=>bouwplekken(S,p)>(sterk?1:0),7:()=>bouwplekken(S,p),9:()=>v,10:()=>aanvallers(S,p).length,11:()=>steenLand(S,p).length||boerderijen(S,p)}[soortKaart(c)]?.()??true};

// g.heer: 0 = geen Heer, 1 = de aanvaller raakt op 4, 5 en 6, 2 = de verdediger, 3 = allebei. g.door: zo vaak mag de aanvaller nog doorvallen als hij wint.
// Gevecht. Los onderdeel: 'dobbel' (1 steen per leger, raak op 5 en 6) of 'klap' (2 stenen: klap en dekking)
// De Heer geeft geen steen meer maar laat je raken op 4, 5 en 6 (Q, 27-12 17:29). 
// In een gevecht telt een woestijn als een schutterstoren en een berg als een vesting (Q, 27-12 19:34 en 19:38). Een oordeel vangt een berg niet op. Elke schutterstoren laat de aanvaller 1 lager raken en elke vesting 1 hoger. Alles telt op, en een 6 is altijd raak: twee vestingen tegen één toren is dus alleen raak op 6 (Q, 27-12 19:19 en 19:22).
// Dat reist mee in de bonus: b%10 is het aantal extra stenen, de tientallen maken je eigen worp makkelijker, de honderdtallen die van de ander moeilijker.
const bonusA=(S,g)=>{const t=(T[g.van].t==='D')+heeft(S,g.van,'toren');return t*11+(g.heer&1?10:0)},bonusV=(S,f)=>{const v=(T[f].t==='M')+heeft(S,f,'vest');return v*101+(S.g&&S.g.naar===f&&S.g.heer&2?10:0)};
const raakVanaf=(b,ander=0)=>Math.min(6,REGELS.raak-Math.floor(b/10)%10+Math.floor(ander/100));
// vanaf welk cijfer raakt [de aanvaller, de verdediger] in het gevecht dat nu loopt
const raakNu=S=>{const a=bonusA(S,S.g),v=bonusV(S,S.g.naar);return [raakVanaf(a,v),raakVanaf(v,a)]};
// Per kant hooguit 5 stenen uit legers. Elke vesting of schutterstoren (ook berg, woestijn en hoofdstad) geeft daar altijd 1 steen bovenop, dus ook boven de 5 (Q, 28-12 00:52)
const aantalStenen=(legers,bonus)=>Math.min(legers,REGELS.stenenMax)+bonus%10;
// 'klap' is vervallen (Q koos 'dobbel'); het staat er alleen nog zodat een oud bewaard potje werkt
const GEVECHT={
 dobbel:{naam:'Elke 5 of 6 is raak',
  gooi(S,g){g.vanaf=raakNu(S);const b=[bonusA(S,g),bonusV(S,g.naar)],n=[aantalStenen(g.n,b[0]),aantalStenen(S.a[g.naar],b[1])];g.st=n.map(k=>Array.from({length:k},()=>1+tot(S,6)));g.raak=g.st.map((l,w)=>l.filter(x=>x>=g.vanaf[w]).length);doe(S,{d:'doden'})}, // een worp negeren bestaat niet meer (Q, 28-12 00:52)
  verdeling(a,v,ba,bv){const b=(n,vanaf)=>{const k=1-(7-vanaf)/6,r=[1];for(let i=0;i<n;i++){r.push(0);for(let j=r.length-1;j>=0;j--)r[j]=r[j]*k+(j?r[j-1]*(1-k):0)}return r};return [b(aantalStenen(a,ba),raakVanaf(ba,bv)),b(aantalStenen(v,bv),raakVanaf(bv,ba))]}},
 klap:{naam:'Klap en dekking',
  gooi(S,g){g.st=[0,1].map(()=>[1+tot(S,6),1+tot(S,6)]);g.raak=null;g.keus=[null,null];doe(S,{d:'verdeel',w:0},{d:'verdeel',w:1},{d:'klap'},{d:'negeer',w:0},{d:'negeer',w:1},{d:'doden'})},
  verdeling(a,v,ba,bv){const u=(n,b)=>{const r=[];for(let i=1;i<7;i++)for(let j=1;j<7;j++){const k=Math.min(n,Math.max(0,i+b+(n>=5)-j));r[k]=(r[k]||0)+1/36}return Array.from(r,x=>x||0)};return [u(a,ba),u(v,bv)]}}};
const memo={};
const kans=(sys,a,v,ba,bv)=>{ // [kans dat aanval wint, legers over bij winst]
 if(v<=0)return a>0?[1,a]:[0,0];if(a<=0)return [0,0];a=Math.min(a,24);v=Math.min(v,24);
 const k=sys+[a,v,ba,bv];if(memo[k])return memo[k];const [x,y]=GEVECHT[sys].verdeling(a,v,ba,bv);let p=0,r=0;const nul=1-x[0]*y[0];
 x.forEach((q,i)=>y.forEach((w,j)=>{if(!i&&!j||!q||!w)return;const [e,o]=kans(sys,a-j,v-i,ba,bv),z=q*w/nul;p+=z*e;r+=z*e*o}));return memo[k]=[p,p?r/p:0]};
const kansNu=(S,g)=>kans(S.gevechtsoort,g.n,S.a[g.naar],bonusA(S,g),bonusV(S,g.naar));

// Zegels schudden: hoofdstad plus vijf andere. De eerste Heilige Grond die opengaat heet altijd holy1, net zo bij de extra hoofdsteden
const kiesZegels=S=>{const n={};S.zs=['kroon',...schud(S,CAT.slice(1)).slice(0,REGELS.zegels-1)].map(k=>{const m=/^(holy|hs)/.exec(k);return m?m[1]+(n[m[1]]=(n[m[1]]||0)+1):k});S.open=0;S.z={holy:[],hs:[],kluis:null};S.h={};CAT.forEach(k=>S.h[k]=-1)};
const openZegel=S=>{if(S.open>=S.zs.length)return;const k=S.zs[S.open];
 if(k.startsWith('holy'))S.z.holy.push(kies(S,CON.map((_,c)=>c).filter(c=>!S.z.holy.includes(c))));if(k.startsWith('hs')){const f=kies(S,HS.filter(f=>!S.z.hs.includes(f)));S.z.hs.push(f);if(S.c[f].length){S.c[f]=[];meld(S,-1,`De steden in ${naam(f)} maken plaats voor de nieuwe hoofdstad`)}}
 if(k==='arend')vliegArend(S);
 /* drie nesten op gebieden die van geen speler zijn (barbaren of leeg); zijn dat er te weinig, dan ook op gebieden van spelers (lezing van Claude) */
 if(k==='nest'){const vrij=T.map((_,f)=>f).filter(f=>S.o[f]<0),rest=T.map((_,f)=>f).filter(f=>S.o[f]>=0);S.z.nest=[...schud(S,vrij),...schud(S,rest)].slice(0,REGELS.nesten).sort((a,b)=>a-b);meld(S,-1,`De nesten liggen in ${S.z.nest.map(naam).join(', ')}`)}
 S.open++;meld(S,-1,`Nieuw zegel open: ${zegel(S,k)[0]}`)};

const nieuwSpel=({mens=[0],soort='dobbel',zaad=Date.now()%2147483647,sterkte=1}={})=>{
 const S={v:1,zaad,toeval:0,gevechtsoort:soort,sterkte,mens,fase:'start',rd:0,beurt:0,start:0,orde:[],o:Array(NV).fill(-1),a:Array(NV).fill(0),c:Array.from({length:NV},()=>[]),
  mana:Array(4).fill(REGELS.startMana),hand:[[],[],[],[]],stapel:[[],[],[],[]],af:[[],[],[],[]],up:[[],[],[],[]],pas:[false,false,false,false],gekeken:[false,false,false,false],
  bom:[],todo:[],vraag:null,g:null,log:[],worpen:0,einde:null,stuk:[],stijl:[]};
 kiesZegels(S);
 /* Q 28-12 18:46: wie op welke van de vier startplekken begint wordt elk potje geloot. S.plek[p] = de startplek van speler p */
 S.plek=schud(S,STOELEN);
 S.plek.forEach((k,p)=>THUIS[k].forEach(f=>{S.o[f]=p;S.a[f]=REGELS.startMin}));for(const f in BORDDATA.barbaren)S.a[f]=BORDDATA.barbaren[f]; // barbaren horen bij het bord
 for(let p=0;p<4;p++){S.stapel[p]=p<SPELERS?schud(S,DECK):[];S.stijl[p]=CAT.map(()=>.75+rnd(S)*.6)}
 S.stuk=schud(S,[0,1,2,3]);
 /* Q 27-12 20:39 UTC: het paar dat je trekt ligt nooit in het kwadrant van je vaste paar. STUK[p] ligt bij THUIS[p], dus niemand krijgt zijn eigen nummer.
    Wie welk paar krijgt staat hier al vast, zodat ook de laatste altijd een geldig kaartje heeft; welk dicht kaartje je aantikt maakt niet uit. */
 {const L=kies(S,LOTEN);S.lot=S.plek.map(k=>L[k])} /* de loting hoort bij de startplek, niet bij de kleur */
 /* De slang: ieder krijgt een losse boerderij en een mijn (Q, 28-12 15:19). De boerderij ligt nooit in je eigen kwart of naast je paar; de mijnen zijn helemaal willekeurig (Q, 28-12 21:25) */
 if(BORDDATA.loting){const L=kies(S,BORDDATA.loting.boerderijen),M=schud(S,BORDDATA.loting.mijnen);S.los=S.plek.map((k,p)=>[L[k],M[p]])}
 S.start=tot(S,SPELERS);S.ord0=volgorde(S.start);
 S.vrijStuk=[0,1,2,3];
 meld(S,S.start,'begint: de hoogste worp');
 /* Q 28-12 13:20: je trekt geen kaartje meer voor je extra land. Het spel loot het zelf, en iedereen ziet meteen waar hij begint. */
 for(const p of S.ord0.slice(0,SPELERS)){const l=S.los?S.los[p]:STUK[S.lot[p]];for(const f of l){S.o[f]=p;S.a[f]=REGELS.startMin}meld(S,p,`begint ook in ${l.map(naam).join(' en ')}`)}S.vrijStuk=[];
 doe(S,{d:'samen'},{d:'zegelsKlaar'},{d:'ronde'}); /* samen = iedereen zet tegelijk op (Q, 28-12 19:24); daarna gaan de zegels open en begint ronde I */
 loop(S);return S};

// Na een ronde, als de bommen ontploft zijn: wie 3 zegels heeft wint, na elke ronde (Q, 27-12 19:18). Lukt dat niemand, dan wint na de laatste ronde wie de meeste heeft. Bij gelijk bovenaan wint de eigenaar van de hoofdstad, ook als die minder zegels heeft.
const winnaar=S=>{const z=[0,1,2,3].map(p=>aantalZegels(S,p)),l=[0,1,2,3].filter(p=>z[p]===Math.max(...z));if(l.length===1)return l[0];if(S.o[0]>=0)return S.o[0];
 return l.sort((a,b)=>van(S,b).length-van(S,a).length||S.mana[b]-S.mana[a])[0]};
const kijkWinst=S=>{const p=winnaar(S),n=aantalZegels(S,p),drie=n>=REGELS.winZegels;if(S.rd<REGELS.vanafRonde||!drie&&S.rd<REGELS.rondes)return false;S.einde={p,hoe:drie?'zegels':'telling'};S.todo=[];meld(S,p,`wint na ronde ${S.rd} met ${n} ${n===1?'zegel':'zegels'}`);return true};
const vraag=(S,v)=>S.vraag=v;
/* DE OPZET DOET IEDEREEN TEGELIJK (Q, 28-12 19:24). Elke speler heeft een eigen spoor: zijn vraag, wat daarna nog komt en wat hij al neerzette.
   Eén spoor ligt voor (S.spoor.p): diens vraag staat in S.vraag en diens legers en stad staan op het bord. Van de anderen zit alles ingepakt in hun spoor,
   zodat niemand ziet wat een ander neerzet. draai(S,p) legt het spoor van p voor (p = -1: niemand, voor een scherm dat alleen meekijkt); dat verandert niets aan het spel.
   Is een spoor klaar, dan komt vanzelf de volgende voor. Is iedereen klaar, dan komt alles tegelijk op het bord en gaat het spel verder. */
const opzetNog=S=>S.spoor?[...S.mens,...S.ord0.filter(p=>!S.mens.includes(p))].filter(p=>!S.spoor.w[p].klaar):[];
const pakIn=(S,p)=>{const t=S.spoor.w[p];t.a={};t.c={};for(const f of van(S,p)){t.a[f]=S.a[f];t.c[f]=S.c[f];S.a[f]=REGELS.startMin;S.c[f]=[]}};
const pakUit=(S,p)=>{const t=S.spoor.w[p];if(!t.a)return;for(const f in t.a){S.a[f]=t.a[f];S.c[f]=t.c[f]}t.a=t.c=null};
const draai=(S,p)=>{const s=S.spoor;if(!s)return false;if(s.p===p)return true;if(s.p>=0){const o=s.w[s.p];o.vraag=S.vraag;o.todo=S.todo;pakIn(S,s.p)}
 if(p>=0){const t=s.w[p];S.vraag=t.vraag;S.todo=t.todo||[];t.vraag=t.todo=null;pakUit(S,p)}else{S.vraag=null;S.todo=[]}s.p=p;return true};
// het spoor dat voor ligt heeft geen vraag meer: het is klaar. Geeft waar als de hele opzet klaar is.
const spoorKlaar=S=>{const s=S.spoor;if(s.p>=0)s.w[s.p].klaar=1;const nog=opzetNog(S);if(nog.length){draai(S,nog[0]);return false}
 draai(S,-1);for(let p=0;p<4;p++)pakUit(S,p);S.todo=s.hoofd;delete S.spoor;return true};
const STAP={
 kaartje(S,{p}){vraag(S,{t:'kaartje',p})},
 zegelsKlaar(S){S.thuis=S.thuis||[-1,-1,-1,-1];STOELEN.forEach(p=>{if(!(S.thuis[p]>=0)){const l=van(S,p);S.thuis[p]=l.length?l.reduce((a,f)=>S.a[f]>S.a[a]?f:a):-1}});thuisStenen(S);for(let i=0;i<REGELS.startOpen;i++)openZegel(S)},
 plaats(S,x){if(x.n>0&&van(S,x.p).length)vraag(S,{t:'plaats',p:x.p,over:x.n,n:x.n,waarom:x.waarom,gezet:{}})},
 opzet(S,{p}){vraag(S,{t:'opzet',p,groepen:[...REGELS.startGroepen],vrij:van(S,p)})},
 samen(S){const w=[0,1,2,3].map(p=>({vraag:{t:'opzet',p,groepen:[...REGELS.startGroepen],vrij:van(S,p)},todo:[],klaar:p<SPELERS?0:1,n:0,a:null,c:null}));S.spoor={p:-1,hoofd:S.todo,w};S.todo=[];draai(S,opzetNog(S)[0])},
 ronde(S){S.fase='ronde';S.rd++;S.orde=volgorde((S.start+S.rd-1)%SPELERS);S.pas.fill(false);S.z.kluis=null;S.gekeken.fill(false);
  const z=[0,1,2,3].map(p=>aantalZegels(S,p)); // een zegel dat nu opengaat geeft pas volgende ronde mana
  if(S.rd>1&&openZ(S).includes('arend'))vliegArend(S); // eerst verhuizen (niet in ronde 1: dan zit hij er net): gaat het zegel nu pas open, dan kiest openZegel de eerste plek
  if(S.rd>1)openZegel(S);
  doe(S,...(S.rd>1?S.orde.map(p=>({d:'inkomen',p,z:z[p]})):[]),{d:'trekken'},{d:'zet',i:0,k:1})},
 /* Q, 30-12 08:45: wie geen gebied meer heeft is uitgeschakeld en komt niet terug. Hij krijgt niets, trekt niets en speelt niet meer (ligtUit) */
 inkomen(S,{p,z}){if(ligtUit(S,p))return;STAP.inkomen2(S,{p,z})},
 inkomen2(S,{p,z=0}){const m=manaPlus(S,p)+z*REGELS.zegelMana;let l=0;S.mana[p]+=m;
  /* Q 27-12 20:48 UTC: geen vaste legers meer per ronde. Elk boerderijleger komt vanzelf op zijn eigen boerderij te staan. */
  for(const f of van(S,p)){const n=isBoer(S,f)+heeft(S,f,'boer');S.a[f]+=n;l+=n}
  if(m||l)meld(S,p,`krijgt ${m?m+' mana':''}${m&&l?' en ':''}${l?`${l} ${l===1?'leger':'legers'} op ${l===1?'zijn boerderij':'zijn boerderijen'}`:''}`);
  if(REGELS.basisLegers)doe(S,{d:'plaats',p,n:REGELS.basisLegers,waarom:'inkomen'})},
 trekken(S){for(const p of S.orde)if(!ligtUit(S,p)){trek(S,p,REGELS.kaarten);if(REGELS.koop&&S.mana[p]>=REGELS.koop+3){S.mana[p]-=REGELS.koop;trek(S,p,1)}}},
 zet(S,{i,k}){ // speler i in de volgorde, k-de keer rond
  if(i>3){if(k>1&&S.pas.every(x=>x)){doe(S,{d:'eindeRonde'});return}i=0;k++}
  const p=S.orde[i];doe(S,{d:'zet',i:i+1,k});
  if(k===2)S.gekeken[p]=true;
  if(!S.pas[p]&&ligtUit(S,p)){S.pas[p]=true;while(S.hand[p].length)leg(S,p,S.hand[p][0])}
  if(!S.pas[p]&&!S.hand[p].length){eerstePas(S,p);S.pas[p]=true;meld(S,p,'heeft geen kaarten meer')}
  if(S.pas[p])return;
  S.beurt++;doe(S,{d:'beurt',p},{d:'naBeurt',p})},
 beurt(S,{p}){vraag(S,{t:'beurt',p})},
 naBeurt(){}, // een oordeel valt niet meer na de beurt van de eigenaar maar aan het einde van de ronde (Q, 29-12 00:17): zie eindeRonde
 // upgrade van Het Oordeel: voor 2 mana een tweede oordeel in een ander gebied
 bom2(S,{p,niet}){const prijs=extraPrijs(S,p,4,REGELS.oordeel2);if(!geenExtra(S,p,4)&&S.mana[p]>=prijs)vraag(S,{t:'bom',p,tweede:1,prijs,niet})},
 muur(S,x){vraag(S,{t:'muur',...x})},
 knal(S,{b}){const i=S.bom.findIndex(x=>x.id===b.id);if(i<0)return;b=S.bom.splice(i,1)[0];const f=S.knal=b.f;if(S.muur)S.muur=S.muur.filter(m=>m.a!==f&&m.b!==f);const a=S.a[f],c=S.c[f].length,w=S.c[f].indexOf('vest'),loon=n=>{if(b.zwaar&&n&&S.o[f]!==b.p){S.mana[b.p]+=n;meld(S,b.p,`krijgt ${n} mana voor de gevallen legers`)}};
  /* Q, 29-12 22:31: een vesting redt de helft van de legers, maar geen steden meer: alle steden gaan weg, ook de vesting zelf. De hoofdstad blijft altijd staan. */
  if(heeft(S,f,'vest')){const n=Math.floor(a/2),H=hoofd(S,f);S.a[f]-=n;if(!H)S.c[f]=[];meld(S,-1,`Het oordeel valt in ${naam(f)}: ${H?'de muren vangen hem op':'de vesting redt de helft van de legers'}, ${n} ${n===1?'leger':'legers'} dood${!H&&c?` en ${c} ${c>1?'steden':'stad'} kapot`:''}`);loon(n);return}
  meld(S,-1,`Het oordeel valt in ${naam(f)}: ${a} ${a===1?'leger':'legers'} dood${c?` en ${c} ${c>1?'steden':'stad'} kapot`:''}`);loon(a);S.a[f]=0;S.o[f]=-1;S.c[f]=[]},
 eindeRonde(S){doe(S,...S.bom.map(b=>({d:'knal',b})),{d:'eindeRonde2'})},
 eindeRonde2(S){
  if(S.muur)S.muur=S.muur.filter(m=>m.vast); // de muren gaan weg, behalve wat met de upgrade blijft staan
  for(let p=0;p<4;p++)while(S.hand[p].length)leg(S,p,S.hand[p][0]); /* een geleende kaart gaat terug naar zijn eigenaar */
  if(kijkWinst(S))return;
  doe(S,{d:'ronde'})},
 oogst(S,{p}){const l=van(S,p).filter(f=>isBoer(S,f)||S.c[f].includes('boer'));if(l.length)vraag(S,{t:'oogst',p,n:3,vrij:l})},
 bouw(S,x){if(bouwVelden(S,x).length)vraag(S,{t:'bouw',...x})},
 opzetVerder(S,x){vraag(S,x.v)},
 loop(S,x){const v={t:'loop',...x,gedaan:0};if(Object.keys(lopers(S,x.p,v)).length)vraag(S,v)},
 aanval(S,x){if(aanvallers(S,x.p).length&&S.mana[x.p]>=(x.prijs||0)&&!(x.prijs&&geenExtra(S,x.p,10)))vraag(S,{t:'aanval',...x})},
 // Het Beloofde Land zonder upgrade: aanvallen of bouwen. De vraag is een aanval; wie niet aanvalt, bouwt.
 land(S,{p}){if(aanvallers(S,p).length&&bouwVelden(S,{p}).length)vraag(S,{t:'aanval',p,nr:1,na:1,land:1});else doe(S,aanvallers(S,p).length?{d:'aanval',p,nr:1,na:1}:{d:'bouw',p})},
 bond(S,x){vraag(S,{t:'bond',...x})},
 heer(S,{p}){vraag(S,{t:'heer',p})},
 kiesKaart(S,x){if(kaartKeus(S,x).length)vraag(S,{t:'kiesKaart',...x})},
 trekEen(S,{p}){trek(S,p,1);meld(S,p,'trekt een kaart')},
 // De Heer: na een gewonnen gevecht mag je doorvallen vanuit het veroverde gebied, voor 3 mana (Q, 28-12; met de upgrade gratis en 2 keer)
 door(S,{p,f,door,gratis}){const prijs=gratis?0:REGELS.doorMana;if(S.o[f]===p&&S.a[f]>0&&doelen(S,p,f).length&&S.mana[p]>=prijs)vraag(S,{t:'aanval',p,heer:1,nr:2,alleen:f,prijs,door:door-1,gratis})},
 /* na de winst: alle overlevenden staan in het veroverde gebied; hoeveel blijven daar? Is er maar één over, dan valt er niets te kiezen */
 over(S,{p,van,naar}){if(S.o[naar]!==p||S.o[van]!==p){verlaat(S,van);return}if(S.a[naar]>1)vraag(S,{t:'over',p,van,naar,max:S.a[naar]});else verlaat(S,van)},
 weer(S){const p=S.g.v;if(p>=0&&weerKaart(S,p))vraag(S,{t:'weer',p})},
 worp(S){const g=S.g;if(g.st)g.vorig={st:g.st,vanaf:g.vanaf,raak:g.raak,dood:g.dood,keus:g.keus,gen:g.genegeerd,bonus:g.bonus};g.kaart=[false,false];g.st=g.raak=null;g.genegeerd=[false,false];
  /* Q 28-12 00:52: een aanval gaat vanzelf een paar worpen door (REGELS.reeks: eerst 3, sinds Q 30-12 12:18 2). Pas daarna kiest de aanvaller (stoppen, doorgaan of een kaart voor versterking), en dan de verdediger. */
  if(g.worp%REGELS.reeks||!g.worp){doe(S,{d:'gooi'});return}vraag(S,{t:'vecht',p:g.p})},
 steun(S){const g=S.g;if(kanHalen(S,1)||kanWeg(S)||kanInGevecht(S,1))vraag(S,{t:'steun',p:g.v})},
 /* Q, 29-12 00:35: de verdediger mag al vóór de eerste worpen een kaart afleggen om legers terug te trekken, een deel of allemaal. Staat er daarna niemand meer, dan neemt de aanvaller het gebied zonder te gooien. Versterking halen kan pas na de eerste worpen. */
 vlucht(S){if(kanWeg(S)||kanHalen(S,1))vraag(S,{t:'steun',p:S.g.v,voor:1})},
 gooi(S){if(S.a[S.g.naar]<=0){STAP.naWorp(S);return}S.g.worp=(S.g.worp||0)+1;S.worpen++;GEVECHT[S.gevechtsoort].gooi(S,S.g)},
 verdeel(S,{w}){const g=S.g,p=w?g.v:g.p;if(p<0)g.keus[w]=tot(S,2);else vraag(S,{t:'verdeel',p,w})},
 klap(S){const g=S.g,k=w=>g.st[w][g.keus[w]],d=w=>g.st[w][1-g.keus[w]],n=[g.n,S.a[g.naar]],b=g.bonus=[bonusA(S,g)%10+(n[0]>=5),bonusV(S,g.naar)%10+(n[1]>=5)];g.raak=[0,1].map(w=>Math.min(n[w],Math.max(0,k(w)+b[w]-d(1-w))))},
 negeer(S,{w}){const g=S.g,p=w?g.v:g.p;if(p>=0&&g.raak[1-w]>0&&!g.kaart[w]&&S.hand[p].length&&S.mana[p]>=REGELS.negeerMana)vraag(S,{t:'negeer',p,w})},
 doden(S){const g=S.g,x=Math.min(g.raak[0],S.a[g.naar]),y=Math.min(g.raak[1],g.n);g.dood=[y,x];g.n-=y;S.a[g.naar]-=x;vraag(S,{t:'zien',p:g.p})},
 naWorp(S){const g=S.g,f=g.naar;
  if(S.a[f]<=0&&g.n>0){const w=g.v;neem(S,g.p,f,g.n);meld(S,g.p,`verovert ${naam(f)}${w>=0?' op '+PN[w]:' op de barbaren'} met ${g.n} over`);if(w<0&&REGELS.buit){S.mana[g.p]+=REGELS.buit;meld(S,g.p,`krijgt ${REGELS.buit} mana buit`)}S.g=null;if(g.door>0)doe(S,{d:'door',p:g.p,f,door:g.door,gratis:g.gratis});doe(S,{d:'over',p:g.p,van:g.van,naar:f})}
  else if(g.n<=0){const beide=S.a[f]<=0; /* Q, 30-12 08:46: sterven de laatsten tegelijk, dan zijn ze allebei dood; de verdediger houdt er geen 1 over en zijn gebied is van niemand */meld(S,g.p,beide?`en ${g.v>=0?PN[g.v]:'de barbaren'} verliezen allebei hun laatste legers bij ${naam(f)}`:`verliest het gevecht om ${naam(f)}`);S.g=null;if(beide){S.a[f]=0;S.o[f]=-1}verlaat(S,g.van)}
  else doe(S,{d:'worp'})}};
// Bewegen in een gevecht kost 1 kaart. Versterking halen mag pas na de eerste worpen; de verdediger mag ook al daarvoor legers terugtrekken (stap vlucht). De aanvaller mag dan gratis stoppen.
// Bewegen is overal 10: met elke kaart, in een gevecht en op De Opmars en Het Beloofde Land (Q, 30-12). De Opmars valt met de upgrade als laatste nog aan (Q, 28-12 22:39).
// Door gebieden van anderen heen lopen bestaat niet meer.
const loopMet=(S,p,c)=>({over:soortKaart(c)===9&&plus(S,p,c)?REGELS.loopUpgrade:REGELS.loop});
const gevechtLoop=(S,p,c)=>VERLOOP.includes(c)?loopMet(S,p,c):{over:REGELS.gevechtLoop};
// Met kaart c, of zonder c: met een van de kaarten in je hand
const kanLoop=(S,p,v,c)=>[...new Set(S.hand[p])].some(k=>(c===undefined||k===c)&&Object.keys(lopers(S,p,{...v,...gevechtLoop(S,p,k)})).length>0);
const kanWeg=(S,c)=>{const g=S.g,p=g.v;return p>=0&&!g.kaart[1]&&kanLoop(S,p,{strijd:1,uit:g.naar},c)};
// Met de bonus van De Heer stopt de aanvaller niet gratis. Hij kan wel een kaart afleggen: elk leger terug kost 1 beweging
const magWeg=()=>false; // 'tot de dood' bestaat niet meer: stoppen mag altijd na de eerste worp
const opmars=(S,p,c)=>REGELS.opmarsStrijd&&!(S.ban&&S.ban[p]===9)&&(c===undefined?S.hand[p].includes(9):c===9)?REGELS.opmarsStrijd:0;
const kanHalen=(S,w,c)=>{const g=S.g,p=w?g.v:g.p;if(p<0)return false;if(!g.worp){if(!w||!REGELS.steunVoor)return false;if(REGELS.steunVoor===2){if(c===undefined?!S.hand[p].includes(9):c!==9)return false;c=9}}return opmars(S,p,c)>0||kanLoop(S,p,{naar:w?g.naar:g.van},c)};
/* Kaarten die je in een gevecht speelt om wat erop staat (Q, 30-12 12:36): De Heer (bonus, zie weer en vecht), De Opmars (10 stappen, hetzelfde als afleggen),
   De Wending en De Magiër. Na elke reeks worpen mag eerst de aanvaller en dan de verdediger 1 kaart gebruiken. De Wending geeft in het gevecht 2 legers, met de upgrade 4
   (lezing van Claude); De Magiër 2 legers en daarna de upgrade van een handkaart, zoals buiten een gevecht. De legers komen bij je eigen kant van het gevecht. */
const INGEVECHT=[2,5];
const kanInGevecht=(S,w,c)=>{const g=S.g,p=w?g.v:g.p;return p>=0&&g.worp>0&&S.hand[p].some(k=>!(S.ban&&S.ban[p]===k)&&(c===undefined||k===c)&&INGEVECHT.includes(soortKaart(k)))};
const speelIn=(S,w,c)=>{const g=S.g,p=w?g.v:g.p,s=plus(S,p,c),k=soortKaart(c),n=k===5&&s?4:2;leg(S,p,c);g.tel[w]++;if(w)S.a[g.naar]+=n;else g.n+=n;
 meld(S,p,`speelt ${KAART[c][0]} in het gevecht om ${naam(g.naar)}: ${n} legers erbij`);if(k===2)doe(S,{d:'kiesKaart',p,wat:'sterk',n:1,nog:true})};
// De Heer als reactie, vóór een worp: de goedkoopste die je kunt betalen
const weerKaart=(S,p)=>[10,12].filter(c=>S.hand[p].includes(c)&&S.mana[p]>=kost(S,p,c,false)).sort((a,b)=>kost(S,p,a,false)-kost(S,p,b,false))[0];
// Eenvoudige keuze, alleen nog voor metingen met de oude computerspelers (balans/bottraining): alleen als het de kans echt verandert
const weerKeuze=S=>{const g=S.g,p=g.v,b=bonusV(S,g.naar),k=x=>kans(S.gevechtsoort,g.n,S.a[g.naar],bonusA(S,g),x)[0];return k(b)-k(b+1)>=(S.pas[p]?.04:hoofd(S,g.naar)||S.c[g.naar].length>1?.08:.12)?{c:weerKaart(S,p)}:{}};
const magKaart=(S,p,c)=>S.hand[p].includes(c);
const eis=(x,t)=>{if(!x)throw Error('Mag niet: '+t)};
// DE TOREN (eerst De Dwaas) (Q, 29-12 00:23): gebruikt iemand een kaart, dan mag wie De Toren heeft hem tegenhouden. S.dw onthoudt het antwoord dat wacht:
// {v, a, p, c, hoe, keer (aantal Dwazen tot nu toe), laatst, rij (wie nog gevraagd wordt), steel (wie het zelf doet)}. Oneven keer = tegengehouden.
const gebruik=(S,v,a)=>{const c=a&&a.c;if(c===undefined||c===null)return null;
 if(v.t==='beurt'&&a.k!=='pas')return {p:v.p,c,hoe:a.k==='aanval'?'aanval':a.k==='loop'?'loop':'effect'};
 if(v.t==='weer'||v.t==='steun')return {p:v.p,c,hoe:'gevecht'};
 if(v.t==='vecht'&&['heer','weg','versterk','effect'].includes(a.k))return {p:v.p,c,hoe:'gevecht'};return null};
const dwazen=(S,na)=>[1,2,3].map(i=>(na+i)%4).filter(q=>S.hand[q].includes(13)&&!ligtUit(S,q));
const dwaasVraag=S=>{const W=S.dw;W.rij=W.rij.filter(q=>q!==W.p||(W.keer%2===1&&(W.c!==13||S.hand[q].filter(x=>x===13).length>1))); /* je houdt je eigen kaart niet tegen, en de kaart die je net uitspeelt kan zichzelf niet redden */if(!W.rij.length){dwaasLos(S);return}const q=W.rij.shift();
 S.vraag={t:'dwaas',p:q,van:W.keer?W.laatst:W.p,c:W.keer?13:W.c,eerst:W.c,wie:W.p,hoe:W.hoe,keer:W.keer,steel:W.keer%2===0&&plus(S,q,13)&&!geenExtra(S,q,13)&&S.mana[q]>=REGELS.dwaasSteel?REGELS.dwaasSteel:0}}; /* upgrade (Q, 29-12 00:44): betaal 3 mana en neem de tegengehouden kaart op hand */
const dwaasLos=S=>{const W=S.dw;S.dw=null;if(W.keer%2===0){ANTW[W.v.t](S,{...W.v,akkoord:1},W.a);return} /* akkoord: de zet was al goedgekeurd. Je eigen Toren kan intussen uit je hand zijn, en dan zou Het Oordeel ineens je laatste kaart zijn */const {p,c}=W;
 if(W.hoe==='effect')S.mana[p]-=kost(S,p,c,!!W.a.sterk);meld(S,p,`wil ${KAART[c][0]} gebruiken, maar ${KAART[13][0]} van ${PN[W.laatst]} houdt het tegen`);
 if(W.steel!==undefined&&W.steel===W.laatst){const q=W.steel;S.mana[q]-=REGELS.dwaasSteel;S.hand[p].splice(S.hand[p].indexOf(c),1);S.hand[q].push(c);S.leen=S.leen||[];
  const l=S.leen.find(l=>l.bij===p&&l.c===c);if(l)l.bij=q;else S.leen.push({c,van:p,bij:q});S.leen=S.leen.filter(l=>l.van!==l.bij);meld(S,q,`betaalt ${REGELS.dwaasSteel} mana en neemt ${KAART[c][0]} op hand`)}
 else leg(S,p,c);
 if(W.v.t==='vecht')S.vraag=W.v};
const effect=(S,p,c,s,twee)=>ANTW._effect(S,p,c,s,twee);
const ANTW={
 dwaas(S,v,a){const W=S.dw;if(a&&a.ja){eis(magKaart(S,v.p,13),'De Toren');leg(S,v.p,13);W.keer++;W.laatst=v.p;W.steel=a.steel&&v.steel?v.p:undefined;meld(S,v.p,`speelt De Toren`);W.rij=dwazen(S,v.p)}dwaasVraag(S)},
 dank(S,v,a){if(!a.ja)return;eis(S.mana[v.p]>=v.prijs,'mana');S.mana[v.p]-=v.prijs;meld(S,v.p,`betaalt ${v.prijs} mana, ${PN[v.aan]} krijgt ook een kaart`);doe(S,{d:'trekEen',p:v.aan})},
 kaartje(S,v,a){const i=S.vrijStuk.includes(a.i)?a.i:S.vrijStuk[0];S.vrijStuk=S.vrijStuk.filter(x=>x!==i);if(S.lot){const j=S.stuk.indexOf(S.lot[v.p]);[S.stuk[i],S.stuk[j]]=[S.stuk[j],S.stuk[i]]}S.toeval++;for(const f of STUK[S.stuk[i]]){S.o[f]=v.p;S.a[f]=REGELS.startMin}meld(S,v.p,`trekt ${STUK[S.stuk[i]].map(naam).join(' en ')}`)},
 plaats(S,v,a){if(a.klaar){eis(!v.over,'nog legers over');return}eis(S.o[a.f]===v.p,'plaatsen');const n=Math.min(a.n||1,v.over);S.a[a.f]+=n;v.over-=n;v.gezet[a.f]=(v.gezet[a.f]||0)+n;S.vraag=v},
 terug(S,v,a){const l=terugPlek(S);eis(l.includes(a.f),'terugkomen');neem(S,v.p,a.f,REGELS.terugLegers);meld(S,v.p,`komt terug in ${naam(a.f)}`)},
 beurt(S,v,a){const p=v.p;
  if(a.k==='pas'){eerstePas(S,p);S.pas[p]=true;meld(S,p,'past');return}
  const c=a.c;eis(magKaart(S,p,c),'kaart');
  if(a.k==='aanval'){leg(S,p,c);doe(S,{d:'aanval',p});return}
  if(a.k==='loop'){leg(S,p,c);meld(S,p,`legt ${KAART[c][0]} af om te bewegen`);doe(S,{d:'loop',p,over:REGELS.loop});return}
  const st=!!a.sterk;eis(v.akkoord||kanEffect(S,p,c,st),'effect');S.mana[p]-=kost(S,p,c,st);const s=c===2?st:plus(S,p,c),twee=st||GRATIS2.includes(c)&&s;leg(S,p,c);meld(S,p,`speelt ${KAART[c][0]}${plus(S,p,c)?' (upgrade)':''}`);S.geld=a;effect(S,p,c,s,twee)},
 _effect(S,p,c,s,twee){
  ({14:()=>REGELS.muurBouw?doe(S,{d:'muur',p,n:1,sterk:1},{d:'bouw',p},...(s?[{d:'bouw',p}]:[])):doe(S,{d:'muur',p,n:REGELS.muren,sterk:s?REGELS.murenVastUp:REGELS.murenVast}),1:()=>doe(S,{d:'kiesKaart',p,wat:'terug',n:1}),2:()=>doe(S,{d:'plaats1',p,n:2,eigen:1},{d:'kiesKaart',p,wat:'sterk',n:s?2:1,nog:!s}),3:()=>{const n=(s?REGELS.kelkUp:REGELS.kelk)+REGELS.kelkSteen*stenenVan(S,p)+(s?0:REGELS.kelkHoofd*tel(S,p,STEDEN));S.mana[p]+=n;meld(S,p,`krijgt ${n} mana`)},
   4:()=>vraag(S,{t:'bom',p,sterk:s}),5:()=>s?doe(S,{d:'plaats1',p,n:4,los:1},...S.bom.map(b=>({d:'schuif1',p,id:b.id}))):doe(S,{d:'wend',p}), /* Q, 29-12 00:21 */6:()=>REGELS.bouwMuur?doe(S,{d:'bouw',p},...(s?[{d:'bouw',p}]:[]),{d:'muur',p,n:1,sterk:1}):doe(S,{d:'bouw',p,legers:s?4:2},...(twee?[{d:'bouw',p}]:[])),
   7:()=>doe(S,{d:'loop',p,over:REGELS.loop},...(s?[{d:'aanval',p,nr:1,na:1},{d:'bouw',p}]:[{d:'land',p}])), // Q, 28-12 22:44: gewoon aanvallen OF bouwen, met de upgrade allebei; // eerst bewegen, dan bouwen, ook in het gebied dat je net innam (Q, 28-12 14:25)
   8:()=>doe(S,{d:'bond',p,sterk:s}),9:()=>doe(S,{d:'plaats',p,n:REGELS.opmarsN,waarom:'opmars'},{d:'loop',p,over:s?REGELS.loopUpgrade:REGELS.loop},...(s?[{d:'aanval',p,nr:1,na:1}]:[])),
   10:()=>REGELS.heerNieuw?doe(S,{d:'aanval',p,heer:1,nr:1},{d:'aanval',p,heer:s?1:0,nr:2,prijs:REGELS.doorMana}):s?doe(S,{d:'aanval',p,heer:1,nr:1},{d:'aanval',p,heer:1,nr:2}):doe(S,{d:'heer',p}), /* Q, 28-12 23:41: 1 keer met bonus of 2 keer gewoon; upgrade 2 keer met bonus. Doorvallen is weg */11:()=>{const kp=S.geld&&S.geld.koop|0;if(REGELS.legerKoop&&kp&&!geenExtra(S,p,11)&&kp<=REGELS.legerKoop&&S.mana[p]>=kp*REGELS.legerPrijs&&S.o[S.geld.kf]===p){S.mana[p]-=kp*REGELS.legerPrijs;S.a[S.geld.kf]+=kp}for(const f of van(S,p))S.a[f]+=isBoer(S,f)+heeft(S,f,'boer');
   /* Q, 30-12 11:22: ook 1 leger bij elke thuissteen die je hebt, met de upgrade 3 (vervangt de 3 legers op één boerderij). De legers komen in het thuisland van die steen; heb je de steen maar het gebied niet meer, dan krijg je er niets voor (lezing van Claude) */
   thuisStenen(S);(S.thuis||[]).forEach((f,q)=>{if(f>=0&&S.steen[q]===p&&S.o[f]===p)S.a[f]+=s?REGELS.oogstThuisUp:REGELS.oogstThuis})}})[soortKaart(c)]()},
 kiesKaart(S,v,a){const p=v.p,c=a.c;if(v.wat==='terug'){eis(kaartKeus(S,v).includes(c),'terughalen');const uit=S.af[p].includes(c)?S.af[p]:S.stapel[p];uit.splice(uit.indexOf(c),1);S.hand[p].push(c);if(uit===S.stapel[p])S.stapel[p]=schud(S,S.stapel[p]);meld(S,p,uit===S.af[p]?`haalt ${KAART[c][0]} terug`:`pakt ${KAART[c][0]} uit het deck`)}
  else{if(v.prijs&&a.klaar)return;eis(S.hand[p].includes(c)&&c!==2&&!plus(S,p,c)&&S.mana[p]>=(v.prijs||0),'sterker maken');S.mana[p]-=v.prijs||0;S.up[p].push(c);meld(S,p,`upgradet ${KAART[c][0]} voor de rest van het spel`)}
  if(v.n>1&&kaartKeus(S,{...v,n:1}).length)doe(S,{d:'kiesKaart',p,wat:v.wat,n:v.n-1});
  // De Magiër voor 1 kaart gespeeld en nog mana over: dan mag je er meteen nog een upgraden (Q koos dit scherm, 28-12)
  else if(v.nog&&!geenExtra(S,p,2)&&S.mana[p]>=extraPrijs(S,p,2,REGELS.upgradePrijs)&&kaartKeus(S,v).length)doe(S,{d:'kiesKaart',p,wat:v.wat,n:1,prijs:extraPrijs(S,p,2,REGELS.upgradePrijs)})},
 bom(S,v,a){if(v.tweede){if(a.f===undefined)return;eis(a.f!==v.niet&&S.mana[v.p]>=v.prijs,'tweede oordeel');S.mana[v.p]-=v.prijs}eis(a.f>=0&&a.f<NV,'bom');const b={id:S.worpen*1000+S.beurt*10+S.bom.length,f:a.f,p:v.p,zwaar:false,t:S.beurt};S.bom.push(b);meld(S,v.p,v.tweede?`betaalt ${v.prijs} mana en legt een tweede oordeel in ${naam(a.f)}`:`legt een oordeel in ${naam(a.f)}`);if(v.sterk)doe(S,{d:'bom2',p:v.p,niet:a.f})},
 /* {f, n: [buren aan de andere kant van de muur], vast: welke daarvan blijft staan} */
 muur(S,v,a){const vrij=muurVrij(S,a.f),n=[...new Set(a.n)];eis(n.length===Math.min(v.n,vrij.length)&&n.every(x=>vrij.includes(x)),'muren zetten');const vast=[...new Set([].concat(a.vast??[]))];eis(vast.length===Math.min(v.sterk||0,n.length)&&vast.every(x=>n.includes(x)),'welke muur blijft staan');
  S.muur=[...(S.muur||[]),...n.map(b=>({a:a.f,b,vast:vast.includes(b)?1:0,p:v.p}))];meld(S,v.p,`zet ${n.length===1?'een muur':n.length+' muren'} om ${naam(a.f)}${vast.length?', en die naar '+vast.map(naam).join(' en ')+(vast.length>1?' blijven':' blijft')+' staan':''}`)},
 plaats1(S,v,a){eis(v.eigen?S.o[a.f]===v.p:S.o[a.f]>=0,'plaatsen');S.a[a.f]+=v.n;if(v.eigen){meld(S,v.p,`zet ${v.n} legers in ${naam(a.f)}`);return}const q=S.o[a.f];if(q!==v.p)meld(S,v.p,`zet ${v.n} legers bij ${PN[q]} in ${naam(a.f)}`);if(!v.los)doe(S,{d:'schuif1',p:v.p,f:a.f,ver:v.ver})},
 wend(S,v,a){const p=v.p;if(a.k==='stuur')doe(S,{d:'plaats1',p,n:2,los:1},{d:'welk',p});else doe(S,{d:'plaats1',p,n:4,los:1})},
 welk(S,v,a){const b=S.bom.find(b=>b.f===a.f);eis(b,'oordeel kiezen');doe(S,{d:'schuif1',p:v.p,id:b.id})},
 schuif(S,v,a){eis(wendDoel(S,v.f,v.ver).includes(a.naar),'schuiven');for(const b of S.bom)if(v.id!==undefined?b.id===v.id:b.f===v.f){b.f=a.naar;b.t=S.beurt}meld(S,v.p,`stuurt het oordeel van ${naam(v.f)} naar ${naam(a.naar)}`)},
 oogst(S,v,a){eis(v.vrij.includes(a.f),'oogst');S.a[a.f]+=v.n;meld(S,v.p,`zet ${v.n} legers op ${naam(a.f)}`)},
 bouw(S,v,a){if(a.klaar){eis(v.alleen!==undefined||!v.opzet&&!vrijePlek(S,v.p),'niet bouwen');return}const c=S.c[a.f];eis(bouwVelden(S,v).includes(a.f)&&STAD[a.s],'bouwen');
  if(vol(S,a.f)){eis(c[a.weg],'welke stad weg');meld(S,v.p,`breekt een ${STAD[c[a.weg]][0].toLowerCase()} af in ${naam(a.f)}`);c.splice(a.weg,1)}
  c.push(a.s);if(v.opzet){S.thuis=S.thuis||[-1,-1,-1,-1];S.thuis[v.p]=a.f}if(!S.spoor)meld(S,v.p,`bouwt een ${STAD[a.s][0].toLowerCase()} in ${naam(a.f)}`);if(v.legers)S.a[a.f]+=v.legers},
 heer(S,v,a){const p=v.p;if(a.n===1||!REGELS.heerDubbel)doe(S,{d:'aanval',p,heer:1,nr:1});else doe(S,{d:'aanval',p,nr:1},{d:'aanval',p,nr:2})},
 opzet(S,v,a){if(a.klaar){eis(!v.groepen.length,'nog groepen over');return}eis(v.vrij.includes(a.f)&&v.groepen.length,'opzet');S.a[a.f]+=v.groepen.shift();
  /* elke groep mag op elk eigen gebied, ook meer groepen op hetzelfde (Q, 28-12 18:04) */
  /* na de vier groepen kies en plaats je als vijfde een stad, waar je wilt (Q, 28-12 18:29; dit vervangt de stad bij je grootste groep) */
  if(!v.groepen.length)doe(S,{d:'bouw',p:v.p,opzet:1},{d:'opzetVerder',v});else S.vraag=v},
 loop(S,v,a){if(a.klaar)return;const m=lopers(S,v.p,v)[a.van]?.[a.naar];eis(m&&a.n>0&&a.n<=m,'lopen');const prijs=loopKost(S,v.p,a.van,a.naar,a.n,v.door);
  S.a[a.van]-=a.n;if(S.o[a.naar]!==v.p){v.nieuw=(v.nieuw||0)+1;neem(S,v.p,a.naar,a.n);meld(S,v.p,`loopt ${naam(a.naar)} binnen`)}else S.a[a.naar]+=a.n;v.over-=prijs;v.gedaan+=a.n;S.vraag=v},
 aanval(S,v,a){if(!a.van&&a.van!==0){if(v.land)doe(S,{d:'bouw',p:v.p});else if(v.nr!==2)meld(S,v.p,'valt toch niet aan');return}eis(S.o[a.van]===v.p&&doelen(S,v.p,a.van).includes(a.naar)&&S.a[a.van]>REGELS.blijf&&(v.alleen===undefined||a.van===v.alleen)&&S.mana[v.p]>=(v.prijs||0),'aanvallen');S.mana[v.p]-=v.prijs||0;
  a={...a,n:S.a[a.van]-REGELS.blijf}; /* al je legers gaan mee; hoeveel er blijven kies je erna */
  if(leegVeld(S,a.naar)){S.a[a.van]-=a.n;neem(S,v.p,a.naar,a.n);meld(S,v.p,`neemt ${naam(a.naar)} over`);if(v.heer&&v.door>0)doe(S,{d:'door',p:v.p,f:a.naar,door:v.door,gratis:v.gratis});doe(S,{d:'over',p:v.p,van:a.van,naar:a.naar});return}
  S.a[a.van]-=a.n;S.g={p:v.p,v:S.o[a.naar],van:a.van,naar:a.naar,n:a.n,heer:v.heer?1:0,door:v.door||0,gratis:v.gratis||0,worp:0,tel:[0,0],kaart:[false,false]};meld(S,v.p,`valt ${naam(a.naar)} aan${S.g.v>=0?' van '+PN[S.g.v]:''} met ${a.n} ${a.n===1?'leger':'legers'}`);doe(S,{d:'weer'},{d:'vlucht'},{d:'worp'})},
 weer(S,v,a){const c=a&&a.c;if(!c)return;eis(soortKaart(c)===10&&magKaart(S,v.p,c)&&S.mana[v.p]>=kost(S,v.p,c,false),'verdedigen met De Heer');S.mana[v.p]-=kost(S,v.p,c,false);leg(S,v.p,c);S.g.heer|=2;meld(S,v.p,`speelt ${KAART[c][0]} om ${naam(S.g.naar)} te verdedigen`)},
 vecht(S,v,a){const g=S.g;if(a.k==='heer'){eis(soortKaart(a.c)===10&&magKaart(S,g.p,a.c)&&!(g.heer&1),'De Heer in het gevecht');leg(S,g.p,a.c);g.heer|=1;meld(S,g.p,`speelt ${KAART[a.c][0]} in het gevecht om ${naam(g.naar)}`);S.vraag=v;return}
  if(a.k==='stop'){eis(g.worp,'stoppen');S.a[g.van]+=g.n;meld(S,g.p,`stopt met vechten bij ${naam(g.naar)}`);S.g=null;return}
  if(a.k==='weg'){eis(magWeg(S)&&magKaart(S,g.p,a.c),'terugtrekken');const n=Math.min(g.n,gevechtLoop(S,g.p,a.c).over);leg(S,g.p,a.c);g.kaart[0]=true;g.tel[0]++;g.n-=n;S.a[g.van]+=n;meld(S,g.p,`trekt ${n} ${n===1?'leger':'legers'} terug uit het gevecht om ${naam(g.naar)}`);if(g.n)S.vraag=v;else S.g=null;return}
  if(a.k==='versterk'){eis(!g.kaart[0]&&magKaart(S,g.p,a.c)&&kanHalen(S,0,a.c),'versterken');leg(S,g.p,a.c);g.kaart[0]=true;g.tel[0]++;doe(S,{d:'haal',p:g.p,f:g.van,w:0,c:a.c});return}
  // vóór elke volgende worp mag de verdediger alsnog De Heer spelen (vóór de eerste is dat al gevraagd)
  const verder=[...(g.worp&&!(g.heer&2)?[{d:'weer'}]:[]),{d:'steun'},{d:'gooi'}];
  if(a.k==='effect'){eis(magKaart(S,g.p,a.c)&&kanInGevecht(S,0,a.c),'kaart in het gevecht');doe(S,...verder);speelIn(S,0,a.c);return} /* speelIn zet de keuze van De Magiër ervoor */
  doe(S,...(g.worp&&!(g.heer&2)?[{d:'weer'}]:[]),{d:'steun'},{d:'gooi'})},
 steun(S,v,a){if(a.c&&a.effect){eis(!v.voor&&magKaart(S,v.p,a.c)&&kanInGevecht(S,1,a.c),'kaart in het gevecht');speelIn(S,1,a.c);return}
  if(a.c){const g=S.g;eis(magKaart(S,v.p,a.c)&&(a.weg?kanWeg(S,a.c):kanHalen(S,1,a.c)),'bewegen in gevecht');leg(S,v.p,a.c);g.kaart[1]=true;g.tel[1]++;doe(S,{d:'haal',p:v.p,f:g.naar,w:1,weg:a.weg,c:a.c})}},
 verdeel(S,v,a){S.g.keus[v.w]=a.i?1:0},
 over(S,v,a){const n=a.n|0;eis(n>=1&&n<=v.max&&S.a[v.naar]===v.max,'overgaan');S.a[v.naar]=n;S.a[v.van]+=v.max-n;if(v.max>n)meld(S,v.p,`laat ${v.max-n} ${v.max-n===1?'leger':'legers'} achter in ${naam(v.van)}`);verlaat(S,v.van)},
 negeer(S,v,a){if(a.c){eis(magKaart(S,v.p,a.c)&&S.mana[v.p]>=REGELS.negeerMana,'negeren');S.mana[v.p]-=REGELS.negeerMana;leg(S,v.p,a.c);S.g.kaart[v.w]=true;S.g.tel[v.w]++;S.g.raak[1-v.w]=0;S.g.genegeerd[1-v.w]=true;meld(S,v.p,`negeert de worp met ${KAART[a.c][0]}`)}},
 zien(S){doe(S,{d:'naWorp'})},
 bond(S,v,a){eis(a.q!==v.p&&a.q>=0&&a.q<SPELERS,'speler');STAP.geef(S,{q:a.q,p:v.p,sterk:v.sterk})}};
Object.assign(STAP,{
 plaats1(S,x){vraag(S,{t:'plaats1',...x})},
 schuif1(S,{p,f,ver,id}){if(id!==undefined){const b=S.bom.find(b=>b.id===id);if(b)vraag(S,{t:'schuif',p,f:b.f,id});return}if(S.bom.some(b=>b.f===f))vraag(S,{t:'schuif',p,f,ver})},
 // De Wending zonder upgrade: 4 legers, of 2 legers en één oordeel een gebied verder. Ligt er geen oordeel, dan gewoon 4.
 wend(S,{p}){if(S.bom.length)vraag(S,{t:'wend',p});else doe(S,{d:'plaats1',p,n:4,los:1})},
 welk(S,{p}){const l=[...new Set(S.bom.map(b=>b.f))];if(l.length>1)vraag(S,{t:'welk',p});else if(l.length)doe(S,{d:'schuif1',p,id:S.bom[0].id})},
 // De Geliefden (Q, 28-12 23:41): de ander trekt een kaart en mag daarna 3 mana betalen; dan trekt de gever er ook een
 geef(S,{q,p,sterk}){meld(S,p,`geeft ${PN[q]} een kaart`);doe(S,{d:'trekEen',p:q},{d:'dank',p:q,aan:p,prijs:sterk?REGELS.dankUpgrade:REGELS.dankMana})}, /* upgrade 'goedkope liefde' (Q, 28-12 23:53): 1 mana */
 dank(S,{p,aan,prijs}){prijs=extraPrijs(S,p,8,prijs);if(!geenExtra(S,p,8)&&S.mana[p]>=prijs)vraag(S,{t:'dank',p,aan,prijs})},
 haal(S,{p,f,w,weg,c}){const er=weg?0:opmars(S,p,c);if(er){if(w)S.a[f]+=er;else S.g.n+=er;meld(S,p,`zet ${er} legers bij in het gevecht`)}if(er&&w===0&&!Object.keys(lopers(S,p,{...gevechtLoop(S,p,c),naar:f,strijd:1,w})).length){vraag(S,{t:'vecht',p});return}const v={t:'loop',p,...gevechtLoop(S,p,c),[weg?'uit':'naar']:f,strijd:1,w,basis:S.a[f],gedaan:0};if(Object.keys(lopers(S,p,v)).length){vraag(S,v);doe(S,{d:'naHaal',f,w,basis:S.a[f]})}},
 naHaal(S,{f,w,basis}){const n=S.a[f]-basis;if(w===0){S.a[f]=basis;S.g.n+=n}if(n<0)meld(S,S.g.v,`trekt ${-n} ${n===-1?'leger':'legers'} terug uit ${naam(f)}`);if(n>0)meld(S,w?S.g.v:S.g.p,`haalt ${n} ${n===1?'leger':'legers'} versterking`);if(w===0)vraag(S,{t:'vecht',p:S.g.p})}});
const terugPlek=S=>{const l=S.o.flatMap((q,i)=>i&&q<0&&!S.a[i]?[i]:[]);if(l.length)return l;const m=Math.min(...S.a.slice(1));return S.a.flatMap((n,i)=>i&&n===m?[i]:[])};
const kaartKeus=(S,v)=>v.wat==='terug'?[...new Set([...S.af[v.p],...(plus(S,v.p,1)?S.stapel[v.p]:[])])].filter(c=>c!==1&&c!==REGELS.terugNiet):[...new Set(S.hand[v.p])].filter(c=>c!==2&&!plus(S,v.p,c)).sort((a,b)=>a-b);
function loop(S){let n=0;for(;;){while(!S.vraag&&S.todo.length&&!S.einde){if(n++>5000)throw Error('lus');const x=S.todo.pop();STAP[x.d](S,x);hertel(S)}if(!S.spoor||S.vraag||S.einde||!spoorKlaar(S))return}}
const antwoord=(S,a)=>{const v=S.vraag;if(!v)throw Error('geen vraag');const t0=JSON.stringify(S);S.vraag=null;S.knal=null;try{if(S.spoor)S.spoor.w[S.spoor.p].n++;const u=v.t!=='dwaas'&&!S.dw&&gebruik(S,v,a),rij=u?dwazen(S,u.p):[];if(rij.length){const proef=JSON.parse(t0);proef.vraag=null;ANTW[v.t](proef,v,JSON.parse(JSON.stringify(a))); /* mag het antwoord wel? Anders hier al de fout */S.dw={v,a,p:u.p,c:u.c,hoe:u.hoe,keer:0,rij};dwaasVraag(S)}else ANTW[v.t](S,v,a);hertel(S);loop(S)}catch(e){const o=JSON.parse(t0);for(const k in S)delete S[k];Object.assign(S,o);throw e}return S};
