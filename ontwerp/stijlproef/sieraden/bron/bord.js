function bord(G){ // coördinaten van geo.json
 const T=G.tiles,O=G.outer;sd(7);
 const bb=p=>{let a=[1e9,1e9,-1e9,-1e9];for(const[x,y]of p){a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y)}return a};
 // zoom van de mantel: kant, franje en kwasten
 const q=rs(O,7,true),N=q.length,out=q.map((o,i)=>{const a=q[(i-2+N)%N],b=q[(i+2)%N],l=Math.hypot(b.x-a.x,b.y-a.y),c=[o.x,o.y],n=[(b.y-a.y)/l,-(b.x-a.x)/l];return{x:o.x,y:o.y,nx:n[0],ny:n[1]}});
 const sg=(()=>{const o=out[0];return (o.ny<0)==(o.y<0)?1:-1})();out.forEach(o=>{o.nx*=sg;o.ny*=sg});
 F(P(out.map(o=>[o.x+o.nx*17,o.y+o.ny*17]),true),BLK);
 out.forEach((o,i)=>{const dn=Math.max(0,o.ny),A=(u,v=0)=>[o.x+o.nx*u-o.ny*v,o.y+o.ny*u+o.nx*v];
  taper([A(0),A(8),A(15)],q=>.9-q*.3);for(const v of[-2.4,2.4])ln(...A(4,v*.6),...A(12,v),.5);
  if(i%2==0){g.beginPath();g.arc(...A(8),7,Math.atan2(o.ny,o.nx)-1.6,Math.atan2(o.ny,o.nx)+1.6);g.strokeStyle=INK;g.lineWidth=1;g.stroke();pearl(...A(16),1.7)}
  if(i%4==0){const L=20+dn*20+((i/4)%2?0:6),e=[o.x+o.nx*L*.92,o.y+o.ny*L+dn*4];taper([A(16),[o.x+o.nx*L*.75,o.y+o.ny*L*.75+dn*2],e],q=>1.1-q*.3);pearl(...e,(i/4)%2?1.6:2.6);
   if(dn>.7&&(i/4)%2==0)for(let k=-3;k<=3;k++)taper([[e[0],e[1]+3],[e[0]+k*.9,e[1]+9],[e[0]+k*1.5,e[1]+17-Math.abs(k)]],q=>.9)}});
 F(P(O,true),BLK);
 const two=['schub','bloem','veer','krul','ruit','oogjes','maas','traan'];let ti=0;
 const NM={13:'schub',14:'krul',15:'bloem',16:'veer',21:'ruit',22:'oogjes',23:'maas',24:'traan'};
 T.forEach((t,i)=>{const path=P(t.p,true),b=bb(t.p),[cx,cy]=t.c;clip(path,()=>{
  if(t.o>=0){const gr=g.createRadialGradient(cx,cy,10,cx,cy,115);gr.addColorStop(0,BLK);gr.addColorStop(.35,DEEP[t.o]);gr.addColorStop(1,DEEP[t.o]);g.fillStyle=gr;g.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1])}
  const _B=BLK;
  if(t.t=='D'){ // duinen
   for(let k=0;k<11;k++){const y0=b[1]+4+k*(b[3]-b[1])/10,ph=rr(0,6),A=rr(5,10),f=x=>y0+Math.sin(x/34+ph)*A+Math.sin(x/13+ph)*1.6;const p=[];for(let x=b[0];x<=b[2];x+=3)p.push([x,f(x)]);taper(p,s=>.5+1.2*Math.abs(Math.sin(s*5+ph)),INK,false);
    stip(b[0],y0-14,b[2],y0+26,2.6,(x,y)=>{const d=y-f(x);return d>0&&d<13?Math.pow(1-d/13,1.6)*(.35+.65*Math.max(0,Math.cos(x/34+ph))):0},.62)}
  }else if(t.t=='F'){ // korenaren
   for(let x=b[0]-10,k=0;x<b[2]+14;x+=11.5,k++){const y1=b[3]+8,h=b[3]-b[1]+rr(-14,16),bd=rr(-7,7);const p=cr([[x,y1],[x+bd*.2,y1-h*.5],[x+bd,y1-h]]);S(P(p),.6);const r=rs(p,6.2);r.forEach((o,j)=>{if(j%9>5)return;for(const s of[-1,1]){g.beginPath();g.ellipse(o.x+s*2.5,o.y,1.35,3.3,s*.5,0,TAU);g.fillStyle=INK;g.fill()}})}
  }else if(t.t=='3'){ // manastralen van kralen
   const[c0,c1]=t.cel[t.bron];for(let k=0;k<44;k++){const a=k*TAU/44,wv=k%2?0:.5;for(let r=27+(k%2)*3;r<230;r+=k%2?8:6)dot(c0+Math.cos(a+Math.sin(r/26)*.06)*r,c1+Math.sin(a+Math.sin(r/26)*.06)*r,(k%2?.8:1.25)*(1.05-r/520))}
   for(let r=46;r<230;r+=30){g.beginPath();g.arc(c0,c1,r,0,TAU);g.strokeStyle=INK;g.lineWidth=.8;g.stroke();const n=Math.round(r*TAU/14);for(let k=0;k<n;k++){const a=k*TAU/n;g.beginPath();g.arc(c0+Math.cos(a)*(r+1),c1+Math.sin(a)*(r+1),5.4,a-1.57,a+1.57);g.lineWidth=.6;g.stroke()}}
  }else if(t.t=='M'){PAT.stof(b,7);
  }else if(t.t=='W'){for(let k=0;k<60;k++){const a=k*TAU/60;ln(cx+Math.cos(a)*(k%2?34:39),cy-8+Math.sin(a)*(k%2?34:39),cx+Math.cos(a)*74,cy-8+Math.sin(a)*74,.8)}
  }else if(t.t=='C'){for(let k=0;k<96;k++){const a=k*TAU/96;ln(cx+Math.cos(a)*30,cy+Math.sin(a)*24,cx+Math.cos(a)*190,cy+Math.sin(a)*150,k%2?.5:1)}for(let r=40;r<170;r+=22){g.beginPath();g.ellipse(cx,cy,r,r*.72,0,0,TAU);g.strokeStyle=BLK;g.lineWidth=6;g.stroke();const n=Math.round(r*5/7);for(let k=0;k<n;k++){const a=k*TAU/n;dot(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.72,1.5)}}
  }else PATc(t,NM[i],b);
  // emailrand
  if(t.o>=0){S(path,27,BLK);S(path,23,INK);S(path,21,GEM[t.o]);rs(t.p,4.6,true).forEach((o,j)=>j%4?ln(o.x-o.nx*(j%2?9:7.4),o.y-o.ny*(j%2?9:7.4),o.x+o.nx*(j%2?9:7.4),o.y+o.ny*(j%2?9:7.4),.75,BLK):0);S(path,8,BLK)}else S(path,13,BLK)
 });
  // binnenrand: fijne steek
  });
 function PATc(t,n,b){const k=t.o>=0;if(k){g.globalAlpha=1}PAT[n](b)}
 // grenzen: parelsnoeren
 G.chains.forEach(c=>{S(P(c.p),9,BLK)});
 G.chains.forEach(c=>{const ou=c.own.length<2;pearls(c.p,ou?3.6:2.9,.9)});
 const ends={};G.chains.forEach(c=>[c.p[0],c.p[c.p.length-1]].forEach(e=>ends[e]=e));Object.values(ends).forEach(e=>{dot(...e,6.4,BLK);pearl(...e,4.9)});
 const hole=(x,y,r)=>{dot(x,y,r,BLK);const n=Math.round(r*TAU/4);for(let k=0;k<n;k++){const a=k*TAU/n;dot(x+Math.cos(a)*(r-.6),y+Math.sin(a)*(r-.6),.7)}};
 T.forEach((t,i)=>{const[cx,cy]=t.c;
  if(t.t=='W'){tunnel(cx,cy-14)}
  t.cel.forEach((c,j)=>{const sp=(j==0&&(t.t=='M'||t.t=='F'))||j===t.bron;if(!sp&&t.t!='W')hole(c[0],c[1],26)});
  if(t.t=='M')berg(...t.cel[0]);
  if(t.t=='F')schoof(...t.cel[0]);
  if(t.t=='3')bron(...t.cel[t.bron]);
 });
 function tunnel(x,y){ // oog met wimpers, de pupil is een trap omlaag
  dot(x,y,33,BLK);const up=cr([[-31,3],[-16,-15],[0,-20],[16,-15],[31,3]]),lo=cr([[31,3],[16,15],[0,19],[-16,15],[-31,3]]);
  at(x,y,0,1,()=>{for(let k=-7;k<=7;k++){const X=k*4,Y=-20+X*X*.026;taper([[X,Y],[X*1.18,Y-6],[X*1.45,Y-12+Math.abs(k)*.5]],s=>2.1*(1-s*.85))}
   const q=P(up.concat(lo),true);F(q,INK);S(q,2.2,BLK);S(q,1.2);
   for(const m of[-1,1])for(let k=0;k<9;k++)clip(q,()=>line([[m*17,-10+k*3],[m*24,-5+k*1.6],[m*31,2+k*.4]],.6,BLK));
   const arch=(w,h,y0)=>new Path2D(`M${-w},${y0}V${y0-h}A${w},${w} 0 0 1 ${w},${y0-h}V${y0}Z`);
   F(arch(18.5,14.5,19.5),BLK);S(arch(17,14.5,19),1.6);for(let k=0;k<=8;k++){const a=Math.PI+k*Math.PI/8;ln(Math.cos(a)*13,4.5+Math.sin(a)*13,Math.cos(a)*17,4.5+Math.sin(a)*17,1.3)}S(arch(12.6,14.5,19),1.5);
   for(let k=0;k<5;k++){const w=11-k*1.75,yy=18-k*4.1;g.fillStyle=INK;g.fillRect(-w,yy-2.1,2*w,2.1)}
  });}
 function berg(x,y){at(x,y+4,0,1.12,()=>{dot(0,-2,30,BLK);const sp=[[-24,-10,8],[24,-10,8],[-13,-25,9],[13,-22,9],[0,-37,10]];for(const[X,Y,w]of sp){const bx=X*.72;const t=P([[bx-w,17],[X,Y],[bx+w,17]],true);F(t,BLK);clip(t,()=>{F(P([[bx-w,17],[X,Y],[bx-w*.1,17]],true));for(let k=0;k<17;k++){const yy=Y+4+k*3.2;ln(X,yy-5,X+w,yy+2,.7)}});S(t,1.2);pearl(X,Y-1.5,2.7)}
   const q=new Path2D('M-25,14Q0,22 25,14V21Q0,30 -25,21Z');F(q,BLK);S(q,1.2);for(let k=-3;k<=3;k++){k%2?dot(k*6.6,21-k*k*.45,1.6):at(k*6.6,21.4-k*k*.45,.78,1,()=>{g.fillStyle=INK;g.fillRect(-2.3,-2.3,4.6,4.6)})}})}
 function schoof(x,y){dot(x,y,27,BLK);at(x,y+1,0,1,()=>{for(const k of[-2,2,-1,1,0]){const a=k*.42,X=Math.sin(a)*24,Y=-Math.cos(a)*15+3;line([[k*1.7,9],[X*.55,-2],[X,Y]],2);at(X,Y+1,a*1.05,1.12,()=>{for(let j=0;j<4;j++)for(const s of[-1,1]){const e=(r,q,c)=>{g.beginPath();g.ellipse(s*2.9,-j*4.4,r,q,s*.45,0,TAU);g.fillStyle=c;g.fill()};e(3.4,4.9,BLK);e(2.3,3.9,INK)}ln(0,-15,0,-23,1);ln(2.6,-14,5,-20,.8);ln(-2.6,-14,-5,-20,.8)});taper([[k*1.7,9],[k*3.2,16],[k*6,25-Math.abs(k)]],s=>2.4-s*.6)}
   for(const k of[-.5,.5])taper([[k*2,9],[k*6,24]],s=>2);g.fillStyle=BLK;g.fillRect(-9,5,18,8);for(let k=-1;k<=1;k++)pearl(k*5.2,9,2.4)})}
 function bron(x,y){dot(x,y,27,BLK);for(let k=0;k<24;k++){const a=k*TAU/24;ln(x+Math.cos(a)*22,y+Math.sin(a)*22,x+Math.cos(a)*(k%2?25:30),y+Math.sin(a)*(k%2?25:30),k%2?.8:1.6)}ring(x,y,21,1);ln(x,y-21,x,y-12,1.4);pearl(x,y-19,2.4);drop(x,y+3,1.12)}
}
