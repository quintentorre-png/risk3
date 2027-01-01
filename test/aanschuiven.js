// node test/aanschuiven.js: later meedoen met een potje dat al loopt. Anna begint alleen en maakt van haar potje een kamer, Bram (telefoon) neemt met de
// link een computerspeler over, Cato en Dirk kiezen tegelijk dezelfde plek, Bram valt weg en komt terug op zijn eigen plek, en een vijfde vindt geen plek.
// Heeft playwright en ws nodig, net als test/online.js. BEELD=map bewaart schermbeelden, POORT kiest een andere poort.
const POORT = +process.env.POORT || 8260, http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, { verlies: .05 }), url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`;
const wacht = ms => new Promise(r => setTimeout(r, ms)), eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed:', t); };
const tot = async (f, t, ms = 25000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed:', t); return; } await wacht(200); } throw Error('Duurde te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [], tel = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
  const nieuw = async (naam, o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 760 }, ...o }); await c.route(/fonts\./, r => r.abort());
    c.maak = async u => { const p = await c.newPage(); p.on('pageerror', e => fouten.push(naam + ': ' + e.message)); await p.goto(u); return p; }; return c; };
  const staat = p => p.evaluate(() => ({ n: ONLINE.n, s: S && JSON.stringify(S), plek: ONLINE.plek(), lobby: ONLINE.lobby, einde: !!(S && S.einde), rd: S && S.rd, mens: S && S.mens, scherm }));
  const speel = p => p.evaluate(() => { ANI.inst.aan = false; tempo = 25; clearInterval(window._auto); window._auto = setInterval(() => { document.getElementById('zo-ok')?.click(); if (!S || S.einde || ONLINE.aan && ONLINE.lobby) return; const w = S.pol && S.pol.wacht, ik = p => ONLINE.aan ? ONLINE.mens(p) : S.mens.includes(p);
    if (w) { if (w.nu && w.nu.geef && w.fase === 0 && ik(w.nu.naar)) (document.getElementById('k-nee') || document.querySelector('#deal [data-doe=negeer],#deal [data-doe=klaar],#deal .kn[data-doe=dicht]'))?.click(); return; }
    if (S.vraag && ik(S.vraag.p)) zeg(bedenk(S)); }, 60); });
  const stop = p => p.evaluate(() => clearInterval(window._auto)), foto = async (p, n) => { if (beeld) await p.screenshot({ path: `${beeld}/${n}.png` }); };
  const binnen = async (p, naam) => { await p.fill('#o-naam', naam); await p.click('[data-doe=naam]'); };

  const cA = await nieuw('Anna'), A = await cA.maak(url);
  await A.evaluate(() => { keuze = { mens: [0], soort: 'dobbel', sterkte: 2 }; document.getElementById('start').disabled = false; document.getElementById('start').click(); }); await speel(A);
  await tot(() => A.evaluate(() => !!S && S.rd >= 1), 'Anna speelt alleen', 60000); await stop(A); const voor = await A.evaluate(() => S.rd);
  await A.evaluate(() => MENUBLAD.open()); await wacht(800); await foto(A, '1-menu'); await A.click('#menublad [aria-label="Haal vrienden erbij"]'); await A.fill('#o-hier', 'Anna'); await foto(A, '2-vrienden'); await A.click('[data-doe=vanhier]');
  await tot(() => A.evaluate(() => ONLINE.aan && ONLINE.plek() === 0 && !!S), 'haar potje is een kamer'); eis(await A.evaluate(() => S.rd) >= voor, 'het gaat verder waar het was');
  await wacht(500); await foto(A, '3-kamer'); const code = await A.evaluate(() => ONLINE.code); await A.click('#k-dicht'); await speel(A);

  const cB = await nieuw('Bram', tel); let B = await cB.maak(`${url}#kamer=${code}`); await binnen(B, 'Bram'); await B.waitForSelector('.as-vel'); await foto(B, '4-bram');
  eis(await B.evaluate(() => [...document.querySelectorAll('.as-vel button')].every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.height >= 40; })), 'alles past op de telefoon');
  await B.tap('.as-plekken button:nth-child(3)'); await tot(async () => { const s = await staat(B); return s.plek === 2 && !s.lobby && s.scherm === 2; }, 'Bram neemt een computerspeler over');
  await tot(() => A.evaluate(() => PN[2] === 'Bram'), 'Anna ziet dat'); await foto(A, '5-anna'); await foto(B, '5-bram'); await speel(B);
  await tot(async () => (await staat(A)).mens.join() === '0,2', 'de stand weet dat Bram een mens is', 60000);

  const [cC, cD] = [await nieuw('Cato'), await nieuw('Dirk', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })]; const C = await cC.maak(`${url}#kamer=${code}`), D = await cD.maak(`${url}#kamer=${code}`);
  await binnen(C, 'Cato'); await binnen(D, 'Dirk'); await C.waitForSelector('.as-vel'); await D.waitForSelector('.as-vel'); await wacht(1500); await foto(C, '6-cato'); await foto(D, '6-dirk');
  await Promise.all([C, D].map(p => p.evaluate(() => document.querySelector('.as-plekken button:nth-child(2)').click())));
  await tot(async () => { const l = [(await staat(C)).plek, (await staat(D)).plek].sort((x, y) => x - y).join(); return l === '-1,1'; }, 'twee tegelijk op dezelfde plek: één krijgt hem');
  const L = (await staat(C)).plek < 0 ? C : D; await tot(() => L.locator('.as-plekken button:nth-child(4):not(:disabled)').count(), 'de ander mag opnieuw kiezen'); await foto(L, '7-opnieuw'); await L.click('.as-plekken button:nth-child(4)');
  await tot(async () => (await staat(L)).plek === 3, 'en zit op de laatste plek'); await speel(C); await speel(D);
  await B.close(); const cE = await nieuw('Evi'), E = await cE.maak(`${url}#kamer=${code}`); await binnen(E, 'Evi'); await E.waitForSelector('.as-vel'); await wacht(3000); await foto(E, '8-evi');
  eis(!await E.locator('.as-plekken button:not(:disabled)').count(), 'niemand kan de plek van Bram meteen inpikken');
  B = await cB.maak(`${url}#kamer=${code}`); await tot(async () => { const s = await staat(B); return s.plek === 2 && !s.lobby; }, 'Bram komt terug op zijn eigen plek'); await speel(B);
  const S4 = [A, B, C, D]; await tot(async () => (await Promise.all(S4.map(staat))).every(s => s.einde), 'het potje loopt tot het einde', 300000);
  await tot(async () => new Set((await Promise.all(S4.map(staat))).map(s => s.s)).size === 1, 'iedereen heeft dezelfde eindstand');
  if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].join('\n')); await b.close(); lijn.stop(); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
