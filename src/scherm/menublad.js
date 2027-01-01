/* MENUBLAD · het menu (Q, 28-12 00:35 UTC): in beeld staat alleen het woord Menu, erachter ligt een schermvullend blad met grote knoppen.
   De knoppen zijn gelegde kaarten op velours (Q, 28-12: goed). Een nieuwe knop is een regel in tegels(). Hij doet iets wat elders al bestaat; het blad verandert de stand niet. */
const MENUBLAD = (() => {
  const $$ = i => document.getElementById(i), blad = document.createElement('dialog'); blad.id = 'menublad'; blad.setAttribute('aria-label', 'Menu'); document.body.appendChild(blad);
  let lijst = [], vanBegin = false;
  const dicht = () => blad.open && blad.close();
  const heeftVol = () => document.fullscreenEnabled || document.webkitFullscreenEnabled;

  /* elke kaart: [beeld, woord op de naamband, wat hij doet, kan het nu, hoe het nu staat, naam voor de schermlezer] */
  const instel = () => {
    const snel = TEMPO.findIndex(t => t[1] === tempo), aan = !/uit/i.test($$('geluid').textContent);
    return {
      geluid: ['geluid', 'GELUID', () => { $$('geluid').click(); teken(); }, true, aan ? 'aan' : 'uit'],
      vol: heeftVol() && ['vol', opVol() ? 'KLEINER' : 'VOL SCHERM', () => { dicht(); volKnop(); }, true, '', opVol() ? 'Verklein' : 'Volledig scherm'],
      tempo: [['rustig', 'tempo', 'snel'][snel] || 'tempo', 'TEMPO', () => { tempo = TEMPO[(snel + 1) % TEMPO.length][1]; if (S) bewaar(); else BEWAARD.tempo(tempo); teken(); if (S) verder(); }, true, (TEMPO[snel] || TEMPO[1])[0].toLowerCase()],
      /* hoe je gevechten van anderen ziet (Q, 28-12 21:10): alleen inzoomen, volledig met stenen als er een mens meevecht, of altijd volledig */
      gevecht: ['gevecht', 'GEVECHT', () => { const l = ['zoom', 'mens', 'altijd']; ANI.inst.gevecht = l[(l.indexOf(ANI.inst.gevecht) + 1) % 3]; ANI.bewaar(); teken(); }, true, { zoom: 'inzoomen', mens: 'vol bij mensen', altijd: 'altijd vol' }[ANI.inst.gevecht] || 'inzoomen', 'Gevechten van anderen'],
      regels: ['regels', 'REGELS', () => { dicht(); spelregels(); }, true, '', 'Spelregels'],
    };
  };
  const tegels = () => {
    /* vanaf het beginscherm (de kaart Opties) is er nog geen potje: dan liggen er alleen de instellingen */
    if (vanBegin) { const alles = instel(); return [alles.geluid, alles.tempo, alles.gevecht, alles.regels, ...alles.vol ? [alles.vol] : []]; }
    const speelt = scherm >= 0 && mens(scherm), zelf = instel(), l = [
      ['deal', 'DEAL', () => { dicht(); DEALS.begin(); }, typeof DEALS !== 'undefined' && DEALS.kan() && !DEALS.open(), '', 'Deal of dreig'],
      ['zegels', 'MISSIES', zegels, S.zs && S.open > 0],
      ['kaarten', 'KAARTEN', () => { dicht(); KAARTBLAD.open(); }, speelt && KAARTBLAD.mag(), '', 'Al je kaarten'],
      ['terugblik', 'TERUGBLIK', () => { dicht(); LOGBOEK.open(); }, true, '', 'Wat er gebeurde'],
      zelf.geluid,
    ];
    if (zelf.vol) l.push(zelf.vol);
    if (!$$('deals').hidden && $$('deals').innerHTML) l.push(['afspraken', 'AFSPRAKEN', () => { dicht(); dialoog(`<h2>Afspraken</h2>${$$('deals').innerHTML}<div class="rij" style="margin-top:14px">${B('dicht', 'Sluit', 'go')}</div>`); }, true]);
    l.push(zelf.tempo, zelf.gevecht, zelf.regels);
    if (ONLINE.aan) l.push(['kamer', 'KAMER', () => { dicht(); MENUBLAD.kamer(); }, true, ONLINE.code]);
    else if (MENUBLAD.vrienden && S.mens.length === 1 && !S.einde) l.push(['kamer', 'VRIENDEN', () => { dicht(); MENUBLAD.vrienden(); }, true, '', 'Haal vrienden erbij']);
    if (!ONLINE.aan) l.push(['stoppen', 'STOPPEN', () => { dicht(); stopPotje(); }, true, S.einde ? '' : 'bewaard', 'Terug naar het beginscherm']);
    return l;
  };
  const kruis = '<button type="button" class="plaat m-dicht" data-m="dicht" aria-label="Sluiten">' + HUIS.woord('X') + '</button>';
  /* een gelegde kaart: een echte tarotscène als kijkdoos (kijkdoos.js, 'menu-…'), met de naamband onderaan. Hij ligt nooit helemaal recht */
  const gelegd = ([beeld, woord, , kan = true, stand, naam], i) => `<button type="button" class="m-kaart" data-m="${i}" aria-label="${naam || woord.toLowerCase()}${stand ? ': ' + stand : ''}" style="--d:${(Math.sin(i * 2.7 + 1) * 1.6).toFixed(2)}deg" ${kan ? '' : 'disabled'}><i class="m-plaat">${KIJKDOOS.doek('menu-' + beeld, i * 5)}</i>${stand ? `<em>${stand}</em>` : ''}<span class="naamband">${HUIS.woord(woord)}</span></button>`;
  const vak = (beeld, naam, i, kan = true) => `<button type="button" data-m="${i}" ${kan ? '' : 'disabled'}><img src="${beeld}" alt="" draggable="false"><b>${naam}</b></button>`;
  const zet = (h, soort = '') => { const f = blad.contains(document.activeElement) && document.activeElement.dataset.m; blad.innerHTML = `<div class="m-rooster ${soort}">${h}</div>${kruis}<button type="button" class="plaat m-toetsen" data-m="toetsen" aria-label="Toetsen">${HUIS.woord('?')}</button>`; pas(); const k = f && blad.querySelector(`[data-m="${f}"]:not(:disabled)`); if (k) k.focus({ preventScroll: true }); };

  const teken = () => { lijst = tegels(); zet(lijst.map(gelegd).join(''), 'gelegd'); };
  /* de open missies groot, met wie ze haalde, en daarna wat er al weg is maar wel gehaald; tikken laat op het bord zien waar het om gaat */
  const zegels = () => {
    const l = S.zs.slice(0, S.open).filter((k, i) => i >= S.weg || S.gehaald.some(g => g.includes(k))).reverse();
    lijst = l.map(k => [0, 0, () => { dicht(); UITLEG.tik('zegel', k); }]);
    zet(l.map((k, i) => { const wie = [0, 1, 2, 3].filter(p => S.gehaald[p].includes(k)); return vak(SCHETSLAAG.zegelUrl(k), `${ZK[k]}<small>${puntTekst(MISSIE[k].p)}${wie.map(p => `<i style="background:${PC[p]}" title="${PN[p]}"></i>`).join('')}</small>`, i); }).join(''));
    gsap.fromTo(blad.querySelectorAll('.m-rooster>*'), { opacity: 0 }, { opacity: 1, duration: .2, clearProps: 'opacity' });
  };

  /* zoveel knoppen naast elkaar dat ze zo groot mogelijk worden en toch allemaal passen: er scrolt niets */
  const pas = () => {
    const r = blad.querySelector('.m-rooster'); if (!r) return; const n = r.children.length, b = r.clientWidth, h = r.clientHeight, gat = Math.min(20, b / 36);
    if (r.classList.contains('gelegd')) { /* kaarten van 95 bij 163, met wat lucht ertussen omdat ze scheef liggen */
      const g = gat * 1.4; let m = [0, 1]; for (let k = 1; k <= n; k++) { const rij = Math.ceil(n / k), w = Math.min(290, (b - g * (k - 1)) / k, (h - g * (rij - 1)) / rij * 95 / 163); if (w > m[0] + 1) m = [w, k]; }
      r.style.cssText = `--m:${Math.floor(m[0])}px;padding:0 ${Math.floor(Math.max(0, (b - m[1] * (m[0] + g) + g) / 2))}px;gap:${g}px`; return;
    }
    let best = [0, 1, 0, 0];
    for (let k = 1; k <= n; k++) { const rij = Math.ceil(n / k), w = Math.min(400, (b - gat * (k - 1)) / k), hh = Math.min(330, (h - gat * (rij - 1)) / rij), maat = Math.min(w, hh * 1.1); if (maat > best[0] + 1) best = [maat, k, w, hh]; }
    const [maat, k, w, hh] = best; Object.assign(r.style, { gridTemplateColumns: `repeat(${k},${Math.floor(Math.min(w, hh * 1.6))}px)`, gridAutoRows: `${Math.floor(hh)}px`, gap: gat + 'px' }); r.style.setProperty('--m', maat + 'px');
  };
  const leg = () => {
    if (blad.open) return; blad.setAttribute('aria-label', vanBegin ? 'Opties' : 'Menu'); blad.showModal(); teken(); blad.querySelector('.m-dicht').focus({ preventScroll: true });
    if (!ANI.RM) gsap.fromTo(blad.querySelectorAll('.m-kaart'), { y: innerHeight * .7, rotation: i => i % 2 ? 40 : -40 }, { y: 0, rotation: 0, duration: .45, stagger: .045, ease: 'power3.out', clearProps: 'transform' });
  };
  const open = () => { if (typeof S === 'undefined' || !S) return; vanBegin = false; leg(); }, opties = () => { vanBegin = true; leg(); };
  blad.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target === blad || e.target.classList.contains('m-rooster')) dicht(); return; } if (b.dataset.m === 'dicht') dicht(); else if (b.dataset.m === 'toetsen') TOETSEN.toon(); else lijst[+b.dataset.m][2](); });
  addEventListener('resize', () => blad.open && pas());
  $$('menu').addEventListener('click', open);
  /* de tekeningen komen alvast binnen zodra het spel er staat, zodat het menu meteen compleet is */
  addEventListener('load', () => setTimeout(() => KIJKDOOS.laad(Object.keys(KIJKDOOS.dozen).filter(n => n.startsWith('menu-') && !/afspraken|kamer/.test(n))), 4000));
  return { open, opties, dicht, kamer() {} };
})();
