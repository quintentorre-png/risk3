// node test/hand.js: liggen je kaarten er altijd? Na verversen, als anderen onderhandelen, en als het venster van maat verandert. Heeft playwright nodig, net als test/online.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
web.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fouten = []; p.on('pageerror', e => fouten.push(e.message));
  const zicht = async (wat, klein) => { await p.waitForTimeout(1200); const [hand, zien] = await p.evaluate(k => [S.hand[2].length, [...document.querySelectorAll(k && !KAARTRAND.aan() ? '.t-kaart' : '#hand button[data-c]')].filter(x => x.getBoundingClientRect().width > 30 && +getComputedStyle(x).opacity > .5).length], klein); if (!hand || zien !== hand) throw Error(`${wat}: ${zien} van de ${hand} kaarten te zien`); console.log('  goed:', wat); };
  try {
    await p.goto(`http://127.0.0.1:${web.address().port}/`); await p.waitForTimeout(800);
    await p.evaluate(() => { for (let z = 5; ; z++) { const t = nieuwePol(nieuwSpel({ mens: [2], zaad: z })); let n = 0; while (n++ < 900 && t.vraag && !(t.rd >= 2 && t.vraag.t === 'beurt' && t.vraag.p === 2 && t.hand[2].length > 3)) antwoord(t, bedenk(t)); if (t.vraag) { S = t; break; } } scherm = 2; bewaar(); verder(); });
    await zicht('in je beurt'); await p.reload(); await zicht('na verversen');
    await p.setViewportSize({ width: 1280, height: 585 }); await zicht('laag venster', true); await p.setViewportSize({ width: 1536, height: 864 }); await zicht('weer een groot venster');
    await p.evaluate(() => { S.pol.wacht = { rij: [], fase: 0, nu: { t: 'deal', van: 0, naar: 1, geef: [{ k: 'kaart' }], vraag: [{ k: 'vrede' }], tot: S.rd } }; teken(); }); await zicht('terwijl anderen onderhandelen');
    if (fouten.length) throw Error(fouten.join('\n')); console.log('Alles goed.'); process.exit(0);
  } catch (e) { console.error(e.message); process.exit(1); }
});
