# Bots trainen, versie 2 (27-12-2026)

Werkmap maken: kopieer deze map naar buiten de repo (bijvoorbeeld `~/bot5`) en zet er deze bestanden naast:
`src/regels/kaart.js`, `src/regels/engine.js`, `src/bots/politiek.js`, en `src/bots/ai.js` zonder de laatste regel als `nieuw.js`.
`patch.py` was nodig om de oude bots om te bouwen; de wijzigingen staan sinds deze versie al in `src/bots/`.

- `t/data2.js`: potjes maken (`node data2.js naam aantal beginzaad net.json praatkans [rondes]`), komt in `/tmp/d`.
- `t/leer2.py`: leren (`K=107 MX=.5 H1=48 python3 leer2.py uit.json rondes vorig.json '/tmp/d/naam-*.bin'`).
- `t/meet.js` en `t/polmeet.js`: twee soorten bots tegen elkaar.
- `t/d2.json`: het net dat in `src/bots/brein.js` staat. `zoek.js` heet in het spel `src/bots/vooruit.js`.

Potjes van 3 rondes leren per rekenminuut meer dan hele potjes; het beste werkt een mengsel.
