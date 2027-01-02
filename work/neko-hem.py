import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
c.location=(-86,-94,18)
c.rotation_euler=(Vector((0,0,9.4))-c.location).to_track_quat('-Z','Y').to_euler()
c.data.ortho_scale=31
s.view_settings.exposure=.86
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
s.render.filepath=str(Path(__file__).parent/'neko-hem'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,87
bpy.ops.render.render(animation=True)
