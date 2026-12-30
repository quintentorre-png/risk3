// is een bord eerlijk? BORD=slang node bord.js '<stoel>' N : rondes, winst per beginplek en per geloot land, zegels, hoofdsteden
const G=require('./spel.js');if(G.STOELEN.length!==4)throw Error('deze proef rekent met 4 spelers: zet BORD=slang');exports.doe=t=>{const u={n:0,rd:{},hoe:{},beurt:[0,0,0,0],speler:[0,0,0,0],lot:{},zegelOpen:{},zegelVan:{},zegelWin:{},steden:[0,0,0,0,0,0]};const plus=(o,k,n=1)=>o[k]=(o[k]||0)+n;
 for(let i=0;i<t.n;i++){const S=G.speel({zaad:t.van+i,stoelen:[0,1,2,3].map(()=>({...t.s}))}),w=S.einde.p;u.n++;plus(u.rd,S.rd);plus(u.hoe,S.einde.hoe);u.beurt[S.orde.indexOf(w)]++;u.speler[w]++;
  for(let p=0;p<4;p++){for(const f of S.los?S.los[p]:[S.lot[p]]){const l=u.lot[f]=u.lot[f]||[0,0];l[1]++;if(p===w)l[0]++}let c=0;G.T.forEach((x,f)=>{if(x.t==='C'&&S.o[f]===p)c++});u.steden[c]++}
  for(const k of G.openZ(S)){const n=k.replace(/\d$/,'');plus(u.zegelOpen,n);if(S.h[k]>=0)plus(u.zegelVan,n);if(S.h[k]===w)plus(u.zegelWin,n)}}return u};
if(require.main===module){const [,,s,N,start=5e6]=process.argv,T=[];for(let i=0;i<N/10;i++)T.push({s:JSON.parse(s),van:+start+i*10,n:10});const tel=(a,b)=>{for(const k in b)if(typeof b[k]==='object'){a[k]=a[k]||(Array.isArray(b[k])?[]:{});tel(a[k],b[k])}else a[k]=(a[k]||0)+b[k];return a};
 require('./pool.js')(__filename,T).then(r=>{const u={};r.forEach(x=>tel(u,x));for(const k in u)console.log(k,JSON.stringify(u[k]))})}
