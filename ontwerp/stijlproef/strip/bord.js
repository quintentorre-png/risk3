(function(){
'use strict';
// ---------- projectie: plattegrond (x,y) + hoogte z naar scherm ----------
const CO=Math.cos(Math.PI/6), SI=.5, SQ=.62, LV=14, OF=5;
const P=(x,y,z=0)=>[+(x*CO-y*SI).toFixed(1), +((x*SI+y*CO)*SQ-z).toFixed(1)];
const MAT=z=>`matrix(${CO} ${SI*SQ} ${-SI} ${(CO*SQ).toFixed(5)} 0 ${-z})`;
const pts=a=>a.map(p=>p.join(' ')).join('L');
const poly=(a,f,k='l')=>`<path class="${k}" fill="${f}" d="M${pts(a)}Z"/>`;
const line=(a)=>`<path class="l" fill="none" d="M${pts(a)}"/>`;
const PAL={ // vloer, vloer schaduw, rand, zuidmuur, oostmuur, dak, dak donker
 b:{f:'#6CCBF5',s:'#3F93E0',r:'#C2ECFB',z:'#3F93E0',o:'#2560B8',d:'#2453C4',dd:'#17348F'},
 r:{f:'#FF9DBE',s:'#F2618F',r:'#FFD6DF',z:'#F2618F',o:'#C2306C',d:'#E22A70',dd:'#A01655'},
 g:{f:'#63D08F',s:'#2FA87C',r:'#C4F2B8',z:'#2FA87C',o:'#17786A',d:'#0F8F63',dd:'#0A5C52'},
 a:{f:'#FFA547',s:'#F0702E',r:'#FFDA96',z:'#F0702E',o:'#BF4325',d:'#EA4E1C',dd:'#A62D1A'},
 n:{f:'#FFE76B',s:'#E9B93C',r:'#FFF6BE',z:'#EDBE3F',o:'#BC8A2B',d:'#E9B93C',dd:'#BC8A2B'},
 x:{f:'#A52E78',s:'#6C1F5E',r:'#E27BA0',z:'#7C2466',o:'#4A1549',d:'#E8364F',dd:'#A31B45'}
};
const CR='#FFF8E1', CRs='#F0DDB4', L='#6B0F2E', VI='#7B3FE4', VIl='#D9C2FF', VId='#4C1FA8';
const V=window.VELDEN;
// ---------- partij halverwege ----------
const EIG={b:[9,17,21,25,13,3,29],r:[10,18,22,26,7],g:[11,19,23,27,15,4],a:[12,20,24,28,8],x:[0,30,31,32]};
V.forEach(v=>v.e='n'); for(const k in EIG)EIG[k].forEach(i=>V[i].e=k);
const LEG={9:4,17:3,21:6,25:2,13:2,3:1,29:3, 10:5,18:2,22:3,26:4,7:2, 11:3,19:4,23:2,27:2,15:5,4:1, 12:6,20:2,24:3,28:3,8:2, 0:8,30:3,31:3,32:3};
const STAD={9:[1,2],21:[0],25:[1],10:[1,3],22:[1],18:[1],11:[2],23:[0],27:[1],12:[1,2],20:[1]};
V.forEach((v,i)=>{v.a=LEG[i]||0;v.z=v.l*LV;v.b=(STAD[i]||[]).slice();
  const vol={C:[],D:v.c.map((_,k)=>k),M:[0],F:[0],W:[0],2:[],3:[0]}[v.t]; v.s=v.c.map((_,k)=>k).filter(k=>!vol.includes(k));});
const CEL={}; V.forEach((v,i)=>v.c.forEach((c,k)=>CEL[c]=[i,k]));
const wie=(a,b)=>{const q=CEL[[a,b]];return q?q[0]:-1};
const X=a=>a*48.5, Y=b=>b*84;
const GR=-96; // voet van de citadel

// ---------- bouwstenen ----------
function doos(x0,y0,x1,y1,z0,z1,c){return poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],c.z)+poly([P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1)],c.o)+poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],c.t)}
const ell=(x,y,z,r,f,k='l')=>{const p=P(x,y,z);return `<ellipse class="${k}" fill="${f}" cx="${p[0]}" cy="${p[1]}" rx="${r}" ry="${(r*SQ).toFixed(1)}"/>`};
function cil(x,y,r,z0,z1,c){const a=P(x,y,z0),b=P(x,y,z1),q=(r*SQ).toFixed(1),m=r*.25;const my=(SQ*Math.sqrt(r*r-m*m));
 return `<path class="n" fill="${c.z}" d="M${b[0]-r} ${b[1]}V${a[1]}A${r} ${q} 0 0 0 ${a[0]+r} ${a[1]}V${b[1]}Z"/><path class="n" fill="${c.o}" d="M${b[0]+m} ${b[1]+my}V${a[1]+my}A${r} ${q} 0 0 0 ${a[0]+r} ${a[1]}V${b[1]}Z"/><path class="l" fill="none" d="M${b[0]-r} ${b[1]}V${a[1]}A${r} ${q} 0 0 0 ${a[0]+r} ${a[1]}V${b[1]}"/>`+ell(x,y,z1,r,c.t)}
function kegel(x,y,r,z0,z1,c){const a=P(x,y,z0),b=P(x,y,z1),q=(r*SQ).toFixed(1),m=r*.25,my=SQ*Math.sqrt(r*r-m*m);
 return `<path class="l" fill="${c.z}" d="M${b[0]} ${b[1]}L${a[0]-r} ${a[1]}A${r} ${q} 0 0 0 ${a[0]+r} ${a[1]}Z"/><path class="n" fill="${c.o}" d="M${b[0]} ${b[1]}L${a[0]+m} ${a[1]+my}A${r} ${q} 0 0 0 ${a[0]+r} ${a[1]}Z"/>`}
function koepel(x,y,r,z,h,c){const a=P(x,y,z),q=(r*SQ).toFixed(1);const t=a[1]-h;
 return `<path class="l" fill="${c.z}" d="M${a[0]-r} ${a[1]}C${a[0]-r} ${a[1]-h*.7} ${a[0]-r*.35} ${t+h*.12} ${a[0]} ${t}C${a[0]+r*.35} ${t+h*.12} ${a[0]+r} ${a[1]-h*.7} ${a[0]+r} ${a[1]}A${r} ${q} 0 0 1 ${a[0]-r} ${a[1]}Z"/><path class="n" fill="${c.o}" d="M${a[0]} ${t}C${a[0]+r*.35} ${t+h*.12} ${a[0]+r} ${a[1]-h*.7} ${a[0]+r} ${a[1]}A${r} ${q} 0 0 1 ${a[0]+r*.3} ${a[1]+r*SQ*.95}C${a[0]+r*.55} ${a[1]-h*.5} ${a[0]+r*.2} ${t+h*.2} ${a[0]} ${t}Z"/>`}
const mast=(x,y,z,h)=>line([P(x,y,z),P(x,y,z+h)]);
// boog in een zuidmuur (y vast) of oostmuur (x vast)
function boogpts(u,w,z0,h,f){const o=[f(u-w/2,z0)];const r=w/2;for(let i=0;i<=10;i++){const a=Math.PI-i*Math.PI/10;o.push(f(u+r*Math.cos(a),z0+h-r+r*Math.sin(a)))}o.push(f(u+w/2,z0));return o}
const bogZ=(x,y,w,z0,h,f,k='l')=>poly(boogpts(x,w,z0,h,(u,z)=>P(u,y,z)),f,k);
const bogO=(x,y,w,z0,h,f,k='l')=>poly(boogpts(y,w,z0,h,(u,z)=>P(x,u,z)),f,k);
function piramide(x0,y0,x1,y1,z0,h,c){const t=P((x0+x1)/2,(y0+y1)/2,z0+h);return poly([P(x0,y1,z0),P(x1,y1,z0),t],c.z)+poly([P(x1,y0,z0),P(x1,y1,z0),t],c.o)}
function zadel(x0,y0,x1,y1,z0,h,c,wz){const m=(y0+y1)/2;return poly([P(x0,m,z0+h),P(x1,m,z0+h),P(x1,y1,z0),P(x0,y1,z0)],c.z)+poly([P(x1,y0,z0),P(x1,y1,z0),P(x1,m,z0+h)],wz)}

// schaduw op de vloer, in plattegrondmaten: licht komt van linksvoor
const SV=[.62,-.36];
function sch(x0,y0,x1,y1,h){const a=SV[0]*h,b=SV[1]*h;return `<path d="M${x0} ${y0}L${x0+a} ${y0+b}L${x1+a} ${y0+b}L${x1+a} ${y1+b}L${x1} ${y1}L${x0} ${y1}Z"/>`}
function schc(x,y,r,h){const a=SV[0]*h,b=SV[1]*h,n=Math.hypot(a,b)||1,p=-b/n*r,q=a/n*r;return `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x+a}" cy="${y+b}" r="${r}"/><path d="M${x+p} ${y+q}L${x+a+p} ${y+b+q}L${x+a-p} ${y+b-q}L${x-p} ${y-q}Z"/>`}

// ---------- omtrek van een veld als stenen verband ----------
function omtrek(v){const S=new Map();const add=(p,q)=>{const k=p+'|'+q,r=q+'|'+p;if(S.has(r))S.delete(r);else S.set(k,[p,q])};
 v.c.forEach(([a,b])=>{const l=a-1,m=a,r=a+1,t=2*b-1,o=2*b+1;const c=[[l,t],[m,t],[r,t],[r,o],[m,o],[l,o],[l,t]].map(p=>p.join());for(let i=0;i<6;i++)add(c[i],c[i+1])});
 const nx={};for(const [p,q] of S.values())(nx[p]=nx[p]||[]).push(q);const lus=[];
 while(Object.keys(nx).length){const s=Object.keys(nx)[0];let c=s;const o=[];do{o.push(c);const n=nx[c].pop();if(!nx[c].length)delete nx[c];c=n}while(c!==s);
  const q=o.map(k=>k.split(',').map(Number));lus.push(q.filter((p,i)=>{const a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length];return !((a[0]===p[0]&&p[0]===b[0])||(a[1]===p[1]&&p[1]===b[1]))}))}
 return lus}
const PLAN=p=>[X(p[0]),p[1]*42];

// ---------- veldinhoud ----------
let sid=0; const rnd=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(77);
function mannetje(x,y,z,c,cd,h=17){const p=P(x,y,z),a=p[0],b=p[1];return `<path class="l" fill="${c}" d="M${a-4.6} ${b}L${a-2.6} ${b-h*.68}Q${a-2.8} ${b-h} ${a} ${b-h}Q${a+2.8} ${b-h} ${a+2.6} ${b-h*.68}L${a+4.6} ${b}Z"/><path class="n" fill="${cd}" d="M${a+.8} ${b-.5}L${a+.6} ${b-h*.6}L${a+2.2} ${b-h*.66}L${a+4.1} ${b-.5}Z"/><path fill="${CR}" d="M${a-1.7} ${b-h*.72}h2.6v-2.3h-2.6z"/>`}
function palm(x,y,z,h=26){const p=P(x,y,z),t=[p[0]+3,p[1]-h];let s=`<path class="l" fill="none" d="M${p}Q${p[0]-1} ${p[1]-h*.6} ${t}"/><path class="l" fill="none" d="M${p[0]+2} ${p[1]}Q${p[0]+1.5} ${p[1]-h*.6} ${t}"/>`;
 for(const [dx,dy,f] of [[-14,1,'#12907A'],[14,3,'#0B6A66'],[-11,-9,'#1FB58A'],[11,-8,'#12907A'],[-6,8,'#0B6A66'],[8,9,'#0B6A66'],[1,-13,'#1FB58A']])s+=`<path class="l" fill="${f}" d="M${t}Q${t[0]+dx*.5} ${t[1]+dy-7} ${t[0]+dx} ${t[1]+dy}Q${t[0]+dx*.4} ${t[1]+dy-1} ${t}Z"/>`;return s}
function cipres(x,y,z,h=26){const [a,b]=P(x,y,z);return `<path class="l" fill="#1FB58A" d="M${a} ${b-h}Q${a-7} ${b-h*.3} ${a-3} ${b}H${a+3}Q${a+7} ${b-h*.3} ${a} ${b-h}Z"/><path class="n" fill="#0B6A66" d="M${a} ${b-h+1}Q${a+6} ${b-h*.3} ${a+2.8} ${b-.6}H${a+.8}Q${a+2.5} ${b-h*.4} ${a} ${b-h+1}Z"/>`}

const PL=[23,19]; // halve bouwplaats
function bouwplek(x,y,z){return doos(x-PL[0],y-PL[1],x+PL[0],y+PL[1],z,z+OF,{z:CRs,o:'#CDAE80',t:CR})+line([P(x-PL[0]+6,y-PL[1]+6,z+OF),P(x+PL[0]-6,y-PL[1]+6,z+OF),P(x+PL[0]-6,y+PL[1]-6,z+OF),P(x-PL[0]+6,y+PL[1]-6,z+OF),P(x-PL[0]+6,y-PL[1]+6,z+OF)])+line([P(x-6,y,z+OF),P(x+6,y,z+OF)])+line([P(x,y-6,z+OF),P(x,y+6,z+OF)])}
function stad(x,y,z,e){const p=PAL[e],w={z:CR,o:p.s,t:CR},d={z:p.d,o:p.dd,t:p.d};if(e==='n'){w.o='#E9B93C';d.z='#E8364F';d.o='#A31B45'}
 if(e==='x'){w.o='#C96A8E'}
 const y0=y-16,y1=y+16;let s='';z+=OF;const deur=(a,b,c=7,h=11)=>bogZ(a,b,c,z,h,L,'n');
 if(e==='b'||e==='n'){ // koepelstad
  s+=cil(x-14,y-9,6,z,z+38,w)+koepel(x-14,y-9,7,z+38,11,d)+mast(x-14,y-9,z+48,6);
  s+=doos(x-17,y-11,x+18,y+13,z,z+15,w)+deur(x-8,y+13)+deur(x+1,y+13)+deur(x+10,y+13)+bogO(x+18,y+1,8,z,11,L,'n');
  s+=cil(x+2,y,11.5,z+15,z+23,w)+koepel(x+2,y,13,z+23,19,d)+mast(x+2,y,z+41,9)}
 else if(e==='r'){ // spitsenstad
  s+=doos(x-6,y-14,x+9,y+1,z,z+42,w)+bogZ(x+1.5,y+1,5,z+27,10,L,'n')+bogO(x+9,y-6.5,5,z+27,10,L,'n')+piramide(x-7.5,y-15.5,x+10.5,y+2.5,z+42,27,d)+mast(x+1.5,y-6.5,z+68,7);
  s+=doos(x-18,y-6,x+19,y+13,z,z+13,w)+zadel(x-19,y-8,x+20,y+15,z+13,12,d,w.o)+deur(x-9,y+13,8,11)+deur(x+7,y+13,8,11)}
 else if(e==='g'){ // trappenstad
  s+=doos(x-20,y-16,x+20,y+16,z,z+12,w)+deur(x-11,y+16,7,9)+deur(x+11,y+16,7,9);
  s+=cipres(x-15,y-10,z+12,18)+doos(x-13,y-10,x+15,y+9,z+12,z+25,w)+bogZ(x+1,y+9,8,z+12,10,L,'n')+doos(x-6,y-6,x+9,y+4,z+25,z+37,w)+piramide(x-8,y-8,x+11,y+6,z+37,15,d)+mast(x+1.5,y-1,z+51,7);
  s+=cipres(x+16,y+12,z+12,15)}
 else { // poortstad
  s+=cil(x-12,y-7,8,z,z+37,w)+kegel(x-12,y-7,10,z+37,20,d).replace(/$/,'');
  s=cil(x-12,y-7,8,z,z+36,w)+kegel(x-12,y-7,10,z+36,z+56,d)+mast(x-12,y-7,z+55,6);
  s+=doos(x-12,y-5,x+13,y+7,z,z+22,w)+bogZ(x+1,y+7,12,z,17,L,'n')+doos(x-14,y-7,x+15,y+9,z+22,z+26,d);
  s+=cil(x+13,y+6,8,z,z+27,w)+kegel(x+13,y+6,10,z+27,z+45,d)+mast(x+13,y+6,z+44,6)}
 return s}
function berg(x,y,z){const q=(dx,dy,h)=>{const p=P(x+dx,y+dy,z+h);return p};
 const A='#FFF1D6',B='#E88FA0',C='#B4476F',D='#8C2A5C';
 const t1=q(-8,-14,64),t2=q(16,6,43),t3=q(-26,14,30);
 return poly([q(-42,-8,0),t1,q(4,20,0)],A)+poly([t1,q(36,-20,0),q(4,20,0)],C)+poly([t1,q(-14,-2,32),q(4,20,0),q(-3,2,30)],B,'n')+line([t1,q(-3,2,30),q(4,20,0)])
 +poly([t2,q(-8,24,0),q(20,32,0)],A)+poly([t2,q(42,10,0),q(20,32,0)],C)+poly([t2,q(14,18,20),q(20,32,0),q(20,20,16)],B,'n')
 +poly([t3,q(-46,18,0),q(-22,36,0)],A)+poly([t3,q(-22,36,0),q(-4,24,0)],C)
 +poly([t1,q(-17.500,-11,46),q(-12,-6,41),q(-7,-3,47),q(-1,-8,41),q(4,-15,46)],'#fff')+line([q(26,14,22),q(30,18,10)])+line([q(12,-10,40),q(20,-10,22)])}
function akkervloer(x,y){let s='';const k=['#F7D53C','#1FA58A','#FFE98A','#12907A'];for(let i=0;i<8;i++)s+=`<path class="l" fill="${k[i%4]}" d="M${x-43} ${y-36+i*9}h${i<4?52:86}v9h-${i<4?52:86}z"/>`;return s}
function boerderij(x,y,z){const w={z:CR,o:'#E9B93C',t:CR},d={z:'#E8364F',o:'#A31B45',t:'#E8364F'};let s='';
 for(let r=0;r<2;r++)for(let i=0;i<7;i++){const p=P(x-36+i*12,y+12+r*18,z);s+=`<path class="l" fill="none" d="M${p}v-8"/><path class="l" fill="#FFE98A" d="M${p[0]} ${p[1]-6}q-3 -4 0 -9q3 5 0 9z"/>`}
 let a=doos(x+12,y-32,x+42,y-10,z,z+15,w)+zadel(x+10,y-34,x+44,y-7,z+15,14,d,w.o)+bogZ(x+27,y-10,10,z,12,L,'n');
 const m=P(x+4,y-12,z+34);a+=cil(x+2,y-20,7,z,z+30,w)+kegel(x+2,y-20,9,z+30,z+42,d);
 for(let i=0;i<4;i++){const g=.5+i*Math.PI/2,c=Math.cos(g),q=Math.sin(g);a+=`<path class="l" fill="${CR}" d="M${m}L${(m[0]+c*21).toFixed(1)} ${(m[1]+q*21).toFixed(1)}L${(m[0]+c*21-q*6).toFixed(1)} ${(m[1]+q*21+c*6).toFixed(1)}L${(m[0]+c*5-q*5).toFixed(1)} ${(m[1]+q*5+c*5).toFixed(1)}Z"/>`}
 return a+s}
function bron(x,y,z){const w={z:CR,o:'#C9B4F2',t:CR};let s=cil(x,y,34,z,z+5,w)+cil(x,y,27,z+5,z+11,w)+ell(x,y,z+11,22,VI)+ell(x-2,y+1,z+11,14,VIl,'n');
 const p=P(x,y,z+18),a=p[0],b=p[1];
 s+=`<path class="n" fill="${VIl}" d="M${a-9} ${b+7}L${a-4} ${b-14}H${a+4}L${a+9} ${b+7}Z"/>`;
 s+=`<path class="l" fill="#EBDDFF" d="M${a} ${b-50}L${a-13} ${b-29}L${a} ${b-8}Z"/><path class="l" fill="${VI}" d="M${a} ${b-50}L${a+13} ${b-29}L${a} ${b-8}Z"/><path class="n" fill="${VId}" d="M${a+.5} ${b-24}L${a+12} ${b-29}L${a+.5} ${b-9}Z"/><path class="l" fill="none" d="M${a-13} ${b-29}L${a} ${b-24}L${a+13} ${b-29}"/>`;
 s+=`<path class="l" fill="none" d="M${a-20} ${b-33}A22 7 0 1 0 ${a+20} ${b-33}"/>`;
 return s}
function tunnelvloer(x,y){return `<path class="l" fill="${CR}" d="M${x-22} ${y}h44v42h-44z"/>`}
function tunnel(x,y,z,e){const p=PAL[e],w={z:p.z,o:p.o,t:p.r};let s='';const y1=y+4;
 s+=doos(x-40,y-34,x+40,y1,z,z+50,w)+doos(x-33,y-28,x+33,y1-8,z+50,z+57,w);
 // poort met ringen, steeds dieper
 const ring=(b,h,f,k)=>bogZ(x,y1,b,z,h,f,k);
 s+=ring(58,46,CR);const n=9;for(let i=0;i<n;i+=2){const f=a=>[29*Math.cos(a),17+29*Math.sin(a)],g=a=>[21*Math.cos(a),17+21*Math.sin(a)],a0=Math.PI-i*Math.PI/n,a1=a0-Math.PI/n;s+=poly([f(a0),f((a0+a1)/2),f(a1),g(a1),g((a0+a1)/2),g(a0)].map(q=>P(x+q[0],y1,z+q[1])),'#E8364F')}
 s+=ring(42,38,'#5E1440');
 const dp=(b,h,dx,f)=>poly(boogpts(x+dx,b,z,h,(u,q)=>P(u,y1,q)),f);
 s+=dp(33,31,3,'#43103A')+dp(24,23,6,'#2C0A33')+dp(13,14,8,'#FFE76B');
 // treden de grond in
 for(let i=0;i<4;i++)s+=poly([P(x-21+i*2,y1+.1,z+i*1.5),P(x+21,y1+.1,z+i*1.5),P(x+21,y1+.1,z+1.5+i*1.5),P(x-21+i*2,y1+.1,z+1.5+i*1.5)],i%2?'#C96A8E':'#8E3A72','n');
 s+=bogO(x+40,y-15,18,z,30,'#2C0A33')+bogO(x+40,y-17,8,z,18,'#FFE76B','n');
 return s}
function woestijnvloer(v,i){let s='';const c=v.c.map(q=>[X(q[0]),Y(q[1])]);
 c.forEach(([x,y],k)=>{const o=(k*13+i*7)%17-8;
  s+=`<path class="n" fill="#FFF3A6" d="M${x-46} ${y+8+o}Q${x-20} ${y-22+o} ${x+4} ${y-6+o}Q${x+22} ${y+6+o} ${x+46} ${y-8+o}Q${x+24} ${y+22+o} ${x+2} ${y+10+o}Q${x-20} ${y-2+o} ${x-46} ${y+8+o}Z"/><path class="n" fill="#F2A63A" d="M${x-46} ${y+8+o}Q${x-20} ${y-2+o} ${x+2} ${y+10+o}Q${x+24} ${y+22+o} ${x+46} ${y-8+o}Q${x+26} ${y+34+o} ${x} ${y+20+o}Q${x-22} ${y+8+o} ${x-46} ${y+8+o}Z"/><path class="l" fill="none" d="M${x-46} ${y+8+o}Q${x-20} ${y-22+o} ${x+4} ${y-6+o}Q${x+22} ${y+6+o} ${x+46} ${y-8+o}"/><path class="l" fill="none" d="M${x-30} ${y+28-o/2}q14 -7 30 0"/><path class="l" fill="none" d="M${x+4} ${y-27+o/3}q12 -6 26 0"/>`});return s}
function ruine(k,x,y,z){const w={z:'#EDBE3F',o:'#BC8A2B',t:'#FFF6BE'};
 if(k===0){ // gestrande reus: half begraven hoofd
  const [a,b]=P(x,y,z);return `<path class="l" fill="#FFF3A6" d="M${a-22} ${b+4}C${a-26} ${b-22} ${a-16} ${b-44} ${a+4} ${b-42}C${a+20} ${b-40} ${a+24} ${b-22} ${a+20} ${b-2}Q${a} ${b+10} ${a-22} ${b+4}Z"/><path class="n" fill="#E9A93A" d="M${a+5} ${b-41.5}C${a+20} ${b-40} ${a+23.5} ${b-22} ${a+19.5} ${b-2}Q${a+8} ${b+5} ${a-2} ${b+5}L${a+3} ${b-10}L${a-2} ${b-13}L${a+6} ${b-27}Z"/><path class="l" fill="none" d="M${a-15} ${b-25}Q${a-9} ${b-30} ${a-4} ${b-25}M${a-14} ${b-20}h9M${a+7} ${b-25}q5 -4 9 0M${a+7} ${b-20}h7M${a+4} ${b-26}L${a-1} ${b-12}h5M${a-9} ${b-4}q9 -3 16 0"/><path class="l" fill="#E8364F" d="M${a-20} ${b-31}C${a-15} ${b-46} ${a+18} ${b-48} ${a+22} ${b-29}Q${a} ${b-39} ${a-20} ${b-31}Z"/>`}
 if(k===1){let s='';for(let i=0;i<5;i++){const [a,b]=P(x-34+i*17,y,z);const h=[24,38,44,36,22][i];s+=`<path class="l" fill="${CR}" d="M${a-3} ${b+4}Q${a-16} ${b-h*.8} ${a+8} ${b-h}Q${a-8} ${b-h*.7} ${a+3} ${b+4}Z"/>`}return s}
 if(k===2)return doos(x-30,y-6,x-20,y+6,z,z+42,w)+doos(x+18,y-6,x+28,y+6,z,z+26,w)+doos(x-32,y-8,x-2,y+8,z+42,z+49,w)+doos(x+40,y+8,x+56,y+18,z,z+6,w);
 return doos(x-7,y-7,x+7,y+7,z,z+48,w)+piramide(x-7,y-7,x+7,y+7,z+48,12,{z:'#E8364F',o:'#A31B45'})+doos(x+22,y+8,x+44,y+17,z,z+8,w)}

// ---------- opbouw ----------
function bouw(svg){
 let defs='',grond='',obj=[],buiten=[];
 const O=(x,y,s,extra)=>obj.push({d:(x*SI+y*CO),s,extra});
 // wolkenbank en verre dingen achter de citadel
 const orde=V.map((v,i)=>i).sort((a,b)=>V[a].l-V[b].l);
 const trappen=[];
 for(const i of orde){const v=V[i],p=PAL[v.e],z=v.z;
  const lus=omtrek(v),pad=lus.map(l=>'M'+pts(l.map(PLAN))+'Z').join('');
  defs+=`<clipPath id="k${i}"><path d="${pad}"/></clipPath>`;
  let muur='';
  // muren: zuidhelften en oostzijde
  v.c.forEach(([a,b])=>{const x=X(a),y=Y(b);
   const m=(p0,p1,j,oost)=>{if(j===i)return;const zj=j<0?GR:V[j].z;if(zj>=z)return;let uit=muur;muur='';
    const kap=Math.max(zj,z-12);const F=oost?p.o:p.z;
    const q=(u,h)=>P(p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u,h);
    if(j<0){const f=oost?'#C08A2C':'#F5C945',g=oost?'#8F4A2E':'#C98A2C';
      muur+=poly([q(0,zj),q(1,zj),q(1,kap),q(0,kap)],f,'n');
      const br=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),n=oost?2:1;
      for(let k=0;k<n;k++){const u=(k+.5)/n,w=(oost?23:27)/br;const H=zj+22+(z-zj-34)*.72;const o=[q(u-w/2,zj)];for(let t=0;t<=8;t++){const A=Math.PI-t*Math.PI/8;o.push(q(u+w/2*Math.cos(A),H-12+12*Math.sin(A)))}o.push(q(u+w/2,zj));muur+=poly(o,g);
       const o2=[q(u-w/2+w*.26,zj)];for(let t=0;t<=8;t++){const A=Math.PI-t*Math.PI/8;o2.push(q(u+w*.13+w*.37*Math.cos(A),H-17+10*Math.sin(A)))}o2.push(q(u+w/2,zj));muur+=poly(o2,oost?'#6B2A33':'#A55A2C','n')}
      muur+=line([q(0,zj),q(0,kap)])+line([q(1,zj),q(1,kap)]);
      // steunbeer
      muur+=line([q(0,z-24),q(1,z-24)]);
    }
    {const zk=j<0?kap:zj;muur+=poly([q(0,zk),q(1,zk),q(1,z),q(0,z)],F,'n')}muur+=line([q(0,zj),q(1,zj)])+line([q(0,z),q(1,z)]);
    // kleine schietgaten in de muurband
    if(z-zj>=LV&&j>=0){const N=oost?5:3;for(let k=0;k<N;k++){const u=(k+.5)/N;muur+=poly([q(u-.035,z-10),q(u+.035,z-10),q(u+.035,z-4),q(u-.035,z-4)],oost?p.dd:p.o,'n')}}
    if(j<0){buiten.push({d:((p0[0]+p1[0])*SI+(p0[1]+p1[1])*CO)/2,s:muur});muur=uit}else muur=uit+muur;
   };
   const zl=wie(a-1,b+1),zr=wie(a+1,b+1),oo=wie(a+2,b);
   m([x-48.5,y+42],[x,y+42],zl,0);m([x,y+42],[x+48.5,y+42],zr,0);m([x+48.5,y+42],[x+48.5,y-42],oo,1);
   // hoeklijnen
   const hoek=(X0,Y0,js)=>{if(js.some(j=>j<0))return;const lo=js.map(j=>j<0?GR:V[j].z),t=Math.min(...lo);if(t<z)muur+=line([P(X0,Y0,Math.max(t,Math.min(...lo))),P(X0,Y0,z)])};
   if(zr!==i&&oo!==i)hoek(x+48.5,y+42,[Math.max(zr<0?-1:zr,-1),oo].map(q=>q));
   if(zl!==i&&wie(a-2,b)!==i)hoek(x-48.5,y+42,[zl]);
  });
  // vloer
  let vl=`<path class="vl" fill="${p.f}" d="${pad}"/>`;
  if(v.t==='D')vl+=woestijnvloer(v,i);
  if(v.t==='F')vl+=akkervloer(X(v.c[0][0]),Y(v.c[0][1]));
  if(v.t==='W')vl+=tunnelvloer(X(v.c[0][0])+7,Y(v.c[0][1]));
  // tegelwerk: een paar losse voegen, geen raster
  if('23CM'.includes(v.t))v.c.forEach(([a,b],k)=>{const x=X(a),y=Y(b);vl+=`<path class="l dun" fill="none" d="M${x-40} ${y+27}h14v8M${x+30} ${y-34}v9h12"/>`});
  let sh='';
  for(const w of V){if(w.z<=z)continue;const h=w.z-z;for(const[a,b]of w.c){const x=X(a),y=Y(b);if(v.c.some(c=>Math.abs(X(c[0])-x)<150&&Math.abs(Y(c[1])-y)<130))sh+=sch(x-48.5,y-42,x+48.5,y+42,h*1.15)}}
  grond+=`<g class="muur">${muur}</g><g class="veld" data-i="${i}" tabindex="-1"><g transform="${MAT(z)}" clip-path="url(#k${i})">${vl}${v.t==='F'?`<g fill="${p.o}" opacity=".5">`:`<g fill="${v.t==='D'?'#E9A93A':p.s}">`}<g>${sh}</g><g id="sh${i}"></g></g><path class="rand0" d="${pad}"/><path class="rand" stroke="${v.t==='C'?'#FFD93B':p.r}" d="${pad}"/></g><path transform="${MAT(z)}" class="l" fill="none" d="${pad}"/></g>`;
  v.pad=pad;
 }
 const schaduw={};const S=(i,s)=>schaduw[i]=(schaduw[i]||'')+s;
 // trappen tussen terrassen
 const gehad=new Set();
 V.forEach((v,i)=>v.c.forEach(([a,b])=>{const x=X(a),y=Y(b);
  [[wie(a-1,b+1),x-24,0],[wie(a+1,b+1),x+24,0],[wie(a+2,b),y-20,1]].forEach(([j,u,oo])=>{if(j<0||j===i)return;const k=Math.min(i,j)+'-'+Math.max(i,j);const d=v.z-V[j].z;if(d<LV||d>LV*3||gehad.has(k)||V[i].t==='W'||(V[j].t==='W'&&!oo))return;gehad.add(k);
   const n=Math.round(d/LV*3),st=d/n,tr=3.6,B=9;let s='';const c={z:CRs,o:'#CDAE80',t:CR};
   for(let q=n;q>=1;q--){const h=V[j].z+(n-q+0)*st;
    }
   if(oo){const ex=x+48.5;for(let q=0;q<n;q++)s+=doos(ex+q*tr,u-B,ex+(q+1)*tr,u+B,V[j].z,v.z-q*st,c);S(j,sch(ex,u-B,ex+n*tr*.6,u+B,d*.7));O(ex-30,u,s)}
   else{const ey=y+42;for(let q=0;q<n;q++)s+=doos(u-B,ey+q*tr,u+B,ey+(q+1)*tr,V[j].z,v.z-q*st,c);S(j,sch(u-B,ey,u+B,ey+n*tr*.6,d*.7));O(u,ey-30,s)}
  })}));
 let rn=0;
 V.forEach((v,i)=>{const z=v.z,c=v.c.map(q=>[X(q[0]),Y(q[1])]);
  if(v.t==='M'){const[x,y]=c[0];O(x,y,berg(x-3,y-3,z));S(i,`<path d="M${x-30} ${y-6}L${x+52} ${y-60}L${x+40} ${y+20}L${x+10} ${y+30}Z"/>`)}
  if(v.t==='F'){const[x,y]=c[0];O(x,y,boerderij(x,y,z));S(i,sch(x+12,y-32,x+42,y-10,24)+schc(x+2,y-20,7,40))}
  if(v.t==='3'){const[x,y]=c[0];O(x,y,bron(x,y,z));S(i,schc(x,y,34,8))}
  if(v.t==='W'){const[x,y]=c[0];O(x,y,tunnel(x+7,y-4,z,v.e));S(i,sch(x-33,y-38,x+47,y,50))}
  if(v.t==='D'){const g=c.reduce((q,r)=>[q[0]+r[0]/c.length,q[1]+r[1]/c.length],[0,0]);const x=c[0][0]+(c.length>2?0:8),y=c[0][1];O(x,y,ruine(rn,x,y,z));S(i,sch(x-18,y-6,x+18,y+6,34));const q=c[c.length-1];if(rn!==1)O(q[0]+10,q[1]+20,mannetje(q[0]+10,q[1]+20,z,'#E8364F','#A31B45',12));rn++}
  v.s.forEach(k=>{const[x,y]=plek(v,k);const id=i+'_'+k;const vol=v.b.includes(k);
   O(x,y,`<g class="plek${vol?' vol':''}" id="p${id}" data-i="${i}" data-k="${k}">${bouwplek(x,y,z)}<g class="stad">${vol?stad(x,y,z,v.e):''}</g></g>`);S(i,sch(x-PL[0],y-PL[1],x+PL[0],y+PL[1],OF)+(vol?sch(x-14,y-10,x+15,y+10,38):''))});
  // legers
  if(v.a){const[x,y]=staan(v,c);const e=PAL[v.e];const n=Math.min(3,v.a),pl=[[-8,-4],[8,-2],[0,8]].slice(0,n);let s='';
   pl.forEach(q=>{s+=mannetje(x+q[0],y+q[1],z,e.d,e.dd);S(i,sch(x+q[0]-2,y+q[1]-2,x+q[0]+3,y+q[1]+2,16))});
   const[a,b]=P(x,y,z),t=b-34;const br=v.a>9?17:13;
   s+=`<path class="l" fill="${v.e==='x'?'#43103A':'#fff'}" d="M${a-br+7} ${t-11}h${2*br-14}a10.5 10.5 0 0 1 0 21h-${br-10}l-3 6l-3 -6h-${br-8}a10.5 10.5 0 0 1 0 -21z"/><text class="tal" x="${a}" y="${t+6.3}" fill="${v.e==='x'?'#FFE76B':e.dd}">${v.a}</text>`;
   O(x+4,y+10,`<g class="leger">${s}</g>`)}
 });
 {const v=V[0],z=v.z,x=49,y=-22,w={z:'#FFD93B',o:'#C98A2C',t:'#FFF6BE'};let s=doos(x-13,y-12,x+13,y+12,z,z+8,w)+doos(x-8,y-7,x+8,y+7,z+8,z+58,w)+bogZ(x,y+7,8,z+12,34,L,'n')+doos(x-12,y-11,x+12,y+11,z+58,z+64,w);const[a,b]=P(x,y,z+66);s+=`<path class="l" fill="#FFD93B" d="M${a-15} ${b}L${a-19} ${b-22}L${a-9} ${b-11}L${a} ${b-29}L${a+9} ${b-11}L${a+19} ${b-22}L${a+15} ${b}Q${a} ${b+8} ${a-15} ${b}Z"/><path class="n" fill="#C98A2C" d="M${a+4} ${b-19}L${a+9} ${b-11}L${a+18} ${b-20}L${a+14.5} ${b-.3}Q${a+10} ${b+3} ${a+4} ${b+3.5}Z"/><path fill="#E8364F" class="l" d="M${a-4} ${b-6}l4 -6l4 6l-4 6z"/>`;O(x,y,s);S(0,sch(x-9,y-9,x+9,y+9,78));
  [[-136,30],[136,-34]].forEach(([p,q])=>{const t=P(p,q,z+52);O(p,q,doos(p-4,q-4,p+4,q+4,z,z+8,w)+mast(p,q,z+8,46)+`<path class="l" fill="#E8364F" d="M${t}l19 5v24l-9.5 -6l-9.500 1z"/>`);S(0,sch(p-2,q-2,p+2,q+2,46))})}
 // begroeiing op rustige plekken
 [[14,1,-38,34],[15,1,-38,34],[24,1,-40,34]].forEach(([i,k,dx,dy])=>{const v=V[i],x=X(v.c[k][0])+dx,y=Y(v.c[k][1])+dy;O(x,y,palm(x,y,v.z));S(i,schc(x+8,y-6,8,10))});
 obj.sort((a,b)=>a.d-b.d);
 // pilaren van de hoofdstad
 svg.innerHTML=`<defs>${defs}</defs><g id="lucht"></g><g id="buiten">${buiten.sort((a,b)=>a.d-b.d).map(o=>o.s).join("")}</g><g id="wolk1"></g><g id="grond">${grond}</g><g id="dingen">${obj.map(o=>o.s).join('')}</g><g id="voor"></g><g id="licht"></g>`;
 for(const i in schaduw)svg.querySelector('#sh'+i).innerHTML=schaduw[i];
}
function plek(v,k){const[x,y]=[X(v.c[k][0]),Y(v.c[k][1])];
 if(v.t==='M'||v.t==='F')return[x,y-6]; if(v.t==='C')return[x,y-8]; return[x+(k?0:0),y-8]}
function staan(v,c){
 if(v.t==='C')return[(c[0][0]+c[1][0])/2-1,28];
 if(v.t==='W')return[c[0][0]-33,c[0][1]+26];
 if(v.t==='3'){return[(c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2+24]}
 if(v.t==='D')return[c[1][0],c[1][1]];
 const a=c[0],b=c[1];if(a[1]===b[1])return[(a[0]+b[0])/2+9,a[1]+27];
 // schuine paren: naast de open plek
 const q=b;return[q[0]+(a[0]>b[0]?-32:32)*1.02+(a[0]>b[0]?0:4),q[1]+30]}
window.BORD={bouw,doos,cil,kegel,koepel,piramide,zadel,mannetje,palm,cipres,bogZ,bogO,mast,ell,V,PAL,stad,plek,P,MAT,sch,PL,poly,CO,X,Y};
})();
