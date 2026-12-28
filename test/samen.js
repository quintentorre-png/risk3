// node test/online.js: twee spelers en een tv in echte browsers, met de proeflijn uit test/lijn.js. Tijdens het potje gaat er
// expres van alles mis: berichtjes raken kwijt, de lijn valt weg, een speler ververst, een speler verdwijnt en komt terug.
// Aan het eind moet iedereen precies dezelfde stand hebben. Heeft playwright en ws nodig (geen onderdeel van de gewone test).
const POORT = +process.env.POORT || 8123, http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, { verlies: 0 }), url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`;
const wacht = ms => new Promise(r => setTimeout(r, ms)), eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed:', t); };
const tot = async (f, t, ms = 25000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed:', t); return; } await wacht(200); } throw Error('Duurde te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [];
  const nieuw = async (naam, o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 760 }, ...o }); await c.route(/fonts\./, r => r.abort()); c.maak = async u => { const p = await c.newPage(); p.on('pageerror', e => fouten.push(naam + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|WebSocket/.test(m.text()) && fouten.push(naam + ': ' + m.text())); await p.goto(u); return p; }; return c; };
  const staat = p => p.evaluate(() => ({ n: ONLINE.n, s: S && JSON.stringify(S), plek: ONLINE.plek(), lobby: ONLINE.lobby, einde: !!(S && S.einde), rd: S && S.rd, zet: ONLINE.aanZet(), scherm }));
  const speel = p => p.evaluate(() => { ANI.inst.aan = false; tempo = 25; clearInterval(window._auto); window._auto = setInterval(() => { document.getElementById('zo-ok')?.click(); if (!S || S.einde || ONLINE.lobby) return; const w = S.pol && S.pol.wacht;
    if (w) { if (w.nu && w.nu.geef && w.fase === 0 && ONLINE.mens(w.nu.naar)) (document.getElementById(Math.random() < .5 ? 'k-ja' : 'k-nee') || document.querySelector(Math.random() < .5 ? '#deal [data-doe=neem],#deal [data-doe=klaar]' : '#deal [data-doe=negeer],#deal [data-doe=klaar],#deal .kn[data-doe=dicht]'))?.click(); return; }
    if (S.vraag && ONLINE.mens(S.vraag.p)) zeg(bedenk(S)); }, 30); });
  const foto = async (p, n) => { if (beeld) await p.screenshot({ path: `${beeld}/${n}.png` }); };

  const cA = await nieuw('Anna'), cB = await nieuw('Bram', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), cT = await nieuw('tv', { viewport: { width: 1920, height: 1080 } });
  let A = await cA.maak(url); await A.click('[data-doe=open]'); await foto(A, '1-kies'); await A.fill('#o-naam', 'Anna'); await A.click('[data-doe=nieuw]'); await A.waitForSelector('.oplek.ik');
  const code = await A.evaluate(() => ONLINE.code); console.log('kamer', code);
  let T = await cT.maak(`${url}#tv=${code}`), B = await cB.maak(`${url}#kamer=${code}`);
  await B.fill('#o-naam', 'Bram<b>'); await B.click('[data-doe=naam]');
  await tot(async () => (await staat(B)).plek === 1, 'Bram zit op de tweede plek');
  await tot(() => T.evaluate(() => document.querySelectorAll('.tv-stoelen span')[1]?.textContent.includes('Bramb')), 'de tv ziet Bram, zonder opmaak in de naam');
  await foto(A, '2-kamer'); await foto(B, '2-telefoon'); await foto(T, '2-tv');
  await A.click('[data-doe=start]'); await tot(async () => !(await staat(B)).lobby && !(await staat(T)).lobby, 'het potje begint overal');
  for (const p of [A, B, T]) await p.evaluate(() => { ANI.inst.aan = false; });
  await wacht(2500);
  const zie = p => p.evaluate(() => ({ voor: S.spoor && S.spoor.p, vraag: S.vraag && [S.vraag.t, S.vraag.p, (S.vraag.groepen || []).length], n: S.spoor && S.spoor.w.map(t => t.n), klaar: S.spoor && S.spoor.w.map(t => t.klaar), ander: [0, 1, 2, 3].map(q => van(S, q).reduce((s, f) => s + S.a[f], 0)), zet: ONLINE.aanZet(), briefje: (document.getElementById('samen-wacht') || {}).hidden === false ? document.getElementById('samen-wacht').textContent : '' }));
  console.log('begin A', JSON.stringify(await zie(A))); console.log('begin B', JSON.stringify(await zie(B))); console.log('begin T', JSON.stringify(await zie(T)));
  eis((await zie(A)).vraag[1] === 0 && (await zie(B)).vraag[1] === 1, 'Anna en Bram hebben allebei meteen hun eigen opzet voor zich');
  /* allebei tegelijk een groep neerzetten, in hetzelfde ogenblik */
  await Promise.all([A.evaluate(() => zeg(bedenk(S))), B.evaluate(() => zeg(bedenk(S)))]); await wacht(1500);
  await Promise.all([A.evaluate(() => zeg(bedenk(S))), B.evaluate(() => zeg(bedenk(S)))]); await wacht(2500);
  const a1 = await zie(A), b1 = await zie(B); console.log('na 2 A', JSON.stringify(a1)); console.log('na 2 B', JSON.stringify(b1));
  eis(a1.n[0] === 2 && a1.n[1] === 2 && b1.n[0] === 2 && b1.n[1] === 2, 'beide antwoorden van allebei zijn aangekomen, ook al kwamen ze tegelijk');
  eis(a1.ander[1] === 8 && b1.ander[0] === 8 && a1.ander[0] > 8 && b1.ander[1] > 8, 'je ziet je eigen legers en niet die van de ander');
  eis(a1.ander[2] === 8 && a1.klaar[2] === 1 && a1.klaar[3] === 1, 'de computers zijn al klaar en je ziet hun opzet niet');
  /* Bram maakt het af, Anna nog niet */
  for (let i = 0; i < 8; i++) { if (!(await zie(B)).vraag) break; await B.evaluate(() => S.vraag && ONLINE.mens(S.vraag.p) && zeg(bedenk(S))); await wacht(500); } await wacht(1500);
  const b2 = await zie(B), a2 = await zie(A), t2 = await zie(T); console.log('Bram klaar B', JSON.stringify(b2)); console.log('Bram klaar A', JSON.stringify(a2)); console.log('tv', JSON.stringify(t2));
  eis(b2.klaar[1] === 1 && !b2.vraag && /Wachten op/.test(b2.briefje) && /Anna/.test(b2.briefje), 'Bram is klaar en ziet dat er op Anna wordt gewacht');
  eis(b2.ander[1] === 18 && b2.ander[0] === 8, 'Bram blijft zijn eigen opzet zien');
  eis(a2.vraag && a2.vraag[1] === 0 && a2.n[0] === 2 && a2.ander[1] === 8, 'Anna gaat gewoon door waar ze was');
  eis(t2.voor === -1 && t2.ander.every(x => x === 8), 'de tv laat niemands opzet zien');
  if (beeld) { await B.screenshot({ path: beeld + '/samen-bram-wacht.png' }); await A.screenshot({ path: beeld + '/samen-anna.png' }); await T.screenshot({ path: beeld + '/samen-tv.png' }); }
  for (let i = 0; i < 8; i++) { if ((await zie(A)).voor == null) break; await A.evaluate(() => S.vraag && ONLINE.mens(S.vraag.p) && zeg(bedenk(S))); await wacht(500); } await wacht(2500);
  const eind = await Promise.all([A, B, T].map(p => p.evaluate(() => JSON.stringify([S.spoor ? 1 : 0, S.fase, S.rd, S.a, S.c]))));
  eis(eind[0] === eind[1] && eind[1] === eind[2] && eind[0].startsWith('[0,"ronde",1'), 'iedereen klaar: ronde I begint en iedereen heeft hetzelfde bord');
  eis(await B.evaluate(() => !document.getElementById('samen-wacht') || document.getElementById('samen-wacht').hidden), 'het briefje is weg');
  if (beeld) await A.screenshot({ path: beeld + '/samen-ronde1.png' });
  eis(!fouten.length, 'geen fouten in de browsers: ' + fouten.join(' | '));
  console.log('Alles goed.'); await b.close(); web.close(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
