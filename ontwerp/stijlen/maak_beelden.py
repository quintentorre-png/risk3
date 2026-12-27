# Knipt de browser-schermafbeeldingen in losse beelden en haalt per stijl een palet eruit.
import glob,json,sys
from PIL import Image
D=sys.argv[1]+'/mcp-claude-in-chrome-blob-'
def shot(k): return Image.open(glob.glob(D+'*'+k+'.jpg')[0]).convert('RGB')
# bestand, links/rechts, id, uitsnede hoofdbeeld (of None)
L=[('38lmhs-735a8380','moonring',(294,0,768,470),'guacamelee',(0,43,766,461)),
('nl8ffu-0d4cbee5','ultros',None,'hollow',None),
('uf7anu-a5c508f5','breach',None,'roadwarden',(0,22,266,447)),
('o3r7hx-65c0488a','loophero',(0,36,652,470),'qud',None),
('7btsxf-6914dc6f','badnorth',None,'conquest',None),
('ev42zx-c6c1a31f','obradinn',None,'worldhorror',None),
('s5dhmk-e2b6c013','drifter',None,'sworcery',None),
('ty3l2o-1e70a3e1','sennaar',None,'inscryption',None),
('sox96r-cf6472d2','pentiment',None,'blasphemous',None),
('2tq4ye-0051b324','clarke',(14,0,740,468),'atkins',(12,0,752,468)),
('pfx35t-427f9e8f','memento',(8,0,740,468),'haeckel',None),
('td29i0-ec4cbe05','posada',None,'huichol',(10,0,734,468)),
('sxivaz-5446627a','shahnama',(6,0,600,468),'bayeux',None),
('oa4qco-38719b99','cartamarina',None,'kuniyoshi',(0,14,768,460)),
('a4o4dx-e8d6c0a9','glas',(6,0,762,470),'borgia',(24,0,736,468))]
def pal(im,n=6):
    im=im.resize((160,100)); q=im.quantize(64,method=Image.Quantize.MEDIANCUT).convert('RGB')
    c=sorted(q.getcolors(20000),reverse=True); out=[]
    # eerst de meest gebruikte, dan steeds de kleur die het meest afwijkt
    out=[c[0][1]]
    while len(out)<n:
        out.append(max(c,key=lambda k:min(sum((a-b)**2 for a,b in zip(k[1],o)) for o in out)*k[0]**.3*(1+3*(max(k[1])-min(k[1]))/255))[1])
    out.sort(key=lambda r:.3*r[0]+.59*r[1]+.11*r[2])
    return ['#%02x%02x%02x'%r for r in out]
P={}
for k,a,ca,b,cb in L:
    s=shot(k)
    for x,i,c in((0,a,ca),(768,b,cb)):
        m=s.crop((x,0,x+768,470))
        if c:m=m.crop(c)
        m.save(f'img/{i}.jpg',quality=90); P[i]=pal(m)
        if i!='haeckel': s.crop((x+2,472,x+766,685)).save(f'img/{i}-d.jpg',quality=88)
q=Image.open(sys.argv[2]).convert('RGB'); q.save('img/gloed.jpg',quality=88); P['gloed']=pal(q.crop((180,180,960,1000)))
open('paletten.js','w').write('const PAL='+json.dumps(P))
