const G=require('./sim.js'),pool=require('./pool.js'),fs=require('fs');
exports.doe=t=>{const uit=[];for(let z=t.van;z<t.tot;z++)uit.push(een(z+50000,t.soort));return uit};
function een(zaad,soort){const r={z8:[0,0,0,0],ks:{},kw:[0,1,2,3].map(()=>({})),mr:[],zr:[],lead:[],verl:{},gev:[],zegelwissel:0,pasr:[]};let lm=null,rd=0,g=null,open=null;
 const S=G.speel({zaad,soort,init(S){S.ai=[0,1,2,3].map(()=>({c6:1.5,c7:1.5,c11:1.2,aanval:-.5}));r.start=S.start;r.ms0=S.ms},op(S,a){const v=S.vraag;if(S.rd===8)for(let q=0;q<4;q++)if(S.gekeken[q]&&!r.z8[q])r.z8[q]=1+G.aantalZegels(S,q);
  if(S.rd!==rd){rd=S.rd;r.mr[rd]={mana:[...S.mana],geb:[0,1,2,3].map(p=>G.van(S,p).length),leg:[0,1,2,3].map(p=>S.a.reduce((n,x,f)=>n+(S.o[f]===p?x:0),0)),zeg:G.CAT.map(k=>S.h[k]),mp:[0,1,2,3].map(p=>G.manaPlus(S,p)),lp:[0,1,2,3].map(p=>G.legerPlus(S,p)),st:[0,1,2,3].map(p=>G.van(S,p).reduce((n,f)=>n+S.c[f].length,0)),orde:[...S.orde],open:S.zs.slice(0,S.open)}}
  if(v.t==='beurt'){const k=a.k==='effect'?a.c+(a.sterk?'+':G.plus(S,v.p,a.c)?'*':''):a.k;r.ks[k]=(r.ks[k]||0)+1;const w=r.kw[v.p];w[k]=(w[k]||0)+1;
   for(const c of S.hand[v.p])w['h'+c]=(w['h'+c]||0)+1}
  if(v.t==='aanval'&&a.van!==undefined)g={t:S.o[a.naar]<0?'barb':'sp',n:a.n,d:S.a[a.naar],f:a.naar,p:v.p,w:0,k0:G.kans(soort,a.n,S.a[a.naar],0,0)[0]};
  if(v.t==='zien'){g.w=S.g.worp;g.tel=S.g.tel.slice();g.eind=S.g.n<=0?'v':S.a[S.g.naar]<=0?'w':'t';if(g.eind!=='t'){r.gev.push(g)}}
  if(v.t==='vecht'&&a.k==='stop'){r.trug=(r.trug||0)+1;{g.w=S.g.worp;r.gev.push(g)}}if(v.t==='steun'&&a.weg)r.weg=(r.weg||0)+1;
  if(v.t==='negeer'&&a.c)r.neg=(r.neg||0)+1;if((v.t==='vecht'&&a.k==='versterk')||v.t==='steun'&&a.c)r.vers=(r.vers||0)+1;
 }});
 r.eind=S.einde;r.rd=S.rd;r.zw=G.CAT.map(k=>S.h[k]);r.z=S.z;r.zs=S.zs;r.orde=S.orde;r.mana=S.mana;r.stad=S.c;r.o=S.o;r.az=[0,1,2,3].map(p=>G.aantalZegels(S,p));return r}
if(require.main===module)(async()=>{const N=+process.argv[2],soort=process.argv[3],t=[];for(let i=0;i<N;i+=25)t.push({van:i,tot:Math.min(N,i+25),soort});const T0=Date.now();const u=(await pool(__filename,t)).flat();fs.writeFileSync('basis-'+soort+'.json',JSON.stringify(u));console.log(soort,u.length,(Date.now()-T0)/1000)})();
