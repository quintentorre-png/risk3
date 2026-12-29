// node test/eerstehand.js: komen je eerste kaarten groot in beeld, wacht het spel op Verder, en past het op elk scherm? Kijkt ook naar de kaart van een speler.
// Heeft playwright nodig, net als test/uitleg.js. Met BEELD=map komen er schermbeelden in die map.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, poort = +process.env.POORT || 8143, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(poort);
const wacht = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), fouten = [];
  for (const [wie, w, h, tel] of [['computer', 1440, 810], ['telefoon op zijn kant', 844, 390, 1], ['telefoon rechtop', 390, 844, 1]]) {
    const eis = (x, t) => { if (!x) throw Error(`Mislukt (${wie}): ${t}`); console.log(`  goed (${wie}): ${t}`); };
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tel, isMobile: !!tel }), p = await c.newPage(); p.setDefaultTimeout(40000); p.on('pageerror', e => fouten.push(wie + ': ' + e.message));
    const foto = async n => { if (beeld) await p.screenshot({ path: `${beeld}/${wie} ${n}.jpg`, type: 'jpeg', quality: 88 }); };
    await p.goto(`http://localhost:${poort}/`); const q = tel ? await (await p.waitForSelector('#draai')).contentFrame() : p; await q.waitForSelector('#start', { state: 'attached' });
    await q.evaluate(() => { S = nieuwePol(nieuwSpel({ mens: [0], soort: 'dobbel', sterkte: 1, zaad: 7 })); scherm = 0; document.getElementById('begin').hidden = true; document.getElementById('spel').hidden = false; for (;;) { const O = JSON.parse(JSON.stringify(S)), v = S.vraag, a = bedenk(S); zet2(S, a); if (S.rd) { for (let p = 0; p < 4; p++) S.up[p] = p === 1 ? [3, 5] : []; leeg(); bewaar(v, a); naAni(O, v, a); return; } } });
    await wacht(800); await q.evaluate(() => document.getElementById('zegelopen').click()); await wacht(300); eis(await q.evaluate(() => !EERSTEHAND.nu()), 'eerst de zegels'); await q.click('#zo-ok');
    await q.waitForFunction(() => EERSTEHAND.nu()); await wacht(1200); await foto('hand 1'); await q.waitForFunction(() => document.activeElement && document.activeElement.id === 'eh-ok'); await wacht(300); await foto('hand 2');
    eis(await q.evaluate(() => [...document.querySelectorAll('.eh-k,#eh-ok,#eerstehand .naamband')].every(e => { const r = e.getBoundingClientRect(); return r.width > 40 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })), 'alles past in beeld');
    eis(await q.evaluate(() => document.querySelectorAll('.eh-k img[src*="heel"]').length === S.hand[0].length), 'alle kaarten liggen open');
    const voor = await q.evaluate(() => JSON.stringify(S)); if (tel) { await q.click('.eh-k:nth-child(2)'); await wacht(400); await foto('hand 3 groot'); eis(await q.evaluate(() => { const r = document.querySelector('.eh-k.op').getBoundingClientRect(); return r.height > innerHeight * .8 || r.width > innerWidth * .8; }), 'een tik maakt een kaart groot'); await q.click('.eh-k:nth-child(2)'); await wacht(300); }
    await wacht(1500); eis(voor === await q.evaluate(() => JSON.stringify(S)), 'het spel wacht'); await q.click('#eh-ok'); await wacht(350); await foto('hand 4 weg');
    await q.waitForFunction(() => !EERSTEHAND.nu()); await wacht(250); await foto('hand 5'); eis(await q.evaluate(() => document.querySelectorAll('#hand button[data-c]').length === S.hand[0].length && !document.querySelector('.eerste-hand')), 'ze liggen in je hand');
    await q.waitForFunction(s => JSON.stringify(S) !== s || S.vraag.p === 0, voor); eis(true, 'en het spel gaat verder');
    /* de kaart van een speler */
    await q.evaluate(() => { clearTimeout(klok); aniNr++; REGIE.stop(); if (ZEGELOPEN.nu()) document.getElementById('zo-ok').click(); /* bood een computer net een deal aan, dan ligt die over de namen: leg hem weg */ if (S.pol) S.pol.wacht = null; teken(); clearTimeout(klok); }); await wacht(500);
    for (const p_ of [1, 2, 3, 0]) {
      await q.evaluate(() => { clearTimeout(klok); }); await (tel ? q.tap(`.z-naam[data-p="${p_}"]`) : q.click(`.z-naam[data-p="${p_}"]`)); await wacht(200); if (p_ === 1) await foto('speler 1 komt'); await wacht(1500); await foto('speler ' + p_);
      eis(await q.evaluate(p => { const r = document.querySelector('.xs').getBoundingClientRect(); return UITLEG.nu().wat === p && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && [...document.querySelectorAll('.xs .rij b')].every(b => b.textContent === b.dataset.plus + b.dataset.n); }, p_), 'portret ' + p_ + ' past en telt goed');
      await q.click('.xs', { position: { x: 60, y: 90 } }); await wacht(150); eis(await q.evaluate(() => !UITLEG.nu()), 'een klik op de kaart sluit hem'); await wacht(750);
    }
    await c.close();
  }
  await b.close(); web.close(); if (fouten.length) throw Error(fouten.join('\n')); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
