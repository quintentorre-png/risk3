// node test/manakeus.js: komt het blad om mana bij te betalen op het goede moment, klopt wat je betaalt, en past het op elk scherm?
// Heeft playwright nodig, net als test/uitleg.js. Met BEELD=map komen er schermbeelden in die map.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, poort = +process.env.POORT || 8147, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(poort);
const wacht = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), fouten = [];
  const kijk = async ([wie, w, h, tel]) => {
    const eis = (x, t) => { if (!x) throw Error(`Mislukt (${wie}): ${t}`); console.log(`  goed (${wie}): ${t}`); };
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tel, isMobile: !!tel }), p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', e => fouten.push(`${wie}: ${e.message}`));
    await p.goto(`http://localhost:${poort}/`); await p.waitForSelector('#start', { state: 'attached' });
    /* de computers spelen tot jij in ronde 3 aan de beurt bent; daarna krijg jij de kaart en de mana die de proef nodig heeft */
    const zet = (hand, mana, up = []) => p.evaluate(([hand, mana, up]) => { clearTimeout(klok); ANI.inst.aan = false; if (!window.BEGIN) for (let z = 1, k = false; !k; z++) { S = nieuwePol(nieuwSpel({ mens: [], soort: 'dobbel', sterkte: 1, zaad: z })); let n = 0; while (!S.einde && n++ < 5000 && !(k = S.rd === 3 && S.vraag.t === 'beurt' && S.vraag.p === 0 && aanvallers(S, 0).length && van(S, 0).length > 5)) zet2(S, bedenk(S)); window.BEGIN = JSON.stringify(S); }
      S = JSON.parse(window.BEGIN); S.mens = [0]; for (const q of [1, 2, 3]) S.hand[q] = S.hand[q].filter(k => k !== 13); /* geen Toren die de proef tegenhoudt */ S.hand[0] = hand; S.mana[0] = mana; S.up[0] = up; S.af[0] = [4, 9, 11]; scherm = 0; stapelTerug = []; leeg(); teken(); ANI.inst.aan = true; }, [hand, mana, up]);
    const stand = () => p.evaluate(() => ({ open: MANAKEUS.open, mana: S.mana[0], hand: S.hand[0].slice(), t: S.vraag && S.vraag.t, prijs: S.vraag && S.vraag.prijs }));
    const speel = c => p.evaluate(c => { ui.kaart = c; teken(); if (document.body.classList.contains('telefoon')) TVRAAG.gebruik ? TVRAAG.gebruik('speel', c) : MANAKEUS.speel(c); else document.getElementById('k-speel').click(); }, c);
    const kies = async k => { await p.locator(`#manakeus [data-k="${k}"]`).click(); await p.waitForFunction(() => !MANAKEUS.open); };
    const foto = n => beeld && p.screenshot({ path: path.join(beeld, `${wie.replace(/ /g, '-')}-${n}.jpg`), type: 'jpeg', quality: 85 });
    const past = async n => { await wacht(1300); await foto(n); eis(await p.evaluate(() => [...document.querySelectorAll('#manakeus button, #manakeus h2, #manakeus .mk-beurs span')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }) && [...document.querySelectorAll('.mk-keus>b,.mk-prijs')].every(e => e.scrollWidth <= e.clientWidth + 1)), `${n} past helemaal in beeld`); };

    await zet([6, 8], 6); await speel(6); eis((await stand()).open, 'De Bouwmeester vraagt 1 of 2 steden'); await past('bouwmeester');
    await kies('terug'); let s = await stand(); eis(s.mana === 6 && s.hand.length === 2 && s.t === 'beurt', 'Terug speelt niets en kost niets');
    await speel(6); await wacht(900); await kies('b'); s = await stand(); eis(s.mana === 4 && s.hand.join() === '8' && s.t === 'bouw', '2 steden kost 2 mana');
    await zet([6], 6); await speel(6); await wacht(900); await kies('a'); s = await stand(); eis(s.mana === 6 && s.t === 'bouw', '1 stad kost niets');
    await zet([6], 1); await speel(6); s = await stand(); eis(!s.open && s.t === 'bouw', 'te weinig mana: meteen spelen, geen blad');
    /* De Geliefden, De Herinnering en doorvallen met De Heer vragen sinds 28-12 geen extra mana meer (Q); die proeven zijn weg. */
    await c.close();
  };
  await Promise.all([['computer', 1440, 810], ['klein venster', 1000, 640], ['telefoon rechtop', 390, 844, 1], ['telefoon op zijn kant', 844, 390, 1]].map(kijk));
  if (fouten.length) throw Error(fouten.join('\n')); console.log('alles goed'); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
