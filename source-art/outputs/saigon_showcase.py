"""Blender 5.3 background build: seven animated Saigon dungeon enemies."""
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
    if y>0:z+=2.37
    base=joint(None,name,x,y,z)
    base.scale=(size,)*3
    for h,r,c in [(-.26,3.06,'131a30'),(-.135,3,'354262'),(-.07,2.95,'252e47')]:
        cyl(base,c,0,0,h,r,.12,n=32)
    for i in [-1,1]:
        for j in range(3):
            box(base,'526179',i*2.29,j*.51-.54,0,.7,.21,.014)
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
# 01
p,dog=stage('01   CHÓ CỎ',-10,4,2,-27)
box(dog,tan,0,.15,.94,1,1.66,.9)
box(dog,'f2b64f',0,.2,1.31,1.05,1.52,.26)
box(dog,white,0,-.48,.88,.77,.5,.72)
box(dog,red,0,-.58,1.24,1.24,.48,.32)
box(dog,red,0,-.88,1.04,.48,.1,.48,(0,45,0))
for k in sides:
    box(dog,red,k*.58,-.44,1.12,.14,.81,.31,(-18,0,0))
    box(dog,'ff6045',k*.69,.04,1.31,.23,.54,.18,(28,0,k*25))
head=joint(dog,'Đầu',0,-.59,1.46)
box(head,'eda83f',0,-.2,.41,1.4,1.07,1.03)
box(head,white,0,-.9,.18,.79,.45,.34)
box(head,ink,0,-1.16,.32,.35,.2,.23)
eyes(head,-.761,.47,.4)
jaw=joint(head,'Hàm cắn',0,-.58,.04)
box(jaw,brown,0,-.29,-.035,.69,.6,.14)
box(jaw,pink,0,-.49,.01,.45,.37,.11)
for k in sides:
    box(head,brown,k*.48,-.13,1.03,.41,.46,.52,(0,k*17,0))
    box(head,'ffb07b',k*.48,-.37,1.04,.23,.055,.31,(0,k*17,0))
    for j in sides:
        leg=joint(dog,'Chân',k*.36,.15+j*.59,.78)
        box(leg,tan,0,0,-.27,.32,.35,.65)
        box(leg,white,0,-.07,-.65,.36,.46,.25)
        tilt(leg,*[(i*6+1,k*j*22*sin(i*pi/2),0,0) for i in range(61)])
tail=joint(dog,'Đuôi',0,.88,1.16)
rod(tail,tan,(0,0,0),(0,.59,.58),.26)
rod(tail,white,(0,.59,.58),(0,.36,.9),.25)
tilt(tail,*[(i*5+1,0,31*sin(i*1.4),0) for i in range(73)])
cycle(head,tilt,[(1,0,0,0),(20,-24,0,8),(30,18,0,0),(44,0,0,0),(64,-24,0,0),(76,10,0,0),(99,0,0,0)])
cycle(jaw,tilt,[(1,0,0,0),(23,0,0,0),(28,38,0,0),(42,0,0,0),(57,35,0,0),(69,0,0,0)])
cycle(dog,move,[(1,0,.28,0),(48,0,.58,0),(61,0,-.47,.38),(70,0,-.75,0),(100,0,.28,0)])
for t in [28,148,268]:
    for i in range(3):wave(p,sun,t+i*4,(0,-1.1,1.56),1.38,102,12)
    sparks(p,t+40,hot,(0,-2.28,1.46),5)
# 02
p,bike=stage('02   NINJA LEAD',-3.35,4,2,26)
for j in sides:
    tire=wheel(bike,0,j*.89,.43)
    tilt(tire,(1,0,0,0),(361,2160,0,0))
box(bike,teal,0,.22,.51,.91,1.88,.3)
box(bike,'50dbcc',0,.74,.85,1.03,.95,.67)
box(bike,ink,0,.65,1.2,1.02,1.02,.18)
box(bike,teal,0,-.77,1,.94,.35,1.34,(12,0,0))
box(bike,'88e8d5',0,-1,.86,.61,.85,.19)
box(bike,iron,0,-.85,1.67,1.64,.17,.15)
cyl(bike,sun,0,-1.04,1.61,.23,.27,(90,0,0))
rider=joint(bike,'Tay lái',0,.23,1.21)
box(rider,'d53872',0,0,.58,.93,.74,1.03)
box(rider,pink,0,-.07,1.48,1.28,1.13,1.17)
box(rider,'ffabd1',0,-.08,2.04,1.04,.98,.25)
box(rider,skin,0,-.65,1.48,1.08,.12,.72)
box(rider,white,0,-.76,1.27,.95,.21,.41)
box(rider,ink,0,-.74,1.64,1.24,.16,.36)
for k in sides:
    box(rider,ice,k*.32,-.83,1.69,.22,.035,.05,(0,-25,0))
    rod(rider,pink,(k*.43,0,.8),(k*.72,-1.03,.48),.28)
    box(rider,blue,k*.39,-.42,-.23,.32,.46,.83)
    for i in range(5):
        box(rider,white,k*.65,(i%2)*.37-.38,1.06+.21*i,.05,.17,.15,(40,0,0))
        box(rider,gold,k*.53,-.66,1.08+.21*i,.13,.06,.13,(0,45,0))
for k in sides:
    for i in range(3):
        box(rider,'ffdb99',k*.51,-.44-i*.21,.68-i*.055,.11,.11,.11)
    box(bike,silver,k*.73,-.91,1.81,.05,.05,.29)
    box(bike,ink,k*.73,-.91,1.98,.25,.1,.16)
signal=box(bike,hot,-.49,-1.03,1.36,.23,.15,.21)
cycle(signal,grow,[(1,.1),(12,1.5),(18,.1),(24,1.6),(30,.1),(39,1.6),(44,.1)])
cycle(bike,tilt,[(1,0,0,0),(32,0,-10,-25),(49,0,12,32),(83,0,0,8),(113,0,0,0)])
cycle(bike,move,[(1,0,.2,0),(34,-.51,.11,0),(55,.8,-.5,0),(110,0,.2,0)])
basket=joint(p,'Giỏ chợ')
cyl(basket,red,0,0,0,.32,.5,n=8,top=1.32)
for k in sides:
    rod(basket,gold,(k*.32,0,.21),(0,0,.63),.055)
    box(basket,lime,k*.14,0,.25,.22,.32,.25)
cycle(basket,grow,[(1,0),(39,0),(45,1),(76,1),(79,0)])
cycle(basket,move,[(39,.42,-.2,1.87),(56,1,-1.19,3.4),(76,1.24,-2,.27)])
cycle(basket,tilt,[(39,0,0,0),(76,0,0,345)])
for t in [75,195,315]:sparks(p,t,hot,(1.24,-2,.07))
# 03
p,rat=stage('03   CHUỘT CỐNG',3.35,4,2,-29)
grey='69627a'
box(rat,grey,0,.22,.86,1.45,1.72,1.31)
box(rat,'93869a',0,-.62,1.39,1.38,1.07,1.14)
box(rat,'b6a8ae',0,-1.22,1.21,.77,.61,.55)
box(rat,pink,0,-1.54,1.36,.36,.2,.19)
eyes(rat,-1.175,1.56,.43)
for k in sides:
    box(rat,pink,k*.46,-.27,.15,.51,.94,.28)
    cyl(rat,grey,k*.6,-.52,1.95,.42,.28,(90,0,0))
    cyl(rat,pink,k*.6,-.69,1.95,.3,.11,(90,0,0))
    for i in [-1,1]:
        rod(rat,white,(k*.28,-1.47,1.16),(k*.97,-1.44,1.12+i*.14),.028)
rod(rat,pink,(0,.8,.6),(-.8,1.78,.15),.13)
rod(rat,pink,(-.8,1.78,.15),(-1.61,1.16,.13),.1)
box(rat,white,0,-1.59,.99,1.51,.09,.09)
for i in range(5):box(rat,white,-.51+i*.23,-1.59,.99,.067,.1,.37,(0,-27,0))
box(rat,white,.77,-1.59,.99,.29,.18,.29,(0,45,0))
shield=joint(rat,'Khiên nắp chai',.81,-.75,.83)
cyl(shield,silver,0,0,0,.72,.23,(90,0,0),16)
cyl(shield,red,0,-.14,0,.57,.07,(90,0,0))
for i in range(16):
    a=i*pi/8
    box(shield,white,.68*sin(a),0,.68*cos(a),.11,.28,.12)
for a in (0,60,120):box(shield,gold,0,-.19,0,.13,.05,.77,(0,a,0))
cycle(shield,move,[(1,0,0,0),(24,-.66,-.98,.22),(44,-.66,-.98,.22),(65,.15,0,0),(111,0,0,0)])
cycle(rat,move,[(1,0,0,0),(26,0,-.42,0),(58,-.41,.91,.28),(68,-.57,.9,0),(108,0,0,0)])
for i in range(6):
    a=i*pi/3
    puddle=cyl(p,'81c42d',.47*sin(a),-1.42+.42*cos(a),.033+i*.01,.56,.034)
    bubble=cyl(p,lime,.54*sin(a),-1.42+.46*cos(a),.135,.11,.19)
    cycle(puddle,grow,[(1,0),(49,0),(68,1),(93,1),(116,0)])
    cycle(bubble,grow,[(1,0),(57+i*3,0),(69+i*3,1),(85+i*3,0)])
    cycle(bubble,move,[(57,0,0,0),(88,0,0,.67)])
# 04
p,roach=stage('04   GIÁN BAY ĐÊM',10,4,2,22)
shell=joint(roach,'Giáp cánh',0,0,1.52)
box(shell,brown,0,.12,0,.93,1.76,.78)
for i in range(4):box(shell,'a15830',0,.04+.28*i,.27,.98-i*.06,.19,.29)
box(shell,'472337',0,-.74,.12,1,.74,.79)
eyes(shell,-1.14,.19,.31,hot)
for k in sides:
    rod(shell,tan,(k*.21,-.93,.45),(k*.38,-1.24,1.06),.07)
    rod(shell,tan,(k*.38,-1.24,1.06),(k*.93,-1.23,1.26),.057)
    for i in range(3):
        rod(shell,brown,(k*.33,-.49+i*.47,-.13),(k*.92,-.72+i*.59,-.61),.106)
    wing=joint(shell,'Cánh',k*.33,-.42,.3)
    for i in range(6):
        box(wing,['ea9a45','ffd698'][i%2],k*(.16+i*.27),.25+i*.136,0,.29,.89-abs(i-3)*.16,.063)
    rod(wing,brown,(0,-.07,.01),(k*1.6,.78,.01),.083)
    tilt(wing,*[(1+3*i,0,k*(-14+34*(-1)**i),0) for i in range(121)])
cycle(roach,move,[(1,-.3,.3,0),(16,.91,.15,.38),(30,-.94,-.28,-.23),(46,.67,-.79,.05),(61,0,0,.56),(96,0,0,.51),(120,-.3,.3,0)])
cycle(roach,tilt,[(1,0,0,0),(16,0,0,24),(30,0,0,-29),(46,0,0,27),(61,0,0,0)])
for t in (57,177,297):
    for i in range(3):wave(p,ice,t+9*i,(0,0,.15+i*.33),2.13)
    for k in sides:
        arrow=joint(p,'Kích động',k*1.23,-.8,.51)
        for j in sides:rod(arrow,ice,(j*.2,0,0),(0,0,.24),.09)
        pulse(arrow,t,t+37)
        move(arrow,(t,0,0,0),(t+37,0,0,1.62))
# 05
p,binbody=stage('05   THÙNG RÁC',-9,-3,0,-22,1.16)
green='187452'
box(binbody,green,0,0,1.31,1.62,1.37,1.94)
box(binbody,ink,0,0,2.29,1.74,1.46,.11)
box(binbody,'3eac58',0,0,2.15,1.87,1.55,.21)
lid=joint(binbody,'Nắp nuốt',0,.71,2.34)
box(lid,green,0,-.76,.17,1.96,1.69,.27)
box(lid,'72b438',0,-.74,.32,1.61,1.27,.09)
box(lid,ink,0,-1.47,.35,.52,.22,.17)
for k in sides:
    wheel(binbody,k*.81,.28,.4)
    box(binbody,'439e55',k*.53,-.48,.24,.45,.68,.41)
    box(binbody,sun,k*.41,-.71,1.71,.45,.09,.15,(0,-k*22,0))
    for i in range(3):
        cyl(lid,white,k*(.14+i*.29),-1.43,-.11,.02,.41,n=5,top=6)
        cyl(binbody,white,k*(.14+i*.29),-.61,2.39,.12,.3,n=5,top=.12)
for a in (0,120,240):
    box(binbody,'aadb6d',.26*sin(rad(a)),-.714,1+.26*cos(rad(a)),.35,.05,.11,(0,a,0))
cycle(lid,tilt,[(1,0,0,0),(23,-68,0,0),(43,-82,0,0),(49,0,0,0),(64,-46,0,0),(89,-57,0,0),(98,0,0,0)])
cycle(binbody,move,[(1,0,0,0),(36,0,.28,0),(49,0,-.53,0),(71,0,0,0)])
for i in range(7):
    a=(i-3)*.29
    trash=joint(p,'Phun rác',0,-.76,2.44)
    box(trash,[gold,red,white,teal][i%4],0,0,0,.19,.31,.22)
    cycle(trash,grow,[(1,0),(67+i,0),(70+i,1),(104,1),(116,0)])
    cycle(trash,move,[(67+i,0,0,0),(78+i,sin(a),-.77*cos(a),.32),(94+i,1.94*sin(a),-1.87*cos(a),-2.29)])
    cycle(trash,tilt,[(68,0,0,0),(97,352,90,i*79)])
for t in (47,167,287):wave(p,hot,t,(0,-.3,.11),2,110)
# 06
p,cart=stage('06   HỦ TIẾU GÕ',-.9,-3,0,26,1.34)
for k in sides:
    for j in sides:wheel(cart,k*.95,j*.52,.34)
box(cart,iron,0,0,1.05,2.14,1.41,1.03)
box(cart,silver,0,0,1.49,2.32,1.56,.18)
box(cart,red,0,0,1.26,2.19,1.44,.1)
box(cart,ink,0,-.72,.91,1.06,.08,.53)
box(cart,hot,0,-.771,.81,.32,.04,.081)
box(cart,ice,1.12,.51,.92,.24,.45,.45)
box(cart,ice,0,.74,.91,.6,.12,.47)
for k in sides:
    box(cart,hot,k*.32,-.778,1.03,.29,.045,.096,(0,-k*24,0))
    for j in sides:box(cart,silver,k*.89-.18,j*.54,2.15,.07,.07,1.33)
    arm=joint(cart,'Muôi gõ',k*1.04,-.18,1.22)
    rod(arm,silver,(0,0,0),(k*.52,0,.29),.14)
    rod(arm,iron,(k*.52,0,.29),(k*.64,0,1.19),.115)
    cyl(arm,silver,k*.64,0,1.24,.27,.34,(0,k*16,0))
    cyl(arm,ink,k*.64,0,1.42,.212,.02,(0,k*16,0))
    for_times=[(1,0,0,0)]
    for t in range(16,360,120):
        for i in range(3):
            if i==2 or k==2*i-1:
                for_times.extend([(t+6*i-4,0,k*16,0),(t+6*i,0,-k*21,0),(t+6*i+3,0,0,0)])
                sparks(p,t+6*i,sun,(k*1.21,-.25,2.58),4)
    tilt(arm,*for_times)
box(cart,iron,-.18,0,2.83,2.12,1.42,.17)
box(cart,sun,-.18,-.59,2.69,1.81,.11,.1)
box(cart,silver,-.18,0,2.09,1.85,1.13,.09)
for i,c in enumerate([lime,gold,pink,red,white,tan]):
    x=-.77+i%3*.54
    z=1.7+.54*(i//3)
    cyl(cart,white,x,-.28,z,.17,.18,top=1.42)
    for j in range(3):cyl(cart,c,x,-.28,z+.13+j*.055,.204-j*.033,.06,n=8)
cyl(cart,silver,.91,.15,1.99,.38,.87)
cyl(cart,sun,.91,.15,2.43,.32,.045)
for i in range(6):
    steam=joint(cart,'Hơi nước',.91,.15,2.44)
    box(steam,'c4d4df',0,0,0,.15,.15,.19,(18,24,25))
    cycle(steam,move,[(1+i*4,0,0,0),(35+i*4,sin(i)*.25,.15,1.27)],60)
    cycle(steam,grow,[(1+i*4,0),(17+i*4,1.14),(35+i*4,0)],60)
for t in [28,148,268]:
    wave(p,sun,t,(0,0,.12),2.67)
    wave(p,hot,t+4,(0,0,.09),2.52)
    for i in range(5):
        a=(i-2)*.47
        x,y=2.28*sin(a),-2.25*cos(a)
        ball=joint(p,'Bò viên',x,y,.22)
        cyl(ball,brown,0,0,0,.19,.31,n=8)
        cyl(ball,tan,0,0,.165,.141,.087,n=8)
        f=t+56+i*2
        pulse(ball,f,f+21)
        move(ball,(f,.91-x,.15-y,2.24),(f+9,.41-x*.5,-y*.5,3.11),(f+19,0,0,0))
        pulse(arc(p,hot,(x,y,.05),.32),f,f+24)
        sparks(p,f+21,hot,(x,y,.16),5)
for i in range(13):
    a=(i%5-2)*.25
    drop=joint(cart,'Nước lèo',.91,.15,2.5)
    cyl(drop,'#ff9a35',0,0,0,.11,.24,(42,0,0))
    f=44+i
    cycle(drop,move,[(f,0,0,0),(f+8,-.36,-1.11,.29),(f+17,1.9*sin(a)-.91,-2.51*cos(a),-2.4)])
    cycle(drop,grow,[(f,0),(f+4,1),(f+16,1),(f+18,0)])
    pool=cyl(p,'#eb5411',1.9*sin(a),-2.26*cos(a),.042+.002*i,.31,.024)
    cycle(pool,grow,[(1,0),(f+16,0),(f+19,1),(84,1),(96,0)])
for k in sides:
    box(cart,'#ffb240',k*.82-.18,-.63,2.35,.077,.085,.53)
cycle(cart,tilt,[(1,0,0,0),(28,0,0,0),(33,4,0,0),(44,0,0,0),(64,-4,0,-8),(78,0,0,0)])
# 07
p,truck=stage('07   BA GÁC ĐỘ',8.5,-3,0,-35,1.58)
tires=[wheel(truck,0,-1.38,.47)]
box(truck,iron,0,0,.61,1.96,2.56,.2)
box(truck,blue,0,.73,.97,2.11,1.69,.65)
box(truck,ink,0,-.49,.97,.97,.7,.34)
box(truck,red,0,-1.41,.97,.72,1,.19)
box(truck,red,0,-1.45,1.28,.73,.41,.51)
box(truck,sun,0,-1.68,1.32,.55,.08,.31)
box(truck,ink,0,-1.33,1.6,1.62,.13,.11)
box(truck,blue,0,-.31,2.72,2.12,1.68,.16)
driver=joint(truck,'Ông trùm',0,-.5,1.05)
box(driver,white,0,0,.43,1.13,.69,.82)
box(driver,skin,0,-.15,1.09,1.05,.84,.82)
box(driver,ink,0,-.14,1.47,1.12,.89,.23)
box(driver,brown,0,-.59,.9,.41,.08,.12)
box(driver,gold,0,-.38,.5,.27,.1,.27,(0,45,0))
for k in sides:
    box(driver,ink,k*.27,-.61,1.21,.54,.14,.27)
    box(driver,silver,k*.33,-.69,1.25,.13,.03,.047,(0,28,0))
    rod(driver,skin,(k*.54,0,.62),(k*.72,-.77,.55),.34)
    rod(driver,gold,(k*.47,-.35,.74),(0,-.38,.48),.069)
    box(driver,'536137',k*.48,-.34,.112,.42,.77,.41)
    box(driver,skin,k*.55,-.63,-.15,.33,.37,.48)
    box(driver,ink,k*.55,-.69,-.37,.42,.51,.11)
    tires.append(wheel(truck,k*1.07,.91,.43))
    box(truck,iron,k*.94,.04,1.86,.11,.1,1.69)
    for i in range(4):box(truck,silver,k*1.064,.14+.43*i,.98,.06,.09,.54)
    cyl(truck,iron,k*1.01,1.41,1.54,.13,1.1,(-24,0,0))
    cyl(truck,silver,k*1.01,1.61,2,.16,.14,(-24,0,0))
    lamp=cyl(truck,hot,k*.81,-.73,2.89,.16,.22)
    grow(lamp,(1,.63),(179,.63),*[(180+i*5,1.17 if i%2==(k+1)//2 else .58) for i in range(37)])
    cyl(truck,silver,k*.27,-.61,2.99,.12,.54,(90,0,0),top=2)
    cyl(truck,ink,k*.27,-.891,2.99,.19,.03,(90,0,0))
    cyl(truck,gold,k*.27,-.92,2.99,.072,.05,(90,0,0))
    for i in range(8):
        puff=joint(truck,'Khói quá tải',k*1.01,1.62,2.1)
        box(puff,'454358',0,0,0,.36,.35,.39,(i*11,24,34))
        f=178+i*3
        move(puff,(f,0,0,0),(f+25,k*.53,.28,.81))
        grow(puff,(1,0),(f,0),(f+10,1.42),(f+25,0))
def gas(parent,x,y,z):
    g=joint(parent,'Bình đỏ',x,y,z)
    cyl(g,red,0,0,0,.255,.79)
    cyl(g,'fc5335',0,0,.415,.25,.17,top=.6)
    cyl(g,wine,0,0,-.38,.265,.078)
    cyl(g,iron,0,0,.55,.084,.14)
    cyl(g,red,0,0,.64,.16,.076)
    box(g,white,0,-.255,.07,.19,.028,.17,(0,45,0))
    return g
for i in range(3):
    for j in range(2):gas(truck,(i-1)*.61,.48+.61*j,1.66)
for w in tires:tilt(w,(1,0,0,0),(30,0,0,0),(58,366,0,0),(180,540,0,0),(360,1620,0,0))
for f in (1,180,266):
    dur=1 if f==1 else .68
    def stamp(t):return f+round(t*dur)
    for k in sides:
        lane=box(p,hot,k*.85,-1.08,.045,.052,2.56,.044)
        pulse(lane,f,stamp(29))
        skid=arc(p,ink,(0,.68,.028),1.8+k*.41,84,.079)
        pulse(skid,stamp(32),stamp(93))
    for i in range(3):
        a=(i-1)*.67
        x,y=2.15*sin(a),-2.17*cos(a)
        t=stamp(53+i*7)
        can=gas(p,x,y,.28)
        pulse(can,t,t+27)
        rotor=joint(can,"Lăn")
        for bit in can.children:
            if bit!=rotor:bit.parent=rotor
        tilt(rotor,(t+11,0,0,0),(t+23,0,0,289))
        move(can,(t,-x,.8-y,1.44),(t+10,-x*.32,-y*.45,.22),(t+22,0,0,0))
        tilt(can,(t,0,0,0),(t+11,0,90,0),(t+23,0,90,(i-1)*32))
        pulse(arc(p,hot,(x,y,.04),.43),t,t+27)
        sparks(p,t+25,hot,(x,y,.27))
        wave(p,sun,t+25,(x,y,.11),.61,360,9)
move(truck,(1,0,0,0),(26,0,.58,0),(39,-.58,-.64,0),(56,.79,-.38,0),(79,0,0,0),(179,0,0,0),(196,0,.51,0),(205,-.55,-.69,0),(217,.78,-.46,0),(239,0,0,0),(283,0,.51,0),(292,-.55,-.69,0),(303,.78,-.46,0),(326,0,0,0))
tilt(truck,(1,0,0,0),(26,0,0,-16),(43,0,0,64),(65,0,0,38),(88,0,0,0),(180,0,0,0),(197,0,0,-14),(211,0,0,72),(236,0,0,0),(283,0,0,-16),(296,0,0,73),(329,0,0,0))
tilt(driver,*[(f,0,lean,0) for f,lean in [(1,0),(26,8),(43,-16),(78,0),(196,10),(211,-16),(234,0),(284,9),(296,-14),(325,0)]])
for t in [182,254,330]:
    wave(p,hot,t,(0,0,.19),2.62)
    wave(p,sun,t+6,(0,0,.26),2.54)
for k,source in [(-1,dog),(1,rat)]:
    summon=joint(p,'Gọi lính',k*1.98,.98,0)
    mapping={source:summon}
    def copy_parts(parent):
        for o in parent.children:
            clone=o.copy()
            col.objects.link(clone)
            clone.parent=mapping[parent]
            mapping[o]=clone
            copy_parts(o)
    copy_parts(source)
    grow(summon,(1,0),(109,0),(122,.47),(157,.47),(173,0))
    move(summon,(110,0,0,0),(160,-k*.45,-2.26,0))
    wave(p,ice,108,(k*1.98,.98,.04),.71)
col=s.collection
for i,(direction,power,color) in enumerate([((.55,1,-1.45),2.45,(1,.84,.67)),((-.8,.3,-.4),1.25,(.61,.78,1)),((0,-1,-.38),2.5,(.97,.73,.63))]):
    light=bpy.data.lights.new('Đèn phố','SUN')
    light.energy=power
    light.color=color
    light.angle=.18
    light.use_shadow=i==0
    obj('Đèn phố',light).rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
cam=obj('Góc xem',bpy.data.cameras.new('Đội hình'),None,(0,-35,23))
cam.rotation_euler=(Vector((0,0,3.49))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=29.6
s.camera=cam
for f,title in [(1,'Báo chiêu'),(28,'Sủa • Gõ nhịp'),(48,'Bẻ lái • Drift'),(65,'Cắn • Nước lèo'),(86,'Bò viên • Bình gas'),(112,'Viện binh'),(180,'Pha 2 • Quá tải'),(211,'Drift nối bình gas'),(254,'Loa chấn động'),(296,'Cua gấp')]:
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
s.frame_set(58)
s.render.filepath=str(out/'SaiGon.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'SaiGon.blend'))
bpy.ops.render.render(write_still=True)
s.render.resolution_percentage=52
for frame in (31,126,202,234):
    s.frame_set(frame)
    s.render.filepath=str(out/f'SG-{frame}.png')
    bpy.ops.render.render(write_still=True)
