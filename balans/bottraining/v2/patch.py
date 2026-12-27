import re
p='nieuw.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a));s=s.replace(a,b)
r("bom:S.bom.slice()});","bom:S.bom.slice(),na:1});")
r("const PER=18,AANTAL=3+4*PER+24","const PER=20,AANTAL=3+4*PER+24")
r("P[15]=q===w?1:0}\n","P[15]=q===w?1:0;P[18]=S.pas[q]||!h?1:STAND(orde,q,z0)/3;P[19]=q===w&&(mz>.99&&S.rd>=REGELS.vanafRonde||S.rd>=REGELS.rondes)?1:0}\n")
r(" const orde=S.orde.length?S.orde:S.ord0;"," const orde=S.orde.length?S.orde:S.ord0,z0=S.fase!=='ronde'||!S.vraag?0:orde.indexOf(S.na||S.vraag.t!=='beurt'?VOLGT(S,orde):S.vraag.p);")
s=re.sub(r' // drie zegels winnen na elke ronde\. Het net.*?\n.*?x\[2\]=1\}\n','',s,flags=re.S);assert 'x[2]=1}' not in s
r("const LOON=[0,0,0,0]","// wie is er na de speler die nu bezig is, en hoeveel beurten duurt het tot q weer mag?\nconst VOLGT=(S,orde)=>{const i=orde.indexOf(S.g?S.g.p:S.vraag.p);for(let k=1;k<5;k++){const q=orde[(i+k)%4];if(!S.pas[q]&&S.hand[q].length)return q}return orde[i]},STAND=(orde,q,z)=>(orde.indexOf(q)-z+4)%4;\nconst LOON=[0,0,0,0]")
r("for(const d of new Set(S.af[p]))if(d!==1)","for(const d of new Set([...S.af[p],...(s?S.stapel[p]:[])]))if(d!==1)")
r("  if(g.worp){L.a[g.van]+=g.n;let c=null;","  // De Heer midden in het gevecht: vanaf nu raken op 4, 5 en 6\n  if(!(g.heer&1)&&k<.9){const c=S.hand[p].find(c=>soortKaart(c)===10&&magKaart(S,p,c));if(c){const M=zonder(licht(S),p,c);M.mana[p]-=kost(S,p,c,false);M.g={...g,heer:g.heer|1};if(gevechtW(M,p,g.n,V)>Math.max(door,g.worp?(L.a[g.van]+=g.n,waarde(L,p)+0*(L.a[g.van]-=g.n)):0)+.004)return {k:'heer',c}}}\n  if(g.worp){L.a[g.van]+=g.n;let c=null;")
open(p,'w').write(s)
p='politiek.js';s=open(p).read()
i=s.index('// Weeg één tegel');k=s.index('// Een hele deal voor speler ik');s=s[:i]+s[i:k].replace('licht(B)','nuS(B)')+s[k:]
i=s.index('// Hoe bang moet q');s=s[:i]+s[i:].replace('licht(B)','nuS(B)')
s=s.replace("const inVrede=","const nuS=S=>({...licht(S),na:0}); // kopie van de stand waarin de beurt nog niet voorbij is\nconst inVrede=")
open(p,'w').write(s)
# politiek: dreigen met Het Oordeel, en beloofde bescherming ook echt spelen
p='politiek.js';s=open(p).read()
r("  if(s&&s.m>.5&&!P.dreig.some(","  // dreigen met Het Oordeel: op het gebied waar het de ander het meest kost\n  if(S.hand[p].includes(4)&&g&&!P.dreig.some(d=>d.p===p)&&!P.praat.some(m=>m.t==='dreig'&&m.van===p&&m.rd>=S.rd-1)){let h=null;for(const f of van(S,q).sort((a,b)=>S.a[b]-S.a[a]).slice(0,3)){const x=knal(S,q,f,{B,nu:waarde(B,q)});if(!h||x>h.x)h={x,f}}if(h&&h.x>.02)wil({naar:q,vraag:[{k:'vrede',f:g.f}],straf:h.f,met:'oordeel'},.006*(k.dreig-1))}\n  if(s&&s.m>.5&&!P.dreig.some(")
open(p,'w').write(s)
p='nieuw.js';s=open(p).read()
r("  if(c===11){","  if(c===5&&S.pol)for(const t of beloften(S,p))if(t.k==='wending'&&S.o[t.f]===t.aan&&S.bom.some(b=>b.f===t.f)){const l=pijlen(S,t.f,s?2:1).filter(n=>S.o[n]!==p&&S.o[n]!==t.aan);let y=null;for(const n of l){const Q=licht(L);Q.a[t.f]+=s?4:2;Q.bom=Q.bom.map(b=>b.f===t.f?{...b,f:n}:b);const x=waarde(Q,p);if(!y||x>y.x)y={x,n}}if(y)kan(y.x+woord(S,p),a,{zet1:t.f,pijl:y.n})}\n  if(c===11){")
r("if(S.o[f]!==p||S.pijl[f]!==undefined)continue;const bm=","if(S.pijl[f]!==undefined||S.o[f]!==p&&!S.bom.some(b=>b.f===f))continue;const bm=")
open(p,'w').write(s)
