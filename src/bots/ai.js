/* De computerspelers: vuistregels, geen getrainde getallen. bedenk(S) geeft een geldig antwoord op S.vraag.
   Ze letten op de missies, op hun eigen beginhoofdstad en op wie er bijna wint. Ze kijken nooit naar de kaarten van een ander, alleen naar hoeveel het er zijn.
   waarde(S,p) schat hoe vaak speler p dit potje wint (0 tot 1); daar rekent politiek.js mee. */
const ONBEKEND=99,BUUR=T.map(t=>t.n);
const licht=S=>({...S,o:S.o.slice(),a:S.a.slice(),c:S.c.slice(),hand:S.hand.slice(),pas:S.pas.slice(),up:S.up.slice(),bom:S.bom.slice()});
const zonder=(L,p,c)=>{const h=L.hand[p].slice();h.splice(h.indexOf(c),1);L.hand[p]=h;return L};
// vrede die iemand beloofde maakt zijn legers minder dreigend, zover je hem vertrouwt
let VT=new WeakMap();const vrede=(S,p)=>{if(!S.pol)return null;let m=VT.get(S.pol);if(!m)VT.set(S.pol,m=[]);return p in m?m[p]:m[p]=vredeTabel(S,p)};

const ruis=S=>S.sterkte===0?.4+Math.random()*1.2:.9+Math.random()*.2;
const landWaarde=(S,f)=>1+boerenOp(S,f)*1.1+(f===0?3:hoofd(S,f)?2.2:0)+(T[f].t==='W'?.5:0)+(heeftGebouwd(S,f,'vest')+heeftGebouwd(S,f,'toren'))*.9-(isVulk(f)?.6:0);
/* wat de open missies, het halve punt en de eigen hoofdstad nu waard zijn voor p */
const doelWaarde=(S,p)=>{let v=0;for(const k of openZ(S))if(!S.gehaald[p].includes(k)){const x=Math.min(1,MISSIE[k].v(S,p)/MISSIE[k].n);v+=MISSIE[k].p*(x>=1?(S.scoorde[p]?4:9):x*x*4)}
 for(const q of STOELEN)if(q!==p&&S.punten[q]>=REGELS.winPunten-1&&S.o[S.thuis[q]]!==q)v+=14;if(S.o[S.thuis[p]]!==p)v-=S.punten[p]>=REGELS.winPunten-2?14:5;if(S.half<0&&S.o[0]===p)v+=2;return v};
const dreiging=(S,p,f)=>{const vt=vrede(S,p);return T[f].n.reduce((d,n)=>{const q=S.o[n];return q===p||S.muur.length&&!isSpuwer(S,q)&&muurOp(S,f,n)?d:d+(q<0?.2:(.8+S.a[n]*.35)*(vt?vt[(q*4+p)*NV+f]:1))},0)};
const als=(S,f,p,doen)=>{const q=S.o[f],b=S.buit[p];S.o[f]=p;if(q>=0)S.buit[p]={n:b.n+1,wie:[...new Set([...b.wie,q])]};const u=doen();S.o[f]=q;S.buit[p]=b;return u};
const PERKANS=30; // zoveel punten van de vuistregels zijn samen ongeveer een hele winstkans

/* hoe goed staat iemand ervoor, en daaruit de kans dat p wint */
const stand=(S,q)=>{if(S.rd>0&&!S.o.includes(q))return -99;let v=punten(S,q)*9+doelWaarde(S,q)*.8+S.klein[q].length*.8+(S.pas[q]?0:S.hand[q].length*.9)+S.up[q].length*1.5;
 for(let f=0;f<NV;f++)if(S.o[f]===q){const d=dreiging(S,q,f);v+=landWaarde(S,f)*.9+Math.min(12,S.a[f])*.4-Math.max(0,d-S.a[f]*.6)*.12*landWaarde(S,f)}return v};
const waarde=(S,p)=>{if(S.einde)return +(S.einde.p===p);const s=STOELEN.map(q=>stand(S,q)),t=14-S.rd,m=Math.max(...s);let n=0;for(const x of s)n+=Math.exp((x-m)/t);return Math.exp((s[p]-m)/t)/n+(S.pol&&S.pol.stijl?stijlX(S,p)*.3:0)};

/* wat een contract op f nu voor p waard is, en de beste plek voor een muur van De Waterspuwers */
const LOON=(S,p,k,n)=>k===0?n*.45:k===1?Math.min(n,REGELS.kleinMax-S.klein[p].length)*.8:n*1.5*(9-S.rd)/8;
const contractWaarde=(S,p,f)=>{const c=contractOp(S,p,f);return c?LOON(S,p,c.k,pactLoon(c.k,S.pact[p].st[c.k]+1))+.3*(8-S.rd)/7:0};
const besteMuur=(S,p)=>{let b=null;for(const i of van(S,p))for(const j of muurVrij(S,i)){const q=S.o[j];if(q===p)continue;const u=(q>=0&&!isSpuwer(S,q)?(.8+S.a[j]*.35)*landWaarde(S,i)*.14+(i===S.thuis[p]?.6:0):0)+(S.a[i]>1&&S.a[j]?Math.max(0,kans(S.a[i],S.a[j],heeft(S,i,'toren')+1,heeft(S,j,'vest'))[0]-kansOp(S,i,j)[0])*landWaarde(S,j)*.9:0);if(!b||u>b.u)b={u,van:i,naar:j}}return b};
/* alle aanvallen die iets zijn, de beste eerst: {u, van, naar, w: de kans dat hij lukt} */
const aanvallen=(S,p,heer=0,min=.4,alleen)=>{const H=isHorde(S,p)?FACTIE.horde.winst*.45:0;const v0=doelWaarde(S,p),l=[],pt=STOELEN.map(q=>punten(S,q)),top=Math.max(...pt);for(const i of aanvallers(S,p,alleen))for(const j of doelen(S,p,i,alleen)){const n=S.a[i],[w,r]=S.a[j]?kansOp(S,i,j,heer):[isVulk(j)?1-3**-n:1,n];if(w<min||S.a[i]===1&&(landWaarde(S,i)>=landWaarde(S,j)||S.a[j]))continue;const q=S.o[j];
 let u=w*(landWaarde(S,j)*.9+als(S,j,p,()=>doelWaarde(S,p))-v0)+(q>=0?w*S.a[j]*.12:0)+(H&&S.a[j]?w*H:0)+w*contractWaarde(S,p,j);if(q>=0&&pt[q]>=top)u*=1.18;
 u-=(1-w)*S.a[i]*.35+w*Math.max(0,S.a[i]-r)*.18;const gevaar=buren(S,i).reduce((m,y)=>S.o[y]>=0&&S.o[y]!==p&&y!==j?Math.max(m,S.a[y]):m,0);if(gevaar>3)u-=landWaarde(S,i)*.35+(i===S.thuis[p]?3:0);
 l.push({u:u*ruis(S)+(q>=0&&S.pol?polZet(S,p,j)*PERKANS:0),van:i,naar:j,w})}return l.sort((a,b)=>b.u-a.u)};
const besteAanval=(S,p,heer=0,alleen)=>aanvallen(S,p,heer,.4,alleen)[0];
/* De Sloopmeester: elke stad in het veroverde gebied is legers waard */
const sloopAanval=(S,p,n)=>aanvallen(S,p).map(a=>({...a,u:a.u+a.w*S.c[a.naar].length*n*.45})).sort((a,b)=>b.u-a.u)[0];
/* het oordeel van De Horde: hoe goed is de aanval op f als daar nog maar weinig staat? */
const naOordeel=(S,p,f)=>{const a=S.a[f],c=S.c[f],m=S.muur;S.a[f]=a?heeftGebouwd(S,f,'vest')?Math.ceil(a/2):1:0;S.c[f]=[];S.muur=m.filter(x=>x.a!==f&&x.b!==f);const b=besteAanval(S,p,0,f);S.a[f]=a;S.c[f]=c;S.muur=m;return Math.max(0,b?b.u:0)};
/* dezelfde aanvallen in winstkans, voor politiek.js: {a:{van,naar}, x} */
const aanvalplan=(S,p,extra,min,tweede,lijst)=>{const nu=waarde(S,p),pol=S.pol;const l=aanvallen({...S,pol:null,sterkte:1},p,0,min).map(a=>({a:{van:a.van,naar:a.naar},x:nu+a.u/PERKANS}));S.pol=pol;if(lijst)lijst.push(...l);return l[0]||null};
const besteBouw=(S,p)=>{const v0=doelWaarde(S,p);let b=null;for(const f of bouwbaar(S,p))for(const s of ['boer','vest','toren']){if(!kanStad(S,f,s))continue;const c=S.c[f];S.c[f]=[...c,s];const d=dreiging(S,p,f),st=stijlVan(S,p),u=(doelWaarde(S,p)-v0+(s==='boer'?1.9*(8-S.rd)/7:s==='vest'?.4+d*.14:.5+d*.12)-(s==='boer'&&d>4?.5:0))*ruis(S)+(st?st[s]*PERKANS:0);S.c[f]=c;if(!b||u>b.u)b={u,f,s}}return b};
const besteZet=(S,p,l)=>l.map(f=>[f,dreiging(S,p,f)*(1+landWaarde(S,f)*.12)+(f===S.thuis[p]?1.5:0)-S.a[f]*.18+Math.random()]).sort((a,b)=>b[1]-a[1])[0]?.[0];
const besteLoop=(S,p,v)=>{const l=lopers(S,p,v),v0=doelWaarde(S,p);let b=null;for(const i in l){if((v.stil||[]).includes(+i))continue;const di=dreiging(S,p,+i);for(const j in l[i]){const nieuw=S.o[j]!==p,g=nieuw?landWaarde(S,+j)+als(S,+j,p,()=>doelWaarde(S,p))-v0+contractWaarde(S,p,+j)-(isVulk(+j)?1:0):dreiging(S,p,+j)*.5-di-.5-(isVulk(+j)?4:0),m=l[i][j],n=nieuw?Math.min(m,isVulk(+j)?3:di>2?1:2):di>1?Math.floor(m/2):m;if(n>0&&g>.2&&(!b||g>b.g))b={g,van:+i,naar:+j,n}}}return b};
/* De Oogst: veel bij mij, weinig bij een ander, liefst waar het dreigt */
const besteOogst=(S,v)=>{let b=null;for(let f=0;f<NV;f++){const u=oogstLanden(S,v,f).reduce((n,x)=>n+(S.o[x]===v.p?.6+Math.min(.4,dreiging(S,v.p,x)*.08):S.o[x]<0?-.15:-.35)*oogstBij(f,x),0);if(!b||u>b.u)b={f,u}}return b};
const oordeelDoel=(S,p,sterk=plus(S,p,4))=>{const H=isHorde(S,p);let b=null;for(const f of bomVelden(S,{p,sterk})){const C=contractWaarde(S,p,f);if(S.o[f]===p||S.o[f]<0&&!H&&!C||!S.a[f]&&!C)continue;const n=S.a[f],dood=n-(heeftGebouwd(S,f,'vest')?Math.ceil(n/2):1),u=(S.o[f]<0?0:dood*.6+S.c[f].length*.9)+(buren(S,f).some(x=>S.o[x]===p)?1:0)+(S.o[f]<0?0:punten(S,S.o[f])*.2+(S.pol?polZet(S,p,f)*PERKANS:0))+(H?naOordeel(S,p,f):0)+C;if(!b||u>b.u)b={f,u}}return b};
/* welke kaart kun je het beste missen? laag = eerst weg */
const WEG={14:1,1:2,2:3,5:3,4:3,10:4,9:4.5,7:5,6:5,11:5},slechtste=(S,p)=>[...S.hand[p]].sort((a,b)=>WEG[a]+plus(S,p,a)-WEG[b]-plus(S,p,b))[0];
const kaartWaarde=(S,p,c)=>{if(!kanEffect(S,p,c))return -9;const P=isPact(S,p),W=isSpuwer(S,p),M=()=>Math.max(0,besteMuur(S,p)?.u||0),u=plus(S,p,c),A=h=>Math.max(0,besteAanval(S,p,h)?.u||0),B=()=>Math.max(0,besteBouw(S,p)?.u||0);
 return {2:()=>(P?Math.max(0,...S.pact[p].c.map(x=>contractWaarde(S,p,x.f))):1.2)+(S.rd<5?1.5:.4)*(u?1.7:1),1:()=>Math.max(...kaartKeus(S,{p,wat:'speel'}).filter(x=>x!==2).map(x=>kaartWaarde(S,p,x)),1)-.2,10:()=>W?A(0)*1.5+M()*(u?1.8:1)+.2:A(1)*1.5+.2,11:()=>P?pactLoon(0,S.pact[p].st[0]+(u?2:1))*.6+(8-S.rd)*.1:besteOogst(S,{p,sterk:u}).u,6:()=>isHorde(S,p)?Math.max(0,sloopAanval(S,p,FACTIE.horde.sloop[u?1:0])?.u||0)+.1:B()*(P?u?1.8:1:u?2.5:1.8)+.5+.4*Math.min(3,(P?1:2)+(u?1:0))+(u?.8:.4)+(W?M():0)+(P?(8-S.rd)*.15:0),5:()=>u?2.9:1.8,4:()=>(oordeelDoel(S,p)?.u||0)*.9-.5,7:()=>isHorde(S,p)?FACTIE.horde.legers[u?1:0]*.6+A(0)*.9:W?M()+A(0)*(u?1.1:.9)+.3:B()*(u?1.75:.9)+A(0)*.8,9:()=>1.4+Math.max(1.5,A(0),B())*(u?1.5:1)}[c]()+stijlKaart(S,p,c)*PERKANS};
const volloop=(S,p)=>S.klein[p].length+manaPlus(S,p)>REGELS.kleinMax; // volgende ronde komt er meer dan je mag bewaren

/* alles wat p nu in zijn beurt kan doen, de beste eerst: {u, a} */
const zetten=(S,p,v)=>{const l=[{u:.3,a:v.mag?{k:'klaar'}:{k:'pas'}}],A=besteAanval(S,p),vl={over:REGELS.loop,nieuw:0},L=besteLoop(S,p,vl);
 /* een minor arcana afleggen: liefst voor een goede aanval, en eerder als de hand volloopt (dan is er genoeg over om te redden) */
 if(v.klein&&S.klein[p].length){const n=S.klein[p].length,c=S.klein[p][0],prijs=volloop(S,p)?.5:n>1?1.1:1.7;if(A&&A.w>.5)l.push({u:A.u-prijs,a:{k:'aanval',c}});if(isSpuwer(S,p)){const m=besteMuur(S,p);if(m)l.push({u:m.u-prijs*.8,a:{k:'muur',c}})}if(L)l.push({u:Math.min(2,L.g*.6)-prijs,a:{k:'loop',c}})}
 if(v.groot&&S.hand[p].length){if(S.hand[p].length>2)l[0].u=.05;for(const c of new Set(S.hand[p]))if(c!==ONBEKEND)l.push({u:kaartWaarde(S,p,c)*ruis(S),a:{k:'effect',c}});const c=slechtste(S,p);if(A)l.push({u:A.u,a:{k:'aanval',c}});if(L)l.push({u:Math.min(2,L.g*.6),a:{k:'loop',c}})}
 return l.filter(z=>z.u>-5).sort((a,b)=>b.u-a.u)};
const beurtplan=(S,p)=>{const b=zetten(S,p,{groot:1,klein:1})[0];return {x:waarde(S,p)+Math.max(0,b.u)/PERKANS,a:b.a}};

const SPEELT={
 opzet:(S,v)=>v.groepen.length?{f:besteZet(S,v.p,van(S,v.p))}:{klaar:1},
 beurt:(S,v)=>zetten(S,v.p,v)[0].a,
 acties(S,v){const p=v.p,w={aanval:besteAanval(S,p)?.u||-1,bouw:(besteBouw(S,p)?.u||0)+.1,drie:1.5,tien:besteLoop(S,p,{over:REGELS.loop,nieuw:0})?.05:-1,loop:besteLoop(S,p,{vrij:1,nieuw:0})?5:-1},k=[...v.lijst].sort((a,b)=>w[b]-w[a])[0];return w[k]>0?{k}:{klaar:1}},
 extra(S,v){const p=v.p,over=volloop(S,p)?1:0;return (v.wat==='sterk'?S.rd<5+over:(besteBouw(S,p)?.u||0)>1.3-over)?{ja:1}:{klaar:1}},
 aanval(S,v){const b=v.sloop?sloopAanval(S,v.p,v.sloop):besteAanval(S,v.p,v.heer||0,v.doel);return b&&b.u>-.5?{van:b.van,naar:b.naar}:{}},
 zetmuur(S,v){const b=besteMuur(S,v.p);if(b)return {van:b.van,naar:b.naar};if(!v.vast)return {klaar:1};const f=muurVan(S,v.p)[0];return {van:f,naar:muurVrij(S,f)[0]}},
 voltooi:(S,v)=>({f:[...S.pact[v.p].c].sort((a,b)=>contractWaarde(S,v.p,b.f)-contractWaarde(S,v.p,a.f))[0].f}),
 oogst:(S,v)=>({f:besteOogst(S,v).f}),
 bouw(S,v){const b=besteBouw(S,v.p);return {f:b.f,s:b.s}},
 loop(S,v){const p=v.p;if(v.strijd===undefined){const b=besteLoop(S,p,v);return b?{van:b.van,naar:b.naar,n:b.n}:{klaar:1}}
  const l=lopers(S,p,v),g=S.g,w=v.strijd===g.naar;let b=null;for(const i in l)for(const j in l[i])if(w&&+i===v.strijd?kansNu(S)[0]>.8:+j===v.strijd&&+i!==v.strijd){const n=+i===v.strijd?l[i][j]:Math.min(l[i][j],Math.max(1,S.a[i]-1));if(!b||n>b.n)b={van:+i,naar:+j,n}}return b||{klaar:1}},
 plaats:(S,v)=>v.over?{f:besteZet(S,v.p,van(S,v.p)),n:Math.max(1,Math.ceil(v.over/2))}:{klaar:1},
 plaats1:(S,v)=>({f:besteZet(S,v.p,van(S,v.p))}),
 kiesKaart(S,v){const p=v.p,l=kaartKeus(S,v);if(v.wat==='sterk'){const r=[6,9,7,10,11,5,4,2,1,14];return {c:[...l].sort((a,b)=>r.indexOf(a)-r.indexOf(b))[0]}}return {c:l.map(c=>[c,c===2?.5:kaartWaarde(S,p,c)]).sort((a,b)=>b[1]-a[1])[0][0]}},
 muur(S,v){const u=b=>S.o[b]>=0&&S.o[b]!==v.p?S.a[b]+1:S.o[b]===v.p?-5:0;return {n:[...muurVrij(S,v.f)].sort((a,b)=>u(b)-u(a)).slice(0,v.n)}},
 bom(S,v){const b=oordeelDoel(S,v.p,v.sterk),l=bomVelden(S,v);return {f:b?b.f:l.find(f=>S.o[f]!==v.p)??l[0]}},
 schuif(S,v){const d=S.a[v.f];if(d<4&&!S.c[v.f].length)return {};const s=f=>S.o[f]>=0?S.a[f]:0,b=wendDoel(S,v.f,v.ver).filter(f=>S.o[f]!==v.p).sort((a,b)=>s(b)-s(a))[0];return b===undefined?{}:{naar:b}},
 /* houden als het land te houden is en de steden nog iets opleveren, anders vernietigen voor legers */
 steden(S,v){const {p,f,n}=v,c=S.c[f],tl=s=>heeftGebouwd(S,f,s),vast=Math.max(.1,Math.min(.95,.9-(dreiging(S,p,f)-S.a[f]*.5)*.12)),nut=tl('boer')*1.9*(REGELS.rondes-S.rd)/6+(tl('vest')+tl('toren'))*.9,met=doelWaarde(S,p);S.c[f]=[];const leeg=doelWaarde(S,p);S.c[f]=c;
  return {k:met-leeg+nut*(vast-(1-vast)*.7)>=n*REGELS.sloopLegers*.8?'houd':'sloop'}},
 over(S,v){const p=v.p,m=v.max,a=dreiging(S,p,v.van),b=dreiging(S,p,v.naar),wv=landWaarde(S,v.van)+(v.van===S.thuis[p]?4:0),blijf=Math.max(1,Math.min(m-1,Math.round(m*a*wv/(a*wv+b*landWaarde(S,v.naar)*1.5+.01))));return {n:m-blijf}},
 zien:()=>({}),
 moment(S,v){const g=S.g,w=v.w,p=v.p,k=kansNu(S)[0],winst=w?1-k:k,veel=g.wacht[w],heb=momentKaarten(S,w),mag=(c,h)=>heb.includes(c)&&gevechtKan(S,w,c).includes(h),belang=landWaarde(S,g.naar)+(w&&g.naar===S.thuis[p]?5:0),eigen=w?S.a[g.naar]:g.n;
  if(w&&!g.worp&&winst<.5&&belang>2&&mag(14,'effect'))return {k:'effect',c:14};
  /* legers erbij halen met 10 beweging, als dat het gevecht kan keren */
  if(winst>.08&&winst<.6&&belang>2&&!veel){const s=S.klein[p].find(c=>mag(c,'loop')),x=s!==undefined&&metGevecht(S,w,()=>SPEELT.loop(S,gevechtVraag(S,w,0)));if(x&&x.n>=3&&x.naar===(w?g.naar:g.van))return {k:'loop',c:s}}
  /* redden met een minor arcana gaat voor redden met een gewone kaart */
  if(veel>=1&&S.klein[p].length>(veel>1?0:2)){const s=S.klein[p].find(c=>mag(c,'red'));if(s!==undefined)return {k:'red',c:s}}
  if(veel>=3||veel>=2&&veel>=eigen&&belang>2.5){const s=S.hand[p].length>1||veel>3?slechtste(S,p):undefined;if(s!==undefined&&mag(s,'red'))return {k:'red',c:s}}
  if(winst>.15&&winst<.65&&belang>2)for(const c of [10,5])if(mag(c,'effect'))return {k:'effect',c};
  if(v.stop&&k<.3-stijlDoor(S,p)*10)return {k:'stop'};return {k:'niets'}}};
const antwoordNu=S=>{VT=new WeakMap();return SPEELT[S.vraag.t](S,S.vraag)};
const bedenk=S=>S.sterkte===2&&S.vraag.t==='beurt'&&typeof denkVooruit==='function'?denkVooruit(S):antwoordNu(S);
