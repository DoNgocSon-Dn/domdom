import bpy,json,math,subprocess,sys,bmesh
from mathutils import Vector,Quaternion
from math import pi,cos,sin,tau
from pathlib import Path
assert bpy.app.background
out=Path(__file__).resolve().parent
repo=out.parents[1]/'work'/'domdom'
actors=json.loads(subprocess.check_output(['node',str(out/'sample.cjs')],cwd=repo))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name="Hội Xuân • Ngũ chiêu"
sc.render.fps=24
sc.frame_start=1
sc.frame_end=108
sc.render.engine='CYCLES'
sc.cycles.samples=9
sc.cycles.use_denoising=True
sc.render.resolution_x=1440
sc.render.resolution_y=844
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=bpy.data.worlds.new("Chàm đêm")
sc.world.use_nodes=True
next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND').inputs[0].default_value=(.016,.023,.068,1)
sc.world.color=(.016,.023,.068)
for frame,name in [(1,'Vào hội'),(28,'Lấy đà'),(37,'Lăn bánh'),(39,'Pháo dây'),(40,'Én lượn'),(46,'Húc'),(47,'Sóng trống'),(51,'Bung lạt'),(75,'Hồi sức')]:
    sc.timeline_markers.new(name,frame=frame)
def collection(name):
    c=bpy.data.collections.new(name)
    sc.collection.children.link(c)
    return c
def xyz(v):
    x,y,z=v
    return (x,-z,y)
def quat(q):
    x,y,z,w=q
    return Quaternion((w,x,-z,y))
mats={}
def mat(code,lit=False):
    key=(code,lit)
    if key in mats:return mats[key]
    c=tuple((int(code[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
    m=bpy.data.materials.new(("Đốm sáng " if lit else "Sơn ")+code)
    m.use_nodes=True;m.diffuse_color=c
    s=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    s.inputs['Base Color'].default_value=c
    s.inputs['Roughness'].default_value=.55
    s.inputs['Emission Color'].default_value=c
    s.inputs['Emission Strength'].default_value=2.3 if lit else .15
    mats[key]=m
    return m
def mesh(name,c,verts,faces,colors,glow=False):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    cols=list(dict.fromkeys(colors))
    for col in cols:me.materials.append(mat(col,glow))
    for f,col in zip(me.polygons,colors):f.material_index=cols.index(col)
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00001)
    bm.to_mesh(me);bm.free();me.update()
    obj=bpy.data.objects.new(name,me);c.objects.link(obj)
    return obj
labels=['Tổ Lái Jét Jét','Bánh Chưng','Trâu Đất','Én Xuân','Đèn Lụa','Trống Hội']
labels=labels[1:]
locations=[(-75,36,1),(-11,36,1),(53,36,1),(-44,-30,1),(34,-30,1)]
rigs=[]
wheels={}
for index,actor in enumerate(actors):
    label=labels[index]
    c=collection(f'{index+1:02} • '+label)
    arm=bpy.data.armatures.new(label)
    rig=bpy.data.objects.new('Khớp • '+label,arm)
    c.objects.link(rig);rig.location=locations[index];rig.show_in_front=False
    arm.display_type='STICK'
    rigs.append(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    root=arm.edit_bones.new("Root")
    root.head=(0,0,0);root.tail=(0,3,0)
    for j,part in enumerate(actor['parts']):
        name=part['id']+'.'+str(j)
        bone=arm.edit_bones.new(name)
        bone.head=xyz(part['pivot']);bone.tail=bone.head+Vector((0,2,0));bone.parent=root
    bpy.ops.object.mode_set(mode='OBJECT');rig.select_set(False)
    bones=list(rig.pose.bones)
    for j,part in enumerate(actor['parts']):
        ob=mesh(label+' • '+part['id'],c,list(map(xyz,part['vertices'])),part['triangles'],part['colors'],part['glow'])
        ob.parent=rig
        group=ob.vertex_groups.new(name=part['id']+'.'+str(j))
        group.add(list(range(len(ob.data.vertices))),1.0,'REPLACE')
        ob.modifiers.new('Khớp cứng','ARMATURE').object=rig
        if part['id'] in ('rear','front'):wheels[part['id']]=ob
    for i,f in enumerate(actor['samples'],1):
        r=rig.pose.bones['Root']
        r.location=xyz(f['pos']);r.keyframe_insert(data_path='location',frame=i)
        r.rotation_quaternion=quat(f['q']);r.keyframe_insert(data_path='rotation_quaternion',frame=i)
        for j,(q,offset,s) in enumerate(f['pose']):
            part=actor['parts'][j]
            b=rig.pose.bones[part['id']+'.'+str(j)]
            b.location=xyz(offset);b.keyframe_insert(data_path='location',frame=i)
            b.rotation_quaternion=quat(q)
            b.keyframe_insert(data_path='rotation_quaternion',frame=i)
            b.scale=(s[0],s[2],s[1]);b.keyframe_insert(data_path='scale',frame=i)
    rig.animation_data.action.name=label+' • Hội Xuân'
stage=collection('07 • Sân trống đồng')
def disc(label,x,y,z,r,h,col,n=64):
    verts=[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z+d*h/2) for d in (-1,1) for i in range(n)]
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    faces+=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return mesh(label,stage,verts,faces,[col]*len(faces))
gold='#f4b343'
for k,(x,y,z) in enumerate(locations):

    r=30 if k!=4 else 32
    for j,(level,w,h,c) in enumerate([(-1.9,1,3.48,'#541b34'),(-1.08,1.012,.41,gold),(-.35,1,.66,'#a33435'),(-.09,.998,.17,gold),(-.04,.968,.08,'#173548')]):
        disc(labels[k],x+(11 if k!=4 else 0),y,z+level,r*w,h,c)
    if k==4:
        for j,(w,c) in enumerate([(.89,gold),(.875,'#803232'),(.80,gold),(.783,'#263548'),(.48,gold),(.463,'#85352b')]):
            disc('Vành trống',x,y,z+.01+j*.013,r*w,.012,c)
        pts=[(x,y,z+.12)]+[(x+(11 if i%2 else 5)*cos(i*tau/28),y+(11 if i%2 else 5)*sin(i*tau/28),z+.12) for i in range(28)]
        mesh('Mặt trời 14 tia',stage,pts,[(0,i+1,(i+1)%28+1) for i in range(28)],[gold]*28)
        for i in range(32):
            a=i*tau/32
            ps=[(x+r0*cos(a+d),y+r0*sin(a+d),z+.1) for r0,d in [(16,0),(19,-.058),(19,.058)]]
            mesh('Răng cưa',stage,ps,[(0,1,2)],[gold])
disc('Sân',0,0,-3.5,240,1,'#191932',96)


# Reuse segments across frames. Each segment follows the game's endpoints.
for k,actor in enumerate(actors):
    c=collection('Chiêu • '+labels[k])
    x,y,z=locations[k]
    pool={}
    for frame,sample in enumerate(actor['samples'],1):
        used={}
        for a,b,h,A,B,H,w,col in sample['lines']:
            idx=used.get(col,0);used[col]=idx+1
            key=(col,idx)
            if key not in pool:
                vs=[(i*.5,j*.5,l*.5) for i in (-1,1) for j in (-1,1) for l in (-1,1)]
                faces=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
                ob=mesh('Tia • '+labels[k],c,vs,faces,[col]*6,True);pool[key]=ob
                ob.rotation_mode='QUATERNION'
                ob.scale=(0,0,0);ob.keyframe_insert(data_path='scale',frame=frame-1)
            ob=pool[key]
            start=Vector((x+a*.19,y-b*.19,z+h*.34))
            end=Vector((x+A*.19,y-B*.19,z+H*.34))
            ob.location=(start+end)*.5
            ob.rotation_quaternion=(end-start).to_track_quat('Z','Y')
            ob.scale=(w*.28,w*.28,(end-start).length+.12)
            for prop in ['location','rotation_quaternion','scale']:ob.keyframe_insert(data_path=prop,frame=frame)
        for (col,idx),ob in pool.items():
            if idx>=used.get(col,0) and ob.scale.z:
                ob.scale=(0,0,0);ob.keyframe_insert(data_path='scale',frame=frame)
studio=collection('09 • Máy quay và ánh sáng')
def aim(o,at):
    o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power,color,size in [((-42,-57,80),111000,(1,.76,.58),54),((56,-39,64),84000,(.6,.76,1),43),((12,36,67),136000,(1,.46,.19),39)]:
    d=bpy.data.lights.new("Đèn",type='AREA');d.energy=power;d.color=color;d.size=size
    o=bpy.data.objects.new('Đèn sân hội',d);studio.objects.link(o)
    o.location=loc;aim(o,(0,0,15))
def camera(name,loc,target,scale):
    cam=bpy.data.cameras.new(name);cam.type='ORTHO';cam.ortho_scale=scale
    obj=bpy.data.objects.new(name,cam);studio.objects.link(obj)
    obj.location=loc;aim(obj,target)
    return obj

center=(0,0,9)
wide=camera('Toàn cảnh',(0,-183,125),center,208)
sc.camera=wide
contacts={}
for f in [1,31,43,48,53,62,89]:
    sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get()
    contacts[f]=[]
    for rig in rigs:
        bottom=min((ob.matrix_world@v.co).z for child in rig.children for ob in [child.evaluated_get(dg)] for v in ob.data.vertices)
        contacts[f].append(round(bottom,2))
(out/'contacts.json').write_text(json.dumps(contacts))
sc.frame_set(56)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.overlay.show_overlays=False
            v.shading.type='SOLID';v.shading.color_type='MATERIAL'
            v.shading.light='STUDIO'
            v.shading.show_specular_highlight=False
            v.region_3d.view_rotation=wide.rotation_euler.to_quaternion()
            v.region_3d.view_location=center;v.region_3d.view_distance=146
            v.region_3d.view_perspective='ORTHO'
bpy.context.view_layer.objects.active=rigs[0]
bpy.context.preferences.filepaths.save_version=0
sc.render.filepath=str(out/'Hoi-Xuan.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Hoi-Xuan.blend'))
bpy.ops.render.render(write_still=True)
