/* VOORAF · zet klaar wat straks nodig is, terwijl je nog naar het beginscherm kijkt (Q, 28-12: "zorg ervoor dat het al slim geladen is")
   Laden alleen is niet genoeg: een plaatje moet ook uitgepakt zijn en in de videokaart staan, anders hapert juist het eerste beeld van een beweging.
   Alles gaat in kleine hapjes, een per keer en alleen als de browser niets beters te doen heeft, zodat het beginscherm zelf rustig blijft bewegen.
     klaar(max)   een belofte: de overgang naar "Wie ben jij?" kan zonder haperen. Duurt het langer dan max milliseconden, dan gaan we toch
     rustig(max)  een belofte: het scherm tekent weer vlot, dus een zwaar moment is voorbij */
const VOORAF = (() => {
  const nummers = (map, naam, n) => Array.from({ length: n }, (_, i) => `assets/${map}/${naam}${i}.webp`);
  const MENU_BEELD = ['assets/titel/lucht.webp', 'assets/titel/bank.webp', 'assets/titel/vaan.webp', 'assets/titel/pijl.webp', ...nummers('kaart/rug', '', 4), 'assets/huis/papier.webp'];
  /* het spelbord achter de wolken */
  const SPEL_BEELD = [...BORDKEUS.beelden, ...nummers('rand', 'speler', 4), 'assets/rand/deal.webp', 'assets/rand/pas.webp', ...['geit', 'schaap', 'das', 'gans', 'varken', 'haas', 'mol', 'haan', 'ezel'].map(n => `assets/dier/${n}.webp`), 'assets/stuk/ruiterb.webp', ...['aanval', 'speel', 'loop'].map(n => `assets/tafel/los-${n}-klein.webp`), ...AANKONDIG.beelden(),
    ...['hond', 'kat'].map(n => `assets/dier/${n}.webp`), ...['kroon', 'mana', 'ring', 'holy', 'graan', 'arend', 'stad', 'berg', 'kluis', 'thuis'].map(n => `assets/zegel/${n}.webp`), ...['handdruk-r', 'gebroken-r', 'druppel', 'kaart'].map(n => `assets/sym/${n}.webp`)];
  const LETTER = ['400 20px Kopletter', '400 20px Kaartletter', '700 20px Caudex', '700 20px "Alegreya Sans"', '800 20px "Alegreya Sans"'];
  const bewaard = [], wacht = ms => new Promise(k => setTimeout(k, ms)); /* bewaard: anders gooit de browser een plaatje dat nergens staat meteen weer weg */
  const beeld = n => { const i = new Image(); bewaard.push(i); return new Promise(k => { i.onload = () => i.decode().then(k, k); i.onerror = k; i.src = n; }); };
  const even = () => new Promise(k => typeof requestIdleCallback === 'function' ? requestIdleCallback(() => k(), { timeout: 100 }) : setTimeout(k, 16));
  /* de speelkaarten: alle ruggen en beide kanten van elke kaart. Een gespeelde kaart draait van zijn rug naar zijn voorkant;
     staat het plaatje dan nog niet klaar, dan zie je het half geladen (Q, 28-12 21:06). Dit begint zodra er een hand op tafel ligt, ook als je midden in een potje binnenkomt */
  let kaartBelofte = null;
  const kaarten = () => kaartBelofte || (kaartBelofte = (async () => {
    const l = nummers('kaart/rug', '', 4); for (const m of ['heel', 'lijst']) for (let n = 1; n <= 10; n++) for (const k of [0, 1]) l.push(`assets/kaart/${m}/${n}-${k}.webp`);
    await Promise.all(l.slice(0, 4).map(beeld)); for (const n of l.slice(4)) { await beeld(n); await even(); }
    for (let n = 1; n <= 10; n++) { KIJKDOOS.laad(['kaart-' + n]); await even(); }
    /* de eigen kaarten van de facties die meespelen */
    for (const f of new Set((S && S.factie || []).filter(Boolean))) for (const c in FACTIE[f].kaart) { const n = f + '-' + NR[c]; for (const m of ['heel', 'lijst']) for (const k of [0, 1]) { await beeld(`assets/kaart/${m}/${n}-${k}.webp`); await even(); } KIJKDOOS.laad(['kaart-' + n]); await even(); } /* en de bewegende tekeningen, want een getrokken kaart leeft meteen */
  })().catch(e => console.warn('vooraf kaarten', e)));
  let gereed = false, belofte = null;
  const begin = () => belofte || (belofte = (async () => {
    const DOOS = ['speler0', 'speler1', 'speler2', 'speler3', 'titel-strijd']; KIJKDOOS.laad(DOOS);
    await Promise.all([...MENU_BEELD.map(beeld), ...LETTER.map(l => document.fonts.load(l).catch(() => {}))]);
    for (const n of DOOS) await KIJKDOOS.warm(n, even);
    await even(); MENU.warm(); await even(); await LANDSCHAP.warm(); await even(); gereed = true;
  })().catch(e => console.warn('vooraf', e)).then(async () => { gereed = true; if (/[?&]bord=kruisvuur\b/.test(location.search)) return; for (const n of SPEL_BEELD) { await beeld(n); await even(); } await kaarten(); }));
  const klaar = async max => { begin(); const t = performance.now(); while (!gereed && performance.now() - t < max) await wacht(30); };
  const rustig = async max => { const t = performance.now(); let v = t, goed = 0; while (goed < 3 && v - t < max) { const n = await new Promise(k => requestAnimationFrame(k)); goed = n - v < 45 ? goed + 1 : 0; v = n; } };
  /* bij het openen staat het beginscherm er al; wie midden in een potje binnenkomt begint pas als hij het beginscherm ziet (TITEL.toon) */
  addEventListener('load', () => setTimeout(() => { if (!document.getElementById('begin').hidden) begin(); }, 300));
  return { begin, klaar, rustig, kaarten, get gereed() { return gereed; } };
})();
