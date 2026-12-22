"""Kiếm Khách Gió. Geometry in character coordinates, Y up and +Z forward."""
from mathutils import Vector
from math import cos, sin, pi

hair = ('#0f1e31','#142f40','#204754','#306367','#60b394')
gold, brass, cream, mint, jade = '#ffce64','#964926','#fff5dc','#a4ffd0','#17a48a'


def tunic(box, diamond, rod, loft, gem):
    # Ivory inner robe and crossed left-over-right lapels.
    loft('#f8ebcd',(0,6.15,0,12.8,8.82,2.24),(0,11,0,10.8,7.6,1.6),
         (0,15.66,0,12.1,8.13,2.08),(0,17.28,0,9.4,6.3,1.64))
    box(0,17.11,.32,8.1,1.65,7.35,jade,1.13)
    for s in (-1,1):
        edge=4.1 if s>0 else 4.55
        a=(s*3.82,17.1,edge)
        b=(-s*2.19,12.1,edge+.28)
        rod(a,b,1.67,'#115858')
        rod((a[0],a[1],edge+.88),(b[0],b[1],edge+1.13),.88,mint)
        rod((a[0]+s*.73,a[1],edge+.91),(b[0]+s*.73,b[1],edge+1.14),.24,gold)
    box(0,11.89,.28,11.93,2.31,9.46,'#144754',1.84)
    for h in (10.78,12.92):
        box(0,h,.28,12.09,.31,9.64,gold,1.87)
    box(0,11.84,5.36,9.65,1.39,.95,jade)
    for s in (-1,1):
        diamond(s*2.17,11.76,6.17,2.45,1.46,.43,brass)
        diamond(s*2.17,11.76,6.46,1.57,.8,.34,gold)
    gem(0,11.83,6.13,2.94,2.88,1.24,gold)
    gem(0,11.83,6.66,2.13,2.11,.66,jade)
    diamond(0,11.89,7.07,1.28,1.37,.28,mint)
    rod((2.4,11.48,5.96),(3.39,8.98,6.01),.28,brass)
    diamond(3.39,8.95,6.14,1.45,1.86,.78,gold)
    gem(3.39,8.95,6.62,.97,1.09,.36,mint)
    for j in (-1,0,1):
        rod((3.39,8.14,6.08),(3.57+j*.42,6.42,6.16),.4,'#bd4832')


def sleeve(side,x,ex,ey,loft,diamond):
    # Bell sleeves gathering over the narrow forearm guards.
    loft(cream,(ex+side*.51,ey-2.25,-1.22,5.03,5.61,1),
         (ex,ey-.38,.05,5.39,6.05,1.18),(x,14.59,.17,4.44,5.04,1))
    loft(jade,(ex+side*.6,ey-2.77,-1.5,5.11,5.91,1),
         (ex+side*.49,ey-1.8,-.89,5.34,5.99,1.1))
    loft(gold,(ex+side*.61,ey-2.82,-1.51,5.21,5.99,1),
         (ex+side*.58,ey-2.54,-1.34,5.23,5.99,1))
    diamond(x,15.6,3.19,1.58,1.48,.49,mint)


def robe_panel(side,part):
    # A wrapped skirt, open in front. Alternate tucks and brocade borders.
    columns=[0,.07,.18,.41,.48,.54,.68,.75,.84,.94,1]
    rows=[0,.27,.6,.82,.88,.94,1]
    vs,fs,cs=[],[],[]
    for t in rows:
        for u in columns:
            a=u*2.74
            x=side*((5.68+3.47*t)*sin(a)+t**2*2.68-.82*(1-t))
            z=(5.21+t*1.26)*cos(a)+.39*sin(8*pi*u)*t+(.28 if side<0 else 0)
            y=11.51-t*(7.02+2.74*u+.77*sin(pi*u))
            vs.append((x,y,z))
    n=len(columns)
    # Doubled surfaces with a narrow bound seam at every edge.
    count=len(vs)
    vs.extend((x-side*.19,y+.04,z*.965) for x,y,z in vs[:])
    for i in range(len(rows)-1):
        for j in range(n-1):
            k=i*n+j
            ids=[k,k+1,k+n+1,k+n]
            col=[jade,cream,'#fff7dd','#c0e8ce','#feebbd','#45bb95','#238c78','#207464','#14465a','#2b9a8a'][j]
            if i==3:col=mint
            if i==4:col=gold
            if i==5:col='#16625e'
            fs.extend([ids,[k+count for k in ids]])
            cs.extend([col,'#137469'])
            for a,b,edge in [(k,k+n,j==0),(k+1,k+1+n,j==n-2),
                             (k,k+1,i==0),(k+n,k+n+1,i==len(rows)-2)]:
                if edge:
                    fs.append([a,b,b+count,a+count])
                    cs.append(gold)
    part.append(vs,fs,cream)
    part.colors[-len(cs):]=cs


def silk_ties(part,weights):
    # Two long scarf ends hang independently behind the skirt.
    for side in (-1,1):
        first=len(part.verts)
        for j in range(16):
            t=j/15
            x=side*(2.4+9.4*t**1.42)
            y=16.35-11.67*t+1.23*sin(pi*t)
            z=-4.17-6.9*t
            for u in (-1,-.7,.7,1):
                part.verts.append(Vector((x+u*1.52,-z+.3*u,y+.7*side*u))-part.pivot)
            k=first+j*4
            weights.append((k,k+4,'cape' if j<6 else 'cape_mid' if j<11 else 'cape_tip'))
            if j:
                for i in range(3):
                    b=k+i
                    part.faces.append([b-4,b-3,b+1,b])
                    part.colors.append(gold if j==14 else mint if i==1 else jade)


def ponytail(loft,gem,rod,diamond):
    dark,low,mid,top,shine=hair
    # Sweep up from the ribbon and separate into curled locks behind the ear.
    gem(10.6,32,-6,9.2,9.4,8.6,mid)
    for x,z,h,shade in [(12.4,-6.5,18,mid),(15.66,-8.2,20.4,low),
                         (10.7,-10.5,15.3,dark),(13.43,-12,17.1,top)]:
        loft(shade,(x-2,h,z-2,.44,1,.15),(x+1.6,h+2,z,3.58,3.6,.9),
             (x+2.3,25,z+1,4.88,5.16,1.18),(x,31.5,z+.54,5.82,5.51,1.31),
             (10.9,35.63,z*.78,4.67,3.35,.98))
    loft(top,(15.35,21.62,-5.34,1.2,1,.29),(16.89,26,-5,2.58,3.2,.64),
         (14.98,31.75,-4.8,3.14,3.25,.72),(11.21,36.01,-5.7,3.65,3.72,.89))
    rod((14.73,31.74,-3.04),(15.69,30.54,-2.99),.82,shine)
    # A pale trailing ribbon with a gold tip.
    loft(mint,(18.77,24.18,-4.36,.89,.89,.2),(19.8,25.64,-3.81,2.26,1.26,.32),
         (16.87,29.3,-3.12,2.38,1.37,.27),(10.1,31.04,-2,2.01,1.43,.33))
    diamond(18.77,24.23,-3.81,1.18,1.79,.71,gold)


def hairpin(gem,rod,loft,diamond,star):
    # Woven, open bow at the base of the ponytail.
    gem(8,30.9,-3.2,5.85,6,5,jade)
    for s in (-1,1):
        a,b,c=(9,31,-1),(10+s*2.8,34.88,-1.35),(11+s*4.39,32.96,-1.47)
        rod(a,b,1.1,mint)
        rod(b,c,1.08,gold)
        rod(c,a,1.04,jade)
    diamond(9.23,31.58,.12,2.47,3.52,1.64,gold)
    diamond(9.23,31.58,1,1.57,2.16,.68,mint)
    # Tuft and two small swept leaves at the temple.
    loft(hair[2],(-.2,31.41,-.26,2.61,3.57,.67),(1.24,34.04,-.7,1.67,1.88,.33),
         (3.95,34.51,-.71,.46,.87,.14))
    for x,y in [(5.47,26.32),(6.87,27.84)]:
        rod((x-1,y-.64,9.69),(x+1,y+.83,9.45),.45,gold)
        diamond(x,y+.51,9.87,1.45,1.88,.46,mint)
    star(7.61,28.7,9.64,1.1,gold)
    for s in (-1,1):
        gem(s*9.45,19.12,5.48,1.43,1.62,1.22,mint)


def saber(part,at,rod,gem):
    # Local basis of a swept single-edged blade. First handle ring is the palm.
    def point(t,w=0,z=0):
        # +Z is forward in the game. The white cutting edge (-w) leads,
        # the darker spine (+w) is on the wielder's side.
        return (-.23*t+.973*z, .79*t+.584*w+.186*z, .568*t-.812*w+.134*z)
    rod(point(0),point(-4.15),1.39,'#213b48')
    rod(point(0),point(3.07),1.39,'#213b48')
    for t in (-3.9,-2.53,2.29,3.77):
        rod(point(t-.19),point(t+.19),1.62,gold)
    gem(*point(-4.26),1.81,1.73,1.74,gold)
    gem(*point(-4.26,0,.72),1.19,.98,.73,jade)
    for t,w,c in [(2.93,2.75,brass),(3.32,2.97,gold),(3.68,2.42,'#155d57')]:
        rod(point(t,-w),point(t,w),.66,c)
    gem(*point(3.16,0,.48),2.37,2.37,1.37,brass)
    gem(*point(3.16,0,1.15),1.45,1.45,.68,mint)
    # Shallow ridge, polished cutting edge and a curved tip. The bevel follows
    # the arc on both faces so it remains visible through a complete slash.
    rings=[(3.82,0,1.04),(9,0,1.08),(15,.32,1.03),(18,.93,.88),(20.2,2,.08)]
    verts=[]
    for t,w,r in rings:
        for a,b in [(-1,0),(-.51,.36),(.52,.28),(1,0),(.52,-.28),(-.51,-.36)]:
            verts.append(at(point(t,w+a*r,b*r)))
    for i,c in enumerate(('#f5ffff','#96cfdb','#467084','#467084','#96cfdb','#f5ffff')):
        faces=[]
        for j in range(len(rings)-1):
            a=j*6+i
            b=j*6+(i+1)%6
            faces.append([a,b,b+6,a+6])
        # All sides are added below as a single closed island.
        if i==0:
            start=len(part.verts)
            part.append(verts,[list(range(6)),list(range(24,30))],c)
        part.faces.extend([[start+v for v in face] for face in faces])
        part.colors.extend([c]*len(faces))
    rod(point(4.4,-.21,.36),point(10.68,-.18,.36),.21,'#d3fff9')


def face(m,box,rod,diamond,star,gem,loft,skin):
    ink,lip,blush='#211a30','#862f40','#ff9483'
    grin=m in ('grin','happy','excited','challenge')
    stern=m in ('focused','gust','dash','challenge')
    for side in (-1,1):
        x=3.77*side
        if m=='puff':
            # Two rounded cheek volumes, blended into the jaw below the eyelids.
            loft(skin,*[(side*4.83,y,z,w,d,k) for y,z,w,d,k in [
                (18.39,5.18,2.43,2.6,.89),(18.84,5.73,4.74,4.24,1.6),
                (19.62,6.02,6.38,5.43,1.95),(20.67,6.14,6.83,5.82,2.14),
                (21.66,6.07,6.1,5.2,1.97),(22.3,5.8,4.9,3.85,1.53),
                (22.7,5.3,3.4,2.7,.95)]])
            gem(side*4.86,20.57,9.02,3.75,1.72,.33,'#ff897d')
            for j in (-1,0,1):
                rod((side*4.9+j*.85+.19,20.97,9.25),(side*4.9+j*.85-.22,20.24,9.25),.27,'#ffc4a6')
            # Scrunch up the eyelids, brows down towards the nose.
            rod((side*1.81,24.05,8.06),(side*5.56,25.47,8.06),.6,hair[1])
            rod((side*1.95,22.74,8.29),(side*5.66,23.19,8.29),.81,ink)
            rod((side*5.56,23.17,8.29),(side*6.45,23.76,8.29),.47,ink)
            continue
        gem(side*5.25,20.91,7.53,2.83 if m in ('shy','puff') else 2.06,1.03,.32,blush)
        for j in (-1,1):
            rod((side*5.15+j*.64,21.16,7.73),(side*5+j*.64-.14,20.71,7.73),.19,'#de6558')
        slant=.87 if stern else -.62 if m in ('sad','hurt','shy') else .23
        if m=='smirk' and side<0:slant=-.53
        rod((x-1.42*side,25.11-slant*.6,7.97),(x+side*1.6,25.28+slant*.43,7.97),.48,hair[1])
        if m in ('happy','blink','grin','hurt','whistle') or (side>0 and m in ('smirk','challenge')):
            d=-.37 if m in ('blink','whistle') else 1.14
            if m=='hurt':
                for k in (-1,1):
                    rod((x-1.5*side,22.8,7.83),(x+side*1.51,22.8+k*1.33,7.83),.71,ink)
            else:
                for k in (-1,1):
                    rod((x,22.99+d*.4,7.83),(x+k*1.85,22.86-d*.55,7.83),.66,ink)
                rod((x+side*1.65,22.9-d*.53,7.87),(x+side*2.45,23.19-d*.53,7.87),.49,ink)
            continue
        h=2.69 if m=='dash' else 3.2 if stern else 4.13
        y=21.17+h*.46
        u=x+(.58 if m=='shy' else -.45 if m=='smirk' else -.17*side)
        gem(x,y,7.53,4.38,h,.32,cream)
        gem(u,y,7.68,3.57,h+.2,.31,ink)
        gem(u,y-.18,7.86,3.06,h*.83,.22,'#12655f')
        gem(u,y-h*.28,7.99,2.78,h*.41,.2,'#33dc97')
        box(u,y-h*.39,8.09,1.68,.47,.16,'#c3ff8e')
        gem(u,y+.18,8.1,1.48,h*.63,.18,hair[0])
        slope=.8 if stern else -.47 if m=='sad' else -.05
        rod((x-side*2.03,y+h*.5-slope*.67,8.26),(x+side*1.74,y+h*.51+slope*.62,8.26),.71,ink)
        rod((x+side*1.56,y+h*.51+slope*.62,8.28),(x+side*2.62,y+h*.51+slope*.62+.59,8.28),.54,ink)
        if m=='gust':
            diamond(x,y,8.54,1.29,2.08,.19,'#b2ffdb')
            rod((x+side*1.27,y-.57,8.46),(x+side*2.69,y+.03,8.46),.28,'#d8ffdf')
        elif m=='excited':
            star(u,y,8.42,1.51,gold)
        else:
            box(u-.73,y+.29,8.35,1,1,.18,'#ffffff')
            diamond(u+.73,y-.66,8.36,.61,.77,.17,cream)
        if m=='sad':
            gem(x+side*1.3,21.19,8.37,.9,1.27,.34,'#8ee3fc')
        if m=='dash':
            for k in (0,1):
                rod((x+side*1.87,22.15+k*.68,8),(x+side*2.97,22.47+k*.68,8),.25,mint)
    if grin or m=='talk':
        w,h=(3.31,1.41) if m=='grin' else (1.56,1.21) if m=='talk' else (2.49,1.66)
        gem(0,20.3,7.64,w,h,.46,lip)
        box(0,20.61,7.94,w*.78,.47,.21,cream)
        if m=='grin':
            box(0,20.17,7.92,w*.68,.49,.21,cream)
        else:
            box(0,19.94,7.92,w*.57,.46,.21,'#ff8e89')
        if m in ('happy','challenge'):
            diamond(.61,20.27,8.06,.71,.96,.2,cream)
    elif m=='puff':
        for s in (-1,1):
            rod((0,20.59,7.85),(s*.83,20.59,7.85),.44,lip)
            rod((s*.79,20.57,7.85),(s*1.15,21.12,7.85),.45,lip)
        for j in range(2):
            rod((-5.3+j*.9,21.19,9.52),(-5.9+j*.9,20.26,9.52),.38,jade)
        return
    elif m=='whistle':
        gem(.39,20.39,7.68,1.1,.93,.39,lip)
    else:
        bend=-.4 if m in ('sad','hurt') else .05 if stern else .34
        for s in (-1,1):
            rod((0,20.21,7.76),(s*1.04,20.21+bend+(.32*s if m=='smirk' else 0),7.76),.42,lip)
        if m=='smirk':
            diamond(.76,20.3,7.99,.55,.83,.19,cream)
    # Two distinctive jade cheek marks on her sword side.
    for j in range(2):
        rod((-5.6+j*.91,21.26,8.08),(-6.19+j*.91,20.49,8.08),.34,jade)
