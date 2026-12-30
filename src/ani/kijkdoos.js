/* KIJKDOOS · een tekening die uit losse lagen bestaat, met echte diepte
   Q (28-12): met een muis kijk je zelf rond, op een telefoon volgt de kijker vanzelf een vast pad.
   Een doos is een lijst lagen van achter naar voren (KIJKDOOS.dozen). Elke laag is een tekening uit assets/doos/ met een eigen diepte:
     b      de tekening, zonder .webp. Staat er een masker bij (m:1, zelfde naam met -m.png), dan beweegt hij ook zelf.
     soort  'lucht' = wolken stromen langs hun eigen lijnen (masker: rood en groen de richting, blauw hoe hard).
            anders  = rood wappert als doek, groen buigt als halm, blauw stroomt als water.
            'plaat' = één tekening die vlak in het raam ligt; masker: rood wappert, groen is dichtbij en schuift mee.
     diep   0 = heel ver weg, 1 = vlak voor je neus. Hoe dieper het getal, hoe meer de laag verschuift.
     x,b2   plek van het midden en breedte, in kaartbreedtes. o = onderkant, in kaarthoogtes. sp = gespiegeld. s = slagschaduw op wat erachter ligt.
     d,h    hoe hard het doek en de halmen gaan (1 is gewoon). draai = radialen per tel om het eigen midden. drijf = [snelheid, begin]: schuift langs, van links naar rechts.
     as     het draaipunt in delen van de laag. slinger = [uitslag, snelheid]: gaat als een klok heen en weer. zweef = [uitslag, snelheid, begin]: deint op en neer.
     soort 'water' = een spiegel: b en b3 zijn de twee spiegelbeelden, val = waar de druppel valt, plat = hoe schuin je erop kijkt. w = hoe hard gemaskeerd water stroomt.
     kantel = vaste draai in radialen. baan = functie van de tijd die [x, y, draai] teruggeeft: een eigen weg over de kaart. flakker = [laagste, snelheid]: gaat zacht aan en uit, zoals licht achter een raam; of een functie van de tijd.
     soort 'vuur' = een vlam die likt (d = hoe wild). soort 'spiegel' = een beeld op golvend water. dozen[naam].helft = functie van de tijd: rechts van die plek (0 tot 1) staat alles in negatief.
     licht  een laag zonder tekening: 'stralen' om een punt, 'stof' dat langs waait, of 'sterren' (zie LICHT).
   Gebruik: zet KIJKDOOS.doek('naam', plek op het pad, negatief) in een scherm. Zolang er een doos te zien is loopt de klok.
   Zonder WebGL of met "minder beweging" staat hij stil. */
const KIJKDOOS = (() => {
  /* de kaart van elke speler (Q koos ze op 28-12): Ridder van Bekers, Keizer, Keizerin, Ridder van Zwaarden */
  const lucht = (plaat, sp, land = 1, o = 1.09, b2 = 1.5) => [{ b: 'p-' + plaat, m: 1, soort: 'lucht', diep: .08, x: .5, b2, o, sp }, ...land ? [{ b: `p-${plaat}-land`, diep: .42, x: .5, b2, o, sp }] : []];
  const speler = (p, plaat, sp) => [...lucht(plaat, sp),
    { b: `v${p}-aanzet-rest`, m: p === 2, diep: .55, x: .5, b2: 1.08, o: 1.012 },
    { b: `v${p}-aanzet-fig`, m: 1, diep: 1, x: .5, b2: 1.09, o: 1.018, s: 1 }];
  const dozen = { speler0: speler(0, 'dag', 1), speler1: speler(1, 'rood', 0), speler2: speler(2, 'goud', 0), speler3: speler(3, 'storm', 1) };
  /* de kaarten van het menu: naam, lucht, en dan per laag [rest | fig | voor, heeft een masker, breedte, onderkant] */
  const menu = (n, achter, ...l) => { dozen['menu-' + n] = [...achter, ...l.map(([laag, m, b2 = 1.07, o = 1.02, x = .5]) => ({ b: `m-${n}-${laag}`, m, diep: { rest: .55, fig: 1, voor: 1.5 }[laag], x, b2, o, s: laag !== 'rest' }))]; };
  menu('zegels', lucht('goud', 0, 0), ['rest', 1, 1.07, 1.09], ['fig', 1, 1.07, 1.09]);
  menu('kaarten', lucht('hemel', 0, 0), ['rest', 1, 1.1, 1.05], ['fig', 1, 1.1, 1.05]);
  menu('terugblik', lucht('dag', 0, 0), ['rest', 0, 1.07, 1.08], ['fig', 1, 1.07, 1.08], ['voor', 1, 1.09, 1.09]);
  menu('geluid', lucht('hemel', 1, 0), ['fig', 1, 1.16, 1.2]);
  menu('vol', lucht('dal', 0, 1), ['rest', 1, 1.07, 1.06], ['fig', 1, 1.07, 1.06]);
  menu('tempo', lucht('rood', 1, 0), ['rest', 1, 1.09, 1.05], ['fig', 1, 1.09, 1.05]);
  menu('rustig', lucht('dag', 1, 0), ['rest', 1, 1.07, 1.05], ['fig', 0, 1.07, 1.05], ['voor', 0, 1.09, 1.06]);
  menu('snel', lucht('storm', 0, 0), ['rest', 0, 1.07, 1.05], ['fig', 0, 1.07, 1.05]);
  menu('regels', lucht('hemel', 0, 0), ['rest', 0, 1.1, 1.05], ['fig', 1, 1.1, 1.05], ['voor', 0, 1.12, 1.06]);
  menu('stoppen', lucht('nacht', 0), ['rest', 1, 1.07, 1.04], ['fig', 0, 1.07, 1.04]);
  menu('afspraken', lucht('goud', 1), ['rest', 1, 1.07, 1.05], ['fig', 1, .98, 1.05]);
  menu('kamer', lucht('dag', 0, 0), ['rest', 0, 1.07, 1.1]);
  dozen['menu-deal'] = [...lucht('dag', 1), { b: 'v0-deal-rest', diep: .55, x: .5, b2: 1.07, o: 1.06 }, { b: 'v0-deal-fig', m: 1, diep: 1, x: .5, b2: 1.07, o: 1.06, s: 1 }];

  /* de kaarten van het beginscherm (titel.js): De Dwaas, Bekers Drie en De Magiër */
  for (const n of ['nieuw', 'samen', 'opties', 'strijd']) dozen['titel-' + n] = [{ b: '../titel/' + n, m: 1, soort: 'plaat', diep: 0, x: .5, b2: 1, o: 1 }];

  /* de kaart Verder op het beginscherm: het Rad van Fortuin. Het binnenste van het rad ligt los en draait heel langzaam */
  dozen['titel-verder'] = [{ b: '../titel/verder', m: 1, soort: 'plaat', diep: 0, x: .5, b2: 1, o: 1 }, { b: '../titel/verder-rad', diep: 0, x: .4875, b2: .4681, o: .6913, draai: .14 }];
  dozen['menu-gevecht'] = dozen['titel-strijd']; /* de kaart Gevecht in het menu leent het beeld van Ten strijde */

  const HOEK = `#version 300 es
layout(location=0) in vec2 a;uniform vec4 vak;uniform vec2 heel,as;uniform float sp,hoek;out vec2 uv;
void main(){uv=vec2(mix(a.x,1.-a.x,sp),a.y);vec2 p=vak.xy+a*vak.zw;if(hoek!=0.){vec2 m=(vak.xy+vak.zw*as)*heel,q=p*heel-m;p=(m+vec2(q.x*cos(hoek)-q.y*sin(hoek),q.x*sin(hoek)+q.y*cos(hoek)))/heel;}gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
  const KOP = `#version 300 es
precision highp float;in vec2 uv;out vec4 uit;uniform float t,neg0,helft,doekb,masker,schaduw,kd,kh,kw,al;uniform vec2 maat,oog;uniform sampler2D b,m;
#define neg (helft<0.?neg0:abs(neg0-step(helft,gl_FragCoord.x/doekb)))
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruis(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
  const LUCHT = KOP + `void main(){vec3 q=texture(m,uv).rgb;vec2 v=(q.rg*2.-1.)*q.b;float f1=fract(t*.1),f2=fract(t*.1+.5);const float d=.075;
vec4 k=mix(texture(b,uv-v*d*(f1-.5),-.6),texture(b,uv-v*d*(f2-.5),-.6),smoothstep(.2,.8,abs(f1*2.-1.)));
k.rgb*=mix(1.,1.-.16*kd+.34*kd*smoothstep(.25,.75,ruis(uv*vec2(2.2,3.)-vec2(t*.09,0.))),q.b);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k;}`;
  const PLAAT = KOP + `void main(){vec2 a=vec2(maat.x/maat.y,1.),pad=oog*vec2(1.,.6)*.011/a;vec2 q=texture(m,uv+pad*.5).rg;float f=uv.x*a.x*26.+uv.y*7.;
vec2 z=uv+pad*(q.g-.35)-vec2(.35*sin(t*2.1-f*.8),sin(t*2.6-f)+.4*sin(t*4.1-f*1.7))*.0085*q.r/a;vec4 k=texture(b,z,-.6);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k;}`;
  const LEEF = KOP + `void main(){float a=maat.x/maat.y;vec2 g=vec2(0),z=uv;vec4 q=vec4(0);
if(masker>.5)for(int i=0;i<2;i++){q=texture(m,z);float f=z.x*17.-t*3.4+z.y*4.5;g=q.r*kd*.017*vec2(.35*cos(f*.8+1.),sin(f)+.35*sin(f*1.9+1.3));
float vl=sin(z.x*5.5*a-t*1.2)*.5+.5;vl=vl*vl*1.25+.25*ruis(vec2(z.x*7.-t,t*.35));g+=q.g*kh*.02*vec2(vl/a,.28*vl*vl);z=uv-g;}
if(schaduw>.5){uit=vec4(vec3(neg*.75),1.)*texture(b,z,2.5).a*.38;return;}
vec4 k=texture(b,z,-.6);if(q.b>.02){float sn=.35*(1.+kw*.6),f1=fract(t*sn),f2=fract(t*sn+.5),wg=.035*(.4+.6*kw)*q.b;vec4 w=mix(texture(b,z-vec2(0,(f1-.5)*wg)),texture(b,z-vec2(0,(f2-.5)*wg)),abs(f1*2.-1.));k=mix(k,w,smoothstep(.02,.3,q.b));}
k.rgb*=1.+q.r*.2*sin(z.x*17.-t*3.4+z.y*4.5+1.2);k.rgb=clamp(k.rgb,0.,k.a);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k*al;}`;

  /* VUUR: een getekende vlam die likt: onderaan staat hij vast, naar boven toe zwiept hij steeds meer. SPIEGEL: een beeld op het water, dat in stroken heen en weer schuift */
  const VUUR = KOP + `void main(){float h=pow(1.-uv.y,1.35);vec2 z=uv;z.x+=(ruis(vec2(uv.x*2.2,uv.y*3.2+t*2.1))-.5)*.30*h*(.6+kd)+sin(uv.y*7.+t*4.3)*.02*h;z.y+=(ruis(vec2(uv.x*5.,t*2.6+uv.y))-.42)*.20*h*(.6+kd);
vec4 k=z.x<0.||z.x>1.||z.y<0.?vec4(0):texture(b,z,-.6);if(schaduw>.5){uit=vec4(0);return;}k.rgb=min(k.rgb*(.94+.14*ruis(vec2(t*5.,1.))),vec3(k.a));k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k*al;}`;
  const SPIEGEL = KOP + `void main(){vec2 z=uv;float d=.25+uv.y;z.x+=(sin(uv.y*38.-t*1.9)+.6*sin(uv.y*71.+t*2.7))*.009*d*kd;z.y+=sin(uv.y*22.-t*1.4)*.012*d;vec4 k=z.x<0.||z.x>1.?vec4(0):texture(b,z,-.6);k*=smoothstep(-.75,-.35,sin(uv.y*64.+sin(uv.x*9.+t*.6)*1.7-t*.9)+.55-uv.y*.5);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k*al;}`;
  /* WATER: een spiegel met twee beelden (b en m). Om de paar tellen valt er een druppel; de kring die uitdijt laat het andere beeld achter. as = waar de druppel valt */
  const WATER = KOP + `uniform float plat;uniform vec2 val;void main(){vec2 p=(uv-val)*vec2(1.,maat.y/maat.x*plat);float r=length(p),T=9.,n=floor(t/T),a=t-n*T,R=a*.17,d=r-R;
float golf=0.;for(int i=0;i<3;i++){float e=d+float(i)*.055;golf+=sin(e*70.)*exp(-e*e*900.)*(1.-.28*float(i));}golf*=exp(-a*.28);
vec2 z=uv+normalize(p+1e-4)*golf*.022+vec2(sin(uv.y*46.+t*1.5)*.0022+sin(uv.y*21.-t*.9)*.0026,0.);float wissel=smoothstep(.02,-.05,d);if(mod(n,2.)>.5)wissel=1.-wissel;
vec3 k=mix(texture(b,z,-.5).rgb,texture(m,z,-.5).rgb,wissel);float glans=smoothstep(.45,.75,golf);k=mix(k,vec3(.62,.66,.86),glans*.75);k*=1.-.35*smoothstep(.35,.8,-golf);float al=smoothstep(1.,.97,length((uv-.5)*2.));uit=vec4(mix(k,1.-k,neg)*al,al);}`;

  /* LICHT: lagen zonder tekening. oogk = waar de kijker is, maat = het vak in punten van een kaart van 374 breed, mid = midden, kl = kleur */
  const LICHT = KOP + `uniform vec2 oogk,mid;uniform vec3 kl;uniform float alleen,wat,sterk,cel,diep,groot,zaad,rand;
float straal(vec2 p,float g,float s){float a=abs(p.x),b=abs(p.y),d=g*.34/(1.+s);return max(0.,1.-(a/d+b/g))+max(0.,1.-(b/d+a/g));}
void main(){vec2 p=uv*maat;vec3 k=mix(kl,1.-kl,neg);
if(wat<.5){vec2 r=p-mid*maat;float l=length(r),h=atan(r.y,r.x)+t*.035,n=h*18./3.14159,j=floor(n+.5),lang=mod(j,2.)<.5?groot:groot*(.62+.05*sin(t*1.1+j));
float w=abs(n-j)*l*.1745,a=smoothstep(1.,-1.,w-(1.-l/lang)*7.)*step(cel,l)*sterk*(1.-.6*l/lang);uit=vec4(k*a,a);return;}
if(wat<1.5){vec4 som=vec4(0);for(int L=0;L<2;L++){float fl=float(L);vec2 q=p+oogk*diep*(1.+fl)+vec2(-t*(11.+7.*fl),sin(t*.7+fl)*5.+t*2.*(1.-fl*2.)),g=floor(q/cel);float r=h2(g+zaad+fl*31.),r2=h2(g*1.7+zaad);if(r>.42)continue;
vec2 d=q-(g+vec2(.25+.5*r2,.25+.5*h2(g+7.)))*cel;float a=t*(1.+r*3.)+r2*6.3;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.y/=max(.25,abs(cos(t*1.7+r*40.)));float e=length(d/vec2(1.,.45))-groot*(.6+r2*.6);
float in_=smoothstep(.7,-.7,e),lijn=smoothstep(1.9,.5,e);vec3 kk=mix(mix(vec3(.07,.06,.12),vec3(.93),neg),mix(k,k*.72,step(.5,fract(r*9.))),in_);som+=vec4(kk,1.)*lijn*sterk*(1.-som.a);}uit=som;return;}
vec4 som=vec4(0);vec2 q=p+oogk*diep+vec2(t*.5,-t*.3)*(1.-rand),g=floor(q/cel);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 h=g+vec2(x,y);float r1=h2(h+zaad),r2=h2(h*1.7+zaad+11.),r3=h2(h*2.3+zaad+5.);if(r3<.42)continue;vec2 m=(h+vec2(.2+.6*r1,.2+.6*r2))*cel,d=q-m;
if(rand>.5){float in_=min(min(m.x,maat.x-m.x),min(m.y,maat.y-m.y));if(in_>18.||in_<3.)continue;}
float draai=r1*6.2832+oogk.x*(2.2+1.4*r2)+oogk.y*(1.4+1.6*r3)+t*(.10+.12*r2),gl=pow(max(0.,cos(draai)),8.),li=.2+.8*gl,gr=groot*(.35+.65*r3*r3)*(.72+.38*gl);
float s=max(straal(d,gr,li),straal(mat2(.7071,-.7071,.7071,.7071)*d,gr*.5,1.)),a=smoothstep(0.,.16,s)*(.34+.5*gl);vec3 goud=mix(vec3(.90,.70,.30),vec3(1.,.93,.72),gl);if(r2>.76)goud=mix(vec3(.46,.72,.80),vec3(.88,.97,1.),gl);som+=vec4(goud*a,a)*(1.-som.a);}
uit=som*sterk*(alleen>.5?neg:1.);}`;
  const SOORT = { stralen: 0, stof: 1, sterren: 2 };

  const el = document.createElement('canvas'), B = {}, T = {}, PR = {}; let g = null, gaf = false, loopt = false, laatst = 0;
  const maakProg = (n, src) => {
    const p = g.createProgram(); for (const [s, tekst] of [[g.VERTEX_SHADER, HOEK], [g.FRAGMENT_SHADER, src]]) { const q = g.createShader(s); g.shaderSource(q, tekst); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) console.error('kijkdoos', n, g.getShaderInfoLog(q)); g.attachShader(p, q); }
    g.linkProgram(p); PR[n] = { p, u: Object.fromEntries(['vak', 'sp', 't', 'neg0', 'helft', 'doekb', 'alleen', 'masker', 'schaduw', 'maat', 'oog', 'b', 'm', 'heel', 'hoek', 'kd', 'kh', 'kw', 'as', 'val', 'plat', 'oogk', 'mid', 'kl', 'wat', 'sterk', 'cel', 'diep', 'groot', 'zaad', 'rand', 'al'].map(k => [k, g.getUniformLocation(p, k)])) };
    g.useProgram(p); g.uniform1i(PR[n].u.b, 0); g.uniform1i(PR[n].u.m, 1); return g.getProgramParameter(p, g.LINK_STATUS);
  };
  const start = () => {
    if (g || gaf) return g;
    g = el.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!g) { gaf = true; return null; }
    el.addEventListener('webglcontextlost', e => { e.preventDefault(); g = null; for (const k in T) delete T[k]; for (const k in PR) delete PR[k]; }, { once: true });
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    if (!maakProg('lucht', LUCHT) || !maakProg('leef', LEEF) || !maakProg('licht', LICHT) || !maakProg('plaat', PLAAT) || !maakProg('water', WATER) || !maakProg('vuur', VUUR) || !maakProg('spiegel', SPIEGEL)) { gaf = true; g = null; } return g;
  };
  const beeld = n => { if (!B[n]) { B[n] = new Image(); B[n].src = 'assets/doos/' + n; } return B[n]; }, klaar = i => i.complete && i.naturalWidth > 0;
  const metMasker = l => !!l.m;
  /* laad: haal de beelden van een paar dozen alvast op */
  const laad = namen => { for (const n of namen) for (const l of dozen[n] || []) if (l.b) { beeld(l.b + '.webp'); if (l.m) beeld(l.b + '-m.png'); if (l.b3) beeld(l.b3 + '.webp'); } };
  const T_OP = {};
  const stof = (n, eenheid, doorzichtig) => {
    g.activeTexture(g.TEXTURE0 + eenheid); T_OP[n] = laatst; if (T[n]) return g.bindTexture(g.TEXTURE_2D, T[n]);
    /* vol? Dan gaat het beeld weg dat het langst niet te zien was, maar nooit een van dit moment */
    const al = Object.keys(T); if (al.length >= 60) { const oud = al.reduce((a, b) => T_OP[a] < T_OP[b] ? a : b); if (T_OP[oud] < laatst - 1000) { g.deleteTexture(T[oud]); delete T[oud]; } }
    g.bindTexture(g.TEXTURE_2D, T[n] = g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, doorzichtig); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, beeld(n)); g.generateMipmap(g.TEXTURE_2D);
    for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
  };
  /* het vaste pad van de kijker: een trage lus die nooit precies gelijk terugkomt */
  const oog = t => [Math.sin(t * .55) * .85, Math.sin(t * .41 + 1) * .6];
  /* met een echte muis kijk je zelf: per kaart telt hoe ver de muis van het midden af is. Hij loopt zacht achter je hand aan */
  const MUIS = { x: 0, y: 0, vx: 0, vy: 0, aan: 0, er: false }, heeftMuis = typeof matchMedia === 'function' && matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (heeftMuis) { addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (!MUIS.er) { MUIS.vx = e.clientX; MUIS.vy = e.clientY; } MUIS.er = true; MUIS.x = e.clientX; MUIS.y = e.clientY; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { MUIS.er = false; }); }
  const volgMuis = dt => { const k = 1 - Math.exp(-dt * 7); MUIS.vx += (MUIS.x - MUIS.vx) * k; MUIS.vy += (MUIS.y - MUIS.vy) * k; MUIS.aan += ((MUIS.er ? 1 : 0) - MUIS.aan) * (1 - Math.exp(-dt * 3)); };
  const kijk = (d, t) => {
    const o = oog(t), r = d.getBoundingClientRect(); if (MUIS.aan < .01 || r.width < 12) return o; /* op zijn kant (tijdens het omdraaien) is er niets te kijken */ const zacht = v => v / Math.sqrt(1 + v * v), a = MUIS.aan, b = 1 - a * .55; /* het vaste pad loopt altijd een beetje door, ook met een muis */
    return [zacht((MUIS.vx - r.left - r.width / 2) / r.width * 1.3) * 1.15 * a + o[0] * b, zacht((MUIS.vy - r.top - r.height / 2) / r.height * 1.3) * a + o[1] * b];
  };
  /* de plek van een laag op de kaart, in delen van de kaart (x, y, breedte, hoogte) */
  const plek = (l, i, [ox, oy], ver, extra = 0) => { const s = 1 + l.diep * .02, b = l.b2 * s, h = b * i.naturalHeight / i.naturalWidth * ver; return [l.x - b / 2 - ox * l.diep * .036 + extra, l.o - h - oy * l.diep * .013 + extra * ver, b, h]; };
  /* hoe groot het doek echt op het scherm staat: de tafel en een opgetilde kaart worden vergroot, en een te kleine tekening wordt dan wazig (Q, 28-12 21:32) */
  const scherp = d => { const h = d.clientHeight, m = h ? d.getBoundingClientRect().height / h : 1; return Math.min(3, Math.min(2, devicePixelRatio || 1) * Math.max(.5, Math.ceil(m * 4 - .2) / 4)); };
  const teken = (d, t) => {
    const l = dozen[d.dataset.doos], s = scherp(d), w = Math.round(d.clientWidth * s), h = Math.round(d.clientHeight * s);
    if (!l || !w || !h || !l.every(x => x.licht || klaar(beeld(x.b + '.webp')) && (!metMasker(x) || klaar(beeld(x.b + '-m.png'))) && (!x.b3 || klaar(beeld(x.b3 + '.webp'))))) return false;
    if (d.width !== w || d.height !== h) { d.width = w; d.height = h; }
    const c = d.getContext('2d'), ver = w / h, o = kijk(d, t), neg = +d.dataset.neg || 0, helft = l.helft ? l.helft(t) : -1;
    if (!start()) { c.clearRect(0, 0, w, h); c.filter = neg ? 'invert(1)' : 'none'; for (const x of l) { if (x.licht) continue; const i = beeld(x.b + '.webp'), v = plek(x, i, o, ver); c.save(); if (x.sp) { c.translate(w, 0); c.scale(-1, 1); } c.drawImage(i, v[0] * w, v[1] * h, v[2] * w, v[3] * h); c.restore(); } return true; }
    if (el.width < w || el.height < h) { el.width = Math.max(el.width, w); el.height = Math.max(el.height, h); }
    g.viewport(0, el.height - h, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (const x of l) {
      if (x.licht) {
        if (x.neg && !neg && helft < 0) continue; const { p, u } = PR.licht, br = x.maat || 374; g.useProgram(p); g.uniform1f(u.hoek, 0); g.uniform2f(u.heel, w, h); g.uniform4f(u.vak, 0, 0, 1, 1); g.uniform1f(u.sp, 0); g.uniform1f(u.t, t); g.uniform1f(u.neg0, neg); g.uniform1f(u.helft, helft); g.uniform1f(u.doekb, w); g.uniform2f(u.maat, br, br / ver);
        g.uniform2f(u.oogk, o[0], o[1]); g.uniform2f(u.mid, ...(x.mid || [.5, .5])); g.uniform3f(u.kl, ...(x.kl || [1, .85, .4])); g.uniform1f(u.wat, SOORT[x.licht]); g.uniform1f(u.alleen, x.neg ? 1 : 0);
        for (const [k, st] of [['sterk', 1], ['cel', 60], ['diep', 6], ['groot', 9], ['zaad', 3], ['rand', 0]]) g.uniform1f(u[k], x[k] ?? st); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); continue;
      }
      const i = beeld(x.b + '.webp'), { p, u } = PR[x.soort || 'leef'], mm = metMasker(x); g.useProgram(p); stof(x.b + '.webp', 0, true); if (mm) stof(x.b + '-m.png', 1, false); if (x.b3) { stof(x.b3 + '.webp', 1, true); g.uniform2f(u.val, ...(x.val || [.5, .5])); g.uniform1f(u.plat, x.plat || 2.5); }
      const bn = x.baan ? x.baan(t) : [0, 0, 0]; g.uniform1f(u.hoek, (x.kantel || 0) + bn[2] + (x.draai ? t * x.draai : x.slinger ? x.slinger[0] * Math.sin(t * x.slinger[1]) : 0)); if (u.al) g.uniform1f(u.al, typeof x.flakker === 'function' ? x.flakker(t) : x.flakker ? x.flakker[0] + (1 - x.flakker[0]) * (.5 + .3 * Math.sin(t * x.flakker[1]) + .2 * Math.sin(t * x.flakker[1] * 2.7 + 1)) : 1); g.uniform2f(u.as, ...(x.as || [.5, .5])); g.uniform1f(u.kw, x.w ?? 0); g.uniform2f(u.heel, w, h); g.uniform1f(u.kd, x.d ?? 1); g.uniform1f(u.kh, x.h ?? 1); g.uniform1f(u.t, t); g.uniform1f(u.neg0, neg); g.uniform1f(u.helft, helft); g.uniform1f(u.doekb, w); g.uniform1f(u.masker, mm ? 1 : 0); g.uniform1f(u.sp, x.sp ? 1 : 0); g.uniform2f(u.oog, o[0], o[1]);
      for (const schaduw of x.s ? [1, 0] : [0]) { const v = plek(x, i, o, ver, schaduw ? .022 : 0); v[0] += bn[0]; v[1] += bn[1]; if (x.zweef) v[1] += Math.sin(t * x.zweef[1] + (x.zweef[2] || 0)) * x.zweef[0]; if (x.drijf) v[0] = (t * x.drijf[0] + x.drijf[1]) % 1 * (1 + x.b2 * 2) - x.b2 * 1.5; g.uniform1f(u.schaduw, schaduw); g.uniform4fv(u.vak, v); g.uniform2f(u.maat, v[2] * w, v[3] * h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    }
    c.clearRect(0, 0, w, h); c.drawImage(el, 0, 0, w, h, 0, 0, w, h); return ANI.RM;
  };
  /* warm: laad een doos en zet zijn tekeningen een voor een in de videokaart, met rust ertussen. Zonder dit gebeurt dat allemaal in het eerste beeld waarin hij te zien is */
  const warm = async (naam, rust) => {
    laad([naam]); const l = dozen[naam].filter(x => x.b).flatMap(x => [[x.b + '.webp', true], ...metMasker(x) ? [[x.b + '-m.png', false]] : []]);
    for (const [n, doorzichtig] of l) { await beeld(n).decode().catch(() => {}); await rust(); if (klaar(beeld(n)) && start() && !T[n]) stof(n, 0, doorzichtig); }
    const niets = { clearRect() {}, drawImage() {} }; teken({ dataset: { doos: naam }, clientWidth: 8, clientHeight: 12, getContext: () => niets, getBoundingClientRect: () => ({ left: 0, top: 0, width: 8, height: 12 }) }, 0);
  };
  /* veel kaarten tegelijk (Q 28-12 14:56: alle speelkaarten bewegen altijd): kleine kaarten gaan dan om en om, en samen kosten ze nooit meer dan een derde van de tijd */
  let tempo = 30, beurt = 0; const klein = d => d.getBoundingClientRect().width < 200;
  const direct = () => { for (const d of document.querySelectorAll('canvas[data-doos]:not([data-gezien])')) if (d.offsetParent) { teken(d, performance.now() / 1000 + (+d.dataset.voor || 0)); if (d.width !== 300) d.dataset.gezien = 1; } };
  /* data-rust op een blok om de doeken heen: ze zijn nu niet te zien (de rug ligt boven), dus ze staan even stil. Een nieuw doek wordt dan wel vast getekend, maar één per keer */
  const zonderRust = l => { let een = true; return l.filter(d => { if (!d.closest('[data-rust],:disabled')) return true; if (d.dataset.gezien || !een) return false; een = false; return true; }); };
  const ronde = nu => {
    /* alleen wat echt op het scherm staat kost werk */
    const er = [...document.querySelectorAll('canvas[data-doos]')].filter(d => d.offsetParent), l = zonderRust(er.filter(d => { const r = d.getBoundingClientRect(); return r.bottom > -40 && r.top < innerHeight + 40 && r.right > 0 && r.left < innerWidth; }));
    if (er.length && !l.length) return requestAnimationFrame(ronde);
    /* ongeveer dertig beelden per tel is genoeg voor zo'n trage beweging en spaart de telefoon; een nieuw doek wacht nooit */
    if (nu - laatst < tempo && l.every(d => d.dataset.gezien)) return requestAnimationFrame(ronde);
    volgMuis(Math.min(.1, (nu - laatst) / 1000)); laatst = nu; beurt++; const begin = performance.now(), omenom = l.filter(klein).length > 3, stil = l.map((d, i) => { if (omenom && d.dataset.gezien && klein(d) && (i + beurt) % 2) return ANI.RM; const r = teken(d, nu / 1000 + (+d.dataset.voor || 0)); if (d.width !== 300) d.dataset.gezien = 1; return r; });
    tempo = Math.min(120, Math.max(30, tempo * .8 + (performance.now() - begin) * 3 * .2));
    if (!l.length || stil.every(Boolean)) { loopt = false; return; }
    requestAnimationFrame(ronde);
  };
  const wek = () => { if (!loopt) { loopt = true; requestAnimationFrame(ronde); } };
  /* een nieuw doek wordt meteen getekend, nog voor je het ziet: wordt een scherm opnieuw opgebouwd, dan loopt de beweging gewoon door */
  /* voor: een andere plek op het pad, zodat vier dozen naast elkaar niet gelijk bewegen. neg: de sterke kant */
  let straks = false;
  const doek = (naam, voor = 0, neg = false) => { requestAnimationFrame(wek); if (!straks) { straks = true; queueMicrotask(() => { straks = false; direct(); }); } return `<canvas data-doos="${naam}" data-voor="${voor}"${neg ? ' data-neg="1"' : ''}></canvas>`; };
  return { doek, wek, laad, warm, teken, dozen };
})();
