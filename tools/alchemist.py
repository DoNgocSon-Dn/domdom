"""Nhà Giả Kim. Run keeper.py -- <output> --kim --render."""
from math import pi, sin, cos, tau
from keeper_actions import insert_pose, pack_clip, hanging, stance, mix_pose
from keeper_walk import walk_pose
from mathutils import Euler, Vector

ink,forest,green,leaf='#27323a','#164638','#30765a','#79ac55'
cream,gold,light,brass='#ffedc9','#ffb638','#fff099','#a75626'
walnut,hide,honey='#502c2a','#975135','#dd803a'
mint,elixir,lime='#92ffdc','#15dda0','#cdff4a'
hair=('#773933','#a74f27','#d77a38','#eea650','#ffe395')
tip=(0,2.6,11.32)


def gear(x,y,z,r,rod,gem):
    for j in range(8):
        a=j*pi/4
        rod((x+.62*r*cos(a),y+.62*r*sin(a),z),(x+r*cos(a),y+r*sin(a),z),.32*r,gold)
    for k,(color,d) in enumerate([(brass,1.68),(gold,1.45),(walnut,1.04),(mint,.56)]):
        gem(x,y,z+.12*r*k,r*d,r*d,r*.37,color)


def bob(loft,gem,rod,box):
    # Flared short locks with the tips curving back towards the jaw.
    for side in (-1,1):
        for i in range(5):
            a=(i-2)*.61
            x=side*(6.13+3.13*cos(a))
            z=5.8*sin(a)
            h=16.7+.38*(i%2)+.53*sin(i*2)
            loft(hair[2+i%2],(x*.86,h,z,1.6,2,.6),(x*1.13,h+2,z+.56,3.82,4.53,1.17),
                 (x*1.06,21.9,z,4.3,5.64,1.38),(x,25,z,3.28,5.68,.91),
                 (x*.78,30.5,z*.88,4.2,5,1.25))
        loft(hair[3],(side*6.7,20.1,6.96,.36,.66,.15),
             (side*8.22,22.7,6.66,3.18,3.12,.72),(side*8.74,26.4,5.36,3.85,5.46,1.11),
             (side*6.92,30,4.63,4.46,5.7,1.32))
        loft(hair[3],(12.81*side,23.92,3.78,.33,.42,.11),(side*10.87,24.61,3.3,3.73,3.06,1.23),
             (side*8.61,28,3.12,4.46,4.3,1.22))
        box(8.51*side,24.78,8.03,1.22,.55,.21,hair[4])
        box(7.93*side,24.14,8.09,.52,.65,.24,hair[4])
    for j in range(-2,3):
        x=j*2.86
        loft(hair[2+j%2],(x*.91,16.47+.51*(j%2),-6.8,2.7,3.2,.91),
             (x,19,-7.54,4.91,4.84,1.56),(x,25,-7.2,5.06,5.64,1.18),(x*.74,31,-5.7,4.83,4.9,1.31))
    for x,dx,h,w,c in [(-5.2,-2.6,24.7,5,2),(5.51,2.16,24.4,4.6,2),
                       (2.56,2.87,26,4.46,3),(-2.54,-1.7,26.2,4.2,3),(-.68,2.39,24.9,5.37,3)]:
        d=1-abs(x)/6
        loft(hair[c],(x+dx,h,8.3+d,.57,.77,.18),(x+dx*.31,h+1.25,8.03+d,w*.68,2.12,.66),
             (x,29.06,7.46+d,w,3.69,1.21),(x*.72,32.1,4.8,w*.89,3.25,1.06))
        rod((x-.77,28.91,9.34+d),(x+.53,28.41,9.36+d),.49,hair[4])


moods=('idea','study','oops','sneeze','dash','sleep','mix')
def face(m,gem,diamond,rod,box):
    closed=m in ('blink','happy','hurt','sneeze','sleep')
    for s in (-1,1):
        x=3.92*s
        blush=3 if m in ('shy','oops','sneeze') else 2.41
        gem(s*5.54,21.31,7.49,blush,.94,.39,'#ff8d7a')
        for i in range(3):
            box(s*(4.37+i*.62),21.42+.31*(i%2),7.81,.26,.26,.17,hide)
        slope=.47 if m in ('focused','mix','dash') else -.48 if m in ('shy','sad','oops') else .08
        rod((x-s*1.44,26.08-slope,7.76),(x+1.33*s,26.12+slope,7.76),.39,hair[1])
        if closed or (m=='smirk' and s>0):
            for k in [-1,1]:
                if m in ('hurt','sneeze'):
                    rod((x-s*1.36,23.63,7.67),(x+s*1.54,23.63+k*1.21,7.72),.57,walnut)
                else:
                    up=.84 if m in ('happy','smirk') else -.43
                    rod((x,23.35+up,7.71),(x+k*1.71,23.35-up*.28,7.74),.56,walnut)
            continue
        h=4.28 if m in ('idea','excited','oops') else 2.74 if m in ('mix','focused','study') else 3.79
        y=21.91+h*.5
        dx=.67 if m=='study' else -.61 if m in ('oops','mix','shy') else -.18*s
        u=x+dx
        gem(x,y,7.54,4.63,h,.39,cream)
        gem(u,y,7.82,3.61,h+.03,.39,ink)
        gem(u,y-.05,8.08,3.23,h*.89,.3,forest)
        gem(u,y-.19*h,8.28,3.08,h*.52,.27,'#87c937')
        gem(u,y+.13,8.47,1.62,h*.57,.23,ink)
        gem(u,y-.34*h,8.62,1.76,h*.18,.16,'#e4ff7d')
        for k in [-1,1]:
            rod((x,y+.51*h,8.42),(x+k*1.9,y+.42*h+.26*slope*s*k,8.35),.52,walnut)
        rod((x+s*1.8,y+.39*h,8.45),(x+s*2.49,y+.44*h+.57,8.42),.43,walnut)
        gem(u-.64,y+.49,8.63,1.12,1.14,.26,'#fffbea')
        if m in ('idea','excited'):
            diamond(u+.45,y,8.75,2.21,.88,.28,light)
            diamond(u+.45,y,8.76,.88,2.61,.28,light)
        else:
            gem(u+.82,y-.45,8.74,.51,.53,.21,mint)
    if m in ('happy','idea','talk','excited','oops','sneeze','hurt'):
        w=1.32 if m=='oops' else 2.67
        gem(0,20.63,7.46,w,1.74,.4,walnut)
        gem(0,20.25,7.71,w*.7,.76,.24,'#ff817e')
    else:
        for s in (-1,1):
            lift=-.33 if m=='sad' else .04 if m in ('sleep','study','mix') else .46
            rod((0,20.37,7.49),(s*1.06,20.37+lift,7.49),.28,walnut)
    if m in ('oops','shy'):
        diamond(6.73,23.04,7.74,.91,1.52,.3,'#79dded')
        gem(6.73,22.76,7.74,.91,.69,.4,'#79dded')
    if m=='sneeze':
        for s in [-1,1]:
            diamond(s*6.03,22.11,8.04,.8,1.1,.31,mint)


def pose(kind,t):
    def pulse(a,b,c):
        u=max(0,min(1,(t-a)/(b-a),(c-t)/(c-b)))
        return u*u*(3-2*u)
    walk=kind=='walk'
    phase=t*tau
    step=cos(phase) if walk else 0
    wave=sin(phase) if kind in ('walk','idle') else 0
    kick=pulse(.03,.31,1) if kind=='dash' else 0
    shake=pulse(0,.29,.54) if kind=='flash' else 0
    openup=pulse(.31,.63,.98) if kind=='flash' else 0
    read=pulse(0,.33,1) if kind=='study' else 0
    slip=pulse(0,.44,.67) if kind=='oops' else 0
    catch=pulse(.45,.71,1) if kind=='oops' else 0
    shooting=kind in ('pump','flick')
    shot=pulse(0,.24,1) if shooting else 0
    pump=shot*.4
    rev=1 if kind=='pump' else -1
    hop=1.82*openup+1.33*slip+1.05*kick
    drop=-.23+.13*wave-.52*pump-.85*shake-.91*catch-.36*read
    if walk:
        drop,angles=walk_pose(t)
    else:
        angles={}
        for s,side in [(-1,'.R'),(1,'.L')]:
            angles.update(stance(5.85+drop,s*(.44*shot+.81*kick),max(0,s)*.86*slip,0,side))
        drop+=hop
    brisk=kick+shot+openup
    wag=sin(phase*3)*shake
    yaw=.31*shot-.26*pump+.26*read-.22*catch+.08*step
    angles.update({
        'spine':(.04+.36*kick+.22*shot+.23*catch-.18*slip-.15*openup,.06*wave+.19*slip-.09*read,yaw),
        'head':(-.09-.12*kick-.11*shot+.21*read-.19*openup-.15*slip+.35*catch,
                .064*wave-.29*read+.25*shake-.21*catch,-yaw*.7+.25*read+.38*slip+.11*wave),
        'upper_arm.R':(.23+.16*step-1.19*shake-1.31*shot-.19*pump-1.31*slip-1.22*openup+.21*kick-.58*read,
                       .83+.09*pump-.14*openup+.16*slip+.06*kick-.58*shot-.61*read,-.13+.34*shot+.13*shake),
        'forearm.R':(-.16+.08*wave-.76*shake-.23*wag-.52*pump+.15*shot-.69*catch,0,.15*shot),
        'hand.R':(.13*shot,0,0),
        'upper_arm.L':(-.15-.41*step-.56*read-.87*catch-.75*kick+.43*shot-1.05*openup-.52*shake,-.16-1.15*openup-.96*slip,.05-.81*read-1.21*catch-.66*shake),
        'forearm.L':(-.27-.76*read-.63*catch+.09*step-.84*shake,0,-.22-.89*read-.77*catch-.55*shake),
        'hand.L':(0,0,0),


        'cape':(.09+.36*brisk+.19*walk+.046*wave,0,.09*step),
        'cape_mid':(.09+.17*brisk+.07*wave,0,.04*wave),
        'cape_tip':(.07+.19*brisk+.12*wave,0,.1*step)})
    load=pulse(.01,.33,.96) if kind=='reload' else 0
    seat=pulse(.42,.69,.91) if kind=='reload' else 0
    if kind=='reload':
        load=min(1,load*1.85)
        angles['head']=(.31*load-.09,.17*load,.42*load)
        angles['upper_arm.R']=(-.35+.26*load,.49-.83*load,-.13+.74*load)
        angles['forearm.R']=(-.29-.03*load,-.23*load,.95*load)
        angles['upper_arm.L']=(-.15-.75*load+.29*seat,-.16+.41*load,.05-.56*load)
        angles['forearm.L']=(-.27-.44*load+.58*seat,0,-.22-.55*load-.41*seat)
    joy=pulse(.66,.87,1) if kind=='flash' else 0
    for side,suffix in [(-1,'.R'),(1,'.L')]:
        twitch=sin(phase*5+side)*max(0,sin(phase+side))**5
        angles['foxEar'+suffix]=(.11*wave+.21*step+.4*kick+.23*read,
            side*(.135*wave+.46*twitch+.79*catch-.31*slip+.21*shot+.19*load-.14*joy),.19*step+.19*wag)
    # The game layers each action over idle. Keep the wag on that continuous
    # clock, so firing six shots never restarts the sweep six times.
    if kind=='idle':
        angles.update(brush_pose(phase))
    # Point the outlet forward as the shoulder follows through.
    hanging(angles,(.64+.07*step+.12*wag-.66*shot-1.26*openup+.18*slip-.21*catch-.59*load,
                    .08*wave+.14*wag-.07*pump+rev*.09*shot+.19*slip,
                    -1.14+1.17*shot+2*read+.99*shake-.21*slip+1.04*openup+2.35*load))
    if shooting:
        # Brace the shoulder, then drive the elbow back, not across the sight line.
        # Palm centre stays on X=0 and the muzzle moves parallel to -Y.
        angles['spine']=(.035-.125*shot,0,.77-.08*shot)
        angles['head']=(-.12+.085*shot,-.11-.025*rev*shot,-.74+.08*shot)
        angles['upper_arm.L']=(.14+.26*shot,-.59-.12*shot,-.28)
        angles['forearm.L']=(-.74-.27*shot,0,.41)
        spine=Euler(angles['spine']).to_quaternion()
        shoulder=spine@Vector((-6.76,0,6))+Vector((0,0,10))
        target=Vector((0,-8.05+1.58*shot,13.34-drop))
        upper=Vector((-.81,-1.36,-3.2))
        lower=Vector((-.73,-2.79,-2.5))
        reach=target-shoulder
        d=reach.length
        assert abs(upper.length-lower.length)<d<upper.length+lower.length
        unit=reach.normalized()
        bend=Vector((-.94,.37,-.78))
        bend=(bend-unit*unit.dot(bend)).normalized()
        along=(upper.length_squared-lower.length_squared+d*d)/(2*d)
        elbow=unit*along+bend*(upper.length_squared-along*along)**.5
        arm=upper.rotation_difference(elbow)
        fore=lower.rotation_difference(reach-elbow)
        angles['upper_arm.R']=tuple((spine.inverted()@arm).to_euler())
        angles['forearm.R']=tuple((arm.inverted()@fore).to_euler())
        angles['hand.R']=(0,0,0)
        angles['lantern']=tuple(fore.inverted().to_euler())
    angles['cell']=(.36*slip,.98*slip+.31*load,0)
    return drop,angles


sequence=[(1,'excited'),(10,'blink'),(13,'calm'),(25,'happy'),(39,'calm'),(48,'blink'),(51,'smirk'),
          (57,'focused'),(66,'excited'),(75,'mix'),(82,'happy'),(90,'blink'),
          (94,'mix'),(106,'idea'),(121,'happy'),(129,'calm'),(133,'dash'),(146,'blink'),
          (151,'study'),(172,'idea'),(183,'calm'),(191,'oops'),(205,'sneeze'),(213,'shy'),
          (226,'blink'),(229,'happy'),(236,'excited'),(241,'excited')]
modes=[('idle',1,24,'Tò mò'),('walk',25,32,'Chạy'),('pump',57,16,'Ngắm • Loạt 1'),('flick',73,16,'Giữ tâm • Loạt 2'),
       ('flash',93,32,'Q • Bão Giả Kim'),('dash',133,15,'Lướt'),('reload',149,36,'Nạp lõi đóm'),
       ('oops',185,36,'Ối • Hắt xì!')]


def cell_offset(kind,t,angles):
    # Express the free palm in the launcher frame, including elbow and wrist rotation.
    if not 0<t<1:return (0,0,0)
    def smooth(x):
        u=max(0,min(1,x))
        return u*u*(3-2*u)
    def hand(side,points):
        rot=Euler((0,0,0)).to_quaternion()
        pos=Vector(points[0])
        for j,name in enumerate(('upper_arm','forearm','hand')):
            rot=rot@Euler(angles[name+side]).to_quaternion()
            pos+=rot@(Vector(points[j+1])-Vector(points[j]))
        return pos,rot
    grip,q=hand('.R',[(-6.76,0,16),(-7.57,-1.36,12.8),(-7.98,-2.35,11.2),(-8.3,-4.15,10.3)])
    palm,_=hand('.L',[(6.76,0,16),(6.82,-.62,12.48),(7.65,-1.91,10.73),(7.83,-2.5,9.8)])
    rot=q@Euler(angles['lantern']).to_quaternion()
    origin=grip+rot@Vector((socket[0],-socket[2],socket[1]))
    if kind=='reload':
        away=smooth((t-.18)/.22)*smooth((.76-t)/.2)
        target=palm+Vector((-.36,-2.16,1.02))
        pos=origin.lerp(target,away)+Vector((0,-3.12,1.75))*sin(away*pi)
    else:
        away=smooth((t-.14)/.46)
        target=palm+Vector((.31,-1.87,1.43))
        pos=origin.lerp(target,away)+Vector((0,-5.6,7.76))*sin(away*pi)
        pos.z-=3.12*sin(pi*smooth((t-.49)/.19))
        back=smooth((t-.71)/.23)
        pos=pos.lerp(origin,back)+Vector((0,-4,2))*sin(back*pi)
    v=rot.inverted()@(pos-origin)
    return tuple(round(val,4) for val in (v.x,v.z,-v.y))


def brush_pose(phase):
    # Bend the side-sculpted brush back behind the hips. The tip catches up
    # after each turn, with a small lift and a second flick of the white fur.
    angles={}
    for i,(rest,span) in enumerate(((.77,.62),(.47,.31),(.25,.24),(.15,.18))):
        lag=phase-.53*i
        wag=-cos(lag)+.085*sin(3*lag)
        lift=.032*cos(2*lag)-.025
        angles['brush'+str(i)]=(.018*sin(lag),lift,rest+span*wag)
    return angles


def showcase(scene,rig):
    rig.animation_data.action=None
    clips={}
    for kind,start,n,label in modes:
        scene.timeline_markers.new(label,frame=start)
        loop=kind in ('walk','idle')
        length=48 if kind=='idle' else 24 if kind=='walk' else n
        clips[kind]=pack_clip([pose(kind,j/length) for j in range(length+int(not loop))])
    clips['study']=pack_clip([pose('study',j/36) for j in range(37)])
    for key in ('reload','oops'):
        clips[key]['cellOffsets']=[list(cell_offset(key,j/36,pose(key,j/36)[1])) for j in range(37)]
    for f in range(1,242):
        sample=pose('idle',(f-1)/48)
        for kind,start,n,label in modes[1:]:
            if start<=f<start+n:
                if kind in ('pump','flick'):
                    u=max(0,min(6,(f-61)/4))
                    w=min(1,(f-57)/4,(89-f)/4)
                    firing=pose('pump' if int(u)%2==0 else 'flick',u%1)
                    sample=mix_pose(sample,firing,w)
                    if w<1:
                        for side in ['.L','.R']:
                            sample[1].update(stance(5.85+sample[0],0,0,0,side))
                    continue
                j=f-start
                u=j/16 if kind=='walk' else j/n
                blend=min(1,j/3,(n-j)/3)
                sample=mix_pose(sample,pose(kind,u),blend)
                if kind=='walk' and blend<1:
                    # Solve each contact again instead of blending knee angles into the floor.
                    for side,offset in [('.R',0),('.L',.5)]:
                        ph=(u+offset)%1
                        v=ph*2%1
                        front=-2.62*cos(pi*v) if ph>=.5 else 2.62*(1-2*v)
                        h=1.58*sin(pi*v)**2 if ph>=.5 else 0
                        sample[1].update(stance(5.85+sample[0],front*blend,h*blend,0,side))
                elif blend<1:
                    # Blend the upper body only on entry/exit. Keep the solved stance.
                    down,pose_angles=pose(kind,u)
                    for name,angles in pose_angles.items():
                        if name.startswith(('thigh','shin','foot')):sample[1][name]=angles
                    sample=(down,sample[1])
        sample[1].update(brush_pose(tau*(f-1)/48))
        insert_pose(rig,f,sample)
        kind='oops' if f>=185 else 'reload'
        offset=cell_offset(kind,(f-(185 if kind=='oops' else 149))/36,sample[1])
        cartridge=rig.pose.bones['cell']
        cartridge.location=cartridge.bone.matrix_local.to_quaternion().inverted() @ Vector((offset[0],-offset[2],offset[1]))
        cartridge.keyframe_insert(data_path='location',frame=f,group='cell')
    rig.animation_data.action.name='Nhà Giả Kim • Kiểm tra đóm · Lên cò · Bão Giả Kim'
    scene.frame_end=240
    scene.frame_set(1)
    return clips


def ear(s,loft,rod):
    def row(x,y,z,w,d):
        return (s*x,y,z,w,d,min(w,d)*.29)
    loft(hair[1],row(7.5,29.5,0,7.4,6.3),row(8.45,33.6,.25,8,5.5),
         row(11.45,39,.4,4.43,3.7),row(12.95,42.61,.51,1.69,2.44))
    loft(walnut,row(12.09,40,.47,3.19,3.32),row(13.14,42.1,.9,1.96,2.61),
         row(13.6,43.25,.94,.51,.71))
    loft(cream,row(7.64,31.03,3.04,5.82,1.83),row(8.65,34.42,2.68,6.26,2.01),
         row(11.21,38.12,2.31,3.13,1.41),row(12.34,40.56,2.17,.43,.44))
    loft('#f18c76',row(8.54,32.91,3.88,3.92,.79),row(9.38,35.67,3.41,3.47,.72),
         row(11.98,39.11,2.91,.49,.57))
    for i in range(3):
        x=7.47+i*1.71
        loft(cream,row(x,31.3,4.1,2.41,1.34),row(x,33.05,4.2,2.66,1.02),
             row(x-1.09,34.26+.45*i,4.34,.23,.31))


def goggles(loft,rod,gem,box):
    loft(walnut,(0,29.28,-.11,21.1,18.75,4.14),(0,31.21,-.37,19.78,18,4.28))
    for i in [-1,0,1]:
        loft(hair[3 if i==0 else 2],(i*3.74,31,1,6.63,9,1.46),
             (i*3.82,33.51-abs(i)*.78,.46,5.97,6.91,1.67),
             (i*4.42-2.13,35.56-abs(i)*1.45,.61,.44,.61,.21))
    rod((-4,31.12,8.84),(4,31.12,8.84),1.13,brass)
    for s in [-1,1]:
        x=4.55*s
        for j,(d,c) in enumerate([(8.55,walnut),(8.11,brass),(7.63,gold),(6.61,ink),(5.72,'#216574')]):
            gem(x,31.04,7.36+j*.69,d,d,2.46,c)
        rod((x-1.98,30.61,11.42),(x+.37,32.95,11.42),.61,mint)
        rod((x-.67,30.09,11.46),(x+1.09,31.92,11.46),.27,'#6dd9c4')
        for j in range(4):
            a=(j+.5)*pi/2
            gem(x+3.51*cos(a),31.04+3.51*sin(a),9.98,.61,.61,.43,light)
        box(s*9.35,30,5.85,2.11,2.6,3.55,gold,.39)
    gear(0,30.73,9.52,1.12,rod,gem)


# Low fox brush. The underside stays clear of the heel while the white guard
# hairs fan out along the last two bones. Coordinates here are Blender XYZ.
tail_path=[(0,4,9),(5.9,10,8.6),(13.2,12,9.2),(20.5,12.4,12),(29.6,11.6,16.8)]
def brush(part,weights):
    def tuft(rows,palette):
        n=12
        base=len(part.verts)
        for i,(x,y,z,r,d,bone) in enumerate(rows):
            tangent=Vector(rows[min(i+1,len(rows)-1)][:3])-Vector(rows[max(i-1,0)][:3])
            tangent.normalize()
            up=tangent.cross(Vector((0,1,0))).normalized()
            side=up.cross(tangent)
            start=len(part.verts)
            for j in range(n):
                a=j*tau/n
                v=Vector((x,y,z))+up*(r*cos(a))+side*(d*sin(a))
                if len(rows)>6 and i==5:v+=tangent*(1.34*(-1)**j)
                part.verts.append(v-part.pivot)
                if i:
                    u=start+j;v=start+(j+1)%n
                    part.faces.append([u-n,v-n,v,u])
                    colors=ivory if len(rows)>6 and i>5 else palette
                    part.colors.append(colors[int((j+1)%n/3)])
            weights.append((start,len(part.verts),'brush'+str(bone)))
        for k in (base,start):
            part.faces.append(list(range(k,k+n)))
            part.colors.append(palette[0])
    ivory=('#fff9e9','#f8dec3','#ffd5ad','#fff5db')
    copper=('#ffab44','#dc591b','#bb3d1f','#f17725')
    tuft([(0,4,9,1.43,1.5,0),(3.64,8,8.47,1.98,2.09,0),
          (6.8,10,8.38,3.21,3.2,1),(10.4,11.5,8.8,5.04,4.41,1),
          (14.79,12,9.7,6.56,5.86,2),(18.8,12.35,11.03,6.89,6.09,2),
          (22,12.4,12.2,6.13,5.51,3),(25.8,12,13.34,4.05,3.79,3),
          (28.9,11.7,15.12,1.79,1.89,3),(31.41,11.4,18.64,.11,.14,3)],copper)
    tuft([(9,10,10,2.4,2.2,1),(14,10,13.45,3,2.46,2),
          (18.5,10.8,17.18,1.94,1.6,2),(20.21,11.3,20.05,.12,.16,2)],copper)
    tuft([(17.82,9.6,10.41,2.16,2.24,2),(21.6,8.71,11.87,3.1,2.86,3),
          (26,8.36,13.39,1.73,1.44,3),(29.25,8.78,13.19,.12,.11,3)],ivory)
    tuft([(20,12.24,12.37,3.6,3.2,3),(23.79,12.36,16.37,2.74,2.8,3),
          (25.86,12.51,21.51,.14,.18,3)],ivory)


def outfit(loft,box,gem,rod,diamond):
    denim='#24516a'
    loft(denim,(0,6.88,0,11.36,8.31,1.73),(0,11.2,0,10.6,8.1,1.72),(0,16.54,0,11.6,8.15,2.1))
    for s in [-1,1]:
        box(s*3,6.87,0,5.86,3.42,8.1,denim,1.43)
        box(s*3.06,5.55,0,5.77,.88,8.12,'#4a8896',1.49)
        # Split ochre work jacket, rolled lining, shoulder rivets.
        loft(honey,(s*5.27,11.1,1,3.19,7.32,.61),(s*4.78,14.44,.25,3.45,8.56,.93),
             (s*4.21,16.95,.04,4.25,7.58,.97))
        rod((s*4.37,16.8,4.27),(s*2.44,12.1,4.58),1.15,hide)
        box(s*2.76,13.04,4.98,1.37,1.48,.39,gold,.18)
        box(s*2.76,13.04,5.23,.81,.76,.31,walnut)
    gem(0,16.94,1.01,12.68,3.09,8.94,'#bf4122')
    rod((-.41,15.31,5.72),(-3.34,16.46,5.37),1.68,'#ee5126')
    box(0,11.46,4.16,4.59,2.45,.69,'#437e92',.23)
    rod((-5.31,8.53,4.1),(5.69,10.64,4.26),1.66,walnut)
    gear(.87,9.76,5.16,1.48,rod,gem)
    box(4.41,8.65,4.64,3.92,4.24,2.27,hide,.41)
    box(4.41,9.41,5.85,4.01,1.72,.49,honey,.24)
    gem(4.41,9.31,6.18,.73,.67,.54,gold)
    rod((-4.6,6.16,5.16),(-3.67,10.6,5.27),.87,'#90bcc3')
    for s in (-1,1):
        rod((-3.67,10.56,5.27),(-3.67+s*.87,11.47,5.25),.75,'#bfe1d7')


def pack(box,gem,rod,diamond,weights):
    box(0,13.34,-5.26,11.36,8.32,4.86,walnut,1.21)
    box(0,13.42,-6.09,10.61,7.36,4.13,hide,.94)
    box(0,13.41,-8.29,7.53,6.72,1.73,cream,.33)
    box(0,13.41,-9.21,7.84,7.04,.5,forest,.16)
    box(-3.86,13.41,-8.62,.8,7.15,2.19,brass,.16)
    for j in range(3):
        box(3.97,11.79+1.54*j,-8.61,1.09,.76,.4,[mint,gold,honey][j])
    box(0,13.43,-9.6,8.4,1.38,.46,walnut)
    diamond(0,13.43,-9.93,2.63,2.63,.57,gold)
    for i,(a,b,_) in enumerate(weights):weights[i]=(a,b,'spine')


def mechanical_arm(box,gem,rod,diamond,weights):
    def assign(name):
        for i,(a,b,w) in enumerate(weights):
            if not isinstance(w,str):weights[i]=(a,b,name)
    gem(-7.11,15.73,.4,6.42,5.97,6.51,ink)
    gem(-7.84,16.12,.51,7.26,5.12,7.17,'#678899')
    box(-8.61,16.04,2.99,5.96,3.28,2.72,'#bedae2',.68)
    box(-10.95,16.42,.48,1.24,3.48,4.38,ink,.42)
    box(-11.61,16.35,.46,.46,1.78,2.54,mint,.21)
    box(-7.66,15.03,.62,6.5,.69,6.82,brass,1.31)
    gear(-8.54,16.32,4.64,2.23,rod,gem)
    rod((-7.58,15.21,.61),(-7.57,12.8,1.36),3.62,ink)
    assign('upper_arm.R')
    gem(-7.57,12.8,1.36,5.23,4.78,4.93,ink)
    gear(-8.25,12.8,4.15,2.36,rod,gem)
    for x in (-9.55,-6.02):
        rod((x,13.48,2.51),(x,10.89,3.55),.87,mint)
    box(-7.96,11.87,2.04,5.18,2.7,4.62,'#50798e',.91)
    for j in (-1,1):
        rod((-7.52+1.85*j,13.22,2.62),(-7.99+1.86*j,11.11,3.48),.73,gold)
    box(-7.98,11.23,2.35,5.34,.64,4.91,mint,.96)
    assign('forearm.R')
    gem(-8.3,10.3,4.15,4.84,4.13,3.57,ink)
    box(-8.3,9.41,4.15,4.91,1.26,3.91,'#accdd9',.78)
    box(-8.3,9.34,4.15,4.96,.44,3.99,mint,.78)
    for i in range(3):
        x=-9.84+i*1.15
        box(x,10.11,5.67,.99,2.06,.91,brass,.2)
        box(x,10.12,6.04,.94,.99,.48,gold,.11)
    box(-6.76,10.81,5.14,1.14,1.62,1.48,honey,.25)
    assign('hand.R')


socket=(0,5.63,-.13)
def cell(gem,box):
    box(0,5.88,-.13,3.55,3.06,3.55,elixir,1.06)
    for h in (4.76,7.19):
        box(0,h,-.13,3.83,.56,3.83,brass,1.04)
        box(0,h+.18,-.13,3.86,.27,3.86,gold,1.04)
    box(0,7.63,-.13,2.44,.57,2.44,mint,.75)
    for x in (-.68,.68):box(x,6,1.58,.41,1.52,.31,mint,.09)


def launcher(part,at,rod,gem,box):
    # Clockwork bell muzzle with a refillable glass tank. Pivot is the grip.
    rod((0,0,0),(0,2.66,0),1.49,walnut)
    rod((0,0,0),(0,-2.16,0),1.49,walnut)
    box(0,-2.04,0,2.66,.68,2.47,gold,.49)
    box(0,2.61,.19,4.86,3.8,7.69,forest,.83)
    box(0,2.61,-2.58,5.02,4.01,1.16,brass,.72)
    box(0,2.61,2.17,5.02,4.01,1.16,gold,.72)
    for s in (-1,1):
        for i in range(3):
            box(2.46*s,2.61,-1.44+i*1.16,.32,1.69,.61,mint,.12)
        rod((2.21*s,2.84,2.2),(2.74*s,2.86,7.59),.52,gold)

    box(0,4.59,-.13,4.31,.61,4.25,brass,.94)


    # Flared brass barrel with alternating cog teeth.
    rows=[(3.12,2.23),(4.36,2.81),(4.91,2.82),(5.23,2.46),(6.21,2.58),(6.93,2.58),
          (7.78,3.09),(8.12,3.13),(8.75,3.56),(10.03,3.56),(10.71,3.12),(11.19,2.42),
          (10.68,2.01),(10.04,1.56),(10.19,1.22),(11.31,.54)]
    n=16;verts=[];faces=[];colors=[]
    for i,(z,r) in enumerate(rows):
        for j in range(n):
            a=tau*j/n
            verts.append(at((r*cos(a),2.6+r*sin(a),z)))
    for i,c in enumerate([ink,gold,brass,ink,mint,ink,gold,honey,brass,gold,light,ink,forest,mint,elixir]):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n
            faces.append([a,b,b+n,a+n]);colors.append(c)
    faces.append(list(range(len(verts)-n,len(verts))))
    part.append(verts,faces,mint)
    part.colors[-len(faces):]=colors+[light]
    for j in range(8):
        a=tau*j/8
        rod((3.1*cos(a),2.6+3.1*sin(a),9.51),(4.11*cos(a),2.6+4.11*sin(a),9.51),1.24,gold)


def studio(scene,rig):
    """Small brass automata and three folding atomizers for the Blender preview."""
    import bpy
    col=bpy.data.collections.new('03 • Đom đóm máy & máy phun')
    scene.collection.children.link(col)
    def create(label,data=None,parent=None):
        ob=bpy.data.objects.new(label,data)
        col.objects.link(ob)
        ob.parent=parent
        return ob
    def mesh(label,rows,n=12,teeth=False):
        # rows = (height, radius, material on the side above this row)
        data=bpy.data.meshes.new(label)
        verts=[];faces=[];cols=[]
        for j,(h,r,col) in enumerate(rows):
            for i in range(n):
                a=tau*i/n
                w=r*(1.26 if teeth and i%4 in (1,2) else 1)
                verts.append((w*cos(a),w*sin(a),h))
                if j:
                    u=(j-1)*n+i;v=(j-1)*n+(i+1)%n
                    faces.append([u,v,v+n,u+n]);cols.append(rows[j-1][2])
        faces.extend([list(reversed(range(n))),list(range(len(verts)-n,len(verts)))])
        cols.extend([rows[0][2],rows[-1][2]])
        data.from_pydata(verts,[],faces)
        palette=list(dict.fromkeys(cols))
        for c in palette:data.materials.append(bpy.data.materials[c])
        for p,c in zip(data.polygons,cols):p.material_index=palette.index(c)
        return data
    shell=mesh('Đóm • lõi đồng',[(-1.35,.39,mint),(-.61,.91,elixir),(-.3,.94,brass),
                                      (.06,1,gold),(.34,.98,ink),(.87,.86,gold),(1.22,.48,brass)],10)
    wing=mesh('Cánh thép',[(-.13,.86,brass),(0,1,gold),(.09,.79,mint)],8)
    gear_mesh=mesh('Bánh răng',[(-.27,1.89,brass),(.16,1.89,gold),(.37,1.84,gold)],32,True)
    nozzle=mesh('Béc phun',[(-3,.47,mint),(-2.5,.8,gold),(-2.2,.71,ink),(-1.54,1.13,elixir),
                             (-.81,1.42,mint),(-.45,1.31,ink),(.46,1.14,brass),(.86,.74,elixir),(1.12,.38,gold)])
    spark=mesh('Giọt thuốc',[(-1,.11,elixir),(-.24,.64,mint),(.35,.56,mint),(1,.11,mint)],6)
    def place(obj,f,pos,size=1):
        obj.location=pos
        obj.scale=(max(.0001,size),)*3
        for prop in ('location','scale'):obj.keyframe_insert(data_path=prop,frame=f)
    def muzzle(f):
        scene.frame_set(f)
        bone=rig.pose.bones['lantern']
        return rig.matrix_world@bone.matrix@bone.bone.matrix_local.inverted()@(
            bone.bone.head_local+Vector((tip[0],-tip[2],tip[1])))
    def orbit(i,f):
        a=tau*(i/6+(f-1)/120)
        return Vector((18*cos(a),10*sin(a),14+3.6*sin(2*a+i)))
    for i in range(6):
        bug=create('Đóm %02d'%(i+1),shell)
        launch=61+i*4
        for f in range(1,242,3):
            if not launch-7<=f<=launch+18:place(bug,f,orbit(i,f),.82)
        origin=muzzle(launch)
        place(bug,launch-7,orbit(i,launch-7),.82)
        place(bug,launch-3,origin+Vector((0,8,1)),0)
        place(bug,launch-1,origin,0)
        for age in range(10):
            place(bug,launch+age,origin+Vector((0,-2.97*age,0)),.83 if age<8 else .1)
        place(bug,launch+10,origin+Vector((0,-29.7,0)),0)
        place(bug,launch+15,orbit(i,launch+15),0)
        place(bug,launch+18,orbit(i,launch+18),.82)
        for j in range(7):
            a=tau*j/7
            flash=create('Lửa đầu nòng',spark)
            place(flash,launch-1,origin,0)
            place(flash,launch,origin+Vector((1.6*cos(a),-1,1.6*sin(a))),1.52)
            place(flash,launch+2,origin+Vector((4.7*cos(a),-4.3,4.7*sin(a))),0)
        for side in (-1,1):
            leaf=create('Cánh',wing,bug)
            leaf.scale=(1.42,.55,1)
            for f in range(1,242,2):
                a=.47+(.76 if f%4==1 else -.47)
                leaf.location=(side*(.66+1.14*cos(a)),0,.54+1.14*sin(a))
                leaf.rotation_euler=(1.23,-side*a,0)
                for prop in ('location','rotation_euler'):leaf.keyframe_insert(data_path=prop,frame=f)
    for i in range(3):
        machine=create('Máy phun %02d'%(i+1),nozzle)
        rotor=create('Bánh răng',gear_mesh,machine)
        for j in range(3):
            blade=create('Cánh quạt',wing,rotor)
            a=tau*j/3
            blade.rotation_euler=(.33,0,a)
            blade.scale=(1.94,.57,1.51)
            blade.location=(3.72*cos(a),3.72*sin(a),0)
        for f in range(95,143,2):
            rotor.rotation_euler.z=(f-95)*.55
            rotor.keyframe_insert(data_path='rotation_euler',frame=f)
        launch=98+i*2
        place(machine,launch,muzzle(launch),0)
        x=(-19,0,19)[i]
        z=(22,44,22)[i]
        for f in range(110,137,4):
            place(machine,f,(x,-5,z+sin(i+f*.65)),min(1,(134-f)/8))
        for j in range(12):
            mist=create('Phun',spark)
            start=109+j
            a=j*2.4
            place(mist,start,(x,-5,z-2),0)
            place(mist,start+6,(x+3*cos(a),-5+sin(a),z-6),.79)
            place(mist,start+13,(x+8*cos(a),-5+3*sin(a),z-10),0)
    for j in range(8):
        mote=create('Tia lửa',spark)
        f=197+j
        origin=muzzle(f)
        place(mote,f,origin,0)
        place(mote,f+5,origin+Vector((4*cos(j),0,4+sin(j))),.83)
        place(mote,f+12,origin+Vector((7*cos(j),-4,7+sin(j))),0)
    lamp=bpy.data.lights['Đèn']
    lamp.animation_data_clear()
    flashes=[(f+dt,e) for f in range(61,82,4) for dt,e in [(-1,360),(0,3850),(2,360)]]
    for f,e in [(1,360),*flashes,(89,360),(98,480),(108,3900),
                (123,810),(131,360),(198,360),(204,2100),(214,360),(241,360)]:
        lamp.energy=e
        lamp.keyframe_insert(data_path='energy',frame=f)
