import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
out=Path(__file__).resolve().parent
sys.path.insert(0,str(out))
files=dict(den='Nguoi-Gac-Den',suong='Phu-Thuy-Suong',gio='Kiem-Khach-Gio',lua='Hiep-Si-Anh-Lua',ninja='Ninja-Bong-Dem',nguyet='Nu-Hoang-Huyet-Nguyet',kysu='Ky-Su-Co-Giap',cung='Cung-Thu-Rung-Xanh',kim='Viet-Phuc/Nha-Gia-Kim',hon='Viet-Phuc/Long-Nhan')
for id,file in files.items():
    bpy.ops.wm.open_mainfile(filepath=str(out.parent/(file+'.blend')),load_ui=False)
    scene=bpy.context.scene
    scene.frame_set(1)
    cam=scene.camera
    head=scene.objects.get('head')
    import avatar_art
    params={
      'den':(25,35,-18,'excited'),'suong':(26.2,37.5,13,'calm'),
      'gio':(23,36,-13,'smirk'),'lua':(26.8,37,18,'happy'),
      'ninja':(24,31,-14,'smirk'),'nguyet':(26.7,36,19,'smirk'),
      'kysu':(23,37,-14,'excited'),'cung':(26,37,16,'calm'),
      'kim':(28,43,-13,'happy'),'hon':(24,31,14,'focused')
    }
    z,size,x,mood=params[id]
    for ob in scene.objects:
        if ob.type=='MESH' and not any(c.name.startswith('01') for c in ob.users_collection):ob.hide_render=True
        if ob.parent and ob.parent.name.startswith(('Đóm','Long linh')):ob.hide_render=True
    keys=head.data.shape_keys
    keys.animation_data_clear()
    for block in list(keys.key_blocks)[1:]:block.value=float(block.name==mood)
    scene.render.engine='CYCLES'
    scene.cycles.samples=12
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=3
    scene.render.film_transparent=False
    scene.render.use_compositing=False
    scene.render.resolution_x=scene.render.resolution_y=320
    scene.render.resolution_percentage=100
    scene.view_settings.exposure=.18
    cam=bpy.data.objects.new("Avatar",bpy.data.cameras.new("Avatar"))
    scene.collection.objects.link(cam)
    for marker in scene.timeline_markers:marker.camera=None
    scene.camera=cam
    cam.data.type='ORTHO'
    cam.data.ortho_scale=size
    cam.data.clip_end=500
    cam.location=(x,-106,z+14)
    cam.rotation_euler=(Vector((0,0,z))-cam.location).to_track_quat('-Z','Y').to_euler()
    avatar_art.backdrop(scene,cam,id)
    scene.render.image_settings.file_format='PNG'
    scene.render.filepath=str(out/(id+'.png'))
    bpy.ops.render.render(write_still=True)
