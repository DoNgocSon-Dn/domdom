"""Long nhân. Build with keeper.py -- <output> --hon --render."""
from math import sin,cos,tau,pi
from mathutils import Vector
from keeper_walk import walk_pose
from forest_elf import reach
from keeper_actions import stance,hanging,pack_clip,insert_pose

ink,steel,shadow,silver='#11101f','#191a2b','#272836','#393a50'
brass,gold,light='#9b6640','#ffca76','#ffedbd'
claret,wine,red,scarlet='#340f24','#76162e','#ae2340','#e64554'
hair=('#77729f','#9697c9','#bcbce5','#dedffb','#fff7ff')
deep,blue,jade,ice,shine='#13506a','#1d86a1','#33d6bb','#9fffee','#83ffff'
core=(0,4.65,0)
joints=[(0,3,9),(1,6,7.8),(3.6,9,6.6),(8,10,6),(12,9,6.4),
        (15,7,7.7),(17,4,10.1),(17.5,1,13),(16.4,-1,16)]




def bind_rows(weights,names,n):
    start,stop,_=weights.pop()
    assert stop-start==n*len(names)
    weights.extend((start+i*n,start+(i+1)*n,name) for i,name in enumerate(names))


def tail(connect,weights):
    # Cross sections are shared by neighbouring links so no gaps appear in tight bends.
    path=[Vector(p) for p in joints]
    axes=[]
    for i,v in enumerate(path):
        tangent=(path[min(i+1,8)]-path[max(0,i-1)]).normalized()
        u=tangent.cross(Vector((0,0,1))).normalized()
        axes.append((u,u.cross(tangent).normalized()))
    names=['coil'+str(min(i,7)) for i in range(9)]
    def ring(i,angle,scale):
        u,v=axes[i]
        x,y,z=path[i]+(u*cos(angle)+v*sin(angle))*scale
        return (x,z,-y)
    radius=[2.62,2.69,2.43,2.24,2,1.7,1.39,1,.11]
    connect([[ring(i,tau*j/10,r) for j in range(10)] for i,r in enumerate(radius)],blue)
    bind_rows(weights,names,10)
    for off,c in ((pi/2,jade),(-pi/2,ice)):
        connect([[ring(i,off+a,r*w) for a,w in ((-.72,.94),(0,1.06),(.72,.94),(0,.78))]
                 for i,r in enumerate(radius)],c)
        bind_rows(weights,names,4)
    for i in range(1,8):
        r=radius[i]
        connect([[ring(i,pi/2-.34,r*.78),ring(i,pi/2+.34,r*.78),ring(i,pi/2,r+1.36)],
                 [ring(i+1,pi/2-.23,r*.62),ring(i+1,pi/2+.23,r*.62),ring(i+1,pi/2,r*.91)]],
                light if i in (2,6) else ice)
        bind_rows(weights,names[i:i+2],3)


def orb(rod,gem,box):
    rod((0,0,0),(0,1.52,0),.63,brass)
    gem(0,1.61,0,4.01,1.26,3.67,gold)
    gem(0,1.97,0,3.48,.94,3.11,deep)
    for s in (-1,1):
        rod((s*1.38,1.78,0),(s*2.41,3.04,0),.57,gold)
        rod((s*2.41,3.04,0),(s*2.21,4.23,-.11),.42,light)
    gem(0,4.65,0,3.98,4.34,3.94,jade)
    gem(0,4.74,.41,3.58,3.89,3.61,shine)
    gem(.49,6.48,-.27,2.06,2.32,1.66,ice)
    gem(1,7.41,-.41,1.01,1.32,.81,jade)
    rod((0,3.61,2.14),(0,5.76,2.14),.37,'#e6ffff')


def fringe(loft,gem):
    for s in (-1,1):
        for j in range(3):
            x=s*(7.81+j*.98)
            loft(hair[3-j],(x+s*(.2+j*1.19),19.74+j*1.32,6.63-2*j,.12,.21,.05),
                (x,22.81+j,6.68-2*j,2.63,2.68,.71),(x,27.3,5.41-2*j,3.75,4.69,1),
                (x*.68,31.74,4.86-2*j,3.8,3.71,.8))
        loft(hair[2],(s*13.07,27.19,1,.11,.2,.04),(s*10.06,27.51,1.6,3.86,3.27,.82),
             (s*8.15,30.4,1.82,3.71,3.81,.81))
    for i,(x,d,y,w) in enumerate([(-6.68,-1.56,23.77,3.11),(-4.68,-1.3,25.1,3.76),
                                   (-2.81,1.81,24.9,3.91),(-.52,1.91,21.7,4.32),
                                   (2.16,1.1,25.21,3.68),(4.75,1.37,25.34,3.44),(6.87,1.1,23.56,3.23)]):
        z=8.83-abs(x)*.13
        loft(hair[3-i%2],(x+d,y,z,.24,.41,.1),(x+d*.47,y+1.84,z,w*.93,2.3,.47),
             (x,30.61,6.69,w,4.22,.95),(x*.61,32.51,3.41,w*.91,3.63,.8))
        gem(x+d*.29,28.45+i%2*.39,z+1.04,1.62,.83,.55,hair[4])




def face(m,box,gem,rod,diamond):
    # Inner brows lower when guarding. Only the invocation fully lights the iris.
    for s in (-1,1):
        x=s*3.64
        h,tilt,look={
            'focused':(.49,.92,0),'aura':(.75,.9,0),'chant':(.48,.51,0),
            'guard':(.44,.76,.28),'observe':(.57,.51,-.77),'excited':(.75,.44,0),
            'happy':(.51,.04,0),'shy':(.48,-.11,.62),'sad':(.43,-.52,0),
            'hurt':(.41,-.35,0),'smirk':(.55,.39,-.35),'talk':(.61,.43,0)
        }.get(m,(.59,.55,0))
        y=22.78
        brow=24.76+(.52 if m=='excited' else .26*s if m in ('observe','smirk') else 0)
        rod((x-1.65*s,brow-tilt*.49,7.77),(x+1.68*s,brow+tilt*.64,7.61),.38,steel)
        if m in ('sleep','blink','dream') or (m=='hurt' and s<0):
            for j in (-1,1):
                rod((x,y-(.46 if m=='dream' else .2),7.68),(x+1.67*j,y+.14*j*s,7.62),.41,ink)
            continue
        gem(x,y,7.36,4.54,4.24*h,.63,'#f4f4f9')
        iris=x-s*.21+look
        gem(iris,y,7.69,2.92,4*h,.44,ink)
        gem(iris,y-.06,7.93,2.47,3.62*h,.26,shine if m=='aura' else deep)
        gem(iris,y-.81*h,8.08,2.18,1.77*h,.18,ice if m=='aura' else jade)
        diamond(iris,y,8.23,.82,3.35*h,.19,'#ffffff' if m=='aura' else ink)
        gem(iris-.62,y+.54*h,8.34,.57,.53,.16,'#ffffff')
        rod((x-1.99*s,y+1.55*h-.49*tilt,8.32),(x+2.24*s,y+1.63*h+.51*tilt,8.32),.49,ink)
        rod((x+2.21*s,y+1.63*h+.5*tilt,8.3),(x+2.63*s,y+1.68*h+.83*tilt,8.19),.29,ink)
    if m in ('talk','chant'):
        gem(0,20.37,7.6,1.41,.81 if m=='talk' else 1.2,.36,claret)
    else:
        k=.19 if m=='happy' else -.29 if m in ('hurt','sad','guard') else -.05
        for s in (-1,1):
            rod((0,20.42,7.57),(.89*s,20.42+k+(.27 if m=='smirk' and s>0 else 0),7.58),.26,ink)


def pose(key,t):
    def ramp(a,b):
        u=max(0,min(1,(t-a)/(b-a)))
        return u*u*(3-2*u)
    def pulse(a,b,c):return ramp(a,b)*(1-ramp(b,c))
    phase=t*tau
    walk=key=='walk'
    step=cos(phase) if walk else 0
    wave=sin(phase) if key=='idle' or walk else 0
    dash=pulse(0,.34,1) if key=='dash' else 0
    wind=pulse(0,.23,.53) if key in ('pulse','sweep','summon') else 0
    push=pulse(.21,.52,1) if key in ('pulse','sweep') else 0
    sweep=push if key=='sweep' else 0
    chant=pulse(.13,.43,.91) if key=='summon' else 0
    fan=pulse(.37,.66,.98) if key=='summon' else 0
    pray=pulse(0,.46,1) if key=='dream' else 0
    scan=pulse(0,.39,1) if key=='observe' else 0
    nod=pulse(.54,.73,1) if key=='observe' else 0
    turn=.11*step+.016*wave+(-.32*wind+.43*push)*(1-2*(key=='sweep'))+.23*dash-.16*scan
    drop=-.27+.075*wave-.69*wind-.39*push-.75*dash-.45*pray-.15*nod+.16*chant
    angles={}
    if walk:drop,angles=walk_pose(t)
    else:
        for s,side in ((-1,'.R'),(1,'.L')):
            angles.update(stance(5.85+drop,s*(.9*dash+.74*push+.56*wind),0,0,side))
    angles.update({
        'spine':(.02+.42*dash+.14*wind+.25*push-.16*chant+.07*nod,.06*step-.18*sweep,turn),
        'head':(-.07+.017*wave-.23*dash+.16*wind-.18*push-.32*chant+.22*pray+.16*nod,
                -.08*step+.03*pray,-.76*turn-.51*scan),
        'upper_arm.R':(-.23+.14*step+.49*dash+.31*wind-.84*push-1.14*chant-.34*pray-.15*scan,
                       .42+.16*wave+.33*sweep+.47*fan+.7*chant-.36*pray,.29*push-.41*sweep),
        'forearm.R':(-.16-.08*wave-.47*wind+.2*push-.41*chant-.51*pray,0,.46*pray-.43*sweep),
        'hand.R':(0,0,0),
        'upper_arm.L':(-.17-.42*step+.47*dash-.33*wind+.63*push-.85*chant-.79*pray-.39*scan,
                       -.26-.47*fan-.48*chant+.31*pray-.21*sweep,-.2*wind),
        'forearm.L':(-.13+.11*step-.69*wind-.36*chant-.59*pray-.79*scan,0,-.64*pray-.63*scan),
        'hand.L':(0,0,0),
        'cape':(.09+.4*walk+.51*dash+.26*push+.21*chant,.07*wave,-turn*.31),
        'cape_mid':(.1+.27*walk+.27*dash+.23*fan,.06*step,.15*turn),
        'cape_tip':(.08+.16*wave+.21*walk+.39*dash,0,-.19*turn)})
    for i in range(8):
        v=phase-i*.49
        beat=sin(v*2) if key in ('walk','summon') else sin(v)
        angles['coil'+str(i)]=(.034*beat+.032*chant-.02*wind,
            .023*cos(v)-.034*fan+.024*dash,.069*beat+.086*dash+.039*push-.022*wind)
    if key=='summon':
        # Lift the pearl alongside the temple. The free hand opens out to call the three spirits.
        u=min(1,chant+fan+.36*wind)
        ik={}
        reach(ik,'.R',Vector((-10.4-1.85*chant,-4.47,12.1+7.12*chant-.8*wind)))
        reach(ik,'.L',Vector((8.6+3.62*fan,-5.34,11.4+4*chant+1.23*fan)))
        for name,v in ik.items():
            angles[name]=tuple(Vector(angles[name]).lerp(Vector(v),u))
    if key in ('pulse','sweep'):
        # Draw back, drive the pearl forward, then fan it out on the return cast.
        ik={}
        if key=='pulse':
            palm=(-9.1-2.4*wind+3.9*push,-3.4-3.75*push,11.2+2*wind+2.76*push)
        else:
            palm=(-8.8+4.9*wind-3.8*push,-4.5-1.85*wind-1.4*push,11.7+1.81*wind+3.28*push)
        reach(ik,'.R',Vector(palm))
        reach(ik,'.L',Vector((7.8-4*wind+3.51*push,-4.3-1.6*wind,11.5+3.14*wind+1.7*push)))
        weight=min(1,wind+push)
        for name,v in ik.items():
            angles[name]=tuple(Vector(angles[name]).lerp(Vector(v),weight))
    hanging(angles,(.06*wave+.78*push-.47*sweep,-.15-.11*chant+.15*pray-.56*sweep,.13*step-.26*sweep))
    return drop,angles


sequence=[(1,'calm'),(9,'blink'),(12,'calm'),(21,'dream'),(37,'blink'),(41,'calm'),(57,'blink'),
          (60,'focused'),(76,'guard'),(88,'focused'),(97,'dream'),(107,'chant'),(115,'aura'),
          (138,'focused'),(146,'blink'),(149,'calm'),(169,'focused'),(185,'calm'),(198,'observe'),
          (213,'guard'),(218,'blink'),(221,'calm')]
timeline=[(1,'idle',16,'Canh gác'),(17,'dream',24,'Thiền'),(41,'walk',24,'Chạy'),
          (65,'pulse',16,'Đẩy ngọc'),(81,'sweep',16,'Quét ngang'),(97,'summon',48,'Q • Long hồn'),
          (145,'idle',24,'Tam linh'),(169,'dash',20,'Lướt'),(189,'observe',40,'Dò xét'),(229,'idle',12,'Nghỉ')]


def showcase(scene,rig):
    rig.animation_data.action=None
    clips={}
    for key,n in dict(idle=48,walk=24,dream=38,pulse=22,sweep=22,summon=48,dash=20,observe=42).items():
        clips[key]=pack_clip([pose(key,i/n) for i in range(n+int(key not in ('walk','idle')))])
    for start,key,n,label in timeline:
        scene.timeline_markers.new(label,frame=start)
        for j in range(n):
            insert_pose(rig,start+j,pose(key,(start+j-1)/48 if key=='idle' else j/n))
    insert_pose(rig,241,pose('idle',0))
    rig.animation_data.action.name='Long nhân • Đạo Quân Linh Hồn'
    scene.frame_end=240
    scene.frame_set(1)
    return clips

# Compact local mesh shared between the Blender showcase and the WebGL companions.
def hatchling():
    model=dict(head=[],body=[],wing=[],tail=[])
    def part(name,col,*rows):
        rings=[]
        for x,y,z,w,d in rows:
            rings.append([[round(x+w*cos((i+.5)*tau/8),3),y,round(z+d*sin((i+.5)*tau/8),3)] for i in range(8)])
        model[name].append([col,rings])
    def oval(name,c,x,y,z,w,h,d):
        part(name,c,*[(x,round(y+h*dy,3),z,w*r,d*r) for dy,r in [(-1,.47),(-.55,.96),(.35,1),(.81,.78),(1,.34)]])
    part('body','accent',(0,-4.1,-1,.13,.1),(0,-1.1,0,2.7,2.3),(0,1.1,0,2.51,2.43))
    oval('body',ice,0,-1.2,1.48,1.84,1.71,1.1)
    oval('head','accent',0,1.63,.37,3.66,2.86,3.12)
    oval('head','#eeffff',0,.64,2.81,2.25,1.29,1.01)
    for s in (-1,1):
        x=s*1.76
        part('head',gold,(s*2.18,3.12,.2,1.07,.89),(s*2.78,4.74,-.36,.71,.66),(s*3.28,6.32,-1.05,.06,.1))
        oval('head',ink,x,2,3.11,.64,1,.46)
        oval('head',shine,x-.17,2.36,3.51,.21,.25,.16)
        oval('head',deep,s*.72,.81,3.79,.2,.21,.11)
        oval('body','accent',s*2.49,-.74,1.17,.9,1.28,.98)
    part('head',shine,(0,2.29,3.21,.11,.1),(0,3.25,2.71,.7,.52),(0,4.02,2.26,.14,.15))
    part('wing','accent',(0,-.42,0,.21,.21),(2.3,.89,-.43,2.63,.55),(3.4,2.18,-.8,2.17,.46),(5.93,4.32,-1.38,.09,.08))
    part('wing',ice,(0,-.31,0,.26,.18),(2,.05,-.57,1.69,.34),(4.41,.58,-1,.12,.13))
    part('tail','accent',(0,-1.14,0,1.18,1.36),(0,0,-1.2,1.38,1.94),(0,1.42,-3.43,.76,1.3),(0,3.51,-4.78,.11,.12))
    # Spirit of the pearl. Forward = +Z in the game, -Y in Blender.
    model.update(crown=[],scale=[],wisp=[],flame=[],spark=[])
    oval('crown',deep,0,0,0,4.51,3.81,4.25)
    oval('crown',jade,0,.45,1,4.27,3.28,3.81)
    oval('crown',ice,0,-1.35,4.41,3.1,1.75,2.63)
    oval('crown',deep,0,-.39,6.17,1.91,.84,.93)
    part('crown',gold,(0,1.61,4.38,.12,.1),(0,3.01,3.21,1,.91),(0,5.01,1.1,.09,.06))
    for s in (-1,1):
        for j in range(3):
            y=1.45-1.64*j
            part('crown',(ice,shine,jade)[j],(3.16*s,y-1,1,1.17,1.97),
                 (4.15*s,y+.6,.2,1.68,2.48),((6.63-j*.42)*s,y+2.01,-4,.08,.1))
        part('crown',gold,(s*2.55,2.48,0,1.21,1.19),(s*3.51,5,-1.73,.84,.73),
             (s*4.43,6.17,-3.41,.56,.62),(s*4.25,8.24,-5.19,.08,.08))
        part('crown',light,(s*3.33,4.72,-1.62,.66,.73),(s*5.11,6.28,-1.93,.44,.47),(s*5.42,7.34,-2,.08,.08))
        oval('crown',ink,s*2.49,.73,3.67,1.08,1.29,.72)
        oval('crown',light,s*2.45,.74,4.07,.69,.83,.53)
        oval('crown',ink,s*2.47,.71,4.55,.19,.69,.19)
        part('crown',ice,(s*1.23,1.13,4.42,.05,.11),(s*2.51,2,3.96,1.47,.9),(s*4.23,3.35,2.6,.09,.16))
        part('crown',light,(s*2,-1.15,5.99,.15,.22),(s*4.91,-.13,4.8,.49,.66),(s*7.35,1.01,1.87,.09,.11))
        part('crown',ice,(s*1.46,-5.71,1.1,.08,.1),(s*.83,-2.65,4.1,.94,1.05))
    oval('scale',blue,0,0,0,2.59,2.37,3.32)
    oval('scale',ice,0,-1.18,0,2.23,1.34,3.08)
    part('scale',jade,(0,.66,0,2.6,2.52),(0,2.26,-.45,1.62,1.81),(0,2.44,-.96,.65,.81))
    part('scale',shine,(0,2,0,.65,1.47),(0,3.1,-1,.49,1.16),(0,4.27,-2.46,.05,.09))
    # Small white-hot souls wrapped in a curling jade flame.
    oval('wisp',blue,0,0,0,1.16,1.15,1.04)
    oval('wisp',jade,0,.01,.29,1.06,1.11,.98)
    oval('wisp',shine,0,-.08,.62,.8,.91,.87)
    oval('wisp','#fffdd2',0,-.17,1.09,.54,.63,.49)
    part('flame',jade,(-.1,.28,0,1.16,.74),(-.34,1,.04,.85,.47),
         (-.16,1.68,0,.62,.4),(.54,2.43,0,.34,.25),(.49,3.16,0,.02,.02))
    part('flame',ice,(-.07,.3,.64,.75,.5),(-.4,.95,.55,.55,.27),(-.43,1.55,.42,.23,.18),(.24,2.34,.36,.02,.02))
    part('flame',blue,(.49,.36,.16,.55,.47),(.94,.87,.07,.31,.3),(1.29,1.74,0,.02,.02))
    part('spark','#ffdf4a',(0,-.35,0,.01,.01),(0,0,0,.2,.2),(0,.35,0,.01,.01))
    return model

drake=hatchling()
tones=[jade,'#788eff','#cd8afe']


def studio(scene,studio,material,rig):
    import bpy
    def group(name,parent=None):
        obj=bpy.data.objects.new(name,None)
        studio.objects.link(obj)
        obj.parent=parent
        return obj
    def piece(parent,part,accent):
        verts=[];faces=[];palette=[]
        for col,rings in part:
            start=len(verts)
            for ring in rings:
                verts.extend((x,-z,y) for x,y,z in ring)
            local=[list(range(start,start+8)),list(range(len(verts)-8,len(verts)))[::-1]]
            for j in range(len(rings)-1):
                for i in range(8):
                    a,b=start+j*8+i,start+j*8+(i+1)%8
                    local.append([a,a+8,b+8,b])
            faces.extend(local)
            palette.extend([accent if col=='accent' else col]*len(local))
        data=bpy.data.meshes.new('Linh thú')
        data.from_pydata(verts,[],faces)
        colors=list(dict.fromkeys(palette))
        for c in colors:data.materials.append(material(c))
        for p,c in zip(data.polygons,palette):p.material_index=colors.index(c)
        obj=bpy.data.objects.new('Vảy',data)
        studio.objects.link(obj)
        obj.parent=parent
        return obj
    # Tangent-aligned links follow the same helix as syncHatchlings.
    spirit=group('Q • Long hồn')
    crown=piece(spirit,drake['crown'],jade)
    link=piece(spirit,drake['scale'],jade)
    chain=[crown,link]
    for i in range(25):
        ob=link.copy()
        studio.objects.link(ob)
        chain.append(ob)
    def path(u):
        a=2.84+6.71*u
        r=12+17*(1-(1-min(1,max(0,u/.25)))**2)
        return Vector((r*cos(a),-r*sin(a),17-10*sin(a)+3*sin(2*a)))
    for f in [1,*range(97,159),241]:
        u=(f-101)/51
        for i,ob in enumerate(chain):
            taper=max(0,i-16)
            fade=min(1,max(0,(1-u)*5))
            t=max(0,u-.019*(i-.044*taper*taper)*fade)
            k=min(1,t*8,fade)*min(1,(27-i)/10)
            ob.scale=(max(.0001,k),)*2+(max(.0001,k if not i else min(1,k*1.52)),)
            ob.location=path(t)
            ob.rotation_mode='QUATERNION'
            q=(path(t+.002)-path(t)).to_track_quat('-Y','Z')
            if q.dot(ob.rotation_quaternion)<0:q.negate()
            ob.rotation_quaternion=q
            for key in ('location','rotation_quaternion','scale'):ob.keyframe_insert(data_path=key,frame=f)
    for i,c in enumerate(tones):
        pet=group('Long linh')
        head=piece(pet,drake['head'],c)
        piece(pet,drake['body'],c)
        tail=piece(pet,drake['tail'],c)
        tail.location=(0,1.64,-1.8)
        wings=[]
        for s in (-1,1):
            wing=piece(pet,drake['wing'],c)
            wing.location=(s*2.33,1.22,.38)
            wing.scale.x=s
            wings.append(wing)
        for f in range(1,242,2):
            t=f/24
            a=tau*i/3+.033*(f-156)+.38
            u=max(0,min(1,(f-139-i*3)/10,(180-f)/13))
            pet.scale=(.91*(1-(1-u)**3),)*3
            pet.location=(25*cos(a),17*sin(a),17+2*sin(t*4+i)+9*sin(a)+7*(1-u))
            pet.rotation_euler=(.07,.11*sin(t*5+i),-.46*cos(a))
            head.rotation_euler.x=.17*sin(6*t+i)
            tail.rotation_euler.z=.49*sin(t*5+i)
            for s,wing in zip((-1,1),wings):
                wing.rotation_euler.y=s*.63*sin(t*14+i)
            for ob in (pet,head,tail,*wings):ob.keyframe_insert(data_path='rotation_euler',frame=f)
            for key in ('scale','location'):pet.keyframe_insert(data_path=key,frame=f)
    for i in range(6):
        fly=group('Đóm long châu')
        piece(fly,drake['wisp'],shine)
        flame=piece(fly,drake['flame'],jade)
        sparks=[piece(fly,drake['spark'],gold) for _ in range(2)]
        for f in range(1,242):
            a=f*.051+tau*i/6
            pos=Vector((19*cos(a),11*sin(a),11+sin(2*a)*2.4+sin(a)*4.4))
            age=f-(71+16*(i//3)+3*(i%3))
            if -4<=age<12:
                scene.frame_set(f)
                b=rig.pose.bones['lantern']
                origin=b.matrix@b.bone.matrix_local.inverted()@(b.bone.head_local+Vector((0,0,core[1])))
                shot=origin+Vector(((i%3-1)*1.21,-3.4,.91))*max(0,age)
                pos=pos.lerp(shot,min(1,(age+4)/4,(12-age)/4))
            fly.location=pos
            heat=max(0,min(1,(age+2)/3,(12-age)/3))
            flame.rotation_euler=(heat*1.31,.31*sin(f*.31+i)+.36*sin(a),0)
            flame.scale.z=1+.13*sin(f*.48+i)+heat
            for key in ('rotation_euler','scale'):flame.keyframe_insert(data_path=key,frame=f)
            for j,spark in enumerate(sparks):
                angle=f*.13+j*pi+i
                spark.location=(1.61*cos(angle),.89*sin(angle)+heat*(j+1)*2.52,1.19+1.13*sin(angle))
                spark.scale=(.68+.31*sin(angle)+.47*heat,)*3
                for key in ('location','scale'):spark.keyframe_insert(data_path=key,frame=f)
            fly.rotation_euler.y=.17*sin(a*3)
            fly.keyframe_insert(data_path='rotation_euler',frame=f)
            fly.scale=(max(.001,min(1,(108-f)/7)) if f<135 else max(.001,min(1,(f-156)/8)),)*3
            fly.keyframe_insert(data_path='location',frame=f)
            fly.keyframe_insert(data_path='scale',frame=f)
    lamp=bpy.data.lights['Đèn']
    lamp.animation_data_clear()
    for f,v in [(1,265),(66,225),(73,1370),(80,210),(89,1320),(97,300),(112,2210),(122,680),(157,300),(241,265)]:
        lamp.energy=v
        lamp.keyframe_insert(data_path='energy',frame=f)
    scene.frame_set(1)

