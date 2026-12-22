"""Game clips and an in-place Blender preview of the walk, flash and dash."""
from math import sin, cos, pi, atan2, acos, hypot
from mathutils import Euler, Quaternion, Vector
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


def sword_arc(angles,aim,roll,amount):
    # Set the direction of the steel, not just the angle of the elbow.
    # Swing about the palm and roll the edge into the cut.
    guard=Euler((.04,-.12,-.13)).to_quaternion()
    blade=Vector((-.23,-.568,.79)).normalized()
    target=Vector(aim).normalized()
    swing=(guard @ blade).rotation_difference(target)
    world=guard.slerp(Quaternion(target,roll) @ swing @ guard,amount)
    hanging(angles,world.to_euler())


def sword_cut(t,reverse):
    """A diagonal cut or a rising return, with a common guard at each end."""
    def ease(a,b):
        x=max(0,min(1,(t-a)/(b-a)))
        return x*x*(3-2*x)
    def pulse(start,peak,end):
        return ease(start,peak)*(1-ease(peak,end))
    ready=pulse(0,.26,.54)
    hit=pulse(.26,.56,.98)
    step=pulse(.08,.42,1)
    crossing=pulse(.26,.415,.57)
    follow=pulse(.32,.68,1)
    fabric=pulse(.39,.75,1)
    turn=(-1 if reverse else 1)*(.86*hit-.64*ready)
    low=ready if reverse else hit
    high=hit if reverse else ready
    drop=-.25-.66*low-.48*step
    angles={
        'spine':(.09+.27*low-.08*high,-.14*turn,.67*turn),
        'head':(-.1-.14*low,.13*turn,-.41*turn),
        'upper_arm.R':(-.34-.46*low-.87*high-.63*crossing,.23-.43*turn,1.07*turn),
        'forearm.R':(-.28-.34*high+.14*crossing,0,0),
        'hand.R':(.13*follow,-.09*turn,.14*turn),
        'upper_arm.L':(.47*turn-.19*ready,-.21-.37*hit,-.25*turn),
        'forearm.L':(-.24-.46*ready-.16*follow,0,0),
        'pony':(.15+.37*follow,.23*turn,(-1 if reverse else 1)*(.19*ready-.46*fabric)),
        'cape':(.08+.28*follow,0,.18*turn),
        'cape_mid':(.09+.29*fabric,0,-.21*turn),
        'cape_tip':(.06+.21*pulse(.45,.83,1),0,-.19*turn)
    }
    for side,suffix in [(-1,'.R'),(1,'.L')]:
        toe=.61*pulse(0,.17,.34) if side<0 else .26*follow
        angles.update(stance(5.85+drop,side*(.43+1.68*step),toe,0,suffix))
        angles['hem'+suffix]=(.04+(.24+side*.09)*fabric,-side*(.1+.17*follow),-.24*turn)
    u=ease(.255,.59)
    if reverse:u=1-u
    angle=.85-1.62*u
    sword_arc(angles,(-.84*sin(angle),-cos(angle),.8*sin(angle)+.076),
              1.14 if reverse else -.73,pulse(0,.245,1) if t<.245 else 1-ease(.615,1))
    return drop,angles


def action_pose(kind,t,witch=False,duelist=False):
    if kind in ('cut','rise'):
        return sword_cut(t,kind=='rise')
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
    if duelist:
        if kind=='flash':
            # A short backswing, the cut across the front, then a planted recovery.
            ready=smooth(0,.19)*(1-smooth(.21,.43))
            stroke=smooth(.23,.56)*(1-smooth(.61,1))
            rush=smooth(.06,.44)*(1-smooth(.54,.98))
            follow=smooth(.25,.62)*(1-smooth(.67,1))
            tip=smooth(.39,.73)*(1-smooth(.76,1))
            drop=-.25-1.13*rush-.41*ready
            spin=smooth(.07,.61)
            airborne=sin(pi*spin)**2
            angles.update(stance(5.85+drop,-.43-1.96*rush,1.2*airborne,.36*airborne,'.R'))
            angles.update(stance(5.85+drop,.43+1.96*rush,2.35*airborne,-.48*airborne,'.L'))
            drop+=4.1*airborne
            angles.update({
                'pelvis':(0,0,2*pi*spin),
                'spine':(.09+.34*rush,-.09*rush,-.59*ready+.87*stroke),
                'head':(-.1-.24*rush,.09*ready,.26*ready-.46*stroke),
                'upper_arm.R':(-.34-.61*ready-.84*rush,.23+.45*ready,-.64*ready+.86*stroke),
                'forearm.R':(-.28-.4*ready-.3*stroke,0,0),
                'hand.R':(.16*follow-.14*ready,-.14*stroke,.22*follow),
                'upper_arm.L':(-.29*ready+.93*stroke,-.21-.62*rush,0),
                'forearm.L':(-.24-.46*ready,0,0),
                'pony':(.15+.78*follow,.28*stroke,-.65*follow+.28*ready),
                'cape':(.08+.84*rush,0,.3*stroke),
                'cape_mid':(.09+.4*follow,0,-.35*follow),
                'cape_tip':(.06+.29*tip,0,-.41*tip)
            })
            # Raise the tip, cut down and forwards, keep the point in front
            # through the follow-through. The blade remains locked to the palm.
            sweep_angle=-1.04+2.18*smooth(.36,.64)
            sword_arc(angles,(sin(sweep_angle),-cos(sweep_angle),.15-.26*sin(sweep_angle)),
                      -1.05,smooth(0,.2)*(1-smooth(.62,1)))
        else:
            angles['pony']=(.12+.91*peak,.12*peak,-.32*peak)
            hanging(angles,(.04+.48*peak,-.14,-.13+.22*peak))
        sweep=follow if kind=='flash' else peak
        for side,suffix in [(-1,'.R'),(1,'.L')]:
            angles['hem'+suffix]=(.04+(.7+side*.12)*sweep,-side*(.1+.23*sweep),-.19*sweep)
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
    return a[0]*(1-t)+b[0]*t,{k:tuple(Vector(v).lerp(Vector(b[1].get(k,(0,0,0))),t)) for k,v in a[1].items()}


def pack_clip(poses):
    names=list(poses[0][1])
    frames=[]
    previous=None
    for drop,angles in poses:
        row=[round(drop,4)]
        for name in names:
            x,y,z=angles[name]
            if name=='lantern':
                rotation=Euler((x,y,z))
                if previous is not None:rotation.make_compatible(previous)
                previous=rotation
                x,y,z=rotation
            row.extend((round(x,5),round(z,5),round(-y,5)))
        frames.append(row)
    return dict(fps=24,names=names,frames=frames)


def showcase(scene,rig,witch=False,wind=False):
    clips={}
    takes=[('flash','Q • Đèn Bừng Sáng',51,18),('dash','Shift • Lướt',75,13)]
    if wind:
        takes.extend([('cut','Chém chéo',25,13),('rise','Hất kiếm',37,13)])
    for kind,title,start,count in takes:
        rig.animation_data.action=None
        poses=[action_pose(kind,i/(count-1),witch,wind) for i in range(count)]
        for i,sample in enumerate(poses):
            insert_pose(rig,i+1,sample)
        action=rig.animation_data.action
        if witch and kind=="flash":title="Q • Vòng Băng"
        if wind and kind=="flash":title="Q • Lốc Gió"
        action.name=title
        action.use_fake_user=True
        clips[kind]=pack_clip(poses)
        scene.timeline_markers.new(title,frame=start)
    rig.animation_data.action=None
    idle=action_pose('flash',0,witch,wind)
    scene.timeline_markers.new('Đi bộ',frame=1)
    for frame in range(1,98):
        walk=walk_pose(((frame-1)%24)/24,wind)
        if wind and frame<25:
            sample=mix_pose(walk,idle,max(0,(frame-19)/6))
        elif wind and frame<=49:
            sample=sword_cut((frame-25)/12,False) if frame<=37 else sword_cut((frame-37)/12,True)
        elif frame<51:
            sample=mix_pose(walk,idle,max(0,(frame-44)/7))
        elif frame<=68:
            sample=action_pose('flash',(frame-51)/17,witch,wind)
        elif frame<75:
            sample=idle
        elif frame<=87:
            sample=action_pose('dash',(frame-75)/12,witch,wind)
        else:
            sample=mix_pose(idle,walk,(frame-87)/10)
        if wind and frame>68:
            sample[1]['pelvis']=(0,0,2*pi)
        insert_pose(rig,frame,sample)
    rig.animation_data.action.name=('Gió • Đi bộ · Chém · Hất · Q · Lướt' if wind else
                                    ('Sương' if witch else 'Gác Đèn')+' • Đi bộ · Q · Lướt')
    scene.frame_set(1)
    return clips
