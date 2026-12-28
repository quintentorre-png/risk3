/* De kleine beweging op de getekende kaart: golven, glanzende kelken, wolken, vogels en molenwieken.
   Door Q goedgekeurd als onderdeel van het bord (27-12-2026). Dit is sfeer die altijd doorloopt; alles wat
   bij het spel hoort gaat via src/ani. */
// kleine beweging boven op de getekende kaart, in kaartmaten (1635 bij 1090)
/* de schaduw van een wolk: gearceerd, zoals op de speelkaarten */
const wolk=s=>[[0,0,70],[80,-26,84],[172,-6,72],[240,18,50],[-62,20,48]].map(([x,y,q])=>`M${(x-q)*s} ${y*s}a${q*s} ${q*s} 0 1 0 ${2*q*s} 0a${q*s} ${q*s} 0 1 0 ${-2*q*s} 0`).join('');
/* het licht, de druppels en de vonken van één kelk (h = welke); ook los te gebruiken als een kelk nog eens getekend wordt, voor een leger dat erachter staat */
const ster=R=>Array.from({length:16},(_,k)=>{const a=k*Math.PI/8-Math.PI/2,q=k%2?R*.36:k%4?R*.7:R;return (q*Math.cos(a)).toFixed(1)+','+(q*Math.sin(a)).toFixed(1)}).join(' ');
const gloed=(R,h)=>`<circle class="gloed" r="${R*1.7}" fill="url(#gl)" style="animation-delay:-${h*1.3}s"/><polygon class="glans" points="${ster(R)}" fill="#fff" style="animation-delay:-${h*1.3}s"/>`;
const vonken=(h,b,y)=>[0,1,2].map(k=>`<g transform="translate(${(k-1)*b} ${y})"><circle class="vonk" r="1.700" fill="#fffbe0" style="animation-delay:-${(k*1.4+h*.8).toFixed(1)}s"/></g>`).join('');
const kelkglans=([x,y],h)=>`<g transform="translate(${x} ${y-84}) scale(1.2)">${gloed(16,h)}${[-1,1].map(s=>`<g transform="translate(${s*19.4} 25)"><path class="drup" d="M0-3c2 3 2.400 6 0 6s-2-3 0-6z" fill="#d6f6f2" stroke="#18121e" stroke-width=".7" style="animation-delay:-${h*.7+(s>0?1.6:0)}s"/></g>`).join('')}${vonken(h,9,14)}</g>`;
const KADER=typeof WERELD_BORD!=='undefined'?[0,0,...WERELD_BORD.maat]:[22,22,1591,1046];
const leven=D=>{const I='#18121e',r=(a,b,k)=>a+(b-a)*((Math.sin(k*127.1+9.7)*43758.5453%1+1)%1);
const zee=D.zee.map(([x,y],k)=>`<g transform="translate(${x} ${y})"><path class="golf" style="animation-delay:-${r(0,9,k).toFixed(1)}s" d="M0 0q5-5 10 0t10 0 10 0 10 0" fill="none" stroke="#b4dcd4" stroke-width="1.800" stroke-linecap="round"/></g>`).join('');
/* D.top: de grote kelk op de middelste hoofdstad; een bord zonder die kelk heeft geen top */
const kelk=D.kelk.map(kelkglans).join('')
+(!D.top?'':`<g transform="translate(${D.top[0]} ${D.top[1]-22})">${gloed(23,2)}${vonken(2,18,16)}</g>`
+[-1,1].map(s=>[41.4,43.6].map((q,k)=>`<path class="val" style="animation-delay:-${k*.6}s" d="M${D.top[0]+s*q} ${D.top[1]+8}l${s} 38 ${s*.4} 38" fill="none" stroke="#f2fffc" stroke-width="1.500" stroke-linecap="round" stroke-dasharray="7 15"/>`).join('')).join(''));
const mijn=D.mijn.map(([x,y],h)=>`<g transform="translate(${x} ${y-15})"><circle class="lamp" r="15" fill="url(#la)" style="animation-delay:-${h*.8}s"/></g>`).join('');
const vogel=(x,y,k)=>`<path class="slag" style="animation-delay:-${k*.23}s" transform-origin="${x} ${y}" d="M${x-8} ${y-4}q5-2 8 4q3-6 8-4" fill="none" stroke="${I}" stroke-width="2.200" stroke-linecap="round"/>`;
return `<defs><radialGradient id="gl"><stop offset="0" stop-color="#d6f6f2" stop-opacity=".75"/><stop offset="1" stop-color="#d6f6f2" stop-opacity="0"/></radialGradient><radialGradient id="la"><stop offset="0" stop-color="#f6b040" stop-opacity=".8"/><stop offset="1" stop-color="#f6b040" stop-opacity="0"/></radialGradient><pattern id="w-arc" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M-2 18L18-2M-10 10L10-10M6 26L26 6" stroke="#0e1024" stroke-width="2.1"/></pattern><clipPath id="kader"><rect x="${KADER[0]}" y="${KADER[1]}" width="${KADER[2]}" height="${KADER[3]}"/></clipPath></defs>
<g clip-path="url(#kader)">${zee}${mijn}${kelk}
<g class="wolk"><path d="${wolk(1.2)}" transform="translate(-60 330)" fill="url(#w-arc)"/></g>
<g class="wolk later"><path d="${wolk(1.4)}" transform="translate(-160 760)" fill="url(#w-arc)"/></g>
<g class="zwerm">${[[0,0],[-20,11],[-22,-10],[-41,21],[-44,-19]].map(([x,y],k)=>vogel(x,y,k)).join('')}</g></g>`};
const molen=([x,y],k)=>`<g transform="translate(${x} ${y}) scale(1.12)"><image class="wiek" style="animation-delay:-${k*5}s" href="assets/bord/wiek.webp" x="-32" y="-32" width="64" height="64"/></g>`;
const molens=D=>D.wiek.map(molen).join('');
