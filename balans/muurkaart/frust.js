// Hoeveel zit een muur het spel in de weg?  node frust.js variant potjes zaad
const fs=require('fs'),d='/home/claude/risk3/src/',[,,V,N,zaad]=process.argv;
new Function('V','N','zaad',['regels/kaart-slang.js','regels/engine.js','bots/brein.js','bots/ai.js','bots/stijl.js','bots/politiek.js','bots/vooruit.js'].map(f=>fs.readFileSync(d+f,'utf8')).join('\n')+`
{const Z={geen:{},drie:{murenVast:0,murenVastUp:1},vast:{murenVast:1,murenVastUp:2},gebouw:{muurBouw:1},bouwmeester:{bouwMuur:1}}[V];Object.assign(REGELS,Z);const kaart=['drie','vast','gebouw'].includes(V),R={V},op=(k,v=1)=>R[k]=(R[k]||0)+v;
for(let i=0;i<N;i++){let S=nieuwePol(nieuwSpel({mens:[],soort:'dobbel',zaad:(i+zaad*1000)*7919+13,sterkte:1})),n=0;
 if(kaart)for(let p=0;p<4;p++)S.stapel[p]=schud(S,[...S.stapel[p],14]);
 while(!S.einde&&n++<9000){const v=S.vraag,p=v.p;if(v.t==='beurt'&&S.fase==='ronde'&&S.pol.klaar!==S.beurt){const w=politiek(S,p)[1];if(w){const u=oordeel(S,w);verwerk(S,w,u.ja,u);continue}}
  if(v.t==='beurt'&&S.o.includes(p)){op('beurten');const mijn=S.o.flatMap((q,f)=>q===p&&S.a[f]?[f]:[]),raakt=l=>mijn.some(f=>l(f).some(n=>S.o[n]>=0&&S.o[n]!==p)),open=raakt(f=>buren(S,f)),kaal=raakt(f=>T[f].n);
   if(!open)op('geenSpeler');if(!open&&kaal)op('doorMuur');if(!mijn.some(f=>doelen(S,p,f).length))op('niets');
   /* de aanval op een speler met de beste kans: haalt een muur die weg? */
   const best=l=>{let b=0;for(const f of mijn)for(const n of l(f))if(S.o[n]>=0&&S.o[n]!==p)b=Math.max(b,kans(S.gevechtsoort,S.a[f],S.a[n],bonusA(S,{van:f,naar:n,heer:0}),bonusV(S,n))[0]);return b};if(S.muur&&S.muur.length){const a=best(f=>T[f].n),b=best(f=>buren(S,f));if(a>.5&&b<=.5)op('kansWeg')}}
  const a=bedenk(S);if(v.t==='aanval'&&a.naar!==undefined&&S.o[a.naar]>=0)op('aanvalSpeler');if(v.t==='beurt'&&a.k==='effect'&&(a.c===14||a.c===6&&V==='bouwmeester'))op('gespeeld');
  const bm=(S.muur||[]).filter(m=>m.vast).length,rd=S.rd;zet2(S,a);const nm=(S.muur||[]).filter(m=>m.vast).length;if(nm<bm)op('gesloopt',bm-nm);R.max=Math.max(R.max||0,nm);
  if(S.rd!==rd&&rd>0)op('vastNa'+rd,nm),op('n'+rd)}
 if(!S.einde){op('vastgelopen');continue}
 op('potjes');op('rondes',S.rd);if(S.rd>=7)op('tot7');op('eind',(S.muur||[]).filter(m=>m.vast).length);op('dicht',S.o.filter((q,f)=>S.muur&&S.muur.length&&!buren(S,f).length).length);op('stappen',n)}
console.log(JSON.stringify(R))}`)(V,+N,+zaad);
