/* MISSIES · zo win je (Q, 31-12-2026). Er liggen steeds drie missies open, voor iedereen. Elke ronde gaat de oudste weg en komt er een bij; vanaf ronde 4 de grote, van 2 punten.
   Je haalt een missie in je eigen beurt, hooguit 1 per ronde. Wie na een ronde 7 punten heeft en zijn eigen beginhoofdstad bezit, wint.
   Op het scherm is een missie een zegel. S.zs = alle missies die al open gingen, op volgorde; S.weg = hoeveel daarvan weer weg zijn; S.open = hoeveel er open zijn gegaan. */
const MISSIE={
 hs3:{p:1,naam:'Drie hoofdsteden',tekst:'Heb 3 hoofdsteden. Die waarmee je begint telt mee.',n:3,v:(S,p)=>tel(S,p,STEDEN),op:()=>STEDEN},
 mijn2:{p:1,naam:'Twee mijnen',tekst:'Heb 2 mijnen.',n:2,v:(S,p)=>tel(S,p,POORT),op:()=>POORT},
 alles:{p:1,naam:'Vulkaan, mijn en woestijn',tekst:'Heb van elk minstens 1.',n:3,v:(S,p)=>[VULK,POORT,ZAND].filter(l=>tel(S,p,l)).length,op:()=>[...VULK,...POORT,...ZAND]},
 poort:{p:1,naam:'Voor de poort',tekst:`Heb ${RING.length>4?3:2} gebieden die tegen De Middenstad liggen.`,n:RING.length>4?3:2,v:(S,p)=>tel(S,p,RING),op:()=>RING},
 land9:{p:1,naam:'Negen gebieden',tekst:'Heb 9 gebieden.',n:9,v:(S,p)=>van(S,p).length},
 boer7:{p:1,naam:'Zeven boerderijen',tekst:'Heb er samen 7. Barakken tellen mee.',n:7,v:(S,p)=>boerderijen(S,p),op:S=>T.flatMap((t,f)=>boerenOp(S,f)?[f]:[])},
 stad5:{p:1,naam:'Vijf steden',tekst:'Heb 5 gebouwde steden. De soort maakt niet uit.',n:5,v:(S,p)=>gebouwd(S,p),op:S=>S.c.flatMap((c,f)=>c.length?[f]:[])},
 soort3:{p:1,naam:'Van elk één',tekst:'Heb een barak, een vesting en een schutterstoren.',n:3,v:(S,p)=>['boer','vest','toren'].filter(s=>gebouwd(S,p,s)).length,op:S=>S.c.flatMap((c,f)=>c.length?[f]:[])},
 twee:{p:1,ronde:1,naam:'Twee vijanden',tekst:'Verover in één ronde een gebied van 2 verschillende spelers.',n:2,v:(S,p)=>S.buit[p].wie.length},
 roof3:{p:1,ronde:1,naam:'Rooftocht',tekst:'Verover in één ronde 3 gebieden van andere spelers.',n:3,v:(S,p)=>S.buit[p].n},
 buur:{p:1,naam:'Bij de buren',tekst:'Heb de beginhoofdstad van een ander.',n:1,v:(S,p)=>thuisVan(S,p),op:S=>S.thuis},
 Gmidden:{p:2,naam:'De Middenstad',tekst:'Heb De Middenstad, de hoofdstad in het midden.',n:1,v:(S,p)=>+(S.o[0]===p),op:()=>[0]},
 Ghs4:{p:2,naam:'Vier hoofdsteden',tekst:'Heb 4 hoofdsteden.',n:4,v:(S,p)=>tel(S,p,STEDEN),op:()=>STEDEN},
 Gvulk2:{p:2,naam:'Twee vulkanen',tekst:'Heb 2 vulkanen.',n:2,v:(S,p)=>tel(S,p,VULK),op:()=>VULK},
 Gland:{p:2,naam:'Twaalf gebieden',tekst:'Heb 12 gebieden.',n:12,v:(S,p)=>van(S,p).length},
 Gstad:{p:2,naam:'Acht steden',tekst:'Heb 8 gebouwde steden.',n:8,v:(S,p)=>gebouwd(S,p),op:S=>S.c.flatMap((c,f)=>c.length?[f]:[])},
 Groof:{p:2,ronde:1,naam:'Veldtocht',tekst:'Verover in één ronde 5 gebieden van andere spelers.',n:5,v:(S,p)=>S.buit[p].n},
 Gbuur:{p:2,naam:'Twee paleizen',tekst:'Heb de beginhoofdsteden van 2 anderen.',n:2,v:(S,p)=>thuisVan(S,p),op:S=>S.thuis}};
const CAT=Object.keys(MISSIE);
const gebouwd=(S,p,s)=>van(S,p).reduce((n,f)=>n+(s?heeftGebouwd(S,f,s):S.c[f].length),0);
const thuisVan=(S,p)=>S.thuis.filter((f,q)=>q!==p&&f>=0&&S.o[f]===p).length;
/* één missie zoals het scherm hem wil: [titel, uitleg, zoveel heb je nodig, telling per speler, gebieden waar het om gaat, punten] */
const zegel=(S,k)=>{const m=MISSIE[k];return [m.naam,m.tekst,m.n,p=>m.v(S,p),m.op?m.op(S).filter(f=>f>=0):[],m.p]};
const openZ=S=>S.zs.slice(S.weg,S.open);
const magHalen=(S,p,k)=>!S.gehaald[p].includes(k)&&!S.scoorde[p];
const punten=(S,p)=>S.punten[p]+(S.half===p?REGELS.half:0),komma=n=>String(n).replace('.',',');
const puntTekst=n=>`${komma(n)} ${n===1?'punt':'punten'}`;
const kiesMissies=S=>{const l=n=>schud(S,CAT.filter(k=>MISSIE[k].p===n));S.missies={1:l(1),2:l(2)};S.zs=[];S.open=S.weg=0;S.punten=[0,0,0,0];S.half=-1;S.gehaald=[[],[],[],[]];S.scoorde=[0,0,0,0];S.buit=[0,1,2,3].map(()=>({n:0,wie:[]}))};
const openMissie=(S,r=S.rd)=>{const k=S.missies[r>=REGELS.grootVanaf?2:1].shift();if(!k)return;S.zs.push(k);S.open++;meld(S,-1,`Nieuwe missie: ${MISSIE[k].naam}`)};
/* een missie halen: meteen in je eigen beurt, de hoogste eerst */
const punt=(S,p)=>{const k=openZ(S).filter(k=>magHalen(S,p,k)&&MISSIE[k].v(S,p)>=MISSIE[k].n).sort((a,b)=>MISSIE[b].p-MISSIE[a].p)[0];if(!k)return;
 S.scoorde[p]=1;S.gehaald[p].push(k);S.punten[p]+=MISSIE[k].p;meld(S,p,`haalt de missie ${MISSIE[k].naam}: ${puntTekst(MISSIE[k].p)}`)};
const besteVan=(S,l)=>[...l].sort((a,b)=>punten(S,b)-punten(S,a)||van(S,b).length-van(S,a).length||S.a.reduce((n,x,f)=>n+(S.o[f]===b?x:S.o[f]===a?-x:0),0))[0];
/* wie na een ronde genoeg punten heeft en thuis nog heeft, wint. Anders na de laatste ronde wie de meeste punten heeft */
const genoeg=(S,p)=>S.punten[p]>=REGELS.winPunten&&S.o[S.thuis[p]]===p;
const winnaar=S=>{const g=STOELEN.filter(p=>genoeg(S,p));return besteVan(S,g.length?g:STOELEN.filter(p=>!ligtUit(S,p)))};
const kijkWinst=S=>{const g=STOELEN.some(p=>genoeg(S,p)),over=STOELEN.filter(p=>!ligtUit(S,p)),p=winnaar(S);if(!g&&over.length>1&&S.rd<REGELS.rondes)return false;
 S.einde={p,hoe:g?'punten':over.length===1?'alleen':'rondes'};S.todo=[];meld(S,p,`wint na ronde ${S.rd} met ${puntTekst(punten(S,p))}`);return true};
