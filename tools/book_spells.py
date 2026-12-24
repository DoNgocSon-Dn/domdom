"""Run inside Blender. Create a separate, non-destructive preview of the four spell books."""
import bpy, json, math
from pathlib import Path
from math import sin, cos, pi, tau
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
data = json.loads((root/'js/keeper-mesh.js').read_text('utf8').split('window.keeperMesh=')[1].strip().rstrip(';'))
scene = bpy.data.scenes.new("Tứ Thư Phép")
scene.render.fps = 30
scene.frame_start, scene.frame_end = 1, 80
scene.render.resolution_x, scene.render.resolution_y = 1600, 1000
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = bpy.context.scene.view_settings.view_transform
world = bpy.data.worlds.new("Đêm sao")
scene.world = world
world.color = (.004,.008,.024)
mats = {}
def rgb(hex):
    return tuple((int(hex[i:i+2],16)/255)**2.2 for i in (1,3,5))
def mat(c, strength=.25):
    key = c,strength
    if key not in mats:
        m=bpy.data.materials.new("Mực "+c)
        m.diffuse_color=(*rgb(c),1)
        m.use_nodes=True
        bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        bs.inputs['Base Color'].default_value=m.diffuse_color
        bs.inputs['Emission Color'].default_value=m.diffuse_color
        bs.inputs['Emission Strength'].default_value=strength
        mats[key]=m
    return mats[key]

def obj(name, parent=None, loc=(0,0,0), geo=None):
    o=bpy.data.objects.new(name,geo)
    coll.objects.link(o)
    if parent: o.parent=parent
    o.location=loc
    if geo is None: o.empty_display_size=.06
    return o
def mesh(name,par,verts,faces,m,loc=(0,0,0)):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata(verts,[],faces)
    geo.materials.append(m)
    geo.update()
    return obj(name,par,loc,geo)
def block(par,loc,size,m,name="Bìa"):
    verts=[(i*size[0]/2,j*size[1]/2,k*size[2]/2) for i,j,k in
           [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    return mesh(name,par,verts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,loc)
def disc(par,r,h,z,m,n=48):
    v=[(r*cos(i*tau/n),r*sin(i*tau/n),a) for a in (z-h,z) for i in range(n)]
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    return mesh("Đài",par,v,faces,m)
def curve(par,pts,m,w=.024,loop=False,name="Nét phép",taper=False):
    g=bpy.data.curves.new(name,'CURVE')
    g.dimensions='3D'
    g.bevel_depth=w
    g.bevel_resolution=1
    sp=g.splines.new('POLY')
    sp.points.add(len(pts)-1)
    for j,(p,v) in enumerate(zip(sp.points,pts)):
        p.co=(*v,1)
        if taper:p.radius=.02+sin(pi*j/(len(pts)-1))**.65
    sp.use_cyclic_u=loop
    g.materials.append(m)
    return obj(name,par,geo=g)
def orbit(par,r,z,m,w=.018,n=72,start=0,span=tau):
    return curve(par,[(r*cos(start+span*i/n),r*sin(start+span*i/n),z) for i in range(n+1)],m,w)
def gem(par,loc,r,m,name="Tinh thể"):
    return mesh(name,par,[(r,0,0),(0,r,0),(-r,0,0),(0,-r,0),(0,0,r*2.2),(0,0,-r*2.2)],
            [(i,(i+1)%4,4) for i in range(4)]+[((i+1)%4,i,5) for i in range(4)],m,loc)
def keys(o,prop,frames):
    for frame,v in frames:
        setattr(o,prop,v)
        o.keyframe_insert(data_path=prop,frame=frame)
    return o
def grow(o,*times):
    keys(o,'scale',[(f,(max(.0001,v),)*3) for f,v in times])
def spin(o,angle,first=1,last=80):
    keys(o,'rotation_euler',[(first+(last-first)*i/8,(0,0,angle*i/8)) for i in range(9)])
def station(name):
    global coll
    coll=bpy.data.collections.new(name)
    scene.collection.children.link(coll)
def label(par,msg,loc,size,m):
    geo=bpy.data.curves.new(msg,'FONT')
    geo.body=msg;geo.size=size;geo.align_x='CENTER';geo.extrude=.006
    if font:geo.font=font
    geo.materials.append(m)
    o=obj(msg,par,loc,geo)
    o.rotation_euler.x=pi/2-.48
    return o

fontpath=Path('C:/Windows/Fonts/arialbd.ttf')
font=bpy.data.fonts.load(str(fontpath)) if fontpath.exists() else None
if font:font.pack()
station("Sân khấu")
navy,slate,steel=mat("#10132a"),mat("#25274b"),mat("#494c77")
gold,cream,white=mat("#ffd383",1.1),mat("#fff4c4",1.25),mat("#f9fff9",2.7)
camera=bpy.data.cameras.new("Bốn pháp trận")
cam=obj(camera.name,None,(0,-40*cos(.48),1.27+40*sin(.48)),camera)
cam.rotation_euler.x=pi/2-.48
camera.type='ORTHO'
camera.ortho_scale=19.9
scene.camera=cam
block(None,(0,0,-.91),(100,100,.2),mat("#0a1023"),"Nền")
light=bpy.data.lights.new("Trăng",'AREA')
light.energy=1450;light.size=12
obj(light.name,None,(0,-4,13),light)
for i in range(122):
    x,z=10*sin(i*12.35),7*cos(i*5.49)
    gem(None,(x,16,z-7),.016+.017*(i%3),steel if i%4 else gold)
roots=[]
for i,(name,color,deep) in enumerate([("Phân Thân","#c697ff","#6144b2"),("Hồi Phục","#7effb6","#189465"),("Lốc Xoáy","#74f7ef","#208da9"),("Nguyền Rủa","#ff93ee","#a02ac5")]):
    station(str(i+1)+" • "+name)
    base=obj(name,None,((1 if i%2 else -1)*4.34,6.35 if i<2 else -6.35,0))
    glow,shade=mat(color,1.65),mat(deep,.85)
    roots.append((base,glow,shade))
    disc(base,3.55,.36,-.26,navy);disc(base,3.57,.045,-.22,shade)
    disc(base,3.59,.18,-.04,slate);disc(base,3.42,.045,.005,navy)
    orbit(base,3.43,.03,gold);orbit(base,3.20,.035,shade,.023)
    for j in range(36):
        a=tau*j/36
        block(base,(3.31*cos(a),3.31*sin(a),.044),(.13,.13,.026) if j%3==0 else (.075,.075,.022),glow if j%3==0 else steel).rotation_euler.z=a+pi/4
    block(base,(0,-3.55,-.23),(3.35,.14,.59),slate,"Biển").rotation_euler.x=-.48
    label(base,name,(0,-3.72,-.32),.44,cream)
    for side in [-1,1]:gem(base,(side*1.49,-3.67,-.2),.064,glow)
    book=obj("Sách • "+name,base,(0,-2.66,.58))
    keys(book,'location',[(1,(0,-2.66,.52)),(39,(0,-2.66,.73)),(81,(0,-2.66,.52))])
    book.rotation_euler.x=.47
    for side in [-1,1]:
        cover=obj("Gáy",book)
        keys(cover,'rotation_euler',[(f,(0,-side*v,0)) for f,v in [(1,1.37),(10,.13),(17,.25),(69,.2),(81,1.37)]])
        block(cover,(side*.41,0,0),(.83,1.07,.13),shade)
        block(cover,(side*.41,0,.07),(.81,1.03,.035),gold)
        block(cover,(side*.38,0,.134),(.73,.96,.12),cream)
        for row in range(5):
            block(cover,(side*.39,.29-.145*row,.20),(.45-(row%3)*.055,.033,.018),shade,"Mực")
    page=obj("Lật trang",book,(0,0,.21))
    block(page,(.36,0,0),(.72,.93,.016),white,"Trang")
    keys(page,"rotation_euler",[(f,(0,v,0)) for f,v in [(1,-1.44),(10,-.22),(20,-2.91),(32,-.22),(47,-2.91),(62,-.22),(81,-1.44)]])
    gem(book,(0,-.54,.15),.095,glow)
    lamp=bpy.data.lights.new(name+" • Ánh sáng",'POINT')
    lamp.color=rgb(color);lamp.shadow_soft_size=1.1
    obj(lamp.name,base,(0,0,1.8),lamp)
    keys(lamp,'energy',[(1,8),(14,118),(34,78),(52,135),(81,8)])
# Preserve the game model's rigid bone assignments and rest pivots (Y up to Z up).
coll=list(scene.collection.children)[1]
base,glow,shade=roots[0]
def keeper(par,ghost):
    palette=[]
    for c in data['colors']:
        if ghost:
            value=sum(rgb(c))**.5
            palette.append(mat(["#342356","#5c4499","#9261d2","#b58de9","#dfc0ff","#ffedd3"][min(5,int(value*3.65))],.65))
        else:palette.append(mat(c,.62))
    def pos(x,y,z):return Vector((x,-z,y))*.059
    verts=[pos(*data['xyz'][i:i+3]) for i in range(0,len(data['xyz']),3)]
    pivots=[pos(*b[2:]) for b in data['bones']]
    groups=[[] for b in pivots]
    for key in ['body','focused' if ghost else 'happy']:
        faces=data['triangles'][key]
        for i in range(0,len(faces),4):
            c,a,b,t=faces[i:i+4]
            groups[data['weights'][a]].append((c,a,b,t))
    parts=[]
    for i,(name,parent,*_) in enumerate(data['bones']):
        pivot=pivots[i]
        idx={v:0 for f in groups[i] for v in f[1:]}
        for k,v in enumerate(idx):idx[v]=k
        local=pivot-pivots[parent] if parent>=0 else pivot
        link=parts[parent] if parent>=0 else par
        if idx:
            o=mesh(name,link,[verts[v]-pivot for v in idx],[(idx[a],idx[b],idx[c]) for _,a,b,c in groups[i]],palette[0],local)
            for m in palette[1:]:o.data.materials.append(m)
            for poly,f in zip(o.data.polygons,groups[i]):poly.material_index=f[0]
        else:o=obj(name,link,local)
        parts.append(o)
        if name in ['upper_arm.R','upper_arm.L','head','spine','cape','lantern']:
            pitch={'upper_arm.R':-.95,'upper_arm.L':-.48,'head':.13,'spine':-.14,'cape':.47,'lantern':.88}[name]
            keys(o,'rotation_euler',[(f,(pitch*k,0,0)) for f,k in [(1,0),(10,.95),(15,.42),(23,1),(28,.4),(36,1),(43,.4),(57,0),(81,0)]])
keeper(obj("Gác Đèn",base,(0,.79,.06)),False)
for sign in [-1,1]:
    echo=obj("Ảnh tím",base,(sign*1.73,-.15,.08))
    keeper(echo,True)
    echo.rotation_euler.z=sign*.38
    grow(echo,(1,0),(8,1),(14,.94),(23,1),(29,.94),(36,1),(44,.94),(54,0))
    orbit(echo,.9,0,glow);orbit(echo,.78,.01,cream)
    for j in range(7):
        a=j*tau/7
        gem(echo,(cos(a)*.88,sin(a)*.88,.12),.06,glow)
    beam=obj("Ba lần phóng",base,(sign*1.8,-.83,1.05))
    for side in [-1,0,1]:
        curve(beam,[(sign*t*.88,side*.088*sin(t*tau)-1.12*t,1.42*t+side*.16*sin(t*tau)) for t in [j/32 for j in range(33)]],
              glow if side else white,.032 if side else .048,taper=True)
    gem(beam,(sign*.88,-1.12,1.42),.13,white)
    grow(beam,*[(f+k,v) for f in (8,21,34) for k,v in [(0,0),(2,1),(5,1),(9,0)]])

coll=list(scene.collection.children)[2]
base,glow,shade=roots[1]
bloom=obj("Tám cánh sen",base,(0,.12,.08))
grow(bloom,(1,0),(9,.78),(16,1),(32,1.04),(46,0))
spin(bloom,pi*.6)
for i in range(8):
    a=i*pi/4
    petal=obj("Cánh",bloom)
    petal.rotation_euler.z=a
    pts=[(.26+2.22*t,s*.58*sin(pi*t),.04+.38*t*t) for s in [-1,1] for t in ([j/20 for j in range(21)] if s<0 else [1-j/20 for j in range(21)])]
    curve(petal,pts,glow,.033,True)
    gem(petal,(2.67,0,.32),.102,gold)
    cross=obj("Hồi giáp",bloom,(2*cos(a),2*sin(a),1.08+.45*sin(3*a)))
    for sz in [(.35,.06,.09),(.09,.06,.35)]:block(cross,(0,0,0),sz,cream)
    keys(cross,"location",[(f,(2.26*cos(a),2.26*sin(a),z+.31*cos(3*a))) for f,z in [(1,.35),(16,1.26),(40,2.67)]])
orbit(bloom,2.7,.15,glow);orbit(bloom,2.84,.16,gold)
shield=obj("Khiên ngọc",base)
keys(shield,'location',[(1,(0,0,.12)),(15,(0,0,1.98)),(32,(0,0,2.27)),(51,(0,0,2.85))])
grow(shield,(1,0),(13,1.15),(17,1),(32,1),(48,0))
shield.rotation_euler.x=-.35
outline=[(0,0,1),(.87,0,.63),(.74,0,-.31),(.44,0,-.77),(0,0,-1.05),(-.44,0,-.77),(-.74,0,-.31),(-.87,0,.63)]
mesh("Khiên",shield,outline+[(0,-.32,0)],[(i,8,(i+1)%8) for i in range(8)],shade)
curve(shield,outline,gold,.067,True)
for sz in [(.86,.08,.23),(.23,.08,.92)]:block(shield,(0,-.34,.02),sz,white)
for side in [-1,1]:
    for j in range(3):
        feather=gem(shield,(side*(1.36-.11*j),0,.46-.29*j),.215-.028*j,glow if j else cream)
        feather.scale.z=1.62-.24*j;feather.rotation_euler.y=side*1.15

coll=list(scene.collection.children)[3]
base,glow,shade=roots[2]
wind=obj("Lốc • 6 nhịp",base)
keys(wind,"location",[(f,(-1.19+i*.44,.32,.08)) for i,f in enumerate([1,6,11,16,21,26])])
grow(wind,(1,.08),(7,.83),(14,1),(29,1),(40,0))
spin(wind,3*tau,1,40)
for i in range(7):
    a=tau*i/7
    points=[]
    for j in range(71):
        t=j/70
        angle=a+t*7.9
        r=.22+1.52*t**1.48
        points.append((r*cos(angle)-.43*t*t,r*sin(angle),.05+t*3.16))
    curve(wind,points,shade,.103,taper=True)
    curve(wind,[(x,y,z+.07) for x,y,z in points],glow if i%2 else white,.04,taper=True)
for j in range(5):
    points=[]
    for n in range(49):
        t=n/48
        a=t*4.55+j*2.33
        h=.36+.59*j+.52*t
        r=.37+.15*j+.17*j*t
        points.append((cos(a)*r,sin(a)*r,h))
    curve(wind,points,glow,.098,taper=True)
for i in range(24):
    a=i*2.4;r=.93+i%6*.23
    leaf=gem(wind,(r*cos(a),r*sin(a),.12+i*.127),.055+i%3*.018,mat("#c0ff89",1.2) if i%3 else cream)
    leaf.rotation_euler=(.98,0,a)
for i in range(3):orbit(wind,1.8,.09,glow,.027,24,i*tau/3,1.62)

coll=list(scene.collection.children)[4]
base,glow,shade=roots[3]
mark=obj("Ấn trói",base,(0,.1,.08))
grow(mark,(1,0),(8,1.06),(14,1),(43,1),(48,1.08),(50,0))
orbit(mark,1.83,.04,glow,.044)
arc=orbit(mark,2.01,.05,gold,.033)
keys(arc.data,'bevel_factor_end',[(1,1),(49,0)])
for j in range(8):
    a=j*pi/4
    gem(mark,(1.84*cos(a),1.84*sin(a),.21),.13,glow)
    curve(mark,[((1.8-1.6*t*t)*cos(a+t*1.3),(1.8-1.6*t*t)*sin(a+t*1.3),.04+1.82*t) for t in [k/24 for k in range(25)]],shade,.032,taper=True)
eye=obj("Mắt nguyền",mark)
keys(eye,'location',[(f,(0,0,z)) for f,z in [(1,1.6),(15,2.31),(27,2.13),(41,2.46),(49,2.3)]])
eye.rotation_euler.x=-.44
outline=[(1.37*cos(a),0,.68*sin(a)*(.68+.32*abs(sin(a)))) for a in [tau*j/40 for j in range(40)]]
mesh("Đáy mắt",eye,outline,[tuple(range(40))],mat("#341448"))
curve(eye,outline,glow,.053,True)
for side in [-1,1]:
    for j in range(2):
        curve(eye,[(side*(.65+1.58*t-.17*j),.06,.38-.55*j+.94*t**4-.4*sin(t*pi)) for t in [n/24 for n in range(25)]],glow if j else shade,.122,taper=True)
gem(eye,(0,-.09,0),.36,glow)
gem(eye,(0,-.49,0),.185,white)
gem(eye,(0,-.5,1.03),.137,gold)
burst=obj("Vỡ ấn",base,(0,.1,.09))
grow(burst,(48,0),(53,.77),(59,1),(67,1.08),(73,0))
orbit(burst,2.68,.05,glow,.041)
for j in range(20):
    a=tau*j/20
    r=1.76+.51*(j%3)
    shard=gem(burst,(r*cos(a),r*sin(a),.61+.43*(j%5)),.139,white if j%5==0 else glow)
    shard.rotation_euler=(0,1.12,a)
    curve(burst,[(r*t*cos(a),r*t*sin(a),.36+1.77*sin(t*pi)) for t in [k/24 for k in range(25)]],shade,.076,taper=True)
for f,title in [(1,"Mở sách"),(10,"Tia I"),(23,"Tia II"),(36,"Tia III"),(49,"Vỡ ấn")]:
    scene.timeline_markers.new(title,frame=f)
scene.frame_set(23)
if bpy.context.window:
    bpy.context.window.scene=scene
    for a in bpy.context.screen.areas:
        if a.type!='VIEW_3D':continue
        v=a.spaces.active
        v.overlay.show_overlays=False
        v.shading.type='SOLID'
        v.shading.color_type='MATERIAL'
        v.shading.light='STUDIO'
        v.shading.background_type='WORLD'
        v.region_3d.view_perspective='CAMERA'
        v.region_3d.view_camera_zoom=19
        v.region_3d.view_camera_offset=(0,0)
        a.tag_redraw()
print("Preview:",scene.name,len(scene.objects))

