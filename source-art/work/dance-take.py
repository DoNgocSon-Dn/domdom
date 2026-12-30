import bpy, math
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
c=s.camera
s.render.engine='BLENDER_EEVEE'
s.eevee.taa_render_samples=10
s.view_settings.exposure=.36
s.render.resolution_x,s.render.resolution_y=896,704
s.render.image_settings.file_format='PNG'
s.render.resolution_percentage=100
c.data.ortho_scale=63
for index in range(144):
    t=index/144
    # Two passes, the second from the other shoulder in slow motion.
    frame=25+index*.5 if index<48 else 25+(index-48)*.25
    s.frame_set(int(frame),subframe=frame%1)
    angle=-.22+.31*math.sin(2*math.pi*t) if index<48 else .83-.84*(index-48)/96
    c.location=(-110*math.sin(angle),-110*math.cos(angle),54 if index<48 else 38)
    c.rotation_euler=(Vector((-1,0,19))-c.location).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=str(Path(__file__).parent/'dance-preview'/f'frame-{index:04}.png')
    bpy.ops.render.render(write_still=True)
