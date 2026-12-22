"""Nữ Hoàng Huyết Nguyệt. Build via keeper.py -- <out> --nguyet --render."""
from math import sin, cos, tau, pi
from keeper_actions import hanging, insert_pose, pack_clip

hair=('#35172a','#551e37','#782b46','#a04059','#d66b7e')
black,lace,wine,velvet,rose='#221630','#43203c','#6b1437','#aa2043','#df3457'
gold,brass,light,pearl='#f3b85b','#92472e','#ffe6a2','#fff2e2'
ruby,glint,fire='#f32552','#ffbbc5','#ff6681'
tip=(-17.4,5.3,1.1)


def jewel(x,y,z,r,diamond):
    for width,h,depth,c in [(1.42,1.87,0,brass),(1.25,1.61,.22,gold),(.91,1.31,.42,wine),
                             (.68,1.04,.58,ruby),(.29,.54,.7,glint)]:
        diamond(x,y,z+r*depth,width*r,h*r,.43*r,c)


def crown(part,gem,rod,diamond):
    # A hollow coronet with seven spires, a fluted gold band and inset garnets.
    def at(a,y,r=1):
        return (6.63*r*sin(a),y-.35*cos(a),.78+6.2*r*cos(a))
    n=28
    for i in range(n):
        a,b=(i-2)*tau/n,(i-1)*tau/n
        h=lambda j: (4.85 if j==2 else 3.13) if j%4==2 else 1.25 if j%2 else .91
        section=[]
        for r in (1,.92):
            for j,u in [(i,a),(i+1,b)]:
                section.extend([at(u,31.35,r),at(u,32.8,r*1.05),at(u,32.8+h(j),r*(1.04+.055*h(j)))])
        part.append(section,[[0,1,4,3],[1,2,5,4],[6,9,10,7],[7,10,11,8],
                             [2,8,11,5],[0,3,9,6]],gold)
        part.colors[-6:]=[brass,gold,brass,brass,light,brass]
        rod(at(a,32.79,1.06),at(b,32.79,1.06),.39,light)
        rod(section[2],section[5],.36,light)
        if i%4==2:
            gem(*section[2],.91,1.02,.91,light)
            u,v,w=at(a,33.22,1.1)
            if abs(u)>.2:gem(u,v,w,1.13,1.36,.98,ruby)
    jewel(0,33.74,8.19,2.28,diamond)
    diamond(0,37.92,8.76,1.46,2.63,.93,gold)
    diamond(0,37.96,9.27,.74,1.73,.23,ruby)
    # A ruby rose with a pair of jet ribbons at the temple.
    for i in range(8):
        a=tau*i/8
        gem(8.86+1.68*cos(a),27.46+1.68*sin(a),7.85,2.34,2.23,2.1,velvet if i%2 else wine)
    jewel(8.86,27.46,8.79,1.82,diamond)
    for i in (0,1):
        rod((9.76,27,6.57),(11+i*2,22+i*2,5.36),1.48,black)
        diamond(11+i*2,21.52+i*2,5.48,.94,1.73,.73,light)


def fringe(loft,gem,diamond,rod):
    # A long diagonal wave with a short return at the part.
    for side in (-1,1):
        d=side
        loft(hair[1],(d*9,17,3,1.8,3,.64),(d*9.1,21,3,4.3,7,1.38),
             (d*9.26,26.5,3.36,4.68,7.58,1.84),(d*7.68,30.3,3.31,5,5,1))
        # Spiral ringlets narrow towards the rolled end.
        layers=[]
        shine=[]
        for i in range(18):
            u=i/17
            a=3.7*pi*u-.6
            r=(1-u**3)
            x=d*(8.55+2.4*u+1.33*sin(a))
            z=5.05+1.6*cos(a)-u*3.1
            y=27.46-14.6*u+side*.64
            layers.append((x,y,z,.31+4.23*r,.41+4.16*r,.08+1.26*r))
            shine.append((x+d*.69,y+.13,z+.26+1.91*r,.21+.81*r,.24+.49*r,.12))
        loft(hair[2],*reversed(layers))
        loft(hair[4],*reversed(shine))
        diamond(d*7.45,19.96,7,1.22,2.53,.68,gold)
        diamond(d*7.45,19.96,7.5,.71,1.53,.4,ruby)
    for i in range(3):
        layers=[]
        for j in range(9):
            t=j/8
            x=4.06-(12.9-i*2.14)*t**1.46-i*1.27
            y=32.34-(6.78+i*.76)*sin(t*pi*.54)+i*.42
            z=5.07+4.08*sin(t*pi*.82)-i*.46
            r=.13+sin((t+.16)*pi/1.16)**.59
            layers.append((x,y,z,4.93*r,2.77*r,r*.75))
        loft(hair[3-i%2],*reversed(layers))
    loft(hair[3],(8.73,24.3,6.42,1,1,.31),(7.63,26.32,7.12,4,3.1,.71),
         (6.66,29.66,7.1,4.75,3.45,.92),(4.5,32.25,4.48,3.12,3.34,.91))
    for j in range(3):
        rod((2.41-1.71*j,29.16-j*.92,9.61+.53*j),(1.03-j*1.67,28.33-j*.77,10.04+.34*j),.42,hair[4])


def tresses(loft):
    # Broad waterfall of layered curls following a separate bone at the nape.
    for j in range(-3,4):
        rows=[]
        for i in range(14):
            t=i/13
            wave=t*3*pi+j*.45
            x=j*(2.36+1.88*t)+1.65*sin(wave)
            y=31-(23-abs(j)*1.65)*t
            z=-5.86-5.52*t+1.65*cos(wave)+abs(j)*1.12
            r=.06+(1-t**4)
            rows.append((x,y,z,6.86*r,6.72*r,1.83*r))
        loft(hair[1+abs(j)%3],*reversed(rows))


def bodice(box,diamond,rod,loft,gem):
    loft(black,(0,8.17,0,12.16,8.59,2.41),(0,11.8,0,9.34,7,1.71),(0,16.7,0,11.72,8.33,2))
    gem(0,16,.35,12.1,3.81,9.17,wine)
    for side in (-1,1):
        rod((0,13.02,4.72),(side*5.52,16.55,3.45),1.36,velvet)
        rod((0,12.87,5.16),(side*5.58,16.35,4.2),.36,light)
        for k in range(3):
            x=(1.45+k*1.73)*side
            diamond(x,15.63+k*.46,4.91-k*.39,2.7,2.34,1.4,black)
        rod((side*3.85,12.21,3.88),(side*2.71,9.17,4.21),.37,gold)
    box(0,10.37,0,11.35,1.39,8.96,velvet,1.56)
    box(0,10.71,0,11.43,.28,9.13,gold,1.56)
    jewel(0,14.99,5.5,1.86,diamond)
    jewel(0,10.48,4.82,1.23,diamond)
    for side in [-1,1]:
        rod((.36*side,10.58,5.04),(4.16*side,9.53,4.26),.36,light)


def train(s,part):
    # Pleated overskirt. Short in front to leave room for the seated legs.
    cols=16
    verts,faces,colors=[],[],[]
    rows=(0,.29,.6,.79,.84,.94,1)
    for t in rows:
        for j in range(cols+1):
            a=j*pi/cols
            flute=.46*cos(j*pi/2)*t
            verts.append((s*((5.46+t*4.35+flute)*sin(a)+.24*t),
                          10.32-t*(4.1+1.18*(1-cos(a))+.57*sin(4*a)**2),
                          (4.67+3.12*t+flute+1.27*sin(t*pi)*max(0,cos(a)))*cos(a)))
    n=len(verts)
    verts+=[(x*.976,y+.09,z*.968) for x,y,z in verts]
    for i in range(len(rows)-1):
        for j in range(cols):
            k=i*(cols+1)+j
            ids=[k,k+1,k+cols+2,k+cols+1]
            c=[wine,velvet,rose,velvet][j%4] if 1<j<13 else lace if j%2 else black
            if i>=3:c=[gold,black,velvet][i-3]
            if j in (1,12) and i<3:c=gold
            faces.extend([ids,[v+n for v in ids]])
            colors.extend([c,black])
            for a,b,edge in [(k,k+1,i==0),(k+cols+1,k+cols+2,i==len(rows)-2),
                             (k,k+cols+1,j==0),(k+1,k+cols+2,j==cols-1)]:
                if edge:
                    faces.append([a,b,b+n,a+n])
                    colors.append(gold)
    part.append(verts,faces,black)
    part.colors[-len(colors):]=colors


def sleeve(x,box,loft,diamond):
    loft(black,(x,13.55,.46,5.06,5.69,1.1),(x,16.4,.1,4.65,5.26,.93),
         (x,17.44,.06,3.78,4.61,1.04))
    loft(velvet,(x,14.04,.36,6.29,6.54,1.42),(x,16.14,.29,4.94,5.4,1.11))
    box(x,14.15,.39,6.34,.44,6.59,gold,1.39)
    for i in [-1,0,1]:
        diamond(x+1.51*i,15.33,3.48-abs(i)*.31,1.4,2.1,.46,rose)
    diamond(x,15.15,3.84,.91,1.42,.29,light)


def sickle(part,at,rod,gem,box):
    # One continuous shaft. Its origin is the exact centre of the right palm.
    def pole(y):return (-.27*y,y,0)
    rod((0,0,0),pole(15.8),1.18,black)
    rod((0,0,0),pole(-6.2),1.18,black)
    for h in (-6,-2.51,2.46,6,10.91,13.32,15.61):
        rod(pole(h-.31),pole(h+.31),1.53,gold)
    gem(*pole(-6.32),1.94,1.94,1.94,ruby)
    # Convex spine, recessed crimson enamel and a bright crescent edge.
    profile=[(-1.2,13.15,15.25),(-4.3,12.97,16.11),(-7.9,12.73,16.66),
             (-11.14,11.89,15.8),(-14,10.26,13.72),(-16.21,7.88,10.11),(-17.4,5.3,5.42)]
    verts=[]
    for x,y0,y1 in profile:
        for z in (-1,1):
            for t,h in [(0,.1),(.13,.6),(.28,.84),(.76,.88),(.93,.51),(1,.18)]:
                verts.append(at((x,y0+t*(y1-y0),z*h)))
    fs,cs=[],[]
    for j in range(len(profile)-1):
        a=j*12
        for offset in (0,6):
            for k,c in enumerate([light,fire,ruby if j>2 else wine,black,gold]):
                u=a+k+offset
                fs.append([u,u+1,u+13,u+12]);cs.append(c)
        for u in (a,a+5):
            fs.append([u,u+6,u+18,u+12]);cs.append(brass)
    for a in (0,len(verts)-12):
        for k in range(5):
            u=a+k
            fs.append([u,u+1,u+7,u+6]);cs.append(brass)
    part.append(verts,fs,black)
    part.colors[-len(cs):]=cs
    gem(-4.05,14.64,.11,5.3,5.3,2.83,gold)
    gem(-4.05,14.64,.65,4.31,4.31,2.84,black)
    gem(-4.05,14.64,1.99,2.83,2.83,1.22,ruby)
    box(-4.05,14.64,2.64,.45,2.6,.25,light)
    box(-4.05,14.64,2.65,1.71,.45,.27,pearl)


def blood_moon(part,rod,diamond,gem):
    # Ruby crescent with a shallow curved saddle and a raised eastern horn.
    profile=[(-18.6,19,19.16),(-17.8,13.7,15.83),(-15,8.53,12.49),
             (-11.6,4.87,10.2),(-7.7,2.29,8.23),(-4,1.19,7),(0,.81,6.85),
             (4,1.19,7),(8,2.16,8.06),(12,4.35,10.1),(15.7,7.23,12.84),
             (18.6,11.6,16.66),(20.55,17.33,21.44),(21,22.2,24.76),(20.47,28.9,29)]
    verts=[];faces=[];colors=[]
    for j,(x,lo,hi) in enumerate(profile):
        d=min(1,(hi-lo)*.31+.04)
        back=-1.51-.005*x*x
        for side in (-1,1):
            for t,z in [(0,.08),(.09,1.84),(.26,2.69),(.61,3.16),(.83,2.72),(.94,1.72),(1,.06)]:
                verts.append((x,lo+(hi-lo)*t,back+side*z*d))
        if j==0:continue
        i=(j-1)*14
        for off in (0,7):
            for k,c in enumerate([gold,'#a40d40','#eb1442' if j%2 else '#d41345',ruby,fire,light]):
                a=i+off+k
                faces.append([a,a+1,a+15,a+14]);colors.append(c)
        for a in [i,i+6]:
            faces.append([a,a+7,a+21,a+14]);colors.append(light)
    for i in (0,len(verts)-14):
        for a in range(i,i+6):
            faces.append([a,a+1,a+8,a+7]);colors.append(light)
    part.append(verts,faces,ruby)
    part.colors[-len(colors):]=colors
    for x,y,z,r in [(16.87,12.27,.56,1.9),(13,8.18,.89,.8),(19.28,17.4,-.03,.65),
                    (-13.7,9.6,.83,1.24),(-10.7,7.37,1.13,.61),(20.4,31,-3.66,1.49)]:
        diamond(x,y,z,.71*r,2.18*r,.38,light)
        diamond(x,y,z+.04,1.72*r,.54*r,.41,pearl)
    for s in (-1,1):
        rod((s*15.5,9,-2.21),(s*15.5,5.44,-2.21),.23,gold)
        gem(s*15.5,5.76,-2.21,.81,.84,.83,light)
        diamond(s*15.5,4.35,-2.21,1.48,2.25,.85,ruby)


def face(m,gem,diamond,rod,part):
    def inset(points,z,c):
        n=len(points)
        vertices=[(x,y,d) for d in (z-.07,z) for x,y in points]
        faces=[list(range(n)),list(range(n,2*n))]
        faces.extend([i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n))
        part.append(vertices,faces,c)

    closed=m in ('happy','blink','laugh','hurt','sleep','bow')
    proud=m in ('smirk','proud','focused','eclipse','dash')
    regal=m in ('proud','smirk','eclipse','calm')
    for s in (-1,1):
        x=3.84*s
        slope=.49 if proud else -.56 if m in ('sad','shy','hurt') else .1
        if regal:
            high=25.31 if s>0 else 24.78
            rod((x-1.55*s,high-.15,8),(x+.55*s,high+.33,8),.35,hair[0])
            rod((x+.55*s,high+.33,8),(x+1.72*s,high+.13,8),.29,hair[0])
        else:
            rod((x-1.48*s,25.4-slope,7.91),(x+s*1.68,25.41+slope,7.91),.42,hair[0])
        gem(s*5.4,21.42,7.6,3.06 if m=='shy' else 2.32,.98,.51,'#ff91a0')
        if m in ('shy','laugh','happy'):
            for k in (-1,0,1):
                rod((x+s*1.55+k*.66,21.75,7.96),(x+s*1.36+k*.66,21.18,7.96),.18,pearl)
        if closed:
            if m=='hurt':
                for k in (-1,1):
                    rod((x-s*1.37,23.37,7.94),(x+s*1.34,23.37+k*.91,7.94),.57,black)
            else:
                dy=.67 if m in ('happy','laugh','smirk') else -.41
                for k in (-1,1):
                    rod((x,23.27+dy,7.91),(x+1.72*k,23.27-dy*.48,7.91),.52,black)
                rod((x+1.52*s,23.28-dy*.48,7.92),(x+2.31*s,23.76-dy*.48,7.92),.37,black)
            continue
        if regal:
            h=(2.44 if m=='calm' else 1.93)+.17*s
            y=21.98+h*.5
            u=x-.49-.09*s
            gem(x,y,7.62,4.56,h,.39,pearl)
            gem(u,y,7.89,3.18,h+.07,.38,hair[0])
            gem(u,y-.12,8.13,2.79,h*.89,.34,'#9c103b')
            gem(u,y-h*.26,8.36,2.51,h*.38,.19,fire if m=='eclipse' else ruby)
            diamond(u,y+.14,8.52,.99,h,.2,black)
            gem(u-.68,y+.08,8.74,.55,.56,.16,pearl)
            diamond(u+.64,y-.24,8.78,.44,.81,.2,light)
            edge=(x+s*1.86,y+h*.45+.15,8.61)
            rod((x-2.1*s,y+h*.44-.18,8.61),edge,.67,black)
            rod(edge,(x+s*2.85,edge[1]+.7,8.61),.53,black)
            rod((x+s*1.81,y+.25,8.6),(x+s*2.77,edge[1]-.04,8.6),.32,black)
            continue
        h=2.59 if proud else 3.96 if m=='excited' else 3.55
        y=21.76+h*.5
        u=x+(-.51 if m=='shy' else -.18*s)
        gem(x,y,7.59,4.46,h,.39,pearl)
        gem(u,y,7.83,3.73,h+.19,.39,hair[0])
        gem(u,y,8.06,3.36,h*.88,.32,'#ab1239')
        gem(u,y-h*.19,8.26,3.13,h*.52,.22,ruby)
        gem(u,y-h*.32,8.41,2.29,h*.22,.16,'#ff996e')
        gem(u,y+.14,8.52,1.52,h*.55,.21,black)
        a=(x+s*1.88,y+h*.43+.21,8.58)
        rod((x-1.84*s,y+h*.44-slope*.75,8.58),a,.61,black)
        rod(a,(a[0]+.84*s,a[1]+.56,8.58),.51,black)
        rod((x+1.87*s,y+.31,8.5),(a[0]+.59*s,a[1]+.11,8.52),.4,black)
        gem(u-.72,y+.46,8.72,1.02,1.04,.18,pearl)
        r=1.31 if m in ('excited','eclipse') else .68
        diamond(u+.58,y-.21,8.78,.5*r,1.51*r,.22,light)
        diamond(u+.58,y-.21,8.81,1.16*r,.39*r,.21,pearl)
        if m=='sad':gem(x+s,21.75,8.54,.84,.94,.41,'#84ceec')
    if regal:
        inset([(-1.38,20.69),(-.32,20.56),(.46,20.64),(1.54,21.07),
               (1.32,20.48),(.64,19.96),(-.15,19.95),(-.89,20.23)],7.52,hair[0])
        inset([(-.69,20.23),(.43,20.29),(.29,20.06),(-.19,20.05)],7.57,rose)
        # Flat upper edge embedded in the lip. Only the point extends below it.
        inset([(.43,20.57),(1.18,20.85),(.78,19.78)],7.63,pearl)
        return
    if m in ('laugh','happy','talk','excited','hurt'):
        gem(0,20.51,7.52,2.1,1.39,.4,wine)
        gem(0,20.21,7.79,1.51,.61,.21,rose)
    else:
        for s in (-1,1):
            rod((0,20.4,7.47),(s*1.08,20.64+(.49 if m=='smirk' and s==1 else 0),7.46),.29,hair[1])
    if m in ('laugh','happy','talk','excited'):
        inset([(.12,21.07),(.85,21.07),(.49,20.29)],7.86,pearl)


def pose(kind,t):
    def ease(a,b):
        v=min(1,max(0,(t-a)/(b-a)))
        return v*v*(3-2*v)
    def beat(a,b,c):return ease(a,b)*(1-ease(b,c))
    phase=t*tau
    glide=kind=='walk'
    idle=kind=='idle'
    wave=sin(phase) if glide or idle else 0
    fly=1 if glide else 0
    dash=beat(0,.31,1) if kind=='dash' else 0
    cast=beat(.05,.49,1) if kind=='flash' else 0
    calling=kind=='summon'
    conjure=beat(0,.35,1) if calling else 0
    rise=ease(.15,.93) if calling else 1
    giggle=beat(.04,.42,.98) if kind=='laugh' else 0
    bow=beat(.03,.52,.96) if kind=='bow' else 0
    toss=kind in ('reap','return')
    u=(t+int(kind=='return'))*.5 if toss else 0
    # Wind up outside the shoulder, sweep forward and roll the blade upwards.
    pull=beat(0,.13,.31) if toss else 0
    arc=beat(.11,.43,.87) if toss else 0
    flick=beat(.51,.76,.98) if toss else 0
    twist=.82*arc-.51*pull-.76*flick
    scythe=arc-flick
    gather=beat(.01,.27,.58) if kind=='flash' else 0
    release=beat(.32,.62,.99) if kind=='flash' else 0
    wind=.53*fly+dash+.64*arc+.55*cast
    bank=.063*wave+.18*dash+.17*twist
    yaw=-.12+.88*twist+.15*bow
    drop=3.12*rise+2.3*conjure+wave*(.87+.36*fly)+2.45*cast-.7*dash-.86*arc+.34*giggle*sin(phase*4)
    angles={
        'pelvis':(0,bank,.12),
        'throne':(0,.034*wave+.08*scythe,0),
        'spine':(-.05+.14*fly+.48*dash+.31*arc+.42*bow-.19*cast,bank*.32,yaw),
        'head':(-.22-.04*fly-.15*dash-.19*arc+.27*bow+.31*gather-.21*release,.065+.16*giggle-.18*twist,-.83*yaw+.12*wave),
        'upper_arm.R':(-.43-1.14*arc+.45*pull-.71*flick-.62*release,.37+.6*pull+.57*flick+.52*release,.1+.58*twist),
        'forearm.R':(-.43-.36*cast+.19*arc,-.13,.18*twist),
        'hand.R':(.19*twist,0,.08*arc),
        'upper_arm.L':(-.37-.94*giggle-1.06*gather-.41*bow+.56*twist-1.21*conjure,-.28-1.95*release-.45*arc+.53*giggle-.85*conjure,.18-.55*twist-.68*giggle-.93*gather),
        'forearm.L':(-.67-.93*giggle+.41*cast-.23*bow,.12,-.14-.67*giggle),
        'hand.L':(-.36*giggle+.22*cast,0,0),
        'cape':(.21+.45*wind+.05*wave,0,-.15*twist),
        'cape_mid':(.12+.17*wind,.05*wave,.17*twist),
        'cape_tip':(.09+.16*wind+.09*wave,0,.11*wave),
        'pony':(.04+.32*wind,.11*wave-.21*twist,.16*wave-.29*scythe)}
    for s,suffix in [(-1,'.R'),(1,'.L')]:
        kick=.18*wave*s+.14*sin(phase*2)*giggle
        angles['thigh'+suffix]=((-1.39+.09*s-.18*cast)*rise,-.1*rise,.24*rise)
        angles['shin'+suffix]=((1.32+.16*s)*rise+kick+.36*wind,0,0)
        angles['foot'+suffix]=(.19*rise-kick*.4,0,0)
        angles['hem'+suffix]=(.1+.19*wind,-s*(.11+.07*wave+.12*wind),-.15*twist)
    # Set the pole in world axes after posing the wrist. Keep the sickle
    # outside the crown while it cuts forward, then retraces a higher arc.
    sweep=beat(.16,.47,.78) if toss else 0
    hanging(angles,(.26+.09*wave+.97*sweep+.28*flick+.41*gather,
                    .03+.38*pull-.31*arc+.74*flick-.23*gather+.6*release,
                    .13-.46*pull+1.81*sweep-.24*flick+.46*gather-.51*release))
    return drop,angles


def showcase(scene,rig):
    clips={}
    rig.animation_data.action=None
    for kind,n in [('summon',21),('idle',72),('walk',36),('reap',17),('return',17),('flash',33),
                   ('dash',17),('laugh',48),('bow',37)]:
        poses=[pose(kind,i/(n if kind in ('walk','idle') else n-1)) for i in range(n)]
        clips[kind]=pack_clip(poses)
    for title,f in [('Gọi trăng',1),('Lướt trăng',25),('Gặt đóm',61),('Hồi liềm',77),
                    ('Q • Huyết Nguyệt',97),('Lướt',137),('Che miệng cười',157),('Cúi chào',205)]:
        scene.timeline_markers.new(title,frame=f)
    from keeper_actions import mix_pose
    for f in range(1,242):
        sample=pose('idle',(f-1)/80)
        if 25<=f<61:
            sample=mix_pose(sample,pose('walk',(f-25)/36),min(1,(f-25)/7,(61-f)/7))
        for kind,start,n in [('reap',61,16),('return',77,16),('flash',97,32),
                             ('dash',137,16),('laugh',157,47),('bow',205,20)]:
            if start<=f<=start+n:
                sample=mix_pose(sample,pose(kind,(f-start)/n),min(1,(f-61)/4,(93-f)/4) if kind in ('reap','return') else min(1,(f-start)/5,(start+n-f)/5))
        u=min(1,(f-1)/20,(241-f)/16)
        if u<1:
            sample=mix_pose(pose('summon',u),sample,max(0,5*u-4))
        throne=rig.pose.bones['throne']
        size=min(1,max(0,(u-.16)/.78))
        throne.scale=(max(.001,size*size*(3-2*size)),)*3
        throne.keyframe_insert(data_path='scale',frame=f,group='throne')
        insert_pose(rig,f,sample)
    rig.animation_data.action.name='Huyết Nguyệt • Ngai trăng · Gặt đóm · Nhật thực'
    scene.frame_end=240
    scene.frame_set(1)
    return clips


moods=('proud','eclipse','dash','laugh','bow','sleep')
sequence=[(1,'calm'),(12,'blink'),(15,'proud'),(27,'happy'),(37,'calm'),(45,'blink'),(48,'smirk'),
          (61,'focused'),(76,'excited'),(87,'smirk'),(97,'bow'),(107,'eclipse'),(126,'proud'),
          (137,'dash'),(151,'blink'),(156,'shy'),(168,'laugh'),(188,'happy'),(199,'shy'),
          (210,'bow'),(230,'blink'),(235,'calm'),(241,'calm')]


def magic(scene,rig):
    """Preview the sleight of hand and the two orbiting blades outside the game mesh."""
    import bpy
    from mathutils import Vector
    fx=bpy.data.collections.new('Phép • Huyết Nguyệt')
    scene.collection.children.link(fx)
    def shape(name,verts,faces,color,power):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],faces)
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=(*color,1)
        mat.use_nodes=True
        bs=mat.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=(*color,1)
        bs.inputs['Emission Color'].default_value=(*color,1)
        bs.inputs['Emission Strength'].default_value=power
        mesh.materials.append(mat)
        return mesh
    def obj(mesh):
        o=bpy.data.objects.new(mesh.name,mesh)
        fx.objects.link(o)
        return o
    def key(o,f,pos,r):
        o.location=pos
        o.scale=(max(.0001,r),)*3
        for prop in ('location','scale'):o.keyframe_insert(data_path=prop,frame=f)
    gems=[]
    for color in [(1,.035,.094),(1,.53,.16)]:
        gems.append(shape('Đóm',[(0,0,1),(0,0,-1),(.52,0,0),(0,.52,0),(-.52,0,0),(0,-.52,0)],
                          [(j,k,2+(k-1)%4) for k in range(2,6) for j in (0,1)],color,3))
    for j in range(18):
        ob=obj(gems[j%2])
        for f in range(1,242,4):
            a=f*tau/120+j*tau/18
            y=sin(a)
            key(ob,f,(22*cos(a),14*y,10+5*sin(2*a+j)+2*y),(.4+.3*sin(a*5+j))*min(1,f/11,(241-f)/11))
    for f in (7,110):
        scene.frame_set(f)
        palm=rig.matrix_world@rig.pose.bones['hand.L'].tail
        for i in range(17):
            ob=obj(gems[i%2])
            a=i*tau/17
            start=f-5+i%5
            key(ob,start,palm,0)
            key(ob,start+5,palm+Vector((4*cos(a),-1,4*sin(a))),.96)
            key(ob,start+13,(20*cos(a),-5,10+6*sin(a)),.54)
            key(ob,start+19,(23*cos(a),-1,12+9*sin(a)),0)
    # A dark disk passes in front of a red corona at the release.
    for j,(radius,color,energy) in enumerate([(6.3,(1,.19,.035),3),(5.96,(.78,.007,.042),2),(5.5,(.031,.003,.026),.13)]):
        disk=obj(shape('Nguyệt thực',[(radius*cos(i*pi/24),0,radius*sin(i*pi/24)) for i in range(48)],
                       [list(range(48))],color,energy))
        for frame,r,offset in [(97,0,0),(105,.45,1.87),(115,1,.09),(123,.89,-.21),(136,0,0)]:
            key(disk,frame,(offset if j==2 else 0,-.5*j,45+3*r),r)
    for i in range(12):
        point=obj(gems[i%2])
        for frame,r in [(97,0),(109,.84),(116,1),(126,.72),(136,0)]:
            a=i*pi/6+frame*.06
            key(point,frame,(8*r*cos(a),0,45+3*r+8*r*sin(a)),r*(1.3 if i%3==0 else .51))
    # Fireflies leave the actual blade tip on both strokes.
    for i,frame in enumerate((68,71,74,79,82,85)):
        scene.frame_set(frame)
        joint=rig.pose.bones['lantern']
        start=rig.matrix_world@joint.matrix@joint.bone.matrix_local.inverted()@(
            joint.bone.head_local+Vector((tip[0],-tip[2],tip[1])))
        for j in range(4):
            point=obj(gems[j%2])
            goal=Vector(((-1)**i*(6+i),-25-i,17+3*i))
            key(point,frame+j-2,start,0)
            key(point,frame+j,start,1.48-j*.31)
            key(point,frame+j+7,goal,.86-j*.21)
            key(point,frame+j+12,goal+Vector((0,-11,5)),0)
    for band,color in enumerate([(1,.015,.065),(1,.62,.29)]):
        verts=[]
        for i in range(29):
            u=i/28
            a=u*1.74
            r=24-7*(1-u)**2
            for d in ((0,3.4) if not band else (3.4,3.86)):
                h=r+d*sin(pi*u)**.68
                verts.append((h*cos(a),h*sin(a),.12*d))
        blade=shape('Liềm Q',verts,[(j,j+1,j+3,j+2) for j in range(0,56,2)],color,1.8)
        for side in (0,pi):
            ob=obj(blade)
            for f in range(97,138,2):
                a=(f-97)*.18+side
                ob.rotation_euler=(.27,-.12,a)
                ob.keyframe_insert(data_path='rotation_euler',frame=f)
                key(ob,f,(0,0,12),max(0,min(1,(f-107)/9,(137-f)/9)))
    lamp=bpy.data.lights['Đèn']
    lamp.animation_data_clear()
    for f,value in [(1,150),(11,7600),(21,1450),(97,1450),(111,10400),(135,1450),(226,1450),(241,150)]:
        lamp.energy=value
        lamp.keyframe_insert(data_path='energy',frame=f)
