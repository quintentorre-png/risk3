# Risk 3

Een fantasy-bordspel over gebieden, mana en zegels, voor 4 spelers op de kaart Kruisvuur. Dit is de online versie: één of meer mensen op één scherm, de rest computer.

Lokaal spelen: `python3 -m http.server` in deze map en open http://localhost:8000. Er is geen bouwstap.

- `?lab` of `#lab` achter de link opent het **animatielab**: elke animatie los, op het echte bord, met een tempo-schuif.

## Waar staat wat

| Map | Wat |
|---|---|
| `index.html` | De pagina. Laadt `src/laad.js`, verder niets. |
| `src/laad.js` | De volgorde waarin alles geladen wordt. Een nieuw bestand zet je hier in de lijst. |
| `src/regels/` | `kaart.js` (de 33 gebieden) en `engine.js` (alle regels, zonder scherm). De stand is gewone JSON; elke keuze is een vraag met een antwoord. |
| `src/bots/` | De computerspelers: `brein.js` (getrainde getallen), `ai.js`, `politiek.js` (deals en dreigen). |
| `src/scherm/` | Wat je ziet en aantikt: `scherm.js`, `praat.js` (het dealscherm) en het getekende bord De Wereld: `wereld.js` tekent alles wat op het bord ligt, `wereld-data.js` zegt waar elk gebied ligt, `wereld-leven.js` is de kleine beweging op de kaart. |
| `assets/` | Het beeld dat het spel laadt: het bord, de stukken, de steden en de zegels. |
| `src/ani/` | Het animatiesysteem, zie hieronder. |
| `lib/gsap/` | GSAP 3.15, zelf meegeleverd zodat het spel niet van een andere site afhangt. Gratis, ook de plugins (standaardlicentie van GSAP). |
| `test/` | `node test/potjes.js 40` speelt hele potjes en controleert de stand. `node test/regie.js 8` controleert dat de animatieregie elke stap aankan. |
| `tools/` | `maak_kaart.py`, `bundel.py` (alles in één bestand, zelden nodig). |
| `balans/` | Het materiaal van de balanstests en de bottraining. |
| `ontwerp/` | Alles wat voor het spel ontworpen is: borden, steden, zegels, speelkaarten, spelregels, de lijst met animatievoorstellen. Niets hiervan wordt door het spel geladen. |

## Het animatiesysteem

Zelfde gedachte als in Elementalspel: animaties zijn alleen beeld, de regels weten er niets van.

1. **`kern.js` (ANI)**: één klok (GSAP) en één tekenlaag, een canvas over het hele scherm voor licht en deeltjes. Ook schudden, flits, hitstop, minder beweging als het systeem daarom vraagt.
2. **`bord.js` (BORD)**: waar ligt een gebied, en een eigen laag bovenop de kaart voor losse onderdelen. Komt er een ander bord, dan verandert alleen dit bestand.
3. **`regie.js` (REGIE)**: vergelijkt na elk antwoord de stand van daarvoor met die van nu en maakt daar gebeurtenissen van (`aanval`, `worp`, `doden`, `bouw`, …). Zet de scènes achter elkaar en laat het spel wachten, met een grens. Wat blijft staan tijdens een gevecht wordt steeds uit de stand afgeleid, dus een bewaard potje klopt altijd.
4. **`scenes/`**: per gebeurtenis een scène. Een scène kan meer versies hebben (`A`, `B`); in het lab kies je welke.

Een nieuwe animatie: voeg in `scenes/` een `ANI.scene('naam', { titel, code, versies: { A(e) { … return tijdlijn } } })` toe, en als het een nieuw soort gebeurtenis is ook een regel in `verschil` in `regie.js` en een voorbeeld in `lab.js`. `code` verwijst naar het voorstel in `ontwerp/animaties/lijst.md`.

## Deze repo is de vaste bron

Sinds 27-12-2026 staat het spel alleen nog hier. Regels, bots, scherm en animaties wijzig je in deze repo, op `main`. De map `spel/` in de gedeelde projectmap is een oude kopie en wordt niet meer bijgewerkt. Meerdere taken werken tegelijk op `main`: haal eerst de laatste stand op en houd commits klein.

De animaties haken op vier plekken in `src/scherm/scherm.js`: `zeg` bewaart de oude stand en roept `naAni` aan, `verder` trekt de animatietijd van de wachttijd af, `teken` roept `REGIE.sync(S)` aan, en `terug` en `naarBegin` stoppen een lopende animatie. Het getekende bord haakt bij `WERELD.plekken(PL,PC)` en in `tekenKaart`. Laat die staan als je het scherm aanpast.
