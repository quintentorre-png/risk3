/* KAARTEN · de getallen en de teksten van het spel (Q, 31-12-2026 en 1-1-2027). Alleen gegevens; wat een kaart doet staat in engine.js en gevecht.js.
   Elke kaart heeft een vaste plek in KAART (daar hangen zijn beelden en animaties aan) en een nummer dat erop staat (NR). */
const REGELS={rondes:7,winPunten:7,grootVanaf:4,missiesOpen:3,missiePerRonde:1,half:.5, /* winnen: missies.js */
 kaarten:5,loop:10,leegPerLoop:1,startGroepen:[4,3,2,1],startMin:2,lossePerSpeler:2,
 kleinStart:2,kleinMax:5,kleinHoofdstad:1,kleinMidden:2, /* minor arcana */
 muren:4,stenenMax:5,raak:5,vulkaanDood:5,maxVest:2,maxToren:2,barbStad:4,barbMidden:4,barbBoer:2,sloopLegers:1};
/* [naam, kost, extra kost, gewone kant, upgrade, strook]. Kosten bestaan niet meer: er is geen mana. De strook mag je erbij doen als je 1 minor arcana aflegt. */
const KAART=[null,
["De Herinnering",0,null,"Speel een kaart uit je aflegstapel.","Speel een kaart uit je aflegstapel of je trekstapel."],
["De Magiër",0,null,"Plaats 2 legers in een gebied van jou. Upgrade 1 kaart uit je hand of je aflegstapel.","Plaats 2 legers in een gebied van jou. Upgrade 2 kaarten uit je hand of je aflegstapel.","Upgrade nog een kaart."],
null, /* was De Volle Kelk */
["Het Oordeel",0,null,"Kies een gebied naast een gebied van jou, geen hoofdstad. Alle steden daar en alle muren eromheen gaan meteen kapot. Er blijft 1 leger over, met een vesting de helft.","Kies een gebied, waar je maar wilt op het bord, geen hoofdstad. Alle steden daar en alle muren eromheen gaan meteen kapot. Er blijft 1 leger over, met een vesting de helft."],
["De Genade",0,null,"Stuur een vallend Oordeel naar een gebied ernaast. Of plaats 3 legers, ook bij een ander.","Stuur een vallend Oordeel tot 2 grenzen ver. Of plaats 5 legers, ook bij een ander."],
["De Bouwmeester",0,null,"Bouw 2 steden. Zet daarna 1 leger bij elke stad die je hebt gebouwd.","Bouw 3 steden. Zet daarna 1 leger bij elke stad die je hebt gebouwd.","Bouw nog een stad."],
["Het Beloofde Land",0,null,"Bouw een stad. Val daarna aan of verplaats 10.","Bouw 2 steden. Val daarna aan of verplaats 10."],
null, /* was De Geliefden */
["De Opmars",0,null,"Verplaats je legers vrij door je eigen land. Kies 1: val aan, bouw een stad of plaats 3 legers.","Verplaats je legers vrij door je eigen land. Kies 2: val aan, bouw een stad of plaats 3 legers."],
["De Heer",0,null,"Val aan. Je hebt dit gevecht 1 schutterstoren extra. Val nog een keer aan.","Val 2 keer aan. Je hebt in allebei de gevechten 1 schutterstoren extra."],
["De Oogst",0,null,"Kies een gebied. Daar komen 2 legers bij, en in elk aangrenzend gebied 1, ook bij je tegenstanders.","Kies een gebied. Daar komen 2 legers bij, en in elk aangrenzend gebied 1, maar alleen in jouw gebieden."],
null,null, /* waren de tweede Heer en De Toren */
["De Vrouw",0,null,"Een aanval gaat niet door. Zet een blijvende muur op die grens.","Een aanval gaat niet door. Zet 2 blijvende muren om dat gebied."]];
const NR=[0,2,1,0,8,7,6,9,0,10,4,5,0,0,3]; // nummer dat op de kaart staat, per plek in KAART
const DECK=[1,2,4,5,6,7,9,10,11,14],soortKaart=c=>c;
const SNEL=[5,9,10,14],isSnel=c=>SNEL.includes(c); // ook te spelen in een gevecht (De Genade ook als er een oordeel valt)
/* DE MINOR ARCANA: 56 kaarten in een gezamenlijke stapel. Ze doen allemaal hetzelfde, alleen de prent verschilt. Een minor arcana is een tekst als "z3", een gewone kaart een getal. */
const ARCANA={};for(const [s,n] of [['z','Zwaarden'],['s','Staven'],['c','Kelken'],['p','Pentakels']])['Aas van','Twee','Drie','Vier','Vijf','Zes','Zeven','Acht','Negen','Tien','Schildknaap van','Ridder van','Koningin van','Koning van'].forEach((w,i)=>ARCANA[s+(i+1)]=w+' '+n);
const isKlein=c=>typeof c==='string',kaartNaam=c=>isKlein(c)?ARCANA[c]:KAART[c][0];
const KLEINTEKST='Leg hem af om aan te vallen, of voor 10 beweging. Of leg hem in een gevecht na een worp af: je geraakte legers blijven leven.';
const STAD={boer:['Barak','+1 leger per ronde'],vest:['Vesting','de aanvaller gooit 1 steen minder en jij 1 meer'],toren:['Schutterstoren','je raakt 1 lager als je vanuit hier aanvalt']};
