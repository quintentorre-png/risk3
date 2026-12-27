// Lading 3, deel 1: kaarten die je speelt. Eén uitgewerkte versie per onderdeel.
const VOLK=[[0,22,3],[0,21,0],[1,10,3],[1,11,0],[2,24,2],[2,16,2],[3,23,2],[3,15,2]];
const bez=(ex=[])=>VOLK.forEach(([p,f,n])=>{if(ex.includes(f))return;n?groep(p,...LP(f),n):stuk(p,...LP(f),{ruiter:true})});
const grond=(t,ex)=>{tekenBord();WIEKEN(t);bez(ex)};
// een voetstap in inkt of in vuur
const voet=(x,y,r,li,s=1,k=INK,a=1)=>met(()=>{c.fillStyle=k;c.beginPath();c.ellipse(2,li*7,8,4.2,0,0,TAU);c.fill();c.beginPath();c.ellipse(-9,li*7,3.6,3.3,0,0,TAU);c.fill()},x,y,s,r,a);
// DE wandelanimatie: hurken, hoppen in de pas, stof, voetstappen en een plof bij aankomst
const plek=(i,n)=>n===1?[0,0]:[HOEK[i%6][0]-12,HOEK[i%6][1]-10];
const mars=(p,pts,t,t0,T,n,{ruiter=false,vaan=true,s=1.3,gang=3.1,spoor=true,hoog=ruiter?30:20}={})=>{
 const L=[];for(let i=0;i<n;i++){const s0=t0+i*.13,q=P(t,s0,s0+T),e=q<.08?q*q/.16:q>.92?1-(1-q)**2/.16:.04+(q-.08)*(.92/.84),[ox,oy]=plek(i,n),[x,y,r]=langs(pts,e),loopt=t>s0&&q<1,f=(t-s0)*gang+i*.5,b=loopt?Math.abs(Math.sin(f*PI))**(ruiter?.7:.85):0,voor=1-P(t,s0-.22,s0)+(t>s0?1:0);
  const hurk=t<s0?Math.sin(P(t,s0-.26,s0)*PI)*.16:0,plof=t>s0+T?Math.exp(-(t-s0-T)*7)*Math.cos((t-s0-T)*22)*.2:0;L.push({i,x:x+ox,y:y+oy,r,b,loopt,q:e,sy:1-hurk-plof+(loopt?b*.07:0),sx:1+hurk*.7+plof*.7-(loopt?b*.04:0),li:Math.floor(f)%2?1:-1,s0})}
 if(spoor){const tot=langs(pts,1);let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const m=Math.floor(len/26);for(let j=1;j<m;j++){const u=j/m,[x,y,r]=langs(pts,u);const lead=L[0].q;if(u<lead-.03){const oud=(lead-u)*len/420+Math.max(0,t-t0-T)*1.2;voet(x-6,y+6,r,j%2?1:-1,1,INK,.5*(1-P(oud,.7,1.8)))}}}
 L.sort((a,b)=>a.y-b.y).forEach(o=>{const dx=Math.cos(o.r);const kant=o.loopt?o.li*.1*o.b+dx*.07:0;c.save();c.globalAlpha*=.36;c.fillStyle=INK;c.beginPath();c.ellipse(o.x+4,o.y+4,(ruiter?30:20)*(1-o.b*.3),8*(1-o.b*.3),0,0,TAU);c.fill();c.restore();
  if(o.i===0&&vaan)met(()=>vlag(p,0,0,t*(o.loopt?2:1),1.05,o.loopt&&dx>0?-1:1),o.x-(dx>0?16:-16),o.y-o.b*hoog-26,1,o.loopt?-dx*.16+o.li*.05:0);
  stuk(p,o.x,o.y-o.b*hoog,{ruiter,s,r:kant,sx:o.sx*(ruiter&&dx<-.2?-1:1),sy:o.sy,sch:0});
  if(o.loopt)for(let k=0;k<4;k++){const u=((t-o.s0)*gang+o.i*.5)%1,q=u+k*.0;wolkje(o.x-Math.cos(o.r)*(14+k*9+u*26),o.y+3-u*(8+k*5)+hz(k,o.i)*5,(9-k*1.5)*(1-u)*(ruiter?1.5:1),BOT,1,2.4)}});
 L.forEach(o=>stofring(t,o.s0+T,o.x,o.y,8,120,BOT,9));return L};
const boog=(a,b,k=.18)=>bocht([a,[(a[0]+b[0])/2+(b[1]-a[1])*k,(a[1]+b[1])/2-(b[0]-a[0])*k],b],14);

// ---------- afleggen: de kaart verbrandt en wordt een spoor van vuur ----------
S.aflA={d:8.4,f(t){const op=uit(P(t,0,.7)),b=P(t,1.15,3.2),K=[1090,500],A=LP(22),pad=[...boog([A[0]+12,A[1]+10],[752,690],-.1),...boog([752,690],[985,742],.16)],q=sn(P(t,0,.8))*(1-io(P(t,3.6,4.4)));
 const Tm=2.6,M=4.7;wereld(()=>{grond(t,[22]);
  // tien gloeiende voetstappen, één per beweging
  for(let i=0;i<10;i++){const u=(i+.8)/10.3,[x,y,r]=langs(pad,u),aan=P(t,2.1+i*.16,2.5+i*.16),op_=P(t,M+u*Tm,M+u*Tm+.35);if(aan<=0)continue;gloed(x,y,70*(1+.12*golf(t,2,i)),'#ff8a3c',.75*aan*(1-op_));voet(x,y,r,i%2?1:-1,2.5*veer(aan),INK,.9*(1-op_*.5));if(op_<1){voet(x,y,r,i%2?1:-1,2*veer(aan),'#ffb347',1-op_);for(let k=0;k<2;k++)vlam(x+hz(k,i)*12,y+(i%2?16:-12),20*aan*(1-op_)+.1,t*1.4,i+k)}
   for(let k=0;k<5;k++){const w=P(t,1.55+i*.16+k*.05,2.2+i*.16+k*.05);if(w>0&&w<1){const x0=K[0]+hz(i,k)*120,y0=K[1]+mix(230,-200,b)+hz(k,i)*30,xx=mix(x0,x,w)+Math.sin(w*PI)*hz(i+k,7)*160,yy=mix(y0,y,w)-Math.sin(w*PI)*190;gloed(xx,yy,26,'#ff9a3c',.8);cirkel(xx,yy,4-k*.5,'#ffe7a0',0)}}}
  mars(0,pad,t,M,Tm,5,{gang:3.4});
 },[mix(W/2,845,q*.6+(t>4.2?io(P(t,4.2,5))*.8*(1-io(P(t,7.6,8.3))):0)),mix(H/2,700,t>4?io(P(t,4.2,5))*(1-io(P(t,7.6,8.3))):0),1+.6*io(P(t,4.2,5))*(1-io(P(t,7.6,8.3)))]);
 if(t<3.9){vol('#0a0716',.42*q);const y=mix(1500,K[1],op)-Math.sin(P(t,1.05,3.3)*PI)*24,r=mix(.2,0,op)+golf(t,.5)*.012;gloed(K[0],y+mix(270,-260,b),420,'#ff7a2b',.55*env(t,1.1,3.4,.3,.5));if(b<=0)kaart('k5-1',K[0],y,330,{r,glim:P(t,.7,1.15)});else if(b<1){const k=verteer('k5-1',b,(x,v)=>(1-v)*.8+Math.abs(x-.5)*.4,gloeirand,{rand:.08,ruw:.42});met(()=>c.drawImage(k,-165,-283,330,566),K[0],y,1,r);
   for(let i=0;i<11;i++){const u=(i+.5)/11,yy=y+mix(300,-300,b)+Math.abs(u-.5)*130+hz(i,Math.floor(b*9))*16;if(yy<y+285&&yy>y-290)vlam(K[0]-150+u*300,yy+10,(46+h(i)*44)*Math.sin(Math.min(1,b*5)*PI/2),t*1.5,i)}}
  deel(t,1.2,80,i=>({x:K[0]+hz(i)*150,y:K[1]+mix(270,-240,h(i,2)),vx:hz(i,3)*150,vy:-110-h(i,4)*230,g:-40,r:3+h(i,5)*7,l:.8+h(i,6)*.9,na:h(i,2)*1.95,s:i%3?'as':'gloed',k:i%3?(i%2?'#2a2028':'#5a4a4a'):'#ff9a3c',al:.9,w:1,...(i%3?{}:{r:22})}))}
}};

// ---------- de algemene wandeling ----------
S.wanA={d:9.6,f(t){const cx=t<3.4?mix(700,960,io(P(t,.9,3))):t<6.2?mix(960,560,io(P(t,3.4,4.3))):mix(560,W/2,io(P(t,8.5,9.4))),cy=t<3.4?760:t<6.2?mix(760,690,io(P(t,3.4,4.3))):mix(690,H/2,io(P(t,8.5,9.4))),z=1+1.05*io(P(t,.1,.9))*(1-io(P(t,8.5,9.4)));
 const A=LP(22),p1=[...boog([A[0]+12,A[1]+10],[770,700],-.12),...boog([770,700],[1090,560],-.14)],B1=LP(11),p2=bocht([[B1[0],B1[1]],[430,560],[330,620],[250,700],[205,790]],12),p3=boog([LP(10)[0]+12,LP(10)[1]+10],[560,850],.2);
 wereld(()=>{grond(t,[22,11,10]);
  if(t<4.6||1)mars(0,p1,t,1,2.35,3);
  mars(1,p2,t,4.5,1.7,1,{ruiter:true,gang:3.9});
  mars(1,p3,t,6.5,1.35,6,{gang:3.2});
  // een leeg gebied: de vlag wordt in de grond geplant
  const u=P(t,6.25,6.6);if(u>0){const [x,y]=[230,790];met(()=>vlag(1,0,0,t,1.5),x+34,y+8-(1-inn(u))*180,1,(1-u)*.5,P(t,6.2,6.3));stofring(t,6.6,x+34,y+8,12,190);ring(x+34,y+8,uit(P(t,6.6,7.2))*120,14,KL[1],1-P(t,6.6,7.2),.5)}
 },[cx,cy,z],[env(t,6.58,6.8,.02,.2)*6,t])}};

// ---------- De Wending ----------
const pijlW=(pts,q,t,b=34,k='#1f8a96',k2='#8fe8ea')=>{if(q<=0)return;const n=26,l=[],r=[];for(let i=0;i<=n;i++){const [x,y,a]=langs(pts,i/n*q*.86),w=b*(.45+.55*i/n)*.5;l.push([x+Math.sin(a)*w,y-Math.cos(a)*w]);r.push([x-Math.sin(a)*w,y+Math.cos(a)*w])}const [ex,ey]=langs(pts,q),[mx,my]=langs(pts,q*.86),a=Math.atan2(ey-my,ex-mx),p=veelh([...l,[mx+Math.sin(a)*b*1.05,my-Math.cos(a)*b*1.05],[mx+Math.cos(a)*b*1.9,my+Math.sin(a)*b*1.9],[mx-Math.sin(a)*b*1.05,my+Math.cos(a)*b*1.05],...r.reverse()]);c.save();c.translate(5,9);c.fillStyle='rgba(12,8,18,.45)';c.fill(p);c.restore();inkt(p,k,11);c.save();c.clip(p);for(let i=0;i<7;i++){const u=(i/7+t*.55)%1*q,[x,y,s]=langs(pts,u);met(()=>inkt('M-10-30L10 0L-10 30',null,8,k2),x,y,1,s)}c.restore();inkt(p,null,5,'rgba(255,255,255,.0)')};
S.wenA={d:10,f(t){const X=LP(24),q=sn(P(t,0,.8))*(1-io(P(t,3.4,4.3))),op=uit(P(t,.3,1.3)),neer=io(P(t,2.7,3.5)),pts=boog([800,285],[640,368],-.34),z=io(P(t,3.3,4.2))*(1-io(P(t,9,9.8)));
 const spin=t<2.7?18*(1-(1-P(t,.4,2.9))**2.2):18+(t>6.05?16*(1-Math.exp(-(t-6.05)*1.5)):0);
 wereld(()=>{grond(t,[24]);groep(2,X[0]-34,X[1]-6,2);
  const p=P(t,3.4,4.5);pijlW(pts,io(p),t,30);
  for(let i=0;i<2;i++){const s=4.45+i*.2,u=P(t,s,s+.45);if(u>0)stuk(0,815+i*36,316+i*12-(1-stuit(u))*260,{sch:u});stofring(t,s+.17,815+i*36,316+i*12,7,110)}
  // het Oordeel valt, het rad vangt het op en slaat het door
  const v=inn(P(t,5.5,6.05)),d=P(t,6.05,6.75),e=t>6.05;if(t>5.3){doemrand(24,t,P(t,5.3,5.6)*(1-P(t,6.05,6.5)));if(d>.4)doemrand(6,t,P(d,.4,1)*(1-P(t,8.6,9)))}
  if(t>5.4&&t<7.0){const [bx,by]=e?langs(pts,io(d)):[785,270],yy=e?by-Math.sin(d*PI)*150:mix(-500,by-20,v);for(let i=0;i<9;i++)gloed(bx-(e?(bx-785)*i*.05:0),yy-i*(e?8:46),90-i*7,'#ff5a2a',.45*(1-P(t,6.8,7)));met(()=>zwaard(1,t,1),bx,yy-150*(e?Math.cos(d*TAU):1)*.55,.55,e?d*TAU:0,1-P(t,6.85,7))}
  if(t>6.0)ring(785,270,uit(P(t,6.05,6.7))*260,40,'#8fe8ea',1-P(t,6.05,6.7),.6);vonken(t,6.05,785,270,40,620,['#dffafa','#8fe8ea','#fff']);
  if(t>6.75){const k=P(t,6.75,7.5);ring(650,410,uit(k)*330,60,'#ff7a2b',1-k,.6);gloed(650,410,360,'#ff5a2a',.8*(1-P(t,6.75,8.6)));c.save();c.clip(VP[6]);donkerVlek(650,410,150,'#12060c',.75*P(t,6.75,7)*(1-P(t,8.8,9.6)));for(let i=0;i<9;i++)vlam(560+i*22,430+hz(i)*46,(34+h(i)*40)*P(t,6.8,7.1)*(1-P(t,8.3,9.1))+.1,t*1.3,i);c.restore()}vonken(t,6.75,650,405,60,800);stofring(t,6.75,650,410,20,330,'#c9b79a',18);
  if(neer>.98){const g=1+(e?Math.exp(-(t-6.05)*4)*.35:0);gloed(735,205,120,'#8fe8ea',.35);met(()=>radT(62,spin,t),730,214,g,0,1-P(t,9.3,9.8))}
 },[mix(W/2,720,z),mix(H/2,330,z),1+z*.95],[(env(t,6.03,6.3,.02,.25)*8+env(t,6.73,7.2,.02,.45)*20)*1,t]);
 if(neer<=.98){vol('#062330',.72*q);const s=mix(760,278,neer),x=mix(W/2,837,neer),y=mix(mix(1500,590,op),318,neer);gloed(W/2,560,700,'#1f9aa8',.35*q);for(let i=0;i<16;i++){const a=i/16*TAU+spin*.16,R=430+h(i)*160;c.save();c.globalAlpha=.55*q*op;inkt((()=>{const p=new Path2D;p.arc(W/2,620,R,a,a+.5+h(i,2)*.5);return p})(),null,5+h(i,3)*8,i%2?'#2aa0a8':'#8fe8ea');c.restore()}met(()=>radT(330,spin,t),x,y+mix(40,0,neer),s/760)}
}};

// ---------- steden bouwen ----------
// q 0..1: grond uitzetten, steiger omhoog, muur groeit van onder naar boven, steiger valt weg
const bouw=(k,x,y,b,t,t0)=>{const u=t-t0;if(u<=0)return;const i=pl(k),hh=i?b*i.height/i.width:b,st=P(u,.15,.8),mu=P(u,.6,2.5),af=P(u,2.65,3.2),kl_=t0+2.75,trap=Math.floor(mu*7)/7+Math.min(1,(mu*7%1)*2)/7;
 donkerVlek(x,y+4,b*.62,'#1a0f0a',.5*P(u,0,.3),.4);
 const steiger=(voor)=>{const n=3,w=b*.5,H1=hh*.95;for(let j=0;j<=n;j++){const xx=x-w+j*2*w/n,hj=H1*uit(P(st,j*.12,.6+j*.12)),val=inn(P(u,2.65+j*.06,3.15+j*.06)),r=(j-1.5)*.9*val;if(val<1)met(()=>lijn(`M0 0V${-hj}`,'#a8713f',b*.035,b*.03),xx+(j-1.5)*val*b*.4,y+val*b*.1,1,r,1-val*.6)}
  if(af<=.02)for(let l=1;l<=3;l++){const q=P(st,.25*l,.25*l+.3);if(q>0){const yy=y-H1*l/3.2;lijn(`M${x-w-6} ${yy}H${x-w-6+(2*w+12)*uit(q)}`,'#c98f52',b*.045,b*.03);if(l<3)lijn(`M${x-w} ${yy}L${x-w+2*w/3*uit(q)} ${yy-H1/3.2}`,'#8a5a33',b*.022,b*.024)}}};
 steiger();if(mu>0&&i){const pl_=u>2.7?Math.exp(-(u-2.7)*6)*Math.cos((u-2.7)*20)*.16:0;c.save();c.beginPath();c.rect(x-b,y+hh*.12-hh*1.04*trap-(trap>=1?200:0),b*2,hh*2+300);c.clip();stad(k,x,y,b,{sy:1-pl_,sx:1+pl_*.6});c.restore();if(mu<1){const top=y+hh*.11-hh*1.02*trap;for(let j=0;j<5;j++){const xx=x+(j-2)*b*.17;inkt(rrect(xx-b*.08,top-b*.05,b*.16,b*.08,2),j%2?'#b8b2a4':'#d8d2c0',b*.022)}}}
 if(af<=.02&&st>.6){c.save();c.globalAlpha*=.0;c.restore()}
 // kraan met een steen
 if(st>.7&&af<.6){const kx=x+b*.62,sw=Math.sin(u*2.4)*.35,top=y-hh*1.18,ar=b*.62,e=[kx-ar*Math.cos(sw*.5),top+10],hoogte=mix(b*.65,b*.12,(u*1.4)%1);met(()=>{lijn(`M${kx} ${y}V${top}M${kx+b*.18} ${top+4}L${e[0]} ${e[1]}M${kx} ${top+b*.25}L${mix(kx,e[0],.5)} ${top+7}`,'#8a5a33',b*.04,b*.035);lijn(`M${e[0]} ${e[1]}V${e[1]+hoogte}`,'#d8c39a',b*.012,b*.02);inkt(rrect(e[0]-b*.09,e[1]+hoogte,b*.18,b*.12,3),'#c9c2b0',b*.025)},0,0,1,0,1-P(af,0,.5))}
 // twee bouwvakkers met hamers
 for(const z of [-1,1]){const a=P(u,.3,.6)*(1-P(u,3,3.3));if(a<=0)continue;const f=(u*2.6+(z>0?.5:0))%1,sl=f<.6?mix(-1.5,-1.9,f/.6):mix(-1.9,.25,inn((f-.6)/.4));met(()=>{met(()=>mensje(0,t,z>0?'#8a4a2a':'#6b3a5c',0),0,0,b/90);met(()=>{lijn('M0 0V-34','#a8713f',5,4);inkt(rrect(-13,-46,26,15,3),'#8a8896',4)},8*b/90,-24*b/90,b/100,sl)},x+z*b*.82,y+b*.2,1,0,a,1);if(f<.12){met(()=>inkt(sterP(16,6,.4),GOUD,3),x+z*b*.5,y+b*.02,b/90,z,1-f/.12)}}
 deel(t,t0+.6,26,j=>({x:x+hz(j)*b*.5,y:y+hz(j,2)*6-h(j,3)*hh*.2,vx:hz(j,4)*120,vy:-60-h(j,5)*90,g:200,r:b*(.05+h(j,6)*.07),l:.7,na:h(j,7)*2,s:'stof',b:2.4}));
 stofring(t,kl_,x,y,18,b*2.6,BOT,b*.16);ring(x,y-hh*.3,uit(P(t,kl_,kl_+.7))*b*1.6,b*.14,'#ffe08a',1-P(t,kl_,kl_+.7),.7);vonken(t,kl_,x,y-hh*.5,26,b*5)};
// een klein mensje in de stijl van de kaarten: mantel, schedel, soms een lantaarn of een zak
const mensje=(i,t,k='#8a4a2a',lamp=0,loop=0)=>{const st=loop?Math.sin(t*9+i*2)*5:0;lijn(`M-5-4L${-5-st} 5M5-4L${5+st} 5`,'#5a3a29',3,3.4);inkt('M-13 0Q-14-26-7-36H7Q14-26 13 0Q0 5-13 0Z',k,3.6);inkt('M-9-37C-10-52 10-52 9-37Q7-28 0-28Q-7-28-9-37Z',HUID[i%4],3.2);inkt(`M-10-35Q-13-54 0-55Q13-54 10-35Q8-46 0-47Q-8-46-10-35Z`,k,3.2);cirkel(-3,-39,1.5,INK,0);cirkel(3.5,-39,1.5,INK,0);inkt('M-2.500-33q3 2 5.500 0',null,1.8);if(lamp===1){lijn('M8-22L20-34V-26','#6b4630',2.6,3);gloed(20,-17,62,'#ffb04a',.75);inkt('M15-26H25L27-11H13Z','#ffd36b',3);inkt('M13-26L20-32L27-26Z','#5a3a29',2.4)}if(lamp===2){cirkel(-15,-26,11,'#c9a66b',3.2);inkt('M-13-36l6-6',null,3)}};
S.bouA={d:9.6,f(t){const g=uit(P(t,.2,1.3)),w=io(P(t,2.6,3.5)),z=io(P(t,1.9,3))*(1-io(P(t,8.8,9.5))),V=[640,858],T2=[1050,752],pan=io(P(t,5.6,6.4));
 wereld(()=>{grond(t,[22]);stuk(0,740,800);stuk(0,775,822);stuk(0,740,840);bouw('vesting',...V,104,t,2.3);bouw('schutterstoren',...T2,84,t,5.9);
  for(let i=0;i<2;i++){for(const [p,s0] of [[V,5.15],[T2,8.75]]){if(s0>8)continue;const s=s0+i*.18,u=P(t,s,s+.45);if(u>0)stuk(0,p[0]-62+i*124,p[1]+36-(1-stuit(u))*230,{sch:u});stofring(t,s+.17,p[0]-62+i*124,p[1]+36,7,110)}}
  // twee mana voor de tweede stad
  for(let i=0;i<2;i++){const s=5.55+i*.14,u=P(t,s,s+.55);if(u>0&&u<1){const x=mix(780,T2[0],u),y=mix(1010,T2[1],u)-Math.sin(u*PI)*170;gloed(x,y,60,MANA,.7);druppel(x,y,1.1)}ring(...T2,uit(P(t,s+.5,s+1))*90,12,MANA,t>s+.5?1-P(t,s+.5,s+1):0,.6)}
 },[mix(W/2,mix(680,1010,pan),z),mix(H/2,mix(800,740,pan),z),1+z*1.25],[env(t,5.03,5.4,.02,.3)*7+env(t,8.63,8.9,.02,.2)*5,t]);
 // de reus van de kaart zet zijn stad neer
 if(w<1&&g>0){vol('#0c1410',.5*g*(1-w));const y=mix(-620,470,g)+Math.sin(P(t,1.3,2.4)*PI)*36+inn(w)*-900;gloed(700,y+190,520,'#ffd9a0',.35*g*(1-w));met(()=>{for(const z of [-1,1])if(z<0)met(()=>{},0,0);donkerVlek(0,170,420,'#0a0c10',.5,.35);stad('vesting',0,170,430);stad('boerderij',-190,214,230);stad('schutterstoren',196,218,190);const op_=P(t,1.75,2.4)*150;met(handT,-250-op_,150,1.05);met(()=>spiegel(handT),260+op_,150,1.05)},700,y+90,1,golf(t,.25)*.01,1-P(w,.5,1));deel(t,1.7,30,i=>({x:560+h(i)*330,y:650+hz(i,8)*50,vx:hz(i,2)*330,vy:40+h(i,3)*90,g:60,r:9+h(i,4)*22,l:1.1,na:h(i,5)*.5,s:'stof'}))}
}};

// ---------- Het Beloofde Land ----------
const karL=(t,i=0)=>{const w=x=>met(()=>{cirkel(0,0,15,'#a8713f',4);for(let k=0;k<4;k++){c.rotate(PI/4);inkt('M-13 0H13',null,3)}cirkel(0,0,4,GOUD,2.4)},x,-14,1,t*4+i);inkt('M-38-26H34L28-52H-44Z','#8a5a33',4.5);inkt('M-40-40H31',null,2.6);cirkel(-22,-60,13,'#c9a66b',4);cirkel(3,-62,15,'#b8865a',4);inkt('M12-54L18-86L30-54Z','#6b3a92',4);w(-24);w(18);gloed(36,-60,58,'#ffb04a',.7);inkt('M31-70H41L43-54H29Z','#ffd36b',3);inkt('M29-70L36-77L43-70Z','#5a3a29',2.4);lijn('M34-30L58-26','#6b4630',4,4)};
const os=(t,i=0)=>{const s=Math.sin(t*7+i)*5;lijn(`M-18-14L${-18-s} 4M16-14L${16+s} 4M-10-14L${-10+s} 4M9-14L${9-s} 4`,'#4a3428',6,4);inkt('M-30-14Q-34-42-6-44Q22-46 32-36L44-34Q54-28 50-18Q42-10 32-16Q20-8-8-10Q-26-8-30-14Z','#6b4a34',4.5);inkt('M36-36Q34-50 46-52M42-35Q46-46 56-46',null,7);inkt('M36-36Q34-50 46-52M42-35Q46-46 56-46',null,3.4,BOT);cirkel(43,-28,2.4,INK,0)};
S.lanA={d:11,f(t){const C=[1000,742],dag=sn(P(t,1.2,8)),q=io(P(t,.1,1.4))*(1-io(P(t,9.8,10.8)));
 const paden=[[bocht([[690,860],[760,800],[830,730],[905,720],[960,752]],14),.9,5.2,7],[bocht([[1270,640],[1200,640],[1130,668],[1075,700],[1045,745]],14),1.7,4.8,5],[bocht([[1120,905],[1085,872],[1050,836],[1030,800],[1015,775]],14),2.6,4.2,4]];
 wereld(()=>{grond(t,[22,21]);stuk(0,1090,775,{ruiter:true});
  meng('multiply',()=>{c.fillStyle=`rgba(70,74,140,${.72*q*(1-dag)})`;c.fillRect(-500,-500,3000,3000)});
  // de zon komt op achter de nieuwe stad
  gloed(C[0],C[1]-40,mix(120,620,dag),'#ffb347',.55*q*dag);zacht(C[0],C[1]-50,mix(80,520,dag),t,'#ffe08a',11,.42*dag*q);
  // paden kleuren licht waar de stoet geweest is
  paden.forEach(([p,s,T,n],j)=>{const e=P(t,s,s+T);for(let i=1;i<34;i++){const u=i/34;if(u<e){const [x,y,r]=langs(p,u);voet(x,y+4,r,i%2?1:-1,.9,INK,.45)}}});
  bouw('boerderij',...C,116,t,4.6);
  if(t>8)for(let i=0;i<7;i++){const a=P(t,7.9+i*.16,8.2+i*.16);gloed(C[0]-46+h(i)*92,C[1]-22-h(i,2)*46,26,'#ffd36b',a*(.7+.3*golf(t,1.4,i))*q)}
  const l=[];paden.forEach(([p,s,T,n],j)=>{for(let i=0;i<n;i++){const kop=i===1&&j<2,s0=s+i*.42,e=P(t,s0,s0+T);if(e<=0||e>=1)continue;const [x,y,r]=langs(p,e);l.push({x,y:y+((i*7)%3-1)*7,i:i+j*9,kar:kop,sx:Math.cos(r)<0?-1:1,a:Math.min(P(e,0,.05),1-P(e,.95,1))})}});
  l.sort((a,b)=>a.y-b.y).forEach(o=>{const bob=Math.abs(Math.sin(t*9+o.i*2))*3;met(()=>{c.save();c.globalAlpha*=.3;c.fillStyle=INK;c.beginPath();c.ellipse(0,4,o.kar?44:15,o.kar?9:5,0,0,TAU);c.fill();c.restore();if(o.kar){karL(t,o.i);met(()=>os(t,o.i),88,0)}else met(()=>mensje(o.i,t,['#8a4a2a','#6b3a5c','#3f5a4a','#5a4a7a','#a36a2a'][o.i%5],o.i%2?1:2,1),0,-bob,o.i%4===3?.72:.95)},o.x,o.y,.82,0,o.a,.82);if(o.sx<0){}});
  // mist die openscheurt
  {const m=io(P(t,2.2,5));for(let i=0;i<26;i++){const z=i%2?1:-1,x=C[0]+z*(h(i)*250+m*(260+h(i,2)*200))+golf(t,.09,i)*16,y=C[1]-20+hz(i,3)*150;donkerVlek(x,y,130+h(i,4)*70,i%3?'#cdd3ee':'#aab2d6',q*(1-m)*.62,.6)}}
 },[mix(W/2,960,q),mix(H/2,752,q),1+q*.95],[env(t,7.33,7.6,.02,.25)*6,t]);
 for(let i=0;i<9;i++){const u=t-8-i*.07;if(u>0&&q>0){const x=700+i*70+u*150,y=430-u*70+hz(i)*60,f=golf(t,2.6,i)*13;c.save();c.globalAlpha=(1-P(u,1.2,2));inkt(`M${x-20} ${y-f}Q${x-8} ${y-8} ${x} ${y}Q${x+8} ${y-8} ${x+20} ${y-f}`,null,9);inkt(`M${x-20} ${y-f}Q${x-8} ${y-8} ${x} ${y}Q${x+8} ${y-8} ${x+20} ${y-f}`,null,4,'#fff');c.restore()}}
}};

// ---------- De Geliefden ----------
const roosB=(x,y,s,q,i)=>{if(q<=0)return;met(()=>{for(const z of [-1,1])inkt(`M0 0Q${z*20}-14 ${z*32} 2Q${z*18} 12 0 0Z`,'#3f6b34',4);cirkel(0,0,18,'#b8192c',5);inkt('M-10 2Q-8-12 4-9Q13-4 7 6Q-2 12-6 3Q-3-5 3-2',null,3.4);inkt('M-16 8Q0 20 16 8',null,3)},x,y,s*veer(q),i)};
S.gelA={d:9.4,f(t){const q=sn(P(t,.1,.9))*(1-io(P(t,8.4,9.2))),dicht=io(P(t,.5,2.1)),k=t-2.1,X=W/2,Y=540,b=720,i=1,hh=779;
 wereld(()=>grond(t),[W/2,H/2,1+.08*q]);vol('#2a0a24',.74*q);if(q<=0)return;
 zacht(X,Y-190,mix(100,1000,uit(P(k,-.2,1.2))),t,'#ffb06a',15,.42*q*P(k,-.2,.5));gloed(X,Y-150,620,'#ff7a5a',.42*q*P(k,-.4,.6));
 const weg=io(P(t,7.6,8.6));
 // de zon van het bord komt achter ze op, twee vorsten lopen naar elkaar toe tot hun handen elkaar vinden
 met(()=>{prent('zon',0,0,400,{r:t*.03})},X,Y-190+(1-uit(P(k,-.5,.7)))*200-weg*700,1+(k>0?Math.exp(-k*4)*.12:0),0,q*P(k,-.5,.1));
 for(const z of [-1,1]){const d=226+(1-dicht)*760+weg*1000,st=dicht<1?Math.abs(Math.sin(dicht*PI*5)):0;met(()=>z<0?vorstT(t):spiegel(()=>vorstT(t,{k:'#2f5f9e',d:'#173457',vr:1,huid:HUID[1],haar:'#2a1a1e'})),X+z*d,Y+100-st*12,.98*(1+(k>0?Math.exp(-k*5)*.04:0)),z*(1-dicht)*.04+golf(t,.3,z)*.006,q)}
 const HX=X,HY=Y+140;
 if(k>0){ring(HX,HY,uit(P(k,0,.8))*620,50,'#ffd9a0',1-P(k,0,.8));gloed(HX,HY,330,'#fff1c0',Math.exp(-k*1.6)+.25*(1-weg))}vonken(t,2.1,HX,HY,60,820,['#fff6dc','#ff9aa8','#ffd36b'],260);
 // rozenranken groeien langs de zijkanten omhoog
 for(const z of [-1,1]){const p=[];for(let j=0;j<=16;j++)p.push([X+z*(560+Math.sin(j*.9)*46+weg*500),1120-j*66]);const e=io(P(t,2.2,4.2));const v=p.filter((_,j)=>j/16<=e);if(v.length>2){const d=vloei(v,false);inkt(d,null,17);inkt(d,null,8,'#4a7a3a');v.forEach(([x,y],j)=>{if(j%2===0){const s=j%4?1:-1;met(()=>inkt('M0 0Q26-26 52-6Q28 12 0 0Z','#4a7a3a',5),x,y,1.1*veer(P(t,2.3+j*.12,2.7+j*.12)),s>0?-.4:PI+.4)}});v.forEach(([x,y],j)=>j%3===1&&roosB(x+hz(j,z+2)*20,y,1.7+h(j)*.7,P(t,2.4+j*.12,2.9+j*.12),hz(j)))}}
 deel(t,2.2,54,j=>({x:X+hz(j)*760,y:-40,vx:hz(j,2)*50,vy:120+h(j,3)*130,w:.15,zw:.35+h(j,5)*.3,zb:34,r:9+h(j,4)*9,l:5,na:h(j,6)*2.6,d:1+h(j,7)*2,a:.95*(1-weg),s:r=>inkt(`M0 ${-r}Q${r*1.1}-${r*.4} 0 ${r}Q${-r*1.1}-${r*.4} 0 ${-r}Z`,j%3?'#c2182b':'#e8687a',2.6)}));
 // de ander trekt een kaart; voor twee mana jij ook
 const kv=(s0,z,p)=>{const u=P(t,s0,s0+1.1);if(t<s0)return;const tx=X+z*400,ty=790,e=uit(u),x=mix(HX,tx,e),y=mix(HY,ty,e)-Math.sin(u*PI)*230,h_=u*TAU*1.5,s=mix(60,210,e);gloed(x,y,240,z<0?KL[p]:KL[p],.5);met(()=>kaart3('rug','rug',0,0,s,u<1?h_+PI*0:0,z*mix(.5,.05,e)),x,y,1,0,1-weg);if(u>=1){ring(tx,ty,uit(P(t,s0+1.1,s0+1.7))*240,26,KL[p],1-P(t,s0+1.1,s0+1.7));met(()=>stuk(p,0,0,{s:3}),tx+z*150,ty+170,veer(P(t,s0+1,s0+1.4)),0,1-weg)}};
 kv(3.4,-1,1);if(t>5)for(let j=0;j<2;j++){const u=P(t,5+j*.16,5.65+j*.16);if(u>0&&u<1){const x=mix(1500,HX,u),y=mix(1040,HY,u)-Math.sin(u*PI)*300;gloed(x,y,90,MANA,.7);druppel(x,y,2)}}if(t>5.65)ring(HX,HY,uit(P(t,5.65,6.3))*260,26,MANA,1-P(t,5.65,6.3));kv(5.9,1,0);
}};

// ---------- De Herinnering ----------
S.herA={d:9.6,f(t){const q=sn(P(t,.1,1))*(1-io(P(t,8.7,9.5))),op=sn(P(t,.5,1.5)),weg=io(P(t,7,7.9)),X=430,Y=600,sw=golf(t,.33)*.2*(1-P(t,3.6,4.3)),L=[X+178+Math.sin(sw)*70,Y-116+Math.cos(sw)*70];
 wereld(()=>grond(t),[W/2,H/2,1+.06*q]);vol('#0b1236',.84*q);if(q<=0)return;sterren(t,.8*q,90);
 // sneeuwheuvel
 met(()=>{inkt(vloei([[-200,1200],[-120,930],[180,880],[420,896],[700,952],[1000,1010],[1500,1040],[1900,1200]]),'#dfe6f8',8);inkt(vloei([[-40,980],[220,930],[430,950],[620,1000]],false),null,4,'#8a96c0')},0,(1-op)*300,1,0,q);
 const K=[['k5-1',820,330],['k6-1',1040,250],['k3-1',1265,330],['k9-1',900,690],['k7-1',1130,640],['k2-1',1350,700]],kies=4,licht=t<3.7?mix(-1,6,P(t,1.5,3.7)):kies;
 const bun=mix(0,1,P(t,1.3,1.6)),doel=t<3.7?K[Math.max(0,Math.min(5,Math.round(licht)))]:K[kies];
 // lichtbundel uit de lantaarn
 if(bun>0){const l=t<3.7?(()=>{const a=Math.max(0,Math.min(5,licht)),i=Math.min(4,Math.floor(a)),f=sn(a-i);return[mix(K[i][1],K[i+1][1],f),mix(K[i][2],K[i+1][2],f)]})():[mix(K[5][1],K[kies][1],sn(P(t,3.7,4.2))),mix(K[5][2],K[kies][2],sn(P(t,3.7,4.2)))];const dx=l[0]-L[0],dy=l[1]-L[1],D_=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),br=150;c.save();c.globalCompositeOperation='lighter';c.translate(...L);c.rotate(a);const g=c.createLinearGradient(0,0,D_+160,0);g.addColorStop(0,`rgba(255,214,120,${.62*bun*(1-weg)*q})`);g.addColorStop(.75,`rgba(255,190,90,${.3*bun*(1-weg)*q})`);g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fill(veelh([[0,-10],[D_+160,-br],[D_+160,br],[0,10]]));c.restore();gloed(...l,230,'#ffd08a',.4*bun*(1-weg)*q)}
 // je afgelegde kaarten zweven als as in de lucht
 K.forEach(([k,x,y],i)=>{const a=P(t,1+i*.1,1.7+i*.1)*q,li=t<3.7?Math.max(0,1-Math.abs(licht-i)):i===kies?1:0,drift=[golf(t,.16,i)*12,golf(t,.2,i*2)*12];if(i!==kies||t<4.2){const m=1-P(t,4.2,5.2)*(i===kies?0:1);met(()=>{c.save();c.globalAlpha*=mix(.34,.8,li)*m;const kk=pl(k);if(kk){c.filter=`grayscale(${1-li*.4}) brightness(${mix(.8,1.25,li)})`;c.drawImage(kk,-88,-151,176,302);c.filter='none'}c.restore();c.save();c.globalAlpha*=m;inkt(rrect(-88,-151,176,302,9),null,4,li>.3?'#ffd98a':'#8a9ad0');c.restore();deel(t%1.6,0,9,j=>({x:hz(j,i)*88,y:-140+h(j,i+3)*200,vx:hz(j,2)*24,vy:-60-h(j,4)*60,r:3+h(j,5)*4,l:1.4,na:h(j,6)*.2,s:'as',k:'#8a9ad0',w:.4}))},x+drift[0],y+drift[1]-P(t,4.2,5.2)*40,.95+li*.12,hz(i,8)*.12,a)}});
 // het verbranden loopt achteruit: as wordt weer kaart
 if(t>=4.2){const u=P(t,4.2,6.1),[k,x0,y0]=K[kies],x=mix(mix(x0,1120,io(P(t,4.2,5.4))),900,weg),y=mix(mix(y0,520,io(P(t,4.2,5.4))),1330,inn(weg)),b=mix(180,350,io(P(t,4.2,5.4)));gloed(x,y,460,'#ffb04a',.5*env(t,4.2,7.6,.5,.6));if(u<1){met(()=>{c.save();c.globalAlpha=.3;c.filter='grayscale(1)';const kk=pl(k);kk&&c.drawImage(kk,-b/2,-b*6/7,b,b*12/7);c.restore();const kk2=verteer(k,1-u,(a,v)=>v*.8+Math.abs(a-.5)*.4,sterrand,{ruw:.42});c.drawImage(kk2,-b/2,-b*6/7,b,b*12/7)},x,y);for(let i=0;i<70;i++){const s=4.2+h(i)*1.7,w=P(t,s,s+.75);if(w>0&&w<1){const a=h(i,2)*TAU,R=(1-uit(w))*(260+h(i,3)*260),ex=x+hz(i,4)*b*.42,ey=y+mix(-1,1,1-h(i))*b*.7;met(()=>{c.fillStyle=i%3?'#ffb347':'#5a5468';c.fill(veelh([[-6,-4],[5,-6],[6,5],[-3,6]]))},ex+Math.cos(a)*R,ey+Math.sin(a)*R,1,a+w*6);if(i%3===0)gloed(ex+Math.cos(a)*R,ey+Math.sin(a)*R,24,'#ff9a3c',.8)}}}else{kaart(k,x,y,b,{r:golf(t,.3)*.015+weg*.2,glim:P(t,6.1,6.8)});ring(x,y,uit(P(t,6.1,6.8))*430,44,'#ffe08a',1-P(t,6.1,6.8))}}
 // de monnik
 const mx=X-weg*600;met(()=>{gloed(mx+190,Y-50,420,'#ffb04a',.38);donkerVlek(mx,Y+306,220,'#1a2250',.5,.2);met(()=>monnikT(t,weg>0&&weg<1),mx,Y,1,Math.sin(t*.8)*.008);},0,0,1,0,op*q);
 met(()=>{lijn(`M${-46} 14L0 0`,'#6b4630',9,6);met(()=>{lijn('M0 0V44','#8a7a5a',5,4);inkt('M-24 60L0 38L24 60ZM-28 124H28V134H-28Z','#5a3a29',6);inkt('M-21 60H21L26 124H-26Z','#ffd36b',6);vlam(0,118,46,t,1);inkt('M-8 60V124M8 60V124',null,3.4);gloed(0,92,260,'#ffc46a',.7+.1*golf(t,1.8))},0,0,1,-sw)},mx+178,Y-116,1,0,op*q*(1-weg*.3));
 for(let i=0;i<60;i++){const u=(t*(.07+h(i,3)*.06)+h(i))%1;c.save();c.globalAlpha=q*.8;c.fillStyle='#fff';c.beginPath();c.arc(h(i,2)*W+golf(t,.2,i)*24,u*1150-30,1.5+h(i,4)*3.5,0,TAU);c.fill();c.restore()}
}};
