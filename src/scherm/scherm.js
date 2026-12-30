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
const icoon=k=>k.replace(/\d$/,''),ZK={kroon:'Hoofdstad',stad:'Steden',land:'Gebieden',holy1:'Heilige Grond',holy2:'Heilige Grond 2',hs1:'2e hoofd&shy;stad',hs2:'3e hoofd&shy;stad',graan:'Boerderijen',mana:'Mana&shy;velden',heide:'Heide',arend:'Eagle’s Flight',ring:'Rond hoofd&shy;stad',berg:'Heilige Bergen',kluis:'De Kluize&shy;naar',thuis:'Thuis&shy;landen',nest:'Drie Nesten'};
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
 switch(v.t){case 'plaats':return v.over?van(S,p):[];case 'plaats1':return S.o.flatMap((q,f)=>(v.eigen?q===p:q>=0)?[f]:[]);case 'terug':return terugPlek(S);case 'bouw':return bouwVelden(S,v);case 'bom':return T.map((_,i)=>i).filter(i=>i!==v.niet);case 'welk':return [...new Set(S.bom.map(b=>b.f))];case 'muur':return MUUR.kan();
 case 'opzet':return v.groepen.length?v.vrij:[];case 'oogst':return v.vrij;
 case 'schuif':return wendDoel(S,v.f,v.ver);
 case 'aanval':return LEGERBLAD.kanAanval();
 case 'loop':{const l=lopers(S,p,v);return ui.van===undefined?Object.keys(l).map(Number):[...Object.keys(l[ui.van]||{}).map(Number),...Object.keys(l).map(Number)]}
 }return []};
const tik=f=>{const v=S.vraag;if(ui.praat){ui.praat.gekozen(f);teken();return}
 if(v.t==='plaats'){zeg({f,n:1});return}
 if(v.t==='opzet'){zeg({f});return}
 if(['oogst','plaats1','terug','welk'].includes(v.t)){zeg({f});return}
 if(v.t==='muur')MUUR.tik(f);
 else if(v.t==='aanval')LEGERBLAD.tikAanval(f);
 else if(v.t==='loop'){const l=lopers(S,v.p,v);if(ui.van!==undefined&&ui.van!==f&&l[ui.van]?.[f]){const m=l[ui.van][f];if(ui.n>m){ui.n=m;ui.ver=f;teken();return} /* zo ver kunnen er minder mee: eerst laten zien hoeveel, dan pas lopen */zeg({van:ui.van,naar:f,n:Math.min(ui.n||99,l[ui.van][f])});return}if(l[f]){ui.van=ui.van===f?undefined:f;ui.n=ui.ver=undefined}}
 else if(v.t==='schuif'){zeg({naar:f});return}
 else if(v.t==='bouw'&&v.opzet&&ui.stad){zeg({f,s:ui.stad});return} // in de opzet koos je de stad al (opzetvak.js)
 else {ui.f=ui.f===f?undefined:f;ui.weg=undefined}
 teken()};

const zeg=a=>{const v=S.vraag,mensen=mens(v.p),oud=vlug||typeof REGIE==='undefined'||!ANI.aan()?null:JSON.parse(JSON.stringify(S));if(mensen){stapelTerug.push({s:JSON.stringify(S),tv:S.toeval})}else stapelTerug=[];if(S.spoor&&mensen)SAMEN.noteer(a);
 try{(POL?zet2:antwoord)(S,a)}catch(e){console.error(e);if(mensen)stapelTerug.pop();else{ // een computerspeler mag het spel nooit laten vastlopen
   try{antwoord(S,v.t==='beurt'?{k:'pas'}:v.t==='vecht'?{k:'gooi'}:{klaar:1})}catch{S.vraag=null;loop(S)}}}
 SAMEN.richt();
 if(!S.vraag||S.vraag.p!==v.p)stapelTerug=stapelTerug.filter(x=>x.tv===S.toeval);
 const pas=ui.van;leeg();if(v.t==='loop'&&!a.klaar&&S.vraag?.t==='loop'&&S.a[pas]>1&&lopers(S,v.p,S.vraag)[pas])ui.van=pas;
 if(mensen)logVan=Math.min(logVan,S.log.length);bewaar(v,a);naAni(SAMEN.zonder(oud,S),v,a)};
// ANI: eerst de nieuwe stand tekenen, dan laten zien wat er gebeurde, dan pas verder. Een nieuw antwoord breekt de animatie af.
let aniNr=0,aniMs=0;const naAni=(O,v,a)=>{if(!O){verder();return}if(SAMEN.val(O,()=>naAni(O,v,a)))return;if(ZEGELOPEN.eerst(O,()=>naAni(O,v,a)))return;if(EERSTEHAND.eerst(O,()=>naAni(O,v,a)))return; /* na de opzet eerst de zegels, dan je eerste kaarten groot, dan pas ronde 1 */clearTimeout(klok);ANI.straks=true;teken();ANI.straks=false; /* straks: eerst de animatie, dan pas een scherm met een keuze */const n=++aniNr;REGIE.speel(O,S,v,a,{door:vlug,snel:900/tempo*(mens(v.p)?1:1.3)*(v.t==='opzet'||v.t==='kaartje'?1.8:1)}).then(ms=>{if(n!==aniNr||!S)return;aniMs=ms||0;try{verder()}finally{aniMs=0}})};
const terug=()=>{const x=stapelTerug.pop();if(!x)return;aniNr++;if(typeof REGIE!=='undefined')REGIE.stop();S=JSON.parse(x.s);SAMEN.kort();leeg();bewaar();verder()};
const kanTerug=()=>stapelTerug.length>0&&stapelTerug.at(-1).tv===S.toeval;
const verder=()=>{clearTimeout(klok);if(typeof DEALS!=='undefined'&&DEALS.houdt())return;if(ZEGELOPEN.houdt())return;if(EERSTEHAND.houdt())return;if(ONLINE.aan&&!ONLINE.door())return;SAMEN.doe(); /* de opzet doet iedereen tegelijk: de computers zetten hier ongezien op */const v=S.vraag;if(POL&&S.pol.wacht&&!S.einde){speelPraat();return}
 if(!S.einde&&v){if(!mens(v.p)){const w={kaartje:50,plaats:35,zien:tempo*1.7,vecht:tempo*.8,steun:80,weer:80,negeer:tempo*.7,verdeel:60,loop:tempo*.6}[v.t]??tempo;const met=S.g&&(mens(S.g.p)||mens(S.g.v));if(POL&&praatBeurt())return;klok=setTimeout(()=>zeg(bedenk(S)),vlug&&!met?12:Math.max(Math.min(w,tempo*.3),(v.t==='zien'&&met?w:w)-aniMs))}
  else{if(v.t==='zien'){zeg({});return}
   if(!veel()||['zien'].includes(v.t))scherm=veel()?scherm:v.p;vlug=false}}
 teken()};

const tekenKaart=()=>{if(WERELD.aan)return WERELD.teken();const op=new Set(opties()),v=S.vraag,g=S.g,bezig=op.size>0,z=null;let q='';
 const kies1=[ui.van,ui.naar,ui.f].filter(x=>x!==undefined);
 q+=T.map((t,i)=>{const o=S.o[i],basis=o>=0?PC[o]:t.t==='C'?'#f4d98c':'#d3dedb',dim=bezig&&!op.has(i)&&!kies1.includes(i)||z&&!z.includes(i)&&!bezig&&z.length;return `<g data-i="${i}" ${op.has(i)?`class="kan" tabindex="0" role="button" aria-label="${naam(i)}"`:''}><path d="${t.d}" fill="${dim?mix(basis,.42,20):basis}" stroke="#0b2d34" stroke-width="6" stroke-linejoin="round"/><path d="${t.l}" stroke="#0b2d34" stroke-width="2" opacity=".3" fill="none"/></g>`}).join('');
 q+='<g pointer-events="none">';
 const rand=(f,k,w=7)=>`<path d="${T[f].d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linejoin="round"/>`;
 if(z&&z.length)z.forEach(f=>q+=rand(f,'#7ff0dc',9));if(bezig&&op.size<30)op.forEach(f=>q+=rand(f,'#fff',6));kies1.forEach(f=>q+=rand(f,'#f4bd3a',12));if(S.knal!=null)q+=rand(S.knal,'#ff7a4d',14);
 if(g){q+=rand(g.van,'#fff',9)+rand(g.naar,'#ff7a4d',12)}
 T.forEach((t,i)=>{const L=PL[i],[x,y]=L.leg,ic={F:'graan',M:'berg',D:'zand'}[t.t],s=(k,a,b,m)=>`<g transform="translate(${a} ${b}) scale(${m})">${IC[k]}</g>`;
  if(t.t==='C')q+=kroon(0,-32,1.15,'#fff')+s('vest',...L.vest,1.5)+s('ruit',...L.bron,1.7);if(t.t==='W')q+=s('poort',x,y,2.1);if(ic)q+=s(ic,...L.k,1.25);
  S.c[i].forEach((c,j)=>L.s[j]&&(q+=s(c,...L.s[j],1.5)));
  const n=S.a[i]+(v&&0||0);if(n){const barb=S.o[i]<0;q+=`<circle cx="${x}" cy="${y}" r="27" fill="${barb?'#3b2a2a':'#10282c'}" stroke="${barb?'#ff9079':'#fff'}" stroke-width="3.5"/><text x="${x}" y="${y+13}" font-size="${n>9?34:39}" fill="${barb?'#ffb9a8':'#fff'}">${n}</text>`}
  if(DRIE.includes(i))q+=s('ruit',...L.bron,1.7);if(S.bom.some(b=>b.f===i))q+=s('bom',x-28,y-26,1.35)});
 for(const f of S.z.hs){const [x,y]=PL[f].leg;q+=kroon(x,y-36,1.15,'#f4bd3a')}
 const lijn=g?[g.van,g.naar]:ui.van!==undefined&&ui.naar!==undefined?[ui.van,ui.naar]:null;if(lijn){const [a,b]=lijn.map(f=>PL[f].leg),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],e=[b[0]-u[0]*46,b[1]-u[1]*46];q+=`<path d="M${a[0]+u[0]*30} ${a[1]+u[1]*30}L${e}" stroke="#10282c" stroke-width="16" stroke-linecap="round"/><path d="M${a[0]+u[0]*30} ${a[1]+u[1]*30}L${e}" stroke="#f4bd3a" stroke-width="8" stroke-linecap="round"/><path d="M${e[0]+u[0]*18} ${e[1]+u[1]*18}L${e[0]-u[1]*16} ${e[1]+u[0]*16}L${e[0]+u[1]*16} ${e[1]-u[0]*16}Z" fill="#f4bd3a" stroke="#10282c" stroke-width="4"/>`}
 if(POL)q+=praatKaart(rand);
 $('kaart').innerHTML=q+'</g>'};

const B=(id,t,k='',dis=false)=>`<button type="button" id="k-${id}" class="${k}" ${dis?'disabled':''}>${t}</button>`;
const manat=n=>n?`${n} mana`:'gratis';
const kaartVak=c=>{const p=scherm,st=plus(S,p,c),k=KAART[c];return `<div class="kaart"><h3>${NR[c]}. ${k[0]}</h3>${k[3]}${k[5]&&!(st&&GRATIS2.includes(c))?`<div class="s">Betaal ${k[2]} mana extra: ${k[5][0].toLowerCase()+k[5].slice(1)}</div>`:''}${k[4]?`<div class="s">${st?'Upgrade':'Upgrade, alleen via De Magiër'}: ${k[4]}</div>`:''}</div>`};
const stenen=(w,x,g)=>{const p=w?g.v:g.p,kp=S.gevechtsoort==='klap',l=x.st[w],toon=!kp||x.raak||p===scherm&&mens(p);const c=p<0?'#ff9079':PC[p];
 return `<div style="--c:${c}" class="${x.gen&&x.gen[w]?'nee':''}">${toon?l.map((d,i)=>`<i class="${kp?(x.keus&&x.raak&&x.keus[w]===i?'h':''):d>=(x.vanaf||raakNu(S))[w]?'h':''}">${d}</i>`).join(''):'<i>?</i><i>?</i>'}<small>${x.gen&&x.gen[w]?'genegeerd':x.raak?(kp?`klap ${l[x.keus[w]]}${x.bonus&&x.bonus[w]?'+'+x.bonus[w]:''}, dekking ${l[1-x.keus[w]]}: ${x.raak[w]} dood`:`${x.raak[w]} raak`):''}</small></div>`};
const gevecht=()=>{const g=S.g,d=g.v<0?'Barbaren':PN[g.v],x=g.st?{st:g.st,vanaf:g.vanaf,raak:g.raak,keus:g.keus,gen:g.genegeerd,bonus:g.bonus}:g.vorig,k=pct(kansNu(S,g)[0]),bon=[];
 if(T[g.van].t==='D')bon.push('aanval uit een woestijn');if(g.heer&1)bon.push('De Heer bij de aanval');if(g.heer&2)bon.push('De Heer bij de verdediging');if(T[g.naar].t==='M')bon.push('verdediging op een berg');const st=heeft(S,g.van,'toren'),ve=heeft(S,g.naar,'vest');if(st)bon.push((st>1?st+' keer ':'')+'schutterstoren');if(ve)bon.push(g.naar?(ve>1?ve+' keer ':'')+'vesting':ve>1?'vesting en de muren van de hoofdstad':'de muren van de hoofdstad');
 return `<div class="kracht"><div style="--c:${PC[g.p]}"><span>${PN[g.p]}</span><b>${g.n}</b></div><span>tegen</span><div style="--c:${g.v<0?'#ff9079':PC[g.v]}"><b>${S.a[g.naar]}</b><span>${d}</span></div></div>${g.n>0&&S.a[g.naar]>0&&S.vraag.t!=='negeer'?`<div><div class="balk"><i style="width:${k}%"></i></div><p style="font-size:15px;margin-top:3px">${PN[g.p]} wint ${k} van de 100 keer${bon.length?'. Bonus: '+bon.join(', '):''}.${S&&S.gevechtsoort==='klap'?'':(([a,b])=>a===REGELS.raak&&b===REGELS.raak?'':` De aanval raakt ${a>5?'alleen op 6':'vanaf '+a}, de verdediging vanaf ${b}.`)(raakNu(S))}</p></div>`:''}${x&&x.st?`<div class="worp">${stenen(0,x,g)}${stenen(1,x,g)}</div>`:''}`};
const pct=k=>Math.min(99,Math.max(1,Math.round(k*100)));
const stapper=(woord)=>`<div class="st0">${B('min','−','',ui.n<=1)}<b>${leg1(ui.n)}</b>${B('plus','+','',ui.n>=ui.max)}${ui.max>1?`<input type="range" id="k-n" min="1" max="${ui.max}" value="${ui.n}" aria-label="Aantal legers">`:''}</div>${B('ok',woord,'go')}`;

const paneel=()=>{const v=S.vraag,W=$('paneel');let h='',f={};
 // De Geliefden gespeeld: meteen het dealvenster, met de kaart als wat jij biedt
 if(POL&&!S.einde&&v&&v.t==='bond'&&mens(v.p)&&v.p===scherm&&!ui.praat&&!S.pol.wacht){if(typeof DEALS!=='undefined'&&DEALS.kan())DEALS.bond();else ui.praat={soort:'deal',bond:1,geef:[{k:'kaart'}],vraag:[]}}
 if(typeof DEALS!=='undefined'&&!(v&&v.t==='bond'))DEALS.geenBond();
 if(POL&&!S.einde&&typeof DEALS!=='undefined')DEALS.aanbod();
 if(POL&&!S.einde){if(S.pol.wacht)return paneelPraat(W);if(ui.praat&&v&&mens(v.p))return paneelMaak(W)}
 if(S.einde){const p=S.einde.p,z=openZ(S).filter(k=>S.h[k]===p);h=`<h2 style="font-size:40px;color:${PD[p]}">${PN[p]} wint!</h2><p>${S.einde.hoe==='zegels'?`${PN[p]} heeft ${z.length} zegels na ronde ${S.rd}: ${z.map(k=>zegel(S,k)[0]).join(', ')}.`:`Na ronde ${S.rd} heeft niemand 3 zegels, dus wint wie de meeste heeft. ${[0,1,2,3].sort((a,b)=>aantalZegels(S,b)-aantalZegels(S,a)).map(q=>`${PN[q]} heeft er ${aantalZegels(S,q)}`).join(', ')}.${[0,1,2,3].some(q=>q!==p&&aantalZegels(S,q)>=z.length)?S.o[0]===p?` Bovenaan staat het gelijk, dus wint ${PN[p]} met de hoofdstad.`:` Bovenaan staat het gelijk en niemand heeft de hoofdstad. ${PN[p]} heeft de meeste gebieden.`:''}`}</p>${B('nieuw','Nog een potje','go')}`;f={nieuw:naarBegin};return zet(W,h,f)}
 if(!v)return;const p=v.p;
 if(!mens(p)){const l=S.log.slice(-4);h=(S.g?gevecht():`<h3 style="color:${PD[p]}">${PN[p]} is aan de beurt</h3>`)+`<div class="nieuws">${l.map(regel).join('')}</div>`+(vlug?'':`<div class="rij">${B('vlug','Sla over tot mijn beurt')}</div>`);return zet(W,h,{vlug:()=>{vlug=true;verder()}})}
 if(p!==scherm){h=`<h3 style="color:${PD[p]}">Geef het scherm aan ${PN[p]}</h3><p>${{negeer:'Er is een worp waar je op mag reageren.',steun:'Je wordt aangevallen.',weer:'Je wordt aangevallen.',verdeel:'Kies je klap en dekking.'}[v.t]||'Je bent aan de beurt.'}</p>${B('hier',`Ik ben ${PN[p]}`,'go')}`;return zet(W,h,{hier:()=>{scherm=p;leeg();stapelTerug=[];bewaar();teken()}})}
 const klaar=(id='klaar',t='Klaar',k='go')=>B(id,t,k),ter=kanTerug()?B('terug','Terug'):'';f.terug=terug;
 const enkel=(kop,tekst,knop,maak)=>{h=`<h3>${kop}</h3><p>${tekst}</p><div class="rij">${B('ok',ui.f===undefined?knop:`${knop}: ${naam(ui.f)}`,'go',ui.f===undefined)}${ter}</div>`;f.ok=()=>zeg(maak?maak():{f:ui.f})};
 const meth=c=>()=>zeg(c);
 switch(v.t){
 case 'kaartje':h=`<h3>Trek 1 kaartje</h3><p>Je begint met ${naam(THUIS[S.plek?S.plek[p]:p][0])} en ${naam(THUIS[S.plek?S.plek[p]:p][1])}. Dit kaartje geeft je tweede stukje land.</p><div class="st4">${S.vrijStuk.map(i=>`<button type="button" id="k-t${i}" aria-label="Dicht kaartje" style="--c:var(--ink);font-size:26px">?</button>`).join('')}</div>`;S.vrijStuk.forEach(i=>f['t'+i]=meth({i}));break;
 case 'beurt':{const c=ui.kaart;
  if(c){const st=plus(S,p,c),k=KAART[c],reden=!kanEffect(S,p,c,false);h=kaartVak(c)+`<div class="rij">${B('speel',`Speel, ${kost(S,p,c,false)?`betaal ${kost(S,p,c,false)} mana`:'gratis'}`,'go',reden)}</div>${reden?`<p style="font-size:15px;color:var(--soft)">${S.mana[p]<kost(S,p,c,false)?'Je hebt te weinig mana voor het effect.':'Het effect kan nu niet.'}</p>`:''}<p>Of leg hem af, gratis:</p><div class="rij">${B('aanval','Val 1 keer aan','',!aanvallers(S,p).length)}${B('loop',`${REGELS.loop} beweging`,'',!Object.keys(lopers(S,p,{over:REGELS.loop})).length)}</div>`;
   f.speel=()=>{if(!MANAKEUS.speel(c))zeg({k:'effect',c})};f.aanval=meth({k:'aanval',c});f.loop=meth({k:'loop',c});break}
  const nieuws=S.log.slice(logVan).filter(l=>l[1]!==p||l[2].startsWith('heeft'));
  h=`<h3>Jij bent aan de beurt</h3><p>Tik op een kaart om hem te spelen. Je hebt ${S.mana[p]} mana en nog ${S.hand[p].length} ${S.hand[p].length===1?'kaart':'kaarten'}.</p>${S.rd>1&&S.rd<REGELS.zegels&&!S.gekeken[p]?`<p>Nieuw zegel deze ronde: <b>${zegel(S,S.zs[S.rd])[0]}</b>.</p>`:''}<div class="rij">${ter}${POL?B('praat','Sluit een deal of dreig'):''}${B('pas',ui.pas?'Ja, ik pas deze ronde':'Pas',ui.pas?'go':'')}</div>${ui.pas?'<p style="font-size:15px">Daarna gebruik je je kaarten deze ronde alleen nog in gevechten.</p>':''}`;
  f.praat=()=>{leeg();if(typeof DEALS!=='undefined'&&DEALS.begin())return;ui.praat={soort:'deal',geef:[],vraag:[]};teken()};f.pas=()=>{if(ui.pas)zeg({k:'pas'});else{ui.pas=1;teken()}};break}
 case 'dank':h=`<h3>Je kreeg een kaart van ${PN[v.aan]}</h3><p>Betaal je ${v.prijs} mana, dan krijgt ${PN[v.aan]} ook een kaart. Het hoeft niet. Je hebt ${S.mana[p]} mana.</p><div class="rij">${B('ja',`Betaal ${v.prijs} mana`,'go')}${B('nee','Nee, dank je')}</div>`;f.ja=meth({ja:1});f.nee=meth({});break;
 case 'dwaas':h=`<h3>${PN[v.van]} ${v.c===13?'speelt '+KAART[13][0]:v.hoe==='effect'?'speelt '+KAART[v.c][0]:v.hoe==='aanval'?'legt een kaart af om aan te vallen':v.hoe==='loop'?'legt een kaart af om te bewegen':'gebruikt '+KAART[v.c][0]+' in het gevecht'}</h3><p>${v.keer%2?`Daarmee gaat ${v.wie===p?'jouw kaart':'de kaart van '+PN[v.wie]} niet door. Speel je ${KAART[13][0]} ook, dan gaat die kaart toch door.`:`Met ${KAART[13][0]} houd je dat tegen. De ander is de kaart kwijt.`}</p><div class="rij">${B('ja','Speel '+KAART[13][0],'go')}${v.steel?B('steel',`Speel ${KAART[13][0]} en neem de kaart, betaal ${v.steel} mana`,'go'):''}${B('nee','Laat gaan')}</div>`;f.ja=meth({ja:1});f.steel=meth({ja:1,steel:1});f.nee=meth({});break;
 case 'wend':h=`<h3>Wat doet De Wending?</h3><div class="rij">${B('vier','Plaats 4 legers','go')}${B('stuur','Plaats 2 legers en stuur een oordeel 1 gebied verder','go')}</div><div class="rij">${ter}</div>`;f.vier=meth({k:'vier'});f.stuur=meth({k:'stuur'});break;
 case 'heer':h=`<h3>Hoe valt De Heer aan?</h3><div class="rij">${B('een','1 keer, raak op 4, 5 en 6','go')}${B('twee','2 keer, gewoon','go')}</div><p>Een gewone aanval raakt op 5 en 6.</p><div class="rij">${ter}</div>`;f.een=meth({n:1});f.twee=meth({n:2});break;
 case 'bond':h=`<h3>Wie krijgt een kaart van je?</h3><p>Je mag er iets voor afspreken, bijvoorbeeld dat die speler jou met rust laat. Mana geven mag niet, en niemand hoeft zich aan zijn woord te houden.</p><div class="rij">${[0,1,2,3].filter(q=>q!==p).map(q=>B('q'+q,PN[q],'go')).join('')}</div><div class="rij">${ter}</div>`;[0,1,2,3].forEach(q=>f['q'+q]=()=>zeg({q}));break;
 case 'verdeel':{const l=S.g.st[v.w];h=`<h3>Met welke steen sla je?</h3>${gevecht()}<p>De andere steen is je dekking. Doden zijn jouw klap min de dekking van de ander.</p><div class="rij st2">${l.map((d,i)=>B('i'+i,`${d}<small>klap, dekking ${l[1-i]}</small>`)).join('')}</div>`;l.forEach((_,i)=>f['i'+i]=meth({i}));break}
 case 'negeer':h=`<h3>${S.g.raak[1-v.w]===1?'Je verliest 1 leger':`Je verliest ${S.g.raak[1-v.w]} legers`} door deze worp</h3>${gevecht()}<p>Tik op een kaart om de worp te negeren, of laat hem gaan. Negeren kost ook ${manat(REGELS.negeerMana)}, en je hebt er ${S.mana[p]}.</p><div class="rij">${ui.kaart?B('ok','Negeer met '+KAART[ui.kaart][0],'go'):''}${B('niet','Laat gaan',ui.kaart?'':'go')}</div>`;f.niet=meth({});f.ok=()=>zeg({c:ui.kaart});break;
 }
 zet(W,h,f)};
const mv=h=>typeof metVelden==='function'?metVelden(h):h; // gebiedsnamen worden aanwijsbaar (src/scherm/veldnaam.js)
const zet=(W,h,f)=>{const a=document.activeElement?.id;W.innerHTML=mv(h);if(W.id==='paneel'&&typeof VELDWIJS!=='undefined')VELDWIJS.bijVraag(S&&S.vraag&&mens(S.vraag.p)&&!S.einde?W.innerHTML:''); /* alleen bij een vraag aan een mens blijft de rand staan; nieuws licht kort op */for(const k in f)$('k-'+k)?.addEventListener('click',f[k]);
 $('k-min')?.addEventListener('click',()=>{ui.n--;teken()});$('k-plus')?.addEventListener('click',()=>{ui.n++;teken()});const r=$('k-n');r?.addEventListener('input',()=>{ui.n=+r.value;W.querySelector('.st0 b').textContent=leg1(ui.n);$('k-ok').textContent=$('k-ok').textContent.replace(/\d+$/,ui.n)});r?.addEventListener('change',teken);if(a?.startsWith('k-'))$(a)?.focus({preventScroll:true})};

// op een telefoon: schuif zo ver dat de knoppen en je kaarten in beeld zijn, maar houd de kaart zichtbaar
const zichtbaar=()=>{if(innerWidth>820||!S.vraag||!mens(S.vraag.p))return;const o=Math.max($('paneel').getBoundingClientRect().bottom,$('hand').dataset.mag?$('hand').getBoundingClientRect().bottom:0)+8-innerHeight,m=$('kaart').getBoundingClientRect().top;if(o>0&&m>0)scrollBy({top:Math.min(o,m),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const teken=()=>{const v=S.vraag,p=scherm;$('begin').hidden=true;$('spel').hidden=false;SAMEN.briefje();
 $('ronde').textContent=S.rd?`Ronde ${S.rd} van ${REGELS.rondes}`:'Opstelling';
 $('wie').innerHTML=[0,1,2,3].map(q=>`<button type="button" data-p="${q}" style="--c:${PC[q]}" class="${v&&v.p===q&&!S.einde?'nu':''} ${S.pas[q]?'weg':''}"><b>${PN[q]}<span aria-label="zegels">${aantalZegels(S,q)}★</span></b><span>${S.mana[q]} mana</span><span>${S.pas[q]&&S.rd?'gepast, ':''}${S.hand[q].length} ${S.hand[q].length===1?'kaart':'kaarten'}</span>${POL?`<span class="woord" aria-label="${S.pol.trouw[q]} beloften gehouden, ${S.pol.breuk[q]} gebroken">${ic('vriend')}${S.pol.trouw[q]} ${ic('breuk')}${S.pol.breuk[q]}</span>`:''}</button>`).join('');
 $('zegels').hidden=!S.open;$('zegels').innerHTML=S.zs.map((k,i)=>i<S.open?`<button type="button" data-k="${k}" aria-label="Zegel ${ZK[k]}, ${S.h[k]<0?'van niemand':'van '+PN[S.h[k]]}">${zegelSvg(icoon(k),S.h[k])}${ZK[k]}</button>`:`<button type="button" data-k="dicht${i}" class="dicht" aria-label="Dicht zegel, gaat open in ronde ${zegelRonde(i)}">${zegelSvg('dicht',-1)}Ronde ${zegelRonde(i)}</button>`).join('');
 const w=winnaar(S),n=aantalZegels(S,w),eind=!S.einde&&(S.rd>=REGELS.rondes||S.rd>=REGELS.vanafRonde-1&&n>=REGELS.winZegels);$('let').hidden=!eind;if(eind){$('let').textContent=n>=REGELS.winZegels?`${PN[w]} heeft ${n} zegels. ${S.rd>=REGELS.vanafRonde?`Is dat na deze ronde nog zo, dan wint ${PN[w]}.`:`Vanaf ronde ${REGELS.vanafRonde} win je daarmee.`}`:`Laatste ronde. Zoals het nu staat wint ${PN[w]} met ${n} ${n===1?'zegel':'zegels'}${[0,1,2,3].some(q=>q!==w&&aantalZegels(S,q)>=n)?S.o[0]===w?' en de hoofdstad':' en de meeste gebieden':''}.`}
 tekenKaart();paneel();
 // je hand blijft altijd liggen, ook als er wordt onderhandeld (Q, 28-12 15:08: soms waren je kaarten weg). Dan kun je ze alleen niet spelen
 const praat=!!ui.praat||!!(POL&&S.pol.wacht),mag=v&&v.p===p&&mens(p)&&!praat&&(v.t==='beurt'||v.t==='vecht'&&ui.modus||['steun','negeer'].includes(v.t)),zie=mens(p)&&!S.einde&&(!v||!mens(v.p)||v.p===p);
 if(POL)tekenDeals();$('hand').innerHTML=zie?S.hand[p].map(c=>`<button type="button" data-c="${c}" class="${plus(S,p,c)?'st':''}${kost(S,p,c,false)>S.mana[p]?' duur':''}" aria-pressed="${ui.kaart===c}">${NR[c]}. ${KAART[c][0]}<small>${kost(S,p,c,false)?manat(kost(S,p,c,false)):'gratis'}${plus(S,p,c)?', upgrade':''}</small></button>`).join(''):'';$('hand').dataset.mag=mag?1:'';
 zichtbaar();$('log').innerHTML=mv(S.log.slice(-60).reverse().map(regel).join(''));if(typeof VELDWIJS!=='undefined')VELDWIJS.bijLog(S);if(typeof TAFEL!=='undefined')TAFEL.teken();VAANDEL.bij();if(typeof KAARTBLAD!=='undefined')KAARTBLAD.na();UITLEG.teken();KAARTKEUS.teken();OORLOGSLOG.bij(S);WINNAAR.teken();MANAKEUS.teken();SLAGVELD.teken();if(typeof REGIE!=='undefined')REGIE.sync(S);if(typeof OSCHERM!=='undefined')OSCHERM.na();LEGERBLAD.teken();SEINEN.teken();if(typeof TOETSEN!=='undefined')TOETSEN.teken()}; // OSCHERM (src/online/): de tv en de telefoon tekenen mee

$('kaart').addEventListener('click',e=>{const op=opties(),r=$('kaart').getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(r);let f=e.target.closest('[data-i]')?.dataset.i;f=f===undefined?undefined:+f;
 if(op.length&&!op.includes(f)){let b=null;for(const o of op)for(const c of [PL[o].leg,...T[o].c]){const d=Math.hypot(c[0]-q.x,c[1]-q.y);if(d<78&&(!b||d<b.d))b={d,o}}if(b)f=b.o}
 if(f===undefined)return;if(op.includes(f)){const pl=S.vraag.t==='plaats';tik(f);if(pl){ui.laatst=f;teken()}}else UITLEG.tik('veld',f,e.pointerType!=='mouse')});
$('kaart').addEventListener('keydown',e=>{const g=e.target.closest('[data-i]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const f=+g.dataset.i;tik(f);$('kaart').querySelector(`[data-i="${f}"]`)?.focus()}});
$('zegels').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){UITLEG.tik('zegel',b.dataset.k)}});
$('wie').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){UITLEG.tik('speler',+b.dataset.p)}});
$('hand').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=+b.dataset.c,n=ui.kaart===c?undefined:c;if($('hand').dataset.mag){const m=ui.modus;leeg();ui.modus=m;ui.kaart=n;teken()}else dialoog(kaartVak(c)+`<div class="rij" style="margin-top:14px">${B('dicht','Sluit','go')}</div>`)});

const TEKEN=()=>teken(); // voor bestanden die zelf ook iets teken noemen
const dialoog=(h,f={})=>{const d=$('dlg');d.innerHTML=mv(h);for(const k in f)$('k-'+k)?.addEventListener('click',f[k]);$('k-dicht')?.addEventListener('click',()=>d.close());if(!d.open)d.showModal();d.scrollTop=0};
const TEMPO=[['Rustig',1500],['Gewoon',900],['Snel',350]];
/* de spelregels en stoppen: twee van de grote knoppen in het menu (menublad.js) */
const spelregels=()=>dialoog(`<h2>Spelregels</h2><h3>Zo werkt een ronde</h3><ul><li>In ronde 1 krijg je nog geen mana of legers. Je begint met ${REGELS.startMana} mana.</li><li>Je krijgt 1 mana per manaveld, ${REGELS.hoofdMana} mana per hoofdstad, 1 leger per boerderij, dat vanzelf op die boerderij komt te staan, en 5 kaarten. Vaste legers per ronde zijn er niet.</li><li>Iedereen speelt om de beurt 1 kaart: voor het effect, om aan te vallen, of voor ${REGELS.loop} beweging.</li><li>Elk leger dat een grens over gaat kost 1 beweging, door je eigen aaneengesloten gebied. Een paard kost dus 5 per grens. Met ${REGELS.loop} beweging gaan er 10 legers één grens ver, of 5 legers twee grenzen. Een leeg gebied loop je zo binnen, maar hooguit 1 per keer dat je beweegt. Er blijft altijd 1 leger achter.</li><li>Een leeg gebied mag je ook aanvallen. Dan neem je het over zonder te dobbelen.</li><li>Elke kaart behalve De Magiër heeft een upgrade. Die krijg je alleen met De Magiër, en hij geldt voor de rest van het spel.</li></ul>
<h3>Vechten</h3><ul>${S&&S.gevechtsoort==='klap'?'<li>Jullie gooien allebei 2 stenen. Je kiest in het geheim welke je klap is en welke je dekking.</li><li>Doden: jouw klap min de dekking van de ander, en nooit meer dan je zelf legers hebt.</li><li>+1 op je klap vanaf 5 legers, vanuit een woestijn, op een berg die je verdedigt, en voor elke schutterstoren of vesting.</li>':'<li>Je gooit 1 steen per leger. Uit legers gooi je er nooit meer dan 5. Een schutterstoren of vesting geeft daar altijd 1 steen bovenop.</li><li>Elke 5 of 6 doodt 1 leger. Met De Heer telt een 4 ook.</li><li>Elke schutterstoren in het gebied waar je vandaan komt geeft 1 extra steen, en je raakt 1 lager: met één schutterstoren dus vanaf 4. Een woestijn werkt precies zo.</li><li>Elke vesting in het gebied dat je verdedigt geeft jou 1 extra steen, en de aanvaller raakt 1 hoger: tegen één vesting dus alleen op 6. Een berg werkt in een gevecht precies zo.</li><li>Alles telt op: een schutterstoren tegen een vesting is gewoon raak op 5 en 6, een schutterstoren tegen twee vestingen alleen op 6. De Heer telt ook als 1 lager. Een 6 is altijd raak.</li>'}<li>De hoofdstad is uit zichzelf een vesting, ook voor de barbaren.</li><li>Je mag dezelfde stad vaker in één gebied bouwen. Ze tellen allemaal. Bouw je in een vol gebied, dan vernietig je een stad die er al staat.</li><li>Een aanval gaat vanzelf ${REGELS.reeks} worpen door. Daarna kiest eerst de aanvaller en dan de verdediger: je mag dan 1 kaart afleggen voor ${REGELS.gevechtLoop} beweging: haal versterking, of trek als verdediger legers terug.</li><li>De aanvaller mag na elke ${REGELS.reeks} worpen gratis stoppen. Zijn legers blijven dan waar de aanval begon.</li><li>Val je aan met De Heer, dan raak je dat hele gevecht op 4, 5 en 6. Win je, of neem je een leeg gebied over, dan mag je 1 keer doorvallen voor ${REGELS.doorMana} mana. Met de upgrade is dat gratis en mag het ${REGELS.doorUpgrade} keer.</li><li>Heb je De Heer nog in je hand, dan mag je hem ook in een lopend gevecht spelen, vóór elke worp, als aanvaller en als verdediger. Je raakt dan de rest van dat gevecht op 4, 5 en 6, maar doorvallen mag niet.</li></ul>
${POL?`<h3>Deals en dreigen</h3><ul><li>In je eigen beurt kun je hooguit 3 keer een deal voorstellen of dreigen. Dat kost geen beurt, behalve als je een kaart of legers geeft.</li><li>Een kaart geven doe je met De Geliefden, 2 legers geven met De Wending. Die geef je echt weg.</li><li>Vrede en een aanval zijn beloften. Die mag je breken, maar dan vertrouwen de anderen je minder.</li><li>Bij elke speler zie je hoeveel beloften hij hield en brak.</li></ul>`:''}
<h3>Winnen</h3><ul><li>Tik op een zegel om te zien wat je ervoor nodig hebt.</li><li>Heb je na een ronde 3 zegels, dan win je meteen.</li><li>Heeft na ronde ${REGELS.rondes} niemand er 3, dan wint wie de meeste heeft.</li><li>Staat het bovenaan gelijk, dan wint wie de hoofdstad heeft, ook als die minder zegels heeft.</li><li>Je speelt met 6 van de 9 zegels. Na het neerzetten van de legers gaan er ${REGELS.startOpen} open, en daarna elke ronde gaat er 1 bij open.</li><li>Bij gelijk houdt wie het zegel al had.</li></ul>
<p style="margin:16px 0">Alle regels staan in <a href="https://claude.ai/artifact/GxD2LXNS2zNZACSD7WRSXz">Spelregels TAROT III</a>.</p><div class="rij">${B('dicht','Sluit','go')}</div>`);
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
const naarBegin=()=>{WINNAAR.weg();if(ONLINE.aan){ONLINE.naarLobby();return}clearTimeout(klok);aniNr++;if(typeof REGIE!=='undefined'){REGIE.stop();REGIE.sync(null)}if(S&&!document.getElementById('lab')){if(S.einde)BEWAARD.wis();else bewaar()}BEWAARD.bezig=false;ruimOp();S=null;keuze={...keuze,mens:[],sterkte:2};$('spel').hidden=true;$('begin').hidden=false;toonBegin();TITEL.toon();scrollTo(0,0)};
/* eigen naam bij het starten (Q 27-12 19:19 UTC): hooguit 10 tekens, alleen voor mensen. Online regelt de kamer de namen. */
const KLEURNAAM=[...PN],nette=n=>String(n||'').replace(/[^\p{L}\p{N} .-]/gu,'').trim().slice(0,10);
const zetNamen=l=>{if(typeof ONLINE!=='undefined'&&ONLINE.aan)return;KLEURNAAM.forEach((k,p)=>{PN[p]=l&&nette(l[p])||k})};
const toonNamen=()=>{let d=$('b-naam');if(!d){d=document.createElement('div');d.id='b-naam';$('b-rij').append(d);d.addEventListener('input',e=>{const i=e.target.closest('input');if(i){keuze.naam=keuze.naam||[];keuze.naam[+i.dataset.p]=i.value}})}
 d.innerHTML=keuze.mens.map(p=>`<label style="--c:${PC[p]};--p:${p+1};--r:${p>>1};--kol:${p%2};--d:${[-2.6,-.8,1,2.4][p]}deg">Naam van ${KLEURNAAM[p]}<input data-p="${p}" maxlength="10" autocomplete="off" spellcheck="false" placeholder="Jouw naam" value="${nette(keuze.naam&&keuze.naam[p])}"></label>`).join('')};
/* de vier knoppen blijven staan, zodat een kaart echt kan omdraaien; menu.js kleedt ze aan */
const toonBegin=()=>{toonNamen();const w=$('b-wie');if(!w.children.length)w.innerHTML=KLEURNAAM.map((n,p)=>`<button type="button" class="wk" data-p="${p}" style="--c:${PC[p]}"></button>`).join('');
 KLEURNAAM.forEach((n,p)=>{const b=w.children[p],m=keuze.mens.includes(p);b.setAttribute('aria-pressed',m);b.setAttribute('aria-label',`${n}: ${m?'mens':'computer'}`)});$('start').disabled=!keuze.mens.length;if(typeof MENU!=='undefined')MENU.kleed()};
$('b-wie').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){const p=+b.dataset.p;keuze.mens=keuze.mens.includes(p)?keuze.mens.filter(x=>x!==p):[...keuze.mens,p].sort();toonBegin()}});
$('b-terug').addEventListener('click',()=>MENU.terug());
$('start').addEventListener('click',()=>{S=nieuwSpel(keuze);S.namen=KLEURNAAM.map((k,p)=>keuze.mens.includes(p)?nette(keuze.naam&&keuze.naam[p]):'');zetNamen(S.namen);if(POL)nieuwePol(S);scherm=keuze.mens[0];logVan=0;stapelTerug=[];ui={};bewaar();verder();scrollTo(0,0)});
// oudere potjes krijgen de nieuwe zegels; drie vragen bestaan niet meer
const oudPotje=S=>{delete S.pijl;const v=S.vraag;S.c[0]=S.c[0].slice(0,SLOTS.C);S.todo=S.todo.filter(x=>STAP[x.d]);if(!S.zs){const n=S.z.terr?Math.min(REGELS.zegels,Math.max(2,S.rd+1)):0;kiesZegels(S);S.stijl=S.stijl.map(()=>CAT.map(()=>.75+rnd(S)*.6));for(let i=0;i<n;i++)openZegel(S);hertel(S)}if(v?.t==='deal'){S.vraag={t:'bond',p:v.van,sterk:v.v.sterk};return}if(v?.t==='sloop')S.c[v.f]=[];else if(v?.t==='stad'){S.vraag={t:'bouw',p:v.p};return}else if(!['verhuisNaar','pijl'].includes(v?.t))return;S.vraag=null;loop(S)};
/* verder met een bewaard potje, precies waar je was. Lukt dat toch niet, dan terug naar het beginscherm in plaats van een spel dat stilstaat */
const hervat=x=>{const mis=e=>{console.error('verder spelen lukt niet',e);BEWAARD.wis();S=null;naarBegin()},door=()=>{try{verder()}catch(e){mis(e)}};
 try{({S,scherm,tempo=900,logVan=0}=x);keuze={mens:S.mens,soort:'dobbel',sterkte:S.sterkte,naam:S.namen};zetNamen(S.namen);leeg();stapelTerug=[];oudPotje(S);if(POL&&!S.pol)nieuwePol(S);BEWAARD.bezig=!document.getElementById('lab')}catch(e){mis(e);return}
 // na verversen: pas tekenen als alle bestanden er zijn, anders blijven je hand en het menu weg
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',door,{once:true});else door()};
/* wie ververst midden in een potje speelt meteen door; wie later terugkomt ziet het beginscherm, met de kaart Verder */
const begin=d=>{if(ONLINE.vanLink())return;const x=d&&d.S?d:BEWAARD.bezig?BEWAARD.lees(true):null;if(x&&x.S.v===1)return hervat(x);
 BEWAARD.bezig=false;tempo=BEWAARD.lees()?.tempo||tempo;$('begin').hidden=false;toonBegin();if(typeof TITEL!=='undefined')TITEL.toon()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S?{S,scherm,tempo,logVan}:{});if(hot?.ready)hot.ready(begin);else begin(hot?.data);
