# TAROT III: werkafspraken

- Q schrijft Nederlands. Code, namen en commentaar zijn Nederlands. Leg dingen uit in gewone zinnen.
- Geen bouwstap. Gewone scripts die hun namen delen, geladen in de volgorde van `src/laad.js`. Liever veel kleine bestanden dan één grote.
- De regels (`src/regels/engine.js`) weten niets van het scherm of van animaties. Een animatie verandert nooit de stand.
- Animaties gaan via het systeem in `src/ani/` (zie README): een scène per gebeurtenis, bekijken in het lab met `?lab`. Geen losse CSS-animaties of timers in het scherm erbij. Het lab is de ene plek waar alle animaties staan (Q, 28-12): een nieuwe scène komt er vanzelf in, een nieuw scherm of een vaste animatie zet je zelf in `src/ani/lab-schermen.js`.
- Alleen gratis gereedschap, behalve PixelLab voor getekend beeld. Bibliotheken leveren we zelf mee in `lib/`.
- Na elke wijziging: `node test/potjes.js 12` en `node test/regie.js 6`. Beide spelen vanzelf eerst met 4 spelers op De slang en daarna met 3 op De tweesprong (Q, 30-12: testen met 3 is standaard). Kijk daarna in een echte browser, ook in het lab.
- Deze repo is de vaste bron van het spel. Meerdere taken werken op `main`: eerst ophalen, kleine commits. Laat de animatiehaken in `src/scherm/scherm.js` staan (zie README).
- `ontwerp/` is archief en bron voor beeld; het spel laadt er niets uit.
- Sinds 1-1-2027 is `nieuw/` het spel op de site (Q: één site); de pagina is `index.html` in de hoofdmap. De vormgeving van het oude spel hoort erbij (Q, 1-1: "die was zo mooi"): vervang die nooit door iets kaals. Het oude spel in `src/` opent met `oud.html`. Werk je aan `nieuw/`: `node test/nieuw.js 10`, en bij samen spelen `node test/nieuw-samen.js`. Lees `nieuw/README.md`.
- Een boerderij staat op het bord. Wat een speler bouwt heet een barak, vesting of schutterstoren (Q, 1-1-2027).
