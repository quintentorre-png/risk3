// Computerspelers. kansOpWinst(S,p) schat met een getraind netwerkje hoe vaak speler p dit potje wint; elke keuze is de zet met de hoogste schatting.
// Een bot kijkt nooit naar de kaarten van een ander, alleen naar hoeveel het er zijn.
const ONBEKEND=99;
const licht=S=>({...S,o:S.o.slice(),a:S.a.slice(),c:S.c.slice(),mana:S.mana.slice(),hand:S.hand.slice(),pas:S.pas.slice(),up:S.up.slice(),bom:S.bom.slice(),na:1});
const bouwIn=(L,a)=>{if(!a.klaar)L.c[a.f]=[...L.c[a.f].filter((_,i)=>i!==a.weg),a.s]},zonder=(L,p,c)=>{const h=L.hand[p].slice();h.splice(h.indexOf(c),1);L.hand[p]=h;return L};
const PER=21,AANTAL=3+4*PER+24+16,X=new Float64Array(AANTAL),BUUR=T.map(t=>t.n),ISD=T.map(t=>+(t.t==='D')),ISM=T.map(t=>+(t.t==='M')+(t.t==='C')),ISF=T.map(t=>t.b??+(t.t==='F')); // werkt op elk bord: hoofdsteden zijn soort C, een dubbele boerderij telt 2
// kans dat a aanvallers van v verdedigers winnen, uit een tabel
const TAB={};const kansP=(tab,sys,a,v,ba,bv)=>{if(a>24)a=24;if(v>24)v=24;if(ba>7)ba=7;if(bv>7)bv=7;const i=((a*25+v)*8+ba)*8+bv;let k=tab[i];if(k<0)k=tab[i]=kans(sys,a,v,BONA[ba],BONV[bv])[0];return k};
// code voor die tabel: het aantal schutterstorens (een woestijn telt als één) of vestingen (een berg en de hoofdstad tellen als één). BONA en BONV maken er de bonus van bonusA en bonusV van
const BONA=[0,11,22,33,44],BONV=[0,101,202,303,404],codeA=n=>BA[n],codeV=f=>BV[f];
const O=new Int8Array(NV),A=new Int16Array(NV),BA=new Int8Array(NV),BV=new Int8Array(NV),CN_=new Int8Array(NV),BN=new Int8Array(NV),G_=new Float64Array(NV),BEST=new Float64Array(NV*4),ALLES=T.map((_,i)=>i),N_=[0,0,0,0];
const PQ=Array.from({length:4},()=>new Float64Array(PER));
// vrede die iemand beloofde maakt zijn legers minder dreigend, zover je hem vertrouwt
let VT=new WeakMap();const vrede=(S,p)=>{let m=VT.get(S.pol);if(!m)VT.set(S.pol,m=[]);return p in m?m[p]:m[p]=vredeTabel(S,p)};
const kenmerken=(S,p,x=X)=>{const vt=S.pol?vrede(S,p):null;
 const tab=TAB[S.gevechtsoort]||(TAB[S.gevechtsoort]=new Float64Array(25*25*64).fill(-1)),sys=S.gevechtsoort;
 for(let q=0;q<4;q++)PQ[q].fill(0);G_.fill(0);BEST.fill(0);
 // een boerderij die de tweede hoofdstad is geworden: geen boerderij meer, wel muren en mana
 const hs=S.z.hs;for(let i=0;i<HS.length;i++){ISF[HS[i]]=1;ISM[HS[i]]=0}for(let i=0;i<hs.length;i++){ISF[hs[i]]=0;ISM[hs[i]]=1}
 for(let f=0;f<NV;f++){O[f]=S.o[f];A[f]=S.a[f];let t=0,v=0,b=0;const c=S.c[f];for(let i=0;i<c.length;i++){if(c[i]==='toren')t++;else if(c[i]==='vest')v++;else b++}BA[f]=ISD[f]+t;BV[f]=ISM[f]+v;CN_[f]=c.length;BN[f]=ISF[f]+b;if(O[f]>=0)PQ[O[f]][4]+=(ISF[f]+b)/4}
 // Het Oordeel (Q, 29-12 22:31): een vesting redt de helft van de legers, maar geen steden. Alleen de hoofdstad blijft staan
 LOON.fill(0);for(const b of S.bom){const f=b.f,stad=T[f].t==='C'||hs.includes(f),h=BV[f]>ISM[f]||stad;if(b.zwaar&&O[f]!==b.p)LOON[b.p]+=h?A[f]>>1:A[f];if(h)A[f]-=A[f]>>1;if(stad)continue;
  if(O[f]>=0)PQ[O[f]][4]-=(BN[f]-(h?ISF[f]:0))/4;BN[f]=ISF[f];if(!h){O[f]=-1;A[f]=0}CN_[f]=0;BA[f]=ISD[f];BV[f]=ISM[f]}
 for(let n=0;n<NV;n++){const q=O[n];if(q<0)continue;const P=PQ[q],a=A[n]-REGELS.blijf;P[1]+=.1;P[2]+=A[n]/25;P[5]+=CN_[n]/6;P[17]+=.25*manaVan(S,n);if(a<1)continue;const B=BUUR[n];
  for(let i=0;i<B.length;i++){const f=B[i],o=O[f];if(o===q)continue;const mu=S.muur&&muurOp(S,n,f);if(mu&&mu.vast)continue;let k=(mu?MUURB.rest:1)*(A[f]?kansP(tab,sys,a,A[f],codeA(n),codeV(f)):.95);if(vt&&o>=0)k*=vt[(q*4+o)*NV+f];if(k>BEST[f*4+q])BEST[f*4+q]=k;if(o>=0&&k>G_[f])G_[f]=k}}
 for(let f=0;f<NV;f++)if(O[f]>=0){PQ[O[f]][3]+=G_[f]/3;PQ[O[f]][16]+=G_[f]*Math.min(A[f],12)/12}
 for(let j=0;j<S.open;j++){const k=S.zs[j];let g,mi=1,st=null;
  switch(k){case 'kroon':if(BORDDATA.hoofdsteden>1){g=STEDEN;mi=BORDDATA.hoofdsteden}else g=NUL;break;case 'stad':g=ALLES;mi=REGELS.stadMin;st=CN_;break;case 'land':g=ALLES;mi=REGELS.landMin;break;case 'holy1':g=CON[S.z.holy[0]];mi=REGELS.deelMin;break;case 'holy2':g=CON[S.z.holy[1]];mi=REGELS.deelMin;break;
   case 'hs1':g=LOS[S.z.hs[0]];break;case 'hs2':g=LOS[S.z.hs[1]];break;case 'graan':g=ALLES;mi=REGELS.graanMin;st=BN;break;case 'mana':g=DRIE;mi=REGELS.manaMin;break;case 'heide':g=HEIDE;mi=REGELS.heideMin;break;case 'arend':g=LOS[S.z.arend];break;case 'nest':g=S.z.nest||NIKS;mi=REGELS.nestMin;break;case 'berg':g=BERG;mi=REGELS.bergMin;break;case 'kluis':{const q=S.z.kluis??-1;if(q>=0){PQ[q][0]+=1/3;PQ[q][7]+=.5}continue}case 'thuis':thuisKijk(S);continue;default:g=RING;mi=REGELS.ringMin}
  N_[0]=N_[1]=N_[2]=N_[3]=0;for(let i=0;i<g.length;i++){const o=O[g[i]];if(o>=0)N_[o]+=st?st[g[i]]:1}
  let m=N_[0],t=0,h=-1;for(let q=1;q<4;q++)if(N_[q]>m)m=N_[q];if(m>=mi){if(S.h[k]>=0&&N_[S.h[k]]===m)h=S.h[k];else{for(let q=0;q<4;q++)if(N_[q]===m){t++;h=q}if(t>1)h=-1}}
  let gev=0;const top=h>=0?N_[h]:0;let twee=0;for(let q=0;q<4;q++)if(q!==h&&N_[q]>twee)twee=N_[q];
  for(let i=0;i<g.length;i++){const f=g[i],w=st?st[f]:1,o=O[f];if(!w)continue;
   if(o===h&&h>=0){if(top-w<mi||top-w<twee+w){if(G_[f]>gev)gev=G_[f]}}
   for(let q=0;q<4;q++){if(q===o||q===h)continue;const b=BEST[f*4+q];if(b<=0)continue;let r=twee;const nu=N_[q]+w;if(nu<mi)continue;let ok=true;for(let s=0;s<4;s++)if(s!==q&&N_[s]-(s===o?w:0)>=nu){ok=false;break}if(ok&&b>KZ[q])KZ[q]=b}}
  for(let q=0;q<4;q++){const P=PQ[q];if(q===h){P[0]+=1/3;P[6]+=gev/3;P[7]+=Math.min(3,top-twee)/6}else{const y=N_[q]/Math.max(mi,top);P[8]+=y*y/3;P[9]+=KZ[q]/3}KZ[q]=0}
 }
 // de adelaar vliegt aan het begin van elke ronde weg: dat zegel telt nu, maar volgende ronde niet meer
 const ar=O[S.z.arend],orde=S.orde.length?S.orde:S.ord0,z0=S.fase!=='ronde'||!S.vraag?0:orde.indexOf(S.na||S.vraag.t!=='beurt'?VOLGT(S,orde):S.vraag.p);let mz=0,mn=0,w=-1;for(let q=0;q<4;q++){const z=PQ[q][0];if(z>mz+.01){mz=z;mn=1;w=q}else if(z>mz-.01)mn++}if(mn!==1)w=O[0]>=0?O[0]:-1;
 for(let q=0;q<4;q++){const P=PQ[q],h=S.hand[q].length;P[10]=Math.min(S.mana[q]+LOON[q],16)/8;P[11]=S.pas[q]?0:h/5;P[12]=S.pas[q]||!h?1:0;P[13]=orde.indexOf(q)/3;P[14]=S.up[q].length/3;P[15]=q===w?1:0;P[18]=S.pas[q]||!h?1:STAND(orde,q,z0)/3;P[20]=(ar===q?1:0)+(S.z.kluis===q&&S.zs.indexOf('kluis')<S.open&&S.zs.includes('kluis')?1:0);P[19]=q===w&&(mz>.99&&S.rd>=REGELS.vanafRonde||S.rd>=REGELS.rondes)?1:0}
 x.fill(0);x[0]=S.rd/7;x[1]=S.rd>=REGELS.rondes?1:0;x[2]=S.rd===REGELS.rondes-1?1:0;
 VOLG.length=0;for(let q=0;q<4;q++)if(q!==p)VOLG.push(q);VOLG.sort((a,b)=>PQ[b][0]*3+PQ[b][1]*.3+PQ[b][15]-PQ[a][0]*3-PQ[a][1]*.3-PQ[a][15]);
 x.set(PQ[p],3);for(let i=0;i<3;i++)x.set(PQ[VOLG[i]],3+PER*(i+1));
 const B=3+4*PER-1,H=S.hand[p];for(let i=0;i<H.length;i++){const c=H[i]===13?12:H[i]===14?14:H[i];if(c<13||c===14)x[B+c]=1}const U=S.up[p];for(let i=0;i<U.length;i++){const c=U[i]===14?12:U[i];if(c<13&&c!==2)x[B+12+c]=1} /* De Muur (14): hand op plek 14 (was de upgrade van kaart 2, die bestaat niet), upgrade op plek 24 */ // De Toren (13) zit op de oude plek van kaart 12; ONBEKEND (99) is een kaart die je niet kent
 // welke speelstijl heeft elk (stijl.js)? Eerst ik, dan de anderen in dezelfde volgorde als hierboven
 const st=S.pol&&S.pol.stijl;if(st){const C=3+4*PER+24;for(let i=0;i<4;i++){const k=STIJLKAART.indexOf(st[i?VOLG[i-1]:p]);if(k>=0)x[C+4*i+k]=1}}
 return x};
// wie is er na de speler die nu bezig is, en hoeveel beurten duurt het tot q weer mag?
const VOLGT=(S,orde)=>{const i=orde.indexOf(S.g?S.g.p:S.vraag.p);for(let k=1;k<5;k++){const q=orde[(i+k)%4];if(!S.pas[q]&&S.hand[q].length)return q}return orde[i]},STAND=(orde,q,z)=>(orde.indexOf(q)-z+4)%4;
// De Thuislanden: wie heeft welke steen op dit (misschien bedachte) bord, wat ontbreekt er nog en hoe makkelijk is dat te pakken of kwijt te raken
const thuisKijk=S=>{const th=S.thuis;if(!th)return;const st=th.map((f,q)=>f>=0&&O[f]>=0?O[f]:(S.steen||[])[q]??-1),mi=THUIS3?1:REGELS.thuisMin,N=[0,0,0,0];let h=-1,top=0;
 for(const q of STOELEN)N[q]=STOELEN.filter(r=>r!==q&&st[r]===q).length;
 for(const q of STOELEN)if(N[q]>=mi&&(!THUIS3||st[q]===q)){if(N[q]>top){top=N[q];h=q}else if(N[q]===top&&S.h.thuis===q)h=q}
 for(const q of STOELEN){const P=PQ[q],eigen=!THUIS3||st[q]===q;if(q===h){P[0]+=1/3;let g=0;for(const r of STOELEN)if(st[r]===q&&(r!==q||THUIS3)&&(r===q||N[q]<=mi)&&O[th[r]]===q&&G_[th[r]]>g)g=G_[th[r]];P[6]+=g/3;P[7]+=Math.min(3,N[q]-mi)/6;continue}
  const y=THUIS3?((eigen?1:0)+Math.min(1,N[q]))/2:Math.min(1,N[q]/mi);P[8]+=y*y/3;const mist=(eigen?0:1)+Math.max(0,mi-N[q]);if(mist>1)continue;let b=0;if(!eigen)b=BEST[th[q]*4+q];else for(const r of STOELEN)if(r!==q&&st[r]!==q&&th[r]>=0)b=Math.max(b,BEST[th[r]*4+q]);P[9]+=b/3}};
const LOON=[0,0,0,0],NUL=[0],NIKS=[],LOS=T.map((_,i)=>[i]),KZ=[0,0,0,0],VOLG=[];
// netwerk: twee verborgen lagen met ReLU, uitkomst is een kans
const maakNet=j=>({w1:Float64Array.from(j.w1),b1:Float64Array.from(j.b1),w2:Float64Array.from(j.w2),b2:Float64Array.from(j.b2),w3:Float64Array.from(j.w3),b3:j.b3});
const h1=new Float64Array(128),h2=new Float64Array(64);
const reken=(M,x)=>{const n1=M.b1.length,n2=M.b2.length;for(let i=0;i<n1;i++)h1[i]=M.b1[i];
 for(let j=0;j<AANTAL;j++){const v=x[j];if(v!==0)for(let i=0,r=j*n1;i<n1;i++)h1[i]+=v*M.w1[r+i]}
 for(let i=0;i<n2;i++)h2[i]=M.b2[i];for(let j=0;j<n1;j++){const v=h1[j];if(v>0)for(let i=0,r=j*n2;i<n2;i++)h2[i]+=v*M.w2[r+i]}
 let y=M.b3;for(let j=0;j<n2;j++)if(h2[j]>0)y+=h2[j]*M.w3[j];return 1/(1+Math.exp(-y))};
/* De Vrouw kent het netwerk nog niet. rest: zoveel dreigt er nog door een muur die aan het einde van de ronde weggaat. hand: wat de kaart op hand waard is */
/* hoe zwaar een aanvaller meetelt dat de verdediger nog kaarten heeft */const HULPX={voor:.9};
const MUURB={rest:.4,hand:0};
const waarde=(S,p)=>(S.hand[p].includes(14)?MUURB.hand:0)+reken(S.net&&S.net[p]||NET,kenmerken(S,p))+(S.sterkte===0?.12*(Math.random()-.5):S.ruis?S.ruis[p]*(Math.random()-.5):0)+(S.pol&&S.pol.stijl?stijlX(S,p):0);
const NUT=[0,1,1.6,3.4,2.2,1.8,3.2,3,.8,4,2.6,2.4,2.6];
// de kaart die je het minst mist
const laagste=(S,p)=>{let b=null;const h=S.hand[p];for(const c of new Set(h)){const x=waarde({...S,hand:S.hand.map((l,q)=>{if(q!==p)return l;const k=l.slice();k.splice(k.indexOf(c),1);return k})},p);if(!b||x>b.x)b={x,c}}return b.c};
const looplan=(S,p,v,max=5)=>{const L=licht(S),w={...v},stappen=[];let nu=waarde(L,p);
 while(stappen.length<max&&w.over>0){let b=null;const l=lopers(L,p,w);
  for(const f in l){for(const n in l[f]){const m=l[f][n],h=Math.ceil(m/2);for(let i=0;i<3;i++){const k=i===0?m:i===1?h:1;if(i===1&&h===m||i===2&&(h===1||m===1))continue;const a=L.a[f],o=L.o[n];L.a[f]-=k;L.a[n]+=k;L.o[n]=p;const x=waarde(L,p);L.a[f]=a;L.a[n]-=k;L.o[n]=o;if(x>nu+.0008&&(!b||x>b.x))b={x,s:{van:+f,naar:+n,n:k}}}}}
  if(!b)break;const s=b.s,prijs=loopKost(L,p,s.van,s.naar,s.n);L.a[s.van]-=s.n;L.a[s.naar]+=s.n;if(L.o[s.naar]!==p)w.nieuw=(w.nieuw||0)+1;L.o[s.naar]=p;w.over-=prijs;stappen.push(s);nu=b.x}
 return [stappen,nu,L]};
// Na een gewonnen aanval: hoeveel van de m legers gaan mee naar gebied n, en hoeveel blijven in f? (Q, 28-12 22:18: allemaal mag, dan is f leeg)
// L is de stand met p als eigenaar van n; proef zijn de aantallen om te proberen. Geeft {x, n: aantal dat meegaat}; L blijft zoals hij was
const besteOver=(L,p,f,n,m,proef)=>{let b=null;const af=L.a[f],an=L.a[n],of=L.o[f];for(const k of proef){L.a[n]=k;L.a[f]=af+m-k;L.o[f]=L.a[f]>0?p:-1;const x=waarde(L,p);if(!b||x>b.x)b={x,n:k}}L.a[f]=af;L.a[n]=an;L.o[f]=of;return b};
const overProef=m=>m<2?[1]:m===2?[1,2]:[1,m>>1,m-1];
const aanvalplan=(S,p,extra=0,min=.12,tweede=0,lijst=null)=>{let b=null;const L=licht(S);
 // je valt altijd met al je legers aan. Verlies je, dan is ook het oude gebied leeg
 const weeg=(f,n)=>{const g={van:f,naar:n,heer:extra},at=S.a[f]-REGELS.blijf,oa=S.a[n],oud=S.o[n];let [q,e]=kans(S.gevechtsoort,at,oa,bonusA(S,g),bonusV(S,n));if(oud>=0&&S.hand[oud].length)q*=HULPX.voor;if(q<min)return;
  const buit=oud<0&&oa>0,m=Math.max(1,Math.round(e));L.a[f]=REGELS.blijf;L.o[n]=p;if(buit)L.mana[p]+=REGELS.buit;const w=besteOver(L,p,f,n,m,overProef(m));if(buit)L.mana[p]-=REGELS.buit;L.o[n]=oud;let v=w.x;if(q<1){if(!REGELS.blijf)L.o[f]=-1;L.a[n]=Math.max(1,Math.ceil(oa*.55));v=waarde(L,p);L.o[f]=p}L.a[n]=oa;L.a[f]=S.a[f];const x=q*w.x+(1-q)*v+(S.pol?polZet(S,p,n):0),r={x,q,e,mee:w.n,a:{van:f,naar:n}};if(lijst)lijst.push(r);if(!b||x>b.x)b=r};
 for(const f of aanvallers(S,p))for(const n of doelen(S,p,f)){if(S.a[f]<2&&S.a[n]>1)continue;weeg(f,n)}
 if(!b)return null;
 if(tweede){const {van:f,naar:n}=b.a,oud=S.o[n],M=licht(S),m=Math.max(1,Math.round(b.e));M.a[f]=REGELS.blijf+m-b.mee;if(!M.a[f])M.o[f]=-1;M.a[n]=b.mee;M.o[n]=p;if(oud<0&&S.a[n])M.mana[p]+=REGELS.buit;const w=waarde(M,p),y=aanvalplan(M,p,tweede===2?0:extra,min);const K=licht(S);K.a[f]=1;K.a[n]=Math.max(1,Math.ceil(K.a[n]*.55));const z=aanvalplan(K,p,tweede===2?0:extra,min),v=waarde(K,p);b={...b,x:b.q*Math.max(w,y?y.x:0)+(1-b.q)*Math.max(v,z?z.x:0)+(S.pol?polZet(S,p,n):0)}}
 return b};
const besteVeld=(S,p,n,l=van(S,p))=>{const L=licht(S);let b=null;for(const f of l){L.a[f]+=n;const x=waarde(L,p);L.a[f]-=n;if(!b||x>b.x)b={x,f}}return b};
const besteBouw=(S,p,legers=0,velden=bouwbaar(S,p))=>{const L=licht(S);let b=null;for(const f of velden){const c=L.c[f],v=vol(S,f),W=v?[...new Set(c)].map(s=>c.indexOf(s)):[-1];L.a[f]+=legers;for(const weg of W)for(const s of ['boer','toren','vest']){if(v&&c[weg]===s&&!legers)continue;const d=c.filter((_,i)=>i!==weg);d.push(s);L.c[f]=d;const x=waarde(L,p);if(!b||x>b.x)b={x,a:v?{f,s,weg}:{f,s}}}L.c[f]=c;L.a[f]-=legers}if(b&&!vrijePlek(S,p)&&!legers){const x=waarde(S,p);if(x>=b.x)b={x,a:{klaar:1}}}return b};
// de opzet: probeer elke verdeling van de groepen die nog over zijn. Geeft het gebied voor de volgende groep; de stad kiest hij daarna, bij de vraag 'bouw'
const besteOpzet=(S,p,v)=>{let b=null;const L=licht(S),ga=(i,vrij,een)=>{if(i===v.groepen.length){const w=waarde(L,p);if(!b||w>b.x)b={x:w,f:een};return}
  for(const f of vrij){L.a[f]+=v.groepen[i];ga(i+1,vrij,i?een:f);L.a[f]-=v.groepen[i]} /* elke groep mag op elk eigen gebied (Q, 28-12 18:04) */};ga(0,v.vrij);return b.f};
const besteBom=(S,p,zwaar)=>{let b=null;const L=licht(S),bom=S.bom;for(let f=0;f<NV;f++){const g=f;if(S.o[g]===p||S.o[g]<0&&!(zwaar&&S.a[g])||bom.some(y=>y.f===g))continue;L.bom=[...bom,{f:g,p,zwaar,t:S.beurt}];const x=waarde(L,p)+(S.pol?polZet(S,p,g):0);if(!b||x>b.x)b={x,f}}return b};
/* De Vrouw: hoeveel scheelt één muur op elke grens? Tel per gebied de beste drie op en reken de beste vier gebieden echt door */
const besteMuur=(S,p,sterk,aantal=REGELS.muren)=>{const L=licht(S),oud=S.muur||[],nul=waarde(L,p),w={},nm=(a,b,vast=0)=>({a,b,vast,p}),P=[];
 for(let a=0;a<NV;a++)for(const b of muurVrij(S,a))if(a<b){if(S.o[a]===S.o[b]){w[a*NV+b]=w[b*NV+a]=0;continue}L.muur=[...oud,nm(a,b)];w[a*NV+b]=w[b*NV+a]=waarde(L,p)-nul}
 for(let f=0;f<NV;f++){const l=muurVrij(S,f).slice().sort((x,y)=>w[f*NV+y]-w[f*NV+x]).slice(0,aantal);P.push({f,n:l,s:l.reduce((s,n)=>s+w[f*NV+n],0)})}
 P.sort((x,y)=>y.s-x.s);let b=null;for(const z of P.slice(0,4))for(const vast of sterk>=z.n.length?[z.n]:sterk===2?z.n.map(n=>z.n.filter(x=>x!==n)):sterk?z.n.map(n=>[n]):[[]]){L.muur=[...oud,...z.n.map(n=>nm(z.f,n,vast.includes(n)?1:0))];const x=waarde(L,p);if(!b||x>b.x)b={x,a:{f:z.f,n:z.n,vast}}}return b};
const beurtplan=(S,p,alle=null)=>{const M=licht(S);M.pas[p]=true;if(S.z.kluis==null)M.z={...S.z,kluis:S.hand[p].length>=REGELS.kluisKaarten?p:-1}; /* De Kluizenaar: als eerste passen */let b={x:waarde(M,p),a:{k:'pas'}};if(alle)alle.push(b);
 const kan=(x,a,plan)=>{if(a.k==='effect'&&S.pol&&S.pol.stijl)x+=stijlKaart(S,p,a.c);const r={x,a,plan};if(alle)alle.push(r);if(x>b.x)b=r};
 const laag=laagste(S,p),Z=zonder(licht(S),p,laag),H=[...new Set(S.hand[p])];
 if(alle){const l=[];aanvalplan(Z,p,0,.12,0,l);l.sort((a,b)=>b.x-a.x);for(const z of l.slice(0,alle.breed||4))kan(z.x,{k:'aanval',c:laag},{aanval:z.a})}else{const z=aanvalplan(Z,p);if(z)kan(z.x,{k:'aanval',c:laag},{aanval:z.a})}
 {const [s,x]=looplan(Z,p,{over:REGELS.loop});if(s.length)kan(x,{k:'loop',c:laag},{loop:s})}
 for(const c of H)for(const st of [false,true]){if(!kanEffect(S,p,c,st))continue;const k=kost(S,p,c,st),s=c===2?st:plus(S,p,c),L=zonder(licht(S),p,c);L.mana[p]-=k;const a={k:'effect',c,sterk:st},sk=soortKaart(c);
  if(sk===10&&REGELS.heerNieuw){let z=aanvalplan(L,p,1);if(L.mana[p]>=REGELS.doorMana){L.mana[p]-=REGELS.doorMana;const y=aanvalplan(L,p,1,.12,s?1:2);L.mana[p]+=REGELS.doorMana;if(y&&(!z||y.x>z.x))z=y}if(z)kan(z.x,a,{aanval:z.a})}
  else if(sk===10){const z=aanvalplan(L,p,1,.12,s?1:0),y=s||!REGELS.heerDubbel?null:aanvalplan(L,p,0,.12,1);if(y&&(!z||y.x>z.x))kan(y.x,a,{heer:2,aanval:y.a});else if(z)kan(z.x,a,{heer:1,aanval:z.a})} // 1 keer met bonus of 2 keer gewoon; upgrade 2 keer met bonus
  if(c===9){const z=besteVeld(L,p,REGELS.opmarsN);if(z){L.a[z.f]+=REGELS.opmarsN;const [l,x,M]=looplan(L,p,loopMet(S,p,c)),y=s?aanvalplan(M,p):null,ga=y&&y.x>x;kan(ga?y.x:x,a,{zet:Array(REGELS.opmarsN).fill(z.f),loop:l,...(ga?{aanval:y.a}:{})})}} // met de upgrade als laatste aanvallen
  if(c===6&&!REGELS.bouwMuur){const z=besteBouw(L,p,s?4:2);if(z){let x=z.x;if(!z.a.klaar)L.a[z.a.f]+=s?4:2;bouwIn(L,z.a);if(st){const y=besteBouw(L,p);if(y)x=y.x}kan(x,a,{bouw:z.a})}}
  if(c===7){const [l,y,M]=looplan(L,p,loopMet(S,p,c)),z=besteBouw(M,p),v=aanvalplan(M,p),bouw=z?z.x:y; // lopen, dan aanvallen of bouwen; met de upgrade allebei
   if(s){const winst=v?Math.max(0,v.x-y):0;kan(bouw+winst,a,{loop:l,...(winst?{aanval:v.a}:{})})}
   else if(v&&v.x>bouw)kan(v.x,a,{loop:l,aanval:v.a});else kan(bouw,a,z?{loop:l,bouw:z.a}:{loop:l})}
  if(c===5&&van(S,p).length){const z=besteVeld(L,p,4);if(z)kan(z.x,a,{zet1:z.f,wend:'vier'}); // De Wending (Q, 29-12 00:21): 4 legers, of 2 en een oordeel wegsturen. Niet getraind
   if(!s){const z2=besteVeld(L,p,2);let y=null;if(z2)for(const e of S.bom)for(const n of wendDoel(S,e.f)){const Q=licht(L);Q.a[z2.f]+=2;Q.bom=Q.bom.map(b=>b.id===e.id?{...b,f:n}:b);const x=waarde(Q,p);if(!y||x>y.x)y={x,n,f:e.f}}if(y)kan(y.x,a,{zet1:z2.f,wend:'stuur',welk:y.f,schuif:y.n})}}
  if(c===5&&S.pol)for(const t of beloften(S,p))if(t.k==='wending'&&S.o[t.f]===t.aan&&S.bom.some(b=>b.f===t.f)){const l=wendDoel(S,t.f,s?2:1).filter(n=>S.o[n]!==p&&S.o[n]!==t.aan);let y=null;for(const n of l){const Q=licht(L);Q.a[t.f]+=s?4:2;Q.bom=Q.bom.map(b=>b.f===t.f?{...b,f:n}:b);const x=waarde(Q,p);if(!y||x>y.x)y={x,n}}if(y&&!s)kan(y.x+woord(S,p),a,{zet1:t.f,wend:'stuur',welk:t.f,schuif:y.n})}
  if(c===11){for(const f of steenLand(L,p))L.a[f]+=s?REGELS.oogstThuisUp:REGELS.oogstThuis;for(const f of van(L,p))L.a[f]+=isBoer(L,f)+heeft(L,f,'boer');kan(waarde(L,p),a);if(REGELS.legerKoop&&!geenExtra(S,p,11))for(let k=1;k<=REGELS.legerKoop&&L.mana[p]>=k*REGELS.legerPrijs;k++){const z=besteVeld(L,p,k);if(!z)break;L.a[z.f]+=k;L.mana[p]-=k*REGELS.legerPrijs;kan(waarde(L,p),{...a,koop:k,kf:z.f});L.a[z.f]-=k;L.mana[p]+=k*REGELS.legerPrijs}}
  if(c===3){L.mana[p]+=(s?REGELS.kelkUp:REGELS.kelk)+REGELS.kelkSteen*stenenVan(L,p);kan(waarde(L,p),a)}
  if(c===14&&REGELS.muurBouw||c===6&&REGELS.bouwMuur){const m=besteMuur(L,p,1,1);L.muur=[...(L.muur||[]),...m.a.n.map(b=>({a:m.a.f,b,vast:1,p}))];const z=besteBouw(L,p);if(z){bouwIn(L,z.a);let x=z.x;if(s){const y=besteBouw(L,p);if(y)x=y.x}kan(x,a,{muur:m.a,bouw:z.a})}else if(c===14)kan(m.x,a,{muur:m.a})}
  else if(c===14){const z=besteMuur(L,p,s?REGELS.murenVastUp:REGELS.murenVast);kan(z.x,a,{muur:z.a})}
  if(c===4){const z=besteBom(L,p);if(z)kan(z.x,a,{bom:{f:z.f}})}
  if(c===2){const z=besteVeld(L,p,2);L.a[z.f]+=2;let n=st?2:1,x=z.x;const P=[];while(n--){let y=null;for(const d of kaartKeus(L,{p,wat:'sterk'})){const u=L.up[p];L.up[p]=[...u,d];const v=waarde(L,p);L.up[p]=u;if(!y||v>y.x)y={x:v,d}}if(!y)break;x=y.x;P.push(y.d);L.up[p]=[...L.up[p],y.d]}kan(x,a,{kies:P,zet1:z.f})}
  if(c===1){let y=null;for(const d of new Set([...S.af[p],...(s?S.stapel[p]:[])]))if(d!==1){const h=L.hand[p];L.hand[p]=[...h,d];const x=waarde(L,p);L.hand[p]=h;if(!y||x>y.x)y={x,d}}if(y)kan(y.x,a,{kies:[y.d]})}
  if(c===8){let y=null;for(let q=0;q<SPELERS;q++)if(q!==p){const h=L.hand[q];L.hand[q]=[...h,ONBEKEND];const x=waarde(L,p);L.hand[q]=h;if(!y||x>y.x)y={x,q}}kan(y.x,a,{bond:y.q})}}
 return b};
// een gemiddelde kaart om op te rekenen: de middelste uit wat er nog in de stapel kan zitten
const besteTrek=(S,p)=>{const l=(S.stapel[p].length?S.stapel[p]:S.af[p]).slice().sort((a,b)=>NUT[a]-NUT[b]);return l.length?l[l.length>>1]:ONBEKEND};
// waarde midden in een gevecht: n aanvallers tegen v verdedigers
const gevechtW=(L,p,n,v)=>{const g=L.g,f=g.naar,k=n<=0?0:v<=0?1:kans(L.gevechtsoort,n,v,bonusA(L,g),bonusV(L,f))[0],e=n<=0?0:v<=0?n:kans(L.gevechtsoort,n,v,bonusA(L,g),bonusV(L,f))[1],o=L.o[f],a=L.a[f],av=L.a[g.van],ov=L.o[g.van];let x=0;
 if(k>0){const m=Math.max(1,Math.round(e)),k1=Math.max(1,m-1);L.o[f]=g.p;L.a[f]=k1;L.a[g.van]=av+m-k1;if(!L.a[g.van])L.o[g.van]=-1;if(o<0)L.mana[g.p]+=REGELS.buit;x+=k*waarde(L,p);L.a[g.van]=av;L.o[g.van]=ov;if(o<0)L.mana[g.p]-=REGELS.buit;L.o[f]=o}
 if(k<1){if(!av)L.o[g.van]=-1;L.a[f]=Math.max(1,Math.ceil(v*.55));x+=(1-k)*waarde(L,p);L.o[g.van]=ov}L.a[f]=a;L.a[g.van]=av;return x};
const strijdStap=(S,p,v)=>{const l=lopers(S,p,v);let b=null;for(const f in l){const m=l[f][v.naar],d=loopKost(S,p,+f,v.naar,1),vrij=T[f].n.some(n=>S.o[n]>=0&&S.o[n]!==p)?m-1:m;if(vrij>0&&(!b||vrij/d>b.s))b={s:vrij/d,d,a:{van:+f,naar:v.naar,n:vrij}}}return b};
const metHulp=(S,p,c,doel)=>{const L=zonder(licht(S),p,c),v={naar:doel,strijd:1,...gevechtLoop(S,p,c)};let n=opmars(S,p,c);for(let i=0;i<4;i++){const b=strijdStap(L,p,v);if(!b)break;L.a[b.a.van]-=b.a.n;n+=b.a.n;v.over-=b.d*b.a.n;if(v.over<=0)break}return [L,n]};
const besteHulp=(S,p,doel,w)=>{const g=S.g,V=S.a[g.naar];let b=null;for(const c of new Set(S.hand[p])){if(!kanHalen(S,w,c))continue;if(VERLOOP.includes(c)?false:b&&b.gewoon)continue;const [L,n]=metHulp(S,p,c,doel);if(n<1)continue;const x=gevechtW(L,p,g.n+(w?0:n),V+(w?n:0));if(!b||x>b.x)b={x,c}}return b};
const vluchtStap=(S,p,v)=>{const l=lopers(S,p,v)[v.uit]||{};let b=null;for(const n in l){const L=licht(S),m=Math.min(l[n],S.a[v.uit]);if(m<1)continue;L.a[v.uit]-=m;L.a[n]+=m;L.o[n]=p;if(!L.a[v.uit]&&S.g){L.o[v.uit]=S.g.p;L.a[v.uit]=S.g.n}const x=waarde(L,p);if(!b||x>b.x)b={x,a:{van:v.uit,naar:+n,n:m}}}return b};
const antwoordNu=S=>{VT=new WeakMap();const v=S.vraag,p=v.p,P=S.plan&&(S.plan._p===undefined||S.plan._p===p)?S.plan:{}; /* een plan van een ander geldt niet: zijn kaart kan door De Toren zijn tegengehouden */const uit=k=>{const x=P[k];if(x!==undefined)delete P[k];return x};
 switch(v.t){
 case 'kaartje':return {i:S.vrijStuk[Math.floor(Math.random()*S.vrijStuk.length)]};
 case 'plaats':{if(!v.over)return {klaar:1};const z=P.zet;if(z&&z.length){const f=z.shift();if(S.o[f]===p)return {f,n:1}}const n=v.over>4?2:1;return {f:besteVeld(S,p,n).f,n}}
 case 'terug':{const l=terugPlek(S);let b=null;for(const f of l){const L=licht(S);L.o[f]=p;L.a[f]=REGELS.terugLegers;const x=waarde(L,p);if(!b||x>b.x)b={x,f}}return {f:b.f}}
 case 'beurt':{const b=beurtplan(S,p);S.plan={...(b.plan||{}),_p:p};return b.a}
 case 'aanval':{if(v.alleen!==undefined){const l=[],M=licht(S);M.mana[p]-=v.prijs||0;aanvalplan(M,p,1,.12,0,l);const k=l.filter(r=>r.a.van===v.alleen).sort((a,b)=>b.x-a.x)[0];return k&&k.x>waarde(S,p)?k.a:{}} // doorvallen met De Heer: alleen vanuit het veroverde gebied
  // v.land (Het Beloofde Land): aanvallen of bouwen, het beste van de twee. v.na: als laatste aanvallen mag, maar hoeft niet
  const x=uit('aanval');if(x&&S.o[x.van]===p&&doelen(S,p,x.van).includes(x.naar))return x;if(v.land&&P.bouw)return {};const Lp=licht(S);if(v.prijs)Lp.mana[p]-=v.prijs;const b=aanvalplan(Lp,p,v.heer?1:0),z=v.land?besteBouw(S,p):null;return b&&b.x>Math.max(waarde(S,p),z?z.x:-1e9)?b.a:{}}
 case 'loop':{if(v.strijd&&v.uit!==undefined){const b=v.gedaan?null:vluchtStap(S,p,v);return b?b.a:{klaar:1}}
  if(v.strijd){const b=strijdStap(S,p,v);return b?b.a:{klaar:1}}
  const q=P.loop;if(q&&q.length){const s=q.shift();if((lopers(S,p,v)[s.van]?.[s.naar]||0)>=s.n)return s}delete P.loop;if(q)return {klaar:1};const [l]=looplan(S,p,v,1);return l[0]||{klaar:1}}
 case 'bouw':{const x=uit('bouw');if(x&&(x.klaar?!vrijePlek(S,p):bouwbaar(S,p).includes(x.f)&&vol(S,x.f)===(x.weg!==undefined)))return x;if(v.alleen!==undefined||v.opzet)return besteBouw(S,p,0,bouwVelden(S,v)).a;return besteBouw(S,p,v.legers||0).a}
 case 'heer':{const n=uit('heer');if(n)return {n};const z=aanvalplan(S,p,1),y=REGELS.heerDubbel?aanvalplan(S,p,0,.12,1):null;return {n:y&&(!z||y.x>z.x)?2:1}} // De Heer: 1 keer met bonus of 2 keer gewoon (Q, 28-12 23:41)
 case 'dank':{const D=S.pol&&S.pol.deals||[],maat=D.some(d=>d.a===p&&d.b===v.aan||d.b===p&&d.a===v.aan);const s=stijlVan(S,p);return {ja:s?S.mana[p]>=v.prijs+s.dank&&(maat||s.dank<2)&&S.pol.wrok[p][v.aan]<.5?1:0:maat&&S.mana[p]>=v.prijs+3?1:0}} // De Geliefden: alleen voor wie hij een deal mee heeft
 case 'oogst':return {f:besteVeld(S,p,v.n,v.vrij).f};
 case 'opzet':return v.groepen.length?{f:besteOpzet(S,p,v)}:{klaar:1};
 case 'over':{const L=licht(S);L.a[v.naar]=0;return {n:besteOver(L,p,v.van,v.naar,v.max,Array.from({length:v.max},(_,i)=>i+1)).n}}
 case 'plaats1':{const f=uit('zet1');return {f:f!==undefined&&(v.eigen?S.o[f]===p:S.o[f]>=0)?f:besteVeld(S,p,v.n).f}}
 case 'dwaas':{const W=S.dw,mij=W.p===p,erg=W.hoe==='effect'&&[4,10,2].includes(soortKaart(W.c))||W.hoe==='gevecht'&&S.g&&(S.g.p===p||S.g.v===p); // De Toren: vuistregel, niet getraind. Houd een oordeel, De Heer of De Magiër tegen, of een kaart in mijn eigen gevecht; red mijn eigen kaart
  const ja=v.keer%2?mij:!mij&&erg;return {ja:ja?1:0,steel:ja&&v.steel&&S.mana[p]>=v.steel+2?1:0}}
 case 'wend':return {k:uit('wend')==='stuur'?'stuur':'vier'};
 case 'welk':{const f=uit('welk'),l=S.bom.map(b=>b.f);return {f:l.includes(f)?f:(S.bom.find(b=>S.o[b.f]===p)||S.bom[0]).f}}
 case 'schuif':{const n=uit('schuif'),l=wendDoel(S,v.f,v.ver);if(l.includes(n))return {naar:n};let b=null;for(const m of l){const L=licht(S);L.bom=L.bom.map(b=>(v.id!==undefined?b.id===v.id:b.f===v.f)?{...b,f:m}:b);const x=waarde(L,p);if(!b||x>b.x)b={x,m}}return {naar:b.m}}
 case 'muur':return uit('muur')||besteMuur(S,p,v.sterk,v.n).a;
 case 'bom':if(v.tweede){const M=licht(S);M.mana[p]-=v.prijs;const b=besteBom(M,p);return b&&b.x>waarde(S,p)+.003?{f:b.f}:{}} // tweede oordeel (upgrade) voor 2 mana, als het dat waard is
  return uit('bom')||{f:besteBom(S,p,v.zwaar)?.f??HS.find(f=>S.o[f]!==p)};
 case 'kiesKaart':{if(v.prijs)return {klaar:1}; // bedacht hij vooraf al, bij het spelen
  const l=kaartKeus(S,v),k=P.kies;while(k&&k.length){const c=k.shift();if(l.includes(c))return {c}}let b=null;for(const c of l){const L=licht(S);if(v.wat==='terug')L.hand[p]=[...L.hand[p],c];else L.up[p]=[...L.up[p],c];const x=waarde(L,p);if(!b||x>b.x)b={x,c}}return {c:b.c}}
 case 'bond':{const q=uit('bond'),bel=typeof tegoed==='function'?tegoed(S,p):[];
  // een beloofde kaart: wie zijn woord houdt geeft hem aan wie hem te goed heeft, een onbetrouwbaar karakter alleen als hij zelf niets beters weet
  if(bel.length&&(q===undefined||q===p||bel.includes(q)||kar(S,p).trouw>=1))return {q:bel.includes(q)?q:bel[0]};return {q:q!==undefined&&q!==p?q:STOELEN.filter(q=>q!==p).sort((a,b)=>aantalZegels(S,a)-aantalZegels(S,b))[0]}}
 case 'vecht':{const g=S.g,V=S.a[g.naar],L=licht(S);/* vuistregel van 'Bouw Risk 3' (Q, 30-12 12:36, kaarten in een gevecht): sta je er slecht voor, speel dan De Wending of De Magiër voor de legers */{const ce=g.worp&&kanInGevecht(S,0)&&kansNu(S,g)[0]<.55?S.hand[p].find(c=>INGEVECHT.includes(soortKaart(c))&&!(S.ban&&S.ban[p]===c)):undefined;if(ce!==undefined)return {k:'effect',c:ce}}let door=gevechtW(L,p,g.n,V)+(S.pol&&g.v>=0?polZet(S,p,g.naar)*kansNu(S,g)[0]:0),k=kansNu(S,g)[0];let hulp=null;if(!g.kaart[0]&&k<.8&&g.tel[0]<2&&kanHalen(S,0)){hulp=besteHulp(S,p,g.van,0)}
  // De Heer midden in het gevecht: vanaf nu raken op 4, 5 en 6
  if(!(g.heer&1)&&k<.9){const c=S.hand[p].find(c=>soortKaart(c)===10&&magKaart(S,p,c));if(c){const M=zonder(licht(S),p,c);M.mana[p]-=kost(S,p,c,false);M.g={...g,heer:g.heer|1};if(gevechtW(M,p,g.n,V)>Math.max(door,g.worp?(L.a[g.van]+=g.n,waarde(L,p)+0*(L.a[g.van]-=g.n)):0)+.004)return {k:'heer',c}}}
  if(g.worp){L.a[g.van]+=g.n;let c=null;const stop=waarde(L,p)-stijlDoor(S,p);if(stop>=door&&(!hulp||stop>=hulp.x)&&(!c||gevechtLoop(S,p,c).over>=g.n))return c?{k:'weg',c}:{k:'stop'}}return hulp&&hulp.x>door+.004?{k:'versterk',c:hulp.c}:{k:'gooi'}}
 case 'weer':{const g=S.g,c=weerKaart(S,p);if(!c)return {};const nu=gevechtW(licht(S),p,g.n,S.a[g.naar]),L=zonder(licht(S),p,c);L.mana[p]-=kost(S,p,c,false);L.g={...g,heer:g.heer|2};return gevechtW(L,p,g.n,S.a[g.naar])>nu?{c}:{}}
 case 'steun':{const g=S.g,k=kansNu(S,g)[0];if(k<.12)return {};{const ce=!v.voor&&kanInGevecht(S,1)&&k>.45?S.hand[p].find(c=>INGEVECHT.includes(soortKaart(c))&&!(S.ban&&S.ban[p]===c)):undefined;if(ce!==undefined)return {c:ce,effect:1}}const nu=gevechtW(licht(S),p,g.n,S.a[g.naar]);let b={x:nu+.004,a:{}};if(kanHalen(S,1)&&k<.98){const h=besteHulp(S,p,g.naar,1);if(h&&h.x>b.x)b={x:h.x,a:{c:h.c}}}
  if(k>.6&&kanWeg(S)){for(const c of new Set(S.hand[p])){if(!kanWeg(S,c))continue;const L=zonder(licht(S),p,c),z=vluchtStap(L,p,{strijd:1,uit:g.naar,...gevechtLoop(S,p,c)});if(z&&z.x>b.x)b={x:z.x,a:{c,weg:1}}}}return b.a}
 case 'verdeel':{const g=S.g,s=g.st[v.w],h=s[0]>=s[1]?0:1,ik=v.w?S.a[g.naar]:g.n,ander=v.w?g.n:S.a[g.naar];return {i:Math.random()<(ik>=ander?.72:.5)?h:1-h}}
 case 'negeer':{const g=S.g,r=g.raak[1-v.w],V=S.a[g.naar],mij=g.raak[v.w],n0=v.w?g.n-mij:g.n-r,v0=v.w?V-r:V-mij,n1=v.w?n0:g.n,v1=v.w?V:v0;const L=licht(S),nee=gevechtW(L,p,n0,v0);const c=laagste(S,p),M=zonder(licht(S),p,c);M.mana[p]-=REGELS.negeerMana;return gevechtW(M,p,n1,v1)>nee+.004?{c}:{}}
 case 'zien':return {}}};
const bedenk=S=>S.sterkte===2&&S.vraag.t==='dwaas'&&typeof denkDwaas==='function'?denkDwaas(S):S.sterkte===2&&S.vraag.t==='beurt'&&S.fase==='ronde'&&typeof denkVooruit==='function'?denkVooruit(S):antwoordNu(S);
const NET=maakNet(NETWERK);
