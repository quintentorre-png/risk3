/* GEVECHT · (goedgekeurd door Q, 1-1-2027). S.g = {p, v, van, naar, n, worp, st, wacht, ...}; kant 0 is de aanvaller, 1 de verdediger (v = -1: barbaren).
   Een steen per leger, hooguit 5, raak op 5 en 6. Elke schutterstoren of woestijn maakt raak 1 makkelijker voor de aanvaller; een 1 is altijd mis.
   Elke vesting haalt 1 steen weg bij de aanvaller en geeft de verdediger er 1. Een hoofdstad telt als 1 vesting, De Middenstad als 2.
   Momenten: voor de eerste worp en na elke worp, eerst de aanvaller, dan de verdediger, ieder hooguit 1 kaart. Wie geraakt is (g.wacht) valt pas na die momenten.
   g.tor = [torens extra door De Heer, per kant]; g.heer = hetzelfde als getal voor het scherm (1 = aanvaller, 2 = verdediger, 3 = allebei). */
const stenenA=(n,V,mx=REGELS.stenenMax)=>Math.max(1,Math.min(n,mx)-V),stenenV=(n,V)=>Math.min(n,REGELS.stenenMax)+V,raakVanaf=t=>Math.max(2,REGELS.raak-t);
const torensA=(S,g)=>heeft(S,g.van,'toren')+(g.tor?g.tor[0]:0);
/* hooguit zoveel stenen gooit p als hij aanvalt: De Horde meer dan een ander */
const maxStenen=(S,p)=>factieVan(S,p)?.stenen||REGELS.stenenMax;
const raakNu=S=>[raakVanaf(torensA(S,S.g)),raakVanaf(S.g.tor[1])]; // vanaf welk cijfer raakt [de aanvaller, de verdediger] nu
const aantalStenen=S=>{const g=S.g,V=heeft(S,g.naar,'vest');return [stenenA(g.n,V,maxStenen(S,g.p)),stenenV(S.a[g.naar],V)]};
/* [kans dat de aanvaller wint, hoeveel legers er dan gemiddeld over zijn]: a tegen v legers, t torens bij de aanvaller, V vestingen bij de verdediger, tv torens bij de verdediger */
const memo={},verdeling=(n,k)=>{let r=[1];for(let i=0;i<n;i++){const q=Array(r.length+1).fill(0);r.forEach((x,j)=>{q[j]+=x*(1-k);q[j+1]+=x*k});r=q}return r};
const kans=(a,v,t=0,V=0,tv=0,mx=REGELS.stenenMax)=>{if(v<=0)return a>0?[1,a]:[0,0];if(a<=0)return [0,0];if(a>30||v>30){const k=30/Math.max(a,v);a=Math.max(1,Math.round(a*k));v=Math.max(1,Math.round(v*k))}
 const s=a+','+v+','+t+','+V+','+tv+','+mx;if(memo[s])return memo[s];const x=verdeling(stenenA(a,V,mx),(7-raakVanaf(t))/6),y=verdeling(stenenV(v,V),(7-raakVanaf(tv))/6),nul=1-x[0]*y[0];let p=0,r=0;
 x.forEach((q,i)=>y.forEach((w,j)=>{if(!i&&!j)return;const [e,o]=kans(a-j,v-i,t,V,tv,mx),z=q*w/nul;p+=z*e;r+=z*e*o}));return memo[s]=[p,p?r/p:0]};
const kansNu=S=>{const g=S.g;return kans(g.n-g.wacht[0],S.a[g.naar]-g.wacht[1],torensA(S,g),heeft(S,g.naar,'vest'),g.tor[1],maxStenen(S,g.p))};
/* en als je nog moet kiezen: van gebied i naar gebied j, heer = De Heer erbij. In een vulkaan verbrandt eerst een derde */
const kansOp=(S,i,j,heer=0)=>kans(isVulk(j)?Math.round(S.a[i]*2/3):S.a[i],S.a[j],heeft(S,i,'toren')+heer+doorMuur(S,S.o[i],i,j),heeft(S,j,'vest'),0,maxStenen(S,S.o[i]));

const beginAanval=(S,v,a)=>{const p=v.p,f=a.naar,n=S.a[a.van],q=S.o[f];eis(S.o[a.van]===p&&n>0&&doelen(S,p,a.van,v.doel).includes(f),'aanvallen');
 if(S.a[f])meld(S,p,`valt ${naam(f)} aan van ${q>=0?PN[q]:'de barbaren'} met ${legers(n)}`);
 S.a[a.van]=0;const door=doorVuur(S,p,f,n),muurtor=doorMuur(S,p,a.van,f),tor=[(v.heer?1:0)+muurtor,0];
 S.g={p,v:q,van:a.van,naar:f,n:door,n0:n,v0:S.a[f],worp:0,tor,heer:v.heer?1:0,...(muurtor?{door:1}:{}),wacht:[0,0],...(v.sloop?{sloop:v.sloop}:{}),verlies:[n-door,0],red:[0,0],niets:[0,0],tel:[0,0],st:null,raak:null,dood:null};
 if(!door||!S.a[f]){doe(S,{d:'slot'});return}
 doe(S,{d:'moment',w:0},{d:'moment',w:1},{d:'gooi'})};

/* lopen in een gevecht: 10 beweging door je eigen land, of vrij met De Opmars. Wie geraakt is telt niet meer mee */
const metGevecht=(S,w,f)=>{const g=S.g,oud=S.a[g.van];if(w)S.a[g.naar]-=g.wacht[1];else S.a[g.van]=oud+g.n-g.wacht[0];const u=f();if(w)S.a[g.naar]+=g.wacht[1];else S.a[g.van]=oud;return u};
const gevechtVraag=(S,w,vrij)=>({p:w?S.g.v:S.g.p,over:vrij?999:REGELS.loop,vrij:vrij?1:0,nieuw:1,strijd:w?S.g.naar:S.g.van});
const gevechtLoopt=(S,w,vrij)=>metGevecht(S,w,()=>{const v=gevechtVraag(S,w,vrij);return kanLopen(S,v.p,v)});
/* wat kun je met deze kaart op dit moment? Een lijst van 'red', 'loop' en 'effect' */
const gevechtKan=(S,w,c)=>{const g=S.g,l=[],staat=(w?S.a[g.naar]:g.n)-g.wacht[w],los=staat>0&&gevechtLoopt(S,w,0);
 if(!isKlein(c)&&({14:()=>w&&!g.worp&&!isSpuwer(S,g.p),10:()=>!isSpuwer(S,w?g.v:g.p),5:()=>1,9:()=>staat>0&&gevechtLoopt(S,w,1)}[c]?.()))l.push('effect');
 if(g.wacht[w]>0)l.push('red');if(los)l.push('loop');return l};
const momentKaarten=(S,w)=>{const p=w?S.g.v:S.g.p;return p<0?[]:[...new Set([...S.hand[p],...S.klein[p]])].filter(c=>gevechtKan(S,w,c).length)};
const sterf=(S,w)=>{const g=S.g,k=Math.min(g.wacht[w],w?S.a[g.naar]:g.n);g.wacht[w]=0;if(w)S.a[g.naar]-=k;else g.n-=k;g.verlies[w]+=k;return k};
const terugNaar=(S,t)=>{const g=S.g;S.a[g.van]+=g.n;S.g=null;meld(S,g.p,t);verlaat(S,g.van)};

/* De Horde groeit van elke verovering, ook van een leeg gebied (FACTIE.horde.winst), en met De Sloopmeester gaan de steden daar meteen kapot voor legers */
const hordeWint=(S,g)=>{const p=g.p,f=g.naar,H=isHorde(S,p)&&FACTIE.horde;if(H&&H.winst){S.a[f]+=H.winst;meld(S,p,`krijgt er in ${naam(f)} ${legers(H.winst)} bij`)}
 const c=S.c[f].length;if(g.sloop&&c){S.c[f]=[];S.a[f]+=c*g.sloop;meld(S,p,`vernietigt ${stedenT(c)} in ${naam(f)} en krijgt ${legers(c*g.sloop)}`)}};

Object.assign(STAP,{
 moment(S,{w}){const g=S.g;if(!g)return;const p=w?g.v:g.p;if(p<0||g.niets[w]||w&&g.stop&&!g.wacht[1])return;if(!momentKaarten(S,w).length&&(w||!g.worp))return;vraag(S,{t:'moment',p,w,stop:!w&&g.worp>0?1:0})},
 gooi(S){const g=S.g;if(!g)return;if(S.a[g.naar]<=0||g.n<=0){doe(S,{d:'slot'});return}
  g.vorig=g.st?{st:g.st,vanaf:g.vanaf,raak:g.raak,dood:g.dood}:null;g.worp++;S.worpen++;g.dood=null;g.red=[0,0];g.vanaf=raakNu(S);g.st=aantalStenen(S).map(k=>Array.from({length:k},()=>d6(S)));g.raak=g.st.map((l,w)=>l.filter(x=>x>=g.vanaf[w]).length);
  g.wacht=[Math.min(g.n,g.raak[1]),Math.min(S.a[g.naar],g.raak[0])];doe(S,{d:'moment',w:0},{d:'moment',w:1},{d:'doden'})},
 doden(S){const g=S.g;if(!g)return;g.dood=[sterf(S,0),sterf(S,1)];vraag(S,{t:'zien',p:g.p})}, // zien: het scherm laat eerst zien wie er valt
 naWorp(S){const g=S.g;if(!g)return;if(g.n<=0||S.a[g.naar]<=0)doe(S,{d:'slot'});else if(g.stop)terugNaar(S,`stopt met vechten bij ${naam(g.naar)}`);else doe(S,{d:'gooi'})},
 slot(S){const g=S.g,f=g.naar,w=g.v;S.g=null;
  if(g.n>0&&S.a[f]<=0){neem(S,g.p,f,g.n);meld(S,g.p,g.v0?`verovert ${naam(f)} op ${w>=0?PN[w]:'de barbaren'} met ${g.n} over`:`neemt ${naam(f)} over`);hordeWint(S,g);doe(S,...(g.sloop&&S.c[f].length?[]:[{d:'steden',p:g.p,f}]),{d:'over',p:g.p,van:g.van,naar:f});return}
  if(S.a[f]<=0){S.a[f]=0;S.o[f]=-1}meld(S,g.p,`verliest het gevecht om ${naam(f)}`);verlaat(S,g.van)},
 naLoop(S,{w}){const g=S.g;if(!g||w)return;g.n=S.a[g.van];S.a[g.van]=0;if(g.n<=0){S.g=null;meld(S,g.p,`trekt alle legers weg uit het gevecht om ${naam(g.naar)}`);verlaat(S,g.van)}}});

Object.assign(ANTW,{
 zien(S){doe(S,{d:'naWorp'})},
 /* k: niets, stop (alleen de aanvaller, na een worp), red, loop of effect, met kaart c. rest: vraag mij dit gevecht niets meer */
 moment(S,v,a){const g=S.g,{w,p}=v,c=a.c;if(a.rest)g.niets[w]=1;if(a.k==='niets')return;if(a.k==='stop'){eis(v.stop,'stoppen');g.stop=1;return}
  eis(magKaart(S,p,c)&&gevechtKan(S,w,c).includes(a.k),'deze kaart in het gevecht');const s=plus(S,p,c);leg(S,p,c);g.tel[w]++;S.speelt={p,c,hoe:a.k,strijd:1};
  const loop=vrij=>{sterf(S,w);if(!w){S.a[g.van]+=g.n;g.n=0}doe(S,{d:'loop',...gevechtVraag(S,w,vrij)},{d:'naLoop',w})};
  if(a.k==='red'){g.red[w]=g.wacht[w];meld(S,p,`legt ${naamVan(S,p,c)} af en redt ${legers(g.wacht[w])}`);g.wacht[w]=0;return}
  if(a.k==='loop'){meld(S,p,`legt ${naamVan(S,p,c)} af om te bewegen`);loop(0);return}
  meld(S,p,`speelt ${naamVan(S,p,c)} in het gevecht om ${naam(g.naar)}`);({
   14:()=>{const {van,naar}=g;terugNaar(S,`wordt tegengehouden bij ${naam(naar)}`);if(isHorde(S,p)){doe(S,{d:'aanval',p,kaart:14,...(s?{heer:1}:{})});return}const W=isSpuwer(S,p);if(s)doe(S,{d:'muur',p,f:naar,n:W?3:2,kaart:14});else{if(!muurOp(S,naar,van))zetMuren(S,p,naar,[van]);if(W)doe(S,{d:'muur',p,f:naar,n:1,kaart:14})}}, // de aanval is op (Q, 1-1-2027 18:49)
   10:()=>{g.tor[w]++;g.heer|=w?2:1},5:()=>{const n=s?5:3;if(w)S.a[g.naar]+=n;else g.n+=n},9:()=>loop(1)})[c]()}});
