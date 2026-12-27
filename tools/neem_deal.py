"""Neemt het ontwerp van de weegschaal over naar src/deal/ en assets/deal/. Opnieuw draaien als het ontwerp verandert."""
import re, shutil, os, sys
def v(s,a,b,n=1):
    assert s.count(a)==n,(a[:90],s.count(a)); return s.replace(a,b)
R='/home/claude/risk3/'; W=sys.argv[1] if len(sys.argv)>1 else '/mnt/project-files/dealen/w/'
os.makedirs(R+'assets/deal',exist_ok=True)
for f in os.listdir(R+'assets/deal'): os.remove(R+'assets/deal/'+f)
for f in os.listdir(W):
    if f.endswith('.webp'): shutil.copy(W+f,R+'assets/deal/'+f)
KOP="/* Overgenomen uit het ontwerp van de weegschaal (voorstel 2, Q 27-12 19:01 UTC) met tools/neem_deal.py; pas het daar aan.\n   WR.zetIk(p) zegt wie er aan het scherm zit. Het wegen zelf staat in src/bots/politiek.js. */\n"
# ---------------- regel.js
s=open(W+'regel.js').read()
s=v(s,"const ik = 0;","let ik = 0;")
s=v(s,"    if (id === 'kaart') {\n","    if (id === 'kaart' && D.bond && kant === 'hem') return;\n    if (id === 'kaart') {\n")
s=v(s,"const and = q === undefined ? [1, 2, 3] : [q];","const and = q === undefined ? [0, 1, 2, 3].filter(r => r !== ik) : [q];")
a=s.index("  /* De Wending en Het Oordeel kent politiek.js nog niet");b=s.index("  /* wat vindt q ervan?")
s=s[:a]+"""  /* het oordeel van q komt uit politiek.js; dat kent ook De Wending en het dreigen met Het Oordeel */
  const antwoordVan = (D, q) => { const v = voorstel(D, q);
    if (D.van !== undefined) { const r = [], e = som(S, q, v, K(q), r); return { x: e, d: e - .002, ja: e > .002, r }; }
    const o = oordeel(S, v), grens = v.straf === undefined ? kar(S, q).marge : 0; return { x: o.x, d: o.x - grens, ja: o.ja, r: o.r, tegen: o.tegen }; };

"""+s[b:]
s=v(s,"    if (D.van !== undefined) { if (!D.anders) return { st: 'wacht', d: 0 };","    if (D.van === undefined && typeof mens === 'function' && (mens(q) || ONLINE.aan && ONLINE.echt(q))) return { st: !D.mij.length && !D.hem.length && D.straf === undefined ? 'leeg' : past(D, q) ? 'vraag' : 'past', d: 0 };\n    if (D.van !== undefined) { if (!D.anders || typeof ONLINE !== 'undefined' && ONLINE.aan && ONLINE.echt(q)) return { st: 'wacht', d: 0 };")
s=v(s,"dreigt, ik, NIEUW,","dreigt, get ik() { return ik; }, zetIk: p => { ik = p; schoon(); }, NIEUW,")
open(R+'src/deal/regel.js','w').write(KOP+s)
# ---------------- teken.js
s=open(W+'teken.js').read()
s=s.replace('src="w/','src="assets/deal/')
s=v(s,"${PIC[k]}</svg>`;","${PIC[k] || IC[k] || ''}</svg>`;")
open(R+'src/deal/teken.js','w').write(KOP+s)
# ---------------- voorstel.js
s=open(W+'voorstel.js').read()
s=s.replace('src="w/','src="assets/deal/')
s=v(s,"const N = q => PN[q], ik = 0,","const N = q => PN[q], AND = () => [0, 1, 2, 3].filter(q => q !== WR.ik),")
kop,rest=s.split("const N = q => PN[q],",1)
rest=re.sub(r"(?<![\w.'])ik(?![\w'])","WR.ik",rest)
s=kop+"const N = q => PN[q],"+rest
assert "WR.WR.ik" not in s
s=s.replace("[1, 2, 3]","AND()")
s=v(s,"const o = WR.antwoordVan(D, q); D.fase = 'denkt';","const v = WR.voorstel(D, q), mag = bus.magSturen && bus.magSturen(v, D); if (mag) return mis(mag); const echt = bus.stuurEcht && bus.stuurEcht(v, D); if (typeof echt === 'string') return mis(echt); if (echt) return;\n    const o = WR.antwoordVan(D, q); D.fase = 'denkt';")
s=s.replace("D.kijk || 1","(D.kijk ?? AND()[0])")   # op de telefoon: speler 0 kan ook de ander zijn
s=v(s,"else D.fase = 'nee'; teken(); }","else D.fase = 'nee'; if (bus.uitslag) bus.uitslag(v, o, D); teken(); }")
s=v(s,"if (a === 'tegenja' || a === 'neem') { D.fase = 'ja'; D.uit = null; return teken(); }","if (a === 'tegenja' || a === 'neem') { if (bus.neem) bus.neem(a, D); D.fase = 'ja'; D.uit = null; return teken(); }")
s=v(s,"if (a === 'negeer') return sluit();","if (a === 'negeer') { if (bus.negeer) bus.negeer(D); return sluit(); }")
s=v(s,"o = e.target.closest('[data-op]'); if (!a && !o","o = keus ? null : e.target.closest('[data-op]'); if (!a && !o")   # met een gekozen symbool legt een tik op de schaal het neer, ook als daar al iets ligt
s=v(s,"if (p.kant && !e.target.closest('[data-op]')) {","if (p.kant) {")
s=v(s,"${D.van !== undefined && !D.anders ? '' : la() + uitleg()}","${D.van !== undefined && !D.anders ? (bus.waar ? bus.waar(D) : '') : la() + uitleg()}")   # een kaartje met het gebied waar het over gaat (dealscherm.js)
open(R+'src/deal/voorstel.js','w').write(KOP+s)

# ---------------- weeg.css: alleen het dealscherm, alles binnen #deal
c=open(W+'weeg.css').read().split('\n')
i0=next(i for i,l in enumerate(c) if l.startswith('/* ---------- het zwarte scherm'))
i1=next(i for i,l in enumerate(c) if l.startswith('/* ---------- telefoon'))
land=next(l for l in c if l.startswith('.land{'))
deel='\n'.join([land]+c[i0:i1])
def pre(sel):
    sel=sel.strip()
    if not sel: return sel
    if sel.startswith('#deal') or sel.startswith('.geest'): return sel
    if sel.startswith('.deal'): return '#deal'+sel[5:]
    if sel.startswith('.tel ') or sel.startswith('.lijst '): return 'body.nooit '+sel
    return '#deal '+sel
uit='';i=0;buf='';at=[]
while i<len(deel):
    ch=deel[i]
    if deel.startswith('/*',i):
        j=deel.index('*/',i)+2; uit+=buf+deel[i:j]; buf=''; i=j; continue
    if ch=='{':
        k=buf.strip()
        if k.startswith('@media'): at.append('m'); uit+=buf+'{'
        elif k.startswith('@'): at.append('k'); uit+=buf+'{'
        elif at and at[-1]=='k':
            j=deel.index('}',i); uit+=buf+deel[i:j+1]; i=j
        else:
            j=deel.index('}',i); uit+=','.join(pre(x) for x in buf.split(','))+deel[i:j+1]; i=j
        buf=''
    elif ch=='}':
        uit+=buf+'}'; buf=''
        if at: at.pop()
    else: buf+=ch
    i+=1
uit+=buf
kop="""/* Het dealscherm met de drie weegschalen (voorstel 2 van Q). Overgenomen uit het ontwerp met tools/neem_deal.py; alles geldt alleen binnen #deal. */
#deal{color:#f4ead0;font:700 17px/1.25 "Alegreya Sans",system-ui,sans-serif;z-index:90!important;-webkit-user-select:none;user-select:none}
#tafel>#deal{pointer-events:none}#tafel>#deal.open{pointer-events:auto}
#deal *{box-sizing:border-box}#deal img{-webkit-user-drag:none;pointer-events:none}
#deal button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0;margin:0;min-height:0;box-shadow:none;border-radius:0;touch-action:manipulation}
#deal p{margin:0}
#deal .unit.ja,#deal .unit.nee{background:none;width:434px;height:auto;border-radius:0;margin:0;color:inherit}/* .ja is ook het groene rondje uit stijl.css */
"""
open(R+'src/deal/weeg.css','w').write(kop+uit+'\n')
print('ok css',len(uit))
