// node test/regie.js [potjes]: speelt hele potjes met vier computerspelers en laat de regie na elke stap het verschil
// bepalen. Controleert dat dat nooit vastloopt en dat elke gebeurtenis een scène heeft.
const fs = require('fs'), d = __dirname + '/../src/', N = +process.argv[2] || 8;
const lees = f => fs.readFileSync(d + f, 'utf8');
const scenes = new Set([...['gevecht', 'legers', 'bouw', 'oordeel', 'beurt', 'deals', 'ronde2', 'winst', 'ronde2b', 'begin', 'ronde3', 'herinnering', 'huisstijl', 'rondemarker', 'groot', 'oogst', 'geliefden', 'arend', 'muur'].map(f => 'ani/scenes/' + f + '.js').concat('ani/manapot.js', 'scherm/zegelopen.js').map(lees).join('\n').matchAll(/ANI\.scene\('([^']+)'/g)].map(m => m[1]));
new Function('N', 'scenes', [process.env.BORD === 'kruisvuur' ? 'regels/kaart.js' : 'regels/kaart-slang.js', 'regels/engine.js', 'bots/brein.js', 'bots/ai.js','bots/stijl.js','bots/politiek.js', 'bots/vooruit.js'].map(lees).join('\n') + `
const PC=['#1','#2','#3','#4'],BORD={},ANI={inst:{aan:false}},WERELD={verberg(){}};
${lees('ani/regie.js')}
const teller={};let stappen=0;
for(let i=0;i<N;i++){const S=nieuwePol(nieuwSpel({mens:[],zaad:i*7919+13}));let n=0;
 while(!S.einde){const v=S.vraag,O=JSON.parse(JSON.stringify(S)),a=bedenk(S);zet2(S,a);stappen++;
  const ev=REGIE.verschil(O,S,v,a);
  for(const e of ev){teller[e.t]=(teller[e.t]||0)+1;if(!scenes.has(e.t))throw Error('geen scène voor '+e.t)}
  // elke verandering in legers moet door een gebeurtenis gedekt zijn
  const gedekt=new Set();for(const e of ev){for(const k of ['f','van','naar','uit'])if(e[k]!=null)gedekt.add(e[k]);for(const f of e.velden||[])gedekt.add(f)}
  for(let f=0;f<33;f++)if(O.a[f]!==S.a[f]&&!gedekt.has(f))throw Error('legers veranderd zonder gebeurtenis: veld '+f+' bij '+v.t+' '+JSON.stringify(a)+' '+JSON.stringify(ev));
  if(++n>8000)throw Error('te lang')}}
console.log(N+' potjes, '+stappen+' stappen. Gebeurtenissen:',JSON.stringify(teller));
const mist=[...scenes].filter(s=>!teller[s]);if(mist.length)console.log('Niet voorgekomen in deze potjes:',mist.join(', '));
`)(N, scenes);
