import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
c.animation_data_clear()
c.data.animation_data_clear()
c.location=(0,108,70)
c.rotation_euler=(Vector((0,6,19))-c.location).to_track_quat('-Z','Y').to_euler()
c.data.ortho_scale=73
s.view_settings.exposure=.32
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=10
s.cycles.samples=2
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y=720,600
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'kim-wag'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,48
bpy.ops.render.render(animation=True)
