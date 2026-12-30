import bpy
from mathutils import Vector
s=bpy.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
print(s.name,len(rig.pose.bones),rig.animation_data.action.name,rig.parent.name)
deps=bpy.context.evaluated_depsgraph_get()
last=None
for f in range(25,50):
    s.frame_set(f)
    b=rig.evaluated_get(deps).pose.bones
    def vert(name):
        o=bpy.data.objects[name].evaluated_get(deps)
        return [o.matrix_world@v.co for v in o.data.vertices]
    pts=vert('lantern')
    center=sum(pts[4:8],Vector())/4
    grip=sum(pts[:4],Vector())/4
    assert (grip-b['hand.R'].tail).length<.001
    feet=[min(v.z for v in vert(n)) for n in ['legL','legR']]
    print(f, 'star',*(round(v,1) for v in center),'speed',round((center-last).length,1) if last else 0,'heel',*(round(v,2) for v in feet),'yaw',round(b['spine'].matrix.to_euler().z,2))
    last=center
