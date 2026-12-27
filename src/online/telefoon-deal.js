/* TELEFOON, DE DEAL · een deal sluiten in een paar tikken: met wie, wat geef jij, wat geeft de ander.
   Het gewone paneel (paneelMaak in praat.js) blijft de enige plek die weet wat er kan. Dit bestand leest de knoppen die daar
   staan, tekent ze groot en drukt ze in. Komt er in praat.js een teken bij, dan staat het hier dus vanzelf ook. */
const TDEAL = (() => {
  const el = id => document.getElementById('k-' + id), knop = (id, t, k = '', doe) => ({ id, t, k, uit: !doe && el(id) ? el(id).disabled : false, doe: doe || (() => { const b = el(id); if (b) b.click(); }) });
  const tik = (id, h, aan, klas = '') => `<button type="button" data-t="${id}" class="${klas}" aria-pressed="${!!aan}">${h}</button>`;
  /* korte, duidelijke woorden; een teken dat hier niet staat houdt zijn eigen tekst */
  const woord = (k, aan, eigen) => k === 'o' ? 'Nergens aanvallen' : k === 'h' ? (aan ? eigen : 'Eén gebied met rust') : /^a\d$/.test(k) ? `${PN[k[1]]} aanvallen` : eigen;
  const tegels = (kant, stil) => [...document.querySelectorAll(`#paneel .tk[id^="k-${kant}"]`)].filter(b => !b.disabled || b.getAttribute('aria-pressed') === 'true').map(b => { const id = b.id.slice(2), aan = b.getAttribute('aria-pressed') === 'true'; stil.push(knop(id, '')); return tik(id, (b.querySelector('svg') || {}).outerHTML + ([...b.querySelectorAll(':scope > i')].map(i => i.outerHTML).join('')) + `<small>${woord(id.slice(1), aan, b.querySelector('small') ? b.querySelector('small').textContent : '')}</small>`, aan, 'd-tegel'); }).join('');
  const zijde = v => `<div class="t-deal"><div><p><b>${PN[v.van]} geeft</b></p><div class="t-tegels">${v.geef.map(tegel).join('') || '<span class="tg leeg">niets</span>'}</div><p>${v.geef.map(inWoorden).join(' en ')}</p></div><em>⇅</em><div><p><b>${PN[v.naar]} geeft</b></p><div class="t-tegels">${v.vraag.map(tegel).join('') || '<span class="tg leeg">niets</span>'}</div><p>${v.vraag.map(inWoorden).join(' en ')}</p></div></div>`;
  const wie = (l, stil) => `<div class="t-wie">${l.map(q => { stil.push(knop('q' + q, '')); return `<button type="button" data-t="q${q}" style="${OBEELD.vak(q)}">${OBEELD.stuk(q)}<b>${PN[q]}</b></button>`; }).join('')}</div>`;

  const nu = () => { const P = ui.praat, stil = [], ander = [0, 1, 2, 3].filter(q => q !== scherm), op = S.pol.gevraagd && S.pol.gevraagd.b === S.beurt ? S.pol.gevraagd.n : 0;
    if (P.uitslag) { const { v, o } = P.uitslag; return { kop: `${PN[v.naar]} zegt ${o.ja ? 'ja' : o.tegen ? 'niet zo, maar…' : 'nee'}`, html: zijde(o.tegen || v) + (o.ja || o.tegen ? '' : redenen(o, 2)), knoppen: o.tegen && !P.klaar ? [knop('ok', 'Goed', 'reus'), knop('nee', 'Nee')] : [knop('nee', o.ja ? 'Verder' : 'Iets anders', 'reus')] }; }
    if (P.soort === 'sein') { const l = [...document.querySelectorAll('#paneel .tegels .tk')].map(b => { const id = b.id.slice(2); stil.push(knop(id, '')); return tik(id, b.innerHTML, false, 'd-tegel'); }).join(''); return { kop: 'Een sein', sub: 'Waarschuw de anderen', html: l ? `<div class="d-rij">${l}</div>` : '<p class="t-zin">Seinen kan één keer per ronde, en alleen als er iemand bijna wint.</p>', stil }; }
    if (P.naar === undefined) return P.bond ? { kop: 'Wie krijgt een kaart?', sub: 'Daarna kun je er iets voor vragen', html: wie(ander, stil), stil } : { kop: P.soort === 'dreig' ? 'Wie bedreig je?' : 'Met wie een deal?', html: wie(ander, stil), stil, knoppen: P.soort === 'deal' ? [knop('tdreig', 'Dreigen'), knop('tsein', 'Seinen')] : [] };
    const q = P.naar, dreig = P.soort === 'dreig', sterk = el('straf'), vol = P.vraag.length + P.geef.length > 0;
    if (dreig) stil.push(knop('straf', '')); if (el('lg')) stil.push(knop('lg', ''));
    const html = `<div class="d-vel">${dreig ? `<h4>Anders pak ik</h4>${tik('straf', ic('dreig') + `<small>${P.straf === undefined ? 'Kies een gebied' : naam(P.straf)}</small>`, P.straf !== undefined, 'd-tegel d-breed')}` : `<h4>Jij geeft</h4><div class="d-rij">${tegels('g', stil)}</div>`}<h4>${PN[q]} ${dreig ? 'moet' : 'geeft'}</h4><div class="d-rij">${tegels('v', stil)}</div>${el('lg') ? tik('lg', el('lg').textContent, false, 'd-duur') : ''}</div>`;
    if (P.bond) return { kop: `${PN[q]} krijgt een kaart`, sub: op >= 3 ? 'Je vroeg al 3 keer iets' : 'Wat wil je ervoor terug?', html, stil, knoppen: [knop('stuur', 'Voorstellen', 'reus'), knop('zonder', 'Geef zonder deal', '', el('zonder') ? undefined : () => zeg({ q }))] };
    return { kop: dreig ? `Dreig ${PN[q]}` : `Deal met ${PN[q]}`, sub: op >= 3 ? 'Je vroeg al 3 keer iets' : vol ? '' : 'Tik aan wat jullie ruilen', html, stil, knoppen: [knop('stuur', op >= 3 ? 'Volgende beurt weer' : dreig ? 'Dreigen' : 'Voorstellen', 'reus')] }; };
  /* terug: eerst weer kiezen met wie, dan pas dicht */
  const terug = () => { const P = ui.praat; if (P.uitslag) return null;
    /* bij De Geliefden moet je iemand een kaart geven: je kunt wel een ander kiezen, maar niet weg */
    if (P.bond) return P.naar === undefined ? null : () => { delete P.naar; P.vraag = []; teken(); };
    if (P.naar !== undefined) return () => { ui.praat = { soort: P.soort, geef: [], vraag: [] }; teken(); }; if (P.soort !== 'deal') return () => { ui.praat = { soort: 'deal', geef: [], vraag: [] }; teken(); }; return () => { leeg(); teken(); }; };
  return { nu, terug };
})();
