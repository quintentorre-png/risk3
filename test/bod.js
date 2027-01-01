// Voorstellen buiten je beurt: twee mensen en een tv in één kamer, met een lijn die berichtjes kwijtraakt en een keer wegvalt.
// Beide mensen doen de hele tijd voorstellen en antwoorden daarop, ook tegelijk. Aan het eind moet iedereen dezelfde stand hebben.
// node test/bod.js   Heeft 'ws' en 'playwright' nodig, net als test/online.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), wortel = path.join(__dirname, '..');
const POORT = +process.env.POORT || 8140, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, { verlies: .12 }), url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`;
const wacht = ms => new Promise(r => setTimeout(r, ms)), eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed: ' + t); };
const tot = async (f, t, ms = 30000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed: ' + t); return; } await wacht(120); } throw Error('Duurt te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [];
  const nieuw = async (naam, link) => { const c = await b.newContext({ viewport: { width: 1100, height: 700 }, reducedMotion: 'reduce' }); await c.route(/fonts\./, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => fouten.push(`${naam}: ${e.stack}`)); await p.goto(link); return p; };
  const A = await nieuw('Anna', url); await A.click('[data-doe=open]'); await A.fill('#o-naam', 'Anna'); await A.click('[data-doe=nieuw]'); await A.waitForSelector('.oplek.ik'); const code = await A.evaluate(() => ONLINE.code);
  const T = await nieuw('tv', `${url}#tv=${code}`), B = await nieuw('Bram', `${url}#kamer=${code}`); await B.fill('#o-naam', 'Bram'); await B.click('[data-doe=naam]');
  for (const p of [A, B, T]) await tot(() => p.evaluate(() => ONLINE.echt(0) && ONLINE.echt(1)), 'iedereen zit');
  await A.click('[data-doe=start]'); for (const p of [B, T]) await tot(() => p.evaluate(() => !ONLINE.lobby && !!S), 'het potje begint');
  /* gewoon spelen, en tussendoor voorstellen: nooit alleen in de eigen beurt */
  const speel = p => p.evaluate(() => { ANI.inst.aan = false; tempo = 25; window.TEL = { doe: 0, buiten: 0, ja: 0, nee: 0, tegen: 0, weg: 0 };
    setInterval(() => { if (!S || S.einde || ONLINE.lobby) return; const w = S.pol.wacht; if (w) { if (w.nu && w.nu.geef && w.fase === 0 && ONLINE.mens(w.nu.naar)) (document.getElementById('k-nee') || document.querySelector('#deal [data-doe=negeer],#deal [data-doe=klaar],#deal [data-doe=dicht]'))?.click(); return; } if (S.vraag && ONLINE.mens(S.vraag.p)) zeg(bedenk(S)); }, 60);
    const ik = ONLINE.plek(); if (ik >= 0) setInterval(() => { if (!S || S.einde || ONLINE.lobby || S.fase !== 'ronde') return; const r = Math.random();
      for (const x of BOD.voor(ik)) { if (r < .5) { BOD.zeg(x.id, 'ja'); TEL.ja++; } else if (r < .7) { BOD.zeg(x.id, 'nee'); TEL.nee++; } else if (r < .85) { BOD.tegen(x.id, { geef: [{ k: 'vrede', f: 5 }], vraag: x.geef }); TEL.tegen++; } }
      if (r < .1) for (const x of BOD.van(ik)) { BOD.zeg(x.id, 'weg'); TEL.weg++; }
      if (r > .5) { const naar = r > .7 ? 1 - ik : 2 + (r > .6), o = [{ k: 'vrede' }, { k: 'vrede', f: 5 }]; BOD.doe({ van: ik, naar, geef: [o[Math.random() * 2 | 0]], vraag: [o[Math.random() * 2 | 0]] }); TEL.doe++; if (S.vraag.p !== ik) TEL.buiten++; } }, 260); });
  for (const p of [A, B, T]) await speel(p);
  await tot(() => T.evaluate(() => S.rd >= 2), 'ronde 2', 150000); console.log('de lijn valt weg'); lijn.stand.dood = true; lijn.verbreek(); await wacht(6000); lijn.stand.dood = false;
  const einde = p => p.evaluate(() => !!S && !!S.einde); const kijk = setInterval(async () => { if (process.env.KIJK) console.log((await Promise.all([A, B, T].map(p => p.evaluate(() => [ONLINE.verbonden, ONLINE.n, S.rd, S.beurt, ONLINE.aanZet(), ONLINE.magDoen(), JSON.stringify(S.vraag).slice(0, 60), S.pol.wacht && JSON.stringify(S.pol.wacht).slice(0, 80), BOD.alles().length].join())))).join(' || ')); }, 8000);
  await tot(async () => await einde(A) && await einde(B) && await einde(T), 'het potje loopt tot het einde', 420000); clearInterval(kijk); await wacht(5000);
  const st = await Promise.all([A, B, T].map(p => p.evaluate(() => ({ s: JSON.stringify(S), n: ONLINE.n, bod: S.pol.bod || [], deals: S.pol.praat.filter(m => m.t === 'deal' && m.ja).length, tel: window.TEL }))));
  console.log('Anna', JSON.stringify(st[0].tel), 'Bram', JSON.stringify(st[1].tel), 'deals onder de laatste berichten', st[0].deals);
  eis(st[0].s === st[1].s && st[1].s === st[2].s, `iedereen heeft dezelfde eindstand (n ${st[0].n})`); eis(new Set(st[0].bod).size === st[0].bod.length && st[0].bod.length > 10, `elk voorstel is hooguit één keer verwerkt (laatste ${st[0].bod.length})`);
  eis(st[0].tel.buiten + st[1].tel.buiten > 5, 'er zijn voorstellen gedaan buiten de eigen beurt'); if (fouten.length) throw Error('Fouten in de pagina:\n' + [...new Set(fouten)].slice(0, 5).join('\n')); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
