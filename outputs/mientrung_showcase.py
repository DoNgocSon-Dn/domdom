"""Blender 5.3 background build: seven animated Central Vietnam dungeon enemies."""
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
    if y>0:z+=3.36
    base=joint(None,name,x,y,z)
    base.scale=(size,)*3
    for h,r,c in [(-.26,3.06,'131a30'),(-.135,3,'aa7642'),(-.07,2.95,'18263d')]:
        cyl(base,c,0,0,h,r,.12,n=32)
    for i in [-1,1]:
        for j in range(3):
            box(base,'315066',i*2.29,j*.51-.54,0,.7,.21,.014)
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

def band(p,r,z,c):cyl(p,c,0,0,z,r,.085,n=16)
def loop(o,fun,*frames):cycle(o,fun,frames)
def flash(o,f,end):
    loop(o,grow,(1,0),(f-1,0),(f+3,1),(end-3,1),(end,0))
def spin(o,turns):
    tilt(o,*[(1+12*i,0,0,i*12*turns) for i in range(31)])
def face(g,y,z,dx,c):
    for k in sides:
        box(g,ink,k*dx,y,z,.39,.11,.25)
        box(g,c,k*dx,y-.068,z,.28,.055,.088,(0,-k*20,0))
def healing(g):
    for f in (0,120,240):
        wave(g,'#35ff77',f+45,(0,0,.07),2.42,360,33)
        for j in range(4):
            a=j*pi/2+.72
            cross=joint(g,'Hồi sinh lực',1.75*cos(a),1.75*sin(a),.11)
            for angle in [0,90]:box(cross,'#35ff77',0,0,0,.35,.08,.118,(0,angle,0))
            pulse(cross,f+52,f+84)
            move(cross,(f+52,0,0,0),(f+84,0,0,1.16))
def swirl(g,c,steps,z):
    for j in range(3):
        for i in range(steps):
            a=j*2*pi/3+i*.17
            r=.75+1.72*i/steps
            box(g,c if i%4 else white,r*cos(a),r*sin(a),z+.026*(i%3),.15,.08+r*.16,.07,(0,0,math.degrees(a)-12))

p,crab=stage('01   GHẸ KẸP NHANH',-10,4,2,-15)
box(crab,red,0,0,.83,1.81,1.21,.72)
box(crab,'ff7536',0,.06,1.21,1.51,1.02,.26)
box(crab,'ffb554',0,-.51,.65,1.46,.33,.36)
for k in sides:
    box(crab,wine,.4*k,-.41,1.36,.24,.23,.48)
    box(crab,ink,.4*k,-.52,1.55,.34,.3,.31)
    box(crab,sun,.4*k,-.69,1.57,.13,.042,.13)
    for j in range(3):
        leg=joint(crab,'Chân ghẹ',k*.72,.43-j*.4,.74)
        rod(leg,'f37028',(0,0,0),(k*.49,.16,.03),.19)
        rod(leg,red,(k*.49,.16,.03),(k*.71,.05,-.62),.15)
        tilt(leg,*[(1+4*i,sin(i*1.57+j)*21,k*5*sin(i*1.57+j),0) for i in range(91)])
    claw=joint(crab,'Càng',k*.76,-.42,.9)
    rod(claw,wine,(0,0,0),(k*.54,-.44,.49),.24)
    box(claw,red,k*.61,-.51,.71,.69,.67,.62,(0,k*14,0))
    rod(claw,'ff9034',(k*.86,-.55,.84),(k*.78,-.58,1.49),.28)
    jaw=joint(claw,'Kẹp',k*.44,-.55,.9)
    rod(jaw,'ffbe67',(0,0,0),(k*.05,0,.52),.23)
    loop(jaw,tilt,(1,0,0,0),(23,0,-k*43,0),(38,0,k*19,0),(60,0,0,0))
    loop(claw,tilt,(1,0,0,0),(21,-16,0,0),(39,65,-k*19,0),(68,0,0,0))
loop(crab,move,(1,-.62,.46,0),(24,-.87,.59,0),(38,.77,-.61,.05),(60,.75,-.35,0),(119,-.62,.46,0))
flash(rod(p,hot,(-1,.1,.07),(1.61,-1.73,.07),.079),4,27)
for t in (38,158,278):sparks(p,t,hot,(.76,-1.89,.83))
p,wind=stage('02   GIÓ LÀO',-3.35,4,2,12)
for j in range(8):
    bandit=joint(wind,'Cát xoay',0,0,.23+.30*j)
    r=.19+j*.128
    for i in range(11):
        a=i*2*pi/11
        if i in (4,9):continue
        box(bandit,[tan,'efab48','ffe099',clay][(i+j)%4],r*sin(a),r*cos(a),.12*sin(2*a),.58*r,.26,.21,(12,0,-math.degrees(a)))
    spin(bandit,3+j%4)
face(wind,-1.09,1.89,.34,hot)
loop(wind,move,(1,-.23,0,0),(30,.22,.25,.16),(72,-.19,0,.04),(120,-.23,0,0))
for i in range(13):
    grain=box(p,sun if i%3 else clay,0,0,1.46,.127,.31,.14,(12,18,8))
    f=22+i*2
    flash(grain,f,f+19)
    loop(grain,move,(f,0,-.62,0),(f+9,.29*sin(i),-1.58,-.28),(f+19,.93*cos(i),-2.48,-.99))
for j in sides:
    dart=cyl(p,ice,0,0,0,.102,.23,(90,0,0))
    flash(dart,70,106)
    loop(dart,move,(70,j*.42,-2.23,.48),(86,j*.65,-.98,1),(94,j*1.4,-.88,1.36),(106,j*2.32,.54,1.61))
p,lantern=stage('03   ĐÈN BẪY',3.35,4,2,-11)
for j in range(9):
    z=(j-4)*.178
    r=.93-.85*z*z
    cyl(lantern,'cf1546' if j%2 else 'fa3931',0,0,z,r,.182,n=12)
    for i in range(10):
        a=i*pi/5
        box(lantern,gold,r*sin(a),r*cos(a),z,.044,.047,.185)
for k in sides:
    band(lantern, .46,.813*k,brass)
    band(lantern,.35,.909*k,sun)
    ribbon=joint(lantern,'Tua rua',k*.26,0,-.85)
    for j in range(4):box(ribbon,gold if j==0 else red,k*.082*j,0,-.14-j*.17,.14,.13,.2)
    tilt(ribbon,*[(i*10+1,0,22*sin(i+k),0) for i in range(37)])
face(lantern,-.938,0,.37,sun)
loop(lantern,move,(1,0,.42,1.89),(29,-.45,.17,2.27),(64,.55,.42,2.01),(91,.14,.77,2.38),(120,0,.42,1.89))
for j in sides:
    x,y=j*1.01,-1.11
    trap=joint(p,'Đèn hẹn giờ',x,y,.15)
    cyl(trap,red,0,0,.07,.28,.3,n=8)
    cyl(trap,sun,0,0,.29,.14,.18)
    f=12 if j<0 else 30
    flash(trap,f,f+61)
    loop(trap,move,(f,-x,-y,1.26),(f+13,0,0,0))
    flash(arc(p,'#ff3c85',(x,y,.08),.88),f+9,f+62)
    flash(rod(p,sun,(x,y,.31),(.38,.43,1.52),.032),f+31,f+58)
    for t in (f+60,f+180,f+300):
        sparks(p,t,hot,(x,y,.15))
        wave(p,hot,t,(x,y,.11),1.02,360,10)

p,drum=stage('04   TRỐNG CHẦU',10,4,2,9)
cyl(drum,wine,0,0,1.18,.89,1.44)
for z in [.51,.71,1.64,1.86]:band(drum,.94,z,gold)
cyl(drum,'ffde97',0,0,1.94,.86,.07)
for i in range(12):
    a=i*pi/6
    box(drum,red,.89*cos(a),.89*sin(a),1.18,.096,.29,.89,(0,0,i*30))
    box(drum,white,.942*cos(a),.942*sin(a),1.76,.09,.09,.09)
face(drum,-.943,1.29,.31,sun)
for k in sides:
    box(drum,brown,k*.56,0,.23,.31,.71,.47)
    stick=joint(drum,'Dùi trống',k*1.17,0,1.94)
    rod(stick,tan,(0,0,0),(-k*.73,0,.87),.114)
    box(stick,red,-k*.73,0,.87,.21,.23,.27)
    tilt(stick,*[(i*6+1,0,k*(25 if i%2==(k+1)//2 else -43),0) for i in range(61)])
    cyl(drum,brass,k*1.25,.11,1.02,.42,.17,(90,0,0))
    cyl(drum,gold,k*1.25,-.01,1.02,.17,.15,(90,0,0))
for t in (0,120,240):
    for f in [8,20,32,88,100]:wave(p,sun if f<40 else hot,t+f,(0,0,.16),2.39,360,15)
healing(p)

p,basalt=stage('05   ĐÁ VEN ĐÊ',-9,-3,0,-22,1.16)
for k in sides:
    foot=joint(basalt,'Dậm',k*.46,0,0)
    box(foot,iron,0,-.06,.47,.74,.97,.9)
    box(foot,'354051',0,-.23,.19,.83,1.29,.33)
    if k==1:loop(foot,move,(1,0,0,0),(68,0,0,0),(85,0,-.27,.65),(93,0,0,0))
    box(basalt,'3b4753',k*1.17,0,1.33,.69,.88,1.16,(0,-k*11,0))
    cyl(basalt,moss,k*1.1,0,1.98,.51,.18,n=7)
    box(basalt,iron,k*1.29,-.23,.73,.73,.94,.56)
box(basalt,'44475f',0,0,1.62,1.8,1.39,1.69)
box(basalt,'657088',-.16,0,2.28,1.97,1.51,.49,(0,-6,0))
face(basalt,-.72,1.83,.46,mint)
box(basalt,mint,0,-.71,1.2,.42,.14,.42,(0,45,0))
for i in range(5):
    box(basalt,moss if i%2 else '95b042',i*.37-.84,0,2.51+.05*i,.41,1.55,.21+.08*sin(i))
sand=joint(p,'Cát lún')
swirl(sand,tan,13,.049)
spin(sand,-3)
loop(sand,grow,(1,.61),(40,1),(82,1),(102,.61))
healing(p)
for t in (93,213,333):
    wave(p,hot,t,(0,0,.12),2.63,360,14)
    sparks(p,t,sun,(.49,-.68,.16))

p,boat=stage('06   THÚNG BÃO TỐ',-.9,-3,0,17,1.34)
for j in range(8):
    band(boat,.87+j*.066,.43+j*.106,[brown,ink,brass,'302231'][j%4])
cyl(boat,'302231',0,0,.75,.84,.81,n=16,top=1.51)
arc(boat,tan,(0,0,1.25),1.34,360,.1)
arc(boat,'ffca72',(0,0,1.32),1.36,360,.09)
for i in range(24):
    a=i*pi/12
    rod(boat,brass,(.88*cos(a),.88*sin(a),.42),(1.37*cos(a),1.37*sin(a),1.26),.066)
    box(boat,white if i%3 else red,1.4*cos(a),1.4*sin(a),1.32,.11,.11,.12)
face(boat,-1.222,.94,.41,ice)
rod(boat,tan,(-1.12,0,1.37),(1.12,0,1.37),.16)
for k in sides:
    rod(boat,brown,(k*.59,-.2,1.39),(k*1.63,.73,1.98),.099)
    box(boat,tan,k*1.64,.74,1.98,.73,.33,.13,(0,-k*24,k*37))
    for i in range(4):
        box(boat,'207aa9',k*(.52-.077*i),0,1.5+.18*i,.46,.49,.22)
cyl(boat,teal,0,0,1.59,.46,.54,top=.74)
cyl(boat,ice,0,0,2,.26,.38,top=.19)
loop(boat,tilt,(1,0,0,0),(44,0,0,720),(57,-11,0,720),(70,8,0,720),(92,0,0,720),(120,0,0,720))
loop(boat,move,(1,0,0,0),(42,0,0,.21),(64,0,.25,.03),(78,0,0,0),(98,0,0,.46),(108,0,0,0))
foam=joint(p,'Hút vào tâm')
swirl(foam,ice,16,.11)
spin(foam,-9)
flash(foam,2,46)
for i in range(6):
    a=i*pi/3
    orb=cyl(p,ice,0,0,.18,.104,.16,n=7)
    loop(orb,move,*[(j*4+1,(2.72-j*.15)*sin(a+j*.42),(2.72-j*.15)*cos(a+j*.42),j*.04) for j in range(11)])
    flash(orb,2,43)
for i in [-1,0,1]:
    holder=joint(p,'Hướng lưới')
    holder.rotation_euler.z=rad(i*41)
    flash(box(holder,hot,0,-1.78,.055,.064,1.95,.055),43,63)
    net=joint(holder,'Chài',0,-.78,1.45)
    for j in range(5):
        x=.16*(j-2)
        rod(net,white,(x,-.36,0),(x,.36,0),.029)
        rod(net,white,(-.32,x,0),(.32,x,0),.029)
    for k in sides:
        for l in sides:box(net,gold,k*.32,l*.36,0,.109,.109,.109)
    flash(net,62,91)
    loop(net,move,(62,0,0,0),(72,0,-.99,.4),(82,0,-1.48,-1.36))
    loop(net,tilt,(62,60,0,-55),(82,0,0,0))
for t in [97,217,337]:
    wave(p,ice,t,(0,0,.3),2.73,360,15)
    wave(p,'#287fff',t+4,(0,0,.17),2.55,360,15)
    sparks(p,t+2,ice,(0,-.98,.2),10)

p,spirit=stage('07   HỒN BIỂN',8.46,-3,0,-10,1.5)
# Tide and storm share a silhouette, with two elemental crests.
deep='123966'
sea='169eaa'
coral='f45644'
base=joint(p,'Xoáy chân')
swirl(base,'3183aa',13,.044)
spin(base,3)
for j in range(6):
    cyl(spirit,[blue,sea,deep][j%3],.13*sin(j*1.46),0,.35+j*.2,.37+j*.075,.24,n=9,top=1.22)
box(spirit,deep,0,0,1.64,1.73,1.18,1.01)
box(spirit,sea,0,0,2.39,1.64,1.24,1.1)
box(spirit,'0c2145',0,-.56,2.36,1.38,.27,.68)
for k in sides:
    box(spirit,gold,k*.47,-.69,2.71,.95,.24,.134,(0,-k*23,0))
    rod(spirit,teal,(k*.59,-.38,2.45),(k*1.19,-.15,2.89),.28)
    rod(spirit,coral,(k*.61,.11,2.79),(k*1.02,.08,3.34),.165)
    rod(spirit,coral,(k*1.02,.08,3.28),(k*.97,.06,3.68),.145)
    rod(spirit,coral,(k*.93,.08,3.18),(k*1.31,.08,3.42),.127)
    box(spirit,gold,k*.86,.05,2.97,.24,.27,.16,(0,k*24,0))
    for j in range(3):
        box(spirit,['9af2ea','4dc8cd','278bad'][j],k*(.2+j*.18),-.67,1.86+j*.08,.225,.28,.89-j*.11,(12,-k*15,0))
    arm=joint(spirit,'Tay sóng',k*.94,0,1.92)
    box(arm,sea,k*.29,0,-.31,.59,.71,.89,(0,-k*28,0))
    box(arm,deep,k*.57,-.22,-.79,.73,.83,.72)
    box(arm,brass,k*.52,-.14,-.48,.84,.87,.17)
    for j in range(3):box(arm,teal,k*(.34+.21*j),-.63,-.82,.19,.23,.47)
    tilt(arm,*[(f,-a,0,k*side) for f,a,side in [(1,0,0),(16,93,12),(34,0,0),(63,100,19),(81,0,0),(113,73,10),(157,0,0),(178,144,37),(196,20,0),(221,88,19),(239,2,4),(262,112,20),(284,0,0),(320,116,28),(344,0,0),(361,0,0)]])
for j in range(5):
    box(spirit,brass,(j-2)*.31,-.42,2.97,.29,.38,.64-.15*abs(j-2),(0,(j-2)*12,0))
for c,isStorm in [(ice,False),(hot,True)]:
    g=joint(spirit,'Bão cát' if isStorm else 'Triều cường')
    for k in sides:
        box(g,c,k*.35,-.718,2.39,.41,.08,.113,(0,-k*18,0))
        for j in range(3):
            box(g,c,k*(1+.16*j),.12,2.14+.18*j,.25,.41,.49,(0,k*38,0))
    box(g,c,0,-.66,2.99,.27,.15,.27,(0,45,0))
    box(g,c,0,-.86,1.41,.32,.18,.32,(0,45,0))
    if isStorm:
        pulse(g,177,360)
    else:grow(g,(1,1),(176,1),(180,0),(357,0),(361,1))
move(spirit,*[(1+10*i,0,0,.096*sin(i*pi/2)) for i in range(37)])
# Open lanes in each foaming wall.
for f,axis,gap in [(18,0,-1),(49,90,1)]:
    line=joint(p,'Sóng chừa khe')
    line.rotation_euler.z=rad(axis+10)
    for i in range(-5,6):
        if abs(i-gap)<=1:continue
        x=i*.39
        h=.48+.18*cos(i*1.57)
        box(line,blue,x,0,h*.45,.41,.38,h)
        box(line,teal,x,-.13,h,.41,.26,.23)
        box(line,ice,x,-.27,h+.11,.39,.22,.12)
    move(line,(f,0,1.78,0),(f+26,0,-1.76,0)) if axis==0 else move(line,(f,-1.78,0,0),(f+26,1.78,0,0))
    pulse(line,f,f+26)
for i in range(4):
    a=.77+i*pi/2
    x,y=2.12*cos(a),2.12*sin(a)
    rock=joint(p,'Đá ngầm',x,y,0)
    for j in range(3):
        cyl(rock,['2f485e','46576b','7394a1'][j],.16*j,0,.42-.08*j,.33-.035*j,1.04-.16*j,n=6,top=.65)
    t=72+i*5
    pulse(arc(p,ice,(x,y,.044),.53),t-12,t)
    pulse(rock,t,189+i*2)
    tilt(rock,(177,0,0,0),(194,44,29*i,0))
    sparks(p,178+i*2,hot,(x,y,.35))
for k,source in [(-1,crab),(1,lantern)]:
    summon=joint(p,'Gọi đàn ven bờ',k*2.41,0,0)
    def replica(src,dest):
        for bit in src.children:
            cp=bit.copy()
            cp.animation_data_clear()
            col.objects.link(cp)
            cp.parent=dest
            replica(bit,cp)
    replica(source,summon)
    pulse(summon,110,158,.38 if k<0 else .51)
    wave(p,ice,107,(k*2.31,0,.04),.58)
    move(summon,(109,0,0,0),(127,-k*.32,-.64,.96 if k>0 else 0),(153,-k*.55,-1.15,.87 if k>0 else 0))
storm=joint(p,'Gió cát')
swirl(storm,'e57029',14,.11)
spin(storm,-6)
pulse(storm,178,360)
pulse(arc(p,hot,(0,0,.052),2.86),179,360)
light=bpy.data.lights.new('Ánh bão','POINT')
light.color=(1,.15,.025)
light.shadow_soft_size=1.1
obj('Bão đỏ',light,p,(0,-1.67,2.71))
for f,e in [(1,0),(173,0),(184,1280),(198,550),(338,650),(360,0)]:
    light.energy=e
    light.keyframe_insert(data_path='energy',frame=f)
for i in range(7):
    a=i*2.38
    x,y=2.26*cos(a),2.26*sin(a)
    t=203+i*7
    pulse(arc(p,hot,(x,y,.066),.48),t-16,t+4)
    bolt=joint(p,'Sét',x,y,0)
    pts=[(0,0,.05),(.29,0,1.01),(-.17,0,.93),(.26,0,1.89),(-.08,0,2.53)]
    for j in range(4):rod(bolt,sun,pts[j],pts[j+1],.11)
    pulse(bolt,t,t+10)
    sparks(p,t,hot,(x,y,.08),6)
for t in [280,333]:
    wave(p,sun,t,(0,0,.15),2.77,360,16)
    for i in range(8):
        a=i*pi/4
        g=joint(p,'Xoáy bão',0,0,.47)
        cyl(g,hot,0,0,0,.151,.25,n=8)
        box(g,sun,0,0,.14,.14,.14,.09)
        pulse(g,t-23,t+21)
        move(g,(t-23,2.54*cos(a+.64),2.54*sin(a+.64),0),(t,.71*cos(a),.71*sin(a),.21),(t+19,2.8*cos(a),2.8*sin(a),0))
col=s.collection
for i,(direction,power,color) in enumerate([((.55,1,-1.45),2.45,(1,.84,.67)),((-.8,.3,-.4),1.25,(.61,.78,1)),((0,-1,-.38),2.5,(.97,.73,.63))]):
    light=bpy.data.lights.new('Đèn phố','SUN')
    light.energy=power
    light.color=color
    light.angle=.18
    light.use_shadow=i==0
    obj('Đèn phố',light).rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
cam=obj('Góc xem',bpy.data.cameras.new('Đội hình'),None,(0,-35,23))
cam.rotation_euler=(Vector((0,0,4.12))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=29.6
s.camera=cam
for f,title in [(1,'Xoáy hút'),(18,'Sóng dọc'),(38,'Kẹp lướt'),(49,'Sóng ngang'),(63,'Bắn lưới'),(85,'Đá ngầm'),(98,'Tạt sóng'),(110,'Viện binh'),(180,'50% • Bão cát'),(203,'Mưa sét'),(280,'Tám hướng'),(333,'Xung kích')]:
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
s.frame_set(81)
s.render.filepath=str(out/'MienTrung.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MienTrung.blend'))
bpy.ops.render.render(write_still=True)
s.render.resolution_percentage=52
for frame in (81,123,218,294):
    s.frame_set(frame)
    s.render.filepath=str(out/f'MT-{frame}.png')
    bpy.ops.render.render(write_still=True)
