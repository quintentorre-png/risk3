# Opdracht: Kruisvuur-bord plus UI in één stijl

Context: Risk 3 is een eigen fantasy-bordspel van Q (3-5 spelers, gebieden veroveren, steden bouwen, zegels, aan het eind wordt iemand koning). We testen beeldstijlen. Zes makers doen dezelfde opdracht, elk in een andere stijl en zonder overleg. Q's klacht over eerder werk: "je maakt heel vergelijkbare dingen als ik om meerdere vraag, doe ze echt allemaal anders, verschillende richting." Een herkleurde versie van een standaard zeshoekenkaart is dus mislukt. Alles moet uit de stijl zelf komen: compositie, hoe land getekend is, hoe grenzen eruitzien, hoe steden eruitzien, letters, plaats en vorm van de UI. Eerder afgewezen: een bord dat op "dominostenen" lijkt. Het bord moet samen één wereld zijn.

## Bord (inhoud ligt vast, vorm van de tekening is vrij)
`/mnt/project-files/kaarten-4-spelers/kruisvuur.json`, element [0] ("Strak"). Kopieer het bestand lokaal. Coördinaten box [-533,-392,533,392]; zeshoekbreedte 97. Per tile: `d` = SVG-pad van de omtrek, `cel` = middelpunten van de zeshoeken, `in` = lijnen tussen zeshoeken binnen het veld, `num`, `x`,`y` = labelplek, `n` = buren.
33 velden. `t`: C hoofdstad (3 open bouwplekken, verdedigd door barbaren), D woestijn (heeft geen `cel`; vol, niets te bouwen), M berg (cel[0] = berg, cel[1] = open), F boerderij (cel[0] = boerderij, cel[1] = open; voedt legers), W tunnel (vol; de 4 tunnels zijn met elkaar verbonden en moeten echt op tunnels of ondergrondse ingangen lijken, NIET op een magische plas), '2' = 2 open plekken, '3' = manaveld: cel[bron] = manabron, andere 3 open. Samen 43 open bouwplekken.
Eigenaar bij de start: `st`=='start' met `h` 0-3, of `lot` 0-3 als h -1 (0 blauw, 1 roze, 2 groen, 3 oranje; tinten mag je aan de stijl aanpassen als ze maar duidelijk verschillen). `st`=='barb' = barbaren, `st`=='leeg' = leeg.
Toon een partij halverwege: ongeveer 14 steden gebouwd, legers met een aantal erbij in eigen velden, de rest nog open. Verzin de verdeling zelf, logisch rond de startvelden.
Overzicht gaat boven mooi: op 1280 px breed zie je in een paar seconden van elk veld de grens, het soort, de eigenaar, het aantal legers en welke bouwplekken open zijn. De omtrek van de velden mag je versieren of laten golven, maar buren en slots moeten kloppen.

## UI (een beetje, als onderdeel van dezelfde wereld)
- Hand met 5 kaarten: De bom (1 mana, "Na de beurt van de eigenaar gaat hier alles dood op 1 leger na."), Kolonisten (1, "Bouw een stad en plaats er 2 legers."), Opmars (0, "Plaats 3 legers en verplaats met 10 beweging."), De Heer (1, "Val 2 keer achter elkaar aan."), Oogst (0, "Plaats 1 leger op elke boerderij die je hebt."). Elke kaart heeft een eigen illustratie in de stijl; besteed hier echt aandacht aan, vooral aan De bom.
- Ronde 5 van 8, mana 4, zes zegels (hoofdstad, meeste steden, missiegebieden, continent, terrein, varia) met wie ze heeft; jij (blauw) hebt er 2, 3 is genoeg om te winnen.
- Kleine interactie: veld aanwijzen of aantikken toont soort, eigenaar en legers; kaart aanwijzen of aantikken licht hem op; tikken op een open bouwplek bouwt een stad.
Alle zichtbare tekst in het Nederlands, kort en gewoon. Geen uitleg over de stijl op de pagina, geen em-dashes.

## Techniek
- Losse map `/mnt/project-files/stijlproef/<id>/` met `index.html` en eventueel losse bestanden (relatieve paden, geen externe hosts, geen CDN, geen webfonts van buiten; letters eventueel zelf tekenen als SVG-pad of een systeemfont met karakter kiezen). Totaal onder 6 MB. Werk eerst in `/home/claude/proef-<id>/` en kopieer aan het eind; /mnt/project-files is een trage netwerkschijf.
- Vrij in middel: met de hand geschreven SVG, canvas, in Python gerenderd beeld (numpy, PIL, scipy aanwezig), CSS 3D, PixelLab, of een mix. Kies wat de stijl het echtst maakt.
- PixelLab mag (mcp__Pixellab__*, laden via ToolSearch): create_image_pixen kost ongeveer $0,006 per beeld, create_image_pro ongeveer $0,15. Jouw maximum is $0,30 totaal. Gebruik geen andere betaalde modellen. get_image slaat de PNG op in de container onder /tmp/claude-tool-results/. wait_for_jobs hoogstens 50 seconden per keer. PixelLab-hosts zijn vanuit Bash niet bereikbaar. Bekijk elk beeld vergroot voor je het gebruikt; gooi weg wat niet in de stijl past.
- Voorbeeldbeeld van de stijl staat genoemd in je opdracht. Bekijk het goed en neem de tekenwijze over, maar kopieer geen figuren, logo's of schermen uit dat werk en zet het voorbeeld niet in je pagina.
- Kijk NIET in /mnt/project-files/bord-wereld, bord-stijlen of bord-stijl: dat is eerder werk waar je los van moet blijven. Kijk ook niet in mappen van de andere makers.
- Controleer met Playwright via node (`NODE_PATH=$(npm root -g) node script.cjs`): 1280x900 en 390x800, geen JS-fouten, geen zijwaartse overloop van de pagina (het bord mag op mobiel in een eigen scrollvak), klikken werkt. Bekijk de schermafdrukken zelf, vergroot, en verbeter minstens twee keer voordat je stopt. Wees streng: ziet het eruit als het voorbeeld, of als een standaard webpagina met een kleurtje?
- Houd scripts onder een minuut. Stop alleen programma's die je zelf startte.
- Publiceer niets, stuur niemand een bericht, schrijf niet in memory en gebruik geen mcp__hearthbot__-tools.

## Eindantwoord
Kort: pad, wat je tekenwijze is in twee zinnen, uitgegeven PixelLab-bedrag, wat je hebt getest, en wat nog zwak is.
