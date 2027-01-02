// Scherm: tekent de stand, laat mensen kiezen en laat de computerspelers hun beurt doen
const $=i=>document.getElementById(i),PC=['#58a4f0','#ec7fb4','#5cc27f','#f79a50'];
const LN='stroke="#10282c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const kroon=(x,y,s,c='#fff')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-16 9L-18-8L-8 0L0-13L8 0L18-8L16 9ZM-16 12h32v5h-32Z" fill="${c}" stroke="#10282c" stroke-width="1.5"/>`;
const huis=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-12 11V-3L0-14L12-3V11Z" fill="#fff" ${LN}/>`;
const spi=(()=>{let d='';for(let i=0;i<=46;i++){const a=i*.36,r=.9+i*.27;d+=(i?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}return d})();
const IC={kroon:kroon(0,0,.95),stad:huis(-8,3,.9)+huis(9,6,.75),
graan:`<path d="M0 19V-4M0-20q7 7 0 15q-7-8 0-15M-2 4q-11 0-12-11q11 0 12 11M2 4q11 0 12-11q-11 0-12 11" fill="#f4bd3a" ${LN}/>`,
nest:`<path d="M-20 2Q0 26 20 2Z" fill="#f4bd3a" ${LN}/><ellipse cx="-6" cy="-3" rx="6" ry="8" fill="#fff" ${LN}/><ellipse cx="7" cy="-3" rx="6" ry="8" fill="#fff" ${LN}/>`,
berg:`<path d="M-21 14L-6-15L3 1L9-7L21 14Z" fill="#fff" ${LN}/><path d="M-11-5l4 4 5-3" fill="none" ${LN}/>`,
zand:`<circle cx="9" cy="-9" r="6" fill="#fff" ${LN}/><path d="M-21 14Q-9-8 1 6Q9-7 21 14Z" fill="#f4bd3a" ${LN}/>`,
ring:`<circle r="17" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="9 4.35"/>${kroon(0,0,.5)}`,
berg:`<path d="M-22 16L-7-14L2 2L9-8L22 16Z" fill="#fff" ${LN}/>`,
kluis:`<path d="M-12 18V2a12 12 0 0 1 24 0V18Z" fill="#fff" ${LN}/><circle cy="-14" r="6" fill="#f4bd3a" ${LN}/>`,
thuis:`<path d="M-18 16V-2L0-17L18-2V16Z" fill="#fff" ${LN}/><path d="M-5 16V4H5V16" ${LN}/>`,
arend:`<path d="M0 14L-6 4L-20-2Q-20-14-12-17Q-10-6-3-6Q-5-13 0-14Q5-13 3-6Q10-6 12-17Q20-14 20-2L6 4Z" fill="#fff" ${LN}/>`,
holy:`<path d="M0-19V-9M-5-14H5" ${LN}/><path d="M-16 16V0L0-10L16 0V16H5V8a5 5 0 0 0-10 0V16Z" fill="#fff" ${LN}/>`,
hs:kroon(0,-6,.75)+`<path d="M-14 17V10H14V17Z" fill="#f4bd3a" ${LN}/>`,
land:`<path d="M-9-17L0-12L9-17L18-12V-1L9 4L0-1L-9 4L-18-1V-12Z" fill="#fff" ${LN}/><path d="M-9 4L0-1L9 4V14L0 19L-9 14Z" fill="#f4bd3a" ${LN}/><path d="M0-12V-1" ${LN}/>`,
dicht:'<text y="12" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Alegreya Sans,sans-serif">?</text>',
poort:`<circle r="17" fill="#2a2470"/><path d="${spi}" fill="none" stroke="#7ff0ff" stroke-width="2.5" stroke-linecap="round"/>`,
// gebouwde steden
boer:`<path d="M-13 12V-3L0-15L13-3V12Z" fill="#f4bd3a" ${LN}/><path d="M-4 12V3h8v9" fill="#10282c"/>`,
vest:`<path d="M-14 13V-13H-7V-7H-3V-13H3V-7H7V-13H14V13Z" fill="#c9d3d6" ${LN}/><path d="M-4 13V5a4 4 0 0 1 8 0V13" fill="#10282c"/>`,
toren:`<path d="M-7 15L-9-3H-13V-17H-7V-12H-3V-17H3V-12H7V-17H13V-3H9L7 15Z" fill="#ff9a6b" ${LN}/><path d="M0-1V9M-4 3L0-2L4 3" fill="none" stroke="#10282c" stroke-width="2.6"/>`,
bom:`<circle cy="3" r="13" fill="#10282c" stroke="#fff" stroke-width="2.5"/><path d="M6-9Q10-18 17-15" fill="none" stroke="#fff" stroke-width="3"/><circle cx="18" cy="-15" r="4" fill="#ff7a4d"/>`,
ruit:`<path d="M0-14L10-2L0 14L-10-2Z" fill="#8ffbe6" ${LN}/>`};
const mix=(c,k,m=255)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+m*k).toString(16).padStart(2,'0')).join('');
const zegelSvg=(ic,p)=>`<svg viewBox="-34 -34 68 68" aria-hidden="true"><path d="${Array.from({length:24},(_,j)=>{const a=j/24*6.283,r=j%2?31:27;return(j?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('')}Z" fill="${p<0?'#48686d':PC[p]}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>${IC[ic]}</svg>`;
const icoon=k=>k.replace(/\d$/,'');
/* een missie is op het scherm een zegel met zijn eigen naam */
const ZK=Object.fromEntries(CAT.map(k=>[k,MISSIE[k].naam]));
// waar staat wat in een veld
const PL=T.map((t,i)=>{const c=t.c;if(typeof WERELD_BORD!=='undefined')return {leg:[0,0],s:[]}; /* een getekend bord vult dit zelf in (WERELD.plekken) */if(t.t==='C')return {leg:[0,14],s:[],vest:[70,2],bron:[-65,2]};if(t.t==='W')return {leg:c[0],s:[]};
 if(t.t==='D'){const b=i===1?[243,0]:i===2?[-243,0]:[-14,i===5?112:-112];return {leg:b,k:i<3?[b[0]-52,0]:[46,i===5?82:-82],s:[]}}
 if(t.t==='3'){const m=[0,1].map(k=>c.reduce((n,q)=>n+q[k],0)/4),uit=(q,f)=>[m[0]+(q[0]-m[0])*f,m[1]+(q[1]-m[1])*f];return {leg:m,bron:uit(c[0],1.3),s:[uit(c[3],1.3),uit(c[1],1.08),uit(c[2],1.08)]}}
 const m=[(c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2],uit=q=>[q[0]+(q[0]-m[0])*.22,q[1]+(q[1]-m[1])*.22];
 return t.t==='F'||t.t==='M'?{leg:m,k:uit(c[0]),s:[uit(c[1])]}:{leg:m,s:c.map(uit)}});WERELD.plekken(PL,PC);

let S=null,ui={},stapelTerug=[],klok=null,vlug=false,scherm=0,tempo=900,logVan=0;
const leeg=()=>ui={};
// ONLINE (src/online/kamer.js): bij samen spelen op afstand is alleen de speler op dit scherm een 'mens', en gaat elke nieuwe stand naar de anderen
const mens=p=>ONLINE.aan?ONLINE.mens(p):S.mens.includes(p),veel=()=>!ONLINE.aan&&S.mens.length>1;
const bewaar=(v,a)=>{if(document.getElementById('lab'))return;/* het lab laat het bewaarde potje met rust */if(ONLINE.aan){ONLINE.stuur(v,a);return}BEWAARD.schrijf({S,scherm,tempo,logVan})};
const kl=(p,t=PN[p])=>`<b style="--c:${p<0?'#fff':PC[p]}">${t}</b>`,leg1=n=>n+(n===1?' leger':' legers');
const regel=l=>`<div>${l[1]<0?'':kl(l[1])+' '}${l[2]}</div>`;

// Welke velden kun je nu aantikken?
const opties=()=>{const v=S.vraag;if(POL&&S.pol.wacht)return [];if(ui.praat)return ui.praat.kies?ui.praat.kies():[];if(!v||S.einde||!mens(v.p)||v.p!==scherm)return [];const p=v.p;
 switch(v.t){case 'plaats':return v.over?van(S,p):[];case 'plaats1':return v.eigen?van(S,p):S.o.flatMap((q,f)=>q>=0?[f]:[]);case 'bouw':return bouwVelden(S,v);case 'bom':return bomVelden(S,v);case 'muur':return MUUR.kan();case 'zetmuur':return MUUR.kanZelf();case 'voltooi':return S.pact[p].c.map(c=>c.f);
 case 'opzet':return v.groepen.length?v.vrij:[];case 'oogst':return T.map((_,f)=>f);
 case 'schuif':return wendDoel(S,v.f,v.ver);
 case 'aanval':return LEGERBLAD.kanAanval();
 case 'loop':{const l=lopers(S,p,v);return ui.van===undefined?Object.keys(l).map(Number):[...Object.keys(l[ui.van]||{}).map(Number),...Object.keys(l).map(Number)]}
 }return []};
const tik=f=>{const v=S.vraag;if(ui.praat){ui.praat.gekozen(f);teken();return}
 if(v.t==='plaats'){zeg({f,n:1});return}
 if(v.t==='opzet'){zeg({f});return}
 if(['oogst','plaats1'].includes(v.t)){zeg({f});return}
 if(v.t==='voltooi'){zeg({f});return}
 if(v.t==='muur')MUUR.tik(f);else if(v.t==='zetmuur')MUUR.tikZelf(f);
 else if(v.t==='aanval')LEGERBLAD.tikAanval(f);
 else if(v.t==='loop'){const l=lopers(S,v.p,v);if(ui.van!==undefined&&ui.van!==f&&l[ui.van]?.[f]){const m=l[ui.van][f];if(ui.n>m){ui.n=m;ui.ver=f;teken();return} /* zo ver kunnen er minder mee: eerst laten zien hoeveel, dan pas lopen */zeg({van:ui.van,naar:f,n:Math.min(ui.n||99,l[ui.van][f])});return}if(l[f]){ui.van=ui.van===f?undefined:f;ui.n=ui.ver=undefined}}
 else if(v.t==='schuif'){zeg({naar:f});return}
 else if(v.t==='bouw'&&v.opzet&&ui.stad){zeg({f,s:ui.stad});return} // in de opzet koos je de stad al (opzetvak.js)
 else ui.f=ui.f===f?undefined:f;
 teken()};

const zeg=a=>{const v=S.vraag,mensen=mens(v.p),oud=vlug||typeof REGIE==='undefined'||!ANI.aan()?null:JSON.parse(JSON.stringify(S));if(mensen){stapelTerug.push({s:JSON.stringify(S),tv:S.toeval})}else stapelTerug=[];if(S.spoor&&mensen)SAMEN.noteer(a);
 try{(POL?zet2:antwoord)(S,a)}catch(e){console.error(e);if(mensen)stapelTerug.pop();else{ // een computerspeler mag het spel nooit laten vastlopen
   try{antwoord(S,v.t==='beurt'?{k:v.mag?'klaar':'pas'}:v.t==='moment'?{k:'niets'}:v.t==='steden'?{k:'houd'}:{klaar:1})}catch{S.vraag=null;loop(S)}}}
 SAMEN.richt();
 if(!S.vraag||S.vraag.p!==v.p)stapelTerug=stapelTerug.filter(x=>x.tv===S.toeval);
 const pas=ui.van;leeg();if(v.t==='loop'&&!a.klaar&&S.vraag?.t==='loop'&&S.a[pas]>1&&lopers(S,v.p,S.vraag)[pas])ui.van=pas;
 if(mensen)logVan=Math.min(logVan,S.log.length);bewaar(v,a);naAni(SAMEN.zonder(oud,S),v,a)};
// ANI: eerst de nieuwe stand tekenen, dan laten zien wat er gebeurde, dan pas verder. Een nieuw antwoord breekt de animatie af.
let aniNr=0,aniMs=0;const naAni=(O,v,a)=>{if(!O){verder();return}if(SAMEN.val(O,()=>naAni(O,v,a)))return;if(ZEGELOPEN.eerst(O,()=>naAni(O,v,a)))return;if(EERSTEHAND.eerst(O,()=>naAni(O,v,a)))return; /* na de opzet eerst de zegels, dan je eerste kaarten groot, dan pas ronde 1 */clearTimeout(klok);ANI.straks=true;teken();ANI.straks=false; /* straks: eerst de animatie, dan pas een scherm met een keuze */const n=++aniNr;REGIE.speel(O,S,v,a,{door:vlug,snel:900/tempo*(mens(v.p)?1:1.3)*(v.t==='opzet'?1.8:1)}).then(ms=>{if(n!==aniNr||!S)return;aniMs=ms||0;try{verder()}finally{aniMs=0}})};
const terug=()=>{const x=stapelTerug.pop();if(!x)return;aniNr++;if(typeof REGIE!=='undefined')REGIE.stop();S=JSON.parse(x.s);SAMEN.kort();leeg();bewaar();verder()};
const kanTerug=()=>stapelTerug.length>0&&stapelTerug.at(-1).tv===S.toeval;
const verder=()=>{clearTimeout(klok);if(typeof DEALS!=='undefined'&&DEALS.houdt())return;if(ZEGELOPEN.houdt())return;if(EERSTEHAND.houdt())return;if(ONLINE.aan&&!ONLINE.door())return;SAMEN.doe(); /* de opzet doet iedereen tegelijk: de computers zetten hier ongezien op */const v=S.vraag;if(POL&&S.pol.wacht&&!S.einde){speelPraat();return}
 if(!S.einde&&v){if(!mens(v.p)){const w={plaats:35,zien:tempo*1.7,moment:tempo*.35,loop:tempo*.6,steden:tempo*.6,extra:tempo*.3,acties:60}[v.t]??tempo;const met=S.g&&(mens(S.g.p)||mens(S.g.v));if(POL&&praatBeurt())return;klok=setTimeout(()=>zeg(bedenk(S)),vlug&&!met?12:Math.max(Math.min(w,tempo*.3),(v.t==='zien'&&met?w:w)-aniMs))}
  else{if(v.t==='zien'){zeg({});return}
   if(!veel()||['zien'].includes(v.t))scherm=veel()?scherm:v.p;vlug=false}}
 teken()};

const tekenKaart=()=>WERELD.teken();

const B=(id,t,k='',dis=false)=>`<button type="button" id="k-${id}" class="${k}" ${dis?'disabled':''}>${t}</button>`;
const kaartVak=c=>{if(isKlein(c))return `<div class="kaart"><h3>${kaartNaam(c)}</h3>${KLEINTEKST}</div>`;const st=plus(S,scherm,c),k=kaartVan(S,scherm,c);return `<div class="kaart"><h3>${NR[c]}. ${k[0]}</h3>${st?k[4]:k[3]}${k[5]?`<div class="s">Leg 1 minor arcana af: ${k[5][0].toLowerCase()+k[5].slice(1)}</div>`:''}${st?'':`<div class="s">Upgrade, met De Magiër: ${k[4]}</div>`}</div>`};
const stenen=(w,x)=>{const p=w?S.g.v:S.g.p;return `<div style="--c:${p<0?'#ff9079':PC[p]}">${x.st[w].map(d=>`<i class="${d>=x.vanaf[w]?'h':''}">${d}</i>`).join('')}<small>${x.raak[w]} raak</small></div>`};
const gevecht=()=>{const g=S.g,d=g.v<0?'Barbaren':PN[g.v],x=g.st?g:g.vorig,k=pct(kansNu(S)[0]),bon=[];
 if(T[g.van].t==='D')bon.push('aanval uit een woestijn');if(g.heer&1)bon.push('De Heer bij de aanval');if(g.heer&2)bon.push('De Heer bij de verdediging');const st=heeftGebouwd(S,g.van,'toren'),ve=heeft(S,g.naar,'vest');if(st)bon.push((st>1?st+' keer ':'')+'schutterstoren');if(ve)bon.push((ve>1?ve+' keer ':'')+'vesting');
 return `<div class="kracht"><div style="--c:${PC[g.p]}"><span>${PN[g.p]}</span><b>${g.n}</b></div><span>tegen</span><div style="--c:${g.v<0?'#ff9079':PC[g.v]}"><b>${S.a[g.naar]}</b><span>${d}</span></div></div>${g.n>0&&S.a[g.naar]>0?`<div><div class="balk"><i style="width:${k}%"></i></div><p style="font-size:15px;margin-top:3px">${PN[g.p]} wint ${k} van de 100 keer${bon.length?'. Bonus: '+bon.join(', '):''}.</p></div>`:''}${x&&x.st?`<div class="worp">${stenen(0,x)}${stenen(1,x)}</div>`:''}`};
const pct=k=>Math.min(99,Math.max(1,Math.round(k*100)));
const stapper=(woord)=>`<div class="st0">${B('min','−','',ui.n<=1)}<b>${leg1(ui.n)}</b>${B('plus','+','',ui.n>=ui.max)}${ui.max>1?`<input type="range" id="k-n" min="1" max="${ui.max}" value="${ui.n}" aria-label="Aantal legers">`:''}</div>${B('ok',woord,'go')}`;

const paneel=()=>{const v=S.vraag,W=$('paneel');let h='',f={};
 if(POL&&!S.einde&&typeof DEALS!=='undefined')DEALS.aanbod();
 if(POL&&!S.einde){if(S.pol.wacht)return paneelPraat(W);if(ui.praat&&v&&mens(v.p))return paneelMaak(W)}
 if(S.einde){const p=S.einde.p;h=`<h2 style="font-size:40px;color:${PD[p]}">${PN[p]} wint!</h2><p>${WINNAAR.waarom()}</p>${B('nieuw','Nog een potje','go')}`;f={nieuw:naarBegin};return zet(W,h,f)}
 if(!v)return;const p=v.p;
 if(!mens(p)){const l=S.log.slice(-4);h=(S.g?gevecht():`<h3 style="color:${PD[p]}">${PN[p]} is aan de beurt</h3>`)+`<div class="nieuws">${l.map(regel).join('')}</div>`+(vlug?'':`<div class="rij">${B('vlug','Sla over tot mijn beurt')}</div>`);return zet(W,h,{vlug:()=>{vlug=true;verder()}})}
 if(p!==scherm){h=`<h3 style="color:${PD[p]}">Geef het scherm aan ${PN[p]}</h3><p>${v.t==='moment'&&v.w?'Je wordt aangevallen.':'Je bent aan de beurt.'}</p>${B('hier',`Ik ben ${PN[p]}`,'go')}`;return zet(W,h,{hier:()=>{scherm=p;leeg();stapelTerug=[];bewaar();teken()}})}
 const ter=kanTerug()?B('terug','Terug'):'';f.terug=terug;const meth=c=>()=>zeg(c);
 switch(v.t){
 case 'beurt':{const c=ui.kaart;
  if(c){const klein=isKlein(c),kan=klein?v.klein:v.groot,reden=!klein&&!kanEffect(S,p,c);h=kaartVak(c)+(klein?'':`<div class="rij">${B('speel','Speel','go',reden||!kan)}</div>${reden?'<p style="font-size:15px;color:var(--soft)">Het effect kan nu niet.</p>':''}<p>Of leg hem af:</p>`)+`<div class="rij">${B('aanval','Val 1 keer aan','',!kan||!aanvallers(S,p).length)}${B('loop',`${REGELS.loop} beweging`,'',!kan||!kanLopen(S,p,{over:REGELS.loop}))}${klein&&isSpuwer(S,p)?B('zetmuur','Zet een muur','',!kan||!muurKan(S,p)):''}</div>`;
   f.speel=meth({k:'effect',c});f.aanval=meth({k:'aanval',c});f.loop=meth({k:'loop',c});f.zetmuur=meth({k:'muur',c});break}
  h=`<h3>Jij bent aan de beurt</h3><p>${v.mag?'Je kaart is gespeeld. Je mag nog minor arcana afleggen.':`Tik op een kaart om hem te spelen. Je hebt er nog ${S.hand[p].length}.`}</p><div class="rij">${ter}${POL?B('praat','Sluit een deal of dreig'):''}${v.mag?B('klaar','Klaar','go'):B('pas',ui.pas?'Ja, ik pas deze ronde':'Pas',ui.pas?'go':'')}</div>${ui.pas?'<p style="font-size:15px">Daarna gebruik je je kaarten deze ronde alleen nog in gevechten.</p>':''}`;f.klaar=meth({k:'klaar'});
  f.praat=()=>{leeg();if(typeof DEALS!=='undefined'&&DEALS.begin())return;ui.praat={soort:'deal',geef:[],vraag:[]};teken()};f.pas=()=>{if(ui.pas)zeg({k:'pas'});else{ui.pas=1;teken()}};break}
 }
 zet(W,h,f)};
const mv=h=>typeof metVelden==='function'?metVelden(h):h; // gebiedsnamen worden aanwijsbaar (src/scherm/veldnaam.js)
const zet=(W,h,f)=>{const a=document.activeElement?.id;W.innerHTML=mv(h);if(W.id==='paneel'&&typeof VELDWIJS!=='undefined')VELDWIJS.bijVraag(S&&S.vraag&&mens(S.vraag.p)&&!S.einde?W.innerHTML:''); /* alleen bij een vraag aan een mens blijft de rand staan; nieuws licht kort op */for(const k in f)$('k-'+k)?.addEventListener('click',f[k]);
 $('k-min')?.addEventListener('click',()=>{ui.n--;teken()});$('k-plus')?.addEventListener('click',()=>{ui.n++;teken()});const r=$('k-n');r?.addEventListener('input',()=>{ui.n=+r.value;W.querySelector('.st0 b').textContent=leg1(ui.n);$('k-ok').textContent=$('k-ok').textContent.replace(/\d+$/,ui.n)});r?.addEventListener('change',teken);if(a?.startsWith('k-'))$(a)?.focus({preventScroll:true})};

// op een telefoon: schuif zo ver dat de knoppen en je kaarten in beeld zijn, maar houd de kaart zichtbaar
const zichtbaar=()=>{if(innerWidth>820||!S.vraag||!mens(S.vraag.p))return;const o=Math.max($('paneel').getBoundingClientRect().bottom,$('hand').dataset.mag?$('hand').getBoundingClientRect().bottom:0)+8-innerHeight,m=$('kaart').getBoundingClientRect().top;if(o>0&&m>0)scrollBy({top:Math.min(o,m),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const teken=()=>{const v=S.vraag,p=scherm;$('begin').hidden=true;$('spel').hidden=false;SAMEN.briefje();
 $('ronde').textContent=S.rd?`Ronde ${S.rd} van ${REGELS.rondes}`:'Opstelling';
 $('wie').innerHTML=[0,1,2,3].map(q=>`<button type="button" data-p="${q}" style="--c:${PC[q]}" class="${v&&v.p===q&&!S.einde?'nu':''} ${S.pas[q]?'weg':''}"><b>${PN[q]}<span>${puntTekst(punten(S,q))}</span></b><span>${S.klein[q].length} minor arcana</span><span>${S.pas[q]&&S.rd?'gepast, ':''}${S.hand[q].length} ${S.hand[q].length===1?'kaart':'kaarten'}</span>${POL?`<span class="woord" aria-label="${S.pol.trouw[q]} beloften gehouden, ${S.pol.breuk[q]} gebroken">${ic('vriend')}${S.pol.trouw[q]} ${ic('breuk')}${S.pol.breuk[q]}</span>`:''}</button>`).join('');
 $('zegels').hidden=!S.open;$('zegels').innerHTML=S.zs.map(k=>`<button type="button" data-k="${k}" aria-label="Missie ${ZK[k]}">${ZK[k]}</button>`).join('');
 /* dreigt er iemand te winnen, dan staat dat in beeld */
 const w=winnaar(S),eind=!S.einde&&(S.rd>=REGELS.rondes||S.punten[w]>=REGELS.winPunten);$('let').hidden=!eind;if(eind)$('let').textContent=genoeg(S,w)?`${PN[w]} heeft ${puntTekst(punten(S,w))} en wint na deze ronde, zolang ${naam(S.thuis[w])} van ${PN[w]} blijft.`:S.punten[w]>=REGELS.winPunten&&S.rd<REGELS.rondes?`${PN[w]} heeft ${puntTekst(punten(S,w))}, maar is ${naam(S.thuis[w])} kwijt. Zonder je beginhoofdstad win je niet.`:`Laatste ronde. Zoals het nu staat wint ${PN[w]} met ${puntTekst(punten(S,w))}.`;
 tekenKaart();paneel();
 // je hand blijft altijd liggen, ook als er wordt onderhandeld (Q, 28-12 15:08: soms waren je kaarten weg). Dan kun je ze alleen niet spelen
 const praat=!!ui.praat||!!(POL&&S.pol.wacht),mag=v&&v.p===p&&mens(p)&&!praat&&v.t==='beurt'&&!!v.groot,zie=mens(p)&&!S.einde&&(!v||!mens(v.p)||v.p===p);
 if(POL)tekenDeals();$('hand').innerHTML=zie?S.hand[p].map(c=>`<button type="button" data-c="${c}" class="${plus(S,p,c)?'st':''}" aria-pressed="${ui.kaart===c}">${NR[c]}. ${naamVan(S,p,c)}<small>${plus(S,p,c)?'upgrade':''}</small></button>`).join(''):'';$('hand').dataset.mag=mag?1:'';KLEINHAND.teken(zie);
 zichtbaar();$('log').innerHTML=mv(S.log.slice(-60).reverse().map(regel).join(''));if(typeof VELDWIJS!=='undefined')VELDWIJS.bijLog(S);if(typeof TAFEL!=='undefined')TAFEL.teken();VAANDEL.bij();if(typeof KAARTBLAD!=='undefined')KAARTBLAD.na();UITLEG.teken();KAARTKEUS.teken();OORLOGSLOG.bij(S);WINNAAR.teken();MANAKEUS.teken();SLAGVELD.teken();if(typeof REGIE!=='undefined')REGIE.sync(S);if(typeof OSCHERM!=='undefined')OSCHERM.na();LEGERBLAD.teken();SEINEN.teken();if(typeof TOETSEN!=='undefined')TOETSEN.teken()}; // OSCHERM (src/online/): de tv en de telefoon tekenen mee

$('kaart').addEventListener('click',e=>{const op=opties(),r=$('kaart').getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(r);let f=e.target.closest('[data-i]')?.dataset.i;f=f===undefined?undefined:+f;
 if(op.length&&!op.includes(f)){let b=null;for(const o of op)for(const c of [PL[o].leg,...T[o].c]){const d=Math.hypot(c[0]-q.x,c[1]-q.y);if(d<78&&(!b||d<b.d))b={d,o}}if(b)f=b.o}
 if(f===undefined)return;if(op.includes(f)){const pl=S.vraag.t==='plaats';tik(f);if(pl){ui.laatst=f;teken()}}else UITLEG.tik('veld',f,e.pointerType!=='mouse')});
$('kaart').addEventListener('keydown',e=>{const g=e.target.closest('[data-i]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const f=+g.dataset.i;tik(f);$('kaart').querySelector(`[data-i="${f}"]`)?.focus()}});
$('zegels').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){UITLEG.tik('zegel',b.dataset.k)}});
$('wie').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){UITLEG.tik('speler',+b.dataset.p)}});
$('hand').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=+b.dataset.c,n=ui.kaart===c?undefined:c;if($('hand').dataset.mag){leeg();ui.kaart=n;teken()}else dialoog(kaartVak(c)+`<div class="rij" style="margin-top:14px">${B('dicht','Sluit','go')}</div>`)});

const TEKEN=()=>teken(); // voor bestanden die zelf ook iets teken noemen
const dialoog=(h,f={})=>{const d=$('dlg');d.innerHTML=mv(h);for(const k in f)$('k-'+k)?.addEventListener('click',f[k]);$('k-dicht')?.addEventListener('click',()=>d.close());if(!d.open)d.showModal();d.scrollTop=0};
const TEMPO=[['Rustig',1500],['Gewoon',900],['Snel',350]];
/* stoppen: een van de grote knoppen in het menu (menublad.js); de spelregels staan in spelregels.js */
const stopPotje=()=>naarBegin(); // zonder vraag vooraf: je bent niets kwijt, het potje ligt klaar onder de kaart Verder (bewaard.js)

// volledig scherm: alleen waar de browser het toelaat, op een iPhone dus niet
const opVol=()=>DRAAI.blad.fullscreenElement||DRAAI.blad.webkitFullscreenElement,VOLK=['vol'];
const volTekst=()=>VOLK.forEach(i=>$(i).textContent=opVol()?'Verklein':'Volledig scherm');
const volKnop=async()=>{const d=DRAAI.blad,e=d.documentElement;try{await(opVol()?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen).call(e))}catch{dialoog(`<h2>Volledig scherm lukt hier niet</h2><p>Open het spel in je browser en probeer het daar, of druk op F11.</p><div class="rij" style="margin-top:14px">${B('dicht','Sluit','go')}</div>`)}};
if(document.fullscreenEnabled||document.webkitFullscreenEnabled)VOLK.forEach(i=>{$(i).hidden=false;$(i).addEventListener('click',volKnop)});
for(const e of ['fullscreenchange','webkitfullscreenchange'])DRAAI.blad.addEventListener(e,volTekst);

/* je begint met vier computers en kiest wie je zelf bent; de computer speelt altijd op zijn sterkst (Q, 28-12) */
let keuze={mens:[],soort:'dobbel',sterkte:2};
/* alles wat nog open ligt gaat dicht voor je het potje verlaat; anders ligt zo'n vel straks over het beginscherm */
const ruimOp=()=>{if(!S)return;ZEGELOPEN.stop();EERSTEHAND.stop();for(const d of document.querySelectorAll('dialog[open]'))d.close();ANI.straks=true;try{teken()}catch(e){console.warn('opruimen',e)}finally{ANI.straks=false}SLAGVELD.weg()};
const naarBegin=()=>{WINNAAR.weg();if(ONLINE.aan){ONLINE.naarLobby();return}clearTimeout(klok);aniNr++;if(typeof REGIE!=='undefined'){REGIE.stop();REGIE.sync(null)}if(S&&!document.getElementById('lab')){if(S.einde)BEWAARD.wis();else bewaar()}BEWAARD.bezig=false;ruimOp();S=null;keuze={...keuze,mens:[],sterkte:2,factie:lootFacties()};$('spel').hidden=true;$('begin').hidden=false;toonBegin();TITEL.toon();scrollTo(0,0)};
/* eigen naam bij het starten (Q 27-12 19:19 UTC): hooguit 10 tekens, alleen voor mensen. Online regelt de kamer de namen. */
const KLEURNAAM=[...PN],nette=n=>String(n||'').replace(/[^\p{L}\p{N} .-]/gu,'').trim().slice(0,10);
const zetNamen=l=>{if(typeof ONLINE!=='undefined'&&ONLINE.aan)return;KLEURNAAM.forEach((k,p)=>{PN[p]=l&&nette(l[p])||k})};
const toonNamen=()=>{let d=$('b-naam');if(!d){d=document.createElement('div');d.id='b-naam';$('b-rij').append(d);d.addEventListener('input',e=>{const i=e.target.closest('input');if(i){keuze.naam=keuze.naam||[];keuze.naam[+i.dataset.p]=i.value}})}
 d.innerHTML=keuze.mens.map(p=>`<label style="--c:${PC[p]};--p:${p+1};--r:${p>>1};--kol:${p%2};--d:${[-2.6,-.8,1,2.4][p]}deg">Naam van ${KLEURNAAM[p]}<input data-p="${p}" maxlength="10" autocomplete="off" spellcheck="false" placeholder="Jouw naam" value="${nette(keuze.naam&&keuze.naam[p])}"></label>`).join('')};
/* de vier knoppen blijven staan, zodat een kaart echt kan omdraaien; menu.js kleedt ze aan */
const toonBegin=()=>{toonNamen();FACTIEBLAD.opBegin();const w=$('b-wie');if(!w.children.length)w.innerHTML=KLEURNAAM.map((n,p)=>`<button type="button" class="wk" data-p="${p}" style="--c:${PC[p]}"></button>`).join('');
 KLEURNAAM.forEach((n,p)=>{const b=w.children[p],m=keuze.mens.includes(p);b.setAttribute('aria-pressed',m);b.setAttribute('aria-label',`${n}: ${m?'mens':'computer'}`)});$('start').disabled=!keuze.mens.length;if(typeof MENU!=='undefined')MENU.kleed()};
$('b-wie').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){const p=+b.dataset.p;keuze.mens=keuze.mens.includes(p)?keuze.mens.filter(x=>x!==p):[...keuze.mens,p].sort();toonBegin()}});
$('b-terug').addEventListener('click',()=>MENU.terug());
$('start').addEventListener('click',()=>{S=nieuwSpel(keuze);S.namen=KLEURNAAM.map((k,p)=>keuze.mens.includes(p)?nette(keuze.naam&&keuze.naam[p]):'');zetNamen(S.namen);if(POL)nieuwePol(S);scherm=keuze.mens[0];logVan=0;stapelTerug=[];ui={};bewaar();verder();scrollTo(0,0)});
/* verder met een bewaard potje, precies waar je was. Lukt dat toch niet, dan terug naar het beginscherm in plaats van een spel dat stilstaat */
const hervat=x=>{const mis=e=>{console.error('verder spelen lukt niet',e);BEWAARD.wis();S=null;naarBegin()},door=()=>{try{verder()}catch(e){mis(e)}};
 try{({S,scherm,tempo=900,logVan=0}=x);keuze={mens:S.mens,soort:'dobbel',sterkte:S.sterkte,naam:S.namen};zetNamen(S.namen);leeg();stapelTerug=[];if(POL&&!S.pol)nieuwePol(S);BEWAARD.bezig=!document.getElementById('lab')}catch(e){mis(e);return}
 // na verversen: pas tekenen als alle bestanden er zijn, anders blijven je hand en het menu weg
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',door,{once:true});else door()};
/* wie ververst midden in een potje speelt meteen door; wie later terugkomt ziet het beginscherm, met de kaart Verder */
const begin=d=>{if(ONLINE.vanLink())return;const x=d&&d.S?d:BEWAARD.bezig?BEWAARD.lees(true):null;if(x&&x.S.v===3)return hervat(x);
 BEWAARD.bezig=false;tempo=BEWAARD.lees()?.tempo||tempo;$('begin').hidden=false;toonBegin();if(typeof TITEL!=='undefined')TITEL.toon()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S?{S,scherm,tempo,logVan}:{});if(hot?.ready)hot.ready(begin);else begin(hot?.data);
