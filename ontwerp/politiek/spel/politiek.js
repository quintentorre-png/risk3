// Politiek voor Risk 3: tekens, deals, dreigen en verraad. Werkt bovenop engine.js en ai.js.
// Wat nu wordt gegeven (mana, kaart) verhuist meteen. Wat later komt (vrede, aanval) is een belofte, en die mag je breken.
// tegels: {k:'mana',n} {k:'kaart'} {k:'vrede',f} (f en alles wat eraan grenst; zonder f = overal) {k:'aanval',q}
const KARAKTER={eed:{naam:'De Trouwe',trouw:1.7,marge:.15,bluf:.1,wrok:1,dreig:.6},koop:{naam:'De Koopman',trouw:1,marge:.5,bluf:.4,wrok:.7,dreig:.8},slang:{naam:'De Slang',trouw:.35,marge:.1,bluf:.85,wrok:.6,dreig:1},beer:{naam:'De Wreker',trouw:1.1,marge:.25,bluf:.3,wrok:2.2,dreig:1.5}};
const VERLIES=26,MANA=.3;
const vier=x=>[0,1,2,3].map(()=>[0,1,2,3].map(()=>x));
const nieuwePol=(S,slim=[true,true,true,true])=>{const k=schud(S,Object.keys(KARAKTER));S.pol={slim,kar:k,deals:[],dreig:[],vert:vier(.7),ernst:[.6,.6,.6,.6],wrok:vier(0),breuk:[0,0,0,0],trouw:[0,0,0,0],sein:[],praat:[],klaar:-1,nr:0,rd:S.rd};return S};
const kar=(S,p)=>KARAKTER[S.pol.kar[p]];
const inVrede=(d,f)=>d.f===undefined||d.f===f||T[d.f].n.includes(f);
// alle lopende beloften van p aan q
const beloften=(S,p,q)=>S.pol.deals.flatMap(d=>d.tot<S.rd||d.uit?[]:d.a===p&&(q===undefined||d.b===q)?d.geef.map(t=>({...t,d,aan:d.b})):d.b===p&&(q===undefined||d.a===q)?d.vraag.map(t=>({...t,d,aan:d.a})):[]);
const heeftVrede=(S,p,q,f)=>beloften(S,p,q).some(t=>t.k==='vrede'&&inVrede(t,f));
// hoe zwaar weegt mijn woord? Minder naarmate het spel ten einde loopt
const woord=(S,p)=>kar(S,p).trouw*(.5+.6*Math.max(0,REGELS.rondes-S.rd));

// Wie dreigt er te winnen?
const alarm=S=>{const r=[];if(S.fase!=='ronde'||S.einde)return r;for(let q=0;q<4;q++){const n=aantalZegels(S,q);
 if(n>=REGELS.winZegels){if(S.rd>=REGELS.vanafRonde&&!S.gekeken[q]&&!S.pas[q])r.push({q,s:'nu'});else if(S.rd>=REGELS.vanafRonde-1&&S.rd<REGELS.rondes)r.push({q,s:'straks'})}
 if(S.rd>=REGELS.rondes&&(S.gekeken[q]||S.pas[q])){const m=[0,1,2,3].map(x=>aantalZegels(S,x));if(n===Math.max(...m)&&n>0&&m.filter(x=>x===n).length===1)r.push({q,s:'telling'})}}return r};
// wie komt er na p nog aan de beurt voordat q wint?
const nogVoor=(S,p,al)=>{const z=[...S.todo].reverse().find(x=>x.d==='zet');const kan=r=>r!==al.q&&!S.pas[r]&&S.hand[r].length>0;if(!z||al.s!=='nu')return S.orde.filter(r=>r!==p&&kan(r));
 const l=[];let {i,k}=z;for(let n=0;n<9;n++){if(i>3){i=0;k++}const r=S.orde[i];if(r===al.q&&k>=2)break;if(kan(r))l.push(r);i++}return l};
// kans dat p met één aanval een zegel van q breekt, alleen met wat op tafel ligt
const stopkans=(S,p,q,met)=>{let b=0,w=null;if(S.pas[p]||!S.hand[p].length)return met?[0,null]:0;const L=licht(S);
 for(const f of aanvallers(S,p))for(const n of doelen(S,p,f)){if(S.o[n]!==q)continue;const g={van:f,naar:n};let k=kans(S.gevechtsoort,S.a[f]-1,S.a[n],bonusA(S,g),bonusV(S,n))[0];if(S.hand[q].length)k*=.85;if(k<=b)continue;
  L.o[n]=p;let t=0;for(const c of CAT)if(houder(L,c)===q)t++;L.o[n]=q;if(t<REGELS.winZegels&&(S.rd<REGELS.rondes||t<aantalZegels(S,q))){b=k;w=g}}return met?[b,w]:b};
// kans dat een ander het oplost: de laatste die kan, doet het bijna zeker; wie eerder zit, wacht graag af
const anderen=(S,p,al)=>{const l=nogVoor(S,p,al).filter(r=>r!==p).map(r=>[r,stopkans(S,r,al.q)]).filter(x=>x[1]>.12);let mis=1;
 l.forEach(([r,s],i)=>{let w=i===l.length-1?.92:.35;const v=S.pol.vert[p][r];for(const z of S.pol.sein)if(z.p===r&&z.rd===S.rd&&z.over===al.q){if(z.t==='kanniet')w*=1-.6*v*(1-s);if(z.t==='ikdoe')w=Math.max(w,.45+.5*v)}
  if(beloften(S,r).some(t=>t.k==='aanval'&&t.q===al.q))w=Math.max(w,.35+.6*v);mis*=1-w*s});return 1-mis};
const denk=(S,p)=>{const w=[0,0,0,0];for(const al of alarm(S))if(al.q!==p)w[al.q]=al.s==='straks'?6:VERLIES*(1-anderen(S,p,al))+1.5;return S.denk={p,rd:S.rd,b:S.beurt,w}};
// extra gewicht van een aanval op gebied n: je woord, wrok, beloften en eigen dreigementen
const polZet=(S,p,n)=>{const q=S.o[n];if(q<0)return 0;const P=S.pol;let x=.5*kar(S,p).wrok*P.wrok[p][q];const vr=beloften(S,p,q).filter(t=>t.k==='vrede'&&inVrede(t,n));if(vr.length)x-=vr.some(t=>t.d.b0===S.beurt)?9:woord(S,p);
 for(const t of beloften(S,p))if(t.k==='aanval'&&t.q===q&&!(t.d.gedaan||[]).includes(p))x+=1+woord(S,p)*.6;
 for(const d of P.dreig)if(d.p===p&&d.f===n&&d.q===q)x+=1.1*kar(S,p).dreig;return x};
const veilig=(S,r,p,f)=>heeftVrede(S,r,p,f)?S.pol.vert[p][r]:0;

// Wat is een gebied waard voor q? Zegels, inkomen, en waar q zelf zijn legers neerzet
const belang=(S,q,f)=>{const L={...licht(S),stijl:S.stijl.map(()=>[1,1,1,1,1,1])};const a=waarde(L,q);L.o[f]=-1;L.a[f]=0;const zeg=CAT.filter(k=>S.h[k]===q&&houder(L,k)!==q);return {x:a-waarde(L,q)+.05*S.a[f],zeg}};
const aanvallijst=(S,p)=>{const l=[];aanvalplan(S,p,0,.25,l);return l};
const kijk=(S,p)=>({nu:waarde(S,p),l:S.pas[p]||!S.hand[p].length?[]:aanvallijst(S,p)});
const gebied=f=>f===undefined?'overal':naam(f);
const komtNog=(S,p,tot)=>tot>S.rd||!S.pas[p]&&S.hand[p].length>0;

// Weeg één tegel. ik = wie rekent, wie = wie de tegel geeft, krijgt = wie hem krijgt
const weeg=(S,ik,t,wie,krijgt,tot,K)=>{const geef=ik===wie,ver=S.pol.vert[ik][wie];
 if(t.k==='mana')return {x:(geef?-1:1)*MANA*t.n,w:`${t.n} mana`};
 if(t.k==='kaart')return geef?{x:-.35,w:'een beurt aan Bondgenoot'}:{x:S.pas[krijgt]?.35:.95,w:'een extra kaart'};
 if(t.k==='vrede'){if(geef){let q=-9,o=K.nu;for(const a of K.l){if(S.o[a.a.naar]===krijgt&&inVrede(t,a.a.naar))q=Math.max(q,a.x);else o=Math.max(o,a.x)}const c=komtNog(S,ik,tot)?Math.max(0,q-o)+.3*Math.max(0,q-K.nu):0;return {x:-c,w:c>.05?`ik kan je dan niet aanvallen (${gebied(t.f)})`:'ik wilde je hier toch niet aanvallen'}}
  if(!komtNog(S,wie,tot))return {x:0,w:'jij kunt toch niets meer doen'};
  const d={a:wie,b:ik,geef:[t],vraag:[],tot:S.rd},V={...S,pol:{...S.pol,deals:[...S.pol.deals,d]}};const x=waarde(V,ik)-K.nu;return {x:Math.max(0,x)*(tot>S.rd?1.6:1),w:x<.05?'jij bent hier geen gevaar':`veilig voor jou (${gebied(t.f)})`+(ver<.45?', maar ik vertrouw je niet':'')}}
 if(t.k==='aanval'){const al=alarm(S).find(a=>a.q===t.q);
  if(geef){const m=K.l.filter(a=>S.o[a.a.naar]===t.q);if(!m.length||t.q===ik)return {x:-99,w:`ik kan niet bij ${PN[t.q]}`};let b=K.nu;for(const a of K.l)b=Math.max(b,a.x);const x=Math.max(...m.map(a=>a.x));return {x:-Math.max(0,b-x)-.05,w:x>=b-.1?`ik wilde ${PN[t.q]} toch al aanvallen`:`een aanval op ${PN[t.q]} kost me iets beters`}}
  if(t.q===ik)return {x:-99,w:'dat is een aanval op mijzelf'};const s=stopkans(S,wie,t.q);if(al)return {x:(al.s==='straks'?5:VERLIES*(1-anderen(S,ik,al)))*Math.max(s,.03)*ver*.5,w:`jij kunt ${PN[t.q]} stoppen`};return {x:ver*(.2+.2*aantalZegels(S,t.q)),w:`${PN[t.q]} wordt zwakker`}}
 return {x:0,w:''}};
// Hoe bang moet q zijn voor dit dreigement?
const angst=(S,v)=>{const p=v.van,q=v.naar,f=v.straf;let k=0;for(const g of aanvallers(S,p))if(T[g].n.includes(f))k=Math.max(k,kans(S.gevechtsoort,S.a[g]-1,S.a[f],bonusA(S,{van:g}),bonusV(S,f))[0]);if(S.pas[p])k=0;const b=belang(S,q,f);return {k,b,x:k*b.x*S.pol.ernst[p]*S.pol.vert[q][p]*.9-.35*kar(S,q).wrok}};
// Het oordeel van speler q over een voorstel: ja, nee, of een tegenbod, met de redenen
const oordeel=(S,v,tegen=true)=>{const q=v.naar,p=v.van,K=kijk(S,q),r=[];let x=0;const op=(o)=>{x+=o.x;r.push(o)};
 for(const t of v.geef)op(weeg(S,q,t,p,q,v.tot,K));for(const t of v.vraag){if(t.k==='mana'&&S.mana[q]<t.n)return {ja:false,x:-9,r:[{x:-9,w:`ik heb geen ${t.n} mana`}]};if(t.k==='kaart')return {ja:false,x:-9,r:[{x:-9,w:'dat kan alleen in mijn eigen beurt'}]};op(weeg(S,q,t,q,p,v.tot,K))}
 let a=null;if(v.straf!==undefined){a=angst(S,v);op({x:a.x,w:a.x<=0?'van dat dreigement schrik ik niet':`${naam(v.straf)} wil ik niet kwijt`+(a.b.zeg.length?` (zegel ${zegel(S,a.b.zeg[0])[0]})`:'')})}
 const al=alarm(S).some(z=>z.q===p),helpt=v.vraag.some(t=>t.k==='mana'||t.k==='vrede');
 if(al&&helpt)op({x:-6,w:'jij staat op winst, jou help ik niet'});else if(helpt&&aantalZegels(S,p)>=2&&S.rd>=4)op({x:-.35,w:'jij staat er al goed voor'});
 if(S.pol.wrok[q][p]>=.5)op({x:-.5*kar(S,q).wrok*S.pol.wrok[q][p],w:'jij hebt mij verraden'});
 const grens=v.straf===undefined?kar(S,q).marge:.05,ja=x>grens;r.sort((a,b)=>ja?b.x-a.x:a.x-b.x);const u={ja,x,r,angst:a};
 if(!ja&&tegen&&v.straf===undefined&&x>-1.6&&!al){const n=Math.ceil((grens+.05-x)/MANA),had=v.geef.find(t=>t.k==='mana')?.n||0,vr=v.vraag.find(t=>t.k==='mana');
  if(vr&&n>=vr.n&&v.vraag.length+v.geef.length>1&&n-vr.n+had<=S.mana[p]&&n-vr.n+had<=4){const m=n-vr.n+had;u.tegen={...v,vraag:v.vraag.filter(t=>t!==vr),geef:[...v.geef.filter(t=>t.k!=='mana'),...(m?[{k:'mana',n:m}]:[])]}}
  else if(!vr&&n>0&&n+had<=Math.min(4,S.mana[p]))u.tegen={...v,geef:[...v.geef.filter(t=>t.k!=='mana'),{k:'mana',n:n+had}]}}
 return u};

const zegPol=(S,m)=>{const P=S.pol;P.praat.push({nr:++P.nr,rd:S.rd,b:S.beurt,...m});if(P.praat.length>120)P.praat.shift();return m};
// Voer een antwoord uit
const verwerk=(S,v,ja,o)=>{const P=S.pol,p=v.van,q=v.naar;zegPol(S,{t:v.straf===undefined?'deal':'dreig',...v,ja,r:o&&o.r});
 if(!ja){if(v.straf!==undefined)P.dreig.push({p,q,f:v.straf,rd:S.rd,b:S.beurt});return}
 for(const [t,a,b] of [...v.geef.map(t=>[t,p,q]),...v.vraag.map(t=>[t,q,p])])if(t.k==='mana'){const n=Math.min(t.n,S.mana[a]);S.mana[a]-=n;S.mana[b]+=n}
 const later=t=>t.k==='vrede'||t.k==='aanval',g=v.geef.filter(later),w=v.vraag.filter(later);if(v.straf!==undefined){g.push({k:'vrede',f:v.straf});P.wrok[q][p]+=.4}
 if(g.length||w.length)P.deals.push({id:P.nr,a:p,b:q,geef:g,vraag:w,tot:v.tot,rd:S.rd,b0:S.beurt,gedaan:[]});meld(S,p,v.straf===undefined?`sluit een deal met ${PN[q]}`:`dwingt ${PN[q]} tot een deal`);
 if(v.geef.some(t=>t.k==='kaart')){antwoord(S,{k:'effect',c:8,sterk:false});antwoord(S,{q,prijs:0})}};
// Na elke zet: is er een belofte gebroken of gehouden?
const verraad=(S,p,q,f)=>{const P=S.pol;for(const t of beloften(S,p,q))if(t.k==='vrede'&&inVrede(t,f)&&!t.d.uit){t.d.uit='breuk';t.d.door=p;P.breuk[p]++;for(let r=0;r<4;r++)if(r!==p)P.vert[r][p]*=r===q?.3:.65;P.wrok[q][p]+=1;zegPol(S,{t:'breuk',van:p,naar:q,f});meld(S,p,`breekt de vrede met ${PN[q]}`)}};
const polNa=(S,v,a,g0)=>{const P=S.pol;if(!P)return;
 if(v.t==='aanval'&&a.naar!==undefined&&g0){const q=g0.q;if(q>=0){verraad(S,v.p,q,a.naar);for(const t of beloften(S,v.p))if(t.k==='aanval'&&t.q===q)(t.d.gedaan=t.d.gedaan||[]).push(v.p);P.dreig=P.dreig.filter(d=>{if(d.p===v.p&&d.f===a.naar){P.ernst[d.p]=Math.min(.95,P.ernst[d.p]+.15);return false}return true})}}
 if(v.t==='bom'&&g0&&g0.q>=0&&g0.q!==v.p)verraad(S,v.p,g0.q,a.f);
 if(S.rd!==P.rd){P.rd=S.rd;for(const d of P.deals)if(!d.uit&&d.tot<S.rd){d.uit='klaar';for(const [x,y,l] of [[d.a,d.b,d.geef],[d.b,d.a,d.vraag]]){if(!l.length)continue;if(l.some(t=>t.k==='aanval')&&!(d.gedaan||[]).includes(x)){P.breuk[x]++;P.vert[y][x]*=.6;zegPol(S,{t:'loos',van:x,naar:y})}else{P.trouw[x]++;for(let r=0;r<4;r++)if(r!==x)P.vert[r][x]=Math.min(.95,P.vert[r][x]+(r===y?.12:.04))}}}
  P.dreig=P.dreig.filter(d=>{if(d.rd<S.rd-1){P.ernst[d.p]=Math.max(.15,P.ernst[d.p]-.12);return false}return true});for(const l of P.wrok)l.forEach((x,i)=>l[i]=x*.8);P.deals=P.deals.filter(d=>!d.uit||d.tot>=S.rd-1)}};
// Eén antwoord geven mét politieke boekhouding
const zet2=(S,a)=>{const v=S.vraag,g0=v.t==='aanval'&&a.naar!==undefined?{q:S.o[a.naar]}:v.t==='bom'?{q:S.o[a.f]}:null;antwoord(S,a);polNa(S,v,a,g0);return S};

// Wat zegt of vraagt een computerspeler aan het begin van zijn beurt? Geeft [tekens, voorstel]
const politiek=(S,p)=>{const P=S.pol,uit=[],k=kar(S,p);if(P.klaar===S.beurt)return [uit,null];P.klaar=S.beurt;denk(S,p);const K=kijk(S,p),al=alarm(S).find(a=>a.q!==p&&a.s!=='straks');
 const best=(v,extra=0)=>{let x=extra;for(const t of v.geef)x+=weeg(S,p,t,p,v.naar,v.tot,K).x;for(const t of v.vraag)x+=weeg(S,p,t,v.naar,p,v.tot,K).x;if(v.straf!==undefined)x+=weeg(S,p,{k:'vrede',f:v.straf},p,v.naar,v.tot,K).x;return x};
 const V=[];const wil=(v,extra=0)=>{v={van:p,tot:Math.min(REGELS.rondes,S.rd+1),geef:[],vraag:[],...v};const x=best(v,extra);if(x>.3)V.push({v,x})};
 if(al&&!P.sein.some(z=>z.p===p&&z.rd===S.rd&&z.over===al.q)){const s=stopkans(S,p,al.q),l=nogVoor(S,p,al).filter(r=>r!==p).map(r=>[r,stopkans(S,r,al.q)]).filter(x=>x[1]>.2).sort((a,b)=>b[1]-a[1]);
  const doet=s>.12&&(!l.length||P.klaar&&anderen(S,p,al)<.45);let t=null;
  if(l.length&&!doet){t=s<.2||toeval01(S)<k.bluf+.3?{t:'kanniet'}:{t:'jij',naar:l[0][0]}}else if(doet)t={t:'ikdoe'};else t={t:'kanniet'};
  if(t){const z={p,rd:S.rd,over:al.q,...t,waar:t.t==='kanniet'?s<.2:true};P.sein.push(z);uit.push(zegPol(S,{...z,t:t.t,van:p}))}
  if(l.length){const r=l[0][0];for(const g of [[{k:'mana',n:1}],[{k:'mana',n:2}],[{k:'vrede'}]])if(!g[0].n||S.mana[p]>=g[0].n)wil({naar:r,geef:g,vraag:[{k:'aanval',q:al.q}],tot:S.rd})}}
 const kaart=S.hand[p].includes(8)&&kanEffect(S,p,8,false);
 for(let q=0;q<4;q++){if(q===p||alarm(S).some(a=>a.q===q&&a.s!=='straks'))continue;const loopt=P.deals.some(d=>!d.uit&&d.tot>=S.rd&&(d.a===p&&d.b===q||d.a===q&&d.b===p));
  // de plek waar q mij het meest bedreigt, en de plek die q het liefst houdt en waar ik bij kan
  let g=null,s=null;for(const f of van(S,p)){let m=0;for(const n of T[f].n)if(S.o[n]===q&&S.a[n]>2)m=Math.max(m,kans(S.gevechtsoort,S.a[n]-1,S.a[f],bonusA(S,{van:n}),bonusV(S,f))[0]);if(m>.35){const x=m*belang(S,p,f).x;if(!g||x>g.x)g={f,x}}}
  for(const f of van(S,q)){let m=0;for(const n of T[f].n)if(S.o[n]===p&&S.a[n]>2)m=Math.max(m,kans(S.gevechtsoort,S.a[n]-1,S.a[f],bonusA(S,{van:n}),bonusV(S,f))[0]);if(m>.55){const b=belang(S,q,f),x=m*b.x;if(!s||x>s.x)s={f,x,b}}}
  if(!loopt){const t={k:'vrede',...(g?{f:g.f}:{})};if(g){wil({naar:q,geef:[t],vraag:[t]});if(S.mana[p]>2)wil({naar:q,geef:[t,{k:'mana',n:1}],vraag:[t]});if(kaart)wil({naar:q,geef:[{k:'kaart'}],vraag:[t]})}
   if(kaart&&S.mana[q]>1)wil({naar:q,geef:[{k:'kaart'}],vraag:[{k:'mana',n:2}]});
   if(s&&S.mana[q]>1)wil({naar:q,geef:[{k:'vrede',f:s.f}],vraag:[{k:'mana',n:1}]});
   for(let r=0;r<4;r++)if(r!==p&&r!==q&&aantalZegels(S,r)>=2)wil({naar:q,geef:[{k:'aanval',q:r}],vraag:[{k:'aanval',q:r}]})}
  if(s&&!P.dreig.some(d=>d.p===p)&&!P.praat.some(m=>m.t==='dreig'&&m.van===p&&m.rd>=S.rd-(k.dreig>1?1:2))){const e=.2*k.dreig-.35;if(S.mana[q]>1)wil({naar:q,vraag:[{k:'mana',n:2}],straf:s.f},e);if(g)wil({naar:q,vraag:[{k:'vrede',f:g.f}],straf:s.f},e);if(al&&al.q!==q)wil({naar:q,vraag:[{k:'aanval',q:al.q}],straf:s.f,tot:S.rd},e+2)}}
 // niet twee keer hetzelfde vragen na een nee
 let b=null;for(const c of V){if(P.praat.some(m=>m.van===p&&m.naar===c.v.naar&&m.ja===false&&m.rd===S.rd&&(m.straf===undefined)===(c.v.straf===undefined)))continue;const m=!S.mens.includes(c.v.naar)&&P.slim[c.v.naar]||S.mens.includes(c.v.naar);if(!m)continue;const o=oordeel(S,c.v,false),raad=o.x-kar(S,c.v.naar).marge+.35+(rnd(S)-.5)*1.6;const x=c.x*(raad>.35?1:raad>-.1?.5:.05);if(x>.35&&(!b||x>b.x))b={x,v:c.v}}
 return [uit,b&&b.v]};
const toeval01=S=>rnd(S);
// Computerspeler: praat eerst, en denkt dan met zijn politieke kennis
const bedenk2=S=>{const p=S.vraag.p;if(S.pol&&S.pol.slim[p])denk(S,p);else S.denk=null;return bedenk(S)};

// Wat levert dit voorstel de afzender zelf op? Voor het wegen van een tegenbod
const eigen=(S,v)=>{const p=v.van,K=kijk(S,p);let x=0;for(const t of v.geef)x+=weeg(S,p,t,p,v.naar,v.tot,K).x;for(const t of v.vraag)x+=weeg(S,p,t,v.naar,p,v.tot,K).x;return x};
