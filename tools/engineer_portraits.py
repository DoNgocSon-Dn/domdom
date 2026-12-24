"""Run with blender -b Ky-Su-Co-Giap.blend -P tools/engineer_portraits.py.
For the elf, use Cung-Thu-Rung-Xanh.blend and append -- --cung.
For the dragon, use Long-Nhan.blend and append -- --hon.
For the fox, use Nha-Gia-Kim.blend and append -- --kim.
Requires ffmpeg. Keep the four-column expression order in sync with portraits.js.
"""
from pathlib import Path
import sys
import subprocess
import tempfile
import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError('Use a background process for the portraits')
elf="--cung" in sys.argv
dragon="--hon" in sys.argv
fox="--kim" in sys.argv
hero="kim" if fox else "hon" if dragon else "cung" if elf else "kysu"
scene=bpy.context.scene
scene.frame_set(1)
scene.render.engine='BLENDER_EEVEE'
scene.eevee.taa_render_samples=16
scene.view_settings.exposure=.28
cam=scene.camera
cam.location=(-10,-106,38) if elf or dragon else (-12,-106,40)
cam.rotation_euler=(Vector((0,0,24.4 if elf or dragon else 21.6))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale=39 if dragon else 38 if elf else 36
if fox:
    cam.location=(-10,-110,38)
    cam.rotation_euler=(Vector((0,0,26.5))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=45
for ob in scene.objects:
    if fox and any(c.name.startswith('03 • Đom đóm máy') for c in ob.users_collection):
        ob.hide_render=True
    if ob.parent and ob.parent.name.startswith(('Đóm tua-bin','Đóm mầm xanh','Đóm long châu','Long linh')):
        ob.hide_render=True
keys=scene.objects['head'].data.shape_keys
keys.animation_data_clear()
scene.render.resolution_x=scene.render.resolution_y=320
scene.render.image_settings.file_format='PNG'
dest=Path(__file__).resolve().parents[1]/'assets'/'pixel'/'chibi'
moods=['wonder','grin','happy','curious','excited','focused','wink','smirk',
       'shy','sad','oops','glee','talk','blink','left','right']
if elf:
    moods=['wink','calm','happy','excited','talk','blink','focused','smirk',
           'shy','sad','listen','aim','whistle','sleep','volley','hurt']
if dragon:
    moods=['calm','happy','shy','excited','focused','smirk','sad','hurt',
           'talk','blink','dream','aura','sleep','guard','chant','observe']
if fox:
    moods=['calm','happy','shy','excited','focused','smirk','sad','hurt',
           'talk','blink','idea','study','oops','sneeze','sleep','mix']
with tempfile.TemporaryDirectory() as tmp:
    for i,mood in enumerate(moods):
        for block in list(keys.key_blocks)[1:]:
            block.value=float(block.name==mood)
        scene.render.filepath=str(Path(tmp)/('%02d.png'%i))
        bpy.ops.render.render(write_still=True)
    def encode(name,*args):
        subprocess.run(['ffmpeg','-loglevel','error','-y','-start_number','0','-i',str(Path(tmp)/'%02d.png'),
                        *args,'-frames:v','1','-quality','91',str(dest/name)],check=True)
    encode(hero+'-pad.webp')
    encode(hero+'-faces.webp','-vf','tile=4x4')

