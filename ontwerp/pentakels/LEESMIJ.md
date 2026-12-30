# De bouwplekken: overal dezelfde pentakel, op vaste plekken

Q, 30-12-2026: alle pentakels de diepte en rand van die op de nieuwe manavelden, en consistenter in de velden.

De regel (`plekken.py`): altijd één rechte rij, plekken steeds 80 bordmaten uit elkaar, op een vaste kant van het herkenningspunt van het land (huis, mijningang of blauwe vlam). Elke munt ligt helemaal in zijn eigen land.

Zo maak je de tekening opnieuw, in een lege map met `oud-kaal.png`, `oud-hoog.png` en `oud-data.json` (projectmap: `bordspel-stijlen/de-slang/gekozen/voor-bloesembos/`) en `kaal.png` en `data.json` uit `gekozen/voor-pentakels/` (alleen om de munt uit te knippen, `munt.png` is het resultaat):
1. `python3 teken.py`: poetst de oude pentakels weg en legt de munten neer, in `werk/`. De steen Z schuift opzij.
2. In `werk/` (met `vlam/` en `gekozen/bron.tgz` uitgepakt in `bron/`): `python3 bos.py 6`, het bloesembos om de nieuwe plekken heen. Deze bos.py heeft minder struiken voor de rij dan die in `ontwerp/bloesembos/`.
3. `python3 af.py`: schrijft `klaar/kaal.png` en `klaar/hoog.png`. De munten liggen ook in de hoge laag, zodat de kleur van een speler er niet overheen ligt. De gegevens staan in `werk/data-nieuw.json`.

Daarna zoals in `ontwerp/bloesembos/LEESMIJ.md`: bomen.png, bomen.json en hoog-zonder-bomen.webp (uit `werk/hoog.png`) in `ontwerp/landschap/`, en dan bord_slang_beeld.py, rustig_bord.py, landschap_stukken.py, nacht/licht.py en nacht/stukken.py.
