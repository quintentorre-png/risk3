const I='#2e211b',P='#f4e7c2';
const SP=[{n:'Blauw',k:'#26588c',l:'#8fb0c9'},{n:'Roze',k:'#b0344c',l:'#dc9aa0'},{n:'Groen',k:'#3a7634',l:'#9cba8b'},{n:'Oranje',k:'#c26a14',l:'#e8b269'}];
const $=id=>document.getElementById(id),svg=$('s'),N='http://www.w3.org/2000/svg';
const g=(html,cls,ouder=svg)=>{const e=document.createElementNS(N,'g');if(cls)e.setAttribute('class',cls);e.innerHTML=html;ouder.appendChild(e);return e};
const arc=(id,h,st=2.4,w=.55,k=I)=>`<pattern id="${id}" width="${st}" height="${st}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h})"><path d="M0,0H${st}" stroke="${k}" stroke-width="${w*2}"/></pattern>`;
g(`<defs>${arc('h1',20)}${arc('h2',-42)}${arc('h3',90,2.6,.4)}<radialGradient id="sch"><stop offset="0" stop-color="#1c0f0a" stop-opacity=".62"/><stop offset=".55" stop-color="#1c0f0a" stop-opacity=".38"/><stop offset="1" stop-color="#1c0f0a" stop-opacity="0"/></radialGradient></defs>`);
const laagV=g(''),gl=document.createElementNS(N,'path'),gl2=document.createElementNS(N,'path');gl.setAttribute('class','glans');gl2.setAttribute('class','glansl');svg.append(gl,gl2);
const laagP=g(''),laagS=g('');
VELDEN.forEach(v=>{const e=document.createElementNS(N,'path');e.setAttribute('d',v.d);e.setAttribute('class','veld');e.dataset.v=v.i;laagV.appendChild(e)});
// losse plastic stukken: alles op diepte gesorteerd, met een slagschaduw op het bord
const steden={};STEDEN.forEach(s=>steden[s]=1);
const bouwer=v=>typeof v.o==='number'?v.o:0;
const MAAT={l:['leger',36,50,.80,15,7.5,12],r:['ruiter',55,57.6,.78,25,11,18],s:['stad',57,60.2,.555,34,17,24]};
function stuk(soort,kl,x,y,nieuw){const [n,w,h,vy,rx,ry,dx]=MAAT[soort];
 const e=g(`<ellipse cx="${x+dx*.55}" cy="${y+3}" rx="${rx*1.25}" ry="${ry*1.15}" fill="url(#sch)" transform="rotate(8 ${x} ${y})"/><ellipse cx="${x+1.5}" cy="${y+2}" rx="${rx*.86}" ry="${ry*.86}" fill="#1c0f0a" opacity=".5"/><g class="${nieuw?'nieuw':''}"><image href="img/${n}${kl}.webp" x="${x-w/2}" y="${y-h*vy}" width="${w}" height="${h}"/></g>`,'stuk');e.dataset.y=y;return e}
function leg(e){const y=+e.dataset.y,na=[...laagS.children].find(c=>+c.dataset.y>y);laagS.insertBefore(e,na||null)}
VELDEN.forEach(v=>{v.a.forEach(([s,x,y])=>leg(stuk(s,v.o,x,y)));
 v.b.forEach(b=>{const [k,x,y]=b;if(steden[v.i+'.'+k])return leg(stuk('s',bouwer(v),x,y));
  const e=g(`<ellipse cx="${x}" cy="${y}" rx="21" ry="15"/>`,'plek',laagP);e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label','Bouw een stad op '+v.s.toLowerCase()+' '+v.i);e.dataset.v=v.i;
  const bouw=()=>{steden[v.i+'.'+k]=1;e.remove();leg(stuk('s',bouwer(v),x,y,true));toon(v,'Stad gebouwd')};
  e.addEventListener('click',ev=>{ev.stopPropagation();bouw()});e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();bouw()}})})});
const lint=(x,y,w,h,k=P)=>`<path d="M${x-w/2+12},${y-h/2+5}h-22l7,${h/2}l-7,${h/2}h22zM${x+w/2-12},${y-h/2+5}h22l-7,${h/2}l7,${h/2}h-22z" fill="#c9ad76" stroke="${I}"/><path d="M${x-w/2+12},${y-h/2+5}h-22l7,${h/2}l-7,${h/2}h22zM${x+w/2-12},${y-h/2+5}h22l-7,${h/2}l7,${h/2}h-22z" fill="url(#h1)" opacity=".5"/><path d="M${x-w/2},${y-h/2}q${w/2},-5 ${w},0v${h}q${-w/2},-5 ${-w},0z" fill="${k}" stroke="${I}" stroke-width="1.2"/><path d="M${x-w/2+2},${y-h/2+2.4}q${w/2},-5 ${w-4},0M${x-w/2+2},${y+h/2-2.4}q${w/2},-5 ${w-4},0" fill="none" stroke="${I}" stroke-width=".5"/>`;
const tk=(x,y,t,f,m='middle',c='Fell SC',k=I)=>`<text x="${x}" y="${y}" text-anchor="${m}" font-family="${c},Fell,Georgia,serif" font-size="${f}" fill="${k}">${t}</text>`;
const Z=`fill="none" stroke="${I}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
const TEKEN={
 kroon:`<path d="M-15,9L-18,-8L-8,1L0,-14L8,1L18,-8L15,9Z" fill="#e2bb5c" stroke="${I}"/><path d="M0,-14L8,1L18,-8L15,9H0Z" fill="url(#h1)" opacity=".7"/><path d="M-15,9H15V14H-15Z" fill="#a4473f" stroke="${I}"/><g fill="${P}" stroke="${I}"><circle cx="-18" cy="-10" r="2.3"/><circle cy="-16.500" r="2.5"/><circle cx="18" cy="-10" r="2.3"/></g>`,
 steden:`<path d="M-19,13V-2H-9V13ZM-7,13V-8H7V13ZM9,13V-2H19V13Z" fill="#efdcae" stroke="${I}"/><path d="M-21,-2L-14,-13L-7,-2ZM-9,-8L0,-21L9,-8ZM7,-2L14,-13L21,-2Z" fill="#b5564c" stroke="${I}"/><path d="M0,-8H7V13H0ZM14,-2H19V13H14ZM-14,-2H-9V13H-14Z" fill="url(#h2)" opacity=".8"/><path d="M-2.500,13V6a2.500,2.500 0 0 1 5,0V13Z" fill="${I}"/>`,
 gebied:`<path d="M-16,-12Q0,-17 14,-12V10Q0,6 -16,11Z" fill="#f1e2b8" stroke="${I}"/><path d="M-11,3Q-4,-9 2,-2T10,-6" ${Z} stroke-dasharray="2.500 2"/><path d="M7,-9L13,-3M13,-9L7,-3" stroke="#a4473f" stroke-width="2.200"/><circle cx="-11" cy="4" r="2" fill="${I}"/><path d="M-16,11Q-21,14 -16,17Q0,12 14,16Q19,13 14,10" fill="#d6bd86" stroke="${I}"/><path d="M4,-14V8M7,-13.500V8.500M10,-13V9M13,-12V9.500" stroke="${I}" stroke-width=".35"/>`,
 wereld:`<circle r="14.500" fill="#a9c3c4" stroke="${I}"/><path d="M-13,-6Q-5,-13 1,-8T-2,2T-6,12Q-14,6 -14,0ZM5,-5Q13,-9 14,0Q12,9 6,9Q2,2 5,-5Z" fill="#c6b36c" stroke="${I}" stroke-width=".8"/><path d="M0,-14.500A14.500,14.500 0 0 1 0,14.500Q12,0 0,-14.500Z" fill="url(#h2)" opacity=".8"/><path d="M-14.500,0H14.500M0,-14.500V14.500" stroke="${I}" stroke-width=".4"/><path d="M-9,18H9M0,14.500V18M0,-14.500V-20M-3,-18H3" ${Z}/>`,
 terrein:`<path d="M-20,13Q-14,2 -9,-9Q-5,-6 -1,2Q3,-10 7,-17Q14,-4 20,13Z" fill="#d8c08c" stroke="${I}"/><path d="M7,-17Q14,-4 20,13H9Q10,0 7,-17ZM-9,-9Q-5,-6 -1,2L-3,13H-7Q-6,0 -9,-9Z" fill="url(#h2)"/><path d="M-20,13Q0,9 20,13" ${Z}/>`,
 varia:`<g fill="#e2bb5c" stroke="${I}"><path d="M-14,14L6,-8L9,-5L-11,17Z"/><path d="M-9,8L-4,13L-7,16L-12,11Z"/></g><circle cx="11" cy="-10" r="7.500" fill="#e2bb5c" stroke="${I}"/><circle cx="11" cy="-10" r="3.500" fill="${P}" stroke="${I}"/><path d="M14,14L-6,-8L-9,-5L11,17Z" fill="#cfd3c4" stroke="${I}"/><path d="M14,14L-6,-8L-7.500,-6.500L12.500,15.500Z" fill="url(#h3)"/><circle cx="-11" cy="-10" r="7.500" fill="#cfd3c4" stroke="${I}"/><circle cx="-11" cy="-10" r="3.500" fill="${P}" stroke="${I}"/>`};

TEKEN.graan=`<path d="M0,17V-12M-9,16Q-6,0 -9,-10M9,16Q6,0 9,-10" ${Z}/>`+[[0,-14],[-9,-12],[9,-12]].map(([x,y])=>[0,1,2,3].map(i=>`<path d="M${x},${y+4+i*5}q-6,-1 -6,-7q6,0 6,7q0,-7 6,-7q0,6 -6,7z" fill="#e2bb5c" stroke="${I}" stroke-width=".8"/>`).join('')+`<path d="M${x},${y+2}q-3,-4 0,-8q3,4 0,8z" fill="#e2bb5c" stroke="${I}" stroke-width=".8"/>`).join('')+`<path d="M-11,8h22v4h-22z" fill="#a4473f" stroke="${I}"/>`;
TEKEN.rond=`<circle r="17" fill="none" stroke="${I}" stroke-width="6.5"/><circle r="17" fill="none" stroke="#efdcae" stroke-width="4.500"/><circle r="17" fill="none" stroke="${I}" stroke-width="4.500" stroke-dasharray="1.200 4.140"/><g transform="translate(0,2) scale(.52)">${TEKEN.kroon}</g>`;
TEKEN.heilig=`<path d="M-15,15V2L0,-9L15,2V15Z" fill="#efdcae" stroke="${I}"/><path d="M-18,3L0,-11L18,3L15,5L0,-7L-15,5Z" fill="#b5564c" stroke="${I}"/><path d="M-4,15V7a4,4 0 0 1 8,0V15Z" fill="${I}"/><path d="M0,-11V-21M-4,-17.500H4" stroke="${I}" stroke-width="2.200"/><path d="M4,3H15V15H4Z" fill="url(#h2)" opacity=".7"/>`;
const ZEGEL=[['Hoofdstad','kroon',null,104,236],['Steden','steden',null,104,342],['Meeste gebieden','wereld',0,104,448],['Holy Land','heilig',3,1296,236],['Boerderijen','graan',2,1296,342],['Rond de hoofdstad','rond',0,1296,448]];
ZEGEL.forEach(([n,t,o,x,y])=>{const s=o===null?{n:'Niemand',k:'#6b5a49',l:'#e9d9ad'}:SP[o];let st='';for(let i=0;i<40;i++){const a=i*Math.PI/20;st+=`M${(29.5*Math.cos(a)).toFixed(1)},${(29.5*Math.sin(a)).toFixed(1)}L${(33.5*Math.cos(a)).toFixed(1)},${(33.5*Math.sin(a)).toFixed(1)}`}
 const w=n.length>15?142:n.length>10?128:98;
 g(`<ellipse cx="${x+4}" cy="${y+5}" rx="37" ry="37" fill="#1c0f0a" opacity=".32"/><g transform="translate(${x},${y})"><circle r="36" fill="${P}" stroke="${I}" stroke-width="1.6"/><path d="${st}" stroke="${I}" stroke-width="1.6"/><circle r="29" fill="${s.l}" stroke="${I}"/><path d="M20.5,-20.5A29,29 0 0 1 -20.5,20.5A34,34 0 0 0 20.5,-20.5Z" fill="url(#h2)" opacity=".6"/><g transform="translate(0,-4) scale(.98)">${TEKEN[t]}</g></g>`+lint(x,y+34,w,19)+tk(x,y+39,n,16)+`<path d="M${x-33},${y+44}q33,-2.5 66,0v17q-33,-2.5 -66,0z" fill="${s.k}" stroke="${I}"/>`+tk(x,y+57,s.n,15.5,'middle','Fell','#fff6dc'))});
g(lint(288,38,150,30)+tk(288,45,'Ronde 5 van 8',21)+lint(1166,34,92,28)+tk(1166,41,'Mana 5',21));
g(lint(1112,812,178,26)+tk(1112,818,'Je hebt 2 van 3 zegels',17)+lint(292,846,186,26)+tk(292,852,'Heden ik, morgen gij',17,'middle','Fell'));
let vast=null;const L=$('lint'),bord=$('bord');
function toon(v,extra){gl.setAttribute('d',v.d);gl2.setAttribute('d',v.d);gl.classList.add('aan');gl2.classList.add('aan');
 const open=v.b.filter(b=>!steden[v.i+'.'+b[0]]).length;
 L.querySelector('b').textContent=v.s+(v.o===null?', van niemand':v.o==='b'?', van de barbaren':', van '+SP[v.o].n.toLowerCase());
 L.querySelector('span').textContent=(extra?extra+', ':'')+(v.l===0?'geen legers':v.l+(v.l===1?' leger':' legers'))+(v.b.length?`, ${open} van ${v.b.length} ${v.b.length>1?'plekken':'plek'} open`:v.s==='Tunnel'?', leidt naar de andere tunnels':', hier kun je niet bouwen');
 const r=bord.clientWidth/1400,m=v.d.match(/-?[\d.]+,-?[\d.]+/g).map(q=>q.split(',').map(Number)),X=m.map(q=>q[0]),Y=m.map(q=>q[1]),y0=Math.min(...Y),y1=Math.max(...Y),op=y0>190;
 const w=L.offsetWidth/2+8,x=Math.max(w,Math.min(bord.clientWidth-w,(Math.min(...X)+Math.max(...X))/2*r));L.style.left=x+'px';L.style.top=(op?y0*r-20:y1*r+6)+'px';L.style.transform=`translate(-50%,${op?-100:0}%)`;L.classList.add('aan')}
function weg(){if(vast!==null)return toon(VELDEN[vast]);[gl,gl2,L].forEach(e=>e.classList.remove('aan'))}
svg.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const t=e.target.closest('[data-v]');t?toon(VELDEN[t.dataset.v]):weg()});
svg.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')weg()});
svg.addEventListener('focusin',e=>{const t=e.target.closest('.plek');if(t&&t.matches(':focus-visible'))toon(VELDEN[t.dataset.v])});
svg.addEventListener('click',e=>{const t=e.target.closest('.veld');if(!t){vast=null;return weg()}const i=+t.dataset.v;vast=vast===i?null:i;vast===null?weg():toon(VELDEN[i])});
const HAND=[['De bom',0,'bom','Na jouw volgende beurt gaat hier alles kapot.'],['Kolonisten',1,'kolonisten','Bouw een stad en zet er 2 legers bij.'],['Opmars',0,'opmars','Zet 3 legers neer en loop daarna 10 stappen.'],['De Heer',1,'heer','Eén aanval met bonus, of twee gewone.'],['Oogst',0,'oogst','Zet 1 leger op elke boerderij die je hebt.']];
$('hand').innerHTML=HAND.map(([n,k,b,t])=>`<li><button class="kaart" aria-pressed="false"><svg class="kost" viewBox="-22 -22 44 44" role="img" aria-label="Kost ${k} mana"><circle r="20" fill="${P}" stroke="${I}" stroke-width="1.3"/><circle r="17" fill="${k?'#8fb0c2':'#e9d9ad'}" stroke="${I}" stroke-width=".8"/><text y="8" text-anchor="middle" font-family="Cijfer,Georgia,serif" font-weight="700" font-size="25" fill="${I}">${k}</text></svg><h2>${n}</h2><span class="pr" style="background-image:url(img/${b}.webp)"></span><p>${t}</p></button></li>`).join('');
const KA=[...document.querySelectorAll('.kaart')];
KA.forEach(k=>k.addEventListener('click',()=>{const aan=k.getAttribute('aria-pressed')!=='true';KA.forEach(q=>q.setAttribute('aria-pressed','false'));k.setAttribute('aria-pressed',aan);if(!aan)k.blur()}));
const rol=$('rol');rol.scrollLeft=(rol.scrollWidth-rol.clientWidth)/2;
