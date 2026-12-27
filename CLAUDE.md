# Risk 3: werkafspraken

- Q schrijft Nederlands. Code, namen en commentaar zijn Nederlands. Leg dingen uit in gewone zinnen.
- Geen bouwstap. Gewone scripts die hun namen delen, geladen in de volgorde van `src/laad.js`. Liever veel kleine bestanden dan één grote.
- De regels (`src/regels/engine.js`) weten niets van het scherm of van animaties. Een animatie verandert nooit de stand.
- Animaties gaan via het systeem in `src/ani/` (zie README): een scène per gebeurtenis, bekijken in het lab met `?lab`. Geen losse CSS-animaties of timers in het scherm erbij.
- Alleen gratis gereedschap, behalve PixelLab voor getekend beeld. Bibliotheken leveren we zelf mee in `lib/`.
- Na elke wijziging: `node test/potjes.js 12` en `node test/regie.js 6`. Kijk daarna in een echte browser, ook in het lab.
- Zolang `tools/neem_over.py` bestaat: `src/regels`, `src/bots`, `src/scherm`, `src/stijl.css` en `index.html` niet met de hand wijzigen maar het script draaien (zie README).
- `ontwerp/` is archief en bron voor beeld; het spel laadt er niets uit.
