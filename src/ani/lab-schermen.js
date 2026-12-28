/* LAB · de schermen en vaste animaties die niet uit één gebeurtenis komen (Q, 28-12 14:17: alles op één plek).
   Elke regel: naam: [titel, doe]. `doe(L)` zet de stand klaar en opent of speelt het; L is het lab zelf
   (L.basis() geeft een verse kopie van de labstand, L.stap(O, N, v, a) speelt één gebeurtenis zonder terug te zetten).
   Geeft doe een belofte terug, dan is het klaar als die afloopt; anders blijft het scherm open tot je iets anders kiest.
   Een nieuw scherm of een nieuwe vaste animatie? Zet hier een regel bij. */
const LABSCHERMEN = (() => {
  const wacht = ms => new Promise(k => setTimeout(k, ms));
  const toon = (N, extra) => { S = N; ui = {}; if (extra) extra(N); teken(); };
  const begin = () => { document.getElementById('spel').hidden = true; document.getElementById('begin').hidden = false; };
  return {
    gevecht: ['Een heel gevecht achter elkaar', async L => {
      const V = LAB.VOORBEELD, B = L.basis();
      await L.stap(B, V.aanval(B)); for (const n of ['worp', 'doden', 'verover']) { const [O, N] = V[n](L.basis()); await L.stap(O, N); }
    }],
    hand: ['Je hand wordt gedeeld', async L => { toon(L.basis(), N => { N.hand[0] = []; }); await wacht(300); toon(L.basis()); await wacht(1600); }],
    winnaar: ['Het scherm van de winnaar', L => toon(L.basis(), N => { N.einde = { p: 2, hoe: 'zegels' }; })],
    terugblik: ['Terugblik: het potje in tien tellen', async () => { TERUGBLIK.speel(); await wacht(11000); TERUGBLIK.stop(); }],
    titel: ['Het beginscherm', () => { begin(); TITEL.toon(); }],
    wie: ['Van het beginscherm naar Wie ben jij: het land kantelt, de kaarten worden gedeeld', () => { begin(); keuze.mens = []; toonBegin(); TITEL.toon(); setTimeout(TITEL.kies, 900); }],
    wieterug: ['Van Wie ben jij terug naar het beginscherm', () => { begin(); keuze.mens = []; toonBegin(); TITEL.weg(); LANDSCHAP.zet('over'); MENU.toon(); setTimeout(MENU.terug, 700); }],
    tenstrijde: ['Ten strijde: van Wie ben jij door de wolken naar het bord', async () => {
      begin(); keuze.mens = [0]; toonBegin(); TITEL.weg(); LANDSCHAP.zet('over'); MENU.toon(); await wacht(700);
      document.getElementById('start').click(); while (!document.getElementById('begin').hidden) await wacht(200); await wacht(3000);
      clearTimeout(klok); REGIE.stop();
    }],
    menu: ['Het menu', () => { MENUBLAD.open(); }],
    logboek: ['Het logboek in plaatjes', () => { LOGBOEK.open(); }],
    deal: ['Deal maken: de weegschaal', L => { toon(L.basis()); DEALS.begin(); }],
    sein: ['Seinen als iemand bijna wint', L => { toon(L.basis(), N => { openZ(N).slice(0, 3).forEach(k => { N.h[k] = 1; }); }); SEINEN.open(); }],
    manakeus: ['Mana bijbetalen: twee kaarten', L => { toon(L.basis(), N => { N.mana[0] = 9; }); const c = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].sort(() => Math.random() - .5).find(c => { if (!KAART[c]) return false; if (!S.hand[0].includes(c)) S.hand[0].push(c); return MANAKEUS.wil(c); }); if (c) MANAKEUS.speel(c); }],
    kaartkeus: ['Een kaart kiezen (De Magiër)', L => toon(L.basis(), N => { N.vraag = { t: 'kiesKaart', p: 0, wat: 'sterk', n: 1 }; })],
    speelkaart: ['Een speelkaart van dichtbij: de tekening leeft', L => { toon(L.basis()); KAARTBLAD.open(); const l = document.querySelectorAll('#kaartblad [data-c]'); l[Math.random() * l.length | 0].click(); }],
    rust: ['Legers in rust: alles wat ze uit zichzelf doen', async L => {
      toon(L.basis()); const velden = S.a.flatMap((n, f) => n > 1 ? [f] : []);
      for (const n of RUST.namen) { velden.sort(() => Math.random() - .5).some(f => RUST.doe(n, f)); await wacht(1800); }
    }],
  };
})();
