import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
for frame,angle in [(1,1.18),(19,1.09),(32,.81),(51,.19),(68,.16),(81,.91),(103,.44),(128,.26),(145,.43),(169,.82),(193,1.18)]:
    c.location=(-112*math.sin(angle),-112*math.cos(angle),48)
    c.rotation_euler=(Vector((-4,1.5,19))-c.location).to_track_quat('-Z','Y').to_euler()
    c.keyframe_insert(data_path='location',frame=frame)
    c.keyframe_insert(data_path='rotation_euler',frame=frame)
c.data.ortho_scale=65
s.render.engine='BLENDER_WORKBENCH'
s.display.shading.light='STUDIO'
s.display.shading.color_type='MATERIAL'
s.display.shading.show_cavity=True
s.display.shading.cavity_type='WORLD'
s.display.shading.show_specular_highlight=False
s.display.render_aa='5'
s.world.color=(.018,.018,.055)
s.cycles.samples=3
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y=832,640
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'neko-take'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,192
bpy.ops.render.render(animation=True)
