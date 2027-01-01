/* BRUG · het beginscherm en het menu komen uit het oude spel (src/scherm/titel.js, landschap.js, src/ani/menu.js). Die vragen een paar namen die daar
   in scherm.js, draai.js en bewaard.js staan. Hier krijgen ze wat het nieuwe spel daarvoor heeft. Laadt na scherm.js en voor de oude bestanden. */
const DRAAI = { blad: document }, KLEURNAAM = [...PN], MANTELKLEUR = ['#2f7fe6', '#d3222f', '#f0b90b', '#2a2431'];
const opVol = () => document.fullscreenElement || document.webkitFullscreenElement, volKnop = () => volScherm();
/* de kaart Verder op het beginscherm */
const BEWAARD = { lees: () => { const s = bewaard(); return s && { S: s }; } };
const hervat = x => BEGIN.speel(() => { S = x.S; stoel = [...S.mens]; zetNamen(S.namen); start(); });

/* namen die je op je kaart schrijft; de computers houden hun kleur als naam */
const nette = n => String(n || '').replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 10);
const zetNamen = l => KLEURNAAM.forEach((k, p) => { PN[p] = l && nette(l[p]) || k; });

/* VOORAF · zet klaar wat zo nodig is terwijl je naar het beginscherm kijkt (uitleg: src/scherm/vooraf.js) */
const VOORAF = (() => {
  const MENU_BEELD = ['lucht', 'bank', 'vaan', 'pijl'].map(n => `assets/titel/${n}.webp`).concat([0, 1, 2, 3].map(p => `assets/kaart/rug/${p}.webp`), 'assets/huis/papier.webp');
  const SPEL_BEELD = () => ['bord', 'hoog'].map(n => `nieuw/borden/${BORDNAAM}/${n}.webp`).concat([0, 1, 2, 3, 4].flatMap(p => [0, 1].map(k => `nieuw/beeld/mantel-${p}${k}.webp`)), ['boer', 'vest', 'toren'].map(n => `nieuw/beeld/${n}.webp`), KAART.flatMap((k, c) => k ? [0, 1].map(u => beeldVan(c, u)) : []));
  const vast = [], wacht = ms => new Promise(k => setTimeout(k, ms)), even = () => new Promise(k => typeof requestIdleCallback === 'function' ? requestIdleCallback(() => k(), { timeout: 100 }) : setTimeout(k, 16));
  const beeld = n => { const i = new Image(); vast.push(i); return new Promise(k => { i.onload = () => i.decode().then(k, k); i.onerror = k; i.src = n; }); };
  let gereed = false, belofte = null;
  const begin = () => belofte || (belofte = (async () => {
    const DOOS = ['speler0', 'speler1', 'speler2', 'speler3', 'titel-strijd']; KIJKDOOS.laad(DOOS);
    await Promise.all([...MENU_BEELD.map(beeld), ...['20px Kopletter', '20px Kaartletter', '700 20px "Alegreya Sans"'].map(l => document.fonts.load(l).catch(() => {}))]);
    for (const n of DOOS) await KIJKDOOS.warm(n, even); await even(); MENU.warm(); await even(); await LANDSCHAP.warm(); await even(); gereed = true;
  })().catch(e => console.warn('vooraf', e)).then(async () => { gereed = true; for (const n of SPEL_BEELD()) { await beeld(n); await even(); } }));
  const klaar = async max => { begin(); const t = performance.now(); while (!gereed && performance.now() - t < max) await wacht(30); };
  const rustig = async max => { const t = performance.now(); let v = t, goed = 0; while (goed < 3 && v - t < max) { const n = await new Promise(k => requestAnimationFrame(k)); goed = n - v < 45 ? goed + 1 : 0; v = n; } };
  addEventListener('load', () => setTimeout(() => { if (!$('begin').hidden) begin(); }, 300));
  return { begin, klaar, rustig, get gereed() { return gereed; } };
})();
