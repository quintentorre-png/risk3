// Snelle simulator rond de echte engine.js, met meerdere breinen naast elkaar in één potje.
// brein(bestand ai, net) geeft {bedenk, politiek, oordeel, ...}. speel({zaad, stoelen:[{b, praat, kar, zoek}]})
const fs=require('fs'),D=__dirname+'/';const lees=f=>fs.readFileSync(D+'../'+f,'utf8').replace(/Math\.random\(\)/g,'RND()');
// Standaard: 3 spelers op De tweesprong. BORD=slang speelt met 4 op De slang, BORD=kruisvuur op het oude bord
let src=[{slang:'kaart-slang.js',kruisvuur:'kaart.js'}[process.env.BORD]||'kaart-tweesprong.js','engine.js'].map(f=>fs.readFileSync(D+'../'+f,'utf8')).join('\n');
const rep=(a,b)=>{if(src.split(a).length!==2)throw Error('patch: '+a.slice(0,60));src=src.replace(a,()=>b)};
rep("const k=sys+[a,v,ba,bv];","const k=((a*32+v)*100+ba)*1000+bv;");
rep("const houder=(S,k)=>{","const houder=(S,k)=>{const [q,N]=tellers(S,k);return wie_(N,q,S.h[k])};const houderOud=(S,k)=>{");
// proeven met andere regels, alleen om te meten: VAR=achter,open2,vanaf3
const VAR=(process.env.VAR||'').split(',');
if(VAR.includes('achter'))rep("S.orde=[0,1,2,3].map(i=>(S.start+S.rd-1+i)%4);","S.orde=[0,1,2,3].map(i=>(S.start+S.rd-1+i)%4);if(S.rd>1){const r=S.orde.slice(),z=[0,1,2,3].map(p=>aantalZegels(S,p));S.orde.sort((a,b)=>z[b]-z[a]||r.indexOf(a)-r.indexOf(b))}");
if(VAR.includes("oudmana")){rep("zegelMana:0","zegelMana:2");rep("hoofdMana:2","hoofdMana:1")}
if(VAR.includes('steden2'))rep('"hoofdsteden":3','"hoofdsteden":2');
if(VAR.includes('open2'))rep("startOpen:3","startOpen:2");
if(VAR.includes('vanaf3'))rep("vanafRonde:1","vanafRonde:3");
// S.ban[p]: deze kaart mag speler p niet voor zijn effect gebruiken (meten wat een kaart waard is)
rep("const kanEffect=(S,p,c,sterk)=>{","const kanEffect=(S,p,c,sterk)=>{if(S.ban&&S.ban[p]===soortKaart(c))return false;");rep("S.hand[q].includes(13)&&","S.hand[q].includes(13)&&!(S.ban&&S.ban[q]===13)&&");
if(!process.env.LOG)rep("const meld=(S,p,t)=>{","const meld=(S,p,t)=>{return;");
src+=fs.readFileSync(D+'sim2.js','utf8').match(/src\+=`([\s\S]*?)`\}/)[1].replace(/function wie\(/,'function wie_(').replace("telAl(S,BOER)","(()=>{const n=[0,0,0,0];for(let f=0;f<NV;f++)if(S.o[f]>=0)n[S.o[f]]+=isBoer(S,f)+(S.c[f].includes('boer')?S.c[f].filter(x=>x==='boer').length:0);return n})()");
const RNDH={f:Math.random};const mk=s=>{let z=s|0;return ()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,z|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const uit="{bedenk,beurtplan,kenmerken,AANTAL,waarde,maakNet,licht,nieuwePol,politiek,oordeel,eigen,verwerk,polNa,alarm,som,kijk,KARAKTER,zoek:typeof zoek==='function'?zoek:null,dw:typeof denkDwaas==='function'?denkDwaas:null,Z:typeof ZOEK==='object'?ZOEK:null}";
const G=new Function('RNDH','LEES','UIT',"const RND=()=>RNDH.f();"+src+"\nconst snel=(S,a)=>{const v=S.vraag;S.vraag=null;S.knal=null;const u=v.t!=='dwaas'&&!S.dw&&gebruik(S,v,a),rij=u?dwazen(S,u.p):[];if(rij.length){S.dw={v,a,p:u.p,c:u.c,hoe:u.hoe,keer:0,rij};dwaasVraag(S)}else ANTW[v.t](S,v,a);hertel(S);loop(S)};\nconst brein=(ai,pol,NETWERK)=>eval('(()=>{'+LEES(ai)+LEES(pol)+(ai==='nieuw.js'?LEES('zoek.js'):'')+'\\nconst NET=maakNet(NETWERK);return '+UIT+'})()');\nreturn {STOELEN,manaVan,kanEffect,kaartKeus,REGELS,KAART,CAT,NV,CON,T,nieuwSpel,snel,aantalZegels,van,PN,winnaar,openZ,openZegel,houder,houderOud,brein}")(RNDH,lees,uit);
G.zaai=s=>{RNDH.f=mk(s)};G.kies=n=>Math.floor(RNDH.f()*n);
const cache={};G.laad=(net,ai='nieuw.js',pol='politiek.js')=>cache[net+ai+pol]||(cache[net+ai+pol]=extra(G.brein(ai,pol,JSON.parse(fs.readFileSync(D+net,'utf8')))));
// proefspeler die elke belofte breekt als dat iets oplevert; telt niet mee bij het schudden
const extra=b=>{if(b.KARAKTER)Object.defineProperty(b.KARAKTER,'vals',{enumerable:false,value:{naam:'De Leugenaar',trouw:0,marge:-.004,bluf:1,wrok:.5,dreig:1}});return b};
G.speel=({zaad,stoelen,op,na,start})=>{G.zaai(zaad*31+7);const S=G.nieuwSpel({mens:[],soort:'dobbel',zaad:zaad*7919+13});const B=stoelen.map(s=>s.B||(s.B=G.laad(s.net,s.ai,s.pol)));
 const praat=stoelen.some(s=>s.praat);if(praat){B[0].nieuwePol(S,stoelen.map(s=>!!s.praat));stoelen.forEach((s,p)=>{if(s.kar)S.pol.kar[p]=s.kar})}if(stoelen.some(s=>s.ruis))S.ruis=stoelen.map(s=>s.ruis||0);
 if(start)start(S);let n=0;while(!S.einde){const v=S.vraag,p=v.p,s=stoelen[p],b=B[p];
  if(praat&&s.praat&&v.t==='beurt'&&S.fase==='ronde'){const [,w]=b.politiek(S,p);if(w){let x=w;const c=B[w.naar];let o=(stoelen[w.naar].oordeel||c.oordeel)(S,x);if(stoelen[w.naar].goed)o={ja:true,r:[]};if(!o.ja&&o.tegen&&b.eigen(S,o.tegen)>.002){x=o.tegen;o={ja:true,r:o.r}}op&&op(S,null,{v:x,o});b.verwerk(S,x,o.ja,o);if(S.vraag!==v){if(++n>8000)throw Error('lang');continue}}}
  const a=s.zoek&&b.zoek&&v.t==='beurt'?b.zoek(S,s.zoek):s.dwaas&&b.dw&&v.t==='dwaas'?b.dw(S,6,1e9):b.bedenk(S);op&&op(S,a);const g0=!praat?null:v.t==='aanval'&&a.naar!==undefined?{q:S.o[a.naar]}:v.t==='bom'?{q:S.o[a.f]}:null;G.snel(S,a);if(praat)b.polNa(S,v,a,g0);na&&na(S,v,a);if(++n>8000)throw Error('lang')}
 S.stappen=n;return S};
module.exports=G;
