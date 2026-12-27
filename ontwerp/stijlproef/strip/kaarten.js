(function(){
const B=window.BORD,L='#6B0F2E';
const p=(d,f,k='l')=>`<path class="${k}" fill="${f}" d="${d}"/>`;
const c=(x,y,r,f,k='l')=>`<circle class="${k}" cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const at=(x,y,s,q)=>`<g transform="translate(${x} ${y}) scale(${s})">${q}</g>`;
const svg=(w,h,q)=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${q}</svg>`;
const wolk=(x,y,s,f='#FFF8E1',g='#F3D9BE')=>at(x,y,s,p('M-60 0C-58 -14 -40 -16 -36 -12C-34 -30 -12 -36 -4 -24C4 -42 32 -38 32 -18C44 -24 56 -14 54 -6Q66 -6 72 0Z',f)+p('M-10 0C-8 -10 6 -14 14 -8C20 -20 32 -18 32 -18C44 -24 56 -14 54 -6Q66 -6 72 0Z',g,'n'));
// figuur met kap, op de rug gezien. f licht, g donker
const fig=(x,y,s,f,g,sl=1)=>at(x,y,s,(sl?p(`M-2 0L38 -5L46 -2L8 3Z`,sl===1?'#C24A1E':sl,'n'):'')+p('M-9 1L-6 -24Q-8 -39 0 -41Q8 -39 6 -24L10 1Q0 4 -9 1Z',f)+p('M1 2L2 -22Q5 -30 1 -40Q8 -38 6 -24L10 1Q5 3 1 2Z',g,'n')+p('M-6 -24Q0 -20 6 -24',"none"));

// ---------- De bom: een bol zo groot als een wijk, met een lont tot bij je voeten ----------
function bom(){
 const w={z:'#FFE04A',o:'#D98A2B',t:'#FFF3A6'},n={z:'#F2B93A',o:'#A8552B',t:'#FFE04A'};
 let s=`<rect width="420" height="360" fill="#FF6F7D"/>`+c(66,74,34,'#FFE9B8')+wolk(350,66,.8,'#FFD0C4','#FFA79F')+wolk(28,128,.55,'#FFD0C4','#FFA79F');
 // achterstad
 const blok=(x,y,b,d,h,q,ex='')=>at(x,y,1,B.doos(-b,-d,b,d,-60,h,q)+ex);
 const ram=(x,y,b,d,h)=>{let o='';for(let i=0;i<3;i++)o+=B.bogZ(-b+(i+.5)*b*2/3,d,b*.28,h-24,17,L,'n');return o};
 for(const [x,y,b,h] of [[30,196,20,34],[76,178,15,62],[116,186,16,30],[330,176,16,52],[372,192,18,28],[408,206,16,60]])s+=blok(x,y,b,b,h,n,ram(x,y,b,b,h));
 s+=at(76,178,1,B.koepel(0,0,15,62,20,{z:'#23B5A8',o:'#11736F'}))+at(330,176,1,B.piramide(-17,-17,17,17,52,30,{z:'#23B5A8',o:'#11736F'}));
 // harde schaduw van de bol over de stad
 s+=p('M0 214L120 196L420 214V360H0Z','#FFE04A','n')+p('M232 262C330 250 420 232 420 214V282L300 290Z','#D98A2B','n');
 // de bol
 const X=222,Y=150,R=106;
 s+=c(X,Y,R,'#2E3FA8')+p(`M${X-R*.94} ${Y-R*.34}A${R} ${R} 0 0 1 ${X+R*.3} ${Y-R*.954}A${R*1.15} ${R*1.15} 0 0 0 ${X-R*.62} ${Y+R*.784}A${R} ${R} 0 0 1 ${X-R*.94} ${Y-R*.34}Z`,'#5D86F0','n')+p(`M${X+R*.8} ${Y-R*.6}A${R} ${R} 0 0 1 ${X-R*.1} ${Y+R*.995}A${R*1.2} ${R*1.2} 0 0 0 ${X+R*.8} ${Y-R*.6}Z`,'#1C2370','n')+c(X,Y,R,'none');
 // gordel van de bol
 s+=`<path class="l" fill="none" d="M${X-R} ${Y+4}C${X-70} ${Y+42} ${X+70} ${Y+42} ${X+R} ${Y+4}M${X-R+1} ${Y-10}C${X-70} ${Y+26} ${X+70} ${Y+26} ${X+R-1} ${Y-10}"/>`;
 for(let i=0;i<9;i++){const t=-.8+i*.2;s+=c((X+t*R*.98).toFixed(1),(Y+27*(1-t*t)+1).toFixed(1),3.1,'#FFE04A')}
 s+=p(`M${X-19} ${Y-R+4}V${Y-R-13}Q${X} ${Y-R-7} ${X+19} ${Y-R-13}V${Y-R+4}Q${X} ${Y-R+11} ${X-19} ${Y-R+4}Z`,'#E8364F')+`<ellipse class="l" cx="${X}" cy="${Y-R-13}" rx="19" ry="5.5" fill="#FFB2A6"/>`;
 // stad ervoor: reikt niet eens tot de helft
 const voor=[[16,268,20,44],[60,256,15,30],[98,270,17,52],[142,268,14,26],[178,280,15,38],[222,274,16,20],[262,286,15,42],[304,274,16,28],[346,278,18,56],[392,268,19,34]];
 for(const [x,y,b,h] of voor)s+=blok(x,y,b,b,h,w,ram(x,y,b,b,h));
 s+=at(98,270,1,B.koepel(0,0,17,52,22,{z:'#23B5A8',o:'#11736F'})+B.mast(0,0,73,9))+at(262,286,1,B.piramide(-16,-16,16,16,42,28,{z:'#23B5A8',o:'#11736F'}))+at(346,278,1,B.koepel(0,0,18,56,22,{z:'#23B5A8',o:'#11736F'})+B.mast(0,0,77,9));
 // terras vooraan
 s+=p('M0 312L420 286V360H0Z','#FF9A3D')+p('M0 312L420 286V295L0 321Z','#FFD08A')+p('M250 318L420 304V322L300 334Z','#E4602C','n');
 // lont
 const lont=`M${X} ${Y-R-14}C${X+4} 4 ${X+64} 8 ${X+92} 58S${X+112} 178 348 218S292 236 262 246S214 262 222 262S176 268 178 250S108 214 98 204S60 216 60 232S10 226 16 236S-14 330 44 326S96 338 122 325`;
 const lt=`M${X} ${Y-R-14}C${X+2} 6 ${X+74} 4 ${X+104} 66C${X+122} 104 ${X+128} 160 346 200C352 226 300 222 300 248C296 268 262 226 222 254C200 272 186 236 142 246C120 250 122 200 98 196C76 194 80 226 60 228C44 232 30 214 14 226C-10 246 2 280 26 284C52 288 88 282 80 312`;
 s+=`<path d="${lt}" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="${lt}" fill="none" stroke="#FFF8E1" stroke-width="4.6" stroke-linecap="round"/><path d="${lt}" fill="none" stroke="#E8364F" stroke-width="4.6" stroke-dasharray="3 10"/>`;
 s+=p('M44 351L150 336L172 343L60 356Z','#E4602C','n')+fig(48,350,1.35,'#23B5A8','#11736F',0)+p('M53 318L72 315L73 321L54 327Z','#23B5A8');
 // vonk
 let v='';for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?6:(i%4?12:19);v+=(i?'L':'M')+(80+r*Math.cos(a)).toFixed(1)+' '+(316+r*Math.sin(a)).toFixed(1)}
 s+=p(v+'Z','#fff')+c(80,316,4.5,'#FFE04A');
 return svg(420,360,s).replace('xMidYMid','xMinYMid')}

// ---------- Kolonisten: een loper met een stad op zijn rug ----------
function kolonisten(){
 let s='<rect width="240" height="360" fill="#7FDDF0"/>'+c(182,84,38,'#FFF3A6')+wolk(40,112,.6);
 s+=p('M0 226Q60 196 120 214T240 200V360H0Z','#FFB08A')+p('M150 212Q190 208 240 200V232Q190 226 150 212Z','#F07A5C','n');
 const been=(d,f)=>p(d,f);
 s+=been('M84 172L70 214L82 262H92L82 214L98 176Z','#8C2A5C')+been('M176 170L192 212L180 252H190L204 212L190 168Z','#8C2A5C');
 // romp
 s+=p('M52 172C54 142 90 134 130 134C176 134 206 146 206 166C206 186 176 196 130 194C92 194 60 192 52 172Z','#FF6F9C')+p('M56 180C90 184 160 182 206 164C208 186 176 196 130 194C96 194 66 192 56 180Z','#C2306C','n');
 // hals en kop
 s+=p('M62 160C44 158 38 176 32 196C28 206 16 206 12 214C10 222 22 226 32 222C46 216 50 196 64 186Z','#FF6F9C')+p('M12 214C10 222 22 226 32 222C46 216 50 196 64 186L62 180C48 190 42 210 30 213C24 215 18 213 12 214Z','#C2306C','n')+c(25,211,1.8,'#fff');
 s+=been('M110 182L98 232L112 292H124L111 232L128 186Z','#FF6F9C')+p('M117 190L104 232L118 292H124L111 232L128 186Z','#C2306C','n')+been('M158 184L172 230L156 284H168L184 230L176 180Z','#FF6F9C')+p('M168 182L178 230L162 284H168L184 230L176 180Z','#C2306C','n');
 // dek en stad
 s+=p('M78 140L176 136L190 150Q130 160 68 152Z','#FFF8E1')+p('M68 152Q130 160 190 150V158Q130 168 68 160Z','#F0B24A');
 s+=at(104,140,1.05,B.stad(0,0,0,'b'))+at(152,136,1.15,B.stad(0,0,0,'r'))+at(128,150,.9,B.stad(0,0,0,'b'));
 // duin vooraan en stoet
 s+=p('M0 280Q70 244 140 272T240 256V360H0Z','#FF8A5C')+p('M0 280Q70 244 140 272Q80 264 0 306Z','#FFC79E','n')+p('M0 280Q70 244 140 272T240 256','none');
 for(const [x,y,k] of [[24,274,.56],[46,269,.58],[70,267,.56],[200,272,.62],[222,269,.58]])s+=fig(x,y,k,'#FFF8E1','#E9A98A','#D9532F');
 s+=fig(148,276,.74,'#2F74DE','#17348F','#D9532F')+`<path class="l" fill="none" d="M158 277V232"/>`+p('M158 233L178 239L158 246Z','#FFE04A');
 return svg(240,360,s)}

// ---------- Opmars: een trap die te groot is voor mensen ----------
function opmars(){
 let s='<rect width="240" height="360" fill="#FFE04A"/>';
 // poortgebouw
 s+=p('M0 0H240V150H0Z','#2FBFB0','n')+c(56,66,20,'#FFF8E1')+p('M96 0H240V170H96Z','#FF8A4A')+p('M206 0H240V190H206Z','#C2402C');
 const boog=(x,y,w,h,f)=>p(`M${x-w} ${y}V${y-h}A${w} ${w} 0 0 1 ${x+w} ${y-h}V${y}Z`,f);
 s+=boog(152,170,44,66,'#FFD08A')+boog(152,170,35,64,'#8C1F4E')+boog(158,170,25,56,'#4C1140')+boog(162,170,14,46,'#FFF3A6');
 for(const x of [108,196])s+=p(`M${x-4} 34h8v62l-4 -6l-4 6z`,'#2F74DE');
 // een rechte trap
 s+=p('M0 149H240V360H0Z','#FF8A4A','n')+p('M196 170L240 186V360H240Z','#C2402C')+p('M108 170L0 206V360H-10Z','#23A396')+p('M0 206L108 170L70 232L0 268Z','#12766F','n')+p('M0 206L108 170','none');
 const n=8;let yy=170;for(let i=0;i<n;i++){const h=15+i*3.2,x=108-i*17,w=88+i*27,y=yy;yy+=h;
  s+=p(`M${x} ${y}H${x+w}V${y+h*.45}H${x}Z`,'#FFF3A6','n')+p(`M${x} ${y+h*.45}H${x+w}V${y+h}H${x}Z`,'#F2A63A','n')+p(`M${x} ${y}H${x+w}M${x} ${y+h*.45}H${x+w}M${x} ${y}V${y+h}M${x+w} ${y}V${y+h}`,'none');
  const k=.36+i*.075;for(let j=0;j<4;j++){const a=x+w*(.16+j*.225),b=y+h*.3;s+=p(`M${a} ${b-1}h${22*k}l${5*k} ${4*k}h${-24*k}z`,'#F2A63A','n');if(j===(i*3)%4)s+=`<path class="l" fill="none" d="M${a+9*k} ${b}V${b-66*k}"/>`+p(`M${a+9*k} ${b-66*k}l${24*k} ${6*k}l${-24*k} ${10*k}z`,'#E8364F');s+=fig(a,b,k,'#2F74DE','#17348F',0)}}
 return svg(240,360,s)}

// ---------- De Heer: mantel als een berg, twee zwaarden ----------
function heer(){
 let s='<rect width="240" height="360" fill="#5B2BB0"/>'+c(120,122,84,'#FF9A3D')+c(120,122,64,'#FFE04A');
 const zw=(q)=>`<g transform="translate(120 150) ${q}"><path class="l" fill="#FFF8E1" d="M50 4L55 -92L60 -106L65 -92L62 4Z"/><path class="n" fill="#9BD9EC" d="M60 -104L65 -92L62 4H57Z"/><path class="l" fill="#E8364F" d="M42 4H71V11H42Z"/><path class="l" fill="#8C1F4E" d="M53 11H60V30H53Z"/></g>`;
 s+=zw('rotate(9)')+zw('scale(-1 1) rotate(9)');
 // treden
 for(let i=0;i<4;i++){const y=254+i*24,w=104+i*14;s+=p(`M${120-w} ${y}H${120+w}V${y+7}H${120-w}Z`,'#FFB2C4')+p(`M${120-w} ${y+7}H${120+w}V${y+22}H${120-w}Z`,'#C2306C')}
 // mantel
 s+=p('M120 92C98 92 88 108 86 132L62 178L44 262L28 306L12 350Q66 338 92 350Q120 336 150 350Q180 338 228 350L212 306L196 262L178 178L154 132C152 108 142 92 120 92Z','#E8364F');
 s+=p('M120 92C142 92 152 108 154 132L178 178L196 262L212 306L228 350Q180 338 150 350L142 250L134 170Z','#A31B45','n')+p('M62 178L44 262L28 306L12 350Q40 343 62 343L74 250Z','#FF7A7A','n');
 s+=p('M120 92C98 92 88 108 86 132L62 178L44 262L28 306L12 350Q66 338 92 350Q120 336 150 350Q180 338 228 350L212 306L196 262L178 178L154 132C152 108 142 92 120 92Z','none')+p('M108 160L92 350M134 170L142 250L150 350M74 250L62 343M168 210L184 344','none');
 // armen, gezicht, kroon
 s+=p('M86 134L66 160L58 178L70 184L92 160Z','#FF7A7A')+p('M154 134L174 160L182 178L170 184L148 160Z','#A31B45')+p('M102 106Q120 94 138 106L134 132Q120 144 106 132Z','#4C1140')+p('M112 119h5M124 119h5','none')+`<path d="M111 119h6M123 119h6" stroke="#FFE04A" stroke-width="2.4"/>`;
 s+=p('M98 98L92 66L106 82L120 56L134 82L148 66L142 98Q120 90 98 98Z','#FFE04A')+p('M124 63L134 82L147 67L142 98Q134 94 126 93.500Z','#D98A2B','n')+p('M120 72l4 7l-4 7l-4 -7z','#E8364F');
 s+=p('M104 146L120 160L136 146L132 158L120 170L108 158Z','#FFE04A');
 for(const [x,y] of [[30,258],[210,258]])s+=fig(x,y,.62,'#FFE04A','#D98A2B',0);
 return svg(240,360,s)}

// ---------- Oogst: graan zo hoog als torens ----------
function oogst(){
 let s='<rect width="240" height="360" fill="#12A08F"/>'+c(56,74,30,'#FF8A6B')+wolk(196,150,.55,'#8FE0C4','#5CC4A8');
 s+=p('M0 236Q80 214 240 228V360H0Z','#0B6A66','n');
 const aar=(x,y0,y1,k,b)=>{const h=y1-y0,X=t=>x+b*t*t;let q=p(`M${x-3.5*k} ${y1}Q${x-3*k+b*.2} ${y0+h*.5} ${x+b-1.5*k} ${y0+70*k}L${x+b+1.5*k} ${y0+70*k}Q${x+4*k+b*.2} ${y0+h*.5} ${x+3.5*k} ${y1}Z`,'#FFE04A')+p(`M${x+.5} ${y1}Q${x+1*k+b*.2} ${y0+h*.5} ${x+b+.3*k} ${y0+70*k}L${x+b+1.5*k} ${y0+70*k}Q${x+4*k+b*.2} ${y0+h*.5} ${x+3.5*k} ${y1}Z`,'#D98A2B','n');
  const e=x+b;for(let i=5;i>=0;i--){const y=y0+18*k+i*13*k;q+=p(`M${e} ${y+15*k}C${e-20*k} ${y+8*k} ${e-17*k} ${y-8*k} ${e-11*k} ${y-14*k}C${e-4*k} ${y-6*k} ${e} ${y} ${e} ${y+15*k}Z`,'#FFF3A6')+p(`M${e} ${y+15*k}C${e+20*k} ${y+8*k} ${e+17*k} ${y-8*k} ${e+11*k} ${y-14*k}C${e+4*k} ${y-6*k} ${e} ${y} ${e} ${y+15*k}Z`,'#F2A63A')}
  return q+p(`M${e} ${y0+22*k}C${e-9*k} ${y0+8*k} ${e-5*k} ${y0-6*k} ${e} ${y0-14*k}C${e+5*k} ${y0-6*k} ${e+9*k} ${y0+8*k} ${e} ${y0+22*k}Z`,'#FFE04A')};
 s+=aar(106,92,250,.62,8)+aar(18,118,250,.6,-6)+aar(226,76,250,.66,6);
 s+=at(52,232,.95,B.stad(0,0,0,'n'));
 s+=p('M0 262Q110 236 240 256V360H0Z','#FFB347')+p('M86 262L240 254V276L120 280Z','#E4702C','n');
 s+=aar(172,66,290,1.12,14)+aar(62,96,300,.95,-8);
 // ladder met maaier
 s+=`<path class="l" fill="none" d="M146 290L178 176M155 293L187 179"/>`;for(let i=0;i<11;i++){const a=149+i*2.85,b=283-i*10.1;s+=`<path class="l" fill="none" d="M${a-1} ${b}l9 3"/>`}
 s+=fig(177,200,.62,'#E8364F','#A31B45',0)+`<path class="l" fill="none" d="M181 184L194 172"/>`+p('M194 172C206 170 214 158 210 146C207 158 200 164 192 168Z','#EAF7FF');
 s+=p('M0 318Q100 294 240 316V360H0Z','#FFD08A');
 // dragers met een aar
 s+=fig(90,276,.6,'#E8364F','#A31B45','#F2A63A')+fig(130,277,.6,'#E8364F','#A31B45','#F2A63A');
 s+=`<g transform="translate(66 247) rotate(91) scale(.62)">${aar(0,-150,12,1,0)}</g>`;
 return svg(240,360,s)}

window.KAARTEN=[
 {n:'De bom',k:1,t:'Na de beurt van de eigenaar gaat hier alles dood op 1 leger na.',a:bom},
 {n:'Kolonisten',k:1,t:'Bouw een stad en plaats er 2 legers.',a:kolonisten},
 {n:'Opmars',k:0,t:'Plaats 3 legers en verplaats met 10 beweging.',a:opmars},
 {n:'De Heer',k:1,t:'Val 2 keer achter elkaar aan.',a:heer},
 {n:'Oogst',k:0,t:'Plaats 1 leger op elke boerderij die je hebt.',a:oogst}];
window.WOLK=wolk;window.FIG=fig;
})();
