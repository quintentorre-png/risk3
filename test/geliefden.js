// node test/geliefden.js: gaat het dealscherm vanzelf open als je De Geliefden speelt? Ook na Terug, in een nieuw potje, en op een telefoon. Heeft playwright nodig.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
const potje = () => { if (!window.OUD) for (let z = 5; ; z++) { const t = nieuwePol(nieuwSpel({ mens: [2], zaad: z })); let n = 0;
  while (n++ < 900 && t.vraag && !(t.rd >= 2 && t.vraag.t === 'beurt' && t.vraag.p === 2 && t.hand[2].includes(8) && t.hand[2].length > 2)) antwoord(t, bedenk(t)); if (t.vraag) { t.mana[2] = 0; window.OUD = JSON.stringify(t); break; } }
  S = JSON.parse(window.OUD); stapelTerug = []; scherm = 2; leeg(); verder(); };
web.listen(0, async () => {
  const b = await chromium.launch(); let fout = 0;
  for (const [wat, opzet] of [['computer', { viewport: { width: 1536, height: 730 } }], ['telefoon', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]]) {
    const pagina = await (await b.newContext(opzet)).newPage(); pagina.on('pageerror', e => { fout++; console.log(wat, e.message); });
    try {
      await pagina.goto(`http://127.0.0.1:${web.address().port}/`); await pagina.waitForTimeout(3000);
      let p; for (let i = 0; i < 40 && !p; i++) { for (const f of pagina.frames()) if (await f.evaluate(() => typeof nieuwePol === 'function' && typeof OSCHERM !== 'undefined').catch(() => false)) p = f; if (!p) await pagina.waitForTimeout(500); } // op een telefoon draait het spel in een venster dat meekantelt
      if (!p) throw Error('het spel laadt niet');
      const open = async (moet, k) => { await pagina.waitForTimeout(2500); if (await p.evaluate(() => DEALS.open()) !== moet) throw Error(`${k}: het dealscherm is ${moet ? 'dicht' : 'open'}`); };
      const speel = () => p.evaluate(() => zeg({ k: 'effect', c: 8 }));
      await p.evaluate(potje); await open(false, 'begin'); await speel(); await open(true, 'gespeeld');
      if (process.env.FOTO) await pagina.screenshot({ path: `${process.env.FOTO}-${wat}.png` });
      await p.evaluate(() => WV.sluit()); await open(false, 'zelf gesloten'); await p.evaluate(() => teken()); await open(false, 'blijft dicht');
      await p.evaluate(() => terug()); await open(false, 'na Terug'); await speel(); await open(true, 'opnieuw gespeeld na Terug'); await p.evaluate(() => WV.sluit());
      await p.evaluate(potje); await open(false, 'nieuw potje'); await speel(); await open(true, 'gespeeld in een nieuw potje');
    } catch (e) { fout++; console.log(wat, e.message); }
  }
  console.log(fout ? `${fout} fouten` : 'Alles goed.'); process.exit(fout ? 1 : 0);
});
