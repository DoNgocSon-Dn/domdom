import bpy
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
for group in bpy.data.collections:
    if group.name.startswith(('03 •','04 •')):
        group.hide_render=True
for ob in bpy.data.objects:
    if ob.parent and ob.parent.name.startswith(('Tâm lốc','Đóm lá','Sao nhỏ')) and ob.name.startswith('Hào quang'):
        ob.hide_render=True
c=s.camera
c.location=(-83,-98,74)
c.rotation_euler=(Vector((0,-6,17))-c.location).to_track_quat('-Z','Y').to_euler()
c.data.ortho_scale=82
s.eevee.taa_render_samples=10
s.render.resolution_x,s.render.resolution_y=936,744
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'gio-movie'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,96
bpy.ops.render.render(animation=True)
