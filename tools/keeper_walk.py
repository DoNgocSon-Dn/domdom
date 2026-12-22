"""One-second in-place walk. Solve the two-bone legs from ankle targets."""
from math import pi, sin, cos, atan2, acos, hypot
import bpy
from mathutils import Euler, Vector


def walk_pose(t,wind=False):
    a = 2*pi*t
    c, s = cos(a),sin(a)
    drop = -.75+.62*s*s
    lag = sin(a-.56)
    pose = {
        'spine': (.045,.036*s,-.07*c),
        'head': (-.12+.03*sin(2*a-.35),-.052*s,.095*c),
        'upper_arm.R': (-.12+.39*c,.2+.035*s,0),
        'forearm.R': (-.13+.062*s,0,0),
        'hand.R': (.065,0,0),
        'upper_arm.L': (-.1-.54*c,-.215+.04*s,0),
        'forearm.L': (-.17-.13*s,0,0),
        'cape': (.38+.07*sin(2*a-.52),.035*lag,.036*s),
        'cape_mid': (.26+.12*sin(2*a-1.42),.048*lag,.062*lag),
        'cape_tip': (.17+.21*sin(2*a-2.45),.052*sin(a-1.5),.086*lag),
        'lantern': (.14-.39*c+.21*lag,-.14+.034*s,.08*s)
    }
    if wind:
        pose.update({
            'spine':(.11,.026*s,-.105*c),
            'head':(-.15+.03*sin(2*a),-.052*s,.085*c),
            'upper_arm.R':(-.24+.23*c,.23,0),
            'forearm.R':(-.34+.1*s,0,0),
            'lantern':(.43-.22*c-.08*s,-.2+.04*s,-.08),
            'pony':(.24+.15*sin(2*a-.85),.1*sin(a+.4),.14*c)
        })
        for side,suffix in [(-1,'.R'),(1,'.L')]:
            pose['hem'+suffix]=(.22+side*.23*c,-side*(.16+.08*s*s),-.07*s)
    a1,a2 = hypot(.28,3.10),hypot(.28,2.75)
    for side,phase in [('.R',t),('.L',(t+.5)%1)]:
        # Stance travels at constant speed. The opposite boot clears the floor
        # with its toe pointing down, then lifts its toe before landing.
        swing = phase>=.5
        u = (phase*2)%1
        forward = -2.62*cos(pi*u) if swing else 2.62*(1-2*u)
        lift = 1.58*sin(pi*u)**2 if swing else 0
        down = 5.85+drop-lift
        length = hypot(forward,down)
        assert length<a1+a2
        line = atan2(forward,down)
        hip = atan2(.28,3.1)-line-acos((a1*a1+length*length-a2*a2)/(2*a1*length))
        knee = atan2(-.28,2.75)-line+acos((a2*a2+length*length-a1*a1)/(2*a2*length))-hip
        toe = .16*sin(2*pi*u)*sin(pi*u) if swing else 0
        pose['thigh'+side] = (hip,0,0)
        pose['shin'+side] = (knee,0,0)
        pose['foot'+side] = (toe-hip-knee,0,0)
    return drop,pose


def animate_walk(scene,rig,parts,ninja=False):
    if ninja:
        from sakura_ninja import light_step
    idle = rig.animation_data.action
    idle.use_fake_user=True
    rig.animation_data.action=None
    scene.frame_set(1)
    pelvis=rig.pose.bones['pelvis']
    clip=[]
    for index in range(97):
        frame=index+1
        drop,angles=light_step((index%24)/24) if ninja else walk_pose((index%24)/24,'pony' in parts)
        pelvis.location=pelvis.bone.matrix_local.to_quaternion().inverted() @ Vector((0,0,drop))
        pelvis.keyframe_insert(data_path='location',frame=frame,group='pelvis')
        row=[round(drop,4)]
        for name,xyz in angles.items():
            bone=rig.pose.bones[name]
            rest=bone.bone.matrix_local.to_quaternion()
            bone.rotation_quaternion=rest.inverted() @ Euler(xyz).to_quaternion() @ rest
            bone.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=name)
            # Convert authored XYZ Euler rotations to XZY in the web view.
            x,y,z=xyz
            row.extend((round(x,5),round(z,5),round(-y,5)))
        if index<24:
            clip.append(row)
    rig.animation_data.action.name=('Ninja' if ninja else 'Người Gác Đèn')+' • Bước chân'
    rig.animation_data.action.use_fake_user=True
    # Check the evaluated mesh (including the Armature modifier) through both contacts.
    floor_error,grip_error,clearance=0,0,0
    for i in range(25):
        scene.frame_set(i+1)
        deps=bpy.context.evaluated_depsgraph_get()
        for name,offset in [('legR',0),('legL',12)]:
            leg=parts[name].evaluated_get(deps)
            z=min((leg.matrix_world @ v.co).z for v in leg.data.vertices)
            phase=(i+offset)%24
            if phase<=12:
                floor_error=max(floor_error,abs(z))
            clearance=max(clearance,z)
            assert z>=-.001,(i,name,z)
        lamp=parts['lantern'].evaluated_get(deps)
        pivot=sum((lamp.matrix_world @ lamp.data.vertices[j].co for j in range(4)),Vector())*.25
        grip=rig.evaluated_get(deps).pose.bones['hand.R'].tail
        grip_error=max(grip_error,(pivot-grip).length)
    print('Walk: contact, clearance, lantern',floor_error,clearance,grip_error)
    assert floor_error<.001 and grip_error<.001 and clearance>1
    scene.frame_set(1)
    return dict(fps=24,names=list(angles),frames=clip)
