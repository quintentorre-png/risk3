/* PACT · de contracten van Het Duivelspact (Q, 1-1-2027 23:28 tot 2-1-2027 08:13).
   S.pact[p] = null, of {c: [{f, k}], st: [legers, minor arcana, steden]}. c = je open contracten: gebied f, soort k. st = hoe hoog elke stapel al is.
   Aan het begin van elke ronde komt er onder elke stapel 1 contract, op een geloot gebied dat niet van jou is. Wat er nog lag vervalt.
   S.beloond = [{p, f, k, n}] zegt alleen tegen het scherm wat er net is uitbetaald. */
const PACTSOORT=['legers','minor arcana','steden'];
/* wat stapel k geeft als hij h hoog is: legers 2, 3, 4, 5 …; minor arcana en steden 1, 1, 2, 2, 3, 3 … */
const pactLoon=(k,h)=>k?Math.ceil(h/2):h+1;
const contractOp=(S,p,f)=>S.pact&&S.pact[p]?S.pact[p].c.find(c=>c.f===f):undefined;
const nieuwContract=(S,p,k)=>{const l=T.flatMap((t,f)=>S.o[f]!==p&&!contractOp(S,p,f)?[f]:[]);if(l.length)S.pact[p].c.push({f:kies(S,l),k})};
const pactRonde=S=>{for(const p of STOELEN)if(S.pact&&S.pact[p]){S.pact[p].c=[];if(ligtUit(S,p))continue;PACTSOORT.forEach((_,k)=>nieuwContract(S,p,k));meld(S,p,`krijgt contracten op ${S.pact[p].c.map(c=>naam(c.f)).join(', ')}`)}};
/* p verovert f, of laat er het oordeel vallen: ligt daar een contract, dan volgt straks de beloning */
const contractRaak=(S,p,f)=>{const c=contractOp(S,p,f);if(!c)return;S.pact[p].c=S.pact[p].c.filter(x=>x!==c);doe(S,{d:'contract',p,f,k:c.k})};

Object.assign(STAP,{
 contract(S,{p,f,k}){const h=++S.pact[p].st[k],n=pactLoon(k,h);(S.beloond=S.beloond||[]).push({p,f,k,n});
  meld(S,p,`haalt het contract op ${naam(f)}: ${k===0?legers(n):k===1?n+' minor arcana':stedenT(n)}`);
  if(k===0){if(S.o[f]===p)S.a[f]+=n;else doe(S,{d:'plaats',p,n,waarom:'contract'})}
  else if(k===1)trekKlein(S,p,n);else doe(S,...Array.from({length:n},(_,i)=>({d:'bouw',p,nr:i+1,van:n,contract:1})))},
 /* een stapel verhogen zonder beloning; met keer plaats je daarna zoveel keer het nieuwe getal aan legers */
 verhoog(S,{p,k,keer}){const n=pactLoon(k,++S.pact[p].st[k]);meld(S,p,`verhoogt de stapel ${PACTSOORT[k]} naar ${n}`);if(keer)doe(S,{d:'plaats',p,n:n*keer,waarom:'pact'})},
 voltooi(S,x){if(S.pact[x.p].c.length)vraag(S,{t:'voltooi',...x})},
 /* De Bouwmeester: 1 leger bij elke gebouwde stad in je land (Q, 2-1-2027 08:12) */
 stadleger(S,{p}){let n=0;for(const f of van(S,p)){S.a[f]+=S.c[f].length;n+=S.c[f].length}if(n)meld(S,p,`zet ${legers(n)} bij gebouwde steden`)}});
Object.assign(ANTW,{
 voltooi(S,v,a){const c=contractOp(S,v.p,a.f);eis(c,'dit contract');nieuwContract(S,v.p,c.k);contractRaak(S,v.p,a.f)}});
