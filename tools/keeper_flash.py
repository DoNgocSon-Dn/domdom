"""Blender preview of the Keeper's Q alongside the hero. No web dependencies.
blender -b Nguoi-Gac-Den.blend --python-exit-code 1 -P tools/keeper_flash.py -- --render
"""
import bpy, sys, math
from math import pi, cos, sin, tau
from mathutils import Vector
from pathlib import Path

scene=bpy.context.scene
if not bpy.app.background or not scene.name.startswith('Gác Đèn • Đi bộ'):
    raise RuntimeError('Open the character .blend in a separate background process.')
out=Path(bpy.data.filepath).parent
scene.name='Gác Đèn • Q • Đom đóm'
scene.frame_start,scene.frame_end=41,88
scene.timeline_markers.clear()
for frame,title in [(41,'Tụ sáng'),(56,'Đèn Bừng Sáng'),(62,'Vòng sáng'),(76,'Tan thành đóm')]:
    scene.timeline_markers.new(title,frame=frame)
# Continue to show the original cast after the flash settles.
rig=next(ob for ob in scene.objects if ob.type=='ARMATURE')
action=rig.animation_data.action.copy()
action.name='Q • Trình diễn'
rig.animation_data.action=action
def trim(action):
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for i in reversed(range(len(curve.keyframe_points))):
                        p=curve.keyframe_points[i]
                        if p.co.x<49 or p.co.x>70:
                            curve.keyframe_points.remove(p,fast=True)
                    curve.update()
trim(action)
keys=bpy.data.objects['head'].data.shape_keys
keys.animation_data_clear()
for frame,mood in [(41,'calm'),(50,'blink'),(55,'excited'),(70,'happy'),(80,'calm'),(89,'calm')]:
    for key in list(keys.key_blocks)[1:]:
        key.value=float(key.name==mood)
        key.keyframe_insert(data_path='value',frame=frame)
for layer in keys.animation_data.action.layers:
    for strip in layer.strips:
        for bag in strip.channelbags:
            for curve in bag.fcurves:
                for p in curve.keyframe_points:
                    p.interpolation='CONSTANT'

def collection(label,parent):
    c=bpy.data.collections.new(label)
    parent.children.link(c)
    return c
fx=collection('03 • Q – Đèn Bừng Sáng',scene.collection)
seal=collection('01 • Vòng sáng',fx)
petals=collection('02 • Mười hai tia nắng',fx)
stars=collection('03 • Sao và đom đóm',fx)
def make(name,geo,group,parent=None):
    ob=bpy.data.objects.new(name,geo)
    group.objects.link(ob)
    ob.parent=parent
    return ob
pivot=make('Q • Di chuyển cả hiệu ứng',None,fx)
pivot.location=(43,0,17)
pivot.rotation_euler.x=.82
def color(name,hex_value,glow):
    mat=bpy.data.materials.new(name)
    rgb=tuple((int(hex_value[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    mat.diffuse_color=rgb
    if not mat.node_tree:
        mat.use_nodes=True
    shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=rgb
    shader.inputs['Emission Color'].default_value=rgb
    shader.inputs['Emission Strength'].default_value=glow
    return mat
warm=color('Q • Mật ong','ff8d17',1.42)
gold=color('Q • Nắng vàng','ffbe21',2.25)
lemon=color('Q • Hào quang','ffec78',3.55)
white=color('Q • Lõi sáng','ffffdf',6.3)
def mesh(name,points,faces,mats,group,parent=pivot):
    data=bpy.data.meshes.new(name)
    data.from_pydata(points,[],faces)
    for mat in mats:
        data.materials.append(mat)
    for p in data.polygons:
        p.material_index=p.index%len(mats)
    data.update()
    return make(name,data,group,parent)
def polar(a,r,z=0):
    return (r*cos(a),r*sin(a),z)
def key(ob,attr,frame,value):
    if attr=='scale' and not isinstance(value,tuple):
        value=(value,)*3
    setattr(ob,attr,value)
    ob.keyframe_insert(data_path=attr,frame=frame)
def pulse(ob,times):
    for frame,value in times:
        key(ob,'scale',frame,max(.0001,value))
def glint(name,x,y,z,size,mats,parent=pivot,twist=0):
    points=[(0,0,.31*size),(0,0,-.31*size)]
    for i in range(8):
        a=i*pi/4+twist
        r=(.19 if i%2 else 1)*size
        points.append((r*cos(a)*.76,r*sin(a),0))
    faces=[]
    for i in range(8):
        a,b=i+2,(i+1)%8+2
        faces.extend([(0,a,b),(1,b,a)])
    ob=mesh(name,points,faces,mats,stars,parent)
    ob.location=(x,y,z)
    return ob
# A small light spirit, with separate wings, a glowing belly and a spiral flight.
seal.name='01 • Vòng sáng'
petals.name='02 • Đóm nhỏ'
stars.name='03 • Bụi sao'
pivot.location=(42,0,17)
pivot.rotation_euler.x=1.245
mint=color('Q • Sương ngọc','65ffdd',1.75)
ice=color('Q • Ngọc sáng','aefff4',1.86)
blush=color('Q • Má hồng','ff8b85',.44)
caramel=color('Q • Viền mật','bd5229',.12)
ink=color('Q • Mắt nâu','391b36',.035)
honey=color('Q • Mật vàng','ffaf31',.63)
cream=color('Q • Kem','fff3ba',1.36)
wing_base=color('Q • Men lam','279fb9',.88)
def blob(name,loc,radii,mat,parent,group=petals):
    verts,faces=[],[]
    for j in range(13):
        a=-pi*.5+.001+j*(pi-.002)/12
        for i in range(24):
            t=i*tau/24
            verts.append((cos(a)*cos(t)*radii[0],cos(a)*sin(t)*radii[1],sin(a)*radii[2]))
    for j in range(12):
        for i in range(24):
            u,v=j*24+i,j*24+(i+1)%24
            faces.append((u,v,v+24,u+24))
    ob=mesh(name,verts,faces,[mat],group,parent)
    ob.location=loc
    for p in ob.data.polygons:
        p.use_smooth=True
    return ob
def strand(name,path,radius,mat,parent,group=stars):
    curve=bpy.data.curves.new(name,'CURVE')
    curve.dimensions='3D'
    curve.bevel_depth=radius
    curve.bevel_resolution=2
    curve.resolution_u=2
    curve.materials.append(mat)
    spline=curve.splines.new('POLY')
    spline.points.add(len(path)-1)
    for slot,(x,y,z,r) in zip(spline.points,path):
        slot.co=(x,y,z,1)
        slot.radius=r
    return make(name,curve,group,parent)

bug=make('Bé đóm • Nhún',None,petals,pivot)
for frame,pos,size,tilt in [(41,(0,-.6,0),.66,-.12),(48,(-1,1,1),.82,.1),
        (54,(0,-2.6,0),.58,-.06),(59,(.45,1.3,2),1.18,-.14),
        (64,(0,1,2),1.05,.09),(74,(-1,2,1),.91,.16),(81,(.76,.4,1),.79,-.07),(89,(0,-.6,0),.66,-.12)]:
    key(bug,'location',frame,pos)
    key(bug,'scale',frame,size)
    key(bug,'rotation_euler',frame,(.025,.1*sin(frame),tilt))
blob('Thân đóm',(0,-1.8,-.15),(2.41,3.25,2.28),caramel,bug)
blob('Lõi lân tinh',(0,-3.49,.15),(2.27,2.94,2.16),lemon,bug)
blob('Giọt nắng',(0,-3.98,1.27),(1.84,1.76,1.25),white,bug)
blob('Má tròn',(0,1.56,.42),(3.64,3.17,2.69),honey,bug)
blob('Mặt',(0,1.26,1.39),(3.32,2.47,2.28),cream,bug)
for sign in (-1,1):
    x=sign*1.39
    eye=blob('Mắt hạt đậu',(x,1.5,3.45),(.49,.74,.3),ink,bug)
    spot=blob('Long lanh',(x-.1,1.76,3.75),(.16,.17,.07),white,bug)
    for f,blink in [(41,1),(51,1),(52,.08),(54,.08),(55,1),(78,1),(79,.08),(80,1),(89,1)]:
        key(eye,'scale',f,(1,blink,1));key(spot,'scale',f,(blink,blink,blink))
    blob('Má đào',(sign*2.13,.57,3.12),(.58,.29,.24),blush,bug)
    strand('Râu',[(sign*(1+1.86*t*t),3.79+2.85*t-.44*t*t,.23,.93-.49*t)
                  for t in [j/18 for j in range(19)]],.176,caramel,bug,petals)
    blob('Hạt sáng',(sign*2.86,6.2,.24),(.46,.46,.46),gold,bug)
    # Layered, curved wing lobes with tapered illuminated veins.
    hinge=make('Cánh trái' if sign<0 else 'Cánh phải',None,petals,bug)
    hinge.location=(sign*1.57,-.43,-.85)
    for frame in range(41,90,2):
        key(hinge,'rotation_euler',frame,(0,sign*(.25+.41*sin((frame-41)*tau/8)),sign*.13*cos((frame-41)*tau/8)))
    for lower in (False,True):
        wing=make('Cánh dưới' if lower else 'Cánh trên',None,petals,hinge)
        wing.rotation_euler.z=sign*(-.5 if lower else .47)
        length=6.28 if lower else 8.2
        width=1.76 if lower else 2.28
        def wing_point(t,v):
            w=width*sin(pi*t)**.54*(.55+.65*t)
            return (sign*length*t,.74*t*t+v*w,.82*sin(pi*t)+.27*(1-v*v))
        verts=[wing_point(i/32,j/4-1) for i in range(33) for j in range(9)]
        faces=[(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j) for i in range(32) for j in range(8)]
        sheet=mesh('Cánh sương',verts,faces,[wing_base,mint,ice],petals,wing)
        for p in sheet.data.polygons:
            p.material_index=(0 if p.index%8<2 else 1 if p.index%8<6 else 2)
        for v in (-1,1,.06):
            strand('Viền cánh',[(*wing_point(i/32,v),sin(pi*i/32)**.5) for i in range(33)],
                   .113 if v!=.06 else .087,white,wing,petals)
strand('Miệng cười',[(.52*cos(j*pi/16),.94-.35*sin(j*pi/16),3.69,1) for j in range(17)],.121,ink,bug,petals)
# Curved, tapered sweeps. The tails spiral in depth rather than forming a flat seal.
swirls=make('Vệt sáng xoáy',None,seal,pivot)
for f,r in [(41,.25),(50,.66),(54,.23),(60,1.01),(68,1.05),(82,1.26),(89,1.29)]:
    key(swirls,'scale',f,(r,r,r))
for f,a in [(41,-1.8),(54,-1.1),(64,.33),(80,1.02),(89,1.2)]:
    key(swirls,'rotation_euler',f,(0,0,a))
for i in range(6):
    a=i*tau/6+.15
    def sweep(t,offset):
        b=a-1.27*(1-t)+offset
        radius=7.8+9*t+1.25*sin(pi*t)
        return polar(b,radius,-1.36+2.72*sin(2*pi*t+i))
    for layer in range(3):
        path=[(*sweep(j/56,layer*.041),(.08+.92*sin(j/56*pi)**1.24)*(.41+.74*j/56)) for j in range(57)]
        ray=strand('Dải lụa',path,[.27,.122,.065][layer],([gold,lemon,white] if i%2==0 else [wing_base,mint,ice])[layer],swirls,seal)
        for f,power in [(41,0),(47,.33),(54,.15),(60,.99),(68,.86),(78,0),(89,0)]:
            ray.data.bevel_depth=power*[.27,.122,.065][layer]
            ray.data.keyframe_insert(data_path='bevel_depth',frame=f)
    pt=sweep(1,0)
    tip=glint('Sao dẫn',*pt,1.82,[white,lemon if i%2==0 else mint],swirls,-a+.15)
    pulse(tip,[(41,0),(48,.33),(54,.18),(59+i%3,1.45),(67,.81),(74,.32),(78,0),(89,0)])
    for j in range(8):
        x,y,z=sweep(1-j*.091,-.046-.052*cos(i*72+j))
        size=.246-.018*j
        bead=blob('Đuôi sao',(x,y,z),(size,size,size),lemon if i%2==0 else mint,swirls,seal)
        pulse(bead,[(41,0),(53,.11),(60,1),(70,.56),(79,0),(89,0)])

# Two gently inclined, expanding rings below the hovering light.
base=make('Sóng lan',None,seal,None)
base.location=(42,0,1.83)
base.rotation_euler.x=.065
for j in range(3):
    hoop_points=[(*polar(tau*k/144,18-j*1.02,.14*j),1) for k in range(145)]
    ring=strand('Vòng sóng',hoop_points,(.118,.062,.105)[j],(gold,lemon,mint)[j],base,seal)
    pulse(ring,[(41,.15),(47,.54),(54,.32),(61+j,1.04),(81,1.22),(89,.15)])
    for f,power in [(41,0),(47,.45),(53,.45),(61,1),(70,.67),(80,0),(89,0)]:
        ring.data.bevel_depth=power*(.118,.062,.105)[j]
        ring.data.keyframe_insert(data_path='bevel_depth',frame=f)
for i in range(58):
    a=i*2.399963
    r=12.41+(i*7%10)
    mat=[mint,lemon,cream,gold,white][i%5]
    if i%3==0:
        ob=glint('Sao rơi',0,0,1,.57+.19*(i%5),[mat,white],pivot,.23*cos(i))
    else:
        d=.083+.042*(i%4)
        ob=blob('Bụi đom đóm',(0,0,0),(d,d,d),mat,pivot,stars)
    delay=i%6
    for f,p in [(41,polar(a,r*.66,1)),(53,polar(a+.86,3.2,.3)),(56,polar(a+.94,4.2,1)),
                (63+delay,polar(a+1.06,r*.86,2+i%6)),(78+delay,polar(a+1.56,r,3+i%7)),(89,polar(a,r*.66,1))]:
        key(ob,'location',f,p)
    pulse(ob,[(41,0),(46+delay,.81),(52,.62),(54,0),(56+delay,1.04),(70,.87),(77+delay,0),(89,0)])
def magic_light(label,pos,rgb,power,radius):
    lamp=bpy.data.lights.new(label,'POINT')
    lamp.color=rgb
    lamp.shadow_soft_size=radius
    lamp.use_shadow=False
    src=make(label,lamp,fx)
    src.location=pos
    for f,k in [(41,.17),(50,.34),(54,.09),(58,1),(63,.79),(77,.23),(89,.17)]:
        lamp.energy=power*k
        lamp.keyframe_insert(data_path='energy',frame=f)
magic_light('Hắt sáng lên má',(-12,-12,16),(1,.4,.065),2850,6)
magic_light('Viền cánh',(19,6,21),(.18,.87,1),4600,12)
magic_light('Bóng đóm',(37,-4,9),(1,.49,.068),2000,7)
# Prevent negative scale / position overshoot while the glyphs are hidden.
for ob in fx.all_objects:
    if not ob.animation_data:
        continue
    for layer in ob.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for p in curve.keyframe_points:
                        p.handle_left_type=p.handle_right_type='AUTO_CLAMPED'

cam=scene.camera
cam.location=(10,-108,48)
target=Vector((22,0,18.55))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale=91
scene.render.resolution_x=1480
scene.render.resolution_y=872
scene.cycles.samples=8
scene.render.filepath=str(out/'Gac-Den-Q.png')
# Soft optical halo on the brightest stars only, preserving the silhouette.
comp=bpy.data.node_groups.new('Q • Ánh đèn','CompositorNodeTree')
scene.compositing_node_group=comp
comp.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
src=comp.nodes.new('CompositorNodeRLayers')
glare=comp.nodes.new('CompositorNodeGlare')
glare.inputs['Type'].default_value='Fog Glow'
glare.inputs['Threshold'].default_value=1.42
glare.inputs['Size'].default_value=.66
glare.inputs['Strength'].default_value=1.93
glare.inputs['Tint'].default_value=(1,.92,.74,1)
dst=comp.nodes.new('NodeGroupOutput')
src.location=(-380,40)
glare.location=(-80,40)
dst.location=(220,40)
comp.links.new(src.outputs[0],glare.inputs[0])
comp.links.new(glare.outputs[0],dst.inputs[0])
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_location=target
            v.region_3d.view_distance=61
            v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
scene.frame_set(62)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Gac-Den-Q.blend'))
if '--render' in sys.argv:
    bpy.ops.render.render(write_still=True)
