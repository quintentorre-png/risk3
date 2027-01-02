/* LOBBY · wat je van online spelen ziet: de knop op het beginscherm, de kamer met code en QR, het balkje als er iets met
   de verbinding of een speler is, en het stukje in het menu. Alles staat in eigen elementen, los van de indeling van het spel. */
(() => {
  if (typeof ONLINE === 'undefined' || !document.getElementById('begin')) return;
  const el = (tag, id, klas = '') => { const e = document.createElement(tag); if (id) e.id = id; e.className = klas; document.body.appendChild(e); return e; };
  const vel = el('main', 'olobby'), balk = el('div', 'obalk'), dlg = document.getElementById('dlg'); vel.hidden = balk.hidden = true; balk.setAttribute('role', 'status');
  const basis = () => location.origin === 'null' ? '' : location.origin + location.pathname;
  const link = tv => `${basis()}${/lijn=/.test(location.search) ? location.search : ''}#${tv ? 'tv' : 'kamer'}=${ONLINE.code}`;
  const K = (doe, t, k = '', x = '', dis = false) => `<button type="button" data-doe="${doe}" data-x="${x}" class="${k}" ${dis ? 'disabled' : ''}>${t}</button>`;
  const spk = (p, t) => `<b class="onaam" style="${OBEELD.vak(p)}">${t}</b>`;
  let kies = false, fout = '', vorig = '', gekopieerd = '';

  /* ---------- schermen ---------- */
  const qr = t => { try { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }); } catch { return ''; } };
  const naamVeld = () => `<label class="oveld">Je naam<input id="o-naam" maxlength="10" autocomplete="given-name" value="${ONLINE.naamIk()}"></label>`;
  const kiesScherm = () => `<div class="okaart"><h1>Samen online</h1>${naamVeld()}
    <div class="rij">${K('nieuw', 'Nieuw potje', 'go')}</div>
    <label class="oveld">Of vul de code van een vriend in<input id="o-code" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>
    <div class="rij">${K('mee', 'Doe mee')}</div>
    <h3>Heb je een tv of groot scherm?</h3><p>Open deze pagina daar en laat alleen het bord zien. Iedereen speelt dan op zijn eigen telefoon.</p>
    <div class="rij">${K('tv', 'Dit scherm is de tv')}</div>${fout ? `<p class="ofout">${fout}</p>` : ''}<div class="rij">${K('dicht', 'Terug')}</div></div>`;
  const plekken = () => { const ik = ONLINE.plek(), loopt = ONLINE.potje;
    return `<div class="oplekken">${ONLINE.stoel.map((s, p) => { const er = ONLINE.erIs(p), kan = !ONLINE.tv && ONLINE.naamIk() && ONLINE.vrij(p);
      return `<div class="oplek ${p === ik ? 'ik' : ''} ${s.id && !er ? 'weg' : ''}" style="${OBEELD.vak(p)}"><b>${s.id ? s.naam || ONLINE.kleur[p] : 'Computer'}</b><small>${ONLINE.kleur[p]}${p === ik ? ', jij' : s.id && !er ? ', even weg' : ''}</small>${!ONLINE.tv && ik >= 0 && !loopt && (p === ik || !s.id) ? K('factie', FACTIEBLAD.naam(s.f), '', p) : s.f ? `<small>${FACTIEBLAD.naam(s.f)}</small>` : ''}${kan ? K('zit', s.id ? 'Neem deze plek over' : 'Ga hier zitten', '', p) : ''}${s.id && !er && !loopt && ONLINE.wegSinds(p) > 4000 && !ONLINE.tv ? K('op', 'Maak computer', '', p) : ''}</div>`; }).join('')}</div>`; };
  /* op een telefoon: kies je kleur, en begin. Alles past in beeld */
  const telScherm = () => { const ik = ONLINE.plek(), loopt = ONLINE.potje;
    return `<div class="t-lobby"><h1>Wie ben jij?</h1>
      <div class="t-stoelen">${ONLINE.stoel.map((s, p) => { const er = ONLINE.erIs(p), kan = ONLINE.vrij(p); return `<button type="button" data-doe="zit" data-x="${p}" class="${p === ik ? 'ik' : ''}" style="${OBEELD.vak(p)}" ${kan ? '' : 'disabled'}>${OBEELD.stuk(p, s.id ? 'ruiter' : 'leger')}<b>${s.id ? s.naam || ONLINE.kleur[p] : ONLINE.kleur[p]}</b><small>${p === ik ? 'dat ben jij' : !s.id ? 'vrij' : er ? 'bezet' : 'even weg'}</small></button>`; }).join('')}</div>
      ${ONLINE.verbonden ? '' : '<p class="t-zin">Geen verbinding. Ik blijf het proberen.</p>'}
      ${ik >= 0 && !loopt ? `<div class="rij">${K('factie', `Factie: ${FACTIEBLAD.naam(ONLINE.stoel[ik].f)}`, '', ik)}</div>${K('start', 'Beginnen', 'go reus')}` : ''}
      <div class="rij">${K('deel', gekopieerd === 'speler' ? 'Gekopieerd' : `Deel kamer ${ONLINE.code}`)}${K('deeltv', gekopieerd === 'tv' ? 'Gekopieerd' : 'Link voor de tv')}${K('weg', 'Weg', '', '1')}</div></div>`; };
  const lobbyScherm = () => { const ik = ONLINE.plek(), loopt = ONLINE.potje;
    if (!ONLINE.geladen) return `<div class="okaart"><h1>Kamer ${ONLINE.code}</h1><p>Verbinden…</p><div class="rij">${K('weg', 'Terug')}</div></div>`;
    if (!ONLINE.tv && !ONLINE.naamIk()) return `<div class="okaart"><h1>Kamer ${ONLINE.code}</h1>${naamVeld()}<div class="rij">${K('naam', 'Doe mee', 'go')}</div></div>`;
    if (ONLINE.tv) return TV.mee(qr(link(false)), basis().replace(/^https?:\/\//, '').replace(/\/$/, ''));
    if (!ONLINE.bekend) return AANSCHUIF.leeg(K);
    if (AANSCHUIF.nodig()) return AANSCHUIF.vel(K);
    if (OSCHERM.klein()) return telScherm();
    return `<div class="okaart breed"><div class="okop"><div><h1>Kamer <span class="ocode">${ONLINE.code}</span></h1><p>Deel de link of laat de code scannen. Wat leeg blijft, speelt de computer.</p></div><div class="oqr" aria-label="QR-code om mee te doen">${qr(link(false))}</div></div>
      ${plekken()}
      <div class="rij">${K('deel', gekopieerd === 'speler' ? 'Link gekopieerd' : 'Deel de link')}${K('deeltv', gekopieerd === 'tv' ? 'Tv-link gekopieerd' : 'Link voor de tv')}</div>
      ${!ONLINE.tv && ik >= 0 && !loopt ? `<div class="rij">${K('start', 'Begin het spel', 'go')}</div>` : ''}
      ${ONLINE.verbonden ? '' : '<p class="ofout">Geen verbinding. Ik blijf het proberen.</p>'}<div class="rij">${K('weg', 'Verlaat de kamer', '', '1')}</div></div>`; };

  /* ---------- het balkje bovenaan ---------- */
  const balkTekst = () => {
    if (!ONLINE.aan || !S || ONLINE.lobby) return ''; const ik = ONLINE.plek(), p = ONLINE.aanZet(), s = p >= 0 && p !== null ? ONLINE.stoel[p] : null;
    if (!ONLINE.verbonden) return 'Geen verbinding. Ik blijf het proberen, je potje blijft bewaard.';
    if (ONLINE.oud) return `Er is een nieuwere versie. Laad die om verder te spelen. ${K('versie', 'Nieuwe versie laden', 'go')}`;
    if (ONLINE.melding) return ONLINE.melding;
    if (ik >= 0 && ONLINE.stoel[ik].door) return `De computer speelt even voor jou. ${K('ikben', 'Ik ben er weer', 'go')}`;
    if (s && p !== ik && !ONLINE.erIs(p)) return `${spk(p, s.naam)} is even weg en is aan zet.${ONLINE.tv || ONLINE.wegSinds(p) < 15000 ? '' : ' ' + K('comp', 'Laat de computer het doen', '', p)}`;
    return '';
  };

  /* ---------- tekenen: alleen als er iets anders is, zodat een invulveld blijft staan ---------- */
  const zet = (e, h) => { if (e._h === h) return; e._h = h; e.innerHTML = h; };
  const teken = () => {
    const open = kies && !ONLINE.aan || ONLINE.aan && ONLINE.lobby; vel.hidden = !open;
    if (open) { document.getElementById('begin').hidden = document.getElementById('spel').hidden = true; const h = ONLINE.aan ? lobbyScherm() : kiesScherm(); if (h !== vorig) { const a = document.activeElement && document.activeElement.id, w = a && document.getElementById(a).value; vorig = h; vel.innerHTML = h; const n = a && document.getElementById(a); if (n && n.tagName === 'INPUT') { n.value = w; n.focus(); } } } else vorig = '';
    const b = balkTekst(); balk.hidden = !b; if (b) zet(balk, b);
  };
  const deel = async tv => { const url = link(tv); try { if (!tv && navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'TAROT III', text: 'Speel mee met TAROT III', url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); gekopieerd = tv ? 'tv' : 'speler'; setTimeout(() => { gekopieerd = ''; teken(); }, 2500); } catch { prompt('Kopieer deze link', url); } teken(); };
  const naam = () => { const n = document.getElementById('o-naam'); if (n) ONLINE.zetNaam(n.value); return !!ONLINE.naamIk(); };
  const doe = { open() { kies = true; }, dicht() { kies = false; fout = ''; document.getElementById('begin').hidden = false; }, naam() { naam(); },
    nieuw() { if (!naam()) { fout = 'Vul eerst je naam in.'; return; } fout = ''; ONLINE.maak(false); },
    mee() { const c = document.getElementById('o-code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (!naam()) fout = 'Vul eerst je naam in.'; else if (c.length !== 5) fout = 'Een code heeft 5 letters.'; else { fout = ''; ONLINE.open(c, false); } },
    tv() { const c = document.getElementById('o-code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 5) ONLINE.open(c, true); else ONLINE.maak(true); },
    deel() { deel(false); }, deeltv() { deel(true); }, zit(x) { ONLINE.zit(+x); }, factie(x) { const p = +x; FACTIEBLAD.open(ONLINE.stoel[p].f, f => { ONLINE.zetFactie(p, f); teken(); }, ONLINE.stoel[p].id ? '' : ONLINE.kleur[p]); }, op(x) { ONLINE.opstaan(+x); }, comp(x) { ONLINE.laatComputer(+x); }, ikben() { ONLINE.ikBenEr(); }, beeld(x) { OSCHERM.kies(x); }, vol() { volKnop(); },
    versie() { location.reload(); }, start() { ONLINE.start(2); }, kijkmee() { location.hash = `tv=${ONLINE.code}`; DRAAI.adres(); },
    vanhier() { const v = document.getElementById('o-hier'); if (ONLINE.vanHier(v ? v.value : '')) setTimeout(MENUBLAD.kamer, 60); }, weg(x) { ONLINE.weg(!!x); }, verder(x) { const k = ONLINE.kamers().find(k => k.code === x); kies = false; ONLINE.open(x, k && k.tv); } };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-doe]'); if (!b || b.disabled) return; if (dlg.open && dlg.contains(b)) dlg.close(); doe[b.dataset.doe](b.dataset.x); teken(); });
  vel.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; e.preventDefault(); const d = ONLINE.aan ? 'naam' : e.target.id === 'o-code' ? 'mee' : 'nieuw'; doe[d](); teken(); });
  ONLINE.bij(teken);

  /* ---------- beginscherm en menu ---------- */
  const kan = !(window.claude || location.protocol === 'file:');
  if (kan) TITEL.extra([['SAMEN SPELEN', 'Samen online spelen', 'data-doe="open"', 'titel-samen'], ...ONLINE.kamers().slice(0, 1).map(x => ['NAAR KAMER', `Terug naar kamer ${x.code}`, `data-doe="verder" data-x="${x.code}"`, 'menu-kamer'])]);
  /* de knop Kamer in het menu (menublad.js) */
  MENUBLAD.kamer = () => dialoog(`<div class="o-kamer"><h2>Kamer ${ONLINE.code}</h2><p class="o-wie">${ONLINE.stoel.map((s, p) => s.id ? `${spk(p, s.naam)} ${s.door ? 'computer speelt' : ONLINE.erIs(p) ? 'is er' : 'even weg'}` : `${spk(p, ONLINE.kleur[p])} computer`).join('<br>')}</p>${ONLINE.stoel.some(s => !s.id) ? `<div class="o-later"><div class="oqr" aria-label="QR-code om mee te doen">${qr(link(false))}</div><p>Later aanschuiven kan altijd. Wie deze code scant, neemt een computerspeler over.</p></div>` : ''}<div class="rij">${OSCHERM.telefoon ? K('beeld', 'Laat het hele bord zien', '', 'bord') : K('beeld', 'Alleen mijn kaarten', '', 'kaarten')}${K('deel', 'Deel de link')}${K('deeltv', 'Link voor de tv')}${K('weg', 'Even weg')}${K('weg', 'Stop en laat de computer verder spelen', '', '1')}<button type="button" id="k-dicht" class="go">Sluit</button></div></div>`);
  /* speel je alleen, dan kun je er alsnog vrienden bij halen: het potje wordt een kamer */
  MENUBLAD.vrienden = kan ? () => dialoog(`<h2>Vrienden erbij</h2><p>Je potje gaat gewoon verder, maar nu online. Wie de link opent, neemt een computerspeler over.</p><label class="oveld">Je naam<input id="o-hier" maxlength="10" autocomplete="given-name" value="${ONLINE.naamIk()}" placeholder="${PN[scherm] || ''}"></label><div class="rij" style="margin-top:14px">${K('vanhier', 'Open de kamer', 'go')}<button type="button" id="k-dicht">Sluit</button></div>`) : null;
  teken();
})();
