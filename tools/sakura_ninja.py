"""Ninja Bóng Đêm. Build with keeper.py -- <directory> --ninja --render."""
from math import sin, cos, pi, tau
from mathutils import Euler, Quaternion, Vector
from keeper_actions import insert_pose, mix_pose, pack_clip, stance, hanging

ink,indigo,cloth,orchid,petal='#201630','#352544','#51356b','#b669b4','#ff91be'
hair=['#1c142a','#302039','#402b4c','#523660','#966090']
silk,pearl,metal='#875394','#ffe8ae','#b292c2'
center=(-2.55,2.12,1.66)


navy, lapis, iris = '#1d1a39', '#383264', '#615397'
ume, rose, gold, ivory = '#982049', '#ea4870', '#ffc265', '#fff1da'


def blossom(x,y,z,size,gem,colors=(petal,ivory)):
    for i in range(5):
        a=i*tau/5+pi/2
        gem(x+size*.57*cos(a),y+size*.57*sin(a),z,size*.81,size*.81,.23,colors[i%2])
    gem(x,y,z+.18,size*.62,size*.62,.31,gold)


def uniform(box,diamond,rod,loft,gem,weights):
    # Pin the upper ring to the obi. Both renderers use a single influence
    # per vertex, so stretch each fabric panel between waist and moving hem.
    def bind_from(start,bone):
        for i in range(start,len(weights)):
            a,b,_=weights[i]
            weights[i]=(a,b,bone)
    def pin_waist(bone):
        a,b,_=weights.pop()
        assert b-a==16
        weights.extend([(a,a+8,bone),(a+8,b,'pelvis')])
    loft(navy,(0,6.58,0,14.34,9.9,2.65),(0,9.96,0,11.9,8.56,2.1))
    pin_waist('hem.back')
    for side,suffix in [(-1,'.R'),(1,'.L')]:
        for k in range(3):
            x=side*(1.16+k*2.39)
            z=4.86-.22*k-.56*max(0,k-1)
            hem=6.45-k*.44
            c=[lapis,'#4b407b',iris][k]
            loft(c,(x,hem,z,2.55,1.85,.43),(x*.75,10.53,z*.82,2.28,1.35,.32))
            pin_waist('hem.front'+suffix)
            start=len(weights)
            box(x,hem+.12,z,2.55,.3,1.91,gold,.34)
            box(x,hem+.52,z,2.49,.46,1.91,ume,.33)
            bind_from(start,'hem.front'+suffix)
        # Split haori panels and a pale lining visible to either side.
        loft(iris,(side*6.49,5.56,-.36,3.75,8.9,1.49),
             (side*4.25,10.7,0,3.05,7.81,1.16))
        pin_waist('hem.side'+suffix)
        start=len(weights)
        box(side*6.49,5.57,-.36,3.79,.54,8.95,ivory,1.48)
        bind_from(start,'hem.side'+suffix)
        start=len(weights)
        blossom(side*5.71,7.02,4.8,.82,gem)
        bind_from(start,'hem.front'+suffix)
    loft(lapis,(0,9.6,0,11.9,8.1,1.9),(0,12,0,9.4,6.7,1.7),(0,16.5,0,11.2,7.4,2))
    # The wearer's left lapel overlaps the right.
    for s in (-1,1):
        z=4.01+.22*s
        rod((s*4.5,16.2,z),(-s*2.4,11.47,z),1.68,ivory)
        rod((s*4.6,15.6,z+.32),(-s*1.83,11.27,z+.32),.81,iris)
        rod((s*4.9,15.53,z+.73),(-s*1.59,11.06,z+.73),.23,gold)
    start=len(weights)
    box(0,10.56,0,12.4,2.79,9.94,ume,1.74)
    box(0,10.86,0,12.5,1.65,10.08,rose,1.78)
    box(0,10.54,0,12.58,.39,10.24,gold,1.79)
    # Offset knotted bow with dangling gold bells.
    bind_from(start,'pelvis')
    for s,suffix in [(-1,'.R'),(1,'.L')]:
        start=len(weights)
        gem(2.28+s*1.74,10.45+.43*s,5.52,3.18,2.39,1.3,ume)
        diamond(2.27+s*1.77,10.48+.43*s,6.09,2.92,1.55,.39,rose)
        bind_from(start,'pelvis')
        start=len(weights)
        end=8.04-.67*s
        rod((2.26,10.38,6.14),(2.31+s*1.51,end,6.32),.51,rose)
        gem(2.31+s*1.51,end,6.32,.94,1.04,.93,gold)
        bind_from(start,'hem.bell'+suffix)
    start=len(weights)
    blossom(2.28,10.46,6.44,1.31,gem,(ivory,'#ffccda'))
    bind_from(start,'pelvis')
    gem(0,17.27,.06,14.15,3.82,10.82,'#cb2c61')
    rod((-5.1,16.94,5.04),(.83,15.64,5.31),1.07,'#ff6891')
    rod((-.22,15.62,5.44),(5.42,17.05,4.81),1.06,'#ae1c53')


def sleeve(side,x,ex,ez,box,diamond,rod,loft,gem):
    # Flared, open-sided cap sleeves. Indigo shoulders fade into peach silk.
    loft(lapis,(ex,13.37,ez,5.74,6.23,1.24),(x,15.57,.36,5.35,5.57,1.22),
         (x,17.12,.15,3.88,4.56,1.13))
    loft(iris,(ex,12.92,ez,5.99,6.48,1.21),(ex,14.26,ez,5.7,6.36,1.19))
    box(ex,13.24,ez,6.14,.34,6.63,gold,1.17)
    box(ex,12.89,ez,6.21,.51,6.69,ivory,1.17)
    blossom(ex+.29*side,14.56,ez+3.23,1.06,gem)
    diamond(ex+1.48*side,15.16,ez+3.04,.53,.84,.27,petal)
    diamond(ex-1.06*side,14.09,ez+3.28,.39,.61,.26,pearl)


# Blender-space scarf spine. The second end is shorter, with a separate hem.
path=[(0,4.3,16.9),(-3,7.3,16),(-5.4,9.1,13.9),(-7,10.5,10.8),
      (-8.5,11.8,7.5),(-10.5,13.5,4.9),(-13.4,15.6,3.55),(-16.4,17.6,3.9)]
chain=['cape','cape_mid','cape_tip','cape_3','cape_4','cape_5','cape_6']


def scarf(part,weights):
    for tail in (0,1):
        n=7-2*tail
        rows=[]
        for j in range(n*2+1):
            k=min(n-1,j//2)
            t=j/2-k
            x,z,y=[a+(b-a)*t for a,b in zip(path[k],path[k+1])]
            split=tail*min(1,j/6)
            x+=3.3*split
            z+=2.65*split
            y+=.55*split
            w=(1.9-.45*tail)*(.85+.15*cos(j*1.2))
            rows.append(len(part.verts))
            # Share edge vertices between segments, including the embroidered border.
            for side in (-1,1):
                points=[]
                for v in (-1,-.87,.72,.84,1):
                    # Roll the ribbon from upright at the knot to flat along the hem.
                    roll=min(1,j/5)*.86+.24*sin(j*.74)
                    points.append((x+w*v*sin(roll)*.68,y+w*v*cos(roll)+.18*side*sin(roll),
                                   -z-w*v*sin(roll)*.73+.18*side*cos(roll)))
                part.append(points,[],silk)
                a,b,_=weights[-1]
                weights[-1]=(a,b,chain[k])
        def face(v,c):
            part.faces.append(v)
            part.colors.append(c)
        for j,(a,b) in enumerate(zip(rows,rows[1:])):
            for side in (0,5):
                for k,c in enumerate(['#ff86b0','#a22f68' if tail else '#df3c77','#ffb1b9','#f65488']):
                    u,v=a+side+k,b+side+k
                    face([u,u+1,v+1,v],pearl if j==len(rows)-3 else c)
            for k in (0,4):
                face([a+k,b+k,b+k+5,a+k+5],'#982450')
        for row in (rows[0],rows[-1]):
            for i in range(4):
                face([row+i,row+i+1,row+i+6,row+i+5],petal)


def shuriken(part,at,rod,gem):
    rod((0,0,0),center,.6,ink)
    x,y,z=center
    gem(x,y,z,3.18,3.18,.98,ink)
    for i in range(4):
        a=i*pi/2+.17
        def point(u,v,h):
            return at((x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+h))
        base=len(part.verts)
        part.append([point(*v) for v in [(3.94,.37,0),(1.17,1.19,0),(.83,0,.58),
                                             (1.19,-1.2,0),(.8,0,-.44)]],
                    [[0,1,2],[0,2,3],[0,3,4],[0,4,1],[2,1,4],[2,4,3]],metal)
        part.colors[-6:]=['#fff7ff','#9899bf','#745484','#dedbf9',ink,ink]
    gem(x,y,z+.66,1.83,1.83,.63,ink)
    gem(x,y,z+1,1.03,1.03,.34,petal)


# The tail swings away from the two ends of the scarf. Coordinates are
# specified once in Blender space for both the bone rest pose and fur rings.
tail_path=[(0,3.5,9),(5,6,7),(11,7.5,6.7),(16,8.5,9.1),
           (18,8.2,14.8),(17.4,7.6,20.6),(14.4,7,24.6)]
tail_bones=['fur'+str(i) for i in range(len(tail_path)-1)]


def appendages(bone):
    bone('hem.back',(0,0,10.2),(0,2,6.58),'pelvis')
    for s,suffix in [(-1,'.R'),(1,'.L')]:
        bone('hem.front'+suffix,(s*2.62,-4.32,10.32),(s*3.32,-4.8,6.27),'pelvis')
        bone('hem.side'+suffix,(s*4.25,0,10.45),(s*6.49,.36,5.56),'pelvis')
        bone('hem.bell'+suffix,(2.26,-6.14,10.38),(2.31+s*1.51,-6.32,8.04-.67*s),'pelvis')
    for side,key in [(-1,'ear.R'),(1,'ear.L')]:
        bone(key,(side*6,-2.6,30),(side*9,-2,39),'head')
    for i,(a,b) in enumerate(zip(tail_path,tail_path[1:])):
        bone(tail_bones[i],a,b,tail_bones[i-1] if i else 'pelvis',i>0)


def ear(side,loft,gem,rod,diamond):
    s=side
    loft(hair[1],(s*6.18,29.45,2.22,9.1,5.3,1.11),(s*6.85,32.3,2.42,8.41,5.61,1.23),
         (s*8.37,36.64,2.33,4.61,3.84,.94),(s*9.63,39.75,2.29,.76,1.18,.27))
    loft('#ad5380',(s*6.75,31.24,5.06,6.63,.69,.28),(s*7.82,34.33,4.79,4.42,.66,.23),
         (s*9.3,38.22,3.65,.44,.62,.2))
    loft('#ff99b0',(s*6.66,31.41,5.38,5.38,.44,.15),(s*7.92,34.65,5.08,2.97,.43,.16),
         (s*9.05,37.15,4.22,.3,.31,.12))
    for j in (-1,0,1):
        loft('#ffdfd2',(s*(6.96+j*1.4),31.28,5.55,2.33,1.04,.32),
             (s*(7.28+1.72*j),33.35+1.04*(j==0),5.72,.27,.32,.09))
    if s<0:
        rod((-10.42,32.72,4.24),(-10.53,31.15,5.81),.27,pearl)
        gem(-10.54,30.77,5.81,1.51,1.41,1.48,'#ffbb58')
        rod((-11.19,30.71,6.31),(-9.89,30.71,6.31),.16,ink)


def tail(part,weights):
    from mathutils import Vector
    path=[Vector((x,y,-z)) for x,z,y in tail_path]
    sizes=[1.58,2.12,3.02,3.89,4.4,3.31,.31]
    n=12
    for j in range(19):
        i=min(j//3,5)
        t=j/3-i
        center=path[i].lerp(path[i+1],t)
        def tangent(index):
            return (path[min(6,index+1)]-path[max(0,index-1)]).normalized()
        axis=tangent(i).lerp(tangent(i+1),t).normalized()
        r=axis.cross(Vector((0,0,1))).normalized()
        q=axis.cross(r).normalized()
        radius=sizes[i]*(1-t)+sizes[i+1]*t
        for k in range(n):
            a=k*tau/n
            normal=r*cos(a)+q*sin(a)
            tuft=j in (5,8,11,14,16) and (k+j)%2==0
            v=center+normal*radius*(1.28 if tuft else 1)+axis*(1.16 if tuft else 0)
            part.append([v],[],ink)
            start,end,_=weights[-1]
            weights[-1]=(start,end,tail_bones[i])
        if j:
            for k in range(n):
                a,b=j*n+k,j*n+(k+1)%n
                part.faces.append([a-n,b-n,b,a])
                c=hair[2+(k%4==1)]
                if j in (7,11):c=hair[1]
                if j>=15 or (j==14 and k%2):c='#fff0da' if k%3 else '#ffd5c5'
                elif j in (12,13):c='#814b78'
                part.colors.append(c)
    for j in (0,18):
        part.faces.append(list(range(j*n,(j+1)*n)))
        part.colors.append(ink if not j else '#fff0da')


def stitch(part,triangle,patterns,cloth_color):
    # Cut each embroidered shape into the triangles of the actual fabric.
    # All new points interpolate the surface in 3D, including the center fold.
    def split(poly,a,b):
        def dist(v):
            return (b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0])
        inside,outside=[],[]
        for i,v in enumerate(poly):
            prev=poly[i-1]
            d,e=dist(v),dist(prev)
            if d*e<0:
                hit=tuple(x+(y-x)*d/(d-e) for x,y in zip(v,prev))
                inside.append(hit)
                outside.append(hit)
            (inside if d>=0 else outside).append(v)
        return inside,outside

    def paint(poly,c):
        for j in range(1,len(poly)-1):
            a,b,d=poly[0],poly[j],poly[j+1]
            area=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
            if abs(area)>.00001:
                part.append([a,b,d],[[0,1,2] if area>0 else [0,2,1]],c)
    patches=[triangle]
    for shape,c in patterns:
        remainder=[]
        for poly in patches:
            if any(max(v[k] for v in poly)<min(v[k] for v in shape) or
                   min(v[k] for v in poly)>max(v[k] for v in shape) for k in (0,1)):
                remainder.append(poly)
                continue
            for i,b in enumerate(shape):
                poly,outer=split(poly,shape[i-1],b)
                if len(outer)>2:remainder.append(outer)
                if len(poly)<3:break
            paint(poly,c)
        patches=remainder
    for poly in patches:paint(poly,cloth_color)


def mask_and_flower(part,gem,rod,loft,diamond):
    patterns=[([(0,20.03),(.63,20.48),(0,20.93),(-.63,20.48)],petal)]
    def line(x,y,u,v,w,c):
        length=((u-x)**2+(v-y)**2)**.5
        dx,dy=(y-v)*w/length,(u-x)*w/length
        patterns.append(([(x-dx,y-dy),(u-dx,v-dy),(u+dx,v+dy),(x+dx,y+dy)],c))
    for s in (-1,1):
        line(0,20.18,s*.68,19.73,.14,'#ffe6e0')
        line(s*.6,19.73,s*1.28,20.14,.14,'#ffe6e0')
        for j in (-1,1):
            line(s*3,19.94+j*.23,s*6.25,19.72+j*.52,.119,'#ffcbdf')
    for s in (-1,1):
        a,b,c,d,e=(0,21.52,8.38),(s*7.95,20.28,7.31),(s*6.71,18.2,6.49),(0,17.3,6.52),(0,19.57,8.53)
        stitch(part,[a,b,e],patterns,cloth)
        stitch(part,[e,b,c],patterns,'#402754')
        stitch(part,[e,c,d],patterns,'#402754')
        part.append([a,b,c,d,e,(0,19.3,4.1)],[[5,1,0],[5,2,1],[5,3,2],[5,0,4,3]],indigo)
        rod((0,21.43,8.44),(s*7.83,20.23,7.48),.25,silk)
    # Heart-notched petals with a five-point stamen.
    for i in range(5):
        a=i*tau/5+.29
        def point(u,v,h):
            return (6.67+u*cos(a)-v*sin(a),27.84+u*sin(a)+v*cos(a),9.57+h)
        rim=[point(*v,0) for v in [(0,0),(1,-1.01),(2.17,-.93),(2.67,-.32),
                                      (2.23,0),(2.67,.32),(2.17,.93),(1,1.01)]]
        faces=[[j,(j+1)%8,8] for j in range(8)]+[[j,9,(j+1)%8] for j in range(8)]
        part.append(rim+[point(1.14,0,.61),point(1.14,0,-.35)],faces,petal)
        part.colors[-16:-8]=['#e45699',petal,'#ffc2d6','#ffe5e7','#ffe5e7','#ffd2da',petal,'#e45699']
        rod(point(.23,0,.76),point(1.12,0,.7),.13,pearl)
    gem(6.67,27.84,10.35,1.14,1.14,.81,pearl)
    for k in (0,1):
        x=8.94+k*.85
        rod((8.38,26.7,9.21),(x,24.2-k,8.59),.15,pearl)
        diamond(x,23.85-k,8.58,.76,1.4,.56,petal)


def eyes(m,box,rod,diamond,gem):
    for s in (-1,1):
        x=3.72*s
        shy=m in ('shy','happy','cat')
        alert=m in ('vanish','focused','dash')
        gem(5.35*s,21.46,7.72,2.86 if shy else 2.04,.85,.41,'#ff8c9d')
        if shy:
            for j in (-1,0,1):
                rod((s*5.4+j*.72,21.65,8.04),(s*5.28+j*.72,21.23,8.04),.18,'#ffdbbb')
        slope=.74 if alert else -.58 if m in ('sad','shy','hurt') else .11
        rod((x-s*1.4,25.65-slope,7.82),(x+s*1.6,25.61+slope,7.82),.38,hair[2])
        if m in ('happy','blink','meditate','hurt','cat') or (m=='smirk' and s>0):
            if m=='hurt':
                for sign in (-1,1):
                    rod((x-1.43*s,23.36,7.89),(x+1.37*s,23.42+sign*1.12,7.89),.54,ink)
            else:
                d=-.54 if m in ('meditate','blink') else .95
                for j in (-1,1):
                    rod((x,23.6+d*.5,7.9),(x+1.68*j,23.48-d*.5,7.9),.54,ink)
                rod((x+1.6*s,23.48-d*.5,7.9),(x+2.31*s,23.94-d*.5,7.9),.38,ink)
            continue
        wide=m in ('startled','excited','peek')
        h=2.47 if alert else 3.84 if wide else 3.13
        y=21.96+.5*h
        u=x+(.49 if m=='peek' else -.39 if shy else -.13*s)
        gem(x,y,7.61,4.54,h,.41,'#fff2e4')
        gem(u,y,7.84,3.72,h+.13,.32,ink)
        gem(u,y,8.04,3.35,h*.94,.25,'#bc512e' if m!='vanish' else '#bf3c88')
        gem(u,y-.13*h,8.2,3.21,h*.65,.17,'#ffae30' if m!='vanish' else '#ff93c8')
        gem(u,y-.32*h,8.31,2.51,h*.24,.13,'#ffed88')
        # A tapered cat pupil dilates when curious and narrows on the throw.
        pupil=.76 if alert else 1.88 if wide else 1.16
        diamond(u,y+.02,8.47,pupil,h*.99,.22,ink)
        gem(u,y+.16,8.48,pupil*.68,h*(.65 if wide else .43),.16,ink)
        a=.76 if alert else .33 if not wide else .14
        corner=(x+1.89*s,y+h*.42+.28,8.52)
        rod((x-s*2.02,y+h*.45-a,8.52),corner,.61,ink)
        rod(corner,(x+2.86*s,corner[1]+.76,8.53),.47,ink)
        rod((x+s*1.73,y+.03,8.5),(x+s*2.65,corner[1]+.44,8.52),.35,ink)
        gem(u-.79,y+.38,8.71,.78,.83,.18,'#fffffc')
        diamond(u+.82,y-.39,8.7,.5,.71,.17,'#fffcdd')
        if m in ('vanish','excited'):
            diamond(u-.8,y+.41,8.81,.38,1.62,.12,'#ffffff')
            diamond(u-.8,y+.41,8.82,1.46,.33,.11,'#ffffff')
        if m=='sad':gem(x+1.1*s,21.68,8.57,.78,.91,.33,'#a2eaff')
        if m=='dash':rod((x+1.4*s,y-.51,8.58),(x+3*s,y+.18,8.58),.27,petal)
    if m=='talk':
        rod((-.7,21.25,8.68),(.65,21.33,8.68),.37,orchid)
    if m=='cat':
        for s in (-1,1):
            for j in (-1,1):
                rod((s*5.23,22.04+j*.25,8.18),(s*6.87,22.13+j*.57,8.18),.24,'#aa436a')


faces=[(1,'calm'),(7,'blink'),(10,'peek'),(18,'smirk'),(24,'focused'),(32,'happy'),
       (38,'focused'),(45,'cat'),(51,'meditate'),(57,'vanish'),(66,'shy'),
       (72,'startled'),(76,'dash'),(86,'blink'),(89,'peek'),(95,'calm'),(101,'peek'),(109,'cat'),
       (126,'blink'),(130,'shy'),(138,'calm'),(147,'meditate'),(158,'happy'),
       (170,'startled'),(180,'smirk'),(188,'blink'),(191,'calm'),(193,'calm')]


def flutter(angles,phase,wind):
    turn=angles['spine'][2]
    angles['hem.back']=(.05+.29*wind+.04*sin(phase-.9),-.09*turn,.16*turn)
    for s,key in [(-1,'.R'),(1,'.L')]:
        # A rising knee pushes only its own pleats. Bias the side farther
        # back and offset the bells by another beat for their inertia.
        hip=angles['thigh'+key][0]
        knee=max(0,min(1,(-hip-.29)*.96))
        fan=.045+.17*wind+.04*sin(phase+s*.38)
        angles['hem.front'+key]=(-.42*knee-.05*wind,-s*fan*.44,.12*turn)
        angles['hem.side'+key]=(.43*wind+.1+.085*sin(phase-1.14+s*.43)-.19*knee,
                                 -s*(fan+.12*knee),.3*turn+.055*s*sin(phase-.84))
        angles['hem.bell'+key]=(-.35*knee-.11*wind-.05,.15*sin(phase-1.6+s*.37)-.42*turn,-.15*turn)


def drape(angles,phase,wind):
    flutter(angles,phase,wind)
    # Absolute pitch per segment keeps the hem clear of the ground. Convert
    # to parent-relative twists so the lift does not accumulate down the chain.
    parent=Euler(angles['spine']).to_quaternion()
    for i,key in enumerate(chain):
        a=phase-i*.78
        pitch=(.09,.49,.89,1.02,.76,.34,-.06)[i]*wind
        pitch+=(.028+.012*i+.235*wind)*sin(a)
        dx,dy,_=Vector(path[i+1])-Vector(path[i])
        twist=Quaternion((dy,-dx,0),pitch)
        turn=Quaternion((0,0,1),-.2*wind+(.06+.14*wind)*cos(a-.37))
        target=turn @ twist
        angles[key]=tuple((parent.inverted() @ target).to_euler())
        parent=target


def stream(angles,phase,force):
    drape(angles,phase,force)
    for i,key in enumerate(tail_bones):
        u=phase-i*.58
        angles[key]=(.065*cos(u),.084*sin(u)-.021*force,.067*cos(u+.68))
    for s,name in [(-1,'ear.R'),(1,'ear.L')]:
        twitch=max(0,sin(phase+s*.8))**8
        angles[name]=(.04+.11*twitch,s*(.06+.15*twitch+force*.13),.05*s*force)


def light_step(t):
    # Low, fast shinobi stride. The head counter-rotates against the lean.
    a=t*tau
    c=cos(a)
    drop=-1.18+.56*sin(a)**2-.07*sin(2*a)
    angles={'spine':(.59+.045*sin(2*a-.6),.056*sin(a),-.12*c),
        'head':(-.53-.039*sin(2*a-.91),-.046*sin(a),.1*c),
        'upper_arm.R':(1.18+.16*c,.25,.09),
        'forearm.R':(-.22+.08*sin(a),0,0),'hand.R':(.09,.12,0),
        'upper_arm.L':(1.06-.16*c,-.26,-.11),
        'forearm.L':(-.17-.07*sin(a),0,0),'hand.L':(.12,0,0),
        'lantern':(-1.46-.16*c,.16,.34)}
    for key,u in [('.R',t),('.L',(t+.5)%1)]:
        swing=u>=.5
        k=u*2%1
        reach=-3.18*cos(pi*k) if swing else 3.18*(1-2*k)
        lift=(2.28+.55*cos(pi*k))*sin(pi*k)**2 if swing else 0
        toe=.19*sin(tau*k)*sin(pi*k) if swing else 0
        angles.update(stance(5.85+drop,reach,lift,toe,key))
    stream(angles,2*a,.93)
    return drop,angles


# A single gesture across both volleys. Tangents on either side of the
# handoff are shared, including wrist roll and the trailing scarf.
def dance_curve(f,knots):
    i=next((i for i in range(len(knots)-1) if f<=knots[i+1][0]),len(knots)-2)
    a,b=knots[i:i+2]
    prev=knots[max(0,i-1)]
    end=knots[min(len(knots)-1,i+2)]
    span=b[0]-a[0]
    t=(f-a[0])/span
    for j in range(1,len(a)):
        v0=span*(b[j]-prev[j])/(b[0]-prev[0]) if i else 0
        v1=span*(end[j]-a[j])/(end[0]-a[0]) if end!=b else 0
        yield a[j]+(b[j]-a[j])*t*t*(3-2*t)+t*(1-t)*(v0*(1-t)-v1*t)


def firefly_throw(t,second):
    f=12*(t+int(second))
    # Shift weight before the arm sweeps down. The free hand opens on
    # the opposite beat to keep the silhouette readable from above.
    drop,lean,bank,yaw,fan,wind=dance_curve(f,[
        # frame  hips   lean  bank   turn  free arm  cloth
        (0,     -.29,   .08,    0,     0,     0,    0),
        (2.5,   -.8,    .03, -.13,  -.39,  -.66,  .22),
        (5,     -.62,   .16, -.04,   .24,  -.09,  .43),
        (8,    -1.16,   .39,  .18,   .92,   .75,  .78),
        (11,    -.89,   .25,  .12,  1.02,   .92,  .66),
        (14,    -.61,   .06, -.06,   .47,   .36,  .46),
        (17,    -.42,   .02, -.17,  -.35,  -.46,  .69),
        (20,    -.96,   .17, -.09,  -.62,  -.82,  .82),
        (24,    -.29,   .08,    0,     0,     0,    0)])
    pitch,abduct,sweep,elbow,roll,spin=dance_curve(f,[
        (0,  -.34,  .22,    0, -.61, .28,  0),
        (3,  -.86,  .69, -.67, -.82, .09,-.36),
        (5, -1.08,  .31, -.33, -.43, .51, .38),
        (8,  -.91, -.18,  .68, -.27,1.56,1.75),
        (11, -.62, -.37,  .94, -.59,1.15,2.14),
        (14,-1.02, -.29,  .57, -.69, .29,1.47),
        (17,-1.13,  .26, -.18, -.29, .05, .33),
        (20, -.71,  .58, -.63, -.23,1.18,-.44),
        (22, -.41,  .46, -.35, -.44, .96,-.23),
        (24, -.34,  .22,    0, -.61, .28,  0)])
    angles={
        'spine':(lean,bank,yaw),
        'head':(-.1-.57*(lean-.08),-.68*bank,-.69*yaw-.11*fan),
        'upper_arm.R':(pitch,abduct,sweep),
        'forearm.R':(elbow,-.15*sweep,.25*sweep),
        'hand.R':(.12*fan,.11*sweep,.12*yaw),
        'upper_arm.L':(-.13+.89*fan,-.22-.52*abs(fan),-.51*yaw),
        'forearm.L':(-.24+.46*min(0,fan),0,-.17*fan),
        'hand.L':(.16*fan,0,-.21*bank)}
    # The outer edge of the shuriken describes a ribbon, independent of
    # local elbow rotation. Match the relaxed grip at both ends.
    blend=min(1,f/3,(24-f)/3)
    rest=Euler((.08,0,0)).to_quaternion() @ Euler((-.34,.22,0)).to_quaternion() @ Euler((-.61,0,0)).to_quaternion() @ Euler((.81,.06,.23)).to_quaternion()
    hanging(angles,rest.slerp(Euler((roll,.03,spin)).to_quaternion(),blend*blend*(3-2*blend)).to_euler())
    # The stepping foot travels only while lifted. The supporting foot
    # stays planted until weight has transferred.
    for s,key,up,down,step in [(1,'.L',1,5,1.48),(-1,'.R',6,10,.91)]:
        u=max(0,min(1,(f-up)/(down-up)))
        v=max(0,min(1,(f-up-12)/(down-up)))
        move=u*u*(3-2*u)-v*v*(3-2*v)
        lift=.84*(sin(pi*u)**2+sin(pi*v)**2)
        angles.update(stance(5.85+drop,s*(.43+step*move),lift,0,key))
    stream(angles,f*tau/12,wind)
    x,y,z=angles['fur0']
    angles['fur0']=(x+.15*fan,y-.18*wind,z-.28*fan)
    return drop,angles


def action(kind,t):
    if kind in ('throw','backhand'):
        return firefly_throw(t,kind=='backhand')
    def ease(a,b):
        k=min(1,max(0,(t-a)/(b-a)))
        return k*k*(3-2*k)
    def beat(a,b,c):
        return ease(a,b)*(1-ease(b,c))
    cast=kind=='flash'
    dash=kind=='dash'
    seal=ease(.04,.32)*(1-ease(.5,.74)) if cast else 0
    open_arms=beat(.43,.67,1) if cast else 0
    bow=beat(0,.24,.51) if cast else 0
    turn=.39*bow-.35*open_arms
    lunge=ease(.01,.25)*(1-ease(.63,.98)) if dash else 0
    drop=-.29-.49*seal-.65*bow+.22*open_arms-1.46*lunge
    angles={
        'spine':(.08+.28*bow-.18*open_arms+.52*lunge,0,turn),
        'head':(-.1-.46*lunge+.18*bow-.12*open_arms,0,-.73*turn),
        'upper_arm.R':(-.34-.42*seal+.83*lunge-.71*open_arms,.22-.69*seal+.87*open_arms,.77*seal-.93*open_arms),
        'forearm.R':(-.61-.3*seal+.37*lunge+.4*open_arms,-.26*seal,.35*seal),
        'hand.R':(.17*open_arms,0,.31*seal),
        'upper_arm.L':(-.13-.82*seal+.68*lunge-.94*open_arms,-.22+.62*seal-.81*open_arms,-.8*seal+.81*open_arms),
        'forearm.L':(-.24-.68*seal,.27*seal,-.43*seal),
        'hand.L':(.09*open_arms,0,-.35*seal),
        'lantern':(.81-.9*lunge-.6*seal,.06,.23-.72*seal+1.81*open_arms)
    }
    angles.update(stance(5.85+drop,-.43-2.7*lunge,.66*lunge,.15*lunge,'.R'))
    angles.update(stance(5.85+drop,.43+1.67*lunge,.53*lunge,0,'.L'))
    stream(angles,t*tau,1.03*lunge if dash else .29*seal+.8*open_arms)
    return drop,angles


def cat_idle(kind,t):
    # A cheek rub with the free paw, or a low stretch and ear flick.
    def ease(a,b):
        u=min(1,max(0,(t-a)/(b-a)))
        return u*u*(3-2*u)
    w=ease(.05,.29)*(1-ease(.71,.96))
    drop,angles=action('throw',0)
    stream(angles,2*tau*t,.35*w)
    if kind=='groom':
        rub=sin(t*tau*3)
        angles['head']=(-.1+.18*w,.22*w,-.18*w)
        angles['upper_arm.L']=(-.13-1.1*w,-.22+.39*w,-.24*w)
        angles['forearm.L']=(-.24-(1.21+.22*rub)*w,.05*w,-.19*w)
        angles['hand.L']=(-.39*w,0,.16*w)
        angles['ear.L']=(.16*w,(.39+.15*rub)*w,0)
        angles['spine']=(.08+.06*w,.11*w,.08*w)
        drop-=.4*w
    else:
        drop-=1.45*w
        angles['spine']=(.08+.61*w,0,0)
        angles['head']=(-.1-.43*w,0,.12*w)
        angles['upper_arm.L']=(-.13-1.78*w,-.22,0)
        angles['upper_arm.R']=(-.34-1.65*w,.22,0)
        angles['forearm.R']=(-.61+.41*w,0,0)
        angles['lantern']=(.81+.58*w,0,.23)
        stream(angles,2*tau*t,.62*w)
        angles['fur0']=(.18*w,-.31*w,0)
        angles['ear.R']=(.13*w,-.34*w,0)
        angles['ear.L']=(.13*w,.34*w,0)
    for s,key in [(-1,'.R'),(1,'.L')]:
        angles.update(stance(5.85+drop,s*.43,0,0,key))
    drape(angles,2*tau*t,.07*w if kind=='groom' else .32*w)
    return drop,angles


def firefly_preview(scene,tool):
    """Five preview lights following the evaluated shuriken, then a five-point seal."""
    import bpy, bmesh
    group=bpy.data.collections.new('03 • Phóng đóm hoa đào')
    scene.collection.children.link(group)
    def bead(name,color,power):
        mesh=bpy.data.meshes.new(name)
        bm=bmesh.new()
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
        bm.to_mesh(mesh)
        bm.free()
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=(*color,1)
        if not mat.node_tree:mat.use_nodes=True
        nodes=mat.node_tree.nodes
        emit=nodes.new('ShaderNodeEmission')
        emit.inputs[0].default_value=(*color,1)
        emit.inputs[1].default_value=power
        mat.node_tree.links.new(emit.outputs[0],nodes.get('Material Output').inputs[0])
        mesh.materials.append(mat)
        return mesh
    def dot(name,mesh,parent=None):
        ob=bpy.data.objects.new(name,mesh)
        group.objects.link(ob)
        ob.parent=parent
        return ob
    core=bead('Hạt đèn',(1,.73,.21),5)
    wing=bead('Cánh đào',(1,.26,.6),2.1)
    point=bead('Phấn hoa',(1,.48,.77),3.1)
    tips={}
    for frame in range(19,50):
        scene.frame_set(frame)
        obj=tool.evaluated_get(bpy.context.evaluated_depsgraph_get())
        tips[frame]=obj.matrix_world @ (sum((obj.data.vertices[k].co for k in range(4,8)),Vector())*.25)
    for i in range(5):
        fly=dot('Q • Đóm kết ấn',core)
        wings=[dot('Cánh',wing,fly) for _ in range(2)]
        trail=[dot('Cánh hoa',point) for _ in range(7)]
        for f in range(50,75):
            def swirl(frame):
                u=max(0,min(1,(frame-50)/7))
                burst=max(0,min(1,(frame-57)/15))
                a=i*tau/5+u*2.5+burst*2.7
                radius=16*(1-u)**2+2+20*(1-(1-burst)**3)
                return Vector((radius*cos(a),radius*sin(a)-8+burst*6,13+9*(1-u)+burst*(9+9*sin(i*4))))
            fly.location=swirl(f)
            size=max(0,min(1,(f-50)/3,(74-f)/6))
            fly.scale=(size,)*3
            fly.keyframe_insert(data_path='location',frame=f)
            fly.keyframe_insert(data_path='scale',frame=f)
            for s,ob in zip((-1,1),wings):
                ob.scale=(.52,.25,1.46)
                ob.location=(s*.88,0,1.02)
                ob.rotation_euler.y=s*(.69+.45*sin(f*2.2+i))
                ob.keyframe_insert(data_path='rotation_euler',frame=f)
            for j,ob in enumerate(trail):
                ob.location=swirl(f-.45*(j+1))
                ob.scale=Vector((.52,.33,1.16))*size*(1-j*.12)
                ob.rotation_euler.y=f*.45+j
                for prop in ('location','scale','rotation_euler'):
                    ob.keyframe_insert(data_path=prop,frame=f)
    # Two light threads follow the real shuriken path. End each pass
    # before the wrist settles so the next move retains a clean silhouette.
    for start,end in [(27,35),(37,46)]:
        for offset,width,material in [(0,.19,point.materials[0]),(-.53,.065,wing.materials[0])]:
            curve=bpy.data.curves.new('Tơ đóm','CURVE')
            curve.dimensions='3D'
            curve.bevel_depth=width
            curve.bevel_resolution=2
            curve.materials.append(material)
            path_curve=curve.splines.new('BEZIER')
            path_curve.bezier_points.add(end-start)
            for j,p in enumerate(path_curve.bezier_points):
                p.co=tips[start+j]+Vector((0,0,offset))
                p.handle_left_type=p.handle_right_type='AUTO'
                p.radius=.08+.92*sin(pi*j/(end-start))**.65
            dot('Đường lượn phi tiêu',curve)
            for f in range(start-1,end+5):
                curve.bevel_factor_end=min(1,max(0,(f-start)/(end-start)))
                curve.bevel_factor_start=min(1,max(0,(f-start-3.6)/(end-start)))
                curve.keyframe_insert(data_path='bevel_factor_start',frame=f)
                curve.keyframe_insert(data_path='bevel_factor_end',frame=f)
    for shot,start in enumerate((25,37)):
        side=1 if not shot else -1
        for i in range(3-shot):
            release=start+4-shot+2*i
            fly=dot('Đóm hoa đào',core)
            wings=[dot('Cánh',wing,fly) for _ in range(2)]
            trail=[dot('Bụi sáng',point) for _ in range(7)]
            origin=tips[release]
            def flight(f):
                if f<release:
                    a=i*tau/3+side*(f-start)*.59
                    d=min(5,(release-f)*.63)
                    return tips[max(19,int(f))]+Vector((cos(a)*d,-1.4,sin(a)*d))
                u=(f-release)/10
                spread=i-1+.5*shot
                return origin+Vector((side*spread*u*10+side*3*sin(pi*u),-23*u,
                                      spread*u*5+4*sin(pi*u)))
            for f in range(start-5,release+11):
                fly.location=flight(f)
                size=.68*max(0,min(1,(f-start+5)/4,(release+10-f)/4))
                fly.scale=(size,)*3
                fly.keyframe_insert(data_path='location',frame=f)
                fly.keyframe_insert(data_path='scale',frame=f)
                for s,ob in zip((-1,1),wings):
                    ob.scale=(.52,.25,1.46)
                    ob.location=(s*.88,0,1.02)
                    ob.rotation_euler.y=s*(.69+.45*sin(f*2.2+i))
                    ob.keyframe_insert(data_path='rotation_euler',frame=f)
                for j,ob in enumerate(trail):
                    ob.location=flight(f-.38*(j+1))
                    ob.scale=(size*(.56-.068*j),)*3
                    ob.keyframe_insert(data_path='location',frame=f)
                    ob.keyframe_insert(data_path='scale',frame=f)


decoy_faces=[(0,'meditate'),(6,'peek'),(15,'blink'),(18,'smirk'),(27,'calm'),
             (33,'cat'),(42,'peek'),(49,'blink'),(52,'focused'),(59,'meditate'),(67,'vanish')]


def decoy_pose(frame):
    """Three seconds at 24 fps. Rise, beckon twice, gather the light and spring."""
    def ramp(start,end):
        u=max(0,min(1,(frame-start)/(end-start)))
        return u*u*(3-2*u)
    def held(a,b,c,d):return ramp(a,b)*(1-ramp(c,d))
    tease=held(8,17,40,51)
    charge=held(49,61,65,71)
    leap=ramp(65,72)
    wave=sin((frame-17)*tau/13)
    look=held(3,10,18,28)-held(28,37,41,54)
    sway=sin(frame*tau/29)
    drop=-.49+.18*sway+.24*tease*wave-1.56*charge+2.8*leap
    angles={
        'spine':(.1+.15*tease+.43*charge-.24*leap,.16*tease*sway,.29*look),
        'head':(-.13-.19*charge+.1*wave*tease-.24*leap,.26*tease+.09*look,-.47*look),
        'upper_arm.L':(-.21-1.04*tease-.56*charge-.85*leap,
                       -.28-.52*tease+.64*charge-1.04*leap,.17*wave*tease-.86*charge),
        'forearm.L':(-.29-(1.41+.51*wave)*tease-.87*charge,.24*tease,-.47*charge),
        'hand.L':(-.65*tease*sin((frame-19)*tau/13),.3*wave*tease,.16*tease),
        'upper_arm.R':(-.31+.51*tease-.61*charge-.78*leap,.19+.34*tease-.65*charge+1.15*leap,.81*charge),
        'forearm.R':(-.54-.34*tease-.42*charge+.42*leap,0,.38*charge),
        'hand.R':(.13*tease,0,.16*sway),
        'lantern':(.76-.17*tease+.66*leap,.16,1.13*tease*sway+.16-1.23*charge)
    }
    for s,key in [(-1,'.R'),(1,'.L')]:
        advance=s*(.56+.58*charge)
        lift=(.94+.41*wave)*tease if s>0 else 0
        angles.update(stance(5.85+min(drop,-.23),advance,lift,.14*lift,key))
    stream(angles,frame*.26,.26*tease+.51*charge+.89*leap)
    angles['fur0']=(.14*sway,-.21*tease+.38*charge,.29*sin(frame*.28))
    for s,name in [(-1,'ear.R'),(1,'ear.L')]:
        flick=max(0,sin(frame*.57+.8*s))**6
        angles[name]=(.11+.18*flick,s*(.13+.27*flick+.44*charge-.15*leap),-.1*s*tease)
    return mix_pose(action('flash',.38),(drop,angles),ramp(0,10))


def showcase(scene,rig):
    clips={}
    for kind,title,start,count in [('throw','Phóng đóm',25,13),('backhand','Trở tay',37,13),
                                    ('flash','Q • Ẩn Thân Phân Thân',51,19),('dash','Lướt bóng',75,13),
                                    ('groom','Mèo dụi má',101,41),('stretch','Mèo vươn vai',141,41)]:
        rig.animation_data.action=None
        sample=cat_idle if kind in ('groom','stretch') else action
        poses=[sample(kind,i/(count-1)) for i in range(count)]
        for i,sample in enumerate(poses):
            insert_pose(rig,i+1,sample)
        take=rig.animation_data.action
        take.name='Ninja • '+title
        take.use_fake_user=True
        clips[kind]=pack_clip(poses)
        scene.timeline_markers.new(title,frame=start)
    rig.animation_data.action=None
    clips['decoy']=pack_clip([decoy_pose(f) for f in range(73)])
    clips['decoy']['expressions']=decoy_faces
    scene.frame_end=192
    for f in range(1,194):
        walk=light_step((f-1)/24)
        if f<25:pose=mix_pose(walk,action('throw',0),max(0,(f-18)/7))
        elif f<37:pose=action('throw',(f-25)/12)
        elif f<51:pose=action('backhand',min(1,(f-37)/12))
        elif f<75:pose=action('flash',min(1,(f-51)/18))
        elif f<=87:pose=action('dash',(f-75)/12)
        elif f<101:
            pose=action('throw',0)
            drape(pose[1],tau*(f-87)/14,0)
        elif f<141:pose=cat_idle('groom',(f-101)/40)
        elif f<=181:pose=cat_idle('stretch',(f-141)/40)
        else:pose=mix_pose(action('throw',0),walk,(f-181)/12)
        insert_pose(rig,f,pose)
    rig.animation_data.action.name='Ninja • Bước nhẹ · Phóng đóm · Kết ấn · Lướt'
    scene.frame_set(4)
    return clips
