from grav import *
out=[]
for n,ps in (('stad',[(170,3.2),(340,3.6)]),('tunnel',[(170,3.2)]),('boer',[(170,3.2)]),('bron',[(170,3.2)]),('berg',[(170,3.2)]),('hoofd',[(170,3.2)]),('wind',[(340,4)]) ):
    a=np.asarray(Image.open(f'src/{n}.png').convert('RGBA')).astype(np.float32)/255
    al=a[...,3:]; a=a[...,:3]*al+PAP*(1-al)
    for W,p in ps:
        r,_,_=grav(a.astype(np.float32),W,W,p,g=.7,sat=.7); c=np.ones((340,W,3),np.float32)*PAP; c[:W]=r; out.append(c)
save(np.concatenate(out,1),'/tmp/m.png')
