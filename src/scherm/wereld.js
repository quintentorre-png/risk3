/* WERELD · het spel op de getekende kaart De Wereld
   Vervangt de platte zeshoeken. Het bord zelf verandert nooit van kleur: van wie een gebied is zie je aan
   de stukken die er staan, net als op tafel. Dit bestand zet de 33 gebieden op hun plek op de tekening
   (omtrek, legers, bouwplekken) en tekent alles wat op het bord ligt. */
const WERELD = (() => {
  /* WB: wat bij een ander bord dan Kruisvuur hoort (maat, beelden, opening). Zonder WB is alles zoals het was */
  const WB = typeof WERELD_BORD !== 'undefined' ? WERELD_BORD : null, [BB, BH] = WB ? WB.maat : [1635, 1090], VB0 = `0 0 ${BB} ${BH}`;
  const V = WERELD_VELD, KLEUR = ['#2f86f0', '#d3202f', '#f4c20d', '#1d1822'], NAAM = ['Blauw', 'Rood', 'Geel', 'Zwart']; // Q 27-12 19:29 UTC: wit is geel geworden, de barbaren zijn groen (BEZIT.BARBAAR)
  /* leesbaarheid per speler: PT = tekst óp een vlak in de spelerskleur, PR = het randje eromheen (licht om zwart, donker om de rest),
     PH = de spelerskleur als tekst op een donkere ondergrond, PD = als tekst op perkament */
  Object.assign(window, { PT: ['#fff', '#fff', '#1d1822', '#f7f3ea'], PR: ['#14101c', '#14101c', '#14101c', '#efe6d0'], PH: ['#6fb0ff', '#ff6b78', '#ffd84a', '#b9b2c6'], PD: ['#1c63c4', '#b3121f', '#7d5c00', '#1d1822'] });
  const STAD = { boer: 'boerderij', vest: 'vesting', toren: 'schutterstoren' };
  /* de stukken hebben hun eigen kleuren; de namen van de spelers volgen die */
  NAAM.forEach((n, i) => { PN[i] = n; });
  /* de gebieden krijgen de omtrek en het midden van de tekening */
  V.forEach((v, i) => { T[i].d = v.d; T[i].l = ''; T[i].x = v.c[0]; T[i].y = v.c[1]; });
  /* waar de legers van een gebied staan */
  const legerPlek = f => WB && WB.anker && WB.anker[f] ? WB.anker[f] /* vaste plek van het speelscherm */ : f === 0 && !WB ? [676, 596] /* in de stad zelf, niet ervoor (Q 27-12 20:29 UTC) */ : STAAN.anker(f) /* naast, voor of achter de gebouwen, nooit erop (staan.js) */;
  const plekken = (PL, PC) => {
    KLEUR.forEach((k, i) => { PC[i] = k; });
    V.forEach((v, i) => { const l = legerPlek(i); T[i].c = [v.c]; PL[i] = { leg: l, s: v.sl || [], k: v.nat || l, vest: l, bron: v.nat || l }; });
    const k = document.getElementById('kaart'); if (k) k.setAttribute('viewBox', VB0);
  };

  /* ---------- stukken ---------- */
  /* een leger: één poppetje per leger, en elke vijf poppetjes worden samen één paard (Q, 28-12; STAAN.PAARD).
     De paarden staan achteraan, de losse poppetjes vooraan; het schildje geeft het precieze aantal. */
  /* een getal precies in het midden van een rondje. De letter zet cijfers niet midden op hun plek (een 1 heeft rechts veel lucht),
     dus reken met de inkt: LV en RV zijn de lucht links en rechts van elk cijfer 0 tot 9, in duizendsten van de lettergrootte */
  const LV = [31, 0, 31, 16, 16, 16, 16, 0, 31, 16], RV = [33, 85, 17, 23, 26, 22, 17, 24, 33, 16];
  const getal = (n, g, inkt = '#fff') => { const t = String(n), dx = (RV[t.at(-1)] - LV[t[0]]) / 2000 * g; return `<text class="w-n" x="${dx.toFixed(2)}" y="${(.3 * g).toFixed(2)}" font-size="${g}" fill="${inkt}" text-anchor="middle">${t}</text>`; };
  /* welke stukken er bij n legers horen (1 = paard, 0 = los), en waar ze staan: rijen van hooguit vier, en bij veel stukken worden ze iets kleiner */
  const stuks = n => [...Array(Math.floor(n / STAAN.PAARD)).fill(1), ...Array(n % STAAN.PAARD).fill(0)];
  /* welke stukken je van een leger ziet dat stilstaat: allemaal, of met de schakelaar "Eén poppetje per leger" (BORDKEUS) alleen de voorste */
  const een = () => BORDKEUS.aan('een'), zicht = n => een() ? n > 0 ? [n >= STAAN.PAARD ? 1 : 0] : [] : stuks(n), GROOT = 1.25;
  /* in een gebied (f) zoekt STAAN de plekken, van achter naar voor; zonder gebied is het een losse groep in rijen.
     Met één poppetje per leger staat iedereen op dezelfde plek en tekent LEGER alleen de voorste; heel = toch de hele groep (de terugblik) */
  const rij = (l, f, heel) => {
    if (een() && !heel && l.length) { const r = Math.max(...l), P = f === undefined ? null : STAAN.rij([r], f, GROOT), q = P ? P[0] : { x: 0, y: 0, m: GROOT }, uit = l.map(ruiter => ({ ruiter, m: q.m, x: q.x, y: q.y })); if (P) uit.schild = P.schild; return uit; }
    const P = f === undefined ? null : STAAN.rij(l, f); if (P) return P;
    const m = l.length > 12 ? .62 : l.length > 8 ? .72 : l.length > 4 ? .84 : 1, rijen = Math.ceil(l.length / 4);
    return l.map((ruiter, k) => { const r = k >> 2, breed = Math.min(4, l.length - r * 4); return { ruiter, m, x: ((k & 3) - (breed - 1) / 2) * 42 * m + (r % 2 ? 12 * m : 0), y: (r - rijen + 1) * 26 * m }; });
  };
  /* één stuk met zijn voet op 0,0. De buitenste groep (w-stuk) heeft de plek in de rij, daarbinnen bewegen animaties (LEGER.pas) */
  const stuk = (ruiter, p, hoe) => { const { w, h, voet } = STAAN.STUK[ruiter ? 1 : 0], uur = NACHT.stuk((ruiter ? 'ruiter' : 'leger') + (p < 0 ? 'b' : p), STAAN.STUK[ruiter ? 1 : 0], hoe); if (uur) return uur; /* in de avond en de nacht heeft het andere kleren aan */
    return `<g><ellipse cx="2" cy="1.5" rx="${(w * .3).toFixed(1)}" ry="6" fill="#18121e" opacity=".34"/><image href="assets/stuk/${ruiter ? 'ruiter' : 'leger'}${p < 0 ? 'b' : p}.webp" x="${-w / 2}" y="${(2 - h * voet).toFixed(1)}" width="${w}" height="${h}"/></g>`; };
  const schildPlek = P => P.schild || [Math.min(84, P.reduce((b, q) => Math.max(b, Math.abs(q.x) + (STAAN.STUK[q.ruiter].half + 6) * q.m), 0)) + 14, -2];
  /* het grote getal, in de kleur van de speler (Q, 28-12 22:12: "die zijn gewoon beter zo"); STAAN.BORDJE houdt er ruimte voor vrij */
  const schild = (n, p) => { const k = p < 0 ? 4 : p, b = n > 9 ? 27 : 21; return `<rect x="${-b - 3}" y="-24" width="${b * 2 + 6}" height="48" rx="24" fill="#18121e"/><rect x="${-b}" y="-21" width="${b * 2}" height="42" rx="21" fill="${BEZIT.VERF[k]}" stroke="#f4ead0" stroke-width="3"/>${getal(n, 33, k === 2 ? '#18121e' : '#fff')}`; };
  const leger = (n, p, klein, f) => {
    if (klein) return `<image href="assets/stuk/leger${p < 0 ? 'b' : p}.webp" x="-22" y="-51" width="44" height="60"/>`;
    /* de stukken staan in een eigen groep (w-stukken), los van het schildje met het getal, en hun plek op het bord staat op de groep eromheen.
       Animaties bewegen alleen binnen een stuk: zo kan een leger niet van zijn plek raken en blijft het getal stil en leesbaar. */
    const P = rij(zicht(n), f), [sx, sy] = schildPlek(P);
    return `<g class="w-stukken" data-n="${n}" data-p="${p}">${P.map((q, i) => `<g class="w-stuk" data-r="${q.ruiter}" transform="translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) scale(${q.m})">${stuk(q.ruiter, p, { f: NACHT.drager(i, P.length), kant: f === undefined ? '' : NACHT.kant(legerPlek(f)[0] + q.x, legerPlek(f)[1] + q.y) })}</g>`).join('')}</g><g class="w-schild" transform="translate(${sx.toFixed(2)} ${sy.toFixed(2)})">${schild(n, p)}</g>`;
  };
  const stad = (soort, kant) => NACHT.stad(STAD[soort] || 'vesting', STAAN.STAD, kant) || `<image href="assets/stad/${STAD[soort] || 'vesting'}.webp" x="${-STAAN.STAD.x}" y="${-STAAN.STAD.y}" width="${STAAN.STAD.b}" height="${STAAN.STAD.h}"/>`;
  /* Een stad die net gebouwd wordt of instort beweegt op zijn eigen plek tussen de legers, niet in een laag erboven (Q, 28-12 19:08 UTC).
     stadPas(f, j, h) zet stad j van gebied f even anders neer dan de stand zegt: h = { soort (leeg = niets te zien), t: transform, a: doorzichtigheid, knip: niets onder de grond };
     zonder h is het weer gewoon de stand. Het werkt op elke tekening van die stad, ook die voor een lopend leger langs. */
  const stadHoud = new Map(), stadKern = (f, j) => { const h = stadHoud.get(f + '-' + j), c = h ? h.soort : S.c[f][j]; return c ? `<g${h && h.knip ? ' clip-path="url(#w-stadknip)"' : ''}><g transform="${h && h.t || ''}" opacity="${h && h.a != null ? h.a : 1}">${stad(c, NACHT.kant(V[f].sl[j][0], V[f].sl[j][1] + 14, 30))}</g></g>` : ''; };
  const stadPas = (f, j, h) => { const k = f + '-' + j, oud = stadHoud.get(k); if (h) stadHoud.set(k, h); else stadHoud.delete(k);
    document.querySelectorAll(`[data-stad="${k}"]`).forEach(e => { const b = e.firstChild && e.firstChild.firstChild; if (!h || !oud || oud.soort !== h.soort || !oud.knip !== !h.knip || !b) e.innerHTML = stadKern(f, j); else { b.setAttribute('transform', h.t || ''); b.setAttribute('opacity', h.a != null ? h.a : 1); } }); };
  const kleedSteden = () => document.querySelectorAll('#w-dyn [data-stad]').forEach(e => { e.innerHTML = stadKern(...e.dataset.stad.split('-').map(Number)); });
  /* de wieken van hoeve g, op dezelfde stand als de wieken die op het bord draaien */
  const wieken = g => { const af = WERELD_LEVEN.wiek.map(w => Math.hypot(w[0] - g.x, w[1] - g.y)), k = af.indexOf(Math.min(...af)); if (!(af[k] < 90)) return '';
    const e = document.querySelectorAll('#w-molens .wiek')[k], a = e && e.getAnimations()[0];
    return molen(WERELD_LEVEN.wiek[k], k).replace(/animation-delay:-[\d.]+s/, `animation-delay:-${(k * 5 + (a ? a.currentTime / 1000 : 0)).toFixed(2)}s`); };
  /* de vlam die op fakkel g brandt */
  const fakkelvlam = g => { const F = WERELD_LEVEN.fakkel, k = F.findIndex(q => Math.hypot(q[0] - g.x, q[1] - g.y) < 40); return k < 0 ? '' : vlam(F[k], k); };
  /* een gebouw van het bord zelf nog eens los getekend, voor een leger dat erachter langs staat. De wieken draaien verder waar ze op het bord zijn */
  const gebouw = (g, stil) => {
    if (g.soort === 'stad') return `<g data-stad="${g.f}-${g.j}" transform="translate(${g.x} ${V[g.f].sl[g.j][1] + 14})">${stadKern(g.f, g.j)}</g>`;
    /* een ander bord: elk gebouw is een stukje van de laag met alles wat omhoog steekt */
    if (WB) { const x = g.x - g.w - 8, y = g.y - g.h - 8, b = 2 * g.w + 16, h = g.h + g.ry + 14; return `<svg x="${x}" y="${y}" width="${b}" height="${h}" viewBox="${x} ${y} ${b} ${h}"><image class="nt-hoog" href="${NACHT.hoog || WB.hoog}" width="${BB}" height="${BH}" preserveAspectRatio="none"/></svg>${g.soort === 'hoeve' && !stil ? wieken(g) : g.soort === 'fakkel' ? fakkelvlam(g) : ''}`; }
    if (g.soort === 'kelk') { const [x, y] = WERELD_LEVEN.kelk[g.j]; return `<image href="assets/bord/kelk.webp" x="${x - 60}" y="${y - 122}" width="120" height="150"/>${stil ? '' : kelkglans([x, y], g.j)}`; }
    if (g.soort !== 'hoeve') return '';
    const x = g.x - 60, y = g.y - 74, k = WERELD_LEVEN.wiek.findIndex(w => Math.hypot(w[0] - g.x, w[1] - g.y) < 90), e = document.querySelectorAll('#w-molens .wiek')[k], a = e && e.getAnimations()[0];
    return `<svg x="${x}" y="${y}" width="120" height="91" viewBox="${x} ${y} 120 91"><image href="assets/bord/hoog.webp" width="1400" height="1090"/></svg>` + (stil || k < 0 ? '' : molen(WERELD_LEVEN.wiek[k], k).replace(/animation-delay:-[\d.]+s/, `animation-delay:-${(k * 5 + (a ? a.currentTime / 1000 : 0)).toFixed(2)}s`)); };
  /* de gebouwen van het bord die voor een leger langs moeten, met hun plek in de volgorde; en alles wat voor het leger van één gebied staat */
  const ervoor = stil => STAAN.GEBOUW.filter(g => g.soort !== 'stad' && S.a.some((n, f) => n > 0 && STAAN.achter(f, zicht(n), g, een() ? GROOT : 0))).map(g => [g.z, `<g class="w-voor" data-land="${g.f}">${gebouw(g, stil)}</g>`]);
  const voor = (f, n) => STAAN.GEBOUW.filter(g => STAAN.achter(f, zicht(n), g, een() ? GROOT : 0)).sort((a, b) => a.z - b.z).map(g => gebouw(g)).join('');
  const zon = `<circle r="22" fill="#18121e" stroke="#ecc43e" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-26L4-38L-4-38Z" fill="#ecc43e"/>`).join('')}<circle cx="-7" cy="-4" r="3" fill="#ecc43e"/><circle cx="7" cy="-4" r="3" fill="#ecc43e"/><path d="M-8 9Q0 3 8 9" stroke="#ecc43e" stroke-width="2.5" fill="none"/>`;
  const bomPlek = f => { const [x, y] = legerPlek(f); return [x - 46, y - 78]; };
  const zwaardPlek = f => { const [x, y] = legerPlek(f); return [x, y - 286]; }; /* waar de ring hangt; de punt hangt 196 lager, vlak boven de hoofden */

  /* animaties mogen een leger even uit beeld houden tot ze hem zelf hebben laten zien */
  const weg = { leger: new Set(), zwaard: new Set(), zegel: new Set(), zstuk: new Set(), arend: new Set(), muur: new Set(), contract: new Set() }, muurAan = (k, aan) => document.querySelectorAll(`#w-dyn [data-muur="${k}"]`).forEach(e => { e.style.display = aan ? '' : 'none'; });
  /* het perkament met de rondes: de zes kringen, de plek van het stuk ernaast, en per speler een lichte tint voor die plek */
  const ROLX = 1554, ROLKLEUR = ['#a9cdf2', '#f2a3a8', '#fffdf6', '#77707f'];
  WERELD_LEVEN.zeg = [128, 296, 464, 632, 800, 968].map(y => [1477, y]);
  /* het getal van een leger ligt in een eigen laag boven alle legers en gebouwen, zodat er nooit iets voor staat. Het neemt alles over van het leger zelf: de plek, het aantal en of het er is */
  const getalBij = f => { const e = document.getElementById('w-leger-' + f), g = document.getElementById('w-getal-' + f), s = e && e.querySelector('.w-schild'); if (!g || !e) return; g.innerHTML = s ? s.outerHTML : ''; /* iedereen op pad: geen getal */ g.style.display = e.style.display; };
  const verberg = (soort, sleutel, aan) => { weg[soort][aan ? 'add' : 'delete'](String(sleutel)); if (soort === 'muur') { muurAan(sleutel, !aan); return; } const e = document.getElementById(`w-${soort}-${sleutel}`); if (e) e.style.display = aan ? 'none' : ''; if (soort === 'leger') getalBij(sleutel); if (soort === 'zwaard') { const s = document.getElementById('w-zwaardschaduw-' + sleutel); if (s) s.style.display = aan ? 'none' : ''; } };
  const toonAlles = () => { for (const s in weg) { for (const k of weg[s]) { const e = document.getElementById(`w-${s}-${k}`); if (e) e.style.display = ''; if (s === 'leger') getalBij(k); if (s === 'muur') muurAan(k, true); } weg[s].clear(); } for (const k of [...stadHoud.keys()]) stadPas(...k.split('-'), null); const r = document.getElementById('w-arendrand'); if (r) r.style.display = ''; };

  /* ---------- tekenen ---------- */
  const opTafel = () => typeof TAFEL !== 'undefined' ? TAFEL.naast() : document.body.classList.contains('tafel'), isWeg = (soort, sleutel) => weg[soort].has(String(sleutel));
  /* de omtrek van de kelk in de hoofdstad: ster, schaal en de twee watervallen (bordeenheden) */
  const bordBeeld = () => WB ? `<image href="${WB.kaal}" width="${BB}" height="${BH}" preserveAspectRatio="none"/>` : opTafel() ? '<image href="assets/bord/zee.webp" x="-700" y="-205" width="2800" height="1500"/>' : '<image href="assets/bord/kaart.webp" width="1635" height="1090"/>';
  const KELKVORM = 'M671.9 367.1L676.7 384.8L693.8 390L680.2 396.3L677.5 402.5L697.9 403.5L716.7 409.8L720.4 416L720.8 498.3L726 501.5L725 506.7L620.8 506.7L619.8 501.5L624.6 498.3L624.6 416L627.1 409.8L646.9 403.5L666.3 402.5L663.5 396.3L650 390L667.1 384.8Z';
  /* het water in de grote kelk stroomt: zes beeldjes in één bewegend beeld, zonder rook (Q, 28-12) */
  const KELKLOOP = !matchMedia('(prefers-reduced-motion:reduce)').matches ? '<image href="assets/bord/kelkloop.webp" x="610.6" y="385.5" width="132" height="137.1"/>' : '';
  /* alles wat omhoog steekt (bergtoppen, stad, hoeven, kelken, mijnen) ligt nog eens boven de grenslijn, zodat die er achterlangs loopt (Q, 28-12 13:43 UTC) */
  const hoogLaag = () => WB ? `<image class="w-hoog" href="${WB.hoog}" width="${BB}" height="${BH}" preserveAspectRatio="none" pointer-events="none"/>` : '<image class="w-hoog" href="assets/bord/hoog.webp" width="1400" height="1090" pointer-events="none"/>';
  const lagen = k => {
    if (k.querySelector('#w-dyn') && k.dataset.tafel === String(opTafel())) return;
    k.dataset.tafel = opTafel();
    k.setAttribute('viewBox', typeof BORD !== 'undefined' ? BORD.vbTekst() : VB0);
    /* op het speelscherm (TAFEL) ligt het eiland in een wijde zee en staan de zegels op de papieren zijkanten; anders het bord met het perkament */
    const bord = WB ? `${bordBeeld()}<image id="w-bezit" width="${BB}" height="${BH}" preserveAspectRatio="none" pointer-events="none"/>${hoogLaag()}<g id="w-nacht" pointer-events="none"></g>` : opTafel() ? '<image href="assets/bord/zee.webp" x="-700" y="-205" width="2800" height="1500"/><image id="w-bezit" width="1635" height="1090" pointer-events="none"/>' + hoogLaag()
      : '<image href="assets/bord/kaart.webp" width="1635" height="1090"/><image id="w-bezit" width="1635" height="1090" pointer-events="none"/>' + hoogLaag() + '<image href="assets/mana/zeehoek.webp" x="1172" y="906" width="220" height="170"/><g id="w-rol"><rect x="1348" y="30" width="40" height="1030" fill="url(#w-rolsch)"/><rect x="1388" y="44" width="228" height="1004" fill="#2a1c18"/><image href="assets/bord/perkament.webp" x="1378" y="20" width="246" height="1050" preserveAspectRatio="none"/></g><defs><linearGradient id="w-rolsch"><stop offset="0" stop-color="#0c0818" stop-opacity="0"/><stop offset="1" stop-color="#0c0818" stop-opacity=".55"/></linearGradient></defs>';
    k.innerHTML = `${bord}<g id="w-molens" pointer-events="none">${molens(WERELD_LEVEN)}${vlammen(WERELD_LEVEN)}</g><g class="leven" id="w-leven">${leven(WERELD_LEVEN)}</g><g id="w-vlak"></g>${NACHTLEVEN.laag()}<g id="w-dyn"></g>${VOGELS.laag()}${UREN.laag()}<clipPath id="w-stadknip"><rect x="-200" y="-400" width="400" height="410"/></clipPath>`;
  };
  const pijl = (a, b, kleur, rand, dik) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = [a[0] + u[0] * 34, a[1] + u[1] * 34], e = [b[0] - u[0] * 52, b[1] - u[1] * 52], lijn = `M${s}L${e}`, punt = `M${e[0] + u[0] * 22} ${e[1] + u[1] * 22}L${e[0] - u[1] * 17} ${e[1] + u[0] * 17}L${e[0] + u[1] * 17} ${e[1] - u[0] * 17}Z`;
    return `<path d="${lijn}" stroke="${rand}" stroke-width="${dik + 8}" stroke-linecap="round"/><path d="${lijn}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"/><path d="${punt}" fill="${kleur}" stroke="${rand}" stroke-width="4" stroke-linejoin="round"/>`; };
  const teken = () => {
    const k = document.getElementById('kaart'); lagen(k); NACHT.voor();
    /* de kleur van de eigenaar langs de buitengrens van zijn land */
    if (typeof BEZIT !== 'undefined') { const b = k.querySelector('#w-bezit'), u = BEZIT.beeld(S.o); if (b && b.getAttribute('href') !== u) b.setAttribute('href', u); }
    const op = new Set(opties()), g = S.g, bezig = op.size > 0;
    const kies1 = [ui.van, ui.naar, ui.f].filter(x => x !== undefined);
    const lijn_ = f => V[f].lijn || T[f].d;
    const rand = (f, kl, w = 7) => `<path d="${lijn_(f)}" fill="none" stroke="#18121e" stroke-width="${w + 5}" stroke-linejoin="round" opacity=".55"/><path d="${lijn_(f)}" fill="none" stroke="${kl}" stroke-width="${w}" stroke-linejoin="round"/>`;
    /* q = alles wat op het bord ligt; grond = de lijnen om gebieden, die altijd achter legers en gebouwen liggen (grens.js) */
    let q = '', grond = ''; const omlijn = (...a) => { grond += rand(...a); return ''; };
    /* de gebieden zelf: onzichtbaar, alleen om aan te tikken; meer niet */
    const aanval = S.vraag && S.vraag.t === 'aanval', van = aanval && bezig ? LEGERBLAD.vanAanval() : undefined, hoog = !aanval || !bezig ? [...op] : [...new Set([...(van === undefined ? [] : [van]), ...(ui.naar !== undefined ? [ui.naar] : LEGERBLAD.nuAanval())])], tilt = TIL.wil(hoog); /* het bord blijft licht als je iets kiest (Q, 28-12); wat je kunt kiezen wordt licht of komt omhoog */
    grond += T.map((t, i) => { return `<path data-i="${i}" d="${t.d}" fill="#fff" fill-opacity="0" ${op.has(i) ? `class="w-kan kan" tabindex="0" role="button" aria-label="${naam(i)}"` : ''}/>`; }).join('');
    q += '<g pointer-events="none">';
    /* wat je mag kiezen wordt licht als perkament (KIES), bij een aanval heeft je eigen leger een gouden rand en het doel een rode */
    const licht = bezig && hoog.length < 30 && !tilt && S.rd ? hoog.filter(f => f !== ui.naar && (!aanval || f !== van)) : [];
    grond += KIES.vlak(licht, tilt || aanval || !S.rd ? [] : kies1); if (van !== undefined && !tilt) omlijn(van, '#ecc43e', 11); if (aanval && ui.naar !== undefined && !tilt) omlijn(ui.naar, '#c8321f', 9); else if (!S.rd) kies1.forEach(f => omlijn(f, '#ecc43e', 11)); if (S.knal != null) omlijn(S.knal, '#ff7a4d', 13);
    if (g) { omlijn(g.van, '#fff', 8); omlijn(g.naar, '#c8321f', 9); }
    /* de kelk van de hoofdstad ligt een laag boven de grenzen: het bord wordt daar nog eens getekend, zodat elke lijn achter de kelk door loopt. Pijlen, afspraken, steden en legers komen er weer boven (Q 27-12 19:15 UTC) */
    if (!WB) q += `<clipPath id="w-kelkknip"><path d="${KELKVORM}"/></clipPath><g clip-path="url(#w-kelkknip)">${bordBeeld()}${KELKLOOP}</g>`;
    if (!g && !aanval && !(S.vraag && S.vraag.t === 'zetmuur') && ui.van !== undefined && ui.naar !== undefined) q += pijl(legerPlek(ui.van), legerPlek(ui.naar), '#ecc43e', '#18121e', 9);
    if (POL) q += praatKaart(omlijn);
    if (S.z.arend != null) grond += `<g id="w-arendrand" ${isWeg('arend', S.z.arend) ? 'style="display:none"' : ''}>${AREND.rand(S.z.arend)}</g>`; /* vliegt hij nog, dan telt zijn nieuwe gebied pas als hij er staat */
    /* steden, legers en oordelen, van boven naar beneden zodat wat vooraan staat ook vooraan ligt */
    const ding = [];
    ding.push(...MUUR.dingen(MUUR.opBord(), k => isWeg('muur', k))); grond += MUUR.voet(MUUR.open()); /* De Vrouw (muur.js) */
    ding.push(...CONTRACT.dingen(k => isWeg('contract', k))); /* Het Duivelspact (contract.js) */
    T.forEach((t, i) => {
      (V[i].sl || []).forEach((p, j) => ding.push([p[1], `<g data-stad="${i}-${j}" data-land="${i}" transform="translate(${p[0]} ${p[1] + 14})">${stadKern(i, j)}</g>`]));
      const [x, y] = legerPlek(i);
      if (S.a[i]) ding.push([y, `<g id="w-leger-${i}" data-land="${i}" transform="translate(${x} ${y})" ${weg.leger.has(String(i)) ? 'style="display:none"' : ''}>${leger(S.a[i], S.o[i], false, i)}</g>`], [4000 + y, `<g id="w-getal-${i}" data-land="${i}" transform="translate(${x} ${y})"></g>`]);
      /* het oordeel hangt als zwaard aan een touw boven het gebied (Q, ronde 2) en valt pas als het zover is */
      if (S.bom.some(b => b.f === i)) { const zw = typeof SCHETSLAAG !== 'undefined', b = zw ? zwaardPlek(i) : bomPlek(i);
        if (zw) ding.push([y - .5, `<ellipse id="w-zwaardschaduw-${i}" cx="${x}" cy="${y + 8}" rx="38" ry="10.5" fill="#18121e" opacity=".4" pointer-events="none" ${weg.zwaard.has(String(i)) ? 'style="display:none"' : ''}/>`]); /* onder het zwaard ligt altijd een kleine schaduw (Q, 28-12 20:37 UTC) */
        ding.push([zw ? 5000 + y : y + 1, `<g id="w-zwaard-${i}" transform="translate(${b[0]} ${b[1]})" ${weg.zwaard.has(String(i)) ? 'style="display:none"' : ''}>${zw ? SCHETSLAAG.zwaardSvg() : zon}</g>`]); }
    });
    /* een boerderij die de tweede hoofdstad is geworden (Q 27-12 20:29 UTC): de stad uit het midden staat er in het klein, over de boerderij heen.
       Het is hetzelfde stuk van het bord, uitgeknipt langs de omtrek van de hoofdstad. Legers staan ervoor. */
    if (S.z.hs.length) q += `<clipPath id="w-hsknip"><path d="${T[0].d}"/></clipPath>`;
    for (const f of S.z.hs) { const [x, y] = V[f].nat || V[f].c, m = .5;
      ding.push([Math.min(y + 30, legerPlek(f)[1] - 1), `<g id="w-hoofd-${f}" pointer-events="none"><ellipse cx="${x}" cy="${y + 44}" rx="84" ry="20" fill="#18121e" opacity=".42"/><g transform="translate(${x} ${y - 6}) scale(${m}) translate(-674 -512)"><g clip-path="url(#w-hsknip)">${bordBeeld()}</g><path d="${V[0].lijn || T[0].d}" fill="none" stroke="#18121e" stroke-width="7" stroke-linejoin="round"/></g></g>`]); }
    /* de adelaar van het zegel Eagle's Flight staat als een leger in zijn gebied (arend.js) */
    if (S.z.arend != null) { const [z, h] = AREND.opBord(S.z.arend); ding.push([z, `<g id="w-arend-${S.z.arend}" ${isWeg('arend', S.z.arend) ? 'style="display:none"' : ''}>${h}</g>`]); }
    /* thuisstenen (Q, 30-12 11:21): altijd zichtbaar vanaf de opzet, 1,75 keer zo groot, voor de legers en naast het getal. Een steen in de kleur van wie daar begon, met een rand in de kleur van wie hem nu heeft */
    const thuisOp = new Set(), naastGetal = f => S.a[f] ? schildPlek(rij(zicht(S.a[f]), f)) : [-60, 0]; /* de plek van het getal: steen en nest staan er rechts naast, nooit eroverheen */
    if (S.thuis) S.thuis.forEach((f, q) => { if (!(f >= 0)) return; thuisOp.add(f); const [x, y] = legerPlek(f), sp = naastGetal(f), h = S.steen && S.steen[q] >= 0 ? S.steen[q] : q;
      ding.push([y + 60, `<g id="w-thuis-${q}" pointer-events="none" transform="translate(${x + sp[0] + 60} ${y + sp[1]}) scale(1.75)"><ellipse cy="15" rx="19" ry="6" fill="#18121e" opacity=".4"/><circle r="17" fill="${PC[q]}" stroke="${h === q ? '#18121e' : PC[h]}" stroke-width="${h === q ? 3 : 6}"/>${h === q ? '' : '<circle r="20.5" fill="none" stroke="#18121e" stroke-width="2"/>'}<path d="M-9 9V-1L0-9L9-1V9Z" fill="#f6ecd2" stroke="#18121e" stroke-width="2.5" stroke-linejoin="round"/></g>`]); });
    /* de nesten van het zegel De Drie Nesten (Q, 30-12): een nest met eieren naast het getal, blijft het hele potje liggen */
    if (S.z.nest) S.z.nest.forEach(f => { const [x, y] = legerPlek(f), sp = naastGetal(f);
      ding.push([y + 40, `<g id="w-nest-${f}" pointer-events="none" transform="translate(${x + sp[0] + (thuisOp.has(f) ? 132 : 64)} ${y + sp[1] + 2}) scale(1.25)"><ellipse cy="14" rx="24" ry="7" fill="#18121e" opacity=".4"/><ellipse cx="-8" cy="-3" rx="7" ry="9.5" fill="#f6ecd2" stroke="#18121e" stroke-width="2.5"/><ellipse cx="7" cy="-4" rx="7" ry="9.5" fill="#f6ecd2" stroke="#18121e" stroke-width="2.5"/><path d="M-27 -3Q-27 20 0 20Q27 20 27 -3Q14 7 0 7Q-14 7-27 -3Z" fill="#c08a3e" stroke="#18121e" stroke-width="2.5" stroke-linejoin="round"/><path d="M-15 8L-9 14M-2 10L3 17M10 9L16 13" stroke="#e0b060" stroke-width="2" stroke-linecap="round"/></g>`]); });
    ding.push(...ervoor(), ...DIEREN.dingen().map(([, h]) => [-1, h])); /* dieren staan altijd achter alles, zodat er nooit een voor een leger of zijn getal staat */
    q += ding.sort((a, b) => a[0] - b[0]).map(([z, h]) => h.replace(/^\s*<(\w+)/, `<$1 data-z="${z}"`)).join('') /* data-z: wat beweegt komt er op zijn eigen diepte tussen (DIEPTE) */;
    /* het perkament rechts (Q koos het perkament, niet de toren): per ronde een kring. Een zegel dat open is ligt erop,
       de plek ernaast heeft de kleur van de eigenaar met zijn stuk erin. Het cijfer van deze ronde is rood. */
    if (S.zs && !opTafel() && !WB) S.zs.forEach((kz, i) => { const [x, y] = WERELD_LEVEN.zeg[i], open = i < (S.open || 0), h = open ? S.h[kz] : -1;
      q += `<circle cx="${x}" cy="${y}" r="44" fill="rgba(120,84,50,.13)" stroke="#5a3a29" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="36" fill="none" stroke="#8a6a4a" stroke-width="1.8" stroke-dasharray="5 8"/>`
        + `<circle id="w-zplek-${i}" cx="${ROLX}" cy="${y + 16}" r="27" fill="${h >= 0 ? ROLKLEUR[h] : 'rgba(120,84,50,.15)'}" stroke="#5a3a29" stroke-width="2.6"/>`
        + (i ? `<text x="${ROLX}" y="${y - 20}" text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-weight="700" font-size="${i === S.rd ? 38 : 32}" fill="${i === S.rd ? '#a3172a' : '#4a3026'}">${['', 'I', 'II', 'III', 'IV', 'V'][i]}</text>` : '');
      if (open && !weg.zegel.has(String(i))) q += `<image id="w-zegel-${i}" href="${SCHETSLAAG.zegelUrl(kz)}" x="${x - 48}" y="${y - 48}" width="96" height="96" class="w-zegel" data-k="${kz}" pointer-events="all" tabindex="0" role="button" aria-label="Zegel ${typeof ZK !== 'undefined' ? ZK[kz] : kz}"/>`;
      if (h >= 0 && !weg.zstuk.has(String(i))) q += `<g id="w-zstuk-${i}" transform="translate(${ROLX} ${y + 34}) scale(.8)">${leger(1, h, true)}</g>`; });
    k.querySelector('#w-vlak').innerHTML = GRENS.achter(grond);
    k.querySelector('#w-dyn').innerHTML = q + '</g>'; S.a.forEach((n, f) => n && getalBij(f)); if (typeof DIEPTE !== 'undefined') DIEPTE.terug();
    /* het licht van dit uur (uren.js) */
    UREN.zet(k, S.rd);
    INKT.teken(); TIL.teken(hoog); KIES.teken(licht);
    if (typeof AANVALSTAP !== 'undefined') AANVALSTAP.teken();
  };

  /* er is een schakelaar omgezet (BORDKEUS): het bord dat er nu ligt krijgt meteen zijn nieuwe kleren, ook midden in een animatie. De aantallen blijven wat ze op het bord waren */
  const herkleed = () => {
    const k = document.getElementById('kaart'); if (!k || !k.querySelector('#w-dyn')) return;
    if (WB) k.querySelectorAll(':scope>image,:scope>#w-tvzee>image').forEach(i => { if (i.id !== 'w-bezit') i.setAttribute('href', i.classList.contains('w-hoog') ? WB.hoog : WB.kaal); });
    k.querySelector('#w-bezit').setAttribute('href', BEZIT.opnieuw());
    k.querySelectorAll('#w-dyn [id^="w-leger-"]').forEach(e => { const s = e.querySelector('.w-stukken'); if (s) e.innerHTML = leger(+s.dataset.n, +s.dataset.p, false, +e.dataset.land); getalBij(e.dataset.land); });
    LEGER.herschik(); if (typeof S !== 'undefined' && S) UREN.zet(k, S.rd); if (typeof S !== 'undefined' && S && !REGIE.bezig) { TIL.af(true); TEKEN(); }
  };

  return { ...(WB && WB.opening ? { opening: WB.opening } : {}), get HOOG() { return hoogLaag(); }, /* het hele bord met de kleur van de eigenaren, zoals het er op dit uur uitziet */ grond: () => NACHT.plaat() || `${bordBeeld()}${typeof BEZIT === 'undefined' ? '' : `<image href="${BEZIT.beeld(S.o)}" ${BEZIT.MAAT}/>`}${hoogLaag()}`, herkleed, kleedSteden, getalBij, zicht, bordBeeld, gebouw, ervoor, voor, getal, aan: true, kelkvorm: KELKVORM, eigenKelk: !WB /* alleen Kruisvuur heeft die kelk */, isWeg, plekken, teken, leger, stuks, rij, stuk, schildPlek, schild, stad, stadPas, zon, bomPlek, zwaardPlek, legerPlek, verberg, toonAlles, KLEUR, ROLX, ROLKLEUR };
})();
