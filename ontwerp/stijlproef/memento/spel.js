const I='#2e211b',P='#f4e7c2';
const SP=[{n:'Blauw',k:'#33597a',l:'#7fa3c0'},{n:'Roze',k:'#a2404c',l:'#dc8f95'},{n:'Groen',k:'#46683b',l:'#93b083'},{n:'Oranje',k:'#ab5b14',l:'#e6a653'}];
const BARB={n:'Barbaren',k:'#2f1c1c',l:'#8c5a55'};
const van=o=>o==='barb'?BARB:SP[o];
const $=id=>document.getElementById(id),svg=$('s');
const N='http://www.w3.org/2000/svg';
const g=(html,cls,ouder=svg)=>{const e=document.createElementNS(N,'g');if(cls)e.setAttribute('class',cls);e.innerHTML=html;ouder.appendChild(e);return e};
// fijne arcering binnen een vorm
const arc=(id,h,st=2.4,w=.55,k=I)=>`<pattern id="${id}" width="${st}" height="${st}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h})"><path d="M0,0H${st}" stroke="${k}" stroke-width="${w*2}"/></pattern>`;
g(`<defs>${arc('h1',20)}${arc('h2',-42)}${arc('h3',90,2.6,.4)}${arc('hw',28,2.6,.3,'#fff3d0')}</defs>`);
// ---- velden
const laagV=g('','l'),laagP=g('','l'),laagS=g('','l'),gl=document.createElementNS(N,'path'),gl2=document.createElementNS(N,'path');
gl.setAttribute('class','glans');gl2.setAttribute('class','glansl');svg.insertBefore(gl,laagP);svg.insertBefore(gl2,laagP);
VELDEN.forEach(v=>{const e=document.createElementNS(N,'path');e.setAttribute('d',v.d);e.setAttribute('class','veld');e.dataset.v=v.i;laagV.appendChild(e)});
// ---- open plekken en steden
const steden={};STEDEN.forEach(s=>steden[s]=1);
const bouwer=v=>typeof v.o==='number'?v.o:0;
function stad(v,b,nieuw){const o=bouwer(v),w=70,h=w*158/186;
 const e=g(`<image href="img/stad${o}.webp" x="${b[1]-w/2}" y="${b[2]-h/2-3}" width="${w}" height="${h}"/><path d="M${b[1]+.5},${b[2]-h/2-3}v-10" stroke="${I}" stroke-width="1.2"/><path d="M${b[1]+1},${b[2]-h/2-13}q6,-3 9,0t8,0v7q-5,3 -8,0t-9,0z" fill="${SP[o].k}" stroke="${I}" stroke-width=".8"/>`,'stad'+(nieuw?' nieuw':''),laagP);
 e.dataset.s=v.i+'.'+b[0]}
function plek(v,b){const [k,x,y]=b;let t='';for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%4?22.6:24.6;t+=`M${(x+20*Math.cos(a)).toFixed(1)},${(y+20*Math.sin(a)).toFixed(1)}L${(x+r*Math.cos(a)).toFixed(1)},${(y+r*Math.sin(a)).toFixed(1)}`}
 const e=g(`<circle class="b" cx="${x}" cy="${y}" r="20" stroke="${I}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="17.2" fill="none" stroke="${I}" stroke-width=".6"/><path d="${t}" stroke="${I}" stroke-width=".9"/><g class="p"><path d="M${x},${y-9}L${x+2},${y-2}L${x+9},${y}L${x+2},${y+2}L${x},${y+9}L${x-2},${y+2}L${x-9},${y}L${x-2},${y-2}Z" fill="${P}" stroke="${I}" stroke-width=".9"/><path d="M${x},${y-9}L${x+2},${y-2}L${x},${y}ZM${x+9},${y}L${x+2},${y+2}L${x},${y}ZM${x},${y+9}L${x-2},${y+2}L${x},${y}ZM${x-9},${y}L${x-2},${y-2}L${x},${y}Z" fill="${I}"/></g>`,'plek',laagP);
 e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label','Bouw een stad op '+v.s.toLowerCase()+' '+v.i);e.dataset.v=v.i;
 const bouw=()=>{steden[v.i+'.'+k]=1;e.remove();stad(v,b,true);telling();toon(v,'Stad gebouwd')};
 e.addEventListener('click',ev=>{ev.stopPropagation();bouw()});e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();bouw()}})}
VELDEN.slice().sort((a,b)=>a.p[1]-b.p[1]).forEach(v=>v.b.forEach(b=>steden[v.i+'.'+b[0]]?stad(v,b):plek(v,b)));
// ---- legers: schildje met getal
const schildpad=(x,y,w,h)=>`M${x-w/2},${y-h/2}Q${x-w/4},${y-h/2+2.5} ${x},${y-h/2-1}Q${x+w/4},${y-h/2+2.5} ${x+w/2},${y-h/2}V${y+h*.08}Q${x+w/2},${y+h*.36} ${x},${y+h/2}Q${x-w/2},${y+h*.36} ${x-w/2},${y+h*.08}Z`;
function schild(x,y,o,t,w=25,h=29,f=20){const s=van(o);return `<path d="M${x-w*.62},${y-h*.68}L${x+w*.5},${y+h*.5}M${x+w*.62},${y-h*.68}L${x-w*.5},${y+h*.5}" stroke="${I}" stroke-width="2.6"/><path d="M${x-w*.62},${y-h*.68}L${x+w*.5},${y+h*.5}M${x+w*.62},${y-h*.68}L${x-w*.5},${y+h*.5}" stroke="#e3cf9b" stroke-width="1.1"/>
<path d="${schildpad(x,y,w+4.5,h+5)}" fill="${P}" stroke="${I}" stroke-width="1.1"/><path d="${schildpad(x,y,w,h)}" fill="${s.k}" stroke="${I}" stroke-width=".9"/><path d="${schildpad(x,y,w,h)}" fill="url(#hw)" opacity=".28"/>
<text x="${x}" y="${y+f*.29}" text-anchor="middle" font-family="Cijfer,Georgia,serif" font-weight="700" font-size="${f}" fill="#fff6dc">${t}</text>`}
VELDEN.forEach(v=>{if(v.l)g(schild(v.p[0],v.p[1],v.o,v.l),'schild',laagS)});
// ---- linten en medaillons in de prent
const lint=(x,y,w,h,k=P)=>`<path d="M${x-w/2+12},${y-h/2+5}h-22l7,${h/2}l-7,${h/2}h22zM${x+w/2-12},${y-h/2+5}h22l-7,${h/2}l7,${h/2}h-22z" fill="#c9ad76" stroke="${I}"/><path d="M${x-w/2+12},${y-h/2+5}h-22l7,${h/2}l-7,${h/2}h22zM${x+w/2-12},${y-h/2+5}h22l-7,${h/2}l7,${h/2}h-22z" fill="url(#h1)" opacity=".5"/><path d="M${x-w/2},${y-h/2}q${w/2},-5 ${w},0v${h}q${-w/2},-5 ${-w},0z" fill="${k}" stroke="${I}" stroke-width="1.2"/><path d="M${x-w/2+2},${y-h/2+2.4}q${w/2},-5 ${w-4},0M${x-w/2+2},${y+h/2-2.4}q${w/2},-5 ${w-4},0" fill="none" stroke="${I}" stroke-width=".5"/>`;
const tk=(x,y,t,f,m='middle',c='Fell SC',k=I)=>`<text x="${x}" y="${y}" text-anchor="${m}" font-family="${c},Fell,Georgia,serif" font-size="${f}" fill="${k}">${t}</text>`;
g(lint(470,34,132,28)+tk(470,40,'Ronde 5',21)+lint(810,34,132,28)+tk(810,40,'van 8',21));
// tekens: fijne lijntjes, getekend rond 0,0
const Z=`fill="none" stroke="${I}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
const TEKEN={
 kroon:`<path d="M-15,9L-18,-8L-8,1L0,-14L8,1L18,-8L15,9Z" fill="#e2bb5c" stroke="${I}"/><path d="M0,-14L8,1L18,-8L15,9H0Z" fill="url(#h1)" opacity=".7"/><path d="M-15,9H15V14H-15Z" fill="#a4473f" stroke="${I}"/><g fill="${P}" stroke="${I}"><circle cx="-18" cy="-10" r="2.3"/><circle cy="-16.500" r="2.5"/><circle cx="18" cy="-10" r="2.3"/></g>`,
 steden:`<path d="M-19,13V-2H-9V13ZM-7,13V-8H7V13ZM9,13V-2H19V13Z" fill="#efdcae" stroke="${I}"/><path d="M-21,-2L-14,-13L-7,-2ZM-9,-8L0,-21L9,-8ZM7,-2L14,-13L21,-2Z" fill="#b5564c" stroke="${I}"/><path d="M0,-8H7V13H0ZM14,-2H19V13H14ZM-14,-2H-9V13H-14Z" fill="url(#h2)" opacity=".8"/><path d="M-2.500,13V6a2.500,2.500 0 0 1 5,0V13Z" fill="${I}"/>`,
 missie:`<path d="M-16,-12Q0,-17 14,-12V10Q0,6 -16,11Z" fill="#f1e2b8" stroke="${I}"/><path d="M-11,3Q-4,-9 2,-2T10,-6" ${Z} stroke-dasharray="2.500 2"/><path d="M7,-9L13,-3M13,-9L7,-3" stroke="#a4473f" stroke-width="2.200"/><circle cx="-11" cy="4" r="2" fill="${I}"/><path d="M-16,11Q-21,14 -16,17Q0,12 14,16Q19,13 14,10" fill="#d6bd86" stroke="${I}"/><path d="M4,-14V8M7,-13.500V8.500M10,-13V9M13,-12V9.500" stroke="${I}" stroke-width=".35"/>`,
 wereld:`<circle r="14.500" fill="#a9c3c4" stroke="${I}"/><path d="M-13,-6Q-5,-13 1,-8T-2,2T-6,12Q-14,6 -14,0ZM5,-5Q13,-9 14,0Q12,9 6,9Q2,2 5,-5Z" fill="#c6b36c" stroke="${I}" stroke-width=".8"/><path d="M0,-14.500A14.500,14.500 0 0 1 0,14.500Q12,0 0,-14.500Z" fill="url(#h2)" opacity=".8"/><path d="M-14.500,0H14.500M0,-14.500V14.500" stroke="${I}" stroke-width=".4"/><path d="M-9,18H9M0,14.500V18M0,-14.500V-20M-3,-18H3" ${Z}/>`,
 terrein:`<path d="M-20,13Q-14,2 -9,-9Q-5,-6 -1,2Q3,-10 7,-17Q14,-4 20,13Z" fill="#d8c08c" stroke="${I}"/><path d="M7,-17Q14,-4 20,13H9Q10,0 7,-17ZM-9,-9Q-5,-6 -1,2L-3,13H-7Q-6,0 -9,-9Z" fill="url(#h2)"/><path d="M-20,13Q0,9 20,13" ${Z}/>`,
 varia:`<g fill="#e2bb5c" stroke="${I}"><path d="M-14,14L6,-8L9,-5L-11,17Z"/><path d="M-9,8L-4,13L-7,16L-12,11Z"/></g><circle cx="11" cy="-10" r="7.500" fill="#e2bb5c" stroke="${I}"/><circle cx="11" cy="-10" r="3.500" fill="${P}" stroke="${I}"/><path d="M14,14L-6,-8L-9,-5L11,17Z" fill="#cfd3c4" stroke="${I}"/><path d="M14,14L-6,-8L-7.500,-6.500L12.500,15.500Z" fill="url(#h3)"/><circle cx="-11" cy="-10" r="7.500" fill="#cfd3c4" stroke="${I}"/><circle cx="-11" cy="-10" r="3.500" fill="${P}" stroke="${I}"/>`};
const ZEGEL=[['Hoofdstad','kroon',null,262,184],['Meeste steden','steden',0,362,128],['Missiegebieden','missie',0,470,96],['Continent','wereld',1,810,96],['Terrein','terrein',3,918,128],['Varia','varia',2,1018,184]];
ZEGEL.forEach(([n,t,o,x,y])=>{const s=o===null?{n:'Niemand',k:'#6b5a49',l:'#e9d9ad'}:SP[o];let st='';for(let i=0;i<40;i++){const a=i*Math.PI/20;st+=`M${(29.500*Math.cos(a)).toFixed(1)},${(29.500*Math.sin(a)).toFixed(1)}L${(33.500*Math.cos(a)).toFixed(1)},${(33.500*Math.sin(a)).toFixed(1)}`}
 const w=n.length>9?112:92;
 g(`<g transform="translate(${x},${y})"><circle r="35" fill="${P}" stroke="${I}" stroke-width="1.4"/><path d="${st}" stroke="${I}" stroke-width="1.6"/><circle r="29" fill="${s.l}" stroke="${I}" stroke-width="1"/><path d="M20.500,-20.500A29,29 0 0 1 -20.500,20.500A34,34 0 0 0 20.500,-20.500Z" fill="url(#h2)" opacity=".75"/><circle r="26.500" fill="none" stroke="${P}" stroke-width=".9"/><g transform="translate(0,-4) scale(.98)">${TEKEN[t]}</g></g>`+lint(x,y+33,w,17)+tk(x,y+37,n,14.5)+`<path d="M${x-30},${y+42}q30,-2.500 60,0v15q-30,-2.500 -60,0z" fill="${s.k}" stroke="${I}"/>`+tk(x,y+53.500,s.n,13.5,'middle','Fell','#fff6dc'))});
// ---- onderregister: spelers en mana
const wie=[[326,0,2],[452,1,1],[828,2,1],[954,3,1]],tel=[];
wie.forEach(([x,o,z])=>{g(schild(x,962,o,'',48,54,20));let st='';for(let i=0;i<z;i++){const zx=x+(i-(z-1)/2)*17;st+=`<circle cx="${zx}" cy="960" r="7" fill="${P}" stroke="${I}"/><circle cx="${zx}" cy="960" r="4.200" fill="#b5463c" stroke="${I}" stroke-width=".7"/>`}
 g(st+lint(x,1003,108,22)+tk(x,1007,o?SP[o].n:'Blauw (jij)',16));
 const t=g('');tel[o]=t;t.dataset.x=x;t.dataset.z=z});
function telling(){SP.forEach((s,o)=>{const n=VELDEN.reduce((a,v)=>a+(bouwer(v)===o&&(v.o===o||o===0)?v.b.filter(b=>steden[v.i+'.'+b[0]]).length:0),0),z=+tel[o].dataset.z;tel[o].innerHTML=tk(tel[o].dataset.x,1029,(o?`${z} zegel`:'2 van 3 zegels')+`, ${n} ${n==1?'stad':'steden'}`,14,'middle','Fell','#f7e6bd')})}
telling();
const kaars=x=>`<path d="M${x-9},1004q9,5 18,0l-3,-7h-12z" fill="#c08a3c" stroke="${I}"/><path d="M${x},1006l9,-2l-3,-7h-6z" fill="url(#h2)"/><path d="M${x-4.500},997V966q2,-3 3,0t3,-1t3,1V997Z" fill="#f6ecca" stroke="${I}"/><path d="M${x+1},997V967M${x+2.500},997V967" stroke="${I}" stroke-width=".5"/><path d="M${x},966v-5" stroke="${I}"/><path class="vlam" d="M${x},962q-7,-6 0,-19q7,13 0,19z" fill="#eeb145" stroke="${I}" stroke-width=".8"/><path class="vlam" d="M${x},961q-3,-3 0,-9q3,6 0,9z" fill="#fdf3cc"/>`;
g(`<path d="M556,1006H724L732,1022H548Z" fill="#cdb27c" stroke="${I}" stroke-width="1.200"/><path d="M548,1022H732V1028H548Z" fill="#b2925a" stroke="${I}"/><path d="M640,1006H724L732,1022H640Z" fill="url(#h1)" opacity=".45"/>`+[566,592,688,714].map(kaars).join('')+`<ellipse cx="640" cy="978" rx="31" ry="27" fill="${P}" stroke="${I}" stroke-width="1.300"/><ellipse cx="640" cy="978" rx="28" ry="24" fill="none" stroke="${I}" stroke-width=".6"/>`+tk(640,988,'4',33,'middle','Cijfer')+lint(640,1014,84,18)+tk(640,1019,'Mana',17));
// ---- aanwijzen
let vast=null;const L=$('lint'),boven=$('boven');
function toon(v,extra){gl.setAttribute('d',v.s==='Tunnel'?VELDEN.filter(q=>q.s==='Tunnel').map(q=>q.d).join(''):v.d);gl2.setAttribute('d',v.d);gl.classList.add('aan');gl2.classList.add('aan');
 const open=v.b.filter(b=>!steden[v.i+'.'+b[0]]).length;
 L.querySelector('b').textContent=v.s+(v.o==='leeg'?', van niemand':v.o==='barb'?', van de barbaren':', van '+SP[v.o].n.toLowerCase());
 L.querySelector('span').textContent=(extra?extra+', ':'')+(v.l===0?'geen legers':v.l+(v.l===1?' leger':' legers'))+(v.b.length?`, ${open} van ${v.b.length} plekken open`:v.s==='Tunnel'?', leidt naar de andere tunnels':', hier kun je niet bouwen');
 const r=boven.clientWidth/1280,m=v.d.match(/-?[\d.]+,-?[\d.]+/g).map(q=>q.split(',').map(Number)),y0=Math.min(...m.map(q=>q[1])),y1=Math.max(...m.map(q=>q[1])),op=y0>290;
 const w=L.offsetWidth/2+8,x=Math.max(w,Math.min(boven.clientWidth-w,v.p[0]*r));L.style.left=x+'px';L.style.top=(op?y0*r-6:y1*r+6)+'px';L.style.transform=`translate(-50%,${op?-100:0}%)`;L.classList.add('aan')}
function weg(){if(vast!==null)return toon(VELDEN[vast]);[gl,gl2,L].forEach(e=>e.classList.remove('aan'))}
svg.addEventListener('pointerover',e=>{const t=e.target.closest('[data-v]');if(e.pointerType==='touch')return;t?toon(VELDEN[t.dataset.v]):weg()});
svg.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')weg()});
svg.addEventListener('focusin',e=>{const t=e.target.closest('.plek');if(t&&t.matches(':focus-visible'))toon(VELDEN[t.dataset.v])});
svg.addEventListener('click',e=>{const t=e.target.closest('.veld');if(!t){vast=null;return weg()}const i=+t.dataset.v;vast=vast===i?null:i;vast===null?weg():toon(VELDEN[i])});
// ---- hand
const HAND=[['De bom',1,'bom','Stof tot stof','Na de beurt van de eigenaar gaat hier alles dood op 1 leger na.'],['Kolonisten',1,'kolonisten','Wie bouwt, blijft','Bouw een stad en plaats er 2 legers.'],['Opmars',0,'opmars','Altijd voorwaarts','Plaats 3 legers en verplaats met 10 beweging.'],['De Heer',1,'heer','Niets houdt hem tegen','Val 2 keer achter elkaar aan.'],['Oogst',0,'oogst','Wie zaait, zal maaien','Plaats 1 leger op elke boerderij die je hebt.']];
$('hand').innerHTML=HAND.map(([n,k,b,s,t])=>`<li><button class="kaart" aria-pressed="false"><svg class="kost" viewBox="-22 -22 44 44" role="img" aria-label="Kost ${k} mana"><circle r="20" fill="${P}" stroke="${I}" stroke-width="1.300"/><circle r="17" fill="${k?'#8fb0c2':'#e9d9ad'}" stroke="${I}" stroke-width=".8"/><path d="M12,-12A17,17 0 0 1 -12,12A21,21 0 0 0 12,-12Z" fill="url(#h2)"/><text y="8" text-anchor="middle" font-family="Cijfer,Georgia,serif" font-weight="700" font-size="25" fill="${I}">${k}</text></svg><span class="pr" style="background-image:url(img/${b}.webp)"></span><span class="spr"><svg viewBox="0 0 220 36" preserveAspectRatio="none"><path d="M0,9H20V34H0L8,21ZM220,9H200V34H220L212,21Z" fill="#c9ad76" stroke="${I}"/><path d="M10,2Q110,-1 210,2V28Q110,25 10,28Z" fill="${P}" stroke="${I}" stroke-width="1.200"/></svg><i>${s}</i></span><h2>${n}</h2><p>${t}</p></button></li>`).join('');
const K=[...document.querySelectorAll('.kaart')];
K.forEach(k=>k.addEventListener('click',()=>{const aan=k.getAttribute('aria-pressed')!=='true';K.forEach(q=>q.setAttribute('aria-pressed','false'));k.setAttribute('aria-pressed',aan);$('hand').classList.toggle('kies',aan);if(!aan)k.blur()}));
const rol=$('rol');rol.scrollLeft=(rol.scrollWidth-rol.clientWidth)/2;
