/* Speelstijl: elke computerspeler speelt zoals zijn kaart (Q, 28-12 18:46 UTC). PROEF, alleen aan met ?stijl achter de link.
   Een bot kiest altijd de zet met de hoogste winstkans. Een stijl telt daar een paar duizendsten bij op voor wat bij hem past,
   dus tussen twee bijna even goede zetten kiest de Keizer de vesting en de Keizerin de boerderij. Een veel betere zet wint altijd.
   Per stad: boer, toren, vest. mana = per mana die je gebieden geven. aanval = op een andere speler. graag = zin om te dealen.
   trouw, marge, bluf, wrok, dreig: dezelfde getallen als KARAKTER in politiek.js. */
const STIJL={
 bekers:{naam:'De Ridder van Bekers',boer:0,toren:0,vest:0,mana:.010,aanval:-.006,graag:.012,trouw:1.9,marge:-.004,bluf:.1,wrok:.7,dreig:.2},
 keizer:{naam:'De Keizer',boer:0,toren:0,vest:.015,mana:0,aanval:-.004,graag:0,trouw:1.2,marge:.006,bluf:.2,wrok:2.5,dreig:2.2},
 keizerin:{naam:'De Keizerin',boer:.003,toren:0,vest:0,mana:0,aanval:-.016,graag:.004,trouw:1.1,marge:.002,bluf:.3,wrok:1,dreig:.3},
 zwaarden:{naam:'De Ridder van Zwaarden',boer:0,toren:.006,vest:0,mana:0,aanval:.006,graag:-.004,trouw:.45,marge:.004,bluf:.85,wrok:.8,dreig:1.3}};
// de vaste kaart per kleur: blauw, rood, geel, zwart (scherm/ani: kijkdoos.js)
const STIJLKAART=['bekers','keizer','keizerin','zwaarden'];
// aan met ?stijl achter de link; wie de proef niet aanzet speelt met de gewone bots
const STIJLAAN=typeof location!=='undefined'&&/[?&]stijl\b/.test(location.search);
const stijlVan=(S,p)=>S.pol&&S.pol.stijl?STIJL[S.pol.stijl[p]]:null;
// wat deze stand speler p extra waard is, bovenop zijn winstkans. In de laatste ronde telt bijna alleen nog winnen
const stijlX=(S,p)=>{const s=stijlVan(S,p);if(!s)return 0;let x=0;for(let f=0;f<NV;f++){if(S.o[f]!==p)continue;if(s.mana)x+=s.mana*manaVan(S,f);if(s.boer)x+=s.boer*isBoer(S,f);for(const c of S.c[f])x+=s[c]}return Math.min(.12,x)*(S.rd>=REGELS.rondes?.25:1)};
// wat een aanval op een andere speler hem extra waard is
const stijlAanval=(S,p)=>{const s=stijlVan(S,p);return s?s.aanval*(S.rd>=REGELS.rondes?.25:1):0};
