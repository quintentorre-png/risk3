// Standaard 3 spelers op De tweesprong (BORD=slang: 4 op De slang). De bots zijn getraind met 4 spelers.
// Balans meten met de regels van nu, zonder facties. node meting.js taken.json uit.json
// Een taak: {naam, n, van, regels:{hoofdMana:..}, hoofd:x (alle hoofdsteden zoveel mana, midden 1 meer), wie: krijgt speler z%4 iets anders:
//  {start:+mana aan het begin, per:+mana per ronde, geen:1 (nooit inkomen), ban:kaart, up:kaart}}
const G=require('./spel.js'),NET=process.env.NET||'i1.json',T0=G.T.map(t=>t.m),R0={...G.REGELS,};
const ZIT=G.STOELEN,N=ZIT.length; // wie er meespelen
const plus=(o,k,x=1)=>o[k]=(o[k]||0)+x;
const soort=(v,a)=>v.t==='beurt'&&a.sterk?(a.c===6?'tweede stad':a.c===2?'nog een upgrade':'ander'):v.t==='kiesKaart'?'nog een upgrade':v.t==='bom'?'tweede oordeel':v.t==='dank'?'De Geliefden':v.t==='dwaas'?'De Toren op hand':v.t+' '+(a.k||'');
exports.doe=t=>{Object.assign(G.REGELS,R0,t.regels||{});G.T.forEach((l,f)=>{if(T0[f]!==undefined)l.m=T0[f];if(t.hoofd!==undefined&&l.t==='C')l.m=t.hoofd+(T0[f]>2?1:0);if(t.veld!==undefined&&l.t==='3')l.m=t.veld});
 const u={n:0,w:0,rd:{},in:{},uit:{},stand:{},krap:{},tel:{},eind:0,eindw:0,plek:[0,0,0,0],ef:{},hand:{},af:{},wief:{},hoe:{},max:{},bij:{},mw:[0,0,0,0],aanval:{},leeg:{},leegeind:0,rondes:0,max1:0,meeste:{},los:{},groot:[0,0,0,0]},W=t.wie||{};
 for(let i=0;i<t.n;i++){const z=t.van+i,wie=z%N,ZE=W.paar&&N===4?[z%2,z%2+2]:[wie];let rd=0,voor=null,voordw=null,ov=null,doel=null,leeg={};
  const S=G.speel({zaad:z,stoelen:[0,1,2,3].map(()=>({net:NET,praat:1})),start:S=>{if(W.start)for(const w of ZE)S.mana[w]=Math.max(0,S.mana[w]+W.start);if(W.ban)S.ban=[0,1,2,3].map(p=>ZE.includes(p)?W.ban:0);if(W.up)for(const w of ZE)S.up[w].push(W.up)},
   op:(S,a,d)=>{if(d)return;if(W.gul&&ZE.includes(S.vraag.p)||t.gul){const v=S.vraag,p=v.p,g=W.gul||t.gul; // gul: geeft mana uit zodra het kan. 1 = altijd bijbetalen, 2 = ook die kaarten altijd voor hun effect spelen
     if(v.t==='beurt'){if(g>1&&(a.k==='loop'||a.k==='aanval')&&[2,6,8].includes(a.c)&&G.kanEffect(S,p,a.c,a.c!==8)){a.k='effect';S.plan={}}
      if(a.k==='effect'&&(a.c===2||a.c===6)&&!a.sterk&&G.kanEffect(S,p,a.c,true))a.sterk=1}
     if(v.t==='dank'&&S.mana[p]>=v.prijs)a.ja=1;if(v.t==='kiesKaart'&&v.prijs&&a.klaar){const l=G.kaartKeus(S,v);if(l.length){delete a.klaar;a.c=l[0]}}}
    voor=S.mana.slice();voordw=S.dw?{v:S.dw.v,a:S.dw.a}:null;ov=S.o.slice();const v=S.vraag;if(v.t==='beurt'){for(const c of new Set(S.hand[v.p]))plus(u.hand,c);if(a.k==='effect'){plus(u.ef,a.c);if(v.p===wie)plus(u.wief,a.c)}else if(a.c)plus(u.af,a.c)}
    // bijbetalen: kon het, en deed hij het?
    const m=S.mana[v.p];if(v.t==='beurt'&&a.k==='effect'&&(a.c===2||a.c===6))plus(u.bij,a.c+(m<G.KAART[a.c][2]?' te weinig':a.sterk?' betaald':' niet gewild'));if(v.t==='dank')plus(u.bij,'8 '+(m<v.prijs?'te weinig':a.ja?'betaald':'niet gewild'))},
   na:(S,v,a)=>{const nieuw=S.rd!==rd;
    if(v.t==='aanval'&&a.naar!==undefined){doel=a;plus(u.aanval,'n');plus(u.aanval,ov[a.naar]>=0?'speler':S.g?'barbaren':'leeg');doel.p=v.p;doel.open=1}
    for(let f=0;f<G.NV;f++){const o=ov[f],nu=S.o[f];if(o===nu)continue;
     if(doel&&doel.open&&f===doel.naar&&nu===doel.p){plus(u.aanval,'gewonnen');doel.open=0}
     if(o>=0&&nu<0){if(S.knal===f||nieuw)plus(u.leeg,'oordeel');else if(doel&&f===doel.van){plus(u.leeg,S.o[doel.naar]===doel.p?'na winst':'na verlies');if(S.o[doel.naar]===doel.p)leeg[f]=[o,S.rd]}else plus(u.leeg,'anders')}
     if(o<0&&nu>=0&&leeg[f]){const [q,r]=leeg[f];plus(u.leeg,nu===q?'terug van zichzelf':'gepakt door ander');if(nu!==q&&r===S.rd)plus(u.leeg,'gepakt zelfde ronde');delete leeg[f]}}
    if(v.t==='over')plus(u.aanval,a.n===v.max?'keuze: alles mee':a.n===1?'keuze: 1 mee':'keuze: deel mee');for(const p of ZIT){let d=S.mana[p]-voor[p];
     if(nieuw&&S.rd>1){let g=0;for(let f=0;f<G.NV;f++)if(S.o[f]===p){const m=G.manaVan(S,f);if(m){plus(u.in,G.T[f].t==='C'?'hoofdstad':'manaveld',m);g+=m}}d-=g;}
     if(d>0)plus(u.in,v.t==='beurt'&&a.k==='effect'&&a.c===3?'De Volle Kelk':'buit en rest',d);
     if(d<0)plus(u.uit,soort(voordw&&v.t==='dwaas'&&!a.steel?voordw.v:v,voordw&&v.t==='dwaas'&&!a.steel?voordw.a:a),-d)}
    if(nieuw){rd=S.rd;const l=S.a.filter((x,f)=>S.o[f]>=0),mx=Math.max(...l);plus(u.meeste,rd,mx);plus(u.los,rd,S.o.filter((o,f)=>o<0&&!S.a[f]).length);if(rd>1){if(W.per)S.mana[wie]=Math.max(0,S.mana[wie]+W.per);if(W.geen)for(const w of ZE){let g=0;for(let f=0;f<G.NV;f++)if(S.o[f]===w)g+=G.manaVan(S,f);S.mana[w]=Math.max(0,S.mana[w]-g)}}
     for(const p of ZIT){plus(u.tel,rd);plus(u.stand,rd,S.mana[p]);if(S.mana[p]<2)plus(u.krap,rd);if(S.mana[p]>=10)plus(u.max,rd)}}}});
  u.n++;for(const p of ZIT)for(let f=0;f<G.NV;f++)if(S.o[f]===p&&S.a[f]>u.max1)u.max1=S.a[f];u.leegeind+=S.o.filter((o,f)=>o<0&&!S.a[f]).length;if(ZE.includes(S.einde.p))u.w++;plus(u.rd,S.rd);plus(u.hoe,S.einde.hoe+'');u.plek[S.orde.indexOf(S.einde.p)]++;u.eind+=S.mana.reduce((a,b)=>a+b)/N;u.eindw+=S.mana[S.einde.p];u.mw[S.mana.filter((m,p)=>p!==S.einde.p&&m>S.mana[S.einde.p]).length]++}
 return u};
const tel=(a,b)=>{for(const k in b)if(typeof b[k]==='object'){a[k]=a[k]||(Array.isArray(b[k])?[]:{});tel(a[k],b[k])}else a[k]=(a[k]||0)+b[k];return a};
if(require.main===module){const fs=require('fs'),L=JSON.parse(fs.readFileSync(process.argv[2])),T=[];L.forEach((l,j)=>{for(let i=0;i<l.n;i+=10)T.push({...l,j,van:l.van+i,n:10})});
 require('./pool.js')(__filename,T).then(r=>{const u=L.map(()=>({}));r.forEach((x,i)=>tel(u[T[i].j],x));fs.writeFileSync(process.argv[3],JSON.stringify(L.map((l,j)=>({...l,u:u[j]}))));
  L.forEach((l,j)=>{const x=u[j],p=x.w/x.n;console.log(l.naam.padEnd(34),'wint',(100*p).toFixed(1),'±',(196*Math.sqrt(p*(1-p)/x.n)).toFixed(1),' eind',(x.eind/x.n).toFixed(1),' start ronde',[2,3,4,5,6,7].map(r=>(x.stand[r]/x.tel[r]).toFixed(1)).join(' '))})})}
