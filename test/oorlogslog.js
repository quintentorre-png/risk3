// node test/oorlogslog.js [potjes]: speelt potjes met vier computerspelers, schrijft het oorlogslog mee en speelt dat na.
// Na elke zet moeten legers, eigenaren en steden precies kloppen, en er kan niet meer verslagen zijn dan verloren.
const fs = require('fs'), d = __dirname + '/../src/', N = +process.argv[2] || 12, lees = f => fs.readFileSync(d + f, 'utf8');
new Function('N', ['regels/kaart-slang.js', 'regels/engine.js', 'bots/brein.js', 'bots/ai.js', 'bots/stijl.js', 'bots/politiek.js', 'bots/vooruit.js', 'ani/oorlogslog.js'].map(lees).join('\n') + `
let n=0,groot=0;
for(let i=0;i<N;i++){const S=nieuwePol(nieuwSpel({mens:[],zaad:i*7919+13})),L=OORLOGSLOG.nieuw();let R=null,k=0;
 while(!S.einde){const v=S.vraag;zet2(S,bedenk(S));OORLOGSLOG.noteer(L,S);if(!L.begin)continue;R=R||OORLOGSLOG.begin(L);const m=k;while(k<L.e.length)OORLOGSLOG.stap(R,L.e[k++]);n++;
  S.a.forEach((a,f)=>{if(R.a[f]!==a||a&&R.o[f]!==S.o[f]||R.c[f]+''!==S.c[f]+'')throw Error('potje '+i+', gebied '+f+' klopt niet na '+v.t+': '+JSON.stringify([L.e.slice(m),S.a[f],R.a[f],S.o[f],R.o[f]]))})}
 if(L.e.at(-1)[0]!=='e'||L.e.at(-1)[1]!==S.einde.p)throw Error('potje '+i+' heeft geen einde');
 const c=OORLOGSLOG.cijfers(L),som=k=>c.reduce((x,y)=>x+y[k],0);if(c.some(x=>Object.values(x).some(y=>!(y>=0))))throw Error('rare cijfers '+JSON.stringify(c));if(!som('veroverd')||!som('verslagen'))throw Error('niets geteld');
 groot=Math.max(groot,JSON.stringify(L.e).length);if(i<2)console.log(JSON.stringify(c))}
console.log(N+' potjes, '+n+' stappen nagespeeld, alles klopt. Grootste log: '+groot+' tekens')`)(N);
