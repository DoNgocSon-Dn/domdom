"""Build the Lantern Keeper in a clean, headless Blender and export her joint meshes.

blender -b -t 6 --factory-startup --python-exit-code 1 -P tools/keeper.py -- <output directory>
Append --render to save a local studio preview. No external Python packages are needed.
"""
import bpy, bmesh, sys, math, json
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
sys.dont_write_bytecode = True
import viet_attire as viet
from hand_props import hand_prop, keeper_mitten
from keeper_rig import bind_keeper, verify_rig
from keeper_walk import animate_walk
from keeper_actions import showcase

if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Use a fresh background process with --factory-startup")
args = sys.argv[sys.argv.index('--')+1:]
witch = '--suong' in args
wind = '--gio' in args
ninja = '--ninja' in args
queen = '--nguyet' in args
kim = '--kim' in args
pilot = '--kysu' in args
knight = '--lua' in args
elf = '--cung' in args
dragon = '--hon' in args
costumed = knight or elf or dragon
if sum((wind,witch,ninja,queen,kim,pilot,knight,elf,dragon))>1:
    raise ValueError('Build one hero at a time')
name_vn,stem,asset = ('Kiếm Khách Gió','Kiem-Khach-Gio','gio') if wind else (
    ('Phù Thủy Sương','Phu-Thuy-Suong','suong') if witch else ('Người Gác Đèn','Nguoi-Gac-Den','keeper'))
if ninja:
    name_vn,stem,asset='Ninja Bóng Đêm','Ninja-Bong-Dem','ninja'
if queen:
    import lunar_queen as lunar
    name_vn,stem,asset='Nữ Hoàng Huyết Nguyệt','Nu-Hoang-Huyet-Nguyet','nguyet'
out = Path(args[0]).resolve()
if dragon:
    import spirit_dragon as outfit
    name_vn,stem,asset='Pháp Sư Linh Hồn','Long-Nhan','hon'
elif elf:
    import forest_elf as outfit
    name_vn,stem,asset='Cung Thủ Rừng Xanh','Cung-Thu-Rung-Xanh','cung'
elif knight:
    import ember_knight as outfit
    name_vn,stem,asset='Hiệp Sĩ Ánh Lửa','Hiep-Si-Anh-Lua','lua'
if pilot:
    import engineer as eng
    name_vn,stem,asset='Kỹ Sư Cơ Giáp','Ky-Su-Co-Giap','kysu'
if kim:
    import alchemist as brew
    name_vn,stem,asset='Nhà Giả Kim','Nha-Gia-Kim','kim'
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Hầm Đom Đóm • '+name_vn
cast = bpy.data.collections.new('01 • '+name_vn)
studio = bpy.data.collections.new('02 • Studio')
scene.collection.children.link(cast)
scene.collection.children.link(studio)
root = bpy.data.objects.new(name_vn+' • Turntable', None)
cast.objects.link(root)
root.empty_display_size = 1
swatches, parts, islands = {}, {}, {}
ink, plum, purple, violet = '#281931','#332144','#563074','#9051a5'
pelt, berry, red, scarlet, pink = '#601d42','#962045','#d6304e','#f64949','#ff8181'
gold, gilt, bronze, white = '#ffbd4d','#ffef9c','#b75d23','#fff9e8'
skin, cheek, ear = '#ffdcbb','#f6938c','#e08b74'
boot, leather, tan = '#37203a','#743738','#b46337'
hair0, hair1, hair2, hair3, hair4 = '#644578','#966eac','#be9ad6','#e3c5f0','#ffebf9'

if costumed:
    ink,plum,purple=outfit.ink,outfit.steel,outfit.shadow
    gold,gilt,bronze=outfit.gold,outfit.light,outfit.brass
    boot,leather,tan=outfit.steel,outfit.silver,outfit.gold
    hair0,hair1,hair2,hair3,hair4=outfit.hair
    pelt,berry,red,scarlet=outfit.claret,outfit.wine,outfit.red,outfit.scarlet
    if dragon:
        tan,gold,leather=outfit.shadow,outfit.wine,outfit.steel
elif pilot:
    ink,plum,purple,red=eng.navy,eng.navy,eng.denim,eng.cream
    boot,leather,tan=eng.navy,eng.hide,eng.brass
    gold,gilt,bronze=eng.brass,eng.light,eng.copper
    hair0,hair1,hair2,hair3,hair4=eng.hair
    skin='#ffe1c9'
elif kim:
    ink,plum,purple,violet=brew.ink,brew.ink,brew.hide,brew.leaf
    pelt,red,berry,scarlet,pink=brew.ink,brew.honey,brew.forest,brew.leaf,brew.mint
    boot,leather,tan=brew.walnut,brew.hide,brew.honey
    gold,gilt,bronze=brew.gold,brew.light,brew.brass
    hair0,hair1,hair2,hair3,hair4=brew.hair
    skin='#ffdfc8'
elif queen:
    skin='#ffe2cf'
    ink,plum,purple,violet=lunar.black,lunar.black,lunar.lace,lunar.wine
    red,berry,scarlet,pink=lunar.velvet,lunar.wine,lunar.rose,lunar.glint
    gold,gilt,bronze=lunar.gold,lunar.light,lunar.brass
    boot,leather,tan=lunar.black,lunar.wine,lunar.velvet
    hair0,hair1,hair2,hair3,hair4=lunar.hair
elif ninja:
    import sakura_ninja as shadow
    skin="#ffe3d6"
    ink,plum,purple,violet=shadow.ink,shadow.indigo,shadow.cloth,shadow.orchid
    red,berry,scarlet,pink=shadow.indigo,shadow.cloth,shadow.orchid,shadow.petal
    gold,gilt,bronze=shadow.gold,shadow.ivory,shadow.ume
    boot,leather,tan=shadow.navy,shadow.lapis,shadow.ume
    hair0,hair1,hair2,hair3,hair4=shadow.hair
elif wind:
    import wind_duelist as duelist
    ink, plum, purple, violet = '#112136','#164844','#ffedca','#4ea892'
    pelt, berry, red, scarlet, pink = '#166861','#0e7369','#25a58d','#89e5b3','#bdffe0'
    gold,gilt,bronze,white='#e7a442','#ffea92','#91532b','#fff7de'
    boot,leather,tan='#163b3b','#5f352c','#bd6838'
    hair0,hair1,hair2,hair3,hair4=duelist.hair
elif witch:
    from frost_witch import hat, wand, dress, expression_detail
    ink, plum, purple, violet = '#191935','#233164','#384888','#657fcc'
    pelt, berry, red, scarlet, pink = '#151947','#253a81','#4466bf','#9ddffd','#e4ffff'
    gold, gilt, bronze, white = '#9ce7ff','#f4ffff','#4886c8','#fff9f5'
    boot, leather, tan = '#232145','#38437b','#587bbd'
    hair0, hair1, hair2, hair3, hair4 = '#15132e','#25244b','#30345d','#434d7a','#778bc1'

def linear(c):
    return [((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5)]

def material(c):
    if c not in swatches:
        rgb = (*linear(c), 1)
        m = bpy.data.materials.new(c)
        m.diffuse_color = rgb
        m.use_nodes = True
        shader = next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        shader.inputs['Base Color'].default_value = rgb
        shader.inputs['Roughness'].default_value = .65
        if c in (gold, bronze, gilt):
            shader.inputs['Metallic'].default_value = .42
        if c in ('#83ffff','#fffdd2','#ffdf4a','#ff9c16'):
            shader.inputs['Emission Color'].default_value = rgb
            shader.inputs['Emission Strength'].default_value = 3.2
        if queen and c in (lunar.ruby,lunar.fire,lunar.light,'#eb1442','#d41345'):
            shader.inputs['Emission Color'].default_value=rgb
            shader.inputs['Emission Strength'].default_value=1.25 if c==lunar.fire else .56
        if kim and c in (brew.mint,brew.elixir,brew.lime):
            shader.inputs['Emission Color'].default_value=rgb
            shader.inputs['Emission Strength'].default_value=1.1
        swatches[c] = m
    return swatches[c]

# Sculpt in the game's frame: X across the shoulders, Y up, Z towards the viewer.
def blender(v):
    x,y,z = v
    return Vector((x,-z,y))

def game(v):
    return [round(a,3) for a in (v.x,v.z,-v.y)]

class Part:
    def __init__(self,name,pivot):
        self.name, self.pivot = name, blender(pivot)
        self.verts, self.faces, self.colors = [], [], []
        islands[name] = []

    def append(self,verts,faces,c):
        base = len(self.verts)
        self.verts.extend(blender(p)-self.pivot for p in verts)
        islands[self.name].append((base,len(self.verts),sum(v[1] for v in verts)/len(verts)))
        for f in faces:
            self.faces.append([base+i for i in f])
            self.colors.append(c)

    def build(self):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.verts,[],self.faces)
        colors = list(dict.fromkeys(self.colors))
        for c in colors:
            mesh.materials.append(material(c))
        for p,c in zip(mesh.polygons,self.colors):
            p.material_index = colors.index(c)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        ob = bpy.data.objects.new(self.name,mesh)
        cast.objects.link(ob)
        ob.parent = root
        ob.location = self.pivot
        parts[self.name] = ob

def begin(name,pivot):
    global part
    part = Part(name,pivot)

def connect(rings,c):
    n=len(rings[0])
    verts=[v for row in rings for v in row]
    faces=[list(range(n)),list(range(len(verts)-n,len(verts)))]
    for j in range(len(rings)-1):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n
            faces.append([a,b,b+n,a+n])
    part.append(verts,faces,c)

def ring(x,y,z,w,d,k):
    a,b=w/2,d/2
    if not k:
        return [(x+i*a,y,z+j*b) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    k=min(a*.94,b*.94,k)
    return [(x+r,y,z+s) for r,s in [
        (-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)]]

def loft(c,*rows):
    connect([ring(*row) for row in rows],c)

def box(x,y,z,w,h,d,c,cut=0):
    loft(c,(x,y-h/2,z,w,d,cut),(x,y+h/2,z,w,d,cut))

def gem(x,y,z,w,h,d,c):
    loft(c,*[(x,y+h*j,z,w*k,d*k,min(w,d)*.25*k) for j,k in [(-.5,.53),(-.25,.94),(.12,1),(.37,.82),(.5,.5)]])

def rod(a,b,width,c):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.91 else Vector((1,0,0))).normalized()
    v=u.cross(axis)
    connect([[p+(u*i+v*j)*(width*.5) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for p in (a,b)],c)

def diamond(x,y,z,w,h,d,c):
    connect([[(x,y+h/2,z+k),(x+w/2,y,z+k),(x,y-h/2,z+k),(x-w/2,y,z+k)] for k in (-d/2,d/2)],c)

def star(x,y,z,r,c):
    box(x,y,z,r*.42,r*2,.32,c)
    box(x,y,z,r*1.65,r*.45,.34,c)
    diamond(x,y,z+.02,r*1.14,r*1.44,.32,c)

# Stacked soles and boot cuffs, with an inset gold buckle.
for side in [-1,1]:
    x=side*2.62
    begin('legR' if side<0 else 'legL',(x,8.5,0))
    if kim or dragon:
        viet.trousers(x,kim,box,loft,gem)
        part.build()
        continue
    if pilot:
        eng.boot(x,box,gem,rod)
        part.build()
        continue
    box(x,6.1,0,3.45,5.2,3.7,ink,.75)
    box(x,4.1,0,3.95,3.8,4.25,leather,.68)
    box(x,5.69,0,4.3,.85,4.65,boot,.82)
    box(x,5.97,0,4.35,.31,4.7,gold,.86)
    box(x,1.6,.64,4.56,2.42,6.18,boot,1)
    box(x,.43,.62,4.7,.86,6.37,ink,1)
    box(x,1.05,.65,4.72,.4,6.35,tan,1)
    if ninja:
        box(x-side*.65,1.89,3.73,.28,1.57,.32,ink)
        for band in (-1,1):
            rod((x-side*.65,2.83,3.37),(x+band*1.91,2.95,1.3),.42,scarlet)
    else:
        box(x,2.71,2.6,3.72,.62,1.82,leather,.42)
    if ninja:
        for k in [-1,1]:
            rod((x+1.4*k,5.43,2.19),(x-1.4*k,3.14,2.19),.45,shadow.rose)
        diamond(x,4.25,2.49,.96,1.2,.45,gold)
    else:
        box(x,3.98,2.16,2.24,1.49,.29,bronze)
        box(x,4.15,2.32,1.94,1.04,.23,gold)
        box(x,4.15,2.48,1.17,.5,.18,boot)
    part.build()

begin('body',(0,10,0))
if dragon or kim:
    viet.tunic(kim,box,gem,rod,loft,diamond,connect)
elif costumed:
    outfit.plate(box,gem,rod,loft,diamond,connect)
elif not (wind or ninja or queen or pilot):
    loft(plum,(0,6.6,0,13.9,9.8,2.4),(0,9.4,0,11.7,8.35,2),(0,12,0,9.6,6.6,1.8),(0,16.8,0,11.3,7.2,2))
    box(0,6.87,0,14.1,.73,10,gold,2.5)
    box(0,6.48,0,13.4,.43,9.55,violet,2.3)
    for s in (-1,1):
        rod((s*.6,11.1,3.9),(s*2.6,7.38,4.9),.45,gilt)
        diamond(s*4.25,8.12,4.69,1.18,1.36,.46,gold)
        box(s*3.15,13.8,2.96,1.7,4,1.46,purple,.36)
    box(0,14.5,3.44,3.44,4.8,.82,white,.26)
    box(0,11.5,0,11,1.95,8.3,leather,1.7)
    box(0,11.6,4.29,2.74,1.94,.55,gold,.2)
    box(0,11.6,4.65,1.75,1,.3,boot)
    box(0,11.6,4.84,.6,.64,.2,gilt)
if pilot:
    eng.smith(box,gem,rod,loft,connect)
elif queen:
    lunar.bodice(box,diamond,rod,loft,gem)
elif ninja:
    shadow.uniform(box,diamond,rod,loft,gem,islands['body'])
elif wind:
    duelist.tunic(box,diamond,rod,loft,gem)
elif witch:
    dress(box,diamond,rod,star)
elif not (costumed or kim):
    # Cross-body leather satchel with a clasp.
    rod((-4,16.5,3.75),(4.45,10.25,4.61),1.1,tan)
    box(5.4,10.25,3.36,4.56,4.7,3.4,boot,.63)
    box(5.5,10.35,3.55,4.37,4.12,3.5,tan,.61)
    box(5.46,11.25,5.27,4.27,1.94,.69,leather,.27)
    box(5.46,10.32,5.76,1.17,1.57,.27,gold)
if not (wind or ninja or queen or kim or pilot or costumed):
    # High scarf and the firefly brooch.
    box(0,16.1,.12,13.7,2.9,9.78,berry,2.4)
    box(0,17.2,0,13.05,2.4,10.45,red,2.1)
    for s in (-1,1):
        rod((0,14.8,5.27),(s*5.4,16.57,4.21),.73,scarlet)
        rod((s*.65,15.55,5.72),(s*2.36,16.47,5.63),.79,gilt)
    diamond(0,15.23,5.66,3.21,3.2,.95,gold)
    diamond(0,15.23,6.27,1.88,2.12,.45,'#73f1ce')
part.build()

if queen:
    begin('throne',(0,7,0))
    lunar.blood_moon(part,rod,diamond,gem)
    part.build()
    for side,name in [(-1,'hem.R'),(1,'hem.L')]:
        begin(name,(side*3,11.6,0))
        lunar.train(side,part)
        part.build()
if pilot:
    begin('armor',(0,10,0))
    eng.armor(box,gem,rod,loft,connect,islands['armor'])
    part.build()
elif dragon:
    begin('dragonTail',(0,9,-3))
    outfit.tail(connect,islands['dragonTail'])
    part.build()
elif ninja:
    begin('cape',(0,16.8,-3.2))
    shadow.scarf(part,islands['cape'])
    part.build()
elif wind:
    for side,name in [(-1,'hem.R'),(1,'hem.L')]:
        begin(name,(side*3,11.6,0))
        duelist.robe_panel(side,part)
        part.build()
    begin('cape',(0,16.8,-3.2))
    duelist.silk_ties(part,islands['cape'])
    part.build()
elif not kim:
    # Single closed cape. Adjacent panels share vertices, including the embroidered
    # star and the border. Three rows of weights let the hem trail the shoulders.
    begin('cape',(0,16.8,-3.2))
    # Height, distance behind the spine, half-width, joint.
    rows=[(17.15,4.24,5.7,'cape'),(16,4.95,6.04,'cape'),
          (14.6,5.36,6.4,'cape'),(13.4,5.69,6.65,'cape'),
          (12.5,5.97,6.88,'cape_mid'),(11.6,6.22,7.01,'cape_mid'),
          (10.7,6.44,7.2,'cape_mid'),(9.8,6.64,7.34,'cape_mid'),
          (8.9,6.88,7.44,'cape_mid'),(8,7.09,7.56,'cape_tip'),
          (7.1,7.31,7.73,'cape_tip'),(6.18,7.58,7.88,'cape_tip'),
          (5.74,7.7,7.95,'cape_tip'),(5.04,7.86,8.07,'cape_tip'),
          (4.52,7.98,8.12,'cape_tip')]
    cols=17
    def cape_index(row,col,side):
        return row*(cols+1)*2+col*2+side

    def cape_panel(ids,color):
        part.faces.append(ids)
        part.colors.append(color)

    for i,(y,back,width,joint) in enumerate(rows):
        start=len(part.verts)
        for j in range(cols+1):
            u=j*2/cols-1
            x=u*width
            # Drape around the torso, flaring into a soft scallop near the hem.
            yy=y+u*u*(i/14)**2*1.16
            z=-back+u*u*1.38+.17*cos(3*pi*u)*(i/14)
            for side in (0,1):
                part.verts.append(blender((x,yy,z+side*.62))-part.pivot)
        islands['cape'].append((start,len(part.verts),joint))
    for i in range(len(rows)-1):
        for j in range(cols):
            d=abs(j-cols//2)
            base=berry if d in (5,8) else red if d in (0,1,2,4,7) else scarlet
            for side in (0,1):
                color=pelt if side else base
                if i==12:
                    color=gilt if d%3==0 else gold
                elif i==13:
                    color=berry if not side else pelt
                elif i==11 and d in (0,6):
                    color=gold
                elif side==0:
                    star_width={3:0,4:0,5:1,6:3,7:1,8:0,9:0}.get(i,-1)
                    if d<=star_width:
                        color=gilt if d==0 or i==6 else gold
                    elif (i==5 and d==5) or (i==9 and d==4):
                        color=gold
                cape_panel([cape_index(r,c,side) for r,c in ((i,j),(i,j+1),(i+1,j+1),(i+1,j))],color)
        for j in (0,cols):
            cape_panel([cape_index(i+k,j,s) for k,s in ((0,0),(0,1),(1,1),(1,0))],
                       gold if i==12 else pelt)
    for i in (0,len(rows)-1):
        for j in range(cols):
            cape_panel([cape_index(i,j+k,s) for k,s in ((0,0),(0,1),(1,1),(1,0))],pelt)
    part.build()

grip=(-eng.grip_x,eng.level,eng.depth) if pilot else (-8.3,10.3,4.15)
def at_grip(v):
    return tuple(a+b for a,b in zip(grip,v))

def relative_box(x,y,z,*args,**kwargs):
    box(*at_grip((x,y,z)),*args,**kwargs)
def relative_gem(x,y,z,*args,**kwargs):
    gem(*at_grip((x,y,z)),*args,**kwargs)
def relative_rod(a,b,*args,**kwargs):
    rod(at_grip(a),at_grip(b),*args,**kwargs)

for s in [-1,1]:
    x=s*6.76
    begin('armR' if s<0 else 'armL',(x,16,0))
    if pilot:
        eng.sleeve(s,box,gem,rod,loft,islands[part.name])
        part.build()
        continue
    if kim and s<0:
        brew.mechanical_arm(box,gem,rod,diamond,islands[part.name])
        part.build()
        continue
    # A compact elbow joint inside two tapered sleeves. Neither barrel can
    # poke through the gold hem, even when the forearm bends towards the face.
    ex,ey,ez=(-7.57,12.8,1.36) if s<0 else (6.82,12.48,.62)
    wx,wy,wz=(-7.98,11.2,2.35) if s<0 else (7.65,10.73,1.91)
    loft(purple,(ex,ey,ez,3.42,3.36,.72),(x,14.44,.45,4.15,4.25,.86),
         (x,15.94,.26,3.91,4.3,.94))
    if kim or dragon:
        loft(viet.crimson if kim else viet.silk,(x,12.67,.4,4.93,5.37,1.1),
             (x,15.84,.13,5.11,5.57,1.1),(x,17.24,0,4.25,4.51,.92))
    elif costumed:
        outfit.pauldrons(s,x,box,diamond,loft,gem)
    elif queen:
        lunar.sleeve(x,box,loft,diamond)
    elif ninja:
        shadow.sleeve(s,x,ex,ez,box,diamond,rod,loft,gem)
    else:
        loft(red,(x,14.55,.32,4.97,5.57,1.12),(x,16.51,.28,4.93,5.56,1.03),
             (x,17.13,.18,3.97,4.37,1.09))
        box(x,14.42,.32,5.04,.56,5.78,gold,1.11)
    gem(ex,ey,ez,3.66,3.3,3.63,purple)
    if wind:
        start=len(islands[part.name])
        duelist.sleeve(s,x,ex,ey,loft,diamond)
        for i in range(start,len(islands[part.name])):
            a,b,_=islands[part.name][i]
            islands[part.name][i]=(a,b,'upper_arm.R' if s<0 else 'upper_arm.L')
    lower=len(islands[part.name])
    sleeve=viet.crimson if kim else viet.silk if dragon else plum
    loft(sleeve,(wx,wy+.26,wz,4.27,4.47,.79),
         (ex,ey+.14,ez,4.06,4.26,.85),(ex,ey+.49,ez,3.54,3.68,.87))
    box(wx,wy+.19,wz,4.44,.73,4.63,viet.jade if kim or dragon else red,.84)
    box(wx,wy-.14,wz+.07,4.45,.31,4.68,viet.gold if dragon else gold,.82)
    for i in range(lower,len(islands[part.name])):
        a,b,_=islands[part.name][i]
        islands[part.name][i]=(a,b,'forearm.R' if s<0 else 'forearm.L')
    start=len(islands[part.name])
    if s<0:
        keeper_mitten(relative_box,relative_gem,s)
    else:
        def left_at(fn):
            return lambda a,b,c,*args: fn(a+7.83,b+9.8,c+2.5,*args)
        keeper_mitten(left_at(box),left_at(gem),s)
    for i in range(start,len(islands[part.name])):
        a,b,_=islands[part.name][i]
        islands[part.name][i]=(a,b,'hand.R' if s<0 else 'hand.L')
    part.build()

begin('lantern',grip)
if dragon:
    outfit.orb(relative_rod,relative_gem,relative_box)
elif elf:
    outfit.bow(grip,relative_rod,relative_box,relative_gem,connect,islands['lantern'])
elif knight:
    outfit.shield(grip,relative_rod,relative_box,relative_gem,connect)
elif pilot:
    eng.controller(box,gem,rod,connect,islands['lantern'])
elif kim:
    brew.launcher(part,at_grip,relative_rod,relative_gem,relative_box)
elif queen:
    lunar.sickle(part,at_grip,relative_rod,relative_gem,relative_box)
elif ninja:
    shadow.shuriken(part,at_grip,relative_rod,relative_gem)
elif wind:
    duelist.saber(part,at_grip,relative_rod,relative_gem)
elif witch:
    wand(relative_box,relative_gem,relative_rod)
else:
    hand_prop('den',relative_box,relative_gem,relative_rod)
part.build()


if ninja:
    for side,key in [(-1,'ear.R'),(1,'ear.L')]:
        begin(key,(side*6,30,2.6))
        shadow.ear(side,loft,gem,rod,diamond)
        part.build()
    begin('tail',(0,9,-3.5))
    shadow.tail(part,islands['tail'])
    part.build()
if queen:
    begin('pony',(0,29,-6))
    lunar.tresses(loft)
    part.build()
elif wind:
    begin('pony',(7.6,30.5,-4))
    duelist.ponytail(loft,gem,rod,diamond)
    part.build()

# Sculpted cheeks and the side locks framing the face.
begin('head',(0,18,0))
loft(skin,(0,17.65,.62,10.5,9.4,2.55),(0,19.61,.28,16.35,14.25,2.42),
     (0,21.6,.14,17.55,14.54,2.55),(0,27,.14,17.55,14.54,2.55),(0,30,0,14.9,12,2.45))
loft(hair0,(0,16.86,-3.15,13.2,8.6,2.52),(0,21,-3.54,19.8,10.7,3),
     (0,28,-2.3,20.25,13.54,3.4),(0,31.8,-1,15.3,11.8,3.42))
loft(hair2,(0,26.45,-.32,20.58,17.44,3.45),(0,29.66,-.42,20.73,17.78,3.7),
     (0,31.62,-.43,17.7,15.54,3.26),(0,32.68,-.61,12.17,12.23,3.21))
if costumed:
    outfit.fringe(loft,gem)
elif pilot:
    eng.twin_buns(gem,rod,loft)
elif kim:
    brew.bob(loft,gem,rod,box)
elif queen:
    lunar.fringe(loft,gem,diamond,rod)
else:
    for s in [-1,1]:
        # Lower at the nape, higher and lighter by the temples.
        for i,(xx,zz,yy) in enumerate([(4.27,-7.7,17.3),(7.71,-5.54,16.75),(9.14,-2.05,18.15),(9.26,1.46,19.1)]):
            x=s*xx
            loft([hair1,hair2,hair1,hair2][i],
                 (x*.88,yy,zz+.9,1.68,1.41,.42),(x,yy+2,zz,3.12,3.6,.77),
                 (x,26.24,zz,3.64,4.33,1.02),(x*.91,29.5,zz*.88,3.75,3.96,1.15))
        if ninja:
            for j in (0,1):
                loft(hair2,(s*(9.42+j),19.7+j*1.6,3.92,1.19,1.58,.47),
                     (s*(9.62+j),21.91+j*1.6,4.08,2.86,2.89,.81),
                     (s*(11.54+j),22.24+j*1.6,4.16,.36,.43,.13))
        else:
            gem(s*9.22,21.37,3.42,2.3,3.6,3.48,skin)
            box(s*9.46,21.33,4.85,1.41,1.61,.61,ear,.22)
            diamond(s*9.55,19.76,5.01,1.29,2.05,.79,gold)
        loft(hair1,(s*7.57,18.15,6.13,.79,1.35,.22),(s*8.22,20.1,6.06,2.32,3.17,.65),
             (s*8.36,26.7,5.14,3.86,5.7,1.18),(s*7.62,29.81,4.5,4.3,5.52,1.31))
        loft(hair3,(s*7.59,19.14,7.42,.82,.76,.22),(s*7.91,22.34,7.38,2.14,1.5,.51),
             (s*7.76,27.5,6.83,2.92,2.77,.79),(s*6.94,30.62,5.6,3.4,3.94,.82))
        box(s*8.06,24.96,8.17,1.76,1.26,.24,hair4)
        box(s*7.49,23.86,8.23,.78,.9,.21,hair4)
    # Fringe sweeps outwards from an off-centre part.
    for x,drift,y,w,col in [(-5.4,-1.32,24.9,3.62,hair2),(-3.24,-1.21,26.17,3.87,hair3),
                             (-1.08,-.37,24.72,3.51,hair3),(1.5,.77,25.56,3.9,hair2),
                             (4.32,1.59,25.86,4.03,hair3),(6.01,1.2,24.24,3.1,hair2)]:
        loft(col,(x+drift,y,8.12,.92,1.38,.37),(x+drift*.72,y+1.46,8.17,w*.83,2.12,.45),
             (x,29.56,7.36,w,3.76,.85),(x*.73,32.16,4.27,w*.86,3.47,.91))
        box(x+drift*.29,28.52,9.27,w*.56,.74,.28,hair4)
        box(x+drift*.29+.58,27.93,9.28,.71,.5,.21,hair4)
    for j in range(-2,3):
        x=j*2.72
        rod((x*.52,32.4,-3.26),(x,32.26-abs(j)*.38,4.36),1.14,hair3 if j%2 else hair2)
if dragon:
    viet.khan_dong(connect,rod,gem)
elif costumed:
    outfit.helmet(box,gem,loft,rod,diamond,connect)
elif pilot:
    eng.lenses(box,gem,rod,connect)
    eng.clan(box,gem,rod,loft,connect)
elif kim:
    viet.non_la(connect,rod,gem)
elif queen:
    lunar.crown(part,gem,rod,diamond)
elif ninja:
    shadow.mask_and_flower(part,gem,rod,loft,diamond)
elif wind:
    duelist.hairpin(gem,rod,loft,diamond,star)
elif witch:
    hat(loft,box,rod,diamond,star,gem)
else:
    # High knot, two folded loops and forked ribbon tails.
    gem(-2,34.8,-4.28,12.36,9.43,10.62,hair1)
    gem(-2.28,35.54,-4.02,11.27,8.86,10,hair2)
    for j in range(-1,2):
        gem(-2+j*2.73,36.7-abs(j)*.59,-3.4,4.96,6.79,8.33,hair3 if j!=1 else hair2)
    box(-3.43,38.72,-2,4.85,1.34,3.24,hair4,.65)
    for s in [-1,1]:
        x=-1.92
        loft(berry,(x+s*5.2,31.64,1.48,3.69,3,.62),(x+s*4.5,34.5,1.67,6.13,3.69,.76),
             (x+s*6.3,38.15,1.04,3.22,2.51,.49))
        loft(scarlet,(x+s*3.57,32.44,2.54,4.29,2.51,.58),(x+s*4.32,34.54,2.52,6.5,2.87,.56),
             (x+s*6,37.92,2.02,3.75,2.34,.53))
        rod((x+s*2.01,34.1,3.74),(x+s*5.12,35.41,3.81),.86,red)
        rod((x+s*5,37.34,3.25),(x+s*7.42,37.27,3.09),.53,pink)
        rod((x,33,1.67),(x+s*9,30.44,-1.57),2.48,red)
        rod((x+s*9,30.44,-1.57),(x+s*10.83,24.83,-4.08),2.64,scarlet)
        box(x+s*10.84,24.71,-4.1,2.94,.55,3.08,gold,.56)
    box(-1.85,33.94,3.06,4.09,4.88,4.02,red,.96)
    diamond(-1.86,34.17,5.34,3.63,4.23,.87,gold)
    star(-1.86,34.17,5.87,1.51,gilt)
    # Firefly hairpin.
    rod((5.16,26.67,9.39),(7.73,28.8,8.53),.6,bronze)
    star(6.02,27.16,9.74,1.79,gold)
    diamond(6.01,27.13,10.09,.94,1.31,.34,gilt)
    diamond(7.88,28.78,9.22,1.15,1.37,.61,gilt)

# Whole expressions switch on frame boundaries, keeping pixel edges crisp.
# Keys tuck the unused features inside the skull, with no overlapping surfaces.
def expression(mood):
    if costumed:
        return outfit.face(mood,box,gem,rod,diamond)
    if pilot:
        return eng.face(mood,box,gem,rod,diamond,star)
    if kim:
        return brew.face(mood,gem,diamond,rod,box)
    if queen:
        return lunar.face(mood,gem,diamond,rod,part)
    if ninja:
        return shadow.eyes(mood,box,rod,diamond,gem)
    if wind:
        return duelist.face(mood,box,rod,diamond,star,gem,loft,skin)
    if witch:
        return expression_detail(mood,box,rod,diamond,star,gem)
    for s in (-1,1):
        x=s*3.68
        if mood=='blink':
            # > < : the points of both closed eyes face the nose.
            for j in (-1,1):
                rod((x-s*1.76,23.05,7.86),(x+s*1.98,23.05+j*1.76,7.86),1.06,ink)
            box(x-s*1.66,23.05,7.86,.89,1.03,1.07,ink)
        elif mood=='happy' or (mood=='smirk' and s==1):
            for i in (-1,1):
                rod((x+i*2.1,22.38,7.84),(x+i*.56,23.84,7.84),.86,ink)
            box(x,23.85,7.84,1.39,.82,.81,ink)
            box(x+s*2.35,22.73,7.74,.82,.58,.4,ink)
        elif mood=='hurt':
            for j in (-1,1):
                rod((x-1.47,23+j*1.57,7.88),(x+1.47,23-j*1.57,7.88),.91,ink)
            diamond(x+s*1.61,20.85,7.93,1.64,2.12,.45,'#76d1ff')
        elif mood=='shy':
            rod((x-s*1.84,22.87,7.8),(x-side*.65,22.31,7.8),.72,ink)
            rod((x+s*.55,22.27,7.8),(x+s*2.1,23.11,7.8),.69,ink)
            rod((x-s*1.7,25.16,7.84),(x+s*1.42,24.52,7.84),.46,hair0)
        else:
            focused=mood=='focused'
            sad=mood=='sad'
            wide=mood=='excited'
            h=3.25 if focused else 4.18
            y=22.64 if focused else 23.08
            box(x,y,7.46,4.37,h-.86,.29,white)
            box(x,y,7.52,3.55,h,.23,ink)
            box(x,y,7.61,3.26,h-.54,.22,'#2c478d' if witch else '#81394a')
            box(x,22.32,7.73,2.92,1.91,.18,'#44bff2' if witch else '#f98528')
            box(x,21.76,7.82,2.11,.89,.15,gold)
            box(x,y+.43,7.87,1.69,h-1.65,.21,ink)
            if focused or sad:
                k=1 if focused else -1
                rod((x-s*2.19,y+h*.45-.82*k,7.98),(x+s*2.2,y+h*.45+.69*k,7.98),.99,ink)
                if sad:
                    gem(x+s*.82,21.45,8.1,2.22,.96,.58,'#9be4ff')
                    gem(x+s*1.38,20.29,8.1,.92,1.44,.57,'#80d4ff')
            else:
                box(x,25,7.72,4.27,.94,.47,ink)
                box(x+s*2,24.66,7.74,.91,1.42,.39,ink)
                box(x+s*2.56,25.32,7.71,.76,.59,.34,ink)
            if wide:
                star(x,23.27,8.22,1.79,gilt)
                diamond(x-.22,23.36,8.47,1.45,1.96,.36,white)
            else:
                box(x-.76,y+.91,8.12,.76 if focused else 1.26,.86 if focused else 1.33,.24,white)
                box(x+.87,22.3,8.07,.66,.66,.22,gilt)
        blush=mood in ('shy','happy','smirk','blink')
        box(s*5.32,21.07,7.55,3.23 if blush else 2.16,1.34 if blush else .88,.34,'#ff7c88' if blush else cheek)
        for i in ([-1,0,1] if blush else [0]):
            box(s*5.42+i*.84,21.19,7.76,.44,.68 if blush else .38,.18,'#ffc9af')
    if mood in ('happy','excited','talk','hurt','blink'):
        w={'happy':3.39,'excited':2.19,'hurt':2.85,'talk':1.66,'blink':2.56}[mood]
        box(0,20.38,7.63,w,1.52,.39,pelt)
        box(0,19.6,7.55,w*.66,.56,.38,pelt)
        box(0,19.98,7.87,w*.74,.65,.23,pink)
        if mood=='happy':
            box(0,20.86,7.9,2.87,.42,.26,white)
    elif mood=='focused':
        box(0,20.42,7.59,2.14,.55,.39,leather)
    elif mood=='sad':
        box(0,20.56,7.58,1.4,.51,.37,leather)
        for s in (-1,1):
            box(s*.98,20.18,7.55,.61,.53,.35,leather)
    else:
        box(0,20.21,7.58,1.34,.45,.36,leather)
        for s in (-1,1):
            box(s*.77,20.53,7.55,.6,.47,.36,leather)
        if mood=='smirk':
            box(1.26,20.96,7.67,.57,.6,.32,leather)

expressions={}
moods=('calm','blink','happy','shy','excited','smirk','focused','sad','hurt','talk')
if dragon:
    moods+=('dream','aura','sleep','guard','chant','observe')
if elf:
    moods+=('aim','whistle','listen','wink','sleep','volley')
if knight:
    moods+=('vow','blush','brave','wink','sleep','guard')
if pilot:
    moods+=('wink','beat','overdrive','sleep','grin','curious','wonder','left','right','glee','oops')
if kim:
    moods+=brew.moods
elif queen:
    moods+=lunar.moods
if ninja:
    moods+=('peek','vanish','cat','meditate','startled','dash')
if wind:
    moods+=('challenge','puff','gust','grin','whistle','dash')
if witch:
    moods+=('reading','doze','startle','frost','bashful','delight')
for mood in moods:
    first=len(part.verts)
    expression(mood)
    expressions[mood]=range(first,len(part.verts))
part.build()

if kim:
    begin('cell',at_grip(brew.socket))
    brew.cell(relative_gem,relative_box)
    part.build()
    for side,suffix in ((-1,'.R'),(1,'.L')):
        begin('foxEar'+suffix,(side*10,37.3,0))
        brew.ear(side,loft,rod)
        part.build()
    begin('brush',(0,9,-4))
    brew.brush(part,islands['brush'])
    part.build()
if elf:
    for sign,suffix in ((-1,'.R'),(1,'.L')):
        begin('elfEar'+suffix,(sign*9,22,3))
        outfit.ear(sign,gem,rod,diamond,connect,skin)
        part.build()
if knight:
    begin('plume',(0,34,0))
    outfit.plume(connect,islands['plume'])
    part.build()
rig=bind_keeper(scene,cast,root,parts,islands,shadow.path if ninja else None)
verify_rig(scene,rig,parts)
if costumed:
    clips=outfit.showcase(scene,rig)
    walk=clips.pop('walk')
elif pilot:
    clips=eng.showcase(scene,rig,parts)
    walk=clips.pop('walk')
elif kim:
    clips=brew.showcase(scene,rig)
    walk=clips.pop('walk')
elif queen:
    clips=lunar.showcase(scene,rig)
    walk=clips.pop('walk')
else:
    walk=animate_walk(scene,rig,parts,ninja)
    clips=shadow.showcase(scene,rig) if ninja else showcase(scene,rig,witch,wind)

# Each limb is rigidly weighted. Export armature-relative rest coordinates and
# one shared face mesh per expression, using the same vertices as the shape keys.
colors=list(swatches)
bones=list(rig.data.bones)
joints=[[b.name,bones.index(b.parent) if b.parent else -1,*game(b.head_local)] for b in bones]
xyz,weights,triangles=[],[],{'body':[]}
for name,ob in parts.items():
    mesh=ob.data
    mesh.calc_loop_triangles()
    base=len(weights)
    for v in mesh.vertices:
        xyz.extend(game(v.co+ob.location))
        group=ob.vertex_groups[v.groups[0].group].name
        weights.append(rig.data.bones.find(group))
    for tri in mesh.loop_triangles:
        section='body'
        if pilot:
            if name=='armor':section='armor'
            elif name=='body':section='pilot'
        if name=='head':
            section=next((m for m,r in expressions.items() if tri.vertices[0] in r),'body')
        triangles.setdefault(section,[]).extend((colors.index(mesh.materials[tri.material_index].name),
                                                *(base+i for i in tri.vertices)))
payload=dict(colors=colors,bones=joints,xyz=xyz,weights=weights,triangles=triangles,walk=walk,**clips)
if ninja:
    payload['tip']=list(shadow.center)
if queen:
    payload['tip']=list(lunar.tip)
if kim:
    payload['tip']=list(brew.tip)
if costumed:
    payload['tip']=list(outfit.core)
if dragon:
    payload['drake']=outfit.drake
if wind:
    # Attach the in-game glint to the exact center of the last blade ring.
    blade=parts['lantern'].data.vertices
    payload['tip']=game(sum((blade[i].co for i in range(-14,-8)),Vector())/6)
(ROOT/'js'/(asset+'-mesh.js')).write_text(
    '// Generated in Blender by tools/keeper.py. Bones: name, parent, rest xyz. Triangles: color, a, b, c.\n'
    +'window.'+asset+'Mesh='+json.dumps(payload,separators=(',',':'))+';\n',encoding='utf-8')

head=parts['head']
# The inflated cheeks extend beyond the neutral jaw. Fold them inside the
# head when inactive so their silhouette cannot leak into the other faces.
puff_coords={i:head.data.vertices[i].co.copy() for i in expressions.get('puff',())}
for mood,indices in expressions.items():
    if mood!='calm':
        for i in indices:
            if mood=='puff':
                head.data.vertices[i].co=(0,0,4)
            else:
                head.data.vertices[i].co.y+=2.8
basis=head.shape_key_add(name='Basis')
face_keys={}
for mood,indices in expressions.items():
    if mood=='calm':
        continue
    key=head.shape_key_add(name=mood,from_mix=False)
    for i in expressions['calm']:
        key.data[i].co.y+=2.8
    for i in indices:
        if mood=='puff':
            key.data[i].co=puff_coords[i]
        else:
            key.data[i].co.y-=2.8
    face_keys[mood]=key

sequence=[(1,'calm'),(11,'blink'),(16,'calm'),(27,'happy'),(42,'smirk'),
          (51,'blink'),(56,'excited'),(68,'calm'),(75,'focused'),(87,'blink'),(92,'calm'),(97,'calm')]
if witch:
    sequence=[(1,'calm'),(9,'blink'),(13,'reading'),(21,'doze'),(28,'startle'),
              (36,'bashful'),(45,'delight'),(51,'blink'),(55,'frost'),(67,'happy'),
              (75,'focused'),(87,'blink'),(92,'calm'),(97,'calm')]
if wind:
    sequence=[(1,'calm'),(6,'blink'),(8,'grin'),(11,'puff'),(25,'focused'),(34,'smirk'),
              (39,'focused'),(46,'challenge'),(51,'focused'),(56,'gust'),(64,'excited'),(70,'happy'),
              (75,'dash'),(85,'blink'),(88,'whistle'),(94,'calm'),(97,'calm')]
if ninja:
    sequence=shadow.faces
if queen:
    sequence=lunar.sequence
if pilot:
    sequence=eng.sequence
elif costumed:
    sequence=outfit.sequence
elif kim:
    sequence=brew.sequence
for frame,mood in sequence:
    scene.timeline_markers.new(mood,frame=frame)
    for key_name,key in face_keys.items():
        key.value=float(key_name==mood)
        key.keyframe_insert(data_path='value',frame=frame)
action=head.data.shape_keys.animation_data.action
action.name=name_vn+' • Biểu cảm'
for layer in action.layers:
    for strip in layer.strips:
        for bag in strip.channelbags:
            for curve in bag.fcurves:
                for point in curve.keyframe_points:
                    point.interpolation='CONSTANT'
scene.frame_set(1)

# Presentation rig and studio are kept out of the game geometry.
def pedestal(radius,height,z,c):
    mesh=bpy.data.meshes.new('Đế')
    bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=32,radius1=radius,radius2=radius,depth=height)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(material(c))
    ob=bpy.data.objects.new('Đế',mesh)
    studio.objects.link(ob)
    ob.location.z=z
pedestal(15.12,1.32,-1.48,'#31253f')
pedestal(15.24,.36,-.77,gold)
pedestal(14.98,.59,-.295,'#49436b')
pedestal(13.45,.03,-.012,'#625478')
def aim(ob,xyz):
    ob.rotation_euler=(Vector(xyz)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,power,size,tint,local=False):
    data=bpy.data.lights.new(name,'POINT' if local else 'AREA')
    ob=bpy.data.objects.new(name,data)
    studio.objects.link(ob)
    ob.location=loc
    data.color=tint
    data.energy=power
    if local:
        data.shadow_soft_size=size
        ob.parent=rig
        ob.parent_type='BONE'
        ob.parent_bone='lantern'
        if dragon:
            ob.location=(0,-5,4)
            data.color=(.14,.92,1)
        if elf:
            ob.location=(-4,-5,3)
            data.color=(.24,1,.51)
        if knight:
            ob.location=(0,-5.3,6.2)
            data.color=(1,.24,.035)
        if wind:
            ob.location=(-6,-13,4)
            data.color=(.15,1,.68)
        if ninja:
            ob.location=(-2,-8,3)
            data.color=(1,.32,.68)
        if queen:
            ob.location=(-6,-10,5)
            data.color=(1,.06,.18)
        if pilot:
            ob.location=(0,-6,3)
            data.color=(.12,.8,1)
        if kim:
            ob.location=(-1,-8,10)
            data.color=(.18,1,.63)
        if witch:
            ob.location=(-4,-14,1)
            data.color=(.14,.74,1)
    else:
        data.shape='DISK'
        data.size=size
        aim(ob,(0,0,21))
light('Key',(-33,-49,65),42000,44,(1,.81,.71))
light('Fill',(35,-38,34),23000,40,(.69,.79,1))
light('Rim',(18,26,49),47000,26,(1,.62,.43))
light('Đèn',(0,0,0),680,3.8,(1,.42,.035),True)
for frame,energy in [(1,680),(52,540),(58,5200),(63,3100),(68,680),(97,680)]:
    bpy.data.lights['Đèn'].energy=energy
    bpy.data.lights['Đèn'].keyframe_insert(data_path='energy',frame=frame)
cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Portrait'))
studio.objects.link(cam)
scene.camera=cam
cam.location=(-64,-98,46) if ninja else (-13,-110,44) if wind else (-34,-105,51)
aim(cam,(-.65,0,21 if witch else 18.55))
cam.data.type='ORTHO'
cam.data.ortho_scale=56 if witch else 49
if queen:
    cam.location=(-21,-124,42)
    for f,z,scale in [(1,21,63),(57,21,63),(77,21,71),(93,21,67),(114,27,87),(139,21,63),(241,21,63)]:
        aim(cam,(-2,0,z))
        cam.keyframe_insert(data_path='rotation_euler',frame=f)
        cam.data.ortho_scale=scale
        cam.data.keyframe_insert(data_path='ortho_scale',frame=f)
    lunar.magic(scene,rig)
    scene.frame_set(21)
if ninja:
    aim(cam,(-4,0,20))
    shadow.firefly_preview(scene,parts['lantern'])
    scene.frame_set(4)
    cam.data.ortho_scale=63
scene.world=bpy.data.worlds.new('Twilight')
if kim:
    cam.location=(-45,-115,42)
    aim(cam,(0,0,22))
    cam.data.ortho_scale=62
    brew.studio(scene,rig)
    scene.frame_set(4)
if pilot:
    cam.location=(-31,-112,43)
    aim(cam,(0,0,17))
    cam.data.ortho_scale=50
    eng.studio(scene,studio,material)
if costumed:
    cam.location=(-26,-110,43)
    aim(cam,(-1,0,21))
    cam.data.ortho_scale=50
    outfit.studio(scene,studio,material,rig)
if not scene.world.node_tree:
    scene.world.use_nodes=True
background=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
background.inputs['Color'].default_value=(.018,.018,.055,1)
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.resolution_x=896
scene.render.resolution_y=960
if ninja:
    scene.render.resolution_x,scene.render.resolution_y=1296,936
if queen:
    scene.render.resolution_x,scene.render.resolution_y=1176,940
scene.render.resolution_percentage=100
scene.render.filepath=str(out/(stem+'.png'))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='MATERIAL'
            view.overlay.show_overlays=False
            view.region_3d.view_distance=58
            view.region_3d.view_location=(0,0,18)
            view.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            view.region_3d.view_perspective='ORTHO'
scene.name=name_vn+(' • Chém · Hất · Q · Lướt' if wind else ' • Đi bộ · Q · Lướt')
if queen:scene.name=name_vn+' • Ngai trăng · Gặt đóm · Q'
if kim:scene.name=name_vn+' • Đóm máy · Bão Giả Kim'
if dragon:scene.name=name_vn+' • Long nhân · Long châu · Tam linh'
if elf:scene.name=name_vn+' • Elf rừng · Cung lá · Mưa Tên'
if knight:scene.name=name_vn+' • Tuyên thệ · Phóng đóm · Khiên lửa'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/(stem+'.blend')))
if '--render' in args:
    bpy.ops.render.render(write_still=True)
