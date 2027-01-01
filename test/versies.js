// node test/versies.js: twee versies van het spel in één kamer. Anna heeft de pagina nog openstaan als er een versie met andere regels op de site komt, Bram opent die nieuwe.
// Anna krijgt dan een knop, haar scherm doet geen zetten meer, en na de knop zit ze weer op haar plek en loopt het potje door. Een nieuwe versie met dezelfde regels stoort niemand.
// Heeft playwright en ws nodig, net als test/online.js.
const POORT = +process.env.POORT || 8290, http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
let site = new Date('2026-01-01').toUTCString(), regels = '';
http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream', 'last-modified': site }); r.end(f.endsWith('engine.js') ? d + regels : d); }); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, { verlies: .05 }), url = `http://127.0.0.1:${POORT + 1}/?vers&lijn=ws://127.0.0.1:${POORT}/ws`;
const wacht = ms => new Promise(r => setTimeout(r, ms)), eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed:', t); };
const tot = async (f, t, ms = 30000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed:', t); return; } await wacht(200); } throw Error('Duurde te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [];
  const nieuw = async (naam, u) => { const c = await b.newContext({ viewport: { width: 1280, height: 760 } }); await c.route(/fonts\./, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => fouten.push(naam + ': ' + e.message)); await p.goto(u); return p; };
  const speel = p => p.evaluate(() => { ANI.inst.aan = false; tempo = 40; clearInterval(window._auto); window._auto = setInterval(() => { document.getElementById('zo-ok')?.click(); if (!S || S.einde || ONLINE.lobby) return; const w = S.pol && S.pol.wacht;
    if (w) { if (w.nu && w.nu.geef && w.fase === 0 && ONLINE.mens(w.nu.naar)) (document.getElementById('k-nee') || document.querySelector('#deal [data-doe=negeer],#deal [data-doe=klaar],#deal .kn[data-doe=dicht]'))?.click(); return; }
    if (S.vraag && ONLINE.mens(S.vraag.p)) zeg(bedenk(S)); }, 60); });
  const n = p => p.evaluate(() => ONLINE.n), knop = p => p.locator('#obalk [data-doe=versie]').isVisible();
  const A = await nieuw('Anna', url); await A.waitForTimeout(1500); await A.click('[data-doe=open]'); await A.fill('#o-naam', 'Anna'); await A.click('[data-doe=nieuw]'); await A.waitForSelector('.oplek.ik'); await A.click('[data-doe=start]'); await speel(A);
  const code = await A.evaluate(() => ONLINE.code), schuif = async (naam, i) => { const p = await nieuw(naam, `${url}#kamer=${code}`); await p.fill('#o-naam', naam); await p.click('[data-doe=naam]'); await p.click(`.as-plekken button:nth-child(${i})`); await tot(() => p.evaluate(i => ONLINE.plek() === i - 1 && !ONLINE.lobby, i), `${naam} schuift aan`); await speel(p); return p; };
  await tot(async () => await n(A) > 10, 'Anna speelt');

  site = new Date('2026-01-02').toUTCString(); const C = await schuif('Cato', 3); await A.evaluate(() => VERS.kijk()); await wacht(6000);
  eis(await A.evaluate(() => VERS.nieuw) && !await knop(A), 'een nieuwe versie met dezelfde regels stoort niemand');
  site = new Date('2026-01-03').toUTCString(); regels = '\nREGELS.proef = 1;'; const B = await schuif('Bram', 2);
  await tot(() => knop(A), 'Anna krijgt de knop'); await tot(() => knop(C), 'Cato ook'); eis(!await knop(B), 'Bram niet, die heeft de nieuwste'); if (beeld) await A.screenshot({ path: beeld + '/versies.png' });
  eis(await A.evaluate(() => ONLINE.oud && !ONLINE.mens(0) && !ONLINE.magDoen() && !ONLINE.magBots()), 'het oude scherm doet geen zetten meer');
  for (const p of [A, C]) { await p.click('#obalk [data-doe=versie]'); await p.waitForFunction(() => typeof ONLINE !== 'undefined' && ONLINE.aan && !ONLINE.lobby && !!S); await speel(p); }
  eis(await A.evaluate(() => ONLINE.plek()) === 0 && await C.evaluate(() => ONLINE.plek()) === 2, 'beiden zitten weer op hun plek'); await wacht(6000); eis(!await knop(A) && !await knop(B) && !await knop(C), 'de knop is weg');
  const n0 = await n(B); await tot(async () => await n(B) > n0 + 25 || await B.evaluate(() => !!S.einde), 'het potje loopt door', 90000);
  if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].join('\n')); await b.close(); lijn.stop(); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
