// Computerspelers: denken één beurt vooruit. bedenk(S) geeft een antwoord op S.vraag en gebruikt nooit de kaarten of stenen van een ander.
const licht=S=>({...S,o:S.o.slice(),a:S.a.slice(),c:S.c.map(x=>x.slice()),mana:S.mana.slice(),h:{...S.h},z:{...S.z},bom:S.bom.map(b=>({...b}))});
const waarde=(S,p)=>{let v=0;const pol=S.pol&&S.pol.slim[p],dk=pol&&S.denk&&S.denk.p===p?S.denk.w:null;const slot=S.rd>=REGELS.vanafRonde-1;
 for(let f=0;f<33;f++){if(S.o[f]!==p)continue;const c=S.c[f];
  let w=1+(T[f].t==='F'?.4:0)+(S.ms.includes(f)?.55:0)+(f===0?1.1:0)+(c.includes('boer')?.75:0)+(c.includes('toren')?.75:0)+(c.includes('vest')?.45:0)+.06*(SLOTS[T[f].t]-c.length);
  let g=0;for(const n of T[f].n)if(S.o[n]>=0&&S.o[n]!==p&&S.a[n]>2){const k=kans(S.gevechtsoort,S.a[n]-1,S.a[f],T[n].t==='D'?1:0,(T[f].t==='M')+c.includes('vest'))[0]*(pol?1-veilig(S,S.o[n],p,f):1);if(k>g)g=k}
  v+=w*(1-.42*g)+.075*Math.min(S.a[f],14)}
 for(const b of S.bom)if(S.o[b.f]===p)v-=.09*(S.a[b.f]-1)+(S.c[b.f].length?.5:0)+(b.zwaar?1:0);else if(S.o[b.f]>=0)v+=.03*S.a[b.f];
 v+=.13*Math.min(S.mana[p],14);
 const tl=[0,0,0,0];CAT.forEach((k,j)=>{const h=houder(S,k),i=zegel(S,k),x=i[3](p),m=Math.max(i[2],x,h>=0?i[3](h):0),w=S.stijl[p][j];if(h>=0)tl[h]++;v+=w*(h===p?3:Math.min(1,x/m)*.9)-(h>=0&&h!==p?.4:0)});
 if(tl[p]>=3)v+=slot?9:2;
 for(let q=0;q<4;q++)if(q!==p&&tl[q]>=3)v-=dk&&dk[q]?dk[q]:slot?(S.rd>=REGELS.vanafRonde&&S.gekeken[q]&&S.rd<REGELS.rondes?4:13):1.5;else if(q!==p&&tl[q]===2&&slot)v-=.8;
 return v+(S.sterkte?0:Math.random()*2.4)};
// goedkoopste kaart om af te leggen
const NUT=[0,1,1.6,3.4,2.2,1.8,3.2,3,.8,4,2.6,2.4];
const laagste=(S,p,niet)=>S.hand[p].filter(c=>c!==niet).sort((a,b)=>NUT[a]+(plus(S,p,a)?1:0)-NUT[b]-(plus(S,p,b)?1:0))[0];
// beste losse stappen achter elkaar
const looplan=(S,p,v,max=5)=>{const L=licht(S),w={...v},stappen=[];let nu=waarde(L,p);
 while(stappen.length<max&&w.over>0){let b=null;const l=lopers(L,p,w);
  for(const f in l)for(const n in l[f]){const m=l[f][n],d=w.vrij||w.buur?1:0;for(const k of new Set([1,Math.ceil(m/2),m])){const a=L.a[f],o=L.o[n];L.a[f]-=k;L.a[n]+=k;L.o[n]=p;const x=waarde(L,p);L.a[f]=a;L.a[n]-=k;L.o[n]=o;if(x>nu+.05&&(!b||x-k*.005>b.x))b={x,s:{van:+f,naar:+n,n:k}}}}
  if(!b)break;const s=b.s,d=w.vrij||w.buur?1:bereik(L,p,s.van)[s.naar];L.a[s.van]-=s.n;L.a[s.naar]+=s.n;if(L.o[s.naar]!==p)w.nieuw=(w.nieuw||0)+1;L.o[s.naar]=p;w.over-=d*s.n;stappen.push(s);nu=waarde(L,p)}
 return [stappen,nu]};
const aanvalplan=(S,p,extra=0,min=.3,lijst=null)=>{let b=null;const pol=S.pol&&S.pol.slim[p],dk=pol&&S.denk&&S.denk.p===p?S.denk.w:null;for(const f of aanvallers(S,p))for(const n of doelen(S,p,f)){const at=S.a[f]-1;if(at<2&&S.a[n]>1)continue;
  const g={van:f,naar:n,heer:extra};let [q,e]=kans(S.gevechtsoort,at,S.a[n],bonusA(S,g),bonusV(S,n));if(S.o[n]>=0&&S.hand[S.o[n]].length)q*=.85;if(q<(dk&&S.o[n]>=0&&dk[S.o[n]]>6?.07:min))continue;
  const L=licht(S);L.a[f]=1;const oud=L.o[n],oa=L.a[n];L.o[n]=p;L.a[n]=Math.max(1,Math.round(e));if(oud<0)L.mana[p]+=REGELS.buit;const win=waarde(L,p);L.o[n]=oud;L.a[n]=Math.max(1,Math.ceil(oa/2));if(oud<0)L.mana[p]-=REGELS.buit;const x=q*win+(1-q)*waarde(L,p)+(pol?polZet(S,p,n):0);if(lijst)lijst.push({x,a:{van:f,naar:n}});
  if(!b||x>b.x)b={x,a:{van:f,naar:n,n:at}}}return b};
const besteVeld=(S,p,n,l=van(S,p))=>{const L=licht(S);let b=null;for(const f of l){L.a[f]+=n;const x=waarde(L,p);L.a[f]-=n;if(!b||x>b.x)b={x,f}}return b};
const besteBouw=(S,p,legers=0)=>{const L=licht(S);let b=null;for(const f of bouwbaar(S,p))for(const s of ['boer','toren','vest']){if(L.c[f].includes(s))continue;L.c[f].push(s);L.a[f]+=legers;const x=waarde(L,p);L.c[f].pop();L.a[f]-=legers;if(!b||x>b.x)b={x,a:{f,s}}}return b};
const besteBom=(S,p)=>{let b=null;for(let f=0;f<33;f++){const q=S.o[f];if(q===p)continue;let g=f,n=0;while(S.pijl[g]!==undefined&&n++<33)g=S.pijl[g];const z=S.o[g];if(z===p||S.a[g]<4)continue;const x=.1*(S.a[g]-1)+S.c[g].length*.5+(z>=0?.25*aantalZegels(S,z):-.5)+(g===0?.5:0)+(S.pol&&S.pol.slim[p]?polZet(S,p,g):0);if(!b||x>b.x)b={x,f}}return b};
const beurtplan=(S,p)=>{const nu=waarde(S,p),m=S.mana[p],H=[...new Set(S.hand[p])],laag=laagste(S,p),over=S.rondes||REGELS.rondes-S.rd;let b={x:nu-.35,a:{k:'pas'}};
 const kan=(x,a,plan)=>{if(S.sterkte===0)x+=Math.random()*1.5;if(x>b.x)b={x,a,plan}};
 if(S.z.varia==='wonder'&&S.z.wonder===null&&m>=REGELS.wonder){const L=licht(S);L.mana[p]-=REGELS.wonder;for(const f of van(S,p)){L.z.wonder=f;const x=waarde(L,p)+.06*S.a[f];if(x>nu+.3)kan(x+4,{k:'wonder',f})}}
 const geen=c=>.12*NUT[c];
 const aan=aanvalplan(S,p);if(aan)kan(aan.x-geen(laag),{k:'aanval',c:laag},{aanval:aan.a});
 {const [s,x]=looplan(S,p,{over:REGELS.loop});if(s.length)kan(x-geen(laag),{k:'loop',c:laag},{loop:s})}
 for(const c of H)for(const st of [false,true]){if(!kanEffect(S,p,c,st))continue;const k=kost(S,p,c,st),s=st||plus(S,p,c),L=licht(S);L.mana[p]-=k;const a={k:'effect',c,sterk:st};
  if(c===10){const z=aanvalplan(L,p,s?1:0);if(z)kan(z.x+.7,a,{aanval:z.a})}
  if(c===9){const z=besteVeld(L,p,s?5:3);if(z){L.a[z.f]+=s?5:3;const [l,x]=looplan(L,p,{over:s?15:10});kan(Math.max(x,z.x),a)}}
  if(c===6){const z=besteBouw(L,p,s?5:2);if(z)kan(z.x,a,{bouw:z.a})}
  if(c===7){const z=besteBouw(L,p);if(z)kan(z.x+(s?.9:.25),a,{bouw:z.a})}
  if(c===5){const z=besteVeld(L,p,s?4:2);if(z)kan(z.x+(S.bom.some(q=>S.o[q.f]===p)?1.2:0),a)}
  if(c===11){for(const f of van(L,p))L.a[f]+=(s?2:1)*((T[f].t==='F')+L.c[f].includes('boer'));kan(waarde(L,p),a)}
  if(c===3){L.mana[p]+=s?6:4;kan(waarde(L,p)+.35*(over>0),a)}
  if(c===4){const z=besteBom(S,p);if(z)kan(waarde(L,p)+z.x+(s?.9:0),a,{bom:{f:z.f}})}
  if(c===2){const n=Math.min(s?2:1,kaartKeus(S,{p,wat:'sterk'}).length);kan(waarde(L,p)+n*.13*over,a)}
  if(c===1){const t=Math.max(0,...S.af[p].filter(x=>x!==1).map(x=>NUT[x]));kan(waarde(L,p)+.22*t,a)}
  if(c===8)kan(waarde(L,p)+.12+(s?.75:0),a)}
 return b};
const bedenk=S=>{const v=S.vraag,p=v.p,P=S.plan||{};const uit=k=>{const x=P[k];if(x)delete P[k];return x};
 switch(v.t){
 case 'kaartje':return {i:S.vrijStuk[Math.floor(Math.random()*S.vrijStuk.length)]};
 case 'plaats':if(!v.over)return {klaar:1};return {f:besteVeld(S,p,1).f,n:1};
 case 'terug':{const l=terugPlek(S);return {f:l.find(f=>S.ms.includes(f))??l[0]}}
 case 'beurt':{const b=beurtplan(S,p);S.plan=b.plan||{};return b.a}
 case 'aanval':{const x=uit('aanval');if(x&&doelen(S,p,x.van).includes(x.naar)&&S.a[x.van]>x.n)return x;const b=aanvalplan(S,p,v.heer?1:0,.5);return b&&b.x>waarde(S,p)?b.a:{}}
 case 'loop':{if(v.strijd){const l=lopers(S,p,v);let b=null;for(const f in l){const m=l[f][v.naar],d=bereik(S,p,+f)[v.naar],vrij=T[f].n.some(n=>S.o[n]>=0&&S.o[n]!==p)?m-1:m;if(vrij>0&&(!b||vrij/d>b.s))b={s:vrij/d,a:{van:+f,naar:v.naar,n:vrij}}}return b?b.a:{klaar:1}}
   const q=P.loop;if(q&&q.length){const s=q.shift();if((lopers(S,p,v)[s.van]?.[s.naar]||0)>=s.n)return s}delete P.loop;const [l]=looplan(S,p,v,1);return l[0]||{klaar:1}}
 case 'bouw':{const x=uit('bouw');if(x&&bouwbaar(S,p).includes(x.f)&&!S.c[x.f].includes(x.s))return x;return besteBouw(S,p).a}
 case 'verhuisNaar':return {f:besteVeld(S,p,5,[...new Set(S.gebouwd)]).f};
 case 'plaats1':{const e=S.bom.find(b=>S.o[b.f]===p&&S.a[b.f]>2);return {f:e?e.f:besteVeld(S,p,v.n).f}}
 case 'pijl':for(const f of v.uit)if(S.bom.some(b=>b.f===f)){const l=pijlen(S,f).filter(n=>S.o[n]!==p).sort((a,b)=>(S.o[b]>=0?S.a[b]:0)-(S.o[a]>=0?S.a[a]:0));if(l.length)return {f,naar:l[0]}}
   for(const f of v.uit){if(S.pijl[f]!==undefined)continue;const l=pijlen(S,f).filter(n=>S.o[n]>=0&&S.o[n]!==p);if(l.length)return {f,naar:l[0]}}return {};
 case 'bom':return uit('bom')||{f:besteBom(S,p)?.f??0};
 case 'kiesKaart':{const l=kaartKeus(S,v),r=[0,.1,0,2.6,2,1.5,3,2.5,1.4,4,3.2,2.2];return {c:l.sort((a,b)=>v.wat==='terug'?NUT[b]-NUT[a]:r[b]-r[a])[0]}}
 case 'sloop':return {s:['toren','boer','vest'].find(s=>S.c[v.f].includes(s))};
 case 'bond':{const l=[0,1,2,3].filter(q=>q!==p).sort((a,b)=>aantalZegels(S,a)-aantalZegels(S,b)||S.a.reduce((n,x,i)=>n+(S.o[i]===a?x:S.o[i]===b?-x:0),0));const q=l.find(q=>S.mana[q]>0&&!v.nee.includes(q)&&!S.pas[q]);return q===undefined||v.nee.length>1?{q:l[0],prijs:0}:{q,prijs:1}}
 case 'deal':return {ja:!S.pas[p]&&(v.prijs<=1||v.prijs===2&&S.mana[p]>=5)&&aantalZegels(S,v.van)<3};
 case 'vecht':{const g=S.g,k=kansNu(S,g)[0];if(g.worp&&k<(S.pol&&S.pol.slim[p]&&S.denk&&g.v>=0&&S.denk.w[g.v]>6?.05:.28))return {k:'stop'};if(!g.kaart[0]&&k<.5&&g.tel[0]<2&&S.hand[p].length>1&&kanHalen(S,0)){const l=lopers(S,p,{naar:g.van,over:6});let n=0;for(const f in l)n+=l[f][g.van];if(n>=2)return {k:'versterk',c:laagste(S,p)}}return {k:'gooi'}}
 case 'steun':{const g=S.g,k=kansNu(S,g)[0];if(k<.4||k>.97||g.tel[1]>1&&!S.pas[p])return {};const l=lopers(S,p,{naar:g.naar,over:6});let n=0;for(const f in l)n+=l[f][g.naar];return n>=2&&(S.pas[p]||S.hand[p].length>2||g.naar===0)?{c:laagste(S,p)}:{}}
 case 'verdeel':{const g=S.g,s=g.st[v.w],h=s[0]>=s[1]?0:1,ik=v.w?S.a[g.naar]:g.n,ander=v.w?g.n:S.a[g.naar];return {i:Math.random()<(ik>=ander?.72:.5)?h:1-h}}
 case 'negeer':{const g=S.g,r=g.raak[1-v.w],ik=v.w?S.a[g.naar]:g.n;const max=S.pas[p]?9:g.naar===0||S.rd>=REGELS.vanafRonde?2:1;return (S.pas[p]||g.tel[v.w]<max&&(r>=2||r>=ik&&S.hand[p].length>1))?{c:laagste(S,p)}:{}}
 case 'zien':return {}}};
