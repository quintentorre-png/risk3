// Vooruitdenken: de beste paar zetten echt uitspelen tot de speler weer aan de beurt is, en dan pas kiezen.
// Wat een speler niet kan weten wordt gegokt: andermans kaarten, de volgorde van de stapels, de dobbelstenen en de missies die nog dicht liggen.
const VOORUIT={k:4,n:10,stap:2,stappen:400,ms:350}; // k zetten, n keer uitspelen, hooguit ms milliseconden
// zoals antwoord() in engine.js, zonder kopie van de stand
const metPol=(S,a)=>{const v=S.vraag,g0=polVoor(S,v,a);S.vraag=null;S.knal=null;ANTW[v.t](S,v,a);loop(S);polNa(S,v,a,g0)};
const gokStand=(S,p)=>{const W=JSON.parse(JSON.stringify({...S,log:[],pol:S.pol&&{...S.pol,praat:[],wacht:null}}));W.zaad=Math.floor(Math.random()*2147483647);W.sterkte=1;
 for(const q of STOELEN){if(q===p){W.stapel[q]=schud(W,W.stapel[q]);continue}const l=schud(W,[...W.hand[q],...W.stapel[q]]),n=W.hand[q].length;W.hand[q]=l.slice(0,n);W.stapel[q]=l.slice(n);W.kstapel.push(...W.klein[q])}
 W.kstapel=schud(W,W.kstapel);for(const q of STOELEN)if(q!==p)W.klein[q]=W.klein[q].map(()=>W.kstapel.pop());
 // het karakter van een ander ken je niet: hoe meer je iemand vertrouwt, hoe trouwer je hem inschat
 if(W.pol)for(const q of STOELEN)if(q!==p){const v=W.pol.vert[p][q];W.pol.kar[q]=Math.random()<v?(Math.random()<.5?'eed':'koop'):Math.random()<.5?'slang':'beer'}
 for(const r in W.missies)W.missies[r]=schud(W,W.missies[r]);return JSON.stringify(W)};
const speelUit=(W,p,z,max)=>{const S=JSON.parse(W),b=S.beurt;metPol(S,z.a);let n=0;while(!S.einde&&n++<max){if(S.vraag.t==='beurt'&&S.vraag.p===p&&S.beurt!==b)break;metPol(S,antwoordNu(S))}VT=new WeakMap();return waarde(S,p)};
// bedenk() in ai.js roept dit aan bij sterkte 2, aan het begin van een beurt
const denkVooruit=(S,o=VOORUIT)=>{const p=S.vraag.p,t0=Date.now();VT=new WeakMap();let l=zetten(S,p,S.vraag).slice(0,o.k).map(z=>({...z,som:0,n:0}));const c=z=>z.n?z.som/z.n+z.u/PERKANS*.5:-1;
 if(l.length>1)for(let i=0;i<o.n&&Date.now()-t0<o.ms;i++){const W=gokStand(S,p);for(const z of l){z.som+=speelUit(W,p,z,o.stappen);z.n++}if((i+1)%o.stap===0&&l.length>2){l.sort((a,b)=>c(b)-c(a));l=l.slice(0,Math.max(2,Math.ceil(l.length*.6)))}}
 return l.sort((a,b)=>c(b)-c(a))[0].a};
