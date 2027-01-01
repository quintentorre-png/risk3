/* LAB · de schermen en vaste animaties die niet uit één gebeurtenis komen (Q, 28-12 14:17: alles op één plek).
   Elke regel: naam: [titel, doe]. `doe(L)` zet de stand klaar en opent of speelt het; L is het lab zelf
   (L.basis() geeft een verse kopie van de labstand, L.stap(O, N, v, a) speelt één gebeurtenis zonder terug te zetten).
   Geeft doe een belofte terug, dan is het klaar als die afloopt; anders blijft het scherm open tot je iets anders kiest.
   Een nieuw scherm of een nieuwe vaste animatie? Zet hier een regel bij. */
const LABSCHERMEN = (() => {
  const wacht = ms => new Promise(k => setTimeout(k, ms));
  const toon = (N, extra) => { S = N; ui = {}; if (extra) extra(N); teken(); };
  const begin = () => { document.getElementById('spel').hidden = true; document.getElementById('begin').hidden = false; };
  /* de animaties van het nieuwe spel (nieuw/src/verloop.js en slag.js) staan in een venster met dat spel erin: nieuw/src/proef.js speelt ze af */
  const nieuw = (naam, ms = 12000) => async () => { const f = document.createElement('iframe'); f.src = `index.html?proef=${naam}`; f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0;background:#17121f;z-index:90'; f.title = 'Het nieuwe spel'; document.body.append(f); await wacht(ms); f.remove(); };
  return {
    ngevecht: ['Nieuw spel: het grote gevecht op het bord', nieuw('gevecht', 16000)],
    nbots: ['Nieuw spel: een gevecht tussen computers', nieuw('bots', 12000)],
    nloop: ['Nieuw spel: legers lopen naar een ander gebied', nieuw('loop')],
    nerbij: ['Nieuw spel: nieuwe legers komen neer', nieuw('erbij')],
    nbouw: ['Nieuw spel: een stad wordt gebouwd', nieuw('bouw')],
    nmuur: ['Nieuw spel: een muur op de grens', nieuw('muur')],
    noordeel: ['Nieuw spel: Het Oordeel valt', nieuw('oordeel')],
    nkaart: ['Nieuw spel: een kaart spelen', nieuw('kaart')],
    nupgrade: ['Nieuw spel: een kaart upgraden', nieuw('upgrade')],
    nhand: ['Nieuw spel: je nieuwe kaarten', nieuw('hand')],
    neinde: ['Nieuw spel: iemand wint', nieuw('einde')],
    nnacht: ['Nieuw spel: van dag naar nacht', nieuw('nacht', 14000)],
    gevecht: ['Een heel gevecht achter elkaar', async L => {
      const V = LAB.VOORBEELD, B = L.basis();
      await L.stap(B, V.aanval(B)); for (const n of ['worp', 'doden', 'verover']) { const [O, N] = V[n](L.basis()); await L.stap(O, N); }
    }],
    aanvalkies: ['Aanvallen: eerst je eigen leger, dan wie', async L => {
      toon(L.basis(), N => { N.g = null; N.vraag = { t: 'aanval', d: 'aanval', p: scherm, nr: 1, heer: 1 }; }); await wacht(1500);
      const van = LEGERBLAD.nuAanval().find(a => doelen(S, scherm, a).some(f => S.a[f] > 0)); if (van === undefined) return; tik(van); await wacht(1500); const f = LEGERBLAD.nuAanval().find(f => S.a[f] > 0); if (f !== undefined) tik(f); await wacht(3500);
    }],
    zegelrij: ['De eerste drie zegels gaan open, na de opzet', async L => { toon(L.basis(), N => { N.open = 3; N.rd = 0; N.vraag = { t: 'zegels', p: -1 }; N.hand = [[], [], [], []]; for (const k of N.zs) N.h[k] = -1; }); await wacht(400); await ZEGELOPEN.toonRij(); }],
    hand: ['Je hand wordt gedeeld', async L => { toon(L.basis(), N => { N.hand[0] = []; }); await wacht(300); toon(L.basis()); await wacht(1600); }],
    loskaart: ['Een kaart uit je hand loslaten op een van de drie tarotkaarten', async L => { toon(L.basis()); await wacht(300); const c = S.hand[0][0], v = document.querySelectorAll('.lo-vak'); LOSKAART.open(); for (const i of [0, 1, 2, 1]) { await wacht(700); LOSKAART.over(i); } await wacht(700); const r = v[1].getBoundingClientRect(); LOSKAART.val(1, { left: r.left + r.width * .3, top: r.top + r.height * .45, width: r.width * .55, height: r.height * .5 }, SC.heelPad(c, false), c); LOSKAART.lag(c); await wacht(1300); }],
    eerstehand: ['Je eerste kaarten, eerst heel groot', async L => { toon(L.basis(), N => { N.up[0] = []; }); await wacht(300); await EERSTEHAND.toon(); }],
    speler: ['De kaart van een speler: alle vier', async L => { toon(L.basis()); for (const p of [3, 1, 2, 0]) { UITLEG.tik('speler', p); await wacht(2200); } UITLEG.weg(); }],
    winnaar: ['Het scherm van de winnaar', L => toon(L.basis(), N => { N.einde = { p: 2, hoe: 'zegels' }; })],
    terugblik: ['De terugblik: een heel potje als oorlog', () => new Promise(klaar => {   // vier computers spelen eerst een potje uit
      const N = nieuwePol(nieuwSpel({ mens: [], zaad: 4242 })), L = OORLOGSLOG.nieuw(), was = OORLOGSLOG.nu; while (!N.einde) { zet2(N, bedenk(N)); OORLOGSLOG.noteer(L, N); }
      toon(N); WINNAAR.weg(); OORLOGSLOG.nu = L; TERUGBLIK.speel(() => { WINNAAR.weg(); klaar(); }).then(() => { OORLOGSLOG.nu = was; });
    })],
    titel: ['Het beginscherm', () => { begin(); TITEL.toon(); }],
    verder: ['De kaart Verder: van het beginscherm terug in je potje', async L => { const N = L.basis(); begin(); TITEL.toon(); await wacht(1500); await TITEL.verder({ S: N, scherm: 0 }); while (!document.getElementById('begin').hidden) await wacht(200); await wacht(2500); }],
    wie: ['Van het beginscherm naar Wie ben jij: het land kantelt, de kaarten worden gedeeld', () => { begin(); keuze.mens = []; toonBegin(); TITEL.toon(); setTimeout(TITEL.kies, 900); }],
    wieterug: ['Van Wie ben jij terug naar het beginscherm', () => { begin(); keuze.mens = []; toonBegin(); TITEL.weg(); LANDSCHAP.zet('over'); MENU.toon(); setTimeout(MENU.terug, 700); }],
    tenstrijde: ['Ten strijde: van Wie ben jij door de wolken naar het bord', async () => {
      begin(); keuze.mens = [0]; toonBegin(); TITEL.weg(); LANDSCHAP.zet('over'); MENU.toon(); await wacht(700);
      document.getElementById('start').click(); while (!document.getElementById('begin').hidden) await wacht(200); await wacht(3000);
      clearTimeout(klok); REGIE.stop();
    }],
    beeld: ['De knop Beeld: schakelaars voor een rustiger bord', async L => { toon(L.basis()); await wacht(300); BORDBLAD.open(); }],
    toetsen: ['De lijst met toetsen voor je laptop', () => { TOETSEN.toon(); }],
    menu: ['Het menu op de sterrenhemel: af en toe fonkelt er een ster', () => { MENUBLAD.open(); }],
    logboek: ['Het logboek in plaatjes', () => { LOGBOEK.open(); }],
    deal: ['Een deal maken: de ontmoeting', L => { toon(L.basis()); DEALS.begin(); }],
    dealkreeg: ['Een ander stelt jou een deal voor', L => { const N = L.basis(), v = (dealIdeeen(N, 1, 0, 1)[0] || { v: { van: 1, naar: 0, geef: [{ k: 'vrede' }], vraag: [{ k: 'later' }], tot: N.rd + 1 } }).v; N.pol.wacht = { rij: [], nu: { t: 'deal', ...v }, fase: 0 }; toon(N); DEALS.aanbod(); }],
    dealdreig: ['Een ander dreigt', L => { const N = L.basis(); N.pol.wacht = { rij: [], nu: { t: 'dreig', van: 2, naar: 0, geef: [], vraag: [{ k: 'later' }], straf: N.o.indexOf(0), met: 'aanval', tot: N.rd + 1 }, fase: 0 }; toon(N); DEALS.aanbod(); }],
    laatste: ['De laatste ronde begint', async L => { const O = L.basis(), N = L.basis(); O.rd = REGELS.rondes - 1; N.rd = REGELS.rondes; toon(O); await L.stap(O, N); }],
    uren: ['Van ochtend tot nacht: elke ronde een ander uur', async L => { toon(L.basis(), N => { N.rd = 0; }); for (let r = 1; r <= 7; r++) { if (NACHT.RONDE[r] === NACHT.RONDE[r - 1]) continue; S.rd = r; teken(); await wacht(5200); } }],
    nachtgevecht: ['Een heel gevecht in de nacht', async L => {
      const V = LAB.VOORBEELD, nacht = () => { const B = L.basis(); B.rd = 7; return B; }; toon(nacht()); await wacht(3500);
      const doe = async ([O, N]) => { O.rd = N.rd = 7; await L.stap(O, N); }; await L.stap(nacht(), V.aanval(nacht())); for (const n of ['worp', 'doden', 'verover']) await doe(V[n](nacht()));
    }],
    dieren: ['De dieren op het bord: een voor een', async L => { toon(L.basis()); for (let i = 0; i < DIEREN.LIJST.length; i++) { const t = DIEREN.doe(i); if (t) await t.then(); await wacht(400); } }],
    vogels: ['De vogels die af en toe overvliegen: een voor een', async L => { toon(L.basis()); for (const n in VOGELS.SOORT) { const t = VOGELS.vlieg(n); if (t) await t.then(); await wacht(400); } }],
    dealander: ['Een deal tussen twee anderen: alleen een melding', L => { const O = L.basis(), N = L.basis(); N.pol.praat.push({ nr: ++N.pol.nr, t: 'deal', van: 1, naar: 2, ja: true, geef: [], vraag: [] }); return L.stap(O, N); }],
    sein: ['Seinen als iemand bijna wint', L => { toon(L.basis(), N => { openZ(N).slice(0, 3).forEach(k => { N.h[k] = 1; }); }); SEINEN.open(); }],
    manakeus: ['Mana bijbetalen: twee kaarten', L => { toon(L.basis(), N => { N.mana[0] = 9; }); const c = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].sort(() => Math.random() - .5).find(c => { if (!KAART[c]) return false; if (!S.hand[0].includes(c)) S.hand[0].push(c); return MANAKEUS.wil(c); }); if (c) MANAKEUS.speel(c); }],
    kaartkeus: ['Een kaart kiezen (De Magiër)', L => toon(L.basis(), N => { N.vraag = { t: 'kiesKaart', p: 0, wat: 'sterk', n: 1 }; })],
    speelkaart: ['Een speelkaart van dichtbij: de tekening leeft', L => { toon(L.basis()); KAARTBLAD.open(); const l = document.querySelectorAll('#kaartblad [data-c]'); l[Math.random() * l.length | 0].click(); }],
    rust: ['Legers in rust: alles wat ze uit zichzelf doen', async L => {
      toon(L.basis()); const velden = S.a.flatMap((n, f) => n > 1 ? [f] : []);
      for (const n of RUST.namen) { velden.sort(() => Math.random() - .5).some(f => RUST.doe(n, f)); await wacht(1800); }
    }],
    karakter: ['Poppetjes met karakter: alles achter elkaar', async L => {
      const veld = (g, o = {}) => T.map((t, f) => f).filter(f => f && T[f].t !== 'W' && g(f) && T[f].n.some(b => b && T[b].t !== 'W'))[o.k || 0], buur = f => T[f].n.filter(b => b && T[b].t !== 'W').sort((a, b) => Math.abs(WERELD.legerPlek(b)[0] - WERELD.legerPlek(f)[0]) - Math.abs(WERELD.legerPlek(a)[0] - WERELD.legerPlek(f)[0]))[0];
      const stad = veld(f => (WERELD_VELD[f].sl || []).length), schuur = veld(f => STAAN.GEBOUW.some(g => g.soort === 'hoeve' && g.f === f));
      for (const [n, f, a, b] of [['klimmen', stad, 3], ['slapen', schuur, 3], ['praatje', schuur, 3], ['domino', schuur, 4], ['trillen', schuur, 1, 6], ['ongeduld', schuur, 3], ['afscheid', schuur, 1, 3], ['buigen', schuur, 3, 3], ['ruzie', schuur, 3, 3]]) {
        const q = buur(f); toon(L.basis(), N => { N.o[f] = 0; N.a[f] = a; N.o[q] = 1; N.a[q] = b || 2; N.c[f] = n === 'klimmen' ? ['vest'] : []; if (n === 'afscheid') N.o[q] = 0; });
        const [A, B] = [WERELD.legerPlek(f), WERELD.legerPlek(q)]; BORD.cam((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 20, 2.4, .5); await wacht(700); POPPEN.doe(n, f, b ? q : undefined); do await wacht(200); while (POPPEN.bezig);
      }
      BORD.camUit(.6);
    }],
  };
})();
