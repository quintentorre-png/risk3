/* UITLEGKAART · het kaartje met uitleg bij een gebied, een zegel of een speler (Q koos 27-12 23:52 UTC ontwerp 1, Kaartje).
   Een kleine tarotkaart die naast het ding valt waar hij over gaat: een plaatje, de naam, een balk in de kleur van de eigenaar
   en korte regels. Hier staat alleen wat erop komt en waar hij ligt; wanneer hij komt en gaat regelt uitleg.js. */
const UITLEGKAART = (() => {
  const $$ = i => document.getElementById(i), hoofdletter = s => s[0].toUpperCase() + s.slice(1), klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const svg = b => `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true">${b}</svg>`, foto = (n, k = '') => `<img class="ic ${k}" src="assets/${n}.webp" alt="">`;
  const STER = 'M20 7L27.6 30.5L7.6 16H32.4L12.4 30.5Z';
  const IC = {
    aanval: foto('deal/t-aanval'), boer: foto('stad/boerderij', 'groter'), vest: foto('stad/vesting', 'groter'), toren: foto('stad/schutterstoren', 'groter'), mana: foto('mana/druppel'),
    berg: svg('<path d="M2 35L14 9L20 20L26 5L38 35Z" fill="#7d86b5" stroke="#18121e" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 5L21.5 16L26 14L30 17Z" fill="#fff"/>'),
    mijn: svg('<path d="M3 36V20A17 16 0 0 1 37 20V36Z" fill="#8a7f86" stroke="#18121e" stroke-width="2.6"/><path d="M11 36V23A9 9 0 0 1 29 23V36Z" fill="#18121e"/>'),
    plek: svg(`<circle cx="20" cy="20" r="16.5" fill="#f4ead0" stroke="#18121e" stroke-width="2.6"/><path d="${STER}" fill="none" stroke="#a3172a" stroke-width="1.7" stroke-linejoin="round"/>`),
    oordeel: svg('<path d="M17 13H23V31L20 38L17 31Z" fill="#cdd3e6" stroke="#18121e" stroke-width="2"/><path d="M9 10H31V14H9Z" fill="#d9a63a" stroke="#18121e" stroke-width="2"/><path d="M18 1H22V10H18Z" fill="#a3172a" stroke="#18121e" stroke-width="2"/>'),
    pijl: svg('<path d="M3 15H22V6L38 20L22 34V25H3Z" fill="#d3202f" stroke="#18121e" stroke-width="2.6" stroke-linejoin="round"/>'),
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
    return `<svg class="prent" viewBox="${b.x + b.width / 2 - w / 2} ${b.y + b.height / 2 - h / 2} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${zee.outerHTML}<use href="#w-bezit"/><use href="#w-vlak"/><use href="#w-dyn"/></svg>`;
  };
  const oordeel = f => {
    const b = S.bom.find(b => b.f === f), o = S.o[f]; if (!b) return [];
    const gevolg = heeft(S, f, 'vest') ? `sterft de helft van de legers${hoofd(S, f) ? '' : ' en gaat 1 vesting kapot'}` : 'gaat hier alles kapot';
    return [[IC.oordeel, `Na ${o >= 0 && !S.pas[o] ? `de beurt van ${PN[o]}` : 'deze ronde'} ${gevolg}`], ...(b.zwaar && o !== b.p ? [[IC.mana, `${PN[b.p]} krijgt 1 mana per dood leger`]] : [])];
  };
  const dingen = f => {
    const t = T[f].t, n = c => S.c[f].filter(x => x === c).length, boer = n('boer') + (isBoer(S, f) ? 1 : 0), vest = n('vest'), toren = n('toren'), vrij = plekken(S, f) - S.c[f].length, r = oordeel(f);
    const nr = S.z.hs.indexOf(f); if (nr >= 0) r.push([IC.vest, `Dit is de ${nr ? 'derde' : 'tweede'} hoofdstad en telt als vesting`]); else if (f === 0) r.push([IC.vest, 'Telt als een vesting']);
    if (S.z.arend === f) r.push([IC.zegel, 'De adelaar is hier: wie dit gebied na de ronde heeft, heeft het zegel Eagle’s Flight']);
    if (t === 'D') r.push([IC.aanval, 'Aanval vanaf hier: 1 steen extra, en je raakt 1 lager']);
    if (t === 'M') r.push([IC.berg, 'Verdedigen: 1 steen extra, en de ander raakt 1 hoger']);
    if (boer) r.push([IC.boer, `+${meer(boer, 'leger', 'legers')} per ronde`]);
    if (hoofd(S, f) || DRIE.includes(f)) r.push([IC.mana, `+${hoofd(S, f) ? REGELS.hoofdMana : REGELS.bronMana} mana per ronde`]);
    if (t === 'W') r.push([IC.mijn, 'Grenst aan de andere drie mijnen']);
    if (vest) r.push([IC.vest, `Vesting${keer(vest)}: 1 steen extra, en de ander raakt 1 hoger`]);
    if (toren) r.push([IC.toren, `Toren${keer(toren)}: 1 steen extra, en je raakt 1 lager`]);
    if (S.pijl[f] !== undefined) r.push([IC.pijl, `Deze ronde schuift een oordeel door naar ${naam(S.pijl[f])}`]);
    if (vrij > 0) r.push([IC.plek, `Nog ${meer(vrij, 'bouwplek', 'bouwplekken')} vrij`]);
    return r;
  };
  const veld = f => { const o = S.o[f], a = S.a[f], l = dingen(f);
    return vel(prent(f), hoofdletter(naam(f)), o >= 0 ? `${PN[o]}, ${leg1(a)}` : a ? meer(a, 'barbaar', 'barbaren') : 'Van niemand', o < 0 && a ? '--k:#3f8f4f;--t:#fff' : kleur(o), l.length ? regels(l) : ''); };

  /* ---------- een zegel ---------- */
  const zegelBeeld = b => `<div class="beeld velours"><img src="${b}" alt=""></div>`;
  const zegelVel = k => {
    if (!openZ(S).includes(k)) return vel(zegelBeeld('assets/zegel/achter.webp'), 'Dicht zegel', 'Nog van niemand', kleur(-1), `<p class="u-zin">${+String(k).replace('dicht', '') < REGELS.startOpen ? 'Gaat open als iedereen zijn legers heeft neergezet.' : `Gaat open aan het begin van ronde ${zegelRonde(+String(k).replace('dicht', ''))}.`}</p>`);
    const z = zegel(S, k), h = S.h[k], zin = z[2] === 1 && k !== 'arend' ? z[1].split('. ')[0].replace(/\.?$/, '.') : z[1];
    const stand = z[2] === 1 ? '' : `<div class="stand">${[0, 1, 2, 3].map(p => `<span class="${p === h ? 'top' : ''}" style="${kleur(p)}" role="img" aria-label="${PN[p]} ${z[3](p)}">${z[3](p)}</span>`).join('')}</div>`;
    return vel(zegelBeeld(SCHETSLAAG.zegelUrl(k)), z[0].replace(/:.*/, ''), h < 0 ? 'Nog van niemand' : `Nu van ${PN[h]}`, kleur(h), `<p class="u-zin">${zin}</p>${stand}`);
  };

  /* ---------- een speler ---------- */
  const speler = p => {
    const l = van(S, p), n = aantalZegels(S, p), deals = document.body.classList.contains('half') && !$$('deals').hidden ? `<div class="deals">${$$('deals').innerHTML}</div>` : '';
    return vel(`<div class="beeld velours"><img class="stuk" src="assets/stuk/ruiter${p}.webp" alt=""></div>`, PN[p], S.pas[p] && S.rd ? 'Heeft gepast' : meer(l.reduce((x, f) => x + S.a[f], 0), 'leger', 'legers'), kleur(p), regels([
      [IC.zegel, meer(n, 'zegel', 'zegels')], [IC.gebied, meer(l.length, 'gebied', 'gebieden')], [IC.mana, `+${manaPlus(S, p)} mana per ronde`], [IC.boer, `+${meer(legerPlus(S, p), 'leger', 'legers')} per ronde`],
      ...(S.up[p].length ? [[IC.upgrade, S.up[p].map(c => KAART[c][0]).join(', ')]] : [])]) + deals);
  };
  const html = d => d.soort === 'veld' ? veld(d.wat) : d.soort === 'speler' ? speler(d.wat) : zegelVel(d.wat);

  /* ---------- waar hij ligt ---------- */
  const doel = d => {
    if (d.soort === 'veld') return document.querySelector(`#kaart path[data-i="${d.wat}"]`);
    if (d.soort === 'speler') return document.querySelector(`.z-speler[data-p="${d.wat}"]`);
    const i = String(d.wat).startsWith('dicht') ? +d.wat.slice(5) : S.zs.indexOf(d.wat); return $$('w-zegel-' + i);
  };
  /* een zegel op een groot scherm: de kaart op zijn kant, in het midden onder de zegelbalk (st-kaartje, goedgekeurd door Q 28-12 19:34 UTC) */
  const balk = () => { const e = $$('kr-tablet'), r = e && e.getBoundingClientRect(); return r && r.width ? r : null; };
  const lig = d => d.soort === 'zegel' && innerWidth >= 700 && !document.body.classList.contains('half') && !document.body.classList.contains('telefoon') && !!balk();
  const onderBalk = el => { const r = balk(); el.style.setProperty('--u', Math.max(.62, Math.min(innerHeight / 900, innerWidth / 1600) * 1.05).toFixed(3)); el.style.left = klem((r.left + r.right - el.offsetWidth) / 2, 8, innerWidth - el.offsetWidth - 8) + 'px'; el.style.top = r.bottom + 6 + 'px'; };
  const leg = (el, d) => {
    if (lig(d)) { onderBalk(el); return; }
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
