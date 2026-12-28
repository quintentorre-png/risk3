// node test/telefoon.js [rondes]: een tv en twee telefoons spelen samen met echte tikken op het telefoonscherm.
// Met --vlug zonder animaties, dan komt hij veel verder. Kijkt of er niets vastloopt, of niets buiten beeld valt en of een keuze op de tv oplicht. Heeft playwright en ws nodig, net als test/online.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, vlug = process.argv.includes('--vlug'), poort = +process.env.POORT || 8125, rondes = +process.argv[2] || 2, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(poort + 1);
const lijn = require('./lijn.js')(poort, {}), url = `http://localhost:${poort + 1}/?lijn=ws://127.0.0.1:${poort}/ws${vlug ? '&vlug' : ''}`, wacht = ms => new Promise(r => setTimeout(r, ms));
const eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed:', t); }, tot = async (f, t, ms = 20000) => { const e = Date.now() + ms; while (Date.now() < e) { if (await f()) { console.log('  goed:', t); return; } await wacht(150); } throw Error('Duurde te lang: ' + t); };
(async () => {
  const b = await chromium.launch(), fouten = [], gezien = {};
  const maak = async (naam, u, w, h, tel) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tel, isMobile: tel }); await c.route(/fonts\./, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => fouten.push(naam + ': ' + e.stack.slice(0, 400))); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|WebSocket/.test(m.text()) && fouten.push(naam + ': ' + m.text())); await p.goto(u); return p; };
  const foto = async (p, n) => { if (beeld) await p.screenshot({ path: `${beeld}/${n}.jpg`, type: 'jpeg', quality: 85 }); };
  const T = await maak('tv', url, 1920, 1080); await T.click('[data-doe=open]'); await T.click("[data-doe=tv]"); await T.waitForSelector('.tv-qr svg'); const code = await T.evaluate(() => ONLINE.code); await foto(T, 'mee-tv0');
  const tels = []; for (const [n, w, h] of [['Anna', 390, 844], ['Bram', 375, 600]]) { const p = await maak(n, `${url}#kamer=${code}`, w, h, true); await p.fill('#o-naam', n); await p.click('[data-doe=naam]'); await p.waitForSelector('.t-stoelen .ik'); tels.push(p); }
  await tels[1].click('.t-stoelen [data-x="2"]'); await tot(() => T.evaluate(() => ONLINE.stoel[2].naam === 'Bram' && !ONLINE.stoel[1].id), 'Bram kiest een andere kleur'); await foto(tels[0], 'mee-tel'); await foto(tels[1], 'mee-tel-kort'); await foto(T, 'mee-tv');
  eis(!await T.evaluate(() => !document.querySelector('.tv-mee strong').textContent), 'de code staat op de tv');
  await tels[0].click('[data-doe=start]'); await tot(async () => (await Promise.all(tels.map(p => p.evaluate(() => document.body.classList.contains('telefoon'))))).every(x => x), 'de telefoons worden controllers');
  await T.evaluate(() => { tempo = +(location.search.match(/vlug/) ? 40 : 250); if (tempo < 100) ANI.inst.aan = false; });
  let licht = 0, stil = 0, vorige = '', tikken = 0; const einde = Date.now() + (+process.env.DUUR || 100) * 1000;
  while (Date.now() < einde) {
    const s = await T.evaluate(() => S && ({ rd: S.rd, einde: !!S.einde, n: ONLINE.n })); if (s && (s.einde || s.rd > rondes)) break;
    let deed = false;
    for (const [i, p] of tels.entries()) {
      const v = await p.evaluate(() => { const t = document.getElementById('tel'), d = DEALS.open(), r = d ? { left: 0, right: innerWidth } : t.getBoundingClientRect(); const uit = [...(d ? document.getElementById('deal') : t).querySelectorAll('button:not(.t-kaart),.t-kop strong,h2')].filter(b => { const q = b.getBoundingClientRect(); return q.width && (q.left < r.left - 1 || q.right > r.right + 1 || q.top < -1 || q.bottom > innerHeight + 1); }).map(b => b.textContent);
        return { mag: d || t.classList.contains('mag'), kop: t.querySelector('.t-kop strong')?.textContent, soort: d ? 'weeg' + document.getElementById('deal').className.match(/f-\w+|kreeg|heeftpop/g).join('') : S.pol && S.pol.wacht ? 'deal' : S.vraag && S.vraag.t + (document.getElementById('landje') ? '-kaart' : '') + (ui.modus ? '-hand' : '') + TVRAAG.st.stap, uit, scrol: document.documentElement.scrollHeight - innerHeight }; });
      if (v.uit.length) fouten.push(`${v.soort}: buiten beeld op telefoon ${i}: ${v.uit.join(' | ')}`); if (v.scrol > 0) fouten.push('scrolt ' + v.scrol);
      const sl = (v.mag ? v.soort : 'wacht') + i; if (!gezien[sl]) { gezien[sl] = 1; await wacht(250); await foto(p, 'tel-' + sl); }
      /* een nieuw zegel leest iedereen op zijn eigen scherm; op de tv gaat het vanzelf weg */
      if (await p.evaluate(() => !!ZEGELOPEN.nu())) { if (!gezien.zegel) { gezien.zegel = 1; await foto(p, 'tel-zegel'); await foto(T, 'tv-zegel'); eis(await T.evaluate(() => !document.getElementById('zo-ok')), 'op de tv hoeft niemand een zegel weg te klikken'); } await p.evaluate(() => document.getElementById('zo-ok')?.click()); }
      /* een schermvullende keuze (De Magiër, een gevecht) ligt over alles heen */
      const g = await p.evaluate(() => { const g = document.querySelector('.grootblad:not([hidden])'); if (!g) return null; const l = [...g.querySelectorAll('button:not(:disabled)')].filter(b => b.getClientRects().length), uit = l.filter(b => { const q = b.getBoundingClientRect(); return b.classList.contains('g-knop') && (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1); }).map(b => b.textContent); if (l.length) l[Math.random() * l.length | 0].click(); return { id: g.id, uit, n: l.length }; });
      if (g) { if (g.uit.length) fouten.push(`${g.id}: buiten beeld op telefoon ${i}: ${g.uit.join(' | ')}`); if (!gezien[g.id + i]) { gezien[g.id + i] = 1; await foto(p, 'tel-' + g.id); } if (g.n) { deed = true; tikken++; continue; } }
      if (!v.mag) continue; deed = true;
      await p.evaluate(() => { if (DEALS.open()) { const l = x => [...document.querySelectorAll('#deal ' + x)], wil = x => x[Math.random() * x.length | 0], pop = l('.pop [data-f],.pop button'), kn = l('.acties button:not(:disabled)'); const e = pop.length ? wil(pop) : Math.random() < .5 && WV.D.fase === 'maak' && (WV.D.van === undefined || WV.D.anders) ? (WR.leg(WV.D, wil(['later', 'vriend']), wil(['mij', 'hem'])), WV.teken(), 0) : wil(kn); if (e) e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
        const t = document.getElementById('tel'), l = [...t.querySelectorAll('button:not(:disabled):not(.t-kaart)')].filter(b => !['menu', 'stapels'].includes(b.dataset.t) && b.getClientRects().length), z = l.filter(b => !['terug', 'pas', 'vorig', 'niet'].includes(b.dataset.t)), g = l.filter(b => b.classList.contains('go') || b.dataset.raam);
        const r = Math.random(), k = r < .6 && g.length ? g : r < .95 && z.length ? z : l, x = k[Math.random() * k.length | 0]; if (x) x.click(); }); tikken++;
      if (v.soort && v.soort.endsWith('-kaart') && (!vlug || licht < 8)) { await wacht(330); const l = await T.evaluate(() => (document.getElementById('w-zoekt') || {}).childElementCount || 0); if (l) { licht++; if (!gezien['licht' + v.soort]) { gezien['licht' + v.soort] = 1; await foto(T, 'tv-' + v.soort); } } }
    }
    const nu = JSON.stringify(s); if (nu === vorige && !deed) { if (++stil > 100) throw Error('het staat stil: ' + await T.evaluate(() => JSON.stringify([S.vraag, S.pol && S.pol.wacht, ONLINE.aanZet()]))); } else stil = 0; vorige = nu;
    const tv = await T.evaluate(() => S && (S.pol && S.pol.wacht ? 'deal' : S.g ? 'gevecht' : S.rd ? 'beurt' : 'start') + (REGIE.bezig ? '-ani' : '')); if (!gezien['tv' + tv]) { gezien['tv' + tv] = 1; await wacht(tv.endsWith('ani') ? 500 : 0); await foto(T, 'tv-' + tv); }
    await wacht(60);
  }
  eis(licht > 3, `een keuze op de telefoon licht op de tv op (${licht} keer)`); eis(await T.evaluate(() => !document.querySelector('.t-kaart')), 'de tv toont geen handkaarten');
  console.log(`${tikken} tikken, ronde ${await T.evaluate(() => S.rd)}, gezien: ${Object.keys(gezien).filter(k => !k.startsWith('tv')).join(' ')}`); console.log(`berichtjes ${lijn.stand.berichten}`);
  await foto(tels[0], 'laatst-tel'); await foto(T, 'laatst-tv');
  if (fouten.length) throw Error('Fouten:\n' + [...new Set(fouten)].slice(0, 12).join('\n')); console.log('Alles goed.'); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
