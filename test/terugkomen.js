// node test/terugkomen.js: iedereen sluit alles, en later komt er één terug, en daarna de tweede. Het potje staat in de browser van elke speler, dus het gaat verder.
// Ook: wat ziet een nieuw toestel dat de link opent terwijl er niemand is? Heeft playwright en ws nodig, net als test/online.js.
const POORT = +process.env.POORT || 8230, http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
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

  const cA = await nieuw('Anna'), cB = await nieuw('Bram', tel); let A = await cA.maak(url); await A.waitForTimeout(1200); await A.click('[data-doe=open]'); await A.fill('#o-naam', 'Anna'); await A.click('[data-doe=nieuw]'); await A.waitForSelector('.oplek.ik');
  const code = await A.evaluate(() => ONLINE.code), link = `${url}#kamer=${code}`; let B = await cB.maak(link); await binnen(B, 'Bram'); await tot(async () => (await staat(B)).plek === 1, 'Bram zit erbij');
  await A.click('[data-doe=start]'); await speel(A); await speel(B); await tot(async () => (await staat(A)).rd >= 2, 'ze spelen tot ronde 2', 120000); await stop(A); await stop(B); await wacht(6500);
  const voor = await staat(A); eis(voor.n === (await staat(B)).n, `allebei bij zet ${voor.n}`); await A.close(); await B.close(); await wacht(20000); console.log('iedereen heeft alles gesloten');

  const cC = await nieuw('Cato', tel), C = await cC.maak(link); await binnen(C, 'Cato'); await wacht(3000); await foto(C, 'leeg'); eis(/niemand/.test(await C.evaluate(() => document.getElementById('olobby').innerText)), 'een nieuw toestel ziet dat er niemand is');
  eis(!await C.locator('[data-doe=zit]:not(:disabled),[data-doe=start]').count(), 'en kan niet per ongeluk een ander potje beginnen');

  await C.evaluate(() => { ONLINE.zit(0); ONLINE.start(2); }); eis(await C.evaluate(() => ONLINE.plek() < 0 && !S), 'ook niet langs een omweg');
  A = await cA.maak(link); await tot(async () => { const s = await staat(A); return s.plek === 0 && !s.lobby && s.n >= voor.n && s.rd >= voor.rd; }, 'Anna komt alleen terug, op haar plek, en het potje is er nog'); await foto(A, 'terug');
  await tot(() => C.locator('.as-vel').count(), 'het nieuwe toestel kan nu vanzelf aanschuiven'); await foto(C, 'nu-wel');
  eis(await C.evaluate(() => [...document.querySelectorAll('.as-plekken button')][1].disabled), 'de plek van Bram is nog van Bram');
  await speel(A); await tot(() => A.locator('#obalk [data-doe=comp]').count(), 'is Bram aan zet, dan mag de computer het voor hem doen', 90000); await A.click('#obalk [data-doe=comp]'); const n1 = (await staat(A)).n; await tot(async () => (await staat(A)).n > n1 + 10, 'Anna speelt alleen verder', 60000); await stop(A);

  B = await cB.maak(url); await wacht(1500); await foto(B, 'begin'); await tot(() => B.locator('[data-doe=verder]').count(), 'Bram heeft de link niet meer, maar ziet Naar kamer op het beginscherm'); await B.evaluate(() => document.querySelector('[data-doe=verder]').click());
  await tot(async () => { const s = await staat(B); return s.plek === 1 && !s.lobby && s.n >= n1 && await B.evaluate(() => ONLINE.mens(1)); }, 'Bram komt later terug op zijn eigen plek'); await speel(A); await speel(B); const n2 = (await staat(B)).n; await tot(async () => (await staat(B)).n > n2 + 15, 'ze spelen samen verder', 60000);
  await stop(A); await stop(B); await A.close(); await B.close(); await C.close(); await wacht(1000);
  B = await cB.maak(link); await tot(async () => { const s = await staat(B); return s.plek === 1 && !s.lobby && s.n > n2; }, 'nog een keer alles dicht: nu komt Bram als eerste terug');
  if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].join('\n')); await b.close(); lijn.stop(); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
