/* NACHT · het bord gaat in een potje van de ochtend naar de nacht (Q keurde dit goed in het animatielab, 28-12 22:57 UTC). Alleen op De slang;
   Kruisvuur houdt het vlakke licht van uren.js. Dit bestand weet welk uur het is en welke kleren een stuk dan aan heeft.
   nachtlicht.js maakt het bord van dat uur, nachtleven.js laat de vlammen, vuurvliegjes en vleermuizen bewegen, en nacht.css is de stijl.
   Licht om te tekenen: per uur is er één kant en klaar plaatje van elk stuk (tools/nacht/) en één plaatje van het hele bord, dus nergens lagen over elkaar.
   Regels van Q: vuur geeft echt licht, mantels houden de fakkel in hun hand, geen weer, geen zon of maan, geen wolken, weinig dieren. */
const NACHT = (() => {
  /* ---------- HIER AANPASSEN: welk uur bij welke ronde hoort. Plek 0 is de opzet, daarna ronde I tot en met VII ---------- */
  const RONDE = ['dag', 'ochtend', 'dag', 'dag', 'avond', 'avond', 'schemer', 'nacht'];
  /* per uur: vuur = branden de fakkels; diep = hoe donker het bord al is (0 tot 1); lang, sterk = hoe lang en hoe donker de schaduw van een stuk valt (lang onder nul = naar links) */
  const UUR = {
    ochtend: { vuur: false, diep: .1, lang: -.95, sterk: .34 },
    dag: { vuur: false, diep: 0, lang: 0, sterk: 0 },
    avond: { vuur: false, diep: .2, lang: 1.1, sterk: .5 },
    schemer: { vuur: true, diep: .5, lang: 1.3, sterk: .2 },
    nacht: { vuur: true, diep: .62, lang: -.7, sterk: .34 },
  };
  const M = 'assets/nacht/', kan = typeof WERELD_BORD !== 'undefined' && (WERELD_BORD.naam === 'slang' || !!WERELD_BORD.nacht) /* een bord met zijn eigen licht (WERELD_BORD.nacht.map) */;
  /* waar de vlam zit bij elk stuk met een fakkel: [x, y, breed, hoog] in bordmaten vanaf de voet (tools/nacht/mantelfakkel.py), en hoe het vlamplaatje daaromheen past */
  const FAKKEL = { leger0: [20, -68.8, 7, 12.2], leger1: [20.5, -69.5, 7.1, 12.5], leger2: [12.4, -69.8, 7.5, 12.8], leger3: [20.2, -70.1, 7.2, 13], legerb: [20.4, -67.6, 6.9, 12.1],
    ruiter0: [20.3, -82.9, 8, 14.5], ruiter1: [19.6, -83.3, 8.1, 14.6], ruiter2: [19.5, -83, 8.1, 14.2], ruiter3: [17.7, -83, 7.6, 14.2], ruiterb: [22.5, -82.8, 8.3, 13.7] }, VLAM = [1.625, 1.357, .566];
  let nu = 'dag', doel = 'dag', keerder = [];

  /* ---------- zuinig: op een trage computer of telefoon blijft het uur, maar beweegt er niets extra's en is het bordplaatje kleiner ---------- */
  const vraag = (location.search.match(/[?&]licht=(vol|zuinig)/) || [])[1]; let zuinig = vraag === 'zuinig';
  if (!vraag) { try { zuinig = localStorage.getItem('risk3-licht') === 'zuinig'; } catch {} if (navigator.deviceMemory && navigator.deviceMemory <= 2) zuinig = true; }
  const spaar = () => { if (zuinig || vraag) return; zuinig = true; try { localStorage.setItem('risk3-licht', 'zuinig'); } catch {} kleedAlles(); };
  const stil = () => zuinig || typeof ANI === 'undefined' || ANI.RM || !ANI.aan();

  /* ---------- de kleren van een stuk ---------- */
  const eigen = () => nu === 'avond' || nu === 'schemer' || nu === 'nacht';
  /* het plaatje van een stuk op dit uur, of niets als het gewone plaatje goed is */
  const beeld = n => eigen() ? `${M}${nu}/${n}.webp` : '';
  const schaduw = (n, a, kant) => { const u = UUR[nu]; if (!u.sterk || zuinig) return ''; const l = kant ? (kant === 'l' ? .9 : -.9) : u.lang; /* staat er vuur naast, dan valt de schaduw daarvan af */
    return `<image class="nt-x" ${a} href="${M}schaduw/${n}.webp" opacity="${kant ? .34 : u.sterk}" transform="matrix(1 0 ${-l} .4 0 0)"/>`; };
  const vlam = n => { const [x, y, b, h] = FAKKEL[n], B = b * VLAM[0], H = h * VLAM[1], a = `x="${(x - B / 2).toFixed(1)}" y="${(y + 2 - H * VLAM[2]).toFixed(1)}" width="${B.toFixed(1)}" height="${H.toFixed(1)}"`;
    return `<g class="nt-vlam${(n.charCodeAt(n.length - 1) + n.length) % 2 ? ' nt-om' : ''}">${(zuinig ? [0] : [0, 1, 2, 3]).map(i => `<image class="nt-x" ${a} href="${M}vlam${i}.webp"/>`).join('')}</g>`; };
  /* wie van een leger de fakkel draagt: de voorste en elke vierde */
  const drager = (i, n) => i === n - 1 || i % 4 === 0;
  /* één stuk met zijn voet op 0,0. Eerst de schaduw, dan het lijf: LEGER.pas beweegt het eerste en het laatste kind.
     hoe = { f: draagt hij de fakkel, kant: 'l' of 'r' als er vuur naast hem brandt }. Zonder hoe (een los poppetje in een animatie) draagt hij zijn fakkel */
  const stuk = (n, { w, h, voet }, hoe = { f: true }) => {
    if (!kan || nu === 'dag' || hoe === false) return ''; const a = `x="${-w / 2}" y="${(2 - h * voet).toFixed(1)}" width="${w}" height="${h}"`, f = UUR[nu].vuur && hoe.f, kant = UUR[nu].vuur && !f && hoe.kant || '';
    const href = eigen() ? `${M}${nu}/${n}${f ? '-f' : kant ? '-' + kant : ''}.webp` : `assets/stuk/${n}.webp`;
    return `<g><g>${f ? `<ellipse class="nt-voet" cx="${(FAKKEL[n][0] * .4).toFixed(1)}" cy="1" rx="44" ry="16"/>` : ''}<ellipse cx="2" cy="1.5" rx="${(w * .3).toFixed(1)}" ry="6" fill="#18121e" opacity=".34"/>${schaduw(n, a, kant)}</g><g><image ${a} href="${href}"/>${f ? vlam(n) : ''}</g></g>`;
  };
  const stad = (n, { x, y, b, h }, kant) => { if (!kan || nu === 'dag') return ''; const a = `x="${-x}" y="${-y}" width="${b}" height="${h}"`; return schaduw(n, a) + `<image ${a} href="${eigen() ? `${M}${nu}/${n}${UUR[nu].vuur && kant && n !== 'schutterstoren' ? '-' + kant : ''}.webp` : `assets/stad/${n}.webp`}"/>`; };
  /* in het grote gevecht heeft iedereen 's nachts zijn fakkel in de hand */
  const groot = n => kan && UUR[nu].vuur ? `${M}groot-${n}.webp` : '';
  /* 's nachts slapen de haas, het schaap en de geit; de das en de kat zijn juist wakker */
  const slaapt = soort => nu === 'nacht' && ['haas', 'schaap', 'geit'].includes(soort);

  /* ---------- waar vuur brandt: [x, y op de grond, straal, warm of blauw] ---------- */
  let vuurLijst = [];
  const vuren = () => {
    if (!UUR[doel].vuur) return []; const l = WERELD_LEVEN.fakkel.map(([x, y]) => [x, y, 76, 'blauw']).concat(WERELD_LEVEN.mijn.map(([x, y]) => [x, y + 6, 74, 'warm']));
    S.a.forEach((n, f) => { if (!(n > 0)) return; const [x, y] = WERELD.legerPlek(f), p = S.o[f], z = WERELD.zicht(n); WERELD.rij(z, f).forEach((q, i) => { if (drager(i, z.length)) l.push([x + q.x + FAKKEL[(q.ruiter ? 'ruiter' : 'leger') + (p < 0 ? 'b' : p)][0] * q.m, y + q.y + 3, 112, 'warm']); }); });
    WERELD_VELD.forEach((v, f) => (v.sl || []).forEach(([x, y], j) => { const s = S.c[f] && S.c[f][j]; if (s) l.push([x, y + 8, s === 'toren' ? 190 : 88, 'warm']); }));
    return l;
  };
  /* aan welke kant van een plek vuur brandt, en niet te ver weg */
  const kant = (x, y, min = 6) => { if (!UUR[nu].vuur) return ''; let b = null; for (const [a, c, R, k] of vuurLijst) { if (k !== 'warm') continue; const d = Math.hypot(a - x, (c - y) * 1.5); if (d > min && d < R * .7 && (!b || d < b[0])) b = [d, a]; } return b ? b[1] < x ? 'l' : 'r' : ''; };

  /* ---------- het uur verandert ---------- */
  /* alles wat op het bord staat opnieuw aankleden: niets van de stand, alleen de plaatjes. keer = de stukken draaien om als karton, van links naar rechts */
  const kleedAlles = keer => {
    keerder.forEach(clearTimeout); keerder = []; if (!document.querySelector('#kaart #w-dyn')) return; WERELD.kleedSteden(); DIEREN.kleed(); LEGER.herkleed(); document.querySelectorAll('#w-dyn image[href*="arend-staat"]').forEach(e => e.setAttribute('href', beeld('arend-staat') || 'assets/bord/arend-staat.webp'));
    document.querySelectorAll('#w-dyn [id^="w-leger-"]').forEach(e => { const s = e.querySelector('.w-stukken'); if (!s) return; const nieuw = () => { const t = e.isConnected && e.querySelector('.w-stukken'); if (t) { t.outerHTML = WERELD.leger(+t.dataset.n, +t.dataset.p, false, +e.dataset.land); /* het getal staat er al */ const g = e.querySelectorAll('.w-schild'); if (g.length > 1) g[0].remove(); } return e.querySelector('.w-stukken'); };
      if (!keer) return nieuw(); const x = WERELD.legerPlek(+e.dataset.land)[0] / WERELD_BORD.maat[0];
      keerder.push(setTimeout(() => { const t = e.isConnected && e.querySelector('.w-stukken'); if (t) t.classList.add('nt-dicht'); }, x * 1300), setTimeout(() => { const t = nieuw(); if (t) { t.classList.add('nt-open'); keerder.push(setTimeout(() => t.classList.remove('nt-open'), 300)); } }, x * 1300 + 150)); });
  };
  /* het bord van het nieuwe uur ligt klaar en komt op (nachtlicht.js): dan pas kleden de stukken zich om */
  const omkleden = u => { if (u === nu) return; nu = u; document.body.classList.toggle('nt-nacht', UUR[u].vuur); kleedAlles(!stil()); };
  /* WERELD roept dit aan bij elke tekening van het bord, voor de stukken getekend worden */
  const voor = () => { if (kan) { doel = RONDE[Math.min(RONDE.length - 1, Math.max(0, S.rd || 0))]; vuurLijst = vuren(); } };
  /* en dit erna. Geeft terug of dit bord zijn eigen licht heeft */
  const na = k => { if (!kan) return false; NACHTLICHT.bij(k, doel, vuurLijst); return true; };
  return { kan, RONDE, UUR, voor, na, omkleden, beeld, stuk, stad, groot, slaapt, drager, kant, stil, spaar, plaat: () => kan ? NACHTLICHT.plaat() : '', get hoog() { return kan ? NACHTLICHT.hoog : ''; }, get uur() { return nu; }, get doel() { return doel; }, get diep() { return UUR[nu].diep; }, get vuur() { return UUR[nu].vuur; }, get zuinig() { return zuinig; } };
})();
