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
clones=[]
for i,(frame,angle) in enumerate([(12,-.24),(7,3.13),(60,-.48),(80,1.23)]):
    scene.frame_set(frame)
    for ob in objs:
        clones.append(sample(ob,(i-1.5)*(39 if witch else 29),0,angle,22 if witch else 20))
if witch:photo('Suong-cac-goc',162,1600,574)
else:photo('Gac-Den-cac-goc',118,1510,574)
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
    if witch:sample(head,(i%4-1.5)*39,(1.5-i//4)*36,0,29)
    else:sample(head,(i%5-2)*27,13.6 if i<5 else -13.6,0,28.5)
if witch:photo('Suong-bieu-cam',160,1440,1320)
else:photo('Gac-Den-bieu-cam',136,1520,624)
