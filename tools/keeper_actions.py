"""Game clips and an in-place Blender preview of the walk, flash and dash."""
from math import sin, pi, atan2, acos, hypot
from mathutils import Euler, Vector
from keeper_walk import walk_pose


def stance(down, front, height, toe, stance_side):
    a,b=hypot(.28,3.1),hypot(.28,2.75)
    length=hypot(down-height,front)
    assert abs(a-b)<length<a+b
    line=atan2(front,down-height)
    hip=atan2(.28,3.1)-line-acos((a*a+length*length-b*b)/(2*a*length))
    knee=atan2(-.28,2.75)-line+acos((b*b+length*length-a*a)/(2*b*length))-hip
    return {'thigh'+stance_side:(hip,0,0),'shin'+stance_side:(knee,0,0),
            'foot'+stance_side:(toe-hip-knee,0,0)}


def hanging(angles,swing):
    # The handle shares the palm pivot but the lamp hangs independently.
    q=Euler((0,0,0)).to_quaternion()
    for name in ('spine','upper_arm.R','forearm.R','hand.R'):
        q=q @ Euler(angles[name]).to_quaternion()
    angles['lantern']=tuple((q.inverted() @ Euler(swing).to_quaternion()).to_euler())


def action_pose(kind,t,witch=False):
    def smooth(a,b):
        k=max(0,min(1,(t-a)/(b-a)))
        return k*k*(3-2*k)
    if kind=='flash':
        charge=sin(pi*min(1,t/.23))
        peak=smooth(.18,.46)*(1-smooth(.65,1))
        wind=smooth(.27,.57)*(1-smooth(.69,1))
        drop=-.2-.86*charge+.16*peak
        angles={
            'spine':(.18*charge-.13*peak,.11*peak,.17*charge-.09*peak),
            'head':(-.075+.17*charge-.2*peak,.025*peak,.24*peak),
            'upper_arm.R':(-.46*charge-1.53*peak,.17+.22*peak,-.89*peak),
            'forearm.R':(-.65*charge-.35*peak,0,0),
            'hand.R':(.17*peak,0,0),
            'upper_arm.L':(-.58*charge+.2*peak,-.2-.59*peak,0),
            'forearm.L':(-.21*charge-.29*peak,0,0),
            'cape':(.07+.36*peak,0,.12*peak),
            'cape_mid':(.06+.25*wind,.12*wind,0),
            'cape_tip':(.02+.34*wind,.1*wind,0)
        }
        hanging(angles,(-.22*sin(2*pi*t)*peak,.1,.03*peak))
        if witch:
            # Draw the wand in, sweep upward, then open the free hand.
            flick=smooth(.17,.38)*(1-smooth(.38,.58))
            angles.update({
                'spine':(.22*charge-.13*peak,-.22*charge+.14*peak,-.06*peak),
                'head':(.15*charge-.26*peak,-.09*peak,.1*peak),
                'upper_arm.R':(-.38*charge-1.36*peak,.14+.28*peak,-.8*peak-.16*flick),
                'forearm.R':(-.96*charge-.54*peak-.23*flick,0,0),
                'upper_arm.L':(-.68*charge-.48*wind,-.16,.85*wind),
                'forearm.L':(-.8*charge-.38*wind,0,0),
                'cape_tip':(.04+.56*wind,-.14*wind,.09*peak)
            })
            hanging(angles,(.28*charge-.32*flick,0,-.28*charge+.24*flick))
        angles.update(stance(5.85+drop,.43,0,0,'.R'))
        angles.update(stance(5.85+drop,-.43,0,0,'.L'))
    else:
        peak=smooth(0,.22)*(1-smooth(.57,.97))
        tail=smooth(.09,.27)*(1-smooth(.67,1))
        land=sin(pi*max(0,min(1,(t-.59)/.41)))
        drop=-.2-1.87*peak-.82*land
        angles={
            'spine':(.49*peak,.06*peak,-.105*peak),
            'head':(-.075-.34*peak,0,.08*peak),
            'upper_arm.R':(-1.16*peak,.17+.18*peak,-.42*peak),
            'forearm.R':(-.31*peak,0,0),
            'hand.R':(.12*peak,0,0),
            'upper_arm.L':(.66*peak,-.18-.19*peak,0),
            'forearm.L':(-.18*peak,0,0),
            'cape':(.07+.59*peak,0,0),
            'cape_mid':(.06+.33*tail,.06*peak,.12*tail),
            'cape_tip':(.02+.18*tail+.13*land,-.04*tail,.09*tail)
        }
        hanging(angles,(.34*peak,.12+.12*peak,0))
        angles.update(stance(5.85+drop,-.43-3.8*peak,1.06*peak,.22*peak,'.R'))
        angles.update(stance(5.85+drop,.43+2.12*peak,.48*peak,-.09*peak,'.L'))
    return drop,angles


def insert_pose(rig,frame,sample):
    drop,angles=sample
    pelvis=rig.pose.bones['pelvis']
    pelvis.location=pelvis.bone.matrix_local.to_quaternion().inverted() @ Vector((0,0,drop))
    pelvis.keyframe_insert(data_path='location',frame=frame,group='pelvis')
    for name,xyz in angles.items():
        bone=rig.pose.bones[name]
        rest=bone.bone.matrix_local.to_quaternion()
        bone.rotation_quaternion=rest.inverted() @ Euler(xyz).to_quaternion() @ rest
        bone.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=name)


def mix_pose(a,b,t):
    return a[0]*(1-t)+b[0]*t,{k:tuple(Vector(v).lerp(Vector(b[1][k]),t)) for k,v in a[1].items()}


def pack_clip(poses):
    names=list(poses[0][1])
    frames=[]
    for drop,angles in poses:
        row=[round(drop,4)]
        for name in names:
            x,y,z=angles[name]
            row.extend((round(x,5),round(z,5),round(-y,5)))
        frames.append(row)
    return dict(fps=24,names=names,frames=frames)


def showcase(scene,rig,witch=False):
    clips={}
    for kind,title,start,count in [('flash','Q • Đèn Bừng Sáng',51,18),('dash','Shift • Lướt',75,13)]:
        rig.animation_data.action=None
        poses=[action_pose(kind,i/(count-1),witch) for i in range(count)]
        for i,sample in enumerate(poses):
            insert_pose(rig,i+1,sample)
        action=rig.animation_data.action
        if witch and kind=="flash":title="Q • Vòng Băng"
        action.name=title
        action.use_fake_user=True
        clips[kind]=pack_clip(poses)
        scene.timeline_markers.new(title,frame=start)
    rig.animation_data.action=None
    idle=action_pose('flash',0,witch)
    scene.timeline_markers.new('Đi bộ',frame=1)
    for frame in range(1,98):
        walk=walk_pose(((frame-1)%24)/24)
        if frame<51:
            sample=mix_pose(walk,idle,max(0,(frame-44)/7))
        elif frame<=68:
            sample=action_pose('flash',(frame-51)/17,witch)
        elif frame<75:
            sample=idle
        elif frame<=87:
            sample=action_pose('dash',(frame-75)/12)
        else:
            sample=mix_pose(idle,walk,(frame-87)/10)
        insert_pose(rig,frame,sample)
    rig.animation_data.action.name=('Sương' if witch else 'Gác Đèn')+' • Đi bộ · Q · Lướt'
    scene.frame_set(1)
    return clips
