"""Blender 5.3 background build: seven animated Hanoi dungeon enemies."""
import bpy, bmesh, math, sys
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi, radians as rad
if not bpy.app.background:
    raise RuntimeError("Build in a separate background session")
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.fps=24
s.frame_end=360
s.render.resolution_x=1800
s.render.resolution_y=1080
s.render.resolution_percentage=100
s.view_settings.view_transform='Standard'
s.world=bpy.data.worlds.new('Đêm trong hẻm')
s.world.use_nodes=True
sky=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND')
sky.inputs[0].default_value=(.005,.009,.026,1)
sky.inputs[1].default_value=.8
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=6
s.render.use_file_extension=True
s.render.image_settings.file_format='PNG'
ink='17162a'
rubber='262436'
iron='51556d'
silver='a4bed1'
white='fff3d7'
gold='ffb025'
red='e53437'
wine='8d2037'
teal='1bbda9'
blue='2063aa'
brown='753825'
tan='d48639'
pink='f17c8c'
skin='f4a573'
hot='#ff652a'
ice='#62e6ff'
lime='#b8f933'
sun='#ffe77a'
mats={}
meshes={}
def mat(c):
    if c in mats:return mats[c]
    rgb=tuple((v/255)**2.2 for v in bytes.fromhex(c[-6:]))
    m=bpy.data.materials.new(c)
    m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=(*rgb,1)
    shader.inputs['Roughness'].default_value=.56
    if c.startswith('#'):
        shader.inputs['Emission Color'].default_value=(*rgb,1)
        shader.inputs['Emission Strength'].default_value=2
    mats[c]=m
    return m
def obj(name,data=None,p=None,at=(0,0,0)):
    o=bpy.data.objects.new(name,data)
    col.objects.link(o)
    o.parent=p
    o.location=at
    if data is None:o.empty_display_size=.12
    return o
def joint(p,name,x=0,y=0,z=0):return obj(name,None,p,(x,y,z))
def part(p,c,at,dims,rot=(0,0,0),n=0,name='Khối',top=1):
    key=(c,n,top)
    if key not in meshes:
        mesh=bpy.data.meshes.new(name)
        bm=bmesh.new()
        if n:bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=.5,radius2=.5*top,depth=1)
        else:bmesh.ops.create_cube(bm,size=1)
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.035,segments=1,affect='EDGES')
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat(c))
        meshes[key]=mesh
    o=obj(name,meshes[key],p,at)
    o.scale=dims
    o.rotation_euler=tuple(map(rad,rot))
    return o
def box(p,c,x,y,z,w,d,h,rot=(0,0,0),name='Khối'):
    return part(p,c,(x,y,z),(w,d,h),rot,name=name)
def cyl(p,c,x,y,z,r,h,rot=(0,0,0),n=12,top=1):
    return part(p,c,(x,y,z),(2*r,2*r,h),rot,n,'Trụ',top)
def rod(p,c,a,b,w):
    v=Vector(b)-Vector(a)
    o=part(p,c,(Vector(a)+Vector(b))*.5,(w,w,v.length))
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return o
def keys(o,path,frames):
    for f,v in frames:
        setattr(o,path,v)
        o.keyframe_insert(data_path=path,frame=f)
def move(o,*frames):
    base=o.location.copy()
    keys(o,'location',[(f,base+Vector(xyz)) for f,*xyz in frames])
def tilt(o,*frames):
    base=o.rotation_euler[:]
    keys(o,'rotation_euler',[(f,[a+rad(b) for a,b in zip(base,xyz)]) for f,*xyz in frames])
def grow(o,*frames):
    base=o.scale.copy()
    keys(o,'scale',[(f,base*max(.0001,v)) for f,v in frames])
def cycle(o,fun,frames,period=120):
    fun(o,*[(t+i,*v) for i in range(0,360,period) for t,*v in frames])
def pulse(o,f,end,size=1):
    grow(o,(1,0),(f-1,0),(f,.15),(f+5,size),(end-3,size),(end,0))
def arc(p,c,at,r=1,angle=360,width=.055):
    g=obj('Vòng báo',None,p,at)
    count=max(6,int(angle/12))
    for i in range(count):
        a=rad(angle*((i+.5)/count-.5))
        box(g,c,r*sin(a),-r*cos(a),0,width+r*rad(angle/count)*.78,width,width,(0,0,math.degrees(a)))
    return g
def wave(p,c,f,at,r=2,angle=360,dur=22):
    a=arc(p,c,at,1,angle,.043)
    grow(a,(1,0),(f-1,0),(f,.25),(f+dur,r),(f+dur+1,0))
def sparks(p,f,c,at,count=8):
    for i in range(count):
        a=i*2*pi/count
        g=obj('Tia',None,p,at)
        box(g,c,0,0,0,.085,.085,.15,(0,i*30,0))
        pulse(g,f,f+15)
        move(g,(f,0,0,0),(f+7,.55*cos(a),.55*sin(a),.55+i%3*.23),(f+15,cos(a),sin(a),.08))
def eyes(p,y,z,dx,c=ink):
    for k in (-1,1):
        box(p,c,k*dx,y,z,.16,.085,.20)
        box(p,white,k*dx-.035,y-.05,z+.043,.052,.025,.062)
def wheel(p,x,y,r):
    w=joint(p,'Bánh xe',x,y,r)
    cyl(w,rubber,0,0,0,r,r*.69,(0,90,0),16)
    for k in [-1,1]:
        cyl(w,silver,k*r*.36,0,0,r*.62,.045,(0,90,0))
        cyl(w,iron,k*r*.42,0,0,r*.39,.05,(0,90,0))
        box(w,gold,k*r*.49,0,0,.04,r*.67,.075)
    return w
def stage(name,x,y,z,yaw,size=1):
    global col
    col=bpy.data.collections.new(name)
    s.collection.children.link(col)
    if y>0:z+=2.95
    base=joint(None,name,x,y,z)
    base.scale=(size,)*3
    for h,r,c in [(-.26,3.06,'131a30'),(-.135,3,'aa7642'),(-.07,2.95,'192930')]:
        cyl(base,c,0,0,h,r,.12,n=32)
    for i in [-1,1]:
        for j in range(3):
            box(base,'304245',i*2.29,j*.51-.54,0,.7,.21,.014)
        box(base,'df9f43',i*1.93,1.68,0,.14,.48,.025)
    font=bpy.data.curves.new(name,'FONT')
    font.body=name
    font.align_x='CENTER'
    font.size=.32
    font.extrude=.006
    font.materials.append(mat('#ffd484'))
    label=obj('Bảng tên',font,base,(0,-3.13,-.22))
    label.rotation_euler.x=rad(51)
    root=joint(base,'Hướng')
    root.rotation_euler.z=rad(yaw)
    return root,joint(root,'Di chuyển')
sides=(-1,1)

jade='178175'
moss='5d7739'
clay='ba5034'
brass='b57434'
stone='ada58c'
mint='#5effcf'
def repeat_fx(fn):
    for t in (0,120,240):fn(t)
def loop(o,fun,*frames):cycle(o,fun,frames)
def toss(p,c,x,y,f,model=None):
    g=joint(p,'Ném',x,y,.19)
    if model:model(g)
    else:box(g,c,0,0,0,.26,.24,.24)
    loop(g,grow,(1,0),(f,0),(f+2,1),(f+23,1),(f+29,0))
    loop(g,move,(f,-x,-y,1.46),(f+10,-x*.44,-y*.42,2.62),(f+22,0,0,0))
    loop(g,tilt,(f,0,0,0),(f+22,360,0,62))
    ring=arc(p,c,(x,y,.055),.37)
    loop(ring,grow,(1,0),(f,0),(f+6,1),(f+22,1),(f+25,0))
def band(p,r,z,c):
    cyl(p,c,0,0,z,r,.085,n=16)

p,bike=stage('01   QUÁI XẾ NGÕ NHỎ',-10,4,2,-34)
for j in sides:
    tire=wheel(bike,0,j*.94,.45)
    loop(tire,tilt,(1,0,0,0),(22,0,0,0),(45,340,0,0),(119,360,0,0))
box(bike,wine,0,.46,.83,.76,1.53,.57)
box(bike,ink,0,.46,1.17,.84,1.38,.19)
box(bike,'f8ddac',0,-.49,.79,.6,.34,.78,(22,0,0))
box(bike,red,0,-.95,.94,.48,.84,.12)
box(bike,iron,0,-.87,1.61,1.65,.15,.11)
box(bike,wine,0,-.93,1.47,.92,.43,.42)
box(bike,sun,0,-1.17,1.48,.61,.07,.28)
r=joint(bike,'Cúi luồn',0,.13,1.21)
box(r,jade,0,0,.47,1.02,.8,.96)
box(r,skin,0,-.16,1.22,1.12,.95,.9)
box(r,'394634',0,-.14,1.71,1.27,1.16,.51)
box(r,'77824a',0,-.14,1.99,.92,.88,.14)
box(r,white,0,-.16,1.89,.16,1.19,.26)
box(r,ink,0,-.73,1.54,1.3,.33,.1)
box(r,wine,0,-.67,1.0,1.07,.11,.28)
eyes(r,-.66,1.30,.31)
for k in sides:
    rod(bike,silver,(k*.25,-.93,.44),(k*.25,-.76,1.5),.11)
    cyl(bike,iron,k*.41,.82,.5,.12,.99,(90,0,0))
    box(bike,blue,k*.42,-.09,.91,.33,.63,.61)
    box(bike,ink,k*.42,-.27,.61,.38,.61,.18)
    rod(r,jade,(k*.4,0,.67),(k*.71,-.99,.41),.29)
    box(r,ink,k*.71,-.99,.41,.27,.27,.22)
    lane=box(p,hot,k*.43,-.66,.06,.045,3.66,.04)
    loop(lane,grow,(1,0),(9,1),(23,1),(26,0))
    trail=box(p,ink,k*.18,.59,.04,.085,2.25,.03)
    loop(trail,grow,(1,0),(31,0),(44,1),(68,1),(76,0))
loop(r,tilt,(1,0,0,0),(19,15,0,0),(44,-6,14,0),(65,0,0,0))
loop(bike,move,(1,0,.36,0),(23,0,1,0),(40,0,-.88,0),(55,.65,-.8,0),(108,0,.36,0))
loop(bike,tilt,(1,0,0,0),(35,0,0,0),(49,3,-8,62),(74,0,0,26),(104,0,0,0))
for t in (0,120,240):
    sparks(p,t+43,sun,(0,-.24,.09))
    wave(p,hot,t+46,(.31,-.93,.1),1.23,154,13)

p,bird=stage('02   SÁO MỔ TRỘM',-3.35,4,2,20)
for i in range(6):
    cyl(p,clay if i%2 else 'a03d32',i*.39-.98,.87,.16,.23,.96,(90,0,0),8)
box(bird,'354056',0,0,0,.96,1.24,.96)
box(bird,'222237',0,-.44,.56,1.11,.97,.91)
box(bird,white,0,-.59,-.02,.72,.21,.56)
box(bird,gold,0,-1.07,.36,.45,.51,.21)
box(bird,'ffca4a',0,-1.36,.36,.24,.19,.12)
eyes(bird,-.94,.63,.32,sun)
for k in sides:
    box(bird,ink,k*.21,.68,.12,.33,.97,.16,(16,0,0))
    box(bird,gold,k*.24,-.11,-.49,.14,.48,.15)
    w=joint(bird,'Cánh sáo',k*.43,0,.27)
    for i,c in enumerate([iron,white,'34354b',ink]):
        box(w,c,k*(.14+i*.27),.11+i*.12,0,.31,.99-i*.17,.16)
    tilt(w,*[(1+i*4,0,k*(49 if i%2 else -44),0) for i in range(91)])
loop(bird,move,(1,0,.88,.95),(22,0,.65,2.19),(43,-.65,.13,1.95),(55,.23,-1.32,.93),(68,.83,-.46,1.78),(99,0,.88,.95))
loop(bird,tilt,(1,0,0,0),(43,29,0,24),(56,31,0,0),(68,-14,0,-17),(98,0,0,0))
for i in range(3):
    dart=box(p,sun,0,0,0,.11,.42,.1,(31,0,0))
    f=20+i*5
    loop(dart,move,(f,0,-.45,2.42),(f+13,(i-1)*.77,-2,.17))
    loop(dart,grow,(1,0),(f,0),(f+2,1),(f+13,1),(f+14,0))
coin=cyl(bird,gold,0,-1.4,.15,.21,.08,(90,0,0))
loop(coin,grow,(1,0),(54,0),(56,1),(89,1),(95,0))
for t in (55,175,295):sparks(p,t,sun,(.23,-1.81,.32))

def basket(parent,x,y,z):
    b=joint(parent,'Thúng tre',x,y,z)
    cyl(b,tan,0,0,.34,.45,.65,n=12,top=1.22)
    for i in range(4):band(b,.46+.031*i,.12+.17*i,brown if i in [0,3] else 'edb858')
    for i,c in enumerate([moss,red,gold,jade,'c4e456',clay]):
        a=i*pi/3
        cyl(b,c,.33*sin(a),.33*cos(a),.74,.16,.22,n=7)
    cyl(b,lime,0,0,.83,.17,.2,n=7)
    return b
p,ganh=stage('03   GÁNH CHẮN LỐI',3.35,4,2,-12)
box(ganh,jade,0,0,1.13,.81,.69,1.23)
box(ganh,ink,0,-.08,1.61,.91,.76,.63)
eyes(ganh,-.48,1.55,.24,sun)
cyl(ganh,'eabc73',0,0,2.18,.94,.55,n=16,top=.05)
band(ganh,.96,1.89,brass)
for k in sides:
    box(ganh,ink,k*.26,0,.35,.29,.41,.7)
    box(ganh,brown,k*.27,-.13,.09,.36,.61,.16)
    rod(ganh,tan,(0,0,1.62),(k*1.59,0,1.42),.12)
    thung=basket(ganh,k*1.31,0,.21)
    for j in sides:rod(thung,brown,(0,j*.51,.64),(0,0,1.27),.045)
    loop(thung,tilt,(1,0,0,0),(53,0,0,0),(68,17,k*12,0),(93,-9,0,0),(112,0,0,0))
    gate=basket(p,k*.59,-1.63,0)
    loop(gate,grow,(1,0),(21,0),(27,1),(59,1),(69,0))
    loop(gate,move,(20,k*.59,.93,1.28),(31,0,0,0))
loop(ganh,tilt,(1,0,0,0),(50,0,0,0),(60,0,0,-42),(82,0,0,143),(115,0,0,0))
for t in [64,184,304]:wave(p,sun,t,(0,0,.34),2.39,180,17)

p,loa=stage('04   LOA PHƯỜNG',10,4,2,-16)
cyl(loa,iron,0,0,.18,.72,.33,n=8)
box(loa,stone,0,0,1.36,.44,.44,2.37)
box(loa,jade,0,-.18,1.21,1.07,.79,.87)
box(loa,ink,0,-.6,1.32,.86,.09,.43)
eyes(loa,-.66,1.33,.22,mint)
crown=joint(loa,'Loa xoay',0,0,2.26)
for k in sides:
    h=joint(crown,'Kèn',k*.37,0,0)
    h.rotation_euler.z=rad(k*36)
    cyl(h,silver,0,-.36,0,.2,.95,(90,0,0),top=2.76)
    cyl(h,iron,0,-.85,0,.466,.034,(90,0,0))
    cyl(h,sun,0,-.94,0,.129,.21,(90,0,0))
    for i in range(3):box(loa,gold,k*.38,-.61,.93+i*.06,.16,.04,.03)
    for t in [0,120,240]:
        for i in range(3):wave(h,mint,t+13+i*8,(0,-.85,0),.84,102,14)
        beam=rod(p,sun,(0,0,1.12),(k*1.94,-.64,.54),.045)
        pulse(beam,22+t,62+t)
        target=box(p,ice,k*1.94,-.64,.54,.49,.13,.49,(0,45,0))
        pulse(target,22+t,62+t)
loop(crown,tilt,(1,0,0,0),(24,0,0,21),(49,0,0,-20),(91,0,0,0))
for t in [0,120,240]:
    wave(p,mint,t+16,(0,0,.08),2.64)
    wave(p,'#c57aff',t+78,(0,0,.09),2.56,360,32)

p,tank=stage('05   PHUY GẠCH',-9,-3,0,-21,1.14)
cyl(tank,'8c4631',0,0,1.23,.91,1.71,n=12)
for z in [.44,.82,1.67,2.03]:band(tank,.954,z,iron)
box(tank,ink,0,-.855,1.43,1.33,.2,.54)
eyes(tank,-.99,1.44,.39,hot)
box(tank,ice,0,-.98,.84,.32,.09,.32,(0,45,0))
for i in range(3):box(tank,clay,(i-1)*.54,0,2.17,.5,1.13,.29)
for k in sides:
    box(tank,iron,k*.54,-.11,.26,.72,.94,.48)
    arm=joint(tank,'Nắm đấm',k*.93,0,1.59)
    rod(arm,iron,(0,0,0),(k*.46,-.28,-.62),.43)
    for i in range(3):
        box(arm,[clay,'d47f4a',clay][i],k*.45,-.39,-1+i*.28,.79,.86,.24)
    loop(arm,tilt,(1,0,0,0),(30,-126,0,0),(42,-132,0,0),(50,5,0,0),(77,0,0,0))
    for i in range(3):
        brick=box(p,clay,k*(.49+i*.45),-1.12,.14,.47,.28,.22)
        loop(brick,move,(50,0,0,0),(60,k*.23,.15,1.1+i*.32),(74,k*.36,-.17,0))
        loop(brick,grow,(1,0),(48,0),(51,1),(81,1),(91,0))
        loop(brick,tilt,(50,0,0,0),(74,180,0,i*24))
loop(tank,move,(1,0,0,0),(42,0,0,.4),(50,0,0,-.13),(55,0,0,0))
for t in [0,120,240]:
    pulse(arc(p,hot,(0,0,.05),2.29),t+21,t+50)
    wave(p,hot,t+50,(0,0,.09),2.5)
    sparks(p,t+50,sun,(0,-1,.13))

def stool(parent,x,y,z,c):
    g=joint(parent,'Ghế nhựa',x,y,z)
    box(g,c,0,0,.47,.67,.58,.12)
    for k in sides:
        for j in sides:box(g,c,k*.246,j*.2,.24,.091,.099,.49,(j*7,-k*7,0))
    return g
def cup(g):
    cyl(g,'ae631c',0,0,0,.128,.38,n=10,top=1.24)
    band(g,.164,.18,'bae9ed')
    rod(g,white,(0,0,.11),(.09,0,.44),.034)
p,tea=stage('06   XE TRÀ ĐÁ',-.9,-3,0,22,1.32)
for k in sides:
    wheel(tea,k*1.03,.18,.39)
    box(tea,iron,k*.93,-.42,.47,.11,.12,.91)
    box(tea,jade,k*.94,.41,1.89,.11,.1,1.89)
box(tea,jade,0,0,.88,2.06,1.19,.99)
box(tea,brass,0,0,1.39,2.42,1.42,.15)
box(tea,'ffe29f',0,-.611,.91,1.81,.055,.71)
box(tea,ink,0,-.66,.98,.93,.09,.46)
eyes(tea,-.73,1,.24,sun)
for i in range(9):box(tea,'e2c679' if i%2 else jade,(i-4)*.27,0,2.77,.272,1.53,.13,(8,0,0))
box(tea,sun,0,-.69,2.56,2.15,.09,.12)
for i in range(3):stool(tea,-1.31,-.11,.17*i,red if i!=1 else blue)
for i in range(2):
    flask=joint(tea,'Phích nước',-.91+i*.44,-.16,1.45)
    cyl(flask,red if i else '227bb4',0,0,.44,.195,.82)
    for z in [.11,.73,.89]:band(flask,.201,z,silver)
    cyl(flask,ink,0,0,.99,.11,.14)
    box(flask,white,0,-.19,.42,.19,.032,.22,(0,45,0))
    rod(flask,silver,(.18,0,.74),(.29,0,.32),.067)
    for j in range(5):
        steam=box(flask,'c1dfef',0,0,1.02,.19,.19,.25,(25,35,j*37))
        f=83+i*4+j*3
        loop(steam,move,(f,0,0,0),(f+7,-.27,-.65,.11),(f+17,-.62+i*.38,-1.04,1.14))
        loop(steam,grow,(1,0),(f,0),(f+9,1.4),(f+17,0))
cyl(tea,silver,.72,.04,1.78,.29,.59,top=1.25)
for i in range(6):box(tea,ice,.72+.21*cos(i),.04+.2*sin(i),2.12,.16,.16,.17,(19,i*32,0))
for i in range(3):cup(joint(tea,'Trà',-.14+i*.36,-.44,1.68))
for i in range(5):
    x,y=(i-2)*.84,-2.19+.18*(i-2)**2
    toss(p,ice,x,y,9+i*3,cup if i%2 else None)
    frost=cyl(p,'51adcb',x,y,.032,.43,.04,n=8)
    loop(frost,grow,(1,0),(30+i*3,0),(37+i*3,1),(61,1),(69,0))
for i in range(3):
    chair=stool(p,(i-1)*.8,-1.38,0,[red,blue,red][i])
    f=53+i*4
    loop(chair,move,(f,-.86,.94,1.16),(f+8,0,.28,1.67),(f+15,0,0,0))
    loop(chair,grow,(1,0),(f,0),(f+3,1),(88,1),(97,0))
for t in [0,120,240]:
    for j in range(3):wave(p,'#ffba56',t+86+j*5,(0,0,.17+j*.15),2.47,360,17)
loop(tea,tilt,(1,0,0,0),(14,-9,0,0),(25,7,0,0),(36,0,0,0),(83,0,0,0),(91,-4,0,0),(102,0,0,0))

p,turtle=stage('07   RÙA THÀNH CỔ',8.45,-3,0,-21,1.5)
cyl(turtle,'154841',0,0,.74,1.33,.68,n=12)
band(turtle,1.38,.97,brass)
band(turtle,1.28,.47,gold)
for k in sides:
    for j in sides:
        foot=joint(turtle,'Chân đá',k*.95,j*.77,0)
        box(foot,jade,0,0,.46,.69,.74,.68)
        box(foot,brass,0,0,.27,.81,.82,.22)
        for i in range(3):box(foot,stone,(i-1)*.24,-.31,.14,.19,.45,.28)
        tilt(foot,(1,0,0,0),(169,0,0,0),(182,0,0,k*j*18),(354,0,0,k*j*18),(361,0,0,0))
neck=joint(turtle,'Đầu rùa',0,-1.32,.91)
box(neck,'27756b',0,0,0,1.01,.99,.77)
box(neck,brass,0,-.51,-.12,.78,.35,.32)
box(neck,'f8cb71',0,-.44,-.32,.72,.39,.17)
eyes(neck,-.51,.12,.33,mint)
for k in sides:box(neck,gold,k*.33,-.51,.28,.39,.16,.1,(0,-18*k,0))
tilt(neck,(1,0,0,0),(60,0,0,26),(135,0,0,-25),(181,-17,0,0),(204,0,0,0),(270,-19,0,0),(289,0,0,0),(360,0,0,0))
core=joint(turtle,'Lõi đồng',0,0,1.4)
cyl(core,mint,0,0,0,.79,.69,n=10)
for i in range(12):
    a=i*pi/6
    box(core,brass,.82*cos(a),.82*sin(a),0,.15,.12,.74,(0,0,i*30))
grow(core,(1,.68),(166,.68),(185,1.11),(197,1),(261,1),(274,1.18),(287,1),(352,1),(361,.68))
tilt(core,(1,0,0,0),(175,0,0,90),(361,0,0,990))
for i in range(10):
    a=i*pi/5
    tile=joint(turtle,'Vảy thành',1.14*cos(a),1.14*sin(a),1.39)
    tile.rotation_euler.z=a
    box(tile,moss,0,0,0,.31,.71,.67,(0,-14,0))
    box(tile,brass,.18,0,0,.1,.4,.42,(45,0,0))
    box(tile,stone,.24,0,0,.09,.24,.25,(45,0,0))
    move(tile,(1,0,0,0),(166,0,0,0),(182,.59*cos(a),.59*sin(a),.54),(202,.91*cos(a),.91*sin(a),-1.14),(350,.91*cos(a),.91*sin(a),-1.14),(361,0,0,0))
    grow(tile,(1,1),(183,1),(206,0),(351,0),(361,1))
tower=joint(turtle,'Tháp canh',0,0,1.73)
for lvl in range(3):
    r=1-.21*lvl
    z=.51*lvl
    box(tower,'706758',0,0,z,2.15*r,2.15*r,.14)
    box(tower,stone,0,0,z+.25,1.94*r,1.94*r,.43)
    for i in range(4):
        face=joint(tower,'Vòm',0,0,z+.22)
        face.rotation_euler.z=i*pi/2
        for j in ([-1,0,1] if lvl<2 else [0]):
            x=j*.62*r
            box(face,ink,x,-.98*r,0,.32*r,.047,.28)
            cyl(face,ink,x,-.98*r,.12,.16*r,.054,(90,0,0),8)
            box(face,sun,x,-1.01*r,.02,.09*r,.03,.19)
        box(face,moss,0,-1*r,.22,2.12*r,.14,.09)
        box(face,brass,.96*r,-.96*r,.27,.14,.14,.19)
for i in range(4):box(tower,'30645a',0,0,1.58+.085*i,1.37-i*.27,1.37-i*.27,.11)
cyl(tower,gold,0,0,1.99,.13,.38,top=.1)
move(tower,(1,0,0,0),(170,0,0,0),(186,0,0,.28),(212,0,0,0),(360,0,0,0))
turret=joint(p,'Đài xoay',0,0,1.17)
tilt(turret,(1,0,0,0),(176,0,0,270),(360,0,0,1170))
for i in range(4):
    gun=joint(turret,'Pháo đồng')
    gun.rotation_euler.z=i*pi/2
    cyl(gun,brass,0,-1.24,0,.18,.64,(90,0,0))
    cyl(gun,hot,0,-1.57,0,.11,.05,(90,0,0))
    for t in range(12,85,17):
        shot=cyl(gun,sun,0,-1.56,0,.103,.26,(90,0,0))
        pulse(shot,t,t+14)
        move(shot,(t,0,0,0),(t+14,0,-1.32,-.46))
    laser=joint(p,'Tia chữ thập')
    laser.rotation_euler.z=i*pi/2+rad(21)
    for t in (213,300):
        hint=box(laser,hot,0,-1.97,.05,.07,1.74,.055)
        pulse(hint,t-15,t)
        for c,w in [(hot,.21),(sun,.09)]:
            ray=box(laser,c,0,-1.87,.82+(w<.1)*.08,w,2.08,w)
            pulse(ray,t,t+22)
        sparks(laser,t+4,sun,(0,-2.73,.78),4)
shield=joint(p,'Khiên hướng')
for i in range(9):
    a=(i-4)*.19
    box(shield,ice,2.13*sin(a),-2.13*cos(a),.72,.35,.079,.18+(.32 if i==4 else 0),(0,0,math.degrees(a)))
for z in [.29,1.13]:arc(shield,ice,(0,0,z),2.13,102)
pulse(shield,69,121)
tilt(shield,(69,0,0,-43),(119,0,0,59))
for t in [179,270,335]:
    for i in range(3):wave(p,mint,t+i*4,(0,0,.17+i*.14),2.83,360,16)
    sparks(p,t,sun,(0,0,1.45),12)
for k,source in [(-1,ganh),(1,tank)]:
    summon=joint(p,'Viện binh',k*2.08,-.1,0)
    def replica(src,dest):
        for bit in src.children:
            cp=bit.copy()
            cp.animation_data_clear()
            col.objects.link(cp)
            cp.parent=dest
            replica(bit,cp)
    replica(source,summon)
    pulse(summon,116,164,.43)
    wave(p,ice,113,(k*2.08,-.1,.05),.77)
    move(summon,(116,0,0,0),(160,0,-1,0))
col=s.collection
for i,(direction,power,color) in enumerate([((.55,1,-1.45),2.45,(1,.84,.67)),((-.8,.3,-.4),1.25,(.61,.78,1)),((0,-1,-.38),2.5,(.97,.73,.63))]):
    light=bpy.data.lights.new('Đèn phố','SUN')
    light.energy=power
    light.color=color
    light.angle=.18
    light.use_shadow=i==0
    obj('Đèn phố',light).rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
cam=obj('Góc xem',bpy.data.cameras.new('Đội hình'),None,(0,-35,23))
cam.rotation_euler=(Vector((0,0,3.88))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=29.6
s.camera=cam
for f,title in [(1,'Lách ngõ'),(23,'Trà đá • Pháo xoay'),(50,'Phanh gấp • Rơi gạch'),(74,'Quét thúng • Ghế'),(94,'Hơi nóng • Khiên'),(122,'Chốt chặn'),(180,'50% • Vỡ giáp'),(213,'Tia chữ thập'),(270,'Xung kích'),(300,'Quét ngã tư')]:
    s.timeline_markers.new(title,frame=f)
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        v=a.spaces.active
        v.region_3d.view_perspective='CAMERA'
        v.region_3d.view_camera_zoom=9
        v.overlay.show_overlays=False
        v.shading.type='SOLID'
        v.shading.color_type='MATERIAL'
        v.shading.show_cavity=True
        v.shading.show_specular_highlight=True
        v.shading.background_type='VIEWPORT'
        v.shading.background_color=(.012,.017,.039)
s.frame_set(32)
s.render.filepath=str(out/'HaNoi.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'HaNoi.blend'))
bpy.ops.render.render(write_still=True)
s.render.resolution_percentage=52
for frame in (74,131,187,224):
    s.frame_set(frame)
    s.render.filepath=str(out/f'HN-{frame}.png')
    bpy.ops.render.render(write_still=True)
