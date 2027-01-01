// node test/toetsen.js [map]: speel met alleen het toetsenbord. Heeft playwright nodig, net als test/hand.js. Met een map erbij komen daar schermbeelden in.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), uit = process.argv[2], SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
web.listen(0, async () => {
  const b = await chromium.launch(); let mis = 0;
  /* de delen hangen niet van elkaar af en lopen tegelijk, elk in een eigen venster */
  const deel = async f => { const p = await (await b.newContext({ viewport: { width: 1440, height: 810 } })).newPage(), fouten = []; p.on('pageerror', e => fouten.push(e.message));
  const goed = (w, wat) => { if (!w) throw Error('Mis: ' + wat); console.log('goed: ' + wat); }, rust = (ms = 900) => p.waitForTimeout(ms), foto = n => uit && p.screenshot({ path: path.join(uit, n + '.png') }), doe = async (...l) => { for (const k of l) { await p.keyboard.press(k); await rust(250); } };
  /* een vaste stand: jij (0) bent aan de beurt in ronde 2 */
  const stand = extra => p.evaluate(x => { REGIE.stop(); clearTimeout(klok); for (let z = 5; ; z++) { const t = nieuwePol(nieuwSpel({ mens: [0], zaad: z })); let n = 0; while (n++ < 900 && t.vraag && !(t.rd >= 2 && t.vraag.t === 'beurt' && t.vraag.p === 0 && t.hand[0].length > 3)) antwoord(t, bedenk(t)); if (!t.vraag || !aanvallers(t, 0).length) continue; S = t; break; } if (x) { S.vraag = { p: 0, ...x }; } scherm = 0; stapelTerug = []; leeg(); $('begin').hidden = true; document.querySelectorAll('dialog[open]').forEach(d => d.close()); ZEGELOPEN.stop(); TITEL.weg(); teken(); }, extra);
  try { await p.goto(`http://127.0.0.1:${web.address().port}/`); await rust(2500); await f({ p, goed, rust, foto, doe, stand }); if (fouten.length) throw Error(fouten.join('\n')); }
  catch (e) { mis++; console.error(e.message, fouten.join('\n')); await foto('fout' + mis); console.error(await p.evaluate(() => JSON.stringify([S && S.vraag, S && S.rd, ui, TOETSEN.wijs])).catch(() => '')); } };
  await Promise.all([async ({ p, goed, rust, foto, doe }) => {
    /* beginscherm: Nieuw spel, een naam typen, Ten strijde */
    await doe('x'); await foto('0-begin'); const nr = await p.evaluate(() => [...document.querySelectorAll('.titel-kaart')].findIndex(k => k.dataset.titel === 'nieuw') + 1); await doe(String(nr)); await rust(4000); await doe('1'); await rust(1000);
    goed(await p.evaluate(() => keuze.mens.join() === '0'), 'nummer kiest wie je bent'); await foto('1-wie');
    await p.focus('#b-naam input'); await p.keyboard.type('Mm2k'); goed(await p.evaluate(() => document.querySelector('#b-naam input').value === 'Mm2k' && keuze.mens.join() === '0' && !document.querySelector('dialog[open]')), 'in een naam doen de toetsen niets');
    await p.evaluate(() => document.activeElement.blur()); await doe('Enter'); await rust(7000); goed(await p.evaluate(() => !!S && !document.getElementById('spel').hidden), 'Enter begint het spel');
    /* de hele opzet met pijltjes en Enter */
    for (let i = 0; i < 60 && await p.evaluate(() => !S.rd); i++) { if (await p.evaluate(() => S.vraag.t === 'bouw' && ui.stad === undefined)) { await doe('2'); if (i) await foto('2-opzet'); } await doe('ArrowRight', 'Enter'); await rust(400); }
    goed(await p.evaluate(() => S.rd === 1), 'de opzet lukt met pijltjes en Enter');
    for (let i = 0; i < 40 && await p.evaluate(() => !!(document.getElementById('zegelopen') || document.getElementById('eerstehand') || ZEGELOPEN.houdt() || EERSTEHAND.houdt())); i++) { await doe('Enter'); await rust(700); } goed(await p.evaluate(() => !document.getElementById('eerstehand') && !document.getElementById('zegelopen')), 'zegels en eerste kaarten gaan dicht met Enter');
  }, async ({ p, goed, rust, foto, doe, stand }) => {
    /* een kaart kiezen en spelen */
    await stand(); await rust(1500); goed(await p.evaluate(() => !document.querySelector('#toetsen').hidden === TOETSEN.aan), 'letters horen bij toetsen');
    await p.mouse.move(700, 300); await p.mouse.move(900, 420, { steps: 5 }); goed(await p.evaluate(() => document.getElementById('toetsen').hidden), 'muis bewegen haalt de letters weg'); await foto('3-muis');
    await doe('x'); await rust(); await foto('4-beurt'); await doe('2'); await rust(); goed(await p.evaluate(() => ui.kaart === S.hand[0][1]), 'nummer kiest een kaart'); await foto('5-kaart');
    await doe('ArrowRight'); goed(await p.evaluate(() => ui.kaart === S.hand[0][2]), 'pijltje kiest de volgende kaart'); await doe('Escape'); goed(await p.evaluate(() => !ui.kaart), 'Esc legt hem terug');
    await doe('p'); goed(await p.evaluate(() => ui.pas === 1 && S.vraag.p === 0), 'P vraagt nog een keer'); await doe('Escape'); goed(await p.evaluate(() => !ui.pas), 'Esc: toch niet passen');
    /* aanvallen */
    await doe('1', 'a'); await rust(1500); for (let i = 0; i < 20 && await p.evaluate(() => REGIE.bezig || !LEGERBLAD.open || !LEGERBLAD.mag()); i++) await rust(500); goed(await p.evaluate(() => S.vraag.t === 'aanval'), 'A valt aan'); await doe('ArrowRight'); await rust(500); await foto('6-aanval'); const van = await p.evaluate(() => TOETSEN.wijs);
    if (van !== null && await p.evaluate(() => LEGERBLAD.vanAanval() === undefined)) { await doe('Enter'); goed(await p.evaluate(v => ui.van === v, van), 'Enter kiest je leger'); await doe('ArrowRight'); } await foto('7-doel'); await doe('Enter'); goed(await p.evaluate(() => ui.naar !== undefined), 'Enter kiest wie je aanvalt'); await foto('8-zeker'); await doe('Enter'); await rust(500); goed(await p.evaluate(() => S.vraag.t !== 'aanval' || S.g), 'Enter valt aan');
    /* een gevecht dat zeker niet na een worp klaar is */
    await stand(); await p.evaluate(() => { const van = aanvallers(S, 0)[0], naar = doelen(S, 0, van).find(f => S.a[f] > 0); S.a[van] = S.a[naar] = 30; S.vraag = { t: 'aanval', p: 0, nr: 1 }; zeg({ van, naar }); });
    for (let i = 0; i < 25 && !await p.evaluate(() => !!document.querySelector('.sv-keus')); i++) await rust(500); goed(await p.evaluate(() => !!document.querySelector('.sv-keus')), 'het gevecht vraagt wat je doet'); await rust(500); if (await p.evaluate(() => S.vraag && S.vraag.t === 'moment' && !S.vraag.stop)) { await doe('Enter'); for (let i = 0; i < 40 && !await p.evaluate(() => S.vraag && S.vraag.p === 0 && S.vraag.stop && !!document.querySelector('.sv-keus')); i++) await rust(500); await rust(500); } await foto('9-gevecht');
    await doe('k'); await rust(600); await foto('9-kaarten'); const kies = await p.evaluate(() => !!document.querySelector('.sv-keus.een')); if (kies) { await doe('Escape'); goed(await p.evaluate(() => !!document.querySelector('.sv-keus:not(.een)')), 'K toont je kaarten, Esc gaat terug'); } await rust(900); await doe('s'); await rust(900); goed(await p.evaluate(() => !S.g), 'S stopt een gevecht');
  }, async ({ p, goed, rust, foto, doe, stand }) => {
    /* bewegen */
    await stand({ t: 'loop', over: 6 }); await rust(1500); await doe('ArrowDown', 'Enter'); goed(await p.evaluate(() => ui.van !== undefined), 'een leger kiezen om te lopen'); await doe('1'); goed(await p.evaluate(() => ui.n === 1), '1 laat er 1 gaan'); await doe('+'); goed(await p.evaluate(() => ui.n === Math.min(2, ui.max)), '+ is er een meer'); await doe('-', 'ArrowUp'); await foto('10-lopen'); const over = await p.evaluate(() => S.vraag.over); await doe('Enter'); await rust(1500); goed(await p.evaluate(o => S.vraag.over < o, over), 'Enter laat ze lopen'); if (await p.evaluate(() => ui.van !== undefined)) await doe('Escape'); await doe('Backspace'); await rust(500); goed(await p.evaluate(o => S.vraag.over === o, over), 'Backspace zet terug');
    /* met de pijltjes kom je bij elk gebied */
    goed(await p.evaluate(() => T.every((_, s) => { const g = new Set([s]); for (const f of g) for (const r of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.add(TOETSEN.naast(T.map((_, i) => i), f, r)); return g.size === T.length; })), 'met de pijltjes kom je van elk gebied bij elk ander');
  }, async ({ p, goed, rust, foto, doe, stand }) => {
    /* menu, lijst, deal, beeld */
    await stand(); await rust(1200); await doe('m'); await rust(); goed(await p.evaluate(() => document.getElementById('menublad').open), 'M opent het menu'); await foto('11-menu'); await doe('?'); await rust(400); goed(await p.evaluate(() => document.getElementById('toetsblad').open), '? opent de lijst'); await foto('12-lijst');
    goed(await p.evaluate(() => { const d = document.getElementById('toetsblad'); return d.scrollHeight <= d.clientHeight + 1; }), 'de lijst past zonder scrollen'); await p.setViewportSize({ width: 1280, height: 600 }); goed(await p.evaluate(() => { const d = document.getElementById('toetsblad'); return d.scrollHeight <= d.clientHeight + 1; }), 'ook op een laag scherm'); await foto('13-laag'); await p.setViewportSize({ width: 1440, height: 810 });
    await doe('Escape'); await doe('m'); goed(await p.evaluate(() => !document.querySelector('dialog[open]')), 'M sluit het menu'); await doe('z'); goed(await p.evaluate(() => !document.getElementById('bordblad').hidden), 'Z opent Beeld'); await doe('z');
    await doe('d'); await rust(3500); goed(await p.evaluate(() => DEALS.open()), 'D opent een deal'); await foto('14-deal'); await doe('Escape'); await rust(); goed(await p.evaluate(() => !DEALS.open()), 'Esc sluit de deal');
    await doe('k'); await rust(500); goed(await p.evaluate(() => document.getElementById('kaartblad').open), 'K toont je kaarten'); await doe('Escape'); await doe('p', 'p'); await rust(500); goed(await p.evaluate(() => S.pas[0]), 'twee keer P past');
  }].map(deel)); console.log(mis ? 'Er ging iets mis.' : 'Alles goed.'); process.exit(mis ? 1 : 0);
});
