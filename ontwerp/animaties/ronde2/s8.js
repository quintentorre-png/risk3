// Tweede helft na Q's opmerkingen van 27-12: korter, geen getekende mensen, beeld van PixelLab waar het om een ding gaat.
const HAND8=['k11-1','k5-1','k6-1','k7-1','k9-1'];
const handO=(q,n=5)=>HAND8.slice(0,n).forEach((k,i)=>kaart(k,W/2+(i-2)*128,1060+Math.abs(i-2)*13+(1-veer(kl(q*1.6-i*.12)))*330,186,{r:(i-2)*.08}));
const kamer=(t,d,x,y,z,a=.3,b=.4)=>{const q=io(P(t,0,a))*(1-io(P(t,d-b-.05,d-.05)));return[mix(W/2,x,q),mix(H/2,y,q),1+(z-1)*q]};
const hop8=(t,s,x,y,p,van=230,dy=.42)=>{const u=P(t,s,s+dy);if(u>0)stuk(p,x,y-(1-stuit(u))*van,{sch:u});stofring(t,s+dy*.38,x,y,7,110)};
// een stuk uit een plaatje, op zijn eigen plek in het geheel: deel = [x0,y0,x1,y1] van 0 tot 1, voet van het geheel op (x,y)
const uitsnede=(k,x,y,b,[a,o,e,u],ay=.89)=>{const i=pl(k);if(!i)return;const g=b*i.height/i.width;c.drawImage(i,a*i.width,o*i.height,(e-a)*i.width,(u-o)*i.height,x-b/2+a*b,y-g*ay+o*g,(e-a)*b,(u-o)*g)};
const straal=(x,y,b,a)=>{if(a<=0)return;licht(()=>{const g=c.createLinearGradient(x-b*1.3,0,x+b*1.3,0);g.addColorStop(0,'rgba(255,220,130,0)');g.addColorStop(.35,'rgba(255,226,150,.55)');g.addColorStop(.5,'rgba(255,248,220,.85)');g.addColorStop(.65,'rgba(255,226,150,.55)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-b*.55,-900);c.lineTo(x+b*.55,-900);c.lineTo(x+b*1.2,y);c.ellipse(x,y,b*1.2,b*.42,0,0,PI);c.closePath();c.fill()},a);gloed(x,y,b*2.1,'#ffe08a',.7*a,.5)};

// ---------- Kolonisten: drie keer snel ----------
const KV=[640,868],kolo=(d,f)=>({d,f(t){wereld(()=>{bordN(t,[22]);[[752,806],[790,830],[752,850]].forEach(([x,y])=>stuk(0,x,y));f(t);hop8(t,1.15,KV[0]-66,KV[1]+22,0);hop8(t,1.28,KV[0]+66,KV[1]+26,0)},kamer(t,d,680,800,2.2,.28,.45),[env(t,.78,1.0,.02,.18)*7,t])}});
S.boB=kolo(2.6,t=>{const u=P(t,.35,.8),[x,y]=KV,sc=mix(.2,1,veer(u)),na=t>.8?Math.exp(-(t-.8)*8)*Math.cos((t-.8)*26)*.13:0;if(u<=0)return;
 c.save();c.beginPath();c.rect(x-150,y-300,300,310);c.clip();met(()=>stad('vesting',0,0,118),x,y+(1-uit(u))*110,sc*(1+na*.7),0,1,sc*(1-na));c.restore();
 stofring(t,.38,x,y+4,16,260,'#c9b48a',15);stofring(t,.72,x,y+6,14,210,BOT,13);deel(t,.36,20,i=>({x:x+hz(i)*50,y,vx:hz(i,2)*260,vy:-240-h(i,3)*260,g:1100,l:.7,r:4+h(i,4)*6,s:'brok',k:i%2?'#6b4a2a':'#8a9a4a'}))});
S.boC=kolo(2.6,t=>{const [x,y]=KV,k='vesting',b=118;const plat=uit(P(t,.25,.42));met(()=>{inkt(rrect(-62,-13,124,26,5),'#e8d8ae',4);inkt('M0-13V13',null,2.5)},x,y+1,plat,0,plat*(1-P(t,1.5,1.9)));
 const m=veer(P(t,.4,.66)),l=veer(P(t,.56,.8)),r=veer(P(t,.64,.88));
 const vouw=(q,del,as)=>{if(q<=0)return;c.save();c.translate(x-b/2+as*b,0);c.scale(q,1);c.translate(-(x-b/2+as*b),0);uitsnede(k,x,y,b,del);c.fillStyle=`rgba(24,18,30,0)`;c.restore()};
 vouw(l,[0,0,.335,1],.335);vouw(r,[.665,0,1,1],.665);if(m>0){c.save();c.translate(0,y);c.scale(1,m);c.translate(0,-y);uitsnede(k,x,y,b,[.33,0,.67,1]);c.restore()}
 for(const s of [.6,.78,.86])stofring(t,s,x,y+4,6,140)});
S.boD=kolo(2.6,t=>{const [x,y]=KV,n=4;for(let i=0;i<n;i++){const s=.28+i*.13,u=P(t,s,s+.2),o=1-(i+1)/n,q=1-i/n;if(u<=0)continue;const na=t>s+.2?Math.exp(-(t-s-.2)*16)*7:0;let duw=0;for(let j=i+1;j<n;j++){const v=t-(.28+j*.13+.2);if(v>0)duw+=Math.exp(-v*16)*4}c.save();c.translate(0,-(1-inn(u))*420+duw);uitsnede('vesting',x,y,118,[0,o,1,q+.004]);c.restore();if(!i||i===n-1)stofring(t,s+.2,x,y+4,i?14:7,i?230:130,BOT,9)}ring(x,y,uit(P(t,.87,1.25))*150,18,'#ffe9b0',1-P(t,.87,1.25),.5)});

// ---------- Het Beloofde Land: je legers trekken erheen, de stad verschijnt in het licht ----------
const LB=[1048,762],LPAD=()=>[...boog([696,843],[850,752],-.16),...boog([850,752],[968,772],.16)];
const beloofd=(d,voor,stadF)=>({d,f(t){wereld(()=>{bordN(t,[22]);voor(t);mars(0,LPAD(),t,.45,1.25,3,{gang:4});stadF(t)},kamer(t,d,900,760,1.75,.4,.5))}});
S.laB=beloofd(4,t=>straal(...LB,64,env(t,.3,3.4,.4,.5)*(.85+.1*golf(t,.8))),t=>{const u=io(P(t,1.75,2.5)),a=P(t,1.7,1.9);if(a<=0)return;met(()=>stad('boerderij',0,0,122),LB[0],LB[1]-(1-u)*330,1,0,a);gloed(LB[0],LB[1]-40-(1-u)*330,130,'#fff1c0',.7*(1-P(t,2.5,3.1)));if(u>=1)ring(...LB,uit(P(t,2.5,3.1))*230,30,'#ffe08a',1-P(t,2.5,3.1),.45);stofring(t,2.5,...LB,12,190,'#fff1c0');deel(t,1.8,26,i=>({x:LB[0]+hz(i)*70,y:LB[1]-300+h(i,2)*260,vx:0,vy:50+h(i,3)*60,l:1+h(i,4),na:h(i,5)*.8,r:12+h(i,6)*12,s:'gloed',k:'#ffe9b0',w:.1}))});
const duif=(t,x,y,b,r=0,q=1)=>{const v=Math.sin(t*15);gloed(x,y,b*.75,'#ffe9b0',.55);prent('duif',x,y-v*b*.045,b,{r,sx:q,sy:1+v*.13})};
S.laC=beloofd(4,()=>{},t=>{const v=io(P(t,.3,1.75)),p=[[640,560],[820,585],[970,600],LB.map((z,i)=>z-(i?70:0))],[x,y]=langs(bocht(p),v),u=P(t,1.75,2.15);
 if(t<1.95){for(let i=0;i<16;i++){const w=v-i*.022;if(w>0){const [a,b]=langs(bocht(p),w);gloed(a,b+hz(i)*14+i*2,18-i*.6,'#ffe9b0',.7*(1-i/16))}}duif(t,x,y,150,golf(t,.6)*.06)}
 gloed(LB[0],LB[1]-50,260,'#ffe9b0',env(t,1.65,2.8,.15,.8));if(u>0)met(()=>stad('boerderij',0,0,122),...LB,mix(.2,1,veer(u)),0,1,mix(.05,1,veer(P(t,1.8,2.25))));ring(...LB,uit(P(t,1.8,2.4))*240,30,'#ffe9b0',1-P(t,1.8,2.4),.45);
 deel(t,1.78,22,i=>({x:LB[0],y:LB[1]-60,vx:hz(i)*300,vy:-150-h(i,2)*200,g:260,l:.9+h(i,3)*.6,w:1.5,r:7+h(i,4)*7,d:4+h(i,5)*5,s:r=>inkt(`M0 ${-r*1.6}Q${r} 0 0 ${r*1.6}Q${-r} 0 0 ${-r*1.6}Z`,'#fffdf2',2.4)}))});

// ---------- De Geliefden: jij en je bondgenoot trekken allebei, zonder mensen ----------
const trek=(t,s,van,naar,p,b=170)=>{const u=P(t,s,s+.6);if(u<=0)return;const e=uit(u),x=mix(van[0],naar[0],e),y=mix(van[1],naar[1],e)-Math.sin(u*PI)*120;gloed(x,y,b*1.1,KL[p],.6);kaart3('rug','rug',x,y,mix(40,b,e),u<1?u*TAU:0);if(u>=1){ring(...naar,uit(P(t,s+.6,s+1))*b*1.2,20,KL[p],1-P(t,s+.6,s+1));stuk(p,naar[0]+b*.52,naar[1]+b*.86,{s:mix(.1,2.2,veer(P(t,s+.55,s+.8)))})}};
const weg8=(t,d,f)=>{c.save();c.globalAlpha*=1-io(P(t,d-.4,d-.05));f();c.restore()};
S.geB={d:3,f(t){wereld(()=>bordN(t));weg8(t,3,()=>{vol('#1a0a1e',.5*io(P(t,0,.3))*(1-io(P(t,2.6,2.95))));const e=inn(P(t,.15,.62)),X=W/2,Y=450,na=t>.62?Math.exp(-(t-.62)*7):0,op=uit(P(t,.85,1.2));gloed(X,Y,480,'#ff7a6a',.6*P(t,.6,.7)*(1-op*.5));
 if(t>.62)ring(X,Y,uit(P(t,.62,1.2))*620,46,'#ffb0a0',1-P(t,.62,1.2));
 const i=pl('hart');if(i)for(const z of [-1,1]){const d=(1-e)*900+op*62,b=430,g=b*i.height/i.width;met(()=>{const p=new Path2D,T=[[0,-260],[16,-120],[-16,-60],[16,0],[-16,60],[16,120],[0,260]];p.moveTo(z*400,-260);T.forEach(([a,o])=>p.lineTo(a,o));p.lineTo(z*400,260);p.closePath();c.save();c.clip(p);c.drawImage(i,-b/2,-g/2,b,g);c.restore();if(e<1||op>0)lijn('M0-150L16-120L-16-60L16 0L-16 60L16 120L6 150',z<0?KL[0]:KL[1],5,4)},X+z*d,Y,1+na*.16,z*((1-e)*.5+op*.12))}
 vonken(t,.62,X,Y,40,640,['#fff6dc','#ff9aa8','#ffd36b']);trek(t,.95,[X,Y],[X-440,640],0);trek(t,1.05,[X,Y],[X+440,640],1)})}};
S.geC={d:3,f(t){wereld(()=>{bordN(t);const A=[1090,560],B=[381,430],q=io(P(t,.15,.65)),st=P(t,.65,.9),bg=mix(190,46,veer(st)),p=bocht([A,[850,mix(560,500,st)+bg],[620,mix(430,470,st)-bg*.2],B],16),n=[];for(let i=0;i<=40;i++){const u=i/40*q,[x,y]=langs(p,u);n.push([x,y+Math.sin(u*16-t*7)*14*(1-st)])}const uitr=P(t,2.55,2.9);
 if(q>0&&n.length){c.save();c.globalAlpha*=1-uitr;c.translate(5,12);c.strokeStyle='rgba(12,8,18,.4)';c.lineWidth=26;c.lineJoin=c.lineCap='round';c.stroke(vloei(n,false));c.restore();c.save();c.globalAlpha*=1-uitr;lijn(vloei(n,false),'#c2182b',22,5);lijn(vloei(n,false),'#f0707e',4,0);
  const [mx,my]=langs(p,.5),s=veer(P(t,.8,1.1));met(()=>{for(const z of [-1,1]){inkt(`M0 0Q${z*24} 52 ${z*46} 84L${z*20} 78L${z*10} 92Q${z*4} 40 0 0Z`,'#9c1022',5);inkt(`M0 0C${z*30}-62 ${z*104}-58 ${z*92}-8C${z*84} 34 ${z*30} 24 0 0Z`,'#c2182b',6);inkt(`M${z*22}-8Q${z*52}-30 ${z*74}-14`,null,4,'#7a0c1a')}inkt(rrect(-17,-17,34,34,11),'#d8364a',6)},mx,my,s*1.1);c.restore();ring(mx,my,uit(P(t,.85,1.3))*190,22,'#ffb0a0',1-P(t,.85,1.3))}
 for(const [f,k] of [[1,1],[0,0]]){const s=1.15,u=io(P(t,s,s+.75));if(t<s||t>2.9)continue;const [x,y,r]=langs(p,f?mix(.5,1,u):mix(.5,0,u));gloed(x,y-20,120,KL[k],.7);kaart3('rug','rug',x,y-26-Math.sin(u*PI)*30,mix(20,104,Math.min(1,u*3))*(1-inn(P(t,2.5,2.85))),0,Math.sin(u*9)*.1*(1-u));if(u>=1)ring(x,y-20,uit(P(t,s+.75,s+1.2))*130,18,KL[k],1-P(t,s+.75,s+1.2))}
 })}};
S.geD={d:3.1,f(t){wereld(()=>{bordN(t);const p=bocht([[870,1180],[930,860],[700,520],[400,390]],16),p2=bocht([[400,390],[300,250],[620,300],[1000,560],[1090,1180]],16),h1=uit(P(t,0,1.1)),h2=inn(P(t,1.6,2.9))*.4+P(t,1.6,2.9)*.6,heen=t<1.6,[x,y,r]=langs(heen?p:p2,heen?h1:h2),q=heen?-1:x<langs(p2,Math.max(0,h2-.02))[0]?-1:1;
 // eerst een kaart naar je bondgenoot, dan komt de duif met een kaart voor jou terug
 const los=1.05,k=P(t,los,los+.35);if(k<=0){const [a,b]=[x+q*10,y+92];gloed(a,b,100,KL[1],.5);kaart3('rug','rug',a,b,84,0,golf(t,1.6)*.12)}else if(t<2.9){const yy=mix(y+92,470,stuit(k));kaart3('rug','rug',390,Math.min(482,390+92*stuit(k)),84*(1-inn(P(t,2.5,2.85))),0,-.05);ring(390,480,uit(P(t,los+.2,los+.7))*150,20,KL[1],1-P(t,los+.2,los+.7),.8)}
 if(!heen){gloed(x,y+92,100,KL[0],.6);kaart3('rug','rug',x+q*10,y+92,84,0,golf(t,1.6)*.12)}
 for(let i=1;i<14;i++){const w=(heen?h1:h2)-i*.02;if(w>0){const [a,b]=langs(heen?p:p2,w);gloed(a,b+40+hz(i)*24,14,'#ffe9b0',.6*(1-i/14))}}duif(t,x,y,190,heen?-.12:.05,q)})}};

// ---------- De Herinnering: zelf in je aflegstapel kijken ----------
const OUD=['k5-1','k6-1','k3-1','k9-1','k7-1','k2-1','k8-1'];
const terugHand=(t,s,k,x,y,b)=>{const u=io(P(t,s,s+.55)),X=mix(x,W/2,u),Y=mix(y,1010,u);gloed(X,Y,b*1.5,'#8fb0ff',.6*(1-P(t,s+.55,s+.9)));kaart(k,X,Y,mix(b,186,u),{glim:P(t,s-.25,s+.25)})};
S.hrA={d:4.3,f(t){wereld(()=>bordN(t));const q=io(P(t,.05,.4)),d=1-io(P(t,3.75,4.1));c.save();c.globalAlpha*=d;vol('#080b22',.86*q*d);sterren(t,.7*q*d,70);
 const PL_=OUD.map((k,i)=>[W/2+(i-3)*214,440+Math.abs(i-3)**2*9,(i-3)*.05]),kies=4,wijs=t<2.5?langs(bocht([[180,760],[430,560],[900,500],[1370,560],[1230,520],PL_[kies].slice(0,2)],12),io(P(t,.6,2.4))):PL_[kies];const lx=wijs[0],ly=wijs[1]+60;
 // de kaart zelf is je lamp: ze volgt je muis en wat eronder ligt krijgt weer kleur
 OUD.forEach((k,i)=>{const s=.15+i*.05,u=uit(P(t,s,s+.4)),[x,y,r]=PL_[i];if(u<=0||(i===kies&&t>2.95))return;const li=kl(1.25-Math.hypot(lx-x,(ly-y)*.5)/230)*P(t,.5,.8),v=i===kies?0:inn(P(t,2.55+Math.abs(i-kies)*.05,3+Math.abs(i-kies)*.05));met(()=>{const kk=pl(k),b=196*(1+.12*li),g=b*12/7;c.fillStyle='rgba(4,4,14,.6)';c.fill(rrect(-b/2+6,-g/2+10,b,g,10));c.save();c.clip(rrect(-b/2,-g/2,b,g,10));if(kk){c.filter='grayscale(1) brightness(.36)';c.drawImage(kk,-b/2,-g/2,b,g);c.filter='none';if(li>.02){c.globalAlpha*=li;c.drawImage(kk,-b/2,-g/2,b,g)}}c.restore();inkt(rrect(-b/2,-g/2,b,g,10),null,4,li>.3?'#ffd98a':'#3a466e')},mix(1390,x,u),mix(1000,y,u)+v*700-li*18,1,mix(.8,r,u)+v*hz(i)*.6,1-v)});
 const la=P(t,.4,.65)*(1-P(t,2.75,3.05)),yy=ly+250;if(la>0){gloed(lx,ly-40,360,'#ffcf7a',.2*la);licht(()=>{const g=c.createLinearGradient(0,yy-130,0,ly-240);g.addColorStop(0,'rgba(255,220,130,.55)');g.addColorStop(.6,'rgba(255,220,130,.12)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.beginPath();c.moveTo(lx-26,yy-60);c.lineTo(lx+26,yy-60);c.lineTo(lx+170,ly-240);c.lineTo(lx-170,ly-240);c.fill()},la);met(()=>{gloed(0,-20,150,'#ffcf7a',.8);kaart('k11-1',0,0,128,{r:golf(t,.7)*.04})},lx,yy,1,0,la);wijzer(lx+30,yy+50,1.2)}
 c.restore();if(t>2.95)terugHand(t,3.3,OUD[kies],...PL_[kies].slice(0,2).map((v,i)=>v-(i?18:0)),220);vonken(t,2.95,PL_[kies][0],PL_[kies][1],26,520,['#fff','#bcd0ff','#ffe9b0'])}};
S.hrB={d:4.3,f(t){wereld(()=>bordN(t));const q=io(P(t,.05,.4)),d=1-io(P(t,3.75,4.1));c.save();c.globalAlpha*=d;vol('#080b22',.86*q*d);sterren(t,.7*q*d,70);
 // een draaimolen van je afgelegde kaarten om De Herinnering heen, je draait hem met een veeg
 const n=OUD.length,kies=4,dr=mix(-1.2,TAU*2-kies/n*TAU,io(P(t,.3,2.6))),op=uit(P(t,.15,.6)),uitr=inn(P(t,3,3.45)),X=W/2,Y=500,R=470*op,L=OUD.map((k,i)=>({k,i,a:dr+i/n*TAU}));
 met(()=>{c.fillStyle='rgba(120,150,255,.12)';c.beginPath();c.ellipse(0,0,R+90,(R+90)*.3,0,0,TAU);c.fill();c.strokeStyle='#8fa8ff';c.lineWidth=3;c.stroke()},X,Y+230,1,0,1-uitr);
 const teken=o=>{const z=Math.cos(o.a),x=X+Math.sin(o.a)*R,s=mix(.62,1.12,(z+1)/2),y=Y+z*70+uitr*(o.i===kies?0:950);if(o.i===kies&&t>2.95)return;met(()=>{kaart3(o.k,'rug',0,0,205,Math.sin(o.a)*.95+(z<0?PI*0:0));c.globalAlpha*=.62*(1-(z+1)/2);c.fillStyle='#080b22';const w=205*Math.cos(Math.sin(o.a)*.95);c.fillRect(-w/2,-176,w,352)},x,y,s)};
 L.filter(o=>Math.cos(o.a)<0).sort((a,b)=>Math.cos(a.a)-Math.cos(b.a)).forEach(teken);
 met(()=>{gloed(0,0,380,'#ffcf7a',.55);kaart('k11-1',0,0,170,{r:golf(t,.4)*.02})},X,Y-20-uitr*700,op);
 L.filter(o=>Math.cos(o.a)>=0).sort((a,b)=>Math.cos(a.a)-Math.cos(b.a)).forEach(teken);if(t<2.7)wijzer(mix(1180,520,io(P(t,.4,1.2)))+(t>1.3?mix(0,560,io(P(t,1.3,1.5))):0)-(t>1.5?mix(0,420,io(P(t,1.5,2.5))):0),800,1.2);
 c.restore();if(t>2.95)terugHand(t,3.3,OUD[kies],X,Y+70,230);vonken(t,2.95,X,Y+70,26,520,['#fff','#bcd0ff','#ffe9b0'])}};

// ---------- een nieuwe ronde: twee tellen ----------
const raamAan=(i,t,s)=>stempelR(i,t,s+.3);
const golfHop=(t,s,x0,y0,v=1500)=>VOLK.forEach(([p,f,n])=>{const [x,y]=LP(f),u=t-s-Math.hypot(x-x0,y-y0)/v,o=u>0&&u<.36?Math.sin(u/.36*PI)*30:0;n?groep(p,x,y-o,n):stuk(p,x,y-o,{ruiter:true})});
S.roB={d:2.6,f(t){const X=1150,s=.5,u=t-s,zw=t<.32?0:Math.sin((t-.32)*7.4)*.55*Math.exp(-(t-.32)*.9),y=mix(-420,-20,veer(P(t,.02,.36)))-inn(P(t,2.05,2.45))*440;wereld(()=>{bordN(t,VOLK.map(v=>v[1]));golfHop(t,s,X,260);for(let i=0;i<2;i++)ring(X,250,uit(P(t,s+i*.42,s+i*.42+1))*1250,70,'#ffe08a',(1-P(t,s+i*.42,s+i*.42+1))*.8);raamAan(2,t,.75)},[W/2,H/2,1],[env(t,s,s+.3,.02,.25)*6,t]);
 gloed(X,y+230,420,'#ffd36b',.5*env(t,.2,2.3,.2,.3));prent('klok',X,y,370,{ay:.04,r:zw})}};
let bordK=null;
S.roC={d:2.4,f(t){const echt=c;bordK=bordK||doekje(1090,727);const x=bordK.getContext('2d');x.setTransform(1090/W,0,0,1090/W,0,0);c=x;const rond2=t>1.2;bordN(t);if(rond2)raamAan(2,t,1.75);c=echt;
 const a=io(P(t,.15,.75))*PI+io(P(t,1.2,1.8))*PI,ca=Math.cos(a),sa=Math.sin(a),voor=ca>=0,kr=1-.16*Math.sin(P(t,.05,1.95)*PI);c.fillStyle='#0a0d22';c.fillRect(0,0,W,H);sterren(t,.8*P(t,.1,.3),80);
 const D3=3600,n=70;met(()=>{for(let i=0;i<n;i++){const u0=i/n-.5,u1=(i+1)/n-.5,pr=u=>{const k=D3/(D3+u*sa*W);return[u*ca*W*k,k]},[x0,k0]=pr(u0),[x1,k1]=pr(u1);if(voor){const s=(k0+k1)/2;c.drawImage(bordK,i/n*1090,0,1090/n,727,Math.min(x0,x1)-.6,-H/2*s,Math.abs(x1-x0)+1.4,H*s)}else{const s=(k0+k1)/2;c.fillStyle='#16275a';c.fillRect(Math.min(x0,x1)-.6,-H/2*s,Math.abs(x1-x0)+1.4,H*s)}}
  if(!voor){const s=Math.abs(ca);c.save();c.scale(s,1);const l=pl('lijst');if(l){c.drawImage(l,-W*.47,-H*.47,W*.94,H*.94)}for(let i=0;i<14;i++)met(()=>inkt(sterP(12+h(i)*12,8,.42),GOUD,3),hz(i)*560,hz(i,3)*330,1);gloed(0,0,420,'#ffd36b',.6);schrift('III',0,10,430,{k:'#ffe9b0',b:.07});c.restore()}
  },W/2,H/2,kr)}};
S.roD={d:2.4,f(t){const q=P(t,.05,1.75),X=mix(-900,2700,q);wereld(()=>{bordN(t);
 // de nacht schuift als één baan over het bord, de maan voorop en de zon erachteraan
 c.save();c.beginPath();c.moveTo(X-560,-60);c.quadraticCurveTo(X-380,H/2,X-560,H+60);c.lineTo(X+440,H+60);c.quadraticCurveTo(X+620,H/2,X+440,-60);c.closePath();c.clip();meng('multiply',()=>{c.fillStyle='rgba(48,56,130,.86)';c.fillRect(-200,-100,2200,1300)});sterren(t,.75,60);const L=VOLK.map(v=>LP(v[1]));L.forEach(([x,y],i)=>gloed(x,y,80,'#ffb04a',.8));gloed(...D.top,190,'#ffb04a',.7);D.wiek.forEach(([x,y])=>gloed(x-16,y+20,46,'#ffcf7a',.9));c.restore();
 raamAan(2,t,1.45)});const ho=x=>250+((x-W/2)/W)**2*330;const mx=X+330,zx=X-700;gloed(mx,ho(mx),240,'#cfe0ff',.5);prent('maan',mx,ho(mx),190,{r:.1});gloed(zx,ho(zx),380,'#ffc04a',.6);prent('zon',zx,ho(zx),250,{r:t*.8})}};

// ---------- jij bent aan de beurt: gebeurt voortdurend, dus ruim binnen één tel ----------
const MIJN8=[22,21];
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
