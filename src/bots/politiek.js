// Politiek voor Risk 3: tekens, deals, dreigen en verraad. Werkt bovenop engine.js en ai.js. Alles wordt gewogen in winstkans.
// Wat nu wordt gegeven (een kaart, legers) is echt. Wat later komt (vrede, een aanval) is een belofte, en die mag je breken. Mana ruilen kan niet.
// {k:'later'} = een kaart via mijn volgende Geliefden (Q, 27-12 18:14 UTC): een belofte die loopt tot het eind van het potje.
// {k:'wending',f} = bescherming: komt er een Oordeel op f, dan schuift de gever het weg met De Wending. Een belofte (Q, 27-12 19:01 UTC:
// geen 2 legers meer geven, het gaat om de bescherming). Een dreigement heeft v.straf (het gebied) en v.met: 'aanval' of 'oordeel'.
// tegels: {k:'kaart'} (via Bondgenoot) {k:'legers',f} (via Doorschuiven, in gebied f van de ander) {k:'vrede',f} (f en alles wat eraan grenst; zonder f = overal) {k:'aanval',q}
const KARAKTER={eed:{naam:'De Trouwe',trouw:1.6,marge:.002,bluf:.1,wrok:1,dreig:.6},koop:{naam:'De Koopman',trouw:1,marge:.006,bluf:.4,wrok:.7,dreig:.8},slang:{naam:'De Slang',trouw:.35,marge:.002,bluf:.85,wrok:.6,dreig:1},beer:{naam:'De Wreker',trouw:1.1,marge:.004,bluf:.3,wrok:2.2,dreig:1.5}};
const vier=x=>[0,1,2,3].map(()=>[0,1,2,3].map(()=>x));
const nieuwePol=(S,slim=[true,true,true,true],stijl=STIJLAAN)=>{const k=schud(S,Object.keys(KARAKTER));S.pol={slim,kar:k,deals:[],dreig:[],vert:vier(.7),ernst:[.6,.6,.6,.6],wrok:vier(0),breuk:[0,0,0,0],trouw:[0,0,0,0],sein:[],praat:[],klaar:-1,nr:0,rd:S.rd,...(stijl?{stijl:STIJLKAART.map((k,p)=>S.mens.includes(p)?'':k)}:{})};return S};
const kar=(S,p)=>stijlVan(S,p)||KARAKTER[S.pol.kar[p]]; // met een speelstijl (stijl.js) hoort het karakter bij de kaart
const nuS=S=>({...licht(S),na:0}); // kopie van de stand waarin de beurt nog niet voorbij is
const inVrede=(d,f)=>d.f===undefined||d.f===f||BUUR[d.f].includes(f);
// alle lopende beloften van p aan q
const beloften=(S,p,q)=>S.pol.deals.flatMap(d=>d.tot<S.rd||d.uit?[]:d.a===p&&(q===undefined||d.b===q)?d.geef.map(t=>({...t,d,aan:d.b})):d.b===p&&(q===undefined||d.a===q)?d.vraag.map(t=>({...t,d,aan:d.a})):[]);
// hoe zwaar weegt mijn woord, in winstkans? Minder naarmate het spel ten einde loopt
const woord=(S,p)=>kar(S,p).trouw*(.01+.007*Math.max(0,REGELS.rondes-S.rd));
// Wie staat op winst? nu = wint aan het eind van deze ronde als niemand iets doet
const alarm=S=>{const r=[];if(S.fase!=='ronde'||S.einde)return r;for(let q=0;q<4;q++){const n=aantalZegels(S,q);if(S.rd>=REGELS.vanafRonde&&n>=REGELS.winZegels||S.rd>=REGELS.rondes&&winnaar(S)===q)r.push({q,s:'nu'});else if(S.rd===REGELS.vanafRonde-1&&n>=REGELS.winZegels)r.push({q,s:'straks'})}return r};
const kanNog=(S,q)=>!S.pas[q]&&S.hand[q].length>0;
// wat een ander niet mag zien, haal ik weg: andermans kaarten tellen alleen mee als aantal
const blind=(S,ik)=>({...S,hand:S.hand.map((l,q)=>q===ik?l:l.map(()=>ONBEKEND))});
// kans dat p met één aanval q van de winst haalt, met wat op tafel ligt
const stopkans=(S,p,q,met)=>{let b=0,w=null;if(kanNog(S,p)){const L=licht(S);const had=aantalZegels(S,q);
 for(const f of aanvallers(S,p))for(const n of doelen(S,p,f)){if(S.o[n]!==q)continue;const g={van:f,naar:n};let k=kans(S.gevechtsoort,S.a[f],S.a[n],bonusA(S,g),bonusV(S,n))[0];if(S.hand[q].length)k*=.9;if(k<=b)continue;
  L.o[n]=p;let t=0;for(const c of openZ(S))if(houder(L,c)===q)t++;L.o[n]=q;if(t<had){b=k;w=g}}}return met?[b,w]:b};
// extra gewicht van een aanval op gebied n: je woord, wrok, beloften en eigen dreigementen
const polZet=(S,p,n)=>{const q=S.o[n],P=S.pol;if(q<0||q===p||!P.slim[p])return 0;let x=.004*kar(S,p).wrok*P.wrok[p][q]+stijlAanval(S,p,q);const vr=beloften(S,p,q).filter(t=>t.k==='vrede'&&inVrede(t,n));if(vr.length)x-=vr.some(t=>t.d.b0===S.beurt)?.5:woord(S,p);
 for(const t of beloften(S,p))if(t.k==='aanval'&&t.q===q&&!(t.d.gedaan||[]).includes(p))x+=.35*woord(S,p);
 for(const d of P.dreig)if(d.p===p&&d.f===n&&d.q===q)x+=.012*kar(S,p).dreig;return x};
// Hoeveel van de dreiging van q op een gebied van o blijft over? Vrede telt zo zwaar als het vertrouwen. Voor kenmerken() in ai.js
const vredeTabel=(S,ik)=>{const P=S.pol;if(!P||!P.slim[ik])return null;let t=null;for(const d of P.deals){if(d.uit||d.tot<S.rd)continue;for(const [wie,aan,l] of [[d.a,d.b,d.geef],[d.b,d.a,d.vraag]])for(const x of l)if(x.k==='vrede'){t=t||new Float64Array(16*NV).fill(1);const v=wie===ik?Math.min(.9,.5*kar(S,ik).trouw):P.vert[ik][wie],r=1-v*(d.tot>S.rd?1:.6);
  for(let f=0;f<NV;f++)if(inVrede(x,f)){const i=(wie*4+aan)*NV+f;if(r<t[i])t[i]=r}}}return t};
const metDeal=(S,v)=>{const later=t=>t.k==='vrede'||t.k==='aanval'||t.k==='wending',g=v.geef.filter(later),w=v.vraag.filter(later);if(v.straf!==undefined)g.push({k:'vrede',f:v.straf});return {...S,pol:{...S.pol,deals:[...S.pol.deals,{a:v.van,b:v.naar,geef:g,vraag:w,tot:v.tot,rd:S.rd,b0:S.beurt}]}}};
// een kaart of legers geven kost je hele beurt: vergelijk met je beste andere zet
const beurtX=(K,p)=>K.bx??(K.bx=beurtplan(K.B,p).x);
const aanvallijst=(S,p)=>{const l=[];if(kanNog(S,p))aanvalplan(S,p,0,.2,0,l);return l};
const kijk=(S,ik)=>{VT=new WeakMap();const B=blind(S,ik);return {B,nu:waarde(B,ik),l:aanvallijst(B,ik)}};
const gebied=f=>f===undefined?'overal':naam(f);
const besteOp=(l,t)=>{let b=null;for(const a of l)if(t(a.a.naar)&&(!b||a.x>b.x))b=a;return b};

// Weeg één tegel voor speler ik, in winstkans. wie geeft hem, krijgt ontvangt hem. Vrede wordt apart als geheel gewogen, hier alleen wat het je kost
// wat kost het speler q als Het Oordeel op f valt, in winstkans?
const knal=(S,q,f,K)=>{const L=licht(K.B);if(heeft(S,f,'vest'))L.a[f]=Math.ceil(L.a[f]/2);else{L.a[f]=0;L.o[f]=-1}if(!hoofd(S,f))L.c[f]=[]; /* alle steden gaan weg, ook met een vesting (Q, 29-12 22:31) */return Math.max(0,K.nu-waarde(L,q))};
const weeg=(S,ik,t,wie,krijgt,tot,K)=>{const geef=ik===wie,B=K.B,ver=S.pol.vert[ik][wie];
 if(t.k==='kaart'){const L=nuS(B);if(geef)L.hand[wie]=zonder(nuS(B),wie,8).hand[wie];L.hand[krijgt]=[...L.hand[krijgt],ONBEKEND];const x=waarde(L,ik)-(geef?beurtX(K,ik):K.nu);return {x:geef?x:Math.max(x,.004),w:geef?'een beurt aan De Geliefden':'een extra kaart'}}
 if(t.k==='legers'){const L=nuS(B);if(geef)L.hand[wie]=zonder(nuS(B),wie,5).hand[wie];L.a[t.f]+=2;return {x:waarde(L,ik)-(geef?beurtX(K,ik):K.nu),w:geef?'een beurt aan De Wending':`2 legers erbij in ${gebied(t.f)}`}}
 if(t.k==='vrede'){if(!geef){const x=waarde(metDeal(B,{van:wie,naar:ik,geef:[t],vraag:[],tot}),ik)-K.nu;return {x,w:x<.004?'jij bent hier geen gevaar':`veilig voor jou (${gebied(t.f)})`+(ver<.45?', maar ik vertrouw je niet':'')}}
  const h=besteOp(K.l,n=>S.o[n]===krijgt&&inVrede(t,n)),r=besteOp(K.l,n=>!(S.o[n]===krijgt&&inVrede(t,n)));const x=waarde(metDeal(B,{van:ik,naar:krijgt,geef:[t],vraag:[],tot}),ik)-K.nu,c=h?Math.max(0,h.x-Math.max(K.nu,r?r.x:0))*Math.min(1,.5+.2*S.hand[ik].length):0;return {x:x-c,w:c>.004?`ik kan je dan niet aanvallen (${gebied(t.f)})`:'ik wilde je hier toch niet aanvallen'}}
 if(t.k==='aanval'){if(t.q===ik&&!geef)return {x:-9,w:'dat is een aanval op mijzelf'};
  if(geef){const m=besteOp(K.l,n=>S.o[n]===t.q);if(!m||t.q===ik)return {x:-9,w:`ik kan niet bij ${PN[t.q]}`};let b=K.nu;for(const a of K.l)b=Math.max(b,a.x);return {x:-Math.max(0,b-m.x),w:m.x>=b-.004?`ik wilde ${PN[t.q]} toch al aanvallen`:`een aanval op ${PN[t.q]} kost me iets beters`}}
  if(!kanNog(S,wie))return {x:-9,w:'jij kunt niets meer doen'};
  // wat doet de beste aanval van de ander op q met mijn kans?
  let b=null;for(const f of aanvallers(B,wie))for(const n of doelen(B,wie,f)){if(B.o[n]!==t.q)continue;const g={van:f,naar:n},at=B.a[f],[k,e]=kans(S.gevechtsoort,at,B.a[n],bonusA(B,g),bonusV(B,n));if(k<.15)continue;const L=nuS(B);L.a[f]=1;L.o[n]=wie;L.a[n]=Math.max(1,Math.round(e));const u=k*(waarde(L,wie)-waarde(B,wie)),x=k*(waarde(L,ik)-K.nu);if(!b||u>b.u)b={u,x}}
  if(!b)return {x:-9,w:`jij kunt niet bij ${PN[t.q]}`};const op=alarm(S).some(a=>a.q===t.q);return {x:ver*b.x*.8,w:op?`jij kunt ${PN[t.q]} stoppen`:`${PN[t.q]} wordt zwakker`}}
 if(t.k==='wending'){const hangt=S.bom.some(b=>b.f===t.f);if(geef)return {x:hangt?-.006:-.002,w:'mijn Wending ligt dan vast'};return hangt?{x:ver*knal(S,ik,t.f,K)*.8,w:`jij redt ${naam(t.f)} van Het Oordeel`}:{x:.004*ver,w:`bescherming in ${naam(t.f)}`}}
 if(t.k==='later'){if(geef)return {x:-.003,w:'mijn volgende Geliefden ligt dan vast'};return {x:Math.max(.002,.006*ver),w:ver<.45?'een kaart later, als jij je woord houdt':'later een kaart van jou'}}
 return {x:0,w:''}};
// Een hele deal voor speler ik
const som=(S,ik,v,K,r=[])=>{let x=0;for(const [l,wie,aan] of [[v.geef,v.van,v.naar],[v.vraag,v.naar,v.van]])for(const t of l){const o=weeg(S,ik,t,wie,aan,v.tot,K);x+=o.x;r.push(o)}
 if(v.straf!==undefined&&ik===v.van){const o=weeg(S,ik,{k:'vrede',f:v.straf},ik,v.naar,v.tot,K);x+=o.x}return x};
// Hoe bang moet q zijn voor dit dreigement?
const angst=(S,v,K)=>{const p=v.van,q=v.naar,f=v.straf,B=K.B;let k=0;if(kanNog(S,p))for(const g of BUUR[f])if(S.o[g]===p&&S.a[g]>1)k=Math.max(k,kans(S.gevechtsoort,S.a[g],S.a[f],bonusA(S,{van:g}),bonusV(S,f))[0]);const L=nuS(B);L.o[f]=p;L.a[f]=2;const kwijt=K.nu-waarde(L,q),zeg=openZ(S).filter(z=>S.h[z]===q&&houder(L,z)!==q);
 return {k,zeg,x:k*Math.max(0,kwijt)*S.pol.ernst[p]*.8-.006*kar(S,q).wrok}};
// Het oordeel van speler q over een voorstel: ja, nee, of een tegenbod, met de redenen
const oordeel=(S,v,tegen=true)=>{const q=v.naar,p=v.van,K=kijk(S,q),r=[];
 for(const t of v.vraag)if(t.k==='kaart'||t.k==='legers')return {ja:false,x:-9,r:[{x:-9,w:'dat kan alleen in mijn eigen beurt'}]};
 let x=som(S,q,v,K,r);const op=o=>{x+=o.x;r.push(o)};let a=null;
 if(v.straf!==undefined){const bom=v.met==='oordeel';a=bom?{x:.6*knal(S,q,v.straf,K)*S.pol.ernst[p]*.8-.006*kar(S,q).wrok,zeg:[],k:1}:angst(S,v,K);op({x:a.x,w:a.x<=0?'van dat dreigement schrik ik niet':bom?`Het Oordeel op ${naam(v.straf)} wil ik niet`:`${naam(v.straf)} wil ik niet kwijt`+(a.zeg.length?` (zegel ${zegel(S,a.zeg[0])[0]})`:'')})}
 const al=alarm(S).some(z=>z.q===p),helpt=v.vraag.some(t=>t.k==='vrede');
 if(al&&helpt)op({x:-.08,w:'jij staat op winst, jou help ik niet'});else if(helpt&&aantalZegels(S,p)>=2&&S.rd>=4)op({x:-.005,w:'jij staat er al goed voor'});
 if(S.pol.wrok[q][p]>=.5)op({x:-.012*kar(S,q).wrok*S.pol.wrok[q][p],w:'jij hebt mij verraden'});
 const grens=v.straf===undefined?kar(S,q).marge:0,ja=x>grens;r.sort((a,b)=>ja?b.x-a.x:a.x-b.x);const u={ja,x,r,angst:a};
 // tegenbod: vraag er iets kleins bij dat mij over de streep trekt
 if(!ja&&tegen&&v.straf===undefined&&x>-.05&&!al){const bod=[];if(!v.geef.some(t=>t.k==='vrede')){let g=null;for(const f of van(S,q))for(const n of BUUR[f])if(S.o[n]===p&&S.a[n]>2){const k=kans(S.gevechtsoort,S.a[n],S.a[f],bonusA(S,{van:n}),bonusV(S,f))[0];if(!g||k>g.k)g={f,k}}if(g)bod.push({k:'vrede',f:g.f})}
  for(let z=0;z<4;z++)if(z!==p&&z!==q&&alarm(S).some(y=>y.q===z)&&!v.geef.some(t=>t.k==='aanval'))bod.push({k:'aanval',q:z});
  let b=null;for(const t of bod){const o=weeg(S,q,t,p,q,v.tot,K);if(x+o.x>grens&&(!b||o.x>b.x))b={x:o.x,t}}if(b)u.tegen={...v,geef:[...v.geef,b.t]}}
 return u};

const zegPol=(S,m)=>{const P=S.pol;P.praat.push({nr:++P.nr,rd:S.rd,b:S.beurt,...m});if(P.praat.length>120)P.praat.shift();return m};
// Voer een antwoord uit
const verwerk=(S,v,ja,o)=>{const P=S.pol,p=v.van,q=v.naar;zegPol(S,{t:v.straf===undefined?'deal':'dreig',...v,ja,r:o&&o.r});
 if(!ja){if(v.straf!==undefined)P.dreig.push({p,q,f:v.straf,rd:S.rd,b:S.beurt,...(v.met?{met:v.met}:{})});return}
 const later=t=>t.k==='vrede'||t.k==='aanval'||t.k==='wending',g=v.geef.filter(later),w=v.vraag.filter(later);if(v.straf!==undefined){g.push({k:'vrede',f:v.straf});P.wrok[q][p]+=.4}
 if(g.length||w.length)P.deals.push({id:P.nr,a:p,b:q,geef:g,vraag:w,tot:v.tot,rd:S.rd,b0:S.beurt,gedaan:[]});
 // een kaart via een volgende Geliefden is een eigen afspraak, die blijft staan tot hij is nagekomen of gebroken
 const straks=t=>t.k==='later',lg=v.geef.filter(straks),lw=v.vraag.filter(straks);if(lg.length||lw.length)P.deals.push({id:P.nr+.5,a:p,b:q,geef:lg,vraag:lw,tot:REGELS.rondes,rd:S.rd,b0:S.beurt,gedaan:[]});meld(S,p,v.straf===undefined?`sluit een deal met ${PN[q]}`:`dwingt ${PN[q]} tot een deal`);
 // de kaart geven: De Geliefden spelen op q. Ligt de vraag van De Geliefden al open (je speelde hem zelf), dan is alleen het antwoord nog nodig
 if(v.geef.some(t=>t.k==='kaart')){if(!(S.vraag&&S.vraag.t==='bond'&&S.vraag.p===p))antwoord(S,{k:'effect',c:8,sterk:false});antwoord(S,{q});bondNa(S,p,q)}
 else{const t=v.geef.find(t=>t.k==='legers');if(t){antwoord(S,{k:'effect',c:5,sterk:false});antwoord(S,{f:t.f})}}};
// Kan dit voorstel op dit moment worden uitgevoerd? Beloften (vrede, aanval, kaart later) kunnen altijd, ook buiten je beurt
// (Q, 27-12 18:31 UTC). Een kaart of legers nu geven kan alleen als de gever zelf aan zet is en de kaart ervoor in zijn hand heeft.
const magDeal=(S,v)=>{if(!S.pol||S.einde||S.fase!=='ronde'||v.van===v.naar||!(v.geef.length||v.vraag.length))return false;
 const nu=S.vraag&&S.vraag.p===v.van&&!S.g?S.vraag.t:'',heeft=c=>nu==='beurt'&&S.hand[v.van].includes(c)&&kanEffect(S,v.van,c,false);
 if(v.vraag.some(t=>t.k==='kaart'||t.k==='legers'))return false;
 for(const t of v.geef){if(t.k==='kaart'&&nu!=='bond'&&!heeft(8))return false;if(t.k==='legers'&&!(heeft(5)&&S.o[t.f]===v.naar))return false}
 if([...v.geef,...v.vraag].some(t=>t.k==='aanval'&&(t.q===v.van||t.q===v.naar)))return false;
 if(v.geef.some(t=>t.k==='wending'&&S.o[t.f]!==v.naar)||v.vraag.some(t=>t.k==='wending'&&S.o[t.f]!==v.van))return false;
 return v.straf===undefined||S.o[v.straf]===v.naar};
// Na elke zet: is er een belofte gebroken of gehouden?
const verraad=(S,p,q,f)=>{const P=S.pol;for(const t of beloften(S,p,q))if(t.k==='vrede'&&inVrede(t,f)&&!t.d.uit){t.d.uit='breuk';t.d.door=p;P.breuk[p]++;for(let r=0;r<4;r++)if(r!==p)P.vert[r][p]*=r===q?.3:.65;P.wrok[q][p]+=1;zegPol(S,{t:'breuk',van:p,naar:q,f});meld(S,p,`breekt de vrede met ${PN[q]}`)}};
// Iemand speelt De Geliefden op q: komt hij daarmee een belofte na, of breekt hij er een?
const bondNa=(S,p,q)=>{const P=S.pol;if(!P)return;const heeft=(d,x)=>(d.a===x?d.geef:d.b===x?d.vraag:[]).some(t=>t.k==='later'),open=P.deals.filter(d=>!d.uit&&heeft(d,p)&&!(d.gedaan||[]).includes(p));if(!open.length)return;
 const aan=d=>d.a===p?d.b:d.a,goed=open.find(d=>aan(d)===q),d=goed||open[0],x=aan(d);(d.gedaan=d.gedaan||[]).push(p);
 if(goed){P.trouw[p]++;for(let r=0;r<4;r++)if(r!==p)P.vert[r][p]=Math.min(.95,P.vert[r][p]+(r===q?.12:.04));meld(S,p,`komt zijn belofte aan ${PN[q]} na`)}
 else{P.breuk[p]++;for(let r=0;r<4;r++)if(r!==p)P.vert[r][p]*=r===x?.4:.75;P.wrok[x][p]+=.8;zegPol(S,{t:'loos',van:p,naar:x});meld(S,p,`geeft de beloofde kaart niet aan ${PN[x]}`)}
 if([d.a,d.b].every(y=>!heeft(d,y)||d.gedaan.includes(y)))d.uit='klaar'};
// wie heeft van p nog een kaart te goed via zijn volgende Geliefden?
const tegoed=(S,p)=>!S.pol?[]:S.pol.deals.filter(d=>!d.uit&&!(d.gedaan||[]).includes(p)&&(d.a===p?d.geef:d.b===p?d.vraag:[]).some(t=>t.k==='later')).map(d=>d.a===p?d.b:d.a);
const polNa=(S,v,a,g0)=>{const P=S.pol;if(!P)return;
 if(v.t==='bond'&&a&&a.q!==undefined)bondNa(S,v.p,a.q);
 // betalen voor een gekregen kaart (De Geliefden) maakt vertrouwen
 if(v.t==='dank'&&a&&a.ja)P.vert[v.aan][v.p]=Math.min(.95,P.vert[v.aan][v.p]+.12);
 // De Wending gespeeld op het gebied dat je zou beschermen: belofte gehouden
 if(v.t==='plaats1'&&!v.eigen&&a&&a.f!==undefined)for(const t of beloften(S,v.p))if(t.k==='wending'&&t.f===a.f)(t.d.gedaan=t.d.gedaan||[]).push(v.p);
 if(v.t==='aanval'&&a.naar!==undefined&&g0){const q=g0.q;if(q>=0){stijlNa(S,v.p,q);verraad(S,v.p,q,a.naar);for(const t of beloften(S,v.p))if(t.k==='aanval'&&t.q===q)(t.d.gedaan=t.d.gedaan||[]).push(v.p);P.dreig=P.dreig.filter(d=>{if(d.p===v.p&&d.f===a.naar){P.ernst[d.p]=Math.min(.95,P.ernst[d.p]+.15);return false}return true})}}
 if(v.t==='bom'&&g0&&g0.q>=0&&g0.q!==v.p)verraad(S,v.p,g0.q,a.f);
 if(S.rd!==P.rd){P.rd=S.rd;for(const d of P.deals)if(!d.uit&&d.tot<S.rd){d.uit='klaar';for(const [x,y,l] of [[d.a,d.b,d.geef],[d.b,d.a,d.vraag]]){if(!l.length)continue;if(l.some(t=>t.k==='aanval')&&!(d.gedaan||[]).includes(x)){P.breuk[x]++;P.vert[y][x]*=.6;zegPol(S,{t:'loos',van:x,naar:y})}else{P.trouw[x]++;for(let r=0;r<4;r++)if(r!==x)P.vert[r][x]=Math.min(.95,P.vert[r][x]+(r===y?.12:.04))}}}
  P.dreig=P.dreig.filter(d=>{if(d.rd<S.rd-1){P.ernst[d.p]=Math.max(.15,P.ernst[d.p]-.12);return false}return true});for(const l of P.wrok)l.forEach((x,i)=>l[i]=x*.8);P.deals=P.deals.filter(d=>!d.uit||d.tot>=S.rd-1)}};
// Eén antwoord geven mét politieke boekhouding
const zet2=(S,a)=>{const v=S.vraag,g0=v.t==='aanval'&&a.naar!==undefined?{q:S.o[a.naar]}:v.t==='bom'?{q:S.o[a.f]}:null;antwoord(S,a);polNa(S,v,a,g0);return S};

// het gebied van a dat b het meest bedreigt: {f, x: wat het a kost in winstkans, m: kans dat het lukt}
const druk=(S,B,a,b)=>{const l=[];for(const f of van(S,a)){let m=0;for(const n of BUUR[f])if(S.o[n]===b&&S.a[n]>2)m=Math.max(m,kans(S.gevechtsoort,S.a[n],S.a[f],bonusA(S,{van:n}),bonusV(S,f))[0]);if(m>.3){const L=nuS(B);L.o[f]=b;L.a[f]=2;l.push({f,x:m*(waarde(B,a)-waarde(L,a)),m})}}return l.sort((x,y)=>y.x-x.x)[0]};
// Wat zegt of vraagt een computerspeler aan het begin van zijn beurt? Geeft [tekens, voorstel]
const politiek=(S,p)=>{const P=S.pol,uit=[],k=kar(S,p);if(P.klaar===S.beurt)return [uit,null];P.klaar=S.beurt;const K=kijk(S,p),B=K.B,al=alarm(S).find(a=>a.q!==p);
 const V=[];const wil=(v,extra=0)=>{v={van:p,tot:Math.min(REGELS.rondes,S.rd+1),geef:[],vraag:[],...v};const x=som(S,p,v,K)+extra+(v.straf===undefined&&k.graag||0);if(x>.003)V.push({v,x})};
 const kaart=S.hand[p].includes(8)&&kanEffect(S,p,8,false),leg5=S.hand[p].includes(5);
 if(al){const an=S.orde.filter(r=>r!==p&&r!==al.q&&kanNog(S,r)).map(r=>[r,stopkans(S,r,al.q)]).filter(x=>x[1]>.2).sort((a,b)=>b[1]-a[1]);
  if(al.s==='nu'&&!P.sein.some(z=>z.p===p&&z.rd===S.rd&&z.over===al.q)){const s=stopkans(S,p,al.q),doet=s>.15&&(!an.length||s>an[0][1]+.15);let t;
   if(doet)t={t:'ikdoe'};else if(an.length&&!(s<.2||rnd(S)<k.bluf))t={t:'jij',naar:an[0][0]};else t={t:'kanniet'};const z={p,rd:S.rd,over:al.q,...t,waar:t.t==='kanniet'?s<.2:true};P.sein.push(z);uit.push(zegPol(S,{...z,van:p}))}
  for(const [r] of an.slice(0,2)){const b=[{k:'aanval',q:al.q}];wil({naar:r,vraag:b,tot:S.rd});wil({naar:r,geef:[{k:'vrede'}],vraag:b});if(kaart)wil({naar:r,geef:[{k:'kaart'}],vraag:b,tot:S.rd});if(leg5){const g=S.bom.map(x=>x.f).find(f=>S.o[f]===r);if(g!==undefined)wil({naar:r,geef:[{k:'wending',f:g}],vraag:b})}}}
 for(let q=0;q<SPELERS;q++){if(q===p||al&&al.q===q)continue;const loopt=P.deals.some(d=>!d.uit&&d.tot>=S.rd&&(d.a===p&&d.b===q||d.a===q&&d.b===p));
  // de plek waar q mij het meest bedreigt, en de plek die q het liefst houdt en waar ik bij kan
  let g=null,s=null;g=druk(S,B,p,q);s=druk(S,B,q,p);
  if(!loopt){const t={k:'vrede',...(g?{f:g.f}:{})},u={k:'vrede',...(s?{f:s.f}:{})};if(g){wil({naar:q,geef:[t],vraag:[t]});wil({naar:q,geef:[{k:'later'}],vraag:[t]});if(s)wil({naar:q,geef:[u],vraag:[t]});wil({naar:q,geef:[{k:'vrede'}],vraag:[{k:'vrede'}]});if(kaart)wil({naar:q,geef:[{k:'kaart'}],vraag:[t]});if(leg5){const h=S.bom.map(x=>x.f).find(f=>S.o[f]===q);if(h!==undefined)wil({naar:q,geef:[{k:'wending',f:h}],vraag:[t]})}}
   let top=-1;for(let r=0;r<4;r++)if(r!==p&&r!==q&&(top<0||aantalZegels(S,r)>aantalZegels(S,top)))top=r;if(top>=0&&aantalZegels(S,top)>=2){wil({naar:q,geef:[{k:'aanval',q:top}],vraag:[{k:'aanval',q:top}]});if(kaart)wil({naar:q,geef:[{k:'kaart'}],vraag:[{k:'aanval',q:top}]})}}
  // dreigen met Het Oordeel: op het gebied waar het de ander het meest kost
  if(S.hand[p].includes(4)&&g&&!P.dreig.some(d=>d.p===p)&&!P.praat.some(m=>m.t==='dreig'&&m.van===p&&m.rd>=S.rd-1)){let h=null;for(const f of van(S,q).sort((a,b)=>S.a[b]-S.a[a]).slice(0,3)){const x=knal(S,q,f,{B,nu:waarde(B,q)});if(!h||x>h.x)h={x,f}}if(h&&h.x>.02)wil({naar:q,vraag:[{k:'vrede',f:g.f}],straf:h.f,met:'oordeel'},.006*(k.dreig-1))}
  if(s&&s.m>.5&&!P.dreig.some(d=>d.p===p)&&!P.praat.some(m=>m.t==='dreig'&&m.van===p&&m.rd>=S.rd-(k.dreig>1?0:1))){const e=.006*(k.dreig-1);if(g)wil({naar:q,vraag:[{k:'vrede',f:g.f}],straf:s.f},e);if(al)wil({naar:q,vraag:[{k:'aanval',q:al.q}],straf:s.f,tot:S.rd},e+.01)}}
 // schat in of de ander ja zegt, zonder diens kaarten te kennen; niet twee keer hetzelfde vragen na een nee
 V.sort((a,b)=>b.x-a.x);let b=null;for(const c of V.slice(0,8)){const q=c.v.naar;if(P.praat.some(m=>m.van===p&&m.naar===q&&m.ja===false&&m.rd===S.rd&&(m.straf===undefined)===(c.v.straf===undefined)))continue;if(!S.mens.includes(q)&&!P.slim[q])continue;
  const o=oordeel(B,c.v,false),x=c.x*(o.x>.012?1:o.x>.004?.6:o.x>-.004?.2:.02);if(x>.003&&(!b||x>b.x))b={x,v:c.v}}
 return [uit,b&&b.v]};
const bedenk2=bedenk;
// Wat levert dit voorstel de afzender zelf op? Voor het wegen van een tegenbod
const eigen=(S,v)=>som(S,v.van,v,kijk(S,v.van));

/* Welke tekens een voorstel mag bevatten, voor schermen die een voorstel van een ander scherm krijgen (src/online/bod.js).
   f = gebied, q = speler; 1 = verplicht, 0 = mag. Dreigen: v.straf = gebied, v.met = 'aanval' of 'oordeel'. */
const DEALTEKENS={kaart:{},later:{},vrede:{f:0},aanval:{q:1},wending:{f:1}};
