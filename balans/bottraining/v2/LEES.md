# Bots trainen, versie 2 (27-12-2026)

Werkmap maken: kopieer deze map naar `~/bot5` en draai `haal.sh`. Die haalt de regels en de bots uit de repo (`R=pad/naar/src bash haal.sh`). Opnieuw draaien na elke regelwijziging.

- `t/data2.js`: potjes maken (`node data2.js naam aantal beginzaad net.json praatkans [rondes]`), komt in `/tmp/d`.
- `t/leer2.py`: leren (`K=127 MX=.5 H1=48 python3 leer2.py uit.json rondes vorig.json '/tmp/d/naam-*.bin'`).
- `t/meet.js` en `t/polmeet.js`: twee soorten bots tegen elkaar.
- `t/i1.json`: het net dat in `src/bots/brein.js` staat.

Potjes van 3 rondes leren per rekenminuut meer dan hele potjes; het beste werkt een mengsel.

Proeven met andere regels: `VAR=achter node t/vest.js '<stoel>' 400` (zie VAR in `t/spel.js`).
- `t/mana.js`: hoeveel mana spelers hebben per ronde en welke kaarten ze spelen.
- `BORD=slang` voor elk script speelt op De slang, `BORD=kruisvuur` op het oude bord, en zonder BORD spelen er 3 op De tweesprong. `t/leer.sh` doet een hele leerronde op De slang. Het net in het spel is eerst op beide borden geleerd en daarna op De slang bijgeleerd.
- `t/bord.js`: hoe lang duren potjes, zijn de beginplekken eerlijk, welke zegels tellen. `t/ctl.js`: klopt de snelle zegeltelling nog met de regels (draai dit na elke nieuwe zegelregel).
- `t/stijl.js`: merk je de speelstijlen uit `src/bots/stijl.js`, en zijn ze even sterk (`BORD=slang node stijl.js 400`; met `een` speelt één stijl tegen drie gewone bots, met `uit` niemand).
- `t/plek.js`: wint elke kleur, startplek en beginner even vaak.
- Leer van gewone spelers. Potjes met speelstijlen (`STIJLEN=.4`) maakten het net zwakker (28-12). Twee rondes leren was beter dan zes.

## Balans meten (sinds 30-12-2026, standaard 3 spelers)
Zonder `BORD` speel je met 3 spelers op De tweesprong. Dat werkt voor `meting.js` en `ctl.js`; de andere proeven rekenen met 4 spelers en vragen om `BORD=slang`. `BORD=slang` is 4 spelers op De slang, `BORD=kruisvuur` het oude bord. Trainen (leer.sh) gaat nog met `BORD=slang`.
`node meting.js taken.json uit.json` speelt een lijst taken: uitleg bovenin het bestand. Eén speler kan iets anders krijgen (kaart kwijt, upgrade, mana, spilzuchtig); de rest speelt gewoon.
Let op: de bots zijn getraind met 4 spelers op De slang. Uitslagen met 3 spelers zijn daardoor minder zeker, vooral hoe goed ze het nieuwe stuk bord benutten. Eerlijk is 33,3% in plaats van 25%.
