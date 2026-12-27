// Het podium: camera, stukken, kaarten, koppen en dobbelstenen. scenes.js speelt hiermee.
const $=i=>document.getElementById(i),INK='#18121e',LN=`stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
const KL=['#4d92dd','#e8455f','#a263e0','#f39a2c'],DK=['#1d3f70','#6e1730','#44216b','#7a4308'],WIE=['jij','Rood','Paars','Oranje'];
const wereld=$('wereld'),WL=$('wl'),HL=$('hl'),podium=$('podium');
let beurt=0,tempo=1;
// Stopt een voorbeeld, dan blijft zijn belofte gewoon open: de rest van die scène loopt nooit meer.
const w=ms=>{const b=beurt;return new Promise(r=>setTimeout(()=>b===beurt&&r(),ms/tempo))};
const an=(el,kf,ms,o={})=>{const b=beurt,a=el.animate(kf,{duration:ms/tempo,fill:'both',easing:'ease-out',...o,...(o.delay?{delay:o.delay/tempo}:{})});return new Promise(r=>{a.onfinish=()=>b===beurt&&r()})};
const TR=(x,y,s,r=0)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
const zet=(laag,x,y,html,s=1)=>{const b=document.createElementNS('http://www.w3.org/2000/svg','g');b.innerHTML=`<g>${html}</g>`;laag.append(b);const el=b.firstChild;Object.assign(el,{b,x,y,s,r:0});b.style.transform=TR(x,y,s);return el};
const wr=(...a)=>zet(WL,...a),hd=(...a)=>zet(HL,...a);
const ga=(el,x,y,ms=500,{boog=0,s=el.s,r=el.r,...o}={})=>{const p=[TR(el.x,el.y,el.s,el.r),...(boog?[TR((el.x+x)/2,(el.y+y)/2-boog,(el.s+s)/2,(el.r+r)/2)]:[]),TR(x,y,s,r)];Object.assign(el,{x,y,s,r});return an(el.b,p.map(transform=>({transform})),ms,{easing:'ease-in-out',...o})};
const pop=(el,ms=380,o={})=>an(el,[{transform:'scale(0)'},{transform:'scale(1.18)',offset:.65},{transform:'scale(1)'}],ms,o);
const weg=(el,ms=300,o={})=>an(el.b,[{opacity:1},{opacity:0}],ms,o);
const in_=(el,ms=300,o={})=>an(el.b,[{opacity:0},{opacity:1}],ms,o);
let cm=[817,545,1];
const camT=([x,y,z])=>{const g=(v,m)=>Math.min(m*(1-.5/z),Math.max(m*.5/z,v));x=g(x,1635);y=g(y,1090);return `translate(${50-x/16.35*z}%,${50-y/10.9*z}%) scale(${z})`};
const cam=(x,y,z=1,ms=900)=>{const van=camT(cm);cm=[x,y,z];return an(wereld,[{transform:van},{transform:camT(cm)}],ms,{easing:'cubic-bezier(.5,0,.2,1)'})};
const schok=(k=6,ms=320)=>an($('beeld'),[0,1,-.8,.6,-.4,.2,0].map((q,i)=>({transform:`translate(${q*k}px,${(i%2?-1:1)*q*k*.6}px)`})),ms,{easing:'linear'});
const donker=(aan,ms=350)=>an($('donker'),[{opacity:aan?0:1},{opacity:aan?1:0}],ms);

// stukken op de kaart; de voet staat op het punt zelf
const stuk=(p,x,y,ruiter=false,s=1.3)=>{const [a,b]=ruiter?[66,69]:[44,60];const e=wr(x,y,`<image href="t/${ruiter?'ruiter':'leger'}${p}.webp" x="${-a/2}" y="${-b+6}" width="${a}" height="${b}"/>`,s);e.p=p;return e};
const HOEK=[[0,0],[42,10],[-42,12],[17,36],[-23,38],[58,40]];
const groep=(p,x,y,n,ruiter=false)=>{const l=[];if(ruiter)l.push(stuk(p,x,y-24,true));for(let i=0;i<n;i++)l.push(stuk(p,x+HOEK[i][0],y+HOEK[i][1]+(ruiter?20:0)));return l};
const LP=f=>{const v=VELD[f];return f===0?[672,655]:v.t==='Manabron'?[v.nat[0]+8,v.nat[1]+66]:v.t==='Boerderij'?[v.c[0],v.c[1]+48]:v.c};
const huis=(k,x,y,s=.2)=>wr(x,y,`<image href="s/${k}.webp" x="-220" y="-540" width="440" height="608"/>`,s);
const rand=(f,kl,b=9)=>{const e=wr(0,0,`<path d="${VELD[f].d}" pathLength="1" fill="none" stroke="${INK}" stroke-width="${b+5}" stroke-linejoin="round" stroke-dasharray="1 1"/><path d="${VELD[f].d}" pathLength="1" fill="none" stroke="${kl}" stroke-width="${b}" stroke-linejoin="round" stroke-dasharray="1 1"/>`);return e};
const omloop=(f,kl,ms=900,b)=>{const e=rand(f,kl,b);[...e.children].forEach(c=>an(c,[{strokeDashoffset:1},{strokeDashoffset:0}],ms,{easing:'ease-in-out'}));return e};
const vlag=(p,x,y,s=1)=>wr(x,y,`<path d="M0 0V-62" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0 0V-62" stroke="#f0e4c4" stroke-width="3.500" stroke-linecap="round"/><path class="wap" d="M2-60q14-8 26 0t24 0v26q-12 8-24 0t-26 0z" fill="${KL[p]}" ${LN} stroke-width="3.500"/>`,s);
const stof=(x,y,n=6,kl='#f0e4c4',laag=WL,k=1)=>{for(let i=0;i<n;i++){const a=Math.PI*(1+i/(n-1||1)),e=zet(laag,x,y,`<circle r="${(7+i%3*3)*k}" fill="${kl}" ${LN} stroke-width="${2*k}"/>`);an(e,[{transform:'scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*46*k}px,${Math.sin(a)*22*k}px) scale(1.2)`,opacity:0}],650).then(()=>e.b.remove())}};
const STER=(R,n=8,q=.42)=>Array.from({length:n*2},(_,k)=>{const a=k*Math.PI/n-Math.PI/2,r=k%2?R*q:R;return (r*Math.cos(a)).toFixed(1)+','+(r*Math.sin(a)).toFixed(1)}).join(' ');
const klap=(laag,x,y,kl='#ffd84a',R=44)=>{const e=zet(laag,x,y,`<polygon points="${STER(R,9,.5)}" fill="${kl}" ${LN} stroke-width="4"/><polygon points="${STER(R*.5,9,.5)}" fill="#fff"/>`);an(e,[{transform:'scale(.2)',opacity:1},{transform:'scale(1.15) rotate(12deg)',opacity:1,offset:.4},{transform:'scale(1) rotate(16deg)',opacity:0}],420).then(()=>e.b.remove())};
const DRUP=`<path d="M0-13C8-3 11 2 11 7A11 11 0 0 1-11 7C-11 2-8-3 0-13Z" fill="#7fe3ee" ${LN} stroke-width="3"/><path d="M-5 7a5 5 0 0 0 4 5" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`;
const sterf=async e=>{e.b.parentNode.append(e.b);an(e,[{transform:'rotate(0)'},{transform:'rotate(-14deg)',offset:.25},{transform:`rotate(${e.x%2?88:-88}deg)`}],420,{easing:'ease-in'});await w(400);stof(e.x,e.y,4);await an(e.b,[{opacity:1,filter:'none'},{opacity:1,filter:'grayscale(1) brightness(1.5)',offset:.5},{opacity:0,filter:'grayscale(1) brightness(1.5)'}],650)};
const spring=async(l,x,y,ms=620,n=3)=>{l.forEach((e,i)=>{const h=HOEK[i%6],X=x+h[0],Y=y+h[1],x0=e.x,y0=e.y,k=[];for(let q=0;q<=n*2;q++){const t=q/(n*2);k.push({transform:TR(x0+(X-x0)*t,y0+(Y-y0)*t-(q%2?20:0),e.s,q%2?5:0)})}Object.assign(e,{x:X,y:Y});an(e.b,k,ms,{delay:i*70,easing:'linear'})});await w(ms+l.length*70)};
const legg=(e,h=260)=>{an(e.b,[{transform:TR(e.x,e.y-h,e.s)},{transform:TR(e.x,e.y,e.s)}],340,{easing:'cubic-bezier(.6,0,1,.7)'});return w(330).then(()=>{an(e,[{transform:'scale(1.25,.7)'},{transform:'scale(.93,1.1)',offset:.5},{transform:'scale(1)'}],260)})};
const pijl=(x1,y1,x2,y2,kl,b=60)=>{const mx=(x1+x2)/2-(y2-y1)*b/300,my=(y1+y2)/2+(x2-x1)*b/300-10,a=Math.atan2(y2-my,x2-mx)*180/Math.PI,d=`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`;const e=wr(0,0,`<path d="${d}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="${d}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="${kl}" stroke-width="11" stroke-linecap="round"/><g transform="translate(${x2} ${y2}) rotate(${a})"><path class="pp" d="M-14-22L22 0L-14 22Z" fill="${kl}" ${LN} stroke-width="5"/></g>`);const [p,q]=e.querySelectorAll('path');[p,q].forEach(c=>an(c,[{strokeDashoffset:1.01},{strokeDashoffset:0}],480));an(e.querySelector('.pp'),[{transform:'scale(0)'},{transform:'scale(0)',offset:.6},{transform:'scale(1)'}],560);return e};

// dobbelstenen van bot
const OG={1:[[0,0]],2:[[-9,-9],[9,9]],3:[[-10,-10],[0,0],[10,10]],4:[[-9,-9],[9,-9],[-9,9],[9,9]],5:[[-10,-10],[10,-10],[0,0],[-10,10],[10,10]],6:[[-10,-11],[-10,0],[-10,11],[10,-11],[10,0],[10,11]]};
const dob=n=>`<rect x="-23" y="-20" width="46" height="46" rx="10" fill="${INK}" opacity=".5"/><rect x="-23" y="-23" width="46" height="46" rx="10" fill="#f7ecd0" ${LN} stroke-width="3.500"/><path d="M-17 17h34" stroke="#cbb98c" stroke-width="3" stroke-linecap="round"/>${OG[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.300" fill="${n>4?'#c2182b':INK}"/>`).join('')}`;
const worp=async(ogen,links,y=128)=>{const l=ogen.map((n,i)=>{const e=hd(links?-40:940,y+90,dob(1+(n+i)%6));e.n=n;const x=links?110+i*62:790-i*62;ga(e,x,y,620+i*70,{boog:120,r:links?360:-360});e.r=0;return e});
 for(let k=0;k<7;k++){await w(85);l.forEach((e,i)=>e.innerHTML=dob(1+(e.n+k*2+i)%6))}
 l.forEach(e=>e.innerHTML=dob(e.n));stof(links?170:730,y+26,4,'#f0e4c4',HL,.6);await w(160);
 l.forEach(e=>{if(e.n>4){const g=zet(HL,e.x,y,`<polygon points="${STER(46,10,.68)}" fill="#ffd84a" ${LN} stroke-width="3"/>`);HL.insertBefore(g.b,e.b);pop(g);e.gl=g;an(e,[{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1.08)'}],300)}else an(e,[{opacity:1},{opacity:.45}],300)});await w(320);return l};
const raak=async(st,doel,hx,hy)=>{const r=st.filter(e=>e.n>4);await Promise.all(r.map(async(e,i)=>{await w(i*170);if(e.gl)weg(e.gl,150);await ga(e,hx,hy,270,{s:.7,r:200,easing:'ease-in'});klap(HL,hx,hy);schok(5,240);e.b.remove();if(doel[i])sterf(doel[i])}));await w(900)};

// kaarten
const KT={opmars:['V','De Opmars'],oogst:['VI','De Oogst'],heer:['VII','De Heer'],kolonisten:['III','Kolonisten'],bom:['VIII','Het Oordeel']};
const kaart=k=>k==='ink-v'||k==='ink-a'?`<rect x="-72" y="-121" width="144" height="246" rx="9" fill="${INK}" opacity=".55"/><image href="k/${k}.webp" x="-72" y="-124" width="144" height="247" style="clip-path:inset(0 round 9px)"/><rect x="-72" y="-124" width="144" height="247" rx="9" fill="none" ${LN} stroke-width="3"/>`:
 k?`<rect x="-72" y="-121" width="144" height="246" rx="9" fill="${INK}" opacity=".55"/><rect x="-72" y="-124" width="144" height="247" rx="9" fill="#efe3c4" ${LN} stroke-width="3"/><image href="k/${k}.webp" x="-63" y="-115" width="126" height="166"/><rect x="-63" y="-115" width="126" height="166" fill="none" ${LN} stroke-width="2.500"/><text y="82" text-anchor="middle" font-size="22" fill="${INK}">${KT[k][1]}</text><text y="107" text-anchor="middle" font-size="16" fill="${INK}">${KT[k][0]}</text>`:
 `<rect x="-72" y="-121" width="144" height="246" rx="9" fill="${INK}" opacity=".55"/><rect x="-72" y="-124" width="144" height="247" rx="9" fill="#16243f" ${LN} stroke-width="3"/><rect x="-64" y="-116" width="128" height="231" rx="5" fill="none" stroke="#e2b33c" stroke-width="2"/><image href="z/achter.webp" x="-56" y="-56" width="112" height="112"/>`;
const draai=async(e,html,ms=360)=>{await an(e,[{transform:'scaleX(1)'},{transform:'scaleX(0) translateY(-14px)'}],ms/2,{easing:'ease-in'});e.innerHTML=html;await an(e,[{transform:'scaleX(0) translateY(-14px)'},{transform:'scaleX(1)'}],ms/2)};

// koppen: elke speler is hetzelfde skelet in een kap, het gezicht doet de rest
const kopje=p=>`<g class="kop" data-s="rust"><circle r="50" fill="${INK}"/><circle r="46" fill="${DK[p]}"/><circle class="gloor" r="46" fill="#ff5a2a"/><circle r="46" fill="none" stroke="#e2b33c" stroke-width="4"/><g class="hf"><path d="M-40 44Q-46-6-28-30Q-14-46 4-46Q30-42 36-10Q42 20 40 44Q0 56-40 44Z" fill="${KL[p]}" ${LN} stroke-width="4"/><path d="M-26 34Q-32-4-18-22Q0-34 18-22Q32-4 26 34Q0 44-26 34Z" fill="${INK}"/><path d="M-20-2Q-20-23 0-23Q20-23 20-2Q20 8 14 12L11 20H-11L-14 12Q-20 8-20-2Z" fill="#f4ead0" ${LN} stroke-width="3"/><g class="kaak"><path d="M-10 19H10L8 30Q0 34-8 30Z" fill="#f4ead0" ${LN} stroke-width="3"/><path d="M-4 20v6M0 20v7M4 20v6" stroke="${INK}" stroke-width="2"/></g><path d="M-6 20v-5M-2 20v-6M2 20v-6M6 20v-5" stroke="${INK}" stroke-width="2"/><path d="M0 4L-3 10H3Z" fill="${INK}"/><g class="ogen"><ellipse class="oog" cx="-9" cy="-3" rx="6.500" ry="7" fill="${INK}"/><ellipse class="oog" cx="9" cy="-3" rx="6.500" ry="7" fill="${INK}"/><g class="kijk"><circle class="pup" cx="-9" cy="-3" r="2.600" fill="#ffe27a"/><circle class="pup" cx="9" cy="-3" r="2.600" fill="#ffe27a"/></g></g><g transform="translate(-9 -12)"><path class="bl" d="M-7 0H7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g><g transform="translate(9 -12)"><path class="brr" d="M-7 0H7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g></g></g>`;
const kop=(p,x,y,s=1)=>{const e=hd(x,y,kopje(p),s);e.k=e.firstChild;return e};
const stem=(e,s)=>{e.k.dataset.s=s};
const kijk=(e,x,y)=>{const d=Math.hypot(x,y)||1;e.k.style.setProperty('--kx',(x/d*3.4)+'px');e.k.style.setProperty('--ky',(y/d*3.2)+'px')};
const koppen=(s=.9)=>[null,kop(1,320,56,s),kop(2,450,56,s),kop(3,580,56,s)];

// tekens voor deals, zonder woorden
const TK={kaart:`<rect x="-12" y="-18" width="24" height="36" rx="4" fill="#16243f" ${LN} stroke-width="3"/><polygon points="${STER(9,4,.35)}" fill="#e2b33c"/>`,
vrede:`<path d="M0-20L17-13V0Q16 15 0 21Q-16 15-17 0V-13Z" fill="#9adf9f" ${LN} stroke-width="3"/><path d="M-8 0L-2 7L9-7" fill="none" ${LN} stroke-width="4.500"/>`,
zwaard:`<g fill="#fff" ${LN} stroke-width="2.500"><path d="M-19-19L-11-18L12 8L8 12L-18-11Z"/><path d="M19-19L11-18L-12 8L-8 12L18-11Z"/></g><path d="M4 16L16 4M-4 16L-16 4M10 10l7 7M-10 10l-7 7" ${LN} stroke-width="5"/>`,
leger:`<path d="M-13 20Q-15-4-6-10A8 8 0 1 1 6-10Q15-4 13 20Z" fill="#fff" ${LN} stroke-width="3"/>`,
kanniet:`<path d="M-9 20V7L-16-3Q-14-9-9-5L-7-1V-14Q-4-18-2-14V-17Q1-21 4-17V-14Q7-18 9-14V-9Q12-12 14-8V8L10 20Z" fill="#f4ead0" ${LN} stroke-width="3"/><path d="M-20 19L20-19" stroke="#e8455f" stroke-width="6" stroke-linecap="round"/>`,
jij:`<path d="M-20-7H-4L-2-13Q4-14 4-7H18Q22-3 18 2H8V8Q5 15-2 15H-20Z" fill="#f4ead0" ${LN} stroke-width="3"/>`,
ikdoe:`<path d="M-9 21V-19" ${LN} stroke-width="8"/><path d="M-9 21V-19" stroke="#f4ead0" stroke-width="3" stroke-linecap="round"/><path d="M-9-19H17L10-9L17 1H-9Z" fill="#ffd84a" ${LN} stroke-width="3"/>`};
const teken=(k,x,y,s=1,bg='#f4ead0')=>hd(x,y,`<circle r="31" fill="${INK}"/><circle r="28" fill="${bg}"/>${TK[k]}`,s);
const reset=()=>{beurt++;for(const e of [wereld,$('beeld'),$('donker')])e.getAnimations().forEach(a=>a.cancel());cm=[817,545,1];wereld.style.transform='none';WL.innerHTML='';HL.innerHTML='';podium.dataset.stil=''};
