const fs=require('fs');const N=+process.argv[2]||40,opz=process.argv[3]||'1111',seed=+process.argv[4]||0,opt=process.argv[5]||'';
new Function('N','opz','seed','opt',['kaart.js','engine.js','ai-politiek.js','politiek.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
const c={win:{},kar:{},alarm:0,stop:0,door:{},deals:0,dreig:0,dreigja:0,nee:0,breuk:0,loos:0,sein:{},bluf:0,einde:{},tegels:{},breukwin:0,breekspel:0,potOud:0,potNieuw:0};let t0=Date.now(),mx=0;
for(let i=0;i<N;i++){const S=nieuwSpel({mens:[],zaad:(i+seed)*7919+13});const o=[...opz].map(x=>x==='1'),r=i%4;nieuwePol(S,[0,1,2,3].map(p=>o[(p+r)%4]));if(opt==='stil')S.stil=1;
 let n=0,br=new Set(),al=null;while(!S.einde){const v=S.vraag,p=v.p,P=S.pol;
  if(v.t==='beurt'&&P.slim[p]&&!S.stil&&S.fase==='ronde'){const t=Date.now(),[sn,w]=politiek(S,p);sn.forEach(z=>{c.sein[z.t]=(c.sein[z.t]||0)+1;if(!z.waar)c.bluf++});
   if(w){let x=w,oo=oordeel(S,x);if(!oo.ja&&oo.tegen){const y=oo.tegen;const K=kijk(S,p);let g=0;for(const t of y.geef)g+=weeg(S,p,t,p,y.naar,y.tot,K).x;for(const t of y.vraag)g+=weeg(S,p,t,y.naar,p,y.tot,K).x;if(g>.1){x=y;oo={ja:true,r:oo.r}}}
    if(x.straf!==undefined){c.dreig++;if(oo.r.some(z=>/zegel/.test(z.w)))c.dz=(c.dz||0)+1;if(oo.ja)c.dreigja++}else if(oo.ja){c.deals++;const k=[x.geef,x.vraag].map(l=>l.map(t=>t.k).join('+')||'niets').join(' voor ');c.tegels[k]=(c.tegels[k]||0)+1}else c.nee++;
    verwerk(S,x,oo.ja,oo)}mx=Math.max(mx,Date.now()-t);if(S.vraag!==v){n++;continue}}
  const a=bedenk2(S);const voor=alarm(S).filter(z=>z.s==='nu').map(z=>z.q);const b0=P.breuk.slice();zet2(S,a);
  if(++n>8000)throw Error('lang');P.breuk.forEach((x,p)=>{if(x>b0[p])br.add(p)});
  for(const q of voor){al=al||{};al[S.rd+'-'+q]=S.einde&&S.einde.p===q&&S.einde.hoe==='zegels'?0:S.h&&aantalZegels(S,q)<3?1:al[S.rd+'-'+q]??0}}
 for(const k in al||{}){c.alarm++;c.stop+=al[k]}
 const w=S.einde.p;c.win[S.pol.slim[w]?'nieuw':'oud']=(c.win[S.pol.slim[w]?'nieuw':'oud']||0)+1;c.kar[S.pol.kar[w]]=(c.kar[S.pol.kar[w]]||0)+1;c.einde[S.einde.hoe+S.rd]=(c.einde[S.einde.hoe+S.rd]||0)+1;c.breuk+=S.pol.praat.filter(m=>m.t==='breuk').length;c.loos+=S.pol.praat.filter(m=>m.t==='loos').length;if(br.size){c.breekspel+=br.size;if(br.has(w))c.breukwin++}
 if(N===1)console.log(S.pol.praat.map(m=>JSON.stringify(m)).join('\\n'))}
console.log(opz,opt,N,JSON.stringify(c),'max ms',mx,'ms/pot',Math.round((Date.now()-t0)/N))`)(N,opz,seed,opt);
