"""blender -b Gac-Den-Q.blend --python-exit-code 1 -P tools/keeper_swarm.py -- --render"""
import bpy, math, bmesh
from math import pi, tau, sin, cos
from mathutils import Vector
from pathlib import Path
s=bpy.context.scene
if not bpy.app.background or 'Bé đóm • Nhún' not in s.objects:
    raise RuntimeError('Use a background instance with the Q scene.')
s.name='Gác Đèn • Q và đàn đóm'
flock=bpy.data.collections.new('04 • Đàn đóm vàng')
s.collection.children.link(flock)

def obj(name,data,parent):
    ob=bpy.data.objects.new(name,data)
    flock.objects.link(ob)
    ob.parent=parent
    return ob

def glow(name,rgb,energy):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    if not m.node_tree:
        m.use_nodes=True
    tree=m.node_tree
    emission=tree.nodes.new('ShaderNodeEmission')
    emission.inputs['Color'].default_value=(*rgb,1)
    emission.inputs['Strength'].default_value=energy
    output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
    tree.links.new(emission.outputs[0],output.inputs[0])
    return m

honey=glow('Đóm • Mật vàng',(1,.34,.016),3.25)
light=glow('Đóm • Lõi nắng',(1,.78,.19),7.4)
wing=glow('Đóm • Cánh lụa',(1,.88,.57),1.08)
rim=glow('Đóm • Đường gân',(1,.96,.71),2.7)
trail=glow('Đóm • Dư sáng',(1,.49,.054),1.84)
root=obj('Đàn đóm • Tâm bay',None,None)
root.location=(81,0,17)
root.rotation_euler.x=1.24

def bead(parent,loc,scale,mat):
    data=bpy.data.meshes.new('Hạt sáng')
    bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1)
    bm.to_mesh(data)
    bm.free()
    data.materials.append(mat)
    ob=obj('Hạt sáng',data,parent)
    ob.location=loc
    ob.scale=scale
    return ob

def line(parent,name,points,width,mat):
    c=bpy.data.curves.new(name,'CURVE')
    c.dimensions='3D'
    c.bevel_depth=width
    c.bevel_resolution=2
    c.materials.append(mat)
    spline=c.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p,(x,y,z,r) in zip(spline.points,points):
        p.co=(x,y,z,1)
        p.radius=r
    return obj(name,c,parent)

def place(i,t):
    a=tau*(t+i/6)+.05*sin(2*tau*t+i)
    r=11.45+1.25*sin(a*2+i*1.54)
    return Vector((r*cos(a),r*.84*sin(a)+1.85*sin(3*a+i),2.42*sin(2*a-i*.32)))

for i in range(6):
    bug=obj('Đóm %d'%(i+1),None,root)
    belly=bead(bug,(0,0,0),(.79,.96,.78),honey)
    bead(bug,(0,-.04,.45),(.585,.725,.49),light)
    pin=bead(bug,(0,.75,.02),(.43,.45,.42),trail)
    for side in [-1,1]:
        anchor=obj('Khớp cánh',None,bug)
        anchor.location=(side*.21,.43,-.19)
        mesh=bpy.data.meshes.new('Cánh mỏng')
        verts,faces=[],[]
        for j in range(15):
            u=j/14
            w=.375*sin(u*pi)**.68*(.6+.67*u)
            for k in (-1,0,1):
                verts.append((side*(2.13*u-.18*k*w),u*.96+.3*sin(pi*u)+k*w,
                              .16*sin(pi*u)-abs(k)*.073))
            if j:
                a=j*3
                faces.extend([(a-3,a-2,a+1,a),(a-2,a-1,a+2,a+1)])
        mesh.from_pydata(verts,[],faces)
        mesh.materials.append(wing)
        obj('Cánh lụa',mesh,anchor)
        line(anchor,'Viền sáng',[(*verts[j*3+2],sin(pi*j/14)**.38) for j in range(15)],.041,rim)
        for j in range(49):
            flap=sin(tau*j/8+i*1.71)
            anchor.rotation_euler=(0,side*(.54+.56*flap),side*(.28+.32*flap))
            anchor.keyframe_insert(data_path='rotation_euler',frame=j+41)
    # The soft tail follows the actual path at earlier timestamps.
    tail=line(root,'Vệt vàng',[(0,0,0,(1-j/15)**1.85) for j in range(16)],.136,trail)
    dust=[bead(root,(0,0,0),(.08,)*3,light) for j in range(3)]
    for j in range(49):
        t=j/48
        f=41+j
        bug.location=place(i,t)
        bug.rotation_euler.z=.27*sin(tau*t+i*1.62)
        bug.keyframe_insert(data_path='location',frame=f)
        bug.keyframe_insert(data_path='rotation_euler',frame=f)
        belly.scale=Vector((.79,.96,.78))*(.93+.13*sin(t*tau*3+i*1.27))
        belly.keyframe_insert(data_path='scale',frame=f)
        for k,p in enumerate(tail.data.splines[0].points):
            p.co=(*place(i,t-k*.0057),1)
            p.keyframe_insert(data_path='co',frame=f)
        for k,sp in enumerate(dust):
            sp.location=place(i,t-.052-.021*k)+Vector((.48*sin(i+k+t*tau),.41*cos(k*3+i+t*tau),.5))
            sp.scale=(.078+.047*cos(t*tau*3+i+k),)*3
            sp.keyframe_insert(data_path='location',frame=f)
            sp.keyframe_insert(data_path='scale',frame=f)
cam=s.camera
cam.location=(32,-115,50)
target=Vector((40,0,18))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale=119
s.render.resolution_x=1750
s.render.resolution_y=814
s.frame_set(62)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_location=target
            v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            v.region_3d.view_distance=82
out=Path(bpy.data.filepath).parent
s.render.filepath=str(out/'Gac-Den-Q-Dan-Dom.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Gac-Den-Q-Dan-Dom.blend'))
if '--render' in __import__('sys').argv:
    bpy.ops.render.render(write_still=True)
