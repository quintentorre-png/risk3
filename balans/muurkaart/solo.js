// node solo.js modus potjes zaad '{"opties"}'  modus solo: 1 speler heeft De Muur; alle: iedereen; geen: niemand
const fs=require('fs'),d='/home/claude/risk3/src/',[,,modus,N,zaad,opt='{}']=process.argv;
new Function('modus','N','zaad','o',['regels/kaart-slang.js','regels/engine.js','bots/brein.js','bots/ai.js','bots/stijl.js','bots/politiek.js','bots/vooruit.js'].map(f=>{let t=fs.readFileSync(d+f,'utf8');
 // upgrades om te vergelijken bij 1 blijvend en 2 tijdelijk (Q, 30-12 09:31): poort = je eigen muren houden jou niet tegen, legers = 2 legers in het gebied
 const O=JSON.parse(opt),ruil=(a,b)=>{if(!t.includes(a))throw 'niet gevonden: '+a;t=t.replace(a,b)};
 if(f==='regels/engine.js'){if(O.poort){ruil("T[f].n.filter(n=>!muurOp(S,f,n)):T[f].n;","T[f].n.filter(n=>{const m=muurOp(S,f,n);return !m||m.p===S.o[f]&&S.up[m.p].includes(14)}):T[f].n;");ruil('const muurVrij=buren','const muurVrij=(S,f)=>T[f].n.filter(n=>!muurOp(S,f,n))')}
  const na=O.legers?`{d:'plaats1',p,n:${O.legers},eigen:1}`:0;if(na)ruil("sterk:s?REGELS.murenVastUp:REGELS.murenVast})","sterk:s?REGELS.murenVastUp:REGELS.murenVast},...(s?["+na+"]:[]))")}
 return t}).join('\n')+`
{if(o.hand!==undefined)MUURB.hand=o.hand;if(o.rest!==undefined)MUURB.rest=o.rest;if(o.muren!==undefined)REGELS.muren=o.muren;if(o.vast!==undefined){REGELS.murenVast=o.vast;REGELS.murenVastUp=o.vastUp??o.vast+1}
const R={n:0,win:0},op=(k,v=1)=>R[k]=(R[k]||0)+v;
for(let i=0;i<N;i++){let S=nieuwePol(nieuwSpel({mens:[],soort:'dobbel',zaad:(i+zaad*1000)*7919+13,sterkte:o.sterk||1})),n=0;const M=i%4;
 for(let p=0;p<4;p++)if(modus==='alle'||modus==='solo'&&p===M){S.stapel[p]=schud(S,[...S.stapel[p],14]);if(o.up)S.up[p].push(14)}
 while(!S.einde&&n++<9000){const v=S.vraag;if(v.t==='beurt'&&S.fase==='ronde'&&S.pol.klaar!==S.beurt){const w=politiek(S,v.p)[1];if(w){const u=oordeel(S,w);verwerk(S,w,u.ja,u);continue}}
  const a=bedenk(S);if(v.t==='beurt'&&a.c===14){op(a.k==='effect'?'gespeeld':'afgelegd');if(a.k==='effect'&&S.hand[v.p].length===1)op('laatste')}
  if(v.t==='aanval'&&a.naar!==undefined&&S.o[a.naar]>=0)op('aanval');
  if(v.t==='muur'){op(S.o[a.f]===v.p?'eigen':S.o[a.f]<0?'niemand':'ander');if(S.bom.some(b=>b.f===a.f))op('metOordeel');const q=S.o[a.f];if(q>=0){const open=T[a.f].n.filter(x=>!a.n.includes(x)&&!muurOp(S,a.f,x));op('dichtVoorVijand',+!open.some(x=>S.o[x]>=0&&S.o[x]!==q))}if(S.rd)op('rd'+S.rd)}
  const bm=(S.muur||[]).filter(m=>m.vast).length;zet2(S,a);const nm=(S.muur||[]).filter(m=>m.vast).length;if(nm<bm)op('gesloopt',bm-nm);if(S.rd)R.top=Math.max(R.top||0,nm)}
 op('blijftEind',(S.muur||[]).filter(m=>m.vast).length)
 R.n++;op('rondes',S.rd);if(S.einde.p===M)R.win++;op(S.einde.hoe);op('vast',(S.muur||[]).filter(m=>m.vast).length);op('laatsteSpeler',+(S.orde.indexOf(S.einde.p)===3));
 for(let p=0;p<4;p++)op('manaOver',S.mana[p]/4)}
console.log(JSON.stringify(R))}`)(modus,+N,+zaad,JSON.parse(opt));
