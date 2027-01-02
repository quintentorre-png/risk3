/* UITLEGKAART · het kaartje met uitleg bij een gebied, een zegel of een speler (Q koos 27-12 23:52 UTC ontwerp 1, Kaartje).
   Een kleine tarotkaart die naast het ding valt waar hij over gaat: een plaatje, de naam, een balk in de kleur van de eigenaar
   en korte regels. Hier staat alleen wat erop komt en waar hij ligt; wanneer hij komt en gaat regelt uitleg.js. */
const UITLEGKAART = (() => {
  const $$ = i => document.getElementById(i), hoofdletter = s => s[0].toUpperCase() + s.slice(1), klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const svg = b => `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true">${b}</svg>`, foto = (n, k = '') => `<img class="ic ${k}" src="assets/${n}.webp" alt="">`;
  const STER = 'M20 7L27.6 30.5L7.6 16H32.4L12.4 30.5Z';
  const IC = {
    aanval: foto('sym/zwaarden'), boer: foto('stad/boerderij', 'groter'), vest: foto('stad/vesting', 'groter'), toren: foto('stad/schutterstoren', 'groter'), arcana: svg('<rect x="8" y="2.5" width="24" height="35" rx="3" fill="#e6eef6" stroke="#18121e" stroke-width="2.6"/><rect x="12" y="7" width="16" height="26" fill="#3f6fa3" stroke="#18121e" stroke-width="1.6"/>'), vuur: foto('mana/vlam'),
    berg: foto('sym/berg'),
    mijn: foto('sym/mijn'),
    plek: svg(`<circle cx="20" cy="20" r="16.5" fill="#f4ead0" stroke="#18121e" stroke-width="2.6"/><path d="${STER}" fill="none" stroke="#a3172a" stroke-width="1.7" stroke-linejoin="round"/>`),
    oordeel: foto('sym/oordeel'),
    zegel: svg(`<circle cx="20" cy="20" r="17" fill="#ffd23f" stroke="#18121e" stroke-width="2.6"/><path d="${STER}" fill="#a3172a"/>`),
    gebied: svg('<path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5Z" fill="#6f9a4a" stroke="#18121e" stroke-width="2.6" stroke-linejoin="round"/>'),
    upgrade: svg('<rect x="9" y="3" width="22" height="34" rx="3" fill="#16243f" stroke="#18121e" stroke-width="2.6"/><path d="M20 10L27 20H23V29H17V20H13Z" fill="#ffd23f"/>'),
  };
  const kleur = p => p >= 0 ? `--k:${PC[p]};--t:${PT[p]}` : '--k:#d8cbb4;--t:#18121e', regels = l => `<ul>${l.map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join('')}</ul>`;
  const vel = (prent, kop, balk, stijl, rest) => `<div class="kaartje"><div class="kader">${prent}<h2>${kop}</h2><div class="u-wie" style="${stijl}">${balk}</div>${rest}</div></div>`;
  const meer = (n, e, m) => `${n} ${n === 1 ? e : m}`, keer = n => n > 1 ? ` (${n} keer)` : '';

  /* ---------- een gebied ---------- */
  /* het plaatje is een stukje van het bord zoals het nu is: dezelfde legers en steden, en het loopt vanzelf mee */
  const prent = f => {
    const k = $$('kaart'), g = k.querySelector(`path[data-i="${f}"]`), zee = k.firstElementChild; if (!g || !zee) return '';
    const b = g.getBBox(), w = klem(Math.max(b.width, b.height * 250 / 158) * 1.02, 215, 330), h = w * 158 / 250;
    return `<svg class="prent" viewBox="${b.x + b.width / 2 - w / 2} ${b.y + b.height / 2 - h / 2} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${NACHT.plaat() || zee.outerHTML + '<use href="#w-bezit"/>'}<use href="#w-vlak"/><use href="#w-dyn"/></svg>`;
  };
  const oordeel = f => {
    const b = S.bom.find(b => b.f === f); return b ? [[IC.oordeel, 'Hier valt een oordeel, tenzij De Genade het wegstuurt']] : [];
  };
  const dingen = f => {
    const t = T[f].t, n = c => heeftGebouwd(S, f, c), vrij = plekken(S, f) - S.c[f].length, r = oordeel(f), land = isBoer(S, f), thuis = S.thuis.indexOf(f);
    if (thuis >= 0) r.push([IC.zegel, `Beginhoofdstad van ${PN[thuis]}. Alleen wie de zijne nog heeft kan winnen`]);
    if (hoofd(S, f)) r.push([IC.vest, f ? 'Verdedigt als een vesting' : 'Verdedigt als twee vestingen'], [IC.arcana, `+${manaVan(S, f)} minor arcana per ronde`]);
    if (t === 'D') r.push([IC.aanval, 'Aanval vanaf hier: je raakt 1 lager']);
    if (t === 'V') r.push([IC.vuur, `Loop je erin, dan verbrandt elk leger dat ${REGELS.vulkaanDood} of 6 gooit`]);
    if (land) r.push([IC.boer, `${land > 1 ? 'Dubbele boerderij' : 'Boerderij'}: +${leg1(land)} per ronde`]);
    if (n('boer')) r.push([IC.boer, `Barak${keer(n('boer'))}: +${leg1(n('boer'))} per ronde`]);
    if (t === 'W') r.push([IC.mijn, `Grenst aan de ${POORT.length - 1} andere mijnen`]);
    if (n('vest')) r.push([IC.vest, `Vesting${keer(n('vest'))}: de aanvaller gooit ${meer(n('vest'), 'steen', 'stenen')} minder, jij ${n('vest')} meer`]);
    if (n('toren')) r.push([IC.toren, `Schutterstoren${keer(n('toren'))}: je raakt ${n('toren')} lager als je vanuit hier aanvalt`]);
    for (const c of CONTRACT.alle(S)) if (c.f === f) r.push([foto('stuk/contract', 'groter'), `Contract van ${PN[c.p]}, goed voor ${CONTRACT.woord(c.k, c.n)}`]);
    if (vrij > 0) r.push([IC.plek, 'Hier mag je bouwen']);
    return r;
  };
  const veld = f => { const o = S.o[f], a = S.a[f], l = dingen(f);
    return vel(prent(f), hoofdletter(naam(f)), o >= 0 ? `${PN[o]}, ${leg1(a)}` : a ? meer(a, 'barbaar', 'barbaren') : 'Van niemand', o < 0 && a ? '--k:#3f8f4f;--t:#fff' : kleur(o), l.length ? regels(l) : ''); };

  /* ---------- een zegel ---------- */
  const zegelBeeld = b => `<div class="beeld velours"><img src="${b}" alt=""></div>`;
  const zegelVel = k => {
    const z = zegel(S, k), wie = STOELEN.filter(p => S.gehaald[p].includes(k)), h = wie.length === 1 ? wie[0] : -1;
    /* wie heeft er nu hoeveel van; wie hem al haalde is rood */
    const stand = z[2] === 1 ? '' : `<div class="stand">${STOELEN.map(p => `<span class="${wie.includes(p) ? 'top' : ''}" style="${kleur(p)}" role="img" aria-label="${PN[p]} ${z[3](p)}">${z[3](p)}</span>`).join('')}</div>`;
    return vel(zegelBeeld(SCHETSLAAG.zegelUrl(k)), z[0], wie.length ? `Gehaald door ${wie.map(p => PN[p]).join(', ')}` : `${puntTekst(z[5])}, voor wie het lukt`, kleur(h), `<p class="u-zin">${z[1]}${MISSIE[k].ronde ? '' : ''}</p>${stand}`);
  };

  /* ---------- een speler, alleen op de oude telefoonindeling; anders is het SPELERKAART ---------- */
  const speler = p => {
    const l = van(S, p), n = puntTekst(punten(S, p)), deals = document.body.classList.contains('half') && !$$('deals').hidden ? `<div class="deals">${$$('deals').innerHTML}</div>` : '';
    return vel(`<div class="beeld velours"><img class="stuk" src="assets/stuk/ruiter${p}.webp" alt=""></div>`, PN[p], S.pas[p] && S.rd ? 'Heeft gepast' : meer(l.reduce((x, f) => x + S.a[f], 0), 'leger', 'legers'), kleur(p), regels([
      ...(factieVan(S, p) ? [[IC.upgrade, factieVan(S, p).naam]] : []), ...(isPact(S, p) ? [[foto('stuk/contract'), 'Een contract geeft nu ' + PACTSOORT.map((_, k) => CONTRACT.woord(k, CONTRACT.loon(p, k))).join(', ')]] : []), [IC.zegel, n], [IC.gebied, meer(l.length, 'gebied', 'gebieden')], [IC.arcana, `+${manaPlus(S, p)} minor arcana per ronde`], [IC.boer, `+${meer(legerPlus(S, p), 'leger', 'legers')} per ronde`],
      ...(S.up[p].length ? [[IC.upgrade, S.up[p].map(c => naamVan(S, p, c)).join(', ')]] : [])]) + deals);
  };
  const html = d => d.soort === 'veld' ? veld(d.wat) : d.soort === 'speler' ? (SPELERKAART.past() ? SPELERKAART.html(d.wat) : speler(d.wat)) : zegelVel(d.wat);

  /* ---------- waar hij ligt ---------- */
  const doel = d => {
    if (d.soort === 'veld') return document.querySelector(`#kaart path[data-i="${d.wat}"]`);
    if (d.soort === 'speler') return document.querySelector(`.z-speler[data-p="${d.wat}"]`);
    const i = S.zs.indexOf(d.wat); return $$('w-zegel-' + i);
  };
  /* een zegel op een groot scherm: de kaart op zijn kant, in het midden onder de zegelbalk (st-kaartje, goedgekeurd door Q 28-12 19:34 UTC) */
  const balk = () => { const e = $$('kr-tablet'), r = e && e.getBoundingClientRect(); return r && r.width ? r : null; };
  const lig = d => d.soort === 'zegel' && innerWidth >= 700 && !document.body.classList.contains('half') && !document.body.classList.contains('telefoon') && !!balk();
  const onderBalk = el => { const r = balk(); el.style.setProperty('--u', Math.max(.62, Math.min(innerHeight / 900, innerWidth / 1600) * 1.05).toFixed(3)); el.style.left = klem((r.left + r.right - el.offsetWidth) / 2, 8, innerWidth - el.offsetWidth - 8) + 'px'; el.style.top = r.bottom + 6 + 'px'; };
  const leg = (el, d) => {
    if (lig(d)) { onderBalk(el); return; }
    if (d.soort === 'speler' && SPELERKAART.past()) { SPELERKAART.leg(el, d.wat); return; }
    const B = innerWidth, H = innerHeight, half = document.body.classList.contains('half'), maat = u => el.style.setProperty('--u', u.toFixed(3)), past = u => { maat(u); const h = el.offsetHeight; if (h > H - 16) maat(u * (H - 16) / h); };
    if (half) { /* telefoon: over de kaarten, zodat het bord vrij blijft. Op zijn kant is dat rechts, anders onderaan */
      const ligt = B > H, vak = ligt ? Math.min(B * .42, Math.max(250, H * .65)) : B; past(Math.min(1, (vak - 16) / 272));
      el.style.left = B - vak / 2 - el.offsetWidth / 2 + 'px'; el.style.top = (ligt ? (H - el.offsetHeight) / 2 : H - el.offsetHeight - 10) + 'px'; return;
    }
    const s = H / 900; past(klem(.75, s, s * 1.35));
    const e = doel(d), r = e ? e.getBoundingClientRect() : { left: B / 2, right: B / 2, top: H / 2, bottom: H / 2 }, perk = $$('z-perkament'), eind = d.soort === 'veld' && perk ? perk.getBoundingClientRect().left : B, w = el.offsetWidth, h = el.offsetHeight, lucht = 18 * s;
    const rechts = r.right + lucht + w < eind - 6;
    el.style.left = klem(rechts ? r.right + lucht : r.left - lucht - w, 8, B - w - 8) + 'px'; el.style.top = klem((r.top + r.bottom) / 2 - h / 2, 8, H - h - 8) + 'px';
  };
  return { html, leg, lig };
})();
