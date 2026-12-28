# Bots trainen, versie 2 (27-12-2026)

Werkmap maken: kopieer deze map naar `~/bot5` en draai `haal.sh`. Die haalt de regels en de bots uit de repo (`R=pad/naar/src bash haal.sh`). Opnieuw draaien na elke regelwijziging.

- `t/data2.js`: potjes maken (`node data2.js naam aantal beginzaad net.json praatkans [rondes]`), komt in `/tmp/d`.
- `t/leer2.py`: leren (`K=111 MX=.5 H1=48 python3 leer2.py uit.json rondes vorig.json '/tmp/d/naam-*.bin'`).
- `t/meet.js` en `t/polmeet.js`: twee soorten bots tegen elkaar.
- `t/b7.json`: het net dat in `src/bots/brein.js` staat.

Potjes van 3 rondes leren per rekenminuut meer dan hele potjes; het beste werkt een mengsel.

Proeven met andere regels: `VAR=achter node t/vest.js '<stoel>' 400` (zie VAR in `t/spel.js`).
- `t/mana.js`: hoeveel mana spelers hebben per ronde en welke kaarten ze spelen.
- `BORD=slang` voor elk script speelt op De slang, anders Kruisvuur. `t/leer.sh` maakt potjes op beide borden; het net in het spel is van beide samen geleerd.
- `t/bord.js`: hoe lang duren potjes, zijn de beginplekken eerlijk, welke zegels tellen. `t/ctl.js`: klopt de snelle zegeltelling nog met de regels (draai dit na elke nieuwe zegelregel).
