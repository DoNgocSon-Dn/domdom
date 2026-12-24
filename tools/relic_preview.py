"""Run in Blender after 'node tools/relic-preview.cjs ../relics.json.gz'.
Each exhibit uses its own time scale, so very short hits are easy to inspect.
No handler, external asset or script is needed for playback in the saved .blend.
"""
import bpy, json, gzip, math
from pathlib import Path
from math import sin,cos,pi,tau
from array import array
from mathutils import Vector

src=Path(__file__).resolve().parents[2]/'relics.json.gz'
with gzip.open(src,'rt',encoding='utf8') as f:
    payload=json.load(f)
    samples,models=payload['data'],payload['models']
assert len(samples)==20
scene=bpy.data.scenes.new('Hầm Đom Đóm • 20 bảo vật')
scene.render.fps=30
scene.frame_start,scene.frame_end=1,540
scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage=1800,1200,100
scene.view_settings.view_transform=bpy.context.scene.view_settings.view_transform
scene.world=bpy.data.worlds.new("Hầm đêm")
scene.world.color=(.006,.009,.028)
font=Path("C:/Windows/Fonts/arialbd.ttf")
font=bpy.data.fonts.load(str(font)) if font.exists() else None
if font:font.pack()
cache={}
def mat(c):
    if c not in cache:
        m=bpy.data.materials.new("Phép "+c)
        m.diffuse_color=(*[(int(c[i:i+2],16)/255)**2.2 for i in (1,3,5)],1)
        m.use_nodes=True
        bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        bs.inputs['Base Color'].default_value=tuple(c*.32 for c in m.diffuse_color[:3])+(1,)
        bs.inputs['Emission Color'].default_value=m.diffuse_color
        v=max(m.diffuse_color[:3])
        bs.inputs['Emission Strength'].default_value=(1.7 if v>.64 else 1.1 if v>.18 else .62) if c!='#ffedc1' else .86
        cache[c]=m
    return cache[c]
def create(name,geo,loc=(0,0,0),par=None):
    o=bpy.data.objects.new(name,geo)
    coll.objects.link(o)
    if par:o.parent=par
    else:o.empty_display_size=.05
    o.location=loc
    return o
def mesh(name,verts,faces,colors,parent):
    g=bpy.data.meshes.new(name)
    g.from_pydata(verts,[],faces)
    table=list(dict.fromkeys(colors))
    for c in table:g.materials.append(mat(c))
    g.polygons.foreach_set("material_index",array('i',[table.index(c) for c in colors]))
    g.update()
    return create(name,g,par=parent)
def platform(parent,c):
    verts=[];faces=[];colors=[]
    for rad,z,tint in [(3.5,-.22,'#111729'),(3.5,-.05,'#35425e'),(3.37,.01,'#202940'),(3.29,.02,c),(3.24,.025,'#11172d'),(2.91,.03,'#475277'),(2.88,.04,'#13182d')]:
        n=len(verts)
        verts.extend((rad*cos(j*tau/48),rad*sin(j*tau/48),z) for j in range(48))
        if n:
            for j in range(48):
                i=(j+1)%48
                faces.append((n+j-48,n+i-48,n+i,n+j));colors.append(tint)
    faces.append(tuple(range(n,n+48)));colors.append('#121931')
    mesh('Bệ khắc',verts,faces,colors,parent)
def text(parent,name,pos,sz,color):
    g=bpy.data.curves.new(name,'FONT');g.body=name;g.align_x='CENTER';g.size=sz
    if font:g.font=font
    g.materials.append(mat(color))
    o=create(name,g,pos,parent);o.rotation_euler.x=pi/2-tilt
def section(name):
    global coll
    coll=bpy.data.collections.new(name)
    scene.collection.children.link(coll)
section("Phòng trưng bày")
scene.eevee.taa_samples=4
scene.eevee.taa_render_samples=8
tree=bpy.data.node_groups.new('Quầng sáng • Bảo vật','CompositorNodeTree')
scene.compositing_node_group=tree
tree.interface.new_socket(name="Image",in_out='OUTPUT',socket_type="NodeSocketColor")
source=tree.nodes.new("CompositorNodeRLayers")
source.scene=scene
glare=tree.nodes.new("CompositorNodeGlare")
glare.inputs["Type"].default_value="Fog Glow"
glare.inputs["Threshold"].default_value=.65
glare.inputs["Strength"].default_value=1.25
glare.inputs["Size"].default_value=.64
result=tree.nodes.new("NodeGroupOutput")
tree.links.new(source.outputs['Image'],glare.inputs["Image"])
tree.links.new(glare.outputs["Image"],result.inputs["Image"])
source.location.x=-270
result.location.x=270
tilt=.57
groups=["Lồng đèn","Pháp khí","Quyền trượng","Cơ khí","Báu vật trùm","Bạn đồng hành"]
for col,name in enumerate(groups):
    camera=bpy.data.cameras.new(name)
    camera.type='ORTHO';camera.ortho_scale=21.2
    cam=create(name,camera,(col*26,-60*cos(tilt),1.07+60*sin(tilt)))
    cam.rotation_euler.x=pi/2-tilt
    if not col:scene.camera=cam
    scene.timeline_markers.new(name,frame=col*90+1).camera=cam
    text(None,name.upper(),(col*26,12.12,.32),.52,"#ffecc3")
def mount(i,spell):
    if i%4==0:section(groups[i//4])
    title=spell['name']
    root=create(title,None,(26*(i//4)+(i%2-.5)*9.12,(.5-i%4//2)*11.44,0))
    platform(root,spell['tint'])
    light=bpy.data.lights.new('Hắt • '+title,'POINT')
    light.color=mat(spell['tint']).diffuse_color[:3]
    light.energy=350
    light.use_shadow=False
    light.shadow_soft_size=1.3
    create(light.name,light,(0,0,1.28),root)
    text(root,title,(0,-4.18,-.13),.57,"#ffedc1")
    group=spell['tracks']
    limit=max(t['first']+len(t['frames']) for t in group)
    # Bounding box in map units. Include all poses (especially projectiles).
    coords=[v for t in group for f in t['frames'] for v in f]
    mn=[min(coords[j::3]) for j in range(3)]
    mx=[max(coords[j::3]) for j in range(3)]
    mid=[(mx[j]+mn[j])/2 for j in range(3)]
    mid[2]=min(0,mn[2])
    scale=min(6.51/max(1,mx[0]-mn[0]),5.21/max(1,mx[1]-mn[1]),3.9/max(1,mx[2]-mid[2]))
    for t in group:
        fcs=[];n=0
        for count,_ in t['faces']:
            fcs.append(tuple(range(n,n+count)));n+=count
        def local(f):
            return array('f',((q-mid[k%3])*scale for k,q in enumerate(f)))
        coords=local(t['frames'][0])
        o=mesh(title+' · '+t['kind'],list(zip(coords[::3],coords[1::3],coords[2::3])),fcs,[f[1] for f in t['faces']],root)
        o.location.z=.14
        # Absolute shape keys preserve sample order and interpolate between ticks.
        first=90*(i//4)+2+85*t['first']/limit
        end=90*(i//4)+2+85*(t['first']+len(t['frames']))/limit
        o.shape_key_add(name='Basis',from_mix=False)
        sk=o.data.shape_keys
        sk.use_relative=False
        for j,f in enumerate(t['frames'][1:],1):
            key=o.shape_key_add(name='T%03d'%j,from_mix=False)
            key.data.foreach_set("co",local(f))
        for j,key in enumerate(sk.key_blocks):
            sk.eval_time=key.frame
            sk.keyframe_insert(data_path="eval_time",frame=first+85*j/limit)
        for frame,hide in [(0,True),(first,False),(end,True)]:
            o.hide_viewport=hide;o.hide_render=hide
            o.keyframe_insert(data_path='hide_viewport',frame=frame)
            o.keyframe_insert(data_path='hide_render',frame=frame)
for i,item in enumerate(samples):mount(i,item)
# Transfer Three.js parts with their sampled world transforms. The only shader
# specific to WebGL is the vortex; its Blender counterpart is a spiral mesh.
from mathutils import Matrix
axis=Matrix.Rotation(pi/2,4,'X')
section("Thú cưng và cổng")
for i,parts in enumerate(models):
    name=['Mèo','Cáo tinh linh','Cú','Cổng qua màn'][i]
    color=['#83caff','#ff9633','#aa85ee','#40ffdb'][i]
    stage=create(name,None,(130+(i%2-.5)*9.12,(.5-i//2)*11.44,0))
    platform(stage,color)
    text(stage,name,(0,-4.18,-.13),.57,"#ffedc1")
    group=create(name+" • mô hình",None,(0,0,.13),stage)
    group.scale=(.085 if i<2 else .068 if i==2 else .029,)*3
    for part in parts:
        verts=part['verts']
        faces=[row[:3] for row in part['faces']]
        colors=[row[3] for row in part['faces']]
        ob=mesh(name+' • khớp',verts,faces,colors,group)
        last=None
        for j,f in enumerate(part['frames']):
            m=axis@Matrix([f[n:n+4] for n in range(0,16,4)]).transposed()
            loc,rot,sc=m.decompose()
            if last and last.dot(rot)<0:rot.negate()
            last=rot.copy()
            ob.rotation_mode='QUATERNION'
            ob.location,ob.rotation_quaternion,ob.scale=loc,rot,sc
            for prop in ['location','rotation_quaternion','scale']:
                ob.keyframe_insert(data_path=prop,frame=451+3*j)
    if i==3:
        portal=create("Mặt cổng",None,par=group)
        portal.matrix_local=axis@Matrix.Translation((0,10,-9))@Matrix.Rotation(-.49,4,'X')@Matrix.Translation((0,43,1))
        verts=[];faces=[];colors=[]
        for j in range(12):
            for k in range(64):
                idx=len(verts)
                for a,b in [(0,0),(1,0),(1,1),(0,1)]:
                    angle=(k+b)*tau/64
                    verts.append(((j+a)*3*cos(angle),(j+a)*3.5*sin(angle),0))
                colors.append('#a9fffa' if j==11 else ['#17326b','#16559a','#218bd6','#22c8db'][(k//4+j)%4] if j>3 and (k+2*j)%16<5 else '#232061')
                faces.append((idx,idx+1,idx+2,idx+3))
        whirl=mesh("Dòng chảy",verts,faces,colors,portal)
        for f in range(451,542,5):
            whirl.rotation_euler.z=(f-451)*.03
            whirl.keyframe_insert(data_path="rotation_euler",frame=f)

scene.world.use_nodes=True
bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.003,.006,.022,1)
# Keep fur markings and lettering legible next to emissive spells.
fur={}
for ob in scene.objects:
    if ob.type=='FONT' and ob.parent is None:
        m=ob.data.materials[0]
        bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        bs.inputs['Emission Strength'].default_value=.95
        ob.data.size=.63
    if ob.type!='MESH' or ' • khớp' not in ob.name or ob.name.startswith('Cổng'):continue
    for i,m in enumerate(list(ob.data.materials)):
        if m not in fur:
            fur[m]=m.copy()
            bs=next(n for n in fur[m].node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            bs.inputs['Emission Strength'].default_value=.64
            bs.inputs['Base Color'].default_value=m.diffuse_color
        ob.data.materials[i]=fur[m]
for ob in list(scene.objects):
    if ob.type!='EMPTY' or ' • mô hình' not in ob.name:continue
    stage=ob.parent
    light=bpy.data.lights.new("Ánh sáng • "+stage.name,'POINT')
    light.energy=460
    light.shadow_soft_size=1.6
    lamp=bpy.data.objects.new(light.name,light)
    stage.users_collection[0].objects.link(lamp)
    lamp.parent=stage
    lamp.location=(-1.45,-2.25,4.6)
scene.frame_set(26)
if bpy.context.window:
    bpy.context.window.scene=scene
    for a in bpy.context.screen.areas:
        if a.type!='VIEW_3D':continue
        v=a.spaces.active
        v.overlay.show_overlays=False
        v.shading.type='RENDERED';v.shading.use_compositor='CAMERA';v.shading.use_scene_lights_render=True;v.shading.use_scene_world_render=True
        v.region_3d.view_perspective='CAMERA'
        v.region_3d.view_camera_zoom=19
        v.region_3d.view_camera_offset=(0,0)
        a.tag_redraw()
print(scene.name,len(scene.objects),'objects')
