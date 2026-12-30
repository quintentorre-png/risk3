# Het bloesembos op de manavelden

`python3 bos.py 6` tekent de zes manavelden van De slang (gekozen door Q op 30-12).

Draai het in een lege map met `kaal.png`, `hoog.png` en `data.json` van VOOR het bloesembos (projectmap: `bordspel-stijlen/de-slang/gekozen/voor-bloesembos/`), de map `vlam/`, en `gekozen/bron.tgz` uitgepakt in `bron/`. Niet over de nieuwe tekening heen draaien, dan komt het bos er dubbel in.

Eruit komen:
- `k6.png` en `h6.png`: de nieuwe `kaal.png` en `hoog.png`; `zonder6.png` is `kaal` zonder bouwplekken in de vier grote manavelden.
- `data-nieuw.json`: de nieuwe `data.json`, met twee `voet`-plekken van soort `boom` (daar gaat geen leger staan) en de lijst `bomen`. Per boom vijf getallen: `[welke, x, y, breedte, gespiegeld]`, in bordmaten, met x in het midden en y bij de voet van de stam. Welke: 0 en 1 roze bomen, 2 en 3 struiken, 4 de witte boom.
- `bomen.png` en `bomen.json`: het vel met die vijf bomen en per boom het vak `[x, y, breedte, hoogte]`.

`ontwerp/landschap/bomen.png` is dat vel; `ontwerp/landschap/bomen.json` is `{"vak": <bomen.json>, "bomen": <bomen uit data-nieuw.json>}`.
