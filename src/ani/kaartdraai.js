/* KAARTDRAAI · een kaart omdraaien, van zijn rug naar de bewegende voorkant (Q, 28-12 21:06 en 22:25 UTC)
   Eerst werd de voorkant pas gemaakt op het moment dat de kaart op zijn kant stond. De browser moest hem dan nog ophalen en uitpakken,
   dus zag je even niets of een half geladen kaart. Nu liggen beide kanten er vanaf het begin: de voorkant onder, de rug erbovenop.
     rug(p)             de rug van speler p, om over een voorkant heen te leggen
     klaar(e, kaarten)  een belofte: alle beelden in e zijn uitgepakt en de bewegende tekeningen staan klaar. true = gelukt, false = het duurde langer dan max
     om(tl, k, t, na, o)  draait k op tijdstip t. k is het blok waar de voorkant en de rug (.kd-rug) in liggen. o.naar = het adres van de voorkant als
                        die niet gewoon een img is, o.van = het adres van de kant die eerst boven ligt als er geen rug op ligt, o.duur = hoelang,
                        o.wijze = hoe (zie kaartvel.js), o.svg = de rug is een tekening van SC.kaartSvg
     rand               de zijkanten van het karton, voor kaarten die de browser zelf draait (portret, beginscherm, "Wie ben jij?"): zie .kt-rand in speelkaarten.css
     ring               hetzelfde voor iets ronds: de zegels
   Q, 29-12 00:58: de kaart was halverwege nog steeds even weg, want een plat vlak op zijn kant is niets. Nu is hij van karton (kaartvel.js).
   Alleen zonder videokaart draait hij nog op de oude, platte manier. */
const KAARTDRAAI = (() => {
  const OP = .24, NEER = .34, DUUR = .72;
  const rug = p => `<span class="kd-rug"><img src="${SC.rugPad(p)}" alt="" decoding="sync" draggable="false"></span>`;
  const rand = '<i class="kt-rand"></i><i class="kt-rand r"></i>';
  const ring = Array.from({ length: 36 }, (_, i) => `<i class="kt-ring" style="--a:${i * 10}deg"></i>`).join('');
  const even = () => new Promise(k => setTimeout(k, 0));
  const klaar = (e, kaarten, max = 9000) => {
    const beelden = [...e.querySelectorAll('img')].map(i => i.decode().catch(() => {})); beelden.push(KAARTVEL.laad(...new Set([...e.querySelectorAll('.kd-rug img,.lk-kaart>img,.hk .ani-k image')].map(i => i.getAttribute('src') || i.getAttribute('href')))));
    KIJKDOOS.laad([...new Set(kaarten)].map(c => 'kaart-' + NR[c]));
    /* één tegelijk, anders stokt het beeld terwijl ze naar de videokaart gaan */
    const dozen = (async () => { for (const c of new Set(kaarten)) await KIJKDOOS.warm('kaart-' + NR[c], even); })().catch(f => console.warn('kaartdraai', f));
    return Promise.race([Promise.all([...beelden, dozen]).then(() => true), new Promise(k => setTimeout(k, max, false))]);
  };
  /* zonder videokaart, of als een kant er nog niet is: plat omdraaien */
  const plat = (k, open) => gsap.timeline().set(k, { transformPerspective: 1100 }).to(k, { rotationY: 90, scale: 1.06, duration: OP, ease: 'power2.in' }).call(open)
    .set(k, { rotationY: -90 }).to(k, { rotationY: 0, scale: 1, duration: NEER, ease: 'power2.out', clearProps: 'transform' });
  const om = (tl, k, t, na, o = {}) => {
    const r = k.querySelector('.kd-rug'), src = e => e && (e.getAttribute('src') || e.getAttribute('href')), van = o.van || src(r && r.querySelector('img,image')), duur = o.duur || DUUR, naar = o.naar || src(k.querySelector('.lk-kaart>img'));
    let v = null; const w = { p: 0 }, open = () => { if (r) r.remove(); delete k.dataset.rust; KIJKDOOS.wek(); if (v) { v.klaar(); v = null; } };
    return tl.call(() => { v = van && naar && KAARTVEL.vel(k, van, naar, o.wijze, o.svg); if (!v) plat(k, open); }, null, t)
      .to(w, { p: 1, duration: duur, ease: 'none', onUpdate: () => { if (v) v.zet(w.p); } }, t + .001).call(() => { if (na) na(); }, null, t + duur * .5).call(() => { if (v) open(); }, null, t + duur + .002);
  };
  return { rug, rand, ring, klaar, om, duur: DUUR };
})();
