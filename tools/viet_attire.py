"""Vietnamese silk tunics, headwear and embroidery in keeper.py game coordinates."""
from math import sin, cos, tau

ruby, crimson, rose = '#bd1233', '#ec2342', '#ff6380'
silk, shade, midnight = '#164695', '#102b60', '#0e1939'
cream, ivory, brass, gold = '#fff2cd', '#fffbed', '#c28031', '#ffcd60'
jade, mint = '#098c81', '#58f1d6'


def lotus(x,y,z,s,rod,diamond):
    for k in (-1,1):
        rod((x,y,z),(x+k*1.95*s,y+.8*s,z),.65*s,'#ff8e85')
        rod((x,y,z+.09),(x+k*1.23*s,y+1.66*s,z+.1),.72*s,'#ffc4b4')
    diamond(x,y+1.36*s,z+.23,1.15*s,2.7*s,.36,ivory)
    diamond(x,y+.12*s,z+.45,.86*s,.79*s,.35,gold)


def back_embroidery(fox,connect,diamond):
    # Keep stitching on the same rigid panel as the tunic. Leave the centre
    # below the shoulder blades clear for the independently rigged tail.
    def petal(x,y,a,b,w,c,layer=0):
        dx,dy=a-x,b-y
        r=w*.5/(dx*dx+dy*dy)**.5
        u,v=x+dx*.55,y+dy*.55
        outline=[(x,y),(u-dy*r,v+dx*r),(a,b),(u+dy*r,v-dx*r)]
        connect([[(i,j,-4.86-.09*layer+z) for i,j in outline] for z in (.27,-.06)],c)
    if fox:
        for k in (-1,1):
            petal(0,11.47,k*4.33,12.77,1.12,gold)
            petal(0,11.54,k*2.86,14.67,1.46,'#ff968e',1)
            petal(0,11.6,k*1.42,15.22,1.21,'#ffd8b8',2)
        petal(0,11.77,0,15.73,1.62,ivory,3)
        diamond(0,11.71,-5.28,1.4,1.31,.31,gold)
    else:
        # Sunburst above two stepped wings.
        for k in (-1,1):
            for i in range(2):
                petal(k*.65,11.9+i*1.18,k*(4.98-i*.62),13.4+i*1.22,.94,mint if i else gold)
        for i in range(8):
            a=i*tau/8
            petal(0,13.43,1.95*cos(a),13.43+1.95*sin(a),.92,gold,1)
        diamond(0,13.43,-5.14,1.66,1.66,.29,cream)
    # Thin secondary border following the sloped lower panel.
    border=[(.53,4.13),(2.7,4.13),(3.72,5.16),(4.65,4.13),(6.3,4.13)]
    for k in (-1,1):
        connect([[(k*x,y+dy,-5.54+.14*(y-4.13)+dz)
                  for dy,dz in ((-.16,0),(.16,0),(.16,.22),(-.16,.22))]
                 for x,y in border],gold)
    diamond(0,4.34,-5.54,1.42,1.25,.33,cream if fox else mint)


def tunic(fox,box,gem,rod,loft,diamond,connect):
    main,edge=(crimson,ruby) if fox else (silk,shade)
    trim=gold if fox else mint
    # The inner shirt ends above the slits. Separate silk panels flare at the knee.
    loft(edge,(0,8.42,0,11.92,8.4,1.8),(0,12,0,11.2,8.52,1.68),
         (0,16.3,0,13.34,9.05,2.2))
    for sign in (-1,1):
        hem=(0,3.64,sign*4.86,14.12,1.36,.47)
        loft(gold,(0,3.12,sign*4.95,14.3,1.32,.44),hem)
        loft(main,hem,(0,8.3,sign*4.01,12.51,1.73,.6),
             (0,11.2,sign*3.75,11.64,1.83,.72),
             (0,16.68,sign*3.55,12.51,2.57,1.12))
    back_embroidery(fox,connect,diamond)
    # Standing collar, offset closure and small metal buttons.
    box(0,16.52,0,11.66,2.74,10.36,edge,2.1)
    box(0,17.67,0,11.79,.53,10.48,trim,2.13)
    rod((-.42,17.52,5.29),(-.42,15.57,5.29),.38,trim)
    rod((-.42,15.57,5.21),(-4.82,13.85,4.84),.36,trim)
    rod((-4.82,13.85,4.84),(-5.11,8.77,4.94),.38,trim)
    for x,y in [(-.47,16.7),(-2.5,14.93),(-4.69,13.91),(-4.86,11.59),(-5,9.36)]:
        gem(x,y,5.39 if y>15 else 5.06,.88,.83,.69,gold)
    if fox:
        # Embroidered lotus stem over the right slit and a small matching bud.
        rod((-.33,3.91,5.76),(2.46,8.23,5.07),.53,jade)
        rod((1.25,6.25,5.53),(4.61,7.04,5.5),.82,mint)
        lotus(2.55,8.09,5.17,1.15,rod,diamond)
        lotus(-2.68,4.58,5.85,.87,rod,diamond)
        lotus(3.39,13.12,4.94,.74,rod,diamond)
    else:
        # Long-beaked bird above waves on the front.
        def line(x,y,a,b,w,c):
            rod((x,y,6.17-.12*y),(a,b,6.17-.12*b),w,c)
        line(-4.64,10.51,-2.46,9.25,.7,gold)
        line(-4.62,9.12,-2.46,9.28,.56,gold)
        line(-3.8,9.66,1.4,8.31,1.02,gold)
        line(1.1,8.42,2.96,10.96,.71,gold)
        line(2.84,10.94,5.66,10.51,.51,cream)
        line(-1.58,9.12,-2.48,13.46,.82,gold)
        line(-2.4,13.29,.13,10.32,.95,cream)
        line(-1.82,12.25,-.67,8.89,.77,gold)
        line(-.95,10.67,.26,8.69,.88,gold)
        line(.13,10.32,.16,8.61,.75,gold)
        for i in range(6):
            line(i*2-6,5.35+i%2,i*2-4,6.35-i%2,.61,mint)


def trousers(x,fox,box,loft,gem):
    # The split hem clears the moving lower leg and exposes ivory silk trousers.
    loft(cream,(x,4,0,4.46,4.43,.88),(x,8.5,0,4.34,4.19,.8))
    box(x,3.55,0,4.77,2.83,4.88,ivory,.87)
    shoe=ruby if fox else midnight
    rim=(x,.62,.52,4.8,6.49,1.04)
    loft('#332339',(x,0,.52,4.67,6.34,1.03),rim)
    loft(shoe,rim,(x,1.62,.5,4.75,6.42,1.06),(x,2.35,.29,4.61,5.86,1))
    gem(x,1.92,3.31,2.42,.81,1.27,gold)


def non_la(connect,rod,gem):
    # Thin panels leave two real openings at the ears. No cap across the cone.
    def point(r,a,offset=0):
        h=(18.2-r)*.72+offset
        q=r*cos(a)
        return (r*sin(a),29.48+.906*h+.423*q,-3.45-.423*h+.906*q)
    def azimuth(i):
        # Extra clearance at the front for the white tufts as the ears fold.
        return {3:tau/10,21:tau*9/10}.get(i,i*tau/24)
    def sector(i,inside,outside,c,depth=.42):
        a,b=azimuth(i),azimuth(i+1)
        connect([[point(r,t,v) for r,t in [(inside,a),(inside,b),(outside,b),(outside,a)]]
                 for v in (-depth,0)],c)
    radii=(.44,8.4,15.6,18.36)
    for i in range(24):
        gap=i in (3,4,19,20)
        a=azimuth(i)
        for j in range(3):
            if gap and j==1:
                continue
            sector(i,radii[j],radii[j+1],'#ffde91' if i%3 else '#ffda83')
        sector(i,18.36,18.67,'#a85124',.78)
        for r in (3.8,6.1,8.4,10.8,13.2,15.6,18.24):
            if gap and 8.4<r<15.6:
                continue
            rod(point(r,a,.06),point(r,azimuth(i+1),.06),.27 if r<18 else .48,
                '#db9848' if r<18 else cream)
        if i%2==0:
            for j in range(3):
                if gap and j==1:
                    continue
                rod(point(radii[j],a,.09),point(radii[j+1],a,.09),.18,'#fff0bb')
    gem(0,33.17,0,14.13,4.8,10.04,'#bb652f')
    gem(*point(.01,0),2.4,1.63,2.3,crimson)
    for side in (-1,1):
        for angle in (tau/10,5*tau/24):
            rod(point(8.4,side*angle),point(15.6,side*angle),.41,'#a85124')
        # Fur fills each opening. Only the part above the seam articulates.
        gem(10*side,34.43,-.1,7.44,7.43,6.04,'#d77a38')
        rod(point(16,side*1.15,-.43),(side*10.53,23.4,6.03),.84,ruby)
        rod((side*10.53,23.4,6.03),(side*6.36,17.65,5.57),.83,crimson)


    # Silk flower pinned to the right of the brim.
    # The pin spans the edge, but petals sit entirely above/outside it.
    # Local u runs along the rim, v up the face, w along the pin.
    from mathutils import Vector
    foot=Vector(point(18.32,.57))
    normal=Vector((.4,.68,.7)).normalized()
    across=Vector((.85,-.02,-.51)).normalized()
    up=normal.cross(across).normalized()
    across=up.cross(normal)
    def pin(u,v,w):
        return foot+u*across+v*up+w*normal
    rod(pin(0,0,-.26),pin(0,0,2.08),1.55,brass)
    def petal(a,start,end,width,depth,c):
        rows=[]
        for l,r in [(start,.18),(start+.48*(end-start),.81),
                    (start+.76*(end-start),1),(end-.21,.77),(end,.4)]:
            rows.append([pin(sin(a)*l+cos(a)*b*width*r,
                             cos(a)*l-sin(a)*b*width*r,depth+h*r)
                         for b,h in ((-.7,-.36),(.7,-.36),(1,0),(.7,.43),(0,.62),(-.7,.43),(-1,0))])
        connect(rows,c)
    petal(-.96,.6,4.88,1.09,1.52,jade)
    petal(1.62,.8,4.57,1.03,1.66,'#38b491')
    for i in range(5):
        a=i*tau/5+.12
        petal(a,.42,3.3,1.47,2.13,rose if i%2 else '#ff4261')
        rod(pin(.57*sin(a),.57*cos(a),2.77),pin(1.72*sin(a),1.72*cos(a),2.76),.27,'#ffb9a1')
    gem(*pin(0,0,2.95),2.34,2.21,2.06,'#ffad28')
    gem(*pin(0,0,3.54),1.46,1.45,1.43,'#fff099')


def khan_dong(connect,rod,gem):
    # Nested folded fabric. The front edges overlap at the middle of the brow.
    def loop(rx,rz,y,fold):
        return [(rx*sin(a),y+fold*max(0,cos(a))*abs(sin(a))*2,rz*cos(a)-.5)
                for a in (i*tau/24 for i in range(24))]
    connect([loop(11.39,10.35,29.98,0),loop(11.55,10.1,35.4,0),
             loop(9.95,8.58,36.96,0)],midnight)
    for i,c in enumerate(('#0d1532','#24386a','#182b57','#293d6d','#111e42')):
        y=29.21+1.31*i
        connect([loop(11.63,10.51,y,.94),loop(11.93,10.76,y+.4,.94),
                 loop(11.61,10.42,y+1.38,.94)],c)
    connect([loop(11.62,10.48,36.32,.38),loop(11.58,10.44,36.76,.38)],gold)
    connect([loop(11.69,10.5,36.84,.31),loop(11.62,10.48,37.67,0),
             loop(10.11,8.97,38.06,0)],'#1b2a50')
    # Inset crown with rolled indigo edges, visible from the overhead game camera.
    for r,y,c in [(10.28,38.22,'#364478'),(9.72,38.31,midnight),
                  (9.18,38.42,'#2b3965'),(8.6,38.49,'#121c3c')]:
        connect([loop(r,r*.86,y-.45,0),loop(r-.22,r*.86-.2,y,0)],c)
    for k in (-1,1):
        for i in range(3):
            rod((0,29.9+1.53*i,10.37),(k*6.7,32.45+1.53*i,8.56),.48,'#405486')
    gem(0,31.72,10.42,2.78,3.41,1.08,gold)
    gem(0,31.72,11,1.83,2.44,1,jade)
