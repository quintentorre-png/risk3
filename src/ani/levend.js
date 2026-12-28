/* LEVEND · een tekening waar de wind doorheen gaat
   De tekening zelf blijft scherp: een masker (zelfde naam met -m.png) zegt waar hij mag bewegen.
   Rood = zwaaien in de wind, groen = stralen om een midden, blauw = stromen. Een grafische kaart rekent dat per punt uit
   op één verborgen doek; elke <canvas data-levend="pad/zonder/eind"> in beeld krijgt daar zijn beeldje van.
   Gebruik: zet LEVEND.doek(pad) in een scherm. Zolang er zo'n doek te zien is loopt de klok, anders staat hij stil.
   Zonder WebGL of met "minder beweging" aan blijft het gewoon de tekening. */
const LEVEND = (() => {
  const VERF = `#version 300 es
precision highp float;in vec2 uv;out vec4 uit;uniform float t;uniform vec2 maat;uniform sampler2D b,m;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruis(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 q=texture(m,uv);vec2 a=vec2(maat.x/maat.y,1.),p=uv*a;
float vlaag=.55+.45*sin(t*.55-p.x*2.2+ruis(p*1.5)*2.),f=p.x*9.+p.y*5.+ruis(p*4.)*3.;
vec2 d=vec2(sin(t*1.7-f)+.45*sin(t*2.9-f*1.9),.42*cos(t*1.5-f*1.2))*.0078*vlaag*q.r;
vec2 z=uv-d/a;vec4 k=texture(b,z);
if(q.b>.02){float s=.035,f1=fract(t*.35),f2=fract(t*.35+.5);vec4 k1=texture(b,z-vec2(0,(f1-.5)*s*q.b)),k2=texture(b,z-vec2(0,(f2-.5)*s*q.b));k=mix(k,mix(k1,k2,abs(f1*2.-1.)),smoothstep(.02,.3,q.b));}
uit=k;}`;
  const el = document.createElement('canvas'), B = {}, T = {}; let g = null, prog = null, plek = {}, loopt = false, gaf = false;
  const start = () => {
    if (g || gaf) return g;
    g = el.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!g) { gaf = true; return null; }
    el.addEventListener('webglcontextlost', e => { e.preventDefault(); g = prog = null; for (const k in T) delete T[k]; });
    prog = g.createProgram();
    for (const [soort, tekst] of [[g.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a;out vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}'], [g.FRAGMENT_SHADER, VERF]]) { const s = g.createShader(soort); g.shaderSource(s, tekst); g.compileShader(s); g.attachShader(prog, s); }
    g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) { gaf = true; return g = null; }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.useProgram(prog); plek = Object.fromEntries(['t', 'maat', 'b', 'm'].map(k => [k, g.getUniformLocation(prog, k)])); return g;
  };
  const beeld = pad => { if (!B[pad]) { B[pad] = new Image(); B[pad].src = pad; } return B[pad]; }, klaar = i => i.complete && i.naturalWidth > 0;
  const stof = (pad, i, n) => {
    g.activeTexture(g.TEXTURE0 + n); if (T[pad]) return g.bindTexture(g.TEXTURE_2D, T[pad]);
    g.bindTexture(g.TEXTURE_2D, T[pad] = g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D);
    for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
  };
  const teken = (d, t) => {
    const pad = d.dataset.levend, i = beeld(pad + '.webp'), m = beeld(pad + '-m.png'), s = Math.min(2, devicePixelRatio || 1), w = Math.round(d.clientWidth * s), h = Math.round(d.clientHeight * s);
    if (!klaar(i) || !w || !h) return false;
    if (d.width !== w || d.height !== h) { d.width = w; d.height = h; }
    const c = d.getContext('2d');
    if (ANI.RM || !klaar(m) || !start()) { c.drawImage(i, 0, 0, w, h); return ANI.RM || gaf; }
    if (el.width < w || el.height < h) { el.width = Math.max(el.width, w); el.height = Math.max(el.height, h); }
    g.viewport(0, el.height - h, w, h); stof(pad, i, 0); stof(pad + '-m', m, 1);
    g.uniform1i(plek.b, 0); g.uniform1i(plek.m, 1); g.uniform1f(plek.t, t); g.uniform2f(plek.maat, w, h); g.drawArrays(g.TRIANGLES, 0, 3);
    c.clearRect(0, 0, w, h); c.drawImage(el, 0, 0, w, h, 0, 0, w, h); return false;
  };
  const ronde = nu => {
    const l = [...document.querySelectorAll('canvas[data-levend]')].filter(d => d.offsetParent);
    if (!l.length || l.map(d => teken(d, nu / 1000 + d.dataset.levend.length + (+d.dataset.voor || 0))).every(Boolean)) { loopt = false; return; }
    requestAnimationFrame(ronde);
  };
  const wek = () => { if (!loopt) { loopt = true; requestAnimationFrame(ronde); } };
  /* voor: een andere plek in de wind, zodat vier kaarten naast elkaar niet gelijk bewegen */
  const doek = (pad, voor = 0) => { requestAnimationFrame(wek); return `<canvas data-levend="${pad}" data-voor="${voor}"></canvas>`; };
  return { doek, wek };
})();
