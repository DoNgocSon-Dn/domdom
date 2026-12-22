"""Preview the authored poses and shape keys without saving changes to the .blend."""
import bpy, sys, math
from pathlib import Path
from mathutils import Matrix, Vector
scene=bpy.context.scene
cam=scene.camera
out=Path(bpy.data.filepath).parent
rig=next(o for o in scene.objects if o.type=='ARMATURE')
objs=[o for o in scene.objects if o.parent==rig and o.type=='MESH']
for ob in scene.objects:
    if ob.type=='MESH' or ob.type=='LIGHT':
        ob.hide_render=True
cam.location=(0,-170,0)
cam.rotation_euler=(math.pi/2,0,0)
def lights(name,pos,tint,power):
    data=bpy.data.lights.new(name,'AREA')
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    ob.location=pos
    ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
    data.shape='DISK'
    data.size=120
    data.energy=power
    data.color=tint
lights('Key',(-52,-98,78),(1,.88,.83),180000)
lights('Fill',(68,-80,32),(.78,.83,1),113000)
lights('Rim',(2,31,68),(1,.63,.47),98000)
scene.cycles.samples=6
def sample(ob,x,z,angle,center):
    deps=bpy.context.evaluated_depsgraph_get()
    ev=ob.evaluated_get(deps)
    mesh=bpy.data.meshes.new_from_object(ev)
    sample=bpy.data.objects.new('Pose',mesh)
    scene.collection.objects.link(sample)
    sample.matrix_world=(Matrix.Translation((x,0,z)) @ Matrix.Rotation(angle,4,'Z') @
                         Matrix.Translation((0,0,-center)) @ ev.matrix_world)
    return sample
def photo(name,scale,w,h):
    cam.data.ortho_scale=scale
    scene.render.resolution_x,scene.render.resolution_y=w,h
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
witch=Path(bpy.data.filepath).stem=='Phu-Thuy-Suong'
wind=Path(bpy.data.filepath).stem=='Kiem-Khach-Gio'
ninja=Path(bpy.data.filepath).stem=='Ninja-Bong-Dem'
if ninja:
    deps=bpy.context.evaluated_depsgraph_get()
    min_z=100
    for frame in range(1,scene.frame_end+1):
        scene.frame_set(frame)
        for name in ('tail','cape'):
            ob=bpy.data.objects[name].evaluated_get(deps)
            min_z=min(min_z,min((ob.matrix_world@v.co).z for v in ob.data.vertices))
        tool=bpy.data.objects['lantern'].evaluated_get(deps)
        grip=sum((tool.matrix_world@tool.data.vertices[k].co for k in range(4)),Vector())*.25
        assert (grip-rig.evaluated_get(deps).pose.bones['hand.R'].tail).length<.001
    print('Scarf and tail clearance:',min_z)
    assert min_z>0, 'Scarf or tail crossed the floor'
if wind:
    deps=bpy.context.evaluated_depsgraph_get()
    grip_error=0
    front=[]
    for frame in range(1,97):
        scene.frame_set(frame)
        blade=bpy.data.objects['lantern'].evaluated_get(deps)
        palm=rig.evaluated_get(deps).pose.bones['hand.R'].tail
        center=sum((blade.matrix_world@blade.data.vertices[k].co for k in range(4)),Vector())*.25
        grip_error=max(grip_error,(center-palm).length)
        tip=blade.matrix_world@blade.data.vertices[-10].co
        pelvis=rig.evaluated_get(deps).pose.bones['pelvis']
        # During Q, forward turns with the hips.
        local=pelvis.matrix.to_quaternion() @ pelvis.bone.matrix_local.to_quaternion().inverted()
        front.append((local.inverted() @ (palm-tip)).y)
        if frame in (1,12,51,58,62,80):
            print(frame,'palm',tuple(round(v,2) for v in palm),'tip',tuple(round(v,2) for v in tip))
    print('Max grip error',grip_error,'Minimum forward reach',min(front),'at',1+front.index(min(front)))
    assert min(front)>0
    assert grip_error<.001
clones=[]
poses=[(12,-.24),(7,3.13),(60,-.48),(80,1.23)]
if wind:poses=[(23,-.13),(7,1.52),(60,1.25),(80,1.23)]
if ninja:poses=[(116,.41),(3,1.69),(31,.72),(161,.25)]
for i,(frame,angle) in enumerate(poses):
    scene.frame_set(frame)
    for ob in objs:
        clones.append(sample(ob,(i-1.5)*(72 if ninja else 42 if wind else 39 if witch else 29),0,angle,22 if witch else 20))
if ninja:photo('Ninja-cac-goc',288,2016,365)
elif wind:photo('Gio-cac-goc',171,1710,520)
elif witch:photo('Suong-cac-goc',162,1600,574)
else:photo('Gac-Den-cac-goc',118,1510,574)
for ob in clones:
    ob.hide_render=True
if wind:
    for i,frame in enumerate((28,32,43,60)):
        scene.frame_set(frame)
        for ob in objs:
            clones.append(sample(ob,(i-1.5)*53-3,0,.32,21))
    photo('Gio-ra-don',212,1908,540)
    for ob in clones:
        ob.hide_render=True
scene.frame_set(1)
head=bpy.data.objects['head']
keys=head.data.shape_keys
keys.animation_data_clear()
for i,mood in enumerate(['calm']+list(keys.key_blocks.keys())[1:]):
    for k in list(keys.key_blocks)[1:]:
        k.value=float(k.name==mood)
    bpy.context.view_layer.update()
    if ninja:
        for ob in (head,bpy.data.objects['ear.R'],bpy.data.objects['ear.L']):
            sample(ob,(i%4-1.5)*29,(1.5-i//4)*26,0,28)
    elif wind:
        for ob in (head,bpy.data.objects['pony']):
            sample(ob,(i%4-1.5)*34-3,(1.5-i//4)*27,0,26)
    elif witch:sample(head,(i%4-1.5)*39,(1.5-i//4)*36,0,29)
    else:sample(head,(i%5-2)*27,13.6 if i<5 else -13.6,0,28.5)
if ninja:photo('Ninja-bieu-cam',116,1160,1040)
elif wind:photo('Gio-bieu-cam',138,1380,1100)
elif witch:photo('Suong-bieu-cam',160,1440,1320)
else:photo('Gac-Den-bieu-cam',136,1520,624)
