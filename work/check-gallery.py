import bpy
s=bpy.context.scene
for f in [118,220,306,409]:
    s.frame_set(f)
    s.render.resolution_percentage=36
    s.render.filepath=r"D:/Download/dowload/2026-12-13/b-n-ang-ti-p-qu/outputs/Blender-"+str(f)+".png"
    bpy.ops.render.render(write_still=True)
