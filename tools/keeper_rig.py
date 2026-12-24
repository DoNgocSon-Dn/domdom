"""Articulated low-poly rig for the editable .blend, independent of Three.js."""
import bpy
from mathutils import Vector, Euler


def bind_keeper(scene, cast, root, parts, islands, scarf_path=None):
    """One weight per vertex. Entire hard-edged islands follow their joint."""
    data = bpy.data.armatures.new('Keeper • Skeleton')
    rig = bpy.data.objects.new('Keeper • Rig', data)
    cast.objects.link(rig)
    rig.parent = root
    rig.show_in_front = True
    data.display_type = 'OCTAHEDRAL'
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')

    def bone(name, head, tail, parent=None, connected=False):
        b = data.edit_bones.new(name)
        b.head, b.tail = head, tail
        if parent:
            b.parent = data.edit_bones[parent]
            b.use_connect = connected
        b.use_deform = name not in ('root','pelvis')
        return b

    bone('root', (0,0,0), (0,0,4))
    bone('pelvis', (0,0,8.5), (0,0,10), 'root')
    bone('spine', (0,0,10), (0,0,18), 'pelvis', True)
    bone('head', (0,0,18), (0,0,31.5), 'spine', True)
    if 'dragonTail' in parts:
        from spirit_dragon import joints
        for j,(a,b) in enumerate(zip(joints,joints[1:])):
            bone('coil'+str(j),a,b,'pelvis' if not j else 'coil'+str(j-1),j>0)
    if 'plume' in parts:
        bone('plume',(0,0,34),(2,4,39),'head')
        bone('plume_tip',(2,4,39),(5,12,36),'plume',True)
    if 'armor' in parts:
        for s,suffix in ((-1,'.R'),(1,'.L')):
            bone('drive'+suffix,(s*10,0,14),(s*13,0,9),'spine')
            bone('rotor'+suffix,(s*13,0,9),(s*13,-8,9),'drive'+suffix,True)
            bone('vent'+suffix,(s*8,5,14),(s*12,5,22),'spine')
    if 'throne' in parts:
        bone('throne',(0,0,7),(0,0,4),'pelvis')
    if 'tail' in parts:
        from sakura_ninja import appendages
        appendages(bone)
    if 'throne' in parts:
        bone('pony',(0,6,29),(0,10,13),'head')
    elif 'pony' in parts:
        bone('pony',(7.6,4,30.5),(14,9,24),'head')
    path=scarf_path or [(0,4.24,17.15),(0,5.97,12.5),(0,7.09,8),(0,7.98,4.52)]
    parent='spine'
    for j,(a,b) in enumerate(zip(path,path[1:])):
        name=['cape','cape_mid','cape_tip'][j] if j<3 else 'cape_'+str(j)
        bone(name,a,b,parent,j>0)
        parent=name
    for s, suffix in [(-1,'.R'),(1,'.L')]:
        if 'hem'+suffix in parts:
            bone('hem'+suffix,(s*3,0,11.6),(s*6,0,4.4),'pelvis')
        hip = (s*2.62,0,8.5)
        knee = (s*2.62,-.28,5.4)
        ankle = (s*2.62,0,2.65)
        bone('thigh'+suffix, hip, knee, 'pelvis')
        bone('shin'+suffix, knee, ankle, 'thigh'+suffix, True)
        bone('foot'+suffix, ankle, (s*2.62,-3.7,1.55), 'shin'+suffix, True)
        shoulder = (s*6.76,0,16)
        elbow = (-7.57,-1.36,12.8) if s<0 else (6.82,-.62,12.48)
        wrist = (-7.98,-2.35,11.2) if s<0 else (7.65,-1.91,10.73)
        grip = (-8.3,-4.15,10.3) if s<0 else (7.83,-2.5,9.8)
        if 'armor' in parts:
            from engineer import arm_rest
            elbow,wrist,grip=arm_rest(s)
        bone('upper_arm'+suffix, shoulder, elbow, 'spine')
        bone('forearm'+suffix, elbow, wrist, 'upper_arm'+suffix, True)
        bone('hand'+suffix, wrist, grip, 'forearm'+suffix, True)
    if 'armor' in parts:
        from engineer import controller_rig
        controller_rig(bone)
    else:
        bone('lantern', (-8.3,-4.15,10.3), (-8.3,-4.15,5), 'hand.R', True)
    if 'elfEar.R' in parts:
        for sign,suffix in ((-1,'.R'),(1,'.L')):
            bone('elfEar'+suffix,(sign*9,-3,22),(sign*16,-2,26),'head')
        # The string midpoint slides along the bow's local axis.
        bone('cell',(-4.8,-4.15,10.3),(-4.8,-4.15,12.3),'lantern')
    if 'brush' in parts:
        from alchemist import tail_path,socket
        x,y,z=socket
        pivot=(-8.3+x,-4.15-z,10.3+y)
        bone('cell',pivot,(pivot[0],pivot[1],pivot[2]+2),'lantern')
        for s,suffix in [(-1,'.R'),(1,'.L')]:
            bone('foxEar'+suffix,(s*10,0,37.3),(s*14,0,47),'head')
        for j,(a,b) in enumerate(zip(tail_path,tail_path[1:])):
            bone('brush'+str(j),a,b,'pelvis' if j==0 else 'brush'+str(j-1),j>0)
    bpy.ops.object.mode_set(mode='OBJECT')

    def weight(part, height):
        if isinstance(height,str):
            return height
        if part.startswith('arm'):
            return ('upper_arm' if height>12.48 else 'forearm' if height>10.73 else 'hand')+'.'+part[-1]
        if part.startswith('leg'):
            return ('thigh' if height>5.4 else 'shin' if height>2.75 else 'foot')+'.'+part[-1]
        return 'spine' if part=='body' else part

    for name, ob in parts.items():
        ob.parent = rig
        for first, end, height in islands[name]:
            bone_name = weight(name, height)
            group = ob.vertex_groups.get(bone_name) or ob.vertex_groups.new(name=bone_name)
            group.add(list(range(first,end)),1.0,'REPLACE')
        modifier = ob.modifiers.new('Keeper • Skin', 'ARMATURE')
        modifier.object = rig
        assert all(len(v.groups)==1 and v.groups[0].weight==1 for v in ob.data.vertices)

    # Local rotations expressed in character axes to respect each bone's rest roll.
    def key(name, angles, frame):
        pb = rig.pose.bones[name]
        rest = pb.bone.matrix_local.to_quaternion()
        pb.rotation_quaternion = rest.inverted() @ Euler(angles).to_quaternion() @ rest
        pb.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=name)

    for frame, a, lift in [(1,0,0),(17,.65,.35),(33,1,1),(49,.3,.82),(65,-.5,.18),(81,-.8,0),(97,0,0)]:
        key('spine', (-.025*lift,.015*a,0), frame)
        key('head', (-.07+.12*lift,.045*a,.23*lift+.045*a), frame)
        key('upper_arm.R', (-.38*lift,.16+.23*lift,0), frame)
        key('forearm.R', (-.84*lift,0,0), frame)
        key('hand.R', (.12*lift,0,0), frame)
        key('lantern', (1.13*lift+.1*a,-.1-.23*lift,.09*a), frame)
        key('upper_arm.L', (.12*a,-.17-.09*lift,0), frame)
        key('forearm.L', (-.25*lift,0,0), frame)
        key('cape', (.052+.058*lift,.025*a,0), frame)
        key('cape_mid', (.045+.025*a,0,.018*a), frame)
        key('cape_tip', (.035-.06*a,0,.028*a), frame)
    rig.animation_data.action.name = 'Người Gác Đèn • Soi đèn'
    scene.frame_start, scene.frame_end = 1,96
    scene.render.fps = 24
    scene.frame_set(1)
    return rig


def verify_rig(scene,rig,parts):
    for frame in (1,17,33,49,65,81,96):
        scene.frame_set(frame)
        deps = bpy.context.evaluated_depsgraph_get()
        feet = []
        for leg in ('legR','legL'):
            ob = parts[leg].evaluated_get(deps)
            feet.append(min((ob.matrix_world @ v.co).z for v in ob.data.vertices))
        pose = rig.evaluated_get(deps).pose
        err = (pose.bones['hand.R'].tail-pose.bones['lantern'].head).length
        center = pose.bones['lantern'].tail
        lamp = parts['lantern'].evaluated_get(deps)
        # The first four vertices form the base of the lantern handle at the grip.
        pivot = sum((lamp.matrix_world @ lamp.data.vertices[i].co for i in range(4)),Vector())*.25
        err = max(err,(pivot-pose.bones['hand.R'].tail).length)
        assert max(abs(z) for z in feet)<.001 and err<.001 and center.z>4
        print('Keeper',frame,'feet',feet,'grip error',round(err,6),'lamp',tuple(round(v,3) for v in center))
    scene.frame_set(1)
