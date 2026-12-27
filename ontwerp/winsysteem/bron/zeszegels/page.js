const CON=[[8,23,24,27,28,6],[7,21,22,25,26,5],[3,13,16,17,20],[4,14,15,18,19],[1,9,12,29,32],[2,10,11,30,31]],CN=['Noord','Zuid','Oost','West','Ochtendpoort','Avondpoort'],CC=['#8a6fc4','#c2703d','#d6a51f','#4b8f5a','#d0607a','#3f86b5'];
const COF={};CON.forEach((c,i)=>c.forEach(f=>COF[f]=i));
const RT=[13,17,29,25,7,26,30,18,14,4,15,19,31,27,8,28,32,20,16,3];
Object.assign(IC,{stad:IC.bouw,missie:`<path d="M-15 17V-13L-5-17V13ZM-5-17L5-13V17L-5 13ZM5-13L15-17V13L5 17Z" fill="#fff" ${S}/><path d="M-1-5l7 7m0-7l-7 7" stroke="#c2281a" stroke-width="3.500" stroke-linecap="round"/>`,
cont:`<rect x="-15" y="-15" width="30" height="30" rx="6" fill="#fff" ${S}/><g fill="#10282c"><circle cx="-7" cy="-7" r="3"/><circle cx="7" cy="-7" r="3"/><circle cx="-7" r="3"/><circle cx="7" r="3"/><circle cx="-7" cy="7" r="3"/><circle cx="7" cy="7" r="3"/></g>`,
karavaan:`<path d="M-17 7V-3Q-17-15 0-15Q17-15 17-3V7Z" fill="#fff" ${S}/><path d="M-6-14V6M6-14V6" ${S}/><circle cx="-9" cy="11" r="6" fill="#f4bd3a" ${S}/><circle cx="9" cy="11" r="6" fill="#f4bd3a" ${S}/>`,
draak:`<path d="M-3 17Q-12 8-4 1Q-20 4-20-13Q-10-13-5-6Q-6-17 5-17L17-9L9-5Q11 0 6 3Q14 8 3 17Q6 9 1 8Q-3 11-3 17Z" fill="#e2553d" ${S}/><circle cx="7" cy="-11" r="2" fill="#10282c"/>`,
wonder:`<path d="M-17 16H17L11 6H-11ZM-10 6H10L6-4H-6ZM-5-4H5L0-18Z" fill="#f4bd3a" ${S}/>`,
brug:`<path d="M-20 10V0Q0-18 20 0V10H12Q12-2 0-2Q-12-2-12 10Z" fill="#fff" ${S}/>`,
binnenland:`<path d="M0-18L15-12V0Q15 12 0 18Q-15 12-15 0V-12Z" fill="#fff" ${S}/><path d="M-6 0l5 5 8-10" fill="none" ${S}/>`,
vol:huis(-9,-7,.6)+huis(9,-7,.6)+huis(-9,10,.6)+huis(9,10,.6),reiziger:IC.reis,terr:IC.graan,varia:IC.vraag});
const FREE={C:3,D:0,M:1,F:1,2:2,3:3,W:0},is=t=>T.flatMap((x,i)=>x.t===t?[i]:[]),FARM=is('F'),MNT=is('M'),WG=is('W'),RING=[1,2,5,6,9,10,11,12];
const TER={graan:['Boerderijen',FARM,3,'De meeste boerderijen, minstens 3.'],berg:['Bergen',MNT,2,'De meeste bergen, minstens 2.'],ring:['Rond de hoofdstad',RING,3,'De meeste gebieden rond de hoofdstad, minstens 3.']};
const G={o:Array(33).fill(-1),c:Array(33).fill(0),mi:[],co:0,te:'graan',va:'karavaan',kar:13,dr:9,wo:9,h:{},rd:1,deck:[],vol:null};
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const cnt=(p,l)=>l.filter(f=>G.o[f]===p).length,mijn=p=>T.flatMap((_,i)=>G.o[i]===p?[i]:[]);
const groups=p=>{const s=new Set(mijn(p)),out=[];while(s.size){const q=[[...s][0]];s.delete(q[0]);for(const x of q)for(const n of T[x].n)if(s.delete(n))q.push(n);out.push(q)}return out};
const sum=a=>a.reduce((x,y)=>x+y,0),mx=a=>Math.max(0,...a);
const VA={ // naam, regel, minimum, telling, welke gebieden oplichten, verhaal, eenheid
karavaan:['Karavaan','Bezit het gebied waar de karavaan staat. Elke ronde loopt hij 3 gebieden verder langs de rand van het eiland.',1,p=>+(G.o[G.kar]===p),()=>[G.kar],'Je ziet precies waar hij heen gaat, dus je kunt hem opwachten.'],
draak:['Draak','De meeste gebieden naast de draak, minstens 2. Elke ronde vliegt hij naar het gebied op een nieuw gebiedskaartje.',2,p=>cnt(p,T[G.dr].n),()=>T[G.dr].n,'Omsingel hem. Het gebied waar hij zelf zit telt niet.'],
wonder:['Wonder','Wie als eerste 4 mana betaalt, zet het wonder in een eigen gebied. Wie dat gebied heeft, heeft het zegel.',1,p=>+(G.o[G.wo]===p),()=>[G.wo],'Jij kiest de plek. Goed voor bouwers met mana.'],
reiziger:['Reiziger','Bezit iets in de meeste continenten, minstens 4.',4,p=>new Set(mijn(p).filter(f=>f).map(f=>COF[f])).size,()=>[],'Beloont wie overal een voet tussen de deur heeft.'],
brug:['Brug','Verbind Noord met Zuid, of Oost met West, met alleen eigen gebieden. De langste brug telt. Door wormgaten mag ook.',1,p=>mx(groups(p).filter(g=>[[0,1],[2,3]].some(([a,b])=>g.some(f=>COF[f]===a)&&g.some(f=>COF[f]===b))).map(g=>g.length)),()=>[],'De moeilijkste van de tien, en één gebied breekt hem al.'],
binnenland:['Binnenland','De meeste veilige gebieden, minstens 2. Een gebied is veilig als er geen andere speler naast zit.',2,p=>mijn(p).filter(f=>T[f].n.every(n=>G.o[n]===p||G.o[n]<0)).length,()=>[],'Beloont verdedigen en een nette grens.'],
vol:['Volgebouwd','De meeste gebieden waar geen stad meer bij past, minstens 2.',2,p=>mijn(p).filter(f=>FREE[T[f].t]&&G.c[f]>=FREE[T[f].t]).length,()=>[],'Kleine gebieden zijn hier opeens handig.'],
toren:['Hoge toren','De meeste steden in één gebied, minstens 2.',2,p=>mx(mijn(p).map(f=>G.c[f])),()=>[],'Alles op één plek. Maar dan is een bom extra eng.'],
keten:['Lange weg','De langste rij gebieden aan elkaar, minstens 6.',6,p=>mx(groups(p).map(g=>g.length)),()=>[],'Eén slimme aanval in het midden knipt hem doormidden.'],
poort:['Poortwachter','De meeste wormgaten, minstens 2.',2,p=>cnt(p,WG),()=>WG,'Er zitten barbaren op, dus je moet er echt voor vechten.']};
const CAT=['kroon','stad','missie','cont','terr','varia'],DR=CAT.slice(2),NM={kroon:'Hoofdstad',stad:'Steden',missie:'Missie',cont:'Continent',terr:'Terrein',varia:'Varia'};
const info=k=>({kroon:()=>['Hoofdstad','Bezit de hoofdstad. Dit zegel verandert nooit.',1,p=>+(G.o[0]===p),[0]],stad:()=>['Meeste steden','De meeste steden, minstens 2. Dit zegel verandert nooit.',2,p=>sum(mijn(p).map(f=>G.c[f])),T.flatMap((_,i)=>G.c[i]?[i]:[])],
missie:()=>['Missiegebieden',`Bezit 2 van deze 3 gebieden: ${G.mi.join(', ')}.`,2,p=>cnt(p,G.mi),G.mi],cont:()=>[`Continent: ${CN[G.co]}`,`Je gooide ${G.co+1}. De meeste gebieden in ${CN[G.co]}, minstens 3.`,3,p=>cnt(p,CON[G.co]),CON[G.co]],
terr:()=>{const t=TER[G.te];return [`Terrein: ${t[0]}`,t[3],t[2],p=>cnt(p,t[1]),t[1]]},varia:()=>{const v=VA[G.va];return [`Varia: ${v[0]}`,v[1],v[2],v[3],v[4]()]}}[k]());
const icon=k=>k==='terr'?G.te:k==='varia'?G.va:k;
const wie=k=>{const i=info(k),n=[0,1,2,3].map(i[3]),m=Math.max(...n),h=G.h[k];if(m<i[2])return -1;if(h>=0&&n[h]===m)return h;return n.filter(x=>x===m).length===1?n.indexOf(m):-1};
const hou=()=>CAT.forEach(k=>G.h[k]=wie(k));
const nieuw=k=>{G.h[k]=-1;if(k==='missie'){for(let i=0;i<40;i++){const c=[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,3);G.mi=c.map(x=>pick(CON[x]));if([0,1,2,3].every(p=>cnt(p,G.mi)<2))break}G.mi.sort((a,b)=>a-b)}
 if(k==='cont'){const o=G.co;while(G.co===o)G.co=R(6)}
 if(k==='terr'){const o=G.te;while(G.te===o)G.te=pick(Object.keys(TER))}
 if(k==='varia'){if(!G.deck.length)G.deck=Object.keys(VA).filter(v=>v!==G.va).sort(()=>Math.random()-.5);G.va=G.deck.pop();G.kar=pick(RT);G.dr=pick(T.flatMap((t,i)=>i&&t.n.length>4?[i]:[]));G.wo=pick(T.flatMap((t,i)=>i&&G.o[i]>=0?[i]:[]))}};
const stand0=()=>{const pr=[1,0,2,3];G.o.fill(-1);G.c.fill(0);[[9,17,21,25,13],[10,18,22,26,4],[11,19,23,27,15],[12,20,24,28,16]].forEach((l,p)=>l.forEach(f=>G.o[f]=p));
 [0,1,2,3,5,6,7,8,14,29,30,31,32].forEach(f=>{if(Math.random()<.75){const b=[...new Set(T[f].n.map(n=>G.o[n]).filter(x=>x>=0))];if(b.length)G.o[f]=pick(b)}});
 [0,1,2,3].forEach(p=>{for(let i=0,n=1+R(3);i<n;i++){const l=mijn(p).filter(f=>G.c[f]<FREE[T[f].t]);if(l.length)G.c[pick(l)]++}});CAT.forEach(k=>G.h[k]=-1)};
const V={missie:['mi'],cont:['co'],terr:['te'],varia:['va','kar','dr','wo']};
const straks=()=>{if(G.rd>7){G.nx=null;return}const k=DR[(G.rd-1)%4],h=G.h[k],oud={},ni={};V[k].forEach(x=>oud[x]=G[x]);nieuw(k);const t={missie:()=>`gebieden ${G.mi.join(', ')}`,cont:()=>`continent ${G.co+1}, ${CN[G.co]}`,terr:()=>`terrein ${TER[G.te][0].toLowerCase()}`,varia:()=>`variakaart ${VA[G.va][0]}`}[k]();V[k].forEach(x=>{ni[x]=G[x];G[x]=oud[x]});G.h[k]=h;G.nx={k,ni,t}};
let act='missie',tool=0;
const tegel=(i,fill,sw=4)=>`<path d="${T[i].d}" fill="${fill}" stroke="#0f3f47" stroke-width="${sw}" stroke-linejoin="round"/><path d="${T[i].l}" stroke="#0f3f47" stroke-width="2" opacity=".28" fill="none"/>`;
const teken=i=>{const t=T[i];return t.t==='C'?'':t.t==='W'?poort(t.x,t.y,1.4):''};
const huizen=()=>T.map((t,i)=>{let g='';const vrij=t.t==='F'||t.t==='M'?[t.c[1]]:t.c;for(let j=0;j<G.c[i];j++){const [x,y]=vrij[j]||[t.x,t.y];g+=huis(x,y,1.35)}return g}).join('');
const grond=(l=T.map((_,i)=>i))=>l.map(i=>{const t=T[i],[x,y]=t.c[0]||[t.x,t.y];return t.t==='F'?`<g transform="translate(${x} ${y}) scale(1.150)">${IC.graan}</g>`:t.t==='M'?`<g transform="translate(${x} ${y}) scale(1.150)">${IC.berg}</g>`:t.t==='D'?`<g transform="translate(${t.x} ${t.y}) scale(1.150)">${IC.zand}</g>`:''}).join('');
const nummers=()=>T.map((t,i)=>{if(!i)return '';const [x,y]=t.c.at(-1)||[t.x+44,t.y];return `<text x="${x}" y="${y+(t.t==='W'?47:44)}" text-anchor="middle" font-size="${G.mi.includes(i)?40:27}" font-weight="800" fill="#10282c" stroke="#fff" stroke-width="7" paint-order="stroke">${i}</text>`}).join('');
const teken2=()=>{const i=info(act);let g=T.map((t,j)=>`<g data-i="${j}"${i[4].length&&!i[4].includes(j)?' opacity=".55"':''}>${tegel(j,G.o[j]>=0?mix(PC[G.o[j]],.42):j?'#dfe8e4':'#f6dc93')}</g>`).join('');
 g+='<g pointer-events="none">'+i[4].map(j=>`<path d="${T[j].d}" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="${T[j].d}" fill="none" stroke="#10282c" stroke-width="4" stroke-linejoin="round"/>`).join('')+grond()+T.map((_,j)=>teken(j)).join('')+kroon(0,-34,1.3)+huizen()+(act==='missie'?nummers():'');
 if(act==='varia'){const pw={karavaan:G.kar,draak:G.dr,wonder:G.wo}[G.va];if(pw!==undefined){const t=T[pw];g+=`<circle cx="${t.x}" cy="${t.y}" r="46" fill="#fff" stroke="#10282c" stroke-width="5"/><g transform="translate(${t.x} ${t.y}) scale(1.900)">${IC[G.va]}</g>`}}
 $('kaart').innerHTML=g+'</g>'};
const kal=()=>{$('kal').innerHTML=[1,2,3,4,5,6,7,8].map(r=>`<div class="${r===G.rd?'nu':''}"><b>${r}</b>${r===1?'<span>alle zes</span>':seal(DR[(r-2)%4])+`<span>${NM[DR[(r-2)%4]]}</span>`}</div>`).join('')};
const show=()=>{const i=info(act),w=wie(act);teken2();$('zr').innerHTML=CAT.map(k=>{const p=wie(k);return `<button type="button" data-k="${k}" aria-pressed="${k===act}">${seal(icon(k),p)}<b>${NM[k]}</b><span>${p<0?'niemand':PN[p]}</span></button>`}).join('');
 $('zn').textContent=i[0];$('zt').textContent=i[1];const n=[0,1,2,3].map(i[3]);
 $('stand').innerHTML=`<div class="four">${n.map((x,p)=>`<div style="background:${mix(PC[p],w===p?0:.45)}">${PN[p]}<span class="gt">${['karavaan','wonder'].includes(act==='varia'?G.va:'')||act==='kroon'?(x?'ja':'nee'):x}</span>${w===p?'heeft het zegel':'&nbsp;'}</div>`).join('')}</div>`;
 const b=$('gooi');b.hidden=!DR.includes(act);b.textContent={missie:'Draai 3 nieuwe gebieden om',cont:'Gooi een ander continent',terr:'Gooi een ander terrein',varia:'Draai een andere variakaart om'}[act]||'';
 $('rn').textContent=`Ronde ${G.rd}`;$('rt').textContent=G.rd===1?`Alle zes zegels liggen klaar. Volgende ronde: ${G.nx.t}.`:`Nieuw deze ronde: ${NM[DR[(G.rd-2)%4]]}. ${G.nx?`Ligt al klaar voor volgende ronde: ${G.nx.t}.`:'Dit is de laatste ronde.'}`;$('vr').textContent=G.rd<8?'Volgende ronde':'Opnieuw';kal();
 document.querySelectorAll('#tools button').forEach((b,j)=>b.setAttribute('aria-pressed',j===tool))};
$('tools').innerHTML=[...PN.map((n,p)=>`<button type="button" style="--c:${PC[p]}"><i></i>${n}</button>`),'<button type="button" style="--c:#dfe8e4"><i></i>Leeg</button>','<button type="button" style="--c:#fff">Stad erbij</button>'].join('');
document.querySelectorAll('#tools button').forEach((b,j)=>b.addEventListener('click',()=>{tool=j;show()}));
$('zr').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){act=b.dataset.k;show();$('zr').querySelector(`[data-k=${act}]`).focus({preventScroll:true})}});
$('kaart').addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(!g)return;const i=+g.dataset.i;if(tool===5){const m=FREE[T[i].t];if(m&&G.o[i]>=0)G.c[i]=(G.c[i]+1)%(m+1)}else{G.o[i]=tool===4?-1:tool;if(tool===4)G.c[i]=0}hou();show()});
$('gooi').addEventListener('click',()=>{nieuw(act);hou();show()});
$('hu').addEventListener('click',()=>{stand0();hou();show()});
$('vr').addEventListener('click',()=>{if(G.rd===8){G.rd=1;stand0();DR.forEach(nieuw);straks();act='missie'}else{G.rd++;const k=DR[(G.rd-2)%4];if(G.va==='karavaan')G.kar=RT[(RT.indexOf(G.kar)+3)%20];if(G.va==='draak'){const o=G.dr;while(G.dr===o)G.dr=1+R(32)}Object.assign(G,G.nx.ni);G.h[k]=-1;straks();act=k}hou();show()});
stand0();DR.forEach(nieuw);straks();hou();
$('hs').innerHTML=CAT.map((k,i)=>`<div>${seal(k,[3,0,1,2,-1,-1][i])}${NM[k]}</div>`).join('');
$('cat').innerHTML=[['kroon','Hoofdstad','Vast','Bezit de hoofdstad. Iedereen weet dus altijd waar het gevaarlijk is.'],['stad','Steden','Vast','De meeste steden, minstens 2. Je kunt hem halen zonder iemand aan te vallen.'],['missie','Missiegebieden','Draait','Draai 3 gebiedskaartjes om, uit 3 verschillende continenten. Bezit 2 van de 3. Heeft iemand er al 2, dan draai je nieuwe om.'],['cont','Continent','Draait','Gooi 1 dobbelsteen. De meeste gebieden in dat continent, minstens 3.'],['terr','Terrein','Draait','Gooi 1 dobbelsteen. Bij 1 of 2 boerderijen, bij 3 of 4 bergen, bij 5 of 6 de gebieden rond de hoofdstad. Gooi opnieuw als het hetzelfde blijft. De woestijn heb ik weggelaten.'],['varia','Varia','Draait','Draai een variakaart om. Dat kan van alles zijn: een draak, een karavaan of een brug over de hele kaart.']].map(([k,n,s,t])=>`<div>${seal(k)}<div><h3>${n} <span class="top">${s}</span></h3><p>${t}</p>${keuze('c-'+k,[['ja','Goed'],['nee','Anders']])}</div></div>`).join('');
$('con').innerHTML=T.map((t,i)=>tegel(i,i?mix(CC[COF[i]],.35):'#f4bd3a')).join('')+T.flatMap((t,i)=>i?t.n.filter(n=>n>i&&n&&COF[n]!==COF[i]&&!(t.t==='W'&&T[n].t==='W')).map(n=>[i,n]):[]).map(([a,b])=>{const pt=d=>new Set(d.replace(/[MLZ]/g,' ').trim().split(/\s+/)),A=pt(T[a].d),B=pt(T[b].d);const l=[...A].filter(x=>B.has(x));return l.length<2?'':(()=>{const q=T[a].d.replace(/[MZ]/g,'').split('L'),s=[];q.forEach((x,i)=>{const y=q[(i+1)%q.length];if(B.has(x)&&B.has(y))s.push(`M${x}L${y}`)});return `<path d="${s.join('')}" stroke="#10282c" stroke-width="13" stroke-linecap="round" fill="none"/>`})()}).join('')+kroon(0,0,1.8)+grond()+T.map((_,i)=>teken(i)).join('')+CON.map((c,i)=>{const [x,y]=[[0,-165],[0,205],[435,0],[-435,0],[245,20],[-245,20]][i];return `<g><circle cx="${x}" cy="${y}" r="38" fill="#fff" stroke="#10282c" stroke-width="5"/><text x="${x}" y="${y+17}" text-anchor="middle" font-size="50" font-weight="800" fill="#10282c">${i+1}</text></g>`}).join('');
$('con').insertAdjacentHTML('afterend','');
const vb={karavaan:{b:[17],p:17,r:RT},draak:{b:[9,1,21],p:9,h:[0,1,5,13,17,21,29],s:'draak'},wonder:{b:[13],p:13},reiziger:{b:[9,29,21,24]},brug:{b:[8,6,0,5,7]},binnenland:{b:[17,13,3,9,25,21,29],h:[17,13,3]},vol:{b:[17,3,21],c:{17:1,3:1,21:2}},toren:{b:[9,17],c:{9:3}},keten:{b:[9,13,17,1,29,21]},poort:{b:[29,31],h:[29,30,31,32]}};
const mini=k=>{const v=vb[k];let g=T.map((t,i)=>tegel(i,v.b.includes(i)?mix(PC[0],.1):(v.h||[]).includes(i)?'#f4bd3a':'#dfe8e4')).join('');
 if(k==='reiziger'||k==='brug')g=T.map((t,i)=>tegel(i,v.b.includes(i)?mix(PC[0],.1):i?mix(CC[COF[i]],.62):'#dfe8e4')).join('');
 if(k==='karavaan')g+=`<path d="M${RT.map(f=>T[f].x+' '+T[f].y).join('L')}Z" fill="none" stroke="#c2703d" stroke-width="9" stroke-dasharray="4 20" stroke-linecap="round"/>`;
 g+=kroon(0,0,1.8)+T.map((_,i)=>teken(i)).join('');Object.entries(v.c||{}).forEach(([f,n])=>{const l=T[f].t==='F'||T[f].t==='M'?[T[f].c[1]]:T[f].c;for(let j=0;j<n;j++)g+=huis(l[j][0],l[j][1],2)});
 if(k==='vol')g+=grond([17,3]);
 if(v.p){const t=T[v.p];g+=`<g transform="translate(${t.x} ${t.y}) scale(3)">${IC[k]}</g>`}return g};
$('vk').innerHTML=Object.entries(VA).map(([k,v])=>`<div><svg class="im" viewBox="-552 -410 1104 820" role="img" aria-label="Voorbeeld van ${v[0]}">${mini(k)}</svg><h3>${v[0]}</h3><p>${v[1]}</p><p class="small">${v[5]}</p>${keuze('v-'+k,[['ja','Houden'],['nee','Nee']])}</div>`).join('');
$('wild').innerHTML=[['vrienden','Bondgenoten','Iedereen wijst tegelijk een speler aan. Wijzen twee spelers naar elkaar, dan hebben ze deze ronde allebei het zegel.','Het enige zegel dat je kunt delen. Geeft veel gepraat aan tafel.'],['bod','Blind bod','Iedereen stopt tegelijk mana in zijn vuist. De hoogste krijgt het zegel, en iedereen is zijn mana kwijt.','Omdat je tegelijk biedt, heeft de laatste speler hier geen voordeel.'],['ambassade','Verre ambassade','De meeste steden in continenten waar je niet begon, minstens 1.','Bouwen en avontuur tegelijk.'],['buurman','Goede buur','Jouw land raakt aan alle drie de andere spelers. Wie de meeste grenzen heeft, krijgt hem.','Spannend, want iedereen kan je aanvallen.'],['klein','Klein maar fijn','De minste gebieden, maar wel minstens 3 steden.','Helpt wie achterstaat, zonder dat niets doen loont.'],['vloek','De vloek','Dit zegel telt als min 1. Verover een gebied van iemand zonder vloek, en je geeft hem door.','Heel gemeen. Je wilt hem kwijt voor je tweede beurt.']].map(([k,n,t,w])=>`<div><div><b>${n}</b><p>${t}</p><p class="why">${w}</p></div>${keuze('i-'+k,[['ja','Wil ik erbij']])}</div>`).join('');
show();
