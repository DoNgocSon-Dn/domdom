"""Blender background, Phu-Thuy-Suong.blend -P tools/frost_showcase.py -- --render."""
import bpy, bmesh
from math import pi,tau,sin,cos
from mathutils import Vector
from pathlib import Path
s=scene=bpy.context.scene
if not bpy.app.background or not s.name.startswith("Phù Thủy Sương"):
    raise RuntimeError("Use the original witch blend in background mode")
s.name="Sương • Vòng Băng và đàn đóm"
flock=bpy.data.collections.new("04 • Tám đóm sương")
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


honey=glow('Lam ngọc',(.035,.37,1),2.3)
light=glow('Tuyết',(.65,.98,1),5)
wing=glow('Cánh thủy tinh',(.24,.8,1),1.4)
rim=glow('Viền bạc',(.72,.97,1),2.8)
trail=glow('Sương',(.13,.51,1),1.85)
iris=glow('Tử đinh hương',(.43,.24,1),1.33)
deep=glow('Băng sâu',(.065,.13,.59),1)
root=obj('Quỹ đạo',None,None)
root.location=(89,0,21)
root.rotation_euler.x=1.28

def crystal(parent,pos,w,h):
    me=bpy.data.meshes.new("Lăng kính")
    verts=[(0,0,-h*.5),(0,0,h*.5)]+[(w*cos(j*pi/3),w*sin(j*pi/3),-.11*h) for j in range(6)]
    faces=[(i,2+j,2+(j+1)%6) for i in (0,1) for j in range(6)]
    me.from_pydata(verts,[],faces)
    for m in (deep,iris,honey,wing,rim):me.materials.append(m)
    for face,k in zip(me.polygons,[1,0,2,2,0,1,2,3,4,2,3,1]):face.material_index=k
    o=obj("Pha lê",me,parent)
    o.location=pos
    return o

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
    a=tau*(t+i/8)+.05*sin(2*tau*t+i)
    r=13.12+1.25*sin(a*2+i*1.54)
    return Vector((r*cos(a),r*.84*sin(a)+1.85*sin(3*a+i),2.42*sin(2*a-i*.32)))

for i in range(8):
    bug=obj('Đóm %d'%(i+1),None,root)
    belly=crystal(bug,(0,0,0),1.06,2.96)
    belly.rotation_euler.x=-pi/2
    bead(bug,(0,-.04,.45),(.36,.54,.29),light)
    pin=bead(bug,(0,.75,.02),(.43,.45,.42),trail)
    for side in [-1,1]:
        anchor=obj('Khớp cánh',None,bug)
        anchor.location=(side*.21,.43,-.19)
        mesh=bpy.data.meshes.new('Cánh mỏng')
        verts,faces=[],[]
        for j in range(15):
            u=j/14
            w=.58*sin(u*pi)**.68*(.6+.67*u)
            for k in (-1,0,1):
                verts.append((side*(2.44*u-.18*k*w),u*.96+.3*sin(pi*u)+k*w,
                              .16*sin(pi*u)-abs(k)*.073))
            if j:
                a=j*3
                faces.extend([(a-3,a-2,a+1,a),(a-2,a-1,a+2,a+1)])
        mesh.from_pydata(verts,[],faces)
        mesh.materials.append(wing)
        obj('Cánh lụa',mesh,anchor)
        lower=obj('Cánh tím',mesh.copy(),anchor)
        lower.data.materials[0]=iris
        lower.scale=(.68,.64,.68)
        lower.rotation_euler.z=-side*.92
        line(anchor,'Viền sáng',[(*verts[j*3+2],sin(pi*j/14)**.38) for j in range(15)],.041,rim)
        for j in range(97):
            flap=sin(tau*j/8+i*1.71)
            anchor.rotation_euler=(0,side*(.54+.56*flap),side*(.28+.32*flap))
            anchor.keyframe_insert(data_path='rotation_euler',frame=j+1)
    # The soft tail follows the actual path at earlier timestamps.
    tail=line(root,'Vệt sương',[(0,0,0,(1-j/15)**1.85) for j in range(16)],.136,trail)
    dust=[bead(root,(0,0,0),(.07,)*3,light) for j in range(3)]
    for j in range(97):
        t=j/96
        f=1+j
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

c=bpy.data.collections.new('03 • Vòng Băng • Hoa tuyết')
s.collection.children.link(c)
def put(name,data,parent=None):
    o=bpy.data.objects.new(name,data)
    c.objects.link(o)
    o.parent=parent
    return o
def mat(name,rgb,e):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    sh=m.node_tree.nodes.new('ShaderNodeEmission')
    sh.inputs[0].default_value=(*rgb,1)
    sh.inputs[1].default_value=e
    m.node_tree.links.new(sh.outputs[0],next(n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
    return m
glint=mat('Bạc sao',(.74,1,1),4)
ice=mat('Pha lê cực quang',(.09,.74,1),2.16)
lilac=mat('Tím hoàng hôn',(.46,.31,1),1.76)
azure=mat('Thạch anh',(.016,.17,.78),1.38)
mist=mat('Sương trời',(.25,.8,1),1.36)
def polar(a,r,z=0):return Vector((r*cos(a),r*sin(a),z))
def silk(p,pts,w,m,tip=False):
    cv=bpy.data.curves.new('Chỉ tuyết','CURVE')
    cv.dimensions='3D'
    cv.bevel_depth=w
    cv.bevel_resolution=2
    cv.materials.append(m)
    spl=cv.splines.new('POLY')
    spl.points.add(len(pts)-1)
    for i,(v,q) in enumerate(zip(pts,spl.points)):
        q.co=(*v,1)
        if tip:q.radius=.012+sin(pi*i/(len(pts)-1))**.82
    return put('Chỉ tuyết',cv,p)
def jewel(p,loc,r,h,mats,angle=0):
    mesh=bpy.data.meshes.new('Thoi ngọc')
    mesh.from_pydata([(0,h,0),(-r,0,0),(0,-h,0),(r,0,0),(0,-h*.13,r*.66),(0,0,-r*.38)],[],
      [(j,(j+1)%4,k) for k in (4,5) for j in range(4)])
    for m in mats:mesh.materials.append(m)
    for j,f in enumerate(mesh.polygons):f.material_index=j%len(mats)
    o=put('Giọt pha lê',mesh,p)
    o.location=loc
    o.rotation_euler.z=angle-pi/2
    return o
def star(p,v,r):
    o=put('Sao',None,p)
    o.location=v
    for a,scale in [(0,.7),(pi/2,1)]:
        silk(o,[polar(a,r*scale*i/3) for i in range(-3,4)],.119*r,glint,True)
    return o
base=put('Mặt hồ băng',None)
base.location=(46,0,9.4)
base.rotation_euler.x=.21
for r,w,m in [(17.8,.042,ice),(17.42,.029,glint),(15.87,.055,lilac),(6.02,.041,mist)]:
    silk(base,[polar(tau*j/160,r) for j in range(161)],w,m)
for i in range(12):
    a=i*pi/6
    for side in [-1,1]:
        silk(base,[polar(a+side*.25*sin(pi*t/40),2+13.8*t/40) for t in range(41)],.062,ice if i%2 else lilac,True)
    silk(base,[polar(a+x*.088,16.72+(.45 if x%2 else 0)) for x in range(-2,3)],.044,mist,True)
    jewel(base,polar(a,16.61),.31,.77,[ice,glint,lilac],a)
    if i%2==0:
        j=jewel(base,polar(a,15,2),.65,3.08,[glint,ice,azure,lilac],pi/2)
        j.rotation_euler=(1.34,.19*sin(a),a-pi/2)
        for k in (-1,1):
            j=jewel(base,polar(a+k*.098,15,1.12),.41,1.54,[ice,lilac,azure,glint],pi/2)
            j.rotation_euler=(1.26,k*.43,a-pi/2)
flake=put('Trái tim băng',None)
flake.location=(46,-1,26)
flake.rotation_euler.x=1.31
jewel(flake,(0,0,0),1.48,2.22,[glint,ice,azure,lilac],pi/2)
for i in range(6):
    a=i*pi/3+pi/6
    silk(flake,[polar(a,d) for d in [1,2.8,5.4,7.8,9.9]],.132,glint,True)
    jewel(flake,polar(a,8.18),.59,1.76,[mist,glint,ice,azure],a)
    jewel(flake,polar(a+pi/6,4.97),.4,.91,[lilac,ice,glint],a+pi/6)
    for side in (-1,1):
        silk(flake,[polar(a+side*.296*sin(pi*t/25),.95+t*.204) for t in range(26)],.11,ice,True)
        for d in (4.61,6.13):
            start=polar(a,d)
            silk(flake,[start+polar(a+side*(1.16-.29*t/15),2.38*t/15) for t in range(16)],.119,mist if d<5 else glint,True)
    star(flake,polar(a,10.28),.64)
spiral=put('Lụa cực quang',None)
spiral.location=(46,0,9)
for side in range(2):
    for j,(offset,width,m) in enumerate([(0,.103,ice),(.27,.036,glint),(-.56,.049,lilac)]):
        pts=[]
        for k in range(121):
            t=k/120
            a=side*pi+t*4.39+.24
            pts.append(polar(a,11.6+4.7*sin(pi*t)+offset,1+21*t+offset*1.3))
        silk(spiral,pts,width,m,True)
    for k in range(23):
        t=k/22
        a=side*pi+t*4.39+.24
        o=star(spiral,polar(a,11.6+4.7*sin(pi*t)+.84*sin(k*13),1+21*t+.76*cos(5*k)),.15+.64*(k%5==0))
        o.rotation_euler.x=1.32
for i in range(34):
    v=polar(i*2.4,11+6*sin(i*1.82))
    o=star(flake,v,.27+.55*(i%4==0))
    for f in range(1,98,4):
        t=(f-1)/96*tau+i
        o.scale=(.6+.39*sin(t*3),)*3
        o.location.y=v.y+1.38*sin(t)
        o.keyframe_insert(data_path='scale',frame=f)
        o.keyframe_insert(data_path='location',frame=f)
for f in range(1,98,4):
    t=(f-1)/96*tau
    spiral.rotation_euler.z=t
    spiral.keyframe_insert(data_path='rotation_euler',frame=f)
    flake.rotation_euler.y=.36*sin(t)
    flake.location.z=26+1.04*cos(t*2)
    flake.keyframe_insert(data_path='rotation_euler',frame=f)
    flake.keyframe_insert(data_path='location',frame=f)
for o,offset in [(base,0),(spiral,2),(flake,3)]:
    for f,k in [(1,.92),(26,1),(43,.93),(50,.07),(59,1.05),(64,1),(81,.98),(97,.92)]:
        o.scale=(k,)*3
        o.keyframe_insert(data_path='scale',frame=f+offset if 43<=f<=64 else f)
import bpy
s=bpy.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
spark=next(o for o in s.objects if o.type=='LIGHT' and o.parent==rig)
spark.location=(-4.9,-13.2,-4.5)
spark.data.color=(.16,.83,1)
group=bpy.data.collections.new("05 • Ánh sáng băng")
s.collection.children.link(group)
lamp=bpy.data.lights.new('Ánh phép hắt','POINT')
lamp.color=(.1,.6,1)
lamp.shadow_soft_size=6
o=bpy.data.objects.new('Ánh phép hắt',lamp)
group.objects.link(o)
o.location=(18,-6,22)
for f,e in [(1,1400),(51,500),(59,8400),(68,3800),(78,1400),(97,1400)]:
    lamp.energy=e
    lamp.keyframe_insert(data_path='energy',frame=f)

m=bpy.data.materials.new('Quầng xanh')
m.use_nodes=True
m.surface_render_method='BLENDED'
m.use_transparency_overlap=False
n=m.node_tree.nodes
link=m.node_tree.links.new
n.clear()
def shader(kind):
    return n.new('ShaderNode'+kind)
uv=shader('TexCoord')
dist=shader('VectorMath')
dist.operation='DISTANCE'
dist.inputs[1].default_value=(.5,.5,.5)
link(uv.outputs['Generated'],dist.inputs[0])
fade=shader('ValToRGB')
fade.color_ramp.interpolation='EASE'
fade.color_ramp.elements[0].color=(.78,)*4
fade.color_ramp.elements[1].position=.5
fade.color_ramp.elements[1].color=(0,0,0,1)
fade.color_ramp.elements.new(.19).color=(.22,.22,.22,1)
link(dist.outputs['Value'],fade.inputs[0])
emit=shader('Emission')
emit.inputs[0].default_value=(.02,.47,1,1)
emit.inputs[1].default_value=1.8
mix=shader('MixShader')
link(fade.outputs[0],mix.inputs[0])
link(shader('BsdfTransparent').outputs[0],mix.inputs[1])
link(emit.outputs[0],mix.inputs[2])
link(mix.outputs[0],shader('OutputMaterial').inputs[0])
mesh=bpy.data.meshes.new('Halo')
mesh.from_pydata([(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[],[(0,1,2,3)])
mesh.materials.append(m)
def haze(parent,rad,z):
    o=bpy.data.objects.new('Sương phát sáng',mesh)
    group.objects.link(o)
    o.parent=parent
    o.location=(0,0,z)
    o.scale=(rad,rad,rad)
    o.visible_shadow=False
    o.display_type='WIRE'
    return o
for bug in [o for o in s.objects if o.parent and o.parent.name.startswith('Quỹ đạo') and o.name.startswith('Đóm ')]:
    haze(bug,4.1,-.64)

haze(flake,13,-.7)
haze(base,22,-.34)
o=haze(spark,7.2,0)
o.location=(0,0,1.9)
o.rotation_euler.x=3.14159
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=32
s.eevee.taa_samples=8
s.frame_set(62)
print(len(group.objects))
halo=next(o for o in s.objects if o.name.startswith('Sương phát sáng'))
m=halo.data.materials[0]
ramp=next(n for n in m.node_tree.nodes if n.type=='VALTORGB').color_ramp
ramp.interpolation='B_SPLINE'
ramp.elements[0].color=(.47,)*4
ramp.elements[1].color=(.061,)*4
ramp.elements.new(.33).color=(.009,)*4
next(n for n in m.node_tree.nodes if n.type=='EMISSION').inputs[0].default_value=(.055,.36,1,1)

# A second, smaller snowflake only appears over the witch during the cast.
cast_fx=bpy.data.collections.new('06 • Q – Tuyết trên mũ')
s.collection.children.link(cast_fx)
crest=bpy.data.objects.new('Hoa tuyết trên mũ',None)
cast_fx.objects.link(crest)
for ob in list(flake.children):
    if ob.type=='EMPTY':continue
    piece=ob.copy()
    piece.parent=crest
    cast_fx.objects.link(piece)
for f,k,z in [(50,0,45),(51,0,45),(55,.26,49),(59,.74,53),
              (62,.64,53),(67,.58,54),(72,0,56),(73,0,56)]:
    crest.scale=(k,)*3
    crest.location=(0,0,z)
    crest.rotation_euler=(1.33,(f-51)*.072,0)
    for key in ('scale','location','rotation_euler'):
        crest.keyframe_insert(data_path=key,frame=f)

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.shading.type='RENDERED'
            area.spaces.active.shading.use_compositor='DISABLED'
comp=bpy.data.node_groups.new('Q • Sương','CompositorNodeTree')
scene.compositing_node_group=comp
comp.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
src=comp.nodes.new('CompositorNodeRLayers')
glare=comp.nodes.new('CompositorNodeGlare')
glare.inputs['Type'].default_value='Fog Glow'
glare.inputs['Threshold'].default_value=1.42
glare.inputs['Size'].default_value=.66
glare.inputs['Strength'].default_value=1.55
glare.inputs['Tint'].default_value=(.53,.86,1,1)
dst=comp.nodes.new('NodeGroupOutput')
src.location=(-380,40)
glare.location=(-80,40)
dst.location=(220,40)
comp.links.new(src.outputs[0],glare.inputs[0])
comp.links.new(glare.outputs[0],dst.inputs[0])
cam=s.camera
cam.location=(38,-115,53)
target=Vector((44,0,32))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale=129
s.render.resolution_x=1750
s.render.resolution_y=1050
s.frame_set(62)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_location=target
            v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            v.region_3d.view_distance=113
import bpy
s=bpy.context.scene
# Stretch the Q segment only. Keep the rig, cape, FX and lights synchronized.
def q_frame(x):
    return x+max(0,min(22,x-50))

def slow_cast(scene):
    if scene.get('frost_slow_cast'):return
    actions=set()
    for ob in scene.objects:
        if not ob.visible_get() and ob.hide_render:continue
        for data in (ob,ob.data,getattr(ob.data,'shape_keys',None)):
            ad=getattr(data,'animation_data',None)
            if ad and ad.action:actions.add(ad.action)
    for action in actions:
        for layer in action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        for pt in curve.keyframe_points:
                            a,b,d=pt.handle_left.x,pt.co.x,pt.handle_right.x
                            pt.co.x=q_frame(b)
                            pt.handle_left.x=q_frame(a)
                            pt.handle_right.x=q_frame(d)
                        curve.update()
    for marker in scene.timeline_markers:
        marker.frame=q_frame(marker.frame)
    scene.frame_end=q_frame(scene.frame_end)
    scene['frost_slow_cast']=True
    scene.frame_set(q_frame(62))
    print('Q preview',len(actions),scene.frame_end,scene.frame_current)
slow_cast(s)

import bpy
from math import pi,tau,sin,cos
s=bpy.context.scene
cast_fx=next(c for c in s.collection.children if c.name.startswith('06 •'))
crest=next(o for o in cast_fx.objects if o.name.startswith('Hoa tuyết trên mũ'))
crest.animation_data_clear()
for f,k,z in [(50,0,45),(52,.034,46),(61,.28,49),(69,.55,52),(74,.83,54),(76,.96,55),(78,.03,55),(79,0,55)]:
    crest.location=(0,0,z)
    crest.rotation_euler=(1.33,(f-50)*.057,0)
    crest.scale=(k,)*3
    for prop in ('location','rotation_euler','scale'):
        crest.keyframe_insert(data_path=prop,frame=f)
fx=bpy.data.collections.new('07 • Pháo hoa băng')
s.collection.children.link(fx)
def particle(name,data,parent=None):
    ob=bpy.data.objects.new(name,data)
    fx.objects.link(ob)
    ob.parent=parent
    return ob
pivot=particle('Tâm pháo hoa',None)
pivot.location=(0,0,55)
pivot.rotation_euler.x=1.33
palette=[next(m for m in bpy.data.materials if m.name.startswith(n)) for n in ('Bạc sao','Pha lê cực quang','Tím hoàng hôn')]
def strand(name,verts,width,material,parent):
    cv=bpy.data.curves.new(name,'CURVE')
    cv.dimensions='3D'
    cv.bevel_depth=width
    cv.bevel_resolution=2
    cv.materials.append(material)
    sp=cv.splines.new('POLY')
    sp.points.add(len(verts)-1)
    for p,(x,y,z,r) in zip(sp.points,verts):
        p.co=(x,y,z,1)
        p.radius=r
    return particle(name,cv,parent)
def spark(name):
    root=particle(name,None,pivot)
    for ax,ay in [(1,0),(0,1.4)]:
        strand(name,[(-ax,-ay,0,.01),(0,0,0,1),(ax,ay,0,.01)],.235,palette[0],root)
    return root
def key(ob,f,pos,k):
    ob.location=pos
    ob.scale=(k,)*3
    ob.keyframe_insert(data_path='location',frame=f)
    ob.keyframe_insert(data_path='scale',frame=f)
for i in range(12):
    seed=spark('Tụ sương')
    for j in range(9):
        t=j/8
        a=tau*i/12+t*1.38
        r=(12+i%3)*(1-t)
        key(seed,51+i%4*3+2*j,(r*cos(a),.78*r*sin(a)-8*(1-t),0),.54*sin(pi*t))
for i in range(24):
    a=tau*i/24+.068*sin(i*71)
    r=18+2*sin(i*2.4) if i%2==0 else 11+2*cos(i*5)
    def path(t):
        d=r*(1-(1-t)**2)
        return (cos(a)*d,.76*sin(a)*d-5*t*t,2*sin(i*13)*t)
    head=spark('Tia tuyết')
    ray=strand('Vệt sao',[(0,0,0,(1-j/8)**1.55) for j in range(9)],.135,palette[i%3],pivot)
    dust=particle('Bụi sao',head.children[0].data,pivot)
    dust.rotation_euler.z=a
    for j in range(25):
        f=76+j
        t=j/24
        k=(1-t*t)*min(1,t*12)
        key(head,f,path(t),(.59+.32*(i%2==0))*k)
        key(dust,f,path(max(0,t-.19)),.47*k*(.63+.37*sin(i+41*t)))
        ray.scale=(1 if k>0 else 0,)*3
        ray.keyframe_insert(data_path='scale',frame=f)
        for n,p in enumerate(ray.data.splines[0].points):
            p.co=(*path(max(0,t-n*.031)),1)
            p.keyframe_insert(data_path='co',frame=f)
s.frame_set(84)
print(len(fx.objects))
import bpy
s=bpy.context.scene
base=next(o for o in s.objects if o.name.startswith('Mặt hồ băng'))
spiral=next(o for o in s.objects if o.name.startswith('Lụa cực quang'))
flake=next(o for o in s.objects if o.name.startswith('Trái tim băng'))
ring_group=bpy.data.collections.new('08 • Vòng băng sau khi nổ')
s.collection.children.link(ring_group)
ring=bpy.data.objects.new('Vòng dưới chân Sương',None)
ring_group.objects.link(ring)
ring.location=(0,0,.43)
for ob in list(base.children):
    piece=ob.copy()
    piece.parent=ring
    ring_group.objects.link(piece)
for root,start,peak in [(ring,78,.92),(base,78,1),(spiral,80,1),(flake,82,1)]:
    # Keep location and rotation keys. Replace only the old scale animation.
    ad=root.animation_data
    if ad and ad.action:
        for layer in ad.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in list(bag.fcurves):
                        if curve.data_path=='scale':bag.fcurves.remove(curve)
    for f,v in [(1,0),(start,0),(start+4,.68),(start+9,1),(start+16,1),(start+26,.93),(start+33,0),(119,0)]:
        root.scale=(peak*v,)*3
        root.keyframe_insert(data_path='scale',frame=f)
s.frame_set(88)
print('Ring',len(ring_group.objects))

out=Path(bpy.data.filepath).parent
s.render.filepath=str(out/'Suong-Q-Dan-Dom.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Suong-Q-Dan-Dom.blend'))
if '--render' in __import__('sys').argv:
    for frame,label in [(74,'Suong-tu-tuyet'),(88,'Suong-Q-Dan-Dom')]:
        s.frame_set(frame)
        s.render.filepath=str(out/(label+'.png'))
        bpy.ops.render.render(write_still=True)
