// Praten op het scherm: voorstellen, dreigementen, seinen en de lijst met afspraken.
// Hoort bij politiek.js en wordt voor scherm.js geladen. Zonder politiek.js doet dit bestand niets.
const POL=typeof politiek==='function';
const LNP='stroke="#10282c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const PIC={kaart:`<rect x="-12" y="-17" width="24" height="34" rx="4" fill="#fff" ${LNP}/><path d="M0-9L6 0L0 9L-6 0Z" fill="#f4bd3a" ${LNP}/>`,
vrede:`<path d="M0-18L15-12V0Q14 13 0 19Q-14 13-15 0V-12Z" fill="#9fe0a8" ${LNP}/><path d="M-7 0L-2 6L8-6" fill="none" stroke="#10282c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
vriend:`<circle cx="-7" r="10" fill="none" stroke="#10282c" stroke-width="9"/><circle cx="7" r="10" fill="none" stroke="#10282c" stroke-width="9"/><circle cx="-7" r="10" fill="none" stroke="#f4bd3a" stroke-width="4.5"/><path d="M7-10A10 10 0 1 1 1-8" fill="none" stroke="#9fe0a8" stroke-width="4.5"/>`,
aanval:`<g fill="#fff" ${LNP}><path d="M-17-17L-10-16L11 7L7 11L-16-10Z"/><path d="M17-17L10-16L-11 7L-7 11L16-10Z"/></g><path d="M4 14L14 4M9 9L16 16M-4 14L-14 4M-9 9L-16 16" stroke="#10282c" stroke-width="5" stroke-linecap="round"/>`,
dreig:`<path d="M4-20L-13 4H-2L-6 20L13-6H1Z" fill="#ff7a4d" ${LNP}/>`,
kanniet:`<path d="M-9 18V6L-15-3Q-13-8-9-4L-7-1V-13Q-4-17-2-13V-16Q1-20 3-16V-13Q6-17 8-13V-8Q11-11 13-7V7L9 18Z" fill="#fff" ${LNP}/><path d="M-19 17L19-17" stroke="#c2281a" stroke-width="5" stroke-linecap="round"/>`,
jij:`<path d="M-19-7H-4L-2-12Q3-13 3-7H17Q21-3 17 1H7V7Q5 13-2 13H-19Z" fill="#fff" ${LNP}/>`,
ikdoe:`<path d="M-9 19V-18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-9-18H15L9-9L15 0H-9Z" fill="#f4bd3a" ${LNP}/>`,
breuk:`<path d="M-3-12A11 11 0 1 0-3 8M5-10A11 11 0 1 1 5 10" fill="none" stroke="#10282c" stroke-width="9"/><path d="M-3-12A11 11 0 1 0-3 8M5-10A11 11 0 1 1 5 10" fill="none" stroke="#ff7a4d" stroke-width="4.5"/>`,
legers:`<g fill="#fff" ${LNP}><path d="M-19 15V4Q-19-3-12-3Q-5-3-5 4V15Z"/><circle cx="-12" cy="-9" r="6"/><path d="M5 15V4Q5-3 12-3Q19-3 19 4V15Z"/><circle cx="12" cy="-9" r="6"/></g>`};
const ic=(k,l='')=>`<svg class="ic" viewBox="-22 -22 44 44" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${PIC[k]||IC[k]}</svg>`;
const wie=p=>`<span class="wie" style="--c:${PC[p]};--ct:${PT[p]}">${PN[p]}</span>`;
const kort=f=>f===0?'hoofdstad':''+f;
const tegel=t=>t.k==='legers'?`<span class="tg">${ic('legers','2 legers in '+naam(t.f))}<b>${kort(t.f)}</b></span>`:t.k==='kaart'?`<span class="tg">${ic('kaart','een kaart')}</span>`:t.k==='vrede'?`<span class="tg">${ic(t.f===undefined?'vriend':'vrede',t.f===undefined?'vriendschap overal':'vrede rond '+naam(t.f))}${t.f===undefined?'':`<b>${kort(t.f)}</b>`}</span>`:`<span class="tg">${ic('aanval','val aan')}<i style="background:${PC[t.q]}" aria-label="${PN[t.q]}"></i></span>`;
const zinnen=m=>{const l=(x,leeg='<span class="tg leeg">niets</span>')=>x.map(tegel).join('')||leeg;
 if(m.t==='kanniet')return `<div class="zin">${wie(m.van)}<span class="tg">${ic('kanniet','ik kan dit niet stoppen')}<i style="background:${PC[m.over]}"></i></span></div>`;
 if(m.t==='jij')return `<div class="zin">${wie(m.van)}<span class="tg">${ic('jij','jij moet dit stoppen')}</span>${wie(m.naar)}<span class="tg">${ic('aanval')}<i style="background:${PC[m.over]}"></i></span></div>`;
 if(m.t==='ikdoe')return `<div class="zin">${wie(m.van)}<span class="tg">${ic('ikdoe','ik stop dit')}<i style="background:${PC[m.over]}"></i></span></div>`;
 if(m.t==='breuk')return `<div class="zin breuk">${wie(m.van)}<span class="tg">${ic('breuk','breekt de vrede')}<b>${kort(m.f)}</b></span>${wie(m.naar)}</div>`;
 if(m.t==='loos')return `<div class="zin breuk">${wie(m.van)}<span class="tg">${ic('breuk','kwam een belofte niet na')}</span>${wie(m.naar)}</div>`;
 const j=m.ja===undefined?'':`<span class="ja ${m.ja?'':'nee'}">${m.ja?'✓':'✕'}</span>`;
 return m.straf===undefined?`<div class="zin">${wie(m.van)}${l(m.geef)}<span class="pijl" aria-label="in ruil voor">⇄</span>${wie(m.naar)}${l(m.vraag)}${j}</div>`:`<div class="zin dreig">${wie(m.van)}<span class="tg">${ic('dreig','anders pak ik')}<b>${kort(m.straf)}</b></span><span class="pijl" aria-label="tenzij">⇄</span>${wie(m.naar)}${l(m.vraag)}${j}</div>`};
const inWoorden=t=>t.k==='legers'?`2 legers in ${naam(t.f)}`:t.k==='kaart'?'een kaart':t.k==='vrede'?(t.f===undefined?'nergens aanvallen':`niet aanvallen in ${naam(t.f)} en wat eraan grenst`):`${PN[t.q]} aanvallen`;
const uitleg=m=>{const l=x=>x.map(inWoorden).join(' en ')||'niets';if(m.t==='kanniet')return `${PN[m.van]} zegt ${PN[m.over]} niet te kunnen stoppen.`;if(m.t==='jij')return `${PN[m.van]} vindt dat ${PN[m.naar]} het zegel van ${PN[m.over]} moet breken.`;if(m.t==='ikdoe')return `${PN[m.van]} belooft ${PN[m.over]} te stoppen.`;
 return m.straf===undefined?`${PN[m.van]} geeft: ${l(m.geef)}. ${PN[m.naar]} geeft: ${l(m.vraag)}. ${m.vraag.concat(m.geef).some(t=>t.k==='vrede'||t.k==='aanval')?(m.tot>S.rd?'Geldt tot en met de volgende ronde.':'Geldt deze ronde.'):''}`:`${PN[m.van]} wil van ${PN[m.naar]}: ${l(m.vraag)}. Anders valt ${PN[m.van]} ${naam(m.straf)} aan.`};
const redenen=(o,n=3)=>o&&o.r?`<ul class="waarom">${o.r.filter(x=>Math.abs(x.x)>.002).slice(0,n).map(x=>`<li class="${x.x>0?'plus':'min'}">${x.w}</li>`).join('')}</ul>`:'';
// een computerspeler begint zijn beurt met praten
const praatBeurt=()=>{const v=S.vraag;if(v.t!=='beurt'||S.fase!=='ronde'||S.pol.klaar===S.beurt)return false;const [sn,w]=politiek(S,v.p);if(!sn.length&&!w)return false;S.pol.wacht={rij:[...sn,...(w?[{t:w.straf===undefined?'deal':'dreig',...w}]:[])],nu:null};speelPraat();return true};
const speelPraat=()=>{const w=S.pol.wacht;clearTimeout(klok);
 if(!w.nu){w.nu=w.rij.shift();if(!w.nu){S.pol.wacht=null;bewaar();verder();return}w.fase=0}
 const m=w.nu,ruil=m.geef,ik=ruil&&mens(m.naar);bewaar();if(ONLINE.aan&&!ONLINE.magDoen()){teken();return}
 if(ik&&w.fase===0){vlug=false;if(!veel())scherm=m.naar;teken();return}
 const door=()=>{if(ruil&&w.fase===0){let o=oordeel(S,m);if(!o.ja&&o.tegen&&eigen(S,o.tegen)>.002){w.tegen=1;w.nu={...m,...o.tegen};o={ja:true,r:o.r}}w.o=o;w.fase=1;w.nu.ja=o.ja;speelPraat();return}
  if(ruil){const {ja,t,...x}=w.nu;const r=S.pol.wacht;S.pol.wacht=null;verwerk(S,x,ja,w.o);if(r.rij.length&&!S.einde&&S.vraag.t==='beurt'){S.pol.wacht=r;r.nu=null}w.nu=null;if(S.pol.wacht)speelPraat();else{bewaar();verder()}return}
  w.nu=null;speelPraat()};
 if(!vlug)teken();klok=setTimeout(door,vlug?5:tempo*(ruil?1.9:1.7))};
const paneelPraat=W=>{const w=S.pol.wacht,m=w.nu,f={};if(!m)return;const ik=m.geef&&mens(m.naar)&&w.fase===0;let h=`<h3 style="color:${PC[m.van]}">${ik?(m.straf===undefined?`${PN[m.van]} biedt je een deal`:`${PN[m.van]} dreigt`):w.fase===1?(w.tegen?`${PN[m.naar]} wilde meer, en dat mag`:m.ja?`${PN[m.naar]} zegt ja`:`${PN[m.naar]} zegt nee`):m.geef?(m.straf===undefined?`${PN[m.van]} doet een voorstel`:`${PN[m.van]} dreigt`):`${PN[m.van]} seint`}</h3>${zinnen(m)}<p class="klein">${uitleg(m)}</p>`;
 if(ik&&m.naar!==scherm){h=`<h3 style="color:${PC[m.naar]}">Geef het scherm aan ${PN[m.naar]}</h3><p>Er is een voorstel voor je.</p>${B('hier',`Ik ben ${PN[m.naar]}`,'go')}`;return zet(W,h,{hier:()=>{scherm=m.naar;teken()}})}
 if(ik){const kan=m.straf===undefined&&!ONLINE.echt(m.van)&&!m.geef.some(t=>t.k==='vrede');
  if(m.straf!==undefined){const k=angst(S,m,kijk(S,m.naar));h+=`<p>${PN[m.van]} wint dat gevecht ongeveer ${pct(k.k)} van de 100 keer.${k.zeg.length?` Je verliest dan ook het zegel ${zegel(S,k.zeg[0])[0]}.`:''}</p>`}
  h+=`<div class="rij">${B('ja','✓ Ja','go')}${B('nee','✕ Nee')}${kan?B('meer','✓ Alleen als je mij met rust laat'):''}</div>`;
  const doe2=(ja,x=m)=>{const {t,ja:_,...y}=x;S.pol.wacht=null;stapelTerug=[];verwerk(S,y,ja,null);bewaar();verder()};
  f.ja=()=>doe2(true);f.nee=()=>doe2(false);f.meer=()=>{const x={...m,geef:[...m.geef,{k:'vrede'}]};if(eigen(S,x)>.002)doe2(true,x);else{ui.bericht=`${PN[m.van]} wil dat niet beloven.`;teken()}};if(ui.bericht)h+=`<p>${ui.bericht}</p>`}
 else{if(w.fase===1)h+=redenen(w.o);if(!vlug)h+=`<div class="rij">${B('vlug','Sla over tot mijn beurt')}</div>`;f.vlug=()=>{vlug=true;speelPraat()}}
 zet(W,h,f)};
// zelf een zin maken
const paneelMaak=W=>{const P=ui.praat,p=S.vraag.p,f={};const al=alarm(S).find(a=>a.q!==p),over=[0,1,2,3].filter(q=>q!==p);const op=P.pol=S.pol.gevraagd&&S.pol.gevraagd.b===S.beurt?S.pol.gevraagd.n:0;
 const terugKnop=B('weg','Terug');f.weg=()=>{leeg();teken()};
 if(P.uitslag){const {v,o}=P.uitslag;let h=`<h3 style="color:${PC[v.naar]}">${PN[v.naar]} zegt ${o.ja?'ja':o.tegen?'niet zo, maar':'nee'}</h3>${zinnen({...v,ja:o.ja})}${redenen(o,4)}`;
  if(o.tegen&&!P.klaar)h+=`<p>Tegenbod:</p>${zinnen(o.tegen)}<p class="klein">${uitleg(o.tegen)}</p><div class="rij">${B('ok','✓ Ja','go')}${B('nee','✕ Nee')}</div>`;else h+=`<div class="rij">${B('nee',o.ja?'Verder':'Terug','go')}</div>`;
  f.ok=()=>{const x=o.tegen;leeg();stapelTerug=[];verwerk(S,x,true,o);bewaar();verder()};f.nee=()=>{const ja=o.ja;leeg();if(!ja)ui.praat={soort:P.soort,geef:[],vraag:[],naar:v.naar};bewaar();verder()};return zet(W,h,f)}
 let h=`<h3>Praat met tekens</h3><div class="tabs">${[['deal','vriend','Deal'],['dreig','dreig','Dreig'],['sein','ikdoe','Sein']].map(([k,i,n])=>`<button type="button" id="k-t${k}" aria-pressed="${P.soort===k}">${ic(i)}${n}</button>`).join('')}</div>`;
 for(const k of ['deal','dreig','sein'])f['t'+k]=()=>{ui.praat={soort:k,geef:[],vraag:[],naar:P.naar};teken()};
 if(P.soort==='sein'){if(!al)h+=`<p>Seinen gaan over iemand die bijna wint. Nu dreigt er niemand.</p>`;else{const heb=S.pol.sein.some(z=>z.p===p&&z.rd===S.rd);h+=`<p>${PN[al.q]} heeft ${aantalZegels(S,al.q)} zegels. ${heb?'Je hebt deze ronde al geseind.':'Wat laat je de anderen weten? Bluffen mag.'}</p>`;if(!heb){h+=`<div class="tegels">${B('kn',ic('kanniet')+'<small>Ik kan niet</small>','tk')}${B('ik',ic('ikdoe')+'<small>Ik doe het</small>','tk')}${over.filter(q=>q!==al.q).map(q=>B('jij'+q,ic('jij')+wie(q)+'<small>Doe jij het</small>','tk')).join('')}</div>`;const sein=(t,naar)=>()=>{const z={p,rd:S.rd,over:al.q,t,naar,waar:true};S.pol.sein.push(z);zegPol(S,{...z,van:p});stapelTerug=[];leeg();ui.bericht='Je sein staat.';bewaar();teken()};f.kn=sein('kanniet');f.ik=sein('ikdoe');over.forEach(q=>f['jij'+q]=sein('jij',q))}}
  return zet(W,h+`<div class="rij">${terugKnop}</div>`,f)}
 h+=`<div class="rij">${over.map(q=>`<button type="button" id="k-q${q}" class="spk" style="--c:${PC[q]};--ct:${PT[q]}" aria-pressed="${P.naar===q}">${PN[q]}</button>`).join('')}</div>`;over.forEach(q=>f['q'+q]=()=>{P.naar=q;P.vraag=P.vraag.filter(t=>t.q!==q);P.geef=P.geef.filter(t=>t.q!==q&&t.k!=='legers');teken()});
 if(P.kies){h+=`<p><b>${P.kop}</b></p><div class="rij">${B('kw','Toch niet')}</div>`;f.kw=()=>{P.kies=null;teken()};return zet(W,h,f)}
 if(P.naar!==undefined){const q=P.naar,kant=(naamk,l,ik)=>{const z=ik?p:q,ander=ik?q:p,id=ik?'g':'v',le=l.find(t=>t.k==='legers'),vr=l.find(t=>t.k==='vrede'),aa=l.find(t=>t.k==='aanval');
   const kn=(k,i,t,aan,uit=false)=>`<button type="button" id="k-${id}${k}" class="tk" aria-pressed="${!!aan}" ${uit?'disabled':''}>${i}<small>${t}</small></button>`;
   let s=`<h4>${naamk}</h4><div class="tegels">${ik?kn('k',ic('kaart'),'Kaart',l.some(t=>t.k==='kaart'),!(S.hand[p].includes(8)&&kanEffect(S,p,8,false))||P.soort==='dreig'):''}${ik&&P.soort==='deal'?kn('l',ic('legers'),le?'2 legers in '+kort(le.f):'2 legers',le,!(S.hand[p].includes(5)&&kanEffect(S,p,5,false))):''}${kn('h',ic('vrede'),vr&&vr.f!==undefined?'Vrede bij '+kort(vr.f):'Vrede hier',vr&&vr.f!==undefined)}${kn('o',ic('vriend'),'Vriend',vr&&vr.f===undefined)}${[0,1,2,3].filter(r=>r!==p&&r!==q).map(r=>kn('a'+r,ic('aanval')+`<i style="background:${PC[r]}"></i>`,'Val aan',aa&&aa.q===r)).join('')}</div>`;
   const zetT=(k,t)=>{const i=l.findIndex(x=>x.k===k);if(i>=0)l.splice(i,1);if(t)l.push(t)};
   f[id+'l']=()=>{if(le){zetT('legers');teken();return}P.kop=`Tik op een gebied van ${PN[q]}. Daar komen je 2 legers.`;P.kies=()=>van(S,q);P.gekozen=x=>{zetT('kaart');zetT('legers',{k:'legers',f:x});P.kies=null};teken()};f[id+'k']=()=>{zetT('legers');zetT('kaart',l.some(t=>t.k==='kaart')?null:{k:'kaart'});teken()};
   f[id+'o']=()=>{zetT('vrede',vr&&vr.f===undefined?null:{k:'vrede'});teken()};f[id+'h']=()=>{if(vr&&vr.f!==undefined){zetT('vrede');teken();return}P.kop='Tik op een gebied. De vrede geldt daar en in alles wat eraan grenst.';P.kies=()=>T.flatMap((t,i)=>[i,...t.n].some(n=>S.o[n]===z||S.o[n]===ander)?[i]:[]);P.gekozen=x=>{zetT('vrede',{k:'vrede',f:x});P.kies=null};teken()};
   [0,1,2,3].forEach(r=>f[id+'a'+r]=()=>{zetT('aanval',aa&&aa.q===r?null:{k:'aanval',q:r});teken()});return s};
  if(P.soort==='deal')h+=kant('Jij geeft',P.geef,true);h+=kant(P.soort==='deal'?`${PN[q]} geeft`:`${PN[q]} moet geven`,P.vraag,false);
  if(P.soort==='dreig'){h+=`<h4>Anders pak ik</h4><div class="rij">${B('straf',ic('dreig')+(P.straf===undefined||S.o[P.straf]!==q?'Kies een gebied':naam(P.straf)),'tkr')}</div>`;if(S.o[P.straf]!==q)P.straf=undefined;f.straf=()=>{P.kop=`Tik op een gebied van ${PN[q]} dat je kunt aanvallen.`;P.kies=()=>[...new Set(aanvallers(S,p).flatMap(x=>doelen(S,p,x)))].filter(n=>S.o[n]===q);P.gekozen=x=>{P.straf=x;P.kies=null};teken()}}
  const lang=P.lang!==false,later=[...P.geef,...P.vraag].some(t=>t.k==='vrede'||t.k==='aanval');if(later)h+=`<div class="rij">${B('lg',lang?'Geldt t/m volgende ronde':'Geldt alleen deze ronde')}</div>`;f.lg=()=>{P.lang=!lang;teken()};
  const v={van:p,naar:q,geef:P.geef,vraag:P.vraag,tot:Math.min(REGELS.rondes,S.rd+(lang?1:0)),...(P.soort==='dreig'?{straf:P.straf}:{})},goed=P.soort==='dreig'?P.vraag.length&&P.straf!==undefined:P.geef.length||P.vraag.length;
  if(goed)h+=zinnen(v);h+=`<div class="rij">${B('stuur',mens(q)?'Praat dit aan tafel af':op>=3?'Je hebt al 3 keer gevraagd':'Stuur','go',!goed||op>=3||mens(q))}${terugKnop}</div>`;
  f.stuur=()=>{S.pol.gevraagd={b:S.beurt,n:op+1};if(ONLINE.aan&&ONLINE.echt(q)){S.pol.wacht={rij:[],nu:{t:v.straf===undefined?'deal':'dreig',...v},fase:0};stapelTerug=[];leeg();bewaar();verder();return}const o=oordeel(S,v);stapelTerug=[];if(o.ja||!o.tegen)verwerk(S,v,o.ja,o);leeg();if(S.vraag&&S.vraag.p===p&&S.vraag.t==='beurt'){ui.praat={soort:P.soort,geef:[],vraag:[],naar:q,uitslag:{v,o}};bewaar();teken()}else{bewaar();verder()}}}
 else h+=`<p>${P.soort==='deal'?'Kies met wie je iets wilt afspreken.':'Kies wie je onder druk zet.'}</p>`;
 if(P.naar===undefined)h+=`<div class="rij">${terugKnop}</div>`;zet(W,h,f)};
const tekenDeals=()=>{const l=S.pol.deals.filter(d=>!d.uit&&d.tot>=S.rd);const br=S.pol.praat.filter(m=>(m.t==='breuk')&&m.b>=S.beurt-2);$('deals').hidden=!l.length&&!br.length;$('deals').innerHTML=br.map(zinnen).join('')+(l.length?`<h4>Wat nu is afgesproken</h4>`+l.map(d=>d.geef.length&&d.vraag.length?zinnen({t:'deal',van:d.a,naar:d.b,geef:d.geef,vraag:d.vraag}):`<div class="zin">${wie(d.geef.length?d.a:d.b)}${(d.geef.length?d.geef:d.vraag).map(tegel).join('')}<span class="pijl" aria-label="belooft dit aan">→</span>${wie(d.geef.length?d.b:d.a)}</div>`).join(''):'')};
// Wat de zin op tafel op de kaart laat zien
const praatKaart=rand=>{let q='';const m=S.pol.wacht&&S.pol.wacht.nu||ui.praat&&{geef:ui.praat.geef,vraag:ui.praat.vraag,straf:ui.praat.soort==='dreig'?ui.praat.straf:undefined};if(m&&m.geef){for(const t of m.geef)if(t.k==='legers')q+=rand(t.f,'#9fe0a8',12);for(const t of [...m.geef,...m.vraag])if(t.k==='vrede'&&t.f!==undefined){[t.f,...T[t.f].n].forEach(n=>q+=rand(n,'#9fe0a8',n===t.f?12:5));q+=`<g transform="translate(${PL[t.f].leg[0]} ${PL[t.f].leg[1]-42}) scale(2)">${PIC.vrede}</g>`}
  if(m.straf!==undefined)q+=rand(m.straf,'#ff7a4d',14)+`<g transform="translate(${PL[m.straf].leg[0]} ${PL[m.straf].leg[1]-42}) scale(2.2)">${PIC.dreig}</g>`}return q};
