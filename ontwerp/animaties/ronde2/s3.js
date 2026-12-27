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
const ZKL={hoofdstad:'#a3172a',boer:'#6b3a92',rond:'#17635c',holy:'#234a86',steden:'#3a3947',gebieden:'#4c7a2a',tweede:'#b8791a'};
const zegelB=(k,R)=>{const kk=ZKL[k],o=new Path2D;for(let i=0;i<48;i++){const a=i/48*TAU,q=R*(1+(i%2?-.035:.02));i?o.lineTo(Math.cos(a)*q,Math.sin(a)*q):o.moveTo(Math.cos(a)*q,Math.sin(a)*q)}o.closePath();met(()=>{c.fillStyle='rgba(12,8,18,.45)';c.fill(o)},4,8);inkt(o,kk,R*.05);cirkel(0,0,R*.86,null,R*.028,BOT);
 const s=R/100;c.save();c.scale(s,s);const F=(d,k2=BOT)=>{const p=d instanceof Path2D?d:new Path2D(d);c.fillStyle=k2;c.fill(p)},G=(d,b=5)=>inkt(d,null,b,kk);
 if(k==='hoofdstad'){F('M-52-30H52Q48 12 14 20V38L32 58H-32L-14 38V20Q-48 12-52-30Z');F('M-56-42H56V-26H-56Z');F(sterP(24,8,.4),BOT);met(()=>F(sterP(24,4,.34)),0,-56);F('M-66-26Q-72 10-66 48Q-60 30-60-26ZM66-26Q72 10 66 48Q60 30 60-26Z');G('M-46-12H46M-10 26H10M-34 4H34')}
 else if(k==='boer'){F('M-60 2L-22-34L16 2V46H-52V2Z');G('M-62 3H18M-34 46V20H-14V46',6);F('M30-10H54L60 46H24Z');met(()=>{for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2+.5);F('M-4 0L-13-46H9L4 0Z');G('M-9-30H6M-7-16H5',4);c.restore()}cirkel(0,0,7,kk,0)},42,-14);F('M-66 52H68V59H-66Z')}
 else if(k==='rond'){for(let i=0;i<8;i++){c.save();c.rotate(i/8*TAU);const p=new Path2D;p.arc(0,0,68,-PI/2-.33,-PI/2+.33);p.arc(0,0,38,-PI/2+.27,-PI/2-.27,true);p.closePath();F(p);c.restore()}F('M-19 16V-10L-11-4L-6-18L0-6L6-18L11-4L19-10V16Z')}
 else if(k==='holy'){F('M-40 50Q-52-54 0-60Q52-54 40 50Z');for(const u of [-60,60]){F(`M${u-6} 50V14H${u+6}V50Z`);F(`M${u} 8Q${u+10}-6 ${u}-20Q${u-10}-6 ${u} 8Z`)}c.save();schrift('III',0,2,58,{k:kk,b:0});c.restore();F('M-70 54H70V61H-70Z')}
 else if(k==='steden'){F('M-58 50V-14H-50V-24H-40V-14H-30V-24H-20V-46H-26L0-74L26-46H20V-24H30V-14H40V-24H50V-14H58V50Z');G('M-13 50V26A13 13 0 0 1 13 26V50M-40 6V20M40 6V20M0-32V-16',7)}
 else if(k==='gebieden'){for(const [x,y,z] of [[-34,34,1],[28,40,.9],[0,-6,1.25]])met(()=>{F('M-5 0H2V-56H-5Z');F('M3-56Q18-64 30-54T54-56V-28Q40-20 28-28T3-28Z');G('M3-56V0',3)},x-14,y,z);F('M-66 48Q-30 34 0 46T66 42V54Q30 62 0 58T-66 58Z')}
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
 if(k>0){const s=mix(2.6,1,inn(P(k,0,.16)));met(()=>{inkt('M-36-26V-64A36 36 0 0 1 36-64V-26',null,24);inkt('M-36-26V-64A36 36 0 0 1 36-64V-26',null,13,'#c9c4d2');inkt(rrect(-62,-34,124,104,14),GOUD,8);inkt('M44-30Q56 20 44 66H62V-30Z','#c9861e',0);inkt(rrect(-62,-34,124,104,14),null,8);met(()=>druppel(0,0,1.7),0,14);schrift('1',0,22,34,{b:0,k:INK});inkt('M-46-18h22',null,6,'rgba(255,255,255,.7)')},0,14,s,sch*.12)}},x,y,1,sch*.03);
 if(k>.14){vonken(t,1.71,817,560,36,620);ring(817,560,uit(P(k,.14,.7))*420,40,'#ffd36b',1-P(k,.14,.7))}
 // de kelken op het bord trekken aandacht: daar haal je mana
 if(k>1)D.kelk.forEach(([a,b],i)=>{const u=(t*.9+i*.2)%1;ring(a,b-60,20+u*90,12,MANA,(1-u)*(1-na))})}};
S.kaB={d:5,f(t){// de hand uit de wolk schudt nee
 const q=sn(P(t,.1,.6))*(1-io(P(t,4,4.7))),op=veer(P(t,.7,1.2))*(1-inn(P(t,3.9,4.4))),nee=env(t,1.3,3.7,.15,.3),[bx,by]=LP(22),[x,y]=[901,905];wereld(()=>{bodem(t);
 // jouw stuk probeert een berg op te vallen die niet mag
 const u=P(t,.3,.9),te=P(t,1.3,1.7);inVeld(7,()=>{c.fillStyle=`rgba(163,23,42,${.45*nee})`;c.fillRect(0,0,W,H)});if(nee>0){c.save();c.globalAlpha=nee;c.setLineDash([24,15]);c.lineDashOffset=-t*60;inkt(VP[7],null,15);inkt(VP[7],null,8,'#e8455f');c.restore()}
 const px=mix(bx+42,840,uit(u))-uit(te)*98*1,py=mix(by+10,880,uit(u))-Math.sin(u*PI)*40+uit(te)*-37-Math.sin(te*PI)*50;stuk(0,px,py,{r:te>0&&te<1?-te*TAU:0});
 if(op>0){const hx=x+40,hy=y-70;met(()=>{const wk=golf(t,1.5)*.24*nee;gloed(0,-60,260,'#fff6dc',.4);const bol=[];for(let i=0;i<9;i++)bol.push([-96+i*24,66+hz(i)*12-(i%2)*14,30+h(i,2)*16]);
   met(()=>{const vg=(x,y,l,b,r)=>met(()=>{inkt(rrect(-b/2,-l,b,l+34,b/2),BOT,7);inkt(`M${-b*.24} ${-l*.52}h${b*.48}`,null,2.8)},x,y,1,r);vg(-31,-16,62,23,-.2);vg(-10,-24,80,24,-.06);vg(12,-23,74,24,.08);vg(33,-12,56,21,.24);vg(38,30,50,24,1.02);inkt('M-44-12Q-50 34-30 58V70H32V58Q52 30 45-10Q20-34-18-32Q-36-30-44-12Z',BOT,7);inkt('M-41-16Q-20-36 0-35Q24-36 42-14L38 4Q0-12-38 4Z',BOT,0);inkt('M-32 12Q0-8 32 8M-28 28Q-2 14 12 50',null,3)},0,-22,1.25,wk);wolk(bol,'#c9c4d2',6,'#7a7488')},hx,hy,op);
   for(const s of [-1,1]){const u=(t*3)%1;c.save();c.globalAlpha=nee*(1-u);inkt(`M${hx+s*(80+u*30)} ${hy-150}q${s*26} 40 ${s*4} 84`,null,11);inkt(`M${hx+s*(80+u*30)} ${hy-150}q${s*26} 40 ${s*4} 84`,null,5,'#fff');c.restore()}}
 stofring(t,1.3,840,880,10,170);stofring(t,1.7,bx+42,by+10,8,110)},[mix(W/2,820,q),mix(H/2,820,q),mix(1,2,q)],[env(t,1.28,1.6,.02,.25)*6,t])}};
S.kaC={d:5,f(t){// doornen schieten uit de grens
 const q=sn(P(t,.1,.6))*(1-io(P(t,4,4.7))),op=elas(P(t,1.02,1.7))*(1-inn(P(t,3.6,4))),[bx,by]=LP(22);const pts=(VELD[7].d.match(/-?\d+(\.\d+)?/g)||[]).map(Number);wereld(()=>{bodem(t);const u=P(t,.3,1.05),te=P(t,1.12,1.6);const px=mix(mix(bx+42,828,uit(u)),bx+30,uit(te)),py=mix(mix(by+10,878,uit(u)),by+14,uit(te))-Math.sin(te*PI)*74;if(op>.01){inVeld(7,()=>{c.fillStyle=`rgba(30,14,34,${.55*kl(op)})`;c.fillRect(0,0,W,H)});inkt(VP[7],null,22*kl(op));inkt(VP[7],null,12*kl(op),'#4a2a4a');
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
