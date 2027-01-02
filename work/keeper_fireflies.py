"""Render six wing poses and four facial expressions from the Blender Q firefly.
blender -b Gac-Den-Q.blend --python-exit-code 1 -P tools/keeper_fireflies.py
"""
import bpy
from mathutils import Matrix,Vector
from pathlib import Path
from math import cos, sin, pi, tau
s=bpy.context.scene
if not bpy.app.background or 'Bé đóm • Nhún' not in s.objects:
    raise RuntimeError('Use a background instance with the Q scene.')
s.frame_set(62)
bug=s.objects['Bé đóm • Nhún']
members=list(bug.children_recursive)
for ob in s.objects:
    if ob.type not in ('EMPTY','CAMERA','ARMATURE'):
        ob.hide_render=True
s.render.use_compositing=False
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.resolution_x,s.render.resolution_y=576,384
s.render.resolution_percentage=100
s.cycles.samples=6
s.cycles.use_denoising=True
s.camera.location=(0,0,160)
s.camera.rotation_euler=(0,0,0)
s.camera.data.ortho_scale=132
ink=bpy.data.materials['Q • Mắt nâu']
cheek=bpy.data.materials['Q • Má hồng']
glint=bpy.data.materials['Q • Lõi sáng']
amber=bpy.data.materials['Q • Mật vàng']
cream=bpy.data.materials['Q • Kem']
for mat,rgb,power in [(cream,(1,.59,.154,1),.74),(ink,(.038,.012,.043,1),.28),
                      (cheek,(1,.145,.165,1),.95),(amber,(.98,.25,.018,1),.94)]:
    shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=rgb
    shader.inputs['Emission Color'].default_value=rgb
    shader.inputs['Emission Strength'].default_value=power
data=bpy.data.lights.new('Portrait','SUN')
data.energy=1.5
data.angle=.53
light=bpy.data.objects.new('Portrait',data)
s.collection.objects.link(light)
light.rotation_euler=(.32,-.3,.2)
def stroke(mat,path,radius):
    c=bpy.data.curves.new('Expression','CURVE')
    c.dimensions='3D'
    c.bevel_depth=radius
    c.bevel_resolution=2
    c.materials.append(mat)
    line=c.splines.new('POLY')
    line.points.add(len(path)-1)
    for p,v in zip(line.points,path):
        p.co=(*v,1)
    return c

deps=bpy.context.evaluated_depsgraph_get()
local=bug.matrix_world.inverted()
shapes=[]
for ob in members:
    if ob.type not in ('MESH','CURVE'):
        continue
    ev=ob.evaluated_get(deps)
    mesh=bpy.data.meshes.new_from_object(ev)
    transform=local @ ev.matrix_world
    hinge=next((h for h in (ob.parent,ob.parent.parent) if h and h.name.startswith('Cánh ') and h.parent==bug),None)
    if hinge:
        transform=hinge.matrix_local.inverted() @ transform
    shapes.append((ob.name,mesh,transform,hinge))
def stamp(data,transform):
    obj=bpy.data.objects.new('Đóm',data)
    s.collection.objects.link(obj)
    obj.matrix_world=transform

for row in range(4):
    for cell in range(6):
        phase=cell*tau/6
        base=Matrix.Translation(((cell-2.5)*22,(1.5-row)*22-.28,0))
        face=base @ Matrix.Translation((0,1.15,0)) @ Matrix.Diagonal((1.21,1.21,1,1)) @ Matrix.Translation((0,-1.15,0))
        for name,mesh,m,hinge in shapes:
            transform=m
            if hinge:
                side=1 if hinge.location.x>0 else -1
                transform=(Matrix.Translation(hinge.location) @
                           Matrix.Rotation(side*(.19+.27*cos(phase)),4,'Z') @
                           Matrix.Rotation(side*(.49+.51*sin(phase)),4,'Y') @ m)
            elif name.startswith(('Mắt hạt','Long lanh','Miệng cười')):
                if row in (1,3) and not name.startswith('Miệng'):
                    continue
                if name.startswith('Mắt hạt'):
                    transform=m @ Matrix.Diagonal((1.32,1.36,1.23,1))
                if name.startswith('Long lanh'):
                    transform=m @ Matrix.Diagonal((1.19,1.19,1,1))
            elif name.startswith('Má đào'):
                transform=m @ Matrix.Diagonal((1.2,1.38,1,1))
            stamp(mesh,(base if hinge or name.startswith(('Thân','Lõi','Giọt')) else face) @ transform)
        for sign in [-1,1]:
            x=sign*1.5
            if row==1:
                stamp(stroke(ink,[(x+sign*.9,2.19,3.81),(x-sign*.74,1.42,3.97),(x+sign*.9,.69,3.81)],.286),face)
            elif row==2:
                stamp(stroke(ink,[(x-sign*.71,1.86,3.85),(x+sign*.76,2.51,3.85)],.25),face)
            elif row==3:
                stamp(stroke(ink,[(x-.71,1.08,3.84),(x,1.95,3.96),(x+.71,1.08,3.84)],.28),face)
s.render.filepath=str(Path(__file__).resolve().parents[1]/'assets/pixel/keeper-fireflies.png')
bpy.ops.render.render(write_still=True)
