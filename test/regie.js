// node test/regie.js [potjes] [eerste]: speelt hele potjes met computerspelers (FACTIE=alle: met de drie facties) en laat de regie na elke stap het verschil
// bepalen. Controleert dat dat nooit vastloopt, dat elke gebeurtenis een scène heeft en dat geen leger zonder gebeurtenis verandert.
const fs = require('fs'), { lees, spel } = require('./regels.js'), N = +process.argv[2] || 8, A = +process.argv[3] || 0;
/* alle scènes die laad.js laadt */
const bestanden = [...lees('laad.js').matchAll(/'((?:ani|scherm)\/[^']+\.js)'/g)].map(m => m[1]), scenes = new Set([...bestanden.map(lees).join('\n').matchAll(/ANI\.scene\('([^']+)'/g)].map(m => m[1]));
new Function('N', 'A', 'scenes', 'ALLE', spel + `
const PC=['#1','#2','#3','#4'],BORD={},ANI={inst:{aan:false}},WERELD={verberg(){}};const mens=()=>false,scherm=-1;
${lees('scherm/contract.js')}
${lees('ani/regie.js')}
const teller={};let stappen=0;
for(let i=A;i<A+N;i++){const S=nieuwePol(nieuwSpel({mens:[],zaad:i*7919+13,factie:ALLE?['horde','pact','spuwer','']:[]}));let n=0;
 while(!S.einde){const v=S.vraag,O=JSON.parse(JSON.stringify(S)),a=bedenk(S);zet2(S,a);stappen++;
  const ev=REGIE.verschil(O,S,v,a);
  for(const e of ev){teller[e.t]=(teller[e.t]||0)+1;if(!scenes.has(e.t))throw Error('geen scène voor '+e.t)}
  const gedekt=new Set();for(const e of ev){for(const k of ['f','van','naar','uit'])if(e[k]!=null)gedekt.add(e[k]);for(const f of e.velden||e.l||[])gedekt.add(f)}
  for(let f=0;f<NV;f++)if(O.a[f]!==S.a[f]&&!gedekt.has(f))throw Error('potje '+i+': legers veranderd zonder gebeurtenis: veld '+f+' ('+O.a[f]+' naar '+S.a[f]+') bij '+v.t+' '+JSON.stringify(a)+' '+JSON.stringify(ev));
  if(++n>8000)throw Error('te lang')}}
console.log(N+' potjes, '+stappen+' stappen. Gebeurtenissen:',JSON.stringify(teller));
const mist=[...scenes].filter(s=>!teller[s]);if(mist.length)console.log('Niet voorgekomen in deze potjes:',mist.join(', '));
`)(N, A, scenes, process.env.FACTIE === "alle");
