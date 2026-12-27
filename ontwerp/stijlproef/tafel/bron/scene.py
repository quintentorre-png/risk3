import bpy,sys,math,random,json,numpy as np
from mathutils import Vector,Matrix
sys.path.insert(0,'/home/claude/proef-tafel/w')
from state import *
P='/home/claude/proef-tafel/w/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; R=random.Random(5)
H=np.load(P+'H.npy'); X0,Y0=6.5,4.9
def hz(x,y):
    j=int((x+X0)/(2*X0)*(H.shape[1]-1)); i=int((Y0-y)/(2*Y0)*(H.shape[0]-1))
    return .05+float(H[min(max(i,0),H.shape[0]-1),min(max(j,0),H.shape[1]-1)]) if abs(x)<X0 and abs(y)<Y0 else 0
C={0:(.035,.115,.36),1:(.52,.045,.19),2:(.055,.19,.035),3:(.68,.19,.015),4:(.03,.024,.022),-1:(.3,.24,.15)}
BONE=(.62,.5,.33); WOOD=(.27,.15,.07); HOUT2=(.40,.25,.12)
def link(o): sc.collection.objects.link(o); return o
class Batch:
    def __init__(s): s.v=[];s.f=[];s.c=[]
    def add(s,v,f,c,M=None,jit=0):
        n=len(s.v); 
        for p in v:
            p=Vector(p)+Vector((R.uniform(-jit,jit),R.uniform(-jit,jit),R.uniform(-jit,jit)*.6)) if jit else Vector(p)
            s.v.append(tuple(M@p) if M else tuple(p))
        for k,q in enumerate(f): s.f.append([a+n for a in q]); s.c.append(c[k] if isinstance(c,list) else c)
    def box(s,w,d,h,c,M,jit=0,top=1):
        a,b=w/2,d/2; t=top
        s.add([(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0),(-a*t,-b*t,h),(a*t,-b*t,h),(a*t,b*t,h),(-a*t,b*t,h)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c,M,jit)
    def lathe(s,prof,n,c,M,jit=0):
        v=[];f=[];cc=[]
        for r,z in prof: v+=[(r*math.cos(6.2832*i/n),r*math.sin(6.2832*i/n),z) for i in range(n)]
        for k in range(len(prof)-1):
            for i in range(n):
                f.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i)); cc.append(c[k] if isinstance(c,list) else c)
        f.append(tuple(range((len(prof)-1)*n,len(prof)*n))); cc.append(cc[-1]); f.append(tuple(range(n-1,-1,-1))); cc.append(cc[0])
        s.add(v,f,cc,M,jit)
    def mesh(s,name,mat,smooth=False):
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        k=0
        for q,c in zip(s.f,s.c):
            for _ in q: a.data[k].color=(*c,1); k+=1
        me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons))
        o=link(bpy.data.objects.new(name,me)); me.materials.append(mat); return o
def T_(x,y,z=0,rot=0,s=1,tilt=(0,0)): return Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(tilt[0],4,'X')@Matrix.Rotation(tilt[1],4,'Y')@Matrix.Scale(s,4)
def mat(name,rough=.7,col=None,emis=None,attr=False,bump=.25,scale=14,grain=1,var=.5,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,scale,scale*(.18 if grain else 1)); L.new(tc.outputs['Object'],mp.inputs[0])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value=6; nz.inputs['Scale'].default_value=1.6; L.new(mp.outputs[0],nz.inputs['Vector'])
    mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.3; mr.inputs['From Max'].default_value=.7; mr.inputs['To Min'].default_value=1-var; mr.inputs['To Max'].default_value=1+var*.6; L.new(nz.outputs[0],mr.inputs[0])
    vm=N.new('ShaderNodeVectorMath'); vm.operation='SCALE'; L.new(mr.outputs[0],vm.inputs['Scale'])
    if attr: a=N.new('ShaderNodeVertexColor'); a.layer_name='Col'; L.new(a.outputs[0],vm.inputs[0])
    else: vm.inputs[0].default_value=col
    L.new(vm.outputs[0],b.inputs['Base Color'])
    if bump: bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.03; L.new(nz.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    if emis: b.inputs['Emission Color'].default_value=(*emis[0],1); b.inputs['Emission Strength'].default_value=emis[1]
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.2,.08,.04)
    return m
def imgmat(name,f,rough=.85,alpha=False,bumpf=None,bs=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(P+f); L.new(t.outputs[0],b.inputs['Base Color'])
    if alpha: L.new(t.outputs[1],b.inputs['Alpha'])
    if bumpf: u=N.new('ShaderNodeTexImage'); u.image=bpy.data.images.load(P+bumpf); u.image.colorspace_settings.name='Non-Color'; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bs; bp.inputs['Distance'].default_value=.03; L.new(u.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def grid(name,w,h,nx,ny,zf,m,M=Matrix(),cf=None):
    v=[];f=[];uv=[];RAW=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=(i/nx-.5)*w;y=(j/ny-.5)*h; z=zf(x,y); RAW.append(z); v.append(tuple(M@Vector((x,y,z)))); uv.append((i/nx,j/ny))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; (name[:5] in('maske','zegel') and all(RAW[q]<=-.02 for q in(a,a+1,a+nx+2,a+nx+1))) or f.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); u=me.uv_layers.new()
    for l in me.loops: u.data[l.index].uv=uv[l.vertex_index]
    if cf:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
        for k in range(len(v)): a.data[k].color=(*cf((k%(nx+1)/nx-.5)*w,(k//(nx+1)/ny-.5)*h),1)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); return link(bpy.data.objects.new(name,me))
PAINT=mat('verf',.62,attr=True,bump=.35,scale=16,var=.45)
# ------------ camera
cam=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('cam',cam)); sc.camera=co
MOB='mob' in sys.argv
CP=Vector((0,-15.67,15.63)); CT=Vector((0,-1.18,0)); co.location=CP; co.rotation_euler=(CT-CP).to_track_quat('-Z','Y').to_euler(); cam.sensor_width=36
FW,FH=1600,900; cam.lens=46
def ray(u,v,z=0):
    """beeldpunt (css, kern 1280x900) naar tafel"""
    u=(u+160)/FW-.5; v=.5-v/FH; a=36/cam.lens; d=co.rotation_euler.to_matrix()@Vector((u*a,v*a*FH/FW,-1)); t=(z-CP.z)/d.z; return CP+d*t
bpy.context.view_layer.update()
def proj(p):
    q=co.matrix_world.inverted()@Vector(p); a=36/cam.lens; return ((q.x/-q.z/a+.5)*FW-160,(.5-q.y/-q.z/a*FW/FH)*FH)
# ------------ tafel
tb=Batch(); y=-13
for w in [1.2,1.45,1.1,1.3,1.5,1.05,1.35,1.2,1.5,1.25,1.1,1.4,1.2,1.14]:
    x=-16
    while x<16:
        l=R.uniform(9,16); g=R.uniform(.75,1.2); tb.box(l-.02,w-.035,.3,(.135*g,.066*g,.032*g),T_(x+l/2,y+w/2,-.31+R.uniform(-.012,.012)),.008); x+=l
    y+=w
tm=mat('tafel',.42,attr=True,bump=.5,scale=5,grain=0,var=.6); 
[n for n in tm.node_tree.nodes if n.type=='MAPPING'][0].inputs['Scale'].default_value=(.8,9,9)
to=tb.mesh('tafel',tm); bv=to.modifiers.new('b','BEVEL'); bv.width=.03; bv.segments=2
# ------------ doek
grid('doek',2*X0,2*Y0,420,320,lambda x,y:hz(x,y),imgmat('doek','doek.png',.95,True,'doek_b.png',.55))
# ------------ naden
st=Batch()
for k,(e,ii) in rawedges().items():
    n=4
    for j in range(n):
        u=(j+.5)/n; a=warp(*[e[0][q]+(e[1][q]-e[0][q])*(u-.05) for q in(0,1)]); b=warp(*[e[0][q]+(e[1][q]-e[0][q])*(u+.05) for q in(0,1)])
        an=math.atan2(b[1]-a[1],b[0]-a[0])+1.571+(.42 if j%2 else -.42)+R.uniform(-.12,.12); x,y=(a[0]+b[0])/2,(a[1]+b[1])/2; l=R.uniform(.12,.15); q=.018
        M=T_(x,y,hz(x,y)+.004,an); cc=tuple(c*R.uniform(.75,1.1) for c in (.60,.50,.34))
        st.add([(-l/2,-q/2,-.004),(-l/2,q/2,-.004),(-l*.25,q/2,.016),(-l*.25,-q/2,.016),(l*.25,q/2,.016),(l*.25,-q/2,.016),(l/2,q/2,-.004),(l/2,-q/2,-.004)],[(0,3,2,1),(3,5,4,2),(5,7,6,4),(0,7,5,3),(1,2,4,6)],cc,M)
st.mesh('naad',PAINT)
# ------------ stukken
B=Batch(); GL=Batch(); BL=Batch()
def house(B,M,s,rc,wc):
    w,d,h=.15*s,.12*s,.10*s; e=.022*s
    B.box(w,d,h,wc,M,.004*s)
    r=.105*s; B.add([(-w/2-e,-d/2-e,h-.008),(w/2+e,-d/2-e,h-.008),(w/2+e,d/2+e,h-.008),(-w/2-e,d/2+e,h-.008),(-w/2-e*.6,0,h+r),(w/2+e*.6,0,h+r)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(3,2,1,0)],[rc,rc,wc,wc,wc],M,.005*s)
    B.box(.035*s,.008,.06*s,(.02,.012,.008),M@T_(0,-d/2-.003)); B.box(.028*s,.028*s,.10*s,(.12,.08,.06),M@T_(w*.28,d*.2,h+.03*s))
def city(B,x,y,o,seed):
    global R; Q=R; R=random.Random(seed); z=hz(x,y); c=C[o] if o>=0 else C[-1]; c=tuple(min(1,v*1.15+.01) for v in c); q0=C[o] if o>=0 else C[-1]; vd=tuple(min(1,v*1.9+.05) for v in q0)
    y+=.02; B.lathe([(.285,-.02),(.285,.035),(.262,.05)],15,[tuple(v*.5 for v in vd),(.10,.055,.03)],T_(x,y,z,R.random()),.006)
    z+=.05; wc=(.62,.46,.27); c=(.95,.80,.56)
    for px,py,s,r in((-.115,-.075,1.15,.25),(.12,-.05,1.0,-.45),(.075,.12,1.05,.5)): house(B,T_(x+px,y+py,z,r+R.uniform(-.2,.2)),s*1.3,c,wc)
    M=T_(x-.09,y+.105,z,.3); B.lathe([(.066,0),(.056,.19),(.075,.195),(.075,.225)],7,wc,M,.004); B.lathe([(.10,.22),(.004,.42)],7,vd,M,.004); B.box(.026,.01,.06,(.015,.01,.006),M@T_(0,-.066,.11))
    R=Q
def pawn(B,x,y,o,s=1):
    z=hz(x,y); c=C[o] if o>=0 else C[-1]; c=tuple(v*1.2+.01 for v in c); M=T_(x,y,z,R.uniform(-.4,.4),s,(R.uniform(-.05,.05),R.uniform(-.06,.06)))
    B.lathe([(.082,0),(.082,.03),(.05,.05),(.066,.15),(.072,.21),(.03,.245)],8,[(.2,.12,.06)]*2+[c]*3,M,.004)
    B.lathe([(.03,.235),(.052,.265),(.052,.305),(.028,.34)],7,BONE if o!=4 else (.35,.27,.18),M,.004)
    if o==4:
        for q in(-1,1): B.lathe([(.016,0),(.012,.05),(.002,.11)],5,BONE,M@T_(q*.05,0,.30,0,1,(0,q*.6)))
    B.lathe([(.007,0),(.007,.42),(.018,.425),(.002,.49)],5,[(.16,.09,.04)]+[(.4,.37,.33)]*2,M@T_(.085,-.02,0,0,1,(.03,.05)))
FACE={}
def army(i,n):
    o=own[i]; x,y=apos(i); k=1 if n<3 else 2 if n<6 else 3
    for q in range(k): pawn(B,x+(q-(k-1)/2)*.15,y+.13+(.05 if q==1 and k==3 else 0),o,1.0)
    # schijf van bot, leunt achterover
    z=hz(x,y); tl=math.radians(42); M=T_(x,y-.07,z+.155,R.uniform(-.05,.05),1,(tl,0))@Matrix.Rotation(R.uniform(-.09,.09),4,'Z')
    c=tuple(min(1,v*1.3+.01) for v in C[o]) if o>=0 else C[-1]
    B.lathe([(.205,-.03),(.21,.0),(.195,.018)],18,c,M,.003)
    FACE.setdefault(n,[]).append(M@Matrix.Translation((0,0,.021)))
    B.box(.2,.09,.05,WOOD,T_(x,y-.05,z,0),.004)
def rock(B,x,y,r,h,n=8,c=(.2,.17,.14),top=(.55,.52,.46)):
    z=hz(x,y); B.lathe([(r,-.03),(r*.86,h*.3),(r*.52,h*.66),(r*.16,h*.95),(.01,h)],n,[c,tuple(v*1.15 for v in c),tuple((a+b)/2 for a,b in zip(c,top)),top],T_(x,y,z,R.random()*6,1,(R.uniform(-.08,.08),R.uniform(-.08,.08))),r*.11)
def crystal(x,y,z,r,h,t): GL.lathe([(r*.5,-.02),(r,h*.25),(r*.8,h*.7),(.004,h)],6,(.05,.8,.62),T_(x,y,z,R.random()*3,1,t),r*.12)
GLOW=[]
for i,t in enumerate(T):
    c=[(a/100,-b/100) for a,b in t.get('cel',[])]
    if t['t']=='M':
        x,y=c[0]; rock(B,x-.03,y+.06,.30,.62); rock(B,x+.17,y-.05,.19,.36,7); rock(B,x-.21,y-.07,.15,.26,6)
    if t['t']=='F':
        x,y=c[0]; z=hz(x,y); fl=-1 if c[1][0]<x else 1; house(B,T_(x-.12*fl,y+.12,z,.15),1.95,(.20,.09,.05),(.50,.30,.16))
        for a,b,s in((.13,.05,.9),): B.lathe([(.10*s,0),(.115*s,.07*s),(.085*s,.16*s),(.02*s,.21*s)],9,(.62,.40,.10),T_(x+a*fl,y+b,z),.008)
        for a in range(7):
            for b in range(3):
                q,w=x-.27+a*.088+R.uniform(-.012,.012),y-.09-b*.095; h=R.uniform(.075,.11)
                B.lathe([(.012,0),(.026,h*.6),(.004,h)],5,(.70,.44,.09),T_(q,w,hz(q,w),0,1,(R.uniform(-.2,.2),R.uniform(-.2,.2))))
    if t['t']=='3':
        x,y=c[t['bron']]; z=hz(x,y)
        for j in range(9): a=j/9*6.283; B.lathe([(.062,-.02),(.066,.04),(.035,.085)],6,(.15,.13,.12),T_(x+math.cos(a)*.24,y+math.sin(a)*.22,z,R.random()*3),.012)
        for a,b,r,h,tt in((0,.02,.075,.40,(0,0)),(-.10,-.02,.055,.27,(.1,-.35)),(.10,0,.055,.29,(.05,.35)),(.03,-.10,.045,.19,(.4,.1)),(-.03,.12,.04,.24,(-.3,-.1))): crystal(x+a,y+b,z,r,h,tt)
        GLOW.append((x,y,z+.35))
    if t['t']=='W':
        x,y=c[0]; z=hz(x,y)
        # uitgegraven heuvel met houten mijningang
        for a,b,r,h in((-.27,.02,.17,.32),(.27,.03,.17,.30),(-.12,.17,.24,.47),(.13,.18,.23,.44),(0,.24,.2,.52)): rock(B,x+a,y+b,r,h,8,(.13,.10,.08),(.24,.19,.14))
        BL.box(.34,.2,.35,(0,0,0),T_(x,y+.0,z)); 
        W=(.42,.25,.11)
        for q in(-.19,.19): B.box(.06,.07,.37,W,T_(x+q,y-.12,z,R.uniform(-.1,.1),1,(0,-q*.3)),.006)
        B.box(.50,.08,.065,W,T_(x,y-.125,z+.355,0,1,(0,R.uniform(-.05,.05))),.006)
        for q in(-.07,.07): B.box(.018,.36,.02,(.2,.17,.15),T_(x+q,y-.24,z+.012))
        for q in range(5): B.box(.23,.03,.014,W,T_(x,y-.1-q*.075,z+.004,R.uniform(-.1,.1)),.003)
for i,n in leg.items(): army(i,n)
# hoofdstad: ingestorte ringmuur en een lege troon
for x,y in ring(0,.13):
    if R.random()<.22: continue
    f=.955; x*=f; y*=.90; h=R.uniform(.07,.17); B.box(.12,.09,h,tuple(v*R.uniform(.7,1.2) for v in(.27,.23,.19)),T_(x,y,hz(x,y)-.01,math.atan2(y,x)+R.uniform(-.4,.4)),.012)
x,y=0,.36; z=hz(x,y); g=(.30,.25,.20)
B.box(.3,.22,.06,g,T_(x,y,z),.008); B.box(.2,.16,.10,g,T_(x,y-.01,z+.06),.006); B.box(.2,.05,.40,g,T_(x,y+.07,z+.06),.008)
for q in(-.09,-.03,.03,.09): B.lathe([(.022,0),(.003,.15+.05*(abs(q)<.05))],5,(.5,.33,.08),T_(x+q,y+.07,z+.45))
for q in():
    y=.12; z=hz(q,y); B.lathe([(.017,0),(.013,.72)],6,WOOD,T_(q,y,z)); B.add([(0,0,.7),(.24,0,.66),(.17,.01,.53),(.25,0,.40),(0,0,.44)],[(0,1,2,3,4)],(.05,.03,.028),T_(q,y,z)); B.lathe([(.03,.68),(.055,.72),(.05,.78),(.025,.81)],7,BONE,T_(q,y,z),.004)
for a in((1,.3,-.15),(2,-.35,.1),(6,.3,.25)):   # botten in de woestijn
    if own[a[0]]>=0: continue
    x,y=T[a[0]]['x']/100+a[1],-T[a[0]]['y']/100+a[2]; z=hz(x,y); B.lathe([(.05,0),(.085,.05),(.08,.12),(.03,.16)],8,BONE,T_(x,y,z),.006)
    for q in(-1,1): BL.box(.03,.02,.03,(0,0,0),T_(x+q*.032,y-.072,z+.07))
# bos op de rand van het doek
Lr=[np.array(ring(i,.1)) for i in range(33)]; AL=np.vstack(Lr); done=[]
from PIL import Image,ImageDraw
im=Image.new('L',(1300,980)); dd=ImageDraw.Draw(im); [dd.polygon([((x+6.5)*100,(4.9-y)*100) for x,y in q],fill=1) for q in Lr]; IM=np.asarray(im)
for _ in range(9000):
    x,y=R.uniform(-6.25,6.25),R.uniform(-4.6,4.68)
    if IM[int((4.9-y)*100),int((x+6.5)*100)]: continue
    df=np.hypot(AL[:,0]-x,AL[:,1]-y).min()
    if df<.17: continue
    if y<-3.0 and abs(x)>2.4 or y>3.6 and abs(x)>5.5: continue
    if y<-4.0 or y>4.2: continue
    if y>3.55 and 1.7<abs(x)<2.95 or y>3.9 and abs(x)<.7: continue
    s=.24 if y>0 else .27
    if any((x-a)**2+(y-b)**2<s*s for a,b in done): continue
    up=AL[(np.abs(AL[:,0]-x)<.25)&(AL[:,1]>y)]; dn=(up[:,1]-y).min() if len(up) else 9
    h=min(R.uniform(.42,.86),.16+.72*dn); done.append((x,y)); r=.075+h*.12; g=R.uniform(.6,1.3); c=(.040*g,.075*g,.030*g) if R.random()<.8 else (.09*g,.085*g,.03*g)
    z=hz(x,y)
    if R.random()<.07: B.lathe([(.05,0),(.045,.09)],7,[WOOD],T_(x,y,z),.005); continue
    B.lathe([(r*.8,0),(r,h*.12),(r*.62,h*.5),(.006,h)],R.choice([5,6,6,7]),[c,c,tuple(v*1.25 for v in c)],T_(x,y,z,R.random()*3,1,(R.uniform(-.09,.09),R.uniform(-.09,.09))),r*.13)
for n,(i,k,x,y) in enumerate(slots):
    if (i,k) in stad: city(B,x,y,own[i],n)
B.mesh('stukken',PAINT)
alt=Batch()
for n,(i,k,x,y) in enumerate(slots):
    if (i,k) not in stad: city(alt,x,y,own[i] if own[i] in(0,1,2,3) else 0,n)
altO=alt.mesh('nieuw',PAINT)
BL.mesh('gat',mat('gat',1,(0,0,0),bump=0))
GM=mat('mana',.15,attr=True,emis=((.02,.62,.45),.95),bump=.1,var=.3); 
for n,Ms in FACE.items():
    v=[];f=[];uv=[]
    for M in Ms:
        b=len(v); v+=[tuple(M@Vector((math.cos(a/20*6.2832)*.172,math.sin(a/20*6.2832)*.172,0))) for a in range(20)]; uv+=[(.5+.47*math.cos(a/20*6.2832),.5+.47*math.sin(a/20*6.2832)) for a in range(20)]; f.append(list(range(b,b+20)))
    me=bpy.data.meshes.new('n'); me.from_pydata(v,[],f); u=me.uv_layers.new()
    for l in me.loops: u.data[l.index].uv=uv[l.vertex_index]
    me.materials.append(imgmat(f'n{n}',f'n{n}.png',.6)); link(bpy.data.objects.new('n',me))
if MOB: GL=Batch(); BL=Batch(); GLOW=[]
# ------------ voorwerpen
F=Batch()
def scale(p): return (ray(proj(p)[0]+1,proj(p)[1])-ray(*proj(p))).x   # BU per css px
def flat(name,f,u,v,wpx,asp,rot,z=.03,curl=.0,rough=.8):
    p=ray(u,v); w=wpx*scale(p); h=w*asp
    g=grid(name,w,h,24,32,lambda x,y: z+curl*((x/w*2)**2*.7+max(0,y/h*2)**3*.5),imgmat(name,f,rough,f.startswith('kaart')),T_(p.x,p.y,0,rot))
    M=T_(p.x,p.y,0,rot); return g,[proj(M@Vector((a*w/2,b*h/2,z+curl*(.7+(.5 if b>0 else 0))))) for a,b in((-1,1),(1,1),(1,-1),(-1,-1))],M,w,h
IDS=['bom','kolonisten','opmars','heer','oogst']; cardO=[]; cardP=[]
for n,id in enumerate(IDS):
    g,q,*_=flat('k_'+id,f'kaart_{id}.png',640+(n-2)*177,783+abs(n-2)**2*2,170,860/600,-(n-2)*.028+[.012,-.02,.01,.02,-.015][n],.03,.035); cardO.append(g); cardP.append(q)
# zegels
g,q,SM,sw,sh=flat('strook','zegelrij.png',640,560,500,430/1800,.012,.03,.0,.6) if MOB else flat('strook','zegelstrook.png',1178,752,190,1.50,-.05,.09,.02,.6)
WAX={0:(.02,.09,.42),2:(.05,.20,.03),3:(.72,.17,.01)}; ZO=[None,0,0,2,3,None]
def seal(n,M,r,o):
    E=np.load(P+f'e{n}.npy'); rs=np.random.RandomState(n+3); ph=rs.uniform(0,6.28,5)
    def zf(x,y):
        a=math.atan2(y,x); d=math.hypot(x,y)/r; ed=1+(.06*math.sin(a*2+ph[0])+.05*math.sin(a*3+ph[1])+.035*math.sin(a*5+ph[2]) if o is not None else 0)
        q=d/ed
        if q>1: return -.02
        h=.10*r/.3*(1-q**7)
        if q<.78: 
            i=int((.5-y/(r*1.35))*127); j=int((x/(r*1.35)+.5)*127); e=E[min(max(i,0),127),min(max(j,0),127)]; h-=.075*r/.3*min(1,(.78-q)*14); h+=.055*r/.3*e
        return h
    bc=WAX[o] if o is not None else (.17,.15,.13)
    def cf(x,y):
        d=math.hypot(x,y)/r
        if d>.78: return bc
        i=int((.5-y/(r*1.35))*127); j=int((x/(r*1.35)+.5)*127); e=E[min(max(i,0),127),min(max(j,0),127)]
        return tuple(a*.45*(1-e)+(a*.6+b*.55)*e for a,b in zip(bc,(.9,.75,.5)))
    m=mat(f'was{n}',.3 if o is not None else .5,attr=True,bump=.12,scale=9,grain=0,var=.25,sss=.0)
    if o is None: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.35
    grid(f'zegel{n}',2.4*r,2.4*r,130,130,zf,m,M,cf)
ZP=[]
for n in range(6):
    x=sw*(.265+.47*(n%2)-.5); y=sh*(.5-.318*(n//2)-.135); x,y=(sw*((n+.5)/6-.5),sh*.17) if MOB else (x,y); M=SM@T_(x,y,.04 if MOB else .10,R.uniform(-.3,.3)); seal(n,M,sw*(.066 if MOB else .152),ZO[n]); ZP.append(proj(M@Vector((0,0,.05))))
# plank met pennen: ronde
p=ray(505,425) if MOB else ray(100,652); s=scale(p); pw=182*s; rot=.05; M=T_(p.x,p.y,.06,rot); F.box(pw,86*s,.13,(.20,.105,.045),M,.015)
grid('rt',pw*.93,36*s,2,2,lambda x,y:0,imgmat('rt','ronde.png',.7),M@T_(0,-20*s,.137+.012))
for j in range(8):
    x=(-.5+(j+.5)/8)*pw*.9; q=M@T_(x,21*s,.12)
    BL.lathe([(9*s,0),(9*s,.028)],12,(0,0,0),q)
    if j<5: F.lathe([(6.5*s,0),(7*s,.22),(9*s,.24),(9.5*s,.30),(6*s,.34)],9,(.50,.035,.02) if j==4 else (.60,.47,.30),q@T_(0,0,0,R.random(),1,(R.uniform(-.12,.12),R.uniform(-.12,.12))),.006)
# schaaltje met mana
p=ray(720,430) if MOB else ray(98,772); s=scale(p); r=66*s; F2=Batch(); M=T_(p.x,p.y,.03)
F2.lathe([(r*.55,0),(r*.62,.05),(r*.92,.26),(r,.40),(r*.93,.41),(r*.80,.27),(r*.45,.12),(0.001,.10)],44,(.16,.075,.032),M,.004)
for a,b,rr,h,tt in((-.34,.12,.22,.62,(.9,.5)),(.30,.25,.2,.60,(-.2,1.1)),(.06,-.33,.21,.58,(1.2,-.3)),(-.02,.30,.2,.55,(-1.1,.1))):
    GL.lathe([(r*rr*.5,-h*r*.5),(r*rr,-h*r*.2),(r*rr*.85,h*r*.25),(.004,h*r*.6)],6,(.05,.8,.62),T_(p.x+a*r,p.y+b*r,.33,0,1,tt),.008)
GLOW2=(p.x,p.y,.75)
flat('mt','mana.png',*((838,432) if MOB else (100,868)),112,240/560,.06,.03,.01)
GL.mesh('mana',GM)
F2.mesh('schaal',mat('schaal',.45,attr=True,bump=.3,scale=8,grain=0),True)
F.mesh('voor',mat('voor',.5,attr=True,bump=.5,scale=11,grain=0,var=.5))
# ------------ kaarsen en lantaarnlicht
WX=mat('kaarsvet',.4,(.62,.50,.33),bump=.1,scale=3,var=.15,sss=.4,emis=((1,.35,.08),.05)); K=Batch(); FL=Batch(); flames=[]
def candle(x,y,r,h):
    prof=[(r*1.7,0),(r*1.5,.03),(r*1.05,.08),(r,h*.5),(r*1.03,h*.93),(r*.93,h),(r*.7,h-.05),(.001,h-.07)]; K.lathe(prof,26,(1,1,1),T_(x,y,0),r*.03)
    for j in range(7): a=R.random()*6.28; l=R.uniform(.2,.7)*h; K.lathe([(r*.16,h-l),(r*.2,h-l+.06),(r*.1,h-.02)],7,(1,1,1),T_(x+math.cos(a)*r,y+math.sin(a)*r,0))
    BL.lathe([(.012,h-.08),(.01,h+.09)],5,(0,0,0),T_(x,y,0)); FL.lathe([(.01,h+.04),(.055,h+.13),(.062,h+.2),(.035,h+.33),(.003,h+.5)],10,(1,1,1),T_(x,y,0),0); flames.append((x,y,h+.24))
for a in((-6.05,4.25,.21,.95),(-6.6,3.95,.17,.5),(-5.6,4.45,.14,.42),(6.05,4.25,.21,.75),(6.55,3.9,.16,1.0)): candle(*a)
BL.mesh('pit',mat('pit',1,(.01,.008,.006),bump=0))
K.mesh('kaars',WX,True); FL.mesh('vlam',mat('vlam',1,(0,0,0),emis=((1,.42,.09),22),bump=0),True)
def lamp(t,loc,e,c,sz=.3,**k):
    l=bpy.data.lights.new('l',t); l.energy=e; l.color=c
    if t=='AREA': l.size=sz
    else: l.shadow_soft_size=sz
    for a,b in k.items(): setattr(l,a,b)
    o=link(bpy.data.objects.new('l',l)); o.location=loc; return o
def aim(o,p): o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
for f in flames: lamp('POINT',(f[0],f[1],f[2]+.12),60,(1,.50,.18),.12)
k=lamp('SPOT',(-5.5,-1.5,12.5),6300,(1,.76,.50),.45,spot_size=math.radians(64),spot_blend=1); aim(k,(.3,-.5,0))
k=lamp('SPOT',(4.5,-7.5,12),2500,(1,.72,.48),1.0,spot_size=math.radians(74),spot_blend=.8); aim(k,(.3,-1.2,0))
k=lamp('AREA',(0,9,6),90,(.25,.5,.55),4); aim(k,(0,2,0))
for g in GLOW: lamp('POINT',g,2.2,(.1,1,.75),.1)
lamp('POINT',GLOW2,1.6,(.1,1,.75),.15)
# ------------ wie er aan de overkant zit
SK=mat('huid',.55,(.30,.27,.21),bump=.35,scale=8,grain=0,var=.35); CL=mat('mantel',.95,(.022,.018,.017),bump=.6,scale=3,grain=0); G=Batch()
def tube(B,pts,rs,n=12):
    v=[];f=[]
    for k,(p,r) in enumerate(zip(pts,rs)):
        a=Vector(pts[max(k-1,0)]);b=Vector(pts[min(k+1,len(pts)-1)]); q=(b-a).to_track_quat('Z','Y').to_matrix()
        v+=[tuple(Vector(p)+q@Vector((r*math.cos(6.2832*i/n),r*math.sin(6.2832*i/n),0))) for i in range(n)]
    for k in range(len(pts)-1): f+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    f+=[tuple(range(n-1,-1,-1)),tuple(range((len(pts)-1)*n,len(pts)*n))]; B.add(v,f,(1,1,1))
HD=Batch(); NG=Batch()
for s in(-1,1):
    hx,hy=s*2.35,5.12
    tube(HD,[(hx+s*.25,hy+.75,.62),(hx+s*.1,hy+.35,.52),(hx,hy-.05,.36)],[.2,.25,.3])
    for j,(dx,l) in enumerate(((-.27,.80),(-.09,.98),(.09,.95),(.27,.74))):
        x=hx+s*dx; e=dx*s*.45; tube(HD,[(x,hy-.02,.36),(x+e*.3,hy-.32,.50),(x+e*.7,hy-.32-l*.42,.36),(x+e,hy-.32-l*.75,.13)],[.115,.10,.085,.055])
        tube(NG,[(x+e*.98,hy-.32-l*.70,.19),(x+e*1.1,hy-.32-l*.86,.09)],[.045,.012],8)
    tube(HD,[(hx-s*.25,hy+.1,.36),(hx-s*.52,hy-.2,.26),(hx-s*.62,hy-.5,.13)],[.11,.09,.055])
    tube(G,[(hx+s*.2,hy+.55,.62),(hx+s*.55,hy+1.3,.8),(s*2.2,7.4,1.3)],[.42,.65,1.0],20)
o=HD.mesh('hand',SK,True); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.035; m.use_smooth_shade=True; o.modifiers.new('s','SMOOTH').iterations=6
NG.mesh('nagel',mat('nagel',.35,(.09,.065,.04),bump=0),True)
FY,FZ=5.55,.62
G.lathe([(3.0,-1),(2.9,1),(2.4,2.0),(1.3,2.75),(.7,3.1)],30,(1,1,1),T_(0,8.7,-1.0),.10)
G.lathe([(.9,-.9),(1.05,-.3),(1.02,.35),(.72,.85),(.2,1.1)],24,(1,1,1),T_(0,FY+.95,FZ+.05,0,.92),.05); G.mesh('mantel',CL,True)
# houten masker
def mz(x,y):
    q=(x/.62)**2+(y/.92)**2; h=.40*math.sqrt(max(0,1-q)) if q<1 else -.3
    for s in(-1,1):
        d=((x-s*.24)/.15)**2+((y-.14-s*x*.12)/.085)**2; h-=.42*math.exp(-d**2)
    h+=.13*math.exp(-(x/.075)**2-((y+.08)/.24)**2); h-=.16*math.exp(-(x/.22)**2-((y+.47+.25*x*x)/.035)**2); h+=.05*math.exp(-((y-.29)/.05)**2)*(abs(x)<.45)
    h-=.05*math.exp(-((x-.20-.10*math.sin(y*9)-.12*y)/.012)**2)*(y>.12)+.05*math.exp(-((x+.33+.05*math.sin(y*13))/.012)**2)*(y<-.05)
    return h
ma=Matrix.Translation((0,FY-.42,FZ-.29))@Matrix.Rotation(math.radians(52),4,'X')@Matrix.Scale(.63,4)
grid('masker',1.3,1.9,90,130,mz,mat('masker',.5,(.34,.25,.15),bump=.5,scale=6,var=.6),ma)
EY=Batch()
for s in(-1,1): EY.lathe([(.017,0),(.017,.015)],8,(1,1,1),ma@T_(s*.235,.17,.13))
EY.mesh('oog',mat('oog',1,(0,0,0),emis=((1,.62,.25),9),bump=0))
CR=Batch()
for j in range(15):
    a=-2.75+j*(5.5/14)-1.571; x,y=math.cos(a)*.52,math.sin(a)*.42; l=R.uniform(.35,.6); CR.lathe([(.042,-.12),(.032,l*.5),(.006,l)],6,(.30,.20,.09),T_(x,FY+.10+y,FZ+.25,a,1,(R.uniform(-.1,.1),.28+R.uniform(-.1,.1))),.01)
m=mat('kroon',.35,attr=True,bump=.4,scale=6,var=.6); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.8; CR.mesh('kroon',m)
# ------------ render
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.010,.012,.014,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=3; cy.glossy_bounces=2; cy.sample_clamp_indirect=4; cy.sample_clamp_direct=0; cy.transparent_max_bounces=6; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.75
J={'veld':[[ [round(v,1) for v in proj((x,y,hz(x,y)))] for x,y in ring(i,.14)] for i in range(33)],'slot':[],'kaart':[[list(map(lambda v:round(v,1),p)) for p in q] for q in cardP],'zegel':ZP,'vlam':[proj(f) for f in flames],'mana':proj(GLOW2),'masker':proj(ma@Vector((0,0,.4)))}
for n,(i,k,x,y) in enumerate(slots):
    z=hz(x,y); J['slot'].append({'v':i,'stad':(i,k) in stad,'p':[round(v,1) for v in proj((x,y,z))],'t':[round(v,1) for v in proj((x-.09,y+.12,z+.6))]})
MOB or json.dump(J,open(P+'../geo.json','w'))
if MOB:
    for o in sc.objects:
        if o.name.split('.')[0] in('gat','doek','naad','stukken','nieuw','n','hand','nagel','mantel','masker','oog','kroon'): o.hide_render=True
def go(out,pct,smp,new=False,cards=True,border=None):
    sc.render.resolution_x=2400; sc.render.resolution_y=1350; sc.render.resolution_percentage=pct; cy.samples=smp; altO.hide_render=not new or MOB
    for o in cardO: o.hide_render=not cards
    sc.render.use_border=bool(border)
    if border: sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=border; sc.render.use_crop_to_border=True
    sc.render.image_settings.file_format='PNG'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
a=sys.argv
if __name__=='__main__': go(a[1],int(a[2]),int(a[3]),'nieuw' in a,'leeg' not in a,tuple(map(float,a[a.index('b')+1].split(','))) if 'b' in a else None)
