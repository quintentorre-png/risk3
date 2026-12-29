# TAROT III

(Heette tot 28-12 Risk 3. De repo, het webadres en de opslagsleutels `risk3-…` houden die naam, anders breken links en lopende potjes.)

Een fantasy-bordspel over gebieden, mana en zegels, voor 4 spelers op de kaart Kruisvuur. Dit is de online versie: alleen, samen op één scherm, of ieder op een eigen scherm (zie Online samen spelen). De rest speelt de computer.

Lokaal spelen: `python3 -m http.server` in deze map en open http://localhost:8000. Er is geen bouwstap.

- `?lab` of `#lab` achter de link opent het **animatielab**: elke animatie los, op het echte bord, met een tempo-schuif.

### Tv en telefoon

- `oscherm.js` kiest het beeld: gewoon spel, tv (`body.tv`) of telefoon als controller (`body.telefoon`). Een telefoon wordt vanzelf controller zodra er een tv in de kamer is; in het menu kun je wisselen.
- `scherm.js` roept aan het eind van `teken()` `OSCHERM.na()` aan. Laat die regel staan: daar tekenen de tv en de telefoon mee.
- `src/scherm/kaartrand.js`: het speelscherm als tarotkaart (Q koos ontwerp 3 "Hoeken"). Staat aan als het bord `WERELD.opening` heeft. Spelers en hun zegels in de hoeken, hand linksonder, Deal, Pas en Menu rechtsonder, en het legerblad op de plek van Deal en Pas. Telefoon op zijn kant: dezelfde tafel, breder en op vingermaat (`smal`). Rechtop kantelt `src/scherm/draai.js` het hele potje. Nakijken met `node test/kaartrand.js`: niets op het bord mag onder een kaart verdwijnen.
- `tv.js`: in elke hoek een speler en rechts het perkament, allebei uit `ZIJ` (`scherm/zijkant.js`), plus gevechten, deals en het meedoescherm met QR-code, op een tafel van 1600 bij 900. Verandert `ZIJ`, dan verandert de tv mee. Het bord eronder is het echte `#kaart`, met alle animaties. Er staat nooit een handkaart op.
- `telefoon-vraag.js` vertaalt `S.vraag` naar een scherm met grote knoppen. Een vraag die daar niet in staat, toont het gewone paneel. Op de telefoon staan de animaties stil (`ANI.zetStil`), die speelt de tv.
- Een deal maken is overal hetzelfde venster, de ontmoeting (`src/deal/`); op een telefoon in een kamer staat het rechtop, en een gebied kies je daar op een kaart die een kwartslag gedraaid ligt. Een computerspeler antwoordt meteen, met zijn poppetje. Een ander aan hetzelfde scherm tikt zelf Goed of Nee. In een kamer gaat een voorstel via `BOD` naar de ander, ook buiten je beurt; daar verschijnt een brief met zegellak, en hoe hij erover denkt raden we niet. Test: `node test/ontmoeting.js`.
- `bod.js` (`BOD`): voorstellen voor een deal, ook als een ander aan de beurt is. `BOD.doe({van, naar, geef, vraag})`, `BOD.zeg(id, 'ja' | 'nee' | 'weg')`, `BOD.tegen(id, {geef, vraag})`, `BOD.voor(p)`, `BOD.van(p)`, en `BOD.bij(f)` om te horen dat er iets veranderde. Een voorstel staat naast de stand; alleen het scherm dat aan zet is voert het uit. Een venster verandert dus nooit zelf de stand.
- `wijs.js`: wat iemand kiest licht meteen op bij de anderen. Een vluchtig berichtje naast de stand, zonder de handkaart.
- Na werk aan `src/online/`: `node test/storm.js 3`. Dat speelt hele potjes waarbij de lijn wegvalt, mensen verversen, telefoons op slot gaan en berichtjes dubbel, laat of niet aankomen. Een fout geeft een zaad waarmee je hetzelfde potje weer start. `node test/bod.js` test de voorstellen.
- `src/scherm/kaartblad.js` (`KAARTBLAD`): je eigen kaarten, trekstapel en aflegstapel, te openen vanuit het menu, de stapeltjes linksonder of het knopje op de telefoon. Leest alleen de stand; `teken()` in `scherm.js` roept `KAARTBLAD.na()` aan. Toon er nooit de trekvolgorde of de kaarten van een ander.
- Alleen spelen op een telefoon: `src/online/alleen.js` zet het bord en de telefoonkaarten samen op één scherm (`body.half`).
- Test: `node test/telefoon.js 1` (met animaties) en `node test/telefoon.js 7 --vlug`.

## Waar staat wat

| Map | Wat |
|---|---|
| `index.html` | De pagina. Laadt `src/laad.js`, verder niets. |
| `src/laad.js` | De volgorde waarin alles geladen wordt. Een nieuw bestand zet je hier in de lijst. |
| `src/regels/` | `kaart.js` (de 33 gebieden) en `engine.js` (alle regels, zonder scherm). De stand is gewone JSON; elke keuze is een vraag met een antwoord. |
| `src/bots/` | De computerspelers: `brein.js` (getrainde getallen), `ai.js`, `politiek.js` (deals en dreigen), `vooruit.js` (sterkte 2: een ronde vooruitdenken), `stijl.js` (elke computerspeler speelt zoals zijn kaart; uit met `?gewoon` achter de link), `dealidee.js` (voorstellen waar een computerspeler waarschijnlijk ja op zegt). |
| `src/scherm/` | Wat je ziet en aantikt: `scherm.js`, `praat.js` (het dealscherm) en het getekende bord De Wereld: `wereld.js` tekent alles wat op het bord ligt, `wereld-data.js` zegt waar elk gebied ligt, `wereld-leven.js` is de kleine beweging op de kaart. |
| `assets/` | Het beeld dat het spel laadt: het bord, de stukken, de steden en de zegels. |
| `src/scherm/uitleg.js` | De uitleg bij een gebied, zegel of speler: komt bij aanwijzen of tikken en gaat vanzelf weer weg. Los van de stand. Test: `node test/uitleg.js`. |
| `src/scherm/zegelopen.js`, `zegelopen.css` | Gaat er een zegel open, dan vliegt het naar voren en zegt een kaartje wat de missie is. De eerste drie gaan open na de opzet, vlak voor ronde 1 (`eerst()`). Op één scherm wacht het spel tot je op Begrepen klikt. |
| `src/scherm/eerstehand.js`, `eerstehand.css` | Je eerste vijf kaarten eerst heel groot, na de zegels en voor ronde 1 (`eerst()`). Het spel gaat pas verder als je op Verder klikt; in een kamer wacht niemand op een ander. Controle: `node test/eerstehand.js`. |
| `src/scherm/loskaart.js`, `loskaart.css` | De drie tarotkaarten uit 1909 waar je een kaart uit je hand op loslaat: aanvallen, spelen en bewegen. |
| `src/scherm/handplek.js`, `handplek.css` | Waar je kaarten liggen op een laptop: klein linksonder, in je beurt een waaier in het midden, een gekozen kaart apart. Ook de knoppen boven Menu en `HANDPLEK.zetTekst()` (beeld of tekst op je kaarten). |
| `src/ani/kaartvel.js` | Een kaart als echt vel karton: twee kanten, een rand en hij kan buigen. Getekend op de videokaart, zodat een kaart halverwege nooit weg is. Drie wijzen: karton, omslaan, opgooien. |
| `src/ani/kaartdraai.js` | Een kaart omdraaien. Beide kanten liggen er vanaf het begin en het draaien wacht tot ze klaarstaan. Gebruik dit overal waar een kaart omdraait. |
| `tools/kaart_lijn.py` | Trekt de zwarte lijn op alle kaartbeelden. Draai dit na `kaart-stil.cjs` en `kaart-sym.cjs`, anders is de lijn weer dun. |
| `src/scherm/spelerkaart.js`, `spelerkaart.css` | De kaart van een speler (portret, zegels, legers, land, schuur, mana). `uitleg.js` bepaalt wanneer hij komt en gaat. Op de oude telefoonindeling blijft het kleine kaartje uit `uitlegkaart.js`. |
| `src/scherm/zegelrij.js`, `zegelrij.css` | Gaan er meer zegels tegelijk open (de eerste drie), dan rolt er één vel open met alle missies naast elkaar; één klik en je speelt. |
| `src/scherm/uitlegkaart.js`, `uitlegkaart.css` | Het kaartje van die uitleg (Q koos ontwerp Kaartje): wat erop staat en waar het ligt. Het plaatje is een levend stukje van het bord. |
| `src/scherm/groot.css` | De klasse `.grootblad`: de basis voor grote keuzes over het hele scherm (`--u` = 1 maat, liggend 1600 bij 900, staand 390 bij 780). `GROOT` in `kaartkeus.js` zegt voor welke vragen zo'n blad er is; het gewone vel en het telefoonblad blijven dan weg. |
| `src/scherm/kaartkeus.js` | Een kaart kiezen: De Magiër en De Herinnering. |
| `src/scherm/manakeus.js`, `manakeus.css` | Mana bijbetalen (`MANAKEUS`): je kaart gaat uit elkaar in twee kaarten met zijn eigen tekening, zonder en met mana; betaal je, dan springen de druppels uit je hoek erop. Voor De Bouwmeester, De Geliefden, De Herinnering en doorvallen met De Heer. Test: `node test/manakeus.js`. |
| `src/scherm/slagveld.js`, `slagtoneel.js` | Het grote gevecht. Het echte bord blijft de achtergrond en wordt alleen donkerder. `SLAGVELD` doet de namen, aantallen, knoppen en het lint; `TONEEL` tekent wat beweegt op één doek: de stukken die van hun gebied naar voren springen, de stenen (echte kubussen, lijnwerk), de klap en het stof. Rake stenen vliegen zelf naar de overkant. De grote stukken staan in `assets/gevecht/` en komen uit `tools/mantels.py`, scherp genoeg voor een 4K-tv. De scènes in `gevecht.js` roepen `SLAGVELD` aan. Een gevecht waar niemand op dit scherm bij hoort, speelt kort op het bord. |
| `src/scherm/vaandel.js`, `vaandel.css` | Wie er aan de beurt is (`VAANDEL`): het doek met de naam, in de kleur van die speler. Een element met de klasse `vaandelplek` krijgt vanzelf een doek. De scène `beurt` laat het doek eerst groot voor het bord vallen (`VAANDEL.val(p)`), daarna springen de legers van die speler op (`LEGER.spring`). |
| `src/scherm/legerblad.js` | Alles wat je op het bord doet (`LEGERBLAD`): zetten, bouwen, verplaatsen, een aanval kiezen, een oordeel leggen of wegsturen. Per vraag één regel in `wat`. Het ligt over het perkament, onder het bord op een telefoon, en krijgt een eigen kaartje als het bord op de tv staat. `TIJD` is hoe lang de verder-knop wacht. |
| `src/deal/` | De ontmoeting, het dealscherm: `voorstel.js` (`WV`) is het venster, `pop.js` het grote poppetje dat laat zien wat het ervan vindt, `dingen.js` waar je uit kiest en hoe dat eruitziet, `regel.js` wat mag, `dealscherm.js` (`DEALS`) hangt het aan het spel en is de enige die de stand verandert. |
| `assets/deal/balk, schaal, zuil` | Van de oude weegschaal. Het spel gebruikt ze niet meer, maar een tabblad dat nog openstaat met de oude versie wel. Mogen weg vanaf 5 januari 2027. |
| `src/deal/seinen.js` | Seinen (`SEINEN`): los van het dealscherm. De knop is er alleen in je eigen beurt als een ander bijna wint. |
| `src/scherm/huis.js`, `huis.css` | De huisstijl: `HUIS.woord()` schrijft een woord met de pen (geen Q, Y of cijfers), plus velours, gouden plaat (`.plaat`), naamband en arcering. Beelden staan in `assets/huis/`. Gebruik dit voor elk nieuw scherm. |
| `src/scherm/titel.js`, `titel.css` | Het beginscherm (`TITEL`): je zweeft over het bord en kiest met tarotkaarten (`assets/titel/`, letter `lib/letters/kaartletter.woff2`). `TITEL.extra` legt er kaarten bij, zoals Samen spelen. Volledig scherm is het kleine icoon rechtsboven; de kaart Opties opent `MENUBLAD.opties()`. |
| `src/scherm/bewaard.js` | Het potje met computerspelers dat klaarligt (`BEWAARD`). `bewaar()` schrijft het na elke zet weg; verlaten verandert daar niets aan. Op het beginscherm ligt dan de kaart Verder, en `hervat(x)` in `scherm.js` gaat verder waar je was. Verversen midden in een potje speelt meteen door. Bij elk potje staat een stempel van de regels: zijn die veranderd, dan spelen computers eerst een stukje door op een kopie, en lukt dat niet, dan ligt de kaart er niet. Je hoeft daar bij een regelwijziging dus niets voor te doen. |
| `vers.js`, `src/scherm/vers.js` | Altijd de nieuwste versie: vraagt bij elk bestand na of er een nieuwer is, en is er een nieuwe versie terwijl het spel openstaat, dan komt er een knop op het beginscherm en in het menu. De pagina ververst nooit vanzelf (Q, 29-12). Alleen op de site; elders proberen met `?vers`. Test: `node test/vers.js`. |
| `src/ani/diepte.js` | Wat op het bord beweegt blijft in zijn eigen laag tussen de legers en gebouwen (Q, 28-12): de plek van de voet bepaalt wie voor wie langs loopt. Maak een los poppetje of gebouw dus met `DIEPTE.maak()` en `DIEPTE.zet()`, nooit met `BORD.maak`, want dat ligt boven het hele bord. |
| `src/scherm/grens.js` | Elke lijn om een gebied (kiezen, doelwit, aanwijzen, animaties) ligt op de grond: achter legers en gebouwen, ook die uit de tekening. Teken zo'n lijn dus via `GRENS.achter()` of `GRENS.maak()` (of `SC.rand`), nooit met `BORD.maak`. |
| `src/scherm/staan.js` | Waar poppetjes staan: nooit met de voet op een gebouw of bouwplek, wel ernaast, ervoor of erachter (`STAAN`). Nieuw gebouw op het bord? Zet zijn voet in `GEBOUW`. |
| `assets/bord/hoog.webp` | Alles op het bord dat omhoog steekt, los van de grond. Ligt boven de grenslijn (`WERELD.HOOG`), zodat die achter toppen, stad, hoeven, kelken en mijnen langs loopt. |
| `src/scherm/bordkeus.js`, `bordblad.js`, `bordblad.css` | Hoe rustig het bord is (`BORDKEUS`): Land in kleur, Rustig land en Eén poppetje per leger, elk moment om te zetten en per scherm onthouden. De knop Beeld en de kaart met schakelaars zijn `BORDBLAD`; daar zit ook de schakelaar voor tekst op de kaarten. Een schakelaar erbij is een regel in `RIJ`. `WERELD.herkleed()` geeft het bord dat er ligt meteen nieuwe kleren. Wil je weten welke stukken je van een stilstaand leger ziet, gebruik dan `WERELD.zicht(n)`; `WERELD.stuks(n)` zijn ze allemaal. Het rustige land komt uit `tools/rustig_bord.py`. |
| `src/scherm/wiebenje.css`, `src/ani/menu.js`, `vaan.js` | "Wie ben jij?": geen los scherm maar het vervolg op het beginscherm. `MENU.deel(kaart)` draait Nieuw spel om tot de vier ruggen en deelt ze op tafel, `MENU.terug()` raapt ze weer op, en Ten strijde duikt door de wolken het bord in. Je begint met vier computers; wie je kiest draait om naar de sterke kant (negatief) en krijgt een schrijfregel voor de naam. De computer speelt altijd op sterkte 2. `VAAN` is de getekende vaan met woorden erop. |
| `src/scherm/landschap.js`, `landschap-doek.js`, `landschap-leven.js`, `landschap.css`, `landschap-data.js` | Het bord achter het beginscherm (`LANDSCHAP`): De slang, scherp uit `assets/bord/slang/`. `naar('over')` kantelt de camera: bergen en erven klappen overeind als in een uitklapboek, legers, dieren en een paar gebouwen worden erop gezet. Het land loopt achter en naast het bord door (`assets/bord/verland.webp`), zodat je nauwelijks lucht ziet, en er staan met opzet weinig steden (Q, 28-12). Hoofdsteden blijven plat liggen. Alles wat overeind staat tekent `landschap-doek.js` op één doek; maak er geen losse elementen van, dat haperde heftig (Q, 28-12). Wat poppetjes en dieren uit zichzelf doen staat in `landschap-leven.js` (`DOE`). Beelden en data komen uit `tools/landschap_stukken.py`, de getekende bergen uit `ontwerp/landschap/`. **Verandert de tekening van het bord, een leger, gebouw of dier, draai dan alleen dat script opnieuw** (na `tools/bord_slang_beeld.py`) en kijk in het lab bij "Wie ben jij". |
| `src/scherm/vooraf.js` | Zet op het beginscherm in stilte klaar wat straks nodig is (`VOORAF`): beelden, letters, de kaarten van "Wie ben jij?", het landschap en het spelbord. Komt er in een overgang een groot beeld bij, zet het dan in deze lijst. |
| `src/ani/kijkdoos.js` | Een tekening in losse lagen met diepte, wind en stromende lucht (`KIJKDOOS.doek(naam, voor, negatief)`). Met een muis kijk je zelf rond, op een telefoon volgt de kijker een vast pad. Een nieuwe doos is een regel in `dozen`, beelden in `assets/doos/`. |
| `src/ani/speelkaarten.js`, `speelkaarten.css` | De elf speelkaarten als kijkdoos (`KAARTDOOS`) en het bewegende venster over een kaart (`KAARTLEEF.kaart(c, sterk)`). Elke speelkaart beweegt altijd, ook klein in je hand; eronder ligt het stilstaande beeld uit `assets/kaart/heel/`. Verander je een laag, maak die beelden dan opnieuw met `tools/kaart-stil.cjs`. |
| `src/scherm/arend.js` | De adelaar van het zegel Eagle's Flight (`AREND`): hij staat als een kartonnen stuk naast het leger in het gebied `S.z.arend`. De vlucht aan het begin van een ronde is de scène `arend`. Beeld: `assets/bord/arend-staat.webp` en `arend-vliegt.webp`. |
| `assets/zegel/`, `tools/zegel_prent.py` | De zegels zijn ronde tarotprenten met een kartonnen rand, elk met een eigen kleur en nooit die van een speler (Q, 28-12). Overal in het spel komt het beeld uit `SCHETSLAAG.zegelUrl(k)`; `achter.webp` is een dicht zegel, de Volle maan (Q, 28-12 22:16). Van wie een zegel is zie je aan de kaart waar het half op ligt. Het script maakt de beelden uit `ontwerp/zegels-prent/`. |
| `src/scherm/inkt.js` | Tijdens de opzet is het bord een inkttekening en hebben alleen jouw landen kleur (`INKT`); in ronde I stroomt de kleur eroverheen. |
| `src/scherm/til.js` | Mag je iets neerzetten, dan komen die gebieden een stukje omhoog (`TIL`). Ook bij aanvallen: eerst je eigen legers, dan de buren die je kunt aanvallen; niet bij bewegen. |
| `src/scherm/nacht.js` | Het bord gaat van ochtend naar nacht (`NACHT`, Q 28-12). **Welk uur bij welke ronde hoort staat op één plek: `RONDE` bovenin.** Weet ook welke kleren een stuk op dat uur aan heeft en wie de fakkel draagt. Teken je ergens een stuk of stad, doe dat dan met `WERELD.stuk` of `WERELD.stad`, dan klopt het uur vanzelf. |
| `src/scherm/nachtlicht.js` | Maakt van grond, land in kleur, bergen, licht en ramen één plaatje per uur (`NACHTLICHT`), naast het spel in een Worker. Daardoor kost de nacht minder tekenwerk dan de dag. Vuur maakt de lichtkaart zelf licht. Wil je het hele bord ergens nog eens tekenen, gebruik dan `WERELD.grond()`. |
| `src/scherm/nachtleven.js`, `nacht.css` | Vlammen, vuurvliegjes en twee vleermuizen. Meet of het scherm het bijhoudt; zo niet, dan zet `NACHT` zich op zuinig (kleiner plaatje, geen schaduwen, niets beweegt). Proberen: `?licht=zuinig` of `?licht=vol`. |
| `assets/nacht/`, `tools/nacht/` | De stukken per uur en de lichtkaarten. Verandert een stuk, stad of dier: `python3 tools/nacht/stukken.py ontwerp/nacht/stukken`. Verandert het bord: eerst `licht.py`. De mantels met fakkel komen uit `ontwerp/nacht/` met `mantelfakkel.py`. |
| `src/scherm/uren.js` | Het vlakke licht per ronde op het oude bord Kruisvuur (`UREN`), en de lucht die bij een gespeelde kaart over het bord trekt. |
| `src/scherm/logboek.js`, `logboek.css` | De terugblik (`LOGBOEK`): wat er gebeurde in plaatjes, per bladzijde. Leest `S.log`; een nieuwe soort melding krijgt een plaatje in `beeld()`. |
| `src/ani/film.js`, `terugblik.js`, `terugblik.css` | De terugblik na afloop: het hele potje als oorlog. `FILM` maakt van het oorlogslog een film, `TERUGBLIK` speelt hem af. |
| `src/scherm/cijfers.js` | De cijfers per speler op het scherm van de winnaar (`CIJFERS`), geteld uit het oorlogslog. |
| `src/ani/oorlogslog.js` | Schrijft tijdens het spelen op wat er op het bord gebeurt (`OORLOGSLOG`), bijgehouden in `teken()`; is na te spelen. Test: `node test/oorlogslog.js`. |
| `src/ani/scenes/winst.js` | Iemand wint: zijn leger gooit de ruiter in de lucht (scène `einde`). Daarna komt `WINNAAR`. |
| `src/scherm/winnaar.js`, `winnaar.css` | De kaart De Wereld na afloop (`WINNAAR`), na de scène `einde`. |
| `src/scherm/menublad.js`, `menublad.css` | Het menu (`MENUBLAD`): in beeld staat alleen het woord Menu, erachter liggen de keuzes als echte tarotscènes op velours. Een nieuwe kaart is een regel in `tegels()` en een doos `menu-…` in `src/ani/kijkdoos.js`. |
| `src/scherm/toetsen.js`, `toetsen.css` | Spelen met het toetsenbord (`TOETSEN`). Een toets klikt op een knop die er al staat, of wijst met de pijltjes een gebied aan. Een nieuwe knop krijgt een toets met één regel in `nu()` en één in `LIJST` (de lijst achter het vraagteken in het menu). De letters op de knoppen zie je alleen terwijl iemand met toetsen speelt. Test: `node test/toetsen.js`. |
| `src/scherm/beurtbord.js` | De bordjes naast de ronde: wie speelt en wie daarna komt. |
| `src/scherm/inkt.js`, `opzetvak.js` | De opzet: het bord is een inkttekening waarin alleen jouw landen kleur hebben, met een klein vak op een vrije plek waarop staat wat je neerzet. De stad is de vijfde keuze. |
| `src/scherm/kies.js`, `til.js` | Wat je kunt aantikken: licht perkament over het gebied, of het gebied komt omhoog (neerzetten en aanvallen). |
| `src/scherm/vechtvak.js` | Aanvallen (`VECHTVAK`): waar het vel ligt, 1,5 keer zo groot naast het gevecht, en waar de camera heen gaat (`camera()`, gevraagd door `REGIE.sync`). `BORD.straks(p)` zegt waar een punt ligt als de camera is aangekomen. |
| `src/scherm/vogels.js` | Af en toe vliegt er een kartonnen vogel over (hooguit een tegelijk). |
| `src/scherm/dieren.js` | De vijf dieren op het bord, op plekken waar nooit een leger of getal staat. Ze houden het spel nooit op. |
| `src/scherm/symbool.js` | Alle symbolen (SYM): elk plaatje komt uit `assets/sym/`, gemaakt met `tools/symbolen.py`. Nergens anders losse tekentjes gebruiken. |
| `src/scherm/samenopzet.js`, `src/ani/scenes/opzetval.js` | Na de opzet vallen de legers van de anderen tegelijk op het bord. |
| `src/ani/scenes/laatste.js` | De aankondiging van de laatste ronde (`LAATSTE`), in plaats van de kartonnen letters van de andere rondes. |
| `src/ani/scenes/groot.js`, `src/ani/groot.css` | Grote aankondigingen over het hele scherm (`AANKONDIG`): de middelste hoofdstad is veroverd, en een speler is verslagen. |
| `src/ani/scenes/begin.js` | Het begin van een nieuw potje (`BEGIN`): de legers komen samen, de kaart Ten strijde valt ertussen, en elk poppetje loopt naar zijn plek in de opzet terwijl de inkt komt. Schaduwen van de legers in `assets/groot/`. |
| `src/ani/scenes/geliefden.js`, `buig.js`, `bouw.js` | De Geliefden (twee groepen legers gooien elkaar een kaart toe), de buiging na de veroverde hoofdstad, en een stad die van boven op zijn plek valt. `LEGER.stukken(f)` geeft de echte stukken van een gebied, zodat ze los kunnen bewegen. |
| `kr-lak` in `src/scherm/kaartrand.js` | Het lakzegel met PAS op het portret van wie gepast heeft. |
| `src/ani/scenes/herinnering.js` | De Herinnering: de lantaarn schijnt over je oude kaarten. |
| `tools/kopletter.py` | Maakt Kopletter, de letter van de speelkaarten voor alle koppen en knoppen. |
| `src/ani/melding.js` | Een klein bericht met een portret, voor deals van anderen. |
| `src/ani/` | Het animatiesysteem, zie hieronder. |
| `src/online/` | Samen spelen op afstand en het tv-beeld, zie hieronder. |
| `lib/letters/` | De lettertypes, zelf meegeleverd (vrije licenties). `letters.css` heeft ze helemaal in zich en wordt gemaakt door `tools/letters.py`: draai dat opnieuw als een `.woff2` verandert. Zet in elke lijst met lettertypes "Alegreya Sans" voor `serif`. Test: `node test/letters.js` (geen enkele letter van de computer zelf). |
| `lib/qr/` | Maakt de QR-code van een kamer. |
| `lib/gsap/` | GSAP 3.15, zelf meegeleverd zodat het spel niet van een andere site afhangt. Gratis, ook de plugins (standaardlicentie van GSAP). |
| `test/` | `node test/potjes.js 40` speelt hele potjes en controleert de stand. `node test/regie.js 8` controleert dat de animatieregie elke stap aankan. `node test/geliefden.js` kijkt of het dealscherm vanzelf opengaat bij De Geliefden. `node test/hand.js` kijkt in een echte browser of je kaarten er altijd liggen: na verversen, tijdens onderhandelen en in een ander venster. |
| `tools/` | `maak_kaart.py`, `bundel.py` (alles in één bestand, zelden nodig), `mantels.py` (de legerstukken in `assets/stuk/` en `assets/gevecht/`, uit het vel in `ontwerp/mantels/`; hun maten op het bord staan op één plek, `STUK` in `src/scherm/staan.js`), `steden.py` (de drie steden die je bouwt in `assets/stad/`, uit `ontwerp/steden/`; hun maten op het bord: `STAD` in `src/scherm/staan.js`). |
| `balans/` | Het materiaal van de balanstests en de bottraining. |
| `ontwerp/` | Alles wat voor het spel ontworpen is: borden, steden, zegels, speelkaarten, spelregels, de lijst met animatievoorstellen. Niets hiervan wordt door het spel geladen. |

## Het animatiesysteem

Zelfde gedachte als in Elementalspel: animaties zijn alleen beeld, de regels weten er niets van.

1. **`kern.js` (ANI)**: één klok (GSAP) en één tekenlaag, een canvas over het hele scherm voor licht en deeltjes. Ook schudden, flits, hitstop, minder beweging als het systeem daarom vraagt.
2. **`bord.js` (BORD)**: waar ligt een gebied, en een eigen laag bovenop de kaart voor losse onderdelen. Komt er een ander bord, dan verandert alleen dit bestand.
3. **`regie.js` (REGIE)**: vergelijkt na elk antwoord de stand van daarvoor met die van nu en maakt daar gebeurtenissen van (`aanval`, `worp`, `doden`, `bouw`, …). Zet de scènes achter elkaar en laat het spel wachten, met een grens. Wat blijft staan tijdens een gevecht wordt steeds uit de stand afgeleid, dus een bewaard potje klopt altijd.
4. **`leger.js`**: een leger als losse stukken. Elk stuk heeft een eigen plek en loopt zelf naar zijn nieuwe plek als het aantal verandert (`voeg`, `haal`); de regie gebruikt dit voor elk leger dat verandert en voor het aanvalsleger. De stukken zijn stijf karton (de mantels, gekozen door Q op 28-12): ze waggelen op de rand van hun voet, draaien plat om en klappen achterover, maar rekken of veren nooit. Vijf legers zijn samen een paard (`STAAN.PAARD`). Lopen gaat nooit door een gebouw: `src/scherm/omweg.js` zoekt een weg met een kleine cirkel om de voet heen, uit dezelfde voetmaten waarmee `staan.js` bepaalt waar iemand mag staan (`voet` in de borddata). **`rust.js`** laat legers af en toe iets kleins doen. **`poppen.js`** en **`poppen-stukjes.js`** geven de poppetjes karakter (goedgekeurd door Q op 28-12): een verdediger klimt op zijn vesting, legers trillen, slapen in de schuur, maken een praatje, buigen bij een deal, maken ruzie bij verraad en worden ongeduldig. Dat is alleen achtergrond: niets in het spel wacht erop en de camera beweegt er niet voor. Bekijken: `?lab`, scène `karakter`. Beweeg nooit de groep `#w-leger-N` zelf: daar staat de plek op het bord in.
5. **`scenes/`**: per gebeurtenis een scène. Een scène kan meer versies hebben (`A`, `B`); in het lab kies je welke.

Een nieuwe animatie: voeg in `scenes/` een `ANI.scene('naam', { titel, code, versies: { A(e) { … return tijdlijn } } })` toe, en als het een nieuw soort gebeurtenis is ook een regel in `verschil` in `regie.js` en een voorbeeld in `lab.js`. `code` verwijst naar het voorstel in `ontwerp/animaties/lijst.md`.

**Alles staat in het lab.** Een scène verschijnt daar vanzelf onder "Gebeurtenissen op het bord"; geef hem een voorbeeld in `VOORBEELD` of `LOS` in `lab.js`. Schermen en vaste animaties die niet uit één gebeurtenis komen (beginscherm, menu, deal maken, een heel gevecht, legers in rust) staan in `src/ani/lab-schermen.js`: één regel per scherm. Maak je iets nieuws dat beweegt, zet het daar bij.

## Online samen spelen

- `#kamer=CODE` achter de link: meespelen. `#tv=CODE`: alleen het bord, voor een tv. De tv neemt geen plek in en toont nooit handkaarten.
- `instelling.js` zegt waar de lijn loopt: hetzelfde gratis Supabase-project als coopspel, alleen Realtime broadcast. Er wordt daar niets opgeslagen.
- `lijn.js` is de verbinding en herstelt zichzelf. `kamer.js` (ONLINE) regelt plekken en de stand, `lobby.js` en `online.css` wat je ervan ziet.
- Er is geen server die het spel kent. Wie een keuze maakt, stuurt daarna de **hele nieuwe stand** met een volgnummer; de hoogste geldt. Elke 5 seconden zegt iedereen welk nummer hij heeft, en wie achterloopt krijgt de laatste stand opnieuw. Verschillen in versie of een gemist bericht kunnen het potje dus niet uit elkaar laten lopen. Elke browser bewaart de stand ook zelf.
- Eén scherm bedient de computerspelers (eerst de tv) en een ander neemt het over als dat wegvalt.
- Later aanschuiven: `aanschuif.js` (AANSCHUIF). Wie de link of code opent terwijl het potje loopt, neemt een computerspeler over, met alles wat die heeft. Wie wegviel houdt zijn plek een minuut (`ONLINE.vrij`). `ONLINE.vanHier` maakt van een potje dat je alleen speelt een kamer. Een server is niet nodig, want elke deelnemer heeft de hele stand; er moet wel minstens één speler of tv online zijn. `S.mens` loopt mee met wie er zit. Test: `node test/aanschuiven.js`.
- Twee versies in één kamer: iedereen stuurt het stempel van zijn regels mee (`BEWAARD.merk`). Wijkt dat af en staat er een nieuwere versie op de site (`VERS.nieuw`), dan doet het oude scherm geen zetten meer en krijgt het een knop om de nieuwe te laden (`ONLINE.oud`). Test: `node test/versies.js`.
- Haken in het scherm: `mens`, `veel`, `bewaar(v, a)`, `verder`, `naarBegin` en `begin` in `scherm.js`, en `speelPraat` en `f.stuur` in `praat.js`. Verandert de stand, roep dan `bewaar()` aan, anders zien de anderen het niet.
- De stand bevat ook andermans kaarten. Het scherm toont ze niet, maar wie handig is met een browser kan ze vinden. Voor vrienden is dat genoeg.
- Testen: `node test/online.js` speelt met twee spelers en een tv in echte browsers, met een nagemaakte lijn (`test/lijn.js`) die berichtjes kwijtraakt en wegvalt. Nodig: `playwright` en `ws` (`PW=` en `WS=` wijzen de map aan). Hoort niet bij de gewone test.

## Deze repo is de vaste bron

Sinds 27-12-2026 staat het spel alleen nog hier. Regels, bots, scherm en animaties wijzig je in deze repo, op `main`. De map `spel/` in de gedeelde projectmap is een oude kopie en wordt niet meer bijgewerkt. Meerdere taken werken tegelijk op `main`: haal eerst de laatste stand op en houd commits klein.

De animaties haken op vier plekken in `src/scherm/scherm.js`: `zeg` bewaart de oude stand en roept `naAni` aan, `verder` trekt de animatietijd van de wachttijd af, `teken` roept `REGIE.sync(S)` aan, en `terug` en `naarBegin` stoppen een lopende animatie. Het getekende bord haakt bij `WERELD.plekken(PL,PC)` en in `tekenKaart`. Laat die staan als je het scherm aanpast.

## Een ander bord

De regels weten niet welk bord er ligt. Een bord is één bestand in `src/regels/` met de landen (`T`) en wat bij dat bord hoort (`BORDDATA`: beginlanden, kaartjes, provincies, barbaren, zegels). `kaart.js` is Kruisvuur, `kaart-slang.js` is De slang (31 landen, vijf hoofdsteden), gemaakt met `python3 tools/bord_slang.py` uit de gegevens van het bordontwerp. Het spel speelt sinds 28-12 op De slang. Testpotjes op het oude bord: `BORD=kruisvuur node test/potjes.js 12` (ook bij `test/regie.js`).

De slang is de standaard. `src/laad.js` laadt `regels/kaart-slang.js` en `scherm/wereld-data-slang.js`; met `?bord=kruisvuur` achter de link krijg je het oude bord terug. Dat laatste bestand en de beelden in `assets/bord/slang/` maakt `python3 tools/bord_slang_beeld.py` uit de map van de tekenaar; komt er een nieuwe tekening, draai het opnieuw. Wat bij een bord hoort (maat, beelden, opening van het scherm) staat in `WERELD_BORD`; zonder dat veld tekent alles Kruisvuur. Bestaat `WERELD.opening`, dan hoort het nieuwe speelscherm met de kaartrand erbij.

