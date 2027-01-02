import bpy,json,bmesh,math,pathlib
from mathutils import Vector,Matrix
base=pathlib.Path(__file__).parent
data=dict(json.loads((base/'loot48.json').read_text()))
names="Song Đóm|Đóm trở về|Giáp|Tim|Hồi lướt|Tầm phóng|Cánh gió|Gió ngược|Ngòi vàng|Trăng khuyết|Sương lạnh|Xuyên tuyến|Sét nhánh|Hút sương|Vỏ ngọc|Tàn lửa|Săn đầu đàn|Kết liễu|Đuôi sao|Bình minh|Cánh hộ vệ|Nở hoa|Xu|Mana|Đèn Lửa|Đèn Băng|Đèn Sét|Đèn Độc|Thủy Tinh|Hư Không|Huyết Nguyệt|Thời Gian|Bão Tuyết|Thiên Thạch|Dây Leo|Triệu Hồn|Phân Thân|Hồi Phục|Lốc Xoáy|Nguyền Rủa|Robot Mini|Drone|Tháp|Nhân Bản|Tim Rơm|Vương Miện|Cánh Bướm|Ngọc Cóc".split('|')
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.name='Hầm Đom Đóm • Kho báu'
s.frame_end=120
s.render.fps=24
s.render.engine='BLENDER_WORKBENCH'
s.render.resolution_x=1600
s.render.resolution_y=1080
s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Đêm')
s.world.color=(.009,.014,.033)
def shade(sh):
    sh.light='STUDIO'
    sh.color_type='MATERIAL'
    sh.show_cavity=True
    sh.cavity_type='WORLD'
    sh.show_specular_highlight=True
    sh.background_type='WORLD'
shade(s.display.shading)
mats={}
def mat(c):
    if c not in mats:
        m=bpy.data.materials.new(c)
        m.diffuse_color=(*[(i/255)**2.2 for i in bytes.fromhex(c[1:])],1)
        mats[c]=m
    return mats[c]
def mesh(name,parts,at):
    bm=bmesh.new()
    me=bpy.data.meshes.new(name)
    for c,x,y,z,w,h,d,a,k in parts:
        if k=='box':v=bmesh.ops.create_cube(bm,size=1)['verts']
        elif k=='gem':
            v=[bm.verts.new(p) for p in [(0,0,.5),(.5,0,0),(0,.5,0),(-.5,0,0),(0,-.5,0),(0,0,-.5)]]
            for j in range(4):
                u,r=v[j+1],v[(j+1)%4+1]
                bm.faces.new((v[0],u,r));bm.faces.new((v[5],r,u))
        else:v=bmesh.ops.create_cone(bm,segments=12 if k=='coin' else 8,radius1=.5,radius2=.5,depth=1,cap_ends=True)['verts']
        me.materials.append(mat(c))
        transform=Matrix.Translation((x,-z,y)) @ Matrix.Rotation(-a,4,'Y') @ Matrix.Diagonal((w,d,h,1))
        if k=='coin':transform @= Matrix.Rotation(math.pi/2,4,'X')
        bmesh.ops.transform(bm,matrix=transform,verts=v)
        for vert in v:
            for f in vert.link_faces:f.material_index=len(me.materials)-1
    bm.to_mesh(me);bm.free();me.update()
    o=bpy.data.objects.new(name,me);group.objects.link(o);o.location=at
    return o
font=bpy.data.fonts.load('C:/Windows/Fonts/arialbd.ttf')
font.pack()
models=[]
for i,key in enumerate(list(data)[:-1]):
    if i%8==0:
        group=bpy.data.collections.new(str(i//8+1)+' • '+['Phòng thưởng','Đàn đóm','Đóm và tài nguyên','Đèn và pháp khí','Trượng và sách','Cơ khí và báu vật'][i//8])
        s.collection.children.link(group)
    x=(i%8-3.5)*23
    z=(2.5-i//8)*24
    mesh('Bệ • '+names[i],data['base'],(x,0,z-8.5)).scale=(.92,.92,.74)
    o=mesh(names[i],data[key],(x,0,z+2));models.append(o)
    for f in range(1,122,5):
        t=(f-1)*math.tau/120
        a=t*2+i*.75
        o.location.z=z+2+.85*math.sin(a)
        o.rotation_euler=(math.radians(-9),0,t*2 if key=='coin' else .48*math.sin(a))
        o.keyframe_insert(data_path='location',frame=f)
        o.keyframe_insert(data_path='rotation_euler',frame=f)
    label=bpy.data.curves.new(names[i],'FONT');label.body=names[i];label.font=font;label.size=2.42;label.align_x='CENTER'
    label.materials.append(mat('#ffde97' if i<24 else '#afefff'))
    text=bpy.data.objects.new('Tên • '+names[i],label);group.objects.link(text)
    text.location=(x,-8,z-10.3);text.rotation_euler.x=math.radians(80)
for f in [1,31,61,91,121]:
    s.frame_set(f)
    print(f,len(models),min(round(o.location.z-((2.5-i//8)*24),3) for i,o in enumerate(models)))
bpy.ops.object.camera_add(location=(0,-220,39))
cam=bpy.context.object;s.camera=cam;cam.rotation_euler=(math.radians(80),0,0);cam.data.type='ORTHO';cam.data.ortho_scale=192;cam.data.clip_end=600
bpy.ops.object.select_all(action='DESELECT')
s.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.overlay.show_overlays=False;shade(sp.shading)
            sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=12
cam.data.ortho_scale=221
s.view_settings.view_transform="Standard"
s.view_settings.exposure=.45
s.render.filepath=str(base/'KhoBau.png')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'KhoBau.blend'))
bpy.ops.render.render(write_still=True)
