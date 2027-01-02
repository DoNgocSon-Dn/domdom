import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
c.animation_data_clear()
c.data.animation_data_clear()
for frame,angle in [(1,.16),(34,.22),(61,.56),(81,1.21),(98,.58),(115,.08),(137,-.39),(157,-.14),(180,.28),(214,.07),(241,.16)]:
    c.location=(-110*math.sin(angle),-110*math.cos(angle),49)
    c.rotation_euler=(Vector((2,-9 if 61<=frame<=81 else 0,24 if frame==115 else 21))-c.location).to_track_quat('-Z','Y').to_euler()
    c.keyframe_insert(data_path='location',frame=frame)
    c.keyframe_insert(data_path='rotation_euler',frame=frame)
    c.data.ortho_scale=81 if 61<=frame<=81 else 80 if frame==115 else 76
    c.data.keyframe_insert(data_path="ortho_scale",frame=frame)
s.view_settings.exposure=.32
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=10
s.cycles.samples=2
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y=900,704
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'kim-preview'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,240
bpy.ops.render.render(animation=True)
