// node test/zegelopen.js: zegt een zegel dat opengaat wat de missie is, wacht het spel tot je het wegklikt, en past het op elk scherm?
// Heeft playwright nodig, net als test/uitleg.js. Met BEELD=map komen er schermbeelden in die map.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, poort = +process.env.POORT || 8141, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(poort);
const wacht = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), fouten = [];
  await Promise.all([['computer', 1440, 810], ['klein venster', 1000, 640], ['telefoon rechtop', 390, 844, 1], ['telefoon op zijn kant', 844, 390, 1]].filter(x => !process.argv[2] || x[0].startsWith(process.argv[2])).map(async ([wie, w, h, tel]) => {
    const eis = (x, t) => { if (!x) throw Error(`Mislukt (${wie}): ${t}`); console.log(`  goed (${wie}): ${t}`); };
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tel, isMobile: !!tel }), p = await c.newPage(); p.setDefaultTimeout(25000); p.on('pageerror', e => fouten.push(wie + ': ' + e.message));
    /* op een telefoon draait het spel in een eigen venster dat kantelt (draai.js) */
    let q = p; const kijkIn = async () => { if (tel) q = await (await p.waitForSelector('#draai')).contentFrame(); };
    const foto = async n => { if (beeld) await p.screenshot({ path: `${beeld}/${wie} ${n}.jpg`, type: 'jpeg', quality: 85 }); };
    const klaar = () => q.waitForFunction(() => { const v = document.querySelector('.zo-vel'); return v && getComputedStyle(v).visibility === 'visible' && document.querySelector('#w-uitleg'); });
    const samen = async () => { await q.waitForFunction(() => document.activeElement && document.activeElement.id === 'zo-ok' && document.querySelector('.zr-vel'), null, { timeout: 40000 }); await wacht(200); };
    const past = () => q.evaluate(() => { const r = document.querySelector('.zo-vel').getBoundingClientRect(), k = document.getElementById('zo-ok').getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && k.bottom <= r.bottom && k.height >= 34; });
    await p.goto(`http://localhost:${poort}/`); await kijkIn(); await q.waitForSelector('#start', { state: 'attached' });
    /* na de opzet gaan er drie open, samen op een vel, en pas daarna begint ronde 1 */
    await q.evaluate(() => { S = nieuwePol(nieuwSpel({ mens: [0], soort: 'dobbel', sterkte: 1, zaad: 5 })); scherm = 0; for (;;) { const O = JSON.parse(JSON.stringify(S)), v = S.vraag, a = bedenk(S); if (S.open) throw Error('zegel open tijdens de opzet'); zet2(S, a); if (S.rd) { leeg(); bewaar(v, a); naAni(O, v, a); return; } } });
    eis(await q.evaluate(() => S.open === 3 && ZEGELOPEN.nu().rij.length === 3 && !document.querySelector('.kr-ronde')), 'de zegels gaan open voordat ronde 1 begint');
    await wacht(1500); await foto('0 vlucht'); await wacht(2700); await foto('0 omdraaien'); await samen(); eis(await past(), 'het vel past in beeld'); await foto('1 vel');
    const voor = await q.evaluate(() => JSON.stringify(S)); await p.mouse.click(5, h - 5); await wacht(900); eis(await q.evaluate(v => !!ZEGELOPEN.nu() && JSON.stringify(S) === v, voor), 'het spel wacht en ernaast klikken sluit niet');
    await p.reload(); await kijkIn(); await q.waitForFunction(() => typeof S !== 'undefined' && !!S && ZEGELOPEN.nu()); eis(await q.evaluate(() => ZEGELOPEN.nu().rij.length === 3), 'verversen laat het vel opnieuw zien'); await wacht(600); await q.evaluate(() => document.getElementById('zegelopen').click()); await samen(); eis(await past(), 'een klik slaat de animatie over'); await foto('2 vel');
    await (tel ? q.click('#zo-ok') : p.keyboard.press('Enter')); await wacht(350); await foto('3 terug'); await q.waitForFunction(() => !ZEGELOPEN.nu());
    eis(await q.evaluate(() => !document.getElementById('zegelopen') && !document.getElementById('w-uitleg') && [0, 1, 2].every(i => !WERELD.isWeg('zegel', i))), 'na drie zegels is alles weer gewoon');
    const s1 = await q.evaluate(() => JSON.stringify(S)); /* of een computer biedt je meteen een deal aan: dan wacht het spel op jou */ await q.waitForFunction(s => JSON.stringify(S) !== s || S.pol && S.pol.wacht || S.vraag && S.vraag.p === 0 /* of jij bent zelf als eerste aan de beurt */, s1); eis(true, 'en het spel gaat verder');
    /* een nieuwe ronde: het vierde zegel, met de animaties van een ronde ervoor */
    await q.evaluate(() => { clearTimeout(klok); aniNr++; REGIE.stop(); S = nieuwePol(nieuwSpel({ mens: [0], soort: 'dobbel', sterkte: 1, zaad: 8 })); while (S.rd < 1) zet2(S, bedenk(S)); ZEGELOPEN.houdt();
      for (let n = 0; n < 3000; n++) { const O = JSON.parse(JSON.stringify(S)), v = S.vraag, a = bedenk(S); zet2(S, a); if (S.open > O.open) { leeg(); naAni(O, v, a); return; } } });
    await q.waitForFunction(() => ZEGELOPEN.nu(), null, { timeout: 30000 }); await klaar(); await wacht(250); eis(await past() && await q.evaluate(() => ZEGELOPEN.nu().i === S.open - 1), 'een nieuwe ronde legt het nieuwe zegel uit'); await foto('4');
    await q.click('#zo-ok'); await q.waitForFunction(() => !ZEGELOPEN.nu()); await q.evaluate(() => { ANI.inst.aan = false; });
    /* elk soort zegel past */
    const mis = await q.evaluate(() => { clearTimeout(klok); const uit = []; for (let z = 1; z < 40; z++) { S = nieuwePol(nieuwSpel({ mens: [0], soort: 'dobbel', sterkte: 1, zaad: z })); let n = 0; if (z > 9) break; while (S.open < 6 && !S.einde && n++ < 4000) zet2(S, bedenk(S)); if (S.einde) continue; const rd = S.rd; S.rd = 0; leeg(); verder(); clearTimeout(klok);
      for (let i = 0; i < 6 && ZEGELOPEN.nu(); i++) { const r = document.querySelector('.zo-vel').getBoundingClientRect(), t = [...document.querySelectorAll('.zo-vel h2,.zo-vel p')].some(e => e.scrollWidth > e.clientWidth + 1); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight || t) uit.push(S.zs[i]); document.getElementById('zo-ok').click(); clearTimeout(klok); } if (z > 8) break; } return uit; });
    eis(!mis.length, 'elk zegel past in beeld ' + mis.join()); await c.close();
  }));
  await b.close(); web.close(); if (fouten.length) throw Error(fouten.join('\n')); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
