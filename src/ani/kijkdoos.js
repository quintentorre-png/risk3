/* KIJKDOOS · een tekening die uit losse lagen bestaat, met echte diepte
   Q (28-12): met een muis kijk je zelf rond, op een telefoon volgt de kijker vanzelf een vast pad.
   Een doos is een lijst lagen van achter naar voren (KIJKDOOS.dozen). Elke laag is een tekening uit assets/doos/ met een eigen diepte:
     b      de tekening, zonder .webp. Staat er een masker bij (m:1, zelfde naam met -m.png), dan beweegt hij ook zelf.
     soort  'lucht' = wolken stromen langs hun eigen lijnen (masker: rood en groen de richting, blauw hoe hard).
            anders  = rood wappert als doek, groen buigt als halm, blauw stroomt als water.
            'plaat' = één tekening die vlak in het raam ligt; masker: rood wappert, groen is dichtbij en schuift mee.
     diep   0 = heel ver weg, 1 = vlak voor je neus. Hoe dieper het getal, hoe meer de laag verschuift.
     x,b2   plek van het midden en breedte, in kaartbreedtes. o = onderkant, in kaarthoogtes. sp = gespiegeld. s = slagschaduw op wat erachter ligt.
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
  for (const n of ['nieuw', 'samen', 'opties']) dozen['titel-' + n] = [{ b: '../titel/' + n, m: 1, soort: 'plaat', diep: 0, x: .5, b2: 1, o: 1 }];

  const HOEK = `#version 300 es
layout(location=0) in vec2 a;uniform vec4 vak;uniform float sp;out vec2 uv;
void main(){uv=vec2(mix(a.x,1.-a.x,sp),a.y);vec2 p=vak.xy+a*vak.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
  const KOP = `#version 300 es
precision highp float;in vec2 uv;out vec4 uit;uniform float t,neg,masker,schaduw;uniform vec2 maat,oog;uniform sampler2D b,m;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruis(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
  const LUCHT = KOP + `void main(){vec3 q=texture(m,uv).rgb;vec2 v=(q.rg*2.-1.)*q.b;float f1=fract(t*.1),f2=fract(t*.1+.5);const float d=.075;
vec4 k=mix(texture(b,uv-v*d*(f1-.5),-.6),texture(b,uv-v*d*(f2-.5),-.6),smoothstep(.2,.8,abs(f1*2.-1.)));
k.rgb*=mix(1.,.84+.34*smoothstep(.25,.75,ruis(uv*vec2(2.2,3.)-vec2(t*.09,0.))),q.b);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k;}`;
  const PLAAT = KOP + `void main(){vec2 a=vec2(maat.x/maat.y,1.),pad=oog*vec2(1.,.6)*.011/a;vec2 q=texture(m,uv+pad*.5).rg;float f=uv.x*a.x*26.+uv.y*7.;
vec2 z=uv+pad*(q.g-.35)-vec2(.35*sin(t*2.1-f*.8),sin(t*2.6-f)+.4*sin(t*4.1-f*1.7))*.0085*q.r/a;vec4 k=texture(b,z,-.6);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k;}`;
  const LEEF = KOP + `void main(){float a=maat.x/maat.y;vec2 g=vec2(0),z=uv;vec4 q=vec4(0);
if(masker>.5)for(int i=0;i<2;i++){q=texture(m,z);float f=z.x*17.-t*3.4+z.y*4.5;g=q.r*.017*vec2(.35*cos(f*.8+1.),sin(f)+.35*sin(f*1.9+1.3));
float vl=sin(z.x*5.5*a-t*1.2)*.5+.5;vl=vl*vl*1.25+.25*ruis(vec2(z.x*7.-t,t*.35));g+=q.g*.02*vec2(vl/a,.28*vl*vl);z=uv-g;}
if(schaduw>.5){uit=vec4(vec3(neg*.75),1.)*texture(b,z,2.5).a*.38;return;}
vec4 k=texture(b,z,-.6);if(q.b>.02){float f1=fract(t*.35),f2=fract(t*.35+.5);vec4 w=mix(texture(b,z-vec2(0,(f1-.5)*.035*q.b)),texture(b,z-vec2(0,(f2-.5)*.035*q.b)),abs(f1*2.-1.));k=mix(k,w,smoothstep(.02,.3,q.b));}
k.rgb*=1.+q.r*.2*sin(z.x*17.-t*3.4+z.y*4.5+1.2);k.rgb=clamp(k.rgb,0.,k.a);k.rgb=mix(k.rgb,k.a-k.rgb,neg);uit=k;}`;

  const el = document.createElement('canvas'), B = {}, T = {}, PR = {}; let g = null, gaf = false, loopt = false, laatst = 0;
  const maakProg = (n, src) => {
    const p = g.createProgram(); for (const [s, tekst] of [[g.VERTEX_SHADER, HOEK], [g.FRAGMENT_SHADER, src]]) { const q = g.createShader(s); g.shaderSource(q, tekst); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) console.error('kijkdoos', n, g.getShaderInfoLog(q)); g.attachShader(p, q); }
    g.linkProgram(p); PR[n] = { p, u: Object.fromEntries(['vak', 'sp', 't', 'neg', 'masker', 'schaduw', 'maat', 'oog', 'b', 'm'].map(k => [k, g.getUniformLocation(p, k)])) };
    g.useProgram(p); g.uniform1i(PR[n].u.b, 0); g.uniform1i(PR[n].u.m, 1); return g.getProgramParameter(p, g.LINK_STATUS);
  };
  const start = () => {
    if (g || gaf) return g;
    g = el.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!g) { gaf = true; return null; }
    el.addEventListener('webglcontextlost', e => { e.preventDefault(); g = null; for (const k in T) delete T[k]; for (const k in PR) delete PR[k]; }, { once: true });
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    if (!maakProg('lucht', LUCHT) || !maakProg('leef', LEEF) || !maakProg('plaat', PLAAT)) { gaf = true; g = null; } return g;
  };
  const beeld = n => { if (!B[n]) { B[n] = new Image(); B[n].src = 'assets/doos/' + n; } return B[n]; }, klaar = i => i.complete && i.naturalWidth > 0;
  const metMasker = l => !!l.m;
  /* laad: haal de beelden van een paar dozen alvast op */
  const laad = namen => { for (const n of namen) for (const l of dozen[n]) { beeld(l.b + '.webp'); if (l.m) beeld(l.b + '-m.png'); } };
  const stof = (n, eenheid, doorzichtig) => {
    g.activeTexture(g.TEXTURE0 + eenheid); if (T[n]) return g.bindTexture(g.TEXTURE_2D, T[n]);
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
    const o = oog(t); if (MUIS.aan < .01) return o; const r = d.getBoundingClientRect(), zacht = v => v / Math.sqrt(1 + v * v), a = MUIS.aan;
    return [zacht((MUIS.vx - r.left - r.width / 2) / r.width * 1.3) * 1.15 * a + o[0] * (1 - a), zacht((MUIS.vy - r.top - r.height / 2) / r.height * 1.3) * a + o[1] * (1 - a)];
  };
  /* de plek van een laag op de kaart, in delen van de kaart (x, y, breedte, hoogte) */
  const plek = (l, i, [ox, oy], ver, extra = 0) => { const s = 1 + l.diep * .02, b = l.b2 * s, h = b * i.naturalHeight / i.naturalWidth * ver; return [l.x - b / 2 - ox * l.diep * .036 + extra, l.o - h - oy * l.diep * .013 + extra * ver, b, h]; };
  const teken = (d, t) => {
    const l = dozen[d.dataset.doos], s = Math.min(2, devicePixelRatio || 1), w = Math.round(d.clientWidth * s), h = Math.round(d.clientHeight * s);
    if (!l || !w || !h || !l.every(x => klaar(beeld(x.b + '.webp')) && (!metMasker(x) || klaar(beeld(x.b + '-m.png'))))) return false;
    if (d.width !== w || d.height !== h) { d.width = w; d.height = h; }
    const c = d.getContext('2d'), ver = w / h, o = kijk(d, t), neg = +d.dataset.neg || 0;
    if (!start()) { c.clearRect(0, 0, w, h); c.filter = neg ? 'invert(1)' : 'none'; for (const x of l) { const i = beeld(x.b + '.webp'), v = plek(x, i, o, ver); c.save(); if (x.sp) { c.translate(w, 0); c.scale(-1, 1); } c.drawImage(i, v[0] * w, v[1] * h, v[2] * w, v[3] * h); c.restore(); } return true; }
    if (el.width < w || el.height < h) { el.width = Math.max(el.width, w); el.height = Math.max(el.height, h); }
    g.viewport(0, el.height - h, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (const x of l) {
      const i = beeld(x.b + '.webp'), { p, u } = PR[x.soort || 'leef'], mm = metMasker(x); g.useProgram(p); stof(x.b + '.webp', 0, true); if (mm) stof(x.b + '-m.png', 1, false);
      g.uniform1f(u.t, t); g.uniform1f(u.neg, neg); g.uniform1f(u.masker, mm ? 1 : 0); g.uniform1f(u.sp, x.sp ? 1 : 0); g.uniform2f(u.oog, o[0], o[1]);
      for (const schaduw of x.s ? [1, 0] : [0]) { const v = plek(x, i, o, ver, schaduw ? .022 : 0); g.uniform1f(u.schaduw, schaduw); g.uniform4fv(u.vak, v); g.uniform2f(u.maat, v[2] * w, v[3] * h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    }
    c.clearRect(0, 0, w, h); c.drawImage(el, 0, 0, w, h, 0, 0, w, h); return ANI.RM;
  };
  const ronde = nu => {
    const l = [...document.querySelectorAll('canvas[data-doos]')].filter(d => d.offsetParent);
    /* ongeveer dertig beelden per tel is genoeg voor zo'n trage beweging en spaart de telefoon; een nieuw doek wacht nooit */
    if (nu - laatst < 30 && l.every(d => d.dataset.gezien)) return requestAnimationFrame(ronde);
    volgMuis(Math.min(.1, (nu - laatst) / 1000)); laatst = nu; const stil = l.map(d => { const r = teken(d, nu / 1000 + (+d.dataset.voor || 0)); if (d.width !== 300) d.dataset.gezien = 1; return r; });
    if (!l.length || stil.every(Boolean)) { loopt = false; return; }
    requestAnimationFrame(ronde);
  };
  const wek = () => { if (!loopt) { loopt = true; requestAnimationFrame(ronde); } };
  /* voor: een andere plek op het pad, zodat vier dozen naast elkaar niet gelijk bewegen. neg: de sterke kant */
  const doek = (naam, voor = 0, neg = false) => { requestAnimationFrame(wek); return `<canvas data-doos="${naam}" data-voor="${voor}"${neg ? ' data-neg="1"' : ''}></canvas>`; };
  return { doek, wek, laad, dozen };
})();
