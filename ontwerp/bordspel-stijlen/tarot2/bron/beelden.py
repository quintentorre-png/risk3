from prent import *; from grav import mask_bg
L=lambda n:np.asarray(Image.open(f'src/{n}.png').convert('RGB'))
for n in ('bom','kolonisten','opmars','heer','oogst'):
    a=L(n); 
    if n=='oogst': a=a[12:514,16:386]
    o=korrel(palet(glad_op(a,2,24,wob=.4),1.0)); im=Image.fromarray(o.astype(np.uint8)); w,h=im.size; r=400/528
    if w/h>r: q=int((w-h*r)/2); im=im.crop((q,0,w-q,h))
    else: q=int((h-w/r)/2); im=im.crop((0,q,w,h-q))
    im.resize((500,660),Image.LANCZOS).save(f'uit/img/k-{n}.webp',quality=84)
for n in ('zon','maan','hand','toren','burcht'):
    a=L(n); m=mask_bg(a.astype(np.float32)/255,tol=.06 if n=='burcht' else .075,minhole=40)
    if n=='burcht': 
        a=a.copy()
    from scipy.ndimage import binary_erosion
    if n=='burcht': m=binary_erosion(m,iterations=1)
    F=3; al=np.clip((G(np.kron(m.astype(np.float32),np.ones((F,F),np.float32)),F*.7)-.5)*3+.5,0,1)
    # achtergrond binnen de bron naar de dichtstbijzijnde figuurkleur zodat er geen blauwe rand blijft
    from scipy.ndimage import distance_transform_edt as DT
    ix=DT(~m,return_distances=False,return_indices=True); a=a[ix[0],ix[1]]
    o=glad_op(a,F,18,wob=.5); Image.fromarray(np.dstack([o,al*255]).clip(0,255).astype(np.uint8),'RGBA').save(f'src/{n}-g.png')
W=Image.new('RGB',(1900,1000),(60,90,120))
for j,n in enumerate(('zon','maan','hand','toren','burcht')): im=Image.open(f'src/{n}-g.png').resize((380,380)); W.paste(im,(j*380,0),im)
for j,n in enumerate(('bom','kolonisten','opmars','heer','oogst')): W.paste(Image.open(f'uit/img/k-{n}.webp').convert('RGB').resize((375,495)),(j*380,390))
W.save('src/beelden.png')
