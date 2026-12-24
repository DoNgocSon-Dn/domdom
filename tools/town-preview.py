"""blender -b --factory-startup -P tools/town-preview.py -- <output directory>
Read the actual Three.js geometry, colours and poses. Never clear an interactive scene.
"""
import bpy,sys,subprocess,json,tempfile
from mathutils import Matrix,Vector
from pathlib import Path

if not bpy.app.background:raise RuntimeError('Use Blender in background mode')
base=Path(__file__).resolve().parents[1]
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
out.mkdir(exist_ok=True,parents=True)
source="""global.window=global;require('./js/vendor/three.min.js');
const fs=require('node:fs');
const files=['hub','town-figures'].map(s=>fs.readFileSync('js/'+s+'.js','utf8'));
eval(files.join('\\n')+`
const data=hubState.npcs.map(n=>{
  const group=townFigure(THREE,n,new THREE.MeshLambertMaterial());
  const nodes=[],parts=[];
  group.traverse(o=>{
    if(o===group)return;
    const strip=o.geometry.attributes;
    nodes.push(o);
    parts.push({name:o.name,parent:nodes.indexOf(o.parent),pts:Array.from(strip.position.array),rgb:Array.from(strip.color.array),frames:[]});
  });
  for(let i=0;i<=144;i++){
    group.animate(i/12,Math.min(2,Math.floor(i/48)),false);
    nodes.forEach((o,j)=>{o.updateMatrix();parts[j].frames.push(o.matrix.toArray())});
  }
  return {name:n.name,id:n.id,parts}
});
process.stdout.write(JSON.stringify(data));
`);"""
people=json.loads(subprocess.check_output(['node','-e',source],cwd=base))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE'
scene.eevee.taa_render_samples=12
scene.view_settings.view_transform='Standard'
scene.render.fps=24
scene.frame_end=288
scene.world=bpy.data.worlds.new('Chạng vạng')
scene.world.color=(.013,.019,.046)
scene.world.use_nodes=True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value=(.013,.019,.046,1)
scene.render.image_settings.file_format='PNG'
cache={}
def material(c):
    if c not in cache:
        mat=bpy.data.materials.new('Vải %03d'%len(cache))
        mat.diffuse_color=(*c,1)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*c,1)
        shader.inputs['Roughness'].default_value=.72
        shader.inputs['Emission Color'].default_value=(*c,1)
        shader.inputs['Emission Strength'].default_value=.27
        cache[c]=mat
    return cache[c]

basis=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
roots=[]
for i,n in enumerate(people):
    collection=bpy.data.collections.new(n['name'])
    scene.collection.children.link(collection)
    root=bpy.data.objects.new(n['name'],None)
    collection.objects.link(root)
    roots.append(root)
    root.location=((i%4-1.5)*109,(1-i//4)*32,(1-i//4)*94)
    parts=[]
    for part in n['parts']:
        v=part['pts']
        vs=[(v[j],-v[j+2],v[j+1]) for j in range(0,len(v),3)]
        unique=list(dict.fromkeys(vs))
        ids={p:j for j,p in enumerate(unique)}
        mesh=bpy.data.meshes.new(part['name'])
        mesh.from_pydata(unique,[],[[ids[p] for p in vs[j:j+3]] for j in range(0,len(vs),3)])
        colors={}
        for j,face in enumerate(mesh.polygons):
            c=tuple(part['rgb'][9*j:9*j+3])
            if c not in colors:
                colors[c]=len(colors)
                mesh.materials.append(material(c))
            face.material_index=colors[c]
        obj=bpy.data.objects.new(part['name'],mesh)
        collection.objects.link(obj)
        obj.parent=root if part['parent']<0 else parts[part['parent']]
        parts.append(obj)
        for f,values in enumerate(part['frames']):
            mat=Matrix([values[k:k+4] for k in range(0,16,4)]).transposed()
            obj.matrix_basis=basis@mat@basis.transposed()
            for key in ['location','rotation_euler','scale']:
                obj.keyframe_insert(data_path=key,frame=f*2+1)

def point(obj,vec):obj.rotation_euler=Vector(vec).to_track_quat('-Z','Y').to_euler()
for direction,power,col in [((.35,1,-1),2.2,(1,.87,.73)),((-.8,.24,-.4),1.2,(.62,.8,1)),((0,-1,-.4),2,(.73,.84,1))]:
    l=bpy.data.lights.new('Ánh sáng','SUN')
    l.energy=power;l.color=col;l.use_shadow=False
    light=bpy.data.objects.new('Đèn',l)
    scene.collection.objects.link(light)
    point(light,direction)
cam=bpy.data.objects.new('Toàn đội',bpy.data.cameras.new('Toàn đội'))
scene.collection.objects.link(cam)
scene.camera=cam
cam.data.type='ORTHO'
cam.data.ortho_scale=440
cam.data.clip_end=3000
cam.location=(0,-800,381)
point(cam,(0,800,-345))
scene.render.resolution_x=1320
scene.render.resolution_y=936
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        sp=a.spaces.active
        sp.region_3d.view_perspective='CAMERA'
        sp.shading.color_type='MATERIAL'
        sp.overlay.show_overlays=False
for f,label in [(1,'Bắt đầu ca'),(97,'Kiểm tra'),(193,'Quan sát')]:scene.timeline_markers.new(label,frame=f)
scene.frame_set(19)
scene.render.filepath=str(out/'Lau-Dai.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Lau-Dai.blend'))
bpy.ops.render.render(write_still=True)

# All twelve residents share a single four-column atlas in hub post order.
if '--preview-only' in sys.argv:sys.exit(0)
scene.render.film_transparent=True
scene.render.resolution_x=scene.render.resolution_y=240
cam.data.ortho_scale=71
scene.frame_set(1)
with tempfile.TemporaryDirectory() as tmp:
    for i,root in enumerate(roots):
        for obj in scene.objects:
            if obj.type!='MESH':continue
            obj.hide_render=obj not in root.children_recursive
        head=next(o for o in root.children_recursive if o.name.startswith('Đầu'))
        eyes=next(o for o in head.children if o.name.startswith('Mắt'))
        mouth=next(o for o in head.children if o.name.startswith('Miệng'))
        for obj in [head,eyes,mouth]:obj.animation_data_clear()
        head.rotation_euler=(-.11,0,-.08)
        focus=root.location+Vector((0,0,47))
        cam.location=focus+Vector((-46,-200,53))
        point(cam,focus-cam.location)
        for j in range(4):
            eyes.scale.z=.11 if j==2 else 1
            mouth.scale.z=3.9 if j==1 else 1
            head.rotation_euler.y=.15 if j==3 else 0
            scene.render.filepath=str(Path(tmp)/('%02d.png'%(4*i+j)))
            bpy.ops.render.render(write_still=True)
    dest=base/'assets/pixel/chibi/town-viet.webp'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-start_number','0','-i',str(Path(tmp)/'%02d.png'),
                    '-vf',f'tile=4x{len(roots)}','-frames:v','1','-quality','92',str(dest)],check=True)

