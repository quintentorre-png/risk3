// Een deal online: Anna op de computer, Bram op een telefoon. Bram doet een voorstel in de beurt van Anna, met echte tikken;
// Anna krijgt een brief en doet een tegenvoorstel, Bram neemt het aan. Daarna moet iedereen dezelfde stand hebben.
// node test/ontmoeting.js [breedte x hoogte]   FOTO=map maakt beelden. Heeft 'ws' en 'playwright' nodig, net als test/online.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), wortel = path.join(__dirname, '..');
const POORT = +process.env.POORT || 8170, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(POORT + 1);
require('./lijn.js')(POORT, {}); const url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`, [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
const wacht = ms => new Promise(r => setTimeout(r, ms)), eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed: ' + t); };
const tot = async (f, t, ms = 30000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed: ' + t); return; } await wacht(100); } throw Error('Duurt te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = []; let nr = 0;
  const nieuw = async (naam, link, o) => { const c = await b.newContext(o); await c.route(/fonts\./, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => fouten.push(`${naam}: ${e.stack}`)); await p.goto(link); return p; };
  const foto = async (p, t) => { await wacht(500); if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/deal-${nr++}-${t}.png` }); };
  const A = await nieuw('Anna', url, { viewport: { width: 1280, height: 800 } }); await A.click('[data-doe=open]'); await A.fill('#o-naam', 'Anna'); await A.click('[data-doe=nieuw]'); await A.waitForSelector('.oplek.ik'); const code = await A.evaluate(() => ONLINE.code);
  const B = await nieuw('Bram', `${url}#kamer=${code}`, { viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); await B.fill('#o-naam', 'Bram'); await B.click('[data-doe=naam]');
  for (const p of [A, B]) await tot(() => p.evaluate(() => ONLINE.echt(0) && ONLINE.echt(1)), 'iedereen zit');
  await A.click('[data-doe=start]'); for (const p of [A, B]) await tot(() => p.evaluate(() => !ONLINE.lobby && !!S), 'het potje begint'); await tot(async () => !(await A.$('#begin-dek')) && !(await B.$('#begin-dek')), 'de begin-animatie is voorbij');
  await B.evaluate(() => OSCHERM.kies('kaarten'));
  /* spelen tot Anna haar beurt heeft; dan blijft zij stilstaan */
  for (const p of [A, B]) await p.evaluate(() => { ANI.inst.aan = false; tempo = 20; window.RIJD = 1; setInterval(() => { if (!window.RIJD || !S || S.einde || !S.vraag) return; if (DEALS.open()) { document.querySelector('#deal [data-doe=negeer],#deal [data-doe=dicht]')?.click(); return; } const w = S.pol.wacht; if (w) { if (w.nu && w.nu.geef && w.fase === 0 && w.nu.naar === ONLINE.plek()) DEALS.aanbod(); return; } if (S.vraag.p !== ONLINE.plek()) return; if (ONLINE.plek() === 0 && S.vraag.t === 'beurt' && S.rd >= 1) return; zeg(bedenk(S)); }, 40); });
  const weg = p => p.evaluate(() => { for (let i = 0; i < 9 && ZEGELOPEN.nu(); i++) document.getElementById('zo-ok')?.click(); if (EERSTEHAND.nu()) EERSTEHAND.sluit(); });   // een nieuw zegel of je eerste hand ligt over alles heen
  const rust = () => tot(() => A.evaluate(() => S.vraag && S.vraag.t === 'beurt' && S.vraag.p === 0 && !S.pol.wacht && ONLINE.magDoen()), 'Anna is aan de beurt', 60000); await rust(); for (const p of [A, B]) await p.evaluate(() => { RIJD = 0; });
  await tot(() => B.evaluate(() => S.vraag && S.vraag.p === 0 && DEALS.kan()), 'Bram ziet dat'); await foto(B, 'wacht');
  /* past alles, en is er niets te schuiven */
  const past = async (p, wat) => { const uit = await p.evaluate(() => [...document.querySelectorAll('#deal button,#deal h3,#deal .o1')].filter(e => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden' && (r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2); }).map(e => e.className + ' ' + e.innerText).concat(document.documentElement.scrollHeight > innerHeight + 1 ? ['schuift'] : [])); if (uit.length) await foto(p, 'past-niet'); eis(!uit.length, `${wat} past op het scherm${uit.length ? ': ' + uit.join(' | ') : ''}`); };
  const tik = async s => { await weg(B); await B.tap(s, { timeout: 4000 }); await wacht(120); };
  await tik('#tel [data-t=praat]'); eis(await B.evaluate(() => DEALS.open()), 'het dealscherm opent op de telefoon, in de beurt van een ander'); await past(B, 'het dealscherm'); await foto(B, 'open');
  /* staat Anna nog klein ernaast, dan eerst op haar tikken; daarna alles uitzetten waar het venster zelf mee begon */
  if (await B.$('#deal [data-doe=kijk0]')) await tik('#deal [data-doe=kijk0]'); await foto(B, 'anna');
  for (let i = 0; i < 6; i++) { const e = await B.$('#deal .dl-tegel[aria-pressed=true]'); if (!e) break; await e.tap(); await wacht(60); } eis(await B.evaluate(() => document.querySelector('#deal [data-doe=stuur0]').disabled), 'een leeg voorstel kan niet weg');
  await tik('#deal [data-kant=mij][data-id=aanval][data-q="2"]'); await past(B, 'met een ding erin');
  await tik('#deal [data-kant=hem][data-id=vrede]'); await foto(B, 'kies-gebied'); await past(B, 'een gebied kiezen');
  await B.evaluate(() => { const f = document.querySelector('#deal .kan[data-f]'); if (f) f.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await wacht(150); await past(B, 'twee dingen'); await foto(B, 'klaar');
  const n0 = await A.evaluate(() => ONLINE.n); await tik('#deal [data-doe=stuur0]'); await tot(() => B.evaluate(() => !DEALS.open() && BOD.van(1).length === 1), 'het voorstel is weg');
  await tot(() => A.evaluate(() => !document.getElementById('dealbrieven').hidden), 'Anna krijgt een brief'); await foto(A, 'brief');
  await weg(A); await wacht(300); await A.click('#dealbrieven button', { force: true }); await past(A, 'het voorstel van Bram'); eis(await A.evaluate(() => !!document.querySelector('#deal .dl-ding .land')), 'je ziet om welk gebied het gaat'); await foto(A, 'gelezen');
  await A.click('#deal [data-doe=anders]'); await A.click('#deal [data-kant=mij][data-id=aanval][data-q="2"]'); await foto(A, 'tegen'); await A.click('#deal [data-doe=stuur1]');
  await tot(() => B.evaluate(() => !document.getElementById('dealbrieven').hidden), 'Bram krijgt het tegenvoorstel'); await foto(B, 'brief'); await B.tap('#dealbrieven button', { force: true }); await past(B, 'het tegenvoorstel'); await foto(B, 'tegenvoorstel');
  eis(await B.evaluate(() => WV.D.mij.map(t => t.k).join() + '/' + WV.D.hem.map(t => t.k).join()) === 'aanval/vrede,aanval', 'met aan elke kant wat Anna erin legde');
  eis(await A.evaluate(() => !S.pol.praat.some(m => m.t === 'deal' && m.ja && m.van + m.naar === 1)), 'zolang niemand ja zegt is er niets afgesproken');
  await tik('#deal [data-doe=neem]'); await tot(() => B.evaluate(() => !DEALS.open()), 'Goed sluit het venster');
  await tot(() => A.evaluate(n => ONLINE.n > n && S.pol.bod.length > 0, n0), 'Anna voert de afspraak uit');
  await tot(async () => { const [x, y] = await Promise.all([A, B].map(p => p.evaluate(() => JSON.stringify(S)))); return x === y; }, 'iedereen heeft dezelfde stand');
  eis(await B.evaluate(() => S.pol.praat.some(m => m.t === 'deal' && m.ja && (m.van === 0 && m.naar === 1 || m.van === 1 && m.naar === 0))), 'de afspraak staat in de stand');
  /* een open venster houdt het spel niet tegen */
  await tik('#tel [data-t=praat]'); const b0 = await B.evaluate(() => S.beurt); await A.evaluate(() => { RIJD = 1; zeg({ k: 'pas' }); });
  await tot(() => B.evaluate(x => S.beurt !== x || S.vraag.p !== 0, b0), 'het spel loopt door terwijl Bram het venster openheeft'); eis(await B.evaluate(() => DEALS.open()), 'en het venster blijft open');
  if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].slice(0, 5).join('\n')); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
