// Lading 1, deel 2: door de tunnel, winnen
const MOND=[[530,942],[1212,732]];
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
  c.save();c.clip(p);c.fillStyle='#4a2f22';c.fillRect(0,0,W,H);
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
  c.globalCompositeOperation='multiply';const lx=L.at(-1)[0]-110,g=c.createRadialGradient(lx,mid,120,lx,mid,760);g.addColorStop(0,'#fff4e0');g.addColorStop(.42,'#d9a47c');g.addColorStop(1,'#1c1226');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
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
 const cx=672,cy=404,q=sn(P(t,.2,1.6)),sam=inn(P(t,2.4,4.3)),K=4.35,k=t-K,kr=P(t,5.1,6),D_=6,d=t-D_,ver=io(P(t,6.7,8.2));
 wereld(()=>{tekenBord();WIEKEN(t);bezet();lucht(t,'#0b0f2c',q);
  nacht(.7*q*(1-P(k,.1,1.2)*.35),cx,cy+90,520,'#0b0f2c',.85);
  // ringen mana lopen over het land en de vlaggen gaan omhoog
  if(k>0)for(let j=0;j<4;j++){const u=P(k,.1+j*.35,2.1+j*.35);ring(cx,cy+130,uit(u)*1250,34,j%2?'#7fe3ee':'#9ec9ff',(1-u)*.9,.66)}
  if(d>0)VELD.forEach((v,i)=>{if(!i)return;const u=P(d,.3+Math.hypot(v.c[0]-cx,v.c[1]-cy)/900,.75+Math.hypot(v.c[0]-cx,v.c[1]-cy)/900);if(u>0)vlag(0,v.c[0],v.c[1]+16,t,.86*veer(u)+.001);if(u>0&&u<1)gloed(v.c[0],v.c[1],90,'#9ec9ff',1-u)});
  // de fontein kookt over
  const f=k>0?Math.min(1,k*3)*(1-P(t,5,5.45)):0;if(f>0){gloed(cx,cy+30,430,'#7fe3ee',.5*f);for(const [b,kk] of [[74,INK],[62,MANA],[34,'#d6f6f2'],[12,'#ffffff']]){const g=560*uit(P(k,0,.5));const l=[],r=[];for(let i=0;i<=10;i++){const y=cy+10-i/10*g,w=b/2*(1+.16*golf(t,3,i*1.3))*(1-i/10*.25);l.push([cx-w+golf(t,2,i*.8)*5,y]);r.push([cx+w+golf(t,2,i*.8)*5,y])}c.fillStyle=kk;c.fill(vloei([...l,...r.reverse()]))}
   deel(t,K,150,i=>({x:cx+hz(i)*20,y:cy-200-h(i,2)*260,vx:hz(i,3)*420,vy:-160-h(i,4)*260,g:900,w:.4,r:(8+h(i,5)*11)/16*1.0,l:1.1+h(i,6)*.6,na:h(i,7)*.9,s:(r)=>druppel(0,0,r)}))}
  // drie zegels stijgen op, draaien om de fontein en smelten samen
  if(k<.05)for(let i=0;i<3;i++){const [zx,zy]=D.zeg[i],o=veer(P(t,.5+i*.22,1.1+i*.22)),a0=-PI/2+i*TAU/3,w=a0+inn(P(t,1.7,4.3))*TAU*2.6+t*.5,R=mix(250,6,sam),vl=io(P(t,1.1+i*.12,2.4+i*.12)),ox=cx+Math.cos(w)*R,oy=cy-60+Math.sin(w)*R*.5,x=mix(zx,ox,vl),y=mix(zy,oy,vl)-Math.sin(vl*PI)*170,s=mix(100,150,o)*mix(1,.62,sam);
    for(let j=1;j<9;j++){const w2=w-j*.075*(1+sam*2),x2=mix(zx,cx+Math.cos(w2)*R,vl),y2=mix(zy,cy-60+Math.sin(w2)*R*.5,vl)-Math.sin(vl*PI)*170;gloed(x2,y2,s*.45*(1-j/10),'#ffe08a',.45*vl)}
    gloed(x,y,s,'#ffd36b',.5*o);prent('z-'+zegelR[i],x,y,s,{r:(1-vl)*0+sam*6})}
  if(k>0){gloed(cx,cy-60,900,'#fff6d8',Math.exp(-k*2.2));vonken(k,0,cx,cy-60,90,1000,['#fff1c0','#ffd36b','#7fe3ee'])}
  // de kroon valt en draait nog na
  if(kr>0){const vy=mix(-420,cy-36,stuit(kr));const bob=d>0?golf(t,.3)*5:0;if(d>-.1){gloed(cx,cy-40,330,'#ffd36b',.8*P(d,-.1,.3));zacht(cx,cy-40,720*uit(P(d,-.1,.8)),t,'#ffe08a',13,.75)}met(()=>kroonT(1.02,P((t%2.4),.6,1.5)),cx,vy+bob,1,(1-kr)*.7+golf(t,.25)*.03)}
  if(d>-.6)stofring(t,5.45,cx,cy+80,18,420,'#ffe7a0',16);
  confetti(t,6.05,120,cx,cy-40,1.25);
 },[mix(W/2,cx,q*(1-ver)),mix(H/2,cy-40,q*(1-ver)),mix(1,1.65,q*(1-ver)),1],[env(t,3.4,4.4,.8,.05)*7+(k>0?Math.exp(-k*1.7)*20:0)+(t>5.43?Math.exp(-(t-5.43)*5)*12:0),t]);
 vol('#fff6e0',k>0?Math.exp(-k*4.5):0);
 [[8.3,300,260,'#9ec9ff'],[8.8,1330,210,'#ffd36b'],[9.5,1180,360,'#7fe3ee'],[10.1,420,330,'#ffd36b']].forEach(a=>vuurpijl(t,...a));
 lint('Blauw wint',W/2,880,760,P(t,7.6,8.5),104)}};

// de kaart van de koning tekent zichzelf
const LIJST_=(x,y,b,g,r=26)=>rrect(x-b/2,y-g/2,b,g,r);
S.wiB={d:12,f(t){
 const q=sn(P(t,.1,1.2)),cx=W/2,cy=H/2-6,kb=760,kg=1010,tk=P(t,1,2.6),vul=P(t,2.4,3.3),kon=uit(P(t,3.1,4.7)),kr=P(t,4.9,5.6),k=t-5.32,ze=[0,1,2].map(i=>P(t,6.3+i*.42,6.75+i*.42)),mars=P(t,5.8,12);
 wereld(()=>{bodem(t);},[mix(W/2,672,0),H/2,1+q*.1]);nacht(.86*q,W/2,H/2,10,'#070a1e',.8);sterren(t,q,120);
 gloed(cx,cy,900,'#ffb347',.32*vul);
 const p=LIJST_(cx,cy,kb,kg);
 met(()=>{
  if(vul>0){c.save();c.clip(p);const R=vul*900;c.beginPath();c.arc(cx,cy+40,R,0,TAU);c.clip();c.fillStyle='#e8a32c';c.fillRect(0,0,W,H);stralen(cx,cy-70,900,t,'#ffd23f','#f0a42e',22);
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
 lint('Blauw wint',cx,cy+kg/2-28,640,P(t,8.1,8.9),92);confetti(t,8.2,110,cx,H+20,.75)}};

// de zegetocht: zon en maan, en een ruiter langs alle landen
const TOCHT=bocht([[-120,980],[170,770],[330,930],[660,960],[900,820],[1230,860],[1290,600],[1080,430],[1240,230],[930,190],[620,250],[330,190],[180,380],[400,590],[672,610]],16);
const TL=(()=>{let L=[0];for(let i=1;i<TOCHT.length;i++)L.push(L[i-1]+Math.hypot(TOCHT[i][0]-TOCHT[i-1][0],TOCHT[i][1]-TOCHT[i-1][1]));return L})();
const dichtst=VELD.map(v=>{let b=0,m=1e9;TOCHT.forEach(([x,y],i)=>{const d=Math.hypot(x-v.c[0],y-v.c[1]);if(d<m){m=d;b=TL[i]/TL.at(-1)}});return b});
S.wiC={d:13,f(t){
 const q=sn(P(t,.2,2)),ec=io(P(t,.9,3)),K=3.4,k=t-K,ri=mix(0,1,P(t,4.1,9)**1.02),r=ri<1?ri:1,[rx,ry,ra]=langs(TOCHT,r),slot=io(P(t,8.9,10.2)),zx=mix(98,W/2,ec),mx=mix(1303,W/2,ec),zy=mix(96,230,ec),my=mix(85,230,ec),dag=P(k,0,1.4);
 wereld(()=>{tekenBord();WIEKEN(t);bezet(0);
  lucht(t,'#0b0f2c',q*(1-dag));vol('#070a22',.82*q*(1-dag));
  if(dag>0){meng('soft-light',()=>{const g=c.createRadialGradient(W/2,230,0,W/2,230,uit(dag)*1700+1);g.addColorStop(0,`rgba(255,214,110,${.95*(1-P(t,5,8)*.45)})`);g.addColorStop(.8,`rgba(255,170,70,${.55*(1-P(t,5,8)*.7)})`);g.addColorStop(1,'rgba(255,170,70,0)');c.fillStyle=g;c.fillRect(0,0,W,H)});ring(W/2,230,uit(dag)*1700,90,'#ffe08a',1-dag,.8)}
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
 if(slot>0){vol('#070a22',.45*slot);stralen(W/2,470,540*veer(P(t,9.3,10.1))+.01,t,'#ffd23f','#f0a030',18,.96);gloed(W/2,430,500,'#fff1c0',.6*slot);prent('rijder',W/2,mix(1500,800,uit(P(t,9.4,10.3))),620,{ay:1,r:golf(t,.3)*.012});lint('Blauw wint',W/2,890,780,P(t,10.2,11),106);confetti(t,10.3,140,W/2,H+20,1);[[10.6,270,250,'#9ec9ff'],[11.2,1370,230,'#ffd36b']].forEach(a=>vuurpijl(t,...a))}}};
