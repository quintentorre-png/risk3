// Lading 3, deel 2: gevecht met De Heer, beurt, ronde, inkomen, begin, zegelwissel
const patch=(x,y,r)=>{for(let i=0;i<6;i++)donkerVlek(x,y,r,'#1f4a6b',1);for(let i=0;i<9;i++)inkt(`M${x+hz(i)*r*.5} ${y+hz(i,2)*r*.5}q10-6 20 0t20 0`,null,2.4,'#4f8aa8')};
const legeZee=()=>{patch(98,90,125);patch(1303,88,105);VELD.forEach((v,i)=>{if([31,19,16,3,20].includes(i)){c.save();c.clip(VP[i]);c.drawImage(pl('kaart'),0,0,W,H);c.restore()}})};

// ---------- De Heer ----------
const RINGV=(()=>{const p=[];for(let i=0;i<=60;i++){const a=i/60*TAU-PI/2,q=1+.05*Math.sin(a*5);p.push([590+Math.cos(a)*290*q,800+Math.sin(a)*178*q])}return p})();
S.heerA={d:8.6,f(t){const z=io(P(t,.1,.9))*(1-io(P(t,7.6,8.4))),op=veer(P(t,.7,1.5)),hef=io(P(t,1.6,2.35)),sl=inn(P(t,2.6,2.8)),weg=io(P(t,4.3,5.2)),k=t-2.8,hy=mix(mix(0,-250,hef),70,sl),X=592,Y=800,A=LP(22),T=LP(10);
 wereld(()=>{grond(t,[22,10]);const vuur=P(t,2.85,3.9);if(k>0){inVeld(10,()=>vol_('#5a0c14',.22*vuur*(1-P(t,7,7.6))));inVeld(22,()=>vol_('#5a0c14',.22*vuur*(1-P(t,7,7.6))))}
  vol('#0a0716',.5*z*(1-weg*.55));
  // scheuren lopen vanaf het zwaard de grond in
  if(k>0){const s=uit(P(k,0,.5))*(1-P(t,7,7.7));for(let i=0;i<11;i++){let a=i/11*TAU+h(i)*.4,x=X,y=Y+44,d=`M${x} ${y}`;for(let j=1;j<=4;j++){a+=hz(i,j)*.5;x+=Math.cos(a)*38*s;y+=Math.sin(a)*23*s;d+=`L${x} ${y}`}inkt(d,null,11*s+.01);inkt(d,null,5*s+.01,'#ff7a2b');inkt(d,null,1.6*s+.01,'#ffe7a0')}}
  // achterste helft van de vuurring, dan de legers en de heer, dan de voorste helft
  const muur=voor=>{for(let i=0;i<60;i++){const [x,y]=RINGV[i];if((y>800)!==voor)continue;const af=Math.min(i,60-i)/30,u=P(t,2.85+af*.8,3.25+af*.8)*(1-P(t,7+h(i)*.3,7.5+h(i)*.3));if(u>0){gloed(x,y-14,64,'#ff7a2b',.24*u);vlam(x,y+8,(44+h(i,2)*32)*veer(u),t*1.3,i)}}};
  muur(false);
  for(let i=0;i<3;i++){const s=k>0?Math.abs(Math.sin(P(k,.02,.5)*PI))*26*(1+i*.2):0;stuk(0,A[0]+HOEK[i][0],A[1]+HOEK[i][1]-s,{r:s*.006*(i-1)});stuk(1,T[0]+HOEK[i][0],T[1]+HOEK[i][1]-s,{r:-s*.006*(i-1)})}
  if(op>0&&weg<1){const s=.62;gloed(X,Y-170,330,'#ff9a4a',.4*(1-weg));met(()=>heerT(t,hy),X,mix(Y+520,Y-280,op)+sl*18-(1-sl)*hef*14,s,Math.sin(hef*PI)*.02,Math.min(1,op)*(1-weg))}
  if(weg>0){const zz=Y-280+18+70*.62;met(()=>{const v=1-P(t,7,7.6);c.globalAlpha*=v;inkt('M-24 0L-20 250L0 268L20 250L24 0Z','#e4e9f2',9);inkt('M2 0V262L20 250L24 0Z','#aeb6cc',0);inkt('M-24 0L-20 250L0 268L20 250L24 0Z',null,8);inkt('M-108-16Q0-34 108-16L104 14Q0-4-104 14Z',GOUD,8);inkt(rrect(-14,-104,28,90,8),'#6e1218',7);cirkel(0,-120,22,GOUD,8);cirkel(0,-120,9,'#c2182b',4)},X,zz+58,.62,0,weg);
   // wie weg wil, stuit op het vuur
   }
  muur(true);
  if(k>0){ring(X,Y+30,uit(P(k,0,.7))*430,60,'#ffb347',1-P(k,0,.7),.6);gloed(X,Y,420,'#fff1c0',Math.exp(-k*4))}vonken(t,2.8,X,Y+30,70,900);stofring(t,2.8,X,Y+36,22,340,'#d8c39a',17);deel(t,2.8,18,i=>({x:X,y:Y+30,vx:hz(i)*420,vy:-260-h(i,2)*330,g:900,r:7+h(i,3)*11,l:.9,s:'brok',k:'#7a6a5a'}));
 },[mix(W/2,600,z),mix(H/2,mix(560,740,weg),z),1+z*mix(.42,1.05,weg)],[k>0?Math.exp(-k*3.4)*26:hef*(1-sl)*2,t]);if(k>0&&k<.08)vol('#fff6dc',.7);
}};
const vol_=(k,a)=>{c.save();c.globalAlpha=a;c.fillStyle=k;c.fillRect(-500,-500,3000,3000);c.restore()};

// ---------- jouw beurt ----------
const HANDK=['k5-1','k3-1','k6-1','k8-1','k9-1'];
S.jijA={d:6.6,f(t){const rx=mix(-420,2300,io(P(t,.35,3.1))*.55+P(t,.35,3.1)*.45),g=sn(P(t,.1,.7)),ui=io(P(t,3,3.9)),mij=[22,21,26,25,14,5];
 wereld(()=>{grond(t);vol('#070a22',.5*g*(1-ui));mij.forEach((f,i)=>{const u=P(t,2.6+i*.1,3.1+i*.1);if(u>0){inVeld(f,()=>{c.globalAlpha=.7*u*(1-P(t,5.4,6.2)*.6);c.drawImage(pl('kaart'),0,0,W,H)});inkt(VP[f],null,14*u);inkt(VP[f],null,7*u,'#8fc4ff')}});if(ui>0)bez()},[W/2,H/2,1+.05*g*(1-ui)]);
 // een vaandel van tien meter achter je ruiter aan
 const n=46,L=1500,y0=430,hoog=270,top=[],on=[];const weg=uit(P(t,3.1,3.9));for(let i=0;i<=n;i++){const u=i/n,x=rx-130-u*L,a=30*Math.min(1,u*3+.1);top.push([x,y0+Math.sin(u*9+t*7.5)*a-weg*900]);on.push([x+Math.sin(u*7+t*6)*8,y0+hoog-u*16+Math.sin(u*9+t*7.5-.55)*a-weg*900])}
 if(t>.3&&weg<1){const e=[top[n],on[n]],m=[(e[0][0]+e[1][0])/2+150,(e[0][1]+e[1][1])/2];const p=veelh([...top,m,...on.slice().reverse()]);c.save();c.translate(16,30);c.fillStyle='rgba(6,6,20,.45)';c.fill(p);c.restore();c.save();c.fillStyle=KL[0];c.fill(p);c.clip(p);for(let i=0;i<n;i++){const u=i/n,s=Math.cos(u*9+t*7.5);c.fillStyle=s>0?`rgba(255,255,255,${s*.2})`:`rgba(10,20,60,${-s*.36})`;c.fillRect(top[i+1][0]-1,-400,L/n+2,1900)}
  for(const [f,b] of [[.09,9],[.91,9]]){const q=top.map((a,i)=>[mix(a[0],on[i][0],f),mix(a[1],on[i][1],f)]);const v=vloei(q,false);inkt(v,null,b+9);inkt(v,null,b,GOUD)}
  // kronen en letters golven mee met het doek
  const op_=u=>{const i=kl(u)*n,j=Math.min(n-1,Math.floor(i)),f=i-j,x=mix(top[j][0],top[j+1][0],f),y=mix((top[j][1]+on[j][1])/2,(top[j+1][1]+on[j+1][1])/2,f);return[x,y,Math.atan2(top[j][1]-top[j+1][1],top[j][0]-top[j+1][0])]};
  'Jouw beurt'.split('').forEach((q,i,a)=>{const w=[.05,.055,.058,.064,.03,.045,.045,.05,.043,.035],u=.72-w.slice(0,i).reduce((x,y)=>x+y,0)*1.12,[x,y,r]=op_(u);met(()=>schrift(q,0,4,168,{b:.13,k:'#fff6dc'}),x,y,1,r)});
  for(const u of [.09,.86]){const [x,y,r]=op_(u);met(()=>kroonT(.62),x,y,1,r)}c.restore();inkt(p,null,10)}
 // de ruiter
 if(rx<2100&&t>.3){const ga=Math.abs(Math.sin(t*9.5)),y=y0+320-ga*44;lijn(`M${rx-116} ${top[0][1]-50}L${rx-96} ${y-40}`,'#a8713f',13,9);met(()=>{for(let i=0;i<12;i++){const u=(t*2.4+i/12)%1;wolkje(-150-u*330+hz(i)*20,62-u*70+hz(i,2)*18,(40-u*26)*(.6+h(i,3)*.6),BOT,1-u*.6,4.5)}},rx,y0+330);prent('ruiter0',rx,y+80,360,{ay:1,r:Math.sin(t*9.5+.7)*.09})}
 // en je hand komt omhoog
 HANDK.forEach((k,i)=>{const u=veer(P(t,3.3+i*.09,3.95+i*.09)),a=(i-2)*.115;met(()=>kaart(k,0,-560,236,{glim:P(t,4.3+i*.1,4.9+i*.1)}),W/2,1490+(1-u)*520+golf(t,.3,i)*3,1,a)});
}};

// ---------- een nieuwe ronde ----------
S.ronA={d:11,f(t){const na=sn(P(t,.4,3.4)),dag=sn(P(t,6,8.4)),n=na*(1-dag),z1=io(P(t,.3,3)),z2=io(P(t,5.6,8.3)),m=P(t,1.7,7.4);
 const zonB=z1<1?[mix(98,-190,z1*.0)+0,0]:0;wereld(()=>{grond(t);legeZee();
  // het licht kleurt van avondrood naar nacht naar ochtendgoud
  const rood=env(t,.6,3.6,1.3,1.2),goud=env(t,5.7,9.6,1.5,1.8);
  meng('multiply',()=>{vol_('#ff8a5a',.75*rood);vol_('#3a4aa0',.86*n)});meng('soft-light',()=>vol_('#ffc04a',.75*goud));
  // sterren weerspiegelen in zee, golven glinsteren
  if(n>.05)for(let i=0;i<70;i++){const x=h(i)*W,y=h(i,2)*H,d=Math.hypot((x-684)/640,(y-545)/480);if(d<1.02)continue;met(()=>{c.fillStyle='#e8f0ff';c.fill(sterP(7+h(i,3)*8,4,.24))},x,y,.6+.4*golf(t,.5+h(i,4),i),0,n)}
  // ramen gaan één voor één aan, ook in de hoofdstad
  for(let i=0;i<90;i++){const aan=P(t,2+h(i)*1.7,2.4+h(i)*1.7)*(1-P(t,6.2+h(i,2)*1.6,6.7+h(i,2)*1.6));if(aan<=0)continue;let x,y;if(i<58){x=590+h(i,3)*175;y=536+h(i,4)*78}else{const w=D.wiek[i%8];x=w[0]-36+h(i,3)*52;y=w[1]+12+h(i,4)*34}gloed(x,y,17,'#ffb347',.75*aan);c.save();c.globalAlpha=aan*(.75+.25*golf(t,.6,i));c.fillStyle='#ffe7a0';c.fillRect(x-2.4,y-3.4,4.8,6.8);c.restore()}
  // schaduw van de maan glijdt over het eiland, en mist trekt langs
  if(n>.02)for(let i=0;i<9;i++){const x=((t*46+i*260)%2100)-240;donkerVlek(x,190+h(i)*760,210,'#b8c4ee',.13*n,.34)}
  // kampvuren bij alle legers
  VOLK.forEach(([p,f],i)=>{const [x,y]=LP(f),a=P(t,2.3+i*.12,2.7+i*.12)*(1-P(t,6.6+i*.1,7+i*.1));if(a>0){gloed(x-26,y+16,95*(1+.08*golf(t,2.3,i)),'#ff8a3c',.62*a);vlam(x-26,y+18,24*a,t*1.3,i)}});
  // zon zakt links in zee en komt later vol op
  const zy=mix(96,1290,inn(z1)),zx=98+Math.sin(z1*PI)*40;if(z1<1){gloed(zx,zy,330,'#ff7a3a',.55*(1-z1));prent('zon',zx,zy,mix(170,300,z1),{r:t*.2})}
  // de maan trekt in een grote boog over het bord
  if(m>0&&m<1){const a=mix(PI*1.02,-.02*PI,m),x=W/2-Math.cos(PI-a)*-760,y=700-Math.sin(a)*500,s=mix(135,270,Math.sin(m*PI));gloed(x,y,s*1.9,'#a8c8ff',.5);zacht(x,y,s*1.9,t,'#cfe0ff',7,.16);prent('maan',x,y,s,{r:mix(.3,-.3,m)});for(let i=0;i<14;i++){const u=(t*.6+h(i))%1;met(()=>{c.fillStyle='#eaf2ff';c.fill(sterP(9,4,.28))},x-u*170*Math.sign(1)+hz(i)*50,y+hz(i,2)*90+u*40,1-u,0,Math.sin(m*PI))}}
  else if(m<=0)prent('maan',1303,85,135,{a:1-P(t,1.2,1.7)});else prent('maan',1303,85,135,{a:P(t,8.8,9.8)});
 });
 // de nieuwe zon, met het nummer van de ronde erin
 if(z2>0){const terug=io(P(t,9.2,10.4)),x=mix(W/2,98,terug),y=mix(mix(1500,520,uit(z2)),96,terug),s=mix(620,170,terug);const v=1-terug;zacht(x,y,1300*v+10,t,'#ffd36b',17,.42*z2*v);gloed(x,y,s*1.35,'#ffb347',.6*v);prent('zon',x,y,s,{r:t*.12});const u=P(t,8,8.45)*(1-P(t,9.1,9.5));met(()=>{const p=new Path2D('M-250-46Q0-86 250-46L290 0L250 46Q0 6-250 46L-290 0Z');inkt(p,'#b3202e',10);inkt('M-236-32Q0-70 236-32M-236 32Q0-8 236 32',null,3.5,GOUD);schrift('Ronde 4',0,-20,78,{b:.14,k:'#fff6dc'})},x,y+250,veer(u)+.001,0,Math.min(1,u*3))}
}};

// ---------- inkomen ----------
S.inkA={d:8.4,f(t){const q=sn(P(t,.1,.7))*(1-io(P(t,7.6,8.3))),MP=[230,955],bron=[...[0,2].map((k,i)=>({x:D.kelk[k][0],y:D.kelk[k][1]-34,s:.9+i*.35,kelk:1})),...[0,2].map((k,i)=>({x:D.zeg[k][0],y:D.zeg[k][1],s:1.7+i*.35})),{x:677,y:432,s:2.45,kelk:1}],mijn=[26,25,17];
 let n=2;bron.forEach(b=>{if(t>b.s+1.15)n++});wereld(()=>{grond(t);vol('#070a22',.42*q);},[W/2,H/2,1]);
 wereld(()=>{
  [[0,'hoofdstad'],[1,'boer'],[2,'rond']].forEach(([i,k])=>{const [x,y]=D.zeg[i],b=bron[i===0?2:i===2?3:9],p=b&&t>b.s?Math.exp(-(t-b.s)*3)*Math.abs(Math.cos((t-b.s)*9))*.2:0;met(()=>zegelA(k,50,t),x,y,1+p);stuk(i===1?1:0,1565,y+13,{s:.86})});
  // kelken lopen over: een straal mana springt eruit
  bron.forEach((b,j)=>{const u=t-b.s;if(u<-.3)return;const v=P(u,-.3,0);if(b.kelk){gloed(b.x,b.y,130,MANA,.8*v*(1-P(u,.8,1.6)))}if(u>0){ring(b.x,b.y,uit(P(u,0,.6))*110,14,MANA,1-P(u,0,.6),.7);deel(t,b.s,12,i=>({x:b.x+hz(i)*16,y:b.y,vx:hz(i,2)*170,vy:-130-h(i,3)*180,g:620,r:.2+h(i,4)*.25,l:.8,s:r=>druppel(0,0,r)}));
   for(let i=0;i<14;i++){const e=P(u,i*.022,1.15+i*.022);if(e>0&&e<1){const w=sn(e),x=mix(b.x,MP[0],w),y=mix(b.y,MP[1]-60,w)-Math.sin(w*PI)*(170+j*24);if(!i){gloed(x,y,110,MANA,.7);druppel(x,y,1.9,Math.sin(w*PI)*.6+w)}else{gloed(x,y,46-i*2.4,MANA,.45);cirkel(x,y,Math.max(1,9-i*.6),i%3?MANA:'#eaffff',0)}}}}});
  // boerderijen: het graan schiet op, een schoof wordt gebonden en wordt een soldaat
  mijn.forEach((f,j)=>{const w=D.wiek[[17,18,19,20,25,26,27,28].indexOf(f)],[x,y]=LP(f),s=3.3+j*.42,u=t-s;if(u<-.4)return;const v=P(u,-.4,.1)*(1-P(u,2.6,3.2));inVeld(f,()=>{c.globalAlpha=v*.9;c.drawImage(pl('kaart'),0,0,W,H)});inkt(VP[f],null,12*v+.01);inkt(VP[f],null,5*v+.01,GOUD);prent('wiek',w[0],w[1],72*(1+.15*v),{r:t*.35+j+(u>0?14*(1-Math.exp(-u*1.2)):0)});
   for(let i=0;i<12;i++){const e=veer(P(u,.05+i*.03,.45+i*.03))*(1-P(u,.85,1.05));if(e>0){const a=i/12*TAU,gx=mix(x+Math.cos(a)*62,x,inn(P(u,.6,.95))),gy=mix(y+Math.sin(a)*26,y,inn(P(u,.6,.95)));met(()=>graan(30),gx,gy-24*e,e,golf(t,1,i)*.1)}}
   if(u>.85&&u<1.35){const e=veer(P(u,.85,1.05)),d=P(u,1.12,1.3);met(()=>{for(let i=-3;i<4;i++)met(()=>graan(38),i*6,-34,1,i*.13);inkt('M-19-24Q0-14 19-24L18-10Q0-2-18-10Z','#c2182b',4)},x,y+10-Math.sin(P(u,1,1.3)*PI)*50,e*(1-d*.6),d*TAU*.6,1-P(d,.7,1))}
   if(u>1.25){const e=P(u,1.25,1.7);gloed(x,y-20,150,'#ffe08a',.8*(1-e));stuk(0,x,y+10-Math.sin(e*PI)*60,{s:1.3*veer(P(u,1.25,1.5)),sy:1+(e>=1?Math.exp(-(u-1.7)*7)*-.2:0)});stofring(t,s+1.7,x,y+12,10,150);deel(t,s+1.25,16,i=>({x,y:y-20,vx:hz(i)*300,vy:-120-h(i,2)*230,g:520,r:9+h(i,3)*8,l:.9,s:'graan',d:6}));met(()=>{lijn('M-34 2h22M-23-9v22',GOUD,6,7);schrift('1',10,0,62,{k:GOUD})},x+58,y-50-uit(e)*46,1,0,Math.min(1,e*3)*(1-P(u,2.5,3)))}});
 },[W/2,H/2,1]);
 // je eigen kelk vangt alles op
 const pk=Math.max(0,...bron.map(b=>t>b.s+1.15?Math.exp(-(t-b.s-1.15)*6):0));met(()=>{donkerVlek(0,30,240,'#04061a',.7,.7);bekerT(2.5,n/7,t);bron.forEach(b=>deel(t,b.s+1.15,9,i=>({x:hz(i)*50,y:-84,vx:hz(i,2)*260,vy:-190-h(i,3)*190,g:900,r:.3+h(i,4)*.4,l:.7,s:r=>druppel(0,0,r)})));schrift(String(n),190,0,150,{k:'#eaffff',b:.13})},MP[0],MP[1]+(1-uit(P(t,.3,.9)))*300,1+pk*.12,0,q);
}};

// ---------- het begin van een potje ----------
const VOLG=VELD.map((v,i)=>[i,Math.hypot(v.c[0]-679,(v.c[1]-550)*1.2)]).sort((a,b)=>a[1]-b[1]);
S.staA={d:11.5,f(t){const naar=io(P(t,2.2,8));
 wereld(()=>{const i=pl('kaart');if(!i)return;
  // zee: eerst leeg perkament, dan loopt de inkt uit
  c.fillStyle='#e6d5aa';c.fillRect(0,0,W,H);for(let j=0;j<70;j++)inkt(`M${h(j)*W} ${h(j,2)*H}q14-5 ${18+h(j,3)*40} 0`,null,2,'#d0bb8a');
  const zee=P(t,1.7,4.2);if(zee>0){const bl=new Path2D;for(let j=0;j<20;j++){const a=j/20*TAU,x=684+Math.cos(a)*640,y=545+Math.sin(a)*480,R=uit(P(zee,h(j)*.25,.7+h(j)*.3))*(430+h(j,2)*210);bl.moveTo(x+R,y);bl.arc(x,y,Math.max(.1,R),0,TAU)}c.save();c.clip(bl);c.drawImage(i,0,0,W,H);c.restore();
   if(zee<1){c.save();c.globalAlpha=1-P(zee,.8,1);for(let j=0;j<20;j++){const a=j/20*TAU,R=uit(P(zee,h(j)*.25,.7+h(j)*.3))*(430+h(j,2)*210);if(R>4)for(let k=0;k<3;k++){const b=h(j,k+5)*TAU,x=684+Math.cos(a)*640+Math.cos(b)*R,y=545+Math.sin(a)*480+Math.sin(b)*R;cirkel(x,y,5+h(j,k)*13,'#1d4a6e',0)}}c.restore()}}
  // onder het eiland ligt nog blank perkament tot het land omhoogkomt
  VELD.forEach((v,j)=>{c.fillStyle='#e6d5aa';c.fill(VP[j]);c.strokeStyle='#e6d5aa';c.lineWidth=7;c.stroke(VP[j])});
  // een pen trekt alle grenzen
  VOLG.slice().reverse().forEach(([f],k)=>{const u=P(t,.25+k*.045,1.35+k*.045);if(u>0){c.save();const L=900;c.setLineDash([L*u,3000]);inkt(VP[f],null,5);c.restore()}});
  // land voor land springt het in kleur omhoog
  VOLG.forEach(([f],k)=>{const s=3.1+k*.085,u=P(t,s,s+.6);if(u<=0)return;const [x,y]=VELD[f].c,o=Math.sin(Math.min(1,u*1.05)*PI)*34,e=veer(u);c.save();c.translate(x,y-o);c.scale(mix(.6,1,e),mix(.6,1,e));c.translate(-x,-y);if(o>1){c.save();c.translate(0,o);c.fillStyle=`rgba(10,8,20,${.4*P(u,.12,.35)*(1-P(u,.7,1))})`;c.fill(VP[f]);c.restore()}c.save();c.globalAlpha=P(u,0,.25);if(u<1){for(let d=Math.min(16,o*.5);d>0;d-=4){c.save();c.translate(0,d);inkt(VP[f],'#6b4630',6);c.restore()}}c.save();c.clip(VP[f]);c.drawImage(i,0,0,W,H);c.restore();if(u<1)inkt(VP[f],null,6);c.restore();c.restore();if(u>.5)stofring(t,s+.5,x,y+22,7,190,BOT,10)});
  const af=P(t,6.6,7.1);if(af>0){c.save();c.globalAlpha=af;c.drawImage(i,0,0,W,H);WIEKEN(t);c.restore()}
  // de fontein spuit aan
  if(t>6.9)deel(t,6.9,60,j=>({x:675+hz(j)*10,y:408,vx:hz(j,2)*190,vy:-380-h(j,3)*260,g:900,r:.22+h(j,4)*.34,l:1.2,na:h(j,5)*.8,s:r=>druppel(0,0,r)}));gloed(676,420,330,MANA,.6*env(t,6.9,8.6,.2,1));
  // vier legers landen, per kleur in een golf
  VOLK.forEach(([p,f,n],k)=>{const [x,y]=LP(f);for(let j=0;j<Math.max(1,n);j++){const s=7.3+p*.32+(k%2)*.14+j*.08,u=P(t,s,s+.42);if(u<=0)continue;stuk(p,x+(n?HOEK[j][0]:0),y+(n?HOEK[j][1]:0)-(1-inn(u))*420,{ruiter:!n,sch:u,sy:u<1?1.12:1-Math.exp(-(t-s-.42)*8)*.22,sx:u<1?.94:1+Math.exp(-(t-s-.42)*8)*.16});stofring(t,s+.42,x+(n?HOEK[j][0]:0),y+(n?HOEK[j][1]:0),6,130)}});
  if(t>8.6){for(const [i_,s] of [[0,8.7],[1,9]]){const [x,y]=D.zeg[i_],u=P(t,s,s+.7);if(u>0){omdraai('A',i_?'boer':'hoofdstad',x,y,50+Math.sin(u*PI)*30,u,t);if(u>=1)stofring(t,s+.7,x,y,9,130,'#ffe7a0',8)}}}
 },[mix(W/2,W/2,naar),H/2,mix(1.12,1,naar)],[env(t,3.1,6.4,.2,.4)*2.4,t]);
 const u=P(t,8.9,9.5)*(1-P(t,10.9,11.4));if(u>0){vol('#070a22',.45*u);gloed(700,500,720,'#ffd36b',.35*u);met(()=>{met(()=>kroonT(.95),0,-190);schrift('Risk 3',0,0,250,{b:.1,k:GOUD});inkt('M-330 130Q0 100 330 130',null,12);inkt('M-330 130Q0 100 330 130',null,5,GOUD)},700,560,mix(1.7,1,uit(P(t,8.9,9.35))),0,u)}
}};

// ---------- een zegel wisselt van eigenaar ----------
S.wisA={d:7,f(t){const [zx,zy]=D.zeg[2],q=io(P(t,.1,1))*(1-io(P(t,5.9,6.8))),R=62,a0=PI*1.02,rond=mix(0,TAU*1.98,t<1.2?0:Math.min(1,P(t,1.2,3.35)**1.15)),k=t-3.35,ax=zx+100,ay=zy;
 wereld(()=>{grond(t);D.zeg.slice(0,4).forEach(([x,y],i)=>{if(i===2)return;met(()=>zegelA(['hoofdstad','boer','','steden'][i],50,t),x,y);stuk([0,1,0,2][i],1565,y+13,{s:.86})});
  const nieuw=P(t,1.2,3.35),pop=k>0?Math.exp(-k*4)*Math.cos(k*16)*.16:0;
  gloed(zx,zy,240,k>0?KL[0]:KL[1],.35*q+(k>0?Math.exp(-k*2)*.6:0));met(()=>zegelA('rond',50,t),zx,zy,1+pop);
  // de rand is van gesmolten was: rood wordt blauw waar de ruiter langs rijdt
  const boogP=(a,b)=>{const p=new Path2D;p.arc(zx,zy,56,a,b);return p};if(q>0){c.save();c.globalAlpha=Math.min(1,q*2);inkt(boogP(0,TAU),null,17);inkt(boogP(0,TAU),null,11,KL[1]);const e=Math.min(TAU,Math.max(0,rond-TAU*.98+.0));if(rond>.02){inkt(boogP(a0,a0+Math.min(TAU,rond)),null,11,KL[0]);const d=a0+Math.min(TAU,rond);gloed(zx+Math.cos(a0+rond)*56,zy+Math.sin(a0+rond)*56,50,'#bfe0ff',nieuw<1?.9:0)}inkt((()=>{const p=new Path2D;p.arc(zx,zy,57,PI*1.1,PI*1.45);return p})(),null,2.6,'rgba(255,255,255,.7)');
   for(let i=0;i<7;i++){const a=.35+i*.4,l=8+h(i)*13,on=rond>((a-a0+TAU)%TAU);const x=zx+Math.cos(a)*57,y=zy+Math.sin(a)*57;lijn(`M${x} ${y}v${l*q}`,on?KL[0]:KL[1],7,4)}c.restore()}
  // het rode stuk houdt stand, tot de ruiter het van het bord rijdt
  const bang=env(t,1.4,3.3,.4,.05);if(k<0){stuk(1,ax+hz(Math.floor(t*24))*1.6*bang,ay+13,{s:.86+.3*q,r:-.12*bang,sx:t>2.1?-1:1})}else{const u=P(k,0,1.15),x=ax+u*190,y=ay+13-Math.sin(u*PI*.8)*150+u*u*260;stuk(1,x,y,{s:mix(1.16,1.7,u),r:u*9,sch:0,a:1-P(u,.85,1)});if(k<.3)klapT(t,3.35,ax-4,ay-10,GOUD,38)}
  // de blauwe ruiter
  if(t<3.35){const inr=P(t,.6,1.2),a=a0+rond,r=84,bx=zx+Math.cos(a)*r,by=zy+Math.sin(a)*r,x=t<1.2?mix(1180,bx,inr):bx,y=t<1.2?mix(zy+70,by,inr)-Math.sin(inr*PI)*34:by,ga=Math.abs(Math.sin(t*11)),links=t>1.2&&Math.sin(a)>0;if(t>.6){for(let i=1;i<14;i++){const tt=t-i*.028;if(tt<.62)break;const nq=tt<1.2?0:P(tt,1.2,3.35)**1.15*TAU*1.98,aa=a0+nq,ii=P(tt,.6,1.2),x1=tt<1.2?mix(1180,zx+Math.cos(a0)*r,ii):zx+Math.cos(aa)*r,y1=tt<1.2?mix(zy+70,zy+Math.sin(a0)*r,ii)-Math.sin(ii*PI)*34:zy+Math.sin(aa)*r;wolkje(x1+hz(i,Math.floor(t*12))*4,y1+12,8-i*.5,BOT,1-i/15,1.8)}stuk(0,x,y+16-ga*8,{ruiter:true,s:.95,sx:links?-1:1,r:Math.sin(t*11+.6)*.09*(links?-1:1)})}}
  else{const u=P(k,0,.45),e=mix(0,1,veer(u));gloed(ax,ay-10,90,'#8fc4ff',Math.exp(-k*2)*.8);stuk(0,mix(ax-22,ax,e),ay+13-Math.sin(u*PI)*22,{ruiter:true,s:mix(.95,1.12,u)*(1-P(t,5.9,6.8)*.25),r:-Math.sin(P(k,.1,.9)*PI)*.32});const v=P(k,.5,.9);if(v>0)met(()=>vlag(0,0,0,t,.78),ax-26,ay+14-(1-inn(v))*60,1,0,v)}
  if(k>0){ring(zx,zy,uit(P(k,0,.8))*190,22,'#8fc4ff',1-P(k,0,.8));vonken(t,3.35,ax-6,ay-6,30,430,['#fff','#8fc4ff',GOUD]);stofring(t,3.35,ax,ay+14,10,130)}
  // bij twee zegels lichten je andere zegels kort op, zo zie je hoever je bent
  for(const [i,s] of [[0,4.35],[2,4.6]]){const u=t-s;if(u>0&&u<1.1){const [x,y]=D.zeg[i];ring(x,y,50+uit(P(u,0,1))*34,10,GOUD,1-P(u,0,1));met(()=>kroonT(.24),x,y-58-uit(P(u,0,.4))*18,veer(P(u,0,.35))+.001,0,1-P(u,.8,1.1))}}
 },[mix(W/2,1400,q),mix(H/2,zy+20,q),1+q*1.75],[k>0?Math.exp(-k*6)*13:0,t])}};
