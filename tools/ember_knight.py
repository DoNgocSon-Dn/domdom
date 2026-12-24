"""Hiệp Sĩ Ánh Lửa. Run keeper.py -- <output> --lua --render."""
from math import sin, cos, pi, tau
from keeper_actions import stance, hanging, insert_pose, pack_clip
from keeper_walk import walk_pose
from mathutils import Euler, Vector

ink,shadow,steel,silver,ivory='#242038','#42415c','#8387a1','#d4d3e1','#fff6dd'
brass,gold,light='#a35c2a','#ffc862','#ffefb3'
claret,wine,red,scarlet='#54162f','#8c1b35','#d83436','#ff5b3d'
hair=('#462238','#622639','#833d41','#a85143','#c16a4c')
flare,heat,core='#ff9c16','#fffdd2',(0,.4,4.86)


def crest(connect,x,y,z,r,col):
    rim=[(0,1),(.92,.63),(.84,-.19),(.6,-.62),(0,-1.08),(-.6,-.62),(-.84,-.19),(-.92,.63)]
    connect([[(x+u*r*k,y+v*r*k,z+d) for u,v in rim]
             for k,d in ((.94,-.55),(1,-.32),(1,0),(.88,.21))],col)


def flame(connect,x,y,z,r,col):
    def tongue(points):
        connect([[(x+r*(a+u*w),y+r*b,z+r*v*w*.21)
                  for u,v in ((-1,0),(-.55,1),(.55,1),(1,0),(.55,-1),(-.55,-1))]
                 for a,b,w in points],col)
    tongue([(0,-.89,.11),(-.06,-.59,.51),(.05,-.15,.64),(.11,.22,.4),
            (-.03,.52,.24),(-.22,1.03,.018)])
    tongue([(-.19,-.64,.2),(-.4,-.32,.31),(-.49,.06,.21),(-.53,.52,.02)])
    tongue([(.26,-.54,.21),(.45,-.28,.34),(.59,.04,.18),(.62,.42,.02)])


def plate(box,gem,rod,loft,diamond,connect):
    loft(ink,(0,6.3,0,12.5,9,1.8),(0,10,0,10.5,7.51,1.74),(0,16,0,12,8.3,1.8))
    loft(red,(0,4.4,4.97,1.21,.64,.27),(0,5.91,4.89,5.19,.86,.28),
         (0,11,4.17,5.74,1,.28))
    diamond(0,7,5.34,2.6,3.23,.22,gold)
    diamond(0,7,5.49,1.41,2.12,.2,wine)
    for s in (-1,1):
        for j in range(3):
            x,z=s*(4.67-.28*j),.17*j
            box(x,6.87+j*1.64,z,4.52,2.26,9.12,silver if j==2 else steel,1.06)
            box(x,5.97+j*1.64,z,4.64,.42,9.27,gold if not j else shadow,1.09)
    box(0,10.45,0,12.22,1.43,9.83,claret,1.91)
    box(0,10.47,5.01,3.3,1.76,.54,brass,.2)
    box(0,10.47,5.31,2.51,1.29,.34,gold,.2)
    loft(silver,(0,10.38,0,8.71,9.45,1.74),(0,12.56,0,13.4,10.2,2.17),
         (0,15.89,0,13.18,9.33,2.06),(0,17.12,0,10.65,7.91,2.11))
    for s in (-1,1):
        rod((0,10.48,5.14),(s*5.78,12.46,4.55),.48,gold)
        rod((0,10.99,5.26),(s*5.57,12.92,4.64),.38,ivory)
    box(0,16.54,.13,13.74,2.8,10.45,wine,2.13)
    box(0,17.36,0,13.81,1.84,10.74,red,2.27)
    crest(connect,0,14.39,5.51,2.64,gold)
    crest(connect,0,14.39,5.84,2.19,wine)
    flame(connect,0,14.39,6.25,1.64,flare)
    flame(connect,0,13.99,6.59,.82,heat)


def pauldrons(s,x,box,diamond,loft,gem):
    loft(silver,(x,13.45,.19,6.7,6.9,1.35),(x,15.72,0,6.37,6.68,1.43),
         (x-.4*s,17.26,-.15,4.82,5.16,1.24),(x-.66*s,17.81,-.13,2.66,3.66,.83))
    box(x,13.36,.22,6.78,.66,7.03,gold,1.42)
    box(x,12.91,.22,6.34,.31,6.77,shadow,1.35)
    diamond(x,15.23,3.68,3.34,3.22,.51,brass)
    diamond(x,15.32,3.96,2.61,2.53,.21,gold)
    gem(x,15.26,4.13,1.28,1.28,.24,red)


def shield(grip,rod,box,gem,connect):
    # Palm at local zero, boss faces game +Z. Gilded ribs frame the light.
    for s in (-1,1):
        rod((0,0,0),(0,2.51*s,0),1.11,claret)
        rod((0,2.51*s,0),(0,2.51*s,2.76),.93,brass)
    x,y,z=grip
    for r,d,c in [(6.98,2.62,shadow),(6.91,3.07,brass),(6.71,3.35,gold),
                  (5.98,3.58,ink),(5.63,3.83,wine),(4.91,4.08,red)]:
        crest(connect,x,y,z+d,r,c)
    for s in (-1,1):
        for u,v in ((5.05,3.41),(4.55,-1.32),(2.86,-3.82)):
            gem(u*s,v,4.03,.68,.68,.4,light)
        rod((s*3.88,-2.59,4.13),(0,-5.87,4.13),.32,light)
    flame(connect,x,y+.45,z+4.51,3.67,flare)
    flame(connect,x,y-.27,z+5.13,2.13,heat)
    gem(0,5.68,3.78,1.35,1.32,.48,light)


def fringe(loft,gem):
    for s in (-1,1):
        gem(8.37*s,24.72,4.2,3.64,7.42,5.56,hair[1])
        loft(hair[2],(6.91*s,21.53,6.38,.32,.47,.12),(7.71*s,24.66,6.58,2.69,2.62,.51),
             (7.45*s,28.12,5.63,4.83,4.61,1.28))
    for x,w,h,lean in [(-5.8,4.5,24.69,-1.51),(5.68,4.32,24.61,1.66),
                       (-3.3,4.06,25.84,1.87),(3.46,4.7,25.64,-.62),(.21,5.15,24.1,.72)]:
        z=7.52-abs(x)*.048
        loft(hair[2] if x<0 else hair[1],(x+lean,h,z,.34,.41,.11),
             (x+.34*lean,26.84,z,w*.71,2.56,.61),(x,29.84,z-.29,w,3.35,.8))


def helmet(box,gem,loft,rod,diamond,connect):
    loft(steel,(0,20.14,-4.15,18.75,11.05,3),(0,26.4,-3.71,22.92,13.54,3.45),
         (0,30.5,-2.62,21.46,14.31,3.8))
    loft(silver,(0,27.88,-.29,23.35,19.81,3.58),(0,30.87,-.51,22.09,19.22,3.89),
         (0,33.76,-.33,17.08,15.54,3.88),(0,35.25,-.32,9.14,9.32,2.13))
    for s in (-1,1):
        loft(steel,(s*9.12,18.45,2.48,3.45,6.41,1.09),(s*9.86,23.28,2.2,3.53,7.59,1.16),
             (s*9.68,27.71,1.47,3.88,10.86,1.32))
        rod((s*7.93,18.49,5.26),(s*8.78,22.57,5.86),.59,gold)
        rod((s*8.78,22.57,5.86),(s*11,26.7,5.29),.59,gold)
        rod((s*7.93,18.49,5.26),(s*10.82,18.49,5.26),.59,gold)
        gem(s*11.14,26.92,3.62,3.22,4.97,4.73,brass)
        gem(s*11.31,27.14,4.44,3.3,4.16,4.18,gold)
        gem(s*11.61,27.25,5.48,2.18,2.65,2.14,light)
        # A chevron visor with recessed bars. Each slot follows the brow.
        def pos(t,y,d=0):
            return (s*t,28.71-.34*t+y,11.21-.025*t*t-max(0,t-11)*2.8+d)
        for bottom,top,offset,color in [(-.49,4.62,0,shadow),(-.27,4.44,.21,gold),(.19,3.99,.42,silver)]:
            connect([[pos(t,bottom,offset-2.37),pos(t,bottom,offset),pos(t,top,offset),
                      pos(t,top,offset-2.37)] for t in (0,3,6,9,11,12.19)],color)
        for u in (1.85,4.42,6.94,9.28):
            rod(pos(u,.95,.58),pos(u,3.27,.58),1.05,shadow)
            rod(pos(u,.95,.97),pos(u,3.27,.97),.62,ink)
    diamond(0,30.93,11.83,1.61,4.83,.59,gold)
    diamond(0,30.97,12.25,.9,2.23,.32,red)
    gem(0,34.98,-.38,5.22,3.35,6.12,shadow)
    box(0,35.98,-.38,4.77,.87,5.4,gold,1.17)


def plume(connect,weights):
    # Each cross section is assigned to a single hinge to keep the facets crisp.
    for off,h,w,c in [(0,0,1,wine),(-1.36,.17,.74,red),(1.22,.41,.73,scarlet),(-.59,1.31,.54,'#ff7950')]:
        path=[(0,34.84,0,1.29),(0,37.65,-.33,2.05),(.83,39.34,-2.14,2.61),
              (2.62,40.46,-5.12,2.63),(4.64,39.67,-8.41,2.22),(5.83,37.14,-11.46,1.57),
              (6.83,36.61,-14.24,.87),(7.83,37.71,-16,.06)]
        connect([[(x+off+r*w*cos(i*tau/8),y+h+r*w*sin(i*tau/8),z+r*w*sin(i*tau/8)*.37)
                  for i in range(8)] for x,y,z,r in path],c)
        a,b,_=weights.pop()
        weights.extend([(a,a+32,'plume'),(a+32,b,'plume_tip')])

def face(m,box,gem,rod,diamond):
    for s in (-1,1):
        x=3.72*s
        closed=m in ('blink','sleep','happy','hurt','vow') or m=='wink' and s<0
        tilt=.87 if m in ('focused','brave','guard','hurt') else -.57 if m in ('shy','sad','blush') else .3
        rod((x-1.49*s,25.56-tilt*.48,7.63),(x+1.46*s,25.56+tilt*.48,7.64),.49,hair[0])
        if closed:
            for k in (-1,1):
                rod((x,22.94+(.72 if m in ('happy','wink','hurt') else -.36),7.61),
                    (x+k*1.61,22.94,7.6),.5,ink)
        else:
            y=22.88
            squint=.81 if m in ('guard','focused') else 1
            gem(x,y,7.4,4.16,4.48*squint,.51,'#fffcef')
            x-=s*.27
            gem(x,y,7.66,3.48,4.25*squint,.44,hair[0])
            gem(x,y-.14,7.89,3.01,3.66*squint,.38,'#a84a21')
            gem(x,y-.88,8.12,2.5,1.69*squint,.22,gold)
            gem(x,y+.12,8.2,1.61,2.63*squint,.18,'#5a2622')
            if m in ('guard','excited'):
                diamond(x,y,8.41,1.97,2.84,.21,heat)
            else:
                gem(x-.64,y+.8,8.37,1.15,1.19,.25,'#fffdfa')
                gem(x+.68,y-.84,8.36,.59,.6,.19,light)
            rod((x-1.76*s,y+1.74*squint-.25*tilt,7.97),
                (x+1.58*s,y+1.74*squint+.27*tilt,7.97),.46,ink)
        blush=m in ('shy','blush','wink')
        gem(s*5.24,20.88,7.43,2.65 if blush else 1.81,1.43 if blush else .73,.33,'#fa8073' if blush else '#ffa287')
        if blush:
            for j in (-.74,0,.74):
                rod((s*5.24+j-.18,20.59,7.69),(s*5.24+j+.18,21.23,7.69),.17,'#ffdfbd')
    if m in ('talk','brave','happy','excited','wink'):
        w=1.65 if m=='talk' else 3.36
        gem(0,20.68,7.48,w,1.82,.43,'#7b253c')
        gem(0,20.29,7.76,w*.73,.79,.24,'#ff8881')
        if m!='talk':box(0,21.19,7.78,w*.74,.4,.16,ivory)
    elif m=='blush':
        for i in range(4):
            rod((i*.58-1.16,20.52+.25*(i%2),7.62),(i*.58-.58,20.77-.25*(i%2),7.62),.26,hair[0])
    else:
        h=-.33 if m in ('hurt','sad') else .05 if m in ('guard','focused','sleep','vow') else .36
        for s in (-1,1):
            rod((0,20.43,7.57),(s*1.11,20.43+h+(.25*s if m=='smirk' else 0),7.57),.29,hair[0])


def salute_arm(angles,amount):
    # Aim the glove at the breastplate in spine space while keeping the elbow out.
    upper=Vector((.06,-.62,-3.52))
    lower=Vector((1.01,-1.88,-2.68))
    reach=Vector((3.05,-5.2,14.46))-Vector((6.76,0,16))
    axis=reach.normalized()
    bend=Vector((.64,-.35,-.92))
    bend=(bend-axis*axis.dot(bend)).normalized()
    length=(reach.length_squared+upper.length_squared-lower.length_squared)/(2*reach.length)
    elbow=axis*length+bend*(upper.length_squared-length**2)**.5
    shoulder=upper.rotation_difference(elbow)
    forearm=shoulder.inverted()@lower.rotation_difference(reach-elbow)
    for name,target in [('upper_arm.L',shoulder),('forearm.L',forearm)]:
        initial=Euler(angles[name]).to_quaternion()
        angles[name]=tuple(initial.slerp(target,amount).to_euler())


def pose(key,t):
    def pulse(a,b,c):
        x=max(0,min(1,(t-a)/(b-a),(c-t)/(c-b)))
        return x*x*(3-2*x)
    phase=t*tau
    walk=key=='walk'
    step=cos(phase) if walk else 0
    wave=sin(phase) if walk or key=='idle' else 0
    delayed=sin(phase-.85) if walk or key=='idle' else 0
    salute=pulse(0,.38,1) if key=='salute' else 0
    bow=pulse(.2,.56,.91) if key=='salute' else 0
    shy=pulse(0,.39,1) if key=='blush' else 0
    dash=pulse(0,.29,1) if key=='dash' else 0
    block=min(1,pulse(0,.5,1)*3.5) if key=='guard' else 0
    brace=pulse(.01,.14,.31) if key=='guard' else 0
    attack=key in ('bash','sweep')
    wind=pulse(0,.18,.44) if attack else 0
    bash=pulse(.14,.39,1) if key=='bash' else 0
    sweep=pulse(.15,.49,1) if key=='sweep' else 0
    force=bash+sweep
    sway=.08*step+.04*wave-.22*wind+.59*bash-.23*sweep-.18*salute+.31*shy+.28*block
    drop=-.26+.13*wave-.74*wind-.51*block-.61*brace-.65*dash-.49*bow-.27*shy
    angles={}
    if walk:drop,angles=walk_pose(t)
    else:
        for s,side in ((-1,'.R'),(1,'.L')):
            angles.update(stance(5.85+drop,s*(.87*block+.68*force+.9*dash),0,0,side))
    angles.update({
        'spine':(.034+.29*dash+.16*block+.22*bow+.18*force,.025*wave+.071*step+.13*shy,sway),
        'head':(-.081+.06*wave-.17*dash-.09*block+.22*bow+.19*shy-.16*force,
                -.07*step+.22*shy+.056*wave,-.74*sway-.25*shy),
        'upper_arm.R':(-.15+.135*step-.54*block-.52*dash-.69*bash-.35*sweep+.2*wind-.19*shy,
                       .26-.39*block+.21*wind+.36*sweep-.1*bash,.07+.19*block+.15*bash),
        'forearm.R':(-.08+.049*wave-.19*block-.24*shy-.21*dash-.25*force,0,.21*block),
        'hand.R':(0,0,0),
        'upper_arm.L':(-.15-.55*step-.41*salute+.58*dash-.44*block+.39*bash-1.1*sweep-.98*shy,
                       -.2+.57*salute-.3*wind-.56*bash+.32*block-.5*shy-.36*sweep,-.28*salute),
        'forearm.L':(-.27+.18*step-.72*salute-.61*block-.48*shy-.34*wind,-.46*shy,.92*salute+.68*block+.27*sweep),
        'hand.L':(0,0,0),
        'cape':(.12+.055*wave+.31*walk+.74*dash+.41*force+.18*block,0,.09*step-.14*sway),
        'cape_mid':(.07+.074*delayed+.16*walk+.27*dash+.23*force,.05*wave,0),
        'cape_tip':(.04+.11*delayed+.14*walk+.22*dash,.07*wave,.1*step),
        'plume':(.057*wave+.12*step+.19*dash-.15*wind+.16*force,.09*shy,.11*wave-.32*sway),
        'plume_tip':(.14*delayed+.11*step+.23*force+.16*block,.12*wave,.12*delayed-.34*sway)
    })
    if salute:salute_arm(angles,salute)
    hanging(angles,(-.075+.053*wave-.19*wind+.11*block,.074+.1*step-.24*wind+.37*sweep,
                    -.36+.075*step+.36*block+.26*bash-.49*wind+.51*sweep))
    return drop,angles


sequence=[(1,'brave'),(11,'blink'),(14,'calm'),(25,'vow'),(34,'smirk'),(45,'focused'),
          (63,'blink'),(67,'focused'),(76,'brave'),(85,'wink'),(95,'brave'),(104,'focused'),
          (115,'guard'),(150,'blink'),(153,'guard'),(172,'focused'),(181,'brave'),
          (195,'shy'),(201,'blush'),(220,'happy'),(230,'calm'),(237,'brave'),(241,'brave')]
timeline=[(1,'idle',16,'Giữ lửa'),(17,'salute',24,'Đặt tay lên tim'),(41,'walk',24,'Tuần tra'),
          (65,'bash',16,'Đẩy khiên'),(81,'sweep',16,'Vung tay gọi đóm'),(97,'guard',72,'Q • Khiên Đom Đóm'),
          (169,'dash',20,'Lướt'),(189,'blush',40,'Ngượng'),(229,'idle',12,'Gác đêm')]


def showcase(scene,rig):
    rig.animation_data.action=None
    clips={}
    for key,n in dict(idle=48,walk=24,salute=32,bash=16,sweep=16,guard=48,dash=18,blush=36).items():
        clips[key]=pack_clip([pose(key,j/n) for j in range(n+int(key not in ('idle','walk')))])
    for start,key,n,label in timeline:
        scene.timeline_markers.new(label,frame=start)
        for j in range(n):
            t=((start+j-1)/48 if key=='idle' else j/n)
            insert_pose(rig,start+j,pose(key,t))
    insert_pose(rig,241,pose('idle',0))
    rig.animation_data.action.name='Hiệp Sĩ • Tuyên thệ và giữ lửa'
    scene.frame_end=240
    scene.frame_set(1)
    return clips

def studio(scene,studio,material,rig):
    import bpy
    def shape(name,coords,faces,col,parent=None):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(coords,[],faces)
        mesh.materials.append(material(col))
        ob=bpy.data.objects.new(name,mesh)
        studio.objects.link(ob)
        ob.parent=parent
        return ob
    def spark(parent,col):
        return shape('Đốm sáng',[(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1),(0,0,-1)],
                     [(i,(i+1)%4,4) for i in range(4)]+[((i+1)%4,i,5) for i in range(4)],col,parent)
    def ribbon(parent,points,width,col):
        verts=[];faces=[]
        for j,(x,y,z) in enumerate(points):
            d=width*(.02+.98*(j/(len(points)-1))**1.45)
            verts.extend([(x,y,z+d),(x,y,z-d)])
            if j:faces.append((2*j-2,2*j-1,2*j+1,2*j))
        return shape('Dải lửa',verts,faces,col,parent)

    def panel(fly):
        # Gold rim with curled wing tips. The living light sits at its centre.
        rim=[(0,5.8),(2.4,4.7),(5.6,4.3),(5.2,.3),(4.3,-2.3),(2.6,-4.3),
             (0,-6.1),(-2.6,-4.3),(-4.3,-2.3),(-5.2,.3),(-5.6,4.3),(-2.4,4.7)]
        verts=[];faces=[]
        for scale in (1,.932):
            verts.extend((x*scale,x*x*.02,z*scale) for x,z in rim)
        for j in range(12):
            k=(j+1)%12
            faces.append((j,k,k+12,j+12))
        sigil=shape('Khiên Nhật Viêm',verts,faces,flare,fly)
        for s in (-1,1):
            ribbon(sigil,[(s*8.2,.65,6.7),(s*6.8,.48,4.5),(s*5.5,.35,3.2),(s*3.6,.25,2.8)],.42,heat)
            ribbon(sigil,[(s*4.6,.35,1.2),(s*3.6,.25,-1.7),(s*2.3,.16,-3.1),(0,.12,-4.7)],.38,scarlet)
        point=spark(sigil,heat)
        point.location.z=5.8
        point.scale=(.62,.42,1.1)
        for j,col in enumerate((flare,heat)):
            path=[]
            for k in range(20):
                a=.95*(1-k/19)
                path.append((-20.6*sin(a),20.6*(1-cos(a)),-7.6+.76*cos(6*a+j*pi)))
            ribbon(sigil,path,.26 if j==0 else .14,col)
        return sigil

    flies=[]
    for i in range(6):
        fly=bpy.data.objects.new('Đóm hổ phách',None)
        studio.objects.link(fly)
        bug=bpy.data.objects.new('Đóm • cánh phượng',None)
        studio.objects.link(bug)
        bug.parent=fly
        shell=spark(bug,red)
        shell.scale=(1.02,.81,1.46)
        cap=spark(bug,brass)
        cap.location.z=.86
        cap.scale=(.81,.66,.75)
        for s in (-1,1):
            bulb=spark(bug,heat)
            bulb.location=(0,.53*s,-.48)
            bulb.scale=(.78,.56,1.12)
            for j,col in enumerate((flare,heat)):
                wing=shape('Cánh phượng',[(0,0,0),(1.08,-.14,.7),(3.38,0,.97),
                    (2.2,0,-.06),(1.36,0,-.34),(1.6,.33,.25)],
                    [(k,(k+1)%5,5) for k in range(5)],col,bug)
                wing.location=(s*.46,0,.22-.54*j)
                wing.scale=(s*(1-.31*j),1,1-.4*j)
                for f in range(1,242,2):
                    wing.rotation_euler.y=-s*(.44-.72*j+.52*sin((f-1)*tau/8+i-.6*j))
                    wing.keyframe_insert(data_path='rotation_euler',frame=f)
        flies.append((fly,panel(fly),bug))
    for f in range(1,242):
        origin=None
        if 65<=f<97:
            scene.frame_set(f)
            joint=rig.pose.bones['lantern']
            origin=joint.matrix@joint.bone.matrix_local.inverted()@(joint.bone.head_local+Vector((0,-core[2],core[1])))
        for i,(fly,sigil,bug) in enumerate(flies):
            t=max(0,min(1,(f-97-i%3*2)/13,(169-f)/10))
            u=1-(1-t)**3
            bug.rotation_euler.z=-tau*((f-1)/120+i/6)-pi/2+.25*sin(f*.14+i)
            bug.keyframe_insert(data_path='rotation_euler',frame=f)
            bug.scale=(1-.22*u,)*3
            bug.keyframe_insert(data_path='scale',frame=f)
            a=tau*((f-1)/120+i/6)
            r=18+.94*sin(3*a)*(1-u)+2.6*u
            pos=Vector((r*cos(a),r*sin(a)*(.48+.52*u),9+sin(2*a)*(3-2*u)+3*u))
            if origin is not None:
                age=f-(68+16*(i//3)+3*(i%3))
                if -3<=age<11:
                    shot=origin+Vector(((i%3-1)*max(0,age)*.78,-max(0,age)*2.81,max(0,age)*.56))
                    pos=pos.lerp(shot,min(1,(age+3)/3,(11-age)/4))
            fly.location=pos
            fly.rotation_euler.z=a+pi/2
            fly.keyframe_insert(data_path='location',frame=f)
            fly.keyframe_insert(data_path='rotation_euler',frame=f)
            sigil.scale=(u,u,u*(1+.19*sin(t*pi)))
            sigil.keyframe_insert(data_path='scale',frame=f)
    light_source=bpy.data.lights['Đèn']
    light_source.animation_data_clear()
    for f,v in [(1,390),(65,350),(71,2500),(80,490),(86,2400),(96,430),(104,540),(114,3800),(123,1150),
                (144,1650),(169,450),(176,1800),(189,510),(241,390)]:
        light_source.energy=v
        light_source.keyframe_insert(data_path='energy',frame=f)
    scene.frame_set(1)

