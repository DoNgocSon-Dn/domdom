"""Blender -b Kiem-Khach-Gio.blend -P tools/wind_showcase.py -- --render"""
from math import sin, cos, pi, tau
from pathlib import Path
import sys
import bpy
import bmesh
from mathutils import Vector

scene = bpy.context.scene
source = Path(bpy.data.filepath)
if not bpy.app.background or source.stem != "Kiem-Khach-Gio":
    raise RuntimeError("Run in background on Kiem-Khach-Gio.blend")
scene.name = "Gió • Lốc Gió và đàn đóm"


def collection(label):
    group = bpy.data.collections.new(label)
    scene.collection.children.link(group)
    return group


wind = collection("03 • Q – Lốc Gió")
swarm = collection("04 • Năm đóm lá")
light = collection("05 • Ánh ngọc")


def put(label, data, parent=None, group=None):
    ob = bpy.data.objects.new(label, data)
    if group is None:
        group = parent.users_collection[0]
    group.objects.link(ob)
    ob.parent = parent
    return ob


def key(ob, frame, **kwargs):
    for prop, value in kwargs.items():
        setattr(ob, prop, value)
        ob.keyframe_insert(data_path=prop, frame=frame)


def shader(name, color, strength):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    if not mat.node_tree:
        mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    emit = nodes.new('ShaderNodeEmission')
    emit.inputs[0].default_value = (*color, 1)
    emit.inputs[1].default_value = strength
    mat.node_tree.links.new(emit.outputs[0], nodes.new('ShaderNodeOutputMaterial').inputs[0])
    return mat


jade = shader("Lá ngọc", (.008, .49, .32), 1.28)
pine = shader("Thanh trúc", (.005, .21, .27), 1.08)
mint = shader("Bạc hà", (.09, 1, .63), 1.68)
foam = shader("Ngọc trai", (.63, 1, .83), 3.65)
amber = shader("Mật", (1, .4, .04), 2.58)
gold = shader("Nắng", (1, .72, .19), 3.55)
pale = shader("Hạt sáng", (1, .96, .6), 5.2)


def soft_disk(name, color):
    # Camera-facing radial falloff remains visible without viewport compositing.
    mat = shader(name, color, 1.48)
    mat.surface_render_method = 'BLENDED'
    mat.use_transparency_overlap = False
    nodes = mat.node_tree.nodes
    link = mat.node_tree.links.new
    mix = nodes.new('ShaderNodeMixShader')
    emit = next(n for n in nodes if n.type == 'EMISSION')
    output = next(n for n in nodes if n.type == 'OUTPUT_MATERIAL')
    distance = nodes.new('ShaderNodeVectorMath')
    distance.operation = 'DISTANCE'
    distance.inputs[1].default_value = (.5, .5, .5)
    link(nodes.new('ShaderNodeTexCoord').outputs['Generated'], distance.inputs[0])
    fade = nodes.new('ShaderNodeValToRGB')
    ramp = fade.color_ramp
    ramp.interpolation = 'B_SPLINE'
    ramp.elements[0].color = (.44,)*4
    ramp.elements[1].position = .5
    ramp.elements[1].color = (0, 0, 0, 1)
    ramp.elements.new(.16).color = (.072,)*4
    ramp.elements.new(.34).color = (.009,)*4
    link(distance.outputs['Value'], fade.inputs[0])
    link(fade.outputs[0], mix.inputs[0])
    link(nodes.new('ShaderNodeBsdfTransparent').outputs[0], mix.inputs[1])
    link(emit.outputs[0], mix.inputs[2])
    link(mix.outputs[0], output.inputs[0])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(-1,-1,0), (1,-1,0), (1,1,0), (-1,1,0)], [], [(0,1,2,3)])
    mesh.materials.append(mat)
    return mesh


mist = soft_disk("Quầng lục", (.015, .78, .46))
sun = soft_disk("Quầng mật", (1, .49, .04))


def halo(parent, pos, size, data=mist):
    ob = put("Hào quang", data, parent, light)
    ob.location = pos
    ob.scale = (size,)*3
    ob.visible_shadow = False
    ob.display_type = 'WIRE'
    return ob


def thread(parent, label, pts, width, mat, tail=False):
    cv = bpy.data.curves.new(label, 'CURVE')
    cv.dimensions = '3D'
    cv.bevel_depth = width
    cv.bevel_resolution = 2
    cv.materials.append(mat)
    spline = cv.splines.new('POLY')
    spline.points.add(len(pts)-1)
    for i, (p, v) in enumerate(zip(spline.points, pts)):
        t = i/(len(pts)-1)
        p.co = (*v, 1)
        p.radius = (1-t)**1.8 if tail else sin(pi*t)**.72
    return put(label, cv, parent)


def strip(parent, name, rows, palette):
    n = len(palette)+1
    mesh = bpy.data.meshes.new(name)
    verts = [v for row in rows for v in row]
    faces = [(j,j+1,j+1+n,j+n) for j in range(len(verts)-n) if j%n != n-1]
    mesh.from_pydata(verts, [], faces)
    for mat in palette:
        mesh.materials.append(mat)
    for j, poly in enumerate(mesh.polygons):
        poly.material_index = j%len(palette)
    return put(name, mesh, parent)


def leaf(parent, side=1, wing=False):
    rows = []
    for j in range(21):
        t = j/20
        w = sin(pi*t)**.86*(.48+.59*t)
        y = .59*sin(pi*t)+1.08*t
        rows.append([(side*(2.93*t-.24*w*d), y+w*d, w*(1-abs(d))*.38)
                     for d in (-1, -.07, .06, 1)])
    obj = strip(parent, "Cánh lá" if wing else "Lá xoay", rows,
                [jade, foam, mint] if wing else [jade, mint, pine])
    thread(obj, "Viền lá", [r[3] for r in rows], .052, foam if wing else mint)
    return obj


def spark(parent):
    root = put("Sao nhỏ", None, parent)
    for x,y,m in [(.78,0,gold), (0,1.2,pale)]:
        thread(root, "Tia sao", [(x*k,y*k,0) for k in (-1,-.12,0,.12,1)], .13, m)
    return root


def bead(parent, loc, scale, mat):
    mesh = bpy.data.meshes.new("Hạt đóm")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    ob = put("Hạt đóm", mesh, parent)
    ob.location, ob.scale = loc, scale
    return ob


# One long, tapering brush stroke. A second, thinner updraft folds behind
# the first at a different depth. Times are shared with the Q animation.
vortex = put("Tâm lốc", None, group=wind)
vortex.location = (43, 0, 20)
vortex.rotation_euler.x = 1.34


def silk_material(strike=None):
    mat = shader("Lụa ngọc", (1, 1, 1), 1)
    mat.surface_render_method = 'BLENDED'
    nodes = mat.node_tree.nodes
    link = mat.node_tree.links.new
    ink = nodes.new('ShaderNodeVertexColor')
    ink.layer_name = "Ánh kiếm"
    emit = next(n for n in nodes if n.type == 'EMISSION')
    output = next(n for n in nodes if n.type == 'OUTPUT_MATERIAL')
    link(ink.outputs['Color'], emit.inputs[0])
    u = nodes.new('ShaderNodeAttribute')
    u.attribute_name = 'Along'
    alpha = ink.outputs['Alpha']
    # Slide a soft window along the strip. The tip draws first, the wake
    # lifts away from the hilt well after the blade completes its swing.
    for label, keys, blur in [
        ('Đầu nét', [(1,1.16), (42,1.16), (46,0), (52,0), (54,.09),
                     (60,1.16), (81,1.16), (84,0), (88,0), (97,1.16)], .14),
        ('Đuôi nét', [(1,-.55), (22,-.55), (42,1.02), (46,1.02), (50,-.55),
                      (60,-.55), (70,.5), (80,1.02), (84,1.02), (88,-.55), (97,-.55)], -.46)
    ]:
        if strike:
            start,end=strike
            delay=0 if blur>0 else (5.4 if end-start>8 else 3.6)
            keys=[(start+delay,0),(end+delay,1)]
            blur=.035 if blur>0 else -.21
            if delay:
                keys=[(start,-.6),(start+delay,0),(end+delay,1)]
        ramp = nodes.new('ShaderNodeMapRange')
        ramp.label = label
        ramp.interpolation_type = 'SMOOTHSTEP'
        link(u.outputs['Fac'], ramp.inputs[0])
        for frame, value in keys:
            key(ramp.inputs[1], frame, default_value=value)
            key(ramp.inputs[2], frame, default_value=value-blur)
        mul = nodes.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        link(alpha, mul.inputs[0])
        link(ramp.outputs[0], mul.inputs[1])
        alpha = mul.outputs[0]
    mix = nodes.new('ShaderNodeMixShader')
    link(alpha, mix.inputs[0])
    link(nodes.new('ShaderNodeBsdfTransparent').outputs[0], mix.inputs[1])
    link(emit.outputs[0], mix.inputs[2])
    link(mix.outputs[0], output.inputs[0])
    return mat


silk = silk_material()
# Each profile is (distance from the cutting edge, linear RGB, opacity).
wash = [
    (-.55, .006, .61, .46, 0), (-.24, .01, .8, .59, .06),
    (-.07, .07, 1.3, .8, .3), (-.018, .46, 2.6, 1.73, .69),
    (0, 3.6, 5, 3.5, 1), (.065, 1.4, 3, 2.2, .96),
    (.16, .12, 1.7, .87, .91), (.34, .009, .92, .59, .72),
    (.57, .004, .57, .51, .45), (.76, .005, .41, .5, .28),
    (1.08, .002, .34, .43, .09), (1.35, .007, .23, .5, 0)
]
sunbeam = [(-6, 1, .46, .12, 0), (-1, 1, .52, .1, .2),
           (0, 4, 2.6, .9, 1), (1, 1, .66, .14, .2), (6, 1, .49, .13, 0)]


def curve(knots, steps=64):
    # Cubic Bézier control points include depth as well as screen position.
    p = [Vector(v) for v in knots]
    for j in range(0, len(p)-1, 3):
        a, b, c, d = p[j:j+4]
        for i in range(steps + int(j+4 == len(p))):
            t = i/steps
            yield a*(1-t)**3+b*(3*t*(1-t)**2)+c*(3*t*t*(1-t))+d*t**3


def stroke(name, path, width, profile=wash, offset=0, twist=0, weight=1):
    mesh = bpy.data.meshes.new(name)
    verts, colors, along = [], [], []
    count, n = len(path)-1, len(profile)
    for i, p in enumerate(path):
        t = i/count
        tangent = path[min(count, i+1)]-path[max(0, i-1)]
        normal = Vector((-tangent.y, tangent.x, 0)).normalized()
        taper = sin(pi*t)**.87
        center = p+normal*(offset+twist*cos(t*tau))*taper
        for dist, r, g, b, opacity in profile:
            verts.append(center + normal*width*dist*taper*(.58+.8*t))
            colors.append((r, g, b, opacity*weight*taper**.56))
            along.append(t)
    mesh.from_pydata(verts, [], [(i,i+1,i+1+n,i+n) for i in range(count*n) if i%n < n-1])
    values = mesh.color_attributes.new(name="Ánh kiếm", type='FLOAT_COLOR', domain='POINT')
    for attr, rgba in zip(values.data, colors):
        attr.color = rgba
    mesh.attributes.new(name='Along', type='FLOAT', domain='POINT').data.foreach_set("value", along)
    mesh.materials.append(silk)
    ob = put(name, mesh, vortex)
    ob.visible_shadow = False


sweep = list(curve([(-20,-4,5), (-5,-8,6), (22,3,4), (13,13,2),
                    (7,19,-1), (-6,14,-5), (-13,6,-5)]))
curl = list(curve([(5,5,-2), (-4,9,-4), (-21,-4,-3), (-12,-12,0),
                   (-5,-18,4), (11,-12,6), (18,1,5)]))
flick = list(curve([(-19,-11,5), (-4,-5,6), (3,-12,4), (20,17,2)]))
stroke("Lưỡi gió", sweep, 5.75)
stroke("Sóng lụa", sweep, 2.3, offset=4.9, twist=2.3, weight=.44)
stroke("Nắng cắt", sweep[24:], .094, sunbeam, -1.8, .83)
stroke("Tơ ngọc", sweep[12:99], .52, offset=-1.04, twist=1.31)
stroke("Gió cuốn", curl, 3.7, weight=.86)
stroke("Làn gió", curl, 1.93, offset=2.7, twist=1.6, weight=.44)
stroke("Tơ nắng", curl[:-23], .09, sunbeam, -1.7, -.88)
stroke("Gió thoảng", flick, .72, weight=.77)
stroke("Chỉ vàng", flick[9:], .103, sunbeam, 1.14, 1.95)
for point, size in [((5,3,-9),12), ((-6,-10,-8),8)]:
    mist_light = halo(vortex, point, size)
    for frame, k in [(1,1),(22,1),(42,0),(53,0),(60,1),(66,.88),(75,0),(88,0),(97,1)]:
        key(mist_light, frame, scale=(size*k,)*3)
for frame, k, roll in [(1,.91,-.14), (31,1,.09), (51,.4,-.83), (56,.65,-.39),
                       (60,1,0), (69,1.09,.24), (80,.97,.37), (97,.91,-.14)]:
    key(vortex,frame,scale=(k,)*3,rotation_euler=(1.34,.14*sin(roll),roll))

# A gleam races down the blade just before the wake separates.
flash = spark(vortex)
halo(flash, (0,0,-.7), 5.7, sun)
for f,k,u in [(1,0,0),(53,0,0),(56,.72,.28),(60,1.93,.52),(64,1,.82),(69,0,1),(97,0,1)]:
    point = sweep[round(u*(len(sweep)-1))]
    key(flash, f, scale=(k,)*3, location=point+Vector((0,0,.7)), rotation_euler=(0,0,1-u*1.5))

# The leaves lag behind the leading edge and tumble out from the centre.
for i in range(54):
    is_leaf = i%4 == 0
    mote = leaf(vortex) if is_leaf else spark(vortex)
    base = .86+.34*sin(i*7.8) if is_leaf else .26+.64*(i%7 == 1)
    for j in range(0,97,2):
        t = tau*j/96
        age = max(0, min(1, (j-51-i%6)/31))
        pulse = sin(age*pi)**2
        angle = t+i*2.397+.26*sin(2*t+i)+.86*pulse
        r = 15.3+4*sin(i*4.7+t*2)+4.8*pulse
        z = 5.1*cos(i+angle)
        pos = (r*cos(angle), .83*r*sin(angle)+2.8*cos(i*.9), z+2*pulse)
        k = base*(.74+.26*cos(4*t+i))*(1+.37*pulse)
        turn = angle+1.3 if is_leaf else .13*sin(angle)
        key(mote, 1+j, location=pos, scale=(k,)*3,
            rotation_euler=(.62*sin(angle*2+i)+2.5*pulse if is_leaf else 0,0,turn))

# The five trails follow the sampled positions of the insects, including bobbing.
orbit = put("Quỹ đạo lá", None, group=swarm)
orbit.location = (83,0,20)
orbit.rotation_euler.x = 1.34


def flight(i, t):
    a = tau*(t+i/5)+.065*sin(2*tau*t+i)
    r = 12.2+1.25*cos(a*2+i*1.54)
    return Vector((r*cos(a), .86*r*sin(a)+1.42*sin(3*a+i), 2*sin(a*2)))


for i in range(5):
    bug = put("Đóm lá %d"%(i+1), None, orbit)
    halo(bug, (0,0,-1.3), 5.2)
    halo(bug, (0,0,-.6), 3.3, sun)
    bead(bug, (0,0,0), (.85,1.09,.82), amber)
    belly = bead(bug, (0,-.11,.57), (.66,.85,.5), pale)
    bead(bug, (0,.87,.05), (.55,.49,.45), jade)
    for side in (-1,1):
        joint = put("Khớp cánh", None, bug)
        joint.location = (side*.28,.51,-.25)
        leaf(joint, side, True)
        lower = leaf(joint, side)
        lower.rotation_euler.z = -side*.87
        lower.scale = (.55,.53,.57)
        for j in range(97):
            flap = sin(tau*j/8+i*1.71)
            key(joint, 1+j, rotation_euler=(0,side*(.43+.52*flap),side*(.25+.26*flap)))
    tail = thread(orbit, "Đuôi sáng", [(0,0,0)]*18, .13, mint, tail=True)
    sparks = [bead(orbit,(0,0,0),(.1,)*3,gold) for k in range(3)]
    for j in range(0,97,2):
        t = j/96
        key(bug, 1+j, location=flight(i,t), rotation_euler=(0,0,.32*sin(tau*t+i*1.62)))
        key(belly, 1+j, scale=Vector((.66,.85,.5))*(.93+.14*sin(t*tau*3+i*1.27)))
        for k, point in enumerate(tail.data.splines[0].points):
            key(point, 1+j, co=(*flight(i,t-k*.006),1))
        for k, speck in enumerate(sparks):
            pos = flight(i,t-.051-.021*k)+Vector((.3*sin(i+k+t*tau),.48*cos(3*k+i+t*tau),.45))
            key(speck, 1+j, location=pos, scale=(.09+.058*cos(t*tau*3+i+k),)*3)

# Sample the animated blade in world space. The light ribbons follow the
# actual steel through the cut, including the planted step and torso turn.
dance=collection("06 • Kiếm vũ · Phóng đóm")
def blade_at(t):
    scene.frame_set(int(t),subframe=t-int(t))
    blade=bpy.data.objects['lantern'].evaluated_get(bpy.context.evaluated_depsgraph_get())
    def center(i):
        return sum((blade.matrix_world@blade.data.vertices[j].co for j in range(i,i+6)),Vector())/6
    return center(-38),center(-14)


def blade_trail(start,end):
    # Round the wake between the sampled poses. Preserve the exact points
    # for the insects that detach from the steel.
    path=[blade_at(frame) for frame in range(start,end+1)]
    for _ in range(3):
        path=[path[0]]+[tuple(x.lerp(y,u) for x,y in zip(a,b))
            for a,b in zip(path,path[1:]) for u in (.25,.75)]+[path[-1]]
    count=len(path)-1
    verts,colors,along=[],[],[]
    n=len(wash)
    for i in range(count+1):
        t=i/count
        base,tip=path[i]
        w=sin(pi*t)**.67
        for d,r,g,b,opacity in wash:
            verts.append(tip.lerp(base,.57*d*w))
            colors.append((r,g,b,opacity*w*(.46 if start==52 else .86)))
            along.append(t)
    mesh=bpy.data.meshes.new("Ánh thép")
    mesh.from_pydata(verts,[],[(i,i+1,i+1+n,i+n) for i in range(count*n) if i%n<n-1])
    attr=mesh.color_attributes.new(name="Ánh kiếm",type='FLOAT_COLOR',domain='POINT')
    for point,color in zip(attr.data,colors):
        point.color=color
    mesh.attributes.new(name="Along",type="FLOAT",domain="POINT").data.foreach_set("value",along)
    mesh.materials.append(silk_material((start,end)))
    put("Vệt lưỡi kiếm",mesh,group=dance).visible_shadow=False


for start,end in [(27,33),(39,45),(52,63)]:
    blade_trail(start,end)


def launch(i,frame):
    _,tip=blade_at(frame)
    root=put("Đóm xuất kiếm %d"%(i+1),None,group=dance)
    root.rotation_euler.x=1.34
    halo(root,(0,0,-.3),5)
    halo(root,(0,0,-.2),3.2,sun)
    bead(root,(0,0,0),(.66,.93,.6),pale)
    for side in (-1,1):
        wing=leaf(root,side,True)
        for j in range(18):
            key(wing,frame+j,rotation_euler=(0,side*(.55+.51*sin(j*1.87+i)),side*.24))
    flare=spark(root)
    for j,k in [(0,2.35),(3,.46),(5,0)]:
        key(flare,frame+j,scale=(k,)*3)
    tail=thread(root,"Tơ đóm",[(0,0,0)]*12,.13,mint,True)
    def path(t):
        u=max(0,t)/14
        arc=sin(u*pi)
        return tip+Vector(((i-2)*2*u+6*arc*cos(i*2),-33*u,10*u+arc*(7+3*sin(i))))
    for j in range(-1,18):
        k=.68*min(1,max(0,j+1),max(0,(16-j)/6))
        key(root,frame+j,location=path(j),scale=(k,)*3)
        for idx,point in enumerate(tail.data.splines[0].points):
            v=root.rotation_euler.to_matrix().transposed()@(path(j-idx*.38)-path(j))
            key(point,frame+j,co=(*v/.68,1))


for i,f in enumerate((29,30,31,41,43)):
    launch(i,f)

# Five lights chase the spinning sword, open into a fan and drift away.
def wake(i,t):
    u=max(0,min(1,(t-51)/12))
    fan=max(0,(t-61)/10)
    a=tau*(i/5+u*u*(3-2*u))-.65
    r=10+9*sin(u*pi)+3*u
    ring=Vector((r*cos(a),r*sin(a),9+3*sin(a+u*pi)+3*u))
    end=Vector(((i-2)*10,-27-6*fan,10+5*sin(pi*i/4)+4*fan))
    return ring.lerp(end,min(1,fan)**.8)

for i in range(5):
    spirit=put("Linh quang %d"%(i+1),None,group=dance)
    bead(spirit,(0,0,0),(.46,)*3,pale)
    halo(spirit,(0,0,0),4.3)
    for side in (-1,1):
        wing=leaf(spirit,side,True)
        wing.scale=(.55,)*3
    trail=thread(spirit,"Dấu lốc",[(0,0,0)]*24,.093,mint,True)
    for j in range(50,76):
        rot=1.34+.4*cos(j*1.4+i)
        k=min(1,(j-50)/4,(75-j)/10)
        key(spirit,j,location=wake(i,j),scale=(k,)*3,rotation_euler=(rot,0,0))
        inv=spirit.rotation_euler.to_matrix().transposed()
        for p,point in enumerate(trail.data.splines[0].points):
            v=inv@(wake(i,j-.089*p)-wake(i,j))
            key(point,j,co=(*v,1))

# The spinning cut releases a tilted, open crescent below the eyes. The
# second fine thread follows it a few frames late as the feet land.
def release_arc(second):
    root=put("Vòng kiếm" if not second else "Dư âm",None,group=dance)
    mesh=bpy.data.meshes.new("Gió cuốn theo kiếm")
    verts,colors,along=[],[],[]
    n=len(wash)
    for j in range(129):
        u=j/128
        a=-pi*1.26+u*pi*1.71
        w=sin(pi*u)**.81
        for d,r,g,b,opacity in wash:
            radius=23-5*u-4.8*d*w
            verts.append((radius*cos(a),radius*sin(a),2.7*sin(a-.55)+7*u+1.1*d*w))
            colors.append((r,g,b,opacity*w**.57))
            along.append(u)
    mesh.from_pydata(verts,[],[(i,i+1,i+1+n,i+n) for i in range(128*n) if i%n<n-1])
    attr=mesh.color_attributes.new(name="Ánh kiếm",type='FLOAT_COLOR',domain='POINT')
    for point,color in zip(attr.data,colors):
        point.color=color
    mesh.attributes.new(name="Along",type="FLOAT",domain="POINT").data.foreach_set("value",along)
    mesh.materials.append(silk_material((56+second*2,65+second*2)))
    put("Lụa sáng",mesh,root).visible_shadow=False
    thread(root,"Viền kim",[(23.7*cos(a),23.7*sin(a),3*sin(a-.55)+7*j/96)
        for j in range(97) for a in [-pi*1.26+j*pi*1.71/96]],.048,gold)
    for frame,k,roll in [(53,0,-1),(55,.16,-.75),(60,.93,-.21),(63,1,0),(68,1.12,.41),(72,1.18,.53)]:
        key(root,frame+second*2,scale=(k,)*3,location=(0,-6*k,8+second*3),
            rotation_euler=(.18-.31*second,0,roll+second*2.8))
    wire=next(ob for ob in root.children if ob.type=='CURVE')
    for frame,size in [(53,0),(60,.064),(64,.045),(70,0)]:
        key(wire.data,frame+second*2,bevel_depth=size)


release_arc(0)
release_arc(1)

# A brief mint reflection from the blade on the character's side.
lamp = bpy.data.lights.new("Phản chiếu", 'POINT')
lamp.color, lamp.shadow_soft_size = (.28,1,.69), 6
put("Phản chiếu", lamp, group=light).location = (18,-7,22)
for f,power in [(1,650),(49,650),(60,6200),(66,2500),(76,650),(97,650)]:
    key(lamp, f, energy=power)

cam = scene.camera
cam.location = (36,-115,48)
target = Vector((41,0,20))
cam.rotation_euler = (target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale = 132
scene.render.resolution_x, scene.render.resolution_y = 1750, 804
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_samples = 8
scene.eevee.taa_render_samples = 48
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active
            view.shading.type = 'RENDERED'
            view.shading.use_compositor = 'DISABLED'
            view.overlay.show_overlays = False
            view.region_3d.view_location = target
            view.region_3d.view_rotation = cam.rotation_euler.to_quaternion()
            view.region_3d.view_distance = 97
            view.region_3d.view_perspective = 'ORTHO'

comp = bpy.data.node_groups.new('Ánh Lốc Gió','CompositorNodeTree')
scene.compositing_node_group = comp
comp.interface.new_socket(name='Image', in_out='OUTPUT',socket_type='NodeSocketColor')
src = comp.nodes.new('CompositorNodeRLayers')
glare = comp.nodes.new('CompositorNodeGlare')
glare.inputs['Type'].default_value = 'Fog Glow'
glare.inputs['Threshold'].default_value = 1.36
glare.inputs['Size'].default_value = .62
glare.inputs['Strength'].default_value = 1.67
dst = comp.nodes.new('NodeGroupOutput')
comp.links.new(src.outputs[0],glare.inputs[0])
comp.links.new(glare.outputs[0],dst.inputs[0])

scene.frame_set(62)
scene.render.filepath = str(source.with_name('Kiem-Khach-Gio-Q.png'))
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(source.with_name('Kiem-Khach-Gio-Q.blend')))
if '--render' in sys.argv:
    bpy.ops.render.render(write_still=True)
    wind.hide_render=True
    swarm.hide_render=True
    for ob in light.objects:
        if ob.parent and ob.parent.users_collection[0] in (wind,swarm):ob.hide_render=True
    cam.location=(-41,-108,71)
    cam.rotation_euler=(Vector((0,-6,17))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=73
    scene.render.resolution_x,scene.render.resolution_y=1050,866
    for frame,label in [(31,'Chem'),(44,'Hat'),(62,'Xoay')]:
        scene.frame_set(frame)
        scene.render.filepath=str(source.with_name('Gio-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
