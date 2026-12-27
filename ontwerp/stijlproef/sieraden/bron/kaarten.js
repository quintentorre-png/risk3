const kaart={};
// mantel als hoge klok met zoom, plooien en patroon
function mantel(top,L,Rr,pat,a=[],o={}){ // top [x,y], L/Rr: krommen van schouder naar zoom
 const hem=[];const A=L[L.length-1],B=Rr[Rr.length-1];for(let i=0;i<=24;i++){const t=i/24;hem.push([lerp(A[0],B[0],t),lerp(A[1],B[1],t)+Math.sin(t*Math.PI)*(o.hz||8)+Math.sin(t*(o.gf||21))*2.6])}
 const p=[...cr(L),...hem,...cr(Rr).reverse()];S(P(p,true),5,BLK);fillPat(p,pat,...a);const q=P(p,true);
 clip(q,()=>{for(const f of o.plooi||[]){const pts=cr([0,.35,.7,1].map((t,i)=>{const l=cr(L),r=cr(Rr),u=l[(t*(l.length-1))|0],v=r[(t*(r.length-1))|0];return[lerp(u[0],v[0],f+Math.sin(t*3+f*9)*.03),lerp(u[1],v[1],f)+(t>.9?10:0)]}));taper(pts,s=>1+s*(o.pw||9),BLK,false);S(P(pts.map(([x,y],i)=>[x+(1+i/pts.length*(o.pw||9))/2,y])),.8)}});
 S(q,1.5);pearls(hem.map(([x,y])=>[x,y-6]),2.2,1.2);S(P(hem.map(([x,y])=>[x,y-11])),.9);
 for(let i=1;i<hem.length-1;i+=2)for(let k=-1;k<=1;k++)ln(hem[i][0]+k,hem[i][1],hem[i][0]+k*2,hem[i][1]+6,.7);
}
const hoofd=(x,y,s,rot,flip,extra)=>at(x,y,rot,[flip?-s:s,s],()=>{extra&&extra(0);profiel();extra&&extra(1)});
function toren(x,b,w,h,o={}){const t=b-h;const q=P([[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]],true);F(q,BLK);S(q,1);const r=P([[x-w*.72,t],[x,t-w*(o.k||2.1)],[x+w*.72,t]],true);F(r,BLK);clip(r,()=>{for(let k=0;k<14;k++)ln(x+k*1.4*w/12,t-w*2.6,x+w*.1+k*1.5*w/12,t,.7)});S(r,1);pearl(x,t-w*(o.k||2.1)-1.5,1.5);
 clip(q,()=>{for(let y=t+3;y<b;y+=2.6)ln(x+w*.12,y,x+w,y,.6)});for(let y=t+6;y<b-6;y+=11){g.fillStyle=INK;g.fillRect(x-w*.22,y,w*.2,4.5)}}
const sterren=(n,x0,y0,x1,y1)=>{for(let i=0;i<n;i++){const x=rr(x0,x1),y=rr(y0,y1);i%4?dot(x,y,rr(.5,1.1)):star(x,y,rr(2.5,4.5),4,.18)}};
kaart.bom=()=>{sd(5);const x=128,y=176,r=70;
 // gloed: gebroken stralen
 for(let k=0;k<150;k++){const a=k*TAU/150,l=k%2?rr(88,120):rr(120,215);const s0=78+(k%3)*3;const c=Math.cos(a),s=Math.sin(a);taper([[x+c*s0,y+s*s0],[x+c*l,y+s*l]],q=>1.7*(1-q*.75));for(let j=0;j<7;j++)dot(x+c*(l+5+j*6),y+s*(l+5+j*6),1.05-j*.12)}
 // stad onder de bom
 g.fillStyle=BLK;const sky=cr([[-5,300],[30,284],[70,296],[125,286],[180,298],[220,282],[255,296]]);F(P([...sky,[255,365],[-5,365]],true),BLK);
 [[18,11,34],[34,9,52],[50,14,30],[72,10,44],[176,11,40],[194,15,28],[212,9,56],[230,12,34]].forEach(([a,w,h])=>toren(a,344,w,h));
 stip(-5,340,255,362,3,(u,v)=>(v-338)/24,.7);
 // gevallen speren en een enkele overlever
 for(const[a,b,c]of[[92,346,-.35],[108,351,.25],[146,352,-.2],[160,346,.4]])at(a,b,c,1,()=>{ln(-15,0,15,0,1.2);F(P([[15,-2.4],[23,0],[15,2.4]],true));g.beginPath();g.arc(-6,-1,4,Math.PI,TAU);g.fillStyle=INK;g.fill()});
 dot(127,322,24,BLK);ring(127,322,23,.8);for(let k=0;k<24;k++){const a=k*TAU/24;dot(127+Math.cos(a)*19.5,322+Math.sin(a)*19.5,.8)}
 at(127,342,0,1,()=>{const m=P(cr([[-3,-23],[-9,-8],[-10,3],[0,5],[10,3],[8,-8],[3,-23]]),true);F(m,BLK);clip(m,()=>PAT.schub([-14,-26,14,8],6,.7));S(m,1.2);dot(0,-27,4.6);F(P([[-5,-27],[0,-38],[5,-27]],true));ln(-4,-26,4,-26,1.2,BLK);ln(12,5,12,-40,1.5);F(P([[9.6,-40],[12,-49],[14.4,-40]],true))});
 // de bom zelf: zwarte bol met ingelegde banden en een oog
 dot(x,y,r+6,BLK);ring(x,y,r+3,1.6);dot(x,y,r,BLK);const bol=new Path2D();bol.arc(x,y,r,0,TAU);
 clip(bol,()=>{for(let k=0;k<30;k++){g.beginPath();g.arc(x+13,y+13,r+16-k*1.55,Math.PI*.93+k*.017,Math.PI*1.57-k*.017);g.strokeStyle=INK;g.lineWidth=1.25-k*.03;g.stroke()}
  stip(x-r,y-r,x+r,y+r,2.7,(a,b)=>{const d=Math.hypot(a-x,b-y)/r,l=((a-x)+(b-y))/r;return d>.72&&l>.3?(d-.72)*3.1:0},.75);
  const bd=(oy,h,f)=>{const e=(t,q)=>[x+Math.cos(t)*r*1.01,y+oy+q+Math.sin(t)*r*.2];const u=[],v=[];for(let k=0;k<=40;k++){const t=k*Math.PI/40;u.push(e(t,-h));v.push(e(t,h))}F(P(u.concat([...v].reverse()),true),BLK);S(P(u),1.3);S(P(v),1.3);f(u.map((a,i)=>[(a[0]+v[i][0])/2,(a[1]+v[i][1])/2]))};
  bd(26,8,m=>rs(m,11).forEach((o,i)=>i%2?pearl(o.x,o.y,3.4):at(o.x,o.y,0,1,()=>{F(P([[-5,0],[0,-5.6],[5,0],[0,5.6]],true));F(P([[-2.4,0],[0,-2.8],[2.4,0],[0,2.8]],true),BLK)})));
  bd(-62,5,m=>pearls(m,2.5,1.4));});
 at(x,y-4,-.06,1,()=>{const up=cr([[-37,4],[-20,-12],[0,-17],[21,-12],[38,2]]),lo=cr([[38,2],[20,15],[0,18],[-20,14],[-37,4]]),lid=cr([[38,2],[20,-3],[0,-5],[-20,-2],[-37,4]]),q=P(up.concat(lo),true);S(q,6,BLK);F(q);
  clip(q,()=>{dot(0,4,14,BLK);for(let k=0;k<30;k++){const a=k*TAU/30;ln(Math.cos(a)*6.5,4+Math.sin(a)*6.5,Math.cos(a)*12.4,4+Math.sin(a)*12.4,.9)}dot(0,4,5.6,BLK);dot(-3,1.6,1.8);for(let k=0;k<16;k++)for(const s of[-1,1])ln(s*38,3+(k-8)*.4,s*(19+k%3*2),3+(k-8)*1.6,.45,BLK)});
  const l=P(up.concat(lid),true);F(l,BLK);clip(l,()=>{for(let k=-22;k<=22;k++)line([[k*1.75,-18],[k*1.7,-9],[k*1.75,6]],.75)});S(l,1.5);taper(cr([[-40,6],[-20,-2],[0,-5],[20,-3],[41,1]]),s=>1+3.4*Math.sin(Math.PI*s),INK,false);
  for(let k=-8;k<=8;k++){const X=k*4.4,Y=-16.4+X*X*.0135;taper([[X,Y],[X*1.14,Y-7],[X*1.36,Y-15+Math.abs(k)*.6]],s=>1.9*(1-s*.85))}
  for(let k=0;k<3;k++)line([[-24+k*4,21+k*4],[0,25+k*4],[24-k*4,20+k*4]],.8);
  taper([[-6,20],[-8,27],[-6,33]],1);});ring(x,y,r,1.5);
 for(let k=0;k<9;k++){const a=.35+k*(Math.PI-.7)/8,c=Math.cos(a),s=Math.sin(a);chain([[x+c*(r+2),y+s*(r+2)],[x+c*(r+2),y+s*(r+2)+8+(k%2)*7]],4,1,false);drop(x+c*(r+2),y+s*(r+2)+16+(k%2)*7,.42)}
 // dop en lont
 const dop=P([[x-19,y-r+3],[x-15,y-r-13],[x+15,y-r-13],[x+19,y-r+3]],true);F(dop,BLK);clip(dop,()=>{for(let k=-9;k<=9;k++)ln(x+k*2,y-r-14,x+k*2.5,y-r+4,k%3?.7:1.5)});S(dop,1.5);for(let k=-2;k<=2;k++)pearl(x+k*7.4,y-r-15,2.8);
 taper([[x,y-r-17],[x-3,y-r-34],[x+14,y-r-44],[x+34,y-r-38],[x+44,y-r-52]],s=>5.4-s,BLK);const lont=[[x,y-r-17],[x-3,y-r-34],[x+14,y-r-44],[x+34,y-r-38],[x+44,y-r-52]];taper(lont,s=>3.6-s*.6);rs(cr(lont),4).forEach(o=>ln(o.x-o.nx*2.4-o.tx,o.y-o.ny*2.4-o.ty,o.x+o.nx*2.4+o.tx,o.y+o.ny*2.4+o.ty,1,BLK));
 dot(174,51,17,BLK);star(174,51,27,12,.2);dot(174,51,3,BLK);
 // hand met lucifer uit de hoek
 const m=[...cr([[258,-8],[258,34],[244,40]]),...cr([[244,40],[222,26],[204,-8]])];
 at(0,0,0,1,()=>{vinger([[216,10],[196,14],[186,28],[182,42]],8,3.6);vinger([[222,18],[206,24],[194,34],[186,48]],8,3.4);vinger([[230,26],[216,36],[204,40],[196,54]],7.6,3.2);vinger([[234,30],[226,44],[218,52],[208,60]],7,3);fillPat(m,'bloem',13);S(P(m,true),1.4);pearls([[242,42],[222,29],[206,4],[202,-6]],2.6,1,false,true)});
 lok([[60,-6],[34,30],[10,30],[-8,70]],[[96,-6],[60,36],[30,60],[-8,110]],18,1.1);
};
kaart.kolonisten=()=>{sd(9);
 // maan en sterren, weg
 stip(-5,-5,255,150,3.2,(x,y)=>{const d=Math.hypot(x-178,y-66);return d>50?Math.max(0,.75-(d-50)/60):0},.7);dot(178,66,48);dot(178,66,46);clip((()=>{const q=new Path2D();q.arc(178,66,46,0,TAU);return q})(),()=>stip(130,20,226,114,3,(x,y)=>Math.max(0,((x-178)+(y-66))/70),.7,BLK));
 sterren(16,6,6,110,60);
 for(let k=0;k<13;k++){const y=318+k*3.4;taper([[-5,y+4],[60,y-3],[140,y+4],[255,y-6]],s=>.6+Math.abs(Math.sin(s*9+k*2))*1.3)}
 const boom=(x,h)=>{taper([[x,330],[x+3,330-h*.5],[x-1,330-h]],s=>4-s*3.4);for(let i=0;i<20;i++){const y=330-h+i*h*.034,s=i%2?1:-1,l=(4+i*1.15);taper([[x,y],[x+s*l*.6,y+3],[x+s*l,y+9]],q=>1.6-q)}};boom(12,150);boom(238,120);
 // achterste twee, met lantaarn en bundel
 const k=(x,b,h,w,pat,a,s,f)=>{mantel([x,b-h],[[x-5,b-h],[x-w*.3,b-h*.78],[x-w*.45,b-h*.4],[x-w*.72,b]],[[x+5,b-h],[x+w*.26,b-h*.76],[x+w*.24,b-h*.4],[x+w*.42,b]],pat,a,{plooi:[.22,.45,.7],pw:7});
  // kap
  at(x+3,b-h-11,.08,s,()=>{const kp=[...cr([[26,-88],[-24,-112],[-88,-60],[-92,20],[-64,92],[10,110],[34,70]]),...cr([[34,70],[-6,50],[-22,-4],[-8,-56],[26,-88]])];hoofdKap(kp)});f&&f()};
 function hoofdKap(kp){g.lineWidth=1;at(0,0,0,1,()=>profiel());F(P(kp,true),BLK);clip(P(kp,true),()=>{for(let i=0;i<16;i++)line([[34-i*2,-90-i*2.2],[-30-i*5,-50],[-34-i*5,30],[20-i*5,112]],2.4)});S(P(kp,true),4);pearls([[26,-88],[-8,-56],[-22,-4],[-6,50],[34,70]],5,2,false,true)}
 KORT=122;k(66,322,176,62,'ruit',[11,.8],.24,()=>{ln(92,130,92,318,2.6);chain([[92,134],[104,132],[108,142]],4,1);at(108,158,0,1,()=>{const q=P([[-7,-10],[7,-10],[10,0],[6,12],[-6,12],[-10,0]],true);S(q,4,BLK);F(q);star(0,0,8,4,.3);S(P([[-7,-10],[0,-17],[7,-10]]),1.3);ln(0,-10,0,12,.8,BLK);ln(-10,0,10,0,.8,BLK)});vinger([[80,196],[88,192],[95,196]],5,3,false);vinger([[80,202],[88,199],[95,203]],5,3,false)});
 k(116,334,206,74,'bloem',[17],.27);
 k(162,346,232,92,'schub',[12,.9],.31,()=>{});KORT=0;
 [[66,146,.8],[116,128,.9],[162,114,1]].forEach(([a,b,c])=>at(a,b,0,c,()=>{line([[-15,2],[0,8],[15,2]],9,BLK);pearls([[-16,0],[0,7],[17,0]],2.8,.8,false,true);pearls([[-19,7],[0,15],[20,7]],1.8,1,false,true)}));
 // stadje op een kussen
 at(214,212,0,1,()=>{F(P(cr([[-32,8],[0,-3],[32,8],[36,17],[0,22],[-36,17]],true),true),BLK);
  toren(-17,8,10,24);toren(17,8,10,22);toren(-6,8,11,40);toren(8,8,9,32);const c=P(cr([[-34,8],[0,4],[34,8],[38,18],[0,24],[-38,18]],true),true);F(c,BLK);clip(c,()=>PAT.ruit([-40,0,40,26],7,.7));S(c,1.4);for(const s of[-1,1]){chain([[s*36,16],[s*37,30]],4,1,false);drop(s*37,38,.5)}});
 // mouw en hand
 const mo=[...cr([[170,142],[186,170],[200,196],[206,214]]),...cr([[206,214],[190,250],[172,262],[160,214]])];fillPat(mo,'weef',5);S(P(mo,true),1.5);pearls([[206,214],[190,248],[173,260]],2,1,false,true);
 for(let i=0;i<4;i++)vinger([[198,226+i*3],[210,230+i*2.6],[222+i,233+i*2],[232-i*3,231+i*2.6]],5,2.6,false);
 for(const[x,h]of[[22,26],[34,17],[226,30],[240,20],[208,15]]){taper([[x,362],[x+2,350],[x-1,362-h]],1.6);flower(x-1,358-h,6,6,.3)}
};
kaart.opmars=()=>{sd(12);
 // baan van licht en lansen
 for(let k=0;k<46;k++){const x=-120+k*8;taper([[x,300],[x+150,-10]],s=>.35+.7*Math.abs(Math.sin(k*1.7)))}
 g.fillStyle=BLK;
 const heuvel=P([...cr([[-5,250],[60,222],[140,214],[255,190]]),[255,365],[-5,365]],true);F(heuvel,BLK);
 const lans=(x,y,l,v)=>{const a=-1.12,X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;ln(x,y,X,Y,5.4,BLK);ln(x,y,X,Y,2.6);at(X,Y,a+1.57,1,()=>{S(P([[-5,0],[0,-24],[5,0]],true),3,BLK);F(P([[-5,0],[0,-24],[5,0]],true));ln(0,-20,0,0,.7,BLK);pearl(0,3,3.2)});
  if(v){const q=[...cr([[X-6,Y+13],[X-28,Y+8],[X-50,Y+24],[X-76,Y+20]]),...cr([[X-76,Y+20],[X-54,Y+36],[X-34,Y+34],[X-14,Y+30]])];S(P(q,true),4,BLK);fillPat(q,v,v=='schub'?8:v=='ruit'?8:10);S(P(q,true),1.4)}};
 const man=(x,b,s,pat,pl)=>at(x,b,0,s,()=>{
  mantel([0,-118],[[-10,-118],[-30,-96],[-34,-50],[-46,0]],[[10,-118],[27,-98],[30,-50],[38,0]],pat[0],pat[1],{plooi:[.3,.62],pw:6,hz:4});
  // borststuk en schoudergesp
  F(P(cr([[-17,-114],[0,-121],[17,-114],[13,-103],[-13,-103]],true),true),BLK);pearls([[-19,-112],[-8,-103],[8,-103],[19,-112]],2.4,1,false,true);
  const hb=P([[-12,-128],[14,-128],[20,-106],[0,-98],[-20,-106]],true);F(hb,BLK);clip(hb,()=>PAT.schub([-22,-130,22,-96],5,.8));S(hb,1.2);pearls([[-21,-107],[0,-98],[21,-107]],2.2,.8,false,true);
  // helm: hoge punt, spleet, kam
  const h=[...cr([[-13,-119],[-17,-136],[-10,-154],[2,-176]]),...cr([[2,-176],[12,-154],[19,-138],[15,-119]])];S(P(h,true),4,BLK);F(P(h,true));clip(P(h,true),()=>{for(let k=0;k<11;k++)line([[-17+k*1.3,-116],[-19+k*1.7,-140],[1,-178]],.75,BLK)});
  F(P([[-1,-139],[20,-141],[20,-136.5],[-1,-135]],true),BLK);ln(9,-134,8,-119,1.6,BLK);for(let k=0;k<3;k++){dot(13,-130+k*4,.9,BLK);dot(4,-130+k*4,.9,BLK)}line([[-16,-147],[2,-151],[16,-147]],1.2,BLK);
  if(pl)for(let k=0;k<9;k++)taper([[2,-175],[-10-k*2,-190+k*2.4],[-26-k*2.4,-176+k*5]],q=>1.7*(1-q*.7));else pearl(2,-177,3);
 });
 [[30,262],[84,250],[138,240],[190,228]].forEach(([x,y],i)=>{lans(x+4,y-40,[190,206,176,150][i],i==1?'ruit':i==3?0:0)});
 [[22,300,.78],[78,290,.8],[134,280,.82],[190,268,.84]].forEach(([x,y,s],i)=>man(x,y,s,[['ruit',[9,.9]],['maas',[9]],['weef',[5]],['ruit',[12,.9]]][i],i%2));
 lans(52,300,250,'schub');lans(132,290,226,0);lans(214,270,196,'bloem');
 [[42,358,1.02],[122,346,1.06],[206,334,1.1]].forEach(([x,y,s],i)=>man(x,y,s,[['schub',[10,.9]],['oogjes',[17]],['bloem',[15]]][i],1));
 for(const[x,y]of[[72,252],[152,238],[236,224]])for(let i=0;i<4;i++)vinger([[x-8,y+i*4.4],[x,y-2+i*4.4],[x+7,y+1+i*4.4]],4.6,3.4,false);
 for(let k=0;k<7;k++)taper([[-5,352+k*2.5],[90,358+k],[255,340+k*4]],s=>.5+Math.abs(Math.sin(s*12+k))*1.2);
};
kaart.heer=()=>{sd(31);const x=122;
 // gewelf van kralen
 for(let r=0;r<6;r++){const p=[];for(let k=0;k<=50;k++){const a=Math.PI+k*Math.PI/50;p.push([x+3+Math.cos(a)*(88+r*13),128+Math.sin(a)*(112+r*13)])}p.unshift([p[0][0],360]);p.push([p[p.length-1][0],360]);r%2?S(P(p),.8):rs(p,7-r*.4).forEach(o=>dot(o.x,o.y,1.6-r*.12))}
 // twee zwaarden
 const zw=(a,X,Y,l)=>at(X,Y,a,1,()=>{const b=P([[-5.5,-8],[-3.6,-l+20],[0,-l],[3.6,-l+20],[5.5,-8]],true);S(b,5,BLK);F(b);ln(0,-l+14,0,-12,1.1,BLK);clip(b,()=>{for(let k=0;k<l/3;k++)ln(1.5,-k*3,7,-k*3-2.5,.6,BLK)});const c=cr([[-24,-13],[-14,-6],[0,-8],[14,-6],[24,-13]]);S(P(c),7,BLK);S(P(c),4);pearl(-24,-14,3.6);pearl(24,-14,3.6);ln(0,-6,0,22,7.5,BLK);ln(0,-6,0,22,5);for(let k=0;k<7;k++)ln(-3,-3+k*3.6,3,-1+k*3.6,.9,BLK);pearl(0,26,5)});
 // cape
 const vl=[...cr([[x-14,112],[x-62,130],[x-86,210],[x-112,300],[x-130,366]]),...cr([[x+134,366],[x+110,296],[x+80,205],[x+58,132],[x+14,112]])];S(P(vl,true),6,BLK);F(P(vl,true),BLK);
 clip(P(vl,true),()=>{for(let j=0;j<11;j++){const y=356-j*22,w=(y-100)*.56;const n=Math.max(3,Math.round(w*2/22));for(let i=0;i<=n;i++){const t=i/n*2-1;feather(x+2+t*w+((j%2)?6:0),y+Math.abs(t)*-6,.86,t*-.35+Math.PI*0)}}});S(P(vl,true),1.6);
 // hermelijnen rand en gewaad
 const gw=[...cr([[x-15,108],[x-30,170],[x-32,260],[x-52,366]]),...cr([[x+56,366],[x+32,260],[x+28,170],[x+15,108]])];S(P(gw,true),7,BLK);F(P(gw,true));clip(P(gw,true),()=>{for(let i=0;i<60;i++){const y=112+i*4.4,w=20+(y-110)*.095,s=i%2?1:-1;taper([[x+s*(w+1)+rr(-2,2),y],[x+s*(w+2.5),y+9]],q=>3.4-q*2.8,BLK)}});
 const bn=[...cr([[x-9,116],[x-19,175],[x-19,262],[x-33,366]]),...cr([[x+37,366],[x+19,262],[x+17,175],[x+9,116]])];F(P(bn,true),BLK);clip(P(bn,true),()=>{for(let k=0;k<16;k++){const y=136+k*16;pearls([[x-34,y-6],[x,y+4],[x+36,y-6]],1.7,1.3,false,true);if(k%2)eye(x+1,y+12,.75,0);else flower(x+1,y+12,6.5,8)}});S(P(bn,true),1.3);
 zw(-.42,72,196,176);zw(.36,178,190,186);
 // mouwen en handen
 for(const s of[-1,1]){const hx=s<0?72:178,hy=s<0?205:199;const m=[...cr([[x+s*20,122],[x+s*52,146],[hx+s*4,hy-12]]),...cr([[hx+s*4,hy+16],[x+s*40,238],[x+s*25,190]])];S(P(m,true),4,BLK);fillPat(m,'weef',5);S(P(m,true),1.4);pearls([[hx+s*4,hy-13],[hx+s*0,hy+2],[hx+s*3,hy+17]],2.6,1,false,true);for(let i=0;i<4;i++)vinger([[hx+s*4,hy-5+i*5.4],[hx-s*4,hy-6.5+i*5.4],[hx-s*8,hy-3+i*5.4]],5.4,3.8,false)}
 // hoofd met baard en hoge kroon
 const s=.36;for(let k=0;k<11;k++){const a=-2.45+k*.17+.02,c=Math.cos(a),q=Math.sin(a),l=k%2?38:62;const t=P([[x+c*18-q*2.6,72+q*20+c*2.6],[x+c*(l),72+q*l*1.05],[x+c*18+q*2.6,72+q*20-c*2.6]],true);S(t,3,BLK);F(t);pearl(x+c*l,72+q*l*1.05,k%2?1.6:2.7)}
 bundle([[x-16,54],[x-36,80],[x-34,116],[x-54,150]],[[x+4,56],[x-10,90],[x-12,120],[x-20,158]],26,1.2,{full:1});
 hoofd(x-2,78,s,-.02,false);
 F(P([...cr([[x-9,86],[x+2,99],[x+12,100],[x+17,104]]),...cr([[x+17,104],[x+17,128],[x+10,160],[x+13,176]]),...cr([[x+13,176],[x-2,150],[x-12,118],[x-9,86]])],true),BLK);
 bundle([[x-9,86],[x-10,114],[x-4,146],[x+11,176]],[[x+18,102],[x+20,120],[x+12,150],[x+14,176]],15,1.7,{full:1});taper([[x+17,91],[x+11,93],[x+5,102],[x+1,116]],2.8);
 const hb=[[x+13,49],[x+2,47],[x-12,56],[x-19,72]];line(hb,10,BLK);line(hb,8);line(hb,6.4,BLK);pearls(hb,2,1.4,false,true);
};
kaart.oogst=()=>{sd(44);
 // sikkel als maan
 stip(-5,-5,255,230,3.1,(x,y)=>{const d=Math.hypot(x-120,y-98);return d>96?Math.max(0,.8-(d-96)/46):0},.75);
 const blad=new Path2D();blad.arc(120,98,92,-2.5,1.15);blad.arc(98,104,84,.95,-2.32,true);blad.closePath();S(blad,5,BLK);F(blad);clip(blad,()=>{for(let k=0;k<90;k++){const a=-2.5+k*.042;ln(120+Math.cos(a)*92,98+Math.sin(a)*92,120+Math.cos(a+.05)*82,98+Math.sin(a+.05)*82,.8,BLK)}g.beginPath();g.arc(118,98.6,86,-2.4,1.2);g.strokeStyle=BLK;g.lineWidth=.9;g.stroke()});
 const st=[[158,182],[150,206],[158,250],[146,362]];line(st,8,BLK);line(st,5.4);rs(cr(st),7).forEach(o=>ln(o.x-3,o.y-2,o.x+3,o.y+2,1.2,BLK));pearl(158,182,5.5);
 // jurk
 mantel([88,130],[[78,128],[58,160],[56,230],[18,352]],[[98,128],[112,162],[108,230],[148,352]],'bloem',[17],{plooi:[.2,.42,.64,.84],pw:12,hz:8});
 const lf=[...cr([[78,126],[63,152],[66,196],[72,206]]),...cr([[106,206],[110,186],[112,154],[98,126]])];fillPat(lf,'ruit',8,.8);S(P(lf,true),1.4);pearls([[70,204],[88,209],[107,204]],3,1,false,true);for(const d of[0,7,14])pearls([[74,214+d],[88,220+d*1.3],[106,214+d]],1.5,1.2,false,true);
 // haar en hoofd, kijkt omlaag naar de aren
 lok([[66,66],[34,80],[24,140],[34,190],[10,240]],[[84,96],[62,120],[56,160],[62,200],[36,262]],34,1.3);
 at(90,88,.2,.38,()=>{KORT=112;profiel();KORT=0;const cap=[...cr([[40,-76],[18,-92],[-20,-108],[-66,-88],[-90,-40],[-84,20],[-52,54],[-28,46]]),...cr([[-28,46],[-20,24],[-24,-4],[-14,-34],[8,-58],[40,-76]])];F(P(cap,true),BLK);bundle([[42,-76],[14,-98],[-34,-108],[-76,-72],[-92,-20],[-66,40]],[[40,-74],[14,-60],[-10,-40],[-22,-14],[-26,8],[-34,40]],26,2.9,{full:1});
  for(let k=0;k<8;k++){const a=-2.9+k*.27;at(-18+Math.cos(a)*76,-30+Math.sin(a)*76,a+1.57,2.1,()=>aar(5))}dot(-30,20,17,BLK);ring(-30,20,15,3);dot(-30,20,7)});
 for(const d of[0,6,12])pearls([[70-d*.4,121+d],[84,129+d*1.2],[99+d*.3,119+d]],2.4-d*.05,.8,false,true);
 function aar(n){for(let j=0;j<n;j++)for(const s of[-1,1]){g.beginPath();g.ellipse(s*2.7,-j*4.7,2.6,4.4,s*.42,0,TAU);g.fillStyle=BLK;g.fill();g.beginPath();g.ellipse(s*2.7,-j*4.7,1.8,3.6,s*.42,0,TAU);g.fillStyle=INK;g.fill();ln(s*4,-j*4.7-3,s*8.5,-j*4.7-13,.7)}ln(0,-n*4.5,0,-n*4.5-13,.8)}
 // schoof in de arm
 for(let k=0;k<13;k++){const a=.05+k*.085,l=[78,92,84,100,88,104,90,98,84,94,80,86,74][k],X=112+Math.sin(a)*l,Y=214-Math.cos(a)*l;ln(108,226,X,Y,2.6,BLK);ln(108,226,X,Y,1.2);at(X,Y,a+.1,.95,()=>aar(5));ln(108,226,78+k*2.4,262+(k%3)*4,2.6,BLK);ln(108,226,78+k*2.4,262+(k%3)*4,1.2)}
 const arm=[...cr([[98,132],[118,160],[124,196],[134,214]]),...cr([[134,214],[126,232],[112,226],[100,180]])];S(P(arm,true),4,BLK);fillPat(arm,'schub',9,.9);S(P(arm,true),1.4);
 pearls([[137,211],[130,224],[122,235]],2.4,.8,false,true);
 for(let i=0;i<4;i++)vinger([[126-i,224+i*3],[116-i,226+i*4],[104,224+i*5],[97+i*2,217+i*5]],5,2.8);
 vinger([[132,216],[146,214],[156,220]],5.4,3,false);vinger([[133,221],[146,221],[157,226]],5.4,3,false);
 // korenveld vooraan
 for(let k=0;k<17;k++){const x=6+k*15.2+rr(-3,3),h=rr(40,84)+(k>11?46:0)+(k<2?30:0),b=rr(-8,8);if(k>3&&k<9&&h>58)continue;ln(x,364,x+b,364-h,3.4,BLK);taper([[x,364],[x+b*.3,364-h*.5],[x+b,364-h]],s=>1.8-s*.6);at(x+b,364-h,b*.03,1.12,()=>aar(5))}
};
