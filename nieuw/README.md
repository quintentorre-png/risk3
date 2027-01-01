# Testversie met de nieuwe regels

Los van het gewone spel: niets uit deze map wordt door het spel geladen en andersom ook niet. Openen: `nieuw/index.html` via een webserver.

- **Ander bord neerleggen**: `python3 tools/nieuw_bord.py <map met data.json> <naam>` maakt `borden/<naam>/`. Nu ligt er `twee-poorten`; `drie-wegen` zit er ook nog in. Bekijk het met `?bord=<naam>` en zet de naam daarna vast in `index.html`. De regels lezen alles van het bord: landen, grenzen, muurplekken en beginplekken.
- **Getallen veranderen** (rondes, punten, kleine kaarten, redden per gevecht): `REGELS` in `src/kaarten.js`. Kaartteksten staan daar ook, de kaartbeelden in `beeld/`.
- **Missies**: `src/missies.js`. **Regels**: `src/regels.js` en `src/gevecht.js`, zonder scherm. **Computers**: `src/bot.js`.
- **Scherm**: `bordbeeld.js` (bord), `hand.js`, `strijd.js` (gevecht), `doen.js` (wat je kunt doen bij elke vraag), `vellen.js` (begin, menu, regels), `scherm.js` (verloop).
- **Testen**: `node test/nieuw.js 10`.
- **Kleine kaarten**: elke kleine kaart is snel en plaatst 2 legers (`REGELS.kleinZelfde`). Met 0 komen de losse effecten per soort terug. De 56 blauwe prenten staan in `beeld/arcana/` (`<id>.webp` groot, `<id>-k.webp` voor in de hand).
