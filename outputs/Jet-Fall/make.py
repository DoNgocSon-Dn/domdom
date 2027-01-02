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
sc.name="Jét Jét • Tông cột • Lồm cồm bò dậy"
sc.render.fps=24
sc.frame_start=1
sc.frame_end=192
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
for frame,name in [(1,"Vào hội"),(18,"Rê đuôi"),(34,"Quét pô x5"),(67,"Nẹt pô"),(83,"Bốc đầu"),(84,"Lao xe"),(102,"Tông cột"),(117,"Ngã sõng soài"),(132,"Chống tay"),(141,"Đứng dậy"),(151,"Leo lên yên")]:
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
locations=[(0,3,4),(-48,0,1),(-29,-20,1),(-32,6,20),(47,2,2),(30,-19,1)]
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
for k,(x,y,z) in enumerate(locations[:1]):
    if k==3:continue
    r=[45,10,11,0,10,13][k]
    for j,(level,w,h,c) in enumerate([(-1.9,1,3.48,'#541b34'),(-1.08,1.012,.41,gold),(-.35,1,.66,'#a33435'),(-.09,.998,.17,gold),(-.04,.968,.08,'#173548')]):
        disc(labels[k],x,y,z+level,r*w,h,c)
    if k==0:
        for j,(w,c) in enumerate([(.89,gold),(.875,'#803232'),(.80,gold),(.783,'#263548'),(.48,gold),(.463,'#85352b')]):
            disc('Vành trống',x,y,z+.01+j*.013,r*w,.012,c)
        pts=[(x,y,z+.12)]+[(x+(11 if i%2 else 5)*cos(i*tau/28),y+(11 if i%2 else 5)*sin(i*tau/28),z+.12) for i in range(28)]
        mesh('Mặt trời 14 tia',stage,pts,[(0,i+1,(i+1)%28+1) for i in range(28)],[gold]*28)
        for i in range(32):
            a=i*tau/32
            ps=[(x+r0*cos(a+d),y+r0*sin(a+d),z+.1) for r0,d in [(16,0),(19,-.058),(19,.058)]]
            mesh('Răng cưa',stage,ps,[(0,1,2)],[gold])
disc('Sân',0,0,-3.5,240,1,'#191932',96)

fx=collection("08 • Lửa pô và vệt bánh")
points=[(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1.7),(0,0,-1.7)]
facets=[(i,(i+1)%4,4) for i in range(4)]+[((i+1)%4,i,5) for i in range(4)]
def key(o,i):
    for prop in ('location','rotation_euler','scale'):o.keyframe_insert(data_path=prop,frame=i)
def particle(label,c,lit=True):
    return mesh(label,fx,points,facets,[c]*8,lit)
frames=actors[0]['samples']
for start in [18]:
    d=frames[start-1]['drift']
    for j in range(d['count']):
        launch=start+round(24*(d['delay']+j*d['gap']))
        a=frames[launch-1]['nozzle']
        for k in range(-4,5):
            spray=particle('Lửa pô',('#ff6419','#fff970','#3deeff')[k%3])
            q=a+k*.064
            for i in range(13):
                t=i/12
                r=19+t*(24-abs(k)*2)
                spray.location=(r*cos(q),3-r*sin(q),11+sin(pi*t)*3-t*4)
                spray.rotation_euler=Vector((cos(q),-sin(q),.1-.5*t)).to_track_quat('Z','Y').to_euler()
                s=sin(pi*t)**.75
                spray.scale=(.58*s,.47*s,s*(6-abs(k)*.65))
                key(spray,launch+i-1)
        for k in range(8):
            puff=particle('Khói lốp',['#808799','#b2afae','#575977'][k%3],False)
            q=a-.45+.11*k
            for i in range(0,23,2):
                t=i/22
                r=13+(7+k%4*3)*t
                puff.location=(r*cos(q),3-r*sin(q),5+12*t*t)
                s=sin(t*pi)*(1.9+.48*(k%3))
                puff.scale=(s,s,s*.64)
                puff.rotation_euler=(k*.4,t*2,q)
                key(puff,launch-4+i+k//3)
    for j in range(24):
        t=j/23
        a=d['angle']+(t-.5)*(d['count']-1)*.67
        o=particle('Vệt lốp','#14101f',False)
        o.location=(12*cos(a),3-12*sin(a),4.22)
        o.rotation_euler=Vector((sin(a),cos(a),0)).to_track_quat('Z','Y').to_euler()
        f=start+round(24*(d['delay']+t*d['gap']*(d['count']-1)))
        for i,s in [(f-1,0),(f+1,1),(f+13,1),(f+19,0)]:
            o.scale=(1.1*s,.07*s,1.3*s)
            key(o,i)
for k,(radius,z,h,color) in enumerate([(7,5,2,'#311433'),(6.8,6.5,1,'#ffbb49'),(5,18,22,'#b52631'),(5.5,9,1,gold),(5.5,27,1,gold),(7,30,2,'#472036'),(6.8,31.5,1,gold)]):
    disc('Cột son',38,0,z,radius,h,color,12)
for i in range(24):
    x=-26+i*1.6
    for side in [-1,1]:
        o=particle('Vệt bánh','#110d19',False)
        o.location=(x,3-x*.17+side*.57,4.19)
        o.rotation_euler=Vector((1,-.17,0)).to_track_quat('Z','Y').to_euler()
        for f,s in [(82+i*.79,0),(83+i*.79,1),(156,1),(186,0)]:
            o.scale=(.61*s,.06*s,.87*s)
            key(o,f)
for j in range(15):
    a=tau*j/15
    o=particle('Va chạm','#ffad28' if j%2 else '#ffea92')
    for i in range(14):
        t=i/13
        o.location=(31-13*t*abs(sin(a)), -3+t*10*cos(a), 14+19*t*sin(a)-4*t*t)
        o.rotation_euler=Vector((-abs(sin(a)),cos(a),sin(a))).to_track_quat('Z','Y').to_euler()
        sz=sin(t*pi)
        o.scale=(.55*sz,.55*sz,1.7*sz);key(o,101+i)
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
center=(0,0,16)
wide=camera('Toàn cảnh',(0,-183,88),center,105)
near=camera('Cận cảnh xe',(15,-171,57),(0,3,25),94)
sc.camera=wide
contact=[]
for f in [1,34,48,54,83,86,99,104,117,131,138,154,192]:
    sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get()
    row=[]
    for typ in ['rear','front']:
        obj=wheels[typ].evaluated_get(dg)
        z=min((obj.matrix_world@v.co).z for v in obj.data.vertices)-4
        row.append(round(z,4))
    contact.append([f,*row])
    if not 102<=f<156:assert abs(min(row))<.01,(f,row)
assert contact[4][2]>6
info={'scene':sc.name,'rigs':{r.name:len(r.pose.bones) for r in rigs},'objects':len(sc.objects),'wheel_contact':contact}
(out/'contacts.json').write_text(json.dumps(info,indent=2,ensure_ascii=False),encoding='utf8')
print('CONTACTS',contact)
sc.frame_set(131)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.overlay.show_overlays=False
            v.shading.type='SOLID';v.shading.color_type='MATERIAL'
            v.shading.light='STUDIO'
            v.shading.show_specular_highlight=False
            v.region_3d.view_rotation=wide.rotation_euler.to_quaternion()
            v.region_3d.view_location=center;v.region_3d.view_distance=74
            v.region_3d.view_perspective='ORTHO'
bpy.context.view_layer.objects.active=rigs[0]
bpy.context.preferences.filepaths.save_version=0
sc.render.filepath=str(out/'Bo-day.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Jet-Fall.blend'))
bpy.ops.render.render(write_still=True)
sc.camera=near
sc.frame_set(118)
sc.render.filepath=str(out/'Nga.png')
bpy.ops.render.render(write_still=True)
