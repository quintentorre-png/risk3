// node test/opzet.js: de opzet doet iedereen tegelijk (Q, 28-12 19:24). In welke volgorde de spelers ook antwoorden, het bord wordt hetzelfde,
// en zolang de opzet loopt staat alleen de opzet van het spoor dat voor ligt op het bord.
const fs = require('fs'), d = __dirname + '/';
new Function('N', 'process', [process.env.BORD === 'kruisvuur' ? 'regels/kaart.js' : 'regels/kaart-slang.js', 'regels/engine.js', 'bots/brein.js', 'bots/ai.js', 'bots/stijl.js'].map(f => fs.readFileSync(d + '../src/' + f, 'utf8')).join('\n') + `
const moet=(x,t)=>{if(!x)throw Error('Mislukt: '+t)};
let rs=7;const gok=()=>(rs=rs*16807%2147483647)/2147483647;
for(let pot=0;pot<N;pot++){
  const zaad=1000+pot*37,A=nieuwSpel({mens:[],zaad}),B=nieuwSpel({mens:[pot%4],zaad});
  moet(A.spoor&&B.spoor&&A.vraag.t==='opzet','het potje begint met de opzet van iedereen tegelijk');
  moet(B.spoor.p===pot%4,'een mens ligt als eerste voor');
  while(A.spoor)antwoord(A,bedenk(A));                       // A: gewoon op volgorde
  let stappen=0;
  while(B.spoor){const nog=opzetNog(B),p=nog[Math.floor(gok()*nog.length)];draai(B,p);moet(B.vraag&&B.vraag.p===p,'na draaien ligt de vraag van die speler voor');
    for(let q=0;q<4;q++)if(q!==p)moet(van(B,q).every(f=>B.a[f]===REGELS.startMin&&!B.c[f].length),'van een ander zie je tijdens de opzet niets');
    antwoord(B,bedenk(B));moet(++stappen<200,'de opzet houdt op')}
  moet(JSON.stringify([A.a,A.c,A.o])===JSON.stringify([B.a,B.c,B.o]),'door elkaar opzetten geeft hetzelfde bord als op volgorde');
  moet(A.fase==='ronde'&&B.fase==='ronde'&&A.rd===1,'na de opzet begint ronde I');
  for(let p=0;p<4;p++)moet(van(A,p).reduce((s,f)=>s+A.a[f],0)===van(A,p).length*REGELS.startMin+REGELS.startGroepen.reduce((a,b)=>a+b,0),'iedereen heeft al zijn legers');
  // een scherm dat alleen meekijkt: niemand ligt voor, en antwoorden namens een ander kan dan nog steeds
  const C=nieuwSpel({mens:[0,1],zaad});draai(C,-1);moet(!C.vraag&&[0,1,2,3].every(q=>van(C,q).every(f=>C.a[f]===REGELS.startMin)),'wie meekijkt ziet niemands opzet');
  for(const p of [3,2,1,0]){draai(C,p);while(C.spoor&&C.spoor.p===p&&C.vraag)antwoord(C,bedenk(C));if(C.spoor)draai(C,-1)}
  moet(!C.spoor&&JSON.stringify([C.a,C.c])===JSON.stringify([A.a,A.c]),'ook zo komt hetzelfde bord uit');
}
console.log('Alles goed: '+N+' potjes, de opzet tegelijk klopt.');
`)(+process.argv[2] || 20, process);
