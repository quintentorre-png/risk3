/* SCHETS · de tekenfuncties uit de schetsen van ronde 2
   GEMAAKT door tools/neem_schets.py uit ontwerp/animaties/ronde2. Niet met de hand wijzigen:
   pas de schets of het script aan en draai het script opnieuw.
   Elke scène is S.naam = { d: duur in tellen, f: t => teken }. src/ani/schetslaag.js speelt ze af. */
const SCHETS=(()=>{
const VELD=WERELD_VELD,D=WERELD_LEVEN,ANDER=typeof WERELD_BORD!=='undefined'; /* ANDER: een ander bord dan Kruisvuur */
let BASIS=new DOMMatrix,HAAK={},WIE='Blauw',WZ=['hoofdstad','holy','boer'],WP=null,KOST=1,DOEL=24,RINGY=800;
// ===== doek.js
// Tekenkern van de schetsen. Alles staat op één canvas, in bordmaten (1635 bij 1090).
// Een scène is een zuivere functie van de tijd: f(t) tekent het beeld op tijdstip t en onthoudt niets.
// Daardoor kun je vooruit- en terugspoelen, vertragen en elk beeldje los nakijken.
const W=1635,H=1090,INK='#18121e',BOT='#f4ead0',GOUD='#ffd23f',MANA='#7fe3ee',BLOED='#a3172a',NACHT='#0b1030',PI=Math.PI,TAU=PI*2;
const KL=['#2f86f0','#d3202f','#f4c20d','#1d1822'],DK=['#143c70','#5e0e15','#7a5700','#0c0a0e'];
let c=null;const B={};
const BEELD='kelkD kelkD-m raam-breed raam-roos perkament duif hart klok toren-donker toren-licht zeehoek kelkA kelkA-m kelkB kelkB-m kelkC kelkC-m water druppel van-aanval van-loop raam-aanval raam-loop lijst hand-zwaard hand-staf handen wiel kelk kaart hand zon maan wiek vesting boerderij schutterstoren leger0 leger1 leger2 leger3 legerb ruiter0 ruiter1 ruiter2 ruiter3 ruiterb opm-v opm-a k1-1 k2-1 k3-1 k4-1 k5-1 k6-1 k7-1 k8-1 k9-1 k10-1 k11-1 z-achter z-boerderijen z-gebieden z-holy z-hoofdstad z-rond z-steden z-tweede'.split(' ');
const laadBeelden=meld=>{let n=0;return Promise.all(BEELD.map(k=>new Promise(r=>{const i=new Image;i.onload=i.onerror=()=>{B[k]=i;meld&&meld(++n/BEELD.length);r()};i.src='a/'+k+'.webp'})))};

// ---------- tijd ----------
const kl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const P=(t,a,b)=>kl((t-a)/(b-a));                                  // voortgang tussen twee tijdstippen
const uit=t=>1-(1-t)**3,uit5=t=>1-(1-t)**5,inn=t=>t*t*t,io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,sn=t=>t*t*(3-2*t);
const veer=t=>t<=0?0:t>=1?1:1+2.7*(t-1)**3+1.7*(t-1)**2;           // schiet iets door
const elas=t=>t<=0?0:t>=1?1:2**(-9*t)*Math.sin((t*10-.75)*TAU/3)+1;
const stuit=t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375};
const h=(i,s=0)=>{const q=Math.sin(i*127.1+s*311.7+9.7)*43758.5453;return q-Math.floor(q)}; // vast toeval
const hz=(i,s)=>h(i,s)*2-1;
const golf=(t,f=1,a=0)=>Math.sin(t*f*TAU+a);
const env=(t,a,b,ia=.3,ub=.3)=>Math.min(P(t,a,a+ia),1-P(t,b-ub,b)); // op en weer af
const stil=(t,...st)=>{let q=t;for(const [a,d] of st){if(t>a)q-=Math.min(d,t-a)*.93}return q}; // hitstop: tijd staat bijna stil

// ---------- doek ----------
const met=(f,x=0,y=0,s=1,r=0,a=1,sy=s)=>{if(a<=.003)return;c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||sy!==1)c.scale(s||1e-4,sy||1e-4);c.globalAlpha*=kl(a);f();c.restore()};
/* KD: het venster waar de camera van een schets om draait en binnen blijft. Standaard het toneel van 1635 bij 1090; op een ander bord zet de schetslaag het thuisvenster van dat bord */
const KD0={x:0,y:0,w:W,h:H};let KD=KD0;
const camera=(x,y,z=1,vrij=0)=>{if(!vrij){x=kl(x,KD.x+KD.w/2/z,KD.x+KD.w-KD.w/2/z);y=kl(y,KD.y+KD.h/2/z,KD.y+KD.h-KD.h/2/z)}c.translate(KD.x+KD.w/2,KD.y+KD.h/2);c.scale(z,z);c.translate(-x,-y)};
const wereld=(f,[x,y,z,vrij]=[KD.x+KD.w/2,KD.y+KD.h/2,1],[k=0,t=0]=[])=>{if(HAAK.vast){f();return}c.save();if(k>.05){z=Math.max(z,1+k/500);c.translate(hz(Math.floor(t*40),1)*k,hz(Math.floor(t*40),2)*k)}camera(x,y,z,vrij);HAAK.cam&&HAAK.cam(x,y,z,vrij);f();c.restore()};
/* Q 28-12 13:28: het bord is altijd de achtergrond. Een donkere waas over het hele scherm wordt dus nooit dichter dan half; een lichtflits mag wel vol. */
const somber=k=>{const [r,g,b]=rgb(k);return r+g+b<300};
const vol=(kleur,a=1)=>{if(a<=0)return;if(somber(kleur))a=Math.min(a,.5);c.save();c.setTransform(BASIS);c.globalAlpha=kl(a);c.fillStyle=kleur;c.fillRect(-900,-400,W+1800,H+800);c.restore()};
const meng=(m,f)=>{c.save();c.globalCompositeOperation=m;f();c.restore()};
const pl=k=>B[k]&&B[k].width?B[k]:null;
const prent=(k,x,y,b,{r=0,a=1,sx=1,sy=1,ax=.5,ay=.5,f=''}={})=>{const i=pl(k);if(!i||a<=0)return;const hh=b*i.height/i.width;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);c.globalAlpha*=kl(a);if(f)c.filter=f;c.drawImage(i,-b*ax,-hh*ay,b,hh);c.restore()};
const VP=VELD.map(v=>new Path2D(v.d));
const tekenBord=()=>{};
const inVeld=(q,f)=>{c.save();c.clip(VP[q]);f();c.restore()};
// donkere lucht boven het bord, voor als de camera omhoog kijkt
const lucht=(t,k='#07050f',a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle='#07050f';c.fillRect(-3000,-3000,8000,2992);const g=c.createLinearGradient(0,-10,0,190),q=rgb(k).join();g.addColorStop(0,`rgba(${q},1)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fillRect(-3000,-12,8000,204);c.restore()};
const LP=f=>{const v=VELD[f];return f===0&&!ANDER?[672,655]:v.t==='Manabron'?[v.nat[0]+8,v.nat[1]+66]:v.t==='Boerderij'?[v.c[0],v.c[1]+48]:v.c};

// ---------- licht ----------
const GL={};const rgb=k=>{k=k.replace('#','');return [0,2,4].map(i=>parseInt(k.substr(i,2),16))};
const gloedB=k=>{if(GL[k])return GL[k];const d=document.createElement('canvas');d.width=d.height=128;const x=d.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64),q=rgb(k).join();for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(${q},${((1-i/8)**2).toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,128,128);return GL[k]=d};
const gloed=(x,y,r,k='#ffe7a0',a=1,sy=1)=>{if(a<=.004||r<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=kl(a);c.drawImage(gloedB(k),x-r,y-r*sy,r*2,r*2*sy);c.restore()};
const donkerVlek=(x,y,r,k='#000000',a=1,sy=1)=>{if(a<=.004)return;c.save();c.globalAlpha*=kl(a);c.drawImage(gloedB(k),x-r,y-r*sy,r*2,r*2*sy);c.restore()};
const ring=(x,y,r,b,k='#ffffff',a=1,sy=1)=>{if(a<=0||r<=0)return;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.scale(1,sy);const q=rgb(k).join(),g=c.createRadialGradient(0,0,Math.max(0,r-b),0,0,r+b);g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(.6,`rgba(${q},${.8*a})`);g.addColorStop(.72,`rgba(255,255,255,${.6*a})`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,r+b,0,TAU);c.fill();c.restore()};
// het hele bord donker, met een lichte plek
const nacht=(a,x,y,r,k=NACHT,sy=.75)=>{if(a<=0)return;a=Math.min(a,.55);const q=rgb(k).join();c.save();c.translate(x??W/2,y??H/2);c.scale(1,sy);const g=c.createRadialGradient(0,0,r*.25||1,0,0,r||1);g.addColorStop(0,`rgba(${q},${r?0:a})`);g.addColorStop(1,`rgba(${q},${a})`);c.fillStyle=g;c.fillRect(-4000,-4000,8000,8000);c.restore()};
const rand=(k='#000000',a=.6)=>{const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95),q=rgb(k).join();g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(1,`rgba(${q},${a})`);c.fillStyle=g;c.fillRect(-900,-400,W+1800,H+800)};

// ---------- inkt: dikke zwarte lijn, vlakke kleur, net als het bord ----------
const inkt=(d,vul,b=4,lijn=INK)=>{const p=d instanceof Path2D?d:new Path2D(d);c.lineJoin=c.lineCap='round';if(vul){c.fillStyle=vul;c.fill(p)}if(b){c.strokeStyle=lijn;c.lineWidth=b;c.stroke(p)}};
const lijn=(d,k,b,rnd_=5)=>{const p=d instanceof Path2D?d:new Path2D(d);c.lineJoin=c.lineCap='round';if(rnd_){c.strokeStyle=INK;c.lineWidth=b+rnd_;c.stroke(p)}c.strokeStyle=k;c.lineWidth=b;c.stroke(p)};
const veelh=pts=>{const p=new Path2D;pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
const vloei=(pts,dicht=true)=>{const p=new Path2D,n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];if(dicht){p.moveTo(...m(pts[n-1],pts[0]));for(let i=0;i<n;i++)p.quadraticCurveTo(...pts[i],...m(pts[i],pts[(i+1)%n]));p.closePath()}else{p.moveTo(...pts[0]);for(let i=1;i<n-1;i++)p.quadraticCurveTo(...pts[i],...m(pts[i],pts[i+1]));p.lineTo(...pts[n-1])}return p};
const sterP=(R,n=8,q=.42,r0=0)=>veelh(Array.from({length:n*2},(_,k)=>{const a=k*PI/n-PI/2+r0,r=k%2?R*q:R;return [r*Math.cos(a),r*Math.sin(a)]}));
const cirkel=(x,y,r,vul,b=4,k)=>{const p=new Path2D;p.arc(x,y,Math.max(0,r),0,TAU);inkt(p,vul,b,k)};
const vlam=(x,y,g,t,i=0,ks=['#c8281a','#ff7a2b','#ffd36b'])=>{const w=k=>golf(t,1.7+h(i)*.6,i*1.9+k)*g*.13;const v=(s,k)=>{const z=g*s;return new Path2D(`M${x-z*.32} ${y}C${x-z*.5+w(1)*.4} ${y-z*.45} ${x-z*.12+w(2)} ${y-z*.55} ${x+w(3)*1.5} ${y-z}C${x+z*.1+w(2)} ${y-z*.62} ${x+z*.52+w(1)*.4} ${y-z*.5} ${x+z*.32} ${y}Q${x} ${y+z*.12} ${x-z*.32} ${y}Z`)};inkt(v(1),ks[0],Math.max(2,g*.05));inkt(v(.68),ks[1],0);inkt(v(.36),ks[2],0)};
const wolkje=(x,y,r,vul=BOT,a=1,b=3,schaduw='rgba(24,18,30,.22)')=>{if(a<=0||r<=.5)return;c.save();c.globalAlpha*=kl(a);cirkel(x,y,r,vul,b);c.beginPath();c.arc(x,y,r*.72,.35,1.75);c.strokeStyle=schaduw;c.lineWidth=r*.28;c.stroke();c.restore()};
// grote inktwolk: eerst alle randen, dan alle vulling, zodat het één wolk is
const wolk=(bol,vul,b=5,arc=INK)=>{c.fillStyle=INK;bol.forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r+b,0,TAU);c.fill()});c.fillStyle=vul;bol.forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});c.strokeStyle=arc;c.lineWidth=b*.6;c.lineCap='round';bol.forEach(([x,y,r],i)=>{if(i%2)return;c.beginPath();c.arc(x,y,r*.68,3.6+h(i),5+h(i));c.stroke()})};

// ---------- deeltjes, ook een functie van de tijd ----------
const deel=(t,t0,n,f)=>{for(let i=0;i<n;i++){const o=f(i),u=t-t0-(o.na||0);if(u<=0||u>=o.l)continue;const q=u/o.l,w=o.w??1.6,k=w?(1-Math.exp(-w*u))/w:u;
 const x=o.x+(o.vx||0)*k+(o.zw?golf(u,o.zw,i)*(o.zb||10):0),y=o.y+(o.vy||0)*k+(o.g||0)*u*u/2,r=o.r*(o.gr?mix(1,o.gr,uit(q)):1),a=o.a??(1-inn(q));
 if(o.s==='gloed'){gloed(x,y,r,o.k,(1-q)*(o.al??1))}
 else if(o.s==='vonk'){const vx=(o.vx||0)*Math.exp(-w*u),vy=(o.vy||0)*Math.exp(-w*u)+(o.g||0)*u;c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=1-q;c.strokeStyle=o.k;c.lineWidth=r;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-vx*.045,y-vy*.045);c.stroke();c.restore()}
 else if(o.s==='stof')wolkje(x,y,r*(1-inn(q)*.9),o.k||BOT,1,o.b??2.6);
 else if(o.s==='brok')met(()=>inkt(veelh([[-r,-r*.5],[-r*.2,-r],[r,-r*.4],[r*.7,r*.8],[-r*.6,r*.7]]),o.k,o.b??2.6),x,y,1,(o.d||5)*u*(i%2?1:-1)+i,a);
 else if(o.s==='as')met(()=>{c.fillStyle=o.k;c.fill(veelh([[-r,-r*.6],[r*.8,-r],[r,r*.7],[-r*.5,r]]))},x,y,1,(o.d||3)*u+i,a);
 else if(o.s==='graan')met(()=>graan(r),x,y,1,(o.d||4)*u*(i%2?1:-1),a);
 else if(typeof o.s==='function')met(()=>o.s(r,i,q),x,y,1,(o.r0||0)+(o.d||0)*u,a);
 else{c.save();c.globalAlpha*=a;c.fillStyle=o.k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore()}}};
const graan=r=>{lijn(`M0 ${r}L0 ${-r*.4}`,'#d9962a',r*.13,r*.1);const k_=new Path2D;for(let k=0;k<3;k++)for(const s of [-1,1]){const y=r*.1-k*r*.3;k_.moveTo(0,y);k_.quadraticCurveTo(s*r*.44,y-r*.1,s*r*.27,y-r*.46);k_.quadraticCurveTo(-s*r*.02,y-r*.3,0,y)}k_.moveTo(0,-r*.62);k_.quadraticCurveTo(r*.24,-r*.9,0,-r*1.2);k_.quadraticCurveTo(-r*.24,-r*.9,0,-r*.62);inkt(k_,GOUD,r*.055)};
const stofring=(t,t0,x,y,n=12,kr=170,k=BOT,r=11)=>deel(t,t0,n,i=>{const a=i/n*TAU+h(i),v=kr*(.6+h(i,1)*.7);return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.42-20,r:r*(.6+h(i,2)*.8),l:.5+h(i,3)*.4,s:'stof',k,w:3}});
const vonken=(t,t0,x,y,n=30,kr=500,ks=['#fff1c0','#ffd36b','#ff7a2b'],g=500)=>deel(t,t0,n,i=>{const a=h(i)*TAU,v=kr*(.25+h(i,1));return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-kr*.2,g,r:2+h(i,2)*3,l:.3+h(i,3)*.7,s:'vonk',k:ks[i%ks.length]}});

// ---------- stukken en steden ----------
const stuk=(p,x,y,{ruiter=false,s=1.3,r=0,a=1,sx=1,sy=1,sch=1,f=''}={})=>{if(HAAK.geenStuk)return;const b=ruiter?80:52;if(sch>0){c.save();c.globalAlpha*=.38*a*sch;c.fillStyle=INK;c.beginPath();c.ellipse(x+3*s,y+3*s,b*.42*s,8*s,0,0,TAU);c.fill();c.restore()}prent((ruiter?'ruiter':'leger')+p,x,y+6*s,b*s,{r,a,sx,sy,ay:1,f})};
const HOEK=[[0,0],[42,10],[-42,12],[17,36],[-23,38],[58,40]];
const groep=(p,x,y,n,o={})=>{for(let i=0;i<n;i++)stuk(p,x+HOEK[i][0],y+HOEK[i][1],typeof o==='function'?o(i):o)};
/* het kader van een stad is anderhalf keer zo breed als vroeger (tools/steden.py); b blijft de oude maat */
const STADMAAT=1.5;
const stad=(k,x,y,b=88,o={})=>HAAK.geenStuk?0:prent(k,x,y,b*STADMAAT,{ay:.89,...o});
// een stuk dat van a naar b waggelt, stijf karton op zijn voet; q = 0..1
const hop=(p,x1,y1,x2,y2,q,n=3,o={})=>{const f=q*n%1,b=q<=0||q>=1?0:Math.sin(f*PI),l=q>0&&q<1?(Math.floor(q*n)%2?1:-1)*.17*b:0;const x=mix(x1,x2,q),y=mix(y1,y2,q);c.save();c.globalAlpha*=.3;c.fillStyle=INK;c.beginPath();c.ellipse(x+4,y+4,20*(1-b*.35),7*(1-b*.35),0,0,TAU);c.fill();c.restore();stuk(p,x,y-b*(o.hoog||14),{...o,sch:0,r:l});return[x,y,b]};
const langs=(pts,q)=>{let L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const d=kl(q)*L.at(-1);let i=1;while(i<L.length-1&&L[i]<d)i++;const u=(d-L[i-1])/(L[i]-L[i-1]||1);return[mix(pts[i-1][0],pts[i][0],u),mix(pts[i-1][1],pts[i][1],u),Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0])]};
const bocht=(pts,n=14)=>{const o=[];for(let i=0;i<pts.length-1;i++){const p=[pts[i-1]||pts[i],pts[i],pts[i+1],pts[i+2]||pts[i+1]];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(a=>.5*(2*p[1][a]+(p[2][a]-p[0][a])*t+(2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t*t+(3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*t**3)))}}o.push(pts.at(-1));return o};
const vlag=(p,x,y,t,s=1,q=1)=>met(()=>{lijn('M0 0V-74','#f0e4c4',4);const g=i=>golf(t,1.3,-i*.9)*4*(i/4),X=i=>3+i*13*q,p1=[0,1,2,3,4].map(i=>[X(i),-72+g(i)]),p2=[4,3,2,1,0].map(i=>[X(i),-40+g(i)]);inkt(veelh([...p1,...p2]),KL[p],4);cirkel(0,-77,5,GOUD,3)},x,y,s);
const bezet=()=>{};
const druppel=(x,y,s=1,r=0,a=1)=>met(()=>{inkt('M0-20C11-5 16 3 16 11A16 16 0 0 1-16 11C-16 3-11-5 0-20Z',MANA,4);inkt('M-8 11a8 8 0 0 0 6 8',null,3.4,'#fff')},x,y,s,r,a);
const schrift=(s,x,y,g=60,{k='#fff',b=.16,a=1,f='Kopletter,Alegreya Sans,serif',ls=0}={})=>{c.save();c.globalAlpha*=kl(a);c.font=`700 ${g}px ${f}`;c.textAlign='center';c.textBaseline='middle';if(ls)c.letterSpacing=ls+'px';if(b){c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=g*b;c.strokeText(s,x,y)}c.fillStyle=k;c.fillText(s,x,y);c.restore()};

// ---------- kaarten ----------
const rrect=(x,y,b,g,r)=>{const p=new Path2D;p.roundRect(x,y,b,g,r);return p};
// kaart plat; bron is een prent of een canvas
const kaart=(bron,x,y,b=300,{r=0,a=1,sx=1,glim=-1,hoes=true}={})=>{const g=b*12/7,i=typeof bron==='string'?pl(bron):bron;met(()=>{c.fillStyle='rgba(12,8,18,.5)';c.fill(rrect(-b/2+5,-g/2+9,b,g,b*.05));c.save();c.clip(rrect(-b/2,-g/2,b,g,b*.05));if(i)c.drawImage(i,-b/2,-g/2,b,g);else{c.fillStyle='#16243f';c.fillRect(-b/2,-g/2,b,g)}if(glim>=0&&glim<=1){c.globalCompositeOperation='lighter';const gx=mix(-b*1.3,b*1.3,glim),q=c.createLinearGradient(gx-b*.4,0,gx+b*.4,b*.25);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(-b/2,-g/2,b,g)}c.restore();inkt(rrect(-b/2,-g/2,b,g,b*.05),null,b*.018);if(hoes)inkt(rrect(-b/2-b*.022,-g/2-b*.022,b*1.044,g+b*.044,b*.06),null,b*.008,'rgba(255,255,255,.55)')},x,y,1,r,a);if(sx!==1);};
// kaart in de ruimte: draait om zijn staande as, met perspectief (in smalle stroken getekend)
const kaart3=(voor,achter,x,y,b,hoek,kantel=0,a=1)=>{const g=b*12/7,ca=Math.cos(hoek),sa=Math.sin(hoek),vz=ca>=0,i=pl(vz?voor:achter)||(/^rug/.test(vz?voor:achter)?pl('rug'):null);if(!i)return;const n=40,D3=b*4.2,pr=u=>{const X=u*ca*b,Z=u*sa*b,k=D3/(D3+Z);return[X*k,k]};met(()=>{const N=[pr(-.5),pr(.5)];c.save();c.translate(b*.05,b*.09);c.fillStyle='rgba(8,6,16,.45)';c.fill(veelh([[N[0][0],-g/2*N[0][1]],[N[1][0],-g/2*N[1][1]],[N[1][0],g/2*N[1][1]],[N[0][0],g/2*N[0][1]]]));c.restore();
 for(let k=0;k<n;k++){const u=-.5+k/n,[x1,k1]=pr(u),[x2,k2]=pr(u+1/n),l=Math.min(x1,x2),br=Math.abs(x2-x1)+.8,km=(k1+k2)/2,s=vz?k/n:1-(k+1)/n;c.drawImage(i,s*i.width,0,i.width/n,i.height,l,-g/2*km,br,g*km)}
 const [p,q]=N;const d=1-Math.abs(ca);c.fillStyle=`rgba(8,8,24,${d*.5})`;const o=veelh([[p[0],-g/2*p[1]],[q[0],-g/2*q[1]],[q[0],g/2*q[1]],[p[0],g/2*p[1]]]);c.fill(o);inkt(o,null,b*.02)},x,y,1,kantel,a)};
// ruis voor verbranden, inkt en scheuren
const RB=140,RH=240;const RUIS=(()=>{const v=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),fx=sn(x-X),fy=sn(y-Y),q=(a,b)=>h(a*17+b*131,s);return mix(mix(q(X,Y),q(X+1,Y),fx),mix(q(X,Y+1),q(X+1,Y+1),fx),fy)};const o=new Float32Array(RB*RH);for(let y=0;y<RH;y++)for(let x=0;x<RB;x++)o[y*RB+x]=v(x/22,y/22,1)*.55+v(x/9,y/9,2)*.3+v(x/3.5,y/3.5,3)*.15;return o})();
const doekje=(b,g)=>{const d=document.createElement('canvas');d.width=b;d.height=g;return d},M1=doekje(RB,RH),M2=doekje(RB,RH),K1=doekje(420,720),m1=M1.getContext('2d'),m2=M2.getContext('2d'),k1=K1.getContext('2d');
// afstand(x,y) 0..1 zegt waar het begint; geeft een kaart terug waar p van weg is, met gekleurde rand
const verteer=(bron,p,afstand,kleur,{rand=.09,ruw=.35,onder=null}={})=>{const A=m1.createImageData(RB,RH),E=m2.createImageData(RB,RH);for(let y=0;y<RH;y++)for(let x=0;x<RB;x++){const i=y*RB+x,d=afstand(x/RB,y/RH)*(1-ruw)+RUIS[i]*ruw-p*(1.02+rand)+rand;A.data[i*4+3]=d>0?255:d>-.01?(1+d*100)*255:0;if(d>0&&d<rand){const u=1-d/rand,k=kleur(u);E.data[i*4]=k[0];E.data[i*4+1]=k[1];E.data[i*4+2]=k[2];E.data[i*4+3]=k[3]}}
 m1.putImageData(A,0,0);m2.putImageData(E,0,0);k1.globalCompositeOperation='source-over';k1.clearRect(0,0,420,720);k1.drawImage(M1,0,0,420,720);k1.globalCompositeOperation='source-in';const i=pl(bron);if(i)k1.drawImage(i,0,0,420,720);k1.globalCompositeOperation='source-atop';k1.drawImage(M2,0,0,420,720);if(onder){k1.globalCompositeOperation='destination-over';const o=pl(onder);if(o)k1.drawImage(o,0,0,420,720)}return K1};
const gloeirand=u=>u<.3?[60,20,18,u/.3*230]:u<.62?[190,44,22,245]:u<.85?[255,140,40,255]:[255,236,170,255];
const S={}; // de schetsen: naam -> {d: duur in seconden, f: t => teken}
const sterrand=u=>u>.6?[235,248,255,255*Math.min(1,u*1.2)]:[110,170,255,255*u*1.3];

// ===== figuren.js
// Getekende mensen in de lijn van het bord. Ze hangen niet aan de speelkaarten, dus een nieuw kaartbeeld breekt niets.
const HUID=['#f0c79a','#d99f6c','#a86c42','#f6d9bd'];
const spiegel=f=>{c.save();c.scale(-1,1);f();c.restore()};
const plooi=(...d)=>d.forEach(q=>inkt(q,null,3.6,'rgba(24,18,30,.55)'));
// oude reiziger met kap en baard, kijkt naar rechts; hand op (178,-116)
const monnikT=(t,loop=0)=>{const s=loop?Math.sin(t*5)*10:0,w=golf(t,.3)*5;
 lijn(`M118-250L${134+s*.4} 305`,'#7a5230',11,8);
 inkt(`M${-60+s} 292q36-12 62 14h-70ZM${40-s} 292q36-12 62 14h-70Z`,'#5a3a29',7);
 inkt(vloei([[-168+w,300],[-130,120],[-108,-20],[-92,-150],[-30,-232],[50,-226],[88,-150],[100,-20],[112,120],[138,296],[60,312],[-60,312]]),'#4a5480',9);
 c.save();c.clip(vloei([[-168+w,300],[-130,120],[-108,-20],[-92,-150],[-30,-232],[50,-226],[88,-150],[100,-20],[112,120],[138,296],[60,312],[-60,312]]));c.fillStyle='rgba(20,18,58,.38)';c.fill(new Path2D('M-190 330Q-110 90-96-160L-20-230Q-60 40-60 330Z'));c.fillStyle='rgba(255,206,120,.3)';c.fill(new Path2D('M150 330Q118 60 84-150L62-190Q74 60 86 330Z'));c.restore();
 plooi('M-40-80Q-60 120-84 296','M10-60Q8 120-6 304','M56-40Q66 140 78 300','M-86 20Q-100 170-128 290');
 inkt('M-98 10Q0 44 102 6L104 30Q0 70-102 36Z','#8a5a33',6);inkt('M22 36Q30 90 18 128M36 36Q50 80 46 118',null,8);inkt('M22 36Q30 90 18 128M36 36Q50 80 46 118',null,3.4,'#d8c39a');
 // gezicht
 inkt('M46-292Q98-294 102-252L122-226Q122-216 104-214Q104-190 78-182Q50-184 42-214Z',HUID[0],7);inkt('M84-256q10-4 18 1',null,6,'#e8e4dc');cirkel(94,-243,3.6,INK,0);plooi('M70-232q8 8 4 18');
 inkt(vloei([[60,-214],[84,-206],[104,-206],[112,-190],[104,-120],[78+w,-54],[58,-110],[44,-170]]),'#eceae4',7);plooi('M78-196Q92-140 80-86','M62-190Q74-140 74-100');
 inkt(vloei([[-62,-150],[-92,-236],[-40,-322],[44,-336],[100,-300],[112,-262],[84,-286],[52,-270],[44,-214],[60,-160],[0,-128]]),'#5c679a',9);plooi('M-50-190Q-62-270 0-302','M-14-160Q-10-240 30-286');
 // arm met de lantaarn
 inkt(vloei([[-30,-140],[40,-150],[120,-138],[168,-130],[160,-78],[112,-44],[60,-52],[-10,-70]]),'#5c679a',8);plooi('M60-120Q100-110 150-112','M70-84Q100-84 128-92');inkt('M154-134Q182-142 192-124Q194-104 176-98L154-96Z',HUID[0],6.5);plooi('M170-122h18M170-112h18')};
// koning of koningin, kijkt naar rechts, hand op (232,40)
const vorstT=(t,{k='#b3202e',d='#6e1218',vr=0,huid=HUID[0],haar='#5a3424'}={})=>{const w=golf(t,.35,vr)*6;
 const M=vloei([[-190+w,430],[-150,240],[-104,40],[-86,-80],[-30,-128],[40,-122],[74,-60],[84,60],[96,240],[120,430]]);
 inkt(M,k,9);c.save();c.clip(M);c.fillStyle=d;c.fill(new Path2D('M-230 460Q-130 160-90-90L-30-130Q-90 160-100 460Z'));c.fillStyle='rgba(255,220,150,.22)';c.fill(new Path2D('M130 460Q98 160 70-70L52-100Q62 160 76 460Z'));for(let i=0;i<16;i++)met(()=>{c.fillStyle=GOUD;c.fill(sterP(11,4,.4))},-90+(i%4)*52+(i>>2)%2*24,20+(i>>2)*104);c.restore();
 inkt(`M-190 400Q-40 446 118 402L122 434Q-30 480-196 432Z`,BOT,7);for(let i=0;i<9;i++)inkt(`M${-170+i*33} ${420+Math.sin(i/8*PI)*16}l4 11`,null,7);
 plooi('M-36 0Q-56 200-70 410','M20 10Q26 200 30 416');inkt('M-84 66Q0 96 84 60L86 84Q0 122-88 92Z',GOUD,6);cirkel(2,93,14,'#234a86',5);
 // hoofd
 if(vr)inkt(vloei([[-40,-250],[14,-272],[30,-230],[-10,-150],[-30,-60],[-52,60+w],[-92,70+w],[-86,-60],[-70,-180]]),haar,7);
 inkt('M-30-100V-160H26V-108Q0-84-30-100Z',huid,6);
 inkt('M-36-150Q-56-248 8-258Q58-256 60-212L78-184Q78-174 60-172Q60-146 38-138Q6-128-36-150Z',huid,7);
 if(vr){inkt('M58-166q-14 4-18-2q8-7 18-5Z','#c2182b',3);inkt('M34-206q10-8 20-2',null,5);inkt('M54-207l8-5',null,3.4);c.fillStyle='rgba(226,90,90,.4)';c.beginPath();c.arc(28,-180,12,0,TAU);c.fill();inkt(vloei([[-40,-240],[20,-268],[56,-246],[30,-238],[6,-214],[-8,-180],[-34,-170]]),haar,6)}
 else{inkt(vloei([[-34,-180],[-8,-186],[4,-166],[40,-168],[62,-160],[60,-120],[30,-86],[-10,-106],[-38,-140]]),haar,7);plooi('M10-150Q20-124 30-104','M34-150Q40-130 40-112');cirkel(46,-204,4.4,INK,0);inkt('M34-220q12-6 24 0',null,6,haar);inkt(vloei([[-44,-170],[-52,-232],[0,-266],[50,-246],[14,-232],[-8,-206],[-12,-176]]),haar,6)}
 met(()=>kroonT(.44),6,-272,1,-.05);
 inkt('M-60-116Q0-74 60-112L74-84Q0-38-78-86Z',BOT,7);for(let i=0;i<5;i++)inkt(`M${-48+i*24} ${-86+Math.sin(i/4*PI)*16}l3 10`,null,6);
 // arm naar de ander
 inkt(vloei([[-30,-60],[40,-70],[120,-30],[196,8],[196,64],[150,92],[84,72],[-20,20]]),k,8);inkt('M188 2L206 10V66L186 72Z',GOUD,6);plooi('M40-20Q100 10 160 30','M30 10Q80 40 130 56');
 inkt('M204 18Q232 12 246 30Q252 50 236 62L204 60Z',huid,6.5);plooi('M226 34h18M224 46h20')};
// het rad, met een kroon erop; hoek = stand van de spaken
const radT=(R,hoek,t)=>{gloed(0,0,R*1.6,'#8fe8ea',.25);cirkel(R*.05,R*.09,R*1.02,'rgba(8,10,24,.5)',0);cirkel(0,0,R,'#c98a1e',R*.035);cirkel(0,0,R*.8,'#0f3a48',R*.03);const g=c.createRadialGradient(0,0,4,0,0,R*.78);g.addColorStop(0,'#2aa0a8');g.addColorStop(1,'#0f3a48');c.fillStyle=g;c.beginPath();c.arc(0,0,R*.785,0,TAU);c.fill();c.save();c.rotate(hoek);
 for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);inkt(veelh([[R*.1,-R*.06],[R*.79,-R*.04],[R*.79,R*.04],[R*.1,R*.06]]),'#e2a52b',R*.022);inkt(`M${R*.2} ${R*.012}H${R*.76}`,null,R*.012,'#8a5a14');met(()=>inkt('M0-20C11-5 16 3 16 11A16 16 0 0 1-16 11C-16 3-11-5 0-20Z',i%2?'#c2182b':MANA,4.5),R*.9,0,R*.0045,PI/2);c.restore();c.save();c.rotate(i*PI/4+PI/8);inkt(`M${R*.83} 0H${R*.97}`,null,R*.016);c.restore()}c.restore();
 cirkel(0,0,R*.17,GOUD,R*.026);met(()=>inkt(sterP(R*.12,8,.45),BOT,R*.014),0,0,1,-hoek*.5);inkt((()=>{const p=new Path2D;p.arc(0,0,R*.9,PI*1.08,PI*1.42);return p})(),null,R*.035,'rgba(255,244,200,.7)');met(()=>kroonT(.0042*R),0,-R*1.2)};
// grote hand uit de lucht die iets vasthoudt, komt van links
const handT=()=>{inkt(vloei([[-900,-1500],[-640,-1560],[-300,-660],[-170,-370],[-70,-130],[-110,-60],[-190,-70],[-300,-240],[-520,-720]]),'#4c7a3a',11);plooi('M-560-1000Q-280-300-150-110','M-440-1000Q-200-340-110-140');inkt('M-200-96L-60-166L-42-124L-184-48Z',GOUD,9);
 inkt(vloei([[-176,-64],[-60,-116],[-4,-60],[0,10],[-40,64],[-120,60],[-176,10]]),HUID[0],9);for(let i=0;i<4;i++)inkt(rrect(-66+i*6,-6+i*27,150-i*13,32,16),HUID[0],8);plooi('M28 4h16M28 31h14M26 58h12');inkt(vloei([[-90,-84],[-34,-110],[30,-86],[70,-52],[52,-30],[8,-44],[-50,-44]]),HUID[0],8);inkt('M44-54q14 4 18 12',null,4)};

// achterkant van een kaart, zodat je niet ziet wat een ander trekt
B.rug=(()=>{const d=document.createElement('canvas');d.width=350;d.height=600;const oud=c;c=d.getContext('2d');c.fillStyle='#16275a';c.fillRect(0,0,350,600);inkt(rrect(18,18,314,564,14),null,5,GOUD);inkt(rrect(30,30,290,540,8),null,2,GOUD);for(let i=0;i<40;i++)met(()=>{c.fillStyle='#e8d9a0';c.fill(sterP(4+h(i)*5,4,.35))},44+h(i,1)*262,44+h(i,2)*512);met(()=>{for(let i=0;i<16;i++){c.rotate(TAU/16);inkt(i%2?'M-9-62L0-104L9-62Z':'M-9-62Q6-84-4-112Q18-88 9-62Z',GOUD,4)}cirkel(0,0,62,GOUD,6);cirkel(0,0,40,'#16275a',4);inkt(sterP(30,8,.45),BOT,3)},175,300);c=oud;return d})();
// ridder van voren, handen om een zwaard op hoogte hy (0 = borst, -260 = boven het hoofd)
const heerT=(t,hy,zw=1)=>{const w=golf(t,.4)*12;
 inkt(vloei([[-150,-150],[-290+w,120],[-380+w,470],[-190,440],[0,490],[190,440],[380+w,470],[290+w,120],[150,-150]]),'#a01a28',11);plooi('M-190 0Q-270 220-300 420','M190 0Q270 220 300 420','M-150 60Q-200 260-210 410','M150 60Q200 260 210 410');
 inkt('M-130 470L-104 170H104L130 470Z','#6d6b80',10);plooi('M0 180V460','M-62 190L-76 460','M62 190L76 460');
 inkt('M-150-110Q-170 60-104 200Q0 236 104 200Q170 60 150-110Q80-160 0-160T-150-110Z','#a8a6b6',11);inkt('M0-150Q22 30 0 214Q80 226 104 200Q170 60 150-110Q80-156 0-150Z','#84829a',0);inkt('M-150-110Q-170 60-104 200Q0 236 104 200Q170 60 150-110Q80-160 0-160T-150-110Z',null,10);inkt('M-116 160Q0 206 116 160L110 196Q0 238-110 196Z',GOUD,7);
 met(()=>inkt('M-34-40L-42 24L-14 6L0 44L14 6L42 24L34-40Q0-26-34-40Z',GOUD,7),0,40,1.1);
 // hoofd
 inkt('M-34-150V-196H34V-150Q0-126-34-150Z',HUID[1],7);inkt('M-52-210Q-60-306 0-310Q60-306 52-210Q44-160 0-154Q-44-160-52-210Z',HUID[1],8);
 inkt('M-54-226Q-52-140 0-118Q52-140 54-226Q34-200 22-206Q0-216-22-206Q-34-200-54-226Z','#5a3424',8);inkt('M-13-190Q0-184 13-190',null,6);plooi('M-20-176Q-12-150-4-138','M20-176Q12-150 4-138');
 for(const z of [-1,1]){const e=new Path2D;e.ellipse(z*21,-240,11,7,0,0,TAU);inkt(e,'#fff',4);cirkel(z*21,-239,4.6,INK,0);lijn(`M${z*8}-252L${z*36}-262`,'#5a3424',7,4)}inkt('M0-242Q-10-222-5-216Q2-212 8-217',null,4.5);
 met(()=>kroonT(.6),0,-312);
 // zwaard met de punt naar beneden
 const zy=hy;met(()=>{inkt('M-24 0L-20 400L0 448L20 400L24 0Z','#e4e9f2',9);inkt('M2 0V430L20 400L24 0Z','#aeb6cc',0);inkt('M0 10V390',null,5,'#8a92aa');inkt('M-24 0L-20 400L0 448L20 400L24 0Z',null,8);inkt('M-108-16Q0-34 108-16L104 14Q0-4-104 14Z',GOUD,8);inkt(rrect(-14,-104,28,90,8),'#6e1218',7);for(let i=0;i<4;i++)inkt(`M-13 ${-36-i*18}l26-9`,null,4);cirkel(0,-120,22,GOUD,8);cirkel(0,-120,9,'#c2182b',4)},0,zy);
 for(const z of [-1,1]){const ex=z*mix(208,176,P(hy,-280,0)),ey=mix(-190,30,P(hy,-280,40));const p=vloei([[z*150,-104],[ex,ey],[z*24,zy-54]],false);inkt(p,null,82);inkt(p,null,62,'#a8a6b6');inkt(p,null,8,'#d9d7e4');cirkel(ex*.86,mix(-104,ey,.72),30,'#c9c7d6',7);inkt(`M${z*104}-140Q${z*160}-178 ${z*206}-104Q${z*196}-52 ${z*132}-60Q${z*98}-90 ${z*104}-140Z`,'#c9c7d6',9);inkt(rrect(z*13-24,zy-(z<0?84:54),48,32,13),'#d9d7e4',7)}};

// ===== s1.js
// Lading 1: Het Oordeel, De Oogst, upgraden
const WIEKEN=()=>{};
const bodem=(t,z=1)=>{tekenBord();WIEKEN(t);bezet(z)};
const doemrand=(q,t,a=1,k='#ff3a1f')=>{const p=.75+.25*golf(t,.9);c.save();c.globalAlpha*=a;c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=13;c.stroke(VP[q]);c.strokeStyle=k;c.lineWidth=7;c.stroke(VP[q]);c.globalCompositeOperation='lighter';for(const [b,g] of [[34,.1],[20,.16],[11,.25]]){c.lineWidth=b;c.globalAlpha=a*g*p;c.stroke(VP[q])}c.restore()};
const dood=(q,a)=>inVeld(q,()=>{c.globalCompositeOperation='saturation';c.fillStyle=`rgba(120,120,120,${a})`;c.fillRect(-900,-400,W+1800,H+800);c.globalCompositeOperation='multiply';c.fillStyle=`rgba(92,70,96,${a})`;c.fillRect(-900,-400,W+1800,H+800)});
const barst=(x,y,R,q,t,n=9,s=3)=>{if(q<=0)return;c.save();c.clip(VP[DOEL]);c.translate(x,y);c.scale(1,.6);for(const [k,b] of [[INK,9],['#c8281a',5],['#ffb347',2]]){c.strokeStyle=k;c.lineCap=c.lineJoin='round';for(let i=0;i<n;i++){let a=i/n*TAU+h(i,s),x1=0,y1=0;c.beginPath();c.moveTo(0,0);for(let j=1;j<=5;j++){if(j/5>q+.2)break;const l=R/5*(.7+h(i*9+j,s)*.6)*Math.min(1,(q-(j-1)/5)*5);a+=hz(i*7+j,s)*.55;x1+=Math.cos(a)*l;y1+=Math.sin(a)*l;c.lineTo(x1,y1)}c.lineWidth=b*(k==='#ffb347'?.8+.3*golf(t,1.5,i):1);c.stroke()}}c.restore()};
// de engel van de kaart, met vleugels die slaan
const engel=(x,y,b,sl=0,a=1)=>{const i=pl('engel');if(!i||a<=0)return;const g=b*i.height/i.width,k=b/i.width;c.save();c.globalAlpha*=a;c.translate(x-b/2,y-g/2);
 for(const s of [0,1]){c.save();const px=b*(s?.66:.34),py=g*.42;c.translate(px,py);c.rotate((s?-1:1)*sl);c.scale(1,1+sl*.5);c.translate(-px,-py);const q=.37;s?c.drawImage(i,i.width*(1-q),0,i.width*q,i.height*.72,b*(1-q),0,b*q,g*.72):c.drawImage(i,0,0,i.width*q,i.height*.72,0,0,b*q,g*.72);c.restore()}
 const p=new Path2D;[[.29,.1],[.42,0],[.58,0],[.71,.1],[.73,.45],[.95,.7],[.95,1],[.05,1],[.05,.7],[.27,.45]].forEach(([u,v],j)=>j?p.lineTo(u*b,v*g):p.moveTo(u*b,v*g));c.clip(p);c.drawImage(i,0,0,b,g);c.restore()};
const donkereWolken=(t,q,y0=40,k='#2a1f3d')=>{for(const s of [-1,1]){const bol=[];for(let i=0;i<15;i++)bol.push([W/2+s*(mix(1250,120+i*58,q)+golf(t,.12+h(i)*.1,i)*14),y0+hz(i,3)*46+(i%3)*26-30,70+h(i,5)*58]);wolk(bol,s<0?k:'#33264a',6,'#5b4a78')}};
let O24=LP(24);
let ALLES=0; // 1 = zonder vesting: er blijft niets over
const doelGroep=()=>{};

S.ooA={d:8.5,f(t){
 const [x,y]=O24,q=sn(P(t,.2,1.4)),na=io(P(t,5.6,7)),neer=uit(P(t,1,2.6)),bl=env(t,3.1,5.7,.12,.7),ad=env(t,2.3,3.1,.5,.12);
 const z=mix(mix(1,1.36,q),1,na);
 wereld(()=>{bodem(t,0);nacht(mix(.74*q,.42,na),x,y+20,520);lucht(t,'#0b0818',q);
  dood(DOEL,P(t,3.2,4.6)*.8);if(t>3.2)doemrand(DOEL,t,P(t,3.2,3.8));barst(x,y+30,150,uit(P(t,3.3,4.8)),t);
  doelGroep(t,P(t,2.6,3.2));
  donkereWolken(t,q*(1-na),-150,'#1d1530');donkereWolken(t+9,q*(1-na),-20);
  const ey=mix(mix(-620,-14,neer),84,na)+golf(t,.35)*7*(1-na*.6),eb=mix(700+ad*40,210,na),mond=ey+eb*.29;
  // bliksem in de wolken
  for(const [a,xx] of [[1.5,430],[2.2,1130],[3.12,600]]){const e=env(t,a,a+.34,.03,.28);gloed(xx,-90,520,'#b9a6ff',e*.8)}
  // de lichtkegel uit de bazuin
  const kg=Math.max(bl,na*.42);if(kg>0){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,mond,0,y+90);g.addColorStop(0,`rgba(255,244,200,${.95*kg})`);g.addColorStop(1,`rgba(255,120,60,${.3*kg})`);c.fillStyle=g;const br=mix(150,118,na);c.fill(veelh([[x-eb*.05,mond],[x+eb*.05,mond],[x+br,y+60],[x-br,y+60]]));c.globalAlpha=.5*kg;for(let i=0;i<9;i++){const u=(i/8-.5)*2,w=.6+.4*golf(t,3,i*2);c.strokeStyle='#fff6d0';c.lineWidth=2+3*h(i)*w;c.beginPath();c.moveTo(x+u*eb*.045,mond);c.lineTo(x+u*br*.95,y+60);c.stroke()}c.restore()}
  if(bl>0)for(let k=0;k<5;k++){const u=(t*1.7+k/5)%1;ring(x,mix(mond,y+50,u),mix(20,170,u),14,'#ffd9a0',bl*(1-u)*.9,.34)}
  engel(x,ey,eb,ad*.2-bl*.12+golf(t,mix(.7,.45,na))*.07,P(t,1,1.3));
  if(bl>0){gloed(x,mond,130,'#fff1c0',bl);const u=P(t,3.1,4.3);ring(x,y+40,u*900,60,'#ff9a5a',(1-u)*.8,.6)}
  deel(t,3.2,46,i=>({x:x+hz(i)*130,y:y+60+hz(i,2)*40,vx:hz(i,4)*60,vy:-120-h(i,5)*260,g:-20,r:3+h(i,6)*5,l:.9+h(i,7)*1.4,na:h(i,8)*2.2,s:'as',k:i%3?'#3b3340':'#ff7a2b',d:4}));
 },[mix(W/2,x,q*(1-na)),mix(H/2,130,q*(1-na)),z,1],[bl*9*(1-P(t,3.4,5.6)*.7),t]);rand('#05030c',.55*q)}};

// het zwaard aan een draad
const zwaard=(s,t,gl=0)=>met(()=>{const k=new Path2D('M-17 0L-13 250L0 292L13 250L17 0Z');inkt(k,'#3a3947',6);inkt('M0 4L0 288L13 250L17 0Z','#6d6b80',0);inkt('M0 6V240',null,3);for(let i=0;i<9;i++)inkt(`M-${12-i*.3} ${22+i*25}l7 9`,null,2);
 inkt('M-74-8Q-60-24-30-16L30-16Q60-24 74-8Q66 12 40 2L18 8H-18L-40 2Q-66 12-74-8Z','#a8752a',6);inkt('M-52-11Q0-20 52-11',null,2.5,'#ffe08a');inkt('M-10-16V-86H10V-16Z','#5a1420',5);for(let i=0;i<5;i++)inkt(`M-10 ${-24-i*13}L10 ${-32-i*13}`,null,3,'#e2b33c');cirkel(0,-100,17,'#a8752a',5);cirkel(0,-100,9,'#c2182b',3);cirkel(-3,-103,2.5,'#ffd0d6',0);cirkel(0,-9,8,'#e8455f',4);if(gl>0&&gl<1){c.save();c.clip(k);gloed(0,gl*330-20,60,'#ffffff',1);c.restore()}},0,0,s);
S.ooB={d:9,f(t){
 const [x,y]=O24,q=sn(P(t,.2,1.3)),na=io(P(t,7,8.4)),zak=veer(P(t,1.1,2.3)),kn=[3.6,4.9,6.2];let ruk=0,los=0;kn.forEach(k=>{if(t>k){ruk+=Math.exp(-(t-k)*3.2)*Math.sin((t-k)*24);los++}});
 const sl=golf(t,.33)*.055+ruk*.075+(t>1.1?Math.exp(-(t-1.1)*.9)*golf(t,.6)*.16:0),py=-900,Lz=mix(-760,-92,zak)+los*13+ruk*9,sg=mix(1,.5,na),ph=mix(1.12,.5,na);
 wereld(()=>{bodem(t,0);nacht(mix(.74*q,.4,na),x,y+30,430);lucht(t,'#0b0818',q);donkereWolken(t,q*(1-na),-210,'#1d1530');
  const n=kl(los/3+q*.2);dood(DOEL,n*.75);doemrand(DOEL,t,q*(.4+n*.6));
  // schaduw van het zwaard op het land, wordt scherper
  met(()=>{c.fillStyle=INK;c.fill(new Path2D('M-14-10L-120-6L-14 0L-9 40L0 52L9 40L14 0L120-6L14-10Z'))},x+Math.sin(sl)*-300,y+38,(1.05+(1-zak)*.8)*mix(1,.7,na),0,.2+zak*.3+los*.06,.42);
  doelGroep(t,P(t,1.4,2)*(.5+los*.4));
  met(()=>{ // touw van vier strengen
   const top=0,eind=Lz-118-py;const vast=4-los;for(let s=0;s<4;s++){const u=(s-1.5)*4;if(s<vast){lijn(vloei(Array.from({length:12},(_,i)=>[u*Math.cos(i*1.3+s)*1.1+u*.3,mix(top,eind,i/11)]),false),s%2?'#c9a66b':'#a88149',4,3)}else{const k=kn[3-s]??kn[0],kk=kn[4-s-1],w=t-kk,bk=eind-120-(3-s)*26;const cr=uit(P(w,0,.35));lijn(vloei([[u,top],[u*.5,bk-70],[u+cr*16,bk-36],[u+cr*(34+golf(t,2,s)*3),bk-12+cr*22]],false),'#a88149',4,3);lijn(vloei([[u*.4,eind],[u,bk+60],[u-cr*18,bk+44],[u-cr*32,bk+58+cr*20]],false),'#c9a66b',4,3)}}
   met(()=>zwaard(1,t,P(t%2.6,.4,1.2)),0,eind+118,1);
   kn.forEach((k,j)=>{vonken(t,k,0,eind-120-j*26,18,300,['#fff1c0','#c9a66b'],700)});
  },x,mix(py,-392,na),mix(1,.55,na),sl);
  
 },[mix(W/2,x+20,q*(1-na)),mix(H/2,70,q*(1-na)),mix(1,1.34,q*(1-na)),1],[Math.abs(ruk)*7+env(t,1.95,2.3,.02,.3)*6,t]);
 kn.forEach(k=>vol('#ff3a1f',env(t,k,k+.4,.02,.35)*.22));rand('#0a0208',.6*q)}};
const damocles=t=>{
 const [x,y]=O24,q=sn(P(t,.2,1.3)),na=io(P(t,2.9,3.9))*(1-io(P(t,6.4,7.4))),zak=veer(P(t,1.1,2.3)),kn=[4.5,5.7,8,9.1],val=inn(P(t,9.1,9.42));let ruk=0,los=0;kn.forEach(k=>{if(t>k){ruk+=Math.exp(-(t-k)*3.2)*Math.sin((t-k)*24);los++}});
 const sl=golf(t,.33)*.055+ruk*.075+(t>1.1?Math.exp(-(t-1.1)*.9)*golf(t,.6)*.16:0),py=-900,Lz=mix(-760,-92,zak)+los*13+ruk*9,sg=mix(1,.5,na),ph=mix(1.12,.5,na);
 wereld(()=>{bodem(t,0);nacht(mix(.74*q,.4,na),x,y+30,430);lucht(t,'#0b0818',q);donkereWolken(t,q*(1-na),-210,'#1d1530');
  const n=kl(los/3+q*.2);dood(DOEL,n*.75);if(na>.3){mars(1,boog([LP(11)[0],LP(11)[1]],[190,520],.12),t,3.7,1.1,1,{ruiter:true,gang:3.9});mars(0,boog([LP(22)[0],LP(22)[1]],[960,745],-.2),t,5,1.2,3)};doemrand(DOEL,t,q*(.4+n*.6));
  // schaduw van het zwaard op het land, wordt scherper
  met(()=>{c.fillStyle=INK;c.fill(new Path2D('M-14-10L-120-6L-14 0L-9 40L0 52L9 40L14 0L120-6L14-10Z'))},x+Math.sin(sl)*-300,y+38,(1.05+(1-zak)*.8)*mix(1,.7,na),0,.2+zak*.3+los*.06,.42);
  doelGroep(t,P(t,1.4,2)*(.5+los*.4));
  met(()=>{ // touw van vier strengen
   const top=0,eind=Lz-118-py;const vast=4-los;for(let s=0;s<4;s++){const u=(s-1.5)*4;if(s<vast){lijn(vloei(Array.from({length:12},(_,i)=>[u*Math.cos(i*1.3+s)*1.1+u*.3,mix(top,eind,i/11)]),false),s%2?'#c9a66b':'#a88149',4,3)}else{const k=kn[3-s]??kn[0],kk=kn[4-s-1],w=t-kk,bk=eind-120-(3-s)*26;const cr=uit(P(w,0,.35));lijn(vloei([[u,top],[u*.5,bk-70],[u+cr*16,bk-36],[u+cr*(34+golf(t,2,s)*3),bk-12+cr*22]],false),'#a88149',4,3);lijn(vloei([[u*.4,eind],[u,bk+60],[u-cr*18,bk+44],[u-cr*32,bk+58+cr*20]],false),'#c9a66b',4,3)}}
   met(()=>zwaard(1,t,P(t%2.6,.4,1.2)),0,eind+118+val*330,1);
   kn.forEach((k,j)=>{vonken(t,k,0,eind-120-j*26,18,300,['#fff1c0','#c9a66b'],700)});
  },x,mix(py,-392,na),mix(1,.55,na),sl);
  
 },[mix(W/2,x+20,q*(1-na)),mix(H/2,70,q*(1-na)),mix(1,1.34,q*(1-na)),1],[Math.abs(ruk)*7+env(t,1.95,2.3,.02,.3)*6,t]);
 kn.forEach(k=>vol('#ff3a1f',env(t,k,k+.4,.02,.35)*.22));rand('#0a0208',.6*q)};
// het zwaard hangt een hele ronde te dreigen; dan breekt het laatste draadje
S.ooD={d:15,f(t){const I=9.42;ALLES=1;if(t<I){damocles(t);ALLES=0;return}const k=t-I;S.valt.f(k+2.0001);ALLES=0;
 const q=1-io(P(k,2.6,4.4)),st=P(k,.9,1.5)*(1-P(k,4.9,5.5));if(st>0)wereld(()=>{const [x,y]=O24;donkerVlek(x,y+52,90,'#0a0610',.7*st,.35);c.save();c.globalAlpha*=st;c.beginPath();c.rect(x-300,y-900,600,952);c.clip();met(()=>zwaard(1,t,P(k,1.8,2.6)),x,y-178,.86,.07+Math.exp(-k*2)*Math.sin(k*22)*.05);c.restore()},[mix(W/2,O24[0],q),mix(H/2,O24[1]-20,q),mix(1,1.75,q),1])}};

// de rechter voor een zwarte zon
const zwarteZon=(x,y,R,t,a=1,k='#ff5a2a')=>{if(a<=0)return;c.save();c.globalAlpha*=a;gloed(x,y,R*3.1,k,.55);gloed(x,y,R*1.9,'#ffb08a',.6);c.save();c.translate(x,y);c.fillStyle=k;for(let i=0;i<26;i++){const l=R*(1.3+.3*golf(t,.8+h(i)*.5,i*2)+.2*h(i));c.rotate(TAU/26);c.beginPath();c.moveTo(-R*.12,-R*.95);c.quadraticCurveTo(R*.12*golf(t,.6,i),-l*.95,R*.05,-l);c.quadraticCurveTo(R*.06,-R,R*.12,-R*.95);c.fill()}c.restore();cirkel(x,y,R,'#0a0610',R*.05,'#ffd9b0');c.restore()};
S.ooC={d:9,f(t){
 const [x,y]=O24,q=sn(P(t,.1,1.5)),op=uit(P(t,1.4,3.4)),wijs=io(P(t,3.6,4.6)),na=io(P(t,6.8,8.2)),kl_=env(t,4.5,6.9,.1,.6);
 wereld(()=>{bodem(t,0);meng('multiply',()=>{c.fillStyle=`rgba(120,44,70,${.75*q*(1-na*.45)})`;c.fillRect(-900,-400,W+1800,H+800)});nacht(.5*q*(1-na*.5),x,y,460);
  dood(DOEL,P(t,4.4,5.6)*.85);doemrand(DOEL,t,P(t,4,4.7));barst(x,y+30,170,uit(P(t,4.5,6)),t,11,7);
  doelGroep(t,P(t,3.4,4.4));
  const zx=mix(1180,x,na),zy=mix(200,y-150,na),zR=mix(150,46,na);
  // achter de rechter: de verduistering
  zwarteZon(mix(1390,zx,uit(P(t,.3,2))),mix(-160,zy,uit(P(t,.3,2))),zR,t,q);
  if(na<1){const a=(1-P(na,.1,.7)),fx=mix(1150,1085,wijs),fy=mix(1500,560,op)+golf(t,.25)*8;
   const bol=[];for(let i=0;i<22;i++)bol.push([fx-420+i*42+golf(t,.2,i)*10,fy+440+hz(i)*50-(i%2)*50,80+h(i,2)*60]);
   met(()=>{donkerVlek(fx,fy,620,'#05030a',.55*op);prent('hulle',fx,fy,860,{r:-.05*wijs+golf(t,.2)*.008});gloed(fx+118,fy-335,60,'#ff3a1f',.35*(1+golf(t,.8)*.4)*op);wolk(bol,'#1d1528',7,'#46365a')},0,0,1,0,a)}
  // de rode schaduw kruipt van de rechter naar het gebied
  if(wijs>0&&na<1){const g=c.createLinearGradient(1000,560,x,y);g.addColorStop(0,'rgba(255,58,31,0)');g.addColorStop(1,`rgba(255,58,31,${.5*wijs*(1-na)})`);c.fillStyle=g;c.fill(veelh([[930,600],[1000,470],[mix(1000,x+90,wijs),mix(500,y-20,wijs)],[mix(940,x-90,wijs),mix(590,y+60,wijs)]]))}
  gloed(x,y+20,240,'#ff3a1f',.6*kl_+.25*na,.6);const u=P(t,4.5,5.8);ring(x,y+30,u*820,50,'#ff5a3a',1-u,.6);
  deel(t,4.5,60,i=>({x:x+hz(i)*140,y:y+70+hz(i,2)*50,vx:hz(i,4)*40,vy:-80-h(i,5)*190,g:-14,r:3+h(i,6)*5,l:1.1+h(i,7)*1.6,na:h(i,8)*3,s:'as',k:i%4?'#241a2c':'#ff7a2b',d:3}));
 },[mix(W/2,960,q*(1-na)),mix(H/2,470,q*(1-na)),mix(1,1.16,q*(1-na))],[env(t,1.6,3.2,.4,.6)*4+env(t,4.45,5.2,.03,.7)*14,t]);rand('#0a0208',.6*q)}};

// het oordeel valt
S.valt={d:8,f(t0){
 const t=stil(t0,[2.02,.42]),[x,y]=O24,q=sn(P(t,0,1)),I=2,k=t-I;
 const zuig=inn(P(t,.7,I)),dreun=k>0?Math.exp(-k*1.5):0;
 wereld(()=>{bodem(t,0);lucht(t,'#1a0712',1-P(k,1.5,4));meng('multiply',()=>{c.fillStyle=`rgba(120,44,70,${.7*(1-P(k,.1,2.6)*.6)})`;c.fillRect(-900,-400,W+1800,H+800)});dood(DOEL,.85);doemrand(DOEL,t,1-P(k,0,.4));
  if(k>0){donkerVlek(x,y+30,190,'#120a14',.9,.55);barst(x,y+30,230,uit(P(k,0,.25)),t,13,4)}
  // vesting stort in, de helft van het leger ligt
  if(k<.12)doelGroep(t,1);else{const v=P(k,.1,1.1);if(v<1){c.save();c.beginPath();c.rect(560,0,340,322);c.clip();stad(ALLES?'boerderij':'vesting',725+golf(t,14)*4*(1-v),318+inn(v)*96,84,{r:v*.24});c.restore()}
   const f=P(k,.05,1.5);if(f<1)stuk(2,mix(785,560,uit(f)),mix(280,330,f)-Math.sin(f*PI)*300,{r:-f*11,sch:0,a:1-P(f,.85,1)});ALLES?f<1&&stuk(2,mix(827,1090,uit(f)),mix(290,360,f)-Math.sin(f*PI)*340,{r:f*13,sch:0,a:1-P(f,.85,1)}):stuk(2,827,290,{r:k<1.6?golf(t,3)*.3*(1-P(k,.1,1.6)):0})}
  const R=mix(46,19,zuig),zy=k<0?y-150-zuig*18:y-150;
  if(k<0){for(let i=0;i<26;i++){const u=(t*1.5+h(i))%1,a=h(i,2)*TAU;c.save();c.globalAlpha=zuig*u;lijn(`M${x+Math.cos(a)*(230-190*u)} ${zy+Math.sin(a)*(230-190*u)}L${x+Math.cos(a)*(260-190*u)} ${zy+Math.sin(a)*(260-190*u)}`,'#ff9a6a',3,0);c.restore()}zwarteZon(x+hz(Math.floor(t*30))*zuig*4,zy,R,t*2,1)}
  if(k>=0){const zb=Math.max(0,1-k/.75);if(zb>0){const b=120*zb*zb+10;meng('lighter',()=>{const g=c.createLinearGradient(x-b*1.8,0,x+b*1.8,0);g.addColorStop(0,'rgba(255,90,30,0)');g.addColorStop(.35,'rgba(255,170,80,.8)');g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(.65,'rgba(255,170,80,.8)');g.addColorStop(1,'rgba(255,90,30,0)');c.globalAlpha=Math.min(1,zb*2);c.fillStyle=g;c.beginPath();c.moveTo(x-b*1.8,-900);c.lineTo(x-b*1.8,y+20);c.ellipse(x,y+20,b*1.8,b*.8,0,PI,0,true);c.lineTo(x+b*1.8,-900);c.fill()})}
   // de inktwolk: wit, geel, rood, rook
   const lg=[[0,1.05,'#3a2c48','#6b5880',1.12],[.02,.9,'#a3172a','#e2573a',1],[.05,.72,'#ff7a2b','#ffc06a',.86],[.08,.5,'#ffd36b','#fff',.7]];
   for(const [d,g,kk,ak,sc] of lg){const u=P(k,d,d+1.5),in_=P(k,.35+(1-g)*.1,1.1+g*1.7);if(u<=0||in_>=1)continue;const bol=[];for(let i=0;i<17;i++){const a=i/17*TAU+h(i,1),r=uit5(u)*(60+h(i,3)*105)*sc;bol.push([x+Math.cos(a)*r*1.25,y-10+Math.sin(a)*r*.62-uit(u)*34-inn(P(k,.3,2.6))*130*h(i,6),Math.max(0,(34+h(i,2)*40)*sc*uit5(u)*(1-in_))])}bol.push([x,y-30,Math.max(0,92*sc*uit5(u)*(1-in_))]);wolk(bol.filter(b=>b[2]>1),kk,5,ak)}
   ring(x,y+20,uit(P(k,0,1.5))*1150,80,'#ffb08a',1-P(k,0,1.5),.62);ring(x,y+20,uit(P(k,.12,1.4))*760,34,'#ffffff',1-P(k,.12,1.4),.62);
   deel(k,0,46,i=>{const a=-h(i)*PI,v=380+h(i,1)*760;return{x:x+hz(i,8)*50,y:y+10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:1150,w:.7,r:6+h(i,2)*15,l:.8+h(i,3)*.9,s:'brok',k:['#b8b0a8','#4d6bb0','#8a8496','#5a4660'][i%4],d:8}});
   vonken(k,0,x,y-10,70,1100);
   deel(k,.6,60,i=>({x:x+hz(i)*260,y:y-60+hz(i,2)*90,vx:hz(i,3)*30,vy:-30-h(i,4)*60,zw:.3,zb:16,r:2.5+h(i,5)*5,l:2+h(i,6)*3,na:h(i,7)*1.6,s:'as',k:i%3?'#2a2032':'#ff7a2b',d:2,w:.2}));
   [[-52,18],[34,24],[-24,44],[6,62],[-70,42],[60,2]].forEach(([u,v],i)=>{const a=P(k,.9+i*.08,1.4+i*.08);if(a>0)vlam(x+u,y+v,(24+h(i)*20)*a,t,i)});
   // de ziel van het gevallen leger
   const zl=P(k,1.7,4.6);if(zl>0&&zl<1)met(()=>{gloed(0,-30,70,'#cfe8ff',.7);prent('leger2',0,0,54,{ay:1,f:'grayscale(1) brightness(2.2)',a:.75})},x-60+golf(t,.4)*14,y+20-zl*230,1,golf(t,.3)*.1,Math.min(1,zl*4)*(1-zl))}
 },[mix(W/2,x,q*(1-io(P(k,2.6,4.4)))),mix(H/2,y-20,q*(1-io(P(k,2.6,4.4)))),mix(1,1.75+zuig*.2,q*(1-io(P(k,2.6,4.4)))),1],[zuig*4+dreun*34,t0]);
 // drie beeldjes zwart-wit op het moment van de klap
 const u=t0-I;if(u>0&&u<.2){c.save();c.setTransform(BASIS);c.globalCompositeOperation='saturation';c.fillStyle='#888';c.fillRect(0,0,c.canvas.width,c.canvas.height);if(u<.07||u>.13){c.globalCompositeOperation='difference';c.fillStyle='#fff';c.fillRect(0,0,c.canvas.width,c.canvas.height)}c.globalCompositeOperation='hard-light';c.fillStyle='rgba(128,128,128,.0)';c.restore()}
 vol('#fff2d8',k>.01?Math.exp(-k*7)*.85:0);rand('#0a0208',.5)}};

// ---------- de oogst ----------
let OF=[18,26,25,17],OFM=[780,900],OST=.42;
const inPunten={};const punten=(q,n)=>{if(inPunten[q])return inPunten[q];const d=doekje(8,8).getContext('2d'),o=[],v=VELD[q].c;for(let i=0;o.length<n&&i<4000;i++){const x=v[0]+hz(i,q)*150,y=v[1]+hz(i,q+50)*130;if(d.isPointInPath(VP[q],x,y)&&d.isPointInPath(VP[q],x,y+16)&&d.isPointInPath(VP[q],x-14,y)&&d.isPointInPath(VP[q],x+14,y)&&!o.some(p=>Math.hypot(p[0]-x,(p[1]-y)*1.5)<15))o.push([x,y])}return inPunten[q]=o.sort((a,b)=>a[1]-b[1])};
const schoof=(s=1)=>met(()=>{for(let i=0;i<9;i++)met(()=>graan(30),0,-18,1,(i-4)*.13);inkt('M-13 4Q-22 26-19 36Q0 42 19 36Q22 26 13 4Q0 9-13 4Z','#e2a52b',4);for(let i=-2;i<3;i++)inkt(`M${i*5} 12L${i*7} 34`,null,2);inkt('M-14 2Q0 9 14 2L14-6Q0 0-14-6Z','#a3172a',3.5)},0,0,s);
const oogstCam=(t,q,na,v)=>{const p=bocht(OFPAD(),10),[x,y]=langs(p,io(P(t,v[0],v[1])));return[mix(W/2,x,q*(1-na)),mix(H/2,y,q*(1-na)),mix(1,2,q*(1-na))]};
S.ogA={d:8,f(t){
 const q=sn(P(t,0,1.1)),na=io(P(t,6.7,7.8));
 wereld(()=>{bodem(t);nacht(.34*q*(1-na),OFM[0],OFM[1],900,'#3a1a08',.5);
  OF.forEach((f,k)=>{const s=1+k*OST,[lx,ly]=LP(f),pt=punten(f,46),bij=io(P(t,s+1.7,s+2.45)),klaar=t-(s+3.0);
   if(t>s-.1)inVeld(f,()=>{c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,190,40,${.75*env(t,s-.1,s+3.6,.5,.8)})`;c.fillRect(-900,-400,W+1800,H+800)});
   if(bij<1)pt.forEach(([x,y],i)=>{const g=veer(P(t,s+(x-lx+150)/300*.6,s+(x-lx+150)/300*.6+.55));if(g<=0)return;const wd=golf(t,.55,-x*.018)*.16,X=mix(x,lx,bij),Y=mix(y,ly-10,bij)-Math.sin(bij*PI)*46;met(()=>graan(24),X,Y-10*g,1,wd+bij*(i%2?7:-7),1,g)});
   if(bij>.6&&klaar<0){const u=P(bij,.6,1),dr=P(t,s+2.45,s+3);met(()=>{gloed(0,0,80,'#ffd36b',.7*u);schoof(1)},lx,ly-14-Math.sin(dr*PI)*64,1.25*veer(u)*(1+golf(t,9)*.03),dr*TAU)}
   if(klaar>=0){const v=elas(P(klaar,0,.8));gloed(lx,ly-20,150,'#ffe7a0',1-P(klaar,0,.6));deel(klaar,0,26,i=>{const a=h(i)*TAU,v=160+h(i,1)*330;return{x:lx,y:ly-24,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-150,g:620,r:8+h(i,2)*8,l:.7+h(i,3)*.7,s:'graan',d:7}});stofring(klaar,0,lx,ly,12,190,'#ffe7a0');ring(lx,ly,uit(P(klaar,0,.7))*150,16,'#ffd36b',1-P(klaar,0,.7),.45);stuk(0,lx,ly,{sy:v,sx:2-Math.max(.6,v),s:1.45});}});
  // de wind die het aanwakkert
  for(let i=0;i<9;i++){const u=P((t*.42+h(i))%1,0,1),a=env(u,0,1,.3,.3)*q*(1-na),x=mix(120,1500,u),y=OFM[1]-50+hz(i,2)*170;c.save();c.globalAlpha=a*.6;lijn(vloei([[x-150,y+10],[x-80,y-12],[x-20,y+6],[x+40,y-8],[x+64,y-30],[x+44,y-40],[x+34,y-26]],false),'#fff6dc',3.5,0);c.restore()}
  deel(t,.6,40,i=>({x:80+h(i)*900,y:OFM[1]-140+h(i,2)*300,vx:300+h(i,3)*220,vy:-20+hz(i,4)*40,zw:.8,zb:26,r:5+h(i,5)*5,l:1.8+h(i,6),na:h(i,7)*4,s:'graan',d:3,w:.1}));
 },oogstCam(t,q,na,[3.2,5.9]),[0,t]);vol('#ffb03a',.07*q*(1-na))}};

const MW={17:[1300,548.7],25:[1186,823.7],26:[770,941.2],18:[376,864.7]};
S.ogB={d:8,f(t){
 const q=sn(P(t,0,1.1)),na=io(P(t,6.7,7.8));
 wereld(()=>{tekenBord();bezet();nacht(.3*q*(1-na),780,900,900,'#10204a',.5);
  D.wiek.forEach(([x,y],k)=>{if(!Object.values(MW).some(m=>Math.abs(m[0]-x)<3&&Math.abs(m[1]-y)<3))prent('wiek',x,y,72,{r:t*.35+k})});
  OF.forEach((f,k)=>{const s=.7+k*.38,[mx,my]=MW[f],[lx,ly]=LP(f),v=P(t,s,s+1.6),r=t*.35+k+inn(v)*26+Math.max(0,Math.min(t,s+3.4)-s-1.6)*34+(t>s+3.4?(1-Math.exp(-(t-s-3.4)*2))*17:0),snel=env(t,s+.7,s+3.6,.6,.5),groot=1+.9*env(t,s,s+3.7,.7,.6),kl_=t-(s+3.1);
   inVeld(f,()=>{c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,255,255,${.4*snel})`;c.fillRect(-900,-400,W+1800,H+800)});
   // de wervel: graan draait omhoog en stort zich uit op de plek van het leger
   const wx=mix(mx,lx,sn(P(t,s+1.2,s+2.2)));
   for(const voor of [0,1]){if(voor){prent('wiek',mx,my,72*groot,{r});if(snel>0){c.save();c.globalAlpha=.5*snel;c.strokeStyle='#fff';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.arc(mx,my,(20+i*7)*groot,r+i*1.7,r+i*1.7+1.5);c.stroke()}c.restore()}if(kl_>0)stuk(0,lx,ly,{s:1.45,sy:elas(P(kl_,0,.7)),r:(1-P(kl_,0,.6))*14*1.0});}
    for(let i=0;i<54;i++){const u=(h(i)+t*(.55+h(i,2)*.25))%1,a=u*TAU*2.4+h(i,3)*TAU+t*5,vr=Math.sin(a)>0;if(vr!==!!voor)continue;const rr=(14+u*74)*snel,x=wx+Math.cos(a)*rr,y=ly+6-u*170*snel+Math.sin(a)*rr*.3;met(()=>graan(12+h(i,4)*9),x,y,1,a,snel*env(u,0,1,.15,.25))}
    if(snel>0){c.save();c.globalAlpha=snel*.75;for(let j=0;j<5;j++){const u=j/4,rr=16+u*78,y=ly+6-u*170;c.strokeStyle=INK;c.lineWidth=6;for(const [kk,b] of [[INK,7],['#fff6dc',3.5]]){c.strokeStyle=kk;c.lineWidth=b;c.lineCap='round';c.beginPath();const a0=t*9+j*1.9;c.ellipse(wx,y,rr,rr*.3,0,voor?(a0%PI):PI+(a0%PI),(voor?(a0%PI):PI+(a0%PI))+1.15);c.stroke()}}c.restore()}}
   if(kl_>-.1){stofring(kl_,0,lx,ly,16,240,'#fff6dc',14);deel(kl_,0,24,i=>{const a=h(i)*TAU,v=200+h(i,1)*300;return{x:lx,y:ly-50,vx:Math.cos(a)*v,vy:Math.sin(a)*v-140,g:600,r:7+h(i,2)*7,l:.7+h(i,3)*.6,s:'graan',d:7}});gloed(lx,ly-20,130,'#fff1c0',1-P(kl_,0,.5))}
  });
 },oogstCam(t,q,na,[2.6,5.9]),[env(t,1.8,5,.6,.8)*1.6,t])}};

const bothand=(s,t,g=1)=>met(()=>{ // knokige hand die uit de grond komt
 inkt('M-9 60L-7 14L-2 10L2 10L7 14L9 60Z','#efe3c4',4);inkt('M0 58V18',null,2.5);
 const vg=[[-13,-2,-.5],[-6,-9,-.18],[1,-11,.04],[8,-8,.26],[-17,12,-1.15]];inkt('M-13 14Q-15-4-6-6Q4-9 11-3Q15 6 9 15Q0 21-13 14Z','#f4ead0',4);
 vg.forEach(([x,y,r],i)=>met(()=>{inkt('M-3.6 0L-3-15L3-15L3.6 0Z','#f4ead0',3.2);met(()=>{inkt('M-3-1L-2.500-14Q0-18 2.500-14L3-1Z','#f4ead0',3.2);},0,-15,1,.25+.9*(1-g))},x,y,1,r+golf(t,1.2,i)*.05))},0,0,s);
const maanrood=(x,y,R,t)=>{gloed(x,y,R*2.6,'#ff4a2a',.55);gloed(x,y,R*1.6,'#ff8a5a',.45);c.save();cirkel(x,y,R,'#d8402c',R*.05);const p=new Path2D;p.arc(x,y,R,0,TAU);c.clip(p);c.fillStyle='rgba(90,14,24,.45)';for(const [u,v,r] of [[-.35,-.2,.24],[.3,.25,.3],[.05,-.5,.15],[-.3,.45,.18],[.55,-.3,.13],[-.68,.1,.12]]){c.beginPath();c.arc(x+u*R,y+v*R,r*R,0,TAU);c.fill()}c.strokeStyle='rgba(24,18,30,.55)';c.lineWidth=R*.018;for(let i=0;i<22;i++){const a=.2+i*.06;c.beginPath();c.arc(x-R*.25,y-R*.2,R*(1.05+i%5*.045),a,a+.05+h(i)*.2);c.stroke()}c.restore()};
S.ogC={d:9,f(t){
 const q=sn(P(t,.1,1.7)),na=io(P(t,7.6,8.8)),op=uit(P(t,.4,2.6));
 wereld(()=>{bodem(t);lucht(t,'#0a0820',q*(1-na));meng('multiply',()=>{c.fillStyle=`rgba(48,40,110,${.86*q*(1-na)})`;c.fillRect(-900,-400,W+1800,H+800)});
  OF.forEach((f,k)=>{const s=2.7+k*.4,a=env(t,s-.6,8,.6,.6);inVeld(f,()=>{c.globalCompositeOperation='lighter';c.fillStyle=`rgba(210,60,20,${.34*a})`;c.fillRect(-900,-400,W+1800,H+800)})});
  // rode maan met de koningin van de oogst ervoor
  met(()=>{const my=mix(900,215,op);maanrood(817,my,225,t);const a=P(t,1.5,2.6);prent('oogst',800,my+48+golf(t,.22)*5,430,{a});for(const [n,br,yy,kk,ak] of [[13,300,262,'#241a48','#5a4a94'],[9,205,300,'#160f30','#43357a']]){const bol=[];for(let i=0;i<n;i++){const u=i/(n-1)*2-1;bol.push([817+u*br+golf(t,.13,i+n)*10,my+yy+hz(i,n)*14-(1-u*u)*18,(24+h(i,n+2)*26)*(1.25-u*u*.7)])}wolk(bol,kk,5,ak)}},0,-na*620,1,0,P(t,.3,.9)*(1-na));
  OF.forEach((f,k)=>{const s=2.7+k*.4,[lx,ly]=LP(f),b=P(t,s,s+.5),ha=veer(P(t,s+.5,s+.85)),grp=P(t,s+.95,s+1.15),op2=veer(P(t,s+1.5,s+2.1));if(b<=0)return;
   gloed(lx,ly,190,'#ff6a3a',.5*b*(1-na),.6);
   const hoop=()=>{inkt(vloei([[lx-52,ly+10],[lx-36,ly-14*b],[lx-10,ly-24*b+golf(t,9)*2*(1-op2)],[lx+22,ly-20*b],[lx+50,ly+8],[lx+26,ly+18],[lx-24,ly+20]]),'#5a3520',4);for(let i=0;i<5;i++)inkt(`M${lx-30+i*14} ${ly+2-i%2*8}l8 4`,null,2.4)};
   if(t<s+1.5){hoop();c.save();c.beginPath();c.rect(lx-90,ly-200,180,196);c.clip();if(ha>0){met(()=>bothand(1,t,1-grp*.8),lx-16,ly+52-ha*62,1.05,-.16+golf(t,1.6)*.08);if(t>s+.75)met(()=>bothand(1,t,1-grp*.8),lx+24,ly+56-veer(P(t,s+.75,s+1.1))*50,.86,.24)}c.restore()}
   else{c.save();c.beginPath();c.rect(lx-90,ly-240,180,248);c.clip();stuk(0,lx,ly+mix(76,0,op2),{s:1.45,r:(1-op2)*.3,sch:op2});c.restore();if(op2<1)hoop()}
   deel(t,s+.5,16,i=>({x:lx+hz(i)*30,y:ly-8,vx:hz(i,2)*190,vy:-170-h(i,3)*240,g:900,r:4+h(i,4)*7,l:.5+h(i,5)*.5,s:'brok',k:['#5a3520','#7a4a2c','#efe3c4'][i%3]}));
   deel(t,s+1.5,20,i=>({x:lx+hz(i)*30,y:ly-8,vx:hz(i,2)*250,vy:-200-h(i,3)*320,g:900,r:4+h(i,4)*8,l:.6+h(i,5)*.6,s:'brok',k:['#5a3520','#7a4a2c'][i%2]}))});
  deel(t,1.5,50,i=>({x:h(i)*W,y:700+h(i,2)*400,vx:hz(i,3)*30,vy:-40-h(i,4)*50,zw:.3,zb:20,r:7+h(i,5)*8,l:2+h(i,6)*2,na:h(i,7)*4,s:'gloed',k:'#ff7a3a',w:.1,al:.9}));
 },[W/2,mix(H/2,540,q*(1-na)),1,1],[env(t,3.1,6,.3,1)*2.4,t]);rand('#0a0416',.5*q*(1-na))}};

// ---------- upgraden ----------
const tafel=(t,q)=>{wereld(()=>bodem(t),[W/2,H/2,1+q*.12]);vol('#080b20',.66*q);nacht(.5*q,W/2,H/2,1000,'#04061a',.8)};
const sterren=(t,a,n=70)=>{for(let i=0;i<n;i++){const s=(1.4+h(i,3)*3)*(.7+.3*golf(t,.4+h(i,4),i));met(()=>{c.fillStyle='#e6f4ff';c.fill(sterP(s*2.2,4,.28))},h(i)*W,h(i,2)*H,1,0,a*(.35+.65*h(i,5)))}};
const zweef=t=>golf(t,.35)*7;
S.upA={d:7,f(t){
 const q=sn(P(t,0,.8)),x=W/2,y=H/2+zweef(t),in_=uit(P(t,.2,.95)),val=inn(P(t,1.1,1.75)),k=t-1.75,p=io(P(k,.05,2.1)),kl_=t-4.1,naar=io(P(t,5.8,6.8)),b=mix(150,430,in_);
 tafel(t,q*(1-naar));sterren(t,P(k,.4,2)*(1-naar));
 gloed(x,y,700,'#5ad8e8',(.18+.4*env(t,4,5.2,.1,1))*P(k,.5,1.6)*(1-naar));
 const X=x,Y=mix(mix(1250,y,in_),1330,naar),st=k>0?Math.exp(-k*5)*golf(k,5)*.03:0;
 let bron='opm-v';if(k>0)bron=p<1?verteer('opm-v',p,(u,v)=>Math.min(1,Math.hypot((u-.5)*.62,v-.42)/.68),u=>u<.45?[14,20,52,u/.45*255]:u<.8?[30,60,120,255]:[150,240,255,255],{onder:'opm-a',rand:.12,ruw:.42}):'opm-a';
 kaart(bron,X,Y,b*(1-st),{r:st,glim:P(t,4.05,4.7)});
 // de druppel inkt
 const dy=mix(-80,Y-60,val);if(t>1&&k<0){gloed(X,dy,70,'#5ad8e8',.6);met(()=>{inkt('M0-44C12-14 20 0 20 14A20 20 0 0 1-20 14C-20 0-12-14 0-44Z','#101a44',5);inkt('M-10 14a10 10 0 0 0 8 10',null,4,'#9ff0ff')},X,dy,1.15,0,1,1.15*(1+val*.35))}
 if(k>0){deel(k,0,24,i=>{const a=h(i)*TAU,v=140+h(i,1)*380;return{x:X,y:Y-60,vx:Math.cos(a)*v,vy:Math.sin(a)*v-130,g:900,r:4+h(i,2)*9,l:.45+h(i,3)*.5,k:'#101a44'}});for(let j=0;j<3;j++){const u=P(k,j*.13,.8+j*.13);if(u>0&&u<1){c.save();c.globalAlpha=(1-u)*.9;c.strokeStyle=j%2?'#9ff0ff':'#101a44';c.lineWidth=6*(1-u);c.beginPath();c.ellipse(X,Y-60,u*220,u*180,0,0,TAU);c.stroke();c.restore()}}}
 if(kl_>0){ring(X,Y,uit(P(kl_,0,.9))*620,50,'#7fe3ee',1-P(kl_,0,.9),1);deel(kl_,0,50,i=>{const a=h(i)*TAU,v=260+h(i,1)*520;return{x:X+Math.cos(a)*180,y:Y+Math.sin(a)*300,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+h(i,2)*3,l:.5+h(i,3)*.8,s:'vonk',k:i%2?'#bff6ff':'#7fe3ee'}})}
 vol('#bff6ff',kl_>0?Math.exp(-kl_*7)*.4:0)}};
S.upB={d:7,f(t0){
 const t=stil(t0,[2.75,.55]),q=sn(P(t,0,.8)),in_=uit(P(t,.1,.9)),op=env(t,1.1,4.05,.7,.35),hk=mix(0,PI*5,io(P(t,1.2,4))),k=t-4.05,naar=io(P(t,5.8,6.8)),x=W/2,y=H/2;
 const nk=Math.floor(hk/PI+.5)>=1?P(hk,PI*.5,PI*4):0;
 tafel(t,q*(1-naar));sterren(t,nk*(1-naar),110);
 // maansikkel komt op achter de kaart
 met(()=>{gloed(0,0,520,'#8fb8ff',.5);c.save();cirkel(0,0,330,'#dfeaff',10);c.restore();const p=new Path2D;p.arc(0,0,325,0,TAU);c.save();c.clip(p);c.fillStyle='#0d1a4a';c.beginPath();c.arc(-120,-30,320,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=8;c.stroke();for(let i=0;i<16;i++)inkt(`M${222+h(i)*70} ${-200+i*26}l${22+h(i,2)*26} ${6}`,null,4);c.restore()},x+20,mix(1300,y-20,uit(P(t,1.6,3.8))),1,-.35,(1-naar)*P(t,1.6,2.2));
 // lichtsporen van de draai
 for(let i=0;i<7;i++){const a=op*env(t,1.5+i*.07,4,.4,.4);if(a>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a*.55;c.strokeStyle=i%2?'#7fe3ee':'#cfe0ff';c.lineWidth=2+h(i)*7;c.lineCap='round';c.beginPath();c.ellipse(x,y-260+i*88,300+h(i,2)*90,46+h(i,3)*24,0,hk+i,hk+i+1.6);c.stroke();c.restore()}}
 const bb=mix(150,410,in_)*(1+op*.2)*(k>0?1+.09*Math.exp(-k*9)*Math.cos(k*30):1),Y=mix(mix(1300,y,in_),1330,naar)-op*30+(k>0?0:zweef(t));
 kaart3('opm-v','opm-a',x,Y,bb,hk,op*.06*golf(t,.5));
 if(k>0){stofring(k,0,x,y+300,20,520,'#dfeaff',18);ring(x,y,uit(P(k,0,.9))*800,60,'#a8c8ff',1-P(k,0,.9),1);deel(k,0,60,i=>{const a=h(i)*TAU,v=300+h(i,1)*700;return{x:x+Math.cos(a)*190,y:y+Math.sin(a)*310,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:200,r:7+h(i,2)*9,l:.6+h(i,3)*.9,s:(r)=>inkt(sterP(r,4,.34),i%3?'#fff6c8':'#9ff0ff',2.4),d:5}})}
 vol('#dfeaff',k>0?Math.exp(-k*8)*.5:0)}};
S.upC={d:8,f(t){
 const q=sn(P(t,0,.8)),ma=uit(P(t,.3,1.5)),x=1090,y=H/2,in_=uit(P(t,.8,1.6)),gl=env(t,1.9,3.1,.8,.2),s=io(P(t,2.9,3.55)),v=P(t,3.4,5),naar=io(P(t,6.8,7.8)),b=430,g=b*12/7,k=t-3.4;
 tafel(t,q*(1-naar));sterren(t,P(t,3.4,4.6)*(1-naar)*.8);
 met(()=>{gloed(560,520,620,'#e2a52b',.22+.1*golf(t,.7));prent('magier',mix(-420,520,ma)+golf(t,.2)*5,mix(660,600,ma),860,{r:golf(t,.18)*.008-gl*.02});gloed(760,560,190+gl*120,'#ffe7a0',.35+gl*.6);
  // vonken lopen van zijn hand naar de kaart
  deel(t,1.8,60,i=>({x:800+hz(i)*50,y:520+hz(i,2)*60,vx:420+h(i,3)*200,vy:hz(i,4)*160-60,g:60,r:2.5+h(i,5)*3,l:.6+h(i,6)*.6,na:h(i,7)*1.3,s:'vonk',k:i%2?'#ffe7a0':'#7fe3ee'}))},mix(0,-900,naar),0);
 const X=mix(mix(2000,x,in_),x,naar),Y=mix(y,1400,naar)+zweef(t),tr=gl*hz(Math.floor(t*32))*5;
 const Z=[];for(let i=0;i<=16;i++)Z.push([hz(i,31)*20+Math.sin(i*.7)*16,-g/2+g*i/16]);
 met(()=>{
  if(s>0)kaart('opm-a',0,0,b,{glim:P(t,5,5.8)});
  if(v<1)for(const zz of [-1,1]){const u=inn(v)*1.05,op=s*9;met(()=>{const p=new Path2D;p.moveTo(zz*b*.7,-g*.6);Z.forEach(([a,d])=>p.lineTo(a+(d<-g/2+g*s*1.02?zz*op*.3:0),d));p.lineTo(zz*b*.7,g*.6);p.closePath();c.save();c.clip(p);kaart('opm-v',0,0,b);c.restore();if(s>0){const e=vloei(Z.filter(([,d])=>d<-g/2+g*s).map(([a,d])=>[a+zz*op*.3,d]).concat([[0,-g/2+g*s]]),false);inkt(e,null,13);inkt(e,null,8,'#fff8e6')}},zz*(op+uit(v)*330),u*760-Math.sin(v*PI)*70,1,zz*(s*.02+v*1.25),1-P(v,.8,1))}
  if(s>0&&s<1){const [a]=Z[Math.floor(s*16)];gloed(a,-g/2+g*s,130,'#9ff0ff',1);gloed(a,-g/2+g*s,60,'#ffffff',1)}
 },X+tr,Y,1,gl*hz(Math.floor(t*28),3)*.012);
 for(let j=0;j<3;j++)deel(t,2.95+j*.2,14,i=>({x:X+hz(i)*20,y:Y-g*.3+j*g*.3,vx:hz(i,2)*420,vy:-120-h(i,3)*260,g:700,zw:1,zb:14,r:6+h(i,4)*9,l:.9+h(i,5)*.7,s:'brok',k:['#efc83a','#fff3c8','#8a3a5c'][i%3],b:2,d:6}));
 if(k>0){ring(X,Y,uit(P(k,0,1))*700,60,'#7fe3ee',(1-P(k,0,1))*.8,1);gloed(X,Y,620,'#5ad8e8',.35*env(t,3.4,6.8,.3,1))}}};

// ===== s2.js
// Lading 1, deel 2: door de tunnel, winnen
let MOND=[[530,942],[1212,732]];
const mondP=(x,y,s=1)=>new Path2D(`M${x-21*s} ${y+17*s}V${y-4*s}A${21*s} ${19*s} 0 0 1 ${x+21*s} ${y-4*s}V${y+17*s}Z`);
const mondLicht=(i,a,t)=>{const [x,y]=MOND[i],f=.8+.2*golf(t,2.3,i)*golf(t,3.7);if(a<=0)return;c.save();c.clip(mondP(x,y));c.globalAlpha=a;const g=c.createRadialGradient(x,y+6,2,x,y+6,34);g.addColorStop(0,'#ffe9a8');g.addColorStop(.5,'#f08a2c');g.addColorStop(1,'#4a1c10');c.fillStyle=g;c.fillRect(x-40,y-40,80,80);c.restore();gloed(x,y+16,110*f,'#ff9a3c',.55*a,.6)};
const fakkel=(x,y,t,i=0,s=1)=>{gloed(x,y-14*s,74*s,'#ff9a3c',.5+.12*golf(t,2.7,i));lijn(`M${x} ${y+16*s}L${x+2*s} ${y-6*s}`,'#8a5a33',4*s,4*s);vlam(x+2*s,y-5*s,20*s,t*1.6,i)};
const OPS=[[620,860],[655,880],[585,872]],NEER=[[1108,742],[1146,768],[1078,776]];
// loop door de mond: stuk wordt kleiner en donkerder, of juist andersom
const inMond=(p,i,q,van,m,t,f=true)=>{const [mx,my]=MOND[m],[x0,y0]=van;if(q<=0||q>=1)return;const a=P(q,0,.72),b=P(q,.72,1),x=mix(mix(x0,mx+(x0>mx?34:-34),a),mx,b),y=mix(mix(y0,my+34,a),my+15,b),s=mix(1.3,.62,sn(P(q,.35,1)));c.save();if(b>.12){const g=new Path2D;g.rect(mx-300,my-200,600,240);c.clip(b>.6?mondP(mx,my,1.02):g)}const hp=Math.abs(Math.sin(q*PI*5))*(1-b)*15;stuk(p,x,y-hp,{s,r:golf(q,2.5)*.06*(1-b),sch:1-b,f:b>0?`brightness(${1-b*.7})`:''});c.restore();if(f&&b<.9)fakkel(x+19*s,y-hp-20*s,t,i,s*.72)};
S.tuA={d:6.4,f(t){
 const q=io(P(t,.05,.7))*(1-io(P(t,5.4,6.2)));
 wereld(()=>{tekenBord();WIEKEN(t);bezet();nacht(.3*q,870,840,900,'#0a0d28',.7);
  if(t<.7)OPS.forEach(([x,y])=>stuk(0,x,y));
  mondLicht(0,env(t,.6,3.1,.4,.5),t);mondLicht(1,env(t,2,4.9,.4,.6),t);
  // de één erin, de ander eruit
  if(t>=.7)[...OPS.keys()].reverse().forEach(i=>{const s=.7+i*.45,u=P(t,s,s+1.2);u<=0?stuk(0,...OPS[i]):inMond(0,i,u,OPS[i],0,t)});
  for(let i=0;i<3;i++){const s=2.15+i*.45,u=P(t,s,s+1.2);if(t>s){u<1?inMond(0,i,1-u,NEER[i],1,t):stuk(0,...NEER[i],{sy:1+Math.exp(-(t-s-1.2)*8)*-.18})}stofring(t,s+1.2,...NEER[i],7,110,'#cdb894',8)}
 },[mix(W/2,870,q),mix(H/2,820,q),mix(1,1.75,q)])}};

// doorsnede: de aarde gaat open
const balk=(x,y,b,g)=>{inkt(new Path2D(`M${x} ${y}h${b}v${g}h${-b}Z`),'#8a5a33',5);for(let i=1;i<3;i++)inkt(b>g?`M${x+6} ${y+g*i/3}h${b-12}`:`M${x+b*i/3} ${y+6}v${g-12}`,null,2)};
const schedel=(x,y,s,r=0)=>met(()=>{inkt('M-13 0Q-14-16 0-17Q14-16 13 0L9 6V13H-9V6Z',BOT,3.4);c.fillStyle=INK;for(const u of [-5.4,5.4]){c.beginPath();c.arc(u,-2,3.7,0,TAU);c.fill()}inkt('M-3 13V8M3 13V8M0 5L-2 8H2Z',null,2)},x,y,s,r);
S.tuB={d:9.5,f(t){
 const q=sn(P(t,.1,1)),op=io(P(t,1.5,2.5))*(1-io(P(t,7.1,8))),na=io(P(t,8.4,9.3)),lo=P(t,2.3,7.2),cx=lo*1900;
 wereld(()=>{tekenBord();WIEKEN(t);bezet();nacht(.3*q*(1-na)+.35*op,W/2,H/2,900);
  mondLicht(0,P(t,.5,1)*(1-P(t,2.6,3)),t);mondLicht(1,P(t,6.6,7.2)*(1-P(t,8.4,9)),t);
  if(t<2.6)[...OPS.keys()].reverse().forEach(i=>{const s=.4+i*.5,u=P(t,s,s+1.1);u<=0?stuk(0,...OPS[i]):inMond(0,i,u,OPS[i],0,t)});
  for(let i=0;i<3;i++){const s=7+i*.4,u=P(t,s,s+1);if(t>s)u<1?inMond(0,i,1-u,NEER[i],1,t):stuk(0,...NEER[i])}
 },[mix(mix(W/2,640,q),mix(1130,W/2,na),io(P(t,2.6,7))),mix(mix(H/2,840,q),mix(740,H/2,na),io(P(t,2.6,7))),mix(1,1.7,q*(1-na))],[env(t,1.4,2.3,.2,.4)*5,t]);
 if(op>0){const mid=560,hh=330*op,scheur=(o,s)=>Array.from({length:35},(_,i)=>[-30+i*50,mid+o*hh+hz(i,s)*20*op]);const b=scheur(-1,3),e=scheur(1,8);
  const p=veelh([...b,...e.slice().reverse()]);c.save();c.translate(8,14);c.fillStyle='rgba(10,6,14,.5)';c.fill(p);c.restore();
  c.save();c.clip(p);c.fillStyle='#4a2f22';c.fillRect(-900,-400,W+1800,H+800);
  // aardlagen
  ['#6b4630','#5a3a29','#4a2f22','#3a2530'].forEach((k,j)=>{const y=mid-330+[0,70,520,590][j];const l=[];for(let i=0;i<=18;i++)l.push([i*95-20,y+Math.sin((i*95+cx)*.006+j)*14]);inkt(veelh([[-30,1200],...l,[W+30,1200]]),k,4)});
  for(let i=0;i<120;i++){const x=((h(i)*3600-cx)%3600+3600)%3600-200;if(x>W+60)continue;const y=h(i,2)<.5?mid-300+h(i,3)*110:mid+205+h(i,3)*130;i%17===3?schedel(x,y,1.3,hz(i)*.8):i%23===5?met(()=>inkt('M-26-5Q-34-12-28-14Q-22-16-20-6H20Q22-16 28-14Q34-12 26-5Q36 2 28 6Q22 8 20 1H-20Q-22 8-28 6Q-36 2-26-5Z',BOT,3.4),x,y,1,hz(i,4)):i%13===6?met(()=>{inkt(sterP(17,4,.5),MANA,3.6);gloed(0,0,46,MANA,.5)},x,y,1,h(i)):met(()=>inkt(veelh([[-9,-5],[-2,-10],[9,-5],[7,7],[-6,8]]),i%2?'#8a7a78':'#77564a',3),x,y,.6+h(i,5)*1.2,h(i)*6)}
  // de gang
  const gy=mid+180,gt=mid-170;const dak=[],vl=[];for(let i=0;i<=34;i++){const x=i*50-20;dak.push([x,gt+Math.sin((x+cx)*.013)*9+Math.sin((x+cx)*.041)*5]);vl.push([x,gy+Math.sin((x+cx)*.02)*4])}
  inkt(veelh([...dak,...vl.slice().reverse()]),'#1c1420',7);
  c.save();c.clip(veelh([...dak,...vl.slice().reverse()]));for(let i=0;i<70;i++){const x=((h(i,7)*2600-cx*.6)%2600+2600)%2600-100,y=mix(gt+10,gy-40,h(i,8));inkt(`M${x} ${y}q${14+h(i)*20} ${-8+h(i,2)*16} ${30+h(i)*30} 2`,null,3,'#33253a')}c.restore();
  // stutten en lampen
  for(let k=-1;k<9;k++){const x=((k*330-cx)%2640+2640)%2640-200;if(x>W+100)continue;balk(x-13,gt,26,gy-gt);balk(x-92,gt-4,184,30);inkt(`M${x-13} ${gt+70}L${x-62} ${gt+26}M${x+13} ${gt+70}L${x+62} ${gt+26}`,null,15);inkt(`M${x-13} ${gt+70}L${x-62} ${gt+26}M${x+13} ${gt+70}L${x+62} ${gt+26}`,null,7,'#8a5a33')}
  // rails
  for(let i=0;i<50;i++){const x=((i*44-cx)%2200+2200)%2200-60;inkt(`M${x} ${gy-3}h24`,null,13);inkt(`M${x} ${gy-3}h24`,null,7,'#6b4630')}lijn(`M-20 ${gy-14}H${W+20}`,'#a8a2b4',5,5);
  // de stoet
  const xs=[1010,840,690,560],sn_=2.1;const L=xs.map((x,i)=>{const f=(t*sn_+i*.37)%1;return[x+golf(t,.21,i)*12+mix(-900,0,uit(P(t,2.2,3.4)))+mix(0,1200,inn(P(t,6.4,7.3))),gy-16-Math.sin(f*PI)*30,f,i]});
  for(const [x,y,f,i] of L){c.save();c.globalAlpha=.55;c.fillStyle='#07040a';c.beginPath();c.ellipse(x,gy-12,46,9,0,0,TAU);c.fill();c.restore()}
  for(const [x,y,f,i] of L.reverse()){prent(i===0?'ruiter0':'leger0',x,y+8,i===0?186:112,{ay:1,r:(Math.floor(t*sn_+i*.37)%2?1:-1)*.07*Math.sin(f*PI)+.04});if(i!==2)fakkel(x+(i?56:88),y-(i?100:138),t,i,1.7)}
  // licht van de fakkels: buiten hun kring is het donker
  c.globalCompositeOperation='multiply';const lx=L.at(-1)[0]-110,g=c.createRadialGradient(lx,mid,120,lx,mid,760);g.addColorStop(0,'#fff4e0');g.addColorStop(.42,'#d9a47c');g.addColorStop(1,'#1c1226');c.fillStyle=g;c.fillRect(-900,-400,W+1800,H+800);c.globalCompositeOperation='source-over';
  for(const [x,y,,i] of L)if(i!==2)gloed(x+(i?56:88),y-(i?130:166),200+16*golf(t,2.6,i),'#ff9a3c',.24);
  deel(t,2.6,60,i=>({x:h(i)*W,y:gt+12,vx:-160,vy:10,g:620,r:3+h(i,2)*5,l:.75,na:h(i,3)*4,s:'brok',k:'#8a6a4a',b:2,w:.1}));
  c.restore();inkt(vloei(b,false),null,14);inkt(vloei(b,false),null,8,'#efe3c4');inkt(vloei(e,false),null,14);inkt(vloei(e,false),null,8,'#efe3c4')}}};

// de mijnkar
const kar=(x,y,s,r,t,n=3)=>met(()=>{for(let i=0;i<n;i++)stuk(0,-24+i*24,-30-(i===1?9:0)-Math.abs(golf(t,4,i))*3,{s:1.05,sch:0,r:golf(t,3,i)*.06});inkt('M-52-44H52L40 4H-40Z','#6d6673',5);inkt('M-52-44H52L50-34H-50Z','#a8a2b4',4);inkt('M-20-34L-16 4M20-34L16 4',null,4);for(const u of [-44,-30,30,44])cirkel(u*.86,-24,2.2,INK,0);for(const u of [-24,24]){cirkel(u,10,12,'#4a4454',5);met(()=>inkt('M-9 0H9M0-9V9',null,3,'#a8a2b4'),u,10,1,t*16)}},x,y,s,r);
S.tuC={d:8,f(t){
 const q=sn(P(t,.1,.9)),na=io(P(t,6.9,7.8)),I=2.35,U=4.6,x1=[720,846],m0=MOND[0],m1=MOND[1],uitp=[1020,800];
 const spoor=(a,b,p)=>{if(p<=0)return;const n=9;for(let i=0;i<n*p;i++){const u=i/n,x=mix(a[0],b[0],u),y=mix(a[1],b[1],u);met(()=>{lijn('M0-13V13','#8a5a33',7*Math.min(1,(n*p-i)),4)},x,y,mix(1,.55,u),Math.atan2(b[1]-a[1],b[0]-a[0]))}for(const o of [-8,8]){const e=[mix(a[0],b[0],p),mix(a[1],b[1],p)];lijn(`M${a[0]} ${a[1]+o}L${e[0]} ${e[1]+o*mix(1,.5,p)}`,'#c4bfd0',3.5,4)}};
 wereld(()=>{tekenBord();WIEKEN(t);bezet();nacht(.3*q*(1-na),W/2,H/2,900);
  if(t<U){spoor([m0[0],m0[1]+16],[760,846],uit(P(t,.3,.9)));mondLicht(0,P(t,.4,.9),t);
   const kom=uit(P(t,.5,1.1)),weg=inn(P(t,1.75,I)),x=mix(x1[0]+(1-kom)*0,m0[0],weg),y=mix(x1[1]-(1-kom)*240,m0[1]+12,weg);
   if(t<1.25)OPS.forEach(([a,b],i)=>{const u=P(t,.75+i*.12,1.15+i*.12);if(u<1){const X=mix(a,x1[0]-24+i*24,u),Y=mix(b,x1[1]-20,u)-Math.sin(u*PI)*90;stuk(0,X,Y,{sch:1-u,r:u*TAU})}});
   if(weg<1){c.save();if(weg>.86)c.clip(mondP(...m0,1.3));kar(x+(t>1.5&&t<1.8?hz(Math.floor(t*40))*3:0),y,mix(1,.5,weg),mix(0,-.15,weg)*(weg>0?1:0),t<1.75?0:-t,t<1.3?Math.floor(P(t,1.1,1.45)*3.1):3);c.restore()}
   vonken(t,1.75,x1[0]+20,x1[1]+18,30,360);stofring(t,1.08,x1[0],x1[1]+14,10,150,'#cdb894');deel(t,1.8,34,i=>{const u=inn(P(h(i)*.55,0,.6));return{x:mix(x1[0],m0[0],u),y:mix(x1[1],m0[1],u)+18,vx:120+h(i,2)*160,vy:-60-h(i,3)*110,g:420,r:2+h(i,4)*2,l:.35,na:h(i)*.55,s:'vonk',k:'#ffd36b'}})}
  else{const k=t-U,uitk=uit(P(k,0,.95)),x=mix(m1[0],uitp[0],uitk),y=mix(m1[1]+12,uitp[1],uitk);mondLicht(1,1-P(k,.6,1.6),t);spoor([m1[0],m1[1]+16],[980,808],1-na);kar(x,y,mix(.5,1,P(k,0,.5)),k<.95?mix(.16,-.05,uitk)-Math.exp(-Math.max(0,k-.6)*8)*.1:0,uitk<1?-t:0,3-Math.min(3,Math.floor(Math.max(0,k-1.05)/.12)));
   vonken(k,.25,x+30,y+18,44,520);deel(k,0,40,i=>({x:mix(m1[0],uitp[0],h(i)*.9),y:mix(m1[1],uitp[1],h(i)*.9)+16,vx:160+h(i,2)*190,vy:-90-h(i,3)*110,g:420,r:2+h(i,4)*3,l:.4,na:h(i)*.7,s:'vonk',k:'#ffd36b'}));stofring(k,0,m1[0],m1[1]+14,16,230,'#cdb894',14);stofring(k,.8,uitp[0],uitp[1]+12,12,190,'#cdb894');
   for(let i=0;i<3;i++){const s=1.05+i*.14,u=P(k,s,s+.45),[a,b]=[[1010,712],[960,742],[1066,756]][i];if(u>0){const X=mix(uitp[0]-24+i*24,a,u),Y=mix(uitp[1]-24,b,u)-Math.sin(u*PI)*80;stuk(0,X,Y,{r:u*TAU,sch:u,sy:u>=1?1-Math.exp(-(k-s-.45)*9)*.2:1})}}}
 },[mix(mix(W/2,620,q),mix(1090,W/2,na),t<U?0:1),mix(mix(H/2,860,q),mix(790,H/2,na),t<U?0:1),mix(1,2,q*(1-na))],[env(t,1.5,I,.2,.1)*4+(t>U?Math.exp(-(t-U)*2.5)*14:0),t]);
 // in de tunnel, door de ogen van het leger
 const u=t-I;if(u>0&&t<U){const a=Math.min(1,u*14);vol('#0a060e',a);const cx=W/2+golf(t,.5)*110,cy=H/2-30+golf(t,.8)*36;c.save();c.translate(hz(Math.floor(t*30))*5,hz(Math.floor(t*30),2)*5);c.globalAlpha=a;
  const fr=[];for(let i=0;i<11;i++)fr.push((i/11+u*1.45)%1);fr.sort((a,b)=>a-b).forEach((z,j)=>{const s=.05/(1.04-z)**1.55,al=kl(z*3);const X=mix(cx,W/2,z),Y=mix(cy,H/2,z);met(()=>{c.fillStyle=`rgba(${70+z*40|0},${40+z*26|0},${34+z*14|0},.5)`;const p=new Path2D('M-1500-1500H1500V1500H-1500ZM-420 340V-150A420 330 0 0 1 420-150V340Z');c.fill(p,'evenodd');for(let n=0;n<14;n++){const sx=n%2?1:-1;inkt(`M${sx*(470+h(n+j)*260)} ${-300+n*52}q${sx*40} 14 ${sx*30} 46`,null,9,'rgba(24,18,30,.55)')}inkt('M-420 340V-150A420 330 0 0 1 420-150V340',null,46);inkt('M-420 340V-150A420 330 0 0 1 420-150V340',null,28,'#8a5a33');inkt('M-470-160H470',null,50);inkt('M-470-160H470',null,32,'#a06a3c');inkt('M-300 335H300',null,40);inkt('M-300 335H300',null,24,'#5a3a29');if(Math.round(z*100)%2)vlam(-330,40,110,t,j);gloed(-330,-20,330,'#ff9a3c',.5)},X,Y,s,0,al)});
  for(const o of [-1,1]){lijn(`M${cx+o*8} ${cy+18}L${W/2+o*420} ${H+60}`,'#c4bfd0',12,9)}
  for(let i=0;i<40;i++){const z=(h(i)+u*1.9)%1,an_=h(i,2)*TAU,r1=60+z**2.4*1100;c.save();c.globalAlpha=z*.8;lijn(`M${cx+Math.cos(an_)*r1} ${cy+Math.sin(an_)*r1}L${cx+Math.cos(an_)*r1*1.16} ${cy+Math.sin(an_)*r1*1.16}`,'#ffd36b',1+z*4,0);c.restore()}
  const li=inn(P(t,U-.95,U));gloed(cx,cy,60+li*1700,'#ffe7b0',.5+li*.5);gloed(cx,cy,30+li*1300,'#ffffff',.6+li*.4);
  // de rand van de kar en je maten van achteren
  met(()=>{for(const [x,i] of [[-190,0],[0,1],[190,2]])prent('leger0',x+golf(t,2.2,i)*6,-6-Math.abs(golf(t,3.1,i))*16,190,{ay:1,r:golf(t,1.6,i)*.05,f:'brightness(.42)'});inkt('M-430-40H430L380 220H-380Z','#38323f',12);inkt('M-440-60H440V-22H-440Z','#6d6673',10)},W/2+golf(t,.5)*-20,H-70);
  c.restore();vol('#fff3d8',1-P(u,0,.0)+P(t,U-.16,U))}
 if(t>=U)vol('#fff3d8',1-P(t,U,U+.35))}};

// ---------- winnen ----------
const kroonT=(s=1,gl=-1)=>met(()=>{const p=new Path2D('M-92 40L-112-46L-58-8L-34-74L0-16L34-74L58-8L112-46L92 40Q0 62-92 40Z');inkt(p,GOUD,8);c.save();c.clip(p);c.fillStyle='rgba(168,84,16,.45)';c.fill(new Path2D('M92 60L112-60L60 0L20 60Z'));for(let i=0;i<9;i++)inkt(`M${30+i*9} ${46-i*2}l${10} ${-34-i*3}`,null,2.4);if(gl>=0&&gl<=1)gloed(mix(-130,130,gl),0,70,'#ffffff',1);c.restore();inkt('M-92 40Q0 62 92 40L90 62Q0 84-90 62Z','#e2952b',7);for(const [x,y,k] of [[-112,-50,'#4d92dd'],[-34,-80,'#e8455f'],[34,-80,'#e8455f'],[112,-50,'#4d92dd']])cirkel(x,y,10,k,5);for(const [x,k] of [[-52,MANA],[0,'#e8455f'],[52,MANA]])met(()=>inkt(sterP(10,4,.62),k,4),x,63-Math.abs(x)*.08)},0,0,s);
const stralen=(x,y,R,t,k1='#ffd23f',k2='#e88a2a',n=18,a=1)=>{c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(t*.12);for(let i=0;i<n*2;i++){c.fillStyle=i%2?k1:k2;c.beginPath();c.moveTo(0,0);c.arc(0,0,R,i*PI/n,(i+1)*PI/n+.004);c.fill()}c.strokeStyle=INK;c.lineWidth=5;for(let i=0;i<n*2;i++){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(i*PI/n)*R,Math.sin(i*PI/n)*R);c.stroke()}if(R>40){c.beginPath();c.arc(0,0,R,0,TAU);c.lineWidth=9;c.stroke();cirkel(0,0,Math.min(70,R*.16),k1,5)}c.restore()};
const zacht=(x,y,R,t,k='#ffe08a',n=9,a=.5)=>{c.save();c.globalCompositeOperation='lighter';c.translate(x,y);const q=rgb(k).join();for(let i=0;i<n;i++){c.save();c.rotate(i/n*TAU+t*(.1+h(i)*.06));const g=c.createLinearGradient(0,0,R,0);g.addColorStop(0,`rgba(${q},${a*(.6+.4*golf(t,.3,i*2))})`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fill(veelh([[0,0],[R,-R*(.09+h(i,2)*.09)],[R,R*(.09+h(i,3)*.09)]]));c.restore()}c.restore()};
const lint=(s,x,y,b,q,g=70,k=KL[0],d=DK[0])=>{if(q<=0)return;const B_=b*veer(q);met(()=>{for(const z of [-1,1]){inkt(veelh([[z*(B_/2-40),18],[z*(B_/2+74),18],[z*(B_/2+42),58],[z*(B_/2+74),98],[z*(B_/2-40),98]]),d,7)}const p=new Path2D(`M${-B_/2}-44Q0-74 ${B_/2}-44V52Q0 22 ${-B_/2} 52Z`);inkt(p,k,8);inkt(`M${-B_/2+12}-32Q0-61 ${B_/2-12}-32M${-B_/2+12} 39Q0 10 ${B_/2-12} 39`,null,3,'rgba(255,255,255,.7)');if(q>.5)schrift(s,0,-8,g,{a:P(q,.5,.9)})},x,y)};
const confetti=(t,t0,n,x,y,b)=>deel(t,t0,n,i=>{const a=-PI/2+hz(i)*b,v=600+h(i,2)*900;return{x:x+hz(i,6)*60,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:330,w:1.1,zw:.6+h(i,7),zb:18,r:7+h(i,3)*8,l:3+h(i,4)*2.4,na:h(i,5)*.3,d:3+h(i,8)*5,a:1,s:(r,j,u)=>{c.globalAlpha*=1-P(u,.8,1);inkt(j%3?veelh([[-r,-r*.55],[r,-r*.55],[r,r*.55],[-r,r*.55]]):sterP(r*1.2,5,.45),[KL[0],GOUD,'#fff',MANA,'#e8455f'][j%5],2.2)}}});
const vuurpijl=(t,t0,x,y,k)=>{const o=t-t0;if(o>0&&o<.6){const u=uit(o/.6);lijn(`M${x} ${mix(H+40,y,u)}L${x} ${mix(H+40,y,Math.max(0,u-.12))}`,'#ffe7a0',5,0)}deel(t,t0+.6,46,i=>{const a=i/46*TAU*2,v=(i%2?620:380)*(.85+h(i)*.3);return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:230,w:1.9,r:6,l:1.1+h(i,2)*.6,s:'vonk',k:i%2?k:'#fff6d0'}});gloed(x,y,420,k,o>.6?Math.exp(-(o-.6)*4)*.8:0)};
const zegelR=['hoofdstad','holy','boerderijen'];

S.wiA={d:12,f(t){
 const cx=ANDER?VELD[0].c[0]:672,cy=ANDER?VELD[0].c[1]-146:404,q=sn(P(t,.2,1.6)),sam=inn(P(t,2.4,4.3)),K=4.35,k=t-K,kr=P(t,5.1,6),D_=6,d=t-D_,ver=io(P(t,6.7,8.2));
 wereld(()=>{tekenBord();WIEKEN(t);bezet();lucht(t,'#0b0f2c',q);
  nacht(.7*q*(1-P(k,.1,1.2)*.35),cx,cy+90,520,'#0b0f2c',.85);
  // ringen mana lopen over het land en de vlaggen gaan omhoog
  if(k>0)for(let j=0;j<4;j++){const u=P(k,.1+j*.35,2.1+j*.35);ring(cx,cy+130,uit(u)*1250,34,j%2?'#7fe3ee':'#9ec9ff',(1-u)*.9,.66)}
  if(d>0)VELD.forEach((v,i)=>{if(!i)return;const u=P(d,.3+Math.hypot(v.c[0]-cx,v.c[1]-cy)/900,.75+Math.hypot(v.c[0]-cx,v.c[1]-cy)/900);if(u>0)vlag(0,v.c[0],v.c[1]+16,t,.86*veer(u)+.001);if(u>0&&u<1)gloed(v.c[0],v.c[1],90,'#9ec9ff',1-u)});
  // de fontein kookt over
  const f=k>0?Math.min(1,k*3)*(1-P(t,5,5.45)):0;if(f>0){gloed(cx,cy+30,430,'#7fe3ee',.5*f);for(const [b,kk] of [[74,INK],[62,MANA],[34,'#d6f6f2'],[12,'#ffffff']]){const g=560*uit(P(k,0,.5));const l=[],r=[];for(let i=0;i<=10;i++){const y=cy+10-i/10*g,w=b/2*(1+.16*golf(t,3,i*1.3))*(1-i/10*.25);l.push([cx-w+golf(t,2,i*.8)*5,y]);r.push([cx+w+golf(t,2,i*.8)*5,y])}c.fillStyle=kk;c.fill(vloei([...l,...r.reverse()]))}
   deel(t,K,150,i=>({x:cx+hz(i)*20,y:cy-200-h(i,2)*260,vx:hz(i,3)*420,vy:-160-h(i,4)*260,g:900,w:.4,r:(8+h(i,5)*11)/16*1.0,l:1.1+h(i,6)*.6,na:h(i,7)*.9,s:(r)=>druppel(0,0,r)}))}
  // de zegels van de winnaar (meestal drie) stijgen op, draaien om de fontein en smelten samen
  if(k<.05)for(let i=0;i<WZ.length;i++){const [zx,zy]=(WP&&WP[i])||D.zeg[i],o=veer(P(t,.5+i*.22,1.1+i*.22)),a0=-PI/2+i*TAU/WZ.length,w=a0+inn(P(t,1.7,4.3))*TAU*2.6+t*.5,R=mix(250,6,sam),vl=io(P(t,1.1+i*.12,2.4+i*.12)),ox=cx+Math.cos(w)*R,oy=cy-60+Math.sin(w)*R*.5,x=mix(zx,ox,vl),y=mix(zy,oy,vl)-Math.sin(vl*PI)*170,s=mix(100,150,o)*mix(1,.62,sam);
    for(let j=1;j<9;j++){const w2=w-j*.075*(1+sam*2),x2=mix(zx,cx+Math.cos(w2)*R,vl),y2=mix(zy,cy-60+Math.sin(w2)*R*.5,vl)-Math.sin(vl*PI)*170;gloed(x2,y2,s*.45*(1-j/10),'#ffe08a',.45*vl)}
    gloed(x,y,s,'#ffd36b',.5*o);met(()=>zegelB(WZ[i],s/2),x,y,1,sam*6)}
  if(k>0){gloed(cx,cy-60,900,'#fff6d8',Math.exp(-k*2.2));vonken(k,0,cx,cy-60,90,1000,['#fff1c0','#ffd36b','#7fe3ee'])}
  // de kroon valt en draait nog na
  if(kr>0){const vy=mix(-420,cy-36,stuit(kr));const bob=d>0?golf(t,.3)*5:0;if(d>-.1){gloed(cx,cy-40,330,'#ffd36b',.8*P(d,-.1,.3));zacht(cx,cy-40,720*uit(P(d,-.1,.8)),t,'#ffe08a',13,.75)}met(()=>kroonT(1.02,P((t%2.4),.6,1.5)),cx,vy+bob,1,(1-kr)*.7+golf(t,.25)*.03)}
  if(d>-.6)stofring(t,5.45,cx,cy+80,18,420,'#ffe7a0',16);
  confetti(t,6.05,120,cx,cy-40,1.25);
 },[mix(W/2,cx,q*(1-ver)),mix(H/2,cy-40,q*(1-ver)),mix(1,1.65,q*(1-ver)),1],[env(t,3.4,4.4,.8,.05)*7+(k>0?Math.exp(-k*1.7)*20:0)+(t>5.43?Math.exp(-(t-5.43)*5)*12:0),t]);
 vol('#fff6e0',k>0?Math.exp(-k*4.5):0);
 [[8.3,300,260,'#9ec9ff'],[8.8,1330,210,'#ffd36b'],[9.5,1180,360,'#7fe3ee'],[10.1,420,330,'#ffd36b']].forEach(a=>vuurpijl(t,...a));
 lint(WIE+' wint',W/2,880,760,P(t,7.6,8.5),104)}};

// de kaart van de koning tekent zichzelf
const LIJST_=(x,y,b,g,r=26)=>rrect(x-b/2,y-g/2,b,g,r);
S.wiB={d:12,f(t){
 const q=sn(P(t,.1,1.2)),cx=W/2,cy=H/2-6,kb=760,kg=1010,tk=P(t,1,2.6),vul=P(t,2.4,3.3),kon=uit(P(t,3.1,4.7)),kr=P(t,4.9,5.6),k=t-5.32,ze=[0,1,2].map(i=>P(t,6.3+i*.42,6.75+i*.42)),mars=P(t,5.8,12);
 wereld(()=>{bodem(t);},[mix(W/2,672,0),H/2,1+q*.1]);nacht(.86*q,W/2,H/2,10,'#070a1e',.8);sterren(t,q,120);
 gloed(cx,cy,900,'#ffb347',.32*vul);
 const p=LIJST_(cx,cy,kb,kg);
 met(()=>{
  if(vul>0){c.save();c.clip(p);const R=vul*900;c.beginPath();c.arc(cx,cy+40,R,0,TAU);c.clip();c.fillStyle='#e8a32c';c.fillRect(-900,-400,W+1800,H+800);stralen(cx,cy-70,900,t,'#ffd23f','#f0a42e',22);
   // muur en torens achter de troon
   for(const s of [-1,1]){met(()=>{inkt('M0 520V-120H-26V-150H-8V-138H8V-150H28V-138H44V-150H62V-138H80V-150H106V-120H80V520Z','#8d6f9a',6);inkt('M20-150L40-250L60-150Z','#6b3a92',6);vlag(0,40,-246,t+s,1.25);for(let i=0;i<9;i++)inkt(`M${10+h(i)*50} ${-90+i*40}h18`,null,3)},cx+s*215+(s<0?-80:0),cy+30)}
   // de koning stijgt op
   gloed(cx,cy-160,420,'#fff1c0',.7);prent('koning',cx,cy+mix(980,150,kon),690,{r:0,ay:.5});
   c.restore()}
  // leger marcheert langs, vooraan
  if(mars>0){c.save();c.clip(p);c.fillStyle=INK;c.fill(veelh([[cx-kb/2,cy+392],[cx,cy+372],[cx+kb/2,cy+392],[cx+kb/2,cy+600],[cx-kb/2,cy+600]]));for(let r=0;r<2;r++)for(let i=0;i<11;i++){const u=(i/11+mars*.42*(r?1:1.0)+r*.045)%1,x=cx-kb/2-60+u*(kb+120),b=Math.abs(Math.sin(t*5+i*1.3+r));const op_=uit(P(t,5.8,6.8));stuk(0,x,cy+430+r*46-b*12+(1-op_)*220,{s:r?2:1.7,ruiter:(i%5===2),r:Math.sin(t*5+i*1.3)*.05,sch:0,f:r?'':'brightness(.72)'})}c.restore()}
 },0,0,1,0,1);
 // gouden lijst wordt getrokken
 const L=2*(kb+kg);c.save();c.setLineDash([L*io(tk),L*2]);inkt(p,null,30);c.setLineDash([L*io(tk),L*2]);inkt(p,null,18,GOUD);c.restore();
 if(tk>0&&tk<1){const pt=[[cx-kb/2+26,cy-kg/2],[cx+kb/2,cy-kg/2],[cx+kb/2,cy+kg/2],[cx-kb/2,cy+kg/2],[cx-kb/2,cy-kg/2]],[x,y]=langs(pt,io(tk));gloed(x,y,150,'#fff1c0',1);for(let i=0;i<12;i++)gloed(...langs(pt,Math.max(0,io(tk)-i*.012)).slice(0,2),70-i*5,'#ffd36b',.6)}
 if(vul>0){const e=LIJST_(cx,cy,kb-40,kg-40,18);c.save();c.globalAlpha=vul;inkt(e,null,4);c.restore();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>met(()=>{inkt(sterP(30,8,.5),GOUD,5);cirkel(0,0,9,KL[0],4)},cx+a*(kb/2),cy+b*(kg/2),veer(P(t,2.5+i*.12,3+i*.12))+.001,t*.2))}
 if(k>.28){const u=k-.28;ring(cx,cy-150,uit(P(u,0,1.1))*1100,60,'#ffe08a',1-P(u,0,1.1),1);vonken(u,0,cx,cy-190,80,950,['#fff1c0','#ffd36b','#ffffff']);vol('#fff3d0',Math.exp(-u*6)*.6)}
 ze.forEach((u,i)=>{if(u<=0)return;const x=cx+(i-1)*214,y=cy-(i===1?404:352),s=mix(560,176,inn(u));prent('z-'+zegelR[i],x,y,s,{r:(1-u)*1.4,a:Math.min(1,u*2)});if(u>=1){const o=t-(6.75+i*.42);gloed(x,y,170,'#ffd36b',Math.exp(-o*3));stofring(o,0,x,y,12,260,'#ffe7a0',11)}});
 lint(WIE+' wint',cx,cy+kg/2-28,640,P(t,8.1,8.9),92);confetti(t,8.2,110,cx,H+20,.75)}};

// de zegetocht: zon en maan, en een ruiter langs alle landen
const TOCHT=bocht([[-120,980],[170,770],[330,930],[660,960],[900,820],[1230,860],[1290,600],[1080,430],[1240,230],[930,190],[620,250],[330,190],[180,380],[400,590],[672,610]],16);
const TL=(()=>{let L=[0];for(let i=1;i<TOCHT.length;i++)L.push(L[i-1]+Math.hypot(TOCHT[i][0]-TOCHT[i-1][0],TOCHT[i][1]-TOCHT[i-1][1]));return L})();
const dichtst=VELD.map(v=>{let b=0,m=1e9;TOCHT.forEach(([x,y],i)=>{const d=Math.hypot(x-v.c[0],y-v.c[1]);if(d<m){m=d;b=TL[i]/TL.at(-1)}});return b});
S.wiC={d:13,f(t){
 const q=sn(P(t,.2,2)),ec=io(P(t,.9,3)),K=3.4,k=t-K,ri=mix(0,1,P(t,4.1,9)**1.02),r=ri<1?ri:1,[rx,ry,ra]=langs(TOCHT,r),slot=io(P(t,8.9,10.2)),zx=mix(98,W/2,ec),mx=mix(1303,W/2,ec),zy=mix(96,230,ec),my=mix(85,230,ec),dag=P(k,0,1.4);
 wereld(()=>{tekenBord();WIEKEN(t);bezet(0);
  lucht(t,'#0b0f2c',q*(1-dag));vol('#070a22',.82*q*(1-dag));
  if(dag>0){meng('soft-light',()=>{const g=c.createRadialGradient(W/2,230,0,W/2,230,uit(dag)*1700+1);g.addColorStop(0,`rgba(255,214,110,${.95*(1-P(t,5,8)*.45)})`);g.addColorStop(.8,`rgba(255,170,70,${.55*(1-P(t,5,8)*.7)})`);g.addColorStop(1,'rgba(255,170,70,0)');c.fillStyle=g;c.fillRect(-900,-400,W+1800,H+800)});ring(W/2,230,uit(dag)*1700,90,'#ffe08a',1-dag,.8)}
  // vlaggen springen op waar de ruiter langskomt, vijanden vallen om
  VELD.forEach((v,i)=>{if(!i)return;const u=(r-dichtst[i])*11;if(u>0){if(u<1.4)gloed(v.c[0],v.c[1],130,'#9ec9ff',1-u/1.4);vlag(0,v.c[0],v.c[1]+20,t+i,1.05*elas(P(u,0,1.6))+.001);stofring(u*.5,0,v.c[0],v.c[1]+20,8,120,'#f0e4c4',8)}});
  // de ruiter zelf, met stof achter zich aan
  if(ri>0&&slot<1){for(let i=0;i<26;i++){const e=r-(i+1)*.0055;if(e<0)break;const [x,y]=langs(TOCHT,e);wolkje(x+hz(i+Math.floor(t*9),2)*12,y+24-i*1.4,Math.max(0,(17-i*.35)*(.7+h(i)*.5)),'#f0e4c4',1-i/27,2.6)}
   const ga=Math.abs(Math.sin(t*9)),links=Math.cos(ra)<0;const a=1-P(slot,.2,.8);gloed(rx,ry-50,190,'#fff1c0',.5*a);if(a>.4)vlag(0,rx-(links?-52:52),ry-96-ga*17,t*2,1.7);prent('rijder',rx,ry+34-ga*17,215,{ay:1,sx:links?-1:1,r:(links?-1:1)*(Math.sin(t*9+.8)*.07),a})}
 },[mix(W/2,mix(W/2,rx,.75),env(t,4.2,9.2,.7,.9)),mix(H/2,mix(H/2,ry,.75),env(t,4.2,9.2,.7,.9)),1+.55*sn(env(t,4.2,9.2,.8,.9))],[k>0?Math.exp(-k*2)*16:0,t]);
 // zon en maan
 const zs=mix(170,330,ec)*(1-0),na=k>0?1-P(k,.4,1.5):1;if(t<K+1.6){met(()=>{if(k<0)gloed(zx,zy,zs*1.1,'#ffd36b',.7);prent('zon',zx,zy,zs,{r:t*.3,a:na});if(ec>.86){const e=P(ec,.86,1);gloed(zx,zy,620*e,'#ffd36b',.5*na)}met(()=>{gloed(0,0,150,'#a8c8ff',.35);prent('maan',0,0,mix(135,250,ec),{})},mx,my,1,-ec*PI,na*(k>0?1-P(k,0,.3):1))},0,0,1,0,q>0?P(t,.2,.6):0);
  if(k>-.35&&k<0)for(let i=0;i<20;i++){const a=i/20*TAU;lijn(`M${W/2+Math.cos(a)*170} ${230+Math.sin(a)*170}L${W/2+Math.cos(a)*(170+300*P(k,-.35,0))} ${230+Math.sin(a)*(170+300*P(k,-.35,0))}`,'#fff1c0',7,0)}}
 vol('#fff6e0',k>0?Math.exp(-k*3.4):0);
 if(slot>0){vol('#070a22',.45*slot);stralen(W/2,470,540*veer(P(t,9.3,10.1))+.01,t,'#ffd23f','#f0a030',18,.96);gloed(W/2,430,500,'#fff1c0',.6*slot);prent('rijder',W/2,mix(1500,800,uit(P(t,9.4,10.3))),620,{ay:1,r:golf(t,.3)*.012});lint(WIE+' wint',W/2,890,780,P(t,10.2,11),106);confetti(t,10.3,140,W/2,H+20,1);[[10.6,270,250,'#9ec9ff'],[11.2,1370,230,'#ffd36b']].forEach(a=>vuurpijl(t,...a))}}};

// ===== s3.js
// Lading 2: zegels, rondestrook, poppetjes, knoppen, mana, "mag niet", verliezen
const uitBord=(x,y,R,r=R)=>{const i=pl('kaart');if(!i)return;const k=i.width/W;c.drawImage(i,(x-R)*k,(y-R)*k,2*R*k,2*R*k,-r,-r,2*r,2*r)};
const inRond=(r,f)=>{c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();f();c.restore()};
const BOER=[17,18,19,20,25,26,27,28],ROND=[1,2,5,6,9,10,11,12],NOORD=[6,8,23,24,27,28];
const ZG=[['hoofdstad','Hoofdstad'],['boer','Boerderijen'],['rond','Rond de hoofdstad'],['holy','De Heilige Grond'],['steden','Meeste steden'],['gebieden','Meeste gebieden'],['tweede','Tweede hoofdstad']];
const VK={Hoofdstad:'#c0392b',Woestijn:'#e8bf4a',Berg:'#5a69a8',Manabron:'#5d8a78',Vlakte:'#86a83e',Boerderij:'#d99b3a',Tunnel:'#75666e'};
// A: een rond stuk van het bord zelf
const zegelA=(k,R,t=0)=>{cirkel(4,8,R+2,'rgba(12,8,18,.45)',0);cirkel(0,0,R,BOT,R*.05);const r=R*.87;inRond(r,()=>{
 if(k==='hoofdstad')uitBord(672,462,112,r);
 else if(k==='boer'){uitBord(1250,585,82,r);prent('wiek',(1300-1250)/82*r,(548.7-585)/82*r,72/82*r,{r:t*.6})}
 else if(k==='rond'){uitBord(675,555,345,r);c.fillStyle='rgba(20,16,44,.62)';const p=new Path2D;p.rect(-R,-R,2*R,2*R);c.fill(p);const s=r/345;c.scale(s,s);c.translate(-675,-555);ROND.forEach(f=>{c.save();c.clip(VP[f]);const i=pl('kaart');i&&c.drawImage(i,0,0,W,H);c.restore();inkt(VP[f],null,16,'#fff6dc')})}
 else if(k==='holy'){uitBord(720,392,60,r);c.save();c.globalAlpha=.0;c.restore();gloed(0,0,r*1.1,'#fff1c0',.35);const s=r/30;met(()=>{inkt('M-15 14Q-19-16 0-19Q19-16 15 14Z','#d8d2cc',2.2);inkt('M8-14Q16-8 12 12',null,1,'#8d8790');schrift('I',0,0,24,{k:INK,b:0})},0,r*.05,s)}
 else if(k==='steden'){c.fillStyle='#86a83e';c.fillRect(-R,-R,2*R,2*R);for(let i=0;i<6;i++)inkt(vloei(Array.from({length:7},(_,j)=>[-r+j*r/3,-r*.7+i*r*.32+Math.sin(j+i)*r*.03]),false),null,R*.012);stad('vesting',0,r*.35,r*1.0);stad('boerderij',-r*.42,r*.72,r*.86);stad('schutterstoren',r*.47,r*.76,r*.7)}
 else if(k==='gebieden'){c.fillStyle='#1f4a70';c.fillRect(-R,-R,2*R,2*R);const s=r/640;c.scale(s,s);c.translate(-684,-545);VELD.forEach((v,i)=>inkt(VP[i],VK[v.t],13));[[210,340],[360,850],[1090,250],[1130,800],[640,250],[905,620]].forEach(([x,y],i)=>vlag(0,x,y+70,t+i,3))}
 else{uitBord(171,764,58,r);met(()=>kroonT(.0085*R),0,-r*.08);}
 });cirkel(0,0,r,null,R*.045)};
// B: houtsnede in twee kleuren, één dikke vorm
const ZKL={hoofdstad:'#a3172a',boer:'#6b3a92',rond:'#17635c',holy:'#234a86',steden:'#3a3947',gebieden:'#4c7a2a',tweede:'#b8791a',arend:'#b5501b'};
// de adelaar van Eagle's Flight: tekening van PixelLab, omgezet naar één vlak
const ARENDVORM='M-57.3 -41.1L-57.5 -40.1L-56.5 -39.7L-52.5 -40.5L-52 -39L-56 -32.3L-59.3 -22.4L-60.5 -13.4L-61.6 -10.8L-61.6 -7.9L-62.7 -5.3L-62.7 -2.4L-63.8 0.2L-63.8 4.2L-64.9 6.8L-64.9 11.9L-66 14.5L-66 18.5L-67.1 21.1L-67.1 26.2L-68.2 28.8L-68.2 47.1L-66.6 50.3L-65.3 50.6L-64.1 49.9L-61.9 45.5L-60.6 40.5L-60.6 37.6L-58.4 30.8L-58.4 25.5L-56.4 20.3L-56.1 16.2L-54 12L-53.9 7.4L-49.6 -5.2L-49.5 -8.1L-44.9 -21.5L-44 -22.4L-43 -21.8L-44 -16.7L-49.5 -1.4L-49.5 2L-51.7 7.8L-51.7 11.9L-53.7 16L-53.9 19.6L-55 22.1L-55 26.2L-56.1 28.7L-56.1 36.1L-57.2 38.7L-57.2 49.3L-56.6 50.3L-53.1 50.6L-52 49.9L-48.8 44.8L-45.4 36.7L-44 29.4L-43 27.5L-43 21.1L-40.8 14.2L-40.8 7.9L-38.6 2.1L-38.6 -3.1L-36.4 -7.4L-36.3 -12.5L-34.9 -14.1L-34.1 -12.6L-34.1 -9L-36.3 -3.2L-36.3 2L-38.5 7.8L-38.5 14.1L-40.7 21L-40.7 27.3L-41.8 29.8L-41.6 38.9L-39.4 40.5L-36.7 38.3L-31 27.9L-29.8 24L-29.8 12.3L-27 7.4L-26.5 10.3L-27.5 12.2L-27.5 22.9L-26.2 24.2L-23.9 24L-22.5 22.9L-18.5 11.6L-15.6 10.5L-14.4 8.7L-14.2 3.6L-15.3 2L-15.1 -3.5L-14.2 -4.1L-13.1 -1.7L-13.3 3.5L-12 5.7L-11.9 10.3L-10 12.9L-13 17.3L-16.4 28.8L-16.2 32.1L-18.4 34.1L-21.8 34.2L-25.1 35.7L-26.2 37.1L-26.4 39L-25.7 40.4L-22.1 37.8L-21.7 38.3L-22.9 40.9L-21.3 43L-20.3 43.2L-19.5 39.8L-17.4 38.6L-14.7 40.9L-14 43L-13.1 43.2L-12.2 41.8L-12.2 39.7L-14.7 36.5L-14.8 35.3L-13 33.4L-9.4 32L-6.7 28L-5.7 28L-5.6 30.1L-8.6 34.9L-9.8 38.7L-10 42.2L-11.4 44.9L-12.9 46.2L-15.9 46.6L-20.9 54.2L-20.6 55.5L-18 57.1L-14.9 56.9L-9.4 47.6L-9 48.7L-10.9 52.4L-13.1 59.7L-12.5 61.5L-9 62.7L-5 60.2L-3.9 64.8L-2 66L3.1 65.6L4.2 64.2L5 60.2L9 62.7L12.5 61.5L13.1 59.7L9.4 48.2L11.6 50.9L14.9 56.9L18 57.1L20.7 55.3L20.4 53.1L16.3 47L12.9 46.2L11.4 44.9L10 42.2L9.8 38.7L8.6 34.9L5.6 30.1L6.1 27.6L9.4 32L13 33.4L14.7 35L14.7 36.5L12.2 39.7L12.2 41.8L13.1 43.2L14 43L14.7 40.9L17.4 38.6L19.5 39.8L20.3 43.2L21.3 43L22.8 41.4L22.8 40L21.7 38.3L22.1 37.8L25.4 40.3L26.2 39.8L26.2 37.1L25.1 35.7L21.8 34.2L18.4 34.1L16.2 32.1L16.4 28.8L13 17.3L10.3 12.9L12 9.7L12 5.7L13.1 3.6L13.1 -1.3L14 -2.8L15.5 -0.9L15.5 2L14.4 4.1L14.4 8.7L15.6 10.5L18.5 11.6L22.5 22.9L24.4 24.2L26.6 24L27.5 22.9L27.5 12.2L26.5 10.3L27 7.4L29.8 12.3L29.8 24L31 27.9L36.7 38.3L39.4 40.5L41.4 39.4L41.8 29.8L40.7 27.3L40.7 21L38.5 14.1L38.5 7.8L36.3 2L36.3 -3.2L34.1 -9L34.6 -14.1L36.3 -12.5L36.4 -7.4L38.6 -3.1L38.6 2.1L40.8 7.9L40.8 14.2L43 21.1L43 27.5L44 29.4L45.4 36.7L48.7 44.5L52 49.9L53.1 50.6L56.6 50.3L57.2 49.3L57.2 38.7L56.1 36.1L56.1 28.7L55 26.2L55 22.1L53.9 19.6L53.7 16L51.7 11.9L51.7 7.8L49.5 2L49.5 -1.4L47.4 -5.2L47.1 -8.2L44.1 -16.2L44 -19.1L43 -20.7L43.6 -22.4L44.9 -21.5L49.5 -8.1L52 2.7L53.9 7.4L54 12L56.1 16.2L56.2 19.8L58.4 25.5L58.4 30.8L60.6 37.6L60.6 40.5L61.9 45.5L64.5 50.3L65.7 50.6L67 49.9L68.2 47.1L68.2 28.8L67.1 26.2L67.1 21.1L66 18.5L66 14.5L64.9 11.9L64.9 6.8L63.8 4.2L63.8 0.2L62.7 -2.4L62.7 -5.3L61.6 -7.9L61.6 -10.8L60.5 -13.4L59.3 -22.4L56 -32.3L52 -39L52.5 -40.5L56.5 -39.7L57.5 -40.1L57.5 -40.8L48.1 -51.5L38.3 -61.2L30.6 -66L26.1 -65.9L22.5 -63.7L22.2 -58L27.6 -47.1L27.6 -34.3L24 -27.7L18.5 -22.4L13.1 -19.8L11.6 -19.8L10 -21.7L9.8 -25.1L8.7 -27.7L8.7 -33.9L7.5 -38.9L6 -41.2L6.8 -43.6L5.8 -44L-6.4 -44L-7.5 -43.6L-9.8 -40.7L-13.6 -40.5L-17.1 -38.3L-17.5 -34.3L-16.6 -32.8L-13.6 -35L-8.6 -34.9L-6.5 -36L-5.6 -34.9L-6.5 -33.1L-6.5 -29.9L-8.9 -22.8L-11.1 -19.6L-13.6 -19.9L-18.5 -22.4L-25 -28.8L-27.6 -34.3L-27.6 -47.1L-22.2 -58L-22.1 -62.6L-23.3 -64.5L-26.1 -65.9L-31.2 -65.9L-38.3 -61.2L-48.1 -51.5ZM4.5 19.3L5 20.4L4.9 24.3L0.9 26.4L-1.7 26.2L-3 24.6L-3 23.1L-2.1 22.4L1.6 22.4ZM25.9 -2.5L27.6 0.2L27 7L25.3 4.2L25.3 -0.5ZM-25.9 -2.5L-25.3 -0.5L-25.3 4.2L-27 7L-27.6 0.2Z';
/* het spel tekent zijn eigen zegels: k is dan het pad van het beeld (schetslaag.js) */let ZGL=null;const zegelB=(k,R)=>{if(ZGL&&k.includes('/'))return ZGL(c,k,R);const kk=ZKL[k],o=new Path2D;for(let i=0;i<48;i++){const a=i/48*TAU,q=R*(1+(i%2?-.035:.02));i?o.lineTo(Math.cos(a)*q,Math.sin(a)*q):o.moveTo(Math.cos(a)*q,Math.sin(a)*q)}o.closePath();met(()=>{c.fillStyle='rgba(12,8,18,.45)';c.fill(o)},4,8);inkt(o,kk,R*.05);cirkel(0,0,R*.86,null,R*.028,BOT);
 const s=R/100;c.save();c.scale(s,s);const F=(d,k2=BOT)=>{const p=d instanceof Path2D?d:new Path2D(d);c.fillStyle=k2;c.fill(p)},G=(d,b=5)=>inkt(d,null,b,kk);
 if(k==='hoofdstad'){F('M-52-30H52Q48 12 14 20V38L32 58H-32L-14 38V20Q-48 12-52-30Z');F('M-56-42H56V-26H-56Z');F(sterP(24,8,.4),BOT);met(()=>F(sterP(24,4,.34)),0,-56);F('M-66-26Q-72 10-66 48Q-60 30-60-26ZM66-26Q72 10 66 48Q60 30 60-26Z');G('M-46-12H46M-10 26H10M-34 4H34')}
 else if(k==='boer'){F('M-60 2L-22-34L16 2V46H-52V2Z');G('M-62 3H18M-34 46V20H-14V46',6);F('M30-10H54L60 46H24Z');met(()=>{for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2+.5);F('M-4 0L-13-46H9L4 0Z');G('M-9-30H6M-7-16H5',4);c.restore()}cirkel(0,0,7,kk,0)},42,-14);F('M-66 52H68V59H-66Z')}
 else if(k==='rond'){for(let i=0;i<8;i++){c.save();c.rotate(i/8*TAU);const p=new Path2D;p.arc(0,0,68,-PI/2-.33,-PI/2+.33);p.arc(0,0,38,-PI/2+.27,-PI/2-.27,true);p.closePath();F(p);c.restore()}F('M-19 16V-10L-11-4L-6-18L0-6L6-18L11-4L19-10V16Z')}
 else if(k==='holy'){F('M-40 50Q-52-54 0-60Q52-54 40 50Z');for(const u of [-60,60]){F(`M${u-6} 50V14H${u+6}V50Z`);F(`M${u} 8Q${u+10}-6 ${u}-20Q${u-10}-6 ${u} 8Z`)}c.save();schrift('III',0,2,58,{k:kk,b:0});c.restore();F('M-70 54H70V61H-70Z')}
 else if(k==='steden'){F('M-58 50V-14H-50V-24H-40V-14H-30V-24H-20V-46H-26L0-74L26-46H20V-24H30V-14H40V-24H50V-14H58V50Z');G('M-13 50V26A13 13 0 0 1 13 26V50M-40 6V20M40 6V20M0-32V-16',7)}
 else if(k==='gebieden'){for(const [x,y,z] of [[-34,34,1],[28,40,.9],[0,-6,1.25]])met(()=>{F('M-5 0H2V-56H-5Z');F('M3-56Q18-64 30-54T54-56V-28Q40-20 28-28T3-28Z');G('M3-56V0',3)},x-14,y,z);F('M-66 48Q-30 34 0 46T66 42V54Q30 62 0 58T-66 58Z')}
 else if(k==='arend'){c.fillStyle=BOT;c.fill(new Path2D(ARENDVORM),'evenodd')}
 else{F('M-54 34L-64-26L-32-2L-20-46L0-10L20-46L32-2L64-26L54 34Z');F('M-54 40H54V54H-54Z');[[-64,-32],[-20,-53],[20,-53],[64,-32]].forEach(([x,y])=>cirkel(x,y,7,BOT,0));schrift('2',0,20,34,{k:kk,b:0})}
 c.restore()};
// C: het eiland zelf in het klein, met alleen de gebieden waar het om gaat in kleur
const ZF={hoofdstad:[0],boer:BOER,rond:ROND,holy:NOORD,tweede:[14]};
const zegelC=(k,R,t=0)=>{cirkel(4,8,R+2,'rgba(12,8,18,.45)',0);cirkel(0,0,R,'#f4ead0',R*.05);cirkel(0,0,R*.93,null,R*.012);const s=R/675;c.save();c.scale(s*1.0,s*1.0);c.translate(-684,-545);const doel=ZF[k];VELD.forEach((v,i)=>inkt(VP[i],'#d9cba6',9,'#8d7f66'));
 if(doel)doel.forEach(f=>inkt(VP[f],VK[VELD[f].t],22));if(k==='gebieden')VELD.forEach((v,i)=>{if((i*7)%5<3&&i)inkt(VP[i],KL[0],16)});c.restore();
 if(k==='hoofdstad')met(()=>{inRond(R*.5,()=>uitBord(672,455,92,R*.5));cirkel(0,0,R*.5,null,R*.04)},0,-R*.02);
 if(k==='tweede'){const [kx,ky]=VELD[14].c;met(()=>kroonT(.0034*R),(kx-684)*s+R*.1,(ky-545)*s-R*.12)};if(k==='rond'){met(()=>{cirkel(0,0,R*.13,'#c0392b',R*.03)},-R*.008,R*.01)}
 if(k==='holy')schrift('I',-R*.12,-R*.44,R*.34,{k:'#fff',b:.22});
 if(k==='steden'){[['vesting',-.1,.1,.5],['boerderij',-.5,.38,.5],['schutterstoren',.42,.34,.44],['boerderij',.42,-.36,.42],['vesting',-.48,-.32,.36]].sort((a,b)=>a[2]-b[2]).forEach(([q,x,y,b])=>stad(q,x*R,y*R+R*.1,b*R))}};
const ZEGEL={A:zegelA,B:zegelB,C:zegelC};
const omdraai=(V,k,x,y,R,q,t)=>{const a=Math.cos(q*PI*3);met(()=>{if(q<.5||a<0&&q<.84)met(()=>prent('z-achter',0,0,R*2.06),0,0);else ZEGEL[V](k,R,t)},x,y,Math.abs(a)*.98+.02,0,1,1)};
// hoe de gebieden zich melden: A licht loopt langs de rand, B ze komen omhoog, C kleine vlammetjes op de grens
const meld=(V,F,q,t,uitq)=>{const a=1-uitq;if(q<=0||a<=0)return;const wie=(f,i)=>P(q,i/F.length*.5,i/F.length*.5+.5);
 if(V==='A'){vol('#070a1e',.38*sn(P(q,0,.4))*a);F.forEach((f,i)=>{const u=wie(f,i);if(u<=0)return;inVeld(f,()=>{const j=pl('kaart');c.globalAlpha=u*a;c.drawImage(j,0,0,W,H)});c.save();c.globalAlpha=a;const p=VP[f],L=760;c.setLineDash([L*2*io(u),4000]);c.strokeStyle=INK;c.lineWidth=16;c.lineJoin='round';c.stroke(p);c.strokeStyle='#ffe08a';c.lineWidth=8;c.stroke(p);c.globalCompositeOperation='lighter';c.setLineDash([90,340]);c.lineDashOffset=-t*330;c.strokeStyle='#fffbe0';c.lineWidth=7;c.stroke(p);c.setLineDash([]);for(const [b,g] of [[30,.1],[18,.2]]){c.lineWidth=b;c.globalAlpha=a*g*u*(1+.4*golf(t,.8));c.strokeStyle='#ffb347';c.stroke(p)}c.restore()})}
 if(V==='B'){vol('#070a1e',.55*sn(P(q,0,.4))*a);F.forEach((f,i)=>{const u=veer(wie(f,i))*a;if(u<=0)return;const h_=u*(24+3*golf(t,.5,i));c.save();c.globalAlpha=.5*a;c.translate(10*u,16*u);c.fillStyle='#04060f';c.fill(VP[f]);c.restore();for(let d=0;d<h_;d+=3){c.save();c.translate(0,-d);c.fillStyle=d<4?INK:'#6b4630';c.strokeStyle=INK;c.lineWidth=7;c.stroke(VP[f]);c.fill(VP[f]);c.restore()}c.save();c.translate(0,-h_);c.save();c.clip(VP[f]);c.drawImage(pl('kaart'),0,0,W,H);c.restore();inkt(VP[f],null,15);inkt(VP[f],null,8,BOT);c.restore()})}
 if(V==='C'){vol('#0a0716',.5*sn(P(q,0,.4))*a);F.forEach((f,i)=>{const u=wie(f,i);if(u<=0)return;inVeld(f,()=>{c.globalAlpha=.75*u*a;c.drawImage(pl('kaart'),0,0,W,H)});inkt(VP[f],null,9);inkt(VP[f],null,4,'#ff9a3c');const pts=(VELD[f].d.match(/-?\d+(\.\d+)?/g)||[]).map(Number),n=pts.length/2,st=Math.max(2,Math.round(n/17));for(let j=0;j<n;j+=st){const w=veer(P(u,j/n*.6,j/n*.6+.4));if(w>0){const x=pts[j*2],y=pts[j*2+1];gloed(x,y-6,42,'#ff8a3c',.42*w*a);vlam(x,y+4,(20+h(j,f)*9)*w*a+.1,t,j+i)}}})}};
const zegelScene=V=>({d:12.5,f(t){
 const q=sn(P(t,0,.8)),rij=1-io(P(t,4.1,4.9)),F=[BOER,ROND],K_=['boer','rond'];
 wereld(()=>{tekenBord();WIEKEN(t);bezet();
  for(let i=0;i<2;i++){const s=5+i*3.6,[zx,zy]=D.zeg[i+1],o=P(t,s,s+.8);meld(V,F[i],P(t,s+.75,s+1.9),t,P(t,s+3.1,s+3.5))}
  // zegels op hun plek rechts
  met(()=>ZEGEL[V]('hoofdstad',50,t),...D.zeg[0],P(t,4.5,4.9)+.001);
  for(let i=0;i<2;i++){const s=5+i*3.6,[zx,zy]=D.zeg[i+1],o=P(t,s,s+.85);if(t<4.6)continue;const gr=mix(50,92,Math.sin(kl((t-s)/1.6)*PI));if(o>0&&o<1)gloed(zx,zy,170,'#ffe08a',.8);omdraai(V,K_[i],zx-(gr-50)*.9,zy,gr,o,t);if(o>=1){stofring(t,s+.85,zx,zy,10,160,'#ffe7a0',8)}
   // lichtdraad van het zegel naar de gebieden
   const u=P(t,s+.7,s+1.3),a=1-P(t,s+1.3,s+2);if(u>0&&a>0)F[i].forEach((f,j)=>{const [x,y]=VELD[f].c,e=[mix(zx,x,u),mix(zy,y,u)-Math.sin(u*PI)*60];gloed(...e,40,'#ffe08a',a);c.save();c.globalAlpha=a*.8;lijn(`M${zx} ${zy}Q${(zx+x)/2} ${(zy+y)/2-120} ${e[0]} ${e[1]}`,'#fff1c0',3,0);c.restore()})}
 });
 if(rij>0){vol('#080b20',.74*q*rij);const pl_=[[330,340],[655,340],[980,340],[1305,340],[492,745],[817,745],[1142,745]];ZG.forEach(([k,n],i)=>{const [x,y]=pl_[i],u=P(t,.3+i*.16,1.15+i*.16);if(u<=0)return;met(()=>{omdraai(V,k,0,0,142,u,t);schrift(n,0,192,34,{a:P(u,.8,1),b:.14})},mix(1465,x,uit(u)),mix(600,y,uit(u))+golf(t,.3,i)*3,mix(.3,1,uit(u))*mix(.9,1,rij),0,rij)})}
}});
S.zeA=zegelScene('A');S.zeB=zegelScene('B');S.zeC=zegelScene('C');

// ---------- de strook met rondes ----------
const SX=1380,SY=30,SB=232,SH=1030,ROM=['','I','II','III','IV','V'];
const legerplek=(y,k,p)=>{cirkel(1565,y,26,k,4.5);cirkel(1565,y,21,null,1.6,'rgba(255,255,255,.6)');if(p!=null)stuk(p,1565,y+13,{s:.86})};
const strookDicht=(x,y)=>{c.save();c.globalAlpha=.5;cirkel(x,y,51,'rgba(255,255,255,.12)',0);c.restore()};
const rondeT=(t)=>{const T=[1.2,3.7,6.2];let r=1;const q=[];T.forEach((s,i)=>{q.push(P(t,s,s+1.4));if(t>s+.5)r=i+2});return{r,q,T}};
const zegelRij=['hoofdstad','boer','rond','steden','gebieden'],EIG=[0,1,0,2,3];
const zegelsOp=(V,t,T)=>{for(let i=0;i<5;i++){const [x,y]=D.zeg[i];if(i<2){met(()=>ZEGEL[V](zegelRij[i],50,t),x,y)}else{const o=P(t,T[i-2]+.75,T[i-2]+1.55);if(o>0){omdraai(V,zegelRij[i],x,y,50+Math.sin(o*PI)*22,o,t);if(o>=1)stofring(t,T[i-2]+1.55,x,y,9,120,'#ffe7a0',7)}}}};
const strookCam=(t,d)=>{const q=sn(P(t,.1,.9))*(1-io(P(t,d-1.1,d-.2)));return[mix(W/2,1236,q),mix(H/2,mix(330,700,io(P(t,2,6.4))),q),mix(1,2.05,q)]};
S.stA={d:10,f(t){const {r,q,T}=rondeT(t);wereld(()=>{tekenBord();WIEKEN(t);bezet();
 // rol perkament op een houten plank
 inkt(rrect(SX,SY,SB,SH,4),'#5a3a29',5);for(let i=0;i<9;i++)inkt(`M${SX+12+i*26} ${SY+4}V${SY+SH-4}`,null,i%3?1.6:3.4,'#38241d');
 const l=[],rr=[];for(let i=0;i<=40;i++){const y=SY+34+i*(SH-68)/40;l.push([SX+20+hz(i,4)*3.5+(h(i,9)>.9?7:0),y]);rr.push([SX+SB-18+hz(i,5)*3.5-(h(i,8)>.9?7:0),y])}
 c.save();c.translate(6,8);c.fillStyle='rgba(10,6,14,.5)';c.fill(vloei([...l,...rr.slice().reverse()]));c.restore();inkt(vloei([...l,...rr.reverse()]),'#ecdcb2',5);for(let i=0;i<46;i++)inkt(`M${SX+34+h(i)*160} ${SY+50+h(i,2)*930}q8 -3 ${10+h(i,3)*16} 0`,null,1.5,'#c9b27e');
 for(const y of [SY+22,SY+SH-22]){inkt(rrect(SX+4,y-19,SB-8,38,18),'#d9c48f',5);inkt(rrect(SX-9,y-12,16,24,5),'#a3172a',4.5);inkt(rrect(SX+SB-8,y-12,16,24,5),'#a3172a',4.5);inkt(`M${SX+22} ${y-6}H${SX+SB-24}M${SX+34} ${y+7}H${SX+SB-60}`,null,1.8,'#8a6a3a')}
 // inktlijn die van ronde naar ronde loopt
 for(let i=1;i<6;i++){const y1=D.zeg[i-1][1]+58,y2=D.zeg[i][1]-58,mid=(y1+y2)/2,vol_=i===1?1:q[i-2]!=null?io(P(q[i-2],0,.5)):0;inkt(`M1465 ${y1}Q1482 ${mid} 1465 ${y2}`,null,3,'#c9b27e');if(vol_>0){c.save();c.setLineDash([80*vol_,200]);inkt(`M1465 ${y1}Q1482 ${mid} 1465 ${y2}`,null,7,'#a3172a');c.restore()}}
 D.zeg.forEach(([x,y],i)=>{cirkel(x,y,54,'#dcc68e',4);cirkel(x,y,47,null,1.6,'#8a6a3a');legerplek(y,'#dcc68e',i<2?EIG[i]:i-2<3&&t>T[i-2]+1.9?EIG[i]:null);if(i){const nu=i===r,g=i<r;met(()=>{schrift(ROM[i],0,0,44,{k:g?'#a3172a':nu?INK:'#a08a5c',b:0})},SX+34,y-60,nu?1.1+.05*golf(t,.7):1)}});
 zegelsOp('A',t,T);
 // rood lakzegel stempelt de ronde
 for(let i=1;i<r+1&&i<6;i++){const s=i===1?-9:T[i-2]+.5,u=P(t,s,s+.22);if(u<=0)continue;const y=D.zeg[i][1]-60;met(()=>{inkt(vloei(Array.from({length:12},(_,j)=>{const a=j/12*TAU,R=26+hz(j,i)*3.5;return[Math.cos(a)*R,Math.sin(a)*R]})),i===r?'#c2182b':'#8a4a4a',4.5);cirkel(0,0,17,null,2,'rgba(24,18,30,.5)');schrift(ROM[i],0,1,27,{k:'#ffe9c9',b:.12})},SX+34,y,mix(2.6,1,inn(u)),-.14,u);stofring(t,s+.22,SX+34,y,9,150,'#e2573a',6)}
 // de veer schrijft de lijn
 T.forEach((s,i)=>{const u=P(t,s-.3,s+.75);if(u>0&&u<1){const y1=D.zeg[i+1][1]+58,y2=D.zeg[i+2][1]-58,v=io(P(q[i],0,.5));met(()=>{inkt('M0 0Q20-60 74-104Q88-72 60-40Q34-18 8-6Z','#fff8e6',4);inkt('M0 0Q30-48 70-98',null,2.6);for(let j=0;j<5;j++)inkt(`M${18+j*9} ${-26-j*12}l${14} ${3}`,null,1.8)},1465+Math.sin(v*PI)*9,mix(y1,y2,v),1.1,golf(t,4)*.06,env(u,0,1,.15,.15))}});
},strookCam(t,10))}};
S.stB={d:10,f(t){const {r,q,T}=rondeT(t);wereld(()=>{tekenBord();WIEKEN(t);bezet();
 // een hoge toren, elke ronde gaat een verdieping lager het licht aan
 c.save();c.clip(rrect(SX,SY,SB,SH,3));c.fillStyle='#7a7684';c.fillRect(SX,SY,SB,SH);
 for(let j=0;j<44;j++)for(let i=-1;i<7;i++){const b=42,x=SX+i*b+(j%2?21:0),y=SY+j*24;c.fillStyle=['#8a8694','#827d8c','#75707f','#8f8a99'][Math.floor(h(i+j*9)*4)];c.fillRect(x,y,b,24);inkt(rrect(x+1,y+1,b-2,22,4),null,2.4,'#3c3846')}
 const g=c.createLinearGradient(SX,0,SX+SB,0);g.addColorStop(0,'rgba(24,18,30,.55)');g.addColorStop(.25,'rgba(24,18,30,0)');g.addColorStop(.75,'rgba(24,18,30,.05)');g.addColorStop(1,'rgba(24,18,30,.6)');c.fillStyle=g;c.fillRect(SX,SY,SB,SH);
 for(let i=1;i<6;i++){const y=(D.zeg[i-1][1]+D.zeg[i][1])/2;inkt(rrect(SX-8,y-9,SB+16,18,2),'#a39eac',4.5);for(let j=0;j<8;j++)inkt(rrect(SX+8+j*29,y+9,15,11,2),'#8a8694',3.4)}
 for(let i=0;i<14;i++){const y=SY+40+h(i)*960,x=h(i,2)<.5?SX+4:SX+SB-4;met(()=>{inkt(vloei([[0,-20],[10,-8],[4,4],[12,18],[-4,26],[-8,2]]),'#4c7a4a',3)},x,y,1.1,h(i,3))}
 c.restore();inkt(rrect(SX,SY,SB,SH,3),null,6);
 D.zeg.forEach(([x,y],i)=>{const aan=i<=r,op=i<2?1:i-2<3?P(t,T[i-2]+.35,T[i-2]+.8):0;
  // raam
  const raam=new Path2D(`M${x-60} ${y+62}V${y-14}A60 56 0 0 1 ${x+60} ${y-14}V${y+62}Z`);c.save();c.fillStyle='#1c1828';c.fill(raam);c.clip(raam);if(op>0){gloed(x,y,130,'#ffb04a',.95*op*(.9+.1*golf(t,2.4,i)));gloed(x,y+20,80,'#ffe7a0',.6*op)}c.restore();inkt(raam,null,11);inkt(raam,null,5,'#c9c4d2');
  legerplek(y+14,op>0?'#c98a3c':'#4a4454',i<2?EIG[i]:i-2<3&&t>T[i-2]+1.9?EIG[i]:null);
  if(i){const n=i===r;met(()=>{inkt('M-21-26H21V14L0 30L-21 14Z',i<=r?(n?'#c2182b':'#7a2a38'):'#4a4454',4.5);schrift(ROM[i],0,-6,29,{k:i<=r?'#ffe9c9':'#8a8694',b:.12})},SX+26,y-62,n?1.22*(1+.12*Math.exp(-Math.max(0,t-(T[i-2]??-9)-.5)*4)*golf(t,3)):1,n?golf(t,.5)*.05:0)}});
 zegelsOp('A',t,T);
 // de torenwachter daalt met zijn lantaarn langs een touw af
 let ly=D.zeg[1][1];T.forEach((s,i)=>{ly=mix(ly,D.zeg[i+2][1],io(P(t,s-.4,s+.5)))});const lx=SX+SB-14,sw=golf(t,.5)*.07;lijn(`M${lx} ${SY+4}L${lx+Math.sin(sw)*20} ${ly-92}`,'#c9a66b',3.5,3.5);met(()=>{gloed(0,24,120,'#ffb04a',.75);inkt('M-13 6H13L16 38H-16Z','#ffd36b',4.5);inkt('M-17 38H17V45H-17ZM-14 6L0-9L14 6Z','#5a3a29',4);vlam(0,36,24,t*1.3,3);inkt('M-5 6V38M5 6V38',null,2.4)},lx+Math.sin(sw)*20,ly-92,1.15,sw)
},strookCam(t,10))}};
const maanF=(R,f,t)=>{cirkel(0,0,R,'#26305e',3.5);c.save();c.beginPath();c.arc(0,0,R-1.5,0,TAU);c.clip();c.fillStyle='#fff3c4';const p=new Path2D;p.arc(0,0,R,-PI/2,PI/2);const k=mix(R,-R,f);p.ellipse(0,0,Math.abs(k),R,0,PI/2,-PI/2,k>0);c.fill(p);if(f>.55){c.fillStyle='rgba(200,170,100,.5)';for(const [x,y,r] of [[.2,-.3,.2],[.4,.25,.16],[-.2,.35,.13]]){c.beginPath();c.arc(x*R,y*R,r*R,0,TAU);c.fill()}}c.restore();cirkel(0,0,R,null,3.5)};
S.stC={d:10,f(t){const {r,q,T}=rondeT(t);wereld(()=>{tekenBord();WIEKEN(t);bezet();
 // nachthemel: elke ronde wordt de maan voller
 c.save();const pa=rrect(SX,SY,SB,SH,3);c.clip(pa);const g=c.createLinearGradient(0,SY,0,SY+SH);g.addColorStop(0,'#171042');g.addColorStop(.55,'#2a2160');g.addColorStop(1,'#5a2f6b');c.fillStyle=g;c.fillRect(SX,SY,SB,SH);
 for(let i=0;i<90;i++){const s=(1.2+h(i,3)*2.6)*(.7+.3*golf(t,.3+h(i,4)*.6,i));met(()=>{c.fillStyle=i%7?'#f4ead0':MANA;c.fill(i%4?sterP(s,4,.4):sterP(s*2.4,4,.26))},SX+h(i)*SB,SY+h(i,2)*SH,1,0,.8)}
 for(const [y0,k,s] of [[SY+SH-30,'#241a4c',3],[SY+SH+4,'#160f30',9]]){const b=[];for(let i=0;i<8;i++)b.push([SX+i*34+golf(t,.07,i+s)*8,y0+hz(i,s)*10,26+h(i,s+1)*16]);wolk(b,k,4,'#4a3a84')}
 for(let k=0;k<3;k++){const b=[],y0=[190,545,890][k],dx=((t*7+k*120)%420)-120;for(let i=0;i<5;i++)b.push([SX+dx+i*22,y0+hz(i,k)*5,12+(i%4?8:0)]);c.save();c.globalAlpha=.6;wolk(b,'#3a2f74',3,'#6a5aa8');c.restore()}
 c.restore();inkt(pa,null,6);inkt(rrect(SX+7,SY+7,SB-14,SH-14,3),null,2,'#e2b33c');
 // sterrenbeeld verbindt de plekken
 for(let i=1;i<6;i++){const a=D.zeg[i-1],b=D.zeg[i],v=i===1?1:q[i-2]!=null?io(P(q[i-2],0,.45)):0,m=[a[0]+(i%2?18:-18),(a[1]+b[1])/2];c.save();c.setLineDash([3,9]);inkt(`M${a[0]} ${a[1]+56}L${m[0]} ${m[1]}L${b[0]} ${b[1]-56}`,null,2,'#8a7fc0');c.restore();if(v>0){const pt=[[a[0],a[1]+56],m,[b[0],b[1]-56]],e=langs(pt,v);inkt(v>.5?`M${pt[0]}L${m}L${e[0]} ${e[1]}`:`M${pt[0]}L${e[0]} ${e[1]}`,null,3.4,'#fff3c4');met(()=>inkt(sterP(9,4,.36),'#fff3c4',2.4),...m,P(v,.4,.6)+.001,t*.4);if(v<1)gloed(e[0],e[1],46,'#fff3c4',1)}}
 D.zeg.forEach(([x,y],i)=>{const aan=i<=r;cirkel(x,y,54,'#1b1546',5);cirkel(x,y,50,null,2.4,aan?'#ffe08a':'#6a5aa8');legerplek(y,'#1b1546',i<2?EIG[i]:i-2<3&&t>T[i-2]+1.9?EIG[i]:null);
  if(i){const s=T[i-2],op=i===1?1:s?P(t,s+.35,s+1):0,n=i===r;const mx=1565,my=y-68;if(n)gloed(mx,my,82,'#fff3c4',.6+.15*golf(t,.5));met(()=>{maanF(23,op*(i/5),t)},mx,my,n?1.25:1,-.3);schrift(ROM[i],mx-46,my,30,{k:aan?'#fff3c4':'#8a7fc0',b:.16});if(s)vonken(t,s+1,mx,my,16,170,['#fff3c4','#ffffff'],60)}});
 zegelsOp('A',t,T);
},strookCam(t,10))}};

// ---------- poppetjes ----------
const EMO={rust:[0,0,0,1,0],boos:[.42,.42,5,.82,3],blij:[-.22,-.22,-6,.72,11],bang:[-.42,-.42,-6,1.2,5],sluw:[.34,-.12,1,.72,2],verrast:[-.1,-.1,-12,1.28,16],moe:[-.3,-.3,3,.42,2]};
const emo=(t,l)=>{let a=EMO[l[0][1]],n=l[0][1],s=-9;for(const [t0,k] of l)if(t>=t0){s=t0;const q=veer(P(t,t0,t0+.28));a=EMO[k].map((v,i)=>mix((a[i]),v,q));n=k}return{a,n,s}};
const kopF=(wie,p,t,e,kx=0,ky=0)=>{const [w1,w2,wy,og,ka]=e.a,tr=e.n==='bang'?hz(Math.floor(t*26))*1.8:0,K=KL[p],DD=DK[p];c.save();c.translate(tr,0);
 const spr=t-e.s<.3?Math.sin((t-e.s)/.3*PI)*.06:0;c.scale(1-spr,1+spr);
 if(wie==='nar'){inkt('M-54 74Q-50 30-20 28H20Q50 30 54 74Z',K,5);for(let i=0;i<5;i++)inkt(`M${-46+i*19} 44l9 20l9-20Z`,i%2?DD:GOUD,3.4)}
 if(wie==='heer'){inkt('M-62 76Q-60 34-26 28H26Q60 34 62 76Z','#8a8896',5);inkt('M-60 58Q-46 30-20 36M60 58Q46 30 20 36',null,3);inkt('M-24 32Q0 54 24 32L18 76H-18Z',K,4.5)}
 if(wie==='wed'){inkt('M-64 78Q-66-30-34-58Q0-80 34-58Q66-30 64 78Z',DD,5);for(let i=0;i<6;i++)inkt(`M${-52+i*21} 74Q${-56+i*22} 20 ${-34+i*14}-40`,null,1.7,'rgba(255,255,255,.18)')}
 if(wie==='heks'){inkt('M-60 78Q-54 34-24 28H24Q54 34 60 78Z',K,5);inkt('M-30 30L-44 56L-18 46ZM30 30L44 56L18 46Z',DD,4)}
 // gezicht
 const huid=wie==='nar'?'#f6e6d0':wie==='heer'?'#d99f6c':wie==='wed'?'#f3d3bd':'#e6b58a',br=wie==='wed'?.9:wie==='heer'?1.1:1;c.save();c.scale(br,1);
 inkt('M-14 26V52Q0 60 14 52V26Z',huid,4);for(const s of [-1,1])met(()=>{c.scale(s,1);inkt('M34-8Q46-14 45 0Q43 12 34 10Z',huid,4)});
 const j=ka*.5,G=new Path2D(`M-37-12C-41-54 41-54 37-12C37 8 33 20 24 ${32+j*.6}Q12 ${47+j} 0 ${48+j}Q-12 ${47+j}-24 ${32+j*.6}C-33 20-37 8-37-12Z`);inkt(G,huid,5);c.save();c.clip(G);c.fillStyle=wie==='nar'?'rgba(120,110,170,.25)':'rgba(130,60,40,.24)';c.fill(new Path2D('M46-60Q22-10 26 60H70V-60Z'));
 if(wie==='nar'){for(const s of [-1,1]){met(()=>{c.fillStyle=s<0?K:'#c2182b';c.fill(veelh([[0,-26],[8,0],[0,26],[-8,0]]))},s*16.5,-4);c.fillStyle='rgba(226,69,69,.75)';c.beginPath();c.arc(s*25,14,7,0,TAU);c.fill()}}else for(const s of [-1,1]){c.fillStyle='rgba(214,70,60,.3)';c.beginPath();c.arc(s*24,12,8,0,TAU);c.fill()}c.restore();
 // ogen met een echte blik
 for(const s of [-1,1]){const dicht_=(t*.31+(wie.length+h(wie.charCodeAt(1)))*.37)%1<.028?.12:1,o=Math.max(.1,og*dicht_);c.save();c.translate(s*16,-5);const e_=new Path2D;e_.ellipse(0,0,9.6,8*o,0,0,TAU);inkt(e_,'#fff',3.6);c.clip(e_);cirkel(kx*4.6,ky*3,5,wie==='heks'?'#3f9a4a':wie==='wed'?'#6b3a92':wie==='heer'?'#7a4a1e':'#2f6fb0',0);cirkel(kx*4.6,ky*3,2.7,INK,0);cirkel(kx*4.6-1.6,ky*3-2,1.2,'#fff',0);c.restore();
  if(wie==='wed')for(let i=0;i<3;i++)inkt(`M${s*(20+i*3)} ${-11+i*3}l${s*7}-5`,null,2.6);const wk=s<0?w1:w2;met(()=>lijn('M-12 1Q0-5 12 1',wie==='heer'?'#6b3a1e':wie==='wed'?'#3a2430':wie==='heks'?'#d8d4de':'#8a5a33',wie==='wed'?3.4:5.4,3.6),s*16.5,-21+wy,1,s*wk)}
 inkt(wie==='heks'?'M3-4Q15 12 8 17Q0 20-6 15':wie==='heer'?'M-2-6Q-9 12-6 15Q1 19 9 14':'M0-2Q-7 11-4 13Q0 16 5 13',wie==='heks'?huid:null,3.4);
 // mond volgt het humeur
 const my_=27+j*.2,LK=wie==='wed'?'#b3182b':'#8a2f2f';if(ka>=5){inkt(e.n==='blij'?`M-15 ${my_-3}Q0 ${my_+2} 15 ${my_-3}Q13 ${my_+4+ka} 0 ${my_+5+ka}Q-13 ${my_+4+ka}-15 ${my_-3}Z`:`M-9 ${my_}Q0 ${my_-6} 9 ${my_}Q11 ${my_+ka} 0 ${my_+2+ka}Q-11 ${my_+ka}-9 ${my_}Z`,'#4a1220',wie==='wed'?5:4,wie==='wed'?'#b3182b':INK);if(e.n==='blij')inkt(`M-12 ${my_-1}Q0 ${my_+3} 12 ${my_-1}L10 ${my_+5}Q0 ${my_+8}-10 ${my_+5}Z`,'#fff',0)}
 else{const mm={boos:'M-12 32Q0 22 12 32',sluw:'M-12 29Q2 33 15 22',moe:'M-9 29Q0 27 9 29'}[e.n]||'M-10 27Q0 32 10 27';if(wie==='wed')inkt(mm,null,8,LK);inkt(mm,null,wie==='wed'?2:4)}
 if(wie==='heer'){inkt(`M0 20Q-12 15-25 25Q-14 28 0 24Q14 28 25 25Q12 15 0 20Z`,'#6b3a1e',3.4);for(let i=-3;i<4;i++)inkt(`M${i*6} ${40+j-Math.abs(i)*1.6}l${i*.6} 5`,null,2.4,'#6b3a1e');inkt('M22-30L12 6',null,3,'#a8452f')}
 if(wie==='heks'){inkt(`M-30 ${20+j}Q-22 ${44+j}-10 ${38+j}Q0 ${33+j} 10 ${38+j}Q22 ${44+j} 30 ${20+j}Q34 ${60+j} 14 ${84+j}Q4 ${98+j} 0 ${104+j}Q-8 ${92+j}-16 ${82+j}Q-34 ${58+j}-30 ${20+j}Z`,'#d8d4de',4);inkt(`M-12 ${52+j}Q-8 ${72+j}-2 ${88+j}M10 ${52+j}Q10 ${70+j} 5 ${84+j}`,null,2.4);inkt('M0 19Q-10 15-23 28Q-10 30 0 25Q10 30 23 28Q10 15 0 19Z','#d8d4de',3.4)}
 if(wie==='wed'){inkt('M-38-8Q-46-46 0-48Q46-46 38-8Q30-34 0-34Q-30-34-38-8Z','#2a1a24',4)}
 if(wie==='nar'){for(const s of [-1,1])inkt(`M${s*30}-30q${s*12} 8 ${s*6} 20q${s*8} 4 ${s*2} 14`,null,6,'#b5562a')}
 c.restore();
 // hoeden
 const wip=golf(t,.55)*3+(e.n==='verrast'?-8*Math.exp(-(t-e.s)*3):0);
 if(wie==='nar'){const z=i=>golf(t,.8,i)*5;for(const [q,k1,x,y] of [[0,K,-72,-52],[2,DD,72,-52],[1,GOUD,0,-104]]){const X=x+z(q),Y=y+z(q+3)*.6;inkt(vloei(q===1?[[-24,-34],[-15,-76],[X-6,Y],[X+6,Y],[17,-74],[24,-34],[0,-44]]:q===0?[[-42,-16],[-40,-52],[X,Y-16],[X-8,Y+6],[-52,-30],[-4,-30],[-6,-50]]:[[42,-16],[40,-52],[X,Y-16],[X+8,Y+6],[52,-30],[4,-30],[6,-50]]),k1,4.5);cirkel(X+(q===0?-4:q===2?4:0),Y+(q===1?-6:2),8,GOUD,3.6);}inkt('M-45-14Q0-44 45-14L43-28Q0-56-43-28Z',GOUD,4.5)}
 if(wie==='heer'){inkt('M-48-6Q-54-66 0-68Q54-66 48-6L38-14Q36-34 0-35Q-36-34-38-14Z','#a8a6b6',5);inkt('M-5-67H5V-20H-5Z','#7a7888',4);inkt(vloei([[-6,-64],[-2+wip,-104],[26+wip,-124],[62+wip*2,-104],[72+wip*2,-66],[50+wip,-76],[34,-84],[14,-70]]),K,5);for(let i=0;i<4;i++)inkt(`M${10+i*12} ${-80-i*6+i*i*3}q12-8 22-${8-i*4}`,null,2.4,DD);inkt('M-46-12L-54 22L-36 14ZM46-12L54 22L36 14Z','#8a8896',4.5);for(const x of [-40,40])cirkel(x,-22,3.4,GOUD,2.4)}
 if(wie==='wed'){inkt('M-46-14Q-44-52 0-56Q44-52 46-14Q36-40 0-42Q-36-40-46-14Z',K,5);inkt('M-34-44L-40-72L-20-58L-12-84L0-62L12-84L20-58L40-72L34-44Q0-58-34-44Z',GOUD,4.5);const roos=(x,y,s)=>met(()=>{cirkel(0,0,13,'#c2182b',4);inkt('M-7 1Q-5-8 3-6Q9-2 4 4Q-2 8-4 2Q-2-3 2-1',null,2.6);inkt('M-13 4Q-24 2-26 10Q-16 14-11 9ZM13 4Q24 2 26 10Q16 14 11 9Z','#4c7a2a',3)},x,y,s);roos(-40,-24,1);roos(43,-20,.85)}
 if(wie==='heks'){inkt(vloei([[-34,-34],[-22,-74],[-6,-112],[22+wip*2,-140],[48+wip*3,-124],[34+wip*2,-116],[26,-84],[36,-34],[0,-28]]),DD,5);inkt('M-33-44Q0-32 36-46L34-34Q0-22-35-32Z',GOUD,4);inkt('M-74-20Q-40-46 0-40Q40-46 74-22Q40-18 0-20Q-40-16-74-20Z',DD,5);met(()=>{const p=new Path2D('M4-11A12 12 0 1 0 4 11A9 9 0 1 1 4-11Z');inkt(p,'#fff3c4',2.6)},4,-76,1,.3)}
 c.restore()};
const WIE4=['nar','heer','wed','heks'];
const plaat=(p,s=1,nu=0)=>{cirkel(4,8,86*s,'rgba(8,6,16,.5)',0);cirkel(0,0,84*s,DK[p],7);cirkel(0,0,76*s,null,4,GOUD);if(nu){c.save();for(let i=0;i<24;i++){c.rotate(TAU/24);inkt(new Path2D(`M-5-${92*s}L0-${(108)*s}L5-${92*s}Z`),GOUD,3)}c.restore()}};
// vaste plekken schuiven een plaats op bij elke beurt
const beurtLoop=(t,T)=>{let n=0,v=0;T.forEach((s,i)=>{if(t>=s){n=i;v=P(t,s,s+.7)}if(t>=s+.7){n=i+1;v=0}});return{n,v}};
const volgScene=(tekenKop,breed=250)=>({d:9.5,f(t){const T=[2.6,4.6,6.6],{n,v}=beurtLoop(t,T);wereld(()=>bodem(t));nacht(.78,W/2,900,900,'#080b20',.9);
 const plek=[[430,440,2.3],[860,250,1.12],[1130,250,1.12],[1400,250,1.12]];
 [3,2,1,0].forEach(j=>{const sl=((j-n)%4+4)%4,na=((j-n-1)%4+4)%4,a=plek[sl],b=plek[na],e=io(v),x=mix(a[0],b[0],e),y=mix(a[1],b[1],e)+(sl===0?1:-.12)*Math.sin(e*PI)*230,s=mix(a[2],b[2],e);tekenKop(j,x,y,s,sl===0&&v===0,t,T)});
 }});
const EL=[[[0,'rust'],[.6,'blij'],[2.7,'sluw'],[4.8,'verrast'],[6.8,'blij'],[8.2,'sluw']],[[0,'rust'],[1.2,'boos'],[2.9,'sluw'],[3.7,'boos'],[4.9,'rust'],[7,'bang']],[[0,'sluw'],[1.5,'verrast'],[3,'rust'],[4.9,'blij'],[5.7,'sluw'],[7,'boos']],[[0,'rust'],[1.6,'bang'],[3.1,'sluw'],[5,'verrast'],[6.9,'blij'],[7.8,'sluw']]];
S.poA=volgScene((j,x,y,s,nu,t)=>{const F=[['magier',.45,.235,.23],['koning',.5,.165,.155],['minnaars',.6,.165,.25],['kolonist',.42,.215,.25]][j];met(()=>{plaat(j,1,nu);const i=pl(F[0]);if(i){const R=76,k=R/(F[3]*i.width);const kn=golf(t,.22,j*2);c.save();const p=new Path2D;p.arc(0,0,R-2,0,TAU);p.rect(-R*1.3,-R*2.1,R*2.6,R*1.75);c.clip(p);c.save();c.beginPath();c.arc(0,0,R-2,0,TAU);c.clip();const g=c.createRadialGradient(0,-10,10,0,0,R);g.addColorStop(0,KL[j]);g.addColorStop(1,DK[j]);c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);c.restore();
  c.save();c.beginPath();c.arc(0,0,R-2,0,PI);c.lineTo(-R*1.3,-R*.3);c.lineTo(-R*1.3,-R*2.1);c.lineTo(R*1.3,-R*2.1);c.lineTo(R*1.3,-R*.3);c.closePath();c.clip();c.rotate(kn*.035);c.translate(0,kn*2-(nu?4:0));c.drawImage(i,-F[1]*i.width*k,-F[2]*i.height*k+6,i.width*k,i.height*k);c.restore();c.restore();c.save();c.beginPath();c.rect(-120,0,240,120);c.clip();cirkel(0,0,76,null,9);cirkel(0,0,76,null,4,GOUD);c.restore()}},x,y+Math.sin(t*1.7+j)*2,s);if(nu)gloed(x,y,300,KL[j],.35)});
S.poB=volgScene((j,x,y,s,nu,t)=>{met(()=>{plaat(j,1,nu);const e=emo(t,EL[j]),kx=nu?golf(t,.23):-.9,ky=nu?.2:.6;c.save();c.beginPath();c.arc(0,0,79,0,PI);c.lineTo(-130,-190);c.lineTo(130,-190);c.closePath();c.clip();met(()=>kopF(WIE4[j],j,t,e,kx,ky),0,14+golf(t,.45,j)*1.6,1,golf(t,.24,j*2)*.04+(e.n==='blij'?golf(t,1.6)*.05:0));c.restore();c.save();c.beginPath();c.rect(-120,16,240,120);c.clip();cirkel(0,0,84,null,7);cirkel(0,0,79,null,4,GOUD);c.restore()},x,y,s);if(nu)gloed(x,y,280,KL[j],.3)});
S.poC={d:9.5,f(t){const T=[2.6,4.6,6.6],{n,v}=beurtLoop(t,T);wereld(()=>bodem(t));nacht(.72,W/2,1000,800,'#080b20',.8);
 // een optocht van de speelstukken zelf over een perkamenten weg
 const wy=x=>610+Math.sin(x*.0045)*46;const p1=[],p2=[];for(let i=0;i<=36;i++){const x=-40+i*48;p1.push([x,wy(x)-52+hz(i)*5]);p2.push([x,wy(x)+58+hz(i,2)*5])}inkt(vloei([...p1,...p2.reverse()]),'#d9c08a',7);for(let i=0;i<70;i++){const x=h(i)*W;inkt(`M${x} ${wy(x)-40+h(i,2)*86}q10-4 ${14+h(i,3)*22} 0`,null,2.4,'#a88a55')}
 const pk=[[1130,2.1],[760,1.25],[500,1.25],[250,1.25]];[3,2,1,0].map(j=>{const sl=((j-n)%4+4)%4,na=((j-n-1)%4+4)%4,e=io(v);let x,s;if(sl===0){x=v<.5?mix(1130,1800,inn(v*2)):mix(-160,250,uit(v*2-1));s=v<.5?2.1:1.25}else{x=mix(pk[sl][0],pk[na][0],e);s=mix(pk[sl][1],pk[na][1],e)}return{j,x,s,voor:sl===0&&v<.5||sl===1&&v>.9,lo:v>0&&v<1}}).sort((a,b)=>a.s-b.s).forEach(({j,x,s,voor,lo})=>{const y=wy(x)+22,b=lo?Math.abs(Math.sin(t*11+j))*22:Math.abs(golf(t,.9,j))*4;if(voor)gloed(x,y-80,280,KL[j],.45);const g=voor?0:1;vlag(j,x+(voor?-64:-34)*s*.62,y-b-(voor?46:18)*s,t+j,voor?2.5:1.3);stuk(j,x,y-b,{ruiter:voor,s:s*1.75,r:lo?Math.sin(t*11+j)*.07:golf(t,.45,j)*.025,sy:1+(lo?0:golf(t,.9,j)*.015)});if(lo)for(let k=0;k<5;k++){const u=(t*2.2+k/5+j*.3)%1;wolkje(x-40*s-u*70,y+4-u*26,14*(1-u)*s*.8,'#f0e4c4',1,3)}});
 }};

// ---------- knoppen ----------
const wijzer=(x,y,s=1)=>met(()=>inkt('M0 0L0 44L11 34L20 54L30 49L21 30L36 29Z','#fff',4.5),x,y,s);
const knopLoop=(t)=>{const K=[[1,2.0],[3.2,4.2],[5.4,6.4]];return[0,1,2].map(i=>{const [a,b]=K[i];return{ho:env(t,a,b+.8,.2,.25),dr:env(t,b,b+.34,.07,.16),na:t-b-.18,aan:t>b+.12}})};
const knopScene=f=>({d:8,f(t){wereld(()=>bodem(t),[W/2,H/2,1.1]);vol('#080b20',.6);const P_=[[817,300],[817,545],[817,790]],K=knopLoop(t);const N=['Aanvallen','Kaart spelen','Passen'];K.forEach((k,i)=>met(()=>f(N[i],k,t,i),...P_[i]));
 const w_=bocht([[1250,980],[1010,340],[1010,340],[1030,470],[1010,585],[1010,585],[1040,720],[1010,830],[1010,830],[1260,980]],10);const T_=[0,.95,2.4,2.8,3.15,4.6,5,5.35,6.8,8];let u=0;for(let i=0;i<9;i++)if(t>=T_[i])u=(i+sn(P(t,T_[i],T_[i+1])))/9;const [x,y]=langs2(w_,u);const d=Math.max(...K.map(k=>k.dr));wijzer(x+d*3,y+d*9,1.15-d*.12)}});
const langs2=(p,u)=>{const q=kl(u)*(p.length-1),i=Math.min(p.length-2,Math.floor(q));return[mix(p[i][0],p[i+1][0],q-i),mix(p[i][1],p[i+1][1],q-i)]};
const TI=[(s)=>{for(const z of [-1,1])met(()=>{inkt('M-5 22L-5-34L0-44L5-34L5 22Z','#e9eef5',4);inkt('M-15 20H15V27H-15ZM-4 27H4V42H-4Z',GOUD,4)},0,0,s,z*.72)},(s)=>{met(()=>{inkt(rrect(-24,-34,34,54,5),'#16243f',4);inkt(rrect(-10,-24,34,54,5),BOT,4);met(()=>inkt(sterP(12,4,.36),'#c2182b',2.6),7,3)},0,0,s,.08)},(s)=>met(()=>{inkt('M-30-4Q-30-30-8-30Q14-30 14-8V0H26L6 24L-14 0H-2V-8Q-2-14-8-14Q-14-14-14-4Z','#cfe6ff',4)},0,0,s)];
S.knA=knopScene((n,k,t,i)=>{// houten uithangbord aan kettingen
 const sw=k.ho*golf(t,1.1)*.018+(k.na>0?Math.exp(-k.na*3)*Math.sin(k.na*16)*.05:0),d=k.dr*12;met(()=>{for(const z of [-1,1]){for(let j=0;j<5;j++)met(()=>{inkt(rrect(-6,-9,12,18,6),null,8);inkt(rrect(-6,-9,12,18,6),null,3.4,'#c9c4d2')},z*170,-128+j*15,1,j%2?1.3:0)}
  const p=veelh([[-240,-52],[-150,-58],[20,-54],[236,-58],[246,-10],[238,52],[90,57],[-120,53],[-238,58],[-247,4]]);met(()=>{c.fillStyle='rgba(8,6,16,.5)';c.fill(p)},8,16-d);inkt(p,mixK('#8a5a33','#b57a42',k.ho),8);c.save();c.clip(p);for(let j=0;j<7;j++)inkt(`M-250 ${-44+j*16}Q-80 ${-52+j*16+hz(j)*8} 40 ${-42+j*16}T250 ${-46+j*16}`,null,2.4,'#5a3520');if(k.ho>0&&k.na<0)gloed(mix(-300,300,(t*.6)%1),0,130,'#ffe7a0',.35*k.ho);c.restore();for(const [x,y] of [[-222,-38],[222,-38],[-222,38],[222,38]])cirkel(x,y,7,'#c9c4d2',3.6);
  met(()=>TI[i](1.05),-172,0,1+k.ho*.12,k.ho*golf(t,2)*.06);schrift(n,36,3,58,{k:'#fff3d8'})},0,d,1+k.ho*.04,sw);deel(k.na,0,k.na>0?14:0,j=>({x:hz(j)*230,y:56,vx:hz(j,2)*160,vy:-90-h(j,3)*130,g:620,r:4+h(j,4)*6,l:.6,s:'brok',k:'#b57a42',b:2.4}))});
const mixK=(a,b,t)=>{const x=rgb(a),y=rgb(b);return `rgb(${x.map((v,i)=>Math.round(mix(v,y[i],t))).join()})`};
S.knB=knopScene((n,k,t,i)=>{// strook perkament met een lakzegel dat je indrukt
 const kl2=['#c2182b','#6b3a92','#234a86'][i],op=mix(400,500,uit(k.ho));const b=op/2;const p=new Path2D(`M${-b} -44Q${-b-14} 0 ${-b} 44H${b}Q${b-16} 22 ${b+4} 0Q${b-16} -22 ${b} -44Z`);met(()=>{c.fillStyle='rgba(8,6,16,.5)';c.fill(p)},6,12);inkt(p,'#ecdcb2',7);inkt(`M${-b+14} -32H${b-20}M${-b+14} 32H${b-20}`,null,2.4,'#c9a86a');schrift(n,38,3,54,{k:INK,b:0});
 met(()=>{met(()=>{c.fillStyle='rgba(8,6,16,.45)';c.beginPath();c.arc(0,0,62,0,TAU);c.fill()},5,14*(1-k.dr));const sq=1+k.dr*.13;c.scale(sq,sq);const w=vloei(Array.from({length:14},(_,j)=>{const a=j/14*TAU,R=60+hz(j,i)*7+(k.aan?Math.max(0,hz(j,i+5))*9:0);return[Math.cos(a)*R,Math.sin(a)*R]}));inkt(w,mixK(kl2,'#ffffff',k.ho*.12),7);cirkel(0,0,43,mixK(kl2,'#000000',.22),4);inkt('M-46-30Q-34-50-12-52',null,6,'rgba(255,255,255,.55)');met(()=>TI[i](.8),0,0,1-k.dr*.12)},-b+6,-k.ho*6+k.dr*10,1+k.ho*.06,k.dr*.06);
 if(k.na>0){ring(-b+6,0,uit(P(k.na,0,.5))*150,18,kl2,1-P(k.na,0,.5));deel(k.na,0,12,j=>{const a=j/12*TAU;return{x:-b+6+Math.cos(a)*50,y:Math.sin(a)*50,vx:Math.cos(a)*230,vy:Math.sin(a)*230,g:500,r:5+h(j)*6,l:.5,k:kl2}})}});
S.knC=knopScene((n,k,t,i)=>{// een plastic speelstuk als knop, het vlak licht op als een gebied op de kaart
 const kk=['#c2453a','#86a83e','#5d8a78'][i],d=k.dr*20,up=k.ho*8;const o=vloei(Array.from({length:22},(_,j)=>{const a=j/22*TAU;return[Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.55*246+hz(j,i)*6,Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6*62+hz(j,i+4)*5]}));met(()=>inkt(o,INK,7),0,22);met(()=>inkt(o,mixK(kk,'#000000',.45),7),0,16);met(()=>{inkt(o,mixK(kk,'#ffffff',k.ho*.16),7);c.save();c.clip(o);for(let j=0;j<6;j++)inkt(vloei(Array.from({length:9},(_,q)=>[-260+q*65,-50+j*21+Math.sin(q*1.3+j)*4]),false),null,2,'rgba(24,18,30,.5)');c.restore();inkt(o,null,3.4,`rgba(255,246,220,${.35+.65*k.ho})`);const v=k.na>0?Math.sin(P(k.na,0,.5)*PI)*70:0;met(()=>TI[i](1.1),-168,0,1,k.ho*golf(t,1.4)*.07);schrift(n,34,3,57);if(i===0||1){stuk(0,214,8-up*2-v,{s:1.7,ruiter:false,r:k.ho*golf(t,1.6)*.1,sch:1-P(v,0,40)})}},0,-up+d);if(k.na>0)stofring(k.na,0,0,50,16,330,BOT,13)});

// ---------- mana ----------
const manaKaart=(t,x,y,r,a=1,b=230)=>kaart('k11-1',x,y,b,{r,a});
// +3 aan het begin van de ronde, dan 2 betalen voor een kaart, dan te weinig
const manaTijd=t=>{const er=[1,1.35,1.7],af=[4.2,4.5];let n=1;er.forEach(s=>{if(t>s+.75)n++});af.forEach(s=>{if(t>s)n--});return{er,af,n}};
const BRON_=[[909,300],[1030,522],[491,712]];
const manaDecor=(t,q)=>{wereld(()=>{bodem(t)},[W/2,H/2,1]);vol('#080b20',.42*q)};
const kaartBetaal=(t)=>{const in_=uit(P(t,3.2,3.9)),ok=P(t,5.1,5.6),weg=inn(P(t,6,6.6));if(in_<=0)return;const x=1240,y=mix(1400,560,in_)-weg*1100;if(ok>0)gloed(x,y,430,MANA,.6*ok);kaart('k7-1',x,y,300,{r:golf(t,.3)*.015,glim:P(t,5.1,5.8)})};
S.maA={d:8,f(t){const {er,af,n}=manaTijd(t);manaDecor(t,sn(P(t,.1,.7)));const X=420,Y=640,pk=Math.max(0,...er.map(s=>t>s+.75?Math.exp(-(t-s-.75)*4):0),...af.map(s=>t>s?Math.exp(-(t-s)*4):0));
 // een glazen fles waarin de mana echt klotst
 let v=1;er.forEach(s=>v+=uit(P(t,s+.75,s+1.35)));af.forEach(s=>v-=uit(P(t,s,s+.5)));const fl=new Path2D('M-40-190V-120Q-150-80-150 40Q-150 170 0 170Q150 170 150 40Q150-80 40-120V-190Z');kaartBetaal(t);met(()=>{met(()=>{c.fillStyle='rgba(8,6,16,.5)';c.beginPath();c.ellipse(10,178,130,22,0,0,TAU);c.fill()});gloed(0,40,300,MANA,.35+pk*.35);inkt(fl,'rgba(200,235,240,.22)',0);c.save();c.clip(fl);const lv=mix(168,-104,v/6),s1=5+pk*22;const gp=[];for(let i=0;i<=24;i++){const x=-160+i*13.4;gp.push([x,lv+Math.sin(x*.035+t*4)*s1+Math.sin(x*.07-t*5.3)*s1*.5])}const p=veelh([[-170,220],...gp,[170,220]]);const g=c.createLinearGradient(0,lv,0,175);g.addColorStop(0,'#a8f3f7');g.addColorStop(.5,'#4fc9dc');g.addColorStop(1,'#1f7fb0');c.fillStyle=g;c.fill(p);inkt(veelh(gp.concat(gp.slice().reverse().map(([a,b])=>[a,b+2]))),null,8);inkt(vloei(gp,false),null,3.4,'#fff');for(let i=0;i<16;i++){const u=(t*(.2+h(i)*.25)+h(i,2))%1,x=hz(i,3)*105+golf(t,.5,i)*8,y=mix(165,lv+10,u);if(y>lv+6){cirkel(x,y,3+h(i,4)*7,'rgba(255,255,255,.35)',2,'rgba(255,255,255,.9)')}}for(let i=0;i<7;i++){const a=t*.4+i*.9;met(()=>{c.fillStyle='#eaffff';c.fill(sterP(9,4,.3))},Math.cos(a)*(40+i*12),70+Math.sin(a*1.4)*50,.6+.4*golf(t,.8,i),a,lv<60?.9:.3)}c.restore();
  inkt(fl,null,9);inkt('M-122 10Q-116-54-62-84',null,11,'rgba(255,255,255,.75)');inkt('M-126 44v26',null,10,'rgba(255,255,255,.6)');inkt(rrect(-54,-212,108,30,9),'#c9e6ea',8);inkt('M-46-166Q0-150 46-166L46-150Q0-134-46-150Z',GOUD,5);met(()=>{inkt(rrect(-56,-48,112,96,14),'#ecdcb2',5.5);schrift(String(n),0,5,92,{k:INK,b:0})},0,58,1+pk*.16,-.05)},X,Y,1+pk*.05,golf(t,.4)*.01+pk*golf(t,3)*.03);
 er.forEach((s,i)=>{const u=P(t,s,s+.75);if(u>0&&u<1){const [bx,by]=BRON_[i];for(let j=0;j<7;j++){const w=Math.max(0,inn(u)-j*.02),x=mix(bx,X,w),y=mix(by,Y-200,w)-Math.sin(w*PI)*210;gloed(x,y,44-j*4,MANA,.6);if(!j)druppel(x,y,2.1,.5*golf(u,1))}}deel(t,s+.75,12,j=>({x:X+hz(j)*24,y:Y-205,vx:hz(j,2)*260,vy:-160-h(j,3)*200,g:900,r:.35+h(j,4)*.35,l:.7,s:(r)=>druppel(0,0,r)}))});
 af.forEach((s,i)=>{for(let j=0;j<16;j++){const u=P(t,s+j*.018,s+.6+j*.018);if(u>0&&u<1){const x=mix(X,1240,u),y=mix(Y-205,540,u)-Math.sin(u*PI)*260;gloed(x,y,46-j*1.6,MANA,.55);cirkel(x,y,Math.max(1,17-j),MANA,j?0:4)}}if(t>s+.62)ring(1240,560,uit(P(t,s+.62,s+1.2))*260,26,MANA,1-P(t,s+.62,s+1.2))});
}};
const manaSter=(R,t,i=0,a=1)=>met(()=>{gloed(0,0,R*2.3,MANA,.5+.12*golf(t,.7,i));const p=veelh(Array.from({length:16},(_,k)=>{const q=k*PI/8-PI/2,r=k%2?R*.36:k%4?R*.68:R;return[r*Math.cos(q),r*Math.sin(q)]}));inkt(p,'#dff8f8',R*.1);c.save();c.clip(p);c.fillStyle='#8fdfe6';for(let k=0;k<8;k++){c.save();c.rotate(k*PI/4);c.fill(veelh([[0,0],[0,-R],[R*.36*Math.sin(PI/8),-R*.36*Math.cos(PI/8)]]));c.restore()}c.restore();for(let k=0;k<8;k++){const q=k*PI/4;inkt(`M0 0L${Math.sin(q)*(k%2?R*.6:R*.9)} ${-Math.cos(q)*(k%2?R*.6:R*.9)}`,null,R*.028)}},0,0,1,0,a);
S.maB={d:8,f(t){const {er,af,n}=manaTijd(t);manaDecor(t,sn(P(t,.1,.7)));kaartBetaal(t);const X=430,Y=600;
 // de ster boven de kelken: elke mana is een ster in een kring
 const pt=[];for(let i=0;i<6;i++){const a=-PI/2+i/6*TAU;pt.push([X+Math.cos(a)*190,Y+Math.sin(a)*190])}cirkel(X,Y,262,'rgba(14,18,52,.86)',8);cirkel(X,Y,250,null,4,GOUD);cirkel(X,Y,190,null,2.6,'rgba(226,179,60,.6)');for(let i=0;i<24;i++){const a=i/24*TAU+t*.05;met(()=>inkt(i%2?sterP(5,4,.4):sterP(9,4,.36),GOUD,0),X+Math.cos(a)*236,Y+Math.sin(a)*236)}
 pt.forEach(([x,y])=>{cirkel(x,y,33,'#141a44',4);cirkel(x,y,27,null,2,'#4a5aa0')});
 const heeft=i=>i===0?1:i<=3?P(t,er[i-1],er[i-1]+.8):0,uitg=i=>i===3?P(t,af[0],af[0]+.65):i===2?P(t,af[1],af[1]+.65):0;
 for(let i=0;i<4;i++){const u=heeft(i),w=uitg(i);if(u<=0||w>=1)continue;const [bx,by]=i?BRON_[i-1]:pt[0],e=inn(u);let x=mix(bx,pt[i][0],e),y=mix(by,pt[i][1],e)-Math.sin(e*PI)*190;if(w>0){x=mix(pt[i][0],1240,inn(w));y=mix(pt[i][1],560,inn(w))-Math.sin(inn(w)*PI)*200}const vl=u<1||w>0;if(vl)for(let j=1;j<9;j++){const q=Math.max(0,(w>0?inn(w):e)-j*.022),xx=w>0?mix(pt[i][0],1240,q):mix(bx,pt[i][0],q),yy=(w>0?mix(pt[i][1],560,q):mix(by,pt[i][1],q))-Math.sin(q*PI)*(w>0?200:190);gloed(xx,yy,50-j*4,MANA,.5)}met(()=>manaSter(vl?46:40,t,i),x,y,u<1?mix(.6,1.25,u):1+.3*Math.exp(-Math.max(0,t-(er[i-1]??-9)-.8)*5),vl?t*7:golf(t,.2,i)*.12);if(i&&u>=1){ring(...pt[i],uit(P(t,er[i-1]+.8,er[i-1]+1.3))*110,14,MANA,1-P(t,er[i-1]+.8,er[i-1]+1.3));vonken(t,er[i-1]+.8,...pt[i],14,260,['#fff',MANA],100)}}
 af.forEach(s=>{const k=t-s-.65;ring(1240,560,uit(P(k,0,.6))*280,26,MANA,k>0?1-P(k,0,.6):0);vonken(t,s+.65,1240,560,26,460,['#ffffff',MANA],200)});
 const pk=Math.max(0,...er.map(s=>t>s+.8?Math.exp(-(t-s-.8)*4):0),...af.map(s=>t>s?Math.exp(-(t-s)*4):0));schrift(String(n),X,Y+6,150*(1+pk*.18),{k:'#eaffff',b:.12})}};
const bekerT=(s,vol_,t,i=0)=>met(()=>{inkt('M-13 40Q-6 20-7 8H7Q6 20 13 40L30 54H-30Z','#e2a52b',5);inkt('M4 10Q6 26 24 50H12Z','#a86a18',0);inkt('M-44-30Q-42 8 0 12Q42 8 44-30Z',GOUD,5.5);inkt('M14 9Q38 2 41-28H26Q26-4 10 9Z','#c9861e',0);for(let j=0;j<4;j++)inkt(`M${24+j*4} ${-14+j*2}l-7 9`,null,1.8);cirkel(0,24,7,'#c2182b',3.6);const e=new Path2D;e.ellipse(0,-31,45,13,0,0,TAU);inkt(e,vol_>0?'#1f7fb0':'#6b4a14',5.5);if(vol_>0){c.save();c.clip(e);const y=mix(-14,-31,vol_);const w=new Path2D;w.ellipse(0,y,43,12,0,0,TAU);c.fillStyle=MANA;c.fill(w);const g=new Path2D;g.ellipse(-8+golf(t,.6,i)*7,y-2,18,4,0,0,TAU);c.fillStyle='#fff';c.fill(g);c.restore();gloed(0,-38,52,MANA,.5*vol_)}},0,0,s);
S.maC={d:8,f(t){const {er,af,n}=manaTijd(t);manaDecor(t,sn(P(t,.1,.7)));kaartBetaal(t);
 // een plank met kelken, net als de kelken op het bord; vol is mana, leeg is op
 const X=430,Y=640;met(()=>{inkt(rrect(-360,96,720,34,6),'#8a5a33',7);inkt('M-340 108H200M-260 119H330',null,2.4);for(const z of [-1,1])inkt(`M${z*300} 130V176L${z*250} 130Z`,'#6b4630',6)},X,Y);
 for(let i=0;i<6;i++){const x=X-290+i*116;let v=i===0?1:i<=3?uit(P(t,er[i-1]+.6,er[i-1]+1.1)):0;const s=i===3?af[0]:i===2?af[1]:0,g=s?P(t,s-.25,s+.75):0;if(s)v*=1-P(t,s,s+.45);const til=g>0?Math.sin(g*PI):0,bob=i&&i<=3&&t>er[i-1]+.6?Math.exp(-(t-er[i-1]-.6)*4)*golf(t,4)*.06:0;met(()=>bekerT(1.28,v,t,i),x,Y+26-til*130,1+Math.abs(bob),til*.95+bob,v>0||til>0?1:.62);
  if(s){for(let j=0;j<20;j++){const u=P(t,s+j*.015,s+.6+j*.015);if(u>0&&u<1){const xx=mix(x+90,1240,u),yy=mix(Y-110,560,u)-Math.sin(u*PI)*170;cirkel(xx,yy,Math.max(2,19-j*.8)+3,INK,0)}}for(let j=0;j<20;j++){const u=P(t,s+j*.015,s+.6+j*.015);if(u>0&&u<1){const xx=mix(x+90,1240,u),yy=mix(Y-110,560,u)-Math.sin(u*PI)*170;cirkel(xx,yy,Math.max(1,18-j*.8),j%3?MANA:'#dffafa',0);if(!j)gloed(xx,yy,90,MANA,.7)}}deel(t,s+.6,18,j=>{const a=h(j)*TAU;return{x:1240,y:560,vx:Math.cos(a)*380,vy:Math.sin(a)*380-90,g:800,r:.3+h(j,2)*.5,l:.6,s:(r)=>druppel(0,0,r)}})}
  if(i&&i<=3){const s0=er[i-1],u=P(t,s0,s0+.62),[bx,by]=BRON_[i-1];if(u>0&&u<1){const yy=mix(by,Y-24,inn(u))-Math.sin(u*PI)*230;gloed(mix(bx,x,u),yy,80,MANA,.6);druppel(mix(bx,x,u),yy,1.7)}deel(t,s0+.62,10,j=>({x:x+hz(j)*20,y:Y-20,vx:hz(j,2)*190,vy:-150-h(j,3)*170,g:850,r:.25+h(j,4)*.35,l:.6,s:(r)=>druppel(0,0,r)}))}}}};

// ---------- mag niet ----------
const ketting=(a,b,q,t)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/26),r=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<n*q;i++){const u=(i+.5)/n;met(()=>{if(i%2){inkt(rrect(-17,-10,34,20,10),null,13);inkt(rrect(-17,-10,34,20,10),null,6.5,'#a8a2b4')}else{inkt('M-16 0H16',null,15);inkt('M-16 0H16',null,8,'#d8d3e0')}},mix(a[0],b[0],u),mix(a[1],b[1],u)+Math.sin(u*PI)*8*golf(t,.8),1,r)}};
S.kaA={d:5,f(t){const q=sn(P(t,0,.5)),op=uit(P(t,.2,.9)),k=t-1.55,sch=k>0?Math.exp(-k*3.4)*Math.sin(k*38):0,na=inn(P(t,4,4.7));wereld(()=>bodem(t));vol('#0a0716',.62*q*(1-na));const x=817+sch*26,y=mix(1450,545,op)+na*1000;met(()=>{kaart('k7-1',0,0,400);if(k>-.45){vol('#000',0);const u=uit(P(k,-.42,-.02));c.save();c.globalCompositeOperation='saturation';c.globalAlpha=P(k,-.1,.2);c.fillStyle='#777';c.fill(rrect(-200,-343,400,686,20));c.restore();ketting([-330,-250],[330,270],u,t);ketting([330,-250],[-330,270],uit(P(k,-.32,.04)),t)}
 if(k>0){const s=mix(2.6,1,inn(P(k,0,.16)));met(()=>{inkt('M-36-26V-64A36 36 0 0 1 36-64V-26',null,24);inkt('M-36-26V-64A36 36 0 0 1 36-64V-26',null,13,'#c9c4d2');inkt(rrect(-62,-34,124,104,14),GOUD,8);inkt('M44-30Q56 20 44 66H62V-30Z','#c9861e',0);inkt(rrect(-62,-34,124,104,14),null,8);met(()=>druppel(0,0,1.7),0,14);schrift(String(KOST),0,22,34,{b:0,k:INK});inkt('M-46-18h22',null,6,'rgba(255,255,255,.7)')},0,14,s,sch*.12)}},x,y,1,sch*.03);
 if(k>.14){vonken(t,1.71,817,560,36,620);ring(817,560,uit(P(k,.14,.7))*420,40,'#ffd36b',1-P(k,.14,.7))}
 // de kelken op het bord trekken aandacht: daar haal je mana
 if(k>1)D.kelk.forEach(([a,b],i)=>{const u=(t*.9+i*.2)%1;ring(a,b-60,20+u*90,12,MANA,(1-u)*(1-na))})}};
S.kaB={d:5,f(t){// de hand uit de wolk schudt nee
 const q=sn(P(t,.1,.6))*(1-io(P(t,4,4.7))),op=veer(P(t,.7,1.2))*(1-inn(P(t,3.9,4.4))),nee=env(t,1.3,3.7,.15,.3),[bx,by]=LP(22),[x,y]=[901,905];wereld(()=>{bodem(t);
 // jouw stuk probeert een berg op te vallen die niet mag
 const u=P(t,.3,.9),te=P(t,1.3,1.7);inVeld(7,()=>{c.fillStyle=`rgba(163,23,42,${.45*nee})`;c.fillRect(-900,-400,W+1800,H+800)});if(nee>0){c.save();c.globalAlpha=nee;c.setLineDash([24,15]);c.lineDashOffset=-t*60;inkt(VP[7],null,15);inkt(VP[7],null,8,'#e8455f');c.restore()}
 const px=mix(bx+42,840,uit(u))-uit(te)*98*1,py=mix(by+10,880,uit(u))-Math.sin(u*PI)*40+uit(te)*-37-Math.sin(te*PI)*50;stuk(0,px,py,{r:te>0&&te<1?-te*TAU:0});
 if(op>0){const hx=x+40,hy=y-70;met(()=>{const wk=golf(t,1.5)*.24*nee;gloed(0,-60,260,'#fff6dc',.4);const bol=[];for(let i=0;i<9;i++)bol.push([-96+i*24,66+hz(i)*12-(i%2)*14,30+h(i,2)*16]);
   met(()=>{const vg=(x,y,l,b,r)=>met(()=>{inkt(rrect(-b/2,-l,b,l+34,b/2),BOT,7);inkt(`M${-b*.24} ${-l*.52}h${b*.48}`,null,2.8)},x,y,1,r);vg(-31,-16,62,23,-.2);vg(-10,-24,80,24,-.06);vg(12,-23,74,24,.08);vg(33,-12,56,21,.24);vg(38,30,50,24,1.02);inkt('M-44-12Q-50 34-30 58V70H32V58Q52 30 45-10Q20-34-18-32Q-36-30-44-12Z',BOT,7);inkt('M-41-16Q-20-36 0-35Q24-36 42-14L38 4Q0-12-38 4Z',BOT,0);inkt('M-32 12Q0-8 32 8M-28 28Q-2 14 12 50',null,3)},0,-22,1.25,wk);wolk(bol,'#c9c4d2',6,'#7a7488')},hx,hy,op);
   for(const s of [-1,1]){const u=(t*3)%1;c.save();c.globalAlpha=nee*(1-u);inkt(`M${hx+s*(80+u*30)} ${hy-150}q${s*26} 40 ${s*4} 84`,null,11);inkt(`M${hx+s*(80+u*30)} ${hy-150}q${s*26} 40 ${s*4} 84`,null,5,'#fff');c.restore()}}
 stofring(t,1.3,840,880,10,170);stofring(t,1.7,bx+42,by+10,8,110)},[mix(W/2,820,q),mix(H/2,820,q),mix(1,2,q)],[env(t,1.28,1.6,.02,.25)*6,t])}};
S.kaC={d:5,f(t){// doornen schieten uit de grens
 const q=sn(P(t,.1,.6))*(1-io(P(t,4,4.7))),op=elas(P(t,1.02,1.7))*(1-inn(P(t,3.6,4))),[bx,by]=LP(22);const pts=(VELD[7].d.match(/-?\d+(\.\d+)?/g)||[]).map(Number);wereld(()=>{bodem(t);const u=P(t,.3,1.05),te=P(t,1.12,1.6);const px=mix(mix(bx+42,828,uit(u)),bx+30,uit(te)),py=mix(mix(by+10,878,uit(u)),by+14,uit(te))-Math.sin(te*PI)*74;if(op>.01){inVeld(7,()=>{c.fillStyle=`rgba(30,14,34,${.55*kl(op)})`;c.fillRect(-900,-400,W+1800,H+800)});inkt(VP[7],null,22*kl(op));inkt(VP[7],null,12*kl(op),'#4a2a4a');
  const n=pts.length/2;const l=[];for(let i=0;i<n;i++)l.push([pts[i*2],pts[i*2+1],i]);l.sort((a,b)=>a[1]-b[1]).forEach(([x,y,i])=>{const dx=x-901,dy=y-906,r=Math.atan2(dy,dx)+PI/2+hz(i,3)*.35,L=(i%2?46:30)*(1+h(i)*.5);const d=P(t,1.0+h(i,5)*.12,1.35+h(i,5)*.12);met(()=>{inkt(`M-8 4Q-5-${L*.5} ${hz(i)*7}-${L}Q7-${L*.45} 8 4Z`,'#7a3a5c',4);inkt(`M3 0Q4-${L*.4} ${hz(i)*7}-${L*.9}`,null,2.4,'#c27a9a')},x,y,elas(d)*(op>0?kl(op):0)+.001,r);if(i%5===0)met(()=>{cirkel(0,0,9,'#c2182b',3.4);inkt('M-5 1Q-3-6 3-4Q6 0 2 3',null,2)},x,y-8,kl(op)*1.1)})}
 stuk(0,px,py,{r:te>0&&te<1?-te*TAU:0});if(te>0)klapT(t,1.1,828,860);stofring(t,1.6,bx+30,by+14,9,120)},[mix(W/2,830,q),mix(H/2,850,q),mix(1,2.1,q)],[env(t,1.03,1.45,.02,.3)*9,t])}};
const klapT=(t,s,x,y,k='#ffd84a',R=62)=>{const u=P(t,s,s+.36);if(u>0&&u<1)met(()=>{inkt(sterP(R,9,.5),k,6);inkt(sterP(R*.5,9,.5),'#fff',0)},x,y,mix(.4,1.2,uit(u)),u*.4,1-inn(u))};

// ---------- verliezen ----------
S.veA={d:9,f(t){// jouw kaars dooft
 const q=sn(P(t,.2,1.8)),x=817,k=t-3.6,bl=env(t,2.7,3.6,.5,.05),uitg=k>0;const li=uitg?0:1-bl*.45;wereld(()=>{bodem(t);dimVol(.8*q)},[W/2,H/2,1+q*.06]);vol('#05060f',(uitg?mix(.7,.86,P(k,0,.4)):.5)*q);
 if(!uitg){gloed(x,375,760*(1+.03*golf(t,2.2)),'#ff9a3c',.42*q*li);gloed(x,375,330,'#ffe7a0',.5*q*li)}else gloed(x,412,60,'#ff5a2a',Math.exp(-k*.9)*.9);
 met(()=>{inkt('M-190 330Q0 300 190 330Q200 352 120 362L60 380V404H-60V380L-120 362Q-200 352-190 330Z','#b8791a',8);inkt('M-172 332Q0 312 172 332',null,4,'#ffe08a');const L=['M-78 334V-20Q-84-44-50-40Q-40-62-10-46Q20-66 40-44Q78-50 78-18V334Q0 352-78 334Z'];inkt(L[0],KL[0],8);c.save();c.clip(new Path2D(L[0]));c.fillStyle='rgba(16,24,70,.5)';c.fillRect(24,-80,80,460);if(!uitg){gloed(0,-30,190,'#ffd9a0',.55*li)}c.restore();for(const [a,l] of [[-52,120],[-22,70],[30,150],[58,60]]){const e=l+P(t,0,8)*46;inkt(`M${a-13}-24V${e-14}A13 15 0 0 0 ${a+13} ${e-14}V-24Z`,KL[0],6);inkt(`M${a-5}-10V${e-20}`,null,5,'rgba(255,255,255,.45)')}inkt(L[0],null,8);inkt('M0-44Q-3-60 4-78',null,8);
  met(()=>{inkt('M-34-40L-42 24L-14 6L0 44L14 6L42 24L34-40Q0-26-34-40Z',GOUD,6)},0,190,1.05,0);
  if(!uitg){const sc=bl*golf(t,5)*.25;met(()=>vlam(0,0,170*li*(1+.05*golf(t,3)),t*(1+bl*2),2),4,-70,1,sc+bl*.45)}else{for(let i=0;i<3;i++)gloed(4,-80,16,'#ff7a2b',Math.exp(-k*.8))}},x,500,1,0,q);
 // rook wordt een schedel
 if(uitg){for(let i=0;i<34;i++){const u=k-.05-i*.1;if(u<0||u>4)continue;const y=410-u*130,xx=x+Math.sin(u*2.4+i*.35)*(12+u*26),a=(1-u/4)*.5;gloed(xx,y,24+u*28,'#aab4d8',a*.7)}
  const s=P(k,.9,2.2),w=1-P(k,3.6,4.6);if(s>0)met(()=>{c.globalCompositeOperation='lighter';c.fillStyle='#8a94c0';c.fill(new Path2D('M-39-8C-43-55 43-55 39-8C39 6 31 10 28 18L25 40Q0 48-25 40L-28 18C-31 10-39 6-39-8ZM-29-5Q-29 10-16 9Q-4 9-5-6Q-6-18-17-17Q-29-16-29-5ZM29-5Q29 10 16 9Q4 9 5-6Q6-18 17-17Q29-16 29-5ZM0 8L-5 19H5Z'),'evenodd')},x+golf(t,.25)*12,195-s*15,2.5+s*.3,golf(t,.2)*.04,.5*sn(s)*w)}
 // de wind
 if(bl>0)for(let i=0;i<10;i++){const u=(t*1.7+h(i))%1,y=400+hz(i,2)*170;c.save();c.globalAlpha=bl*env(u,0,1,.2,.3)*.8;inkt(vloei([[u*1900-300,y],[u*1900-180,y-16],[u*1900-60,y+10],[u*1900+40,y-6]],false),null,4,'#dfe6ff');c.restore()}
 deel(t,3.6,16,i=>({x:x+4,y:420,vx:260+h(i)*280,vy:-60+hz(i,2)*130,g:240,r:2.5+h(i,3)*3,l:.7+h(i,4)*.7,s:'vonk',k:'#ff9a3c'}));
 lint('Rood wint',x,1010,600,P(t,5.4,6.3),80,KL[1],DK[1])}};
const dimVol=a=>{c.save();c.globalCompositeOperation='saturation';c.fillStyle=`rgba(120,120,120,${a})`;c.fillRect(-2000,-2000,6000,6000);c.restore()};
S.veB={d:9.5,f(t){// de zee neemt het bord
 const st=io(P(t,1.1,5)),eb=P(t,5,9.5);const lv=mix(H+120,640,st)+golf(t,.22)*12;wereld(()=>{tekenBord();WIEKEN(t);bezet(1);dimVol(.35*st);vol('#0a1a34',.35*st)},[W/2,H/2,1],[env(t,.6,3.2,.6,1.2)*4,t]);
 // jouw stukken drijven mee
 const golfL=(y,a,f,s,k,kr)=>{const p=[[-60,H+80]];for(let i=0;i<=34;i++){const x=-60+i*52;p.push([x,y+Math.sin(i*f+t*s)*a+Math.sin(i*f*2.3-t*s*1.4)*a*.35])}p.push([W+60,H+80]);inkt(veelh(p),k,8);inkt(vloei(p.slice(1,-1).map(([x,b])=>[x,b+13]),false),null,6,kr)};
 const F=[[LP(22),0],[LP(21),1],[[640,850],2],[[720,845],3],[[260,860],4],[[1150,900],5]];
 golfL(lv-74,20,.62,1.1,'#1d5078','#4a8ab0');
 F.forEach(([[x0,y0],i])=>{const d=lv-30<y0;const dr=P(t,1.6+i*.2,5),x=mix(x0,240+i*235,sn(dr)),yw=lv-34+Math.sin(x*.012+t*1.2)*20;if(lv-20<y0+60)stuk(0,x,yw+16,{ruiter:i===1,s:mix(1.3,3.1,sn(dr)),r:golf(t,.32,i*1.7)*.42,sch:0})});
 const gk=P(t,5,6.5);
 if(gk>0){const x=mix(1900,1150,uit(gk)),y=lv-14+golf(t,.3)*10;met(()=>{inkt('M0-20V-330',null,17);inkt('M0-20V-330',null,9,'#8a5a33');const b=22+golf(t,.4)*8;inkt(`M-150-306Q${-170-b}-180-160-86Q0-50 160-86Q${170+b}-180 150-306Q0-280-150-306Z`,KL[1],8);inkt('M-56-222L-68-150L-26-176L0-134L26-176L68-150L56-222Q0-200-56-222Z',GOUD,6);inkt('M0-332V-386Q30-396 52-380T96-384V-350Q70-342 48-352T0-350Z',DK[1],5);inkt('M-230-40Q-210 60-120 84H130Q220 60 246-52Q190-18 0-18T-230-40Z','#6b4630',9);inkt('M-212-6Q0 26 228-14M-190 26Q0 54 200 20',null,4);for(let i=0;i<5;i++)cirkel(-130+i*64,18,12,INK,3);for(let i=0;i<4;i++)stuk(1,-150+i*46+(i>1?100:0),-14,{s:1.35,sch:0,sy:1+.06*golf(t,1.4,i)})},x,y,1.3,golf(t,.24)*.05)}
 golfL(lv+26,18,.7,-1.3,'#14406a','#7fb8d0');golfL(lv+130,24,.52,1,'#0f3054','#3a7aa0');golfL(lv+260,28,.44,-.8,'#0a2040','#22587e');
 deel(t,1.2,70,i=>{const x=h(i)*W;return{x,y:mix(H,430,h(i,2)),vx:hz(i,3)*90,vy:-160-h(i,4)*200,g:520,r:4+h(i,5)*9,l:.9,na:h(i,2)*3.2,k:i%3?'#dff4f8':'#7fb8d0'}});
 for(let i=0;i<60;i++){const u=(t*1.5+h(i))%1,x=h(i,2)*1800-u*120,y=u*1200-60;c.save();c.globalAlpha=.5*st;inkt(`M${x} ${y}l-7 44`,null,3,'#a8c8e8');c.restore()}
 for(const s of [2.4,5.6]){const e=env(t,s,s+.35,.03,.3);vol('#cfe0ff',e*.5)}
 lint('Rood wint',W/2,960,680,P(t,6.6,7.5),92,KL[1],DK[1])}};
S.veC={d:10.5,f(t){// de monnik haalt je laatste man op
 const q=sn(P(t,.2,2.2)),lx=io(P(t,1.6,4.6)),weg=io(P(t,6.4,9.4)),mx=mix(mix(1500,905,lx),-260,weg),my=620+golf(t,.9)*4*(lx<1||weg>0?1:0),pak=P(t,5,5.9);wereld(()=>{bodem(t,0);dimVol(.9*q);meng('multiply',()=>{c.fillStyle=`rgba(60,72,130,${.9*q})`;c.fillRect(-500,-500,3000,3000)});
 // sneeuw blijft liggen
 {const sq=P(t,1.5,7);c.save();c.fillStyle='#e4ebff';VELD.forEach((v,i)=>{c.globalAlpha=(v.t==='Hoofdstad'?.2:.46)*sq*(.8+.2*h(i));c.fill(VP[i])});c.globalAlpha=.75*sq;for(let i=0;i<420;i++){const x=80+h(i)*1230,y=90+h(i,2)*930,r=2+h(i,3)*6;c.beginPath();c.ellipse(x,y,r*2,r*.6,0,0,TAU);c.fill()}c.restore();VELD.forEach((v,i)=>inkt(VP[i],null,5*sq+.01,'#f4f7ff'))}
 for(const [f,s] of [[14,1.2],[18,1.7],[26,2.2],[25,2.7],[17,3.2]]){const [x,y]=LP(f),u=stuit(P(t,s,s+.9));met(()=>vlag(0,0,0,t*(1-u),1.15),x,y+10,1,u*1.5,1-P(t,s+1.6,s+2.6)*.7);if(u>.3)stofring(t,s+.35,x+30,y+10,8,120,'#e8eeff',9)}
 // voetstappen in de sneeuw
 for(let i=0;i<22;i++){const x=1500-i*78,v=x>mx+30;if(v)met(()=>{c.fillStyle='rgba(30,36,80,.55)';c.beginPath();c.ellipse(0,0,13,6,0,0,TAU);c.fill()},x,my+206+(i%2?9:-9),1,.1)}
 const sx=700,sy=800;if(pak<1){stuk(0,mix(sx,mx-60,inn(pak)),mix(sy,my-20,inn(pak))-Math.sin(pak*PI)*90,{s:mix(2.3,.7,pak),r:pak*2+golf(t,.8)*.03*(t>4?1:0),sch:1-pak,a:1-P(pak,.8,1)})}
 const lp=[mx-122,my-34];gloed(...lp,520,'#ffb04a',.5*q);gloed(...lp,230,'#ffe7a0',.55*q);donkerVlek(mx+10,my+212,190,'#0a0c24',.6*q,.2);met(()=>spiegel(()=>monnikT(t,lx<1&&lx>0||weg>0&&weg<1)),mx,my,.68,-Math.sin(kl((t-4.7)/1.4)*PI)*.05,P(t,1.3,1.9));
 met(()=>{lijn('M0-46V-20','#5a4a34',4,4);inkt('M-15-20L0-33L15-20ZM-17 22H17V29H-17Z','#5a3a29',5);inkt('M-13-20H13L16 22H-16Z','#ffd36b',5);vlam(0,19,30,t,1);inkt('M-5-20V22M5-20V22',null,2.6);if(pak>=1)gloed(0,4,70,KL[0],.9)},...lp,1.5,golf(t,.7)*.1,P(t,1.3,1.9));
 },[mix(W/2,790,q),mix(H/2,600,q),mix(1,1.18,q)]);
 for(let i=0;i<170;i++){const d=.4+h(i,3),u=(t*(.09+d*.1)+h(i))%1,x=((h(i,2)*1900+t*-60*d+golf(t,.2+h(i,4)*.2,i)*30)%1800+1800)%1800-80;c.save();c.globalAlpha=q*.85;c.fillStyle='#fff';c.beginPath();c.arc(x,u*1200-40,1.6+d*4,0,TAU);c.fill();c.restore()}
 rand('#05071c',.6*q);vol('#05071c',.55*P(t,8,9.6));lint('Rood wint',W/2,950,600,P(t,8.3,9.2),84,KL[1],DK[1])}};

// ===== s4.js
// Lading 3, deel 1: kaarten die je speelt. Eén uitgewerkte versie per onderdeel.
let VOLK=[[0,22,3],[0,21,0],[1,10,3],[1,11,0],[2,24,2],[2,16,2],[3,23,2],[3,15,2]];
const bez=(ex=[])=>VOLK.forEach(([p,f,n])=>{if(ex.includes(f))return;n?groep(p,...LP(f),n):stuk(p,...LP(f),{ruiter:true})});
const grond=(t,ex)=>{tekenBord();WIEKEN(t);bez(ex)};
// een voetstap in inkt of in vuur
const voet=(x,y,r,li,s=1,k=INK,a=1)=>met(()=>{c.fillStyle=k;c.beginPath();c.ellipse(2,li*7,8,4.2,0,0,TAU);c.fill();c.beginPath();c.ellipse(-9,li*7,3.6,3.3,0,0,TAU);c.fill()},x,y,s,r,a);
// DE wandelanimatie: hurken, hoppen in de pas, stof, voetstappen en een plof bij aankomst
const plek=(i,n)=>n===1?[0,0]:[HOEK[i%6][0]-12,HOEK[i%6][1]-10];
const mars=(p,pts,t,t0,T,n,{ruiter=false,vaan=true,s=1.3,gang=3.1,spoor=true,hoog=ruiter?30:20}={})=>{
 const L=[];for(let i=0;i<n;i++){const s0=t0+i*.13,q=P(t,s0,s0+T),e=q<.08?q*q/.16:q>.92?1-(1-q)**2/.16:.04+(q-.08)*(.92/.84),[ox,oy]=plek(i,n),[x,y,r]=langs(pts,e),loopt=t>s0&&q<1,f=(t-s0)*gang+i*.5,b=loopt?Math.abs(Math.sin(f*PI))**(ruiter?.7:.85):0,voor=1-P(t,s0-.22,s0)+(t>s0?1:0);
  const hurk=t<s0?Math.sin(P(t,s0-.26,s0)*PI)*.16:0,plof=t>s0+T?Math.exp(-(t-s0-T)*7)*Math.cos((t-s0-T)*22)*.2:0;L.push({i,x:x+ox,y:y+oy,r,b,loopt,q:e,sy:1-hurk-plof+(loopt?b*.07:0),sx:1+hurk*.7+plof*.7-(loopt?b*.04:0),li:Math.floor(f)%2?1:-1,s0})}
 if(spoor){const tot=langs(pts,1);let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const m=Math.floor(len/26);for(let j=1;j<m;j++){const u=j/m,[x,y,r]=langs(pts,u);const lead=L[0].q;if(u<lead-.03){const oud=(lead-u)*len/420+Math.max(0,t-t0-T)*1.2;voet(x-6,y+6,r,j%2?1:-1,1,INK,.5*(1-P(oud,.7,1.8)))}}}
 L.sort((a,b)=>a.y-b.y).forEach(o=>{const dx=Math.cos(o.r);const kant=o.loopt?o.li*.1*o.b+dx*.07:0;c.save();c.globalAlpha*=.36;c.fillStyle=INK;c.beginPath();c.ellipse(o.x+4,o.y+4,(ruiter?30:20)*(1-o.b*.3),8*(1-o.b*.3),0,0,TAU);c.fill();c.restore();
  if(o.i===0&&vaan)met(()=>vlag(p,0,0,t*(o.loopt?2:1),1.05,o.loopt&&dx>0?-1:1),o.x-(dx>0?16:-16),o.y-o.b*hoog-26,1,o.loopt?-dx*.16+o.li*.05:0);
  stuk(p,o.x,o.y-o.b*hoog,{ruiter,s,r:kant,sx:o.sx*(ruiter&&dx<-.2?-1:1),sy:o.sy,sch:0});
  if(o.loopt)for(let k=0;k<4;k++){const u=((t-o.s0)*gang+o.i*.5)%1,q=u+k*.0;wolkje(o.x-Math.cos(o.r)*(14+k*9+u*26),o.y+3-u*(8+k*5)+hz(k,o.i)*5,(9-k*1.5)*(1-u)*(ruiter?1.5:1),BOT,1,2.4)}});
 L.forEach(o=>stofring(t,o.s0+T,o.x,o.y,8,120,BOT,9));return L};
const boog=(a,b,k=.18)=>bocht([a,[(a[0]+b[0])/2+(b[1]-a[1])*k,(a[1]+b[1])/2-(b[0]-a[0])*k],b],14);

// ---------- afleggen: de kaart verbrandt en wordt een spoor van vuur ----------
S.aflA={d:8.4,f(t){const op=uit(P(t,0,.7)),b=P(t,1.15,3.2),K=[1090,500],A=LP(22),pad=[...boog([A[0]+12,A[1]+10],[752,690],-.1),...boog([752,690],[985,742],.16)],q=sn(P(t,0,.8))*(1-io(P(t,3.6,4.4)));
 const Tm=2.6,M=4.7;wereld(()=>{grond(t,[22]);
  // tien gloeiende voetstappen, één per beweging
  for(let i=0;i<10;i++){const u=(i+.8)/10.3,[x,y,r]=langs(pad,u),aan=P(t,2.1+i*.16,2.5+i*.16),op_=P(t,M+u*Tm,M+u*Tm+.35);if(aan<=0)continue;gloed(x,y,70*(1+.12*golf(t,2,i)),'#ff8a3c',.75*aan*(1-op_));voet(x,y,r,i%2?1:-1,2.5*veer(aan),INK,.9*(1-op_*.5));if(op_<1){voet(x,y,r,i%2?1:-1,2*veer(aan),'#ffb347',1-op_);for(let k=0;k<2;k++)vlam(x+hz(k,i)*12,y+(i%2?16:-12),20*aan*(1-op_)+.1,t*1.4,i+k)}
   for(let k=0;k<5;k++){const w=P(t,1.55+i*.16+k*.05,2.2+i*.16+k*.05);if(w>0&&w<1){const x0=K[0]+hz(i,k)*120,y0=K[1]+mix(230,-200,b)+hz(k,i)*30,xx=mix(x0,x,w)+Math.sin(w*PI)*hz(i+k,7)*160,yy=mix(y0,y,w)-Math.sin(w*PI)*190;gloed(xx,yy,26,'#ff9a3c',.8);cirkel(xx,yy,4-k*.5,'#ffe7a0',0)}}}
  mars(0,pad,t,M,Tm,5,{gang:3.4});
 },[mix(W/2,845,q*.6+(t>4.2?io(P(t,4.2,5))*.8*(1-io(P(t,7.6,8.3))):0)),mix(H/2,700,t>4?io(P(t,4.2,5))*(1-io(P(t,7.6,8.3))):0),1+.6*io(P(t,4.2,5))*(1-io(P(t,7.6,8.3)))]);
 if(t<3.9){vol('#0a0716',.42*q);const y=mix(1500,K[1],op)-Math.sin(P(t,1.05,3.3)*PI)*24,r=mix(.2,0,op)+golf(t,.5)*.012;gloed(K[0],y+mix(270,-260,b),420,'#ff7a2b',.55*env(t,1.1,3.4,.3,.5));if(b<=0)kaart('k5-1',K[0],y,330,{r,glim:P(t,.7,1.15)});else if(b<1){const k=verteer('k5-1',b,(x,v)=>(1-v)*.8+Math.abs(x-.5)*.4,gloeirand,{rand:.08,ruw:.42});met(()=>c.drawImage(k,-165,-283,330,566),K[0],y,1,r);
   for(let i=0;i<11;i++){const u=(i+.5)/11,yy=y+mix(300,-300,b)+Math.abs(u-.5)*130+hz(i,Math.floor(b*9))*16;if(yy<y+285&&yy>y-290)vlam(K[0]-150+u*300,yy+10,(46+h(i)*44)*Math.sin(Math.min(1,b*5)*PI/2),t*1.5,i)}}
  deel(t,1.2,80,i=>({x:K[0]+hz(i)*150,y:K[1]+mix(270,-240,h(i,2)),vx:hz(i,3)*150,vy:-110-h(i,4)*230,g:-40,r:3+h(i,5)*7,l:.8+h(i,6)*.9,na:h(i,2)*1.95,s:i%3?'as':'gloed',k:i%3?(i%2?'#2a2028':'#5a4a4a'):'#ff9a3c',al:.9,w:1,...(i%3?{}:{r:22})}))}
}};

// ---------- de algemene wandeling ----------
S.wanA={d:9.6,f(t){const cx=t<3.4?mix(700,960,io(P(t,.9,3))):t<6.2?mix(960,560,io(P(t,3.4,4.3))):mix(560,W/2,io(P(t,8.5,9.4))),cy=t<3.4?760:t<6.2?mix(760,690,io(P(t,3.4,4.3))):mix(690,H/2,io(P(t,8.5,9.4))),z=1+1.05*io(P(t,.1,.9))*(1-io(P(t,8.5,9.4)));
 const A=LP(22),p1=[...boog([A[0]+12,A[1]+10],[770,700],-.12),...boog([770,700],[1090,560],-.14)],B1=LP(11),p2=bocht([[B1[0],B1[1]],[430,560],[330,620],[250,700],[205,790]],12),p3=boog([LP(10)[0]+12,LP(10)[1]+10],[560,850],.2);
 wereld(()=>{grond(t,[22,11,10]);
  if(t<4.6||1)mars(0,p1,t,1,2.35,3);
  mars(1,p2,t,4.5,1.7,1,{ruiter:true,gang:3.9});
  mars(1,p3,t,6.5,1.35,6,{gang:3.2});
  // een leeg gebied: de vlag wordt in de grond geplant
  const u=P(t,6.25,6.6);if(u>0){const [x,y]=[230,790];met(()=>vlag(1,0,0,t,1.5),x+34,y+8-(1-inn(u))*180,1,(1-u)*.5,P(t,6.2,6.3));stofring(t,6.6,x+34,y+8,12,190);ring(x+34,y+8,uit(P(t,6.6,7.2))*120,14,KL[1],1-P(t,6.6,7.2),.5)}
 },[cx,cy,z],[env(t,6.58,6.8,.02,.2)*6,t])}};

// ---------- De Wending ----------
const pijlW=(pts,q,t,b=34,k='#1f8a96',k2='#8fe8ea')=>{if(q<=0)return;const n=26,l=[],r=[];for(let i=0;i<=n;i++){const [x,y,a]=langs(pts,i/n*q*.86),w=b*(.45+.55*i/n)*.5;l.push([x+Math.sin(a)*w,y-Math.cos(a)*w]);r.push([x-Math.sin(a)*w,y+Math.cos(a)*w])}const [ex,ey]=langs(pts,q),[mx,my]=langs(pts,q*.86),a=Math.atan2(ey-my,ex-mx),p=veelh([...l,[mx+Math.sin(a)*b*1.05,my-Math.cos(a)*b*1.05],[mx+Math.cos(a)*b*1.9,my+Math.sin(a)*b*1.9],[mx-Math.sin(a)*b*1.05,my+Math.cos(a)*b*1.05],...r.reverse()]);c.save();c.translate(5,9);c.fillStyle='rgba(12,8,18,.45)';c.fill(p);c.restore();inkt(p,k,11);c.save();c.clip(p);for(let i=0;i<7;i++){const u=(i/7+t*.55)%1*q,[x,y,s]=langs(pts,u);met(()=>inkt('M-10-30L10 0L-10 30',null,8,k2),x,y,1,s)}c.restore();inkt(p,null,5,'rgba(255,255,255,.0)')};
S.wenA={d:10,f(t){const X=LP(24),q=sn(P(t,0,.8))*(1-io(P(t,3.4,4.3))),op=uit(P(t,.3,1.3)),neer=io(P(t,2.7,3.5)),pts=boog([800,285],[640,368],-.34),z=io(P(t,3.3,4.2))*(1-io(P(t,9,9.8)));
 const spin=t<2.7?18*(1-(1-P(t,.4,2.9))**2.2):18+(t>6.05?16*(1-Math.exp(-(t-6.05)*1.5)):0);
 wereld(()=>{grond(t,[24]);groep(2,X[0]-34,X[1]-6,2);
  const p=P(t,3.4,4.5);pijlW(pts,io(p),t,30);
  for(let i=0;i<2;i++){const s=4.45+i*.2,u=P(t,s,s+.45);if(u>0)stuk(0,815+i*36,316+i*12-(1-stuit(u))*260,{sch:u});stofring(t,s+.17,815+i*36,316+i*12,7,110)}
  // het Oordeel valt, het rad vangt het op en slaat het door
  const v=inn(P(t,5.5,6.05)),d=P(t,6.05,6.75),e=t>6.05;if(t>5.3){doemrand(24,t,P(t,5.3,5.6)*(1-P(t,6.05,6.5)));if(d>.4)doemrand(6,t,P(d,.4,1)*(1-P(t,8.6,9)))}
  if(t>5.4&&t<7.0){const [bx,by]=e?langs(pts,io(d)):[785,270],yy=e?by-Math.sin(d*PI)*150:mix(-500,by-20,v);for(let i=0;i<9;i++)gloed(bx-(e?(bx-785)*i*.05:0),yy-i*(e?8:46),90-i*7,'#ff5a2a',.45*(1-P(t,6.8,7)));met(()=>zwaard(1,t,1),bx,yy-150*(e?Math.cos(d*TAU):1)*.55,.55,e?d*TAU:0,1-P(t,6.85,7))}
  if(t>6.0)ring(785,270,uit(P(t,6.05,6.7))*260,40,'#8fe8ea',1-P(t,6.05,6.7),.6);vonken(t,6.05,785,270,40,620,['#dffafa','#8fe8ea','#fff']);
  if(t>6.75){const k=P(t,6.75,7.5);ring(650,410,uit(k)*330,60,'#ff7a2b',1-k,.6);gloed(650,410,360,'#ff5a2a',.8*(1-P(t,6.75,8.6)));c.save();c.clip(VP[6]);donkerVlek(650,410,150,'#12060c',.75*P(t,6.75,7)*(1-P(t,8.8,9.6)));for(let i=0;i<9;i++)vlam(560+i*22,430+hz(i)*46,(34+h(i)*40)*P(t,6.8,7.1)*(1-P(t,8.3,9.1))+.1,t*1.3,i);c.restore()}vonken(t,6.75,650,405,60,800);stofring(t,6.75,650,410,20,330,'#c9b79a',18);
  if(neer>.98){const g=1+(e?Math.exp(-(t-6.05)*4)*.35:0);gloed(735,205,120,'#8fe8ea',.35);met(()=>radT(62,spin,t),730,214,g,0,1-P(t,9.3,9.8))}
 },[mix(W/2,720,z),mix(H/2,330,z),1+z*.95],[(env(t,6.03,6.3,.02,.25)*8+env(t,6.73,7.2,.02,.45)*20)*1,t]);
 if(neer<=.98){vol('#062330',.72*q);const s=mix(760,278,neer),x=mix(W/2,837,neer),y=mix(mix(1500,590,op),318,neer);gloed(W/2,560,700,'#1f9aa8',.35*q);for(let i=0;i<16;i++){const a=i/16*TAU+spin*.16,R=430+h(i)*160;c.save();c.globalAlpha=.55*q*op;inkt((()=>{const p=new Path2D;p.arc(W/2,620,R,a,a+.5+h(i,2)*.5);return p})(),null,5+h(i,3)*8,i%2?'#2aa0a8':'#8fe8ea');c.restore()}met(()=>radT(330,spin,t),x,y+mix(40,0,neer),s/760)}
}};

// ---------- steden bouwen ----------
// q 0..1: grond uitzetten, steiger omhoog, muur groeit van onder naar boven, steiger valt weg
const bouw=(k,x,y,b,t,t0)=>{const u=t-t0;if(u<=0)return;const i=pl(k),hh=i?b*1.28*i.height/i.width:b,st=P(u,.15,.8),mu=P(u,.6,2.5),af=P(u,2.65,3.2),kl_=t0+2.75,trap=Math.floor(mu*7)/7+Math.min(1,(mu*7%1)*2)/7;
 donkerVlek(x,y+4,b*.62,'#1a0f0a',.5*P(u,0,.3),.4);
 const steiger=(voor)=>{const n=3,w=b*.5,H1=hh*.95;for(let j=0;j<=n;j++){const xx=x-w+j*2*w/n,hj=H1*uit(P(st,j*.12,.6+j*.12)),val=inn(P(u,2.65+j*.06,3.15+j*.06)),r=(j-1.5)*.9*val;if(val<1)met(()=>lijn(`M0 0V${-hj}`,'#a8713f',b*.035,b*.03),xx+(j-1.5)*val*b*.4,y+val*b*.1,1,r,1-val*.6)}
  if(af<=.02)for(let l=1;l<=3;l++){const q=P(st,.25*l,.25*l+.3);if(q>0){const yy=y-H1*l/3.2;lijn(`M${x-w-6} ${yy}H${x-w-6+(2*w+12)*uit(q)}`,'#c98f52',b*.045,b*.03);if(l<3)lijn(`M${x-w} ${yy}L${x-w+2*w/3*uit(q)} ${yy-H1/3.2}`,'#8a5a33',b*.022,b*.024)}}};
 steiger();if(mu>0&&i){const pl_=u>2.7?Math.exp(-(u-2.7)*6)*Math.cos((u-2.7)*20)*.16:0;c.save();c.beginPath();c.rect(x-b,y+hh*.12-hh*1.04*trap-(trap>=1?200:0),b*2,hh*2+300);c.clip();stad(k,x,y,b,{sy:1-pl_,sx:1+pl_*.6});c.restore();if(mu<1){const top=y+hh*.11-hh*1.02*trap;for(let j=0;j<5;j++){const xx=x+(j-2)*b*.17;inkt(rrect(xx-b*.08,top-b*.05,b*.16,b*.08,2),j%2?'#b8b2a4':'#d8d2c0',b*.022)}}}
 if(af<=.02&&st>.6){c.save();c.globalAlpha*=.0;c.restore()}
 // kraan met een steen
 if(st>.7&&af<.6){const kx=x+b*.62,sw=Math.sin(u*2.4)*.35,top=y-hh*1.18,ar=b*.62,e=[kx-ar*Math.cos(sw*.5),top+10],hoogte=mix(b*.65,b*.12,(u*1.4)%1);met(()=>{lijn(`M${kx} ${y}V${top}M${kx+b*.18} ${top+4}L${e[0]} ${e[1]}M${kx} ${top+b*.25}L${mix(kx,e[0],.5)} ${top+7}`,'#8a5a33',b*.04,b*.035);lijn(`M${e[0]} ${e[1]}V${e[1]+hoogte}`,'#d8c39a',b*.012,b*.02);inkt(rrect(e[0]-b*.09,e[1]+hoogte,b*.18,b*.12,3),'#c9c2b0',b*.025)},0,0,1,0,1-P(af,0,.5))}
 // twee bouwvakkers met hamers
 for(const z of [-1,1]){const a=P(u,.3,.6)*(1-P(u,3,3.3));if(a<=0)continue;const f=(u*2.6+(z>0?.5:0))%1,sl=f<.6?mix(-1.5,-1.9,f/.6):mix(-1.9,.25,inn((f-.6)/.4));met(()=>{met(()=>mensje(0,t,z>0?'#8a4a2a':'#6b3a5c',0),0,0,b/90);met(()=>{lijn('M0 0V-34','#a8713f',5,4);inkt(rrect(-13,-46,26,15,3),'#8a8896',4)},8*b/90,-24*b/90,b/100,sl)},x+z*b*.82,y+b*.2,1,0,a,1);if(f<.12){met(()=>inkt(sterP(16,6,.4),GOUD,3),x+z*b*.5,y+b*.02,b/90,z,1-f/.12)}}
 deel(t,t0+.6,26,j=>({x:x+hz(j)*b*.5,y:y+hz(j,2)*6-h(j,3)*hh*.2,vx:hz(j,4)*120,vy:-60-h(j,5)*90,g:200,r:b*(.05+h(j,6)*.07),l:.7,na:h(j,7)*2,s:'stof',b:2.4}));
 stofring(t,kl_,x,y,18,b*2.6,BOT,b*.16);ring(x,y-hh*.3,uit(P(t,kl_,kl_+.7))*b*1.6,b*.14,'#ffe08a',1-P(t,kl_,kl_+.7),.7);vonken(t,kl_,x,y-hh*.5,26,b*5)};
// een klein mensje in de stijl van de kaarten: mantel, schedel, soms een lantaarn of een zak
const mensje=(i,t,k='#8a4a2a',lamp=0,loop=0)=>{const st=loop?Math.sin(t*9+i*2)*5:0;lijn(`M-5-4L${-5-st} 5M5-4L${5+st} 5`,'#5a3a29',3,3.4);inkt('M-13 0Q-14-26-7-36H7Q14-26 13 0Q0 5-13 0Z',k,3.6);inkt('M-9-37C-10-52 10-52 9-37Q7-28 0-28Q-7-28-9-37Z',HUID[i%4],3.2);inkt(`M-10-35Q-13-54 0-55Q13-54 10-35Q8-46 0-47Q-8-46-10-35Z`,k,3.2);cirkel(-3,-39,1.5,INK,0);cirkel(3.5,-39,1.5,INK,0);inkt('M-2.500-33q3 2 5.500 0',null,1.8);if(lamp===1){lijn('M8-22L20-34V-26','#6b4630',2.6,3);gloed(20,-17,62,'#ffb04a',.75);inkt('M15-26H25L27-11H13Z','#ffd36b',3);inkt('M13-26L20-32L27-26Z','#5a3a29',2.4)}if(lamp===2){cirkel(-15,-26,11,'#c9a66b',3.2);inkt('M-13-36l6-6',null,3)}};
S.bouA={d:9.6,f(t){const g=uit(P(t,.2,1.3)),w=io(P(t,2.6,3.5)),z=io(P(t,1.9,3))*(1-io(P(t,8.8,9.5))),V=[640,858],T2=[1050,752],pan=io(P(t,5.6,6.4));
 wereld(()=>{grond(t,[22]);stuk(0,740,800);stuk(0,775,822);stuk(0,740,840);bouw('vesting',...V,104,t,2.3);bouw('schutterstoren',...T2,84,t,5.9);
  for(let i=0;i<2;i++){for(const [p,s0] of [[V,5.15],[T2,8.75]]){if(s0>8)continue;const s=s0+i*.18,u=P(t,s,s+.45);if(u>0)stuk(0,p[0]-62+i*124,p[1]+36-(1-stuit(u))*230,{sch:u});stofring(t,s+.17,p[0]-62+i*124,p[1]+36,7,110)}}
  // twee mana voor de tweede stad
  for(let i=0;i<2;i++){const s=5.55+i*.14,u=P(t,s,s+.55);if(u>0&&u<1){const x=mix(780,T2[0],u),y=mix(1010,T2[1],u)-Math.sin(u*PI)*170;gloed(x,y,60,MANA,.7);druppel(x,y,1.1)}ring(...T2,uit(P(t,s+.5,s+1))*90,12,MANA,t>s+.5?1-P(t,s+.5,s+1):0,.6)}
 },[mix(W/2,mix(680,1010,pan),z),mix(H/2,mix(800,740,pan),z),1+z*1.25],[env(t,5.03,5.4,.02,.3)*7+env(t,8.63,8.9,.02,.2)*5,t]);
 // de reus van de kaart zet zijn stad neer
 if(w<1&&g>0){vol('#0c1410',.5*g*(1-w));const y=mix(-620,470,g)+Math.sin(P(t,1.3,2.4)*PI)*36+inn(w)*-900;gloed(700,y+190,520,'#ffd9a0',.35*g*(1-w));met(()=>{for(const z of [-1,1])if(z<0)met(()=>{},0,0);donkerVlek(0,170,420,'#0a0c10',.5,.35);stad('vesting',0,170,430);stad('boerderij',-190,214,230);stad('schutterstoren',196,218,190);const op_=P(t,1.75,2.4)*150;met(handT,-250-op_,150,1.05);met(()=>spiegel(handT),260+op_,150,1.05)},700,y+90,1,golf(t,.25)*.01,1-P(w,.5,1));deel(t,1.7,30,i=>({x:560+h(i)*330,y:650+hz(i,8)*50,vx:hz(i,2)*330,vy:40+h(i,3)*90,g:60,r:9+h(i,4)*22,l:1.1,na:h(i,5)*.5,s:'stof'}))}
}};

// ---------- Het Beloofde Land ----------
const karL=(t,i=0)=>{const w=x=>met(()=>{cirkel(0,0,15,'#a8713f',4);for(let k=0;k<4;k++){c.rotate(PI/4);inkt('M-13 0H13',null,3)}cirkel(0,0,4,GOUD,2.4)},x,-14,1,t*4+i);inkt('M-38-26H34L28-52H-44Z','#8a5a33',4.5);inkt('M-40-40H31',null,2.6);cirkel(-22,-60,13,'#c9a66b',4);cirkel(3,-62,15,'#b8865a',4);inkt('M12-54L18-86L30-54Z','#6b3a92',4);w(-24);w(18);gloed(36,-60,58,'#ffb04a',.7);inkt('M31-70H41L43-54H29Z','#ffd36b',3);inkt('M29-70L36-77L43-70Z','#5a3a29',2.4);lijn('M34-30L58-26','#6b4630',4,4)};
const os=(t,i=0)=>{const s=Math.sin(t*7+i)*5;lijn(`M-18-14L${-18-s} 4M16-14L${16+s} 4M-10-14L${-10+s} 4M9-14L${9-s} 4`,'#4a3428',6,4);inkt('M-30-14Q-34-42-6-44Q22-46 32-36L44-34Q54-28 50-18Q42-10 32-16Q20-8-8-10Q-26-8-30-14Z','#6b4a34',4.5);inkt('M36-36Q34-50 46-52M42-35Q46-46 56-46',null,7);inkt('M36-36Q34-50 46-52M42-35Q46-46 56-46',null,3.4,BOT);cirkel(43,-28,2.4,INK,0)};
S.lanA={d:11,f(t){const C=[1000,742],dag=sn(P(t,1.2,8)),q=io(P(t,.1,1.4))*(1-io(P(t,9.8,10.8)));
 const paden=[[bocht([[690,860],[760,800],[830,730],[905,720],[960,752]],14),.9,5.2,7],[bocht([[1270,640],[1200,640],[1130,668],[1075,700],[1045,745]],14),1.7,4.8,5],[bocht([[1120,905],[1085,872],[1050,836],[1030,800],[1015,775]],14),2.6,4.2,4]];
 wereld(()=>{grond(t,[22,21]);stuk(0,1090,775,{ruiter:true});
  meng('multiply',()=>{c.fillStyle=`rgba(70,74,140,${.72*q*(1-dag)})`;c.fillRect(-500,-500,3000,3000)});
  // de zon komt op achter de nieuwe stad
  gloed(C[0],C[1]-40,mix(120,620,dag),'#ffb347',.55*q*dag);zacht(C[0],C[1]-50,mix(80,520,dag),t,'#ffe08a',11,.42*dag*q);
  // paden kleuren licht waar de stoet geweest is
  paden.forEach(([p,s,T,n],j)=>{const e=P(t,s,s+T);for(let i=1;i<34;i++){const u=i/34;if(u<e){const [x,y,r]=langs(p,u);voet(x,y+4,r,i%2?1:-1,.9,INK,.45)}}});
  bouw('boerderij',...C,116,t,4.6);
  if(t>8)for(let i=0;i<7;i++){const a=P(t,7.9+i*.16,8.2+i*.16);gloed(C[0]-46+h(i)*92,C[1]-22-h(i,2)*46,26,'#ffd36b',a*(.7+.3*golf(t,1.4,i))*q)}
  const l=[];paden.forEach(([p,s,T,n],j)=>{for(let i=0;i<n;i++){const kop=i===1&&j<2,s0=s+i*.42,e=P(t,s0,s0+T);if(e<=0||e>=1)continue;const [x,y,r]=langs(p,e);l.push({x,y:y+((i*7)%3-1)*7,i:i+j*9,kar:kop,sx:Math.cos(r)<0?-1:1,a:Math.min(P(e,0,.05),1-P(e,.95,1))})}});
  l.sort((a,b)=>a.y-b.y).forEach(o=>{const bob=Math.abs(Math.sin(t*9+o.i*2))*3;met(()=>{c.save();c.globalAlpha*=.3;c.fillStyle=INK;c.beginPath();c.ellipse(0,4,o.kar?44:15,o.kar?9:5,0,0,TAU);c.fill();c.restore();if(o.kar){karL(t,o.i);met(()=>os(t,o.i),88,0)}else met(()=>mensje(o.i,t,['#8a4a2a','#6b3a5c','#3f5a4a','#5a4a7a','#a36a2a'][o.i%5],o.i%2?1:2,1),0,-bob,o.i%4===3?.72:.95)},o.x,o.y,.82,0,o.a,.82);if(o.sx<0){}});
  // mist die openscheurt
  {const m=io(P(t,2.2,5));for(let i=0;i<26;i++){const z=i%2?1:-1,x=C[0]+z*(h(i)*250+m*(260+h(i,2)*200))+golf(t,.09,i)*16,y=C[1]-20+hz(i,3)*150;donkerVlek(x,y,130+h(i,4)*70,i%3?'#cdd3ee':'#aab2d6',q*(1-m)*.62,.6)}}
 },[mix(W/2,960,q),mix(H/2,752,q),1+q*.95],[env(t,7.33,7.6,.02,.25)*6,t]);
 for(let i=0;i<9;i++){const u=t-8-i*.07;if(u>0&&q>0){const x=700+i*70+u*150,y=430-u*70+hz(i)*60,f=golf(t,2.6,i)*13;c.save();c.globalAlpha=(1-P(u,1.2,2));inkt(`M${x-20} ${y-f}Q${x-8} ${y-8} ${x} ${y}Q${x+8} ${y-8} ${x+20} ${y-f}`,null,9);inkt(`M${x-20} ${y-f}Q${x-8} ${y-8} ${x} ${y}Q${x+8} ${y-8} ${x+20} ${y-f}`,null,4,'#fff');c.restore()}}
}};

// ---------- De Geliefden ----------
const roosB=(x,y,s,q,i)=>{if(q<=0)return;met(()=>{for(const z of [-1,1])inkt(`M0 0Q${z*20}-14 ${z*32} 2Q${z*18} 12 0 0Z`,'#3f6b34',4);cirkel(0,0,18,'#b8192c',5);inkt('M-10 2Q-8-12 4-9Q13-4 7 6Q-2 12-6 3Q-3-5 3-2',null,3.4);inkt('M-16 8Q0 20 16 8',null,3)},x,y,s*veer(q),i)};
S.gelA={d:9.4,f(t){const q=sn(P(t,.1,.9))*(1-io(P(t,8.4,9.2))),dicht=io(P(t,.5,2.1)),k=t-2.1,X=W/2,Y=540,b=720,i=1,hh=779;
 wereld(()=>grond(t),[W/2,H/2,1+.08*q]);vol('#2a0a24',.74*q);if(q<=0)return;
 zacht(X,Y-190,mix(100,1000,uit(P(k,-.2,1.2))),t,'#ffb06a',15,.42*q*P(k,-.2,.5));gloed(X,Y-150,620,'#ff7a5a',.42*q*P(k,-.4,.6));
 const weg=io(P(t,7.6,8.6));
 // de zon van het bord komt achter ze op, twee vorsten lopen naar elkaar toe tot hun handen elkaar vinden
 met(()=>{prent('zon',0,0,400,{r:t*.03})},X,Y-190+(1-uit(P(k,-.5,.7)))*200-weg*700,1+(k>0?Math.exp(-k*4)*.12:0),0,q*P(k,-.5,.1));
 for(const z of [-1,1]){const d=226+(1-dicht)*760+weg*1000,st=dicht<1?Math.abs(Math.sin(dicht*PI*5)):0;met(()=>z<0?vorstT(t):spiegel(()=>vorstT(t,{k:'#2f5f9e',d:'#173457',vr:1,huid:HUID[1],haar:'#2a1a1e'})),X+z*d,Y+100-st*12,.98*(1+(k>0?Math.exp(-k*5)*.04:0)),z*(1-dicht)*.04+golf(t,.3,z)*.006,q)}
 const HX=X,HY=Y+140;
 if(k>0){ring(HX,HY,uit(P(k,0,.8))*620,50,'#ffd9a0',1-P(k,0,.8));gloed(HX,HY,330,'#fff1c0',Math.exp(-k*1.6)+.25*(1-weg))}vonken(t,2.1,HX,HY,60,820,['#fff6dc','#ff9aa8','#ffd36b'],260);
 // rozenranken groeien langs de zijkanten omhoog
 for(const z of [-1,1]){const p=[];for(let j=0;j<=16;j++)p.push([X+z*(560+Math.sin(j*.9)*46+weg*500),1120-j*66]);const e=io(P(t,2.2,4.2));const v=p.filter((_,j)=>j/16<=e);if(v.length>2){const d=vloei(v,false);inkt(d,null,17);inkt(d,null,8,'#4a7a3a');v.forEach(([x,y],j)=>{if(j%2===0){const s=j%4?1:-1;met(()=>inkt('M0 0Q26-26 52-6Q28 12 0 0Z','#4a7a3a',5),x,y,1.1*veer(P(t,2.3+j*.12,2.7+j*.12)),s>0?-.4:PI+.4)}});v.forEach(([x,y],j)=>j%3===1&&roosB(x+hz(j,z+2)*20,y,1.7+h(j)*.7,P(t,2.4+j*.12,2.9+j*.12),hz(j)))}}
 deel(t,2.2,54,j=>({x:X+hz(j)*760,y:-40,vx:hz(j,2)*50,vy:120+h(j,3)*130,w:.15,zw:.35+h(j,5)*.3,zb:34,r:9+h(j,4)*9,l:5,na:h(j,6)*2.6,d:1+h(j,7)*2,a:.95*(1-weg),s:r=>inkt(`M0 ${-r}Q${r*1.1}-${r*.4} 0 ${r}Q${-r*1.1}-${r*.4} 0 ${-r}Z`,j%3?'#c2182b':'#e8687a',2.6)}));
 // de ander trekt een kaart; voor twee mana jij ook
 const kv=(s0,z,p)=>{const u=P(t,s0,s0+1.1);if(t<s0)return;const tx=X+z*400,ty=790,e=uit(u),x=mix(HX,tx,e),y=mix(HY,ty,e)-Math.sin(u*PI)*230,h_=u*TAU*1.5,s=mix(60,210,e);gloed(x,y,240,z<0?KL[p]:KL[p],.5);met(()=>kaart3('rug'+p,'rug'+p,0,0,s,u<1?h_+PI*0:0,z*mix(.5,.05,e)),x,y,1,0,1-weg);if(u>=1){ring(tx,ty,uit(P(t,s0+1.1,s0+1.7))*240,26,KL[p],1-P(t,s0+1.1,s0+1.7));met(()=>stuk(p,0,0,{s:3}),tx+z*150,ty+170,veer(P(t,s0+1,s0+1.4)),0,1-weg)}};
 kv(3.4,-1,1);if(t>5)for(let j=0;j<2;j++){const u=P(t,5+j*.16,5.65+j*.16);if(u>0&&u<1){const x=mix(1500,HX,u),y=mix(1040,HY,u)-Math.sin(u*PI)*300;gloed(x,y,90,MANA,.7);druppel(x,y,2)}}if(t>5.65)ring(HX,HY,uit(P(t,5.65,6.3))*260,26,MANA,1-P(t,5.65,6.3));kv(5.9,1,0);
}};

// ---------- De Herinnering ----------
S.herA={d:9.6,f(t){const q=sn(P(t,.1,1))*(1-io(P(t,8.7,9.5))),op=sn(P(t,.5,1.5)),weg=io(P(t,7,7.9)),X=430,Y=600,sw=golf(t,.33)*.2*(1-P(t,3.6,4.3)),L=[X+178+Math.sin(sw)*70,Y-116+Math.cos(sw)*70];
 wereld(()=>grond(t),[W/2,H/2,1+.06*q]);vol('#0b1236',.84*q);if(q<=0)return;sterren(t,.8*q,90);
 // sneeuwheuvel
 met(()=>{inkt(vloei([[-200,1200],[-120,930],[180,880],[420,896],[700,952],[1000,1010],[1500,1040],[1900,1200]]),'#dfe6f8',8);inkt(vloei([[-40,980],[220,930],[430,950],[620,1000]],false),null,4,'#8a96c0')},0,(1-op)*300,1,0,q);
 const K=[['k5-1',820,330],['k6-1',1040,250],['k3-1',1265,330],['k9-1',900,690],['k7-1',1130,640],['k2-1',1350,700]],kies=4,licht=t<3.7?mix(-1,6,P(t,1.5,3.7)):kies;
 const bun=mix(0,1,P(t,1.3,1.6)),doel=t<3.7?K[Math.max(0,Math.min(5,Math.round(licht)))]:K[kies];
 // lichtbundel uit de lantaarn
 if(bun>0){const l=t<3.7?(()=>{const a=Math.max(0,Math.min(5,licht)),i=Math.min(4,Math.floor(a)),f=sn(a-i);return[mix(K[i][1],K[i+1][1],f),mix(K[i][2],K[i+1][2],f)]})():[mix(K[5][1],K[kies][1],sn(P(t,3.7,4.2))),mix(K[5][2],K[kies][2],sn(P(t,3.7,4.2)))];const dx=l[0]-L[0],dy=l[1]-L[1],D_=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),br=150;c.save();c.globalCompositeOperation='lighter';c.translate(...L);c.rotate(a);const g=c.createLinearGradient(0,0,D_+160,0);g.addColorStop(0,`rgba(255,214,120,${.62*bun*(1-weg)*q})`);g.addColorStop(.75,`rgba(255,190,90,${.3*bun*(1-weg)*q})`);g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fill(veelh([[0,-10],[D_+160,-br],[D_+160,br],[0,10]]));c.restore();gloed(...l,230,'#ffd08a',.4*bun*(1-weg)*q)}
 // je afgelegde kaarten zweven als as in de lucht
 K.forEach(([k,x,y],i)=>{const a=P(t,1+i*.1,1.7+i*.1)*q,li=t<3.7?Math.max(0,1-Math.abs(licht-i)):i===kies?1:0,drift=[golf(t,.16,i)*12,golf(t,.2,i*2)*12];if(i!==kies||t<4.2){const m=1-P(t,4.2,5.2)*(i===kies?0:1);met(()=>{c.save();c.globalAlpha*=mix(.34,.8,li)*m;const kk=pl(k);if(kk){c.filter=`grayscale(${1-li*.4}) brightness(${mix(.8,1.25,li)})`;c.drawImage(kk,-88,-151,176,302);c.filter='none'}c.restore();c.save();c.globalAlpha*=m;inkt(rrect(-88,-151,176,302,9),null,4,li>.3?'#ffd98a':'#8a9ad0');c.restore();deel(t%1.6,0,9,j=>({x:hz(j,i)*88,y:-140+h(j,i+3)*200,vx:hz(j,2)*24,vy:-60-h(j,4)*60,r:3+h(j,5)*4,l:1.4,na:h(j,6)*.2,s:'as',k:'#8a9ad0',w:.4}))},x+drift[0],y+drift[1]-P(t,4.2,5.2)*40,.95+li*.12,hz(i,8)*.12,a)}});
 // het verbranden loopt achteruit: as wordt weer kaart
 if(t>=4.2){const u=P(t,4.2,6.1),[k,x0,y0]=K[kies],x=mix(mix(x0,1120,io(P(t,4.2,5.4))),900,weg),y=mix(mix(y0,520,io(P(t,4.2,5.4))),1330,inn(weg)),b=mix(180,350,io(P(t,4.2,5.4)));gloed(x,y,460,'#ffb04a',.5*env(t,4.2,7.6,.5,.6));if(u<1){met(()=>{c.save();c.globalAlpha=.3;c.filter='grayscale(1)';const kk=pl(k);kk&&c.drawImage(kk,-b/2,-b*6/7,b,b*12/7);c.restore();const kk2=verteer(k,1-u,(a,v)=>v*.8+Math.abs(a-.5)*.4,sterrand,{ruw:.42});c.drawImage(kk2,-b/2,-b*6/7,b,b*12/7)},x,y);for(let i=0;i<70;i++){const s=4.2+h(i)*1.7,w=P(t,s,s+.75);if(w>0&&w<1){const a=h(i,2)*TAU,R=(1-uit(w))*(260+h(i,3)*260),ex=x+hz(i,4)*b*.42,ey=y+mix(-1,1,1-h(i))*b*.7;met(()=>{c.fillStyle=i%3?'#ffb347':'#5a5468';c.fill(veelh([[-6,-4],[5,-6],[6,5],[-3,6]]))},ex+Math.cos(a)*R,ey+Math.sin(a)*R,1,a+w*6);if(i%3===0)gloed(ex+Math.cos(a)*R,ey+Math.sin(a)*R,24,'#ff9a3c',.8)}}}else{kaart(k,x,y,b,{r:golf(t,.3)*.015+weg*.2,glim:P(t,6.1,6.8)});ring(x,y,uit(P(t,6.1,6.8))*430,44,'#ffe08a',1-P(t,6.1,6.8))}}
 // de monnik
 const mx=X-weg*600;met(()=>{gloed(mx+190,Y-50,420,'#ffb04a',.38);donkerVlek(mx,Y+306,220,'#1a2250',.5,.2);met(()=>monnikT(t,weg>0&&weg<1),mx,Y,1,Math.sin(t*.8)*.008);},0,0,1,0,op*q);
 met(()=>{lijn(`M${-46} 14L0 0`,'#6b4630',9,6);met(()=>{lijn('M0 0V44','#8a7a5a',5,4);inkt('M-24 60L0 38L24 60ZM-28 124H28V134H-28Z','#5a3a29',6);inkt('M-21 60H21L26 124H-26Z','#ffd36b',6);vlam(0,118,46,t,1);inkt('M-8 60V124M8 60V124',null,3.4);gloed(0,92,260,'#ffc46a',.7+.1*golf(t,1.8))},0,0,1,-sw)},mx+178,Y-116,1,0,op*q*(1-weg*.3));
 for(let i=0;i<60;i++){const u=(t*(.07+h(i,3)*.06)+h(i))%1;c.save();c.globalAlpha=q*.8;c.fillStyle='#fff';c.beginPath();c.arc(h(i,2)*W+golf(t,.2,i)*24,u*1150-30,1.5+h(i,4)*3.5,0,TAU);c.fill();c.restore()}
}};

// ===== s5.js
// Lading 3, deel 2: gevecht met De Heer, beurt, ronde, inkomen, begin, zegelwissel
const patch=(x,y,r)=>{for(let i=0;i<6;i++)donkerVlek(x,y,r,'#1f4a6b',1);for(let i=0;i<9;i++)inkt(`M${x+hz(i)*r*.5} ${y+hz(i,2)*r*.5}q10-6 20 0t20 0`,null,2.4,'#4f8aa8')};
const legeZee=()=>{patch(98,90,125);patch(1303,88,105);VELD.forEach((v,i)=>{if([31,19,16,3,20].includes(i)){c.save();c.clip(VP[i]);c.drawImage(pl('kaart'),0,0,W,H);c.restore()}})};

// ---------- De Heer ----------
let RINGV=(()=>{const p=[];for(let i=0;i<=60;i++){const a=i/60*TAU-PI/2,q=1+.05*Math.sin(a*5);p.push([590+Math.cos(a)*290*q,800+Math.sin(a)*178*q])}return p})();
S.heerA={d:8.6,f(t){const z=io(P(t,.1,.9))*(1-io(P(t,7.6,8.4))),op=veer(P(t,.7,1.5)),hef=io(P(t,1.6,2.35)),sl=inn(P(t,2.6,2.8)),weg=io(P(t,4.3,5.2)),k=t-2.8,hy=mix(mix(0,-250,hef),70,sl),X=592,Y=800,A=LP(22),T=LP(10);
 wereld(()=>{grond(t,[22,10]);const vuur=P(t,2.85,3.9);if(k>0){inVeld(10,()=>vol_('#5a0c14',.22*vuur*(1-P(t,7,7.6))));inVeld(22,()=>vol_('#5a0c14',.22*vuur*(1-P(t,7,7.6))))}
  vol('#0a0716',.5*z*(1-weg*.55));
  // scheuren lopen vanaf het zwaard de grond in
  if(k>0){const s=uit(P(k,0,.5))*(1-P(t,7,7.7));for(let i=0;i<11;i++){let a=i/11*TAU+h(i)*.4,x=X,y=Y+44,d=`M${x} ${y}`;for(let j=1;j<=4;j++){a+=hz(i,j)*.5;x+=Math.cos(a)*38*s;y+=Math.sin(a)*23*s;d+=`L${x} ${y}`}inkt(d,null,11*s+.01);inkt(d,null,5*s+.01,'#ff7a2b');inkt(d,null,1.6*s+.01,'#ffe7a0')}}
  // achterste helft van de vuurring, dan de legers en de heer, dan de voorste helft
  const muur=voor=>{for(let i=0;i<60;i++){const [x,y]=RINGV[i];if((y>800)!==voor)continue;const af=Math.min(i,60-i)/30,u=P(t,2.85+af*.8,3.25+af*.8)*(1-P(t,7+h(i)*.3,7.5+h(i)*.3));if(u>0){gloed(x,y-14,64,'#ff7a2b',.24*u);vlam(x,y+8,(44+h(i,2)*32)*veer(u),t*1.3,i)}}};
  muur(false);
  for(let i=0;i<3;i++){const s=k>0?Math.abs(Math.sin(P(k,.02,.5)*PI))*26*(1+i*.2):0;stuk(0,A[0]+HOEK[i][0],A[1]+HOEK[i][1]-s,{r:s*.006*(i-1)});stuk(1,T[0]+HOEK[i][0],T[1]+HOEK[i][1]-s,{r:-s*.006*(i-1)})}
  if(op>0&&weg<1){const s=.62;gloed(X,Y-170,330,'#ff9a4a',.4*(1-weg));met(()=>heerT(t,hy),X,mix(Y+520,Y-280,op)+sl*18-(1-sl)*hef*14,s,Math.sin(hef*PI)*.02,Math.min(1,op)*(1-weg))}
  if(weg>0){const zz=Y-280+18+70*.62;met(()=>{const v=1-P(t,7,7.6);c.globalAlpha*=v;inkt('M-24 0L-20 250L0 268L20 250L24 0Z','#e4e9f2',9);inkt('M2 0V262L20 250L24 0Z','#aeb6cc',0);inkt('M-24 0L-20 250L0 268L20 250L24 0Z',null,8);inkt('M-108-16Q0-34 108-16L104 14Q0-4-104 14Z',GOUD,8);inkt(rrect(-14,-104,28,90,8),'#6e1218',7);cirkel(0,-120,22,GOUD,8);cirkel(0,-120,9,'#c2182b',4)},X,zz+58,.62,0,weg);
   // wie weg wil, stuit op het vuur
   }
  muur(true);
  if(k>0){ring(X,Y+30,uit(P(k,0,.7))*430,60,'#ffb347',1-P(k,0,.7),.6);gloed(X,Y,420,'#fff1c0',Math.exp(-k*4))}vonken(t,2.8,X,Y+30,70,900);stofring(t,2.8,X,Y+36,22,340,'#d8c39a',17);deel(t,2.8,18,i=>({x:X,y:Y+30,vx:hz(i)*420,vy:-260-h(i,2)*330,g:900,r:7+h(i,3)*11,l:.9,s:'brok',k:'#7a6a5a'}));
 },[mix(W/2,600,z),mix(H/2,mix(560,740,weg),z),1+z*mix(.42,1.05,weg)],[k>0?Math.exp(-k*3.4)*26:hef*(1-sl)*2,t]);if(k>0&&k<.08)vol('#fff6dc',.7);
}};
const vol_=(k,a)=>{c.save();c.globalAlpha=a;c.fillStyle=k;c.fillRect(-500,-500,3000,3000);c.restore()};

// ---------- jouw beurt ----------
const HANDK=['k5-1','k3-1','k6-1','k8-1','k9-1'];
S.jijA={d:6.6,f(t){const rx=mix(-420,2300,io(P(t,.35,3.1))*.55+P(t,.35,3.1)*.45),g=sn(P(t,.1,.7)),ui=io(P(t,3,3.9)),mij=[22,21,26,25,14,5];
 wereld(()=>{grond(t);vol('#070a22',.5*g*(1-ui));mij.forEach((f,i)=>{const u=P(t,2.6+i*.1,3.1+i*.1);if(u>0){inVeld(f,()=>{c.globalAlpha=.7*u*(1-P(t,5.4,6.2)*.6);c.drawImage(pl('kaart'),0,0,W,H)});inkt(VP[f],null,14*u);inkt(VP[f],null,7*u,'#8fc4ff')}});if(ui>0)bez()},[W/2,H/2,1+.05*g*(1-ui)]);
 // een vaandel van tien meter achter je ruiter aan
 const n=46,L=1500,y0=430,hoog=270,top=[],on=[];const weg=uit(P(t,3.1,3.9));for(let i=0;i<=n;i++){const u=i/n,x=rx-130-u*L,a=30*Math.min(1,u*3+.1);top.push([x,y0+Math.sin(u*9+t*7.5)*a-weg*900]);on.push([x+Math.sin(u*7+t*6)*8,y0+hoog-u*16+Math.sin(u*9+t*7.5-.55)*a-weg*900])}
 if(t>.3&&weg<1){const e=[top[n],on[n]],m=[(e[0][0]+e[1][0])/2+150,(e[0][1]+e[1][1])/2];const p=veelh([...top,m,...on.slice().reverse()]);c.save();c.translate(16,30);c.fillStyle='rgba(6,6,20,.45)';c.fill(p);c.restore();c.save();c.fillStyle=KL[0];c.fill(p);c.clip(p);for(let i=0;i<n;i++){const u=i/n,s=Math.cos(u*9+t*7.5);c.fillStyle=s>0?`rgba(255,255,255,${s*.2})`:`rgba(10,20,60,${-s*.36})`;c.fillRect(top[i+1][0]-1,-400,L/n+2,1900)}
  for(const [f,b] of [[.09,9],[.91,9]]){const q=top.map((a,i)=>[mix(a[0],on[i][0],f),mix(a[1],on[i][1],f)]);const v=vloei(q,false);inkt(v,null,b+9);inkt(v,null,b,GOUD)}
  // kronen en letters golven mee met het doek
  const op_=u=>{const i=kl(u)*n,j=Math.min(n-1,Math.floor(i)),f=i-j,x=mix(top[j][0],top[j+1][0],f),y=mix((top[j][1]+on[j][1])/2,(top[j+1][1]+on[j+1][1])/2,f);return[x,y,Math.atan2(top[j][1]-top[j+1][1],top[j][0]-top[j+1][0])]};
  'Jouw beurt'.split('').forEach((q,i,a)=>{const w=[.05,.055,.058,.064,.03,.045,.045,.05,.043,.035],u=.72-w.slice(0,i).reduce((x,y)=>x+y,0)*1.12,[x,y,r]=op_(u);met(()=>schrift(q,0,4,168,{b:.13,k:'#fff6dc'}),x,y,1,r)});
  for(const u of [.09,.86]){const [x,y,r]=op_(u);met(()=>kroonT(.62),x,y,1,r)}c.restore();inkt(p,null,10)}
 // de ruiter
 if(rx<2100&&t>.3){const ga=Math.abs(Math.sin(t*9.5)),y=y0+320-ga*44;lijn(`M${rx-116} ${top[0][1]-50}L${rx-96} ${y-40}`,'#a8713f',13,9);met(()=>{for(let i=0;i<12;i++){const u=(t*2.4+i/12)%1;wolkje(-150-u*330+hz(i)*20,62-u*70+hz(i,2)*18,(40-u*26)*(.6+h(i,3)*.6),BOT,1-u*.6,4.5)}},rx,y0+330);prent('ruiter0',rx,y+80,360,{ay:1,r:Math.sin(t*9.5+.7)*.09})}
 // en je hand komt omhoog
 HANDK.forEach((k,i)=>{const u=veer(P(t,3.3+i*.09,3.95+i*.09)),a=(i-2)*.115;met(()=>kaart(k,0,-560,236,{glim:P(t,4.3+i*.1,4.9+i*.1)}),W/2,1490+(1-u)*520+golf(t,.3,i)*3,1,a)});
}};

// ---------- een nieuwe ronde ----------
S.ronA={d:11,f(t){const na=sn(P(t,.4,3.4)),dag=sn(P(t,6,8.4)),n=na*(1-dag),z1=io(P(t,.3,3)),z2=io(P(t,5.6,8.3)),m=P(t,1.7,7.4);
 const zonB=z1<1?[mix(98,-190,z1*.0)+0,0]:0;wereld(()=>{grond(t);legeZee();
  // het licht kleurt van avondrood naar nacht naar ochtendgoud
  const rood=env(t,.6,3.6,1.3,1.2),goud=env(t,5.7,9.6,1.5,1.8);
  meng('multiply',()=>{vol_('#ff8a5a',.75*rood);vol_('#3a4aa0',.86*n)});meng('soft-light',()=>vol_('#ffc04a',.75*goud));
  // sterren weerspiegelen in zee, golven glinsteren
  if(n>.05)for(let i=0;i<70;i++){const x=h(i)*W,y=h(i,2)*H,d=Math.hypot((x-684)/640,(y-545)/480);if(d<1.02)continue;met(()=>{c.fillStyle='#e8f0ff';c.fill(sterP(7+h(i,3)*8,4,.24))},x,y,.6+.4*golf(t,.5+h(i,4),i),0,n)}
  // ramen gaan één voor één aan, ook in de hoofdstad
  for(let i=0;i<90;i++){const aan=P(t,2+h(i)*1.7,2.4+h(i)*1.7)*(1-P(t,6.2+h(i,2)*1.6,6.7+h(i,2)*1.6));if(aan<=0)continue;let x,y;if(i<58){x=590+h(i,3)*175;y=536+h(i,4)*78}else{const w=D.wiek[i%8];x=w[0]-36+h(i,3)*52;y=w[1]+12+h(i,4)*34}gloed(x,y,17,'#ffb347',.75*aan);c.save();c.globalAlpha=aan*(.75+.25*golf(t,.6,i));c.fillStyle='#ffe7a0';c.fillRect(x-2.4,y-3.4,4.8,6.8);c.restore()}
  // schaduw van de maan glijdt over het eiland, en mist trekt langs
  if(n>.02)for(let i=0;i<9;i++){const x=((t*46+i*260)%2100)-240;donkerVlek(x,190+h(i)*760,210,'#b8c4ee',.13*n,.34)}
  // kampvuren bij alle legers
  VOLK.forEach(([p,f],i)=>{const [x,y]=LP(f),a=P(t,2.3+i*.12,2.7+i*.12)*(1-P(t,6.6+i*.1,7+i*.1));if(a>0){gloed(x-26,y+16,95*(1+.08*golf(t,2.3,i)),'#ff8a3c',.62*a);vlam(x-26,y+18,24*a,t*1.3,i)}});
  // zon zakt links in zee en komt later vol op
  const zy=mix(96,1290,inn(z1)),zx=98+Math.sin(z1*PI)*40;if(z1<1){gloed(zx,zy,330,'#ff7a3a',.55*(1-z1));prent('zon',zx,zy,mix(170,300,z1),{r:t*.2})}
  // de maan trekt in een grote boog over het bord
  if(m>0&&m<1){const a=mix(PI*1.02,-.02*PI,m),x=W/2-Math.cos(PI-a)*-760,y=700-Math.sin(a)*500,s=mix(135,270,Math.sin(m*PI));gloed(x,y,s*1.9,'#a8c8ff',.5);zacht(x,y,s*1.9,t,'#cfe0ff',7,.16);prent('maan',x,y,s,{r:mix(.3,-.3,m)});for(let i=0;i<14;i++){const u=(t*.6+h(i))%1;met(()=>{c.fillStyle='#eaf2ff';c.fill(sterP(9,4,.28))},x-u*170*Math.sign(1)+hz(i)*50,y+hz(i,2)*90+u*40,1-u,0,Math.sin(m*PI))}}
  else if(m<=0)prent('maan',1303,85,135,{a:1-P(t,1.2,1.7)});else prent('maan',1303,85,135,{a:P(t,8.8,9.8)});
 });
 // de nieuwe zon, met het nummer van de ronde erin
 if(z2>0){const terug=io(P(t,9.2,10.4)),x=mix(W/2,98,terug),y=mix(mix(1500,520,uit(z2)),96,terug),s=mix(620,170,terug);const v=1-terug;zacht(x,y,1300*v+10,t,'#ffd36b',17,.42*z2*v);gloed(x,y,s*1.35,'#ffb347',.6*v);prent('zon',x,y,s,{r:t*.12});const u=P(t,8,8.45)*(1-P(t,9.1,9.5));met(()=>{const p=new Path2D('M-250-46Q0-86 250-46L290 0L250 46Q0 6-250 46L-290 0Z');inkt(p,'#b3202e',10);inkt('M-236-32Q0-70 236-32M-236 32Q0-8 236 32',null,3.5,GOUD);schrift('Ronde 4',0,-20,78,{b:.14,k:'#fff6dc'})},x,y+250,veer(u)+.001,0,Math.min(1,u*3))}
}};

// ---------- inkomen ----------
S.inkA={d:8.4,f(t){const q=sn(P(t,.1,.7))*(1-io(P(t,7.6,8.3))),MP=[230,955],bron=[...[0,2].map((k,i)=>({x:D.kelk[k][0],y:D.kelk[k][1]-34,s:.9+i*.35,kelk:1})),...[0,2].map((k,i)=>({x:D.zeg[k][0],y:D.zeg[k][1],s:1.7+i*.35})),{x:677,y:432,s:2.45,kelk:1}],mijn=[26,25,17];
 let n=2;bron.forEach(b=>{if(t>b.s+1.15)n++});wereld(()=>{grond(t);vol('#070a22',.42*q);},[W/2,H/2,1]);
 wereld(()=>{
  [[0,'hoofdstad'],[1,'boer'],[2,'rond']].forEach(([i,k])=>{const [x,y]=D.zeg[i],b=bron[i===0?2:i===2?3:9],p=b&&t>b.s?Math.exp(-(t-b.s)*3)*Math.abs(Math.cos((t-b.s)*9))*.2:0;met(()=>zegelA(k,50,t),x,y,1+p);stuk(i===1?1:0,1565,y+13,{s:.86})});
  // kelken lopen over: een straal mana springt eruit
  bron.forEach((b,j)=>{const u=t-b.s;if(u<-.3)return;const v=P(u,-.3,0);if(b.kelk){gloed(b.x,b.y,130,MANA,.8*v*(1-P(u,.8,1.6)))}if(u>0){ring(b.x,b.y,uit(P(u,0,.6))*110,14,MANA,1-P(u,0,.6),.7);deel(t,b.s,12,i=>({x:b.x+hz(i)*16,y:b.y,vx:hz(i,2)*170,vy:-130-h(i,3)*180,g:620,r:.2+h(i,4)*.25,l:.8,s:r=>druppel(0,0,r)}));
   for(let i=0;i<14;i++){const e=P(u,i*.022,1.15+i*.022);if(e>0&&e<1){const w=sn(e),x=mix(b.x,MP[0],w),y=mix(b.y,MP[1]-60,w)-Math.sin(w*PI)*(170+j*24);if(!i){gloed(x,y,110,MANA,.7);druppel(x,y,1.9,Math.sin(w*PI)*.6+w)}else{gloed(x,y,46-i*2.4,MANA,.45);cirkel(x,y,Math.max(1,9-i*.6),i%3?MANA:'#eaffff',0)}}}}});
  // boerderijen: het graan schiet op, een schoof wordt gebonden en wordt een soldaat
  mijn.forEach((f,j)=>{const w=D.wiek[[17,18,19,20,25,26,27,28].indexOf(f)],[x,y]=LP(f),s=3.3+j*.42,u=t-s;if(u<-.4)return;const v=P(u,-.4,.1)*(1-P(u,2.6,3.2));inVeld(f,()=>{c.globalAlpha=v*.9;c.drawImage(pl('kaart'),0,0,W,H)});inkt(VP[f],null,12*v+.01);inkt(VP[f],null,5*v+.01,GOUD);prent('wiek',w[0],w[1],72*(1+.15*v),{r:t*.35+j+(u>0?14*(1-Math.exp(-u*1.2)):0)});
   for(let i=0;i<12;i++){const e=veer(P(u,.05+i*.03,.45+i*.03))*(1-P(u,.85,1.05));if(e>0){const a=i/12*TAU,gx=mix(x+Math.cos(a)*62,x,inn(P(u,.6,.95))),gy=mix(y+Math.sin(a)*26,y,inn(P(u,.6,.95)));met(()=>graan(30),gx,gy-24*e,e,golf(t,1,i)*.1)}}
   if(u>.85&&u<1.35){const e=veer(P(u,.85,1.05)),d=P(u,1.12,1.3);met(()=>{for(let i=-3;i<4;i++)met(()=>graan(38),i*6,-34,1,i*.13);inkt('M-19-24Q0-14 19-24L18-10Q0-2-18-10Z','#c2182b',4)},x,y+10-Math.sin(P(u,1,1.3)*PI)*50,e*(1-d*.6),d*TAU*.6,1-P(d,.7,1))}
   if(u>1.25){const e=P(u,1.25,1.7);gloed(x,y-20,150,'#ffe08a',.8*(1-e));stuk(0,x,y+10-Math.sin(e*PI)*60,{s:1.3*veer(P(u,1.25,1.5)),sy:1+(e>=1?Math.exp(-(u-1.7)*7)*-.2:0)});stofring(t,s+1.7,x,y+12,10,150);deel(t,s+1.25,16,i=>({x,y:y-20,vx:hz(i)*300,vy:-120-h(i,2)*230,g:520,r:9+h(i,3)*8,l:.9,s:'graan',d:6}));met(()=>{lijn('M-34 2h22M-23-9v22',GOUD,6,7);schrift('1',10,0,62,{k:GOUD})},x+58,y-50-uit(e)*46,1,0,Math.min(1,e*3)*(1-P(u,2.5,3)))}});
 },[W/2,H/2,1]);
 // je eigen kelk vangt alles op
 const pk=Math.max(0,...bron.map(b=>t>b.s+1.15?Math.exp(-(t-b.s-1.15)*6):0));met(()=>{donkerVlek(0,30,240,'#04061a',.7,.7);bekerT(2.5,n/7,t);bron.forEach(b=>deel(t,b.s+1.15,9,i=>({x:hz(i)*50,y:-84,vx:hz(i,2)*260,vy:-190-h(i,3)*190,g:900,r:.3+h(i,4)*.4,l:.7,s:r=>druppel(0,0,r)})));schrift(String(n),190,0,150,{k:'#eaffff',b:.13})},MP[0],MP[1]+(1-uit(P(t,.3,.9)))*300,1+pk*.12,0,q);
}};

// ---------- het begin van een potje ----------
const VOLG=VELD.map((v,i)=>[i,Math.hypot(v.c[0]-679,(v.c[1]-550)*1.2)]).sort((a,b)=>a[1]-b[1]);
S.staA={d:11.5,f(t){const naar=io(P(t,2.2,8));
 wereld(()=>{const i=pl('kaart');if(!i)return;
  // zee: eerst leeg perkament, dan loopt de inkt uit
  c.fillStyle='#e6d5aa';c.fillRect(-900,-400,W+1800,H+800);for(let j=0;j<70;j++)inkt(`M${h(j)*W} ${h(j,2)*H}q14-5 ${18+h(j,3)*40} 0`,null,2,'#d0bb8a');
  const zee=P(t,1.7,4.2);if(zee>0){const bl=new Path2D;for(let j=0;j<20;j++){const a=j/20*TAU,x=684+Math.cos(a)*640,y=545+Math.sin(a)*480,R=uit(P(zee,h(j)*.25,.7+h(j)*.3))*(430+h(j,2)*210);bl.moveTo(x+R,y);bl.arc(x,y,Math.max(.1,R),0,TAU)}c.save();c.clip(bl);c.drawImage(i,0,0,W,H);c.restore();
   if(zee<1){c.save();c.globalAlpha=1-P(zee,.8,1);for(let j=0;j<20;j++){const a=j/20*TAU,R=uit(P(zee,h(j)*.25,.7+h(j)*.3))*(430+h(j,2)*210);if(R>4)for(let k=0;k<3;k++){const b=h(j,k+5)*TAU,x=684+Math.cos(a)*640+Math.cos(b)*R,y=545+Math.sin(a)*480+Math.sin(b)*R;cirkel(x,y,5+h(j,k)*13,'#1d4a6e',0)}}c.restore()}}
  // onder het eiland ligt nog blank perkament tot het land omhoogkomt
  VELD.forEach((v,j)=>{c.fillStyle='#e6d5aa';c.fill(VP[j]);c.strokeStyle='#e6d5aa';c.lineWidth=7;c.stroke(VP[j])});
  // een pen trekt alle grenzen
  VOLG.slice().reverse().forEach(([f],k)=>{const u=P(t,.25+k*.045,1.35+k*.045);if(u>0){c.save();const L=900;c.setLineDash([L*u,3000]);inkt(VP[f],null,5);c.restore()}});
  // land voor land springt het in kleur omhoog
  VOLG.forEach(([f],k)=>{const s=3.1+k*.085,u=P(t,s,s+.6);if(u<=0)return;const [x,y]=VELD[f].c,o=Math.sin(Math.min(1,u*1.05)*PI)*34,e=veer(u);c.save();c.translate(x,y-o);c.scale(mix(.6,1,e),mix(.6,1,e));c.translate(-x,-y);if(o>1){c.save();c.translate(0,o);c.fillStyle=`rgba(10,8,20,${.4*P(u,.12,.35)*(1-P(u,.7,1))})`;c.fill(VP[f]);c.restore()}c.save();c.globalAlpha=P(u,0,.25);if(u<1){for(let d=Math.min(16,o*.5);d>0;d-=4){c.save();c.translate(0,d);inkt(VP[f],'#6b4630',6);c.restore()}}c.save();c.clip(VP[f]);c.drawImage(i,0,0,W,H);c.restore();if(u<1)inkt(VP[f],null,6);c.restore();c.restore();if(u>.5)stofring(t,s+.5,x,y+22,7,190,BOT,10)});
  const af=P(t,6.6,7.1);if(af>0){c.save();c.globalAlpha=af;c.drawImage(i,0,0,W,H);WIEKEN(t);c.restore()}
  // de fontein spuit aan
  if(t>6.9)deel(t,6.9,60,j=>({x:675+hz(j)*10,y:408,vx:hz(j,2)*190,vy:-380-h(j,3)*260,g:900,r:.22+h(j,4)*.34,l:1.2,na:h(j,5)*.8,s:r=>druppel(0,0,r)}));gloed(676,420,330,MANA,.6*env(t,6.9,8.6,.2,1));
  // vier legers landen, per kleur in een golf
  VOLK.forEach(([p,f,n],k)=>{const [x,y]=LP(f);for(let j=0;j<Math.max(1,n);j++){const s=7.3+p*.32+(k%2)*.14+j*.08,u=P(t,s,s+.42);if(u<=0)continue;stuk(p,x+(n?HOEK[j][0]:0),y+(n?HOEK[j][1]:0)-(1-inn(u))*420,{ruiter:!n,sch:u,sy:u<1?1.12:1-Math.exp(-(t-s-.42)*8)*.22,sx:u<1?.94:1+Math.exp(-(t-s-.42)*8)*.16});stofring(t,s+.42,x+(n?HOEK[j][0]:0),y+(n?HOEK[j][1]:0),6,130)}});
  if(t>8.6){for(const [i_,s] of [[0,8.7],[1,9]]){const [x,y]=D.zeg[i_],u=P(t,s,s+.7);if(u>0){omdraai('B',WZ[i_],x,y,50+Math.sin(u*PI)*30,u,t);if(u>=1)stofring(t,s+.7,x,y,9,130,'#ffe7a0',8)}}}
 },[mix(W/2,W/2,naar),H/2,mix(1.12,1,naar)],[env(t,3.1,6.4,.2,.4)*2.4,t]);
 const u=P(t,8.9,9.5)*(1-P(t,10.9,11.4));if(u>0){vol('#070a22',.45*u);gloed(700,500,720,'#ffd36b',.35*u);met(()=>{met(()=>kroonT(.95),0,-190);schrift('TAROT III',0,0,200,{b:.1,k:GOUD});inkt('M-330 130Q0 100 330 130',null,12);inkt('M-330 130Q0 100 330 130',null,5,GOUD)},700,560,mix(1.7,1,uit(P(t,8.9,9.35))),0,u)}
}};

// ---------- een zegel wisselt van eigenaar ----------
S.wisA={d:7,f(t){const [zx,zy]=D.zeg[2],q=io(P(t,.1,1))*(1-io(P(t,5.9,6.8))),R=62,a0=PI*1.02,rond=mix(0,TAU*1.98,t<1.2?0:Math.min(1,P(t,1.2,3.35)**1.15)),k=t-3.35,ax=zx+100,ay=zy;
 wereld(()=>{grond(t);D.zeg.slice(0,4).forEach(([x,y],i)=>{if(i===2)return;met(()=>zegelA(['hoofdstad','boer','','steden'][i],50,t),x,y);stuk([0,1,0,2][i],1565,y+13,{s:.86})});
  const nieuw=P(t,1.2,3.35),pop=k>0?Math.exp(-k*4)*Math.cos(k*16)*.16:0;
  gloed(zx,zy,240,k>0?KL[0]:KL[1],.35*q+(k>0?Math.exp(-k*2)*.6:0));met(()=>zegelA('rond',50,t),zx,zy,1+pop);
  // de rand is van gesmolten was: rood wordt blauw waar de ruiter langs rijdt
  const boogP=(a,b)=>{const p=new Path2D;p.arc(zx,zy,56,a,b);return p};if(q>0){c.save();c.globalAlpha=Math.min(1,q*2);inkt(boogP(0,TAU),null,17);inkt(boogP(0,TAU),null,11,KL[1]);const e=Math.min(TAU,Math.max(0,rond-TAU*.98+.0));if(rond>.02){inkt(boogP(a0,a0+Math.min(TAU,rond)),null,11,KL[0]);const d=a0+Math.min(TAU,rond);gloed(zx+Math.cos(a0+rond)*56,zy+Math.sin(a0+rond)*56,50,'#bfe0ff',nieuw<1?.9:0)}inkt((()=>{const p=new Path2D;p.arc(zx,zy,57,PI*1.1,PI*1.45);return p})(),null,2.6,'rgba(255,255,255,.7)');
   for(let i=0;i<7;i++){const a=.35+i*.4,l=8+h(i)*13,on=rond>((a-a0+TAU)%TAU);const x=zx+Math.cos(a)*57,y=zy+Math.sin(a)*57;lijn(`M${x} ${y}v${l*q}`,on?KL[0]:KL[1],7,4)}c.restore()}
  // het rode stuk houdt stand, tot de ruiter het van het bord rijdt
  const bang=env(t,1.4,3.3,.4,.05);if(k<0){stuk(1,ax+hz(Math.floor(t*24))*1.6*bang,ay+13,{s:.86+.3*q,r:-.12*bang,sx:t>2.1?-1:1})}else{const u=P(k,0,1.15),x=ax+u*190,y=ay+13-Math.sin(u*PI*.8)*150+u*u*260;stuk(1,x,y,{s:mix(1.16,1.7,u),r:u*9,sch:0,a:1-P(u,.85,1)});if(k<.3)klapT(t,3.35,ax-4,ay-10,GOUD,38)}
  // de blauwe ruiter
  if(t<3.35){const inr=P(t,.6,1.2),a=a0+rond,r=84,bx=zx+Math.cos(a)*r,by=zy+Math.sin(a)*r,x=t<1.2?mix(1180,bx,inr):bx,y=t<1.2?mix(zy+70,by,inr)-Math.sin(inr*PI)*34:by,ga=Math.abs(Math.sin(t*11)),links=t>1.2&&Math.sin(a)>0;if(t>.6){for(let i=1;i<14;i++){const tt=t-i*.028;if(tt<.62)break;const nq=tt<1.2?0:P(tt,1.2,3.35)**1.15*TAU*1.98,aa=a0+nq,ii=P(tt,.6,1.2),x1=tt<1.2?mix(1180,zx+Math.cos(a0)*r,ii):zx+Math.cos(aa)*r,y1=tt<1.2?mix(zy+70,zy+Math.sin(a0)*r,ii)-Math.sin(ii*PI)*34:zy+Math.sin(aa)*r;wolkje(x1+hz(i,Math.floor(t*12))*4,y1+12,8-i*.5,BOT,1-i/15,1.8)}stuk(0,x,y+16-ga*8,{ruiter:true,s:.95,sx:links?-1:1,r:Math.sin(t*11+.6)*.09*(links?-1:1)})}}
  else{const u=P(k,0,.45),e=mix(0,1,veer(u));gloed(ax,ay-10,90,'#8fc4ff',Math.exp(-k*2)*.8);stuk(0,mix(ax-22,ax,e),ay+13-Math.sin(u*PI)*22,{ruiter:true,s:mix(.95,1.12,u)*(1-P(t,5.9,6.8)*.25),r:-Math.sin(P(k,.1,.9)*PI)*.32});const v=P(k,.5,.9);if(v>0)met(()=>vlag(0,0,0,t,.78),ax-26,ay+14-(1-inn(v))*60,1,0,v)}
  if(k>0){ring(zx,zy,uit(P(k,0,.8))*190,22,'#8fc4ff',1-P(k,0,.8));vonken(t,3.35,ax-6,ay-6,30,430,['#fff','#8fc4ff',GOUD]);stofring(t,3.35,ax,ay+14,10,130)}
  // bij twee zegels lichten je andere zegels kort op, zo zie je hoever je bent
  for(const [i,s] of [[0,4.35],[2,4.6]]){const u=t-s;if(u>0&&u<1.1){const [x,y]=D.zeg[i];ring(x,y,50+uit(P(u,0,1))*34,10,GOUD,1-P(u,0,1));met(()=>kroonT(.24),x,y-58-uit(P(u,0,.4))*18,veer(P(u,0,.35))+.001,0,1-P(u,.8,1.1))}}
 },[mix(W/2,1400,q),mix(H/2,zy+20,q),1+q*1.75],[k>0?Math.exp(-k*6)*13:0,t])}};

// ===== s6.js
// ---------- kaarten slepen in plaats van knoppen ----------
const laarsI=s=>met(()=>{inkt('M-16-44H12V-2Q34 2 38 18V32H-18Q-20-4-16-44Z','#a8623a',5);inkt('M-20 30H40V40H-20Z','#4a2a1c',5);inkt('M-20-46H16V-30H-20Z','#d99a5a',5);inkt('M4-8l12-3M4 2l14-2',null,3.4)},0,0,s);
const zwaardI=s=>met(()=>{for(const z of [-1,1])met(()=>{inkt('M-6 18L-6-38L0-50L6-38L6 18Z','#e9eef5',5);inkt('M-18 16H18V25H-18Z',GOUD,5);inkt('M-5 25H5V44H-5Z','#6e1218',5)},0,0,1,z*.7)},0,0,s);
const kaartI=s=>met(()=>{inkt(rrect(-26,-42,52,84,6),BOT,5);inkt(rrect(-19,-35,38,70,3),'#16275a',3);met(()=>inkt(sterP(15,8,.45),GOUD,3),0,0)},0,0,s);
const ZONE=[{n:'Aanvallen',x:150,y:440,b:236,g:700,k:'#a3172a',i:zwaardI},{n:'Kaart spelen',x:W/2,y:400,b:1010,g:690,k:'#c98a1e',i:kaartI},{n:'Bewegen',x:W-150,y:440,b:236,g:700,k:'#2f6b4a',i:laarsI}];
S.slpA={d:13.6,f(t){
 const beurt=[[.5,1,4.4,'k6-1',2],[4.9,0,8.4,'k7-1',3],[9,2,12.4,'k5-1',1]]; // begin, zone, eind, kaart, plek in de hand
 const nu=beurt.find(([a,z,e])=>t>=a&&t<e),HK=['k11-1','k5-1','k6-1','k7-1','k9-1'],weg=beurt.filter(([a,z,e])=>t>=a).map(b=>b[4]);
 let px=1250,py=900,mee=null,over=-1,u_=0;
 if(nu){const [a,z,e,k,pl_]=nu,Z=ZONE[z],hx=W/2+(pl_-2)*128,hy=985,g=io(P(t,a,a+.4)),s=io(P(t,a+.55,a+1.75)),Zx=Z.x,Zy=Z.y+40;px=mix(mix(px,hx,g),Zx,s);py=mix(mix(py,hy,g),Zy,s)-Math.sin(s*PI)*50;mee={k,z,s,g,los:t-(a+2.2),e,hx,hy};over=s>.72?z:-1;u_=P(t,a+.45,a+.7)*(1-P(t,a+2.15,a+2.4));const na=io(P(t,a+2.5,a+3.3));px=mix(px,1250,na);py=mix(py,900,na)}
 wereld(()=>{grond(t,[22]);if(!nu||nu[1]!==2||t<11.5)groep(0,...LP(22),3);
  // wat er gebeurt na het loslaten
  if(mee&&mee.los>0){const l=mee.los;if(mee.z===1)[26,25].forEach((f,i)=>{const s=.55+i*.2,v=P(l,s,s+.5);if(v>0){const [x,y]=LP(f);gloed(x,y-20,150,GOUD,(1-v)*.8);stuk(0,x,y+10-(1-stuit(v))*170);}inkt(VP[f],null,9*P(l,.4,.6)*(1-P(l,1.6,2))+.01,GOUD)});
   if(mee.z===0){const v=P(l,.4,1.3);[10].forEach(f=>{doemrand(f,t,P(l,.3,.6)*(1-P(l,1.7,2)))});if(v>0&&v<1){const [x,y]=[mix(684,520,io(v)),mix(833,790,io(v))-Math.sin(v*PI)*60];stuk(0,x,y,{r:-Math.sin(v*PI)*.3})}if(l>1.25)klapT(l,1.25,530,770)}
  }
  if(nu&&nu[1]===2&&t>=11.5)mars(0,boog(LP(22).map((v,i)=>v+[12,10][i]),[985,742],-.2),t,11.55,1.3,3);if(!nu&&t>=12.4)groep(0,973,732,3)
 });
 // vlakken om in los te laten: alleen zichtbaar zolang je een kaart vasthoudt
 if(u_>0){vol('#070a22',.36*u_);ZONE.forEach((Z,i)=>{const o=over===i?1:0,g=Z.g*(1+o*.02),b=Z.b*(1+o*(i===1?.015:.08));met(()=>{const p=rrect(-b/2,-g/2,b,g,34);c.save();c.globalAlpha*=o?.62:.3;c.fillStyle=Z.k;c.fill(p);c.restore();c.save();c.setLineDash(o?[]:[34,24]);c.lineDashOffset=-t*46;inkt(p,null,o?18:13);inkt(p,null,o?9:6,o?'#fff6dc':'rgba(255,246,220,.85)');c.restore();met(()=>Z.i(i===1?2.1:1.7),0,i===1?-g/2+120:-150,1+o*(.14+.04*golf(t,1.6)),o*golf(t,1.2)*.04);schrift(Z.n,0,i===1?-g/2+250:-30,i===1?66:46,{b:.15})},Z.x,Z.y,1,0,u_)})}
 // je hand
 HK.forEach((k,i)=>{if(weg.includes(i)&&!(mee&&mee.k===k&&mee.s<=0))return;const vr=weg.length,r=(i-2)*.08,op=mee&&mee.k===k?mee.g*46:0;kaart(k,W/2+(i-2)*128,1060+Math.abs(i-2)*13-op,186,{r})});
 // de kaart die je vasthoudt hangt scheef aan je vinger
 if(mee&&mee.s>0){const l=mee.los,Z=ZONE[mee.z];if(l<=0){const vx=(io(P(t,nu[0]+.58,nu[0]+1.78))-io(P(t,nu[0]+.5,nu[0]+1.7)))*4;gloed(px,py,260,GOUD,.25);kaart(mee.k,px,py,mix(186,over===1?270:210,P(mee.s,.6,1)),{r:kl(vx*(Z.x-mee.hx)/500,-.35,.35)})}
  else if(mee.z===1){const v=P(l,0,.5);ring(px*0+Z.x,Z.y+40,uit(P(l,0,.7))*620,50,GOUD,1-P(l,0,.7));if(l<1.1)kaart(mee.k,Z.x,Z.y+40-uit(v)*40,270+uit(v)*70,{glim:P(l,.05,.5),a:1-P(l,.6,1.1)})}
  else{const v=P(l,0,.8),x=Z.x,y=Z.y+40;ring(x,y,uit(P(l,0,.6))*330,34,mee.z?'#8fe0a8':'#ff7a5a',1-P(l,0,.6));if(v<1){kaart(mee.k,x,y+inn(v)*30,mix(210,30,inn(v)),{r:inn(v)*(mee.z?.5:-.5),a:1-P(v,.75,1)})}met(()=>Z.i(3),x,y,veer(P(l,.3,.7))*(1-P(l,1.3,1.7))+.001,0)}}
 // het kleine knopje om te passen, uit de weg in de hoek
 met(()=>{cirkel(3,6,41,'rgba(8,6,16,.5)',0);cirkel(0,0,40,'#ecdcb2',6);met(()=>{lijn('M-12 26V-24','#8a5a33',4,4);const w=golf(t,1)*3;inkt(`M-10-24Q4-32 14-24T32-24V${2+w}Q20 8 10 0T-10 2Z`,'#fff',4)},-4,0,.85);schrift('Passen',0,58,24,{b:.18})},1555,978,1);
 // de vinger
 const vast=mee&&mee.s>0&&mee.los<0||mee&&t>nu[0]+.42&&mee.los<0;wijzer(px+26,py+30,vast?1.15:1.3);
}};

// ---------- afleggen om te bewegen: de kaart gaat op de stapel, de laars springt naar je leger ----------
S.aflB={d:6.4,f(t){const A=LP(22),pad=[...boog([A[0]+12,A[1]+10],[752,690],-.1),...boog([752,690],[985,742],.16)],T0=2,Tm=2.6,u=P(t,T0+.2,T0+Tm),over=Math.round(10*(1-u)),weg=io(P(t,.55,1.15)),z=io(P(t,1.1,1.9))*(1-io(P(t,5.3,6.1)));
 const St=[1335,985],cam=[mix(W/2,845,z),mix(H/2,740,z),1+.55*z];
 wereld(()=>{grond(t,[22]);if(t<T0)groep(0,...A,3);else mars(0,pad,t,T0,Tm,3,{gang:3.4,spoor:false});
  // de laars met het getal gaat met de voorste mee en telt af
  const sp=io(P(t,1.05,1.6)),[lx,ly]=t<T0?[A[0],A[1]]:langs(pad,io(P(t,T0,T0+Tm)));if(sp>0&&t<5.2){const x=mix(St[0],lx,sp),y=mix(St[1]-90,ly-150,sp)-Math.sin(sp*PI)*190,uitd=P(t,4.75,5.15),stp=Math.exp(-((u*10)%1)*4)*(u>0&&u<1?1:0);met(()=>{inkt(new Path2D('M-84-36H84V36H16L0 58L-16 36H-84Z'),'#f6ecd2',6);met(()=>laarsI(.62),-40,0,1,-stp*.35);schrift(String(over),32,4,60,{k:INK,b:0})},x,y,mix(.5,1,sp)*(1-uitd),0)}
 },cam);
 const zicht=1-z;if(t<1.6){const op=uit(P(t,0,.4)),x=mix(817,St[0],weg),y=mix(mix(1130,860,op),St[1],weg)-Math.sin(weg*PI)*120;met(()=>{kaart('k9-1',St[0]-6,St[1]+4,120,{r:-.12});kaart('k6-1',St[0]+3,St[1],120,{r:.07});kaart('k5-1',x,y,mix(250,120,weg),{r:mix(0,-.05,weg)+Math.sin(weg*PI)*.35,glim:P(t,.3,.6)})},0,0,1,0,1-P(t,1.2,1.6));stofring(t,1.15,St[0],St[1]+80,9,120,'#cdb894',8)}
}};

// ---------- De Heer: drie korte versies ----------
const heerVeld=(t,f)=>{const z=io(P(t,0,.45))*(1-io(P(t,2.9,3.5)));return[mix(W/2,592,z),mix(H/2,775,z),1+.85*z]};
const HP=[590,800];
// A: twee zwaarden slaan tegen elkaar op de grens
S.heB={d:3.6,f(t){const k=t-.85,sl=inn(P(t,.45,.85)),kl_=k>0?Math.exp(-k*5):0,A=LP(22),T=LP(10),kn=uit(P(t,2.2,2.6)),s=mix(1.25,.5,kn);wereld(()=>{grond(t,[22,10]);for(const f of [22,10])inkt(VP[f],null,10*P(k,0,.15)*(1-P(t,2.9,3.4))+.01,'#ff5a3a');for(let i=0;i<3;i++){stuk(0,A[0]+HOEK[i][0]-kl_*14,A[1]+HOEK[i][1],{r:kl_*.25});stuk(1,T[0]+HOEK[i][0]+kl_*14,T[1]+HOEK[i][1],{r:-kl_*.25})}
  const a=P(t,.2,.45)*(1-P(t,3,3.4));[[-1,KL[1]],[1,KL[0]]].forEach(([q,kk])=>met(()=>{inkt('M-13 0L-11-190L0-222L11-190L13 0Z','#e4e9f2',7);inkt('M1 0V-218L11-190L13 0Z','#aeb6cc',0);inkt('M-13 0L-11-190L0-222L11-190L13 0Z',null,6);inkt('M-48-4Q0 12 48-4L46 14Q0 28-46 14Z',GOUD,6);inkt(rrect(-10,16,20,58,6),kk,6);cirkel(0,84,14,GOUD,6)},HP[0]+q*mix(210,62,sl)*s,HP[1]+60*s-kl_*10,s,q*mix(1.1,-.62,sl)+q*kl_*Math.sin(k*40)*.1,a));
  if(k>0){ring(HP[0],HP[1]-40,uit(P(k,0,.5))*330,46,'#fff1c0',1-P(k,0,.5));klapT(t,.85,HP[0],HP[1]-60,'#fff1c0',95)}vonken(t,.85,HP[0],HP[1]-50,46,800);
 },heerVeld(t),[kl_*18,t]);if(k>0&&k<.05)vol('#fff6dc',.6)}};
// B: de Heer rijdt zelf voorop en laat zijn paard steigeren
S.heC={d:3.6,f(t){const A=LP(22),T=LP(10),rit=uit(P(t,.15,.85)),st=Math.sin(P(t,.85,1.5)*PI),k=t-1.5,kl_=k>0?Math.exp(-k*5):0,sch=P(t,1,1.4)*(1-P(t,2.9,3.4));wereld(()=>{grond(t,[22,10]);for(let i=0;i<3;i++){stuk(1,T[0]+HOEK[i][0]-kl_*8,T[1]+HOEK[i][1]-kl_*10*(i+1),{r:-st*.12});stuk(0,A[0]+HOEK[i][0]+22,A[1]+HOEK[i][1]-Math.abs(Math.sin(P(t,1,2.2)*PI*3))*18,{})}
  const x=mix(1150,A[0]-52,rit),y=A[1]+26-(rit<1?Math.abs(Math.sin(t*17))*18:0);gloed(x,y-60,210,'#ffd36b',.55*sch);met(()=>{vlag(0,-34,-70,t*2,2.1);met(()=>stuk(0,0,0,{ruiter:true,s:2.1,sx:-1}),0,0);met(()=>inkt('M-20 0L-24-26L-10-13L0-32L10-13L24-26L20 0Z',GOUD,4.5),8,-158,1.1*veer(P(t,1.05,1.4))+.01,-.05)},x,y,1,st*.42);
  if(k>0)ring(x-40,y,uit(P(k,0,.5))*260,34,'#ffe7a0',1-P(k,0,.5),.6);stofring(t,1.5,x-30,y,13,220,'#d8c39a',12);
  deel(t,.15,14,i=>({x:mix(1150,A[0],i/14),y:A[1]+34,vx:hz(i)*60,vy:-60,r:9,l:.5,na:i*.045,s:'stof',k:'#d8c39a'}))
 },heerVeld(t),[kl_*13,t])}};
// C: speren schieten uit de grond en sluiten de twee gebieden af
S.heD={d:3.6,f(t){const A=LP(22),T=LP(10),k=t-1,kl_=k>0?Math.exp(-k*6):0;wereld(()=>{grond(t,[22,10]);const P_=RINGV.map((p,i)=>[p[0],p[1],i]).filter((p,i)=>i%2===0).sort((a,b)=>a[1]-b[1]);const speer=([x,y,i])=>{const af=Math.min(i,60-i)/30,u=P(t,.45+af*.45,.62+af*.45)*(1-inn(P(t,2.8+h(i)*.15,3.1+h(i)*.15)));if(u<=0)return;const H_=92*veer(u);met(()=>{c.save();c.beginPath();c.rect(-60,-200,120,200);c.clip();met(()=>{inkt(rrect(-4.5,-92,9,100,2),'#8a5a33',5);inkt('M-11-88L0-128L11-88L0-78Z','#e4e9f2',5);inkt('M-9-72H9V-62H-9Z',i%4?'#a3172a':'#2f5fae',3.5)},0,92-H_);c.restore();inkt('M-13 2Q0-9 13 2Q0 7-13 2Z','#6b4a2e',3.5)},x,y,1,hz(i)*.16)};
  P_.filter(p=>p[1]<=RINGY).forEach(speer);for(let i=0;i<3;i++){const sp=k>0?Math.abs(Math.sin(P(k,0,.4)*PI))*20:0;stuk(0,A[0]+HOEK[i][0],A[1]+HOEK[i][1]-sp);stuk(1,T[0]+HOEK[i][0],T[1]+HOEK[i][1]-sp)}P_.filter(p=>p[1]>RINGY).forEach(speer);
  P_.forEach(([x,y,i])=>{if(i%6===0)stofring(t,.5+Math.min(i,60-i)/30*.45,x,y,5,90,'#cdb894',8)});
 },heerVeld(t),[env(t,.45,1.1,.1,.2)*7+kl_*8,t])}};

// ---------- mana op een vaste plek: de fles op de wolk linksonder ----------
const manaPlek=(t,peil,pk,getal)=>{
 // het takje van het bord maakt plaats: een stuk zee eroverheen, daarna de wolk van het bord zelf terug
 const i=pl('kaart');if(i){const k=i.width/W;c.save();c.beginPath();c.rect(42,905,120,112);c.clip();c.drawImage(i,168*k,957*k,60*k,103*k,42,905,61,115);c.translate(204,0);c.scale(-1,1);c.drawImage(i,168*k,957*k,60*k,103*k,42,905,61,115);c.restore();}
 for(let j=0;j<9;j++){const a=-PI*(.24+.52*j/8),l=80+(j%2)*13+golf(t,.25,j)*3;c.save();c.setLineDash([7,5]);lijn(`M${97+Math.cos(a)*76} ${934+Math.sin(a)*76}L${97+Math.cos(a)*(l+18)} ${934+Math.sin(a)*(l+18)}`,pk>.3?'#dff8f8':'#0f1a2c',2.6,0);c.restore()}
 met(()=>{const bol=new Path2D('M-15-78V-52Q-54-40-54 4Q-54 54 0 54Q54 54 54 4Q54-40 15-52V-78Z');gloed(0,4,105,MANA,.28+pk*.4);inkt(bol,'#1c3a55',0);c.save();c.clip(bol);const lv=mix(50,-46,kl(peil/8)),gp=[];for(let q=0;q<=20;q++){const x=-58+q*5.8;gp.push([x,lv+Math.sin(x*.07+t*3)*(1.8+pk*7)+Math.sin(x*.13-t*4)*(1+pk*4)])}
  c.fillStyle='#4fc0cf';c.fill(veelh([[-60,60],...gp,[60,60]]));c.fillStyle='#2b8aa6';c.fill(new Path2D('M-60 0Q-46 46 6 44Q44 42 58-6V60H-60Z'));
  // arcering met de pen, zoals op het bord
  for(let q=0;q<9;q++){const y=-20+q*8.5;if(y>lv+5)inkt(`M${52-Math.abs(q-3)*2} ${y}q-10 5-${17+q%3*5} 5`,null,1.8)}for(let q=0;q<5;q++){const u=(t*.22+h(q))%1,y=mix(48,lv+4,u);cirkel(hz(q,2)*34,y,2+h(q,3)*2.4,null,1.5,'#dff8f8')}
  inkt(vloei(gp,false),null,5.5);inkt(vloei(gp,false),null,2.4,'#dff8f8');c.restore();inkt(bol,null,5.5);inkt('M-43 0Q-41-25-22-37',null,4.5,'#f6ecd2');inkt('M-44 13v8',null,4.5,'#f6ecd2');
  inkt('M-23-88H23V-76H-23Z','#d8a534',4.5);inkt('M-19-58Q0-50 19-58L18-47Q0-39-18-47Z','#d8a534',4);for(let q=-2;q<3;q++)inkt(`M${q*6}-87v8`,null,1.6);
  schrift(String(getal),0,8,58*(1+pk*.22),{b:.2,k:'#fff8e2'})},97,960,1+pk*.05,golf(t,3)*pk*.05);
 if(i){const k=i.width/W,w=new Path2D('M46 1040Q45 1018 63 1014Q64 998 82 999L88 1019L108 1019L110 998Q112 996 128 997Q148 1000 145 1022Q156 1036 147 1051Q148 1066 128 1064Q100 1072 84 1062Q64 1069 60 1056Q46 1052 46 1040Z');c.save();c.clip(w);c.drawImage(i,40*k,985*k,125*k,90*k,40,985,125,90);c.restore()}
};
const druppelS=(x,y,s,r=0)=>{gloed(x,y,46*s,MANA,.65);met(()=>{inkt('M0-20Q15-2 15 8A15 15 0 0 1-15 8Q-15-2 0-20Z','#6fd6e2',4);inkt('M-7 6Q-6 13 0 15',null,3,'#fff')},x,y,s,r)};
S.maD={d:7.6,f(t){const er=[.8,1.05,1.3],V=.75,bet=[4.1,4.35],B_=[...BRON_];let n=3,pe=3,pk=0;er.forEach(s=>{if(t>s+V){n++;pk=Math.max(pk,Math.exp(-(t-s-V)*4))}pe+=uit(P(t,s+V,s+V+.4))});bet.forEach(s=>{if(t>s){n--;pk=Math.max(pk,Math.exp(-(t-s)*4))}pe-=uit(P(t,s,s+.4))});
 const z=io(P(t,2,2.7))*(1-io(P(t,6.4,7.2)))*0;wereld(()=>{bodem(t);manaPlek(t,pe,pk,n);
  B_.forEach(([x,y],i)=>gloed(x,y,120*env(t,er[i]-.4,er[i]+.4,.3,.4)+.1,MANA,.8));
  er.forEach((s,i)=>{const u=P(t,s,s+V);if(u>0&&u<1)for(let j=3;j>=0;j--){const w=inn(Math.max(0,u-j*.035)),[x,y]=B_[i];druppelS(mix(x,97,w),mix(y,862,w)-Math.sin(w*PI)*150,(1.25-j*.25),0)}ring(97,868,uit(P(t,s+V,s+V+.45))*90,16,MANA,1-P(t,s+V,s+V+.45))});
  // een kaart in het midden kost twee mana: de druppels vullen de open plekken op de kaart
  const op=uit(P(t,2.9,3.5)),ok=P(t,5.15,5.5),w_=inn(P(t,5.9,6.5));if(op>0&&w_<1){const x=817,y=mix(1400,500,op)-w_*1100;if(ok>0)gloed(x,y,430,MANA,.5*ok);kaart('k3-1',x,y,300,{r:golf(t,.3)*.012,glim:P(t,5.1,5.7)});
   [0,1].forEach(j=>{const px=x-45+j*90,py=y-310;met(()=>{cirkel(0,0,34,'#16243f',5);cirkel(0,0,28,null,2.5,'#d8a534');if(t>bet[j]+.75)druppelS(0,2,1.15*veer(P(t,bet[j]+.75,bet[j]+1.05)));else inkt('M0-20Q15-2 15 8A15 15 0 0 1-15 8Q-15-2 0-20Z',null,3,'#6fd6e2')},px,py,1)});
   bet.forEach((s,j)=>{const u=P(t,s,s+.75);if(u>0&&u<1)for(let q=3;q>=0;q--){const w=io(Math.max(0,u-q*.035));druppelS(mix(97,x-45+j*90,w),mix(862,y-310,w)-Math.sin(w*PI)*130,1.25-q*.25)}})}
 })}};

// ---------- beurtvolgorde uit ronde 1: portretten bovenaan, wie klaar is springt naar achteren ----------
// Het kopje van ronde 1: een doodshoofd in een kap in de kleur van de speler
const DOODP=Object.fromEntries(Object.entries({kap:'M-40 44Q-46-6-28-30Q-14-46 4-46Q30-42 36-10Q42 20 40 44Q0 56-40 44Z',gat:'M-26 34Q-32-4-18-22Q0-34 18-22Q32-4 26 34Q0 44-26 34Z',hoofd:'M-20-2Q-20-23 0-23Q20-23 20-2Q20 8 14 12L11 20H-11L-14 12Q-20 8-20-2Z',kaak:'M-10 19H10L8 30Q0 34-8 30Z',neus:'M0 4L-3 10H3Z'}).map(([k,v])=>[k,new Path2D(v)]));
// stemming: oog breed, oog hoog, wenkbrauw omhoog, wenkbrauw schuin, kaak open
const STEMD={rust:[1,1,0,0,0],blij:[1.05,.72,-3,-.18,4],boos:[1,.8,2,.42,1],bang:[1.2,1.25,-4,-.4,5],sluw:[1,.6,1,.16,0],verrast:[1.25,1.3,-5,0,7]};
const portret=(j,x,y,s,nu,t,st='rust',kx=0,ky=0)=>{const [ob,oh,wy,ws,ka]=STEMD[st],knip=Math.sin(t*1.3+j*2)>.985?.1:1;if(nu)gloed(x,y,170*s,KL[j],.45);met(()=>{cirkel(3,6,50,'rgba(8,6,16,.5)',0);cirkel(0,0,46,DK[j],4);if(st==='boos')gloed(0,0,46,'#ff5a2a',.5);cirkel(0,0,44,null,4,'#e2b33c');
 met(()=>{inkt(DOODP.kap,KL[j],4);inkt(DOODP.gat,INK,0);met(()=>{inkt(DOODP.kaak,'#f4ead0',3);inkt('M-4 20v6M0 20v7M4 20v6',null,2)},0,ka);inkt(DOODP.hoofd,'#f4ead0',3);inkt('M-6 20v-5M-2 20v-6M2 20v-6M6 20v-5',null,2);inkt(DOODP.neus,INK,0);
  for(const q of [-1,1]){c.fillStyle=INK;c.beginPath();c.ellipse(q*9,-3,6.5*ob,7*oh*knip,0,0,TAU);c.fill();if(knip===1){gloed(q*9+kx*3,-3+ky*2.6,9,'#ffe27a',.5);cirkel(q*9+kx*3,-3+ky*2.6,2.7,'#ffe27a',0)}met(()=>inkt('M-7 0H7',null,4),q*9,-12+wy,1,q*ws)}
 },0,golf(t,.45,j)*1.2,1,golf(t,.24,j*2)*.04);
 if(nu)met(()=>{cirkel(0,0,57,null,9);cirkel(0,0,57,null,5,'#ffe27a')},0,0,1+.02*golf(t,.9))},x,y,s*1.72)};
S.poD={d:9,f(t){const T=[1.6,3.4,5.2,7],PX=[545,745,905,1065],PS=[1.02,.7,.7,.7],Y=128;let n=0,v=0;T.forEach((s,i)=>{if(t>=s){n=i;v=P(t,s,s+.65)}if(t>=s+.65){n=i+1;v=0}});
 wereld(()=>{bodem(t);const p=n%4;for(const f of [[22,21],[10,11],[24,16],[23,15]][p])inkt(VP[f],null,8,KL[p])});
 [1,2,3,0].map(q=>{const j=(n+q)%4;let x,y=Y,s,r=0;if(q===0){x=mix(PX[0],PX[3],io(v));y=Y+Math.sin(v*PI)*135;s=mix(PS[0],PS[3],v)*(1+Math.sin(v*PI)*.18)}else{const e=io(P(v,.12*q,.6+.12*q));x=mix(PX[q],PX[q-1],e);s=mix(PS[q],PS[q-1],e);y=Y-Math.abs(Math.sin(e*PI))*16}
  const nu=q===0&&v<.1||q===1&&v>.85,em=nu?[[0,'rust'],[T[n]-1.1,'blij'],[T[n]-.35,'sluw']]:[[0,'rust'],[T[Math.max(0,n-1)],'rust']];portret(j,x,y,s,nu,t,nu?(t>T[n]-1.1?'blij':'rust'):v>0?'verrast':j%2?'rust':'sluw',nu?golf(t,.3)*.8:-1,nu?.7:.1)});
}};

// ---------- de zegeltoren van PixelLab ----------
S.stD={d:10,f(t){const {r,q,T}=rondeT(t);const TX=1386,TY=20,TB=230,TH=1050,Yz=i=>D.zeg[i][1];
 wereld(()=>{tekenBord();WIEKEN(t);bezet();const dk=pl('toren-donker'),li=pl('toren-licht');
 // schaduw van de toren op de zee
 const g=c.createLinearGradient(TX-34,0,TX,0);g.addColorStop(0,'rgba(12,8,24,0)');g.addColorStop(1,'rgba(12,8,24,.5)');c.fillStyle=g;c.fillRect(TX-34,TY,34,TH);
 if(dk)c.drawImage(dk,TX,TY,TB,TH);
 D.zeg.forEach(([x,y],i)=>{const s=i<2?-9:i-2<3?T[i-2]+.45:99,u=P(t,s,s+.7);if(u<=0)return;const y0=i?(Yz(i-1)+y)/2:TY,y1=i<5?(y+Yz(i+1))/2:TY+TH,k=li?li.height/TH:1,fl=u<1?u*(.7+.3*Math.abs(Math.sin(t*31))):.93+.07*golf(t,1.7,i);
  if(li){c.save();c.globalAlpha=Math.min(1,fl);c.drawImage(li,0,(y0-TY)*k,li.width,(y1-y0)*k,TX,y0,TB,y1-y0);c.restore()}
  gloed(x,y,150,'#ffb04a',(i===r?.42+.08*golf(t,.6):.16)*u+env(t,s,s+.9,.15,.6)*.6);if(s>0)vonken(t,s+.1,x,y,26,330);
  // het cijfer van de ronde staat onder de kleine nis in de steen
  if(i)met(()=>schrift(ROM[i],0,0,34,{k:i===r?'#ffe7a0':'#f6ecd2',b:.2}),1566,y+50,i===r?1.15+.05*golf(t,.7):.9);
  if(i<2||t>T[i-2]+1.9)stuk(EIG[i],1565,y+12,{s:.8});
 });
 zegelsOp('B',t,T);
 },strookCam(t,10))}};

// ===== s7.js
// Beeld van PixelLab: kelken, manadruppel, ramen, vaandels en handen. Hier alleen de beweging.
// ---------- het bord voor op het scherm: perkament met de zegels rechts, geen provinciekaart meer ----------
const bordN=()=>{};

// ---------- mana ----------
// waar de vloeistof zit in het beeld van 680 breed: [boven, onder, midden x]
const KELK={kelkD:[90,274,340],kelkA:[70,292,340],kelkB:[90,274,340],kelkC:[128,290,340]};
const hulpW=doekje(680,680);
const vloeistof=(k,t,peil,ruw)=>{const m=pl(k+'-m'),w=pl('water');if(!m||!w)return null;const x=hulpW.getContext('2d'),[b,o]=KELK[k],y=mix(o+8,b+4,kl(peil)),h2=o-b+60;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,680,680);
 const golfje=q=>y+Math.sin(q*.028+t*3.1)*(3+ruw*15)+Math.sin(q*.061-t*4.3)*(2+ruw*8);x.save();x.beginPath();x.moveTo(140,700);for(let q=140;q<=540;q+=10)x.lineTo(q,golfje(q));x.lineTo(540,700);x.closePath();x.clip();
 const dx=Math.sin(t*.7)*22;x.drawImage(w,150+dx,b-30+Math.sin(t*.9)*10,380,Math.max(300,h2+60));const g=x.createLinearGradient(0,y,0,y+70);g.addColorStop(0,'rgba(210,255,250,.6)');g.addColorStop(1,'rgba(210,255,250,0)');x.fillStyle=g;x.fillRect(130,y-30,420,110);x.restore();
 x.lineJoin='round';for(const [l,kk] of [[13,INK],[5.5,'#e8fffb']]){x.beginPath();for(let q=140;q<=540;q+=10)q===140?x.moveTo(q,golfje(q)):x.lineTo(q,golfje(q));x.lineWidth=l;x.strokeStyle=kk;x.stroke()}
 x.globalCompositeOperation='destination-in';x.drawImage(m,0,0,680,m.height);return hulpW};
const kelk=(k,t,x,y,b,peil,ruw,n,r=0)=>{const i=pl(k);if(!i)return;const s=b/680,hh=i.height,[bo,on]=KELK[k];met(()=>{c.translate(0,-hh/2);if(k==='kelkD'&&!r)for(let j=0;j<2;j++){const u=golf(t,.35,j)*8,w=190+j*46;lijn2(`M${-w+u} ${628+j*20}q${w*.16}-11 ${w*.33} 0t${w*.33} 0t${w*.33} 0t${w*.33} 0t${w*.33} 0t${w*.33} 0`,j?'rgba(160,200,224,.55)':'rgba(190,222,240,.85)',4)}
  gloed(0,(bo+on)/2,250,MANA,.2+ruw*.5);const v=vloeistof(k,t,peil,ruw);if('kelkB kelkD'.includes(k))met(()=>cirkel(0,181,92,'#12263f',0));if(!'kelkB kelkD'.includes(k))c.drawImage(i,-340,0);if(v)c.drawImage(v,-340,0);if('kelkB kelkD'.includes(k))c.drawImage(i,-340,0);
  schrift(String(n),0,(bo+on)/2+(k==='kelkC'?10:14),k==='kelkA'?120:'kelkB kelkD'.includes(k)?104:84,{b:.2,k:'#fffbe8'})},x,y,s,r)};
const mDrup=(x,y,s,a=1,r=0)=>{gloed(x,y,54*s,MANA,.6*a);prent('druppel',x,y,52*s,{a,r})};
const KP={kelkD:[1279,966,206],kelkA:[1279,964,212],kelkB:[1277,962,216],kelkC:[1279,962,218]};
// inkomen: drie druppels van de kelken op het bord, daarna een kaart die er twee kost
const manaScene=k=>({d:8.4,f(t){const er=[1.5,1.85,2.2],V=.8,bet=[5,5.3],[kx,ky,kb]=KP[k],mond=ky-kb*.5+10;let n=3,pe=3,ruw=0;er.forEach(s=>{if(t>s+V){n++;ruw=Math.max(ruw,Math.exp(-(t-s-V)*2.6))}pe+=veer(P(t,s+V,s+V+.6))});bet.forEach(s=>{if(t>s){n--;ruw=Math.max(ruw,.8*Math.exp(-(t-s)*2.6))}pe-=uit(P(t,s,s+.45))});
 const z=io(P(t,.1,.9))*(1-io(P(t,3.5,4.3))),z1=sn(P(t,.1,.9)),pr=k==='kelkC'?ruw:0;
 // de hand van kelk B schenkt echt: hij kantelt naar de kaart toe
 const kan='kelkB kelkD'.includes(k)?-.34*env(t,4.75,6,.3,.45):Math.sin(t*9)*ruw*.03;
 wereld(()=>{bordN(t);const bob='kelkB kelkD'.includes(k)?golf(t,.22)*4-env(t,4.7,6.1,.3,.4)*22:0;
  if(k==='kelkC')for(let q=0;q<2;q++)for(let j=0;j<7;j++){const u=(t*1.4+j/7)%1,zz=q?1:-1;if(pr>.15)mDrup(kx+zz*(16+u*58),mond+26-Math.sin(u*PI)*70+u*46,.42*pr,1-u*.5)}
  kelk(k,t,kx,ky+bob,kb,pe/8,ruw,n,kan);
  er.forEach((s,i)=>{const [bx,by]=[BRON_[0],BRON_[1],BRON_[2]][i];gloed(bx,by-10,130*env(t,s-.6,s+.4,.35,.4)+.1,MANA,.8);const op=veer(P(t,s-.45,s)),u=P(t,s,s+V);if(t>s-.45&&u<1){const w=inn(u),x=mix(bx,kx,w),y=mix(by-44*op,mond+16,w)-Math.sin(w*PI)*95;for(let j=3;j>0;j--){const w2=inn(Math.max(0,u-j*.05));if(u>0)mDrup(mix(bx,kx,w2),mix(by-44,mond+16,w2)-Math.sin(w2*PI)*95,.7-j*.13,.5)}mDrup(x,y,1.05*op)}
   ring(kx,mond+40,uit(P(t,s+V,s+V+.45))*90,16,'#c8fffa',1-P(t,s+V,s+V+.45),.6);deel(t,s+V,9,j=>({x:kx+hz(j,i)*30,y:mond+22,vx:hz(j,2)*190,vy:-120-h(j,3)*150,g:760,l:.55,r:.2+h(j,5)*.22,s:r=>prent('druppel',0,0,60*r)}))});
  const op=uit(P(t,4.1,4.7)),weg=inn(P(t,6.9,7.6));if(op>0&&weg<1){const x=760,y=mix(1420,560,op)-weg*1200,ok=P(t,6.05,6.4);if(ok>0)gloed(x,y,460,MANA,.5*ok);kaart('k3-1',x,y,300,{r:golf(t,.3)*.012,glim:P(t,6.05,6.65)});
   [0,1].forEach(j=>{const px=x-46+j*92,py=y-312;cirkel(px+2,py+4,38,'rgba(8,6,16,.45)',0);cirkel(px,py,36,'#16243f',5);cirkel(px,py,30,null,3,'#d8a534');prent('druppel',px,py-2,44,{a:.25,f:'grayscale(1)'});const v=P(t,bet[j]+.78,bet[j]+1.05);if(v>0){mDrup(px,py-2,.92*veer(v));ring(px,py,uit(P(t,bet[j]+.78,bet[j]+1.2))*80,12,'#c8fffa',1-P(t,bet[j]+.78,bet[j]+1.2))}});
   bet.forEach((s,j)=>{for(let q=0;q<('kelkB kelkD'.includes(k)?9:4);q++){const u=P(t,s+q*.035,s+.78+q*.035);if(u<=0||u>=1)continue;const w=io(u);mDrup(mix(kx-('kelkB kelkD'.includes(k)?66:0),x-46+j*92,w),mix(mond+22,y-314,w)-Math.sin(w*PI)*('kelkB kelkD'.includes(k)?70:150),(q?.62-q*.05:1.05))}})}
 },[mix(W/2,1130,z),mix(H/2,790,z),1+.95*z]);
}});
const lijn2=(d,k,l)=>{c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.stroke(new Path2D(d))};
S.maH=manaScene('kelkD');
S.maE=manaScene('kelkA');S.maF=manaScene('kelkB');S.maG=manaScene('kelkC');

// ---------- kaarten slepen, drie keer anders ----------
// teken = {onder(t,u,over,los,z), boven(...)}: u = hoe ver de plekken in beeld zijn, over = waar de kaart boven hangt, los = tijd sinds loslaten, z = gekozen plek
const licht=(k,a)=>meng('lighter',()=>{c.globalAlpha*=a;k()});
const slepen=T_=>({d:13.6,f(t){
 const beurt=[[.5,1,4.5,'k6-1',2],[5,0,8.6,'k7-1',3],[9.2,2,12.8,'k5-1',1]],HK=['k11-1','k5-1','k6-1','k7-1','k9-1'],P_=T_.plek;
 const nu=beurt.find(([a,,e])=>t>=a&&t<e),weg=beurt.filter(([a])=>t>=a).map(b=>b[4]);let px=1230,py=900,m=null,over=-1,u=0,los=-1,z=-1;
 if(nu){const [a,zz,e,k,pk]=nu,hx=W/2+(pk-2)*128,g=io(P(t,a,a+.35)),s=io(P(t,a+.6,a+1.8)),[X,Y]=P_[zz];px=mix(mix(px,hx,g),X,s);py=mix(mix(py,985,g),Y,s)-Math.sin(s*PI)*60;los=t-(a+2.3);z=zz;m={k,s,g,hx,X,Y,a};over=s>.7&&los<.55?zz:-1;u=P(t,a+.4,a+.95)*(1-P(t,a+2.75,a+3.2));const na=io(P(t,a+2.6,a+3.4));px=mix(px,1230,na);py=mix(py,900,na)}
 const ov=nu?P(t,nu[0]+1.35,nu[0]+1.65)*(1-P(t,nu[0]+2.75,nu[0]+3.1)):0,st=j=>j===z?ov:0,klap_=los>0?Math.exp(-los*5):0;
 wereld(()=>{const lp=nu&&nu[1]===2&&t>=11.9;bordN(t,[22,10]);groep(1,...LP(10),t>8.5&&t<99?2:3);if(!lp&&t<12.8)groep(0,...LP(22),3);
  if(los>0){if(z===1)[26,25].forEach((f,i)=>{const s=.55+i*.22,v=P(los,s,s+.45),[x,y]=LP(f);inkt(VP[f],null,9*env(los,.35,2,.2,.4)+.01,GOUD);if(v>0){gloed(x,y-20,150,GOUD,(1-v)*.8);stuk(0,x,y+10-(1-stuit(v))*170);stofring(los,s+.2,x,y+12,8,110)}});
   if(z===0){doemrand(10,t,env(los,.3,1.9,.25,.4));const v=P(los,.45,1.15);if(v>0&&v<1)stuk(0,mix(684,540,inn(v)),mix(833,790,inn(v))-Math.sin(v*PI)*70,{r:-Math.sin(v*PI)*.35});if(los>1.1)klapT(los,1.1,540,775)}}
  if(lp)mars(0,boog(LP(22).map((v,i)=>v+[12,10][i]),[985,742],-.2),t,11.95,1.2,3);if(t>=12.8)groep(0,985,742,3);
 },[W/2,H/2,1],[klap_*(z===0?14:7),t]);
 if(u>0)T_.teken(t,u,st,los,z);
 // je hand zakt weg zolang je sleept, zodat het midden vrij blijft
 const lg=u*74;HK.forEach((k,i)=>{if(weg.includes(i)&&!(m&&m.k===k&&m.s<=0))return;kaart(k,W/2+(i-2)*128,1060+Math.abs(i-2)*13+lg-(m&&m.k===k?m.g*50:0),186,{r:(i-2)*.08})});
 if(m&&m.s>0){if(los<=0){const v=(io(P(t,m.a+.68,m.a+1.88))-io(P(t,m.a+.6,m.a+1.8)))*4;gloed(px,py,250,GOUD,.3);kaart(m.k,px,py,mix(186,z===1?250:200,P(m.s,.6,1))*(1-.03*env(los,-.12,.05,.06,.06)),{r:kl(v*(m.X-m.hx)/500,-.35,.35)})}else T_.weg(t,los,z,m)}
 met(()=>{cirkel(3,6,36,'rgba(8,6,16,.5)',0);cirkel(0,0,35,'#ecdcb2',5.5);met(()=>{lijn('M-12 26V-24','#8a5a33',4,4);const w=golf(t,1)*3;inkt(`M-10-24Q4-32 14-24T32-24V${2+w}Q20 8 10 0T-10 2Z`,'#fff',4)},-4,0,.75)},1322,1020,1,0,1-u);
 wijzer(px+26,py+30,m&&los<0&&t>m.a+.35?1.12:1.3);
}});
const naam=(s,x,y,o,k,d,b)=>{if(o>.02)met(()=>lint(s,0,0,b||230,1,46,k,d),x,y,.8+.2*o,0,o)};

// A: glas-in-loodramen schuiven langs het bord, het raam waar je boven hangt gooit zijn kleur over het land
S.slA=slepen({plek:[[165,560],[W/2,430],[1470,560]],
 teken(t,u,st,los,z){vol('#070a1c',.5*u);const s=uit(u),Lx=mix(-190,165,s),Rx=mix(1825,1470,s),b=300;
  const raam=(k,x,y,o,kl_,q)=>{const i=pl(k),hh=b*i.height/i.width;if(o>.02)licht(()=>{const g=c.createLinearGradient(x,0,x+q*760,0);g.addColorStop(0,kl_);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(x+q*70,y-hh*.36);c.lineTo(x+q*800,y-hh*.1);c.lineTo(x+q*900,y+hh*.95);c.lineTo(x+q*70,y+hh*.36);c.fill()},.55*o);
   met(()=>{c.fillStyle='rgba(6,4,14,.5)';c.fill(rrect(-b/2+9,-hh/2+12,b,hh,12))});prent(k,x,y,b*(1+.045*o),{f:o>.02?`brightness(${(.62+.68*o).toFixed(2)}) saturate(${(1+.25*o).toFixed(2)})`:'brightness(.62)'});if(o>.02){gloed(x,y,330,kl_,.5*o*(.85+.15*golf(t,.9)));for(let j=0;j<14;j++){const v=(t*.35+h(j))%1;gloed(x+q*(90+v*560),y-120+h(j,2)*330+v*90,7+h(j,3)*7,'#fff3d0',o*Math.sin(v*PI)*.9)}}};
  raam('raam-aanval',Lx,440,st(0),'#ff5a2a',1);raam('raam-loop',Rx,440,st(2),'#9ad86a',-1);
  const o=st(1),i=pl('lijst'),lb=mix(1050,960,s),lh=lb*i.height/i.width*.9;met(()=>{const r=rrect(-lb/2+40,-lh/2+40,lb-80,lh-80,8);c.save();c.clip(r);c.fillStyle=`rgba(255,214,120,${.1+.16*o})`;c.fillRect(-lb,-lh,2*lb,2*lh);if(o>.02)licht(()=>{c.translate(0,-lh/2+40);for(let j=0;j<13;j++){const a=(j-6)*.24+golf(t,.07,j)*.05;c.save();c.rotate(a);const g=c.createLinearGradient(0,0,0,lh*1.15);g.addColorStop(0,'rgba(255,220,130,.75)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(46,lh*1.2);c.lineTo(-46,lh*1.2);c.fill();c.restore()}},.6*o);c.restore();
   c.save();c.scale(1,.9);prent('lijst',0,0,lb*(1+.02*o),{f:`brightness(${(.8+.35*o).toFixed(2)})`});c.restore();gloed(0,-lh/2+20,170,'#ffd36b',.35*u+.6*o)},W/2,430,1,0,s);
  naam('Aanvallen',Lx,760,st(0),'#a3172a','#5a1420');naam('Bewegen',Rx,760,st(2),'#2f6b4a','#173a28');naam('Kaart spelen',W/2,772,st(1),'#c98a1e','#7a4a12',290)},
 weg(t,l,z,m){const v=P(l,0,.6),x=m.X,y=m.Y;if(z===1){ring(x,y,uit(P(l,0,.7))*640,50,GOUD,1-P(l,0,.7));kaart(m.k,x,y-uit(v)*40,250+uit(v)*80,{glim:P(l,.05,.5),a:1-P(l,.6,1.1)})}
  else{ /* de kaart wordt zelf glas en valt in gekleurde scherven uiteen */ const K=z?['#6fbf5a','#d8e08a','#2f6b4a','#e2b33c']:['#e2452a','#ffb04a','#a3172a','#ffe08a'];if(l<.14)kaart(m.k,x,y,200,{glim:.5});gloed(x,y,300,K[1],1-P(l,0,.5));deel(l,.08,46,i=>({x:x+hz(i)*90,y:y+hz(i,2)*160,vx:hz(i,3)*520,vy:-120+hz(i,4)*380,g:620,l:.5+h(i,5)*.5,r:9+h(i,6)*17,d:9,s:'brok',k:K[i%4]}))}}});

// B: vaandels rollen uit van de bovenrand, het midden is de zon van het bord
const doekG=(k,x,y,b,q,t,o)=>{const i=pl(k);if(!i||q<=0)return;const s=b/i.width,n=46,hh=i.height,st=.045;met(()=>{const kop=hh*st;c.drawImage(i,0,0,i.width,kop,-b/2,0,b,kop*s);const lang=(hh-kop)*q;for(let j=0;j<n;j++){const y0=kop+j/n*lang,h1=lang/n,f=j/n,dx=Math.sin(t*(2+o*3.2)-f*4.2)*f*f*(9+o*26);c.drawImage(i,0,y0,i.width,h1+1.5,-b/2+dx,y0*s,b,(h1+1.5)*s)}if(q<.995){const y0=(kop+lang)*s;inkt(rrect(-b/2+22,y0-6,b-44,24,11),k==='van-loop'?'#1f4a34':'#7c1622',5)}},x,y)};
S.slB=slepen({plek:[[165,470],[W/2,440],[1470,470]],
 teken(t,u,st,los,z){vol('#070a1c',.42*u);const q=uit(P(u,0,1)),o=st(1),R=mix(150,215,q)*(1+.13*o);
  met(()=>{gloed(0,0,520,'#ffb84a',.32+.5*o);for(let l=0;l<2;l++)for(let i=0;i<16;i++){const a=i/16*TAU+t*(l?-.16:.12),L=R*(l?1.42:1.78)*(1+.07*golf(t,.6,i))+o*(l?20:54);met(()=>inkt(new Path2D(l?`M-13 ${-R*.9}L0 ${-L}L13 ${-R*.9}Z`:`M-24 ${-R*.9}Q18 ${-(R+L)*.52} -4 ${-L} Q-22 ${-(R+L)*.5} 24 ${-R*.9}Z`),l?'#f6d36a':'#e8912a',6),0,0,1,a)}prent('zon',0,0,R*2.55,{r:golf(t,.1)*.05,f:`brightness(${(1+.12*o).toFixed(2)})`})},W/2,440,mix(.2,1,veer(P(u,.05,1))),0,Math.min(1,u*2));
  for(const [k,x,j,g] of [['van-aanval',165,0,'#ff4a3a'],['van-loop',1470,2,'#7ad88a']]){const a=st(j);if(a>.02)gloed(x,360,460,g,.55*a);met(()=>{c.globalAlpha*=.45;c.fillStyle='#05040c';c.fillRect(-118,26,250,560*q)},x+12,14,1,0,u);doekG(k,x,mix(-60,6,q)+a*16,330,q,t,a)}
  naam('Aanvallen',165,690,st(0),'#a3172a','#5a1420');naam('Bewegen',1470,690,st(2),'#2f6b4a','#173a28');naam('Kaart spelen',W/2,790,o,'#c98a1e','#7a4a12',290)},
 weg(t,l,z,m){const x=m.X,y=m.Y,v=P(l,0,.55);if(z===1){for(let i=0;i<2;i++)ring(x,y,uit(P(l,i*.12,.8+i*.12))*760,60,'#ffd36b',1-P(l,i*.12,.8+i*.12));kaart(m.k,x,y,250*(1-inn(v)*.8),{r:inn(v)*1.2,a:1-P(l,.4,.55)});gloed(x,y,480,'#fff1c0',env(l,.35,1.1,.1,.6))}
  else{ /* het doek slaat om de kaart heen en trekt hem mee omhoog */ kaart(m.k,x,mix(y,-260,inn(v)),200,{r:Math.sin(l*16)*.07});for(let j=0;j<8;j++)gloed(x+hz(j)*70,mix(y,-200,inn(Math.max(0,v-j*.05))),34,z?'#7ad88a':'#ff7a5a',.7*(1-v))}}});

// C: handen uit de wolken: het zwaard links, de staf rechts, en in het midden twee open handen
S.slC=slepen({plek:[[190,520],[W/2,470],[1440,520]],
 teken(t,u,st,los,z){vol('#070a1c',.46*u);const q=veer(P(u,0,1)),a=st(0),b=st(2),o=st(1),sl=z===0&&los>0?env(los,0,.75,.14,.45):0,tik=z===2&&los>0?Math.abs(Math.sin(P(los,0,.6)*PI*2)):0;
  met(()=>{gloed(0,-150,430,'#ffe08a',.3+.55*o);if(o>.02)stralen(0,-140,330*o+1,t,'rgba(255,211,107,.5)','rgba(246,166,60,.28)',12,.8*o)},W/2,mix(1300,560,q),1,0,u);
  prent('handen',W/2,mix(1500,812,q)-o*34+golf(t,.3)*5,mix(960,1000,o),{ay:.82,f:`brightness(${(.86+.2*o).toFixed(2)})`});
  if(a>.02)gloed(205,240,360,'#ff6a4a',.6*a);if(b>.02)gloed(1425,250,360,'#ffd36b',.7*b);
  prent('hand-zwaard',190+sl*40,mix(1500,770,q)-a*30+golf(t,.27,1)*5,380,{ay:.93,r:sl*.75-a*.05+golf(t,1.4)*.012*a,f:`brightness(${(.86+.2*a).toFixed(2)})`});
  prent('hand-staf',1450,mix(1500,770,q)-b*30-tik*46+golf(t,.25,2)*5,380,{ay:.93,r:-b*.03,f:`brightness(${(.86+.2*b).toFixed(2)})`});
  if(tik>0)ring(1450,760,uit(P(los,.3,.9))*340,30,'#ffd36b',1-P(los,.3,.9),.5);if(sl>0){c.save();c.globalAlpha*=sl;licht(()=>inkt('M210 90Q560 110 640 470',null,46,'rgba(255,240,220,.55)'),1);c.restore()}
  naam('Aanvallen',195,850,a,'#a3172a','#5a1420');naam('Bewegen',1445,850,b,'#2f6b4a','#173a28');naam('Kaart spelen',W/2,850,o,'#c98a1e','#7a4a12',290)},
 weg(t,l,z,m){const x=m.X,y=m.Y,v=P(l,0,.6);if(z===1){kaart(m.k,x,y-uit(v)*120,250+uit(v)*50,{glim:P(l,.05,.5),a:1-P(l,.55,1)});gloed(x,y-80,460,'#fff1c0',env(l,.1,1,.2,.6));vonken(l,.1,x,y,50,620)}
  else if(z===0){ /* het zwaard slaat de kaart doormidden */ const w=P(l,.1,.7);for(const q of [-1,1]){c.save();c.globalAlpha*=1-inn(w);c.translate(x+q*w*70,y+inn(w)*170+(q>0?20:0)*w);c.rotate(q*w*.4);c.beginPath();q<0?(c.moveTo(-130,-190),c.lineTo(130,-190),c.lineTo(-130,150)):(c.moveTo(130,190),c.lineTo(-130,190),c.lineTo(-130,150),c.lineTo(130,-190));c.closePath();c.clip();kaart(m.k,0,0,200);c.restore()}vonken(l,.1,x,y,36,700)}
  else{kaart(m.k,x+uit(v)*30,mix(y,y+190,inn(v)),200*(1-inn(v)*.75),{r:v*.3,a:1-P(v,.8,1)});for(let i=0;i<9;i++){const u=P(l,.25+i*.05,.95+i*.05);if(u>0&&u<1)gloed(mix(x,985,io(u)),mix(y+150,742,io(u))-Math.sin(u*PI)*110,24,'#ffd36b',1-u*.4)}}}});

// ---------- De Wending: het zwaard verhuist, de rest blijft zoals het was ----------
const BUUR=[650,405];
// het hangende zwaard: punt op (x,y), touw omhoog het beeld uit, een streng is al geknapt
const hangend=(t,x,y,r=0,s=.52,a=1)=>met(()=>{const top=-1900;for(let q=0;q<3;q++){const u=(q-1)*5;lijn(vloei(Array.from({length:9},(_,i)=>[u*Math.cos(i*1.4+q)+u*.3,mix(top,-412,i/8)]),false),q%2?'#c9a66b':'#a88149',4,3)}for(const [hh,z] of [[-520,1],[-560,-1]])lijn(`M0 ${hh}q${z*16} -6 ${z*24} -26`,'#c9a66b',3.4,3);zwaard(1,t,P(t%2.6,.4,1.1));},0,0,1,0,a);
const zwaardH=(t,x,y,r,a=1,s=.52)=>{c.save();c.globalAlpha*=a;c.translate(x,y-292*s);c.scale(s,s);c.translate(0,-1300);c.rotate(r);c.translate(0,1300);const top=-1900;for(let q=0;q<3;q++){const u=(q-1)*5;lijn(vloei(Array.from({length:9},(_,i)=>[u*Math.cos(i*1.4+q)+u*.3,mix(top,-112,i/8)]),false),q%2?'#c9a66b':'#a88149',4.5,3)}for(const [hh,z] of [[-190,1],[-230,-1]])lijn(`M0 ${hh}q${z*18} -6 ${z*28} -30`,'#c9a66b',4,3);zwaard(1,t,P(t%2.6,.4,1.1));c.restore()};
const zwSchaduw=(x,y,a)=>met(()=>{c.fillStyle=INK;c.fill(new Path2D('M-14-10L-120-6L-14 0L-9 40L0 52L9 40L14 0L120-6L14-10Z'))},x+34,y+16,.62,.2,a,.3);
const wendCam=(t,d)=>{const z=io(P(t,0,.5))*(1-io(P(t,d-.75,d-.1)));return[mix(W/2,735,z),mix(H/2,330,z),1+.95*z]};
const PW=()=>boog([790,322],[660,420],-.3);
const wendBord=(t,v)=>{bordN(t,[24]);groep(2,785,318,2);doemrand(24,t,1-v);if(v>0)doemrand(6,t,v)};
// A: een windvlaag blaast het zwaard naar de buren
S.weA={d:4.4,f(t){const v=io(P(t,.95,1.75)),na=t-1.75,sl=t<.95?golf(t,.4)*.012:na<0?-.16*Math.sin(v*PI):Math.exp(-na*2.1)*Math.sin(na*7)*.085,x=mix(785,BUUR[0],v),y=mix(262,372,v);wereld(()=>{wendBord(t,P(v,.6,1));pijlW(PW(),io(P(t,1.5,2.1)),t,24,'#2f5f7a','#cfe8ff');
  for(let i=0;i<2;i++){const s=2.1+i*.15,u=P(t,s,s+.4);if(u>0)stuk(0,820+i*36,330+i*8-(1-stuit(u))*230,{sch:u})}
  zwSchaduw(x,y+8,.4);zwaardH(t,x,y,sl);
  // de wind zelf: krullen zoals in de wolken van het bord
  for(let i=0;i<9;i++){const u=P(t,.55+h(i)*.35,1.5+h(i)*.45);if(u<=0||u>=1)continue;const y0=110+i*46,X=mix(1180,250,u),L=230+h(i,2)*170,a=Math.sin(u*PI);c.save();c.globalAlpha*=a;const p=new Path2D(`M${X+L} ${y0-24}Q${X+L*.5} ${y0+22} ${X} ${y0}q-52-22-34-56q22-26 46-2q8 24-18 26`);inkt(p,null,11);inkt(p,null,5.5,i%2?'#f4fbff':'#bcd6e8');c.restore()}
  deel(t,.6,30,i=>({x:1130+hz(i)*60,y:130+h(i,2)*420,vx:-820-h(i,3)*400,vy:60+hz(i,4)*120,l:1+h(i,5)*.3,na:h(i,6)*.45,r:5+h(i,7)*6,d:7,w:.1,s:'stof',k:i%2?'#7a9a3a':'#c9b06a'}));
 },wendCam(t,4.4),[env(t,.7,1.7,.2,.4)*3,t])}};
// B: eerst schuift de schaduw over de grens, dan volgt het zwaard zijn schaduw
S.weB={d:4,f(t){const vs=io(P(t,.7,1.25)),v=io(P(t,1.2,1.6)),na=t-1.6,sl=na<0?0:Math.exp(-na*2.6)*Math.sin(na*8)*.05,x=mix(785,BUUR[0],v),y=mix(262,372,v)-Math.sin(v*PI)*60;wereld(()=>{bordN(t,[24]);groep(2,785,318,2);
  // de doem vloeit als inkt over de grens het andere gebied in
  const bl=(f,x0,y0,q)=>{if(q<=0)return;c.save();c.clip(VP[f]);const p=[];for(let i=0;i<22;i++){const a=i/22*TAU,R=q*320*(1+.16*Math.sin(a*3+t*2)+.1*hz(i,f));p.push([x0+Math.cos(a)*R,y0+Math.sin(a)*R*.8])}c.globalAlpha*=.6;c.fillStyle='#1a0a18';c.fill(vloei(p));c.restore()};bl(24,790,290,1-vs);bl(6,712,360,vs);doemrand(24,t,1-vs);doemrand(6,t,vs);
  pijlW(PW(),io(P(t,1.3,1.8)),t,24,'#7c1f2e','#ff9a7a');zwSchaduw(mix(785,BUUR[0],vs),mix(270,380,vs),.7);
  for(let i=0;i<2;i++){const s=1.95+i*.15,u=P(t,s,s+.4);if(u>0)stuk(0,820+i*36,330+i*8-(1-stuit(u))*230,{sch:u})}
  for(let j=3;j>0;j--)if(v>0&&v<1){const w=Math.max(0,v-j*.12);zwaardH(t,mix(785,BUUR[0],w),mix(262,372,w)-Math.sin(w*PI)*60,0,.16)}zwaardH(t,x,y,sl);if(na>0)ring(BUUR[0],BUUR[1]-10,uit(P(na,0,.5))*170,22,'#ff7a5a',1-P(na,0,.5),.55);
 },wendCam(t,4),[env(t,1.55,1.85,.02,.25)*6,t])}};
// C: je twee legers landen, gooien een touw om het zwaard en trekken het naar de buren
S.weC={d:5,f(t){const v=io(P(t,1.75,2.75)),na=t-2.75,ruk=t>1.2&&t<2.75?Math.sin(t*17)*.008:0,sl=(na<0?-.05*env(t,1.5,2.75,.3,.3):Math.exp(-na*2.2)*Math.sin(na*7)*.07)+ruk,x=mix(785,BUUR[0],v),y=mix(262,372,v),L=[0,1].map(i=>{const s=.55+i*.12,u=P(t,s,s+.4),lx=mix(742+i*34,556+i*40,v),ly=mix(352,470,v)+i*9;return[lx,ly-(1-stuit(u))*230-(v>0&&v<1?Math.abs(Math.sin(t*11+i))*12:0),u]}),terug=io(P(t,3,3.8));
 wereld(()=>{wendBord(t,P(v,.55,1));pijlW(PW(),io(P(t,2.5,3)),t,24,'#2f5fae','#cfe0ff');zwSchaduw(x,y+8,.4);zwaardH(t,x,y,sl);
  const kn=[x+5,y-292*.52+2],g=uit(P(t,1.1,1.45)),lo=1-P(t,2.8,3.05);if(g>0&&lo>0)L.forEach(([lx,ly],i)=>{const ex=mix(lx,kn[0],g),ey=mix(ly-34,kn[1],g),d=v>0&&v<1?4:22;lijn(`M${lx} ${ly-34}Q${(lx+ex)/2} ${(ly-34+ey)/2+d-Math.sin(g*PI)*70} ${ex} ${ey}`,'#e2c48a',3.4*lo,3)});
  L.forEach(([lx,ly,u],i)=>{if(u<=0)return;stuk(0,mix(lx,820+i*36,terug),mix(ly,336+i*8,terug)-Math.abs(Math.sin(terug*PI*4))*16*(terug<1),{r:(g>.9&&v<1?-.26:0)+(terug>0&&terug<1?Math.sin(terug*24)*.08:0)});if(v>0&&v<1)for(let k=0;k<3;k++){const w=(t*3+k/3)%1;wolkje(lx+16+w*26,ly+4-w*8,8*(1-w))}});
  [0,1].forEach(i=>stofring(t,.72+i*.12,742+i*34,356,7,110));if(na>0)ring(BUUR[0],BUUR[1]-10,uit(P(na,0,.5))*150,18,'#ff7a5a',1-P(na,0,.5),.55)
 },wendCam(t,5))}};

// ===== s8.js
// Tweede helft na Q's opmerkingen van 27-12: korter, geen getekende mensen, beeld van PixelLab waar het om een ding gaat.
const HAND8=['k11-1','k5-1','k6-1','k7-1','k9-1'];
const handO=()=>{},handOud=(q,n=5)=>HAND8.slice(0,n).forEach((k,i)=>kaart(k,W/2+(i-2)*128,1060+Math.abs(i-2)*13+(1-veer(kl(q*1.6-i*.12)))*330,186,{r:(i-2)*.08}));
const kamer=(t,d,x,y,z,a=.3,b=.4)=>{const q=io(P(t,0,a))*(1-io(P(t,d-b-.05,d-.05)));return[mix(KD.x+KD.w/2,x,q),mix(KD.y+KD.h/2,y,q),1+(z-1)*q]};
const hop8=(t,s,x,y,p,van=230,dy=.42)=>{const u=P(t,s,s+dy);if(u>0)stuk(p,x,y-(1-stuit(u))*van,{sch:u});stofring(t,s+dy*.38,x,y,7,110)};
// een stuk uit een plaatje, op zijn eigen plek in het geheel: deel = [x0,y0,x1,y1] van 0 tot 1, voet van het geheel op (x,y)
const uitsnede=(k,x,y,b,[a,o,e,u],ay=.89)=>{const i=pl(k);if(!i)return;const g=b*i.height/i.width;c.drawImage(i,a*i.width,o*i.height,(e-a)*i.width,(u-o)*i.height,x-b/2+a*b,y-g*ay+o*g,(e-a)*b,(u-o)*g)};
const straal=(x,y,b,a)=>{if(a<=0)return;licht(()=>{const g=c.createLinearGradient(x-b*1.3,0,x+b*1.3,0);g.addColorStop(0,'rgba(255,220,130,0)');g.addColorStop(.35,'rgba(255,226,150,.55)');g.addColorStop(.5,'rgba(255,248,220,.85)');g.addColorStop(.65,'rgba(255,226,150,.55)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-b*.55,-900);c.lineTo(x+b*.55,-900);c.lineTo(x+b*1.2,y);c.ellipse(x,y,b*1.2,b*.42,0,0,PI);c.closePath();c.fill()},a);gloed(x,y,b*2.1,'#ffe08a',.7*a,.5)};

// ---------- Kolonisten: drie keer snel ----------
let KV=[640,868],STADK='vesting',LB=[1048,762],OUD=[],KIES=0,MIJN8=[],ZI=1,OUDP=null,NWP=0,STEMPEL='boer';const kolo=(d,f)=>({d,f(t){wereld(()=>{f(t)},kamer(t,d,KV[0],KV[1]-60,2.2,.28,.45),[env(t,.78,1.0,.02,.18)*7,t])}});
S.boB=kolo(2.6,t=>{const u=P(t,.35,.8),[x,y]=KV,sc=mix(.2,1,veer(u)),na=t>.8?Math.exp(-(t-.8)*8)*Math.cos((t-.8)*26)*.13:0;if(u<=0)return;
 c.save();c.beginPath();c.rect(x-150,y-300,300,310);c.clip();met(()=>stad(STADK,0,0,88),x,y+(1-uit(u))*110,sc*(1+na*.7),0,1,sc*(1-na));c.restore();
 stofring(t,.38,x,y+4,16,260,'#c9b48a',15);stofring(t,.72,x,y+6,14,210,BOT,13);deel(t,.36,20,i=>({x:x+hz(i)*50,y,vx:hz(i,2)*260,vy:-240-h(i,3)*260,g:1100,l:.7,r:4+h(i,4)*6,s:'brok',k:i%2?'#6b4a2a':'#8a9a4a'}))});
S.boC=kolo(2.6,t=>{const [x,y]=KV,k='vesting',b=118;const plat=uit(P(t,.25,.42));met(()=>{inkt(rrect(-62,-13,124,26,5),'#e8d8ae',4);inkt('M0-13V13',null,2.5)},x,y+1,plat,0,plat*(1-P(t,1.5,1.9)));
 const m=veer(P(t,.4,.66)),l=veer(P(t,.56,.8)),r=veer(P(t,.64,.88));
 const vouw=(q,del,as)=>{if(q<=0)return;c.save();c.translate(x-b/2+as*b,0);c.scale(q,1);c.translate(-(x-b/2+as*b),0);uitsnede(k,x,y,b,del);c.fillStyle=`rgba(24,18,30,0)`;c.restore()};
 vouw(l,[0,0,.335,1],.335);vouw(r,[.665,0,1,1],.665);if(m>0){c.save();c.translate(0,y);c.scale(1,m);c.translate(0,-y);uitsnede(k,x,y,b,[.33,0,.67,1]);c.restore()}
 for(const s of [.6,.78,.86])stofring(t,s,x,y+4,6,140)});
S.boD=kolo(2.6,t=>{const [x,y]=KV,n=4;for(let i=0;i<n;i++){const s=.28+i*.13,u=P(t,s,s+.2),o=1-(i+1)/n,q=1-i/n;if(u<=0)continue;const na=t>s+.2?Math.exp(-(t-s-.2)*16)*7:0;let duw=0;for(let j=i+1;j<n;j++){const v=t-(.28+j*.13+.2);if(v>0)duw+=Math.exp(-v*16)*4}c.save();c.translate(0,-(1-inn(u))*420+duw);uitsnede('vesting',x,y,118,[0,o,1,q+.004]);c.restore();if(!i||i===n-1)stofring(t,s+.2,x,y+4,i?14:7,i?230:130,BOT,9)}ring(x,y,uit(P(t,.87,1.25))*150,18,'#ffe9b0',1-P(t,.87,1.25),.5)});

// ---------- Het Beloofde Land: je legers trekken erheen, de stad verschijnt in het licht ----------
const LPAD=()=>[...boog([696,843],[850,752],-.16),...boog([850,752],[968,772],.16)];
const beloofd=(d,voor,stadF)=>({d,f(t){wereld(()=>{voor(t);stadF(t)},kamer(t,d,LB[0],LB[1]-40,1.75,.4,.5))}});
S.laB=beloofd(4,t=>straal(...LB,64,env(t,.3,3.4,.4,.5)*(.85+.1*golf(t,.8))),t=>{const u=io(P(t,1.75,2.5)),a=P(t,1.7,1.9);if(a<=0)return;met(()=>stad(STADK,0,0,88),LB[0],LB[1]-(1-u)*330,1,0,a);gloed(LB[0],LB[1]-40-(1-u)*330,130,'#fff1c0',.7*(1-P(t,2.5,3.1)));if(u>=1)ring(...LB,uit(P(t,2.5,3.1))*230,30,'#ffe08a',1-P(t,2.5,3.1),.45);stofring(t,2.5,...LB,12,190,'#fff1c0');deel(t,1.8,26,i=>({x:LB[0]+hz(i)*70,y:LB[1]-300+h(i,2)*260,vx:0,vy:50+h(i,3)*60,l:1+h(i,4),na:h(i,5)*.8,r:12+h(i,6)*12,s:'gloed',k:'#ffe9b0',w:.1}))});
const duif=(t,x,y,b,r=0,q=1)=>{const v=Math.sin(t*15);gloed(x,y,b*.75,'#ffe9b0',.55);prent('duif',x,y-v*b*.045,b,{r,sx:q,sy:1+v*.13})};
S.laC=beloofd(4,()=>{},t=>{const v=io(P(t,.3,1.75)),p=[[640,560],[820,585],[970,600],LB.map((z,i)=>z-(i?70:0))],[x,y]=langs(bocht(p),v),u=P(t,1.75,2.15);
 if(t<1.95){for(let i=0;i<16;i++){const w=v-i*.022;if(w>0){const [a,b]=langs(bocht(p),w);gloed(a,b+hz(i)*14+i*2,18-i*.6,'#ffe9b0',.7*(1-i/16))}}duif(t,x,y,150,golf(t,.6)*.06)}
 gloed(LB[0],LB[1]-50,260,'#ffe9b0',env(t,1.65,2.8,.15,.8));if(u>0)met(()=>stad('boerderij',0,0,122),...LB,mix(.2,1,veer(u)),0,1,mix(.05,1,veer(P(t,1.8,2.25))));ring(...LB,uit(P(t,1.8,2.4))*240,30,'#ffe9b0',1-P(t,1.8,2.4),.45);
 deel(t,1.78,22,i=>({x:LB[0],y:LB[1]-60,vx:hz(i)*300,vy:-150-h(i,2)*200,g:260,l:.9+h(i,3)*.6,w:1.5,r:7+h(i,4)*7,d:4+h(i,5)*5,s:r=>inkt(`M0 ${-r*1.6}Q${r} 0 0 ${r*1.6}Q${-r} 0 0 ${-r*1.6}Z`,'#fffdf2',2.4)}))});

// ---------- De Geliefden: jij en je bondgenoot trekken allebei, zonder mensen ----------
const trek=(t,s,van,naar,p,b=170)=>{const u=P(t,s,s+.6);if(u<=0)return;const e=uit(u),x=mix(van[0],naar[0],e),y=mix(van[1],naar[1],e)-Math.sin(u*PI)*120;gloed(x,y,b*1.1,KL[p],.6);kaart3('rug'+p,'rug'+p,x,y,mix(40,b,e),u<1?u*TAU:0);if(u>=1){ring(...naar,uit(P(t,s+.6,s+1))*b*1.2,20,KL[p],1-P(t,s+.6,s+1));stuk(p,naar[0]+b*.52,naar[1]+b*.86,{s:mix(.1,2.2,veer(P(t,s+.55,s+.8)))})}};
const weg8=(t,d,f)=>{c.save();c.globalAlpha*=1-io(P(t,d-.4,d-.05));f();c.restore()};
S.geB={d:3,f(t){wereld(()=>bordN(t));weg8(t,3,()=>{vol('#1a0a1e',.3*io(P(t,0,.3))*(1-io(P(t,2.6,2.95))));const e=inn(P(t,.15,.62)),X=W/2,Y=450,na=t>.62?Math.exp(-(t-.62)*7):0,op=uit(P(t,.85,1.2));gloed(X,Y,480,'#ff7a6a',.6*P(t,.6,.7)*(1-op*.5));
 if(t>.62)ring(X,Y,uit(P(t,.62,1.2))*620,46,'#ffb0a0',1-P(t,.62,1.2));
 const i=pl('hart');if(i)for(const z of [-1,1]){const d=(1-e)*900+op*62,b=430,g=b*i.height/i.width;met(()=>{const p=new Path2D,T=[[0,-260],[16,-120],[-16,-60],[16,0],[-16,60],[16,120],[0,260]];p.moveTo(z*400,-260);T.forEach(([a,o])=>p.lineTo(a,o));p.lineTo(z*400,260);p.closePath();c.save();c.clip(p);c.drawImage(i,-b/2,-g/2,b,g);c.restore();if(e<1||op>0)lijn('M0-150L16-120L-16-60L16 0L-16 60L16 120L6 150',z<0?KL[0]:KL[1],5,4)},X+z*d,Y,1+na*.16,z*((1-e)*.5+op*.12))}
 vonken(t,.62,X,Y,40,640,['#fff6dc','#ff9aa8','#ffd36b']);trek(t,.95,[X,Y],[X-440,640],0);trek(t,1.05,[X,Y],[X+440,640],1)})}};
S.geC={d:3,f(t){wereld(()=>{bordN(t);const A=[1090,560],B=[381,430],q=io(P(t,.15,.65)),st=P(t,.65,.9),bg=mix(190,46,veer(st)),p=bocht([A,[850,mix(560,500,st)+bg],[620,mix(430,470,st)-bg*.2],B],16),n=[];for(let i=0;i<=40;i++){const u=i/40*q,[x,y]=langs(p,u);n.push([x,y+Math.sin(u*16-t*7)*14*(1-st)])}const uitr=P(t,2.55,2.9);
 if(q>0&&n.length){c.save();c.globalAlpha*=1-uitr;c.translate(5,12);c.strokeStyle='rgba(12,8,18,.4)';c.lineWidth=26;c.lineJoin=c.lineCap='round';c.stroke(vloei(n,false));c.restore();c.save();c.globalAlpha*=1-uitr;lijn(vloei(n,false),'#c2182b',22,5);lijn(vloei(n,false),'#f0707e',4,0);
  const [mx,my]=langs(p,.5),s=veer(P(t,.8,1.1));met(()=>{for(const z of [-1,1]){inkt(`M0 0Q${z*24} 52 ${z*46} 84L${z*20} 78L${z*10} 92Q${z*4} 40 0 0Z`,'#9c1022',5);inkt(`M0 0C${z*30}-62 ${z*104}-58 ${z*92}-8C${z*84} 34 ${z*30} 24 0 0Z`,'#c2182b',6);inkt(`M${z*22}-8Q${z*52}-30 ${z*74}-14`,null,4,'#7a0c1a')}inkt(rrect(-17,-17,34,34,11),'#d8364a',6)},mx,my,s*1.1);c.restore();ring(mx,my,uit(P(t,.85,1.3))*190,22,'#ffb0a0',1-P(t,.85,1.3))}
 for(const [f,k] of [[1,1],[0,0]]){const s=1.15,u=io(P(t,s,s+.75));if(t<s||t>2.9)continue;const [x,y,r]=langs(p,f?mix(.5,1,u):mix(.5,0,u));gloed(x,y-20,120,KL[k],.7);kaart3('rug'+k,'rug'+k,x,y-26-Math.sin(u*PI)*30,mix(20,104,Math.min(1,u*3))*(1-inn(P(t,2.5,2.85))),0,Math.sin(u*9)*.1*(1-u));if(u>=1)ring(x,y-20,uit(P(t,s+.75,s+1.2))*130,18,KL[k],1-P(t,s+.75,s+1.2))}
 })}};
S.geD={d:3.1,f(t){wereld(()=>{bordN(t);const p=bocht([[870,1180],[930,860],[700,520],[400,390]],16),p2=bocht([[400,390],[300,250],[620,300],[1000,560],[1090,1180]],16),h1=uit(P(t,0,1.1)),h2=inn(P(t,1.6,2.9))*.4+P(t,1.6,2.9)*.6,heen=t<1.6,[x,y,r]=langs(heen?p:p2,heen?h1:h2),q=heen?-1:x<langs(p2,Math.max(0,h2-.02))[0]?-1:1;
 // eerst een kaart naar je bondgenoot, dan komt de duif met een kaart voor jou terug
 const los=1.05,k=P(t,los,los+.35);if(k<=0){const [a,b]=[x+q*10,y+92];gloed(a,b,100,KL[1],.5);kaart3('rug1','rug1',a,b,84,0,golf(t,1.6)*.12)}else if(t<2.9){const yy=mix(y+92,470,stuit(k));kaart3('rug1','rug1',390,Math.min(482,390+92*stuit(k)),84*(1-inn(P(t,2.5,2.85))),0,-.05);ring(390,480,uit(P(t,los+.2,los+.7))*150,20,KL[1],1-P(t,los+.2,los+.7),.8)}
 if(!heen){gloed(x,y+92,100,KL[0],.6);kaart3('rug0','rug0',x+q*10,y+92,84,0,golf(t,1.6)*.12)}
 for(let i=1;i<14;i++){const w=(heen?h1:h2)-i*.02;if(w>0){const [a,b]=langs(heen?p:p2,w);gloed(a,b+40+hz(i)*24,14,'#ffe9b0',.6*(1-i/14))}}duif(t,x,y,190,heen?-.12:.05,q)})}};

// ---------- De Herinnering: zelf in je aflegstapel kijken ----------

const terugHand=(t,s,k,x,y,b)=>{const u=io(P(t,s,s+.55)),X=mix(x,W/2,u),Y=mix(y,1010,u);gloed(X,Y,b*1.5,'#8fb0ff',.6*(1-P(t,s+.55,s+.9)));kaart(k,X,Y,mix(b,186,u),{glim:P(t,s-.25,s+.25)})};
S.hrA={d:4.3,f(t){wereld(()=>bordN(t));const q=io(P(t,.05,.4)),d=1-io(P(t,3.75,4.1));c.save();c.globalAlpha*=d;vol('#080b22',.86*q*d);sterren(t,.7*q*d,70);
 const MID=(OUD.length-1)/2,PL_=OUD.map((k,i)=>[W/2+(i-MID)*214,440+Math.abs(i-MID)**2*9,(i-MID)*.05]),kies=KIES,wijs=t<2.5?langs(bocht([[180,760],[430,560],[900,500],[1370,560],[1230,520],PL_[kies].slice(0,2)],12),io(P(t,.6,2.4))):PL_[kies];const lx=wijs[0],ly=wijs[1]+60;
 // de kaart zelf is je lamp: ze volgt je muis en wat eronder ligt krijgt weer kleur
 OUD.forEach((k,i)=>{const s=.15+i*.05,u=uit(P(t,s,s+.4)),[x,y,r]=PL_[i];if(u<=0||(i===kies&&t>2.95))return;const li=kl(1.25-Math.hypot(lx-x,(ly-y)*.5)/230)*P(t,.5,.8),v=i===kies?0:inn(P(t,2.55+Math.abs(i-kies)*.05,3+Math.abs(i-kies)*.05));met(()=>{const kk=pl(k),b=196*(1+.12*li),g=b*12/7;c.fillStyle='rgba(4,4,14,.6)';c.fill(rrect(-b/2+6,-g/2+10,b,g,10));c.save();c.clip(rrect(-b/2,-g/2,b,g,10));if(kk){c.filter='grayscale(1) brightness(.36)';c.drawImage(kk,-b/2,-g/2,b,g);c.filter='none';if(li>.02){c.globalAlpha*=li;c.drawImage(kk,-b/2,-g/2,b,g)}}c.restore();inkt(rrect(-b/2,-g/2,b,g,10),null,4,li>.3?'#ffd98a':'#3a466e')},mix(1390,x,u),mix(1000,y,u)+v*700-li*18,1,mix(.8,r,u)+v*hz(i)*.6,1-v)});
 const la=P(t,.4,.65)*(1-P(t,2.75,3.05)),yy=ly+250;if(la>0){gloed(lx,ly-40,360,'#ffcf7a',.2*la);licht(()=>{const g=c.createLinearGradient(0,yy-130,0,ly-240);g.addColorStop(0,'rgba(255,220,130,.55)');g.addColorStop(.6,'rgba(255,220,130,.12)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.beginPath();c.moveTo(lx-26,yy-60);c.lineTo(lx+26,yy-60);c.lineTo(lx+170,ly-240);c.lineTo(lx-170,ly-240);c.fill()},la);met(()=>{gloed(0,-20,150,'#ffcf7a',.8);kaart('k11-1',0,0,128,{r:golf(t,.7)*.04})},lx,yy,1,0,la)}
 c.restore();if(t>2.95)terugHand(t,3.3,OUD[kies],...PL_[kies].slice(0,2).map((v,i)=>v-(i?18:0)),220);vonken(t,2.95,PL_[kies][0],PL_[kies][1],26,520,['#fff','#bcd0ff','#ffe9b0'])}};
S.hrB={d:4.3,f(t){wereld(()=>bordN(t));const q=io(P(t,.05,.4)),d=1-io(P(t,3.75,4.1));c.save();c.globalAlpha*=d;vol('#080b22',.86*q*d);sterren(t,.7*q*d,70);
 // een draaimolen van je afgelegde kaarten om De Herinnering heen, je draait hem met een veeg
 const n=OUD.length,kies=4,dr=mix(-1.2,TAU*2-kies/n*TAU,io(P(t,.3,2.6))),op=uit(P(t,.15,.6)),uitr=inn(P(t,3,3.45)),X=W/2,Y=500,R=470*op,L=OUD.map((k,i)=>({k,i,a:dr+i/n*TAU}));
 met(()=>{c.fillStyle='rgba(120,150,255,.12)';c.beginPath();c.ellipse(0,0,R+90,(R+90)*.3,0,0,TAU);c.fill();c.strokeStyle='#8fa8ff';c.lineWidth=3;c.stroke()},X,Y+230,1,0,1-uitr);
 const teken=o=>{const z=Math.cos(o.a),x=X+Math.sin(o.a)*R,s=mix(.62,1.12,(z+1)/2),y=Y+z*70+uitr*(o.i===kies?0:950);if(o.i===kies&&t>2.95)return;met(()=>{kaart3(o.k,'rug0',0,0,205,Math.sin(o.a)*.95+(z<0?PI*0:0));c.globalAlpha*=.62*(1-(z+1)/2);c.fillStyle='#080b22';const w=205*Math.cos(Math.sin(o.a)*.95);c.fillRect(-w/2,-176,w,352)},x,y,s)};
 L.filter(o=>Math.cos(o.a)<0).sort((a,b)=>Math.cos(a.a)-Math.cos(b.a)).forEach(teken);
 met(()=>{gloed(0,0,380,'#ffcf7a',.55);kaart('k11-1',0,0,170,{r:golf(t,.4)*.02})},X,Y-20-uitr*700,op);
 L.filter(o=>Math.cos(o.a)>=0).sort((a,b)=>Math.cos(a.a)-Math.cos(b.a)).forEach(teken);if(t<2.7)wijzer(mix(1180,520,io(P(t,.4,1.2)))+(t>1.3?mix(0,560,io(P(t,1.3,1.5))):0)-(t>1.5?mix(0,420,io(P(t,1.5,2.5))):0),800,1.2);
 c.restore();if(t>2.95)terugHand(t,3.3,OUD[kies],X,Y+70,230);vonken(t,2.95,X,Y+70,26,520,['#fff','#bcd0ff','#ffe9b0'])}};

// ---------- een nieuwe ronde: twee tellen ----------
const raamAan=(i,t,s)=>stempelR(ZI,t,s+.3);
const golfHop=(t,s,x0,y0,v=1500)=>VOLK.forEach(([p,f,n])=>{const [x,y]=LP(f),u=t-s-Math.hypot(x-x0,y-y0)/v,o=u>0&&u<.36?Math.sin(u/.36*PI)*30:0;n?groep(p,x,y-o,n):stuk(p,x,y-o,{ruiter:true})});
S.roB={d:2.6,f(t){const X=1150,s=.5,u=t-s,zw=t<.32?0:Math.sin((t-.32)*7.4)*.55*Math.exp(-(t-.32)*.9),y=mix(-420,-20,veer(P(t,.02,.36)))-inn(P(t,2.05,2.45))*440;wereld(()=>{bordN(t,VOLK.map(v=>v[1]));golfHop(t,s,X,260);for(let i=0;i<2;i++)ring(X,250,uit(P(t,s+i*.42,s+i*.42+1))*1250,70,'#ffe08a',(1-P(t,s+i*.42,s+i*.42+1))*.8);raamAan(2,t,.75)},[W/2,H/2,1],[env(t,s,s+.3,.02,.25)*6,t]);
 gloed(X,y+230,420,'#ffd36b',.5*env(t,.2,2.3,.2,.3));prent('klok',X,y,370,{ay:.04,r:zw})}};
let bordK=null;
S.roC={d:2.4,f(t){const echt=c;bordK=bordK||doekje(1090,727);const x=bordK.getContext('2d');x.setTransform(1090/W,0,0,1090/W,0,0);c=x;const rond2=t>1.2;bordN(t);if(rond2)raamAan(2,t,1.75);c=echt;
 const a=io(P(t,.15,.75))*PI+io(P(t,1.2,1.8))*PI,ca=Math.cos(a),sa=Math.sin(a),voor=ca>=0,kr=1-.16*Math.sin(P(t,.05,1.95)*PI);c.fillStyle='#0a0d22';c.fillRect(-900,-400,W+1800,H+800);sterren(t,.8*P(t,.1,.3),80);
 const D3=3600,n=70;met(()=>{for(let i=0;i<n;i++){const u0=i/n-.5,u1=(i+1)/n-.5,pr=u=>{const k=D3/(D3+u*sa*W);return[u*ca*W*k,k]},[x0,k0]=pr(u0),[x1,k1]=pr(u1);if(voor){const s=(k0+k1)/2;c.drawImage(bordK,i/n*1090,0,1090/n,727,Math.min(x0,x1)-.6,-H/2*s,Math.abs(x1-x0)+1.4,H*s)}else{const s=(k0+k1)/2;c.fillStyle='#16275a';c.fillRect(Math.min(x0,x1)-.6,-H/2*s,Math.abs(x1-x0)+1.4,H*s)}}
  if(!voor){const s=Math.abs(ca);c.save();c.scale(s,1);const l=pl('lijst');if(l){c.drawImage(l,-W*.47,-H*.47,W*.94,H*.94)}for(let i=0;i<14;i++)met(()=>inkt(sterP(12+h(i)*12,8,.42),GOUD,3),hz(i)*560,hz(i,3)*330,1);gloed(0,0,420,'#ffd36b',.6);schrift('III',0,10,430,{k:'#ffe9b0',b:.07});c.restore()}
  },W/2,H/2,kr)}};
S.roD={d:2.4,f(t){const q=P(t,.05,1.75),X=mix(-900,2700,q);wereld(()=>{bordN(t);
 // de nacht schuift als één baan over het bord, de maan voorop en de zon erachteraan
 c.save();c.beginPath();c.moveTo(X-560,-60);c.quadraticCurveTo(X-380,H/2,X-560,H+60);c.lineTo(X+440,H+60);c.quadraticCurveTo(X+620,H/2,X+440,-60);c.closePath();c.clip();meng('multiply',()=>{c.fillStyle='rgba(48,56,130,.86)';c.fillRect(-200,-100,2200,1300)});sterren(t,.75,60);const L=VOLK.map(v=>LP(v[1]));L.forEach(([x,y],i)=>gloed(x,y,80,'#ffb04a',.8));gloed(...D.top,190,'#ffb04a',.7);D.wiek.forEach(([x,y])=>gloed(x-16,y+20,46,'#ffcf7a',.9));c.restore();
 raamAan(2,t,1.45)});const ho=x=>250+((x-W/2)/W)**2*330;const mx=X+330,zx=X-700;gloed(mx,ho(mx),240,'#cfe0ff',.5);prent('maan',mx,ho(mx),190,{r:.1});gloed(zx,ho(zx),380,'#ffc04a',.6);prent('zon',zx,ho(zx),250,{r:t*.8})}};

// ---------- jij bent aan de beurt: gebeurt voortdurend, dus ruim binnen één tel ----------

const koppen8=(t,s)=>{const n=P(t,s,s+.35);[[3,0],[0,1],[1,2],[2,3]].forEach(([j,i])=>{const px=i=>570+i*78,e=io(n),x=i===0?mix(px(0)-20,px(3),e):mix(px(i),px(i-1)-(i===1?20:0),e),b=i===0?mix(.72,.42,e):i===1?mix(.42,.72,veer(n)):.42;portret(j,x,72+(i===0?Math.sin(n*PI)*70:0),b,i===(n<.5?0:1),t,i===1&&n>.5?'blij':'rust')})};
S.jiB={d:2.2,f(t){const s=.4;wereld(()=>bordN(t));const n=veer(P(t,s,s+.3)),w=io(P(t,s+.75,s+1.05));koppen8(t,s);const x=mix(W/2,550,w),y=mix(1010-n*190,72,w);if(n>0&&w<1){gloed(x,y,200*(1-w)+40,KL[0],.6);portret(0,x,y,mix(1.25*n,.72,w),true,t,t<s+.35?'verrast':'blij',0,.5)}handO(P(t,s+.15,s+.7))}};
S.jiC={d:2.2,f(t){const s=.35,q=P(t,s,s+.55),na=1-P(t,s+.7,s+1.3);wereld(()=>{bordN(t);MIJN8.forEach(f=>{const a=env(t,s+.2,s+1.2,.15,.5);inkt(VP[f],null,9*a+.01);inkt(VP[f],null,4.5*a+.01,'#9cc8ff')})});
 // een lint van licht in jouw kleur loopt vanaf je hand langs beide kanten de rand rond
 if(q>0&&na>0){const L=2*(W+H),e=io(q),m=16;for(const z of [-1,1]){const p=new Path2D;p.moveTo(W/2,H-m);p.lineTo(z<0?m:W-m,H-m);p.lineTo(z<0?m:W-m,m);p.lineTo(W/2,m);c.save();c.globalAlpha*=na;c.setLineDash([L/2*e,L]);c.lineJoin='round';for(const [b,k,a] of [[60,KL[0],.16],[34,KL[0],.3],[18,INK,1],[10,KL[0],1],[3,'#dcecff',1]]){c.strokeStyle=k;c.lineWidth=b;c.globalAlpha=na*a;c.stroke(p)}c.restore()}}
 handO(P(t,s+.1,s+.65))}};
S.jiD={d:2.2,f(t){const s=.35;wereld(()=>{bordN(t,MIJN8);let j=0;const sp=(x,y,o)=>{const u=P(t,s+j*.06,s+j*.06+.42);j++;const o_=Math.sin(u*PI),na=u>=1?Math.exp(-(t-s-j*.06-.42)*9)*.16:0;gloed(x,y-20,80,KL[0],.7*env(t,s,s+1.1,.15,.5));stuk(0,x,y-o_*52,{...o,sy:1+o_*.14-na,sx:1-o_*.08+na,r:Math.sin(u*TAU)*.08});stofring(t,s+j*.06+.36,x,y+4,4,100,BOT,7)};HOEK.slice(0,3).forEach(([a,b])=>sp(LP(22)[0]+a,LP(22)[1]+b,{}));sp(...LP(21),{ruiter:true})});handO(P(t,s+.1,s+.65))}};

// ---------- een zegel wisselt: je schopt het andere stuk eraf ----------
S.wcB={d:2.3,f(t){const [zx,zy]=D.zeg[1],nx=1565,ny=zy+12,s=.92,vl=P(t,.3,.72),B=[mix(1330,1512,vl),mix(zy+50,ny,vl)-Math.sin(vl*PI)*120],uh=io(P(t,.72,.86)),sch=inn(P(t,.86,.95)),th=io(P(t,1.12,1.4));
 wereld(()=>{bordN(t);const li=pl('toren-licht');if(li){const k=li.height/1050;c.drawImage(li,0,174.6*k,li.width,175.2*k,1386,194.6,230,175.2)}met(()=>ZEGEL.B(zegelRij[1],50,t),zx,zy,1+.14*env(t,1.3,1.7,.1,.3));
  // het oude stuk staat er, krijgt een trap en tolt van het bord
  const u=t-.95;if(u<0)stuk(1,nx,ny,{s:.8,r:u>-.2?-.06*Math.sin(u*40):0});else if(u<1){const x=nx+u*210,y=ny-u*560+u*u*1250;met(()=>stuk(1,0,26,{s:.8,sch:0}),x,y-26,1,u*13)}
  if(t>.3){const X=mix(B[0]-uh*13+sch*34,nx,th),Y=B[1]-Math.sin(th*PI)*16;stuk(0,X,mix(Y,ny,th),{s:.8,r:(-.32*uh+.75*sch)*(1-th),sch:vl>=1?1:0})}
  klapT(t,.94,1552,ny-22,'#ffd84a',46);stofring(t,.72,1512,ny,6,90);stofring(t,1.38,nx,ny,8,110)},kamer(t,2.3,1420,zy+30,2.7,.3,.4),[env(t,.94,1.14,.01,.18)*7,t])}};

// ---------- inkomen: alles tegelijk, met de manapot en druppels van PixelLab ----------
S.inB={d:3.4,f(t){const [kx,ky,kb]=KP.kelkD,mond=ky-kb*.42,V=.62,br=[...[0,2].map(i=>[D.kelk[i][0],D.kelk[i][1]-34]),[672,412],...[0,1].map(i=>D.zeg[i])].map(([x,y],i)=>({x,y,s:.3+i*.11})),bo=[26,25,17];let n=2,pe=2,ruw=0;br.forEach(b=>{if(t>b.s+V){n++;ruw=Math.max(ruw,Math.exp(-(t-b.s-V)*3))}pe+=veer(P(t,b.s+V,b.s+V+.4))});
 wereld(()=>{bordN(t);kelk('kelkD',t,kx,ky,kb,pe/8,ruw,n,Math.sin(t*9)*ruw*.03);
  bo.forEach((f,j)=>{const s=.45+j*.14,[x,y]=LP(f),w=D.wiek[[17,18,19,20,25,26,27,28].indexOf(f)],v=env(t,s-.15,s+1.5,.15,.6),u=t-s;inkt(VP[f],null,10*v+.01);inkt(VP[f],null,5*v+.01,GOUD);prent('wiek',w[0],w[1],72*(1+.15*v),{r:t*.35+j+(u>0?12*(1-Math.exp(-u*2)):0)});
   deel(t,s,14,i=>({x:x+hz(i)*20,y,vx:hz(i,3)*250,vy:-170-h(i,2)*220,g:760,r:9+h(i,4)*7,l:.7,s:'graan',d:6}));hop8(t,s+.1,x,y+10,0,150,.38);if(u>.4)met(()=>{lijn('M-34 2h22M-23-9v22',GOUD,6,7);schrift('1',10,0,62,{k:GOUD})},x+58,y-40-uit(P(u,.4,.8))*30,1,0,env(t,s+.4,s+1.7,.1,.4))});
  br.forEach((b,i)=>{const u=P(t,b.s,b.s+V);gloed(b.x,b.y,110,MANA,env(t,b.s-.15,b.s+.4,.12,.3));if(u>0&&u<1)for(let j=3;j>=0;j--){const w=inn(Math.max(0,u-j*.05))*.5+Math.max(0,u-j*.05)*.5;mDrup(mix(b.x,kx,w),mix(b.y,mond+16,w)-Math.sin(w*PI)*110,1.1-j*.2,j?.5:1)}ring(kx,mond+40,uit(P(t,b.s+V,b.s+V+.35))*85,14,'#c8fffa',1-P(t,b.s+V,b.s+V+.35),.6)})
 })}};

// ===== s9.js
// Derde ronde: blauw glas in lood in het midden, en de rondes op een perkament. Al het beeld van PixelLab.
const zijraam=(k,x,y,o,kl_,q,b=300)=>{const i=pl(k);if(!i)return;const hh=b*i.height/i.width;if(o>.02)licht(()=>{const g=c.createLinearGradient(x,0,x+q*760,0);g.addColorStop(0,kl_);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(x+q*70,y-hh*.36);c.lineTo(x+q*800,y-hh*.1);c.lineTo(x+q*900,y+hh*.95);c.lineTo(x+q*70,y+hh*.36);c.fill()},.55*o);
 prent(k,x,y,b*(1+.045*o),{f:`brightness(${(.62+.68*o).toFixed(2)}) saturate(${(1+.25*o).toFixed(2)})`});if(o>.02){gloed(x,y,330,kl_,.5*o*(.85+.15*golf(t9,.9)));stofjes(x,y,q,o)}};
let t9=0;const stofjes=(x,y,q,o)=>{for(let j=0;j<14;j++){const v=(t9*.35+h(j))%1;gloed(x+q*(90+v*560),y-120+h(j,2)*330+v*90,7+h(j,3)*7,'#fff3d0',o*Math.sin(v*PI)*.9)}};
const scherven=(t,l,z,m)=>{const x=m.X,y=m.Y,K=[['#e2452a','#ffb04a','#a3172a','#ffe08a'],['#2f6fd0','#8fd0ff','#173a8a','#ffd36b'],['#6fbf5a','#d8e08a','#2f6b4a','#e2b33c']][z],g=z===1?1.35:1;if(l<.14)kaart(m.k,x,y,z===1?250:200,{glim:.5});gloed(x,y,300*g,K[1],1-P(l,0,.5));if(z===1)ring(x,y,uit(P(l,0,.6))*620,46,'#8fd0ff',1-P(l,0,.6));deel(l,.08,z===1?74:46,i=>({x:x+hz(i)*90*g,y:y+hz(i,2)*160*g,vx:hz(i,3)*520*g,vy:-120+hz(i,4)*380,g:620,l:.5+h(i,5)*.5,r:9+h(i,6)*17,d:9,s:'brok',k:K[i%4]}))};
const glasSlepen=(midden,naamY,midY)=>slepen({plek:[[165,560],[W/2,midY],[1470,560]],teken(t,u,st){t9=t;vol('#070a1c',.5*u);const s=uit(u);midden(t,s,st(1),u);zijraam('raam-aanval',mix(-190,165,s),440,st(0),'#ff5a2a',1);zijraam('raam-loop',mix(1825,1470,s),440,st(2),'#9ad86a',-1);
 naam('Aanvallen',165,760,st(0),'#a3172a','#5a1420');naam('Bewegen',1470,760,st(2),'#2f6b4a','#173a28');naam('Kaart spelen',W/2,naamY,st(1),'#2458a8','#14305f',290)},weg:scherven});
const bundels=(x,y,o,t,n,R,k)=>o>.02&&licht(()=>{c.translate(x,y);for(let j=0;j<n;j++){const a=j/n*TAU+t*.12;c.save();c.rotate(a);const g=c.createLinearGradient(0,0,0,R);g.addColorStop(0,k);g.addColorStop(1,'rgba(120,190,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(-10,0);c.lineTo(10,0);c.lineTo(R*.16,R);c.lineTo(-R*.16,R);c.fill();c.restore()}},.42*o);
// A: één breed raam dat van boven zakt, met de zon in de boog
S.slD=glasSlepen((t,s,o)=>{const im=pl('raam-breed'),b=830,hh=im?b*im.height/im.width:730,y=mix(-hh-40,6,s);bundels(W/2,y+330,o,t,12,900,'rgba(130,195,255,.6)');
 met(()=>prent('raam-breed',W/2,y+hh/2,b,{f:`brightness(${(.68+.55*o).toFixed(2)}) saturate(${(1+.2*o).toFixed(2)})`}),0,0,1,0,1);
 if(o>.02){gloed(W/2,y+146,240,'#ffd36b',.75*o);gloed(W/2,y+430,420,'#6fb8ff',.55*o);for(let j=0;j<16;j++)gloed(W/2+hz(j)*310,y+290+h(j,2)*150,15,'#ffffff',o*(.5+.5*golf(t,1.2,j)))}},800,400);
// B: een rond roosvenster dat opendraait
S.slE=glasSlepen((t,s,o,u)=>{const R=mix(120,345,veer(kl(u)));bundels(W/2,410,o,-t,16,980,'rgba(130,195,255,.6)');met(()=>{c.fillStyle='rgba(6,4,14,.5)';c.beginPath();c.arc(8,14,R,0,TAU);c.fill();prent('raam-roos',0,0,R*2*(1+.03*o),{r:(1-s)*-1.6+(o>0?t*.12*0:0)+o*.13,f:`brightness(${(.68+.5*o).toFixed(2)}) saturate(${(1+.2*o).toFixed(2)})`})},W/2,410,1,0,Math.min(1,u*2.5));
 if(o>.02){gloed(W/2,410,420,'#8fd0ff',.6*o);for(let j=0;j<16;j++){const a=j/16*TAU+o*.13;gloed(W/2+Math.cos(a)*250,410+Math.sin(a)*250,42,'#bfe4ff',o*(.45+.45*golf(t,1.1,j)))}}},812,410);

// ---------- de rondes op een perkament: het zegel wordt erop gestempeld ----------
S.stP={d:10,f(t){const {r,q,T}=rondeT(t),X=1378,B_=246,zx=1477,nx=1554,Y=i=>[128,296,464,632,800,968][i];wereld(()=>{tekenBord();const z=pl('zeehoek');z&&c.drawImage(z,1172,906,220,170);WIEKEN(t);bez();
 const g=c.createLinearGradient(X-30,0,X+10,0);g.addColorStop(0,'rgba(12,8,24,0)');g.addColorStop(1,'rgba(12,8,24,.55)');c.fillStyle=g;c.fillRect(X-30,30,40,1030);c.fillStyle='#2a1c18';c.fillRect(X+10,44,B_-18,1004);const p=pl('perkament');p&&c.drawImage(p,X,20,B_,1050);
 for(let i=0;i<6;i++){const y=Y(i),s=i<2?-9:i-2<3?T[i-2]+.55:99,u=t-s;
  // eerst alleen een lege kring in inkt; elke ronde komt er een zegel bij
  cirkel(zx,y,44,'rgba(120,84,50,.13)',2.6,'#5a3a29');c.setLineDash([5,8]);cirkel(zx,y,36,null,1.8,'#8a6a4a');c.setLineDash([]);legerplekR(i,i<5?EIG[i]:null,i<2?1:uit(P(u,1.25,1.6)));
  if(i)met(()=>schrift(ROM[i],0,0,32,{k:i===r?'#a3172a':'#4a3026',b:0}),nx,y-26,i===r?1.2+.06*golf(t,.7):1);
  if(i===r&&u>.2)gloed(zx,y,120,'#ffcf7a',.4+.12*golf(t,.6));
  if(u>-.35){const e=inn(P(u,-.35,0)),na=u>0?Math.exp(-u*10)*.12:0;if(i>1&&u<0){c.save();c.globalAlpha*=.35*e;c.fillStyle=INK;c.beginPath();c.arc(zx+14*(1-e)*3,y+20*(1-e)*3,46,0,TAU);c.fill();c.restore()}met(()=>ZEGEL.B(zegelRij[i],45,t),zx,y-(i>1?(1-e)*150:0),i>1?mix(2.1,1,e)*(1-na):1,i>1?(1-e)*-.4:0,Math.min(1,(u+.35)*8));
   if(i>1){ring(zx,y,uit(P(u,0,.4))*100,12,'#fff1c0',1-P(u,0,.4));}}
  if(i<2||u>1.1)stuk(EIG[i],nx,y+26-(i<2?0:(1-stuit(P(u,1.1,1.5)))*90),{s:.66})}
 },strookCam(t,10),[Math.max(0,...T.map(s=>env(t,s+.55,s+.75,.01,.18)))*5,t])}};

// ===== s10.js
// Vierde ronde: het perkament staat nu op elk bord, met de plek van je stuk in jouw kleur.
const ZR=[128,296,464,632,800,968].map(y=>[1477,y]),NX=1554,LK=['#a9cdf2','#f5a7b4','#d3b4f2','#fad09a'];
const legerplekR=(i,k=null,u=1,k0=null)=>{const y=ZR[i][1]+16;cirkel(NX,y,27,k0===null?'rgba(120,84,50,.15)':LK[k0],2.6,'#5a3a29');if(k!==null&&u>0){c.save();c.beginPath();c.arc(NX,y,25.5,0,TAU);c.clip();c.fillStyle=LK[k];c.beginPath();c.arc(NX,y,27*u,0,TAU);c.fill();c.restore()}};
const zegelOpRol=(i,t)=>met(()=>ZEGEL.B(zegelRij[i],45,t),...ZR[i]);
// n = zoveel zegels liggen er al, zonder = van dit zegel tekent de scène het stuk zelf
const rol=(t,{n=2,zonder=-1}={})=>{const X=1378,b=246,g=c.createLinearGradient(X-30,0,X+10,0);g.addColorStop(0,'rgba(12,8,24,0)');g.addColorStop(1,'rgba(12,8,24,.55)');c.fillStyle=g;c.fillRect(X-30,30,40,1030);c.fillStyle='#2a1c18';c.fillRect(X+10,44,b-18,1004);const p=pl('perkament');p&&c.drawImage(p,X,20,b,1050);
 ZR.forEach(([x,y],i)=>{cirkel(x,y,44,'rgba(120,84,50,.13)',2.6,'#5a3a29');c.setLineDash([5,8]);cirkel(x,y,36,null,1.8,'#8a6a4a');c.setLineDash([]);if(i)met(()=>schrift(ROM[i],0,0,32,{k:i===1?'#a3172a':'#4a3026',b:0}),NX,y-28);
  if(i!==zonder)legerplekR(i,i<n?EIG[i]:null);if(i<n){zegelOpRol(i,t);if(i!==zonder)stuk(EIG[i],NX,y+26,{s:.66})}})};
// er wordt een zegel op het perkament gestempeld
const stempelR=(i,t,s)=>{const u=t-s,[x,y]=ZR[i];if(u<-.3)return;const e=inn(P(u,-.3,0));met(()=>zegelB(STEMPEL,45),x,y-(1-e)*150,mix(2.1,1,e)*(1-(u>0?Math.exp(-u*10)*.12:0)),(1-e)*-.4,Math.min(1,(u+.3)*8));if(u>0){ring(x,y,uit(P(u,0,.45))*120,14,'#fff1c0',1-P(u,0,.45));gloed(x,y,150,'#ffcf7a',env(u,0,1,.05,.6)*.6)}};

// De Geliefden als je zelf niet betaalt: alleen je bondgenoot trekt, jouw helft blijft leeg achter
S.geE={d:3,f(t){wereld(()=>bordN(t));weg8(t,3,()=>{vol('#1a0a1e',.3*io(P(t,0,.3))*(1-io(P(t,2.6,2.95))));const e=inn(P(t,.15,.62)),X=W/2,Y=450,na=t>.62?Math.exp(-(t-.62)*7):0,op=uit(P(t,.85,1.2)),dof=io(P(t,1.0,1.45)),zak=inn(P(t,1.2,2.3));gloed(X,Y,480,'#ff7a6a',.6*P(t,.6,.7)*(1-op*.6));
 if(t>.62)ring(X,Y,uit(P(t,.62,1.2))*620,46,'#ffb0a0',1-P(t,.62,1.2));
 // de lege plek waar jouw kaart had gelegen
 const lp=env(t,1.35,2.8,.3,.4);if(lp>0){c.save();c.globalAlpha*=lp*.85;c.setLineDash([16,13]);inkt(rrect(X-440-85,640-146,170,292,12),'rgba(16,10,28,.45)',4,'#8f9ab8');c.restore();stuk(0,X-440+88,640+146,{s:2.2*veer(P(t,1.35,1.65))})}
 const i=pl('hart');if(i)for(const z of [-1,1]){const mijn=z<0,d=(1-e)*900+op*(mijn?74:62),b=430,g=b*i.height/i.width;if(!mijn)gloed(X+z*d+90,Y,300,KL[1],.45*op);met(()=>{const p=new Path2D;p.moveTo(z*400,-260);[[0,-260],[16,-120],[-16,-60],[16,0],[-16,60],[16,120],[0,260]].forEach(([a,o])=>p.lineTo(a,o));p.lineTo(z*400,260);p.closePath();c.save();c.clip(p);c.drawImage(i,-b/2,-g/2,b,g);if(mijn&&dof>0){c.globalAlpha*=dof;c.filter='grayscale(1) brightness(.6)';c.drawImage(i,-b/2,-g/2,b,g);c.filter='none'}c.restore();if(e<1||op>0)lijn('M0-150L16-120L-16-60L16 0L-16 60L16 120L6 150',mijn?(dof>.5?'#7d8498':KL[0]):KL[1],5,4)},X+z*d-(mijn?zak*26:0),Y+(mijn?zak*46:0),1+na*.16,z*((1-e)*.5+op*.12)-(mijn?zak*.16:0),mijn?1-.35*zak:1)}
 vonken(t,.62,X,Y,40,640,['#fff6dc','#ff9aa8','#ffd36b']);trek(t,.95,[X,Y],[X+440,640],1)})}};

// Inkomen: eerst alle mana, daarna pas de legers
S.inC={d:3.5,f(t){const [kx,ky,kb]=KP.kelkD,mond=ky-kb*.42,V=.55,br=[...[0,2].map(i=>[D.kelk[i][0],D.kelk[i][1]-34]),[672,412],ZR[0],ZR[1]].map(([x,y],i)=>({x,y,s:.25+i*.08})),bo=[26,25,17],L=1.35;let n=2,pe=2,ruw=0;br.forEach(b=>{if(t>b.s+V){n++;ruw=Math.max(ruw,Math.exp(-(t-b.s-V)*3))}pe+=veer(P(t,b.s+V,b.s+V+.4))});
 wereld(()=>{bordN(t);kelk('kelkD',t,kx,ky,kb,pe/8,ruw,n,Math.sin(t*9)*ruw*.03);
  bo.forEach((f,j)=>{const s=L+j*.13,[x,y]=LP(f),w=D.wiek[[17,18,19,20,25,26,27,28].indexOf(f)],v=env(t,s-.12,s+1.4,.12,.5),u=t-s;inkt(VP[f],null,10*v+.01);inkt(VP[f],null,5*v+.01,GOUD);prent('wiek',w[0],w[1],72*(1+.15*v),{r:t*.35+j+(u>0?12*(1-Math.exp(-u*2)):0)});
   deel(t,s,14,i=>({x:x+hz(i)*20,y,vx:hz(i,3)*250,vy:-170-h(i,2)*220,g:760,r:9+h(i,4)*7,l:.7,s:'graan',d:6}));hop8(t,s+.1,x,y+10,0,150,.38);if(u>.4)met(()=>{lijn('M-34 2h22M-23-9v22',GOUD,6,7);schrift('1',10,0,62,{k:GOUD})},x+58,y-40-uit(P(u,.4,.8))*30,1,0,env(t,s+.4,s+1.6,.1,.4))});
  br.forEach((b,i)=>{const u=P(t,b.s,b.s+V);gloed(b.x,b.y,110,MANA,env(t,b.s-.15,b.s+.4,.12,.3));if(u>0&&u<1)for(let j=3;j>=0;j--){const q=Math.max(0,u-j*.05),w=inn(q)*.5+q*.5;mDrup(mix(b.x,kx,w),mix(b.y,mond+16,w)-Math.sin(w*PI)*110,1.1-j*.2,j?.5:1)}ring(kx,mond+40,uit(P(t,b.s+V,b.s+V+.35))*85,14,'#c8fffa',1-P(t,b.s+V,b.s+V+.35),.6)})
 })}};

// Een zegel wisselt: de trap, en de plek loopt vol met jouw kleur
S.wcD={d:2.6,f(t){const zy=ZR[ZI][1],nx=NX,ny=zy+26,vl=P(t,.3,.72),bx=nx-50,B=[mix(1330,bx,vl),mix(zy+60,ny,vl)-Math.sin(vl*PI)*120],uh=io(P(t,.72,.86)),sch=inn(P(t,.86,.95)),th=io(P(t,1.1,1.36)),kl_=uit(P(t,1.32,1.72));
 wereld(()=>{legerplekR(ZI,NWP,kl_,OUDP);
  const u=t-.95;if(OUDP===null);else if(u<0)stuk(1,nx,ny,{s:.66,r:u>-.2?-.06*Math.sin(u*40):0});else if(u<1){const x=nx+u*210,y=ny-u*560+u*u*1250;met(()=>stuk(1,0,22,{s:.66,sch:0}),x,y-22,1,u*13)}
  if(t>.3){const X=mix(B[0]-uh*11+sch*28,nx,th),Y=B[1]-Math.sin(th*PI)*16;stuk(0,X,mix(Y,ny,th),{s:.66,r:(-.32*uh+.75*sch)*(1-th),sch:vl>=1?1:0})}
  klapT(t,.94,nx-13,ny-20,'#ffd84a',40);stofring(t,.72,bx,ny,4,60,BOT,5)},kamer(t,2.6,1430,zy+20,2.9,.3,.4),[env(t,.94,1.14,.01,.18)*7,t])}};

/* de weg van de camera langs de boerderijen van de oogst */
const OFPAD=()=>{const p=OF.map(f=>LP(f)).sort((a,b)=>a[0]-b[0]);return p.length>1?p:[p[0],[p[0][0]+1,p[0][1]]]};
return {S,B,KL,DK,W,H,VELD,D,ZR,
 zet(o){if(o.c)c=o.c;if(o.zegel)ZGL=o.zegel;if(o.kader!==undefined)KD=o.kader||KD0;if(o.basis)BASIS=o.basis;if(o.haak)HAAK=o.haak;if(o.wie!=null)WIE=o.wie;if(o.wz)WZ=o.wz;if(o.wp!==undefined)WP=o.wp;if(o.mond)MOND=o.mond;if(o.kost!=null)KOST=o.kost;if(o.doel!=null){DOEL=o.doel;O24=LP(DOEL)}if(o.ring){RINGV=o.ring;RINGY=o.ringY}if(o.volk)VOLK=o.volk;if(o.kv)KV=o.kv;if(o.stadk)STADK=o.stadk;if(o.lb)LB=o.lb;if(o.oud){OUD=o.oud;KIES=o.kies}if(o.mijn)MIJN8=o.mijn;if(o.zi!=null)ZI=o.zi;if(o.oudp!==undefined)OUDP=o.oudp;if(o.nwp!=null)NWP=o.nwp;if(o.stempel)STEMPEL=o.stempel;if(o.alles!=null)ALLES=o.alles;
  if(o.of&&o.of.length){OF=o.of;const p=OF.map(f=>LP(f));OFM=[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];OST=Math.min(.42,1.5/Math.max(1,OF.length-1))}},
 h:{P,mix,io,sn,veer,uit,inn,kl,golf,env,met,gloed,stofring,lijn,inkt,omdraai,meld,zegelB,schrift,vol,ring,wereld,LP,prent,nacht,deel,vonken,kaart,cirkel,stuk,mars,boog,bocht,inMond,mondLicht,vlag,zwaard,laarsI,langs,doemrand,dood,donkerVlek,rand,TAU,zwaardH,zwSchaduw,portret,vloei,VP,hz,kelk,mDrup}};
})();
