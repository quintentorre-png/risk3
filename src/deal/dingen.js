/* DEALDING · waar je uit kiest in een deal, hoe dat eruitziet en hoe het heet. Leest de stand, verandert hem niet.
   Geen losse symbolen en geen hand met een wolkje (Q, 28-12 21:28 en 21:47 UTC), maar wat er al in het spel zit: legers zijn de ruiter van wie ze stuurt, vrede is een poppetje dat voor het andere buigt op het stuk land waar het om gaat, een aanval is het doelwit dat omvalt,
   dreigen is de ruiter van wie dreigt. */
const DEALDING = (() => {
  let nr = 0; const vak = {};
  /* het gebied zelf, uitgeknipt uit het bord */
  const land = f => { if (!vak[f]) { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.innerHTML = `<path d="${T[f].d}"/>`; v.style.cssText = 'position:absolute;visibility:hidden'; document.body.append(v); const b = v.firstChild.getBBox(); v.remove(); vak[f] = [b.x - 7, b.y - 7, b.width + 14, b.height + 14].join(' '); }
    const n = 'dl-land' + ++nr; return `<svg class="land" viewBox="${vak[f]}" aria-hidden="true"><defs><clipPath id="${n}"><path d="${T[f].d}"/></clipPath></defs><path d="${T[f].d}" fill="#fbf5e6" stroke="#fbf5e6" stroke-width="13" stroke-linejoin="round"/><g clip-path="url(#${n})">${OBEELD.BORD0}</g><path d="${T[f].d}" fill="none" stroke="#18121e" stroke-width="3"/></svg>`; };
  /* zoveel legers geeft De Genade van p */
  const aantal = p => plus(S, p, 5) ? 5 : 3;
  const kaart = id => id === 'dreigO';
  /* id zoals in WR.LA; van geeft het aan naar; q = wie er aangevallen wordt, f = waar */
  const beeld = (id, { van, naar, q, f }) => {
    const p = (w, k, s = 'leger') => `<img class="${k}" src="assets/gevecht/${s}${w}.webp" alt="">`, l = van === WR.ik, k = b => `<i class="d2"><img src="assets/kaart/${b}.webp" alt=""></i>`;
    if (id === 'dreigO') return k('bom');
    if (id === 'aanval') return `<i class="d3">${p(q, 'valt')}</i>`;
    if (id === 'dreigA') return `<i class="d3">${p(van, 'rijdt', 'ruiter')}</i>`;
    if (id === 'legers') return `<i class="d3 op">${f === undefined ? '' : land(f)}${p(naar, 'a')}<u class="erbij">+${aantal(van)}</u></i>`;
    return `<i class="d3${f === undefined ? '' : ' op'}">${f === undefined ? '' : land(f)}${p(l ? van : naar, 'a' + (l ? ' buigt' : ''))}${p(l ? naar : van, 'b' + (l ? '' : ' buigt'))}</i>`;
  };

  /* ---------- waar je uit kiest ---------- */
  /* de tegels van een kant: hem = wat jij aan q geeft, mij = wat q jou geeft */
  const tegels = (D, kant, q, beurt) => { const ik = WR.ik, l = [{ id: 'vrede', t: 'Vrede' }, ...(kant === 'hem' && D.van === undefined && !WR.magNiet(D, 'legers', 'hem', beurt) && van(S, q).length ? [{ id: 'legers', t: 'Legers', hoor: `Legers met De Genade` }] : []), ...[0, 1, 2, 3].filter(r => r !== q && r !== ik).map(r => ({ id: 'aanval', q: r, t: 'Val aan', hoor: `Val ${PN[r]} aan` }))]; return l; };
  const ligt = (D, kant, x) => D[kant].findIndex(t => t.k === x.id && (x.q === undefined || t.q === x.q));

  /* ---------- waar een deal mee begint ---------- */
  /* de plek waar een vrede het meest zegt: waar de gever de ontvanger het hardst bedreigt */
  const zinplek = (van, naar) => { const d = druk(S, blind(S, WR.ik), naar, van); return d && d.f; };
  const vrede = (van, naar) => { const f = zinplek(van, naar); return f === undefined ? { k: 'vrede' } : { k: 'vrede', f }; };
  let sleutel = '', onthoud = {};
  /* iets waar q waarschijnlijk ja op zegt */
  const idee = q => { const s = [S.beurt, S.rd, S.log.length, WR.ik].join(); if (s !== sleutel) { sleutel = s; onthoud = {}; }
    if (!onthoud[q]) { let l = []; try { l = dealIdeeen(S, WR.ik, q, 1); } catch (e) { /* geen idee is ook goed */ } onthoud[q] = l[0] ? { ...l[0].v, kans: l[0].kans } : { geef: [vrede(WR.ik, q)], vraag: [vrede(q, WR.ik)], kans: '' }; }
    const v = onthoud[q], tok = (x, n) => x.map((t, i) => ({ ...t, nr: n + i })); return { kans: v.kans, hem: tok(v.geef, 700), mij: tok(v.vraag, 750) }; };

  /* ---------- in woorden ---------- */
  const naam1 = t => t.k === 'vrede' ? t.f === undefined ? 'Overal vrede' : `Vrede bij ${naam(t.f)}` : t.k === 'legers' ? `Nu ${aantal(S.vraag && S.vraag.p >= 0 ? S.vraag.p : WR.ik)} legers in ${naam(t.f)}` : t.k === 'aanval' ? `Een aanval op ${PN[t.q]}` : inWoorden(t);
  const klein = t => t[0].toLowerCase() + t.slice(1), woorden = l => l.map((t, i) => i ? klein(naam1(t)) : naam1(t)).join(' en ');
  return { beeld, kaart, tegels, ligt, zinplek, idee, naam1, klein, woorden };
})();
