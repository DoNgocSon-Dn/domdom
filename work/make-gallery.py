import bpy,runpy,os
original=bpy.context.scene
p=r"D:/Download/dowload/2026-12-13/b-n-ang-ti-p-qu/outputs/20-Bao-Vat-Pet-Cong.blend"
assert bpy.app.background and not os.path.exists(p)
s=runpy.run_path(r"D:/Download/dowload/2026-12-13/b-n-ang-ti-p-qu/work/domdom/tools/relic_preview.py")['scene']
assert bpy.context.scene==s
bpy.data.scenes.remove(original)
s.frame_set(26)
print(s.camera.name,s.view_settings.view_transform,flush=True)
bpy.ops.wm.save_as_mainfile(filepath=p,compress=True)
bpy.ops.wm.open_mainfile(filepath=p)
s=bpy.context.scene
print(s.name,len(s.objects),len(s.timeline_markers),s.frame_current,s.camera.name,flush=True)
for f in [26,478]:
    s.frame_set(f)
    s.render.resolution_percentage=65
    s.render.filepath=r"D:/Download/dowload/2026-12-13/b-n-ang-ti-p-qu/outputs/Blender-"+str(f)+".png"
    bpy.ops.render.render(write_still=True)
