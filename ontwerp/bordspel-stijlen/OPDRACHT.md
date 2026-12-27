# Opdracht: één bord in één stijl, als gedrukt bordspel
Project: "Risk 3", eigen fantasy-veroveringsspel van Q. Je maakt ÉÉN webpagina: het speelbord (plus wat UI) in jouw stijl. Tekst op de pagina: Nederlands, kort, gewone zinnen, geen lange streepjes of pijltjes.

## Feedback van Q die je MOET volgen
1. Het bord is één doorlopende, geïntegreerde wereld (één landschap/schildering), geen losse tegels met icoontjes. Terreinen, wegen, water en de stad lopen in elkaar over. Eerder afgekeurd: "dominoes".
2. Een berg is net als een woestijn duidelijk één HEEL gebied: het hele vak is berg (de bonus geldt voor het hele vak). Boerderij: het hele vak is akkerland. Tunnel: heel vak rots met een tunnelingang (geen plas of portaal). Bouwplekken liggen in dat terrein.
3. Het wordt een fysiek bordspel: legers en steden zijn losse gekleurde plastic stukken die op een vast gedrukt bord staan. Het bord verandert NOOIT van kleur door bezit; de kleur van een vak hoort bij het terrein.
4. Overzicht is belangrijker dan mooi: alle 33 vakken, hun grenzen, de 43 bouwplekken en wie waar staat zijn in één blik leesbaar bij 1280x900. Grenzen duidelijk maar getekend als onderdeel van de wereld.
5. Eerdere stijlen leken te veel op elkaar. Maak compositie, lijnvoering, palet, lettertype en UI echt eigen aan jouw stijl. Kijk NIET naar de andere borden. Het bestaande /home/claude/memento2/land.py is de landgravure van een andere stijl: neem het uiterlijk niet over (de truc van een hoogtekaart die schuin omhoog schuift mag je gebruiken).

## Bouwstenen (kopieer naar je eigen map, wijzig niets in /home/claude/memento2)
- `/home/claude/memento2/kaart.py` + `kruisvuur.json`: organische kaart; `PAD` (veelhoeken in css-pixels), `vlak()` (vaknummer per pixel, op K=2), `plekken(L)` (nat = natuurdeel, sl = bouwplekken, samen 43), SOORT, eig (0 blauw=jij, 1 roze, 2 groen, 3 oranje, 'b' barbaren, None leeg), legers, steden. Je mag BW/BH/S/OX/OY kiezen. In `T[i]['n']` staan de buren. Niets aan de indeling veranderen.
- `/home/claude/memento2/stuk.py`: rekent plastic stukken door naar uit/img (leger = 1, ruiter = 5, stad). Kant-en-klaar: `/home/claude/memento2/uit/img/{leger,ruiter}{0,1,2,3,b}.webp`, `stad{0..3}.webp`. Gebruik deze stukken (eventueel lichtste of kleur iets aangepast), op het scherm ongeveer 26-34 px hoog voor een leger, met zachte slagschaduw. Aantal legers = echte stukken (7 = 1 ruiter + 2 legers). Laat bouwplekken zo veel mogelijk vrij.
- `grav.py` heeft handige beeldfuncties (ruis, uitknippen).
- Eigen beelden: PixelLab `create_image_pixen` (ongeveer $0,006 per stuk, via ToolSearch), hooguit 14 stuks. Geen duurdere tools. Beelden mogen niet grof pixelig ogen: glad vergroten of als bron gebruiken. Resultaat van get_image staat als PNG in /tmp/claude-tool-results.
- Voorbeeld van een kaartprent mag je hergebruiken als idee, niet als beeld.

## UI (klein beetje, in de stijl)
Ronde 5 van 8. Mana 5. Zes ronde zegels met naam en houder: Hoofdstad (niemand), Steden (niemand), Meeste gebieden (Blauw), Holy Land (Oranje), Boerderijen (Groen), Rond de hoofdstad (Blauw). Je hebt er 2 van de 3 die je nodig hebt.
Hand van vijf kaarten met prent, manakosten en tekst: De bom 0 "Na jouw volgende beurt gaat hier alles kapot."; Kolonisten 1 "Bouw een stad en zet er 2 legers bij."; Opmars 0 "Zet 3 legers neer en loop daarna 10 stappen."; De Heer 1 "Eén aanval met bonus, of twee gewone."; Oogst 0 "Zet 1 leger op elke boerderij die je hebt.".
De hand zit vast onderin het venster en steekt een stukje omhoog (ongeveer 90 px); bij aanwijzen of tikken komt een kaart helemaal omhoog. Zo is het bord bij 1280x900 bijna helemaal te zien.
Interactie: vak aanwijzen of aantikken = hele vak licht op plus een regel met terrein, eigenaar, legers en open plekken. Tik op lege bouwplek = er komt een plastic stad (blauw, of kleur van de eigenaar).

## Techniek
Eén map met `uit/index.html` plus lokale bestanden (webp, woff2 lokaal, geen CDN of externe links, geen inline ES-modules van buiten), totaal liefst onder 5 MB. Geen horizontale overloop van de pagina op 390 breed (bord mag binnen een vak schuiven). Playwright: `NODE_PATH=$(npm root -g) node test.cjs`. De machine heeft 4 kernen en je deelt ze met anderen: werk op halve grootte tot het goed is. /mnt/project-files is traag: werk in /home/claude/<jouw map>.
Bekijk je eigen schermafbeeldingen kritisch (1280x900, 390x800, uitsnede op ware grootte) en verbeter minstens twee keer. Haast is belangrijk: streef naar ongeveer 20 minuten. Publiceer niets en stuur geen berichten naar Q; meld aan het eind pad, kosten in PixelLab, en eerlijk wat zwak is.
