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
    suit=105<=f<=204
    assert s.objects['armor'].hide_render!=suit and not s.objects['lantern'].hide_render
    assert (b['lantern'].tail-b['hand.L'].tail).length<.00005
    for name in ('legR','legL','armor','lantern'):
        if name=='armor' and not suit:continue
        ob=s.objects[name].evaluated_get(deps)
        z=min((ob.matrix_world@v.co).z for v in ob.data.vertices)
        low[name]=min(low.get(name,(200,0)),(z,f))
        if name=='lantern':
            center=sum((ob.matrix_world@ob.data.vertices[i].co for i in range(4)),Vector())*.25
            err=max(err,(center-b['hand.R'].tail).length)
print('RIG',len(b),low,err,flush=True)

assert all(z>-.001 for z,f in low.values()) and err<.0001
