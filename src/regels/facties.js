/* FACTIES · wat een speler met een factie anders doet (Q, 1-1-2027). Alleen gegevens en de vraag "welke kaart is dit voor deze speler"; de regels zelf staan in engine.js en gevecht.js.
   S.factie[p] is '' (geen factie) of de sleutel van een factie. Een factie heeft dezelfde tien kaarten; een paar daarvan zijn een variant, met een eigen naam en prent.
   De Horde: met meer stenen aanvallen. */
const FACTIE={
 horde:{naam:'De Horde',zin:'Aanvallen met heel veel stenen tegelijk.',
  stenen:7,winst:0,sloop:[2,3],legers:[2,4], /* winst: legers erbij na elk gewonnen gevecht. Staat op 0. Q koos 10 stenen, 1 leger per verovering en 3 of 6 legers; daarmee won De Horde bijna de helft van de potjes (balanstest 1-1-2027). Zo ongeveer een derde */
  regels:['Je valt aan met hooguit 7 stenen in plaats van 5. Verdedigen doe je gewoon met 5.'],
  kaart:{14:["De Wilde Vrouw",0,null,"Een aanval op jou gaat niet door. Val zelf meteen aan.","Een aanval op jou gaat niet door. Val zelf meteen aan, met 1 schutterstoren extra."],
   6:["De Sloopmeester",0,null,"Val aan. Vernietig alle steden in het veroverde gebied. Je krijgt 2 legers per stad.","Val aan. Vernietig alle steden in het veroverde gebied. Je krijgt 3 legers per stad."],
   4:["Het Zwarte Oordeel",0,null,"Kies een gebied naast een gebied van jou, geen hoofdstad. Alle steden en muren daar gaan kapot en er blijft 1 leger over, met een vesting de helft. Val dat gebied aan.","Kies een gebied, waar je maar wilt, geen hoofdstad. Alle steden en muren daar gaan kapot en er blijft 1 leger over, met een vesting de helft. Grenst het aan jou, val het dan aan."],
   7:["Het Kale Land",0,null,"Plaats 2 legers. Val daarna aan of verplaats 10.","Plaats 4 legers. Val daarna aan of verplaats 10."]}}};
const factieVan=(S,p)=>p>=0&&S&&S.factie&&FACTIE[S.factie[p]]||null;
const isHorde=(S,p)=>p>=0&&!!S.factie&&S.factie[p]==='horde';
/* de tekst van kaart c zoals speler p hem heeft, in dezelfde vorm als KAART */
const eigenKaart=(S,p,c)=>{const f=factieVan(S,p);return !!(f&&f.kaart[c])};
const kaartVan=(S,p,c)=>eigenKaart(S,p,c)?factieVan(S,p).kaart[c]:KAART[c];
const naamVan=(S,p,c)=>isKlein(c)?ARCANA[c]:kaartVan(S,p,c)[0];
