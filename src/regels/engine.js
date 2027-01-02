// Spelregels van TAROT III, zonder scherm. Stand S is gewone JSON. Elke keuze is een vraag in S.vraag, beantwoord met antwoord(S, a).
// Wat nog moet gebeuren staat op de stapel S.todo: STAP voert een stap uit, ANTW verwerkt een antwoord. Kaarten en getallen: kaarten.js. Winnen: missies.js. Vechten: gevecht.js.
const PN=['Blauw','Roze','Groen','Oranje'],THUIS=BORDDATA.thuis,NV=T.length; // het bord (kaart-poorten.js) zegt waar je begint; het scherm geeft de spelers hun namen
const SPELERS=4,STOELEN=[0,1,2,3],LEEG=[];
const volgorde=van=>STOELEN.map(i=>(van+i)%SPELERS);
const CON=BORDDATA.con,CN=BORDDATA.cn,COF={};CON.forEach((c,i)=>c.forEach(f=>COF[f]=i));
const soort=t=>T.flatMap((x,i)=>x.t===t?[i]:[]);
const STEDEN=soort('C'),POORT=soort('W'),BOER=soort('F'),VULK=soort('V'),ZAND=soort('D'),RING=T[0].n,KELK=STEDEN; // KELK: geeft elke ronde minor arcana
const hoofd=(S,f)=>T[f].t==='C',isVulk=f=>T[f].t==='V';
const plekken=(S,f)=>T[f].s; // zoveel steden passen er op de tekening; in een hoofdstad en een woestijn bouw je niet, op een vulkaan wel (Q, 1-1-2027)
const isBoer=(S,f)=>T[f].b; // legers die het land zelf per ronde geeft: een dubbele boerderij 2
const manaVan=(S,f)=>T[f].m; // minor arcana per ronde: De Middenstad 2, elke andere hoofdstad 1
const heeftGebouwd=(S,f,s)=>{let n=0;for(const x of S.c[f])if(x===s)n++;return n};
/* hoe sterk staat een gebied: een hoofdstad is uit zichzelf een vesting, De Middenstad twee, en een woestijn is een schutterstoren */
const heeft=(S,f,s)=>heeftGebouwd(S,f,s)+(s==='vest'?f===0?2:+hoofd(S,f):s==='toren'?+(T[f].t==='D'):0);
const VELDNAAM=T.map(t=>t.naam),naam=i=>VELDNAAM[i];

// Toeval uit de stand zelf, zodat een bewaard potje precies zo verdergaat
const rnd=S=>{S.toeval=(S.toeval||0)+1;let t=S.zaad=(S.zaad+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const tot=(S,n)=>Math.floor(rnd(S)*n),kies=(S,l)=>l[tot(S,l.length)],d6=S=>1+tot(S,6);
const schud=(S,l)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=tot(S,i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const eis=(x,t)=>{if(!x)throw Error('Mag niet: '+t)};
const legers=n=>n+(n===1?' leger':' legers'),stedenT=n=>n+(n===1?' stad':' steden');
/* Tekst in de stand mag geen rechte ' of " en geen < > & ` hebben: online haalt kamer.js die weg, en dan verschilt de stand per scherm. test/potjes.js let hierop. */
const meld=(S,p,t)=>{S.log.push([S.rd,p,t]);if(S.log.length>2000)S.log.shift()};
const doe=(S,...l)=>S.todo.push(...l.reverse());
const vraag=(S,v)=>S.vraag=v;

// ---------- land ----------
const van=(S,p)=>S.o.flatMap((q,i)=>q===p?[i]:[]);
const ligtUit=(S,p)=>S.rd>0&&!S.o.includes(p); // uitgeschakeld: geen enkel gebied meer
const tel=(S,p,l)=>{let n=0;for(const f of l)if(S.o[f]===p)n++;return n};
const boerenOp=(S,f)=>isBoer(S,f)+heeftGebouwd(S,f,'boer'),boerderijen=(S,p)=>van(S,p).reduce((n,f)=>n+boerenOp(S,f),0),legerPlus=boerderijen;
const manaPlus=(S,p)=>van(S,p).reduce((n,f)=>n+manaVan(S,f),0);
const leegVeld=(S,f)=>S.o[f]<0&&!S.a[f];
// muren: staat er een tussen a en b, en bij welke buren van f kun je komen? Elke muur blijft staan tot er een oordeel valt
const muurOp=(S,a,b)=>S.muur.find(m=>m.a===a&&m.b===b||m.a===b&&m.b===a);
const buren=(S,f)=>S.muur.length?T[f].n.filter(n=>!muurOp(S,f,n)):T[f].n,muurVrij=buren;
/* alleen: er mag maar een gebied aangevallen worden (Het Zwarte Oordeel van De Horde) */
/* waar speler p vanuit f heen kan: De Waterspuwers gaan dwars door muren */
const gang=(S,p,f)=>isSpuwer(S,p)?T[f].n:buren(S,f);
const doelen=(S,p,f,alleen)=>gang(S,p,f).filter(n=>S.o[n]!==p&&(alleen===undefined||n===alleen));
const aanvallers=(S,p,alleen)=>van(S,p).filter(f=>S.a[f]>0&&doelen(S,p,f,alleen).length);
/* je valt aan met al je legers en kiest pas na de winst hoeveel er overgaan. Ging iedereen mee, dan blijft het oude gebied leeg achter; wat er gebouwd is blijft staan */
const verlaat=(S,f)=>{if(S.o[f]>=0&&S.a[f]<=0){meld(S,S.o[f],`laat ${naam(f)} leeg achter`);S.a[f]=0;S.o[f]=-1}};
const neem=(S,p,f,n)=>{const q=S.o[f];S.o[f]=p;S.a[f]=n;if(q>=0&&q!==p){S.buit[p].n++;if(!S.buit[p].wie.includes(q))S.buit[p].wie.push(q)}
 if(f===0&&S.half<0){S.half=p;meld(S,p,'is als eerste in De Middenstad en krijgt een half punt')}
 if(q!==p)contractRaak(S,p,f)}; // pact.js
/* een steen voor elk leger dat een vulkaan in gaat: bij 5 of 6 sterft het. S.vuur is er voor het scherm */
const doorVuur=(S,p,f,n)=>{if(!isVulk(f)||!n)return n;const st=Array.from({length:n},()=>d6(S)),dood=st.filter(x=>x>=REGELS.vulkaanDood).length;S.vuur={f,st,p,dood};meld(S,p,`gaat ${naam(f)} in met ${legers(n)}: ${dood?legers(dood)+' verbrand':'iedereen komt erdoor'}`);return n-dood};

// ---------- bewegen ----------
/* Elk leger dat een grens over gaat kost 1 beweging, door aaneengesloten eigen gebied. Niet door een vulkaan heen, er wel in. Per beweging hooguit 1 leeg gebied erbij. */
const bereik=(S,p,f)=>{const d={[f]:0},q=[f];for(const x of q){if(x!==f&&(S.o[x]!==p||isVulk(x)))continue;for(const n of gang(S,p,x))if(!(n in d)&&(S.o[n]===p||leegVeld(S,n))){d[n]=d[x]+1;q.push(n)}}delete d[f];return d};
const loopKost=(S,p,van,naar,n)=>n*bereik(S,p,van)[naar];
const lopers=(S,p,v)=>{ // zetten die nu mogen: {van:{naar:max}}. v.strijd = het gebied waar gevochten wordt: daar mag iedereen weg, en dan neem je geen leeg gebied in
 const u={};for(const f of van(S,p)){const blijf=v.strijd===f?0:1;if(S.a[f]<=blijf)continue;const d=bereik(S,p,f);
  for(const n in d){if(S.o[n]!==p&&(v.strijd!==undefined||(v.nieuw||0)>=REGELS.leegPerLoop))continue;const m=Math.min(S.a[f]-blijf,v.vrij?999:Math.floor(v.over/d[n]));if(m>0)(u[f]=u[f]||{})[n]=m}}return u};
const kanLopen=(S,p,v)=>Object.keys(lopers(S,p,v)).length>0;

// ---------- bouwen ----------
const kanStad=(S,f,s)=>S.c[f].length<plekken(S,f)&&(s==='boer'||heeftGebouwd(S,f,s)<(s==='vest'?REGELS.maxVest:REGELS.maxToren)); // zoveel barakken als je wilt, hooguit 2 vestingen en 2 schutterstorens
const bouwbaar=(S,p)=>van(S,p).filter(f=>kanStad(S,f,'boer')),bouwVelden=(S,v)=>bouwbaar(S,v.p);

// ---------- kaarten ----------
const plus=(S,p,c)=>!isKlein(c)&&S.up[p].includes(c);
const kost=()=>0; // kaarten kosten niets meer
const magKaart=(S,p,c)=>(isKlein(c)?S.klein[p]:S.hand[p]).includes(c);
const leg=(S,p,c)=>{const h=isKlein(c)?S.klein[p]:S.hand[p],i=h.indexOf(c);eis(i>=0,'deze kaart');h.splice(i,1);(isKlein(c)?S.kaf:S.af[p]).push(c)};
const trek=(S,p,n)=>{let k=0;while(n-->0){if(!S.stapel[p].length){if(!S.af[p].length)break;S.stapel[p]=schud(S,S.af[p]);S.af[p]=[]}S.hand[p].push(S.stapel[p].pop());k++}S.toeval=(S.toeval||0)+1;return k};
const trekKlein=(S,p,n)=>{let k=0;while(k<n&&S.klein[p].length<REGELS.kleinMax){if(!S.kstapel.length){S.kstapel=schud(S,S.kaf);S.kaf=[]}if(!S.kstapel.length)break;S.klein[p].push(S.kstapel.pop());k++}S.toeval++;return k};
/* De Magiër (sterk): je hand en je aflegstapel. De Herinnering (speel): je aflegstapel, met de upgrade ook je trekstapel */
const kaartKeus=(S,v)=>{const p=v.p,l=(v.wat==='sterk'?[...S.hand[p],...S.af[p]]:[...S.af[p],...(plus(S,p,1)?S.stapel[p]:[])]);
 return [...new Set(l)].filter(c=>v.wat==='sterk'?!plus(S,p,c):!(S.b&&S.b.gedaan.includes(c))&&c!==1&&kanEffect(S,p,c)).sort((a,b)=>NR[a]-NR[b])};
/* kan het effect van deze kaart nu, in je eigen beurt? */
const kanEffect=(S,p,c)=>{if(isKlein(c))return false;const n=van(S,p).length;return !!({1:()=>kaartKeus(S,{p,wat:'speel'}).length,2:()=>n,4:()=>bomVelden(S,{p,sterk:plus(S,p,c)}).some(f=>S.a[f]),5:()=>n,6:()=>isHorde(S,p)?aanvallers(S,p).length:n,7:()=>isHorde(S,p)||isSpuwer(S,p)&&muurKan(S,p)||bouwbaar(S,p).length||aanvallers(S,p).length||kanLopen(S,p,{over:REGELS.loop}),9:()=>n,10:()=>aanvallers(S,p).length,11:()=>n}[c]?.())};
const oogstLanden=(S,v,f)=>[f,...T[f].n].filter(n=>v.sterk?S.o[n]===v.p:S.a[n]>0); // een leeg gebied krijgt niets; muren houden de oogst niet tegen
const oogstBij=(f,n)=>n===f?2:1; // in het gekozen gebied 2 legers, ernaast 1 (Q, 1-1 20:55)
/* nooit op een hoofdstad. Gewoon: alleen een gebied dat aan een gebied van jou grenst; met de upgrade overal (Q, 1-1-2027 23:05). Muren houden het niet tegen */
const bomVelden=(S,{p,sterk})=>T.flatMap((t,i)=>!hoofd(S,i)&&(sterk||t.n.some(n=>S.o[n]===p))?[i]:[]);
/* De Genade: waar mag een vallend oordeel heen? ver: 1 grens, of 2 met de upgrade */
const wendDoel=(S,f,ver=1)=>(ver>1?[...new Set(T[f].n.flatMap(n=>[n,...T[n].n]))]:T[f].n).filter(n=>n!==f&&!hoofd(S,n));

// ---------- begin ----------
const nieuwSpel=({mens=[0],zaad=Date.now()%2147483647,sterkte=1,factie=[]}={})=>{
 const S={v:3,bord:BORDDATA.naam,zaad,toeval:0,sterkte,mens,factie:STOELEN.map(p=>FACTIE[factie[p]]?factie[p]:''),fase:'start',rd:0,beurt:0,start:0,orde:[],o:Array(NV).fill(-1),a:Array(NV).fill(0),c:Array.from({length:NV},()=>[]),muur:[],
  mana:[0,0,0,0] /* hoeveel minor arcana iemand heeft; volgt uit S.klein (hertel) */,klein:[[],[],[],[]],kstapel:[],kaf:[],hand:[[],[],[],[]],stapel:[[],[],[],[]],af:[[],[],[],[]],up:[[],[],[],[]],pas:[false,false,false,false],gekeken:[false,false,false,false],
  bom:[],todo:[],vraag:null,b:null,g:null,log:[],worpen:0,einde:null,stijl:[],z:{hs:[]}};
 S.pact=STOELEN.map(p=>isPact(S,p)?{c:[],st:[0,0,0]}:null);kiesMissies(S);S.kstapel=schud(S,Object.keys(ARCANA));
 /* wie op welke startplek begint wordt geloot: S.plek[p]. Je begint met je eigen hoofdstad en een vast tweede land, en een paar losse boerderijen die het spel loot (S.los) */
 S.plek=schud(S,STOELEN);S.thuis=S.plek.map(k=>THUIS[k][0]);S.plek.forEach((k,p)=>THUIS[k].forEach(f=>{S.o[f]=p;S.a[f]=REGELS.startMin}));
 /* barbaren in de vrije hoofdsteden en op de dubbele boerderijen; woestijnen, vulkanen en mijnen beginnen leeg. Losse boerderijen die overblijven zijn ook voor de barbaren */
 const los=[];T.forEach((t,f)=>{if(S.o[f]>=0)return;if(t.t==='C')S.a[f]=f?REGELS.barbStad:REGELS.barbMidden;else if(t.b>1)S.a[f]=REGELS.barbBoer;else if(t.b)los.push(f)});
 const elk=Math.min(REGELS.lossePerSpeler,Math.floor(los.length/SPELERS));S.los=[[],[],[],[]];schud(S,los).forEach((f,i)=>{if(i<SPELERS*elk){S.o[f]=i%SPELERS;S.a[f]=REGELS.startMin;S.los[i%SPELERS].push(f)}else S.a[f]=REGELS.barbBoer});
 S.muur=schud(S,BORDDATA.muurplek).slice(0,REGELS.muren).map(([a,b])=>({a,b,vast:1,p:-1}));
 for(const p of STOELEN){S.stapel[p]=schud(S,DECK);S.stijl[p]=CAT.map(()=>.75+rnd(S)*.6);trekKlein(S,p,REGELS.kleinStart)}
 S.start=tot(S,SPELERS);S.ord0=volgorde(S.start);meld(S,S.start,'begint: de hoogste worp');for(const p of S.ord0)meld(S,p,`begint in ${[...THUIS[S.plek[p]],...S.los[p]].map(naam).join(', ')}`);
 doe(S,{d:'samen'},{d:'zegelsKlaar'},{d:'ronde'}); /* samen = iedereen zet tegelijk op; daarna gaan de missies open en begint ronde I */
 loop(S);return S};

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

// ---------- stappen ----------
const STAP={
 samen(S){const w=STOELEN.map(p=>({vraag:{t:'opzet',p,groepen:[...REGELS.startGroepen],vrij:van(S,p)},todo:[],klaar:0,n:0,a:null,c:null}));S.spoor={p:-1,hoofd:S.todo,w};S.todo=[];draai(S,opzetNog(S)[0])},
 zegelsKlaar(S){for(let i=0;i<REGELS.missiesOpen;i++)openMissie(S,1)},
 ronde(S){S.fase='ronde';S.rd++;S.orde=volgorde((S.start+S.rd-1)%SPELERS);S.pas=S.pas.map((_,p)=>ligtUit(S,p));S.gekeken.fill(false);S.scoorde.fill(0);S.buit=S.pas.map(()=>({n:0,wie:[]}));
  if(S.rd>1){S.weg++;openMissie(S)}
  pactRonde(S);doe(S,...(S.rd>1?S.orde.map(p=>({d:'inkomen',p})):[]),{d:'trekken'},{d:'zet',i:0,k:1})},
 inkomen(S,{p}){if(ligtUit(S,p))return;let l=0;for(const f of van(S,p)){const n=boerenOp(S,f);S.a[f]+=n;l+=n}const k=trekKlein(S,p,manaPlus(S,p));
  if(k||l)meld(S,p,`krijgt ${k?k+' minor arcana':''}${k&&l?' en ':''}${l?`${legers(l)} op boerderijen en barakken`:''}`)},
 trekken(S){for(const p of S.orde)if(!ligtUit(S,p))trek(S,p,REGELS.kaarten)},
 zet(S,{i,k}){ // speler i in de volgorde, k-de keer rond
  if(i>3){if(S.pas.every(x=>x)){doe(S,{d:'eindeRonde'});return}i=0;k++}
  const p=S.orde[i];doe(S,{d:'zet',i:i+1,k});if(k===2)S.gekeken[p]=true;
  if(!S.pas[p]&&ligtUit(S,p)){S.pas[p]=true;while(S.hand[p].length)leg(S,p,S.hand[p][0])}
  if(!S.pas[p]&&!S.hand[p].length){S.pas[p]=true;meld(S,p,'heeft geen kaarten meer')}
  if(S.pas[p])return;S.beurt++;S.b={p,groot:0,klein:0,gedaan:[]};doe(S,{d:'beurt',p})},
 /* een beurt is 1 gewone kaart en zoveel minor arcana als je wilt, in de volgorde die je wilt (Q, 1-1-2027 18:53). Deze stap komt na elke kaart terug */
 beurt(S,{p}){punt(S,p);const b=S.b,groot=!b.groot&&S.hand[p].length>0,klein=S.klein[p].length>0&&(isSpuwer(S,p)&&muurKan(S,p)||aanvallers(S,p).length>0||kanLopen(S,p,{over:REGELS.loop}));
  if(ligtUit(S,p)||!groot&&!klein){S.b=null;return}vraag(S,{t:'beurt',p,groot:+groot,klein:+klein,mag:b.groot})},
 eindeRonde(S){for(const p of STOELEN)while(S.hand[p].length)leg(S,p,S.hand[p][0]);if(!kijkWinst(S))doe(S,{d:'ronde'})},
 aanval(S,x){if(aanvallers(S,x.p,x.doel).length)vraag(S,{t:'aanval',...x})},
 bouw(S,x){if(bouwVelden(S,x).length)vraag(S,{t:'bouw',...x})},
 opzetVerder(S,x){vraag(S,x.v)},
 loop(S,x){const v={t:'loop',nieuw:0,gedaan:0,...x};if(kanLopen(S,x.p,v))vraag(S,v)},
 plaats(S,x){if(x.n>0&&van(S,x.p).length)vraag(S,{t:'plaats',p:x.p,over:x.n,n:x.n,waarom:x.waarom,gezet:{}})}, // in je eigen land, verdelen mag
 plaats1(S,x){vraag(S,{t:'plaats1',...x})}, // allemaal in een gebied; zonder `eigen` ook bij een ander
 kiesKaart(S,x){if(kaartKeus(S,x).length)vraag(S,{t:'kiesKaart',...x})},
 oogst(S,x){vraag(S,{t:'oogst',...x})},
 bom(S,x){vraag(S,{t:'bom',...x})},
 muur(S,x){if(muurVrij(S,x.f).length)vraag(S,{t:'muur',...x})},
 /* 1 minor arcana afleggen voor het extra van je kaart: de strook onderaan */
 extra(S,x){if(S.klein[x.p].length&&(x.wat==='sterk'?kaartKeus(S,{p:x.p,wat:'sterk'}):bouwbaar(S,x.p)).length)vraag(S,{t:'extra',...x})},
 /* x = {p, kaart, doen: {aanval, bouw, loop, drie}, kies: hoeveel keuzes uit `uit` je nog hebt}: jij kiest de volgorde */
 acties(S,x){const l=actieLijst(S,x);if(!l.length)return;if(l.length===1&&!x.kies)kiesActie(S,x,l[0]);else vraag(S,{t:'acties',...x,lijst:l})},
 /* Het Oordeel valt meteen. Wie daar zit mag nog De Genade spelen; zolang hangt het erboven (S.bom) */
 valt(S,x){const q=S.o[x.f];if(q>=0&&q!==x.p&&S.hand[q].includes(5)&&wendDoel(S,x.f).length){S.bom=[{id:S.beurt,f:x.f,p:x.p,t:S.beurt}];vraag(S,{t:'schuif',p:q,f:x.f,ver:plus(S,q,5)?2:1,oor:x})}else doe(S,{...x,d:'knal'})},
 knal(S,x){const f=S.knal=x.f,a=S.a[f],v=heeftGebouwd(S,f,'vest'),blijft=a?v?Math.ceil(a/2):1:0,c=S.c[f].length,m=S.muur.filter(m=>m.a===f||m.b===f).length;S.bom=[];S.a[f]=blijft;S.c[f]=[];S.muur=S.muur.filter(m=>m.a!==f&&m.b!==f);
  contractRaak(S,x.p,f,1);meld(S,x.p,`laat Het Oordeel vallen op ${naam(f)}: ${legers(a-blijft)} dood${c?`, ${stedenT(c)} kapot`:''}${m?`, ${m} ${m===1?'muur':'muren'} weg`:''}`);
  if(x.dan&&S.o[f]!==x.p)doe(S,{d:'aanval',p:x.p,doel:f,kaart:4})}, // De Horde valt precies het gebied aan waar het oordeel viel, als het aan zijn land grenst
 /* na een verovering: alle gebouwde steden overnemen, of ze allemaal vernietigen voor 1 leger per stad (Q, 1-1-2027 16:50) */
 steden(S,{p,f}){if(S.o[f]===p&&S.c[f].length)vraag(S,{t:'steden',p,f,n:S.c[f].length})},
 /* na de winst staan alle overlevenden in het veroverde gebied; hoeveel blijven daar? */
 over(S,{p,van,naar}){if(S.o[naar]===p&&S.o[van]===p&&S.a[naar]>1)vraag(S,{t:'over',p,van,naar,max:S.a[naar]});else verlaat(S,van)}};
const actieLijst=(S,x)=>{const p=x.p,kan={aanval:()=>aanvallers(S,p).length,bouw:()=>bouwbaar(S,p).length,loop:()=>kanLopen(S,p,{vrij:1}),tien:()=>kanLopen(S,p,{over:REGELS.loop}),drie:()=>van(S,p).length};
 return [...new Set([...Object.keys(x.doen).filter(k=>x.doen[k]>0),...(x.kies?x.uit:[])])].filter(k=>kan[k]())};
const kiesActie=(S,x,k)=>{const {p,kaart}=x,n={...x,doen:{...x.doen}};if(n.doen[k]>0)n.doen[k]--;else{n.kies--;n.uit=x.uit.filter(u=>u!==k)}
 doe(S,{aanval:{d:'aanval',p,kaart},bouw:{d:'bouw',p,kaart},loop:{d:'loop',p,vrij:1,over:999,kaart},tien:{d:'loop',p,over:REGELS.loop,kaart},drie:{d:'plaats',p,n:3,waarom:'opmars',kaart}}[k],n)};

/* wat een kaart doet in je eigen beurt; s = met de upgrade */
const effect=(S,p,c)=>{const s=plus(S,p,c)?1:0,kaart=c,H=isHorde(S,p),P=isPact(S,p),W=isSpuwer(S,p);S.b.gedaan.push(c);S.speelt={p,c,hoe:'effect'};({
 1:()=>doe(S,{d:'kiesKaart',p,wat:'speel',kaart}),
 /* Q, 1-1-2027 21:00 UTC: eerst 2 legers op een gebied, dan 1 of 2 upgrades */
 2:()=>doe(S,P?{d:'voltooi',p,kaart}:{d:'plaats1',p,n:2,eigen:1,kaart},...Array.from({length:s?2:1},(_,i)=>({d:'kiesKaart',p,wat:'sterk',nr:i+1,kaart})),{d:'extra',p,wat:'sterk',kaart}),
 4:()=>doe(S,{d:'bom',p,sterk:s,kaart,...(H?{dan:1}:{})}),
 5:()=>doe(S,{d:'plaats1',p,n:s?5:3,kaart}),
 /* 1 leger bij elke stad die je nu met deze kaart bouwt, hooguit REGELS.bouwleger per keer (Q, 2-1-2027 09:01) */
 6:()=>{S.b.stadleger=0;return H?doe(S,{d:'aanval',p,kaart,sloop:FACTIE.horde.sloop[s]}):doe(S,...(P?[{d:'verhoog',p,k:2}]:[]),...Array.from({length:s+(P?1:2)},(_,i)=>({d:'bouw',p,kaart,nr:i+1,van:s+(P?1:2)})),{d:'extra',p,wat:'bouw',kaart},...(W?[{d:'zetmuur',p,kaart}]:[]))},
 /* Q, 1-1-2027 21:18 UTC: eerst 1 of 2 steden, daarna aanvallen of 10 verplaatsen, niet allebei. Geen strook meer (21:19) */
 7:()=>doe(S,...(H?[{d:'plaats',p,n:FACTIE.horde.legers[s],waarom:'horde',kaart}]:W?[{d:'zetmuur',p,kaart}]:Array.from({length:s?2:1},(_,i)=>({d:'bouw',p,kaart,...(s?{nr:i+1,van:2}:{})}))),W&&s?{d:'acties',p,kaart,doen:{aanval:1,tien:1},kies:0,uit:[]}:{d:'acties',p,kaart,doen:{},kies:1,uit:['aanval','tien']}),
 9:()=>doe(S,{d:'acties',p,kaart,doen:{loop:1},kies:s?2:1,uit:['aanval','bouw','drie']}),
 10:()=>W?doe(S,{d:'zetmuur',p,kaart},{d:'aanval',p,nr:1,kaart},...(s?[{d:'zetmuur',p,kaart}]:[]),{d:'aanval',p,nr:2,kaart}):doe(S,{d:'aanval',p,heer:1,nr:1,kaart},{d:'aanval',p,heer:s,nr:2,kaart}),
 11:()=>P?doe(S,{d:'verhoog',p,k:0,hoog:s?2:1,plaats:1}):doe(S,{d:'oogst',p,sterk:s,kaart})})[c]()};

// ---------- antwoorden ----------
const ANTW={
 opzet(S,v,a){if(a.klaar){eis(!v.groepen.length,'nog groepen over');return}eis(v.vrij.includes(a.f)&&v.groepen.length,'opzet');S.a[a.f]+=v.groepen.shift();
  /* elke groep mag op elk eigen gebied; na de vier groepen kies en plaats je als vijfde een stad, waar je wilt */
  if(!v.groepen.length)doe(S,{d:'bouw',p:v.p,opzet:1},{d:'opzetVerder',v});else S.vraag=v},
 beurt(S,v,a){const p=v.p,b=S.b,c=a.c;if(a.k==='pas'){eis(!b.groot,'passen');S.pas[p]=true;S.b=null;meld(S,p,'past');return}if(a.k==='klaar'){eis(v.mag,'eerst een gewone kaart');S.b=null;return}
  eis(magKaart(S,p,c)&&(isKlein(c)?v.klein:v.groot)&&(['effect','aanval','loop'].includes(a.k)||a.k==='muur'&&isKlein(c)&&isSpuwer(S,p)&&muurKan(S,p)),'kaart');if(a.k==='effect')eis(kanEffect(S,p,c),'effect');
  leg(S,p,c);b[isKlein(c)?'klein':'groot']++;doe(S,{d:'beurt',p});
  if(a.k==='aanval'){meld(S,p,`legt ${naamVan(S,p,c)} af om aan te vallen`);S.speelt={p,c,hoe:a.k};doe(S,{d:'aanval',p})}else if(a.k==='loop'){meld(S,p,`legt ${naamVan(S,p,c)} af om te bewegen`);S.speelt={p,c,hoe:a.k};doe(S,{d:'loop',p,over:REGELS.loop})}
  else if(a.k==='muur'){meld(S,p,`legt ${naamVan(S,p,c)} af voor een muur`);S.speelt={p,c,hoe:a.k};doe(S,{d:'zetmuur',p,vast:1})}
  else{meld(S,p,`speelt ${naamVan(S,p,c)}${plus(S,p,c)?' (upgrade)':''}`);effect(S,p,c)}},
 extra(S,v,a){if(!a.ja)return;const {p,kaart}=v,c=magKaart(S,p,a.c)?a.c:S.klein[p][0];leg(S,p,c);S.speelt={p,c,hoe:'extra'};meld(S,p,`legt 1 minor arcana af bij ${naamVan(S,p,kaart)}`);doe(S,v.wat==='sterk'?{d:'kiesKaart',p,wat:'sterk',kaart}:{d:'bouw',p,kaart})},
 acties(S,v,a){if(a.klaar)return;const {t,lijst,...x}=v;eis(lijst.includes(a.k),'deze actie');kiesActie(S,{d:'acties',...x},a.k)},
 steden(S,v,a){eis(a.k==='houd'||a.k==='sloop','kiezen');const {p,f,n}=v;if(a.k==='houd'){meld(S,p,`neemt ${stedenT(n)} over in ${naam(f)}`);return}S.c[f]=[];S.a[f]+=n*REGELS.sloopLegers;meld(S,p,`vernietigt ${stedenT(n)} in ${naam(f)} en krijgt ${legers(n*REGELS.sloopLegers)}`)},
 oogst(S,v,a){eis(a.f>=0&&a.f<NV,'oogst');const l=oogstLanden(S,v,a.f),e=l.filter(f=>S.o[f]===v.p).reduce((n,f)=>n+oogstBij(a.f,f),0),alles=l.reduce((n,f)=>n+oogstBij(a.f,f),0);l.forEach(f=>S.a[f]+=oogstBij(a.f,f));S.oogst={p:v.p,f:a.f,l};meld(S,v.p,`oogst rond ${naam(a.f)}: ${legers(e)} erbij${alles>e?`, ${legers(alles-e)} bij anderen`:''}`)},
 aanval(S,v,a){if(!a.van&&a.van!==0){meld(S,v.p,v.nr===2?'valt niet nog een keer aan':'valt toch niet aan');return}beginAanval(S,v,a)},
 bouw(S,v,a){if(a.klaar){eis(!v.opzet,'je bouwt hier altijd een stad');return}eis(bouwVelden(S,v).includes(a.f)&&STAD[a.s]&&kanStad(S,a.f,a.s),'bouwen');S.c[a.f].push(a.s);if(v.kaart===6&&S.b&&S.b.stadleger<REGELS.bouwleger){S.b.stadleger++;S.a[a.f]++}if(!S.spoor)meld(S,v.p,`bouwt een ${STAD[a.s][0].toLowerCase()} in ${naam(a.f)}`)},
 loop(S,v,a){if(a.klaar)return;const p=v.p,m=lopers(S,p,v)[a.van]?.[a.naar];eis(m&&a.n>0&&a.n<=m,'lopen');if(!v.vrij)v.over-=loopKost(S,p,a.van,a.naar,a.n);S.a[a.van]-=a.n;v.gedaan+=a.n;const n=doorVuur(S,p,a.naar,a.n);
  if(S.o[a.naar]!==p){v.nieuw++;if(n)neem(S,p,a.naar,n);meld(S,p,`loopt ${naam(a.naar)} binnen`)}else S.a[a.naar]+=n;if(kanLopen(S,p,v))S.vraag=v},
 plaats(S,v,a){if(a.klaar){eis(!v.over,'nog legers over');return}eis(S.o[a.f]===v.p,'plaatsen');const n=Math.min(a.n||1,v.over);S.a[a.f]+=n;v.over-=n;v.gezet[a.f]=(v.gezet[a.f]||0)+n;S.vraag=v},
 plaats1(S,v,a){eis(v.eigen?S.o[a.f]===v.p:S.o[a.f]>=0,'plaatsen');S.a[a.f]+=v.n;const q=S.o[a.f];meld(S,v.p,`zet ${legers(v.n)}${q!==v.p?' bij '+PN[q]:''} in ${naam(a.f)}`)},
 kiesKaart(S,v,a){const p=v.p,c=a.c;if(a.klaar)return;eis(kaartKeus(S,v).includes(c),'deze kaart');
  if(v.wat==='sterk'){S.up[p].push(c);meld(S,p,`upgradet ${naamVan(S,p,c)} voor de rest van het spel`);return}
  /* de kaart gaat (of blijft) op je aflegstapel en doet meteen wat erop staat */
  if(!S.af[p].includes(c)){const h=S.hand[p].includes(c)?S.hand[p]:S.stapel[p];h.splice(h.indexOf(c),1);S.af[p].push(c);if(h===S.stapel[p])S.stapel[p]=schud(S,h)}
  meld(S,p,`speelt ${naamVan(S,p,c)}${plus(S,p,c)?' (upgrade)':''}`);effect(S,p,c);S.speelt.via=v.kaart},
 bom(S,v,a){eis(bomVelden(S,v).includes(a.f),'hier kan het oordeel niet vallen');doe(S,{d:'valt',p:v.p,f:a.f,sterk:v.sterk,...(v.dan?{dan:1}:{})})},
 schuif(S,v,a){if(a.naar===undefined){doe(S,{...v.oor,d:'knal'});return}eis(wendDoel(S,v.f,v.ver).includes(a.naar),'wegsturen');leg(S,v.p,5);S.speelt={p:v.p,c:5,hoe:'effect'};S.bom[0].f=a.naar;meld(S,v.p,`speelt De Genade en stuurt Het Oordeel naar ${naam(a.naar)}`);doe(S,{...v.oor,d:'valt',f:a.naar})},
 /* {n: [buren aan de andere kant van de muur]}: blijvende muren om gebied v.f (De Vrouw met de upgrade) */
 muur(S,v,a){const vrij=muurVrij(S,v.f),n=[...new Set(a.n)];eis(n.length===Math.min(v.n,vrij.length)&&n.every(x=>vrij.includes(x)),'muren zetten');zetMuren(S,v.p,v.f,n)},
 over(S,v,a){const n=a.n|0;eis(n>=1&&n<=v.max&&S.a[v.naar]===v.max,'overgaan');S.a[v.naar]=n;S.a[v.van]+=v.max-n;if(v.max>n)meld(S,v.p,`laat ${legers(v.max-n)} achter in ${naam(v.van)}`);verlaat(S,v.van)}};
const zetMuren=(S,p,f,n)=>{S.muur.push(...n.map(b=>({a:f,b,vast:1,p})));meld(S,p,`zet ${n.length===1?'een muur':n.length+' muren'} tussen ${naam(f)} en ${n.map(naam).join(' en ')}`)};

const hertel=S=>{S.mana=S.klein.map(l=>l.length)};
function loop(S){let n=0;hertel(S);for(;;){while(!S.vraag&&S.todo.length&&!S.einde){if(n++>5000)throw Error('lus');const x=S.todo.pop();STAP[x.d](S,x);hertel(S)}if(!S.spoor||S.vraag||S.einde||!spoorKlaar(S))return}}
/* speelt, knal, vuur, oogst en beloond zeggen alleen tegen het scherm wat er net gebeurde */
const antwoord=(S,a)=>{const v=S.vraag;if(!v)throw Error('geen vraag');const t0=JSON.stringify(S);S.vraag=null;S.knal=S.speelt=S.vuur=S.oogst=S.beloond=null;
 try{if(S.spoor)S.spoor.w[S.spoor.p].n++;ANTW[v.t](S,v,a);loop(S)}catch(e){const o=JSON.parse(t0);for(const k in S)delete S[k];Object.assign(S,o);throw e}return S};
