"""Cung Thủ Rừng Xanh. Build with keeper.py -- <output> --cung --render."""
from math import sin,cos,pi,tau
from mathutils import Euler,Vector,Quaternion
from keeper_actions import stance,insert_pose,pack_clip
from keeper_walk import walk_pose

ink,steel,shadow,silver='#242036','#683b30','#ffedc1','#b0643e'
brass,gold,light='#aa6129','#ffc653','#ffed99'
claret,wine,red,scarlet='#143d39','#1a5643','#278154','#59a449'
hair=('#4c2a29','#6d3928','#935132','#b26841','#df9050')
bud,glow,core='#b6e958','#83ffff',(-2.13,0,1.65)


def plate(box,gem,rod,loft,diamond,connect):
    loft(wine,(0,6.3,0,12.7,9.6,2),(0,10,0,10.4,8.7,1.75),(0,16.8,0,12.5,8,2))
    for s in (-1,1):
        loft(red,(s*3,6.53,.36,5.97,9.4,1.2),(s*2.51,10,.24,4.98,8.6,1.16),
             (s*2.86,16.55,.3,5.8,8.41,1.51))
        rod((.47*s,6.64,5.09),(.36*s,15.55,4.67),.37,light)
        box(s*2.98,6.74,4.92,4.69,.43,.32,gold)
    box(0,9.02,0,11.88,1.56,10,steel,1.85)
    box(0,9.02,5.27,2.38,1.81,.54,gold,.14)
    box(0,9.02,5.62,1.47,1.07,.19,steel)
    rod((-4.26,15.5,4.3),(4.5,9.39,5),1.54,steel)
    rod((-4.26,15.5,4.68),(4.5,9.39,5.38),1.24,silver)
    diamond(2.57,10.8,6.13,2.26,2.24,.45,gold)
    diamond(2.57,10.8,6.4,1.38,1.38,.17,steel)
    loft(claret,(0,14.74,0,12.88,10.6,2.3),(0,16.8,-.46,14.6,11.9,2.84),(0,18.4,-.9,12,10.42,2))
    for s in (-1,1):
        for y,z,c in ((-.57,0,gold),(0,.28,scarlet)):
            loft(c,(s*3.6,12.81+y,5.56+z,.24,1,.1),
                 (s*3.23,14.76+y,4.76+z,6.6,2.64,.47),(s*3.6,16.84+y,3.21+z,7.41,4.82,.74))
        for j in range(2):
            diamond(s*(4.42+j*.79),14.55+j*.5,6.38, .55,1,.25,bud)
    diamond(0,15.43,6.29,3.69,4.24,1,gold)
    gem(0,15.48,6.85,2.06,2.94,.9,'#0bba88')
    diamond(0,15.94,7.36,.91,1.3,.24,glow)


def pauldrons(s,x,box,diamond,loft,gem):
    loft(wine,(x,14.46,0,4.89,5.73,.98),(x,16.74,0,4.77,5.46,1),(x,17.44,0,3.75,4.73,1))
    box(x,14.52,.01,4.92,.38,5.8,gold,1)
    diamond(x,15.85,2.87,1.68,2.1,.26,bud)


def bow(grip,rod,box,gem,connect,islands):
    rod((0,0,0),(0,2.4,0),1.08,steel)
    for s in (-1,1):
        rod((0,0,0),(0,s*2.52,0),1.06,steel)
        path=[(0,1.46),(-.72,3.4),(-.67,5.48),(.47,7.31),(2.9,8.55),(3.5,9.44),(3.25,10.42)]
        for j,((x,y),(a,b)) in enumerate(zip(path,path[1:])):
            rod((x,y*s,0),(a,b*s,0),1.24-.09*j,silver if j<4 else brass)
            rod((x-.46,y*s,.12),(a-.39,b*s,.12),.33,light)
        for j in range(3):
            box(0,s*(.66+.63*j),0,1.33,.32,1.41,gold,.21)
        gem(3.5,9.44*s,0,1.18,1.18,1.18,gold)
        for j in range(2):
            x,y=-.71-j*.81,(4.9-j*1.17)*s
            gem(x,y,.36,1.36,1.84,.9,bud if j else '#18b77e')
            rod((x+.13,y-.41*s,.84),(x-.9,y+.95*s,.81),.29,light)
        # Pin the distal cross section to the limb and the other to the sliding nock.
        rod((3.5,9.44*s,0),(3.5,0,0),.17,'#fffdd2')
        a,b,_=islands.pop()
        islands.extend([(a,a+4,'lantern'),(a+4,b,'cell')])
    gem(3.5,0,0,.46,.56,.58,glow)
    a,b,_=islands.pop()
    islands.append((a,b,'cell'))
    gem(-1.53,0,0,1.1,2,1.43,gold)
    gem(-2.08,0,0,1.36,1.57,1.27,glow)
    rod((-1.69,0,.43),(-1.69,0,1.35),.43,brass)
    for s in (-1,1):
        rod((-1.69,0,1.18),(-1.69,s*.67,1.71),.27,gold)


def fringe(loft,gem):
    for s in (-1,1):
        for j in range(3):
            x=s*(7.64+j*.97)
            loft(hair[3-j],(x+s*(.48+j*.81),19.7+j*1.64,6.8-2*j,.33,.52,.11),
                (x,22.81+j,6.9-2*j,2.91,2.65,.64),(x,26.67,5.32-2*j,3.65,4.41,.84),
                (x*.81,30.7,4.83-2*j,3.6,4.22,.85))
    for j,(x,d,y,w) in enumerate([(-7,-1.89,23.7,3.78),(-4.43,-2.23,25.36,4.1),(-1.49,-.78,25.94,4.17),
                                   (.94,.34,23.84,3.67),(3.35,1.78,25.6,4.65),(6.98,1.54,23.75,4.1)]):
        z=8.5-.11*abs(x)
        loft(hair[2+j%2],(x+d,y,z,.44,.56,.12),(x+d*.54,y+1.59,z,w*.84,2.37,.63),
             (x,29.75,7.31,w,3.88,.88),(x*.76,32.36,4.61,w*.8,3.57,.79))
        gem(x+d*.37,27.64+j%2*.4,z+1.19,1.58,.59,.47,hair[4])
    loft(hair[3],(-7.28,30.2,7.68,2.91,2.44,.52),(-10.75,29.5,6.52,1.93,1.64,.5),
         (-12.18,30.06,6.1,.26,.32,.11))


def ear(s,gem,rod,diamond,connect,skin):
    def fin(points,z,d,c):
        connect([[(s*x,y,z+k-.2*(x-10)) for x,y in points] for k in (-d,d)],c)
    fin([(8.3,24.25),(11,24.13),(16.68,26.34),(14.9,22.98),(11.19,20.26),(9.27,20.56)],3,.81,skin)
    fin([(9.98,23.59),(11.71,23.54),(15.34,25.25),(13.87,23.21),(11.19,21.55)],3.88,.14,'#ed927b')
    rod((s*10.32,22.09,4.2),(s*12.3,22.71,3.86),.39,'#ffce99')
    gem(s*11.1,20.97,3.79,1.11,1.05,1.06,gold)
    diamond(s*11.1,19.83,3.82,1.18,1.95,.59,light)
    diamond(s*11.1,19.87,4.19,.67,1.23,.24,'#16c798')


def helmet(box,gem,loft,rod,diamond,connect):
    def band(rows,col):
        connect([[(x+w*cos(a),y-.21*w*cos(a)+.54*cos(2*a),z+d*sin(a))
                  for a in [j*tau/16 for j in range(16)]] for x,y,z,w,d in rows],col)
    band([(0,30.23,-.51,11,9.43),(.6,33.16,-1,9.42,8.96),(2.5,36.68,-1.79,7.08,6.77),
          (5.36,39.38,-2.97,4.37,4.39),(8.01,40.37,-5.16,1.12,1.39),(9.13,40.47,-5.38,.15,.2)],red)
    band([(0,29.6,0,11.83,10.31),(0,30.38,0,11.89,10.61),(0,32.97,-.61,11.6,10.09)],wine)
    band([(0,30.19,0,12,10.56),(0,32.41,-.38,11.98,10.54)],scarlet)
    band([(0,32.27,-.39,12,10.55),(0,32.63,-.42,11.94,10.53)],bud)
    for i in range(6):
        x,y=7.91+i*.89,30.45+i*1.04
        rod((x-.58,y-.58,8.97),(x+1.61,y+1.76,8.97),.35,brass)
        w=1.47-.26*abs(i-2)
        for k in (-1,1):
            rod((x,y,8.86),(x+.92+w*k,y+1.06-w*k*.6,8.83),1.04,light if k<0 else gold)
    gem(7.86,29.61,9.05,2.24,2.26,1.46,brass)
    diamond(7.86,29.62,9.93,1.58,1.67,.55,light)

def face(m,box,gem,rod,diamond):
    for s in (-1,1):
        x=3.68*s
        closed=m in ('blink','sleep','happy','hurt') or (m in ('wink','aim') and s>0)
        slope=.61 if m in ('aim','volley','focused') else -.49 if m in ('hurt','shy','sad') else .11
        rod((x-s*1.55,25.7-slope,7.68),(x+s*1.11,25.92+slope*.51,7.69),.4,hair[1])
        if closed:
            for k in (-1,1):
                rod((x,22.73+(-.36 if m in ('sleep','blink') else .62),7.58),
                    (x+1.62*k,22.72,7.63),.54,ink)
        else:
            h=.82 if m in ('aim','focused','smirk') else 1
            y=22.94
            gem(x,y,7.41,4.25,4.64*h,.48,'#fffdf3')
            x-=s*.18
            if m=='listen':x+=.61
            gem(x,y,7.69,3.58,4.38*h,.41,claret)
            gem(x,y-.27,7.91,3.1,3.56*h,.32,'#198357')
            gem(x,y-.96,8.1,2.56,1.66*h,.21,bud)
            gem(x,y+.29,8.2,1.74,2.55*h,.21,'#113932')
            gem(x-.64,y+.83,8.39,1.15,1.19,.19,'#ffffff')
            diamond(x+.61,y-.84,8.41,1.33 if m in ('volley','excited') else .76,1.12,.22,light)
            rod((x-1.72*s,y+1.69*h-slope*.56,7.9),(x+1.69*s,y+1.78*h+slope*.39,7.94),.54,ink)
        gem(s*5.35,20.81,7.47,2.35,1.32 if m=='shy' else .81,.25,'#ff9682')
        for j in range(3):
            box(s*(4.61+j*.57),21.12+(j%2)*.29,7.68,.23,.24,.18,'#ac5537')
    if m in ('happy','wink','excited','talk','volley'):
        w=1.68 if m=='talk' else 3.04
        gem(0,20.59,7.61,w,1.78,.41,'#822e39')
        gem(0,20.3,7.91,w*.71,.74,.21,'#ff9281')
        if m!='talk':box(0,21.1,7.89,w*.71,.43,.16,'#fffdf1')
    elif m in ('whistle','listen'):
        gem(.25,20.56,7.68,1.16,1.19,.38,'#713330')
    else:
        k=-.42 if m in ('sad','hurt') else .12 if m in ('aim','focused','sleep') else .48
        for s in (-1,1):
            rod((0,20.38,7.58),(s*1.28,20.38+k+(.31*s if m=='smirk' else 0),7.57),.29,hair[0])


def reach(angles,side,target):
    # Two links in spine space, mitten aligned with the lower arm.
    right=side=='.R'
    shoulder=Vector((-6.76 if right else 6.76,0,16))
    elbow=Vector((-7.57,-1.36,12.8) if right else (6.82,-.62,12.48))
    palm=Vector((-8.3,-4.15,10.3) if right else (7.83,-2.5,9.8))
    upper,lower=elbow-shoulder,palm-elbow
    vec=target-shoulder
    if vec.length>upper.length+lower.length-.06:
        vec.length=upper.length+lower.length-.06
        target.xyz=shoulder+vec
    axis=vec.normalized()
    pole=Vector((-1 if right else 1,.3,-.9))
    along=(vec.length_squared+upper.length_squared-lower.length_squared)/(2*vec.length)
    assert abs(along)<upper.length, (side,target,along)
    joint=axis*along+(pole-axis*axis.dot(pole)).normalized()*(upper.length_squared-along*along)**.5
    q=upper.rotation_difference(joint)
    angles['upper_arm'+side]=tuple(q.to_euler())
    angles['forearm'+side]=tuple((q.inverted()@lower.rotation_difference(vec-joint)).to_euler())
    angles['hand'+side]=(0,0,0)
    return lower.rotation_difference(vec-joint)


def pose(key,t):
    def ramp(a,b):
        u=max(0,min(1,(t-a)/(b-a)))
        return u*u*(3-2*u)
    def pulse(a,b,c):
        return ramp(a,b)*(1-ramp(b,c))
    walk=key=='walk'
    phase=t*tau
    wave=sin(phase) if key=='idle' or walk else 0
    step=cos(phase) if walk else 0
    shoot=key in ('shoot','volley')
    q=key=='volley'
    ready=ramp(0,.31)*(1-ramp(.64,1)) if shoot else 0
    lift=ramp(.13,.45)*(1-ramp(.66,.96)) if q else 0
    pull=ramp(.1,.32)*(1-ramp(.445,.54)) if shoot else 0
    recoil=pulse(.445,.57,.84) if shoot else 0
    crouch=pulse(0,.22,.53) if q else 0
    listen=pulse(.15,.49,.92) if key=='listen' else 0
    chirp=pulse(0,.33,.93) if key=='whistle' else 0
    dash=pulse(0,.3,1) if key=='dash' else 0
    turn=.08*step+.04*wave+1.55*ready-.25*recoil-.33*listen
    drop=-.29+.11*wave-.37*ready+.29*lift-.91*crouch-.15*recoil-.81*dash-.26*listen
    angles={}
    if walk:drop,angles=walk_pose(t)
    else:
        for sign,side in ((-1,'.R'),(1,'.L')):
            angles.update(stance(5.85+drop,sign*(.82*ready+.91*dash),0,0,side))
    angles.update({
        'spine':(.03+.34*dash+.15*crouch,.054*step+.13*listen+.45*lift+.1*recoil,turn),
        'head':(-.06+.04*wave-.17*dash-.21*lift-.13*chirp,-.19*listen+.16*chirp,-.87*turn-.58*listen),
        'cape':(.14+.06*wave+.41*walk+.61*dash+.23*ready,0,.11*step-.14*turn),
        'cape_mid':(.12+.061*wave+.21*walk+.28*dash+.22*recoil,.11*step,0),
        'cape_tip':(.04+.09*wave+.16*walk+.23*dash,.08*wave,.11*step)})
    for s,side in ((-1,'.R'),(1,'.L')):
        flick=pulse(.01,.12,.26)+.62*pulse(.24,.31,.43) if key=='listen' else 0
        angles['elfEar'+side]=(.02*wave,-s*(.05*wave+.08*step+.37*flick+.14*listen+.16*pull-.18*recoil),s*.18*dash)
    hand=Vector((-8.73,-6.61+.21*step,12.99+.45*step))
    hand=hand.lerp(Vector((-10.86,-5.64,14.32)),ready)
    hand+=Vector((-.48*recoil,-.13*pull,4.06*lift+.62*recoil+1.98*dash))
    other=Vector((7.94,-3.21-1.32*step,10.71+.67*step))
    other=other.lerp(Vector((3.25,-5.78,16.51)),chirp)
    other=other.lerp(Vector((7.12,-4.71,18.18)),listen)
    draw=ramp(.24,.424)
    other=other.lerp(Vector((2.94+2.61*draw,-5.44-.33*draw,12.48-1.44*lift)),ready)
    other+=Vector((2.23*recoil,2.04*recoil,.49*recoil))
    rotation=reach(angles,'.R',hand)
    reach(angles,'.L',other)
    # Along the string pull axis, the nock exactly meets the left glove at full draw.
    diff=other-hand
    # Roll around the arrow, so the limbs remain across the shoulders even for sky shots.
    aim=Vector((1,0,0)).rotation_difference(diff.normalized())
    target=aim@Quaternion((1,0,0),-pi/2)
    rest=Euler((-1.44+.06*step,.05,1.22-.17*step-.24*dash)).to_quaternion()
    bow=rest.slerp(target,min(1,ready*1.28))
    angles['lantern']=tuple((rotation.inverted()@bow).to_euler())
    return (drop,angles),max(0,diff.length-3.5)*pull


sequence=[(1,'calm'),(8,'blink'),(11,'calm'),(19,'listen'),(31,'wink'),(39,'happy'),
          (44,'smirk'),(63,'blink'),(66,'aim'),(76,'smirk'),(82,'aim'),(92,'happy'),
          (99,'focused'),(112,'volley'),(139,'excited'),(154,'blink'),(157,'wink'),
          (169,'focused'),(189,'happy'),(197,'whistle'),(219,'wink'),(229,'calm')]
timeline=[(1,'idle',16,'Trong tán lá'),(17,'listen',24,'Lắng tai'),(41,'walk',24,'Chạy'),
          (65,'shoot',16,'Giương cung'),(81,'shoot',16,'Bắn tiếp'),(97,'volley',48,'Q • Mưa Tên'),
          (145,'idle',24,'Tên rơi'),(169,'dash',20,'Lướt'),(189,'whistle',40,'Huýt sáo'),(229,'idle',12,'Nghỉ')]


def showcase(scene,rig):
    rig.animation_data.action=None
    clips={}
    for key,n in dict(idle=48,walk=24,listen=36,shoot=28,volley=48,dash=18,whistle=42).items():
        samples=[pose(key,j/n) for j in range(n+int(key not in ('idle','walk')))]
        clips[key]=pack_clip([v for v,_ in samples])
        clips[key]['cellOffsets']=[[round(d,4),0,0] for _,d in samples]
    cell=rig.pose.bones['cell']
    def insert(f,key,t):
        sample,d=pose(key,t)
        insert_pose(rig,f,sample)
        cell.location=cell.bone.matrix_local.to_quaternion().inverted()@Vector((d,0,0))
        cell.keyframe_insert(data_path='location',frame=f)
    for start,key,n,label in timeline:
        scene.timeline_markers.new(label,frame=start)
        for j in range(n):
            insert(start+j,key,(start+j-1)/48 if key=='idle' else j/n)
    insert(241,'idle',0)
    rig.animation_data.action.name='Elf • Đánh thức rừng xanh'
    scene.frame_end=240
    scene.frame_set(1)
    return clips


def studio(scene,studio,material,rig):
    import bpy
    def group(name):
        obj=bpy.data.objects.new(name,None)
        studio.objects.link(obj)
        return obj
    def jewel(parent,x,y,z,w,d,h,c):
        mesh=bpy.data.meshes.new('Tinh thể lá')
        mesh.from_pydata([(x+w,y,z),(x,y+d,z),(x-w,y,z),(x,y-d,z),(x,y,z+h),(x,y,z-h)],[],
                         [(i,(i+1)%4,4) for i in range(4)]+[((i+1)%4,i,5) for i in range(4)])
        mesh.materials.append(material(c))
        obj=bpy.data.objects.new('Lá',mesh)
        studio.objects.link(obj)
        obj.parent=parent
        return obj
    def arrow():
        obj=group('Tên diệp quang')
        def mesh_part(name,verts,faces,col):
            data=bpy.data.meshes.new(name)
            data.from_pydata(verts,[],faces)
            data.materials.append(material(col))
            part=bpy.data.objects.new(name,data)
            studio.objects.link(part)
            part.parent=obj
        stem=[(x,y,z) for z in (0,16.54) for x,y in [(-.18,-.18),(.18,-.18),(.18,.18),(-.18,.18)]]
        mesh_part('Thân tên',stem,[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],light)
        for s in (-1,1):
            # Swept barbs with a bright ridge so the arrowhead reads from either side.
            verts=[(0,0,20.36),(s*1.62,0,15.16),(0,0,16.41),(0,.51,17.35),(0,-.51,17.35)]
            mesh_part('Mũi lá',verts,[(0,1,3),(1,2,3),(2,0,3),(1,0,4),(2,1,4),(0,2,4)],
                      '#45e699' if s<0 else glow)
            jewel(obj,s*.57,0,1.77,.64,.21,1.82,bud).rotation_euler.y=-s*.14
        jewel(obj,0,0,16,.46,.46,.52,gold)
        return obj
    def put(obj,f,pos,size,length=1):
        obj.location=pos
        obj.scale=(size,size,size*length)
        for name in ['location','scale','rotation_euler']:
            obj.keyframe_insert(data_path=name,frame=f)

    for i in range(6):
        fly=group('Đóm mầm xanh')
        jewel(fly,0,0,0,.82,.69,1.24,glow)
        jewel(fly,0,0,.59,.87,.78,.71,wine)
        for side in (-1,1):
            jewel(fly,side*.39,-.53,.58,.2,.27,.24,'#fffdd2')
            for j,c in enumerate((bud,'#fffdd2')):
                wing=jewel(fly,side*(1.54-j*.41),0,0,1.51-.32*j,.31,.55,c)
                for f in range(1,242,2):
                    wing.rotation_euler.y=-side*(.71-.85*j+.46*sin(tau*f/8+i+j*.52))
                    wing.keyframe_insert(data_path='rotation_euler',frame=f)
        for f in range(1,242,2):
            a=tau*((f-1)/120+i/6)
            k=max(0,min(1,(f-98)/20,(155-f)/20))
            fly.rotation_euler.z=.46*sin(a)
            put(fly,f,(17*cos(a),10*sin(a),10+3*sin(2*a)+k*17),1)

    for start,release in ((69,72),(85,88),(109,118)):
        shaft=arrow()
        put(shaft,start-1,(0,0,0),0)
        shafts=[shaft]
        if release==118:shafts.extend([arrow(),arrow()])
        for twin in shafts[1:]:put(twin,start-1,(0,0,0),0)
        for f in range(start,release+13):
            if f<=release:
                scene.frame_set(f)
                b=rig.pose.bones
                rest=b['lantern'].matrix@b['lantern'].bone.matrix_local.inverted()
                offset=rest.to_3x3()@Vector((0,-1.65,0))
                pos=b['cell'].head+offset
                axis=(b['lantern'].head+offset-pos).normalized()
                shaft.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
            dt=f-release
            for index,twin in enumerate(shafts):
                direction=Quaternion((0,0,1),[0,-.44,.44][index]*min(1,max(0,dt)/3))@axis
                twin.rotation_euler=direction.to_track_quat('Z','Y').to_euler()
                put(twin,f,pos+direction*(max(0,dt)*4.62),max(0,min(1,(f-start+1)/2,(12-dt)/3)),1.41)
    for j in range(18):
        obj=arrow()
        a=j*2.4
        x,y=20*cos(a),18*sin(a)
        obj.rotation_euler=(pi,.21,.1)
        start=118+2*j
        for dt,z,k in ((0,66,0),(4,52,1),(12,20,1),(18,19,0)):
            put(obj,start+dt,(x+.21*(z-17),y,z),k)
        hit=group('Chồi non')
        for s in (-1,1):
            jewel(hit,0,0,2,.92,.58,2,bud if s<0 else glow).rotation_euler.y=s*.65
        for dt,k in ((11,0),(15,1.35),(24,0)):
            put(hit,start+dt,(x-3,y,0),k)
    lamp=bpy.data.lights['Đèn']
    lamp.animation_data_clear()
    for f,value in [(1,230),(67,310),(72,1800),(78,240),(88,1660),(97,260),(118,3000),(126,560),(150,230),(241,230)]:
        lamp.energy=value
        lamp.keyframe_insert(data_path='energy',frame=f)
    scene.frame_set(1)

