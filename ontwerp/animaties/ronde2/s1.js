// Lading 1: Het Oordeel, De Oogst, upgraden
const WIEKEN=t=>D.wiek.forEach(([x,y],k)=>prent('wiek',x,y,72,{r:t*.35+k}));
const bodem=(t,z=1)=>{tekenBord();WIEKEN(t);bezet(z)};
const doemrand=(q,t,a=1,k='#ff3a1f')=>{const p=.75+.25*golf(t,.9);c.save();c.globalAlpha*=a;c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=13;c.stroke(VP[q]);c.strokeStyle=k;c.lineWidth=7;c.stroke(VP[q]);c.globalCompositeOperation='lighter';for(const [b,g] of [[34,.1],[20,.16],[11,.25]]){c.lineWidth=b;c.globalAlpha=a*g*p;c.stroke(VP[q])}c.restore()};
const dood=(q,a)=>inVeld(q,()=>{c.globalCompositeOperation='saturation';c.fillStyle=`rgba(120,120,120,${a})`;c.fillRect(0,0,W,H);c.globalCompositeOperation='multiply';c.fillStyle=`rgba(92,70,96,${a})`;c.fillRect(0,0,W,H)});
const barst=(x,y,R,q,t,n=9,s=3)=>{if(q<=0)return;c.save();c.clip(VP[24]);c.translate(x,y);c.scale(1,.6);for(const [k,b] of [[INK,9],['#c8281a',5],['#ffb347',2]]){c.strokeStyle=k;c.lineCap=c.lineJoin='round';for(let i=0;i<n;i++){let a=i/n*TAU+h(i,s),x1=0,y1=0;c.beginPath();c.moveTo(0,0);for(let j=1;j<=5;j++){if(j/5>q+.2)break;const l=R/5*(.7+h(i*9+j,s)*.6)*Math.min(1,(q-(j-1)/5)*5);a+=hz(i*7+j,s)*.55;x1+=Math.cos(a)*l;y1+=Math.sin(a)*l;c.lineTo(x1,y1)}c.lineWidth=b*(k==='#ffb347'?.8+.3*golf(t,1.5,i):1);c.stroke()}}c.restore()};
// de engel van de kaart, met vleugels die slaan
const engel=(x,y,b,sl=0,a=1)=>{const i=pl('engel');if(!i||a<=0)return;const g=b*i.height/i.width,k=b/i.width;c.save();c.globalAlpha*=a;c.translate(x-b/2,y-g/2);
 for(const s of [0,1]){c.save();const px=b*(s?.66:.34),py=g*.42;c.translate(px,py);c.rotate((s?-1:1)*sl);c.scale(1,1+sl*.5);c.translate(-px,-py);const q=.37;s?c.drawImage(i,i.width*(1-q),0,i.width*q,i.height*.72,b*(1-q),0,b*q,g*.72):c.drawImage(i,0,0,i.width*q,i.height*.72,0,0,b*q,g*.72);c.restore()}
 const p=new Path2D;[[.29,.1],[.42,0],[.58,0],[.71,.1],[.73,.45],[.95,.7],[.95,1],[.05,1],[.05,.7],[.27,.45]].forEach(([u,v],j)=>j?p.lineTo(u*b,v*g):p.moveTo(u*b,v*g));c.clip(p);c.drawImage(i,0,0,b,g);c.restore()};
const donkereWolken=(t,q,y0=40,k='#2a1f3d')=>{for(const s of [-1,1]){const bol=[];for(let i=0;i<15;i++)bol.push([W/2+s*(mix(1250,120+i*58,q)+golf(t,.12+h(i)*.1,i)*14),y0+hz(i,3)*46+(i%3)*26-30,70+h(i,5)*58]);wolk(bol,s<0?k:'#33264a',6,'#5b4a78')}};
const O24=LP(24);
let ALLES=0; // 1 = zonder vesting: er blijft niets over
const doelGroep=(t,b=0)=>{stad(ALLES?'boerderij':'vesting',725,318,84);[[785,280],[827,290]].forEach(([x,y],i)=>stuk(2,x,y,{r:b*golf(t,7,i*2)*.07}))};

S.ooA={d:8.5,f(t){
 const [x,y]=O24,q=sn(P(t,.2,1.4)),na=io(P(t,5.6,7)),neer=uit(P(t,1,2.6)),bl=env(t,3.1,5.7,.12,.7),ad=env(t,2.3,3.1,.5,.12);
 const z=mix(mix(1,1.36,q),1,na);
 wereld(()=>{bodem(t,0);nacht(mix(.74*q,.42,na),x,y+20,520);lucht(t,'#0b0818',q);
  dood(24,P(t,3.2,4.6)*.8);if(t>3.2)doemrand(24,t,P(t,3.2,3.8));barst(x,y+30,150,uit(P(t,3.3,4.8)),t);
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
  const n=kl(los/3+q*.2);dood(24,n*.75);doemrand(24,t,q*(.4+n*.6));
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
  const n=kl(los/3+q*.2);dood(24,n*.75);if(na>.3){mars(1,boog([LP(11)[0],LP(11)[1]],[190,520],.12),t,3.7,1.1,1,{ruiter:true,gang:3.9});mars(0,boog([LP(22)[0],LP(22)[1]],[960,745],-.2),t,5,1.2,3)};doemrand(24,t,q*(.4+n*.6));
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
 wereld(()=>{bodem(t,0);meng('multiply',()=>{c.fillStyle=`rgba(120,44,70,${.75*q*(1-na*.45)})`;c.fillRect(0,0,W,H)});nacht(.5*q*(1-na*.5),x,y,460);
  dood(24,P(t,4.4,5.6)*.85);doemrand(24,t,P(t,4,4.7));barst(x,y+30,170,uit(P(t,4.5,6)),t,11,7);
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
 wereld(()=>{bodem(t,0);lucht(t,'#1a0712',1-P(k,1.5,4));meng('multiply',()=>{c.fillStyle=`rgba(120,44,70,${.7*(1-P(k,.1,2.6)*.6)})`;c.fillRect(0,0,W,H)});dood(24,.85);doemrand(24,t,1-P(k,0,.4));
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
 const u=t0-I;if(u>0&&u<.2){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='saturation';c.fillStyle='#888';c.fillRect(0,0,c.canvas.width,c.canvas.height);if(u<.07||u>.13){c.globalCompositeOperation='difference';c.fillStyle='#fff';c.fillRect(0,0,c.canvas.width,c.canvas.height)}c.globalCompositeOperation='hard-light';c.fillStyle='rgba(128,128,128,.0)';c.restore()}
 vol('#fff2d8',k>.01?Math.exp(-k*7)*.85:0);rand('#0a0208',.5)}};

// ---------- de oogst ----------
const OF=[18,26,25,17];
const inPunten={};const punten=(q,n)=>{if(inPunten[q])return inPunten[q];const d=doekje(8,8).getContext('2d'),o=[],v=VELD[q].c;for(let i=0;o.length<n&&i<4000;i++){const x=v[0]+hz(i,q)*150,y=v[1]+hz(i,q+50)*130;if(d.isPointInPath(VP[q],x,y)&&d.isPointInPath(VP[q],x,y+16)&&d.isPointInPath(VP[q],x-14,y)&&d.isPointInPath(VP[q],x+14,y)&&!o.some(p=>Math.hypot(p[0]-x,(p[1]-y)*1.5)<15))o.push([x,y])}return inPunten[q]=o.sort((a,b)=>a[1]-b[1])};
const schoof=(s=1)=>met(()=>{for(let i=0;i<9;i++)met(()=>graan(30),0,-18,1,(i-4)*.13);inkt('M-13 4Q-22 26-19 36Q0 42 19 36Q22 26 13 4Q0 9-13 4Z','#e2a52b',4);for(let i=-2;i<3;i++)inkt(`M${i*5} 12L${i*7} 34`,null,2);inkt('M-14 2Q0 9 14 2L14-6Q0 0-14-6Z','#a3172a',3.5)},0,0,s);
const oogstCam=(t,q,na,v)=>{const p=bocht([[300,900],[430,905],[720,930],[1060,880],[1210,700]],10),[x,y]=langs(p,io(P(t,v[0],v[1])));return[mix(W/2,x,q*(1-na)),mix(H/2,y,q*(1-na)),mix(1,2,q*(1-na))]};
S.ogA={d:8,f(t){
 const q=sn(P(t,0,1.1)),na=io(P(t,6.7,7.8));
 wereld(()=>{bodem(t);nacht(.34*q*(1-na),780,900,900,'#3a1a08',.5);
  OF.forEach((f,k)=>{const s=1+k*.42,[lx,ly]=LP(f),pt=punten(f,46),bij=io(P(t,s+1.7,s+2.45)),klaar=t-(s+3.0);
   if(t>s-.1)inVeld(f,()=>{c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,190,40,${.75*env(t,s-.1,s+3.6,.5,.8)})`;c.fillRect(0,0,W,H)});
   if(bij<1)pt.forEach(([x,y],i)=>{const g=veer(P(t,s+(x-lx+150)/300*.6,s+(x-lx+150)/300*.6+.55));if(g<=0)return;const wd=golf(t,.55,-x*.018)*.16,X=mix(x,lx,bij),Y=mix(y,ly-10,bij)-Math.sin(bij*PI)*46;met(()=>graan(24),X,Y-10*g,1,wd+bij*(i%2?7:-7),1,g)});
   if(bij>.6&&klaar<0){const u=P(bij,.6,1),dr=P(t,s+2.45,s+3);met(()=>{gloed(0,0,80,'#ffd36b',.7*u);schoof(1)},lx,ly-14-Math.sin(dr*PI)*64,1.25*veer(u)*(1+golf(t,9)*.03),dr*TAU)}
   if(klaar>=0){const v=elas(P(klaar,0,.8));gloed(lx,ly-20,150,'#ffe7a0',1-P(klaar,0,.6));deel(klaar,0,26,i=>{const a=h(i)*TAU,v=160+h(i,1)*330;return{x:lx,y:ly-24,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-150,g:620,r:8+h(i,2)*8,l:.7+h(i,3)*.7,s:'graan',d:7}});stofring(klaar,0,lx,ly,12,190,'#ffe7a0');ring(lx,ly,uit(P(klaar,0,.7))*150,16,'#ffd36b',1-P(klaar,0,.7),.45);stuk(0,lx,ly,{sy:v,sx:2-Math.max(.6,v),s:1.45});}});
  // de wind die het aanwakkert
  for(let i=0;i<9;i++){const u=P((t*.42+h(i))%1,0,1),a=env(u,0,1,.3,.3)*q*(1-na),x=mix(120,1500,u),y=850+hz(i,2)*170;c.save();c.globalAlpha=a*.6;lijn(vloei([[x-150,y+10],[x-80,y-12],[x-20,y+6],[x+40,y-8],[x+64,y-30],[x+44,y-40],[x+34,y-26]],false),'#fff6dc',3.5,0);c.restore()}
  deel(t,.6,40,i=>({x:80+h(i)*900,y:760+h(i,2)*300,vx:300+h(i,3)*220,vy:-20+hz(i,4)*40,zw:.8,zb:26,r:5+h(i,5)*5,l:1.8+h(i,6),na:h(i,7)*4,s:'graan',d:3,w:.1}));
 },oogstCam(t,q,na,[3.2,5.9]),[0,t]);vol('#ffb03a',.07*q*(1-na))}};

const MW={17:[1300,548.7],25:[1186,823.7],26:[770,941.2],18:[376,864.7]};
S.ogB={d:8,f(t){
 const q=sn(P(t,0,1.1)),na=io(P(t,6.7,7.8));
 wereld(()=>{tekenBord();bezet();nacht(.3*q*(1-na),780,900,900,'#10204a',.5);
  D.wiek.forEach(([x,y],k)=>{if(!Object.values(MW).some(m=>Math.abs(m[0]-x)<3&&Math.abs(m[1]-y)<3))prent('wiek',x,y,72,{r:t*.35+k})});
  OF.forEach((f,k)=>{const s=.7+k*.38,[mx,my]=MW[f],[lx,ly]=LP(f),v=P(t,s,s+1.6),r=t*.35+k+inn(v)*26+Math.max(0,Math.min(t,s+3.4)-s-1.6)*34+(t>s+3.4?(1-Math.exp(-(t-s-3.4)*2))*17:0),snel=env(t,s+.7,s+3.6,.6,.5),groot=1+.9*env(t,s,s+3.7,.7,.6),kl_=t-(s+3.1);
   inVeld(f,()=>{c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,255,255,${.4*snel})`;c.fillRect(0,0,W,H)});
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
 wereld(()=>{bodem(t);lucht(t,'#0a0820',q*(1-na));meng('multiply',()=>{c.fillStyle=`rgba(48,40,110,${.86*q*(1-na)})`;c.fillRect(0,0,W,H)});
  OF.forEach((f,k)=>{const s=2.7+k*.4,a=env(t,s-.6,8,.6,.6);inVeld(f,()=>{c.globalCompositeOperation='lighter';c.fillStyle=`rgba(210,60,20,${.34*a})`;c.fillRect(0,0,W,H)})});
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
