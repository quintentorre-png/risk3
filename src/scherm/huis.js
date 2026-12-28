/* HUIS · gereedschap in de huisstijl (Q, 28-12: de Rider-Waite-stijl van de kaarten geldt voor alles)
   Met de pen getekende hoofdletters zoals op de speelkaarten, de arcering, en losse beelden uit assets/huis/.
   HUIS.woord() geeft een woord als SVG-tekst voor in een scherm; de rest tekent op een doek (canvas) voor de scènes. */
const HUIS = (() => {
  /* per letter: hoe breed hij is en welke halen hij heeft, in een vak van 1 hoog */
  const LETTER = (()=>{const L=(a,b,c,d)=>[[a,b],[c,d]],A=(cx,cy,rx,ry,a,b)=>Array.from({length:17},(_,i)=>{const t=(a+(b-a)*i/16)*Math.PI/180;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)]});
  const st=(x,x2=x)=>[L(x,0,x2,1),L(x-.13,.01,x+.13,.01),L(x2-.13,.99,x2+.13,.99)];
  const G={A:[.86,[L(.44,0,.1,1),L(.42,0,.76,1),L(.2,.66,.66,.64),L(0,.99,.22,.99),L(.62,.99,.88,.99)]],
  B:[.64,[...st(.14),[...L(.1,.02,.3,.02),...A(.3,.25,.22,.23,-90,90),[.14,.48]],[[.2,.48],...A(.3,.74,.28,.25,-90,90),[.1,.99]]]],
  C:[.8,[A(.44,.5,.4,.49,-48,-312),L(.7,.07,.72,.27),L(.7,.76,.72,.9)]],
  D:[.78,[...st(.14),[[.06,.02],...A(.26,.5,.46,.48,-90,90),[.06,.98]]]],
  E:[.62,[...st(.14),L(.1,.02,.52,.01),L(.52,0,.53,.15),L(.14,.48,.42,.47),L(.42,.38,.42,.58),L(.1,.98,.56,.99),L(.56,1,.58,.83)]],
  F:[.58,[...st(.14),L(.1,.02,.52,.01),L(.52,0,.53,.16),L(.14,.5,.42,.49),L(.42,.4,.42,.6)]],
  G:[.84,[A(.44,.5,.4,.49,-48,-305),L(.7,.6,.71,.97),L(.55,.6,.86,.59),L(.7,.07,.72,.25)]],
  H:[.82,[...st(.14),...st(.66),L(.14,.5,.66,.47)]],I:[.3,st(.14)],
  J:[.5,[[[.34,0],[.34,.7],[.3,.88],[.18,.98],[.05,.93],[.03,.8]],L(.2,.01,.48,.01)]],
  K:[.74,[...st(.14),[[.62,.02],[.4,.3],[.18,.52]],[[.3,.42],[.46,.7],[.68,.99]],L(.5,.01,.74,.01),L(.56,.99,.8,.99)]],
  L:[.62,[...st(.14),L(.1,.98,.56,.99),L(.56,1,.59,.8)]],
  M:[.96,[L(.18,0,.12,1),L(.18,.02,.46,.8),L(.76,.02,.46,.8),L(.76,0,.82,1),L(.04,.01,.22,.01),L(.72,.01,.9,.01),L(0,.99,.25,.99),L(.7,.99,.95,.99)]],
  N:[.82,[L(.14,0,.14,1),L(.14,.02,.68,.97),L(.68,0,.68,1),L(.02,.01,.2,.01),L(.02,.99,.27,.99),L(.55,.01,.81,.01)]],
  O:[.86,[A(.42,.5,.4,.49,-100,265)]],
  P:[.6,[...st(.14),[[.08,.02],...A(.28,.28,.26,.26,-90,90),[.14,.55]]]],
  R:[.72,[...st(.14),[[.08,.02],...A(.28,.26,.24,.24,-90,90),[.14,.5]],[[.3,.5],[.48,.78],[.7,1]],L(.58,.99,.78,.98)]],
  S:[.6,[[[.5,.2],[.48,.08],[.36,.01],[.22,.02],[.1,.1],[.08,.24],[.16,.38],[.3,.47],[.44,.57],[.52,.72],[.46,.88],[.32,.98],[.16,.97],[.06,.88],[.05,.74]],L(.5,.02,.5,.24),L(.05,.74,.05,1)]],
  T:[.74,[L(.36,0,.36,1),L(.02,.02,.7,.01),L(.02,0,.01,.18),L(.7,0,.71,.18),L(.22,.99,.5,.99)]],
  U:[.82,[[[.14,0],[.14,.62],...A(.4,.62,.26,.37,180,0),[.66,.62],[.66,0]],L(.01,.01,.27,.01),L(.54,.01,.79,.01)]],
  V:[.8,[L(.1,0,.4,1),L(.7,0,.4,1),L(-.02,.01,.24,.01),L(.58,.01,.82,.01)]],
  W:[1.14,[L(.1,0,.34,1),L(.64,.06,.34,1),L(.46,0,.78,1),L(1.02,0,.78,1),L(-.02,.01,.24,.01),L(.9,.01,1.14,.01)]],
  X:[.8,[L(.1,0,.68,1),L(.66,0,.12,1),L(0,.01,.24,.01),L(.54,.01,.78,.01),L(0,.99,.26,.99),L(.56,.99,.82,.99)]],
  Z:[.7,[L(.06,.02,.62,.01),L(.62,.02,.05,.98),L(.05,.99,.64,.98),L(.05,0,.04,.18),L(.64,1,.66,.82)]],
  '?':[.6,[[[.06,.2],[.12,.06],[.28,.01],[.44,.08],[.5,.24],[.42,.4],[.28,.52],[.26,.7]],A(.26,.93,.035,.035,0,360)]],'!':[.3,[L(.14,0,.14,.7),A(.14,.93,.035,.035,0,360)]],
  '.':[.3,[A(.1,.93,.035,.035,0,360)]],' ':[.42,[]]};G['Ë']=[.62,[...G.E[1],A(.2,-.17,.03,.03,0,360),A(.44,-.17,.03,.03,0,360)]];return G})();
  /* elke haal wordt een vorm die dikker is waar hij omlaag gaat, zoals met een pen */
  const PEN={};
  const pen=l=>PEN[l]||(PEN[l]=(()=>{let p='';let sd=l.charCodeAt(0)*7+3;const R=()=>(sd=(sd*16807+7)%2147483647)/2147483647,H=40,dik=.185;
   for(let pts of LETTER[l][1]){if(pts.length===17&&Math.abs(pts[0][0]-pts[8][0])<.1){const mx=(pts[0][0]+pts[8][0])/2,my=pts[0][1];p+=`M${(mx-.075).toFixed(3)} ${my}a.075 .075 0 1 0 .15 0a.075 .075 0 1 0-.15 0`;continue}
   /* een haal met meer dan twee punten loopt vloeiend door de punten heen (Catmull-Rom) */
   if(pts.length>2){const v=[],P=i=>pts[Math.max(0,Math.min(pts.length-1,i))];for(let i=0;i<pts.length-1;i++)for(let k=0;k<6;k++){const u=k/6,[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)];v.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u)))}v.push(pts.at(-1));pts=v}
   let q=[];for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[e,d]=pts[i+1],N=Math.max(1,Math.ceil(Math.hypot(e-a,d-b)*H/1.2));for(let k=0;k<N;k++)q.push([(a+(e-a)*k/N)*H,(b+(d-b)*k/N)*H])}q.push(pts.at(-1).map(z=>z*H));
   const f=[R()*6,R()*6],a=[],b=[];q.forEach(([x,y],i)=>{const o=q[Math.max(0,i-1)],r=q[Math.min(q.length-1,i+1)];let dx=r[0]-o[0],dy=r[1]-o[1],d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const w=H*dik*(.42+.58*Math.abs(dy)**1.3)*(1+.05*Math.sin(i*.16+f[0])+.02*Math.sin(i*.37+f[1]))/2;a.push([(x-dy*w)/H,(y+dx*w)/H]);b.unshift([(x+dy*w)/H,(y-dx*w)/H])});
   [...a,...b].forEach(([x,y],i)=>p+=(i?'L':'M')+x.toFixed(3)+' '+y.toFixed(3));p+='Z'}return p})());
  const GAT = .13, tel = s => [...s.toUpperCase()].filter(l => LETTER[l]), breedte = s => tel(s).reduce((a, l) => a + LETTER[l][0] + GAT, -GAT);
  /* woord(tekst, klas): het woord als <svg>, zo hoog als 1em van de omgeving. Elke letter is een los stuk (.hl), zodat een scène ze een voor een kan laten komen */
  const woord = (tekst, klas = '') => {
    let x = 0; const b = breedte(tekst);
    const l = tel(tekst).map((k, i) => { const g = `<path class="hl" d="${pen(k)}" transform="translate(${x.toFixed(3)} ${(Math.sin(i * 2.3) * .012).toFixed(3)}) rotate(${(Math.sin(i * 1.7 + .4)).toFixed(2)})"/>`; x += LETTER[k][0] + GAT; return g; }).join('');
    return `<svg class="hw ${klas}" viewBox="-.08 -.24 ${(b + .16).toFixed(3)} 1.36" role="img" aria-label="${tekst}" style="--b:${(b + .16).toFixed(3)}">${l}</svg>`;
  };

  /* ---------- voor de scènes: beelden en arcering op een doek ---------- */
  const B = {}, beeld = n => { if (!B[n]) { const i = B[n] = new Image(); i.src = `assets/huis/${n}.webp`; } return B[n]; };
  const klaar = i => i.complete && i.naturalWidth > 0;
  /* beeldje k uit een strook van n beeldjes naast elkaar */
  const strook = (c, naam, n, k, x, y, w) => { const i = beeld(naam); if (!klaar(i)) return; const b = i.naturalWidth / n; k = ((Math.floor(k) % n) + n) % n; c.drawImage(i, k * b, 0, b, i.naturalHeight, x, y, w, w * i.naturalHeight / b); };
  let ARC = null;
  const arceer = c => { if (!ARC) { const k = document.createElement('canvas'); k.width = k.height = 16; const q = k.getContext('2d'); q.strokeStyle = '#0e1024'; q.lineWidth = 2.1; for (let i = -16; i < 33; i += 8) { q.beginPath(); q.moveTo(i, 17); q.lineTo(i + 18, -1); q.stroke(); } ARC = k; } return c.createPattern(ARC, 'repeat'); };
  const wolk = (c, x, y, s) => { c.beginPath(); for (const [a, b, r] of [[0, 0, 70], [80, -26, 84], [172, -6, 72], [240, 18, 50], [-62, 20, 48]]) { c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, 7); } };
  /* de lucht van een gespeelde kaart trekt over het bord: een vlakke kleur en gearceerde wolken. v = het venster in bordmaten */
  const lucht = (c, kleur, a, t, v) => {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = kleur; c.fillRect(v[0], v[1], v[2], v[3]); c.restore();
    c.save(); c.globalAlpha = a * .5; c.fillStyle = arceer(c); for (let j = 0; j < 4; j++) { wolk(c, v[0] + ((t * 90 + j * 620) % (v[2] + 600)) - 300, v[1] + v[3] * (.14 + j * .23), 1.5); c.fill(); } c.restore();
  };
  ['wind', 'klap', 'klap2'].forEach(beeld);
  return { woord, breedte, beeld, klaar, strook, arceer, wolk, lucht };
})();
