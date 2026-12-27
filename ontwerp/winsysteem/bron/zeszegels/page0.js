const S='stroke="#10282c" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"';
const IC={kroon:kroon(0,0,.95),ring:`<circle r="17" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="9 4.350"/>${kroon(0,0,.5)}`,
reis:`<path d="M-9-19H9V-2L19 8V17H-9Z" fill="#fff" ${S}/><path d="M-9 9H19" ${S}/>`,
bouw:huis(-8,3,.9)+huis(9,6,.75),toren:`<path d="M-10 18V-10H-14V-19H-7V-15H-3V-19H3V-15H7V-19H14V-10H10V18Z" fill="#fff" ${S}/><path d="M-3 18V8a3 3 0 0 1 6 0V18" fill="#10282c"/>`,
dorp:huis(-11,-5,.6)+huis(11,-5,.6)+huis(0,11,.6),
graan:`<path d="M0 19V-4M0-20q7 7 0 15q-7-8 0-15M-2 4q-11 0-12-11q11 0 12 11M2 4q11 0 12-11q-11 0-12 11" fill="#f4bd3a" ${S}/>`,
berg:`<path d="M-21 14L-6-15L3 1L9-7L21 14Z" fill="#fff" ${S}/><path d="M-11-5l4 4 5-3" fill="none" ${S}/>`,
zand:`<circle cx="9" cy="-9" r="6" fill="#fff" ${S}/><path d="M-21 14Q-9-8 1 6Q9-7 21 14Z" fill="#f4bd3a" ${S}/>`,
mana:ruit(0,0,1.25),poort:poort(0,0,1.1),
keten:`<g fill="none" stroke="#10282c" stroke-width="9"><rect x="-20" y="-7" width="20" height="14" rx="7"/><rect x="0" y="-7" width="20" height="14" rx="7"/></g><g fill="none" stroke="#fff" stroke-width="4.500"><rect x="-20" y="-7" width="20" height="14" rx="7"/><rect x="0" y="-7" width="20" height="14" rx="7"/></g><path d="M-6 0H6" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`,
vraag:'<text y="12" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Alegreya Sans,sans-serif">?</text>'};
const sealg=(i,p)=>`<path d="${Array.from({length:24},(_,j)=>{const a=j/24*6.283,r=j%2?31:27;return(j?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('')}Z" fill="${p<0?'#48686d':PC[p]}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>${IC[i]}`;
const seal=(i,p=-1)=>`<svg viewBox="-34 -34 68 68" aria-hidden="true">${sealg(i,p)}</svg>`;
const keuze=(id,a)=>`<div class="f">${a.map(([v,t])=>`<button type="button" id="v-${id}-${v}" data-s="${id}" data-v="${v}" aria-pressed="false" disabled>${t}</button>`).join('')}</div>`;
