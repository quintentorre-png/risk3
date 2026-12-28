# KOPLETTER · maakt lib/letters/kopletter.woff2: de letter van de speelkaarten (kaartletter.woff2), met de cijfers en leestekens uit Caudex en
# met letters met puntjes of een streepje erop. Zo kan elke kop en knop hem gewoon gebruiken. Vraagt fonttools en brotli. Draaien vanuit de repo.
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
K=TTFont('lib/letters/kaartletter.woff2');C=TTFont('lib/letters/caudex.woff2')
ks,cs,kg,km,kc=K.getGlyphSet(),C.getGlyphSet(),K['glyf'],K['hmtx'].metrics,K.getBestCmap();cc=C.getBestCmap();u=1000/C['head'].unitsPerEm
nieuw={}
def leg(naam,delen,breed,codes):
    p=TTGlyphPen(None)
    for gs,g,m in delen:
        r=DecomposingRecordingPen(gs);gs[g].draw(r);r.replay(TransformPen(p,m))
    nieuw[naam]=(p.glyph(),round(breed));[kc.__setitem__(c,naam) for c in codes]
for ch in "0123456789,!':;-+&()/–×·%=":
    c=ord(ch)
    if c in cc:
        k=u*(1.02 if ch.isdigit() else 1);leg('cx'+format(c,'04x'),[(cs,cc[c],(k,0,0,k,14+dx,dy)) for dx in(-11,0,11) for dy in(-5,5)],C['hmtx'].metrics[cc[c]][0]*k+28,[c])   # een paar keer over elkaar, zodat hij even dik is als de letters
if 0x27 in cc: kc[0x2019]=kc[0x27]
punt,b=kc[ord('.')],lambda g:(kg[g].xMin+kg[g].xMax)/2
komma=cc[ord("'")]
for basis,trema,streep in (('E','ëË','éÉ'),('I','ïÏ','íÍ'),('O','öÖ','óÓ'),('U','üÜ','úÚ'),('A','äÄ','áÁ')):
    g=kc[ord(basis)];x=b(g);pm=b(punt);s=.8
    leg(basis+'.tr',[(ks,g,(1,0,0,1,0,0))]+[(ks,punt,(s,0,0,s,x+d-pm*s,740)) for d in(-85,85)],km[g][0],[ord(q) for q in trema])
    leg(basis+'.ac',[(ks,g,(1,0,0,1,0,0)),(cs,komma,(u*.8,0,.35*u*.8,u*.8,x-250,330))],km[g][0],[ord(q) for q in streep])
o=K.getGlyphOrder();K.setGlyphOrder(o+list(nieuw))
for n,(g,w) in nieuw.items(): kg.glyphs[n]=g;kg.glyphOrder=K.getGlyphOrder();g.recalcBounds(kg);km[n]=(w,getattr(g,'xMin',0) or 0)
for t in K['cmap'].tables: t.cmap=dict(kc)
K['name'].setName('Kopletter',1,3,1,0x409);K['maxp'].numGlyphs=len(K.getGlyphOrder())
K.flavor='woff2';K.save('lib/letters/kopletter.woff2');print(len(kc),'tekens')
