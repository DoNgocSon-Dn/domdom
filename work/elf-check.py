import bpy
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
low={};err=0
for f in range(1,241):
    s.frame_set(f)
    deps=bpy.context.evaluated_depsgraph_get()
    b=rig.evaluated_get(deps).pose.bones
    if f in (1,29,72,88,118,206):
        print(f,round((b['hand.L'].tail-b['cell'].head).length,4),*(tuple(round(v,2) for v in b[n].tail) for n in ['hand.R','hand.L','elfEar.L']),flush=True)
    for name in ('legR','legL','cape','lantern'):
        ob=s.objects[name].evaluated_get(deps)
        z=min((ob.matrix_world@v.co).z for v in ob.data.vertices)
        low[name]=min(low.get(name,(200,0)),(z,f))
        if name=='lantern':
            center=sum((ob.matrix_world@ob.data.vertices[i].co for i in range(4)),Vector())*.25
            err=max(err,(center-b['hand.R'].tail).length)
print('RIG',len(b),low,err,flush=True)
assert err<.001 and all(z>-.001 for z,f in low.values())
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=4
s.view_settings.exposure=.32
s.render.resolution_x,s.render.resolution_y=440,416
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'elf-preview'/'frame-')
s.render.fps=24
cam=s.camera
import math
for frame,angle in [(1,.24),(34,-.2),(72,-.81),(91,-.54),(111,-.64),(125,-.57),(145,.38),(157,.08),(178,-.45),(198,.25),(223,.09),(241,.24)]:
    cam.location=(-110*math.sin(angle),-110*math.cos(angle),77 if frame in (72,91) else 48)
    cam.rotation_euler=(Vector((-1,0,21))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.keyframe_insert(data_path='location',frame=frame)
    cam.keyframe_insert(data_path='rotation_euler',frame=frame)
    cam.data.ortho_scale=69 if 96<=frame<=178 else 59
    cam.data.keyframe_insert(data_path='ortho_scale',frame=frame)

for f in [1,70,72,74,88,118,121,134]:
    s.frame_set(f)
    s.render.filepath=str(Path(__file__).parent/('elf-'+str(f)+'.png'))
    bpy.ops.render.render(write_still=True)
