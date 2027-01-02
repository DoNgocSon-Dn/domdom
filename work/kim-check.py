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
    if 61<=f<=85:
        joint=bones['lantern']
        world=rig.matrix_world@joint.matrix@joint.bone.matrix_local.inverted()
        origin=world@(joint.bone.head_local+Vector((0,-11.32,2.6)))
        direction=world.to_3x3()@Vector((0,-1,0))
        assert (direction-Vector((0,-1,0))).length<1e-4,(f,direction)
        assert abs(origin.x)<1e-4,(f,origin)
        if f<=65: print('SHOT',f,tuple(round(x,4) for x in origin))
    for n in ('legR','legL','lantern','brush','cape','cell','armR','foxEar.R','foxEar.L'):
        ob=s.objects[n].evaluated_get(deps)
        floor=min((ob.matrix_world @ v.co).z for v in ob.data.vertices)
        low[n]=min(low.get(n,(1000,0)),(floor,f))
        if n=='lantern':
            pivot=sum((ob.matrix_world @ ob.data.vertices[i].co for i in range(4)),Vector())*.25
            err=max(err,(pivot-bones['hand.R'].tail).length)
print('240 FRAMES',low,'hand',err)
