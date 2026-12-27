/* De kleine beweging op de getekende kaart: golven, rook, glanzende kelken, wolken, vogels en molenwieken.
   Door Q goedgekeurd als onderdeel van het bord (27-12-2026). Dit is sfeer die altijd doorloopt; alles wat
   bij het spel hoort gaat via src/ani. */
// kleine beweging boven op de getekende kaart, in kaartmaten (1635 bij 1090)
const leven=D=>{const I='#18121e',r=(a,b,k)=>a+(b-a)*((Math.sin(k*127.1+9.7)*43758.5453%1+1)%1);
const zee=D.zee.map(([x,y],k)=>`<g transform="translate(${x} ${y})"><path class="golf" style="animation-delay:-${r(0,9,k).toFixed(1)}s" d="M0 0q5-5 10 0t10 0 10 0 10 0" fill="none" stroke="#b4dcd4" stroke-width="1.800" stroke-linecap="round"/></g>`).join('');
const rook=D.rook.map(([x,y],h)=>[0,1,2].map(k=>`<g transform="translate(${x} ${y})"><circle class="pluim" r="3.400" fill="#f0e4c4" stroke="${I}" stroke-width=".9" style="animation-delay:-${(k*2.33+h*.9).toFixed(1)}s"/></g>`).join('')).join('');
const ster=R=>Array.from({length:16},(_,k)=>{const a=k*Math.PI/8-Math.PI/2,q=k%2?R*.36:k%4?R*.7:R;return (q*Math.cos(a)).toFixed(1)+','+(q*Math.sin(a)).toFixed(1)}).join(' ');
const gloed=(R,h)=>`<circle class="gloed" r="${R*1.7}" fill="url(#gl)" style="animation-delay:-${h*1.3}s"/><polygon class="glans" points="${ster(R)}" fill="#fff" style="animation-delay:-${h*1.3}s"/>`;
const vonken=(h,b,y)=>[0,1,2].map(k=>`<g transform="translate(${(k-1)*b} ${y})"><circle class="vonk" r="1.700" fill="#fffbe0" style="animation-delay:-${(k*1.4+h*.8).toFixed(1)}s"/></g>`).join('');
const kelk=D.kelk.map(([x,y],h)=>`<g transform="translate(${x} ${y-84}) scale(1.2)">${gloed(16,h)}${[-1,1].map(s=>`<g transform="translate(${s*19.4} 25)"><path class="drup" d="M0-3c2 3 2.400 6 0 6s-2-3 0-6z" fill="#d6f6f2" stroke="${I}" stroke-width=".7" style="animation-delay:-${h*.7+(s>0?1.6:0)}s"/></g>`).join('')}${vonken(h,9,14)}</g>`).join('')
+`<g transform="translate(${D.top[0]} ${D.top[1]-22})">${gloed(23,2)}${vonken(2,18,16)}</g>`
+[-1,1].map(s=>[41.4,43.6].map((q,k)=>`<path class="val" style="animation-delay:-${k*.6}s" d="M${D.top[0]+s*q} ${D.top[1]+8}l${s} 38 ${s*.4} 38" fill="none" stroke="#f2fffc" stroke-width="1.500" stroke-linecap="round" stroke-dasharray="7 15"/>`).join('')).join('');
const mijn=D.mijn.map(([x,y],h)=>`<g transform="translate(${x} ${y-15})"><circle class="lamp" r="15" fill="url(#la)" style="animation-delay:-${h*.8}s"/></g>`).join('');
const vogel=(x,y,k)=>`<path class="slag" style="animation-delay:-${k*.23}s" transform-origin="${x} ${y}" d="M${x-8} ${y-4}q5-2 8 4q3-6 8-4" fill="none" stroke="${I}" stroke-width="2.200" stroke-linecap="round"/>`;
return `<defs><radialGradient id="gl"><stop offset="0" stop-color="#d6f6f2" stop-opacity=".75"/><stop offset="1" stop-color="#d6f6f2" stop-opacity="0"/></radialGradient><radialGradient id="la"><stop offset="0" stop-color="#f6b040" stop-opacity=".8"/><stop offset="1" stop-color="#f6b040" stop-opacity="0"/></radialGradient><radialGradient id="wo"><stop offset="0" stop-color="#0f1430" stop-opacity=".2"/><stop offset=".6" stop-color="#0f1430" stop-opacity=".13"/><stop offset="1" stop-color="#0f1430" stop-opacity="0"/></radialGradient><clipPath id="kader"><rect x="22" y="22" width="1591" height="1046"/></clipPath></defs>
<g clip-path="url(#kader)">${zee}${mijn}${rook}${kelk}
<g class="wolk"><ellipse cx="0" cy="330" rx="190" ry="78" fill="url(#wo)"/><ellipse cx="120" cy="365" rx="150" ry="62" fill="url(#wo)"/></g>
<g class="wolk later"><ellipse cx="0" cy="760" rx="220" ry="84" fill="url(#wo)"/><ellipse cx="-130" cy="730" rx="140" ry="56" fill="url(#wo)"/></g>
<g class="zwerm">${[[0,0],[-20,11],[-22,-10],[-41,21],[-44,-19]].map(([x,y],k)=>vogel(x,y,k)).join('')}</g></g>`};
const molens=D=>D.wiek.map(([x,y],k)=>`<g transform="translate(${x} ${y}) scale(1.12)"><image class="wiek" style="animation-delay:-${k*5}s" href="assets/bord/wiek.webp" x="-32" y="-32" width="64" height="64"/></g>`).join('');
