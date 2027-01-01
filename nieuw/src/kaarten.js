/* De kaarten van de testversie. Teksten: de nieuwste uit het Factielab (k9/inhoud.py en klein.py, 1-1-2027).
   Nieuwe tekst? Zet ook een nieuw beeld in nieuw/beeld (k<nummer>-g/u.webp of a-<id>.webp). */
const REGELS = {
  rondes: 7, winPunten: 7, grootVanaf: 4, missiesOpen: 3, missiePerRonde: 1, half: .5,
  hand: 5, loop: 10, leegPerLoop: 1, groepen: [4, 3, 2, 1], startLegers: 2, lossePerSpeler: 2,
  kleinStart: 2, kleinMax: 5, kleinPerBeurt: 99 /* zoveel als je wilt (Q, 1-1-2027 18:53) */, kleinHoofdstad: 1, kleinMidden: 2,
  muren: 4, stenen: 5, raak: 5, vulkaanDood: 5, maxVest: 2, maxToren: 2, barbStad: 4, barbMidden: 4, barbBoer: 2,
  kleinZelfde: 1, kleinLegers: 0, sloopLegers: 1, sloopBoer: 1, /* 1 = barakken tellen mee bij vernietigen, 0 = ze blijven staan. Een barak (sleutel 'boer') is een zelfgebouwde boerderij (naam van Q, 1-1-2027) */
  /* kleinZelfde: alle minor arcana zijn gelijk; 0 = elke soort doet wat bij KLEIN staat. kleinLegers: zoveel legers plaatst een minor arcana.
     Q, 1-1-2027 18:29: GEEN legers meer, dat was te sterk. Redden na een worp en de strook op een kaart blijven.
     kleinGewoon: je legt ze net als een gewone kaart af om aan te vallen (eigen beurt) of voor 10 beweging (snel, dus ook in een gevecht; Q, 1-1-2027 18:49) */
  kleinGewoon: 1,
  redPerGevecht: 99, /* na elke worp mag je redden; 1 = maar een keer per gevecht */
};
/* nummer: [naam, snel, gewoon, upgrade] */
const KAART = [null,
  ['De Magiër', 0, 'Upgrade 1 kaart uit je hand of je aflegstapel.', 'Upgrade 1 kaart uit je hand of je aflegstapel. Speel hem meteen.'],
  ['De Herinnering', 0, 'Speel een kaart uit je aflegstapel.', 'Speel een kaart uit je aflegstapel of je trekstapel.'],
  ['De Vrouw', 1, 'Een aanval gaat niet door. Zet een blijvende muur op die grens.', 'Een aanval gaat niet door. Zet 2 blijvende muren om dat gebied.'],
  ['De Heer', 1, 'Val aan. Je hebt dit gevecht 1 schutterstoren extra. Val nog een keer aan.', 'Val 2 keer aan. Je hebt in allebei de gevechten 1 schutterstoren extra.'],
  ['De Oogst', 0, 'Kies een gebied. Daar en in elk aangrenzend gebied komt 1 leger bij, ook bij je tegenstanders.', 'Kies een gebied. Daar en in elk aangrenzend gebied komt 1 leger bij, maar alleen in jouw gebieden.'],
  ['De Bouwmeester', 0, 'Bouw 2 steden.', 'Bouw 3 steden.'],
  ['De Genade', 1, 'Stuur een vallend Oordeel naar een gebied ernaast. Of plaats 3 legers, ook bij een ander.', 'Stuur een vallend Oordeel tot 2 grenzen ver. Of plaats 5 legers, ook bij een ander.'],
  ['Het Oordeel', 0, 'Kies een gebied, geen hoofdstad. Alle steden daar en alle muren eromheen gaan meteen kapot. Er blijft 1 leger over, met een vesting de helft.', 'Kies een gebied, geen hoofdstad. Alle steden daar en alle muren eromheen gaan meteen kapot. Er blijft 1 leger over, met een vesting de helft. Trek 1 minor arcana.'],
  ['Het Beloofde Land', 0, 'Bouw een stad. Val aan.', 'Bouw een stad. Val 2 keer aan.'],
  ['De Opmars', 1, 'Verplaats je legers vrij door je eigen land. Kies 1: val aan, bouw een stad of plaats 3 legers.', 'Verplaats je legers vrij door je eigen land. Kies 2: val aan, bouw een stad of plaats 3 legers.'],
];
/* de strook onderaan: leg 1 minor arcana af, dan mag dit ook (gekozen door Q, 1-1-2027). [gewoon, upgrade]. Op De Heer vervallen (18:16). */
const STROOK = { 1: ['upgrade nog een kaart', 'upgrade nog een kaart'], 6: ['bouw nog een stad', 'bouw nog een stad'], 9: ['bouw nog een stad', 'bouw nog een stad'] };
const ROMEIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
/* id: [naam, snel, effect]. Snel = ook in een gevecht te spelen om wat erop staat. */
const KLEIN = {
  z1: ['Aas van Zwaarden', 1, 'Gooi bij deze worp 2 stenen extra.'],
  z2: ['Twee Zwaarden', 1, 'De ander gooit bij deze worp 2 stenen minder.'],
  z3: ['Drie Zwaarden', 1, 'Gooi al je stenen die misten nog een keer.'],
  z4: ['Vier Zwaarden', 1, 'Door deze worp sterven geen legers van jou. De ander verliest er 1 extra.'],
  z5: ['Vijf Zwaarden', 1, 'Bij deze worp dood je 2 legers met elke 6.'],
  s1: ['Aas van Staven', 0, 'Verplaats 5 legers naar een ander gebied van jou, hoe ver ook.'],
  s2: ['Twee Staven', 1, 'Zet 3 legers uit een gebied van jou in een gevecht, waar dan ook.'],
  s3: ['Drie Staven', 1, 'Stop met vechten. Zet al je legers in een ander gebied van jou, hoe ver ook.'],
  s4: ['Vier Staven', 0, 'Val aan over 1 gebied heen.'],
  s5: ['Vijf Staven', 0, 'Verplaats 2 legers van een ander naar een gebied van diezelfde speler ernaast.'],
  c1: ['Aas van Kelken', 0, 'Plaats 3 legers.'],
  c2: ['Twee Kelken', 0, 'Plaats 3 legers bij een ander. Trek 1 kleine kaart.'],
  c3: ['Drie Kelken', 0, 'Plaats 1 leger in 4 verschillende gebieden van jou.'],
  c4: ['Vier Kelken', 1, '2 legers die je in dit gevecht verloor, komen terug.'],
  c5: ['Vijf Kelken', 0, 'Jij en een andere speler plaatsen allebei 4 legers.'],
  p1: ['Aas van Pentakels', 0, 'Bouw een boerderij.'],
  p2: ['Twee Pentakels', 0, 'Upgrade 1 kaart uit je hand.'],
  p3: ['Drie Pentakels', 0, 'Zet een blijvende muur op een grens van jou.'],
  p4: ['Vier Pentakels', 0, 'Breek een muur of een stad af naast je land.'],
  p5: ['Vijf Pentakels', 0, 'Trek 2 kleine kaarten.'],
  h1: ['Schildknaap van Staven', 0, 'Kijk in de hand van een ander. Pak er 1 kleine kaart uit.'],
  h2: ['Ridder van Kelken', 1, 'Val aan. Je hebt dit gevecht 1 schutterstoren extra.'],
  h3: ['Koningin van Pentakels', 1, 'Een aanval gaat niet door.'],
  h4: ['Koning van Zwaarden', 0, 'Speel nog een gewone kaart uit je hand.'],
};
/* de 56 blauwe kleine arcana (beeld/arcana): allemaal hetzelfde, alleen de prent verschilt */
const ARCANA = {}; for (const [s, n] of [['z', 'Zwaarden'], ['s', 'Staven'], ['c', 'Kelken'], ['p', 'Pentakels']]) ['Aas van', 'Twee', 'Drie', 'Vier', 'Vijf', 'Zes', 'Zeven', 'Acht', 'Negen', 'Tien', 'Schildknaap van', 'Ridder van', 'Koningin van', 'Koning van'].forEach((w, i) => { ARCANA[s + (i + 1)] = w + ' ' + n; });
const KLEINSTAPEL = REGELS.kleinZelfde ? Object.keys(ARCANA) : Object.keys(KLEIN).flatMap(k => k[0] === 'h' ? [k] : [k, k]); /* 56, of 44 met losse effecten */
const isKlein = c => typeof c === 'string';
/* kun je een minor arcana in je eigen beurt spelen? */
const kleinSpeel = () => !REGELS.kleinZelfde || REGELS.kleinLegers > 0 || !!REGELS.kleinGewoon;
const kaartNaam = c => isKlein(c) ? REGELS.kleinZelfde ? ARCANA[c] : KLEIN[c][0] : KAART[c][0];
const kaartTekst = (c, up) => isKlein(c) ? REGELS.kleinZelfde ? (REGELS.kleinLegers ? `Plaats ${REGELS.kleinLegers} legers. ` : '') + (REGELS.kleinGewoon ? `Leg hem af om aan te vallen, of voor ${REGELS.loop} beweging (ook in een gevecht). ` : '') + 'Leg hem na een worp af: je geraakte legers blijven leven. Of leg hem af bij De Magiër, De Bouwmeester of Het Beloofde Land voor iets extra\'s.' : KLEIN[c][2] : KAART[c][up ? 3 : 2] + (STROOK[c] ? ` Leg 1 minor arcana af: ${STROOK[c][up ? 1 : 0]}.` : '');
const isSnel = c => !!(isKlein(c) ? REGELS.kleinZelfde ? REGELS.kleinLegers : KLEIN[c][1] : KAART[c][1]);
const STAD = { boer: 'barak', vest: 'vesting', toren: 'schutterstoren' };
