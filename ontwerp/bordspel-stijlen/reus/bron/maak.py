import json
D=open('/tmp/d.json').read()
Z=[('Hoofdstad',None,'M-13,10V2H-9V-3L-12,-3L-7,-8V-10H7V-8L12,-3H9V2H13V10H4V4H-4V10ZM-9,-11L0,-17L9,-11Z'),('Steden',None,'M-15,11V3L-9,-2L-3,3V11ZM3,11V3L9,-2L15,3V11ZM-7,-5L0,-12L7,-5V0L0,-4L-6,0Z'),('Meeste gebieden','Blauw','M-15,10L-6,-8L-2,-1L3,-12L15,10Z'),('Holy Land','Oranje','M-15,-7Q0,-13 15,-7L14,-3H-14ZM-10,-1H10V2H-10ZM-9,-4H-5V12H-9ZM5,-4H9V12H5Z'),('Boerderijen','Groen','M-1.500,13V-4H1.500V13ZM0,-15Q5,-10 0,-5Q-5,-10 0,-15ZM-2,-3Q-10,-4 -9,-11Q-2,-10 -2,-3ZM2,-3Q10,-4 9,-11Q2,-10 2,-3ZM-2,5Q-11,4 -10,-3Q-2,-2 -2,5ZM2,5Q11,4 10,-3Q2,-2 2,5Z'),('Rond de hoofdstad','Blauw','M0,-15A15,15 0 1 0 .1,-15ZM0,-10A10,10 0 1 1 -.1,-10ZM-5,5V-1L0,-6L5,-1V5Z')]
KL={'Blauw':'#3f7fbd','Oranje':'#e08a2c','Groen':'#5f9a4e',None:'transparent'}
zg=''.join(f'<li class="{"mijn" if h=="Blauw" else ""}"><svg viewBox="-26 -26 52 52" aria-hidden="true"><path d="M-23,-6C-24,-20 -10,-25 3,-23.500C18,-23 25,-10 23.500,3C23,17 12,24.500 -2,23.500C-17,23 -24,12 -23,-6Z" fill="{"#b23a24" if h else "#2a2730"}" stroke="{"#efe3c4" if h else "#8f8a7c"}" stroke-width="1.4"/><circle r="19.500" fill="none" stroke="{"#efe3c4" if h else "#8f8a7c"}" stroke-width="1"/><path d="{p}" fill="{"#f4ead0" if h else "#a8a292"}" fill-rule="evenodd" transform="scale(.86)"/></svg><b>{n}</b><span><i style="background:{KL[h]}"></i>{h or "niemand"}</span></li>' for n,h,p in Z)
K_=[('De bom',0,'bom','Na jouw volgende beurt gaat hier alles kapot.'),('Kolonisten',1,'kolonisten','Bouw een stad en zet er 2 legers bij.'),('Opmars',0,'opmars','Zet 3 legers neer en loop daarna 10 stappen.'),('De Heer',1,'heer','Eén aanval met bonus, of twee gewone.'),('Oogst',0,'oogst','Zet 1 leger op elke boerderij die je hebt.')]
ka=''.join(f'<button class="kaart" aria-label="{n}, kost {m} mana. {t}"><span class="naam">{n}</span><span class="mana">{m}</span><img src="img/{f}.webp" alt=""><span class="tekst">{t}</span></button>' for n,m,f,t in K_)
open('uit/index.html','w').write('''<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Risk 3, het reuzenskelet</title><style>
@font-face{font-family:Kaisei;font-weight:500;src:url(font/kaisei-500.woff2)}@font-face{font-family:Kaisei;font-weight:700;src:url(font/kaisei-700.woff2)}
*{box-sizing:border-box;margin:0;padding:0}:root{--ink:#14131a;--pap:#efe3c4;--rood:#b23a24;--B:min(100vw,calc(100vh*1.4222))}
body{background:#0e0d13;color:var(--pap);font:500 14px/1.35 Kaisei,Georgia,serif;overflow-x:hidden}
main{position:relative;width:var(--B);margin:0 auto;--u:calc(var(--B)/1280)}
.rol{width:100%}.bord{position:relative;isolation:isolate;width:var(--B);aspect-ratio:1280/900;--u:calc(var(--B)/1280)}
.bord>img{position:absolute;display:block}.bord>.vel{inset:0;width:100%;height:100%}
.bord svg{position:absolute;inset:0;width:100%;height:100%}
.vak{fill:transparent;cursor:pointer;outline:none}.vak.aan,.vak:focus-visible{fill:#fff6d2;fill-opacity:.36;stroke:#fff6d2;stroke-width:5;stroke-linejoin:round;paint-order:stroke}
.plek{fill:transparent;cursor:pointer}.plek:hover{fill:#b23a24;fill-opacity:.35}
.stuk{pointer-events:none;transform:translate(-50%,-93%);filter:drop-shadow(calc(3*var(--u)) calc(2.5*var(--u)) calc(1.4*var(--u)) rgba(8,6,12,.6)) drop-shadow(0 0 calc(.6*var(--u)) #14131a) brightness(1.13) saturate(1.1)}
.l{width:calc(25*var(--u))}.r{width:calc(37*var(--u))}.s{width:calc(43*var(--u));transform:translate(-50%,-78%)}
.b{filter:drop-shadow(calc(3*var(--u)) calc(2.5*var(--u)) calc(1.4*var(--u)) rgba(8,6,12,.6)) drop-shadow(0 0 calc(.6*var(--u)) #14131a)}
.nieuw{animation:val .35s cubic-bezier(.3,1.5,.5,1)}@keyframes val{from{translate:0 -40px;opacity:0}}
.stand{position:absolute;left:calc(468*var(--u));top:calc(8*var(--u));width:calc(124*var(--u));display:flex;gap:calc(6*var(--u));flex-wrap:wrap}
.car{flex:1;background:var(--rood);border:calc(1.6*var(--u)) solid var(--ink);box-shadow:0 0 0 calc(1.2*var(--u)) var(--pap);text-align:center;padding:calc(3*var(--u)) 0 calc(5*var(--u));font-size:max(11px,calc(12*var(--u)));line-height:1.15;color:#fbf2da}
.car b{display:block;font-size:calc(21*var(--u));white-space:nowrap}.car small{font-size:.62em;font-weight:500}
.nodig{font-size:max(11px,calc(12*var(--u)));line-height:1.25;width:100%}
.zegels{position:absolute;right:calc(8*var(--u));top:calc(7*var(--u));width:calc(664*var(--u));display:flex;list-style:none}
.zegels li{flex:1;text-align:center;font-size:max(10.5px,calc(12*var(--u)));line-height:1.2;white-space:nowrap}.zegels svg{position:static;display:block;width:calc(44*var(--u));height:calc(44*var(--u));margin:0 auto calc(2*var(--u))}.zegels b,.zegels span{display:block}.zegels span{opacity:.92}.zegels i{display:inline-block;width:.75em;height:.75em;border-radius:50%;margin-right:.35em;vertical-align:-.02em}.zegels li:nth-child(-n+2) i{display:none}
.info{position:absolute;right:calc(14*var(--u));bottom:calc(12*var(--u));width:calc(318*var(--u));min-height:calc(58*var(--u));background:var(--pap);color:var(--ink);border:calc(2*var(--u)) solid var(--ink);box-shadow:0 0 0 calc(1.4*var(--u)) var(--pap),inset 0 0 0 calc(2.4*var(--u)) var(--pap),inset 0 0 0 calc(3.4*var(--u)) var(--rood);padding:calc(9*var(--u)) calc(14*var(--u));font-size:max(13px,calc(13.5*var(--u)))}
.info b{color:#8f2a18;font-size:1.22em;margin-right:.3em}
.hand{position:fixed;z-index:5;left:max(12px,calc((100vw - var(--B))/2 + 12px));bottom:0;display:flex;gap:5px;height:90px;pointer-events:none}
.kaart{pointer-events:auto;position:relative;width:116px;height:226px;flex:none;font:inherit;color:var(--ink);text-align:left;background:var(--pap);border:2px solid var(--ink);box-shadow:0 0 0 1.5px var(--pap),0 4px 14px #000a;padding:5px;cursor:pointer;transition:transform .22s cubic-bezier(.2,.9,.3,1.1);display:block}
.kaart img{display:block;width:100%;height:133px;object-fit:cover;object-position:50% 22%;border:1.5px solid var(--ink)}
.naam{display:block;font-weight:700;letter-spacing:-.02em;font-size:14px;line-height:22px;padding-left:3px;margin-bottom:3px}.mana{position:absolute;right:3px;top:3px;width:25px;height:25px;border-radius:48% 52% 46% 54%;background:var(--rood);color:#fbf2da;font-weight:700;text-align:center;line-height:24px;font-size:15px;box-shadow:0 0 0 1px var(--pap)}
.tekst{display:block;font-size:12.3px;line-height:1.22;padding:5px 2px 0}
.kaart:hover,.kaart:focus-visible,.kaart.op{transform:translateY(-142px);z-index:2;outline:none}
@media(max-width:820px){:root{--B:1020px}main{width:100%;padding-bottom:104px;display:flex;flex-direction:column}.stand{order:-1}.rol{overflow-x:auto;-webkit-overflow-scrolling:touch}.stand,.zegels,.info{position:static;width:auto}
.stand{--u:1px;padding:12px 14px;gap:10px;align-items:center;flex-wrap:nowrap}.car{flex:0 0 72px}.car b{font-size:20px}.nodig{font-size:14px;width:auto}
.zegels{--u:1px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px 4px;padding:4px 8px 14px}.zegels li{font-size:12px}.info{--u:1px;position:fixed;z-index:4;left:12px;right:12px;bottom:100px;font-size:14px;display:none}.info.zicht{display:block}
.hand{left:0;right:0;gap:3px;padding:0 6px;justify-content:center}.kaart{width:calc((100vw - 26px)/5);padding:3px;height:226px}.naam{font-size:12px;line-height:19px;letter-spacing:-.03em;padding-left:1px}.mana{top:auto;bottom:-0px;right:0;width:20px;height:20px;line-height:19px;font-size:13px;top:24px;right:5px}.kaart{transition:transform .2s,width .15s}.kaart:hover,.kaart:focus-visible,.kaart.op{width:128px;flex:none}.kaart img{object-position:50% 18%}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body><main><div class="rol"><div class="bord"><img class="vel" src="img/bord.webp" alt="Een reuzenskelet buigt zich over een eiland met 33 vakken"><svg viewBox="0 0 1280 900" id="sv"></svg></div></div>
<div class="stand"><div class="car">Ronde<b>5 <small>van 8</small></b></div><div class="car">Mana<b>5</b></div><p class="nodig">Je hebt er 2 van de 3 die je nodig hebt.</p></div>
<ul class="zegels">'''+zg+'''</ul><p class="info" aria-live="polite" id="info"></p></main><div class="hand">'''+ka+'''</div>
<script>
const D='''+D+''',N={0:'Blauw (jij)',1:'Roze',2:'Groen',3:'Oranje',b:'Barbaren'},sv=document.getElementById('sv'),B=document.querySelector('.bord'),info=document.getElementById('info'),S='http://www.w3.org/2000/svg';
const uit='<b>Tik een vak aan</b><br>Dan lees je hier van wie het is.';info.innerHTML=uit;let vast=null;const stad=new Set(D.st);
function stuk(f,k,x,y,c,z){const m=new Image;m.src='img/'+f+k+'.webp';m.alt='';m.className='stuk '+c+(k==='b'?' b':'');m.style.left=x/12.8+'%';m.style.top=y/9+'%';m.style.zIndex=Math.round(y);B.append(m);return m}
function toon(i){document.querySelectorAll('.vak.aan').forEach(v=>v.classList.remove('aan'));info.classList.toggle('zicht',i!=null);if(i==null){info.innerHTML=uit;return}const v=D.v[i];paden[i].classList.add('aan');const open=v.p.filter((_,j)=>!stad.has(i+'.'+j)).length,st=v.p.length-open;
info.innerHTML='<b>'+v.s+'</b> '+(v.e==null?'Van niemand':N[v.e])+'<br>'+(v.n?v.n+(v.n==1?' leger':' legers'):'Geen legers')+', '+(v.p.length?(st?st+(st==1?' stad, ':' steden, '):'')+open+(open==1?' open plek':' open plekken'):'geen bouwplekken')}
const paden=D.v.map((v,i)=>{const p=document.createElementNS(S,'path');p.setAttribute('d',v.d);p.setAttribute('class','vak');p.setAttribute('tabindex',0);p.setAttribute('aria-label',v.s);p.onpointerenter=e=>{if(e.pointerType=='mouse')toon(i)};p.onfocus=()=>toon(i);p.onclick=()=>{vast=vast===i?null:i;toon(i)};sv.append(p);return p});
sv.onpointerleave=()=>toon(vast);
D.v.forEach((v,i)=>{v.p.forEach(([x,y],j)=>{const c=document.createElementNS(S,'ellipse');[['cx',x],['cy',y],['rx',21],['ry',16],['class','plek']].forEach(a=>c.setAttribute(...a));c.onpointerenter=e=>{if(e.pointerType=='mouse')toon(i)};c.onclick=()=>{const k=i+'.'+j;if(!stad.has(k)){stad.add(k);stuk('stad',typeof v.e=='number'?v.e:0,x,y,'s nieuw')}vast=i;toon(i)};sv.append(c);if(stad.has(i+'.'+j))stuk('stad',v.e??0,x,y,'s')});
v.l.forEach(([x,y,s])=>stuk(s=='r'?'ruiter':'leger',v.e,x,y,s))});
const ks=[...document.querySelectorAll('.kaart')];ks.forEach(k=>k.onclick=()=>{const o=k.classList.contains('op');ks.forEach(q=>q.classList.remove('op'));if(!o)k.classList.add('op');else k.blur()});
const r=document.querySelector('.rol');r.scrollLeft=r.scrollWidth*.27;
</script></body></html>''')
