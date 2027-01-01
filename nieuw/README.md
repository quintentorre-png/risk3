# TAROT III met de nieuwe regels

Dit is het spel op de site: de hoofdpagina stuurt iedereen hierheen. Het oude spel (mana, zegels) staat nog in `src/` en opent met `oud.html`. Uit de oude mappen leent dit spel alleen de online lijn (`src/online/lijn.js` en `instelling.js`), de QR-code en `src/scherm/vers.js`. Openen: via een webserver.

- **Ander bord neerleggen**: `python3 tools/nieuw_bord.py <map met data.json> <naam>` maakt `borden/<naam>/`. Nu ligt er `twee-poorten`; `drie-wegen` zit er ook nog in. Bekijk het met `?bord=<naam>` en zet de naam daarna vast in `index.html`. De regels lezen alles van het bord: landen, grenzen, muurplekken en beginplekken.
- **Getallen veranderen** (rondes, punten, kleine kaarten, redden per gevecht): `REGELS` in `src/kaarten.js`. Kaartteksten staan daar ook, de kaartbeelden in `beeld/`.
- **Missies**: `src/missies.js`. **Regels**: `src/regels.js` en `src/gevecht.js`, zonder scherm. **Computers**: `src/bot.js`.
- **Scherm**: `bordbeeld.js` (bord), `hand.js`, `strijd.js` (gevecht), `doen.js` (wat je kunt doen bij elke vraag), `vellen.js` (begin, menu, regels), `scherm.js` (verloop).
- **Testen**: `node test/nieuw.js 10`.
- **Kleine kaarten**: elke kleine kaart is snel en plaatst 2 legers (`REGELS.kleinZelfde`). Met 0 komen de losse effecten per soort terug. De 56 blauwe prenten staan in `beeld/arcana/` (`<id>.webp` groot, `<id>-k.webp` voor in de hand).
- **Strook onderaan een kaart** (leg 1 minor arcana af voor iets extra's): `STROOK` in `src/kaarten.js`, de vraag heet `extra` in `src/regels.js`.
- **Steden na een verovering**: de vraag `steden` in `src/regels.js`; `REGELS.sloopLegers` is het aantal legers per vernietigde stad. Zelfgebouwde boerderijen heten barakken (sleutel `boer`) en tellen mee; met `REGELS.sloopBoer` op 0 blijven ze staan. De boerderijen van het bord tellen nooit mee.
- **Nieuw beeld op hetzelfde bord**: nu uit `/mnt/project-files/bordspel-stijlen/landen-nieuw/spel-rots/` (kaal.png, hoog.png, data.json, plek.json), zelfde opdracht, naam `twee-poorten`. Uit `spel-roze/` komt `twee-poorten-roze`, te zien met `?bord=twee-poorten-roze`.
- **Samen spelen**: `src/kamer.js` (standen rondsturen, weer aanhaken, wie voor de computers speelt) en `src/lobby.js` (code, link, plekken). Werkt alleen op de site, niet in het artefact. Testen: `node test/nieuw-samen.js` (heeft playwright en ws nodig).
