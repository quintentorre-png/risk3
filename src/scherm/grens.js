/* GRENS · elke lijn om een gebied ligt op de grond (Q, 28-12 17:37 UTC): achter legers en gebouwen, ook als je het gebied kiest, aanvalt of aanwijst.
   Dat geldt ook voor de gebouwen die in het bord zelf getekend zijn: de hooglaag (WERELD.HOOG) wordt hier een masker, dat de lijn weghaalt waar iets omhoog steekt.
   Het masker komt uit het beeld zelf, dus een nieuw getekend bord werkt vanzelf mee.
   achter(html)   zet svg achter de gebouwen; voeg het toe vóór de steden en legers
   maak(html)     een losse lijn op de kaart, voor een animatie: onder de legers, boven de verdonkering
   vast(id)       een eigen groep op diezelfde plek die blijft staan */
const GRENS = (() => {
  const NS = 'http://www.w3.org/2000/svg', MASK = 'mask="url(#w-masker)"';
  /* het masker staat in een eigen svg van niets groot, zodat elke kaart (bord, telefoon, deal) het kan gebruiken, ook als het bord zelf verborgen is */
  const zet = () => {
    if (document.getElementById('w-masker') || !document.body) return;
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;pointer-events:none';
    s.innerHTML = `<mask id="w-masker" maskUnits="userSpaceOnUse" x="-900" y="-500" width="4300" height="2300"><rect x="-900" y="-500" width="4300" height="2300" fill="#fff"/></mask>`; document.body.append(s);
    const h = document.createElementNS(NS, 'svg'); h.innerHTML = WERELD.HOOG; const e = h.firstChild, [b, H] = ['width', 'height'].map(k => +e.getAttribute(k)), im = new Image();
    im.onload = () => { const d = document.createElement('canvas'), x = d.getContext('2d'); d.width = Math.round(b * .8); d.height = Math.round(H * .8);
      /* zwart waar iets omhoog steekt, met een zachte rand zoals in het beeld */
      x.drawImage(im, 0, 0, d.width, d.height); x.globalCompositeOperation = 'source-in'; x.fillRect(0, 0, d.width, d.height);
      d.toBlob(z => { if (!z) return; const i = document.createElementNS(NS, 'image'); for (const [k, v] of [['href', URL.createObjectURL(z)], ['width', b], ['height', H], ['preserveAspectRatio', 'none']]) i.setAttribute(k, v); document.getElementById('w-masker').append(i); }); };
    im.src = e.getAttribute('href');
  };
  const achter = html => html ? `<g class="w-grens" ${MASK}>${html}</g>` : '';
  const vast = id => {
    const k = document.getElementById('kaart'), dyn = k && k.querySelector('#w-dyn'); if (!dyn) return null;
    let g = k.querySelector('#' + id); if (!g) { g = document.createElementNS(NS, 'g'); g.id = id; g.setAttribute('mask', 'url(#w-masker)'); g.setAttribute('pointer-events', 'none'); dyn.before(g); } return g; };
  const maak = html => { const l = vast('w-grensfx'); if (!l) return null; const g = document.createElementNS(NS, 'g'); g.innerHTML = html; l.append(g); return g; };
  const ruim = () => { const l = document.getElementById('w-grensfx'); if (l) l.replaceChildren(); };
  if (typeof addEventListener === 'function') addEventListener('load', zet);
  return { achter, vast, maak, ruim };
})();
