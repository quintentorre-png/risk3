const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const fout=[];
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('console',m=>m.type()=='error'&&fout.push(m.text()));p.on('pageerror',e=>fout.push(''+e));p.on('requestfailed',r=>fout.push(r.url()));
await p.goto('file://'+__dirname+'/uit/index.html');await p.waitForTimeout(700);await p.screenshot({path:'src/s1.png'});
const n=()=>p.$$eval('image[href*=stad]',e=>e.length);const v=await n();const pl=p.locator('.plek').nth(+process.argv[2]||12);await pl.click({force:true});await p.waitForTimeout(500);console.log('steden',v,await n(),await p.textContent('#regel'));
await p.locator('.kaart').nth(1).hover({position:{x:80,y:20}});await p.waitForTimeout(500);await p.screenshot({path:'src/s2.png'});
console.log('plekken',await p.locator('.plek').count(),'vakken',await p.locator('.vak').count(),'overloop',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
const m=await b.newPage({viewport:{width:390,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2});await m.goto('file://'+__dirname+'/uit/index.html');await m.waitForTimeout(700);await m.screenshot({path:'src/m1.png'});console.log('overloop390',await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await m.locator('.kaart').nth(2).tap({position:{x:60,y:30}});await m.waitForTimeout(500);await m.screenshot({path:'src/m2.png'});
const g=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});await g.goto('file://'+__dirname+'/uit/index.html');await g.waitForTimeout(700);await g.screenshot({path:'src/groot.png',clip:{x:480,y:250,width:620,height:460}});
console.log('fouten',fout);await b.close()})()
