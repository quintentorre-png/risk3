// Vooruitdenken: de beste paar zetten echt uitspelen tot de speler weer aan de beurt is, en dan pas kiezen.
// Wat een speler niet kan weten wordt gegokt: andermans kaarten, de volgorde van de stapels, de dobbelstenen en de zegels die nog dicht liggen.
const VOORUIT={k:4,n:10,stap:2,marge:.03,stappen:400,eigen:1,ms:350}; // k zetten, n keer uitspelen, hooguit ms milliseconden
// zoals antwoord() in engine.js, zonder kopie van de stand. Ook hier mag De Toren een kaart tegenhouden
const snelZet=(S,a)=>{const v=S.vraag;S.vraag=null;S.knal=null;const u=v.t!=='dwaas'&&!S.dw&&gebruik(S,v,a),rij=u?dwazen(S,u.p):[];if(rij.length){S.dw={v,a,p:u.p,c:u.c,hoe:u.hoe,keer:0,rij};dwaasVraag(S)}else ANTW[v.t](S,v,a);hertel(S);loop(S)};
const metPol=(S,a)=>{const v=S.vraag;if(!S.pol){snelZet(S,a);return}const g0=v.t==='aanval'&&a.naar!==undefined?{q:S.o[a.naar]}:v.t==='bom'?{q:S.o[a.f]}:null;snelZet(S,a);polNa(S,v,a,g0)};
const gokStand=(S,p,i)=>{const W=JSON.parse(JSON.stringify({...S,log:[],plan:null,pol:S.pol&&{...S.pol,praat:[],wacht:null}}));W.zaad=Math.floor(Math.random()*2147483647);W.ruis=0;W.sterkte=1;
 for(let q=0;q<4;q++){if(q===p){W.stapel[q]=schud(W,W.stapel[q]);continue}const l=schud(W,[...W.hand[q],...W.stapel[q]]),n=W.hand[q].length;W.hand[q]=l.slice(0,n);W.stapel[q]=l.slice(n)}
 // het karakter van een ander ken je niet: hoe meer je iemand vertrouwt, hoe trouwer je hem inschat
 if(W.pol)for(let q=0;q<4;q++)if(q!==p){const v=W.pol.vert[p][q];W.pol.kar[q]=Math.random()<v?(Math.random()<.5?'eed':'koop'):Math.random()<.5?'slang':'beer'}
 const kaal=k=>k.replace(/\d$/,''),op=W.zs.slice(0,W.open),pot=CAT.slice(1).map(kaal);for(const k of op){const j=pot.indexOf(kaal(k));if(j>=0)pot.splice(j,1)}
 const n={};for(const k of op)n[kaal(k)]=(n[kaal(k)]||0)+1;W.zs=[...op,...schud(W,pot).slice(0,W.zs.length-W.open).map(k=>k==='holy'||k==='hs'?k+(n[k]=(n[k]||0)+1):k)];return JSON.stringify(W)};
const speelUit=(W,p,z,max)=>{const S=JSON.parse(W);S.plan=JSON.parse(JSON.stringify(z.plan||{}));const b=S.beurt;metPol(S,z.a);let n=0;while(!S.einde&&n++<max){if(S.vraag.t==='beurt'&&S.vraag.p===p&&S.beurt!==b)break;metPol(S,antwoordNu(S))}
 VT=new WeakMap();return S.einde?+(S.einde.p===p):waarde(S,p)};
// bedenk() in ai.js roept dit aan bij sterkte 2, aan het begin van een beurt
const denkVooruit=(S,o=VOORUIT)=>{o={...VOORUIT,...o};const p=S.vraag.p,alle=[],t0=Date.now();alle.breed=o.breed||4;VT=new WeakMap();beurtplan(S,p,alle);alle.sort((a,b)=>b.x-a.x);let l=alle.filter(z=>z.x>=alle[0].x-o.marge).slice(0,o.k).map(z=>({...z,som:0,n:0,pol:!S.pol?0:z.plan&&z.plan.aanval?polZet(S,p,z.plan.aanval.naar):z.plan&&z.plan.bom?polZet(S,p,z.plan.bom.f):0}));
 if(l.length>1)for(let i=0;i<o.n&&Date.now()-t0<o.ms;i++){const W=gokStand(S,p,i);for(const z of l){z.som+=speelUit(W,p,z,o.stappen);z.n++}if((i+1)%o.stap===0&&l.length>2){l.sort((a,b)=>b.som/b.n+b.pol-a.som/a.n-a.pol);l=l.slice(0,Math.max(2,Math.ceil(l.length*.6)))}}
 const w=o.eigen,cijfer=z=>(z.n?z.som/z.n+z.pol:z.x)+w*z.x;l.sort((a,b)=>cijfer(b)-cijfer(a));S.plan={...(l[0].plan||{}),_p:p};return l[0].a};
// De Toren spelen of niet, en met de upgrade: de kaart op hand nemen? Speel de beurt van de ander een paar keer uit
// met elke keuze, en kijk wat mij het meest oplevert. De Toren kwijt zijn telt mee in de waarde van mijn hand.
const denkDwaas=(S,n=6,ms=250)=>{const v=S.vraag,p=v.p,t0=Date.now(),l=[{},{ja:1}];if(v.steel)l.push({ja:1,steel:1});const som=l.map(()=>0);let k=0;
 while(k<n&&Date.now()-t0<ms){const W=JSON.parse(gokStand(S,p,k)),D=W.dw,zorg=(q,c)=>{const h=W.hand[q],st=W.stapel[q],i=st.indexOf(c);if(q===p||h.includes(c)||i<0)return;[h[0],st[i]]=[st[i],h[0]]};
  zorg(D.p,D.c);if(D.a&&D.a.c!==undefined)zorg(D.p,D.a.c);D.rij=[];const w=JSON.stringify(W);
  // het plan van een ander ken ik niet: alleen mijn eigen plan mag mee
  const uit=a=>{const R=JSON.parse(w);R.plan=S.plan&&S.plan._p===p?JSON.parse(JSON.stringify(S.plan)):{};metPol(R,a);let m=0;while(!R.einde&&m++<120&&R.vraag.t!=='beurt')metPol(R,antwoordNu(R));VT=new WeakMap();return R.einde?+(R.einde.p===p):waarde(R,p)};
  l.forEach((a,i)=>{som[i]+=uit(a)});k++}
 VT=new WeakMap();if(!k)return antwoordNu(S);let b=0;for(let i=1;i<l.length;i++)if(som[i]/k>som[b]/k+(b?0:.004))b=i;return {ja:0,...l[b]}};
