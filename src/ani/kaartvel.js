/* KAARTVEL · een kaart als een echt vel karton, om hem om te draaien (Q, 29-12 00:58: "dat ie even helemaal weg is")
   Een vlak zonder dikte is precies op zijn kant niets, dus daar verdween de kaart. Hier is de kaart karton: hij heeft twee kanten en een rand,
   en hij kan buigen. Tijdens het draaien ligt er een doek over de kaart; daarna zie je de gewone (bewegende) kaart weer.
     vel(k, van, naar, wijze)  maakt het doek over blok k: van en naar zijn de adressen van de twee kanten. Geeft { zet(p), klaar() } of null zonder videokaart
     svg = true: de kaart is een tekening van SC.kaartSvg, met een randje om zich heen
     kan(...adressen)          true als die kanten klaarstaan
     laad(...adressen)         haalt de kanten vast op en zet ze in de videokaart
   WIJZEN: elke wijze zegt waar punt (x, y) van de kaart is op moment p. x en y lopen van het midden, B en H zijn breedte en hoogte, z komt naar je toe. */
const KAARTVEL = (() => {
  const NX = 20, NY = 32, { PI, sin, cos, min, max } = Math, zacht = t => t * t * (3 - 2 * t), klem = t => min(1, max(0, t));
  const WIJZEN = {
    /* karton: 0,7 keer zo dik als de eerste versie (Q, 29-12). Dezelfde dikte staat in speelkaarten.css als --karton. Hij komt van tafel, draait iets scheef om zijn lengte en ploft terug */
    karton: { dik: .0595, punt(x, y, p, B, H) {
      const u = klem(p), a = PI * (1 - zacht(u)), op = sin(PI * u), s = -.16 * op, X = x * cos(a), Z = x * -sin(a);
      return [X * cos(s) - y * sin(s), X * sin(s) + y * cos(s) - H * .05 * op, Z + B * .42 * op];
    } },
    /* omslaan: een hoek komt omhoog en rolt over de kaart heen, zoals je een bladzijde omslaat */
    omslaan: { dik: .014, midden: true, rol: true, punt(x, y, p, B, H) {
      const u = klem(p), a = .72 * (1 - zacht(klem(u * 1.15))), R = B * (.05 + .13 * sin(PI * u)), n = [cos(a), sin(a)], ver = B / 2 * n[0] + H / 2 * n[1], c = ver - u * (2 * ver + PI * R);
      /* x is hier gespiegeld: de kaart begint met de rug naar je toe */
      const q = -x, d = q * n[0] + y * n[1], s = d - c; if (s <= 0) return [q, y, 0];
      const om = s < PI * R, langs = om ? c + R * sin(s / R) : c - (s - PI * R), z = (om ? R * (1 - cos(s / R)) : 2 * R) * (1 - klem(u * 5 - 4));
      return [q + (langs - d) * n[0], y + (langs - d) * n[1], z];
    } },
    /* opgooien: over de korte kant, en gebogen. Een gebogen kaart is op zijn kant een boog en nooit een streep */
    opgooien: { dik: .03, punt(x, y, p, B, H) {
      const u = klem(p), op = 4 * u * (1 - u), a = PI * (1 - (u * .8 + .2 * zacht(u))), bol = B * .34 * sin(PI * klem(u * 1.04)), z = bol * (1 - (2 * x / B) ** 2) - bol * .5, X = x * (1 - .06 * op);
      /* bij a = PI over de korte kant staat de rug op zijn kop; daarom draait hij in het vlak een halve slag mee */
      const Y = y * cos(a) - z * sin(a), Z = y * sin(a) + z * cos(a), r = .12 * sin(PI * 2 * u);
      return [X * cos(r) - Y * sin(r), X * sin(r) + Y * cos(r) - H * .3 * op, Z + B * .7 * op];
    }, kop: true },
  };
  let gl = null, doek, prog, buf, L = {}, stuk = false; const T = {};
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec3 k;uniform vec4 o;uniform float ver,schaduw;varying vec3 K;varying vec3 N;void main(){K=k;N=n;vec3 q=schaduw>.5?vec3(p.xy+vec2(.16,.3)*max(p.z,0.)+vec2(.02)*ver*.05,0.):p;float w=(ver-q.z)/ver;gl_Position=vec4(q.x*o.x,-q.y*o.y,-q.z/ver*.5*w,w);}`;
  const FS = `precision highp float;varying vec3 K;varying vec3 N;uniform sampler2D a,b;uniform vec2 m;uniform float kop,schaduw,px,rol;
  float hoek(vec2 u){vec2 q=abs(u-.5)*m-m*.5+m.x*.055;return length(max(q,0.))+min(max(q.x,q.y),0.)-m.x*.055;}
  void main(){
    float r=K.z>1.5?0.:hoek(K.xy),v=clamp(.5-r/px,0.,1.);
    if(schaduw>.5){if(v<.5)discard;gl_FragColor=vec4(.05,.035,.075,1.)*.42;return;}
    if(v<.02)discard;
    if(K.z>1.5){float e=abs(K.y*2.-1.);vec3 c=mix(vec3(.86,.76,.57),vec3(.094,.07,.118),step(.6,e));gl_FragColor=vec4(c,1.);return;}
    vec2 u=K.xy;vec4 c=K.z>0.?texture2D(b,u):texture2D(a,kop>.5?vec2(u.x,1.-u.y):vec2(1.-u.x,u.y));
    /* schaduw in arcering, zoals de rest van het spel: hoe verder de kaart wegdraait, hoe dikker de lijntjes */
    float l=abs(normalize(N).z),d=clamp((.7-l)*1.2,0.,.7);
    float s=abs(fract((u.x*m.x+u.y*m.y)/(m.x*.05))-.5)*2.,h=smoothstep(d*.75,d*.75-.22,s)*step(.04,d);
    vec3 q=c.rgb*(1.-d*.22);q=mix(q,vec3(.094,.07,.118),h*.4);if(rol>.5)q=mix(vec3(.094,.07,.118),q,smoothstep(.1,.3,l));gl_FragColor=vec4(q,1.)*v;}`;
  const start = () => {
    if (gl || stuk) return gl; doek = document.createElement('canvas'); gl = doek.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) { stuk = true; return null; }
    doek.addEventListener('webglcontextlost', () => { gl = null; stuk = true; });
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn('kaartvel', gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    for (const n of ['o', 'ver', 'a', 'b', 'm', 'kop', 'schaduw', 'px', 'rol']) L[n] = gl.getUniformLocation(prog, n);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); ['p', 'n', 'k'].forEach((n, i) => { const q = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 3, gl.FLOAT, false, 36, i * 12); });
    gl.uniform1i(L.a, 0); gl.uniform1i(L.b, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return gl;
  };
  /* een kant van de kaart in de videokaart */
  const stof = src => {
    if (T[src]) return T[src]; const t = T[src] = { klaar: false }, i = new Image(), er = new Promise((k, nee) => { i.onload = k; i.onerror = nee; }); i.src = src;
    t.wacht = er.then(() => i.decode()).then(() => { if (!start()) return; t.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); t.klaar = true; }).catch(() => { delete T[src]; });
    return t;
  };
  const laad = (...l) => Promise.all(l.map(s => stof(s).wacht));

  /* de omtrek met ronde hoeken, voor de rand van het karton */
  const omtrek = (B, H) => { const r = B * .055, l = []; for (const [cx, cy, a0] of [[B / 2 - r, H / 2 - r, 0], [r - B / 2, H / 2 - r, 1], [r - B / 2, r - H / 2, 2], [B / 2 - r, r - H / 2, 3]]) for (let i = 0; i <= 4; i++) { const a = (a0 + i / 4) * PI / 2; l.push([cx + r * cos(a), cy + r * sin(a)]); }
    const uit = []; l.forEach((p, i) => { const q = l[(i + 1) % l.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (H / 24)); for (let j = 0; j < n; j++) uit.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); }); return uit; };
  const vorm = (W, p, B, H) => {
    let mx = 0, my = 0, f = (x, y) => W.punt(x, y, p, B, H);
    if (W.midden) { for (const x of [-.5, -.25, 0, .25, .5]) for (const y of [-.5, -.25, 0, .25, .5]) { const q = f(x * B, y * H); mx += q[0] / 25; my += q[1] / 25; } const g = f; f = (x, y) => { const q = g(x, y); return [q[0] - mx, q[1] - my, q[2]]; }; }
    const e = B * .004, punt = (x, y) => { const q = f(x, y), a = f(x + e, y), b = f(x, y + e), u = [a[0] - q[0], a[1] - q[1], a[2] - q[2]], v = [b[0] - q[0], b[1] - q[1], b[2] - q[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return { q, n: n.map(i => i / l) }; };
    const d = B * W.dik / 2, uit = [], zet = (P, kant, u, v, soort) => uit.push(P.q[0] + P.n[0] * d * kant, P.q[1] + P.n[1] * d * kant, P.q[2] + P.n[2] * d * kant, P.n[0], P.n[1], P.n[2], u, v, soort);
    const G = []; for (let j = 0; j <= NY; j++) { G.push([]); for (let i = 0; i <= NX; i++) G[j].push(punt((i / NX - .5) * B, (j / NY - .5) * H)); }
    for (const kant of [1, -1]) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) zet(G[j + b][i + a], kant, (i + a) / NX, (j + b) / NY, kant);
    const vlak = uit.length / 9, R = omtrek(B, H).map(([x, y]) => punt(x, y));
    R.forEach((P, i) => { const Q = R[(i + 1) % R.length]; zet(P, 1, 0, 1, 2); zet(Q, 1, 0, 1, 2); zet(P, -1, 0, 0, 2); zet(Q, 1, 0, 1, 2); zet(Q, -1, 0, 0, 2); zet(P, -1, 0, 0, 2); });
    return { uit: new Float32Array(uit), vlak };
  };
  const vel = (k, van, naar, wijze = 'karton', svg = false) => {
    const W = WIJZEN[wijze], A = stof(van), Z = stof(naar); if (!start() || !A.klaar || !Z.klaar) return null;
    const bij = k.querySelector('.kd-rug') || k, eigen = bij === k, b0 = bij.offsetWidth, h0 = bij.offsetHeight, ds = svg ? [.03846, .0229, .92308, .94274] : [0, 0, 1, 1]; if (!b0) return null;
    const B = b0 * ds[2], H = h0 * ds[3], l = (eigen ? 0 : bij.offsetLeft) + b0 * ds[0], t = (eigen ? 0 : bij.offsetTop) + h0 * ds[1];
    /* het doek steekt ruim om de kaart heen: hij komt van tafel en draait buiten zijn eigen plek */
    const mx = B * .75, my = H * .62, b = B + 2 * mx, h = H + 2 * my, r = min(3, max(1, bij.getBoundingClientRect().height / h0) * (window.devicePixelRatio || 1)), c = document.createElement('canvas');
    c.className = 'kv'; c.width = Math.round(b * r); c.height = Math.round(h * r); c.style.cssText = `position:absolute;left:${l - mx}px;top:${t - my}px;width:${b}px;height:${h}px;max-width:none;pointer-events:none;z-index:3`;
    const x = c.getContext('2d'); k.append(c); k.classList.add('kv-bezig');
    const zet = p => {
      if (!gl) return; if (doek.width < c.width || doek.height < c.height) { doek.width = max(doek.width, c.width); doek.height = max(doek.height, c.height); }
      const { uit, vlak } = vorm(W, p, B, H), n = uit.length / 9, ver = H * 3.1;
      gl.viewport(0, doek.height - c.height, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, uit, gl.DYNAMIC_DRAW);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Z.t);
      gl.uniform2f(L.m, B, H); gl.uniform1f(L.kop, W.kop ? 1 : 0); gl.uniform1f(L.ver, ver); gl.uniform1f(L.px, 1 / r);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform4f(L.o, 2 / b, 2 / h, 0, 0); gl.uniform1f(L.rol, W.rol ? 1 : 0);
      /* eerst de slagschaduw op tafel, daarna de kaart zelf: de rand en de twee kanten */
      if (p > 0 && p < 1) { gl.depthFunc(gl.LESS); gl.uniform1f(L.schaduw, 1); gl.drawArrays(gl.TRIANGLES, 0, n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LEQUAL); }
      gl.uniform1f(L.schaduw, 0); gl.drawArrays(gl.TRIANGLES, vlak, n - vlak); gl.drawArrays(gl.TRIANGLES, 0, vlak);
      x.clearRect(0, 0, c.width, c.height); x.drawImage(doek, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
    };
    let weg = false; const klaar = () => { if (weg) return; weg = true; k.classList.remove('kv-bezig'); c.remove(); };
    zet(0); return { zet, klaar, doek: c };
  };
  /* staan beide kanten al klaar in de videokaart? */
  const kan = (...l) => !!start() && l.every(s => stof(s).klaar);
  return { vel, laad, kan, WIJZEN };
})();
