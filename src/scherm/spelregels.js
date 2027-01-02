/* SPELREGELS · de korte regels in het menu, in gewone zinnen. De getallen komen uit REGELS, de kaartteksten uit KAART. */
const spelregels = () => {
  const l = (...r) => `<ul>${r.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`, R = REGELS;
  dialoog(`<h2>Spelregels</h2>
<h3>Zo win je</h3>${l(`Je haalt punten met missies. Er liggen er steeds ${R.missiesOpen} open, voor iedereen. Tik op een zegel om te zien wat je moet doen.`,
    'Je haalt een missie in je eigen beurt, zodra het klopt. Hooguit 1 per ronde, en elke missie maar 1 keer.',
    `Elke ronde gaat de oudste missie weg en komt er een nieuwe. Vanaf ronde ${R.grootVanaf} zijn nieuwe missies 2 punten waard.`,
    'Wie als eerste in De Middenstad staat krijgt een half punt.',
    `Heb je na een ronde ${R.winPunten} punten en bezit je je eigen beginhoofdstad, dan win je. Anders wint na ronde ${R.rondes} wie de meeste punten heeft. Bij gelijk telt wie de meeste gebieden heeft.`)}
<h3>Zo werkt een ronde</h3>${l('Vanaf ronde 2 krijg je eerst inkomen: 1 leger op elke boerderij en barak, 2 op een dubbele boerderij, en 1 minor arcana per hoofdstad. De Middenstad geeft er 2.',
    `Je trekt ${R.kaarten} kaarten. Om de beurt speel je 1 kaart: om wat erop staat, of je legt hem af om 1 keer aan te vallen of voor ${R.loop} beweging.`,
    `In je beurt mag je ook zoveel minor arcana afleggen als je wilt, elk voor een aanval of voor ${R.loop} beweging. Je bewaart er hooguit ${R.kleinMax}.`,
    'Elk leger dat een grens over gaat kost 1 beweging, door je eigen gebied. Er blijft altijd 1 leger achter, en per keer loop je hooguit 1 leeg gebied binnen.',
    'Een leeg gebied mag je ook aanvallen. Dan neem je het over zonder te dobbelen.',
    'Elke kaart heeft een upgrade. Die krijg je met De Magiër en hij geldt voor de rest van het spel.')}
<h3>Het land</h3>${l('Een hoofdstad verdedigt als een vesting, De Middenstad als twee. Je bouwt er niet.',
    'Vanuit een woestijn val je aan alsof er een schutterstoren staat.',
    'Alle mijnen grenzen aan elkaar.',
    `Gaan er legers een vulkaan in, dan gooi je voor elk leger. Bij ${R.vulkaanDood} of 6 verbrandt het. Door een vulkaan heen lopen kan niet.`,
    'Over een muur kun je niet lopen en niet aanvallen. Alleen Het Oordeel haalt hem weg.')}
<h3>Steden bouwen</h3>${l('Een barak geeft 1 leger per ronde.', 'Een vesting: de aanvaller gooit 1 steen minder en jij 1 meer.', 'Een schutterstoren: val je vanuit hier aan, dan raak je 1 lager.',
    `In een gebied passen hooguit ${R.maxVest} vestingen en ${R.maxToren} schutterstorens.`, 'Verover je een gebied met gebouwde steden, dan neem je ze allemaal over, of je vernietigt ze allemaal en krijgt 1 leger per stad.')}
<h3>Vechten</h3>${l(`Je valt aan met alle legers uit een gebied. Je gooit 1 steen per leger, hooguit ${R.stenenMax}. Elke ${R.raak} of 6 doodt 1 leger.`,
    'Het gevecht gaat door tot een van de twee op is. De aanvaller mag na elke worp gratis stoppen.',
    'Voor de eerste worp en na elke worp mag je 1 kaart spelen, eerst de aanvaller en dan de verdediger.',
    'Dat kan een kaart zijn waar SNEL op staat.',
    `Elke kaart, ook een minor arcana, mag je afleggen voor ${R.loop} beweging: haal versterking of trek legers weg.`,
    'Leg je na een worp een kaart af om te redden, gewoon of minor arcana, dan sterft er door die worp niemand van jou.')}
<h3>Facties</h3>${l('In elk potje spelen de drie facties mee, en een gewone speler. Wie wat speelt wordt geloot, en daarna mag je ruilen. Een factie heeft eigen regels en vier eigen kaarten.', ...Object.values(FACTIE).map(f => `${f.naam}: ${f.regels.join(' ')} Eigen kaarten: ${Object.values(f.kaart).map(k => k[0]).join(', ')}.`))}
${POL ? `<h3>Deals en dreigen</h3>${l('In je eigen beurt kun je hooguit 3 keer een deal voorstellen of dreigen.', 'Legers geef je met De Genade. Die geef je echt weg.', 'Vrede en een aanval zijn beloften. Die mag je breken, maar dan vertrouwen de anderen je minder.')}` : ''}
<div class="rij" style="margin-top:16px">${B('dicht', 'Sluit', 'go')}</div>`);
};
