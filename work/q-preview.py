import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
for frame,angle in [(49,.32),(85,.09),(125,-.33),(151,-.13)]:
    c.location=(27-170*math.sin(angle),-170*math.cos(angle),84)
    c.rotation_euler=(Vector((27,0,17))-c.location).to_track_quat('-Z','Y').to_euler()
    c.keyframe_insert(data_path='location',frame=frame)
    c.keyframe_insert(data_path='rotation_euler',frame=frame)
c.data.ortho_scale=130
s.view_settings.exposure=.32
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=10
s.cycles.samples=2
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y=928,522
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'q-preview'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=49,151
bpy.ops.render.render(animation=True)
