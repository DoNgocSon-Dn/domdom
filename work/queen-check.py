import bpy
from mathutils import Vector
s=bpy.context.scene
rig=s.objects['Keeper • Rig']
low={}
err=0
for f in range(1,241):
    s.frame_set(f)
    deps=bpy.context.evaluated_depsgraph_get()
    bones=rig.evaluated_get(deps).pose.bones
    for n in ('legR','legL','lantern','throne','cape','pony'):
        ob=s.objects[n].evaluated_get(deps)
        floor=min((ob.matrix_world @ v.co).z for v in ob.data.vertices)
        low[n]=min(low.get(n,(1000,0)),(floor,f))
        if n=='lantern':
            pivot=sum((ob.matrix_world @ ob.data.vertices[i].co for i in range(4)),Vector())*.25
            err=max(err,(pivot-bones['hand.R'].tail).length)
print('240 FRAMES',low,'hand',err)
