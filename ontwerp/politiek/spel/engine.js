// Spelregels van Risk 3, zonder scherm. Stand S is gewone JSON. Elke keuze is een vraag in S.vraag, beantwoord met antwoord(S, a).
const REGELS={rondes:8,vanafRonde:6,winZegels:3,zegelMana:1,basisMana:2,basisLegers:2,hoofdstadMana:2,startMana:2,startLegers:12,startMin:2,kaarten:5,
 loop:10,leegPerLoop:1,gevechtLoop:6,aanvalMax:5,verdedigMax:4,raak:5,buit:2,wonder:4,barbaren:3,barbarenHoofdstad:6,terugLegers:5};
// [naam, standaardkost, pluskost (null = alleen met Meesterschap), gewone kant, sterke kant]
const KAART=[null,
["Terughalen",2,null,"Pak 1 kaart uit je aflegstapel.","Gratis: pak 1 kaart uit je aflegstapel."],
["Meesterschap",2,4,"Draai 1 kaart uit je hand of aflegstapel voor altijd om naar de sterke kant.","Draai 2 kaarten om."],
["Manabron",0,null,"Krijg 4 mana.","Krijg 6 mana."],
["De bom",2,2,"Leg een bom. Na de beurt van de eigenaar gaat daar alles dood op 1 leger na, en 1 stad.","Zware bom: ook het laatste leger gaat dood en het gebied is van niemand."],
["Doorschuiven",0,2,"Plaats 2 legers in een gebied en leg een pijl naar een buurgebied. Bommen schuiven die kant op.","Plaats 4 legers en leg 2 pijlen, waarvan 1 in een ander eigen gebied."],
["Kolonisten",1,3,"Bouw een stad en plaats er 2 legers.","Bouw een stad en plaats er 5 legers."],
["Volksverhuizing",1,3,"Bouw een stad en haal er tot 10 legers heen uit gebieden ernaast.","Bouw 2 steden en haal tot 10 legers naar één ervan, uit al je gebieden."],
["Bondgenoot",0,2,"Kies een andere speler. Die trekt 1 kaart. Je mag er mana voor vragen.","Jij trekt ook 1 kaart."],
["Opmars",0,2,"Plaats 3 legers en verplaats met 10 beweging.","Plaats 5 legers en verplaats met 15 beweging."],
["De Heer",1,2,"Val 2 keer achter elkaar aan.","Val 2 keer aan, met een bonus in elke worp."],
["Oogst",0,2,"Plaats 1 leger op elke boerderij die je hebt.","Plaats 2 legers op elke boerderij die je hebt."]];
const PN=['Blauw','Roze','Groen','Oranje'],THUIS=[[9,17],[10,18],[11,19],[12,20]],STUK=[[21,25],[22,26],[23,27],[24,28]];
const CON=[[6,8,23,24,27,28],[5,7,21,22,25,26],[3,13,16,17,20],[4,14,15,18,19],[1,9,12,29,32],[2,10,11,30,31]],CN=['Noord','Zuid','Oost','West','Ochtendpoort','Avondpoort'];
const COF={};CON.forEach((c,i)=>c.forEach(f=>COF[f]=i));
const RT=[13,17,29,25,7,26,30,18,14,4,15,19,31,27,8,28,32,20,16,3];
const SLOTS={C:3,D:0,M:1,F:1,2:2,3:3,W:0},soort=t=>T.flatMap((x,i)=>x.t===t?[i]:[]);
const BERG=soort('M'),POORT=soort('W'),BOER=soort('F'),RING=[1,2,5,6,9,10,11,12],DRIE=[9,10,11,12];
const TER={graan:['boerderijen',BOER,3],berg:['bergen',BERG,2],ring:['gebieden rond de hoofdstad',RING,3]};
const VARIA=['karavaan','draak','wonder','brug'],CAT=['kroon','stad','missie','cont','terr','varia'],DRAAI=CAT.slice(2);
const STAD={boer:['Boerderij','+1 leger per ronde'],vest:['Vesting','sterker bij verdedigen'],toren:['Toren','+1 mana per ronde']};
const naam=i=>i===0?'de hoofdstad':({D:'woestijn ',M:'berg ',F:'boerderij ',W:'wormgat '}[T[i].t]||'veld ')+i;

// Toeval uit de stand zelf, zodat een bewaard potje precies zo verdergaat
const rnd=S=>{S.toeval=(S.toeval||0)+1;let t=S.zaad=(S.zaad+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const tot=(S,n)=>Math.floor(rnd(S)*n),kies=(S,l)=>l[tot(S,l.length)];
const schud=(S,l)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=tot(S,i+1);[l[i],l[j]]=[l[j],l[i]]}return l};

const van=(S,p)=>S.o.flatMap((q,i)=>q===p?[i]:[]);
const tel=(S,p,l)=>{let n=0;for(const f of l)if(S.o[f]===p)n++;return n};
const boerderijen=(S,p)=>van(S,p).reduce((n,f)=>n+(T[f].t==='F')+S.c[f].includes('boer'),0);
const manaPlus=(S,p)=>REGELS.basisMana+tel(S,p,S.ms)+(S.o[0]===p?REGELS.hoofdstadMana:0)+van(S,p).filter(f=>S.c[f].includes('toren')).length;
const legerPlus=(S,p)=>REGELS.basisLegers+boerderijen(S,p);
const brug=(S,p)=>{const zien=new Set;let b=0;for(let i=0;i<33;i++)if(S.o[i]===p&&!zien.has(i)){const q=[i],c=new Set;zien.add(i);for(const x of q){c.add(COF[x]);for(const n of T[x].n)if(S.o[n]===p&&!zien.has(n)){zien.add(n);q.push(n)}}if((c.has(0)&&c.has(1)||c.has(2)&&c.has(3))&&q.length>b)b=q.length}return b};
// Eén zegel: [titel, uitleg, minimum, telling per speler, gebieden]
const zegel=(S,k)=>({
 kroon:()=>['Hoofdstad','Bezit de hoofdstad.',1,p=>+(S.o[0]===p),[0]],
 stad:()=>['Meeste steden','Heb de meeste zelfgebouwde steden, minstens 2. Veroverde steden tellen mee.',2,p=>{let n=0;for(let f=0;f<33;f++)if(S.o[f]===p)n+=S.c[f].length;return n},S.c.flatMap((c,f)=>c.length?[f]:[])],
 missie:()=>['Missiegebieden',`Bezit 2 van deze 3 gebieden: ${S.z.missie.join(', ')}.`,2,p=>tel(S,p,S.z.missie),S.z.missie],
 cont:()=>['Continent '+CN[S.z.cont],`Heb de meeste gebieden in continent ${CN[S.z.cont]}, minstens 3.`,3,p=>tel(S,p,CON[S.z.cont]),CON[S.z.cont]],
 terr:()=>{const t=TER[S.z.terr];return ['Meeste '+t[0],`Heb de meeste ${t[0]}, minstens ${t[2]}.`,t[2],p=>tel(S,p,t[1]),t[1]]},
 varia:()=>({karavaan:()=>['Karavaan','Bezit het gebied waar de karavaan staat. Elke ronde loopt hij 3 gebieden verder langs de rand.',1,p=>+(S.o[S.z.kar]===p),[S.z.kar]],
  draak:()=>['Draak','Heb de meeste gebieden naast de draak, minstens 2. Elke ronde vliegt hij ergens anders heen.',2,p=>tel(S,p,T[S.z.draak].n),T[S.z.draak].n],
  wonder:()=>['Wonder',S.z.wonder===null?`Betaal in je beurt als eerste ${REGELS.wonder} mana en zet het wonder in een eigen gebied.`:'Bezit het gebied waar het wonder staat.',1,p=>+(S.z.wonder!==null&&S.o[S.z.wonder]===p),S.z.wonder===null?[]:[S.z.wonder]],
  brug:()=>['Brug','Verbind Noord met Zuid, of Oost met West, met alleen eigen gebieden. De langste brug telt.',1,p=>brug(S,p),[]]}[S.z.varia]())}[k]());
const houder=(S,k)=>{const i=zegel(S,k),n=[0,1,2,3].map(i[3]),m=Math.max(...n),h=S.h[k];if(m<i[2])return -1;if(h>=0&&n[h]===m)return h;return n.filter(x=>x===m).length===1?n.indexOf(m):-1};
const aantalZegels=(S,p)=>CAT.filter(k=>S.h[k]===p).length;
const hertel=S=>{for(const k of CAT){const w=houder(S,k);if(w!==S.h[k]){if(S.fase==='ronde'&&w>=0)meld(S,w,`pakt het zegel ${zegel(S,k)[0]}`);S.h[k]=w}}};

const meld=(S,p,t)=>{S.log.push([S.rd,p,t]);if(S.log.length>2000)S.log.shift()};
const doe=(S,...l)=>S.todo.push(...l.reverse());
const plus=(S,p,c)=>S.up[p].includes(c);
const kost=(S,p,c,sterk)=>c===1&&plus(S,p,1)?0:KAART[c][1]+(sterk&&!plus(S,p,c)?KAART[c][2]||0:0);
const leg=(S,p,c)=>{S.hand[p].splice(S.hand[p].indexOf(c),1);S.af[p].push(c)};
const trek=(S,p,n)=>{let k=0;while(n-->0){if(!S.stapel[p].length){if(!S.af[p].length)break;S.stapel[p]=schud(S,S.af[p]);S.af[p]=[]}S.hand[p].push(S.stapel[p].pop());k++}S.toeval=(S.toeval||0)+1;return k};
const neem=(S,p,f,n)=>{S.o[f]=p;S.a[f]=n;for(const b of S.bom)if(b.f===f)b.t=S.beurt};

// Wat mag er?
const bereik=(S,p,f)=>{const d={[f]:0},q=[f];for(const x of q){if(x!==f&&S.o[x]!==p)continue;for(const n of T[x].n)if(!(n in d)&&(S.o[n]===p||S.o[n]<0&&!S.a[n])){d[n]=d[x]+1;q.push(n)}}delete d[f];return d};
const doelen=(S,p,f)=>T[f].n.filter(n=>S.o[n]!==p&&S.a[n]>0);
const aanvallers=(S,p)=>van(S,p).filter(f=>S.a[f]>1&&doelen(S,p,f).length);
const bouwbaar=(S,p)=>van(S,p).filter(f=>S.c[f].length<SLOTS[T[f].t]);
const lopers=(S,p,v)=>{ // zetten die nu mogen: {van:{naar:max}}
 const u={};for(const f of van(S,p)){if(S.a[f]<2||v.naar===f)continue;const d=v.buur?(T[f].n.includes(v.naar)?{[v.naar]:1}:{}):v.vrij?{[v.naar]:1}:bereik(S,p,f);
  for(const n in d){if(v.naar!==undefined&&+n!==v.naar||S.o[n]!==p&&(v.nieuw||0)>=REGELS.leegPerLoop)continue;const m=Math.min(S.a[f]-1,Math.floor(v.over/d[n]));if(m>0)(u[f]=u[f]||{})[n]=m}}return u};
const pijlen=(S,f)=>T[f].n.filter(n=>{const zien=new Set([f]);let x=n;while(x!==undefined&&x!==null){if(zien.has(x))return false;zien.add(x);x=S.pijl[x]}return true});
const kanEffect=(S,p,c,sterk)=>{if(S.mana[p]<kost(S,p,c,sterk)||sterk&&(plus(S,p,c)||KAART[c][2]===null))return false;const v=van(S,p).length;
 return {1:()=>S.af[p].length>0,2:()=>[...S.hand[p],...S.af[p]].some(x=>x!==2&&!plus(S,p,x)),5:()=>v,6:()=>bouwbaar(S,p).length,7:()=>bouwbaar(S,p).length,9:()=>v,10:()=>aanvallers(S,p).length,11:()=>boerderijen(S,p)}[c]?.()??true};

// Gevecht. Los onderdeel: 'dobbel' (1 steen per leger, raak op 5 en 6) of 'klap' (2 stenen: klap en dekking)
const bonusA=(S,g)=>(T[g.van].t==='D')+(g.heer?1:0),bonusV=(S,f)=>(T[f].t==='M')+S.c[f].includes('vest');
const GEVECHT={
 dobbel:{naam:'Elke 5 of 6 is raak',
  gooi(S,g){const n=[Math.min(g.n,REGELS.aanvalMax)+bonusA(S,g),Math.min(S.a[g.naar],REGELS.verdedigMax)+bonusV(S,g.naar)];g.st=n.map(k=>Array.from({length:k},()=>1+tot(S,6)));g.raak=g.st.map(l=>l.filter(x=>x>=REGELS.raak).length);doe(S,{d:'negeer',w:0},{d:'negeer',w:1},{d:'doden'})},
  verdeling(a,v,ba,bv){const b=n=>{const k=1-(7-REGELS.raak)/6,r=[1];for(let i=0;i<n;i++){r.push(0);for(let j=r.length-1;j>=0;j--)r[j]=r[j]*k+(j?r[j-1]*(1-k):0)}return r};return [b(Math.min(a,REGELS.aanvalMax)+ba),b(Math.min(v,REGELS.verdedigMax)+bv)]}},
 klap:{naam:'Klap en dekking',
  gooi(S,g){g.st=[0,1].map(()=>[1+tot(S,6),1+tot(S,6)]);g.raak=null;g.keus=[null,null];doe(S,{d:'verdeel',w:0},{d:'verdeel',w:1},{d:'klap'},{d:'negeer',w:0},{d:'negeer',w:1},{d:'doden'})},
  verdeling(a,v,ba,bv){const u=(n,b)=>{const r=[];for(let i=1;i<7;i++)for(let j=1;j<7;j++){const k=Math.min(n,Math.max(0,i+b+(n>=5)-j));r[k]=(r[k]||0)+1/36}return Array.from(r,x=>x||0)};return [u(a,ba),u(v,bv)]}}};
const memo={};
const kans=(sys,a,v,ba,bv)=>{ // [kans dat aanval wint, legers over bij winst]
 if(v<=0)return a>0?[1,a]:[0,0];if(a<=0)return [0,0];a=Math.min(a,24);v=Math.min(v,24);
 const k=sys+[a,v,ba,bv];if(memo[k])return memo[k];const [x,y]=GEVECHT[sys].verdeling(a,v,ba,bv);let p=0,r=0;const nul=1-x[0]*y[0];
 x.forEach((q,i)=>y.forEach((w,j)=>{if(!i&&!j||!q||!w)return;const [e,o]=kans(sys,a-j,v-i,ba,bv),z=q*w/nul;p+=z*e;r+=z*e*o}));return memo[k]=[p,p?r/p:0]};
const kansNu=(S,g)=>kans(S.gevechtsoort,g.n,S.a[g.naar],bonusA(S,g),bonusV(S,g.naar));

const nieuweOpdracht=(S,k,oud)=>{
 if(k==='missie'){for(let i=0;i<60;i++){const l=schud(S,[0,1,2,3,4,5]).slice(0,3).map(c=>kies(S,CON[c]));if(i===59||[0,1,2,3].every(p=>tel(S,p,l)<2))return {missie:l.sort((a,b)=>a-b)}}}
 if(k==='cont')return {cont:kies(S,[0,1,2,3,4,5].filter(c=>c!==oud))};
 if(k==='terr')return {terr:kies(S,Object.keys(TER).filter(t=>t!==oud))};
 if(!S.variaStapel.length)S.variaStapel=schud(S,VARIA.filter(v=>v!==oud));
 return {varia:S.variaStapel.pop(),kar:kies(S,RT),draak:1+tot(S,32),wonder:null}};
const straks=S=>{if(S.rd>=REGELS.rondes){S.straks=null;return}const k=DRAAI[(S.rd-1)%4];S.straks={k,...nieuweOpdracht(S,k,S.z[k])}};

const nieuwSpel=({mens=[0],soort='dobbel',zaad=Date.now()%2147483647,sterkte=1}={})=>{
 const S={v:1,zaad,toeval:0,gevechtsoort:soort,sterkte,mens,fase:'start',rd:0,beurt:0,start:0,orde:[],o:Array(33).fill(-1),a:Array(33).fill(0),c:Array.from({length:33},()=>[]),
  mana:Array(4).fill(REGELS.startMana),hand:[[],[],[],[]],stapel:[[],[],[],[]],af:[[],[],[],[]],up:[[],[],[],[]],pas:[false,false,false,false],gekeken:[false,false,false,false],
  bom:[],pijl:{},ms:[],msRest:[],z:{},h:{},straks:null,variaStapel:schud({zaad:zaad^77},VARIA),todo:[],vraag:null,g:null,log:[],worpen:0,einde:null,stuk:[],stijl:[]};
 CAT.forEach(k=>S.h[k]=-1);
 THUIS.forEach((l,p)=>l.forEach(f=>{S.o[f]=p;S.a[f]=REGELS.startMin}));POORT.forEach(f=>S.a[f]=REGELS.barbaren);S.a[0]=REGELS.barbarenHoofdstad;
 for(let p=0;p<4;p++){S.stapel[p]=schud(S,[1,2,3,4,5,6,7,8,9,10,11]);S.stijl[p]=CAT.map(()=>.75+rnd(S)*.6)}
 S.stuk=schud(S,[0,1,2,3]);S.start=tot(S,4);S.ord0=[0,1,2,3].map(i=>(S.start+i)%4);
 const eerst=schud(S,[...BERG,...POORT]);S.ms=eerst.slice(0,3);S.msRest=schud(S,[...eerst.slice(3),...DRIE,0]);
 S.z={missie:[],cont:-1,terr:'',varia:'',kar:13,draak:9,wonder:null};S.vrijStuk=[0,1,2,3];
 meld(S,S.start,'begint: de hoogste worp');
 doe(S,...[...mens,...S.ord0.filter(p=>!mens.includes(p))].map(p=>({d:'kaartje',p})),{d:'zegelsKlaar'},...S.ord0.map(p=>({d:'plaats',p,n:REGELS.startLegers-4*REGELS.startMin,waarom:'start'})),{d:'ronde'});
 loop(S);return S};

const vraag=(S,v)=>S.vraag=v;
const STAP={
 kaartje(S,{p}){vraag(S,{t:'kaartje',p})},
 zegelsKlaar(S){DRAAI.forEach(k=>Object.assign(S.z,nieuweOpdracht(S,k,S.z[k])))},
 plaats(S,x){if(x.n>0&&van(S,x.p).length)vraag(S,{t:'plaats',p:x.p,over:x.n,n:x.n,waarom:x.waarom,gezet:{}})},
 ronde(S){S.fase='ronde';S.rd++;S.orde=[0,1,2,3].map(i=>(S.start+S.rd-1+i)%4);S.pas.fill(false);S.gekeken.fill(false);
  if(S.rd>1){const n=S.straks;if(S.z.varia==='karavaan')S.z.kar=RT[(RT.indexOf(S.z.kar)+3)%20];if(S.z.varia==='draak'){const o=S.z.draak;while(S.z.draak===o)S.z.draak=1+tot(S,32)}
   const {k,...r}=n;Object.assign(S.z,r);S.h[k]=-1;meld(S,-1,`Nieuwe opdracht: ${zegel(S,k)[0]}`)}
  straks(S);doe(S,...S.orde.map(p=>({d:'inkomen',p})),{d:'trekken'},{d:'zet',i:0,k:1})},
 inkomen(S,{p}){if(!van(S,p).length){vraag(S,{t:'terug',p});doe(S,{d:'inkomen2',p});return}STAP.inkomen2(S,{p})},
 inkomen2(S,{p}){const m=manaPlus(S,p),l=legerPlus(S,p);S.mana[p]+=m;meld(S,p,`krijgt ${m} mana en ${l} legers`);doe(S,{d:'plaats',p,n:l,waarom:'inkomen'})},
 trekken(S){for(const p of S.orde)trek(S,p,REGELS.kaarten)},
 zet(S,{i,k}){ // speler i in de volgorde, k-de keer rond
  if(i>3){if(k>1&&S.pas.every(x=>x)){doe(S,{d:'eindeRonde'});return}i=0;k++}
  const p=S.orde[i];doe(S,{d:'zet',i:i+1,k});
  if(k===2&&!S.pas[p]){S.gekeken[p]=true;const n=aantalZegels(S,p);if(n){S.mana[p]+=n*REGELS.zegelMana;meld(S,p,`heeft ${n} ${n>1?'zegels':'zegel'} en krijgt ${n*REGELS.zegelMana} mana`)}
   if(S.rd>=REGELS.vanafRonde&&n>=REGELS.winZegels){S.einde={p,hoe:'zegels'};S.todo=[];meld(S,p,`wint met ${n} zegels`);return}}
  if(!S.pas[p]&&!S.hand[p].length){S.pas[p]=true;meld(S,p,'heeft geen kaarten meer')}
  if(S.pas[p])return;
  S.beurt++;doe(S,{d:'beurt',p},{d:'naBeurt',p})},
 beurt(S,{p}){vraag(S,{t:'beurt',p})},
 naBeurt(S,{p}){for(const b of S.bom.filter(b=>S.o[b.f]===p&&b.t<S.beurt))doe(S,{d:'knal',b})},
 knal(S,{b}){const i=S.bom.findIndex(x=>x.id===b.id);if(i<0)return;b=S.bom.splice(i,1)[0];S.knal=b.f;const c=S.c[b.f];
  const dood=Math.max(0,S.a[b.f]-(b.zwaar?0:1));S.a[b.f]-=dood;meld(S,-1,`Bom ontploft in ${naam(b.f)}: ${dood} ${dood===1?'leger':'legers'} dood`);if(b.zwaar)S.o[b.f]=-1;
  if(c.length>1)vraag(S,{t:'sloop',p:b.p,f:b.f});else if(c.length)c.pop()},
 eindeRonde(S){doe(S,...S.bom.map(b=>({d:'knal',b})),{d:'eindeRonde2'})},
 eindeRonde2(S){for(let p=0;p<4;p++){S.af[p].push(...S.hand[p]);S.hand[p]=[]}
  if(S.rd>=REGELS.rondes){const r=[0,1,2,3].sort((a,b)=>aantalZegels(S,b)-aantalZegels(S,a)||(S.o[0]===b)-(S.o[0]===a)||van(S,b).length-van(S,a).length||S.mana[b]-S.mana[a]);S.einde={p:r[0],hoe:'telling'};S.todo=[];meld(S,r[0],`wint na ronde ${REGELS.rondes} met de meeste zegels`);return}
  if(S.msRest.length){const f=S.msRest.pop();S.ms.push(f);meld(S,-1,`Nieuwe manaplek: ${naam(f)}`)}doe(S,{d:'ronde'})},
 bouw(S,x){if(bouwbaar(S,x.p).length)vraag(S,{t:'bouw',...x})},
 schuif(S,{p,ander}){const l=ander===undefined?van(S,p):van(S,p).filter(f=>f!==ander);if(l.some(f=>pijlen(S,f).length))vraag(S,{t:'pijl',p,uit:ander===undefined?null:l,ander})},
 loop(S,x){const v={t:'loop',...x,gedaan:0};if(Object.keys(lopers(S,x.p,v)).length)vraag(S,v)},
 aanval(S,x){if(aanvallers(S,x.p).length)vraag(S,{t:'aanval',...x})},
 bond(S,x){vraag(S,{t:'bond',...x})},
 kiesKaart(S,x){vraag(S,{t:'kiesKaart',...x})},
 trekEen(S,{p}){trek(S,p,1);meld(S,p,'trekt een kaart')},
 worp(S){const g=S.g;if(g.st)g.vorig={st:g.st,raak:g.raak,dood:g.dood,keus:g.keus,gen:g.genegeerd,bonus:g.bonus};g.kaart=[false,false];g.st=g.raak=null;g.genegeerd=[false,false];vraag(S,{t:'vecht',p:g.p})},
 steun(S){const g=S.g;if(kanHalen(S,1))vraag(S,{t:'steun',p:g.v})},
 gooi(S){S.g.worp=(S.g.worp||0)+1;S.worpen++;GEVECHT[S.gevechtsoort].gooi(S,S.g)},
 verdeel(S,{w}){const g=S.g,p=w?g.v:g.p;if(p<0)g.keus[w]=tot(S,2);else vraag(S,{t:'verdeel',p,w})},
 klap(S){const g=S.g,k=w=>g.st[w][g.keus[w]],d=w=>g.st[w][1-g.keus[w]],n=[g.n,S.a[g.naar]],b=g.bonus=[bonusA(S,g)+(n[0]>=5),bonusV(S,g.naar)+(n[1]>=5)];g.raak=[0,1].map(w=>Math.min(n[w],Math.max(0,k(w)+b[w]-d(1-w))))},
 negeer(S,{w}){const g=S.g,p=w?g.v:g.p;if(p>=0&&g.raak[1-w]>0&&!g.kaart[w]&&S.hand[p].length)vraag(S,{t:'negeer',p,w})},
 doden(S){const g=S.g,x=Math.min(g.raak[0],S.a[g.naar]),y=Math.min(g.raak[1],g.n);g.dood=[y,x];g.n-=y;S.a[g.naar]-=x;vraag(S,{t:'zien',p:g.p})},
 naWorp(S){const g=S.g,f=g.naar;
  if(S.a[f]<=0&&g.n>0){const w=g.v;neem(S,g.p,f,g.n);meld(S,g.p,`verovert ${naam(f)}${w>=0?' op '+PN[w]:' op de barbaren'} met ${g.n} over`);if(w<0){S.mana[g.p]+=REGELS.buit;meld(S,g.p,`krijgt ${REGELS.buit} mana buit`)}S.g=null}
  else if(g.n<=0){if(S.a[f]<=0)S.a[f]=1;meld(S,g.p,`verliest het gevecht om ${naam(f)}`);S.g=null}
  else doe(S,{d:'worp'})}};
const kanHalen=(S,w)=>{const g=S.g,p=w?g.v:g.p;return p>=0&&S.hand[p].length>0&&Object.keys(lopers(S,p,{naar:w?g.naar:g.van,over:REGELS.gevechtLoop})).length>0};
const magKaart=(S,p,c)=>S.hand[p].includes(c);
const eis=(x,t)=>{if(!x)throw Error('Mag niet: '+t)};
const zetPijl=(S,f,n)=>{S.pijl[f]=n;for(const b of S.bom)if(b.f===f)glij(S,b)};
const glij=(S,b)=>{let n=0;while(S.pijl[b.f]!==undefined&&n++<33){b.f=S.pijl[b.f];b.t=S.beurt}if(n)meld(S,-1,`De bom schuift door naar ${naam(b.f)}`)};
const ANTW={
 kaartje(S,v,a){const i=S.vrijStuk.includes(a.i)?a.i:S.vrijStuk[0];S.vrijStuk=S.vrijStuk.filter(x=>x!==i);S.toeval++;for(const f of STUK[S.stuk[i]]){S.o[f]=v.p;S.a[f]=REGELS.startMin}meld(S,v.p,`trekt veld ${STUK[S.stuk[i]].join(' en boerderij ')}`)},
 plaats(S,v,a){if(a.klaar){eis(!v.over,'nog legers over');return}eis(S.o[a.f]===v.p,'plaatsen');const n=Math.min(a.n||1,v.over);S.a[a.f]+=n;v.over-=n;v.gezet[a.f]=(v.gezet[a.f]||0)+n;S.vraag=v},
 terug(S,v,a){const l=terugPlek(S);eis(l.includes(a.f),'terugkomen');neem(S,v.p,a.f,REGELS.terugLegers);meld(S,v.p,`komt terug in ${naam(a.f)}`)},
 beurt(S,v,a){const p=v.p;
  if(a.k==='pas'){S.pas[p]=true;meld(S,p,'past');return}
  if(a.k==='wonder'){eis(S.z.varia==='wonder'&&S.z.wonder===null&&S.mana[p]>=REGELS.wonder&&S.o[a.f]===p,'wonder');S.mana[p]-=REGELS.wonder;S.z.wonder=a.f;meld(S,p,`bouwt het wonder in ${naam(a.f)}`);S.vraag=v;return}
  const c=a.c;eis(magKaart(S,p,c),'kaart');
  if(a.k==='aanval'){leg(S,p,c);doe(S,{d:'aanval',p});return}
  if(a.k==='loop'){leg(S,p,c);meld(S,p,`legt ${KAART[c][0]} af om te bewegen`);doe(S,{d:'loop',p,over:REGELS.loop});return}
  const st=!!a.sterk;eis(kanEffect(S,p,c,st),'effect');S.mana[p]-=kost(S,p,c,st);const s=st||plus(S,p,c);leg(S,p,c);meld(S,p,`speelt ${KAART[c][0]}${s?' (sterk)':''}`);
  ({1:()=>doe(S,{d:'kiesKaart',p,wat:'terug',n:1}),2:()=>doe(S,{d:'kiesKaart',p,wat:'sterk',n:s?2:1}),3:()=>{S.mana[p]+=s?6:4},
   4:()=>vraag(S,{t:'bom',p,zwaar:s}),5:()=>doe(S,{d:'plaats1',p,n:s?4:2,twee:s}),6:()=>doe(S,{d:'bouw',p,legers:s?5:2}),
   7:()=>doe(S,...(s?[{d:'bouw',p,noteer:1},{d:'bouw',p,noteer:1,tweede:1},{d:'verhuis',p,vrij:1}]:[{d:'bouw',p,noteer:1},{d:'verhuis',p}])),
   8:()=>doe(S,{d:'bond',p,sterk:s,nee:[]}),9:()=>doe(S,{d:'plaats',p,n:s?5:3,waarom:'opmars'},{d:'loop',p,over:s?15:10}),
   10:()=>doe(S,{d:'aanval',p,heer:s,nr:1},{d:'aanval',p,heer:s,nr:2}),11:()=>{for(const f of van(S,p))S.a[f]+=(s?2:1)*((T[f].t==='F')+S.c[f].includes('boer'))}})[c]();if(c===7)S.gebouwd=[]},
 kiesKaart(S,v,a){const p=v.p,c=a.c;if(v.wat==='terug'){eis(S.af[p].includes(c)&&c!==1,'terughalen');S.af[p].splice(S.af[p].indexOf(c),1);S.hand[p].push(c);meld(S,p,`haalt ${KAART[c][0]} terug`)}
  else{eis([...S.hand[p],...S.af[p]].includes(c)&&c!==2&&!plus(S,p,c),'sterker maken');S.up[p].push(c);meld(S,p,`maakt ${KAART[c][0]} voor altijd sterker`)}
  if(v.n>1&&kaartKeus(S,{...v,n:1}).length)doe(S,{d:'kiesKaart',p,wat:v.wat,n:v.n-1})},
 bom(S,v,a){eis(a.f>=0&&a.f<33,'bom');const b={id:S.worpen*1000+S.beurt*10+S.bom.length,f:a.f,p:v.p,zwaar:v.zwaar,t:S.beurt};S.bom.push(b);meld(S,v.p,`legt een bom in ${naam(a.f)}`);glij(S,b)},
 plaats1(S,v,a){eis(S.o[a.f]===v.p,'plaatsen');S.a[a.f]+=v.n;doe(S,{d:'schuif1',p:v.p,f:a.f,twee:v.twee})},
 pijl(S,v,a){if(a.f===undefined||a.f===null)return;const l=v.uit||[v.f];eis(l.includes(a.f)&&pijlen(S,a.f).includes(a.naar),'pijl');meld(S,v.p,`legt een pijl van ${a.f} naar ${a.naar}`);zetPijl(S,a.f,a.naar)},
 bouw(S,v,a){eis(bouwbaar(S,v.p).includes(a.f)&&STAD[a.s]&&!S.c[a.f].includes(a.s),'bouwen');S.c[a.f].push(a.s);meld(S,v.p,`bouwt een ${STAD[a.s][0].toLowerCase()} in ${naam(a.f)}`);if(v.legers)S.a[a.f]+=v.legers;if(v.noteer)S.gebouwd=[...S.gebouwd||[],a.f]},
 verhuisNaar(S,v,a){eis(S.gebouwd.includes(a.f),'verhuizen');doe(S,{d:'loop',p:v.p,over:10,naar:a.f,vrij:1})},
 loop(S,v,a){if(a.klaar)return;const m=lopers(S,v.p,v)[a.van]?.[a.naar];eis(m&&a.n>0&&a.n<=m,'lopen');const d=v.buur||v.vrij?1:bereik(S,v.p,a.van)[a.naar];
  S.a[a.van]-=a.n;if(S.o[a.naar]!==v.p){v.nieuw=(v.nieuw||0)+1;neem(S,v.p,a.naar,a.n);meld(S,v.p,`loopt ${naam(a.naar)} binnen`)}else S.a[a.naar]+=a.n;v.over-=d*a.n;v.gedaan+=a.n;S.vraag=v},
 aanval(S,v,a){if(!a.van&&a.van!==0){if(v.nr!==2)meld(S,v.p,'valt toch niet aan');return}eis(S.o[a.van]===v.p&&doelen(S,v.p,a.van).includes(a.naar)&&a.n>0&&a.n<S.a[a.van],'aanvallen');
  S.a[a.van]-=a.n;S.g={p:v.p,v:S.o[a.naar],van:a.van,naar:a.naar,n:a.n,heer:!!v.heer,worp:0,tel:[0,0]};meld(S,v.p,`valt ${naam(a.naar)} aan${S.g.v>=0?' van '+PN[S.g.v]:''} met ${a.n} ${a.n===1?'leger':'legers'}`);doe(S,{d:'worp'})},
 vecht(S,v,a){const g=S.g;if(a.k==='stop'){eis(g.worp,'eerst gooien');S.a[g.van]+=g.n;meld(S,g.p,`trekt terug bij ${naam(g.naar)}`);S.g=null;return}
  if(a.k==='versterk'){eis(!g.kaart[0]&&magKaart(S,g.p,a.c)&&kanHalen(S,0),'versterken');leg(S,g.p,a.c);g.kaart[0]=true;g.tel[0]++;doe(S,{d:'haal',p:g.p,f:g.van,w:0});return}doe(S,{d:'steun'},{d:'gooi'})},
 steun(S,v,a){if(a.c){const g=S.g;eis(magKaart(S,v.p,a.c),'versterken');leg(S,v.p,a.c);g.kaart[1]=true;g.tel[1]++;doe(S,{d:'haal',p:v.p,f:g.naar,w:1})}},
 verdeel(S,v,a){S.g.keus[v.w]=a.i?1:0},
 negeer(S,v,a){if(a.c){eis(magKaart(S,v.p,a.c),'negeren');leg(S,v.p,a.c);S.g.kaart[v.w]=true;S.g.tel[v.w]++;S.g.raak[1-v.w]=0;S.g.genegeerd[1-v.w]=true;meld(S,v.p,`negeert de worp met ${KAART[a.c][0]}`)}},
 zien(S){doe(S,{d:'naWorp'})},
 sloop(S,v,a){const i=S.c[v.f].indexOf(a.s);S.c[v.f].splice(Math.max(0,i),1)},
 bond(S,v,a){eis(a.q!==v.p&&a.q>=0&&a.q<4,'speler');const prijs=Math.min(a.prijs||0,S.mana[a.q]);if(prijs)doe(S,{d:'deal',p:a.q,van:v.p,prijs,v});else STAP.geef(S,{q:a.q,p:v.p,sterk:v.sterk})},
 deal(S,v,a){if(a.ja){S.mana[v.p]-=v.prijs;S.mana[v.van]+=v.prijs;meld(S,v.p,`betaalt ${v.prijs} mana aan ${PN[v.van]}`);STAP.geef(S,{q:v.p,p:v.van,sterk:v.v.sterk})}else{meld(S,v.p,`wil de kaart niet voor ${v.prijs} mana`);doe(S,{d:'bond',p:v.van,sterk:v.v.sterk,nee:[...v.v.nee,v.p]})}}};
Object.assign(STAP,{
 plaats1(S,x){vraag(S,{t:'plaats1',...x})},
 schuif1(S,{p,f,twee}){doe(S,{d:'pijlUit',p,l:[f]},...(twee?[{d:'pijlUit',p,niet:f}]:[]))},
 pijlUit(S,{p,l,niet}){const u=(l||van(S,p).filter(f=>f!==niet)).filter(f=>pijlen(S,f).length);if(u.length)vraag(S,{t:'pijl',p,uit:u})},
 verhuis(S,{p,vrij}){const l=S.gebouwd||[];if(!l.length)return;if(vrij&&l.length>1&&l[0]!==l[1])vraag(S,{t:'verhuisNaar',p});else doe(S,{d:'loop',p,over:10,naar:l[0],[vrij?'vrij':'buur']:1})},
 deal(S,x){vraag(S,{t:'deal',...x})},
 geef(S,{q,p,sterk}){meld(S,p,`geeft ${PN[q]} een kaart`);doe(S,{d:'trekEen',p:q},...(sterk?[{d:'trekEen',p}]:[]))},
 haal(S,{p,f,w}){const v={t:'loop',p,over:REGELS.gevechtLoop,naar:f,strijd:1,w,basis:S.a[f],gedaan:0};if(Object.keys(lopers(S,p,v)).length){vraag(S,v);doe(S,{d:'naHaal',f,w,basis:S.a[f]})}},
 naHaal(S,{f,w,basis}){const n=S.a[f]-basis;if(w===0){S.a[f]=basis;S.g.n+=n}if(n)meld(S,w?S.g.v:S.g.p,`haalt ${n} ${n===1?'leger':'legers'} versterking`);if(w===0)vraag(S,{t:'vecht',p:S.g.p})}});
const terugPlek=S=>{const l=S.o.flatMap((q,i)=>i&&q<0&&!S.a[i]?[i]:[]);if(l.length)return l;const m=Math.min(...S.a.slice(1));return S.a.flatMap((n,i)=>i&&n===m?[i]:[])};
const kaartKeus=(S,v)=>v.wat==='terug'?[...new Set(S.af[v.p])].filter(c=>c!==1):[...new Set([...S.hand[v.p],...S.af[v.p]])].filter(c=>c!==2&&!plus(S,v.p,c)).sort((a,b)=>a-b);
function loop(S){let n=0;while(!S.vraag&&S.todo.length&&!S.einde){if(n++>5000)throw Error('lus');const x=S.todo.pop();STAP[x.d](S,x);if(S.z.missie.length&&S.z.terr)hertel(S)}}
const antwoord=(S,a)=>{const v=S.vraag;if(!v)throw Error('geen vraag');const t0=JSON.stringify(S);S.vraag=null;S.knal=null;try{ANTW[v.t](S,v,a);if(S.z.terr)hertel(S);loop(S)}catch(e){const o=JSON.parse(t0);for(const k in S)delete S[k];Object.assign(S,o);throw e}return S};
