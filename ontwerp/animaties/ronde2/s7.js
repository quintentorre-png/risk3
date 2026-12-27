// Beeld van PixelLab: kelken, manadruppel, ramen, vaandels en handen. Hier alleen de beweging.
// ---------- het bord voor op het scherm: zegeltoren rechts, geen provinciekaart meer ----------
const bordN=(t,ex=[],hoek=true)=>{tekenBord();const z=pl('zeehoek');if(hoek&&z)c.drawImage(z,1172,906,220,170);WIEKEN(t);
 const dk=pl('toren-donker'),li=pl('toren-licht');if(dk)c.drawImage(dk,1386,20,230,1050);
 for(let i=0;i<2;i++){const [x,y]=D.zeg[i],y0=i?194.6:20,y1=i?369.8:194.6;if(li){const k=li.height/1050;c.drawImage(li,0,(y0-20)*k,li.width,(y1-y0)*k,1386,y0,230,y1-y0)}met(()=>ZEGEL.B(zegelRij[i],50,t),x,y);stuk(EIG[i],1565,y+12,{s:.8})}
 bez(ex)};

// ---------- mana ----------
// waar de vloeistof zit in het beeld van 680 breed: [boven, onder, midden x]
const KELK={kelkD:[90,274,340],kelkA:[70,292,340],kelkB:[90,274,340],kelkC:[128,290,340]};
const hulpW=doekje(680,680);
const vloeistof=(k,t,peil,ruw)=>{const m=pl(k+'-m'),w=pl('water');if(!m||!w)return null;const x=hulpW.getContext('2d'),[b,o]=KELK[k],y=mix(o+8,b+4,kl(peil)),h2=o-b+60;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,680,680);
 const golfje=q=>y+Math.sin(q*.028+t*3.1)*(3+ruw*15)+Math.sin(q*.061-t*4.3)*(2+ruw*8);x.save();x.beginPath();x.moveTo(140,700);for(let q=140;q<=540;q+=10)x.lineTo(q,golfje(q));x.lineTo(540,700);x.closePath();x.clip();
 const dx=Math.sin(t*.7)*22;x.drawImage(w,150+dx,b-30+Math.sin(t*.9)*10,380,Math.max(300,h2+60));const g=x.createLinearGradient(0,y,0,y+70);g.addColorStop(0,'rgba(210,255,250,.6)');g.addColorStop(1,'rgba(210,255,250,0)');x.fillStyle=g;x.fillRect(130,y-30,420,110);x.restore();
 x.lineJoin='round';for(const [l,kk] of [[13,INK],[5.5,'#e8fffb']]){x.beginPath();for(let q=140;q<=540;q+=10)q===140?x.moveTo(q,golfje(q)):x.lineTo(q,golfje(q));x.lineWidth=l;x.strokeStyle=kk;x.stroke()}
 x.globalCompositeOperation='destination-in';x.drawImage(m,0,0,680,m.height);return hulpW};
const kelk=(k,t,x,y,b,peil,ruw,n,r=0)=>{const i=pl(k);if(!i)return;const s=b/680,hh=i.height,[bo,on]=KELK[k];met(()=>{c.translate(0,-hh/2);if(k==='kelkD'&&!r)for(let j=0;j<2;j++){const u=golf(t,.35,j)*8,w=190+j*46;lijn2(`M${-w+u} ${628+j*20}q${w*.16}-11 ${w*.33} 0t${w*.33} 0t${w*.33} 0t${w*.33} 0t${w*.33} 0t${w*.33} 0`,j?'rgba(160,200,224,.55)':'rgba(190,222,240,.85)',4)}
  gloed(0,(bo+on)/2,250,MANA,.2+ruw*.5);const v=vloeistof(k,t,peil,ruw);if('kelkB kelkD'.includes(k))met(()=>cirkel(0,181,92,'#12263f',0));if(!'kelkB kelkD'.includes(k))c.drawImage(i,-340,0);if(v)c.drawImage(v,-340,0);if('kelkB kelkD'.includes(k))c.drawImage(i,-340,0);
  schrift(String(n),0,(bo+on)/2+(k==='kelkC'?10:14),k==='kelkA'?120:'kelkB kelkD'.includes(k)?104:84,{b:.2,k:'#fffbe8'})},x,y,s,r)};
const mDrup=(x,y,s,a=1,r=0)=>{gloed(x,y,54*s,MANA,.6*a);prent('druppel',x,y,52*s,{a,r})};
const KP={kelkD:[1279,966,206],kelkA:[1279,964,212],kelkB:[1277,962,216],kelkC:[1279,962,218]};
// inkomen: drie druppels van de kelken op het bord, daarna een kaart die er twee kost
const manaScene=k=>({d:8.4,f(t){const er=[1.5,1.85,2.2],V=.8,bet=[5,5.3],[kx,ky,kb]=KP[k],mond=ky-kb*.5+10;let n=3,pe=3,ruw=0;er.forEach(s=>{if(t>s+V){n++;ruw=Math.max(ruw,Math.exp(-(t-s-V)*2.6))}pe+=veer(P(t,s+V,s+V+.6))});bet.forEach(s=>{if(t>s){n--;ruw=Math.max(ruw,.8*Math.exp(-(t-s)*2.6))}pe-=uit(P(t,s,s+.45))});
 const z=io(P(t,.1,.9))*(1-io(P(t,3.5,4.3))),z1=sn(P(t,.1,.9)),pr=k==='kelkC'?ruw:0;
 // de hand van kelk B schenkt echt: hij kantelt naar de kaart toe
 const kan='kelkB kelkD'.includes(k)?-.34*env(t,4.75,6,.3,.45):Math.sin(t*9)*ruw*.03;
 wereld(()=>{bordN(t);const bob='kelkB kelkD'.includes(k)?golf(t,.22)*4-env(t,4.7,6.1,.3,.4)*22:0;
  if(k==='kelkC')for(let q=0;q<2;q++)for(let j=0;j<7;j++){const u=(t*1.4+j/7)%1,zz=q?1:-1;if(pr>.15)mDrup(kx+zz*(16+u*58),mond+26-Math.sin(u*PI)*70+u*46,.42*pr,1-u*.5)}
  kelk(k,t,kx,ky+bob,kb,pe/8,ruw,n,kan);
  er.forEach((s,i)=>{const [bx,by]=[BRON_[0],BRON_[1],BRON_[2]][i];gloed(bx,by-10,130*env(t,s-.6,s+.4,.35,.4)+.1,MANA,.8);const op=veer(P(t,s-.45,s)),u=P(t,s,s+V);if(t>s-.45&&u<1){const w=inn(u),x=mix(bx,kx,w),y=mix(by-44*op,mond+16,w)-Math.sin(w*PI)*95;for(let j=3;j>0;j--){const w2=inn(Math.max(0,u-j*.05));if(u>0)mDrup(mix(bx,kx,w2),mix(by-44,mond+16,w2)-Math.sin(w2*PI)*95,.7-j*.13,.5)}mDrup(x,y,1.05*op)}
   ring(kx,mond+40,uit(P(t,s+V,s+V+.45))*90,16,'#c8fffa',1-P(t,s+V,s+V+.45),.6);deel(t,s+V,9,j=>({x:kx+hz(j,i)*30,y:mond+22,vx:hz(j,2)*190,vy:-120-h(j,3)*150,g:760,l:.55,r:.2+h(j,5)*.22,s:r=>prent('druppel',0,0,60*r)}))});
  const op=uit(P(t,4.1,4.7)),weg=inn(P(t,6.9,7.6));if(op>0&&weg<1){const x=760,y=mix(1420,560,op)-weg*1200,ok=P(t,6.05,6.4);if(ok>0)gloed(x,y,460,MANA,.5*ok);kaart('k3-1',x,y,300,{r:golf(t,.3)*.012,glim:P(t,6.05,6.65)});
   [0,1].forEach(j=>{const px=x-46+j*92,py=y-312;cirkel(px+2,py+4,38,'rgba(8,6,16,.45)',0);cirkel(px,py,36,'#16243f',5);cirkel(px,py,30,null,3,'#d8a534');prent('druppel',px,py-2,44,{a:.25,f:'grayscale(1)'});const v=P(t,bet[j]+.78,bet[j]+1.05);if(v>0){mDrup(px,py-2,.92*veer(v));ring(px,py,uit(P(t,bet[j]+.78,bet[j]+1.2))*80,12,'#c8fffa',1-P(t,bet[j]+.78,bet[j]+1.2))}});
   bet.forEach((s,j)=>{for(let q=0;q<('kelkB kelkD'.includes(k)?9:4);q++){const u=P(t,s+q*.035,s+.78+q*.035);if(u<=0||u>=1)continue;const w=io(u);mDrup(mix(kx-('kelkB kelkD'.includes(k)?66:0),x-46+j*92,w),mix(mond+22,y-314,w)-Math.sin(w*PI)*('kelkB kelkD'.includes(k)?70:150),(q?.62-q*.05:1.05))}})}
 },[mix(W/2,1130,z),mix(H/2,790,z),1+.95*z]);
}});
const lijn2=(d,k,l)=>{c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.stroke(new Path2D(d))};
S.maH=manaScene('kelkD');
S.maE=manaScene('kelkA');S.maF=manaScene('kelkB');S.maG=manaScene('kelkC');

// ---------- kaarten slepen, drie keer anders ----------
// teken = {onder(t,u,over,los,z), boven(...)}: u = hoe ver de plekken in beeld zijn, over = waar de kaart boven hangt, los = tijd sinds loslaten, z = gekozen plek
const licht=(k,a)=>meng('lighter',()=>{c.globalAlpha*=a;k()});
const slepen=T_=>({d:13.6,f(t){
 const beurt=[[.5,1,4.5,'k6-1',2],[5,0,8.6,'k7-1',3],[9.2,2,12.8,'k5-1',1]],HK=['k11-1','k5-1','k6-1','k7-1','k9-1'],P_=T_.plek;
 const nu=beurt.find(([a,,e])=>t>=a&&t<e),weg=beurt.filter(([a])=>t>=a).map(b=>b[4]);let px=1230,py=900,m=null,over=-1,u=0,los=-1,z=-1;
 if(nu){const [a,zz,e,k,pk]=nu,hx=W/2+(pk-2)*128,g=io(P(t,a,a+.35)),s=io(P(t,a+.6,a+1.8)),[X,Y]=P_[zz];px=mix(mix(px,hx,g),X,s);py=mix(mix(py,985,g),Y,s)-Math.sin(s*PI)*60;los=t-(a+2.3);z=zz;m={k,s,g,hx,X,Y,a};over=s>.7&&los<.55?zz:-1;u=P(t,a+.4,a+.95)*(1-P(t,a+2.75,a+3.2));const na=io(P(t,a+2.6,a+3.4));px=mix(px,1230,na);py=mix(py,900,na)}
 const ov=nu?P(t,nu[0]+1.35,nu[0]+1.65)*(1-P(t,nu[0]+2.75,nu[0]+3.1)):0,st=j=>j===z?ov:0,klap_=los>0?Math.exp(-los*5):0;
 wereld(()=>{const lp=nu&&nu[1]===2&&t>=11.9;bordN(t,[22,10]);groep(1,...LP(10),t>8.5&&t<99?2:3);if(!lp&&t<12.8)groep(0,...LP(22),3);
  if(los>0){if(z===1)[26,25].forEach((f,i)=>{const s=.55+i*.22,v=P(los,s,s+.45),[x,y]=LP(f);inkt(VP[f],null,9*env(los,.35,2,.2,.4)+.01,GOUD);if(v>0){gloed(x,y-20,150,GOUD,(1-v)*.8);stuk(0,x,y+10-(1-stuit(v))*170);stofring(los,s+.2,x,y+12,8,110)}});
   if(z===0){doemrand(10,t,env(los,.3,1.9,.25,.4));const v=P(los,.45,1.15);if(v>0&&v<1)stuk(0,mix(684,540,inn(v)),mix(833,790,inn(v))-Math.sin(v*PI)*70,{r:-Math.sin(v*PI)*.35});if(los>1.1)klapT(los,1.1,540,775)}}
  if(lp)mars(0,boog(LP(22).map((v,i)=>v+[12,10][i]),[985,742],-.2),t,11.95,1.2,3);if(t>=12.8)groep(0,985,742,3);
 },[W/2,H/2,1],[klap_*(z===0?14:7),t]);
 if(u>0)T_.teken(t,u,st,los,z);
 // je hand zakt weg zolang je sleept, zodat het midden vrij blijft
 const lg=u*74;HK.forEach((k,i)=>{if(weg.includes(i)&&!(m&&m.k===k&&m.s<=0))return;kaart(k,W/2+(i-2)*128,1060+Math.abs(i-2)*13+lg-(m&&m.k===k?m.g*50:0),186,{r:(i-2)*.08})});
 if(m&&m.s>0){if(los<=0){const v=(io(P(t,m.a+.68,m.a+1.88))-io(P(t,m.a+.6,m.a+1.8)))*4;gloed(px,py,250,GOUD,.3);kaart(m.k,px,py,mix(186,z===1?250:200,P(m.s,.6,1))*(1-.03*env(los,-.12,.05,.06,.06)),{r:kl(v*(m.X-m.hx)/500,-.35,.35)})}else T_.weg(t,los,z,m)}
 met(()=>{cirkel(3,6,36,'rgba(8,6,16,.5)',0);cirkel(0,0,35,'#ecdcb2',5.5);met(()=>{lijn('M-12 26V-24','#8a5a33',4,4);const w=golf(t,1)*3;inkt(`M-10-24Q4-32 14-24T32-24V${2+w}Q20 8 10 0T-10 2Z`,'#fff',4)},-4,0,.75)},1322,1020,1,0,1-u);
 wijzer(px+26,py+30,m&&los<0&&t>m.a+.35?1.12:1.3);
}});
const naam=(s,x,y,o,k,d,b)=>{if(o>.02)met(()=>lint(s,0,0,b||230,1,46,k,d),x,y,.8+.2*o,0,o)};

// A: glas-in-loodramen schuiven langs het bord, het raam waar je boven hangt gooit zijn kleur over het land
S.slA=slepen({plek:[[165,560],[W/2,430],[1470,560]],
 teken(t,u,st,los,z){vol('#070a1c',.5*u);const s=uit(u),Lx=mix(-190,165,s),Rx=mix(1825,1470,s),b=300;
  const raam=(k,x,y,o,kl_,q)=>{const i=pl(k),hh=b*i.height/i.width;if(o>.02)licht(()=>{const g=c.createLinearGradient(x,0,x+q*760,0);g.addColorStop(0,kl_);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(x+q*70,y-hh*.36);c.lineTo(x+q*800,y-hh*.1);c.lineTo(x+q*900,y+hh*.95);c.lineTo(x+q*70,y+hh*.36);c.fill()},.55*o);
   met(()=>{c.fillStyle='rgba(6,4,14,.5)';c.fill(rrect(-b/2+9,-hh/2+12,b,hh,12))});prent(k,x,y,b*(1+.045*o),{f:o>.02?`brightness(${(.62+.68*o).toFixed(2)}) saturate(${(1+.25*o).toFixed(2)})`:'brightness(.62)'});if(o>.02){gloed(x,y,330,kl_,.5*o*(.85+.15*golf(t,.9)));for(let j=0;j<14;j++){const v=(t*.35+h(j))%1;gloed(x+q*(90+v*560),y-120+h(j,2)*330+v*90,7+h(j,3)*7,'#fff3d0',o*Math.sin(v*PI)*.9)}}};
  raam('raam-aanval',Lx,440,st(0),'#ff5a2a',1);raam('raam-loop',Rx,440,st(2),'#9ad86a',-1);
  const o=st(1),i=pl('lijst'),lb=mix(1050,960,s),lh=lb*i.height/i.width*.9;met(()=>{const r=rrect(-lb/2+40,-lh/2+40,lb-80,lh-80,8);c.save();c.clip(r);c.fillStyle=`rgba(255,214,120,${.1+.16*o})`;c.fillRect(-lb,-lh,2*lb,2*lh);if(o>.02)licht(()=>{c.translate(0,-lh/2+40);for(let j=0;j<13;j++){const a=(j-6)*.24+golf(t,.07,j)*.05;c.save();c.rotate(a);const g=c.createLinearGradient(0,0,0,lh*1.15);g.addColorStop(0,'rgba(255,220,130,.75)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(46,lh*1.2);c.lineTo(-46,lh*1.2);c.fill();c.restore()}},.6*o);c.restore();
   c.save();c.scale(1,.9);prent('lijst',0,0,lb*(1+.02*o),{f:`brightness(${(.8+.35*o).toFixed(2)})`});c.restore();gloed(0,-lh/2+20,170,'#ffd36b',.35*u+.6*o)},W/2,430,1,0,s);
  naam('Aanvallen',Lx,760,st(0),'#a3172a','#5a1420');naam('Bewegen',Rx,760,st(2),'#2f6b4a','#173a28');naam('Kaart spelen',W/2,772,st(1),'#c98a1e','#7a4a12',290)},
 weg(t,l,z,m){const v=P(l,0,.6),x=m.X,y=m.Y;if(z===1){ring(x,y,uit(P(l,0,.7))*640,50,GOUD,1-P(l,0,.7));kaart(m.k,x,y-uit(v)*40,250+uit(v)*80,{glim:P(l,.05,.5),a:1-P(l,.6,1.1)})}
  else{ /* de kaart wordt zelf glas en valt in gekleurde scherven uiteen */ const K=z?['#6fbf5a','#d8e08a','#2f6b4a','#e2b33c']:['#e2452a','#ffb04a','#a3172a','#ffe08a'];if(l<.14)kaart(m.k,x,y,200,{glim:.5});gloed(x,y,300,K[1],1-P(l,0,.5));deel(l,.08,46,i=>({x:x+hz(i)*90,y:y+hz(i,2)*160,vx:hz(i,3)*520,vy:-120+hz(i,4)*380,g:620,l:.5+h(i,5)*.5,r:9+h(i,6)*17,d:9,s:'brok',k:K[i%4]}))}}});

// B: vaandels rollen uit van de bovenrand, het midden is de zon van het bord
const doekG=(k,x,y,b,q,t,o)=>{const i=pl(k);if(!i||q<=0)return;const s=b/i.width,n=46,hh=i.height,st=.045;met(()=>{const kop=hh*st;c.drawImage(i,0,0,i.width,kop,-b/2,0,b,kop*s);const lang=(hh-kop)*q;for(let j=0;j<n;j++){const y0=kop+j/n*lang,h1=lang/n,f=j/n,dx=Math.sin(t*(2+o*3.2)-f*4.2)*f*f*(9+o*26);c.drawImage(i,0,y0,i.width,h1+1.5,-b/2+dx,y0*s,b,(h1+1.5)*s)}if(q<.995){const y0=(kop+lang)*s;inkt(rrect(-b/2+22,y0-6,b-44,24,11),k==='van-loop'?'#1f4a34':'#7c1622',5)}},x,y)};
S.slB=slepen({plek:[[165,470],[W/2,440],[1470,470]],
 teken(t,u,st,los,z){vol('#070a1c',.42*u);const q=uit(P(u,0,1)),o=st(1),R=mix(150,215,q)*(1+.13*o);
  met(()=>{gloed(0,0,520,'#ffb84a',.32+.5*o);for(let l=0;l<2;l++)for(let i=0;i<16;i++){const a=i/16*TAU+t*(l?-.16:.12),L=R*(l?1.42:1.78)*(1+.07*golf(t,.6,i))+o*(l?20:54);met(()=>inkt(new Path2D(l?`M-13 ${-R*.9}L0 ${-L}L13 ${-R*.9}Z`:`M-24 ${-R*.9}Q18 ${-(R+L)*.52} -4 ${-L} Q-22 ${-(R+L)*.5} 24 ${-R*.9}Z`),l?'#f6d36a':'#e8912a',6),0,0,1,a)}prent('zon',0,0,R*2.55,{r:golf(t,.1)*.05,f:`brightness(${(1+.12*o).toFixed(2)})`})},W/2,440,mix(.2,1,veer(P(u,.05,1))),0,Math.min(1,u*2));
  for(const [k,x,j,g] of [['van-aanval',165,0,'#ff4a3a'],['van-loop',1470,2,'#7ad88a']]){const a=st(j);if(a>.02)gloed(x,360,460,g,.55*a);met(()=>{c.globalAlpha*=.45;c.fillStyle='#05040c';c.fillRect(-118,26,250,560*q)},x+12,14,1,0,u);doekG(k,x,mix(-60,6,q)+a*16,330,q,t,a)}
  naam('Aanvallen',165,690,st(0),'#a3172a','#5a1420');naam('Bewegen',1470,690,st(2),'#2f6b4a','#173a28');naam('Kaart spelen',W/2,790,o,'#c98a1e','#7a4a12',290)},
 weg(t,l,z,m){const x=m.X,y=m.Y,v=P(l,0,.55);if(z===1){for(let i=0;i<2;i++)ring(x,y,uit(P(l,i*.12,.8+i*.12))*760,60,'#ffd36b',1-P(l,i*.12,.8+i*.12));kaart(m.k,x,y,250*(1-inn(v)*.8),{r:inn(v)*1.2,a:1-P(l,.4,.55)});gloed(x,y,480,'#fff1c0',env(l,.35,1.1,.1,.6))}
  else{ /* het doek slaat om de kaart heen en trekt hem mee omhoog */ kaart(m.k,x,mix(y,-260,inn(v)),200,{r:Math.sin(l*16)*.07});for(let j=0;j<8;j++)gloed(x+hz(j)*70,mix(y,-200,inn(Math.max(0,v-j*.05))),34,z?'#7ad88a':'#ff7a5a',.7*(1-v))}}});

// C: handen uit de wolken: het zwaard links, de staf rechts, en in het midden twee open handen
S.slC=slepen({plek:[[190,520],[W/2,470],[1440,520]],
 teken(t,u,st,los,z){vol('#070a1c',.46*u);const q=veer(P(u,0,1)),a=st(0),b=st(2),o=st(1),sl=z===0&&los>0?env(los,0,.75,.14,.45):0,tik=z===2&&los>0?Math.abs(Math.sin(P(los,0,.6)*PI*2)):0;
  met(()=>{gloed(0,-150,430,'#ffe08a',.3+.55*o);if(o>.02)stralen(0,-140,330*o+1,t,'rgba(255,211,107,.5)','rgba(246,166,60,.28)',12,.8*o)},W/2,mix(1300,560,q),1,0,u);
  prent('handen',W/2,mix(1500,812,q)-o*34+golf(t,.3)*5,mix(960,1000,o),{ay:.82,f:`brightness(${(.86+.2*o).toFixed(2)})`});
  if(a>.02)gloed(205,240,360,'#ff6a4a',.6*a);if(b>.02)gloed(1425,250,360,'#ffd36b',.7*b);
  prent('hand-zwaard',190+sl*40,mix(1500,770,q)-a*30+golf(t,.27,1)*5,380,{ay:.93,r:sl*.75-a*.05+golf(t,1.4)*.012*a,f:`brightness(${(.86+.2*a).toFixed(2)})`});
  prent('hand-staf',1450,mix(1500,770,q)-b*30-tik*46+golf(t,.25,2)*5,380,{ay:.93,r:-b*.03,f:`brightness(${(.86+.2*b).toFixed(2)})`});
  if(tik>0)ring(1450,760,uit(P(los,.3,.9))*340,30,'#ffd36b',1-P(los,.3,.9),.5);if(sl>0){c.save();c.globalAlpha*=sl;licht(()=>inkt('M210 90Q560 110 640 470',null,46,'rgba(255,240,220,.55)'),1);c.restore()}
  naam('Aanvallen',195,850,a,'#a3172a','#5a1420');naam('Bewegen',1445,850,b,'#2f6b4a','#173a28');naam('Kaart spelen',W/2,850,o,'#c98a1e','#7a4a12',290)},
 weg(t,l,z,m){const x=m.X,y=m.Y,v=P(l,0,.6);if(z===1){kaart(m.k,x,y-uit(v)*120,250+uit(v)*50,{glim:P(l,.05,.5),a:1-P(l,.55,1)});gloed(x,y-80,460,'#fff1c0',env(l,.1,1,.2,.6));vonken(l,.1,x,y,50,620)}
  else if(z===0){ /* het zwaard slaat de kaart doormidden */ const w=P(l,.1,.7);for(const q of [-1,1]){c.save();c.globalAlpha*=1-inn(w);c.translate(x+q*w*70,y+inn(w)*170+(q>0?20:0)*w);c.rotate(q*w*.4);c.beginPath();q<0?(c.moveTo(-130,-190),c.lineTo(130,-190),c.lineTo(-130,150)):(c.moveTo(130,190),c.lineTo(-130,190),c.lineTo(-130,150),c.lineTo(130,-190));c.closePath();c.clip();kaart(m.k,0,0,200);c.restore()}vonken(l,.1,x,y,36,700)}
  else{kaart(m.k,x+uit(v)*30,mix(y,y+190,inn(v)),200*(1-inn(v)*.75),{r:v*.3,a:1-P(v,.8,1)});for(let i=0;i<9;i++){const u=P(l,.25+i*.05,.95+i*.05);if(u>0&&u<1)gloed(mix(x,985,io(u)),mix(y+150,742,io(u))-Math.sin(u*PI)*110,24,'#ffd36b',1-u*.4)}}}});

// ---------- De Wending: het zwaard verhuist, de rest blijft zoals het was ----------
const BUUR=[650,405];
// het hangende zwaard: punt op (x,y), touw omhoog het beeld uit, een streng is al geknapt
const hangend=(t,x,y,r=0,s=.52,a=1)=>met(()=>{const top=-1900;for(let q=0;q<3;q++){const u=(q-1)*5;lijn(vloei(Array.from({length:9},(_,i)=>[u*Math.cos(i*1.4+q)+u*.3,mix(top,-412,i/8)]),false),q%2?'#c9a66b':'#a88149',4,3)}for(const [hh,z] of [[-520,1],[-560,-1]])lijn(`M0 ${hh}q${z*16} -6 ${z*24} -26`,'#c9a66b',3.4,3);zwaard(1,t,P(t%2.6,.4,1.1));},0,0,1,0,a);
const zwaardH=(t,x,y,r,a=1,s=.52)=>{c.save();c.globalAlpha*=a;c.translate(x,y-292*s);c.scale(s,s);c.translate(0,-1300);c.rotate(r);c.translate(0,1300);const top=-1900;for(let q=0;q<3;q++){const u=(q-1)*5;lijn(vloei(Array.from({length:9},(_,i)=>[u*Math.cos(i*1.4+q)+u*.3,mix(top,-112,i/8)]),false),q%2?'#c9a66b':'#a88149',4.5,3)}for(const [hh,z] of [[-190,1],[-230,-1]])lijn(`M0 ${hh}q${z*18} -6 ${z*28} -30`,'#c9a66b',4,3);zwaard(1,t,P(t%2.6,.4,1.1));c.restore()};
const zwSchaduw=(x,y,a)=>met(()=>{c.fillStyle=INK;c.fill(new Path2D('M-14-10L-120-6L-14 0L-9 40L0 52L9 40L14 0L120-6L14-10Z'))},x+34,y+16,.62,.2,a,.3);
const wendCam=(t,d)=>{const z=io(P(t,0,.5))*(1-io(P(t,d-.75,d-.1)));return[mix(W/2,735,z),mix(H/2,330,z),1+.95*z]};
const PW=()=>boog([790,322],[660,420],-.3);
const wendBord=(t,v)=>{bordN(t,[24]);groep(2,785,318,2);doemrand(24,t,1-v);if(v>0)doemrand(6,t,v)};
// A: een windvlaag blaast het zwaard naar de buren
S.weA={d:4.4,f(t){const v=io(P(t,.95,1.75)),na=t-1.75,sl=t<.95?golf(t,.4)*.012:na<0?-.16*Math.sin(v*PI):Math.exp(-na*2.1)*Math.sin(na*7)*.085,x=mix(785,BUUR[0],v),y=mix(262,372,v);wereld(()=>{wendBord(t,P(v,.6,1));pijlW(PW(),io(P(t,1.5,2.1)),t,24,'#2f5f7a','#cfe8ff');
  for(let i=0;i<2;i++){const s=2.1+i*.15,u=P(t,s,s+.4);if(u>0)stuk(0,820+i*36,330+i*8-(1-stuit(u))*230,{sch:u})}
  zwSchaduw(x,y+8,.4);zwaardH(t,x,y,sl);
  // de wind zelf: krullen zoals in de wolken van het bord
  for(let i=0;i<9;i++){const u=P(t,.55+h(i)*.35,1.5+h(i)*.45);if(u<=0||u>=1)continue;const y0=110+i*46,X=mix(1180,250,u),L=230+h(i,2)*170,a=Math.sin(u*PI);c.save();c.globalAlpha*=a;const p=new Path2D(`M${X+L} ${y0-24}Q${X+L*.5} ${y0+22} ${X} ${y0}q-52-22-34-56q22-26 46-2q8 24-18 26`);inkt(p,null,11);inkt(p,null,5.5,i%2?'#f4fbff':'#bcd6e8');c.restore()}
  deel(t,.6,30,i=>({x:1130+hz(i)*60,y:130+h(i,2)*420,vx:-820-h(i,3)*400,vy:60+hz(i,4)*120,l:1+h(i,5)*.3,na:h(i,6)*.45,r:5+h(i,7)*6,d:7,w:.1,s:'stof',k:i%2?'#7a9a3a':'#c9b06a'}));
 },wendCam(t,4.4),[env(t,.7,1.7,.2,.4)*3,t])}};
// B: eerst schuift de schaduw over de grens, dan volgt het zwaard zijn schaduw
S.weB={d:4,f(t){const vs=io(P(t,.7,1.25)),v=io(P(t,1.2,1.6)),na=t-1.6,sl=na<0?0:Math.exp(-na*2.6)*Math.sin(na*8)*.05,x=mix(785,BUUR[0],v),y=mix(262,372,v)-Math.sin(v*PI)*60;wereld(()=>{bordN(t,[24]);groep(2,785,318,2);
  // de doem vloeit als inkt over de grens het andere gebied in
  const bl=(f,x0,y0,q)=>{if(q<=0)return;c.save();c.clip(VP[f]);const p=[];for(let i=0;i<22;i++){const a=i/22*TAU,R=q*320*(1+.16*Math.sin(a*3+t*2)+.1*hz(i,f));p.push([x0+Math.cos(a)*R,y0+Math.sin(a)*R*.8])}c.globalAlpha*=.6;c.fillStyle='#1a0a18';c.fill(vloei(p));c.restore()};bl(24,790,290,1-vs);bl(6,712,360,vs);doemrand(24,t,1-vs);doemrand(6,t,vs);
  pijlW(PW(),io(P(t,1.3,1.8)),t,24,'#7c1f2e','#ff9a7a');zwSchaduw(mix(785,BUUR[0],vs),mix(270,380,vs),.7);
  for(let i=0;i<2;i++){const s=1.95+i*.15,u=P(t,s,s+.4);if(u>0)stuk(0,820+i*36,330+i*8-(1-stuit(u))*230,{sch:u})}
  for(let j=3;j>0;j--)if(v>0&&v<1){const w=Math.max(0,v-j*.12);zwaardH(t,mix(785,BUUR[0],w),mix(262,372,w)-Math.sin(w*PI)*60,0,.16)}zwaardH(t,x,y,sl);if(na>0)ring(BUUR[0],BUUR[1]-10,uit(P(na,0,.5))*170,22,'#ff7a5a',1-P(na,0,.5),.55);
 },wendCam(t,4),[env(t,1.55,1.85,.02,.25)*6,t])}};
// C: je twee legers landen, gooien een touw om het zwaard en trekken het naar de buren
S.weC={d:5,f(t){const v=io(P(t,1.75,2.75)),na=t-2.75,ruk=t>1.2&&t<2.75?Math.sin(t*17)*.008:0,sl=(na<0?-.05*env(t,1.5,2.75,.3,.3):Math.exp(-na*2.2)*Math.sin(na*7)*.07)+ruk,x=mix(785,BUUR[0],v),y=mix(262,372,v),L=[0,1].map(i=>{const s=.55+i*.12,u=P(t,s,s+.4),lx=mix(742+i*34,556+i*40,v),ly=mix(352,470,v)+i*9;return[lx,ly-(1-stuit(u))*230-(v>0&&v<1?Math.abs(Math.sin(t*11+i))*12:0),u]}),terug=io(P(t,3,3.8));
 wereld(()=>{wendBord(t,P(v,.55,1));pijlW(PW(),io(P(t,2.5,3)),t,24,'#2f5fae','#cfe0ff');zwSchaduw(x,y+8,.4);zwaardH(t,x,y,sl);
  const kn=[x+5,y-292*.52+2],g=uit(P(t,1.1,1.45)),lo=1-P(t,2.8,3.05);if(g>0&&lo>0)L.forEach(([lx,ly],i)=>{const ex=mix(lx,kn[0],g),ey=mix(ly-34,kn[1],g),d=v>0&&v<1?4:22;lijn(`M${lx} ${ly-34}Q${(lx+ex)/2} ${(ly-34+ey)/2+d-Math.sin(g*PI)*70} ${ex} ${ey}`,'#e2c48a',3.4*lo,3)});
  L.forEach(([lx,ly,u],i)=>{if(u<=0)return;stuk(0,mix(lx,820+i*36,terug),mix(ly,336+i*8,terug)-Math.abs(Math.sin(terug*PI*4))*16*(terug<1),{r:(g>.9&&v<1?-.26:0)+(terug>0&&terug<1?Math.sin(terug*24)*.08:0)});if(v>0&&v<1)for(let k=0;k<3;k++){const w=(t*3+k/3)%1;wolkje(lx+16+w*26,ly+4-w*8,8*(1-w))}});
  [0,1].forEach(i=>stofring(t,.72+i*.12,742+i*34,356,7,110));if(na>0)ring(BUUR[0],BUUR[1]-10,uit(P(na,0,.5))*150,18,'#ff7a5a',1-P(na,0,.5),.55)
 },wendCam(t,5))}};
