// node pol.js masker N [start] : 1 = praat en handelt. Wisselt stoelen.
const G=require('./sim2.js'),W=G.NW;
const speel=(zaad,slim,log)=>{G.zaai(zaad*31+7);const S=G.nieuwSpel({mens:[],soort:zaad%4===3?'klap':'dobbel',zaad:zaad*7919+13});W.nieuwePol(S,slim);let n=0;const c={deals:0,nee:0,dreig:0,dreigja:0,tegels:{},sein:{},alarm:0,stop:0,ms:0,max:0,wmax:0};let al={},br=new Set();
 while(!S.einde){const v=S.vraag,p=v.p,P=S.pol;const t0=Date.now();
  if(v.t==='beurt'&&P.slim[p]&&S.fase==='ronde'){const [sn,w]=W.politiek(S,p);for(const z of sn)c.sein[z.t]=(c.sein[z.t]||0)+1;
   if(w){let x=w,o=W.oordeel(S,x);if(!o.ja&&o.tegen&&W.eigen(S,o.tegen)>.002){x=o.tegen;o={ja:true,r:o.r};c.tegen=(c.tegen||0)+1}
    if(x.straf!==undefined){c.dreig++;if(o.ja)c.dreigja++}else if(o.ja){c.deals++;const k=[x.geef,x.vraag].map(l=>l.map(t=>t.k).join('+')||'niets').join(' voor ');c.tegels[k]=(c.tegels[k]||0)+1}else c.nee++;
    W.verwerk(S,x,o.ja,o);if(log)console.log('r'+S.rd,G.PN[p],JSON.stringify(x),o.ja?'JA':'nee',o.r.map(z=>z.w).slice(0,2).join('; '))}
   const m=Date.now()-t0;c.wmax=Math.max(c.wmax,m);if(S.vraag!==v){if(++n>8000)throw Error('lang');continue}}
  const t1=Date.now(),a=W.bedenk2(S);c.max=Math.max(c.max,Date.now()-t1);
  const voor=S.rd>=6?W.alarm(S).filter(z=>z.s==='nu'&&G.aantalZegels(S,z.q)>=3).map(z=>z.q):[];
  const g0=v.t==='aanval'&&a.naar!==undefined?{q:S.o[a.naar]}:v.t==='bom'?{q:S.o[a.f]}:null,b0=P.breuk.slice();const rd=S.rd;G.snel(S,a);W.polNa(S,v,a,g0);P.breuk.forEach((x,q)=>{if(x>b0[q])br.add(q)});
  for(const q of voor)al[rd+'-'+q]=S.einde&&S.einde.p===q?0:S.rd>rd||G.aantalZegels(S,q)<3?1:0;
  if(++n>8000)throw Error('lang');if(S.log.length>300)S.log.length=0}
 for(const k in al){c.alarm++;c.stop+=al[k]}c.breuk=S.pol.praat.filter(m=>m.t==='breuk').length;c.loos=S.pol.praat.filter(m=>m.t==='loos').length;c.br=br.size;c.brw=br.has(S.einde.p)?1:0;return [S,c]};
exports.speel=speel;
exports.doe=t=>{const u={w1:0,w0:0,kar:{}};for(let i=0;i<t.n;i++){const r=(t.van+i)%4,s=[0,1,2,3].map(p=>t.m[(p+r)%4]==='1');const [S,c]=speel(t.van+i,s);u[s[S.einde.p]?'w1':'w0']++;const k=S.pol.kar[S.einde.p];u.kar[k]=(u.kar[k]||0)+1;for(const k in c)if(typeof c[k]==='object')for(const j in c[k]){const h=k+':'+j;u[h]=(u[h]||0)+c[k][j]}else if(/max/.test(k))u[k]=Math.max(u[k]||0,c[k]);else u[k]=(u[k]||0)+c[k]}return u};
if(require.main===module){const [,,m,N,start=6e6]=process.argv;if(+N===1){speel(+start,[...m].map(x=>x==='1'),1);return}const T=[];for(let i=0;i<N/10;i++)T.push({m,van:+start+i*10,n:10});require('./pool.js')(__filename,T).then(r=>{const u={kar:{}};for(const x of r)for(const k in x)if(k==='kar')for(const j in x.kar)u.kar[j]=(u.kar[j]||0)+x.kar[j];else u[k]=/max/.test(k)?Math.max(u[k]||0,x[k]):(u[k]||0)+x[k];const e=[...m].filter(x=>x==='1').length;console.log(m,N,'pratend wint',(100*u.w1/N/e).toFixed(1)+'% per bot ±'+(196*Math.sqrt(.25/N)/e).toFixed(1),JSON.stringify(u))})}
