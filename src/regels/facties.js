/* FACTIES · wat een speler met een factie anders doet (Q, 1-1-2027). Alleen gegevens en de vraag "welke kaart is dit voor deze speler"; de regels zelf staan in engine.js en gevecht.js.
   S.factie[p] is '' (geen factie) of de sleutel van een factie. Een factie heeft dezelfde tien kaarten; een paar daarvan zijn een variant, met een eigen naam en prent.
   De Horde: met meer stenen aanvallen. Het Duivelspact: contracten die steeds meer geven (pact.js). De Waterspuwers: door muren heen (muren.js).
   In elk potje spelen deze drie mee, met één speler zonder factie (Q, 2-1-2027 08:33). Wie welke krijgt wordt geloot; je mag op Wie ben jij ruilen. */
const FACTIE={
 horde:{naam:'De Horde',zin:'Aanvallen met heel veel stenen tegelijk.',
  stenen:10,winst:1,sloop:[2,3],legers:[3,6], /* winst: legers erbij na elke verovering. Zo gekozen door Q (1-1-2027). Dat hij vaker wint dan iemand zonder factie hoort zo */
  regels:['Je valt aan met hooguit 10 stenen in plaats van 5. Verdedigen doe je gewoon met 5.','Verover je een gebied, dan komt daar 1 leger bij.'],
  kaart:{14:["De Wilde Vrouw",0,null,"Een aanval op jou gaat niet door. Val zelf meteen aan.","Een aanval op jou gaat niet door. Val zelf meteen aan, met 1 schutterstoren extra."],
   6:["De Sloopmeester",0,null,"Val aan. Vernietig alle steden in het veroverde gebied. Je krijgt 2 legers per stad.","Val aan. Vernietig alle steden in het veroverde gebied. Je krijgt 3 legers per stad."],
   4:["Het Zwarte Oordeel",0,null,"Kies een gebied naast een gebied van jou, geen hoofdstad. Alle steden en muren daar gaan kapot en er blijft 1 leger over, met een vesting de helft. Val dat gebied aan.","Kies een gebied, waar je maar wilt, geen hoofdstad. Alle steden en muren daar gaan kapot en er blijft 1 leger over, met een vesting de helft. Grenst het aan jou, val het dan aan."],
   7:["Het Kale Land",0,null,"Plaats 3 legers. Val daarna aan of verplaats 10.","Plaats 6 legers. Val daarna aan of verplaats 10."]}},
 pact:{naam:'Het Duivelspact',zin:'Contracten die steeds meer geven.',
  regels:['Elke ronde krijg je 3 contracten, elk op een gebied dat niet van jou is: 1 voor legers, 1 voor minor arcana en 1 voor steden. Verover je dat gebied, dan krijg je de beloning. Wat je niet haalt, vervalt na de ronde.','Elk contract dat je haalt maakt de volgende van die soort meer waard. Legers: 1, 2, 3, 4 en zo door. Minor arcana en steden: 1, 1, 2, 2, 3, 3 en zo door.'],
  kaart:{2:["De Zwarte Magiër",0,null,"Voltooi een open contract naar keuze, zonder te veroveren. Trek er een nieuw voor. Upgrade 1 kaart uit je hand of je aflegstapel.","Voltooi een open contract naar keuze, zonder te veroveren. Trek er een nieuw voor. Upgrade 2 kaarten uit je hand of je aflegstapel.","Upgrade nog een kaart."],
   11:["De Brede Oogst",0,null,"Verhoog je stapel Legers met 1. Kijk welk getal er nu op staat. Plaats zoveel legers.","Verhoog je stapel Legers met 2. Kijk welk getal er nu op staat. Plaats zoveel legers."],
   6:["De Krijgsbouwmeester",0,null,"Verhoog je stapel Steden met 1. Bouw 1 stad. Zet bij elke nieuwe stad 1 leger.","Verhoog je stapel Steden met 1. Bouw 2 steden. Zet bij elke nieuwe stad 1 leger.","Bouw nog een stad."],
   4:["Het Laatste Oordeel",0,null,"Kies een gebied naast een gebied van jou, geen hoofdstad. Alle steden daar en alle muren eromheen gaan meteen kapot. Er blijft 1 leger over, met een vesting de helft. Ligt daar een contract van jou, dan krijg je de beloning.","Kies een gebied, waar je maar wilt op het bord, geen hoofdstad. Alle steden daar en alle muren eromheen gaan meteen kapot. Er blijft 1 leger over, met een vesting de helft. Ligt daar een contract van jou, dan krijg je de beloning."]}},
 spuwer:{naam:'De Waterspuwers',zin:'Door elke muur heen.',
  regels:['Je loopt en valt aan door muren heen. Ook De Vrouw houdt je niet tegen.','Val je door een muur aan, dan telt dat als 1 schutterstoren extra.','In je eigen beurt mag je een minor arcana afleggen om een blijvende muur te zetten op een grens van jouw land.'],
  kaart:{10:["De Stenen Heer",0,null,"Zet een blijvende muur op een grens van jouw land. Val aan. Val daarna nog een keer aan.","Zet een blijvende muur op een grens van jouw land en val aan. Doe dat daarna allebei nog een keer."],
   14:["De Stenen Vrouw",0,null,"Een aanval gaat niet door. Zet een blijvende muur op die grens, en nog 1 om dat gebied.","Een aanval gaat niet door. Zet 3 blijvende muren om dat gebied."],
   6:["De Muurbouwmeester",0,null,"Bouw 2 steden. Zet bij elke nieuwe stad 1 leger. Zet daarna een blijvende muur op een grens van jouw land.","Bouw 3 steden. Zet bij elke nieuwe stad 1 leger, hooguit 3. Zet daarna een blijvende muur op een grens van jouw land.","Bouw nog een stad."],
   7:["Het Ommuurde Land",0,null,"Zet een blijvende muur op een grens van jouw land. Val daarna aan of verplaats 10.","Zet een blijvende muur op een grens van jouw land. Val daarna aan en verplaats 10."]}}};
const factieVan=(S,p)=>p>=0&&S&&S.factie&&FACTIE[S.factie[p]]||null;
const isFactie=(S,p,f)=>p>=0&&!!S.factie&&S.factie[p]===f,isHorde=(S,p)=>isFactie(S,p,'horde'),isPact=(S,p)=>isFactie(S,p,'pact'),isSpuwer=(S,p)=>isFactie(S,p,'spuwer');
/* de vaste bezetting van een potje: alle facties en verder gewone spelers. kans = een functie die een getal van 0 tot 1 geeft.
   ruilFactie: p krijgt f, en wie f had krijgt wat p had. vasteFacties: elke factie precies een keer, ook als twee schermen tegelijk ruilden */
const BEZET=()=>[...Object.keys(FACTIE),'','','',''].slice(0,4);
const lootFacties=(kans=Math.random)=>{const l=BEZET();for(let i=3;i>0;i--){const j=Math.floor(kans()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const ruilFactie=(l,p,f)=>{const q=l.indexOf(f);if(q>=0)l[q]=l[p];l[p]=f;return l};
const vasteFacties=l=>{const over=BEZET(),uit=l.map(f=>{const i=over.indexOf(f||'');return i<0?null:over.splice(i,1)[0]});return uit.map(f=>f===null?over.shift():f)};
/* de tekst van kaart c zoals speler p hem heeft, in dezelfde vorm als KAART */
const eigenKaart=(S,p,c)=>{const f=factieVan(S,p);return !!(f&&f.kaart[c])};
const kaartVan=(S,p,c)=>eigenKaart(S,p,c)?factieVan(S,p).kaart[c]:KAART[c];
const naamVan=(S,p,c)=>isKlein(c)?ARCANA[c]:kaartVan(S,p,c)[0];
