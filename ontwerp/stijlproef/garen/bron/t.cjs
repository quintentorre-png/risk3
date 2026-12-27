const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const err=[];
const mk=async(o)=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()=='error'&&err.push(m.text()));p.on('requestfailed',r=>err.push(r.url()));await p.goto('file:///mnt/project-files/stijlproef/garen/index.html');await p.waitForSelector('html[data-klaar]');await p.waitForTimeout(700);return p};
let p=await mk({viewport:{width:1280,height:900}});await p.screenshot({path:'/tmp/a.png'});await p.screenshot({path:'/tmp/full.png',fullPage:true});
console.log('stage',await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelectorAll('#steden img').length,document.querySelectorAll('#raak circle').length,document.querySelectorAll('#raak path').length]));
const n=await p.locator('#raak circle').count();for(let i=0;i<n;i++){await p.locator('#raak circle').nth(i).click({timeout:3000}).catch(e=>err.push('slot '+i+e.message.slice(0,300)))}
console.log('na bouwen',await p.locator('#steden img').count());
await p.close();p=await mk({viewport:{width:1280,height:900}});
await p.locator('#raak circle').nth(3).click();await p.waitForTimeout(700);await p.screenshot({path:'/tmp/b.png'});
const pt=await p.evaluate(()=>{const v=DATA.v.findIndex(q=>q.t=='W');const r=document.querySelectorAll('#raak path')[v].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await p.mouse.move(...pt);await p.waitForTimeout(600);console.log(await p.textContent('#stem'));
await p.locator('.kaart').nth(1).click();await p.waitForTimeout(500);await p.screenshot({path:'/tmp/c.png'});
p=await mk({viewport:{width:390,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true});console.log('mob',await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));
await p.locator('#raak circle').nth(8).tap();await p.waitForTimeout(500);await p.locator('.kaart').nth(0).tap();await p.waitForTimeout(400);console.log(await p.textContent('#stem'),await p.locator('.kaart.op').count(),await p.locator('#steden img').count());await p.evaluate(()=>scrollTo(0,300));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/m2.png'});console.log(await p.textContent('#stem'));await p.screenshot({path:'/tmp/m.png',fullPage:true});
for(const w of[1000,1600]){p=await mk({viewport:{width:w,height:900}});console.log(w,await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));await p.mouse.move(w/2,300);}
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/w.png'});
console.log('fouten',err);await b.close()})()
