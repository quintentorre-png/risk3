const INK='#f4eddd',BLK='#070607',TAU=Math.PI*2;
const GEM=['#2f6cf0','#e83d86','#17a868','#f39220'];
const DEEP=['#0b1f63','#5c0b35','#04432b','#6a3204'];
let seed=1;const sd=s=>{seed=s>>>0||1};
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*R(),lerp=(a,b,t)=>a+(b-a)*t;
let g;const use=c=>{g=c;g.lineCap='round';g.lineJoin='round'};
function cr(p,closed,n=10){const o=[],m=p.length,q=i=>closed?p[(i+m)%m]:p[Math.max(0,Math.min(m-1,i))];
 for(let i=0;i<(closed?m:m-1);i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);for(let s=0;s<n;s++){const t=s/n;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}
 if(!closed)o.push(p[m-1]);return o}
function rs(p,d,closed){if(closed)p=[...p,p[0]];const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 const T=L[L.length-1],n=Math.max(1,Math.round(T/d)),o=[];let k=1;for(let i=0;i<=n-(closed?1:0);i++){const s=T*i/n;while(k<L.length-1&&L[k]<s)k++;const a=p[k-1],b=p[k],l=L[k]-L[k-1]||1,t=(s-L[k-1])/l,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;o.push({x:lerp(a[0],b[0],t),y:lerp(a[1],b[1],t),tx:ux,ty:uy,nx:-uy,ny:ux,s:i/n})}return o}
function P(p,closed){const q=new Path2D();p.forEach((a,i)=>i?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));if(closed)q.closePath();return q}
const S=(q,w=1,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(q)},F=(q,c=INK)=>{g.fillStyle=c;g.fill(q)};
const dot=(x,y,r,c=INK)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const ring=(x,y,r,w=1,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
const ln=(a,b,c,d,w=1,k=INK)=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
const line=(p,w=1,c=INK,smooth=true)=>S(P(smooth?cr(p):p),w,c);
const clip=(q,f)=>{g.save();g.clip(q);f();g.restore()};
const at=(x,y,a,s,f)=>{g.save();g.translate(x,y);g.rotate(a);if(Array.isArray(s))g.scale(...s);else g.scale(s,s);f();g.restore()};
// verlopende penstreek
function taper(p,wf,c=INK,sm=true){const q=rs(sm?cr(p):p,2.5),a=[],b=[];for(const o of q){const w=typeof wf=='function'?wf(o.s):wf*Math.sin(Math.PI*Math.min(1,Math.max(.03,o.s)));a.push([o.x+o.nx*w/2,o.y+o.ny*w/2]);b.push([o.x-o.nx*w/2,o.y-o.ny*w/2])}F(P(a.concat(b.reverse()),true),c)}
function pearl(x,y,r,c=INK){dot(x,y,r+Math.max(.8,r*.3),BLK);dot(x,y,r,c);if(r>1.7){g.strokeStyle=BLK;g.lineWidth=r*.2;g.beginPath();g.arc(x,y,r*.55,.2,1.9);g.stroke();if(r>4)dot(x-r*.3,y-r*.3,r*.12,BLK)}}
function pearls(p,r=2.6,gap=1.2,closed,sm=false,c){for(const o of rs(sm?cr(p,closed):p,2*r+gap,closed))pearl(o.x,o.y,r,c)}
function graded(p,r0,r1,sm=true){const q=rs(sm?cr(p):p,1);let next=0;q.forEach((o,i)=>{if(i>=next){const r=r0+(r1-r0)*Math.sin(Math.PI*o.s);pearl(o.x,o.y,r);next=i+2*r+1}})}
function chain(p,l=9,w=1.3,sm=true,c=INK){const q=rs(sm?cr(p):p,l*.78);S(P(q.map(o=>[o.x,o.y])),l*.9,BLK);q.forEach((o,i)=>at(o.x,o.y,Math.atan2(o.ty,o.tx),1,()=>{if(i%2){g.beginPath();g.ellipse(0,0,l*.62,l*.36,0,0,TAU);g.strokeStyle=BLK;g.lineWidth=w+1.6;g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke()}else ln(-l*.5,0,l*.5,0,w*1.3,c)}))}
// stippels: d(x,y) = 0..1
function stip(x0,y0,x1,y1,st,d,r=.7,c=INK){g.fillStyle=c;for(let y=y0,j=0;y<y1;y+=st*.86,j++)for(let x=x0+(j%2)*st/2;x<x1;x+=st){const a=x+rr(-.42,.42)*st,b=y+rr(-.42,.42)*st,v=d(a,b);if(v>R()){g.beginPath();g.arc(a,b,r*rr(.7,1.25)*(.7+.5*v),0,TAU);g.fill()}}}
// bundel haarlijnen tussen twee sturende krommen
function bundle(A,B,n,w=1,o={}){A=rs(cr(A),4);B=rs(cr(B),4);const m=Math.max(A.length,B.length),pk=(q,t)=>{const f=t*(q.length-1),i=Math.min(q.length-2,f|0),u=f-i;return[lerp(q[i].x,q[i+1].x,u),lerp(q[i].y,q[i+1].y,u)]};
 for(let k=0;k<n;k++){const u0=(k+.5+rr(-.25,.25))/n,ph=rr(0,6),t0=(o.full?0:Math.max(0,rr(-.3,.25))),t1=o.full?1:Math.min(1,rr(.7,1.35)),pts=[];for(let i=0;i<=m;i++){const t=t0+(t1-t0)*i/m,u=u0+Math.sin(t*7+ph)*(o.wob??.02);const a=pk(A,t),b=pk(B,t);pts.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u)])}taper(pts,s=>w*rr(.85,1.1)*(.25+.75*Math.sin(Math.PI*Math.min(1,s*.93+.05))),o.c||INK,false)}}
const eye=(x,y,s,a=0,o={})=>at(x,y,a,s,()=>{const q=P([...cr([[-10,0],[-4,-5],[4,-5],[10,0]]),...cr([[10,0],[4,5],[-4,5],[-10,0]])],true);F(q,BLK);S(q,1.1);ring(0,0,4,1);dot(0,0,2.3);dot(0,0,1.1,BLK);if(o.lash)for(let i=-4;i<=4;i++){const X=i*2,Y=-5.4+X*X*.045;taper([[X,Y],[X*1.35,Y-3],[X*1.7,Y-6+Math.abs(i)*.4]],s=>1*(1-s*.8))}});
const star=(x,y,r,n=8,k=.2)=>{const p=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r*k:r*(i%4?.6:1);p.push([x+Math.sin(a)*q,y-Math.cos(a)*q])}F(P(p,true))};
const flower=(x,y,r,n=6,o=0)=>{for(let i=0;i<n;i++){const a=o+i*TAU/n;g.beginPath();g.ellipse(x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.42,r*.24,a,0,TAU);g.fillStyle=BLK;g.fill();g.strokeStyle=INK;g.lineWidth=r*.1;g.stroke();ln(x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35,x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75,r*.06)}dot(x,y,r*.22)};
const feather=(x,y,s,a)=>at(x,y,a,s,()=>{for(let i=-9;i<=9;i++){const t=i/9;taper([[0,14],[t*9,2-6*(1-Math.abs(t))],[t*13,-14*(1-t*t*.8)]],q=>.9*(1-q*.6))}g.beginPath();g.ellipse(0,-5,5.4,7,0,0,TAU);g.fillStyle=BLK;g.fill();g.strokeStyle=INK;g.lineWidth=.9;g.stroke();g.beginPath();g.ellipse(0,-4,3,4,0,0,TAU);g.fillStyle=INK;g.fill();dot(0,-3.4,1.5,BLK)});
const drop=(x,y,s,c=INK)=>at(x,y,0,s,()=>{const q=new Path2D('M0,-13C2,-5 8,0 8,6A8,8 0 0 1 -8,6C-8,0 -2,-5 0,-13Z');S(q,3.4,BLK);F(q,c);S(new Path2D('M-4.6,6A4.8,4.8 0 0 0 0,10.6'),1.2,BLK);g.beginPath();g.ellipse(3,2,1,2.6,-.3,0,TAU);g.fillStyle=BLK;g.fill()});
// patronen, vullen een kader x0,y0,x1,y1
const PAT={
 schub(b,s=11,w=.8){for(let j=0,y=b[3]+s;y>b[1]-s;y-=s*.55,j++)for(let x=b[0]-s+(j%2)*s/2;x<b[2]+s;x+=s){g.beginPath();g.arc(x,y,s*.52,Math.PI,TAU);g.fillStyle=BLK;g.fill();g.strokeStyle=INK;g.lineWidth=w;g.stroke();g.beginPath();g.arc(x,y,s*.3,Math.PI*1.08,TAU*.96);g.lineWidth=w*.7;g.stroke();dot(x,y-s*.12,w*.75)}},
 ruit(b,s=15,w=.7){for(let k=b[0]-(b[3]-b[1]);k<b[2]+(b[3]-b[1]);k+=s){ln(k,b[1],k+(b[3]-b[1]),b[3],w);ln(k,b[3],k+(b[3]-b[1]),b[1],w)}const h=s/2;for(let y=b[1],j=0;y<b[3];y+=h,j++)for(let x=b[0]+(j%2)*h;x<b[2];x+=s)if(j%2==0)dot(x+h,y,1.5);},
 bloem(b,s=20){let j=0;for(let y=b[1];y<b[3]+s;y+=s*.8,j++)for(let x=b[0]+(j%2)*s/2;x<b[2]+s;x+=s){flower(x,y,s*.4,j%2?5:6,rr(0,1));dot(x+s/2,y+rr(-1,1),1);dot(x+s*.5,y-3.4,.6);dot(x+s*.5,y+3.6,.6)}},
 veer(b,s=24){let j=0;for(let y=b[1]-s;y<b[3]+s;y+=s*.72,j++)for(let x=b[0]+(j%2)*s/2;x<b[2]+s;x+=s)feather(x,y,s/27,rr(-.12,.12))},
 krul(b,s=26){let j=0;for(let y=b[1];y<b[3]+s;y+=s*.8,j++)for(let x=b[0]+(j%2)*s/2;x<b[2]+s;x+=s){const m=(j%2?1:-1),p=[];for(let i=0;i<26;i++){const a=i*.42,r=s*.46*(1-i/27);p.push([x+Math.cos(a)*r*m,y+Math.sin(a)*r])}taper(p,q=>1.5-q*.9);dot(x,y,1.7);ln(x+s*.46*m,y,x+s*.6*m,y-s*.42,.8);dot(x+s*.6*m,y-s*.46,1.3)}},
 weef(b,s=6){for(let y=b[1],j=0;y<b[3];y+=s,j++)for(let x=b[0],i=0;x<b[2];x+=s,i++){for(let k=0;k<3;k++){const o=(k+.5)*s/3;(i+j)%2?ln(x+o,y+.7,x+o,y+s-.7,.65):ln(x+.7,y+o,x+s-.7,y+o,.65)}}},
 oogjes(b,s=24){let j=0;for(let y=b[1];y<b[3]+s;y+=s*.62,j++)for(let x=b[0]+(j%2)*s/2;x<b[2]+s;x+=s){eye(x,y,s*.042,0);dot(x+s/2,y,1)}},
 kralen(b,s=9){for(let x=b[0],i=0;x<b[2];x+=s,i++){for(let y=b[1]+(i%2)*4;y<b[3];y+=5.4)dot(x,y,(i%3?1.05:1.9))}},
 stof(b,s=3.4){stip(b[0],b[1],b[2],b[3],s,()=>.8,.6)},
 traan(b,s=16){let j=0;for(let y=b[1];y<b[3]+s;y+=s*.9,j++)for(let x=b[0]+(j%2)*s/2;x<b[2]+s;x+=s){S(new Path2D(`M${x},${y-s*.4}q${s*.24},${s*.4} 0,${s*.55}q${-s*.24},${-s*.15} 0,${-s*.55}`),.8);dot(x,y+s*.0,1)}},
 maas(b,s=13){let j=0;for(let y=b[1];y<b[3]+s;y+=s*.5,j++){const p=[];for(let x=b[0];x<b[2]+s;x+=2)p.push([x,y+Math.sin((x/s+j%2)*Math.PI)*s*.25]);S(P(p),.65);for(let x=b[0]+((j%2)?s*.5:s*1.5)-s;x<b[2]+s;x+=2*s)dot(x,y+s*.25,1.2)}}
};
function fillPat(poly,name,...a){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of poly){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const q=P(poly,true);F(q,BLK);clip(q,()=>PAT[name]([x0,y0,x1,y1],...a));return q}
