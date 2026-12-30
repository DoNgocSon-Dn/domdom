import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
for frame,angle in [(1,1.18),(19,1.09),(32,.48),(51,.15),(68,.16),(81,.91),(103,.44),(128,.26),(145,.43),(169,.82),(193,1.18)]:
    c.location=(-112*math.sin(angle),-112*math.cos(angle),48)
    c.rotation_euler=(Vector((-4,1.5,19))-c.location).to_track_quat('-Z','Y').to_euler()
    c.keyframe_insert(data_path='location',frame=frame)
    c.keyframe_insert(data_path='rotation_euler',frame=frame)
c.data.ortho_scale=65
s.render.engine='CYCLES'
s.cycles.samples=3
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y=832,640
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path(__file__).parent/'ninja-movie'/'frame-')
s.render.fps=24
s.frame_start,s.frame_end=1,192
bpy.ops.render.render(animation=True)
