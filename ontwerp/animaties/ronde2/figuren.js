// Getekende mensen in de lijn van het bord. Ze hangen niet aan de speelkaarten, dus een nieuw kaartbeeld breekt niets.
const HUID=['#f0c79a','#d99f6c','#a86c42','#f6d9bd'];
const spiegel=f=>{c.save();c.scale(-1,1);f();c.restore()};
const plooi=(...d)=>d.forEach(q=>inkt(q,null,3.6,'rgba(24,18,30,.55)'));
// oude reiziger met kap en baard, kijkt naar rechts; hand op (178,-116)
const monnikT=(t,loop=0)=>{const s=loop?Math.sin(t*5)*10:0,w=golf(t,.3)*5;
 lijn(`M118-250L${134+s*.4} 305`,'#7a5230',11,8);
 inkt(`M${-60+s} 292q36-12 62 14h-70ZM${40-s} 292q36-12 62 14h-70Z`,'#5a3a29',7);
 inkt(vloei([[-168+w,300],[-130,120],[-108,-20],[-92,-150],[-30,-232],[50,-226],[88,-150],[100,-20],[112,120],[138,296],[60,312],[-60,312]]),'#4a5480',9);
 c.save();c.clip(vloei([[-168+w,300],[-130,120],[-108,-20],[-92,-150],[-30,-232],[50,-226],[88,-150],[100,-20],[112,120],[138,296],[60,312],[-60,312]]));c.fillStyle='rgba(20,18,58,.38)';c.fill(new Path2D('M-190 330Q-110 90-96-160L-20-230Q-60 40-60 330Z'));c.fillStyle='rgba(255,206,120,.3)';c.fill(new Path2D('M150 330Q118 60 84-150L62-190Q74 60 86 330Z'));c.restore();
 plooi('M-40-80Q-60 120-84 296','M10-60Q8 120-6 304','M56-40Q66 140 78 300','M-86 20Q-100 170-128 290');
 inkt('M-98 10Q0 44 102 6L104 30Q0 70-102 36Z','#8a5a33',6);inkt('M22 36Q30 90 18 128M36 36Q50 80 46 118',null,8);inkt('M22 36Q30 90 18 128M36 36Q50 80 46 118',null,3.4,'#d8c39a');
 // gezicht
 inkt('M46-292Q98-294 102-252L122-226Q122-216 104-214Q104-190 78-182Q50-184 42-214Z',HUID[0],7);inkt('M84-256q10-4 18 1',null,6,'#e8e4dc');cirkel(94,-243,3.6,INK,0);plooi('M70-232q8 8 4 18');
 inkt(vloei([[60,-214],[84,-206],[104,-206],[112,-190],[104,-120],[78+w,-54],[58,-110],[44,-170]]),'#eceae4',7);plooi('M78-196Q92-140 80-86','M62-190Q74-140 74-100');
 inkt(vloei([[-62,-150],[-92,-236],[-40,-322],[44,-336],[100,-300],[112,-262],[84,-286],[52,-270],[44,-214],[60,-160],[0,-128]]),'#5c679a',9);plooi('M-50-190Q-62-270 0-302','M-14-160Q-10-240 30-286');
 // arm met de lantaarn
 inkt(vloei([[-30,-140],[40,-150],[120,-138],[168,-130],[160,-78],[112,-44],[60,-52],[-10,-70]]),'#5c679a',8);plooi('M60-120Q100-110 150-112','M70-84Q100-84 128-92');inkt('M154-134Q182-142 192-124Q194-104 176-98L154-96Z',HUID[0],6.5);plooi('M170-122h18M170-112h18')};
// koning of koningin, kijkt naar rechts, hand op (232,40)
const vorstT=(t,{k='#b3202e',d='#6e1218',vr=0,huid=HUID[0],haar='#5a3424'}={})=>{const w=golf(t,.35,vr)*6;
 const M=vloei([[-190+w,430],[-150,240],[-104,40],[-86,-80],[-30,-128],[40,-122],[74,-60],[84,60],[96,240],[120,430]]);
 inkt(M,k,9);c.save();c.clip(M);c.fillStyle=d;c.fill(new Path2D('M-230 460Q-130 160-90-90L-30-130Q-90 160-100 460Z'));c.fillStyle='rgba(255,220,150,.22)';c.fill(new Path2D('M130 460Q98 160 70-70L52-100Q62 160 76 460Z'));for(let i=0;i<16;i++)met(()=>{c.fillStyle=GOUD;c.fill(sterP(11,4,.4))},-90+(i%4)*52+(i>>2)%2*24,20+(i>>2)*104);c.restore();
 inkt(`M-190 400Q-40 446 118 402L122 434Q-30 480-196 432Z`,BOT,7);for(let i=0;i<9;i++)inkt(`M${-170+i*33} ${420+Math.sin(i/8*PI)*16}l4 11`,null,7);
 plooi('M-36 0Q-56 200-70 410','M20 10Q26 200 30 416');inkt('M-84 66Q0 96 84 60L86 84Q0 122-88 92Z',GOUD,6);cirkel(2,93,14,'#234a86',5);
 // hoofd
 if(vr)inkt(vloei([[-40,-250],[14,-272],[30,-230],[-10,-150],[-30,-60],[-52,60+w],[-92,70+w],[-86,-60],[-70,-180]]),haar,7);
 inkt('M-30-100V-160H26V-108Q0-84-30-100Z',huid,6);
 inkt('M-36-150Q-56-248 8-258Q58-256 60-212L78-184Q78-174 60-172Q60-146 38-138Q6-128-36-150Z',huid,7);
 if(vr){inkt('M58-166q-14 4-18-2q8-7 18-5Z','#c2182b',3);inkt('M34-206q10-8 20-2',null,5);inkt('M54-207l8-5',null,3.4);c.fillStyle='rgba(226,90,90,.4)';c.beginPath();c.arc(28,-180,12,0,TAU);c.fill();inkt(vloei([[-40,-240],[20,-268],[56,-246],[30,-238],[6,-214],[-8,-180],[-34,-170]]),haar,6)}
 else{inkt(vloei([[-34,-180],[-8,-186],[4,-166],[40,-168],[62,-160],[60,-120],[30,-86],[-10,-106],[-38,-140]]),haar,7);plooi('M10-150Q20-124 30-104','M34-150Q40-130 40-112');cirkel(46,-204,4.4,INK,0);inkt('M34-220q12-6 24 0',null,6,haar);inkt(vloei([[-44,-170],[-52,-232],[0,-266],[50,-246],[14,-232],[-8,-206],[-12,-176]]),haar,6)}
 met(()=>kroonT(.44),6,-272,1,-.05);
 inkt('M-60-116Q0-74 60-112L74-84Q0-38-78-86Z',BOT,7);for(let i=0;i<5;i++)inkt(`M${-48+i*24} ${-86+Math.sin(i/4*PI)*16}l3 10`,null,6);
 // arm naar de ander
 inkt(vloei([[-30,-60],[40,-70],[120,-30],[196,8],[196,64],[150,92],[84,72],[-20,20]]),k,8);inkt('M188 2L206 10V66L186 72Z',GOUD,6);plooi('M40-20Q100 10 160 30','M30 10Q80 40 130 56');
 inkt('M204 18Q232 12 246 30Q252 50 236 62L204 60Z',huid,6.5);plooi('M226 34h18M224 46h20')};
// het rad, met een kroon erop; hoek = stand van de spaken
const radT=(R,hoek,t)=>{gloed(0,0,R*1.6,'#8fe8ea',.25);cirkel(R*.05,R*.09,R*1.02,'rgba(8,10,24,.5)',0);cirkel(0,0,R,'#c98a1e',R*.035);cirkel(0,0,R*.8,'#0f3a48',R*.03);const g=c.createRadialGradient(0,0,4,0,0,R*.78);g.addColorStop(0,'#2aa0a8');g.addColorStop(1,'#0f3a48');c.fillStyle=g;c.beginPath();c.arc(0,0,R*.785,0,TAU);c.fill();c.save();c.rotate(hoek);
 for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);inkt(veelh([[R*.1,-R*.06],[R*.79,-R*.04],[R*.79,R*.04],[R*.1,R*.06]]),'#e2a52b',R*.022);inkt(`M${R*.2} ${R*.012}H${R*.76}`,null,R*.012,'#8a5a14');met(()=>inkt('M0-20C11-5 16 3 16 11A16 16 0 0 1-16 11C-16 3-11-5 0-20Z',i%2?'#c2182b':MANA,4.5),R*.9,0,R*.0045,PI/2);c.restore();c.save();c.rotate(i*PI/4+PI/8);inkt(`M${R*.83} 0H${R*.97}`,null,R*.016);c.restore()}c.restore();
 cirkel(0,0,R*.17,GOUD,R*.026);met(()=>inkt(sterP(R*.12,8,.45),BOT,R*.014),0,0,1,-hoek*.5);inkt((()=>{const p=new Path2D;p.arc(0,0,R*.9,PI*1.08,PI*1.42);return p})(),null,R*.035,'rgba(255,244,200,.7)');met(()=>kroonT(.0042*R),0,-R*1.2)};
// grote hand uit de lucht die iets vasthoudt, komt van links
const handT=()=>{inkt(vloei([[-900,-1500],[-640,-1560],[-300,-660],[-170,-370],[-70,-130],[-110,-60],[-190,-70],[-300,-240],[-520,-720]]),'#4c7a3a',11);plooi('M-560-1000Q-280-300-150-110','M-440-1000Q-200-340-110-140');inkt('M-200-96L-60-166L-42-124L-184-48Z',GOUD,9);
 inkt(vloei([[-176,-64],[-60,-116],[-4,-60],[0,10],[-40,64],[-120,60],[-176,10]]),HUID[0],9);for(let i=0;i<4;i++)inkt(rrect(-66+i*6,-6+i*27,150-i*13,32,16),HUID[0],8);plooi('M28 4h16M28 31h14M26 58h12');inkt(vloei([[-90,-84],[-34,-110],[30,-86],[70,-52],[52,-30],[8,-44],[-50,-44]]),HUID[0],8);inkt('M44-54q14 4 18 12',null,4)};

// achterkant van een kaart, zodat je niet ziet wat een ander trekt
B.rug=(()=>{const d=document.createElement('canvas');d.width=350;d.height=600;const oud=c;c=d.getContext('2d');c.fillStyle='#16275a';c.fillRect(0,0,350,600);inkt(rrect(18,18,314,564,14),null,5,GOUD);inkt(rrect(30,30,290,540,8),null,2,GOUD);for(let i=0;i<40;i++)met(()=>{c.fillStyle='#e8d9a0';c.fill(sterP(4+h(i)*5,4,.35))},44+h(i,1)*262,44+h(i,2)*512);met(()=>{for(let i=0;i<16;i++){c.rotate(TAU/16);inkt(i%2?'M-9-62L0-104L9-62Z':'M-9-62Q6-84-4-112Q18-88 9-62Z',GOUD,4)}cirkel(0,0,62,GOUD,6);cirkel(0,0,40,'#16275a',4);inkt(sterP(30,8,.45),BOT,3)},175,300);c=oud;return d})();
// ridder van voren, handen om een zwaard op hoogte hy (0 = borst, -260 = boven het hoofd)
const heerT=(t,hy,zw=1)=>{const w=golf(t,.4)*12;
 inkt(vloei([[-150,-150],[-290+w,120],[-380+w,470],[-190,440],[0,490],[190,440],[380+w,470],[290+w,120],[150,-150]]),'#a01a28',11);plooi('M-190 0Q-270 220-300 420','M190 0Q270 220 300 420','M-150 60Q-200 260-210 410','M150 60Q200 260 210 410');
 inkt('M-130 470L-104 170H104L130 470Z','#6d6b80',10);plooi('M0 180V460','M-62 190L-76 460','M62 190L76 460');
 inkt('M-150-110Q-170 60-104 200Q0 236 104 200Q170 60 150-110Q80-160 0-160T-150-110Z','#a8a6b6',11);inkt('M0-150Q22 30 0 214Q80 226 104 200Q170 60 150-110Q80-156 0-150Z','#84829a',0);inkt('M-150-110Q-170 60-104 200Q0 236 104 200Q170 60 150-110Q80-160 0-160T-150-110Z',null,10);inkt('M-116 160Q0 206 116 160L110 196Q0 238-110 196Z',GOUD,7);
 met(()=>inkt('M-34-40L-42 24L-14 6L0 44L14 6L42 24L34-40Q0-26-34-40Z',GOUD,7),0,40,1.1);
 // hoofd
 inkt('M-34-150V-196H34V-150Q0-126-34-150Z',HUID[1],7);inkt('M-52-210Q-60-306 0-310Q60-306 52-210Q44-160 0-154Q-44-160-52-210Z',HUID[1],8);
 inkt('M-54-226Q-52-140 0-118Q52-140 54-226Q34-200 22-206Q0-216-22-206Q-34-200-54-226Z','#5a3424',8);inkt('M-13-190Q0-184 13-190',null,6);plooi('M-20-176Q-12-150-4-138','M20-176Q12-150 4-138');
 for(const z of [-1,1]){const e=new Path2D;e.ellipse(z*21,-240,11,7,0,0,TAU);inkt(e,'#fff',4);cirkel(z*21,-239,4.6,INK,0);lijn(`M${z*8}-252L${z*36}-262`,'#5a3424',7,4)}inkt('M0-242Q-10-222-5-216Q2-212 8-217',null,4.5);
 met(()=>kroonT(.6),0,-312);
 // zwaard met de punt naar beneden
 const zy=hy;met(()=>{inkt('M-24 0L-20 400L0 448L20 400L24 0Z','#e4e9f2',9);inkt('M2 0V430L20 400L24 0Z','#aeb6cc',0);inkt('M0 10V390',null,5,'#8a92aa');inkt('M-24 0L-20 400L0 448L20 400L24 0Z',null,8);inkt('M-108-16Q0-34 108-16L104 14Q0-4-104 14Z',GOUD,8);inkt(rrect(-14,-104,28,90,8),'#6e1218',7);for(let i=0;i<4;i++)inkt(`M-13 ${-36-i*18}l26-9`,null,4);cirkel(0,-120,22,GOUD,8);cirkel(0,-120,9,'#c2182b',4)},0,zy);
 for(const z of [-1,1]){const ex=z*mix(208,176,P(hy,-280,0)),ey=mix(-190,30,P(hy,-280,40));const p=vloei([[z*150,-104],[ex,ey],[z*24,zy-54]],false);inkt(p,null,82);inkt(p,null,62,'#a8a6b6');inkt(p,null,8,'#d9d7e4');cirkel(ex*.86,mix(-104,ey,.72),30,'#c9c7d6',7);inkt(`M${z*104}-140Q${z*160}-178 ${z*206}-104Q${z*196}-52 ${z*132}-60Q${z*98}-90 ${z*104}-140Z`,'#c9c7d6',9);inkt(rrect(z*13-24,zy-(z<0?84:54),48,32,13),'#d9d7e4',7)}};
