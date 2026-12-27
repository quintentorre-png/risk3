const S='stroke="#10282c" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"';
const IC={kroon:kroon(0,0,.95),ring:`<circle r="17" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="9 4.350"/>${kroon(0,0,.5)}`,
reis:`<path d="M-9-19H9V-2L19 8V17H-9Z" fill="#fff" ${S}/><path d="M-9 9H19" ${S}/>`,
bouw:huis(-8,3,.9)+huis(9,6,.75),toren:`<path d="M-10 18V-10H-14V-19H-7V-15H-3V-19H3V-15H7V-19H14V-10H10V18Z" fill="#fff" ${S}/><path d="M-3 18V8a3 3 0 0 1 6 0V18" fill="#10282c"/>`,
dorp:huis(-11,-5,.6)+huis(11,-5,.6)+huis(0,11,.6),
graan:`<path d="M0 19V-4M0-20q7 7 0 15q-7-8 0-15M-2 4q-11 0-12-11q11 0 12 11M2 4q11 0 12-11q-11 0-12 11" fill="#f4bd3a" ${S}/>`,
berg:`<path d="M-21 14L-6-15L3 1L9-7L21 14Z" fill="#fff" ${S}/><path d="M-11-5l4 4 5-3" fill="none" ${S}/>`,
zand:`<circle cx="9" cy="-9" r="6" fill="#fff" ${S}/><path d="M-21 14Q-9-8 1 6Q9-7 21 14Z" fill="#f4bd3a" ${S}/>`,
mana:ruit(0,0,1.25),poort:poort(0,0,1.1),
keten:`<g fill="none" stroke="#10282c" stroke-width="9"><rect x="-20" y="-7" width="20" height="14" rx="7"/><rect x="0" y="-7" width="20" height="14" rx="7"/></g><g fill="none" stroke="#fff" stroke-width="4.500"><rect x="-20" y="-7" width="20" height="14" rx="7"/><rect x="0" y="-7" width="20" height="14" rx="7"/></g><path d="M-6 0H6" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`,
vraag:'<text y="12" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Alegreya Sans,sans-serif">?</text>'};
const sealg=(i,p)=>`<path d="${Array.from({length:24},(_,j)=>{const a=j/24*6.283,r=j%2?31:27;return(j?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('')}Z" fill="${p<0?'#48686d':PC[p]}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>${IC[i]}`;
const seal=(i,p=-1)=>`<svg viewBox="-34 -34 68 68" aria-hidden="true">${sealg(i,p)}</svg>`;
/*MAP*/
const board=s=>`<div class="board"><svg id="m-${s.id}" viewBox="-546 -402 1092 804" role="img" aria-label="Speelmoment"></svg><div class="c"><div id="u-${s.id}"></div><p class="cap" id="c-${s.id}" aria-live="polite"></p><div class="f"><button id="b-${s.id}" type="button">Terug</button><button id="n-${s.id}" type="button" class="go">Volgende</button><span id="k-${s.id}"></span></div></div></div>`;
const keuze=(id,a)=>`<div class="f">${a.map(([v,t])=>`<button type="button" id="v-${id}-${v}" data-s="${id}" data-v="${v}" aria-pressed="false" disabled>${t}</button>`).join('')}</div>`;
const bars=(v,l,mx,hot=-1,o=-1)=>`<div class="bars" style="grid-template-columns:repeat(${v.length},minmax(0,1fr))">${v.map((x,i)=>`<div class="${i===hot?'hot':i===o?'o':''}"><b>${x}%</b><i><u style="height:${x/mx*100}%"></u></i>${l[i]}</div>`).join('')}</div>`;
const tri=(p,s,d)=>`<div><h4>Zegels per plek in de ronde</h4>${bars(p,[1,2,3,4],45)}</div><div><h4>Welke stijl wint?</h4>${bars(s,['Ver','Bou','Lnd','Man'],45)}</div><div><h4>Klaar in ronde</h4>${bars(d,['3-5','6-8','Telling'],70,-1,2)}</div>`;
const pn=(...l)=>`<div class="pn">${l.map(([i,p,a,b])=>`<div>${seal(i,p)}<span><b>${a}</b>${b}</span></div>`).join('')}</div>`;
const four=l=>`<div class="four">${l.map((x,p)=>`<div style="background:${mix(PC[p],.3)}">${x[0]?seal(x[0]):''}${PN[p]}<span>${x[1]}</span></div>`).join('')}</div>`;
const load=(a,own)=>`<div class="pn"><div>${seal('poort',own)}</div><div style="display:grid;gap:2px">${a.map(([p,n])=>`<div class="st" style="align-items:center"><b style="width:56px">${PN[p]}</b>${[0,1,2,3,4].map(i=>`<i style="${i<n?`background:${PC[p]};border-color:#fff`:''}"></i>`).join('')}</div>`).join('')}</div></div>`;

const ZL=['kroon','ring','zand','berg','graan','poort'],ZN2={kroon:'Kroon',ring:'Ring',zand:'Zand',berg:'Berg',graan:'Graan',poort:'Poort'};
const ZF={kroon:[[0],1],ring:[[1,2,5,6,9,10,11,12],3],zand:[[1,2,5,6],2],berg:[[3,4,7,8],2],graan:[[17,18,19,20,25,26,27,28],3],poort:[[29,30,31,32],2]};
const wie=(o,z)=>{const n=[0,1,2,3].map(p=>ZF[z][0].filter(f=>o[f]===p).length),m=Math.max(...n);return m>=ZF[z][1]&&n.filter(x=>x===m).length===1?n.indexOf(m):-1};
const rij=o=>`<div class="seals" style="grid-template-columns:repeat(6,minmax(0,1fr))">${ZL.map(z=>{const p=wie(o,z);return `<div>${seal(z,p)}${ZN2[z]}<br>${p<0?'niemand':PN[p]}</div>`}).join('')}</div>`;
const SC={id:'afpak',base:{...B0,0:3,5:0,6:2},mana:[],st:[
{t:'Ronde 6. Blauw heeft 2 zegels: Ring en Zand. Roze heeft er nog geen één.',h:[1,5,9]},
{t:'Eerste beurt van Blauw. Blauw verovert de hoofdstad en heeft nu 3 zegels. Nog niet gewonnen: iedereen krijgt eerst een beurt.',ar:[[9,0,1]],o:{0:0}},
{t:'Roze verovert een woestijn van Blauw. Daardoor gaan de Ring en het Zand allebei naar Roze.',ar:[[10,5,1]],o:{5:1},h:[2,10]},
{t:'Tweede beurt van Blauw. Blauw kijkt: nog 1 zegel. Blauw krijgt 1 bonus en wint niet. Roze krijgt straks 2 bonussen.',h:[0]},
{t:'Ronde 7. Roze verovert in de eerste beurt een berg en heeft nu 3 zegels.',ar:[[5,7,1]],o:{7:1},h:[2,4,5,10]},
{t:'Blauw valt de woestijn aan en verliest. Groen en Oranje kunnen er ook niet tussen komen.',ar:[[9,5,0]],h:[2,4,7,10]},
{t:'Tweede beurt van Roze. Roze kijkt: nog steeds 3 zegels. Roze wint, na een slechte start.',h:[2,4,5,7,10],fl:[5,1],win:1}]};
$('hs').innerHTML=['kroon','ring','zand','berg','graan','poort','bouw','keten'].map((z,i)=>`<div>${seal(z,[0,1,2,3,-1,1,0,2][i])}</div>`).join('');
$('b1').innerHTML=board(SC);
$('e1').innerHTML=bars([17,24,28,31],['1e','2e','3e','4e'],45,3);$('e2').innerHTML=bars([20,24,29,27],['1e','2e','3e','4e'],45);
const kz=[['ja','Deze wil ik'],['mis','Misschien'],['nee','Nee']];
$('kol').innerHTML=[['afpak','Afpakken','jouw idee',1,'Een zegel is van jou zolang je de meeste hebt. 3 tegelijk is winnen.',['Na een slechte start kun je nog winnen.','Bijna elke beurt valt er iets te pakken of te verdedigen.','Je bonus is meteen iets waard.'],['Je moet elke ronde opnieuw tellen.','Drie spelers kunnen samen de koploper tegenhouden.']],
['vast','Tussenvorm','twee keer is vast',0,'Afpakbaar, maar heb je hetzelfde zegel twee rondes achter elkaar, dan is het voor altijd van jou.',['Je bouwt iets op dat blijft.','Er wordt nog steeds veel afgepakt.'],['Wie vroeg voor staat, blijft vaker voor.','Meer te onthouden: wat had ik vorige ronde?']],
['verdien','Houden','mijn vorige voorstel',0,'Houd een zegel één rondje vast en het is voor altijd van jou. Met 3 zegels moet je nog de hoofdstad houden.',['Je raakt nooit meer kwijt wat je verdiend hebt.','Weinig tellen.'],['Een slechte start haal je moeilijk in.','Een verdiend zegel ligt stil: niemand hoeft er nog iets mee.']]]
.map(([id,n,s,t,r,a,b])=>`<div><h3>${n}${t?' <span class="top">mijn keuze</span>':''}</h3><p class="small">${s}</p><p><b>${r}</b></p><h4>Voor</h4><ul class="v">${a.map(x=>`<li>${x}</li>`).join('')}</ul><h4>Tegen</h4><ul class="t">${b.map(x=>`<li>${x}</li>`).join('')}</ul>${keuze('w-'+id,kz)}</div>`).join('');
$('tb').innerHTML=[['Wie na ronde 4 de meeste zegels had, won in','38%','53%','57%'],['Zo vaak pakt iemand een zegel, per ronde','3,6 keer','3,2 keer','1,5 keer'],['Klaar vóór ronde 6','nooit','nooit','15%'],['Klaar in ronde 6, 7 of 8','71%','75%','48%'],['Na ronde 8 nog niet klaar','29%','25%','36%']].map(r=>`<tr><th>${r[0]}</th>${['Afpakken','Tussenvorm','Houden'].map((l,i)=>`<td data-l="${l}">${i?r[i+1]:`<b>${r[1]}</b>`}</td>`).join('')}</tr>`).join('');
$('k1').innerHTML=keuze('b-mana',kz);$('k2').innerHTML=keuze('b-kracht',kz);
$('kr').innerHTML=[['kroon','Kroon','Zet 2 legers in de hoofdstad.'],['ring','Ring','Je hebt 5 beweging extra.'],['reis','Reis','Zet 2 van je legers meteen in een ander gebied van jou.'],['bouw','Bouw','Je volgende stad geeft 2 legers extra.'],['toren','Toren','Kies één gebied. Daar kan deze ronde geen bom vallen.'],['dorp','Dorp','Zet bij 2 van je steden 1 leger.'],['graan','Graan','Zet op 2 van je boerderijen 1 leger.'],['berg','Berg','Zet 2 legers op één van je bergen.'],['zand','Zand','Doe één gratis aanval met hooguit 3 legers.'],['mana','Mana','Je krijgt 2 mana.'],['poort','Poort','Loop één keer gratis door een wormgat.'],['keten','Keten','Trek 1 kaart en leg er 1 weg.']].map(([i,n,t])=>`<div>${seal(i)}<div><b>${n}</b>${t}</div></div>`).join('');
[SC].forEach(s=>{let k=0;const show=()=>{const e=s.st[k];$('m-'+s.id).innerHTML=map(s,k);$('u-'+s.id).innerHTML=rij(state(s,k));$('c-'+s.id).textContent=e.t;$('k-'+s.id).textContent=`${k+1} van ${s.st.length}`;$('b-'+s.id).disabled=!k;$('n-'+s.id).textContent=k===s.st.length-1?'Opnieuw':'Volgende'};
 $('n-'+s.id).addEventListener('click',()=>{k=(k+1)%s.st.length;show()});$('b-'+s.id).addEventListener('click',()=>{if(k)k--;show()});show()});
