"""Kỹ Sư Cơ Giáp. Build with keeper.py -- <output> --kysu --render."""
from math import sin, cos, tau, pi
from keeper_actions import stance, insert_pose, pack_clip
from keeper_walk import walk_pose

navy,denim,blue='#18253f','#28568b','#358cc1'
cream,hide,brass,light,copper='#fff0ca','#623643','#ffb53d','#ffec96','#bc5427'
aqua,ice,deep='#13dbde','#83ffff','#075874'
hair=('#652735','#953f34','#c9673d','#ed8c52','#ffbd77')


def dial(connect,x,y,z,r,d,c,n=12):
    connect([[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z+k*d*.5) for i in range(n)] for k in (-1,1)],c)


pine,teal,mint='#103b42','#16766f','#4fbe9e'
apron,clay,amber='#663136','#9e4430','#de753a'
sole,coal='#321d2b','#202333'
grip_x=5.86
depth=8.18
level=12.06


def arm_rest(s):
    return (s*8.15,-2.35,12.15),(s*6.62,-6.4,11.66),(s*grip_x,-depth,level)


def controller_rig(bone):
    grip=arm_rest(-1)[2]
    bone('lantern',grip,(grip_x,-depth,level),'hand.R',True)
    for s,side in ((-1,'.R'),(1,'.L')):
        bone('stick'+side,(s*4.12,-depth,level+1.22),(s*4.12,-depth,level+2.71),'lantern')
    for i in range(7):
        x=(i-3)*.95
        bone('link'+str(i),(x,-depth-2,level-.81),(x,-depth-2.42,level-.81),'lantern')


def gear(x,y,z,r,connect,rod):
    for i in range(8):
        a=i*tau/8
        rod((x+.65*r*cos(a),y+.65*r*sin(a),z),(x+1.09*r*cos(a),y+1.09*r*sin(a),z),.4*r,brass)
    for dz,scale,col in [(0,.89,brass),(.18,.57,hide),(.32,.36,ice)]:
        dial(connect,x,y,z+dz,r*scale,r*.35,col)


def boot(x,box,gem,rod):
    box(x,6.3,0,4.2,4.63,4.24,pine,.77)
    box(x,4.05,0,4.6,3.38,4.61,apron,.84)
    box(x,5.18,0,4.9,.99,5,amber,.84)
    box(x,1.62,.5,4.93,2.82,6.59,hide,1.06)
    box(x,.44,.73,5.12,.88,6.94,sole,.91)
    box(x,1.86,2.66,4.94,1.84,3.22,copper,.93)
    box(x,2.49,3.11,4.32,.42,2.19,brass,.72)
    for d in (-1,1):
        rod((x+d*1.63,4.69,2.4),(x-d*1.63,3.06,2.4),.49,amber)
        gem(x+d*1.21,1.69,4.28,.46,.48,.2,light)


def smith(box,gem,rod,loft,connect):
    # Split forge apron with turned leather edges and a bellows backpack.
    loft(pine,(0,5.77,0,14.5,10.16,2.46),(0,10,0,11.89,8.1,2),(0,16.8,0,12.85,8.6,2.3))
    box(0,6.14,0,14.71,.68,10.33,teal,2.4)
    box(0,6.63,0,14.42,.26,10.32,light,2.37)
    for s in (-1,1):
        loft(clay,(2.34*s,4.91,5,3.96,1.38,.4),(2.48*s,6.38,4.91,4.75,1.6,.51),
             (2.02*s,10.17,4.25,4.04,1.33,.46),(1.65*s,16.7,3.83,3.3,1.62,.47))
        rod((s*4.36,5.43,5.61),(s*3.88,9.15,5.08),.34,amber)
        for j in range(3):
            box(s*(1.22+.91*j),5.64,5.76,.51,.22,.15,light)
        rod((s*3.91,17.33,3.81),(s*2.32,12.52,4.75),1.52,apron)
        gem(s*3.21,15.38,4.67,1.23,1.25,.65,brass)
    box(0,9.15,0,13.91,1.92,10.54,sole,2.25)
    gear(0,8.89,5.83,1.53,connect,rod)
    for s in (-1,1):
        box(s*6.28,8.25,1.92,3.83,4.56,4.83,apron,.74)
        box(s*6.28,9.32,2.31,3.94,1.62,4.76,amber,.67)
        box(s*6.28,8.71,4.68,.85,1.82,.47,brass)
        for j in range(2):
            x=s*(6.68+j*1.24)
            rod((x,8.93,1.12),(x+s*(1+j*.32),12.4-j*.37,1.12),.75,coal)
            gem(x+s*(1+j*.32),12.4-j*.37,1.12,1.37,1.44,1.4,brass if j else copper)
    box(0,16.63,.27,13.21,2.22,9.91,cream,2.15)
    gear(0,16.15,5.55,1.19,connect,rod)
    box(0,12.89,-5.16,10.91,8.4,4.03,apron,1.27)
    for j in range(4):
        box(0,10.01+1.65*j,-6.69,9.03,.94,2.2,amber,.46)
    for s in (-1,1):
        box(3.19*s,12.8,-7.65,1.17,8.6,.81,hide,.18)
        box(3.19*s,13.07,-8.11,1.59,1.78,.26,brass)
        box(3.19*s,13.07,-8.3,.78,.89,.26,apron)


def sleeve(s,box,gem,rod,loft,weights):
    side='.R' if s<0 else '.L'
    def bind(name):
        for i,(a,b,joint) in enumerate(weights):
            if not isinstance(joint,str):weights[i]=(a,b,name+side)
    gem(s*7.5,14.52,1.2,5.88,6.02,6.16,teal)
    loft(pine,(s*8.21,11.14,2.49,4.84,4.66,1),(s*7.65,14.02,1.42,5.9,5.94,1.44))
    box(7.61*s,14.92,1.56,5.94,.53,6.24,mint,1.58)
    box(8.13*s,12.69,2.59,5.44,.49,5.1,brass,1.29)
    bind('upper_arm')
    rod((s*8.15,12.15,2.35),(s*6.62,11.66,6.4),3.72,apron)
    gem(s*7.23,11.75,5.63,4.7,4.66,3.19,clay)
    box(s*7.18,11.81,6.05,4.62,4.22,.78,brass,.35)
    bind('forearm')
    # Fists hug the side handles. The thumbs belong to the moving sticks.
    gem(s*grip_x,level,depth,3.76,3.64,3.98,hide)
    gem(s*(grip_x+.46),level,depth+.47,3.17,3.43,3.28,amber)
    box(s*(grip_x+.41),level-.08,depth+1.97,2.28,2.1,.45,clay,.2)
    box(s*(grip_x+.41),level,depth+2.22,1.04,.71,.18,brass)
    bind('hand')


def controller(box,gem,rod,connect,weights):
    # The first section starts at the right grip for the shared rig check.
    rod((-grip_x,level,depth),(grip_x,level,depth),1.72,coal)
    box(0,level,depth,10.94,4.42,4.31,coal,.83)
    box(0,level,depth+.16,10.27,4.06,4.4,brass,.74)
    box(0,level,depth+.61,9.28,3.49,4,pine,.37)
    box(0,level,depth+2.62,7.97,2.91,.38,navy,.14)
    # A firefly on the transmitter, two turquoise radio antennas.
    for s in (-1,1):
        rod((s*.4,level+.4,depth+2.94),(s*1.47,level+1.07,depth+2.97),.49,aqua)
        box(s*2.63,level+.48,depth+2.9,1.39,.21,.16,mint)
        rod((s*2.16,level+1.47,depth+1.56),(s*2.64,level+3.59,depth+1.56),.44,brass)
        gem(s*2.64,level+3.61,depth+1.56,1.03,1.19,1.04,ice)
        box(s*grip_x,level-1.72,depth,2.39,1.72,3.45,coal,.6)
    gem(0,level+.47,depth+2.91,.98,1.25,.48,light)
    for s,side in ((-1,'.R'),(1,'.L')):
        start=len(weights)
        rod((s*4.12,level+1.22,depth),(s*4.12,level+2.91,depth),.66,coal)
        gem(s*4.12,level+2.99,depth,1.71,1.06,1.63,'#ff6756' if s<0 else aqua)
        gem(s*4.96,level+1.91,depth+.46,2.13,1.64,1.83,amber)
        for j in range(start,len(weights)):
            a,b,_=weights[j]
            weights[j]=(a,b,'stick'+side)
    for i in range(7):
        box((i-3)*.95,level-.81,depth+2.92,.62,.62,.21,ice)
        a,b,_=weights[-1]
        weights[-1]=(a,b,'link'+str(i))


def clan(box,gem,rod,loft,connect):
    for s in (-1,1):
        loft('#ffceaa',(s*10.12,19.93,1.51,1.76,2.29,.51),(s*11.13,21.65,1.8,5.47,3.14,.92),
             (s*12.38,23.53,1.91,5.52,2.87,.9),(s*15.62,25.78,1.62,.26,.33,.09))
        loft('#db7461',(s*11.49,21.75,3.34,.65,.36,.14),(s*12.49,23.23,3.34,2.95,.36,.12),
             (s*14.72,24.94,2.27,.29,.28,.08))
        gear(s*11.5,20.9,3.52,1.36,connect,rod)
        gem(s*11.48,19.23,3.63,.96,1.58,1.11,aqua)
        # Twin plaits tucked through the forged cuffs.
        for i in range(4):
            gem(s*(8.34+.41*(-1)**i),21.5-i*1.46,5.61,2.66,2.91,2.43,hair[2+i%2])
        box(s*8.63,16.17,5.81,2.32,1.1,2.28,brass,.43)
        gem(s*8.69,14.99,5.73,2.27,2.15,2.07,hair[1])
        gear(s*13.22,30.12,1.61,2.16,connect,rod)


def twin_buns(gem,rod,loft):
    dark,mid,rust,sun,shine=hair
    for s in (-1,1):
        gem(s*9.76,29.63,-3.57,5.3,6.6,6.1,hide)
        gem(s*10.46,29.92,-3.65,5.55,6.99,6.88,brass)
        gem(s*12.72,30.41,-3.95,9.16,9.6,9.22,mid)
        for j in range(3):
            x=s*(10.91+1.94*j)
            gem(x,30.87-.46*j,-3.17,4.7,9.54-.66*j,9.54-.69*j,rust if j!=1 else sun)
            rod((x-.48*s,33.85-j*.55,.18),(x+.62*s,32.8-j*.55,1.05),.6,shine)
        loft(sun,(s*10.79,32,-2.44,2.7,3,1),(s*9.15,34,-2,1.7,1.7,.61),
             (s*9.45,36.26,-1.83,.21,.21,.06))
        gem(s*9.02,23.55,2.3,4.03,10.34,8.44,mid)
        loft(rust,(s*7.04,19.18,5.21,.51,.66,.2),(s*8.5,22.66,5.84,3.11,3,.63),
             (s*8.05,27.31,5.14,4.73,4.7,1.1),(s*6.59,30.4,3.86,5.88,5.6,1.25))
        loft(sun,(s*11.64,23.63,4.23,.4,.5,.13),(s*9.23,24.5,5.45,3.1,2.44,.55),
             (s*8.54,27.63,4.99,3.3,3,.62))
        for i in (0,1):
            gem(s*(3.5+i*3.25),28.2,5.87,6.1,4.2,5.1,rust)
    for x,w,h,dx,c in [(-6,5.1,24.77,-1.23,sun),(6,5.2,25.1,1.15,rust),
                        (-3.2,4.67,25.32,-1.09,rust),(3.22,4.85,25.52,1.44,sun),(0,5.31,24.35,1.4,sun)]:
        z=7.8-abs(x)*.084
        loft(c,(x+dx,h,z,.33,.42,.11),(x+dx*.4,26.79,z,w*.74,2.06,.6),
             (x,29.59,z-.84,w,3.83,.81),(x*.68,31.44,4.28,w,3.26,.8))


def lenses(box,gem,rod,connect):
    box(0,30.46,0,21.01,2.4,16.24,hide,3.65)
    box(0,30.55,9.09,3.9,1.08,1.26,brass,.34)
    for s in (-1,1):
        x=4.85*s
        for z,r,d,c in [(7.85,4.53,2.5,hide),(9.19,4.38,1.04,brass),(9.8,3.51,.27,navy),
                        (10.02,3.12,.24,deep),(10.19,2.75,.17,aqua)]:
            dial(connect,x,30.48,z,r,d,c,16)
        for j in range(6):
            a=tau*j/6
            box(x+3.91*cos(a),30.48+3.91*sin(a),9.76,.42,.42,.19,light)
        rod((x-2,30.65,10.37),(x-.44,32.22,10.37),.68,cream)
        rod((x+.64,28.72,10.36),(x+1.96,30.15,10.36),.33,ice)


def face(m,box,gem,rod,diamond,star):
    ink='#3a1a31'
    surprise=m in ('wonder','curious','oops','excited')
    look=-.63 if m=='left' else .63 if m=='right' else 0
    for s in (-1,1):
        x=s*3.81
        closed=m in ('blink','sleep','hurt','happy','beat','glee') or m=='wink' and s<0
        if closed:
            slope=-.54 if m in ('sleep','blink') else .78
            for k in (-1,1):
                rod((x,22.76+slope,7.63),(x+k*1.73,22.76,7.63),.53,ink)
        else:
            gem(x,22.95,7.32,4.09,4.48,.54,'#fffdfa')
            x+=look
            gem(x,23.04,7.61,3.48,4.23,.39,ink)
            gem(x,22.84,7.83,2.97,3.68,.33,deep)
            gem(x,22.01,8.03,2.61,1.89,.26,aqua)
            gem(x,23.17,8.13,1.71,2.42,.21,navy)
            if m in ('excited','overdrive','wonder'):
                star(x,22.99,8.43,1.43,ice if m=='overdrive' else light)
            else:
                gem(x-.62,23.91,8.36,1.08,1.08,.27,'#fffdfa')
                diamond(x+.69,22.02,8.38,.62,.75,.19,ice)
            x-=look
            y=24.78+(.33 if surprise else 0)
            if m not in ('oops','wonder'):
                rod((x-1.52*s,y,7.87),(x+1.6*s,y+.13,7.87),.48,ink)
            rod((x+1.45*s,y,7.85),(x+2.24*s,y+.51,7.76),.42,ink)
        tilt=.65 if m in ('focused','overdrive','smirk') else -.51 if m in ('hurt','sad','oops') else .1
        y=25.61+(.64 if surprise else 0)+(.38*s if m in ('curious','wink') else 0)
        rod((x-1.25*s,y-tilt*.5,7.53),(x+1.28*s,y+tilt*.5,7.53),.32,hair[0])
        for dx,dy in ((0,0),(.45,.26),(.87,-.06)):
            box(s*(2.02+dx),21.36+dy,7.55,.21,.21,.15,'#c26b42')
        gem(s*5.41,20.79,7.36,2.1,1.32 if m=='shy' else .89,.38,'#ff9282')
        for j in (0,.57):
            rod((s*(5.4+j),21.04,7.61),(s*(5.08+j),20.65,7.61),.14,'#ffdec1')
    if m in ('curious','oops'):
        gem(0,20.92,7.61,1.56 if m=='oops' else 1.01,1.72 if m=='oops' else 1.16,.36,'#862440')
        gem(0,20.61,7.82,.72,.48,.23,'#ff8f82')
    elif m in ('talk','excited','happy','wink','grin','overdrive','wonder','glee'):
        w=1.45 if m=='talk' else 3.86 if m in ('glee','wonder') else 3.12
        gem(0,20.73,7.46,w,1.78,.38,'#792c3d')
        gem(0,20.29,7.68,w*.69,.75,.21,'#ff9087')
        if m!='talk':box(0,21.21,7.71,w*.72,.44,.19,cream)
    else:
        for k in (-1,1):
            rod((0,20.55,7.45),(k*1.05,20.55+(-.36 if m in ('hurt','sad') else .08 if m in ('focused','sleep') else .35),7.47),.31,ink)

def armor(box,gem,rod,loft,connect,weights):
    start=0
    def bind(name):
        nonlocal start
        for j in range(start,len(weights)):
            a,b,_=weights[j]
            weights[j]=(a,b,name)
        start=len(weights)
    # Open cockpit, ceramic breastplate and a flywheel with a lit core.
    box(0,11.53,0,18.76,9.12,10.28,navy,2.1)
    loft(brass,(0,6.49,.18,13.4,10.6,1.62),(0,9.11,.35,20.05,12.05,2.92),
         (0,14.7,-.62,18.54,11.3,2.81))
    box(0,15.14,0,15.4,1.82,10.82,pine,2.47)
    box(0,16.1,.2,15.93,.57,10.96,aqua,2.54)
    gear(0,7.69,6.74,2.24,connect,rod)
    box(0,12,-6.95,13.72,8.62,3.21,denim,1)
    for j in (0,1,2):box(0,10.13+j*1.79,-8.64,8-j*1.71,.87,.52,aqua)
    for s in (-1,1):
        gem(s*10.27,14,0,7.4,8.21,9.91,denim)
        box(9.4*s,12,-5.32,4.36,10.1,5.43,copper,1)
    bind('spine')
    for s,side in ((-1,'.R'),(1,'.L')):
        x=13*s
        box(s*2.62,1.96,.97,5.14,3.47,7.49,denim,.93)
        box(s*2.62,1.38,4.71,4.53,.72,.55,brass)
        box(s*2.62,2.76,4.74,2.44,.49,.32,ice)
        bind('foot'+side)
        rod((8*s,13,-5),(12*s,21,-6),4.15,navy)
        for j in range(3):
            rod(((9.2+j*.81)*s,16+j*1.91,-5),((13.4+j*.81)*s,20+j*1.99,-6),2.36,brass)
            rod(((10+j*.81)*s,16.56+j*1.91,-3.83),((13+j*.81)*s,19.34+j*1.99,-4.63),.69,ice)
        bind('vent'+side)
        gem(x,14.41,0,9,8.87,11.48,brass)
        box(x,15.51,.08,9.23,2.66,11.65,cream,1.8)
        box(x,15.49,5.99,4.56,1.04,.32,copper)
        rod((x,14,0),(x,9,0),5,hide)
        bind('drive'+side)
        for z,r,d,c in [(-2.47,4.55,5.9,denim),(.84,4.88,1.48,aqua),(2,5.32,1.07,navy),
                        (5.2,5.12,5.48,blue),(8,5.33,1.5,brass),(8.91,4.26,.55,navy),
                        (9.25,3.22,.44,deep),(9.61,2.51,.43,ice)]:
            dial(connect,x,9,z,r,d,c)
        for j in range(6):
            a=tau*j/6
            dx,dy=4.94*cos(a),4.94*sin(a)
            box(x+dx,9+dy,5.02,1.78,1.82,4.89,cream,.46)
            gem(x+dx*.72,9+dy*.72,9.26,.75,.75,.57,aqua)
        bind('rotor'+side)


def pose(key,t):
    def pulse(a,b,c):
        v=max(0,min(1,(t-a)/(b-a),(c-t)/(c-b)))
        return v*v*(3-2*v)
    phase=t*tau
    walk=key=='walk'
    step=cos(phase) if walk else 0
    breath=sin(phase) if key in ('idle','walk') else 0
    beat=pulse(0,.5,1) if key=='dance' else 0
    dance=sin(phase*2)*beat
    tap=pulse(.03,.31,.65) if key=='tune' else 0
    check=pulse(.32,.7,1) if key=='tune' else 0
    charging=pulse(0,.21,.49) if key=='flash' else 0
    deploy=pulse(.23,.45,.98) if key=='flash' else 0
    dash=pulse(0,.35,1) if key=='dash' else 0
    attack=key in ('lead','echo')
    sign=-1 if key=='lead' else 1
    prep=pulse(0,.21,.41) if attack else 0
    hit=pulse(.19,.43,.91) if attack else 0
    wind=sign*(.31*prep-.38*hit)
    drop=-.28+.14*breath-.58*charging-.43*hit-.51*dance*dance-.62*dash-.25*tap
    angles={}
    if walk:
        drop,angles=walk_pose(t)
    else:
        for side in ('.R','.L'):angles.update(stance(5.85+drop,0,0,0,side))
    angles.update({
        'spine':(.045+.19*dash+.21*charging-.134*deploy+.11*tap,.12*dance+.03*breath,
                 wind+.19*dance+.072*step+.18*check),
        'head':(-.09-.085*breath+.25*check-.19*deploy+.16*charging-.13*beat,
                -.29*dance-.29*check+.13*breath,-wind*.7-.45*check+.32*breath+.22*dance),
    })
    # Parallel hinge axes lock both palms to the pad even between blended clips.
    raise_pad=-.025*breath-.035*step-.108*check-.105*beat-.085*deploy+.078*dash+.048*prep-.087*hit
    for side in ('.R','.L'):
        angles['upper_arm'+side]=(raise_pad,0,0)
        angles['forearm'+side]=(-.057*tap+.051*prep-.092*hit-.056*deploy,0,0)
        angles['hand'+side]=(.065+.16*check+.025*breath+.067*hit,0,0)
    angles['lantern']=(0,0,0)
    for s,side in ((-1,'.R'),(1,'.L')):
        active=s==sign
        kick=hit if active else 0
        angles['stick'+side]=(.46*kick+.35*tap+.26*charging-.21*prep,-s*.33*kick+.31*dance+.25*check*s,0)
        swing=.085*breath+.14*step*s-.09*dance*s
        angles['drive'+side]=(swing-.29*deploy+.17*charging+.24*kick-.25*prep*active,
                                -s*(.035+.21*deploy+.12*dash),-wind*.6)
        angles['rotor'+side]=(-swing-.24*kick+.25*prep*active+.07*hit+.32*deploy,
                               s*(1.1*kick+.84*deploy+.19*breath),-wind*.4)
        angles['vent'+side]=(0,s*(.08*breath+.54*deploy+.27*dash),0)
    return drop,angles


sequence=[(1,'wonder'),(6,'curious'),(8,'left'),(12,'blink'),(14,'wonder'),(22,'glee'),(36,'wink'),(42,'happy'),
          (51,'blink'),(53,'focused'),(59,'right'),(64,'oops'),(71,'excited'),(80,'grin'),
          (88,'left'),(96,'right'),(104,'focused'),(109,'wonder'),(119,'wink'),(129,'focused'),
          (138,'smirk'),(146,'beat'),(154,'overdrive'),(171,'glee'),(185,'focused'),(201,'wink'),
          (212,'happy'),(229,'wonder'),(238,'curious'),(241,'wonder')]


def showcase(scene,rig,parts):
    rig.animation_data.action=None
    spans={'idle':48,'walk':24,'dance':48,'tune':32,'lead':12,'echo':12,'flash':36,'dash':16}
    clips={}
    for key,n in spans.items():
        clips[key]=pack_clip([pose(key,i/n) for i in range(n+int(key not in ('walk','idle')))])
    for start,key,n,label in [(1,'idle',16,'Chào xưởng'),(17,'dance',36,'Bắt nhịp'),(53,'tune',28,'Gọi bảy đóm'),
                              (81,'walk',24,'Chạy'),(105,'lead',12,'Nhịp phải'),(117,'echo',12,'Nhịp trái'),
                              (129,'dash',16,'Lướt'),(145,'flash',36,'Q • Quá tải'),(181,'lead',12,'Xả đóm'),
                              (193,'echo',12,'Đổi tay'),(205,'dance',36,'Ăn mừng')]:
        scene.timeline_markers.new(label,frame=start)
        for i in range(n):
            t=(start+i-1)/48 if key=='idle' else i/n
            insert_pose(rig,start+i,pose(key,t))
    insert_pose(rig,241,pose('idle',0))
    for name in ('armor','body'):
        obj=parts[name]
        for f,armored in [(1,False),(104,False),(105,True),(204,True),(205,False)]:
            obj.hide_render=obj.hide_viewport=(name=='armor')!=armored
            for path in ('hide_render','hide_viewport'):obj.keyframe_insert(data_path=path,frame=f)
    for i in range(7):
        lamp=rig.pose.bones['link'+str(i)]
        for start,end in ((53,80),(105,133),(181,209)):
            f=start+3*i
            for frame,dim in ((f-1,0),(f,1),(end-2,1),(end,0)):
                lamp.location.y=-.82*dim
                lamp.keyframe_insert(data_path='location',frame=frame,group=lamp.name)
    rig.animation_data.action.name='Kỹ Sư • Bắt nhịp · Cơ giáp · Quá tải'
    scene.frame_end=240
    scene.frame_set(1)
    return clips

def studio(scene,studio,material):
    import bpy
    from mathutils import Vector
    scene.name='Kỹ Sư • Nhịp xưởng máy'
    # Seven winged dynamos gather in a halo before the overload discharges.
    def shape(name,parent,xyz,scale,c):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],[],
                         [(a,b,k) if k==4 else (b,a,k) for k in (4,5) for a,b in ((0,2),(2,1),(1,3),(3,0))])
        mesh.materials.append(material(c))
        ob=bpy.data.objects.new(name,mesh)
        studio.objects.link(ob)
        ob.parent=parent
        ob.location=xyz
        ob.scale=scale
        return ob
    for j in range(7):
        fly=bpy.data.objects.new('Đóm tua-bin',None)
        studio.objects.link(fly)
        shape('Vỏ đồng',fly,(0,0,0),(1.25,.84,1.58),brass)
        shape('Lõi điện',fly,(0,-.59,0),(.84,.75,1.27),ice)
        for s in (-1,1):
            wing=shape('Cánh',fly,(s*1.05,0,.61),(1.34,.32,.54),aqua)
            for f in range(1,242,2):
                wing.rotation_euler.y=-s*(.52+.47*sin((f-1)*tau/8+j))
                wing.keyframe_insert(data_path='rotation_euler',frame=f)
        for f in range(1,242):
            a=tau*(j/7+(f-1)/120)
            u=max(0,1-abs(f-160)/16)
            r=18+u*(8 if f>=159 else -6)
            pos=Vector((r*cos(a),r*.56*sin(a),9+3*sin(2*a)+u*(12+7*sin(a))))
            # Each registered link goes dark as its matching drone takes off.
            for start,end in ((53,80),(105,133),(181,209)):
                at=start+3*j
                if at<=f<end:
                    v=min(1,(f-at)/4,(end-f)/6)
                    v=v*v*(3-2*v)
                    side=-1 if j<3 or j==6 else 1
                    if start==53:
                        target=Vector(((j-3)*6.6,3,24+16*sin(pi*j/6)))
                    else:
                        target=Vector((side*13,-10-min(f-at,9)*2.3,9+.53*(f-at)))
                    pos=pos.lerp(target,v)
            fly.location=pos
            fly.keyframe_insert(data_path='location',frame=f)
    light=bpy.data.lights['Đèn']
    for f,v in ((145,650),(154,3300),(160,12500),(168,1400),(181,650)):
        light.energy=v
        light.keyframe_insert(data_path='energy',frame=f)
    scene.frame_set(1)

