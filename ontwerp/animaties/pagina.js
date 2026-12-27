// De lijst op het scherm, de knoppen van het podium en Q's reacties (opgeslagen in collectie "reacties")
{
$('leven').innerHTML=leven(D);$('molens').innerHTML=molens(D);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),stil=matchMedia('(prefers-reduced-motion:reduce)').matches;
const met=LIJST.filter(x=>x.s),R={};let filter='alles',nu=null,db=null;
$('intro').textContent=`${LIJST.length} voorstellen, bij ${met.length} kun je op play drukken. De voorbeelden zijn snelle schetsen op je eigen bord: ze laten het idee en het tempo zien, nog niet het eindresultaat. Zeg per voorstel ja, anders of nee.`;
const FIL=[['alles','Alles'],['eerst','Eerst maken'],['open','Nog geen antwoord'],...GROEP];
const chips=()=>$('chips').innerHTML=FIL.map(([k,n])=>`<button id="f-${k}" data-f="${k}" aria-pressed="${filter===k}">${n}</button>`).join('');
const past=x=>filter==='alles'||filter===x.g||filter==='eerst'&&x.e||filter==='open'&&!(R[x.id]&&R[x.id].oordeel);
const rij=x=>{const r=R[x.id]||{};return `<article id="a-${x.id}">${x.s?`<button class="speel" id="s-${x.id}" data-s="${x.id}" aria-label="Speel ${esc(x.n)}"><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M1 1L19 11L1 21Z" fill="#18121e" stroke="#18121e" stroke-width="2" stroke-linejoin="round"/></svg></button>`:'<span class="leeg"></span>'}<div><h3>${x.n}</h3><p>${x.t}</p><p class="feit">${x.e?'<b>Eerst maken.</b> ':''}Duurt ${x.d}.${x.h?` Nog te tekenen: ${x.h}.`:''}</p><div class="oor">${[['ja','Ja'],['anders','Anders'],['nee','Nee']].map(([k,n])=>`<button id="o-${x.id}-${k}" data-i="${x.id}" data-o="${k}" aria-pressed="${r.oordeel===k}">${n}</button>`).join('')}</div><textarea id="t-${x.id}" data-i="${x.id}" aria-label="Wat wil je anders bij ${esc(x.n)}" placeholder="Wat wil je anders?" ${r.oordeel||r.tekst?'':'hidden'}>${esc(r.tekst||'')}</textarea></div></article>`};
const teken=()=>{chips();$('lijst').innerHTML=GROEP.map(([k,n])=>{const l=LIJST.filter(x=>x.g===k&&past(x));return l.length?`<h2>${n}</h2>${l.map(rij).join('')}`:''}).join('')||'<p>Je hebt overal op gereageerd.</p>';merk()};
const merk=()=>document.querySelectorAll('article').forEach(a=>a.classList.toggle('nu',!!nu&&a.id==='a-'+nu.id));
let melding='';const stand=()=>{const n=LIJST.filter(x=>R[x.id]&&R[x.id].oordeel).length;$('stand').textContent=melding||(n?`Je hebt op ${n} van de ${LIJST.length} gereageerd.`:'')};
const speel=async x=>{nu=x;reset();merk();$('nu').textContent=x.n;$('uitleg').textContent=x.t;const b=beurt;await SC[x.s]();await w(900);if(b===beurt){reset();opstelling()}};
const stap=d=>{const l=met.filter(past),q=l.length?l:met,i=q.indexOf(nu);speel(q[(i+d+q.length+(i<0&&d<0?1:0))%q.length])};
$('nog').onclick=()=>speel(nu||met[0]);$('verder').onclick=()=>stap(1);$('terug').onclick=()=>stap(-1);
// volledig scherm: lukt de echte versie niet, dan vult het bord gewoon de hele pagina
const groot=aan=>{$('kant').classList.toggle('vol',aan);document.body.classList.toggle('vast',aan);$('volt').textContent=aan?'Sluiten':'Volledig scherm';$('vol').setAttribute('aria-label',aan?'Volledig scherm sluiten':'Volledig scherm');$('volp').setAttribute('d',aan?'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')};
const wissel=async()=>{const aan=!$('kant').classList.contains('vol');groot(aan);try{if(aan)await $('kant').requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen()}catch(_){}};
$('vol').onclick=wissel;document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)groot(false)});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='TEXTAREA')return;if(e.key==='f')wissel();else if(e.key==='Escape'){if($('kant').classList.contains('vol'))wissel()}else if($('kant').classList.contains('vol')&&/^Arrow(Left|Right)$/.test(e.key))stap(e.key==='ArrowRight'?1:-1)});
$('chips').onclick=e=>{const f=e.target.dataset.f;if(f){filter=f;teken();$('f-'+f).focus({preventScroll:true})}};
// opslaan: per voorstel één document, schrijfacties achter elkaar
const rijen={},timers={};
const bewaar=id=>{try{localStorage.setItem('risk3-animaties',JSON.stringify(R))}catch(_){}
 if(!db){melding='Je reacties staan nu alleen in deze browser.';stand();return}
 rijen[id]=(rijen[id]||Promise.resolve()).then(()=>db.doc('reacties/'+id).set({...R[id],naam:LIJST.find(x=>x.id===id).n,at:new Date().toISOString()})).then(()=>{melding='';stand()},()=>{melding='Opslaan lukte niet. Probeer het zo nog eens.';stand()})};
$('lijst').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)return speel(LIJST.find(x=>x.id===b.dataset.s));
 const {i,o}=b.dataset;R[i]={...R[i],oordeel:R[i]&&R[i].oordeel===o?'':o};for(const k of ['ja','anders','nee'])$(`o-${i}-${k}`).setAttribute('aria-pressed',R[i].oordeel===k);const t=$('t-'+i);t.hidden=!R[i].oordeel&&!t.value;if(R[i].oordeel==='anders')t.focus();stand();bewaar(i)});
const typ=(e,ms)=>{const i=e.target.dataset.i;if(!i||e.target.tagName!=='TEXTAREA')return;if((R[i]&&R[i].tekst||'')===e.target.value&&!timers[i])return;R[i]={oordeel:'',...R[i],tekst:e.target.value};clearTimeout(timers[i]);timers[i]=setTimeout(()=>{timers[i]=0;bewaar(i)},ms)};
$('lijst').addEventListener('input',e=>typ(e,700));$('lijst').addEventListener('change',e=>typ(e,0));
try{Object.assign(R,JSON.parse(localStorage.getItem('risk3-animaties')||'{}'))}catch(_){}
teken();stand();opstelling();
(async()=>{db=window.claude&&await window.claude.use('db').catch(()=>null)||null;if(!db)return;
 try{const s=await db.collection('reacties').limit(500).get();s.docs.forEach(d=>{const v=d.data();if(!timers[d.id])R[d.id]={oordeel:v.oordeel||'',tekst:v.tekst||''}});if(!(document.activeElement&&document.activeElement.tagName==='TEXTAREA'))teken();stand()}catch(_){melding='Eerdere reacties konden niet worden geladen.';stand()}})();
if(!stil)setTimeout(()=>nu||speel(met[0]),1200);
}
