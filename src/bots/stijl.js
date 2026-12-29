/* Speelstijl: elke computerspeler speelt zoals zijn kaart (Q, 28-12 18:46 en 22:20 UTC). Staat standaard aan; met ?gewoon achter de link spelen alle bots hetzelfde.
   Een bot kiest altijd de zet met de hoogste winstkans. Een stijl telt daar een paar duizendsten bij op voor wat bij hem past,
   dus tussen twee bijna even goede zetten kiest de Keizer de vesting en de Keizerin de boerderij. Een veel betere zet wint altijd.
   boer, toren, vest: per stad. mana: per mana die je gebieden geven. kaart: per kaartnummer uit de regels, hoe graag hij die speelt.
   aanval: op een andere speler, per ronde (ronde 1 tot en met 7). door: zin om door te vechten als het tegenzit. graag: zin om te dealen.
   dank: hoeveel mana hij overhoudt als hij betaalt voor wie hem met De Geliefden een kaart gaf (onder 2: ook zonder deal, 99: nooit).
   wraak: op wie hem dit potje aanviel. jacht: op dezelfde speler als zijn vorige aanval. leider: op wie de meeste zegels heeft. zwakste: op wie het minste land heeft.
   trouw, marge, bluf, wrok, dreig: dezelfde getallen als KARAKTER in politiek.js. */
const vlak=x=>[x,x,x,x,x,x,x];
const STIJL={
 // hoffelijk: dealt, deelt kaarten uit, spaart de zwakste en keert zich tegen wie voorop ligt
 bekers:{naam:'De Ridder van Bekers',boer:0,toren:0,vest:0,mana:.010,aanval:vlak(-.008),door:0,wraak:0,jacht:0,leider:.012,zwakste:-.02,kaart:{8:.012,3:.008},dank:1,graag:.012,trouw:1.9,marge:-.004,bluf:.1,wrok:.7,dreig:.2},
 // onverzettelijk: muren, dreigen, en wie hem aanvalt krijgt het terug
 keizer:{naam:'De Keizer',boer:0,toren:0,vest:.015,mana:0,aanval:vlak(-.010),door:0,wraak:.012,jacht:0,leider:0,zwakste:0,kaart:{4:.012,6:.004},dank:5,graag:0,trouw:1.2,marge:.006,bluf:.2,wrok:2.5,dreig:2.2},
 // geduldig: groeit eerst en slaat laat toe
 keizerin:{naam:'De Keizerin',boer:.012,toren:0,vest:0,mana:0,aanval:[-.020,-.020,-.014,-.004,.024,.030,.016],door:-.004,wraak:0,jacht:0,leider:0,zwakste:0,kaart:{11:.025,9:.006},dank:3,graag:.004,trouw:1.1,marge:.002,bluf:.3,wrok:1,dreig:.3},
 // roekeloos: kiest een prooi, blijft erachteraan zitten en stopt niet graag
 zwaarden:{naam:'De Ridder van Zwaarden',boer:0,toren:.004,vest:0,mana:0,aanval:vlak(-.002),door:.002,wraak:0,jacht:.006,leider:0,zwakste:0,kaart:{10:.008},dank:99,graag:-.004,trouw:.45,marge:.004,bluf:.85,wrok:.8,dreig:1.3}};
// de vaste kaart per kleur: blauw, rood, geel, zwart (scherm/ani: kijkdoos.js)
const STIJLKAART=['bekers','keizer','keizerin','zwaarden'];
// uit met ?gewoon achter de link
const STIJLAAN=typeof location!=='undefined'&&!/[?&]gewoon\b/.test(location.search);
const stijlVan=(S,p)=>S.pol&&S.pol.stijl?STIJL[S.pol.stijl[p]]:null;
// in de laatste ronde telt bijna alleen nog winnen
const stijlMaat=S=>S.rd>=REGELS.rondes?.25:1;
// wat deze stand speler p extra waard is, bovenop zijn winstkans
const stijlX=(S,p)=>{const s=stijlVan(S,p);if(!s)return 0;let x=0;for(let f=0;f<NV;f++){if(S.o[f]!==p)continue;if(s.mana)x+=s.mana*manaVan(S,f);if(s.boer)x+=s.boer*isBoer(S,f);for(const c of S.c[f])x+=s[c]}return Math.min(.12,x)*stijlMaat(S)};
// wat een aanval op speler q hem extra waard is
const stijlAanval=(S,p,q)=>{const s=stijlVan(S,p);if(!s)return 0;const P=S.pol;let x=s.aanval[Math.max(0,Math.min(6,S.rd-1))];
 if(s.wraak&&P.leed)x+=s.wraak*Math.min(2,P.leed[p][q]);
 if(s.jacht&&P.prooi&&P.prooi[p]===q)x+=s.jacht;
 if(s.leider){const z=[0,1,2,3].map(r=>aantalZegels(S,r));if(z[q]>1&&z[q]===Math.max(...z))x+=s.leider}
 if(s.zwakste){const n=[0,0,0,0];for(let f=0;f<NV;f++)if(S.o[f]>=0)n[S.o[f]]++;if(n[q]===Math.min(...n)&&n[q]<n[p])x+=s.zwakste}
 return x*stijlMaat(S)};
const stijlKaart=(S,p,c)=>{const s=stijlVan(S,p);return s?(s.kaart[soortKaart(c)]||0)*stijlMaat(S):0};
const stijlDoor=(S,p)=>{const s=stijlVan(S,p);return s?s.door*stijlMaat(S):0};
// onthouden wie wie aanviel (politiek.js roept dit aan na elke aanval op een speler)
const stijlNa=(S,p,q)=>{const P=S.pol;if(!P.stijl)return;P.leed=P.leed||vier(0);P.prooi=P.prooi||[-1,-1,-1,-1];P.leed[q][p]++;P.prooi[p]=q};
