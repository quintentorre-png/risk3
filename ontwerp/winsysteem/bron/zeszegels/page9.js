const CON=[[8,23,24,27,28,6],[7,21,22,25,26,5],[3,13,16,17,20],[4,14,15,18,19],[1,9,12,29,32],[2,10,11,30,31]],CN=['Noord','Zuid','Oost','West','Midden-oost','Midden-west'],CC=['#8a6fc4','#c2703d','#d6a51f','#4b8f5a','#d0607a','#3f86b5'];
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
Object.assign(IC,{holy:`<path d="M0-19V-9M-5-14H5" ${S}/><path d="M-16 16V0L0-10L16 0V16H5V8a5 5 0 0 0-10 0V16Z" fill="#fff" ${S}/>`,hs:kroon(0,-6,.75)+`<path d="M-14 17V10H14V17Z" fill="#f4bd3a" ${S}/>`,land:`<path d="M-9-17L0-12L9-17L18-12V-1L9 4L0-1L-9 4L-18-1V-12Z" fill="#fff" ${S}/><path d="M-9 4L0-1L9 4V14L0 19L-9 14Z" fill="#f4bd3a" ${S}/><path d="M0-12V-1" ${S}/>`,dicht:IC.vraag});
const G={o:Array(33).fill(-1),c:Array(33).fill(0),hl:[0,1],h2:[13,14],h:{},rd:1,set:[]};
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const cnt=(p,l)=>l.filter(f=>G.o[f]===p).length,mijn=p=>T.flatMap((_,i)=>G.o[i]===p?[i]:[]);
const groups=p=>{const s=new Set(mijn(p)),out=[];while(s.size){const q=[[...s][0]];s.delete(q[0]);for(const x of q)for(const n of T[x].n)if(s.delete(n))q.push(n);out.push(q)}return out};
const sum=a=>a.reduce((x,y)=>x+y,0),mx=a=>Math.max(0,...a);
const VELD=T.flatMap((t,i)=>t.t==='2'||t.t==='F'?[i]:[]);
const AL={kroon:['Hoofdstad','kroon'],stad:['Steden','stad'],land:['Gebieden','land'],holy1:['Holy Land','holy'],holy2:['Holy Land 2','holy'],hs1:['2e hoofdstad','hs'],hs2:['3e hoofdstad','hs'],graan:['Boerderijen','graan'],ring:['Rond hoofdstad','ring']};
const gb=(n,l)=>[n,'',1,p=>+(G.o[l]===p),[l]];
const info=k=>({kroon:()=>['Hoofdstad','Bezit de hoofdstad.',1,p=>+(G.o[0]===p),[0]],
stad:()=>['Meeste steden','De meeste gebouwde steden, minstens 6.',6,p=>sum(mijn(p).map(f=>G.c[f])),T.flatMap((_,i)=>G.c[i]?[i]:[])],
land:()=>['Meeste gebieden','De meeste gebieden op de hele kaart, minstens 8.',8,p=>mijn(p).length,[]],
holy1:()=>[`Holy Land: ${CN[G.hl[0]]}`,`De meeste gebieden in ${CN[G.hl[0]]}, minstens 3.`,3,p=>cnt(p,CON[G.hl[0]]),CON[G.hl[0]]],
holy2:()=>[`Tweede Holy Land: ${CN[G.hl[1]]}`,`De meeste gebieden in ${CN[G.hl[1]]}, minstens 3.`,3,p=>cnt(p,CON[G.hl[1]]),CON[G.hl[1]]],
hs1:()=>[`Tweede hoofdstad: gebied ${G.h2[0]}`,'Bezit het gebied met het extra kroontje.',1,p=>+(G.o[G.h2[0]]===p),[G.h2[0]]],
hs2:()=>[`Derde hoofdstad: gebied ${G.h2[1]}`,'Bezit het gebied met het extra kroontje.',1,p=>+(G.o[G.h2[1]]===p),[G.h2[1]]],
graan:()=>['Boerderijen','De meeste boerderijen, minstens 3.',3,p=>cnt(p,FARM),FARM],
ring:()=>['Rond de hoofdstad','De meeste gebieden die aan de hoofdstad grenzen, minstens 3.',3,p=>cnt(p,RING),RING]}[k]());
const open_=()=>G.set.slice(0,Math.min(6,G.rd+1));
const wie=k=>{const i=info(k),n=[0,1,2,3].map(i[3]),m=Math.max(...n),h=G.h[k];if(m<i[2])return -1;if(h>=0&&n[h]===m)return h;return n.filter(x=>x===m).length===1?n.indexOf(m):-1};
const hou=()=>open_().forEach(k=>G.h[k]=wie(k));
const schud=a=>{a=[...a];for(let i=a.length-1;i;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const nieuwspel=()=>{G.rd=1;G.h={};Object.keys(AL).forEach(k=>G.h[k]=-1);G.set=['kroon',...schud(Object.keys(AL).slice(1)).slice(0,5)];['holy','hs'].forEach(x=>{let n=0;G.set=G.set.map(k=>k.startsWith(x)?x+ ++n:k)});G.hl=schud([0,1,2,3,4,5]).slice(0,2);G.h2=schud(VELD).slice(0,2);stand0();hou();act=G.set[1]};
const stand0=()=>{const pr=[1,0,2,3];G.o.fill(-1);G.c.fill(0);[[9,17,21,25,13],[10,18,22,26,4],[11,19,23,27,15],[12,20,24,28,16]].forEach((l,p)=>l.forEach(f=>G.o[f]=p));
 [0,1,2,3,5,6,7,8,14,29,30,31,32].forEach(f=>{if(Math.random()<.75){const b=[...new Set(T[f].n.map(n=>G.o[n]).filter(x=>x>=0))];if(b.length)G.o[f]=pick(b)}});
 [0,1,2,3].forEach(p=>{for(let i=0,n=1+R(3);i<n;i++){const l=mijn(p).filter(f=>G.c[f]<FREE[T[f].t]);if(l.length)G.c[pick(l)]++}});};
let act='kroon',tool=0;
const tegel=(i,fill,sw=4)=>`<path d="${T[i].d}" fill="${fill}" stroke="#0f3f47" stroke-width="${sw}" stroke-linejoin="round"/><path d="${T[i].l}" stroke="#0f3f47" stroke-width="2" opacity=".28" fill="none"/>`;
const teken=i=>{const t=T[i];return t.t==='C'?'':t.t==='W'?poort(t.x,t.y,1.4):''};
const huizen=()=>T.map((t,i)=>{let g='';const vrij=t.t==='F'||t.t==='M'?[t.c[1]]:t.c;for(let j=0;j<G.c[i];j++){const [x,y]=vrij[j]||[t.x,t.y];g+=huis(x,y,1.35)}return g}).join('');
const grond=(l=T.map((_,i)=>i))=>l.map(i=>{const t=T[i],[x,y]=t.c[0]||[t.x,t.y];return t.t==='F'?`<g transform="translate(${x} ${y}) scale(1.150)">${IC.graan}</g>`:t.t==='M'?`<g transform="translate(${x} ${y}) scale(1.150)">${IC.berg}</g>`:t.t==='D'?`<g transform="translate(${t.x} ${t.y}) scale(1.150)">${IC.zand}</g>`:''}).join('');
const teken2=()=>{const i=info(act);let g=T.map((t,j)=>`<g data-i="${j}"${i[4].length&&!i[4].includes(j)?' opacity=".55"':''}>${tegel(j,G.o[j]>=0?mix(PC[G.o[j]],.42):j?'#dfe8e4':'#f6dc93')}</g>`).join('');
 g+='<g pointer-events="none">'+i[4].map(j=>`<path d="${T[j].d}" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="${T[j].d}" fill="none" stroke="#10282c" stroke-width="4" stroke-linejoin="round"/>`).join('')+grond()+T.map((_,j)=>teken(j)).join('')+kroon(0,-34,1.3)+huizen();
 open_().filter(k=>k.startsWith('hs')).forEach(k=>{const t=T[G.h2[+k[2]-1]];g+=`<circle cx="${t.x}" cy="${t.y}" r="36" fill="#fff" stroke="#10282c" stroke-width="5"/>`+kroon(t.x,t.y-3,1.35,'#f4bd3a')});
 $('kaart').innerHTML=g+'</g>'};
const show=()=>{const i=info(act),w=wie(act),op=open_();teken2();$('zr').innerHTML=G.set.map((k,j)=>{if(j>=op.length)return `<button type="button" disabled>${seal('dicht')}<b>Dicht</b><span>ronde ${j}</span></button>`;const p=wie(k);return `<button type="button" data-k="${k}" aria-pressed="${k===act}">${seal(AL[k][1],p)}<b>${AL[k][0]}</b><span>${p<0?'niemand':PN[p]}</span></button>`}).join('');
 $('zn').textContent=i[0];$('zt').textContent=i[1];const n=[0,1,2,3].map(i[3]);
 $('stand').innerHTML=`<div class="four">${n.map((x,p)=>`<div style="background:${mix(PC[p],w===p?0:.45)}">${PN[p]}<span class="gt">${i[2]===1?(x?'ja':'nee'):x}</span>${w===p?'heeft het zegel':'&nbsp;'}</div>`).join('')}</div>`;
 const tel=[0,1,2,3].map(p=>op.filter(k=>wie(k)===p).length),m=Math.max(...tel);
 $('rn').textContent=`Ronde ${G.rd}`;$('rt').textContent=(G.rd===1?'Twee zegels liggen open. ':G.rd<6?`Nieuw: ${info(op.at(-1))[0]}. `:'Alle zes liggen open. ')+(m?`${tel.flatMap((x,p)=>x===m?[PN[p]]:[]).join(' en ')} ${tel.filter(x=>x===m).length>1?'hebben':'heeft'} de meeste zegels: ${m}.`:'Nog niemand heeft een zegel.')+(G.rd>5&&m>2?' Dat zijn er genoeg om te winnen.':'');
 $('vr').disabled=G.rd===8;document.querySelectorAll('#tools button').forEach((b,j)=>b.setAttribute('aria-pressed',j===tool))};
$('tools').innerHTML=[...PN.map((n,p)=>`<button type="button" style="--c:${PC[p]}"><i></i>${n}</button>`),'<button type="button" style="--c:#dfe8e4"><i></i>Leeg</button>','<button type="button" style="--c:#fff">Stad erbij</button>'].join('');
document.querySelectorAll('#tools button').forEach((b,j)=>b.addEventListener('click',()=>{tool=j;show()}));
$('zr').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){act=b.dataset.k;show();$('zr').querySelector(`[data-k=${act}]`).focus({preventScroll:true})}});
$('kaart').addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(!g)return;const i=+g.dataset.i;if(tool===5){const m=FREE[T[i].t];if(m&&G.o[i]>=0)G.c[i]=(G.c[i]+1)%(m+1)}else{G.o[i]=tool===4?-1:tool;if(tool===4)G.c[i]=0}hou();show()});
$('hu').addEventListener('click',()=>{nieuwspel();show()});
$('vr').addEventListener('click',()=>{if(G.rd<8)G.rd++;if(G.rd<6)act=G.set[G.rd];hou();show()});
nieuwspel();
$('hs').innerHTML=['kroon','stad','land','holy','hs','ring'].map((k,i)=>`<div>${seal(k,[3,0,1,2,0,-1][i])}${['Hoofdstad','Steden','Gebieden','Holy Land','2e hoofdstad','Rond hoofdstad'][i]}</div>`).join('');
$('cat').innerHTML=[['kroon','kroon','Hoofdstad','altijd open','Bezit de hoofdstad.'],['stad','stad','Meeste steden','','De meeste gebouwde steden, maar pas vanaf 6. Hij ligt niet meer standaard op tafel.'],['land','land','Meeste gebieden','','De meeste gebieden op de hele kaart. Ik heb er minstens 8 van gemaakt, want je begint met 4.'],['holy','holy','Holy Land','2 keer','De meeste gebieden in een deel van de kaart, minstens 3. De dobbelsteen kiest welk deel.'],['hs','hs','Tweede hoofdstad','2 keer','Trek een gebiedskaartje en zet daar een kroontje. Bezit dat gebied. Het geeft geen mana. Het is nooit een berg, woestijn, wormgat of manaplek.'],['graan','graan','Boerderijen','','De meeste boerderijen, minstens 3. Iedereen begint met 2.'],['ring','ring','Rond de hoofdstad','','De meeste gebieden die aan de hoofdstad grenzen, minstens 3. Iedereen begint met 1.']].map(([id,k,n,x,t])=>`<div>${seal(k)}<div><h3>${n}${x?` <span class="top">${x}</span>`:''}</h3><p>${t}</p>${keuze('n-'+id,[['ja','Goed'],['nee','Anders']])}</div></div>`).join('');
const bar=(v,l,o)=>`<div class="bars" style="grid-template-columns:repeat(4,minmax(0,1fr))">${v.map((x,i)=>`<div${i===o?' class="o"':''}><b>${x}%</b><i><u style="height:${x/50*100}%"></u></i>${l[i]}</div>`).join('')}</div>`;
$('t1').innerHTML=bar([43,19,14,23],['6','7','8','Telling'],3);$('t2').innerHTML=bar([26,25,25,24],['Veroveren','Bouwen','Land','Mana']);
$('con').innerHTML=T.map((t,i)=>tegel(i,i?mix(CC[COF[i]],.35):'#f4bd3a')).join('')+T.flatMap((t,i)=>i?t.n.filter(n=>n>i&&n&&COF[n]!==COF[i]&&!(t.t==='W'&&T[n].t==='W')).map(n=>[i,n]):[]).map(([a,b])=>{const pt=d=>new Set(d.replace(/[MLZ]/g,' ').trim().split(/\s+/)),A=pt(T[a].d),B=pt(T[b].d);const l=[...A].filter(x=>B.has(x));return l.length<2?'':(()=>{const q=T[a].d.replace(/[MZ]/g,'').split('L'),s=[];q.forEach((x,i)=>{const y=q[(i+1)%q.length];if(B.has(x)&&B.has(y))s.push(`M${x}L${y}`)});return `<path d="${s.join('')}" stroke="#10282c" stroke-width="13" stroke-linecap="round" fill="none"/>`})()}).join('')+kroon(0,0,1.8)+grond()+T.map((_,i)=>teken(i)).join('')+CON.map((c,i)=>{const [x,y]=[[0,-165],[0,205],[435,0],[-435,0],[245,20],[-245,20]][i];return `<g><circle cx="${x}" cy="${y}" r="38" fill="#fff" stroke="#10282c" stroke-width="5"/><text x="${x}" y="${y+17}" text-anchor="middle" font-size="50" font-weight="800" fill="#10282c">${i+1}</text></g>`}).join('');
show();
