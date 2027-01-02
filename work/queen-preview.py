import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
c.animation_data_clear()
c.data.animation_data_clear()
for frame,angle in [(1,.2),(34,-.21),(61,-.5),(89,.21),(115,.49),(137,.16),(157,-.28),(180,-.04),(214,.39),(241,.2)]:
    c.location=(-2-110*math.sin(angle),-110*math.cos(angle),49)
    c.rotation_euler=(Vector((-2,0,26 if frame==115 else 21))-c.location).to_track_quat('-Z','Y').to_euler()
    c.keyframe_insert(data_path='location',frame=frame)
    c.keyframe_insert(data_path='rotation_euler',frame=frame)
    c.data.ortho_scale=88 if frame==115 else 72
    c.data.keyframe_insert(data_path="ortho_scale",frame=frame)
s.view_settings.exposure=.32
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=10
s.cycles.samples=2
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y=900,704
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'queen-preview'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,240
bpy.ops.render.render(animation=True)
