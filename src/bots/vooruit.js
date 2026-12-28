// Vooruitdenken: de beste paar zetten echt uitspelen tot de speler weer aan de beurt is, en dan pas kiezen.
// Wat een speler niet kan weten wordt gegokt: andermans kaarten, de volgorde van de stapels, de dobbelstenen en de zegels die nog dicht liggen.
const VOORUIT={k:4,n:10,marge:.03,stappen:400,eigen:1,ms:350}; // k zetten, n keer uitspelen, hooguit ms milliseconden
const snelZet=(S,a)=>{const v=S.vraag;S.vraag=null;S.knal=null;ANTW[v.t](S,v,a);hertel(S);loop(S)};
const metPol=(S,a)=>{const v=S.vraag;if(!S.pol){snelZet(S,a);return}const g0=v.t==='aanval'&&a.naar!==undefined?{q:S.o[a.naar]}:v.t==='bom'?{q:S.o[a.f]}:null;snelZet(S,a);polNa(S,v,a,g0)};
const gokStand=(S,p,i)=>{const W=JSON.parse(JSON.stringify({...S,log:[],plan:null,pol:S.pol&&{...S.pol,praat:[],wacht:null}}));W.zaad=Math.floor(Math.random()*2147483647);W.ruis=0;W.sterkte=1;
 for(let q=0;q<4;q++){if(q===p){W.stapel[q]=schud(W,W.stapel[q]);continue}const l=schud(W,[...W.hand[q],...W.stapel[q]]),n=W.hand[q].length;W.hand[q]=l.slice(0,n);W.stapel[q]=l.slice(n)}
 // het karakter van een ander ken je niet: hoe meer je iemand vertrouwt, hoe trouwer je hem inschat
 if(W.pol)for(let q=0;q<4;q++)if(q!==p){const v=W.pol.vert[p][q];W.pol.kar[q]=Math.random()<v?(Math.random()<.5?'eed':'koop'):Math.random()<.5?'slang':'beer'}
 const kaal=k=>k.replace(/\d$/,''),op=W.zs.slice(0,W.open),pot=['stad','land','holy','holy','hs','heide','graan','ring','arend'];for(const k of op){const j=pot.indexOf(kaal(k));if(j>=0)pot.splice(j,1)}
 const n={};for(const k of op)n[kaal(k)]=(n[kaal(k)]||0)+1;W.zs=[...op,...schud(W,pot).slice(0,W.zs.length-W.open).map(k=>k==='holy'||k==='hs'?k+(n[k]=(n[k]||0)+1):k)];return JSON.stringify(W)};
const speelUit=(W,p,z,max)=>{const S=JSON.parse(W);S.plan=JSON.parse(JSON.stringify(z.plan||{}));const b=S.beurt;metPol(S,z.a);let n=0;while(!S.einde&&n++<max){if(S.vraag.t==='beurt'&&S.vraag.p===p&&S.beurt!==b)break;metPol(S,antwoordNu(S))}
 VT=new WeakMap();return S.einde?+(S.einde.p===p):waarde(S,p)};
// bedenk() in ai.js roept dit aan bij sterkte 2, aan het begin van een beurt
const denkVooruit=(S,o=VOORUIT)=>{o={...VOORUIT,...o};const p=S.vraag.p,alle=[],t0=Date.now();alle.breed=o.breed||4;VT=new WeakMap();beurtplan(S,p,alle);alle.sort((a,b)=>b.x-a.x);let l=alle.filter(z=>z.x>=alle[0].x-o.marge).slice(0,o.k).map(z=>({...z,som:0,n:0,pol:!S.pol?0:z.plan&&z.plan.aanval?polZet(S,p,z.plan.aanval.naar):z.plan&&z.plan.bom?polZet(S,p,eindBom(S,z.plan.bom.f)):0}));
 if(l.length>1)for(let i=0;i<o.n&&Date.now()-t0<o.ms;i++){const W=gokStand(S,p,i);for(const z of l){z.som+=speelUit(W,p,z,o.stappen);z.n++}if(i%2===1&&l.length>2){l.sort((a,b)=>b.som/b.n+b.pol-a.som/a.n-a.pol);l=l.slice(0,Math.max(2,Math.ceil(l.length*.6)))}}
 const w=o.eigen,cijfer=z=>(z.n?z.som/z.n+z.pol:z.x)+w*z.x;l.sort((a,b)=>cijfer(b)-cijfer(a));S.plan=l[0].plan||{};return l[0].a};
