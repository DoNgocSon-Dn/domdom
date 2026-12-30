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
    print("ACTOR",id,cam and list(map(round,cam.location)),head and [list(map(round,head.dimensions)),list(map(round,head.matrix_world.translation))], [o.name for o in scene.objects if o.type=="MESH"][:10],head and head.data.shape_keys and list(head.data.shape_keys.key_blocks.keys())[:10], [c.name for c in scene.collection.children][:6])