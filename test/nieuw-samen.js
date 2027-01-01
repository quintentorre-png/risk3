// node test/nieuw-samen.js [zaad]: drie spelers in echte browsers in een kamer van de testversie (nieuw/), met de proeflijn uit test/lijn.js.
// Er raken berichtjes kwijt, de lijn valt weg, iemand ververst, iemand verdwijnt en komt terug. Aan het eind heeft iedereen dezelfde stand.
// Heeft playwright en ws nodig (geen onderdeel van de gewone test). BEELD=map maakt schermfoto's.
const POORT = +process.env.POORT || 8423, http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || '' }); r.end(d); }); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, { verlies: .06, dubbel: .05, traag: .03 }), url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`;
const wacht = ms => new Promise(r => setTimeout(r, ms)), goed = t => console.log('  goed:', t);
const tot = async (f, t, ms = 25000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { goed(t); return; } await wacht(150); } throw Error('Duurde te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [], open = [];
  const mens = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 720 }, ...o }); return async u => { const p = await c.newPage(); p.on('pageerror', e => fouten.push(e.stack)); p.on('console', m => m.type() === 'error' && !/WebSocket/.test(m.text()) && fouten.push(m.text())); await p.goto(u); return p; }; };
  const foto = async (p, n) => { if (process.env.BEELD) await p.screenshot({ path: `${process.env.BEELD}/${n}.png` }); };
  const st = p => p.evaluate(() => ({ n: KAMER.n, w: KAMER.w, s: S && JSON.stringify(S), plek: KAMER.plek(), lobby: KAMER.lobby, vel: VEL.soort, rd: S && S.rd, einde: !!(S && S.einde), wie: S && S.vraag && S.vraag.p, mens: S && S.mens, namen: PN.join() }));
  /* laat een scherm vanzelf spelen, via dezelfde weg als een echte tik */
  const speel = p => p.evaluate(() => { TEMPO.fill(.02); clearInterval(window._auto); window._auto = setInterval(() => { if (uitslagTot) { naUitslag(); return; } if (VEL.soort === 'kaarten') VEL.weg(); if (aanZet()) zetMens(bedenk(S)); }, 25); });
  const mA = await mens(), mB = await mens({ reducedMotion: 'reduce', viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), mC = await mens({ reducedMotion: 'reduce', viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  const A = await mA(url); await wacht(2500); await A.click('[data-doe=samen]', { force: true }); await foto(A, '1-samen'); await A.click('[data-k=open]'); await A.fill('#l-naam', 'Anna'); await A.click('[data-k=s0]');
  const code = await A.evaluate(() => KAMER.code), kamer = `${url}#kamer=${code}`; console.log('kamer', code);
  let B = await mB(kamer), C = await mC(kamer); await tot(async () => (await st(B)).vel === 'lobby' && await B.evaluate(() => KAMER.lijn.binnen && KAMER.stoel[0].naam === 'Anna'), 'Bram ziet Anna zitten');
  await B.fill('#l-naam', 'Bram<b>'); await B.click('[data-k=s1]'); await C.fill('#l-naam', 'Cleo'); await C.click('[data-k=s3]');
  await tot(async () => (await st(A)).namen === 'Anna,Bramb,Geel,Cleo', 'Anna ziet iedereen, zonder opmaak in de namen'); await foto(A, '2-kamer'); await foto(B, '2-telefoon'); await foto(C, '2-liggend');
  await A.click('[data-k=begin]'); await tot(async () => !(await st(B)).lobby && !(await st(C)).lobby, 'het potje begint overal');
  await wacht(600); await foto(A, '3-anna'); await foto(B, '3-bram'); await foto(C, '3-cleo');
  if (await A.evaluate(() => zicht) !== 0 || await B.evaluate(() => zicht) !== 1 || await C.evaluate(() => zicht) !== 3) throw Error('niet ieder ziet zijn eigen kaarten');
  for (const p of [A, B, C]) await speel(p); await tot(async () => (await st(A)).rd >= 2, 'ronde 2', 90000);

  console.log('de lijn valt weg'); lijn.stand.dood = true; lijn.verbreek(); await tot(() => B.evaluate(() => !KAMER.lijn.binnen), 'geen verbinding'); await foto(B, '4-weg'); lijn.stand.dood = false; lijn.verbreek();
  let n = (await st(A)).n; await tot(async () => (await st(A)).n > n + 10, 'het gaat vanzelf verder', 40000);
  console.log('Bram ververst'); await B.reload(); await tot(async () => { const s = await st(B); return s.plek === 1 && !s.lobby && s.s; }, 'Bram zit weer in het potje'); await speel(B);
  console.log('Bram sluit zijn browser'); await B.close(); await tot(async () => (await st(A)).wie === 1 && await A.locator('[data-over]').count(), 'Anna mag de computer laten spelen', 90000); await foto(A, '5-weg');
  await A.click('[data-over]'); n = (await st(A)).n; await tot(async () => (await st(A)).n > n + 10, 'de computer speelt voor Bram', 40000);
  B = await mB(kamer); await tot(async () => { const s = await st(B); return s.plek === 1 && !s.lobby && s.mens && s.mens.includes(1); }, 'Bram komt terug en speelt zelf weer'); await speel(B);
  console.log('iedereen ververst tegelijk'); await Promise.all([A, B, C].map(p => p.reload())); for (const p of [A, B, C]) await speel(p);
  await tot(async () => (await Promise.all([A, B, C].map(st))).every(s => s.einde), 'het potje loopt tot het einde', 300000);
  await tot(async () => { const [a, c, d] = await Promise.all([A, B, C].map(st)); return a.n === c.n && c.n === d.n && a.s === c.s && c.s === d.s; }, 'iedereen heeft dezelfde eindstand'); await foto(B, '6-einde');
  for (const p of [A, B, C]) await p.evaluate(() => clearInterval(window._auto));
  await A.click('[data-k=nieuw]'); await A.click('[data-k=begin]'); await tot(async () => (await Promise.all([B, C].map(st))).every(s => !s.einde && !s.lobby && s.vel === null), 'nog een potje in dezelfde kamer');
  const D = await (await mens())(kamer); await D.fill('#l-naam', 'Dirk'); await tot(() => D.evaluate(() => !!S), 'een vierde ziet het lopende potje'); await foto(D, '7-later'); await D.click('[data-k=s2]'); await tot(async () => (await st(A)).mens.includes(2) && (await st(D)).vel !== 'kaarten', 'Dirk neemt een plek van de computer over');
  console.log(`berichtjes ${lijn.stand.berichten}, grootste ${lijn.stand.grootst} tekens`); if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].join('\n'));
  await b.close(); web.close(); lijn.stop(); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
