"""Blender -b Ninja-Bong-Dem.blend -P tools/ninja_showcase.py -- --render"""
import bpy, bmesh, math, sys
from pathlib import Path
from math import sin, cos, tau, pi
from mathutils import Vector

scene=bpy.context.scene
source=Path(bpy.data.filepath)
if not bpy.app.background or source.stem!='Ninja-Bong-Dem':
    raise RuntimeError('Use a background copy of Ninja-Bong-Dem.blend')
scene.name='Miêu Nữ • Q • Ẩn Thân Phân Thân'
for c in scene.collection.children:
    if c.name.startswith('03 •'):
        c.hide_viewport=c.hide_render=True
group=bpy.data.collections.new('04 • Phân thân và đóm anh đào')
scene.collection.children.link(group)


def obj(name,data=None,parent=None,xyz=(0,0,0)):
    ob=bpy.data.objects.new(name,data)
    group.objects.link(ob)
    ob.parent=parent
    ob.location=xyz
    return ob


def key(ob,f,**values):
    for k,v in values.items():
        setattr(ob,k,v)
        ob.keyframe_insert(data_path=k,frame=f)


def scale(ob,pairs):
    for f,k in pairs:
        key(ob,f,scale=(k,)*3)


def emit(name,color,power):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    if not m.node_tree:m.use_nodes=True
    n=m.node_tree.nodes
    e=n.new('ShaderNodeEmission')
    e.inputs[0].default_value=(*color,1)
    e.inputs[1].default_value=power
    m.node_tree.links.new(e.outputs[0],n.get('Material Output').inputs[0])
    return m


rose=emit('Phấn đào',(1,.075,.31),2.4)
peach=emit('Cánh hồng',(1,.36,.67),2.3)
cream=emit('Nhụy vàng',(1,.68,.22),4.5)
lilac=emit('Ánh tím',(.49,.15,1),2.4)
white=emit('Hạt sáng',(1,.83,.61),6)
dim=emit('Đường ấn',(.32,.047,.54),1.2)


def poly(name,pts,faces,materials):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],faces)
    for m in materials:mesh.materials.append(m)
    for i,p in enumerate(mesh.polygons):p.material_index=i%len(materials)
    return mesh


def line(parent,name,points,w,mat,taper=False):
    data=bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    data.bevel_depth=w
    data.bevel_resolution=2
    data.materials.append(mat)
    spline=data.splines.new('POLY')
    spline.points.add(len(points)-1)
    for i,(p,v) in enumerate(zip(spline.points,points)):
        p.co=(*v,1)
        if taper:p.radius=.015+.985*(i/(len(points)-1))**1.7
    return obj(name,data,parent)


def orbit(a,r,z):return (r*cos(a),r*sin(a),z)


def arc(parent,r,z,w,mat,a=0,length=tau):
    return line(parent,'Vành ấn',[orbit(a+length*i/96,r,z) for i in range(97)],w,mat,length<tau)


def sphere(name,mat):
    data=bpy.data.meshes.new(name)
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    bm.to_mesh(data)
    bm.free()
    data.materials.append(mat)
    return data


# Folded petals, inner ridge and split outer tip.
rim=[(0,0,0),(.26,-.34,.09),(.68,-.42,.18),(1,-.2,.27),(.83,0,.24),
     (1,.2,.27),(.68,.42,.18),(.26,.34,.09),(.51,0,-.14)]
petals=[poly('Cánh hoa',rim,[(i,(i+1)%8,8) for i in range(8)],p)
        for p in [(rose,peach),(lilac,peach),(peach,cream)]]
spark=sphere('Bụi vàng',cream)
core=sphere('Tim đóm',white)
jewel=poly('Tinh tú',[(0,0,1),(.48,0,0),(0,.48,0),(-.48,0,0),(0,-.48,0),(0,0,-1)],
           [(i,1+i%4,j) for i in range(1,5) for j in (0,5)],[cream,peach])

# Give the decoy its own armature and facial animation on the same clock as the game.
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sakura_ninja import decoy_pose,decoy_faces
from keeper_actions import insert_pose
scene.frame_set(57)
rig=next(ob for ob in scene.objects if ob.type=='ARMATURE')
stage=obj('Q • Vùng phân thân',xyz=(55,0,0))
clone=obj('Ảnh miêu',parent=stage)
spirit=rig.copy()
spirit.data=rig.data.copy()
spirit.animation_data_clear()
spirit.name='Ảnh miêu • Xương'
group.objects.link(spirit)
spirit.parent=clone
for f in range(73):
    insert_pose(spirit,56+f,decoy_pose(f))
spirit.animation_data.action.name='Ảnh miêu • Ngoắc tay · Thu mình · Bật nhảy'
tones={}
for source_obj in [o for o in scene.objects if o.parent==rig and o.type=='MESH']:
    part=source_obj.copy()
    mesh=part.data=source_obj.data.copy()
    part.name='Bóng • '+source_obj.name
    group.objects.link(part)
    part.parent=spirit
    for mod in part.modifiers:
        if mod.type=='ARMATURE':mod.object=spirit
    if mesh.shape_keys:
        keys=mesh.shape_keys
        keys.animation_data_clear()
        for f,mood in decoy_faces:
            for block in list(keys.key_blocks)[1:]:
                block.value=float(block.name==mood)
                block.keyframe_insert(data_path='value',frame=56+f)
        keys.animation_data.action.name='Ảnh miêu • Mắt mèo'
        for layer in keys.animation_data.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        for pt in curve.keyframe_points:pt.interpolation='CONSTANT'
    for i,m in enumerate(mesh.materials):
        if m.name not in tones:
            rgb=m.diffuse_color
            v=.45*rgb[0]+.32*rgb[1]+.23*rgb[2]
            mat=m.copy()
            mat.name='Hồn • '+m.name
            tint=(.047+v*.93+.16*rgb[0],.009+v*.46,.142+v*.76+.49*rgb[2],1)
            mat.diffuse_color=tint
            bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            bs.inputs['Base Color'].default_value=tint
            bs.inputs['Emission Color'].default_value=tint
            bs.inputs['Emission Strength'].default_value=.54
            tones[m.name]=mat
        mesh.materials[i]=tones[m.name]
scale(clone,[(49,0),(55,0),(62,1.06),(69,1),(119,1),(126,1),(129,0)])
for f in range(49,153,3):
    key(clone,f,location=(0,0,1.8+.92*sin(f*.16)),rotation_euler=(0,0,.14*sin(f*.12)))
# Keep the caster out of the unrelated dash and idle demos.
for block in (rig,bpy.data.objects['head'].data.shape_keys,bpy.data.lights['Đèn']):
    for layer in block.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for i in reversed(range(len(curve.keyframe_points))):
                        if curve.keyframe_points[i].co.x>69:
                            curve.keyframe_points.remove(curve.keyframe_points[i],fast=True)
                    curve.update()

seal=obj('Ấn hoa năm cánh',parent=stage)
scale(seal,[(49,0),(55,0),(66,1.07),(73,1),(120,1),(128,.25),(130,0)])
for r,w,mat in [(25,.11,peach),(24.44,.056,rose),(21.8,.065,lilac),(14,.08,dim)]:
    arc(seal,r,.27,w,mat)
for i in range(5):
    a=i*tau/5
    for s in (-1,1):
        pts=[]
        for k in range(37):
            t=k/36
            pts.append(orbit(a+s*(.41*sin(t*pi)**.72+.078*t),5+16*t,.36))
        line(seal,'Pháp ấn hoa đào',pts,.1,peach,True)
    arc(seal,23.2,.42,.26,cream,a-.68,.7)
    dot=obj('Ngọc',jewel,seal,orbit(a,23.2,.63))
    dot.scale=(1.4,1.4,1.5)
for f in (49,152):key(seal,f,rotation_euler=(0,0,.017*(f-49)))

# Three-dimensional paths rise around the clone, with five winged lights.
for i in range(5):
    a=i*tau/5
    carrier=obj('Đường bay '+str(i+1),parent=stage)
    angle=lambda f:a+tau*(f-55)/61
    for f in range(49,132,2):
        u=min(1,max(0,(f-50)/7))
        r=(1-u)*55
        key(carrier,f,location=(-r,0,0),rotation_euler=(0,0,angle(f)))
    scale(carrier,[(49,0),(52,.55),(56,.17),(68,1),(116,1),(127,.12),(130,0)])
    def path(u):
        return orbit(-1.5*u,20+1.8*sin(a+u*2),6+i*5.4+4*sin(3*u+a))
    line(carrier,'Vệt lụa sáng',[path(1-k/40) for k in range(41)],.22,[rose,lilac,peach][i%3],True)
    fly=obj('Đóm linh',core,carrier,path(0))
    fly.scale=(.88,)*3
    for side in (-1,1):
        wing=obj('Cánh đóm',petals[2],fly)
        wing.scale=(2.85,1.68,1.64)
        for f in range(49,132,2):
            key(wing,f,rotation_euler=(.5,-.65+.45*sin(f*1.47+i),side*1.23))
    for j in range(9):
        p=Vector(path(.09+j*.1))+Vector((sin(i+j),cos(i-j),.86*sin(j*4)))
        mote=obj('Phấn sao',spark,carrier,p)
        mote.scale=(.31-.027*j,)*3

# Burst: curled petal paths, flashes and a spreading pair of shockwaves.
burst=obj('Vụ nổ',parent=stage,xyz=(0,0,1))
for i in range(5):
    arc(burst,31,0,.28,peach,i*tau/5,1.19)
    arc(burst,29,.42,.15,cream,i*tau/5+.39,.84)
scale(burst,[(49,0),(126,0),(135,1),(143,1.19),(146,0)])
for i in range(60):
    a=i*2.39996
    ob=obj('Hoa bay',petals[i%3] if i%4 else jewel,stage)
    d=14+13*(.5+.5*sin(i*17))
    z=7+33*(.5+.5*cos(i*13))
    for f in range(49,154,3):
        life=max(0,min(1,(f-127)/24))
        r=(1-(1-life)**3)*d*1.24 if f>=127 else d*(.82+.15*sin(.16*f+i))
        k=max(0,min(1,(f-56)/10,(152-f)/10))
        if f<127:k*=.48*min(1,(127-f)/9)
        size=(1.35+1.56*(.5+.5*cos(i)))*k
        pos=orbit(a+f*.031+life,r,15+(z-12)*sin(life*pi*.8)-life*9 if f>=127 else z+4*sin(.09*f+i))
        key(ob,f,location=pos,rotation_euler=(a+.12*f,a+.078*f,f*.15),scale=(size,)*3)
lamp=bpy.data.lights.new('Ánh ấn','POINT')
lamp.color=(1,.15,.45)
lamp.shadow_soft_size=7
obj('Ánh ấn',lamp,stage,(0,-8,17))
for f,e in [(49,0),(57,8400),(69,1300),(119,1300),(128,18200),(138,450),(151,0)]:
    key(lamp,f,energy=e)

scene.timeline_markers.clear()
for f,name in [(49,'Q • Lấy đà'),(56,'Kết ấn'),(67,'Hiện phân thân'),(74,'Nháy mắt'),(83,'Ngoắc tay'),(118,'Tụ đóm'),(128,'Nổ hoa'),(151,'Tan biến')]:
    scene.timeline_markers.new(name,frame=f)
scene.frame_start,scene.frame_end=49,151
scene.render.fps=24
cam=scene.camera
cam.location=(20,-161,76)
cam.rotation_euler=(Vector((27,0,17))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale=127
scene.render.resolution_x,scene.render.resolution_y=1440,810
scene.world.color=(.018,.018,.055)
scene.render.filepath=str(source.with_name('Mieu-Nu-Q-3D.png'))
scene.frame_set(77)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.shading.type='MATERIAL'
            v.region_3d.view_location=(27,0,17)
            v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            v.region_3d.view_distance=96
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(source.with_name('Mieu-Nu-Q-3D.blend')))
if '--render' in sys.argv:bpy.ops.render.render(write_still=True)
