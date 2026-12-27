const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const fout=[];
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>fout.push(e.message));p.on('console',m=>m.type()=='error'&&fout.push(m.text()));p.on('requestfailed',r=>fout.push(r.url()));
await p.goto('file:///home/claude/proef-memento/uit/index.html');await p.waitForTimeout(600);
await p.screenshot({path:'/tmp/a.png'});await p.screenshot({path:'/tmp/af.png',fullPage:true});
const n0=await p.locator('.plek').count(),s0=await p.locator('.stad').count();
await p.locator('.plek').nth(8).click();await p.waitForTimeout(900);
const n1=await p.locator('.plek').count(),s1=await p.locator('.stad').count();
await p.mouse.move(906,520);await p.waitForTimeout(300);const t=await p.locator('#lint').innerText();await p.screenshot({path:'/tmp/b.png'});
await p.mouse.click(436,762);const t2=await p.locator('#lint').innerText();
await p.locator('.kaart').nth(0).click();await p.waitForTimeout(400);await p.screenshot({path:'/tmp/c.png'});
console.log(n0,s0,n1,s1,JSON.stringify([t,t2]),await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight]));
const m=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:2,hasTouch:true,isMobile:true});m.on('pageerror',e=>fout.push(e.message));
await m.goto('file:///home/claude/proef-memento/uit/index.html');await m.waitForTimeout(500);
await m.locator('.plek').nth(20).tap();await m.waitForTimeout(900);await m.screenshot({path:'/tmp/d.png'});
await m.locator('.kaart').nth(0).scrollIntoViewIfNeeded();await m.locator('.kaart').nth(0).tap();await m.waitForTimeout(400);await m.screenshot({path:'/tmp/e.png'});
console.log(await m.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelectorAll('.stad').length]),fout);await b.close()})()
