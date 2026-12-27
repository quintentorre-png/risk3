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
