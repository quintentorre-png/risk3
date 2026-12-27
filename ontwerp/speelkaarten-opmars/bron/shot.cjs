const {chromium}=require(process.env.PW||'playwright');(async()=>{const b=await chromium.launch();const z=12/(96/25.4);const p=await b.newPage({viewport:{width:300,height:500},deviceScaleFactor:z});
for(const s of ['neg','ink','reis'])for(const o of 'va'){await p.goto('about:blank');await p.goto('file://'+__dirname+'/k/kaart.html#'+s+'-'+o);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.locator('.k').screenshot({path:`${__dirname}/${s}-${o}.png`});
const d=await p.evaluate(()=>{const t=document.querySelector('.t').getBoundingClientRect();return [t.bottom/96*25.4]});console.log(s,o,'tekst onder op',d[0].toFixed(1),'mm van 123')}
await b.close()})()
