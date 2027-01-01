// node test/online.js: twee spelers en een tv in echte browsers, met de proeflijn uit test/lijn.js. Tijdens het potje gaat er
// expres van alles mis: berichtjes raken kwijt, de lijn valt weg, een speler ververst, een speler verdwijnt en komt terug.
// Aan het eind moet iedereen precies dezelfde stand hebben. Heeft playwright en ws nodig (geen onderdeel van de gewone test).
const POORT = +process.env.POORT || 8123, http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, { verlies: .08 }), url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`;
const wacht = ms => new Promise(r => setTimeout(r, ms)), eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed:', t); };
const tot = async (f, t, ms = 25000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed:', t); return; } await wacht(200); } throw Error('Duurde te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [];
  const nieuw = async (naam, o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 760 }, reducedMotion: 'reduce', ...o }); await c.route(/fonts\./, r => r.abort()); c.maak = async u => { const p = await c.newPage(); p.on('pageerror', e => fouten.push(naam + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|WebSocket/.test(m.text()) && fouten.push(naam + ': ' + m.text())); await p.goto(u); return p; }; return c; };
  const staat = p => p.evaluate(() => ({ n: ONLINE.n, s: S && JSON.stringify(S), plek: ONLINE.plek(), lobby: ONLINE.lobby, einde: !!(S && S.einde), rd: S && S.rd, zet: ONLINE.aanZet(), scherm }));
  const speel = p => p.evaluate(() => { ANI.inst.aan = false; tempo = 25; clearInterval(window._auto); window._auto = setInterval(() => { document.getElementById('zo-ok')?.click(); if (!S || S.einde || ONLINE.lobby) return; const w = S.pol && S.pol.wacht;
    if (w) { if (w.nu && w.nu.geef && w.fase === 0 && ONLINE.mens(w.nu.naar)) (document.getElementById(Math.random() < .5 ? 'k-ja' : 'k-nee') || document.querySelector(Math.random() < .5 ? '#deal [data-doe=neem],#deal [data-doe=klaar]' : '#deal [data-doe=negeer],#deal [data-doe=klaar],#deal [data-doe=dicht]'))?.click(); return; }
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

  /* eerst een stukje met animaties */
  await tot(async () => [0, 1].includes((await staat(T)).zet), 'een speler is aan zet'); const { zet: eerst, n: voor } = await staat(T), E = [A, B][eerst]; /* wie begint is geloot */
  await tot(async () => (await staat(E)).zet === eerst, `${['Anna', 'Bram'][eerst]} mag legers neerzetten`); await E.evaluate(() => zeg(bedenk(S))); await tot(async () => (await staat(T)).n > voor, 'de tv krijgt de eerste zet');
  await tot(() => A.evaluate(() => PN.slice(0, 2).join() === 'Anna,Bramb'), 'de namen staan in het spel'); // de proeflijn verliest met opzet berichtjes, dus de naam kan een hartslag later komen
  for (const p of [A, B, T]) await speel(p);
  await tot(async () => (await staat(T)).rd >= 1, 'ronde 1', 60000);
  eis(await T.evaluate(() => !document.querySelector('#hand button') && !document.querySelector('#paneel').getClientRects().length), 'de tv toont geen kaarten en geen vragen');
  eis(await A.evaluate(() => scherm === 0) && await B.evaluate(() => scherm === 1), 'ieder ziet zijn eigen kant'); await foto(T, '3-tv'); await foto(A, '3-anna'); await foto(B, '3-bram');

  console.log('de lijn valt weg'); lijn.stand.dood = true; lijn.verbreek();
  await tot(() => B.evaluate(() => !document.getElementById('obalk').hidden), 'je ziet dat er geen verbinding is'); await foto(B, '4-weg'); lijn.stand.dood = false; lijn.verbreek();
  const n0 = (await staat(T)).n; await tot(async () => (await staat(T)).n > n0 + 8, 'het gaat vanzelf verder');
  console.log('Bram ververst'); await B.reload(); await tot(async () => { const s = await staat(B); return s.plek === 1 && !s.lobby && s.s; }, 'Bram zit weer in het potje'); await speel(B);
  console.log('de tv ververst'); await T.reload(); await tot(async () => (await staat(T)).s, 'de tv doet weer mee'); await speel(T);
  console.log('Bram sluit zijn browser'); await B.close();
  await tot(async () => (await staat(A)).zet === 1, 'er wordt op Bram gewacht', 60000); await wacht(500); await tot(() => A.locator('[data-doe=comp]').count(), 'Anna mag de computer laten spelen', 30000); await foto(A, '5-wachten');
  await A.click('[data-doe=comp]'); const n1 = (await staat(A)).n; await tot(async () => (await staat(A)).n > n1 + 12, 'de computer speelt voor Bram');
  B = await cB.maak(`${url}#kamer=${code}`); await tot(async () => { const s = await staat(B); return s.plek === 1 && !s.lobby && await B.evaluate(() => ONLINE.mens(1)); }, 'Bram komt terug en speelt zelf weer'); await speel(B);
  console.log('de tv gaat uit, die bediende de computerspelers'); await T.close(); const n2 = (await staat(A)).n; await tot(async () => { const s = await staat(A); return s.n > n2 + 25 || s.einde; }, 'een speler neemt dat over', 60000).catch(async e => { console.log(await A.evaluate(() => JSON.stringify([ONLINE.n, ONLINE.verbonden, ONLINE.aanZet(), S.vraag, S.pol.wacht, DEALS.open(), REGIE.bezig, S.rd]))); throw e; });
  T = await cT.maak(`${url}#tv=${code}`); await speel(T);
  console.log('iedereen ververst tegelijk'); await Promise.all([A.reload(), B.reload(), T.reload()]); for (const p of [A, B, T]) await speel(p);
  await tot(async () => (await staat(A)).einde && (await staat(B)).einde && (await staat(T)).einde, 'het potje loopt tot het einde', 420000).catch(async e => { for (const p of [A, B, T]) console.log(await p.evaluate(() => JSON.stringify([ONLINE.n, S && S.rd, ONLINE.verbonden, ONLINE.aanZet(), ONLINE.magDoen(), S && S.vraag, S && S.pol.wacht, DEALS.open(), REGIE.bezig]).slice(0, 500))); throw e; });
  let a, c, d; for (const e = Date.now() + 25000; Date.now() < e; await wacht(500)) { [a, c, d] = [await staat(A), await staat(B), await staat(T)]; if (a.s === c.s && c.s === d.s) break; } // raakt juist het laatste berichtje kwijt, dan herstelt de hartslag dat, en die komt elke 5 seconden
  for (const [w, x] of [['Bram', c], ['de tv', d]]) if (x.s !== a.s) { let i = 0; while (x.s[i] === a.s[i]) i++; console.log(`  Anna (n ${a.n}): ${a.s.slice(i - 90, i + 60)}\n  ${w} (n ${x.n}): ${x.s.slice(i - 90, i + 60)}`); }
  eis(a.n === c.n && c.n === d.n && a.s === c.s && c.s === d.s, `iedereen heeft dezelfde eindstand (n ${a.n})`); await foto(T, '6-einde');
  await A.click('#winnaar [data-w=nieuw]'); await A.click('[data-doe=start]'); await tot(async () => !(await staat(B)).einde && !(await staat(T)).einde, 'nog een potje in dezelfde kamer');
  console.log(`berichtjes ${lijn.stand.berichten}, grootste ${lijn.stand.grootst} tekens`); if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].join('\n'));
  await b.close(); web.close(); lijn.stop(); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
