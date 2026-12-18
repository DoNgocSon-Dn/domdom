"""Phù Thủy Sương. Coordinates in the shared chibi rig, Y up."""
from math import sin, cos, pi

ice, snow, blue, navy, light = '#83ffff','#ecffff','#4167bb','#243774','#9ce7ff'


def hat(loft,box,rod,diamond,star,gem):
    # Rigid frames stay on the head, independent of all expression keys.
    for side in (-1,1):
        x=side*3.68
        def point(a):
            return (x+3.03*cos(a),22.94+2.92*sin(a),8.78)
        for j in range(8):
            rod(point(pi*(j+.5)/4),point(pi*(j+1.5)/4),.38,'#a55a32')
        rod((x-2,23.88,9.03),(x-1.17,24.79,9.03),.27,snow)
        rod((side*6.43,23.64,8.78),(side*9,23.64,4.5),.38,'#a55a32')
    box(0,23.26,8.78,1.96,.38,.38,'#a55a32')
    # Wide rolled brim, bent crown, ribbon and enamel clasp.
    loft(navy,(0,30.8,0,32,26,8),(0,31.6,0,34,27,8),(0,32.6,0,26,22,7))
    loft(blue,(0,31.56,0,34.2,27.2,8),(0,32.14,0,33,26,8),(0,33.25,0,22,19,6))
    loft(light,(0,31.43,0,34.25,27.25,8),(0,31.69,0,34.28,27.28,8))
    loft('#3854a0',(0,32,0,22,19,5),(.4,36,-.4,19,16,5),
         (2,40,-1,14,12,4),(4,43,-1,9,8,2),(6,44,-1,4,5,1))
    loft(blue,(5,42.8,-1,7,7,2),(8,40,-1,6,6,2),(11,37.6,-1,5,4,1),
         (14,37.9,-1,.5,.8,.2))
    rod((13.6,37.9,-1),(13.6,35,-1),.25,light)
    diamond(13.6,34.8,-1,1.8,3,1.4,ice)
    loft(light,(0,32.7,0,22.8,19.6,5),(.3,35.7,-.3,20.4,17.55,5))
    loft(snow,(.24,35,-.2,21,18.3,5),(.33,35.5,-.26,20.8,18,5))
    diamond(5,34.3,9.2,5.5,7,1.6,navy)
    diamond(5,34.3,10,4.7,6.3,.72,snow)
    gem(5,34.4,10.6,3.2,4.6,1.45,'#30bdea')
    star(5,34.6,11.47,1.38,ice)
    for s in (-1,1):
        loft('#25244b',(s*9,13,-4,1,2,.3),(s*11,16,-4,4,5,1),
             (s*9,22,-3.7,5,6,1.7))
        diamond(s*9.4,19.45,5.5,1.25,2.8,.65,ice)
    for j in range(3):
        star(-6+j*2.35,33.9+j%2*.53,9.64,.68 if j!=1 else 1.1,snow)


def dress(box,diamond,rod,star):
    box(0,11.5,4.9,4,1.7,.35,navy)
    star(0,11.6,5.2,1.25,light)
    for side in (-1,1):
        rod((0,14,4),(side*4.4,7.38,4.98),.58,snow)
        diamond(side*2,8,5.1,1.25,1.85,.4,light)
    for j in range(3):
        star(0,8+j*.82,5.06-j*.23,.4,snow)


def wand(box,gem,rod):
    def pos(t):
        return (-.62*t,t,.26*t)
    rod(pos(0),pos(6),1.02,light)
    rod(pos(0),pos(-4),1.02,blue)
    gem(*pos(-4),1.65,2,1.57,ice)
    gem(*pos(5),2.8,2.3,2.65,snow)
    for s in (-1,1):
        rod(pos(4.9),(-3.6+s*2.7,7-s*1.4,1.7),.86,light)
        gem(-3.6+s*2.7,7-s*1.4,1.7,1.1,1.65,1.2,ice)
    for a,b,w,c in [(5,7,2.55,blue),(6,9.2,3.18,'#31c6fb'),(8.9,10,2.34,light),
                    (9.7,11,1.27,ice)]:
        rod(pos(a),pos(b),w,c)
    rod((-4.1,6.9,3.59),(-5.12,8.6,4),.65,ice)
    for j in range(6):
        a=j*pi/3
        rod((-4.7,7.7,4.2),(-4.7+1.34*cos(a),7.7+1.34*sin(a),4.2),.26,snow)



def expression_detail(m,box,rod,diamond,star,gem):
    # Low lids at rest, long outward lashes, glacial irises. The bookworm
    # looks sideways when embarrassed and wakes up when a spell takes shape.
    ink, lip = '#201933','#803c54'
    glance=m in ('bashful','shy','smirk')
    wide=m in ('startle','excited','frost')
    for s in (-1,1):
        x=s*3.68
        gem(s*5.25,20.97,7.56,2.34 if glance else 1.8,.92,.32,'#ff9293')
        if glance:
            for j in (-1,0,1):
                rod((s*5+j*.69,21.46,7.9),(s*5+j*.69-.38,20.6,7.9),.24,'#dc5a75')
        # Eyebrows
        fall=.63 if m in ('sad','bashful','hurt','shy','startle') else -.44 if m in ('focused','frost') else .04
        yb=25.62 if wide else 24.93
        rod((x-s*1.48,yb+fall,7.73),(x+s*1.23,yb-fall,7.73),.36,'#584064')
        if m in ('blink','doze','delight','happy','hurt') or (m=='smirk' and s>0):
            bend={'doze':-.86,'blink':-.49,'happy':.65,'delight':1.25,'hurt':-1.18}.get(m,.36)
            for j in (-1,1):
                rod((x,22.8+bend*.57,7.86),(x+1.87*j,22.8-bend*.48,7.86),.57,ink)
            rod((x+s*1.59,22.8-bend*.48,7.86),(x+s*2.43,23.1-bend*.48,7.86),.43,ink)
            if m=='hurt':
                gem(x+s*1.67,21.56,8,.8,1.64,.56,light)
            continue
        h=4.18 if wide else 2.17 if m in ('reading','focused','shy') else 3.27 if m in ('sad','bashful') else 2.72
        y=21.37+h*.45
        pupil=x+(.77 if glance else -.23*s)
        gem(x,y,7.48,4.18,h,.37,snow)
        gem(pupil,y,7.68,2.12 if m=='startle' else 3.13,h+.15,.32,ink)
        gem(pupil,y-.48,7.84,1.8 if m=='startle' else 2.62,h*.65,.23,'#3262b0')
        box(pupil,y-h*.33,7.98,1.54 if m=='startle' else 2.05,.56,.18,'#54d7ff')
        gem(pupil,y+.18,8.04,1.26,h*.58,.18,'#162049')
        top=y+h*.48
        slope=.68 if m in ('focused','frost') else -.46 if m in ('bashful','sad') else -.18
        rod((x-s*2,top-slope*.65,8.15),(x+s*1.93,top+slope*.65,8.15),.69,ink)
        rod((x+s*1.55,top+slope*.65,8.15),(x+s*2.53,top+.45+slope*.65,8.15),.49,ink)
        if m=='frost':
            for j in range(3):
                a=pi*j/3+pi/2
                rod((x-1.39*cos(a),y-1.39*sin(a),8.31),(x+1.39*cos(a),y+1.39*sin(a),8.31),.34,ice)
        elif m=='excited':
            diamond(x,y,8.31,1.63,2.69,.26,ice)
        else:
            box(pupil-.63,y+.19,8.25,.75,.69,.19,snow)
            box(pupil+.51,y-.67,8.25,.38,.39,.17,ice)
        if m=='sad':
            gem(x+s*1.19,21.36,8.22,1.94,.72,.4,light)
    if m in ('doze','startle','delight','talk','excited'):
        w,h={'talk':(1.42,1.05),'startle':(1.23,1.78),'doze':(.95,.76),
             'delight':(2.25,1.36),'excited':(1.66,1.53)}[m]
        gem(0,20.4,7.74,w,h,.49,lip)
        if m in ('delight','excited','talk'):
            box(0,20.11,8,w*.66,.39,.18,'#ff8996')
    elif m in ('bashful','hurt','shy'):
        for i in range(4):
            rod((i*.54-1.08,20.37-(i%2)*.33,7.8),(i*.54-.54,20.04+(i%2)*.33,7.8),.31,lip)
    else:
        for s in (-1,1):
            bend={'happy':.58,'sad':-.41,'calm':.17,'smirk':.35+s*.31}.get(m,0)
            rod((0,20.24,7.77),(s*(1 if m=='happy' else .77),20.24+bend,7.77),.35,lip)
