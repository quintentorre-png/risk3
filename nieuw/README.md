# TAROT III met de nieuwe regels

Dit is het spel op de site. De pagina is `index.html` in de hoofdmap, de code staat hier; paden naar beeld beginnen daarom met `nieuw/` of `assets/`. Het oude spel (mana, zegels) staat nog in `src/` en opent met `oud.html`. Openen: via een webserver.

**Gedeeld met het oude spel** (wijzig je daar iets, kijk dan in allebei): het beginscherm (`src/scherm/titel.js`, `landschap*.js`), "Wie ben jij?" (`src/ani/menu.js`), de bewegende kaarten (`kijkdoos.js`), geluid, sterrenhemel, letters, de online lijn en `vers.js`. `src/brug.js` geeft die bestanden de namen die ze verwachten, `src/begin.js` is de lijm en `begin.css` de afwijkingen.

- **Ander bord neerleggen**: `python3 tools/nieuw_bord.py <map met data.json> <naam>` maakt `borden/<naam>/`. Nu ligt er `twee-poorten`; `drie-wegen` zit er ook nog in. Bekijk het met `?bord=<naam>` en zet de naam daarna vast in `index.html`. De regels lezen alles van het bord: landen, grenzen, muurplekken en beginplekken.
- **Getallen veranderen** (rondes, punten, kleine kaarten, redden per gevecht): `REGELS` in `src/kaarten.js`. Kaartteksten staan daar ook, de kaartbeelden in `beeld/`.
- **Missies**: `src/missies.js`. **Regels**: `src/regels.js` en `src/gevecht.js`, zonder scherm. **Computers**: `src/bot.js`.
- **Scherm**: `bordbeeld.js` (bord), `platen.js` (de spelers in de hoeken), `hand.js`, `einde.js` (De Wereld), `doen.js` (wat je kunt doen bij elke vraag), `vellen.js` (regels, verslag, einde), `kaartmenu.js` (menu en opties als tarotkaarten), `begin.js` (beginscherm), `scherm.js` (verloop).
- **Testen**: `node test/nieuw.js 10`.
- **Minor arcana** (Q, 1-1-2027 18:29 en 18:49): ze plaatsen geen legers meer (`REGELS.kleinLegers` is 0). Je legt ze net als een gewone kaart af om aan te vallen (zoveel als je wilt per eigen beurt) of voor 10 beweging, en dat lopen mag met elke kaart ook in een gevecht (`REGELS.kleinGewoon`). Redden na een worp en de strook op een kaart kunnen ook nog. Met `REGELS.kleinZelfde` op 0 komen de oude losse effecten per soort terug. De 56 blauwe prenten in `beeld/arcana/` maak je met `tools/minor_arcana.py`.
- **Uiterlijk van het speelscherm**: `stijl.css` is de indeling, `tafel.css` het uiterlijk (sterrenkleed, perkament, portretten, lakzegels) naar het oude spel.
- **Dag en nacht**: `src/dagdeel.js` bepaalt per ronde het uur; de beelden maakt `tools/nieuw_nacht.py <bord>`. Nieuw bordbeeld? Draai dat opnieuw.
- **Kaarten die bewegen**: `src/kaartvlucht.js`.
- **Het gevecht en de animaties**: na elk antwoord vergelijkt `src/verloop.js` het bord van net met de nieuwe stand en speelt de scènes die erbij horen (ANI-scènes die met `n-` beginnen). Het grote gevecht staat in `src/slag.js` en gebruikt `src/scherm/slagtoneel.js` van het oude spel via `src/slagbrug.js`.
- **Strook onderaan een kaart** (leg 1 minor arcana af voor iets extra's): `STROOK` in `src/kaarten.js`, de vraag heet `extra` in `src/regels.js`.
- **Steden na een verovering**: de vraag `steden` in `src/regels.js`; `REGELS.sloopLegers` is het aantal legers per vernietigde stad. Zelfgebouwde boerderijen heten barakken (sleutel `boer`) en tellen mee; met `REGELS.sloopBoer` op 0 blijven ze staan. De boerderijen van het bord tellen nooit mee.
- **Nieuw beeld op hetzelfde bord**: nu uit `/mnt/project-files/bordspel-stijlen/landen-nieuw/spel-goud/` (kaal.png, hoog.png, data.json, plek.json), zelfde opdracht, naam `twee-poorten`. Draai daarna ook `python3 tools/nieuw_land.py <map met losse stukken> <map met kaal.png> twee-poorten`: dat maakt het landschap achter het beginscherm (`land.js`, `grond.webp`, `rechtop.webp`, `verland.webp`).
- **Samen spelen**: `src/kamer.js` (standen rondsturen, weer aanhaken, wie voor de computers speelt) en `src/lobby.js` (code, link, plekken). Werkt alleen op de site, niet in het artefact. Testen: `node test/nieuw-samen.js` (heeft playwright en ws nodig).
