// node test/manakeus.js: komt de vraag om een minor arcana bij te leggen op het goede moment, klopt wat je betaalt, en past het op elk scherm?
// Heeft playwright nodig, net als test/uitleg.js. Met BEELD=map komen er schermbeelden in die map.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, poort = +process.env.POORT || 8147, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(poort);
const wacht = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), fouten = [];
  const kijk = async ([wie, w, h, tel]) => {
    const eis = (x, t) => { if (!x) throw Error(`Mislukt (${wie}): ${t}`); console.log(`  goed (${wie}): ${t}`); };
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tel, isMobile: !!tel }), pag = await c.newPage(); pag.setDefaultTimeout(20000); pag.on('pageerror', e => fouten.push(`${wie}: ${e.message}`));
    await pag.goto(`http://localhost:${poort}/`); const p = tel ? await (await pag.waitForSelector('#draai')).contentFrame() : pag; await p.waitForSelector('#start', { state: 'attached' });
    /* de computers spelen tot jij in ronde 3 aan de beurt bent; daarna krijg jij de kaart en de minor arcana die de proef nodig heeft */
    const zet = (hand, klein) => p.evaluate(([hand, klein]) => { clearTimeout(klok); ANI.inst.aan = false; if (!window.BEGIN) for (let z = 1, k = false; !k; z++) { S = nieuwePol(nieuwSpel({ mens: [], zaad: z })); let n = 0; while (!S.einde && n++ < 5000 && !(k = S.rd === 3 && S.vraag && S.vraag.t === 'beurt' && S.vraag.p === 0 && bouwbaar(S, 0).length > 1)) zet2(S, bedenk(S)); window.BEGIN = JSON.stringify(S); }
      S = JSON.parse(window.BEGIN); S.mens = [0]; S.hand[0] = hand; S.klein[0] = S.kstapel.slice(0, klein); S.up[0] = []; S.af[0] = []; scherm = 0; stapelTerug = []; leeg(); teken(); ANI.inst.aan = true; }, [hand, klein]);
    const stand = () => p.evaluate(() => ({ open: MANAKEUS.open, klein: S.klein[0].length, hand: S.hand[0].slice(), t: S.vraag && S.vraag.t }));
    /* de kaart spelen en de steden bouwen waar de computer ze zou zetten, tot er iets anders wordt gevraagd */
    const speel = c => p.evaluate(c => { zeg({ k: 'effect', c }); let n = 0; while (n++ < 9 && S.vraag && S.vraag.p === 0 && ['bouw', 'plek'].includes(S.vraag.t)) zeg(bedenk(S)); }, c);
    const kies = async k => { await p.locator(`#manakeus [data-k="${k}"]`).click(); await p.waitForFunction(() => !MANAKEUS.open); };
    const foto = n => beeld && pag.screenshot({ path: path.join(beeld, `${wie.replace(/ /g, '-')}-${n}.jpg`), type: 'jpeg', quality: 85 });
    const past = async n => { await wacht(1300); await foto(n); eis(await p.evaluate(() => [...document.querySelectorAll('#manakeus button, #manakeus h2, #manakeus .mk-beurs span')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }) && [...document.querySelectorAll('.mk-keus>b,.mk-prijs')].every(e => e.scrollWidth <= e.clientWidth + 1)), `${n} past helemaal in beeld`); };

    const open = () => p.waitForFunction(() => MANAKEUS.open); let s;
    await zet([6, 9], 2); await speel(6); await open(); eis((await stand()).t === 'extra', 'De Bouwmeester vraagt na 2 steden of je er nog een bouwt'); await past('bouwmeester');
    await kies('a'); s = await stand(); eis(s.klein === 2 && s.t !== 'extra', 'Zo is het goed kost niets');
    await zet([6, 9], 2); await speel(6); await open(); await wacht(1300); await kies('b'); s = await stand(); eis(s.klein === 1 && s.t === 'bouw', 'nog een stad kost 1 minor arcana');
    await zet([6, 9], 0); await speel(6); await wacht(600); s = await stand(); eis(!s.open && s.t !== 'extra', 'zonder minor arcana komt de vraag niet');
    await c.close();
  };
  await Promise.all([['computer', 1440, 810], ['klein venster', 1000, 640], ['telefoon rechtop', 390, 844, 1], ['telefoon op zijn kant', 844, 390, 1]].filter(x => !process.argv[2] || x[0].startsWith(process.argv[2])).map(kijk));
  if (fouten.length) throw Error(fouten.join('\n')); console.log('alles goed'); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
