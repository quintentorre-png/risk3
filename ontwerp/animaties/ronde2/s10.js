// Vierde ronde: het perkament staat nu op elk bord, met de plek van je stuk in jouw kleur.
const ZR=[128,296,464,632,800,968].map(y=>[1477,y]),NX=1554,LK=['#a9cdf2','#f5a7b4','#d3b4f2','#fad09a'];
const legerplekR=(i,k=null,u=1,k0=null)=>{const y=ZR[i][1]+16;cirkel(NX,y,27,k0===null?'rgba(120,84,50,.15)':LK[k0],2.6,'#5a3a29');if(k!==null&&u>0){c.save();c.beginPath();c.arc(NX,y,25.5,0,TAU);c.clip();c.fillStyle=LK[k];c.beginPath();c.arc(NX,y,27*u,0,TAU);c.fill();c.restore()}};
const zegelOpRol=(i,t)=>met(()=>ZEGEL.B(zegelRij[i],45,t),...ZR[i]);
// n = zoveel zegels liggen er al, zonder = van dit zegel tekent de scène het stuk zelf
const rol=(t,{n=2,zonder=-1}={})=>{const X=1378,b=246,g=c.createLinearGradient(X-30,0,X+10,0);g.addColorStop(0,'rgba(12,8,24,0)');g.addColorStop(1,'rgba(12,8,24,.55)');c.fillStyle=g;c.fillRect(X-30,30,40,1030);c.fillStyle='#2a1c18';c.fillRect(X+10,44,b-18,1004);const p=pl('perkament');p&&c.drawImage(p,X,20,b,1050);
 ZR.forEach(([x,y],i)=>{cirkel(x,y,44,'rgba(120,84,50,.13)',2.6,'#5a3a29');c.setLineDash([5,8]);cirkel(x,y,36,null,1.8,'#8a6a4a');c.setLineDash([]);if(i)met(()=>schrift(ROM[i],0,0,32,{k:i===1?'#a3172a':'#4a3026',b:0}),NX,y-28);
  if(i!==zonder)legerplekR(i,i<n?EIG[i]:null);if(i<n){zegelOpRol(i,t);if(i!==zonder)stuk(EIG[i],NX,y+26,{s:.66})}})};
// er wordt een zegel op het perkament gestempeld
const stempelR=(i,t,s)=>{const u=t-s,[x,y]=ZR[i];if(u<-.3)return;const e=inn(P(u,-.3,0));met(()=>ZEGEL.B(zegelRij[i],45,t),x,y-(1-e)*150,mix(2.1,1,e)*(1-(u>0?Math.exp(-u*10)*.12:0)),(1-e)*-.4,Math.min(1,(u+.3)*8));if(u>0){ring(x,y,uit(P(u,0,.45))*120,14,'#fff1c0',1-P(u,0,.45));gloed(x,y,150,'#ffcf7a',env(u,0,1,.05,.6)*.6)}};

// De Geliefden als je zelf niet betaalt: alleen je bondgenoot trekt, jouw helft blijft leeg achter
S.geE={d:3,f(t){wereld(()=>bordN(t));weg8(t,3,()=>{vol('#1a0a1e',.5*io(P(t,0,.3))*(1-io(P(t,2.6,2.95))));const e=inn(P(t,.15,.62)),X=W/2,Y=450,na=t>.62?Math.exp(-(t-.62)*7):0,op=uit(P(t,.85,1.2)),dof=io(P(t,1.0,1.45)),zak=inn(P(t,1.2,2.3));gloed(X,Y,480,'#ff7a6a',.6*P(t,.6,.7)*(1-op*.6));
 if(t>.62)ring(X,Y,uit(P(t,.62,1.2))*620,46,'#ffb0a0',1-P(t,.62,1.2));
 // de lege plek waar jouw kaart had gelegen
 const lp=env(t,1.35,2.8,.3,.4);if(lp>0){c.save();c.globalAlpha*=lp*.85;c.setLineDash([16,13]);inkt(rrect(X-440-85,640-146,170,292,12),'rgba(16,10,28,.45)',4,'#8f9ab8');c.restore();stuk(0,X-440+88,640+146,{s:2.2*veer(P(t,1.35,1.65))})}
 const i=pl('hart');if(i)for(const z of [-1,1]){const mijn=z<0,d=(1-e)*900+op*(mijn?74:62),b=430,g=b*i.height/i.width;if(!mijn)gloed(X+z*d+90,Y,300,KL[1],.45*op);met(()=>{const p=new Path2D;p.moveTo(z*400,-260);[[0,-260],[16,-120],[-16,-60],[16,0],[-16,60],[16,120],[0,260]].forEach(([a,o])=>p.lineTo(a,o));p.lineTo(z*400,260);p.closePath();c.save();c.clip(p);c.drawImage(i,-b/2,-g/2,b,g);if(mijn&&dof>0){c.globalAlpha*=dof;c.filter='grayscale(1) brightness(.6)';c.drawImage(i,-b/2,-g/2,b,g);c.filter='none'}c.restore();if(e<1||op>0)lijn('M0-150L16-120L-16-60L16 0L-16 60L16 120L6 150',mijn?(dof>.5?'#7d8498':KL[0]):KL[1],5,4)},X+z*d-(mijn?zak*26:0),Y+(mijn?zak*46:0),1+na*.16,z*((1-e)*.5+op*.12)-(mijn?zak*.16:0),mijn?1-.35*zak:1)}
 vonken(t,.62,X,Y,40,640,['#fff6dc','#ff9aa8','#ffd36b']);trek(t,.95,[X,Y],[X+440,640],1)})}};

// Inkomen: eerst alle mana, daarna pas de legers
S.inC={d:3.5,f(t){const [kx,ky,kb]=KP.kelkD,mond=ky-kb*.42,V=.55,br=[...[0,2].map(i=>[D.kelk[i][0],D.kelk[i][1]-34]),[672,412],ZR[0],ZR[1]].map(([x,y],i)=>({x,y,s:.25+i*.08})),bo=[26,25,17],L=1.35;let n=2,pe=2,ruw=0;br.forEach(b=>{if(t>b.s+V){n++;ruw=Math.max(ruw,Math.exp(-(t-b.s-V)*3))}pe+=veer(P(t,b.s+V,b.s+V+.4))});
 wereld(()=>{bordN(t);kelk('kelkD',t,kx,ky,kb,pe/8,ruw,n,Math.sin(t*9)*ruw*.03);
  bo.forEach((f,j)=>{const s=L+j*.13,[x,y]=LP(f),w=D.wiek[[17,18,19,20,25,26,27,28].indexOf(f)],v=env(t,s-.12,s+1.4,.12,.5),u=t-s;inkt(VP[f],null,10*v+.01);inkt(VP[f],null,5*v+.01,GOUD);prent('wiek',w[0],w[1],72*(1+.15*v),{r:t*.35+j+(u>0?12*(1-Math.exp(-u*2)):0)});
   deel(t,s,14,i=>({x:x+hz(i)*20,y,vx:hz(i,3)*250,vy:-170-h(i,2)*220,g:760,r:9+h(i,4)*7,l:.7,s:'graan',d:6}));hop8(t,s+.1,x,y+10,0,150,.38);if(u>.4)met(()=>{lijn('M-34 2h22M-23-9v22',GOUD,6,7);schrift('1',10,0,62,{k:GOUD})},x+58,y-40-uit(P(u,.4,.8))*30,1,0,env(t,s+.4,s+1.6,.1,.4))});
  br.forEach((b,i)=>{const u=P(t,b.s,b.s+V);gloed(b.x,b.y,110,MANA,env(t,b.s-.15,b.s+.4,.12,.3));if(u>0&&u<1)for(let j=3;j>=0;j--){const q=Math.max(0,u-j*.05),w=inn(q)*.5+q*.5;mDrup(mix(b.x,kx,w),mix(b.y,mond+16,w)-Math.sin(w*PI)*110,1.1-j*.2,j?.5:1)}ring(kx,mond+40,uit(P(t,b.s+V,b.s+V+.35))*85,14,'#c8fffa',1-P(t,b.s+V,b.s+V+.35),.6)})
 })}};

// Een zegel wisselt: de trap, en de plek loopt vol met jouw kleur
S.wcD={d:2.6,f(t){const zy=ZR[1][1],nx=NX,ny=zy+26,vl=P(t,.3,.72),bx=nx-50,B=[mix(1330,bx,vl),mix(zy+60,ny,vl)-Math.sin(vl*PI)*120],uh=io(P(t,.72,.86)),sch=inn(P(t,.86,.95)),th=io(P(t,1.1,1.36)),kl_=uit(P(t,1.32,1.72));
 wereld(()=>{bordN(t,[],true,{zonder:1});legerplekR(1,0,kl_,1);
  const u=t-.95;if(u<0)stuk(1,nx,ny,{s:.66,r:u>-.2?-.06*Math.sin(u*40):0});else if(u<1){const x=nx+u*210,y=ny-u*560+u*u*1250;met(()=>stuk(1,0,22,{s:.66,sch:0}),x,y-22,1,u*13)}
  if(t>.3){const X=mix(B[0]-uh*11+sch*28,nx,th),Y=B[1]-Math.sin(th*PI)*16;stuk(0,X,mix(Y,ny,th),{s:.66,r:(-.32*uh+.75*sch)*(1-th),sch:vl>=1?1:0})}
  klapT(t,.94,nx-13,ny-20,'#ffd84a',40);stofring(t,.72,bx,ny,4,60,BOT,5)},kamer(t,2.6,1430,zy+20,2.9,.3,.4),[env(t,.94,1.14,.01,.18)*7,t])}};
