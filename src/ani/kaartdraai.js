/* KAARTDRAAI · een kaart omdraaien, van zijn rug naar de bewegende voorkant (Q, 28-12 21:06 en 22:25 UTC)
   Eerst werd de voorkant pas gemaakt op het moment dat de kaart op zijn kant stond. De browser moest hem dan nog ophalen en uitpakken,
   dus zag je even niets of een half geladen kaart. Nu liggen beide kanten er vanaf het begin: de voorkant onder, de rug erbovenop.
     rug(p)             de rug van speler p, om over een voorkant heen te leggen
     klaar(e, kaarten)  een belofte: alle beelden in e zijn uitgepakt en de bewegende tekeningen staan klaar. true = gelukt, false = het duurde langer dan max
     om(tl, k, t, na)   draait k op tijdstip t: op zijn kant gaat de rug eraf. k is het blok waar de voorkant en de rug in liggen */
const KAARTDRAAI = (() => {
  const OP = .24, NEER = .34;
  const rug = p => `<span class="kd-rug"><img src="${SC.rugPad(p)}" alt="" decoding="sync" draggable="false"></span>`;
  const even = () => new Promise(k => setTimeout(k, 0));
  const klaar = (e, kaarten, max = 9000) => {
    const beelden = [...e.querySelectorAll('img')].map(i => i.decode().catch(() => {}));
    KIJKDOOS.laad([...new Set(kaarten)].map(c => 'kaart-' + NR[c]));
    /* één tegelijk, anders stokt het beeld terwijl ze naar de videokaart gaan */
    const dozen = (async () => { for (const c of new Set(kaarten)) await KIJKDOOS.warm('kaart-' + NR[c], even); })().catch(f => console.warn('kaartdraai', f));
    return Promise.race([Promise.all([...beelden, dozen]).then(() => true), new Promise(k => setTimeout(k, max, false))]);
  };
  const om = (tl, k, t, na) => {
    const r = k.querySelector('.kd-rug');
    tl.set(k, { transformPerspective: 1100 }, t).call(() => { delete k.dataset.rust; KIJKDOOS.wek(); }, null, t)
      .to(k, { rotationY: 90, scale: 1.06, duration: OP, ease: 'power2.in' }, t)
      .call(() => { if (r) r.remove(); if (na) na(); }, null, t + OP)
      .set(k, { rotationY: -90 }, t + OP)
      .to(k, { rotationY: 0, scale: 1, duration: NEER, ease: 'power2.out', clearProps: 'transform' }, t + OP + .001);
    return tl;
  };
  return { rug, klaar, om, duur: OP + NEER };
})();
