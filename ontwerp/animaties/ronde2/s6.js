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
  P_.filter(p=>p[1]<=800).forEach(speer);for(let i=0;i<3;i++){const sp=k>0?Math.abs(Math.sin(P(k,0,.4)*PI))*20:0;stuk(0,A[0]+HOEK[i][0],A[1]+HOEK[i][1]-sp);stuk(1,T[0]+HOEK[i][0],T[1]+HOEK[i][1]-sp)}P_.filter(p=>p[1]>800).forEach(speer);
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
