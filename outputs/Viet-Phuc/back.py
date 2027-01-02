import bpy, math
from mathutils import Vector
from pathlib import Path
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='Hầm Đom Đóm • Tà áo Việt'
scene.frame_start=1
scene.frame_end=240
scene.render.fps=24
for file,x,yaw in [('Nha-Gia-Kim',-23,0),('Long-Nhan',23,0)]:
    with bpy.data.libraries.load(str(root/(file+'.blend')),link=False) as (src,dst):
        dst.collections=[s for s in src.collections if s.startswith('01 • ')]
    cast=dst.collections[0]
    scene.collection.children.link(cast)
    turn=next(o for o in cast.objects if o.parent is None)
    pivot=bpy.data.objects.new(file,None)
    cast.objects.link(pivot)
    turn.parent=pivot
    pivot.location.x=x
    pivot.rotation_euler.z=yaw
    for r,z,c in [(17.1,-1.95,(.05,.032,.052,1)),(17.2,-1.16,(.91,.46,.09,1)),(16.98,-.52,(.126,.069,.1,1))]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=1.02,location=(x,0,z))
        m=bpy.data.materials.new('Sơn mài')
        m.diffuse_color=c
        m.use_nodes=True
        shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        shader.inputs['Base Color'].default_value=c
        bpy.context.object.data.materials.append(m)
def aim(o):
    o.rotation_euler=(Vector((0,0,22))-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power,col in [((-47,57,76),100500,(1,.78,.62)),((42,43,50),54000,(.62,.79,1)),((6,-28,63),95000,(1,.67,.4))]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    l=bpy.context.object
    l.data.energy=power
    l.data.size=44
    l.data.color=col
    aim(l)
bpy.ops.object.camera_add(location=(0,161,25))
cam=bpy.context.object
aim(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=96
scene.camera=cam
scene.world=bpy.data.worlds.new('Chàm')
scene.world.use_nodes=True
background=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
background.inputs['Color'].default_value=(.013,.021,.064,1)
scene.view_settings.look='AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version=0
scene.render.engine='CYCLES'
scene.cycles.samples=10
scene.cycles.use_denoising=True
scene.render.resolution_x=1360
scene.render.resolution_y=840
scene.render.resolution_percentage=100
scene.render.filepath=str(root/'Viet-Phuc-Lung.png')
scene.frame_set(4)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.shading.color_type='MATERIAL'
            v.overlay.show_overlays=False
            v.region_3d.view_perspective='ORTHO'
            v.region_3d.view_location=(0,0,22)
            v.region_3d.view_distance=73
            v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Viet-Phuc-Lung.blend'))
bpy.ops.render.render(write_still=True)


cam.location.z=13
cam.data.ortho_scale=80
scene.render.resolution_y=438
scene.render.resolution_x=1480
for f in [4,46,53]:
    scene.frame_set(f)
    scene.render.filepath=str(root/('Lung-'+str(f)+'.png'))
    bpy.ops.render.render(write_still=True)
