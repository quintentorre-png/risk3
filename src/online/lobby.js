/* LOBBY · wat je van online spelen ziet: de knop op het beginscherm, de kamer met code en QR, het balkje als er iets met
   de verbinding of een speler is, en het stukje in het menu. Alles staat in eigen elementen, los van de indeling van het spel. */
(() => {
  if (typeof ONLINE === 'undefined' || !document.getElementById('begin')) return;
  const el = (tag, id, klas = '') => { const e = document.createElement(tag); if (id) e.id = id; e.className = klas; document.body.appendChild(e); return e; };
  const vel = el('main', 'olobby'), balk = el('div', 'obalk'), dlg = document.getElementById('dlg'); vel.hidden = balk.hidden = true; balk.setAttribute('role', 'status');
  const basis = () => location.origin === 'null' ? '' : location.origin + location.pathname;
  const link = tv => `${basis()}${/lijn=/.test(location.search) ? location.search : ''}#${tv ? 'tv' : 'kamer'}=${ONLINE.code}`;
  const K = (doe, t, k = '', x = '', dis = false) => `<button type="button" data-doe="${doe}" data-x="${x}" class="${k}" ${dis ? 'disabled' : ''}>${t}</button>`;
  const spk = (p, t) => `<b class="onaam" style="--c:${PC[p]}">${t}</b>`;
  let kies = false, sterkte = 1, fout = '', vorig = '', gekopieerd = '';

  /* ---------- schermen ---------- */
  const qr = t => { try { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }); } catch { return ''; } };
  const naamVeld = () => `<label class="oveld">Je naam<input id="o-naam" maxlength="14" autocomplete="given-name" value="${ONLINE.naamIk()}"></label>`;
  const kiesScherm = () => `<div class="okaart"><h1>Samen online</h1>${naamVeld()}
    <div class="rij">${K('nieuw', 'Nieuw potje', 'go')}</div>
    <label class="oveld">Of vul de code van een vriend in<input id="o-code" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>
    <div class="rij">${K('mee', 'Doe mee')}</div>
    <h3>Heb je een tv of groot scherm?</h3><p>Open deze pagina daar en laat alleen het bord zien. Iedereen speelt dan op zijn eigen telefoon.</p>
    <div class="rij">${K('tv', 'Dit scherm is de tv')}</div>${fout ? `<p class="ofout">${fout}</p>` : ''}<div class="rij">${K('dicht', 'Terug')}</div></div>`;
  const plekken = () => { const ik = ONLINE.plek(), loopt = ONLINE.potje;
    return `<div class="oplekken">${ONLINE.stoel.map((s, p) => { const er = ONLINE.erIs(p), kan = !ONLINE.tv && p !== ik && ONLINE.naamIk() && (!s.id || !er && ONLINE.wegSinds(p) > 4000);
      return `<div class="oplek ${p === ik ? 'ik' : ''} ${s.id && !er ? 'weg' : ''}" style="--c:${PC[p]}"><b>${s.id ? s.naam || ONLINE.kleur[p] : 'Computer'}</b><small>${ONLINE.kleur[p]}${p === ik ? ', jij' : s.id && !er ? ', even weg' : ''}</small>${kan ? K('zit', s.id ? 'Neem deze plek over' : 'Ga hier zitten', '', p) : ''}${s.id && !er && !loopt && ONLINE.wegSinds(p) > 4000 && !ONLINE.tv ? K('op', 'Maak computer', '', p) : ''}</div>`; }).join('')}</div>`; };
  const lobbyScherm = () => { const ik = ONLINE.plek(), loopt = ONLINE.potje, n = ONLINE.stoel.filter(s => s.id).length;
    if (!ONLINE.geladen) return `<div class="okaart"><h1>Kamer ${ONLINE.code}</h1><p>Verbinden…</p><div class="rij">${K('weg', 'Terug')}</div></div>`;
    if (!ONLINE.tv && !ONLINE.naamIk()) return `<div class="okaart"><h1>Kamer ${ONLINE.code}</h1>${naamVeld()}<div class="rij">${K('naam', 'Doe mee', 'go')}</div></div>`;
    return `<div class="okaart breed"><div class="okop"><div><h1>${ONLINE.tv ? 'Doe mee' : 'Kamer'} <span class="ocode">${ONLINE.code}</span></h1><p>${ONLINE.tv ? `Scan de code met je telefoon, of ga naar <b>${basis().replace(/^https?:\/\//, '')}</b>, kies Samen online spelen en vul de code in.` : 'Deel de link of laat de code scannen. Wat leeg blijft, speelt de computer.'}</p></div><div class="oqr" aria-label="QR-code om mee te doen">${qr(link(false))}</div></div>
      ${!ONLINE.bekend ? '<p class="ofout">Ik vind nog niemand in deze kamer. Klopt de code? Zodra iemand er is, kun je meedoen.</p>' : plekken()}
      ${loopt && ik < 0 && !ONLINE.tv && ONLINE.bekend ? '<p>Het potje loopt al. Kies een plek om mee te spelen.</p>' : ''}
      ${ONLINE.tv ? `<p class="owacht">${n ? 'Begin het spel op een van de telefoons.' : 'Wacht op de eerste speler…'}</p>` : `<div class="rij">${K('deel', gekopieerd === 'speler' ? 'Link gekopieerd' : 'Deel de link')}${K('deeltv', gekopieerd === 'tv' ? 'Tv-link gekopieerd' : 'Link voor de tv')}</div>`}
      ${!ONLINE.tv && ik >= 0 && !loopt ? `<fieldset><legend>Hoe sterk is de computer?</legend><div class="op">${STERK.map(([k, a, t]) => `<button type="button" data-doe="sterk" data-x="${k}" aria-pressed="${sterkte === k}">${a}<small>${t}</small></button>`).join('')}</div></fieldset><div class="rij">${K('start', 'Begin het spel', 'go')}</div>` : ''}
      ${ONLINE.verbonden ? '' : '<p class="ofout">Geen verbinding. Ik blijf het proberen.</p>'}<div class="rij">${K('weg', 'Verlaat de kamer', '', '1')}</div></div>`; };

  /* ---------- het balkje bovenaan ---------- */
  const balkTekst = () => {
    if (!ONLINE.aan || !S || ONLINE.lobby) return ''; const ik = ONLINE.plek(), p = ONLINE.aanZet(), s = p >= 0 && p !== null ? ONLINE.stoel[p] : null;
    if (!ONLINE.verbonden) return 'Geen verbinding. Ik blijf het proberen, je potje blijft bewaard.';
    if (ONLINE.melding) return ONLINE.melding;
    if (ik >= 0 && ONLINE.stoel[ik].door) return `De computer speelt even voor jou. ${K('ikben', 'Ik ben er weer', 'go')}`;
    if (s && p !== ik && !ONLINE.erIs(p)) return `${spk(p, s.naam)} is even weg en is aan zet.${ONLINE.tv || ONLINE.wegSinds(p) < 15000 ? '' : ' ' + K('comp', 'Laat de computer het doen', '', p)}`;
    return '';
  };
  const tvTekst = () => { if (!ONLINE.tv || !S || ONLINE.lobby) return ''; if (S.einde) return `${spk(S.einde.p, PN[S.einde.p])} wint!`; const w = S.pol && S.pol.wacht && S.pol.wacht.nu, p = w && w.geef ? w.naar : S.vraag ? S.vraag.p : -1; return p < 0 ? '' : `${S.rd ? 'Ronde ' + S.rd + '. ' : ''}${spk(p, PN[p])} ${w && w.geef ? 'denkt na over een voorstel' : S.g ? 'vecht' : 'is aan zet'}`; };
  const tvBalk = el('div', 'otv'); tvBalk.hidden = true;

  /* ---------- tekenen: alleen als er iets anders is, zodat een invulveld blijft staan ---------- */
  const zet = (e, h) => { if (e._h === h) return; e._h = h; e.innerHTML = h; };
  const teken = () => {
    const open = kies && !ONLINE.aan || ONLINE.aan && ONLINE.lobby; vel.hidden = !open;
    if (open) { document.getElementById('begin').hidden = document.getElementById('spel').hidden = true; const h = ONLINE.aan ? lobbyScherm() : kiesScherm(); if (h !== vorig) { const a = document.activeElement && document.activeElement.id, w = a && document.getElementById(a).value; vorig = h; vel.innerHTML = h; const n = a && document.getElementById(a); if (n && n.tagName === 'INPUT') { n.value = w; n.focus(); } } } else vorig = '';
    const b = balkTekst(); balk.hidden = !b; if (b) zet(balk, b); const t = tvTekst(); tvBalk.hidden = !t; if (t) zet(tvBalk, t);
  };
  const deel = async tv => { const url = link(tv); try { if (!tv && navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'Risk 3', text: 'Speel mee met Risk 3', url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); gekopieerd = tv ? 'tv' : 'speler'; setTimeout(() => { gekopieerd = ''; teken(); }, 2500); } catch { prompt('Kopieer deze link', url); } teken(); };
  const naam = () => { const n = document.getElementById('o-naam'); if (n) ONLINE.zetNaam(n.value); return !!ONLINE.naamIk(); };
  const doe = { open() { kies = true; }, dicht() { kies = false; fout = ''; document.getElementById('begin').hidden = false; }, naam() { naam(); },
    nieuw() { if (!naam()) { fout = 'Vul eerst je naam in.'; return; } fout = ''; ONLINE.maak(false); },
    mee() { const c = document.getElementById('o-code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (!naam()) fout = 'Vul eerst je naam in.'; else if (c.length !== 5) fout = 'Een code heeft 5 letters.'; else { fout = ''; ONLINE.open(c, false); } },
    tv() { const c = document.getElementById('o-code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 5) ONLINE.open(c, true); else ONLINE.maak(true); },
    deel() { deel(false); }, deeltv() { deel(true); }, sterk(x) { sterkte = +x; }, zit(x) { ONLINE.zit(+x); }, op(x) { ONLINE.opstaan(+x); }, comp(x) { ONLINE.laatComputer(+x); }, ikben() { ONLINE.ikBenEr(); },
    start() { ONLINE.start(sterkte); }, weg(x) { ONLINE.weg(!!x); }, verder(x) { const k = ONLINE.kamers().find(k => k.code === x); kies = false; ONLINE.open(x, k && k.tv); } };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-doe]'); if (!b || b.disabled) return; if (dlg.open && dlg.contains(b)) dlg.close(); doe[b.dataset.doe](b.dataset.x); teken(); });
  vel.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; e.preventDefault(); const d = ONLINE.aan ? 'naam' : e.target.id === 'o-code' ? 'mee' : 'nieuw'; doe[d](); teken(); });
  ONLINE.bij(teken);

  /* ---------- beginscherm en menu ---------- */
  const k = document.createElement('div'); k.id = 'oknoppen'; const kan = !(window.claude || location.protocol === 'file:');
  if (kan) { k.innerHTML = K('open', 'Samen online spelen') + ONLINE.kamers().slice(0, 1).map(x => K('verder', `Terug naar kamer ${x.code}`, '', x.code)).join(''); document.getElementById('start').after(k); }
  document.getElementById('menu').addEventListener('click', () => {
    if (!ONLINE.aan || !dlg.open) return; const d = document.createElement('div'); d.className = 'omenu';
    d.innerHTML = `<h3>Online, kamer ${ONLINE.code}</h3><p>${ONLINE.stoel.map((s, p) => s.id ? `${spk(p, s.naam)} ${s.door ? 'computer speelt' : ONLINE.erIs(p) ? 'is er' : 'even weg'}` : `${spk(p, ONLINE.kleur[p])} computer`).join('<br>')}</p><div class="rij">${K('deel', 'Deel de link')}${K('deeltv', 'Link voor de tv')}${K('weg', 'Even weg')}${K('weg', 'Stop en laat de computer verder spelen', '', '1')}</div>`;
    (dlg.querySelector('#logknop') || dlg.querySelector('h2')).after(d); const o = dlg.querySelector('#k-opnieuw'); if (o) o.hidden = true;
  });
  teken();
})();
