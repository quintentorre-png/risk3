// Tekenkern van de schetsen. Alles staat op één canvas, in bordmaten (1635 bij 1090).
// Een scène is een zuivere functie van de tijd: f(t) tekent het beeld op tijdstip t en onthoudt niets.
// Daardoor kun je vooruit- en terugspoelen, vertragen en elk beeldje los nakijken.
const W=1635,H=1090,INK='#18121e',BOT='#f4ead0',GOUD='#ffd23f',MANA='#7fe3ee',BLOED='#a3172a',NACHT='#0b1030',PI=Math.PI,TAU=PI*2;
const KL=['#4d92dd','#e8455f','#a263e0','#f39a2c'],DK=['#1d3f70','#6e1730','#44216b','#7a4308'];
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
const camera=(x,y,z=1,vrij=0)=>{if(!vrij){x=kl(x,W/2/z,W-W/2/z);y=kl(y,H/2/z,H-H/2/z)}c.translate(W/2,H/2);c.scale(z,z);c.translate(-x,-y)};
const wereld=(f,[x,y,z,vrij]=[W/2,H/2,1],[k=0,t=0]=[])=>{c.save();if(k>.05){z=Math.max(z,1+k/500);c.translate(hz(Math.floor(t*40),1)*k,hz(Math.floor(t*40),2)*k)}camera(x,y,z,vrij);f();c.restore()};
const vol=(kleur,a=1)=>{if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=kl(a);c.fillStyle=kleur;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()};
const meng=(m,f)=>{c.save();c.globalCompositeOperation=m;f();c.restore()};
const pl=k=>B[k]&&B[k].width?B[k]:null;
const prent=(k,x,y,b,{r=0,a=1,sx=1,sy=1,ax=.5,ay=.5,f=''}={})=>{const i=pl(k);if(!i||a<=0)return;const hh=b*i.height/i.width;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);c.globalAlpha*=kl(a);if(f)c.filter=f;c.drawImage(i,-b*ax,-hh*ay,b,hh);c.restore()};
const VP=VELD.map(v=>new Path2D(v.d));
const tekenBord=()=>{const i=pl('kaart');i?c.drawImage(i,0,0,W,H):(c.fillStyle='#14314f',c.fillRect(0,0,W,H))};
const inVeld=(q,f)=>{c.save();c.clip(VP[q]);f();c.restore()};
// donkere lucht boven het bord, voor als de camera omhoog kijkt
const lucht=(t,k='#07050f',a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle='#07050f';c.fillRect(-3000,-3000,8000,2992);const g=c.createLinearGradient(0,-10,0,190),q=rgb(k).join();g.addColorStop(0,`rgba(${q},1)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fillRect(-3000,-12,8000,204);c.restore()};
const LP=f=>{const v=VELD[f];return f===0?[672,655]:v.t==='Manabron'?[v.nat[0]+8,v.nat[1]+66]:v.t==='Boerderij'?[v.c[0],v.c[1]+48]:v.c};

// ---------- licht ----------
const GL={};const rgb=k=>{k=k.replace('#','');return [0,2,4].map(i=>parseInt(k.substr(i,2),16))};
const gloedB=k=>{if(GL[k])return GL[k];const d=document.createElement('canvas');d.width=d.height=128;const x=d.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64),q=rgb(k).join();for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(${q},${((1-i/8)**2).toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,128,128);return GL[k]=d};
const gloed=(x,y,r,k='#ffe7a0',a=1,sy=1)=>{if(a<=.004||r<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=kl(a);c.drawImage(gloedB(k),x-r,y-r*sy,r*2,r*2*sy);c.restore()};
const donkerVlek=(x,y,r,k='#000000',a=1,sy=1)=>{if(a<=.004)return;c.save();c.globalAlpha*=kl(a);c.drawImage(gloedB(k),x-r,y-r*sy,r*2,r*2*sy);c.restore()};
const ring=(x,y,r,b,k='#ffffff',a=1,sy=1)=>{if(a<=0||r<=0)return;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.scale(1,sy);const q=rgb(k).join(),g=c.createRadialGradient(0,0,Math.max(0,r-b),0,0,r+b);g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(.6,`rgba(${q},${.8*a})`);g.addColorStop(.72,`rgba(255,255,255,${.6*a})`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,r+b,0,TAU);c.fill();c.restore()};
// het hele bord donker, met een lichte plek
const nacht=(a,x,y,r,k=NACHT,sy=.75)=>{if(a<=0)return;const q=rgb(k).join();c.save();c.translate(x??W/2,y??H/2);c.scale(1,sy);const g=c.createRadialGradient(0,0,r*.25||1,0,0,r||1);g.addColorStop(0,`rgba(${q},${r?0:a})`);g.addColorStop(1,`rgba(${q},${a})`);c.fillStyle=g;c.fillRect(-4000,-4000,8000,8000);c.restore()};
const rand=(k='#000000',a=.6)=>{const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95),q=rgb(k).join();g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(1,`rgba(${q},${a})`);c.fillStyle=g;c.fillRect(0,0,W,H)};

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
const stuk=(p,x,y,{ruiter=false,s=1.3,r=0,a=1,sx=1,sy=1,sch=1,f=''}={})=>{const b=ruiter?66:44;if(sch>0){c.save();c.globalAlpha*=.38*a*sch;c.fillStyle=INK;c.beginPath();c.ellipse(x+3*s,y+3*s,b*.42*s,8*s,0,0,TAU);c.fill();c.restore()}prent((ruiter?'ruiter':'leger')+p,x,y+6*s,b*s,{r,a,sx,sy,ay:1,f})};
const HOEK=[[0,0],[42,10],[-42,12],[17,36],[-23,38],[58,40]];
const groep=(p,x,y,n,o={})=>{for(let i=0;i<n;i++)stuk(p,x+HOEK[i][0],y+HOEK[i][1],typeof o==='function'?o(i):o)};
const stad=(k,x,y,b=88,o={})=>prent(k,x,y,b,{ay:.89,...o});
// een stuk dat van a naar b hopt; q = 0..1
const hop=(p,x1,y1,x2,y2,q,n=3,o={})=>{const f=q*n%1,b=q<=0||q>=1?0:Math.sin(f*PI),l=q>0&&q<1?(Math.floor(q*n)%2?1:-1)*.09*b:0;const x=mix(x1,x2,q),y=mix(y1,y2,q);c.save();c.globalAlpha*=.3;c.fillStyle=INK;c.beginPath();c.ellipse(x+4,y+4,20*(1-b*.35),7*(1-b*.35),0,0,TAU);c.fill();c.restore();stuk(p,x,y-b*(o.hoog||24),{...o,sch:0,r:l+(x2>x1?.05:-.05)*(b>0?1:0),sy:1+b*.05-(b<.12&&q>0&&q<1?.1:0),sx:1-b*.03});return[x,y,b]};
const langs=(pts,q)=>{let L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const d=kl(q)*L.at(-1);let i=1;while(i<L.length-1&&L[i]<d)i++;const u=(d-L[i-1])/(L[i]-L[i-1]||1);return[mix(pts[i-1][0],pts[i][0],u),mix(pts[i-1][1],pts[i][1],u),Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0])]};
const bocht=(pts,n=14)=>{const o=[];for(let i=0;i<pts.length-1;i++){const p=[pts[i-1]||pts[i],pts[i],pts[i+1],pts[i+2]||pts[i+1]];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(a=>.5*(2*p[1][a]+(p[2][a]-p[0][a])*t+(2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t*t+(3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*t**3)))}}o.push(pts.at(-1));return o};
const vlag=(p,x,y,t,s=1,q=1)=>met(()=>{lijn('M0 0V-74','#f0e4c4',4);const g=i=>golf(t,1.3,-i*.9)*4*(i/4),X=i=>3+i*13*q,p1=[0,1,2,3,4].map(i=>[X(i),-72+g(i)]),p2=[4,3,2,1,0].map(i=>[X(i),-40+g(i)]);inkt(veelh([...p1,...p2]),KL[p],4);cirkel(0,-77,5,GOUD,3)},x,y,s);
const bezet=(z=1)=>{groep(0,...LP(22),3);stuk(0,...LP(21),{ruiter:true});groep(1,LP(10)[0],LP(10)[1],3);stuk(1,...LP(11),{ruiter:true});if(z)groep(2,...LP(24),2);groep(2,...LP(16),2);groep(3,...LP(23),2);groep(3,...LP(15),2)};
const druppel=(x,y,s=1,r=0,a=1)=>met(()=>{inkt('M0-20C11-5 16 3 16 11A16 16 0 0 1-16 11C-16 3-11-5 0-20Z',MANA,4);inkt('M-8 11a8 8 0 0 0 6 8',null,3.4,'#fff')},x,y,s,r,a);
const schrift=(s,x,y,g=60,{k='#fff',b=.16,a=1,f='Goudy',ls=0}={})=>{c.save();c.globalAlpha*=kl(a);c.font=`${g}px ${f}`;c.textAlign='center';c.textBaseline='middle';if(ls)c.letterSpacing=ls+'px';if(b){c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=g*b;c.strokeText(s,x,y)}c.fillStyle=k;c.fillText(s,x,y);c.restore()};

// ---------- kaarten ----------
const rrect=(x,y,b,g,r)=>{const p=new Path2D;p.roundRect(x,y,b,g,r);return p};
// kaart plat; bron is een prent of een canvas
const kaart=(bron,x,y,b=300,{r=0,a=1,sx=1,glim=-1,hoes=true}={})=>{const g=b*12/7,i=typeof bron==='string'?pl(bron):bron;met(()=>{c.fillStyle='rgba(12,8,18,.5)';c.fill(rrect(-b/2+5,-g/2+9,b,g,b*.05));c.save();c.clip(rrect(-b/2,-g/2,b,g,b*.05));if(i)c.drawImage(i,-b/2,-g/2,b,g);else{c.fillStyle='#16243f';c.fillRect(-b/2,-g/2,b,g)}if(glim>=0&&glim<=1){c.globalCompositeOperation='lighter';const gx=mix(-b*1.3,b*1.3,glim),q=c.createLinearGradient(gx-b*.4,0,gx+b*.4,b*.25);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(-b/2,-g/2,b,g)}c.restore();inkt(rrect(-b/2,-g/2,b,g,b*.05),null,b*.018);if(hoes)inkt(rrect(-b/2-b*.022,-g/2-b*.022,b*1.044,g+b*.044,b*.06),null,b*.008,'rgba(255,255,255,.55)')},x,y,1,r,a);if(sx!==1);};
// kaart in de ruimte: draait om zijn staande as, met perspectief (in smalle stroken getekend)
const kaart3=(voor,achter,x,y,b,hoek,kantel=0,a=1)=>{const g=b*12/7,ca=Math.cos(hoek),sa=Math.sin(hoek),vz=ca>=0,i=pl(vz?voor:achter);if(!i)return;const n=40,D3=b*4.2,pr=u=>{const X=u*ca*b,Z=u*sa*b,k=D3/(D3+Z);return[X*k,k]};met(()=>{const N=[pr(-.5),pr(.5)];c.save();c.translate(b*.05,b*.09);c.fillStyle='rgba(8,6,16,.45)';c.fill(veelh([[N[0][0],-g/2*N[0][1]],[N[1][0],-g/2*N[1][1]],[N[1][0],g/2*N[1][1]],[N[0][0],g/2*N[0][1]]]));c.restore();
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
